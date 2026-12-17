/* =========================================================================
 *  tools/data-audit.js  —  题库数据体检（只读，不改任何数据）
 *  用法：node tools/data-audit.js [published.json 路径]
 *  检查维度：字段缺失 / 分类映射 / 瘦分类 / 重复题 / 短内容 / 图片引用 / 孤儿分享页
 *  发版前跑一遍，报告仅供参考，不自动修复数据。
 * ========================================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { questionRedirects, redirectPage } = require("./question-redirects");

const ROOT = path.join(__dirname, "..");
const SRC = process.argv[2] || path.join(ROOT, "data", "published.json");

const data = JSON.parse(fs.readFileSync(SRC, "utf8"));
const qs = Array.isArray(data.questions) ? data.questions : [];
const issues = [];
const note = (level, msg) => issues.push({ level, msg });
const add = (msg) => note("warn", msg);
const info = (msg) => note("info", msg);

/* 已发布分类的 id 可能不连续，只有旧数据才需要从种子树推算。 */
function buildCatMap() {
  const map = new Map(); /* id -> {name, path} */
  if (data.categories?.length) {
    const categories = new Map(data.categories.map(c => [c.id, c]));
    for (const c of categories.values()) {
      const names = [], seen = new Set();
      for (let node = c; node && !seen.has(node.id); node = categories.get(node.parentId)) {
        seen.add(node.id);
        names.unshift(node.name);
      }
      map.set(c.id, {name: c.name, path: names.join(" / ")});
    }
    return map;
  }
  try {
    const code = fs.readFileSync(path.join(ROOT, "data", "seed.js"), "utf8");
    const sandbox = { window: {} };
    sandbox.self = sandbox;
    vm.runInNewContext(code, sandbox);
    const tree = (sandbox.window.SEED || sandbox.SEED || {}).categoryTree || [];
    let id = 0;
    const walk = (nodes, parentPath) => {
      for (const n of nodes) {
        id += 1;
        const p = parentPath ? parentPath + " / " + n.name : n.name;
        map.set(id, { name: n.name, path: p });
        if (n.children) walk(n.children, p);
      }
    };
    walk(tree, "");
  } catch (e) {
    info("无法解析 seed.js 分类树（" + e.message + "），瘦分类按原始 id 展示");
  }
  return map;
}
const catMap = buildCatMap();
const catName = (q) => (q.catName && q.catName !== "-" ? q.catName : (catMap.get(q.categoryId) || {}).path || (catMap.get(q.categoryId) || {}).name || "");

/* ============================ 各项检查 ============================ */

/* 1) 总量与分布 */
const dist = (key) => {
  const m = {};
  qs.forEach(q => { const v = q[key] === undefined || q[key] === null || q[key] === "" ? "（空）" : (Array.isArray(q[key]) ? q[key].join("+") || "（空数组）" : String(q[key])); m[v] = (m[v] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
console.log(`\n===== 题库体检报告（${path.relative(ROOT, SRC)}） =====`);
console.log(`题目总数：${qs.length}`);
console.log(`难度分布：${dist("difficulty").map(([k, v]) => k + " " + v).join("，")}`);
console.log(`题型分布：${dist("type").map(([k, v]) => k + " " + v).join("，")}`);
console.log(`状态分布：${dist("status").map(([k, v]) => k + " " + v).join("，")}`);
console.log(`来源分布：${dist("source").map(([k, v]) => (k.length > 24 ? k.slice(0, 24) + "…" : k) + " " + v).join("，")}`);

/* 2) 字段缺失 */
const noTitle = qs.filter(q => !q.title || !String(q.title).trim());
const noBody = qs.filter(q => !q.body || !String(q.body).trim());
const noAnswer = qs.filter(q => !q.answer || !String(q.answer).trim());
const noTags = qs.filter(q => !q.tags || !q.tags.length);
if (noTitle.length) add(`缺标题 ${noTitle.length} 题：${ids(noTitle)}`);
if (noBody.length) add(`缺题干（body）${noBody.length} 题：${ids(noBody)}`);
if (noAnswer.length) add(`缺参考答案 ${noAnswer.length} 题：${ids(noAnswer)}`);
if (noTags.length) info(`无标签 ${noTags.length} 题：${ids(noTags.slice(0, 20))}${noTags.length > 20 ? "…" : ""}`);

/* 3) 分类映射 */
const noCat = qs.filter(q => q.categoryId === null || q.categoryId === undefined);
const unknownCat = qs.filter(q => q.categoryId != null && !catMap.has(q.categoryId));
const emptyCatName = qs.filter(q => !q.catName || q.catName === "-");
if (noCat.length) add(`未分类（categoryId 为空）${noCat.length} 题：${ids(noCat)}`);
if (unknownCat.length) add(`categoryId 无法映射到分类树 ${unknownCat.length} 题：${ids(unknownCat)}`);
if (emptyCatName.length === qs.length) info("分类名在 Services.reload 构建搜索索引前按 categoryId 补齐");
const invalidDifficulty = qs.filter(q => !["初级","中级","高级","专家"].includes(q.difficulty));
if (invalidDifficulty.length) add(`难度未标准化 ${invalidDifficulty.length} 题：${ids(invalidDifficulty)}`);

/* 3b) 岗位关联：id 有效、显示名不重复，并拦截已确认的跨方向错配 */
const positions = Array.isArray(data.positions) ? data.positions : [];
const skills = Array.isArray(data.positionSkills) ? data.positionSkills : [];
const posMap = new Map(positions.map(p => [p.id, p]));
const badPositionIds = qs.filter(q => (q.positionIds || []).some(id => !posMap.has(id)));
const dupPositionNames = qs.filter(q => new Set(q.positionNames || []).size !== (q.positionNames || []).length);
const noPositions = qs.filter(q => !(q.positionIds || []).length);
const inconsistentRoles = qs.filter(q => {
  const names = (q.positionIds || []).map(id => {
    const p = posMap.get(id);
    return p?.direction ? `${p.name}·${p.direction}` : p?.name;
  });
  return (names.length && JSON.stringify(names) !== JSON.stringify(q.positionNames))
    || (q.removedPositionIds || []).some(id => q.positionIds?.includes(id));
});
if (inconsistentRoles.length) add(`岗位方向名不一致或错配复现 ${inconsistentRoles.length} 题：${ids(inconsistentRoles.slice(0, 20))}`);
if (badPositionIds.length) add(`岗位 id 无效 ${badPositionIds.length} 题：${ids(badPositionIds.slice(0, 20))}`);
if (dupPositionNames.length) add(`岗位显示名重复 ${dupPositionNames.length} 题：${ids(dupPositionNames.slice(0, 20))}`);
if (noPositions.length) add(`未关联岗位 ${noPositions.length} 题：${ids(noPositions.slice(0, 20))}${noPositions.length > 20 ? "…" : ""}`);

/* 白名单式拦截：只判「已人工复核确认」的错配，避免误伤
   （如计算机网络、计算机组成原理挂到硬件/网络岗是合理的，不在表内） */
const incompatible = {
  Java: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  MySQL: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  Redis: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  Docker: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  Kubernetes: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  "Spring Boot": ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"],
  Kafka: ["硬件工程师", "FPGA工程师", "网络工程师", "路由交换工程师"]
};
const mismatched = qs.filter(q => {
  const name = (catMap.get(q.categoryId) || {}).name;
  const banned = incompatible[name] || [];
  return (q.positionIds || []).some(id => banned.includes((posMap.get(id) || {}).name));
});
if (mismatched.length) add(`已确认的岗位方向错配 ${mismatched.length} 题：${ids(mismatched.slice(0, 20))}${mismatched.length > 20 ? "…" : ""}`);

const posWithQuestions = new Set();
qs.forEach(q => (q.positionIds || []).forEach(id => posWithQuestions.add(id)));
const posWithSkills = new Set(skills.map(s => s.positionId));
const missingSkills = [...posWithQuestions].filter(id => !posWithSkills.has(id));
if (missingSkills.length) add(`有题目但未整理技术栈的岗位 ${missingSkills.length} 个：${missingSkills.slice(0, 20).map(id => (posMap.get(id) || {}).name || "#" + id).join("，")}${missingSkills.length > 20 ? "…" : ""}`);
const invalidSkills = skills.filter(s => !posMap.has(s.positionId) || !s.techName ||
  (s.categoryId != null && !catMap.has(s.categoryId)));
if (invalidSkills.length) add(`岗位或分类无效的技能：${ids(invalidSkills.slice(0, 20))}`);
if (new Set(skills.map(s => s.id)).size !== skills.length ||
    new Set(skills.map(s => `${s.positionId}:${s.techName}`)).size !== skills.length) add("技能 ID 或同岗位技能名重复");
info(`技术栈覆盖 ${posWithSkills.size}/${positions.length} 个岗位，共 ${skills.length} 条技能`);

/* 3c) 已确认的技术名词 / 招聘文案拼写（新出现的同类错误在这里加规则） */
const typoRules = [/Kubemetes/i, /EVA\/AS\/Azure/, /昙备/];
const typoPositions = positions.filter(p => typoRules.some(re => re.test(p.description || "")));
const typoSkills = skills.filter(s => typoRules.some(re => re.test(s.techName || "")));
const typoQuestions = qs.filter(q => typoRules.some(re => re.test(q.remark || "") || re.test(q.answer || "") || re.test(q.title || "")));
if (typoPositions.length) add(`岗位描述含已确认拼写错误：${typoPositions.map(p => "#" + p.id + " " + p.name).join("，")}`);
if (typoSkills.length) add(`技术栈含已确认拼写错误：${typoSkills.map(s => "#" + s.id).join("，")}`);
if (typoQuestions.length) add(`题目含已确认拼写错误：${ids(typoQuestions.slice(0, 20))}${typoQuestions.length > 20 ? "…" : ""}`);

/* 4) 瘦分类 */
const byCat = new Map();
qs.forEach(q => { const n = catName(q) || "#" + q.categoryId; byCat.set(n, (byCat.get(n) || 0) + 1); });
const thin = [...byCat.entries()].filter(([, v]) => v > 0 && v < 3).sort((a, b) => a[1] - b[1]);
if (thin.length) add(`瘦分类（<3 题）${thin.length} 个：${thin.map(([k, v]) => `${k}(${v})`).join("，")}`);

/* 5) 重复题 */
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, "").replace(/[？?。，,．.！!：:；;（）()\[\]【】]/g, "");
const titleMap = new Map();
qs.forEach(q => { const k = norm(q.title); if (!k) return; if (!titleMap.has(k)) titleMap.set(k, []); titleMap.get(k).push(q); });
const dups = [...titleMap.entries()].filter(([, v]) => v.length > 1);
if (dups.length) add(`疑似重复标题 ${dups.length} 组：${dups.slice(0, 8).map(([, v]) => `「${v[0].title}」×${v.length}`).join("，")}${dups.length > 8 ? "…" : ""}`);

/* 6) 短内容 */
const strip = (s) => String(s || "").replace(/```[\s\S]*?```/g, " ").replace(/[#>*`\-\|]/g, "").replace(/\s+/g, " ").trim();
const shortAns = qs.filter(q => q.answer && strip(q.answer).length < 30);
if (shortAns.length) add(`参考答案过短（<30 字）${shortAns.length} 题：${ids(shortAns.slice(0, 20))}${shortAns.length > 20 ? "…" : ""}`);

/* 7) 图片引用 */
const imgRe = /(?:!\[[^\]]*\]\(([^)\s]+)[^)]*\)|<img[^>]+src=["']([^"']+)["'])/g;
let imgBroken = 0, imgChecked = 0;
qs.forEach(q => {
  const hay = (q.body || "") + "\n" + (q.answer || "");
  let m;
  imgRe.lastIndex = 0;
  while ((m = imgRe.exec(hay))) {
    const src = m[1] || m[2];
    if (!src || /^https?:/i.test(src) || /^data:/i.test(src)) continue;
    imgChecked++;
    const rel = src.replace(/^\/+/, "").split("?")[0];
    if (!fs.existsSync(path.join(ROOT, rel))) { imgBroken++; if (imgBroken <= 5) add(`图片缺失：题目 ${q.id} 引用 ${src}`); }
  }
});
if (imgChecked) info(`本地图片引用 ${imgChecked} 处，缺失 ${imgBroken} 处（外链未校验）`);

/* 8) 区分合并题跳转、真实孤儿和缺失页。兼容尚未重新构建的旧 hash 模板。 */
const qDir = path.join(ROOT, "q");
let redirects = [];
try { redirects = questionRedirects(data); } catch (err) { add(err.message); }
let good = 0;
for (const [from, to] of redirects) {
  const file = path.join(qDir, `${from}.html`);
  if (!fs.existsSync(file)) { add(`缺少合并题跳转页：${from} → ${to}`); continue; }
  const html = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").trim();
  if (html === redirectPage(to).trim() || html === redirectPage(to, true).trim()) good++;
  else add(`合并题跳转页内容或目标异常：${from} → ${to}`);
}
if (redirects.length) info(`合并题跳转页正常 ${good}/${redirects.length} 个`);
if (fs.existsSync(qDir)) {
  const valid = new Set(qs.map(q => String(q.id)));
  for (const [from] of redirects) valid.add(from);
  const orphans = fs.readdirSync(qDir).filter(f => f.endsWith(".html") && !valid.has(f.replace(".html", "")));
  if (orphans.length) add(`孤儿分享页（题目已不存在）${orphans.length} 个：${orphans.slice(0, 8).join("，")}${orphans.length > 8 ? "…" : ""}`);
  const stale = qs.filter(q => {
    const f = path.join(qDir, q.id + ".html");
    if (!fs.existsSync(f)) return true;
    try { const html = fs.readFileSync(f, "utf8"); return !html.includes("application/ld+json"); } catch (_) { return true; }
  });
  if (stale.length) info(`分享页缺内容/JSON-LD（需重跑 gen-share-pages.js）：${stale.length} 个`);
}

/* 9) 第一性原理必读题覆盖（缺口的完整清单见 tools/fp-coverage.js） */
const fpSet = new Set(qs.filter(q => (q.tags || []).includes("第一性原理")).map(q => q.categoryId));
const catQ = new Map();
qs.forEach(q => { if (q.categoryId != null) catQ.set(q.categoryId, (catQ.get(q.categoryId) || 0) + 1); });
const fpMissing = [...catQ.entries()]
  .filter(([id, n]) => n >= 3 && !fpSet.has(id))
  .sort((a, b) => b[1] - a[1]);
if (fpMissing.length) info(`缺第一性原理必读题的分类 ${fpMissing.length} 个（题量 Top：${fpMissing.slice(0, 8).map(([id, n]) => `${(catMap.get(id) || {}).name || "#" + id}(${n})`).join("，")}）——全量清单跑 tools/fp-coverage.js`);

function ids(arr) { return arr.map(q => "#" + q.id).join("，"); }

/* ============================ 汇总 ============================ */
const warns = issues.filter(i => i.level === "warn");
const infos = issues.filter(i => i.level === "info");
console.log(`\n----- 发现 ${warns.length} 项待处理 -----`);
warns.forEach((i, idx) => console.log(`${idx + 1}. ${i.msg}`));
if (infos.length) {
  console.log(`\n----- ${infos.length} 项说明（非必改） -----`);
  infos.forEach((i, idx) => console.log(`${idx + 1}. ${i.msg}`));
}
console.log("");
