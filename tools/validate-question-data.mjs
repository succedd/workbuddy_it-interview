#!/usr/bin/env node
/* Fail the release build when published question data has structural defects. */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { questionRedirects } from "./question-redirects.js";
import { skillCoverage } from "./skill-coverage.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "published.json");
const errors = [];
const warnings = [];

function titleKey(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/[？?！!，,。．.；;：:、·\-—＿_（）()[\]【】"']/g, "")
    .toLowerCase();
}

if (!fs.existsSync(DATA)) {
  console.error("[FAIL] data/published.json is missing");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
const categories = new Set((data.categories || []).map(c => Number(c.id)).filter(Number.isFinite));
const roleNames = new Map((data.positions || []).map(p =>
  [p.id, p.direction ? `${p.name}·${p.direction}` : p.name]));
const questions = Array.isArray(data.questions) ? data.questions : [];
const browser = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/search.js"), "utf8"), browser);
const questionTypes = new Set(browser.window.Search.questionTypes);

if (!questions.length) errors.push("questions is empty");

// v129 covers every historical question URL through #2332 and skills for roles 1..142.
// An old editor can still replace published.json and version.json together.
const questionIds = new Set(questions.map(q => Number(q?.id)));
if (questionIds.size !== questions.length) errors.push("duplicate question IDs");
try {
  const redirects = new Map(questionRedirects(data));
  for (let id = 1; id <= 2332; id++) {
    if (!questionIds.has(id) && !redirects.has(String(id))) errors.push(`missing question or redirect #${id}`);
  }
} catch (e) { errors.push(e.message); }
for (let id = 1; id <= 142; id++) {
  if (!roleNames.has(id)) errors.push(`missing role #${id}`);
}

const byTitle = new Map();
questions.forEach((q, index) => {
  const id = q && q.id;
  const title = q && String(q.title || "").trim();
  const answer = q && String(q.answer || "").trim();
  const body = q && String(q.body || "").trim();
  const where = `question #${index + 1}${id != null ? " (id " + id + ")" : ""}`;

  if (id == null || !Number.isFinite(Number(id))) errors.push(`${where}: missing numeric id`);
  if (!title) errors.push(`${where}: missing title`);
  else if (title.length < 5) errors.push(`${where}: title is shorter than 5 characters`);
  else if (title.length > 400) errors.push(`${where}: title is longer than 400 characters`);

  if (!answer) errors.push(`${where}: missing answer`);
  else if (answer.length < 30) errors.push(`${where}: answer is shorter than 30 characters`);
  if (!questionTypes.has(q?.type)) errors.push(`${where}: unknown question type: ${q?.type}`);

  const categoryId = q && Number(q.categoryId);
  if (!Number.isFinite(categoryId) || !categories.has(categoryId)) {
    errors.push(`${where}: categoryId ${q && q.categoryId} is not in categories`);
  }
  // Older spreadsheet imports may only contain position names.
  const ids = q?.positionIds ?? [], names = q?.positionNames ?? [];
  if (!Array.isArray(ids) || !Array.isArray(names) || new Set(ids).size !== ids.length ||
      (ids.length && names.length !== ids.length) ||
      ids.some((id, i) => !roleNames.has(id) || roleNames.get(id) !== names[i])) {
    errors.push(`${where}: missing, duplicate or mismatched position IDs and direction names`);
  } else if (q?.removedPositionIds != null && (!Array.isArray(q.removedPositionIds) ||
             q.removedPositionIds.some(id => !Number.isInteger(id) || ids.includes(id)))) {
    errors.push(`${where}: invalid or reintroduced removed position`);
  }

  if (q && q.status && q.status !== "published") warnings.push(`${where}: status is ${q.status}`);
  if (q && !q.source) warnings.push(`${where}: source is empty`);
  if (q && q.updatedAt != null) {
    const validTime = typeof q.updatedAt === "number" ? Number.isFinite(q.updatedAt) : !Number.isNaN(Date.parse(q.updatedAt));
    if (!validTime) errors.push(`${where}: invalid updatedAt`);
  }

  if (((answer.match(/^```/gm) || []).length) % 2) errors.push(`${where}: unbalanced code fence in answer`);
  if (((body.match(/^```/gm) || []).length) % 2) errors.push(`${where}: unbalanced code fence in body`);

  if (title) {
    const key = titleKey(title);
    if (!key) return;
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push({ id, title, index: index + 1 });
  }
});

for (const group of byTitle.values()) {
  if (group.length > 1) {
    const ids = group.map(x => x.id == null ? "#" + x.index : x.id).join(", ");
    errors.push(`duplicate title (ids ${ids}): ${group[0].title}`);
  }
}

const coverage = skillCoverage(data);
errors.push(...coverage.errors, ...coverage.gaps.map(label => `必考技能没有本岗位已发布题目：${label}`));
warnings.push(...coverage.shortRoles.map(label => `岗位不足 10 题：${label}`),
  ...coverage.optional.map(label => `加分技能没有本岗位已发布题目：${label}`));
console.log(`技能覆盖：必考 ${coverage.required - coverage.gaps.length}/${coverage.required}，待补加分项 ${coverage.optional.length}，不足 10 题的岗位 ${coverage.shortRoles.length}`);

if (warnings.length) {
  console.warn("[WARN] " + warnings.length + " non-blocking data findings");
  warnings.slice(0, 20).forEach(w => console.warn("  " + w));
}

if (errors.length) {
  console.error("[FAIL] " + errors.length + " data quality errors");
  errors.slice(0, 100).forEach(e => console.error("  " + e));
  process.exit(1);
}

console.log(`[OK] question data validated: ${questions.length} questions, ${categories.size} categories`);
