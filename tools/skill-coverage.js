const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const { TextEncoder } = require("node:util");

// Use the browser's actual matching rules, not a second approximation in the build.
function skillCoverage(data) {
  const box = { DB: { db: {} }, crypto: webcrypto, TextEncoder, PAGE_VER: JSON.parse(fs.readFileSync(path.join(__dirname, "../release-info.json"), "utf8")).version };
  box.window = box;
  // Same order as the actual browser core. No second implementation of skill matching.
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/quality-fence-v2.js"), "utf8"), box);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/services.js"), "utf8"), box);
  const s = box.Services;
  s.categories = data.categories || [];
  const categories = new Map(s.categories.map(c => [c.id, c.name]));
  s.questions = data.questions.filter(q=>!Object.hasOwn(data.withdrawnQuestions||{},String(q.id))).map(q => ({ ...q, catName: categories.get(q.categoryId) || "" }));
  const positions = new Map((data.positions || []).map(p => [p.id, p]));
  const pools = new Map();
  const seen = new Set(), ids = new Set(), requiredRoles = new Set();
  const errors = [], gaps = [], optional = [];
  let required = 0;
  for (const skill of data.positionSkills || []) {
    const pos = positions.get(skill.positionId);
    const key = skill.positionId + ":" + String(skill.techName || "").trim();
    if (!pos || !skill.techName?.trim() || !Number.isInteger(skill.id) || typeof skill.required !== "boolean" ||
        (skill.categoryId != null && !categories.has(skill.categoryId))) {
      errors.push(`无效的岗位技能 ${key}`);
      continue;
    }
    if (ids.has(skill.id) || seen.has(key)) errors.push(`重复的岗位技能 ${key} (#${skill.id})`);
    seen.add(key);
    ids.add(skill.id);
    if (!pools.has(pos.id)) pools.set(pos.id, s.positionPool(pos));
    if (skill.required) {
      required++;
      requiredRoles.add(pos.id);
    }
    if (!s.skillPool(skill, pools.get(pos.id)).length) {
      (skill.required ? gaps : optional).push(`${s.posFullName(pos)} / ${skill.techName}`);
    }
  }
  for (const pos of positions.values()) {
    if (!requiredRoles.has(pos.id)) errors.push(`${s.posFullName(pos)} 未配置必考技能`);
  }
  const shortRoles = [...pools].filter(([, rows]) => rows.length < 10)
    .map(([id, rows]) => `${s.posFullName(positions.get(id))} (${rows.length})`);
  return { errors, gaps, optional, required, shortRoles };
}
module.exports = { skillCoverage };
