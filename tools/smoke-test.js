/* =========================================================================
 *  tools/smoke-test.js  —  纯函数回归测试（node 直接跑，无需浏览器/构建）
 *  用法：node tools/smoke-test.js
 *  覆盖：utils.js 的 esc/stars/fmtBytes/md（含 DOMPurify 降级链路）、
 *        search.js 的 filter/sort/highlight。
 *  发版前跑一遍，任何 FAIL 都阻断发版。
 * ========================================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
let passed = 0, failed = 0;

function assert(name, cond, extra) {
  if (cond) { passed++; console.log("  ✓ " + name); }
  else { failed++; console.log("  ✗ " + name + (extra ? "  —— " + extra : "")); }
}

function loadInSandbox(file, extraGlobals) {
  const code = fs.readFileSync(path.join(ROOT, file), "utf8");
  const sandbox = Object.assign({
    window: {},
    document: { createElement: () => ({ style: {} }), querySelectorAll: () => [], head: { appendChild() {} } },
    navigator: { clipboard: undefined },
    location: { hash: "" },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    console,
  }, extraGlobals || {});
  sandbox.self = sandbox;
  sandbox.window = sandbox;   /* 浏览器里 window 即全局对象，沙箱保持一致（window.U = U 后 bare U 可见） */
  vm.runInNewContext(code, sandbox, { filename: file });
  return sandbox;
}

/* ---------- utils.js ---------- */
console.log("\n[utils.js]");
const markedCalls = [];
const utilsSbx = loadInSandbox("js/utils.js", {
  marked: { setOptions() {}, parse: (t) => { markedCalls.push(t); return "<p>" + t + "</p>"; } },
});
const U = utilsSbx.window.U;
assert("U 存在", !!U);

assert("esc 转义 <script>", U.esc('<script>alert(1)<\/script>') === "&lt;script&gt;alert(1)&lt;/script&gt;", U.esc("<script>alert(1)<\/script>"));
assert("esc 处理引号", U.esc('a"b\'c&d') === "a&quot;b&#39;c&amp;d");
assert("esc 空值安全", U.esc(null) === "" && U.esc(undefined) === "");

const s3 = U.stars(3);
assert("stars 含 3 实 2 虚", (s3.match(/★/g) || []).length === 5 && s3.includes('<span class="off">★</span>'));

assert("fmtSize KB", U.fmtSize(2048).startsWith("2.0 KB"), U.fmtSize(2048));

const uid1 = U.uid(), uid2 = U.uid();
assert("uid 不重复", uid1 !== uid2 && uid1.length >= 8);

/* md：有 DOMPurify → 必须过 sanitize；无 DOMPurify → 原样（此时 marked stub 输出 <p>…</p>） */
{
  const sbx = loadInSandbox("js/utils.js", {
    marked: { setOptions() {}, parse: (t) => "<p>" + t.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">') + "</p>" },
    DOMPurify: { sanitize: (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "") },
  });
  const out = sbx.window.U.md('hello<script>alert(1)<\/script>');
  assert("md 走 DOMPurify 清洗", !out.includes("<script>"), out);
  const img = sbx.window.U.md("![图](/assets/q/x.jpg)");
  assert("md 图片自动加 loading=lazy", img.includes('<img loading="lazy" src="/assets/q/x.jpg"'), img);
}
{
  const sbx = loadInSandbox("js/utils.js", {
    marked: { setOptions() {}, parse: (t) => "<p>" + t + "</p>" },
  });
  const out = sbx.window.U.md("**bold**");
  assert("md 无 DOMPurify 时降级不报错", out.includes("bold"), out);
}
{
  const sbx = loadInSandbox("js/utils.js", {
    marked: { setOptions() { throw new Error("boom"); }, parse: () => { throw new Error("boom"); } },
  });
  const out = sbx.window.U.md("<b>x</b>");
  assert("md marked 异常时回退为转义文本", out === "&lt;b&gt;x&lt;/b&gt;", out);
}

/* ---------- search.js（与 utils.js 同一沙箱，模拟浏览器共享全局） ---------- */
console.log("\n[search.js]");
function runIn(sbx, file) {
  const code = fs.readFileSync(path.join(ROOT, file), "utf8");
  vm.runInNewContext(code, sbx, { filename: file });
}
const FIX = [
  { id: 1, title: "HashMap 底层实现", body: "数组+链表+红黑树", answer: "put 过程", tags: ["Java", "集合"], positionNames: ["Java后端工程师"], catName: "Java后端", categoryId: 12, difficulty: "中级", type: "简答题", source: "seed", status: "published", views: 10, favorites: 2, aiScore: 88, updatedAt: 100 },
  { id: 2, title: "React Hooks 原理", body: "fiber 架构", answer: "链表结构", tags: ["React"], positionNames: ["前端开发工程师"], catName: "前端", categoryId: 13, difficulty: "初级", type: "场景题", source: "manual", status: "published", views: 30, favorites: 5, aiScore: 70, updatedAt: 300 },
  { id: 3, title: "MySQL 索引失效", body: "最左前缀", answer: "隐式转换", tags: ["MySQL"], positionNames: ["Java后端工程师", "DBA"], catName: "数据库", categoryId: 14, difficulty: "高级", type: "编程题", source: "ai", status: "published", views: 20, favorites: 0, aiScore: 95, updatedAt: 200 },
];
const searchSbx = loadInSandbox("js/utils.js", { Fuse: require("../vendor/fuse.min.js") });
runIn(searchSbx, "js/search.js");
const S = searchSbx.Search;
assert("Search 存在", !!S);
{
  const fuse = S.build([
    { id: 1, title: "JavaScript CPU 高" },
    { id: 2, title: "Java 服务 CPU 飙高" },
    { id: 3, title: "Pod 长时间 Pending", tags: ["Kubernetes"] },
    { id: 4, title: "交易 pending，怎么处理？" },
    { id: 5, title: "网关 504 超时" },
    { id: 6, title: "端口 15040" },
    { id: 7, title: "JVM 堆转储" },
    { id: 8, title: "访问 /test/ 返回 404" },
    { id: 9, title: "后端服务监控", body: "CPU 使用率高" }
  ]);
  const hits = term => Array.from(S.run(fuse, term).keys()).join();
  assert("Java 不命中 JavaScript 或泛后端别名", hits("java") === "2");
  assert("组合查询兼容高CPU和CPU高", hits("Java 高CPU") === "2" && hits("java CPU高") === "2");
  assert("多词同义词、拼写纠正与字段交集", hits("k8s pendding") === "3" && hits("Kubernetes pending") === "3");
  assert("完整同义词优先于分词", hits("Java 虚拟机") === "7" && hits("JVM") === "7");
  assert("状态码与路径精确匹配", hits("504") === "5" && hits("/test/") === "8");
  assert("多词高亮", S.highlight("Java 服务 CPU 飙高", S.run(fuse, "java cpu").get(2), "title") ===
    "<mark>Java</mark> 服务 <mark>CPU</mark> 飙高");
}
{
  const rows = [
    { id: 504, title: "Java 堆转储", type: "开放题", source: "https://example.org" },
    { id: 2, title: "504 与尾斜杠", type: "故障排查题", source: "web" },
    { id: 3, title: "I²C 上拉", type: "计算题", source: "seed" },
    { id: 4, title: "Go 通道", type: "配置题", source: "manual" },
    { id: 5, title: "MongoDB", type: "开放讨论题", source: "ai" }
  ];
  const fuse = S.build(rows);
  const hits = term => Array.from(S.run(fuse, term).keys()).join();
  assert("题号和 HTTP 状态码互不混淆", hits("#504") === "504" && hits("504") === "2" && hits("题号：５０４") === "504");
  assert("不存在的题号不回退模糊搜索", !hits("#1000"));
  assert("技术别名支持组合搜索和边界", hits("Java heap dump") === "504" && hits("Golang") === "4" && hits("i2c") === "3");
  assert("同义题型兼容旧数据及旧链接", S.filter(rows, {type:["开放讨论"]}).length === 2 &&
    S.filter(rows, {type:["场景排查题"]})[0].id === 2);
  assert("区分外链、其他来源与内置题", ["url","other","seed"].every((s,i) => {
    const found = S.filter(rows, {source:[s]});
    return found.length === 1 && found[0] === rows[i];
  }));
  const {IE} = loadInSandbox("js/importexport.js", {Search:S,DB:{db:{}},Services:{categories:[]}});
  const record = type => IE.buildRecord({title:"导入测试",type}, {title:"title",type:"type"});
  assert("所有题型均可原样导入", S.questionTypes.every(t => record(t).ok && record(t).data.type === t));
  assert("导入别名归一，未知类型报错", record("开放题").data.type === "开放讨论题" && !record("无效").ok);
}
{
  const data = loadInSandbox("js/learning-data.js", { DB: { db: {} }, URL, location: { origin: "https://example.org" } }).LearningData;
  const clean = url => data.clean("practices", { url, ids: [86, 87], i: 1, marks: { 86: "familiar" } });
  const row = clean("/practice?scope=interview&ids=86,87");
  assert("实录题单同步键、进度及自评", data.identity("practices", row) === "/practice?scope=interview&ids=86%2C87" &&
    row.i === 1 && row.marks[86] === "familiar");
  assert("历史小测题单保留原同步键", clean("/practice?scope=quiz&ids=86,87").url === "/practice?scope=quiz&ids=86%2C87");
  for (const suffix of ["", "&ids=86,86", "&ids=86,0", "&ids=87,86", "&ids=86,87&pos=1", "&ids=86,87&extra=1"]) {
    let rejected = false;
    try { clean("/practice?scope=interview" + suffix); } catch (_) { rejected = true; }
    assert("拒绝非法实录题单 " + suffix, rejected);
  }
}

assert("filter difficulty", S.filter(FIX, { difficulty: ["中级"] }).map(x => x.id).join() === "1");
assert("filter type 多值", S.filter(FIX, { type: ["编程题", "场景题"] }).length === 2);
assert("filter positions 交集", S.filter(FIX, { positions: ["Java后端工程师"] }).length === 2);
assert("filter tags 交集", S.filter(FIX, { tags: ["React"] }).map(x => x.id).join() === "2");
assert("filter 关键词子串", S.filter(FIX, { q: "索引" }).map(x => x.id).join() === "3");
assert("filter 组合为 AND", S.filter(FIX, { positions: ["Java后端工程师"], difficulty: ["初级"] }).length === 0);
assert("filter aiScore 区间", S.filter(FIX, { aiMin: 90 }).map(x => x.id).join() === "3");

assert("sort views", S.sort(FIX, "views").map(x => x.id).join() === "2,3,1");
assert("sort favorites", S.sort(FIX, "favorites").map(x => x.id).join() === "2,1,3");
assert("sort updated 默认", S.sort(FIX).map(x => x.id).join() === "2,3,1");
assert("sort 不改原数组", (FIX.map(x => x.id).join() === "1,2,3"));

{
  const html = S.highlight("MySQL 索引失效", [{ key: "title", value: "MySQL 索引失效", indices: [[0, 4]] }], "title");
  assert("highlight 包 <mark>", html.includes("<mark>MySQL</mark>") || html.includes("<mark>"), html);
}
{
  const html = S.highlight("普通文本", [], "title");
  assert("highlight 无匹配原样转义", html === "普通文本", html);
}
{
  const html = S.highlight("<b>x</b>", [{ key: "title", value: "<b>x</b>", indices: [[0, 3]] }], "title");
  assert("highlight 先转义再标记", !html.includes("<b>") && html.includes("&lt;b&gt;"), html);
}

{
  const svc = loadInSandbox("js/services.js", { DB: { db: {} } }).Services;
  svc.categories = [{ id: 61 }, { id: 64, parentId: 61 }, { id: 65, parentId: 64 }];
  const skill = { categoryId: 61, techName: "前端框架" };
  const matches = svc.skillMatcher(skill);
  assert("岗位技能覆盖分类及多级子分类", [61, 64, 65].every(categoryId => matches({ categoryId })));
  assert("模拟面试精确匹配标签，不按子串匹配", matches({ tags: ["前端框架"] }) && !matches({ tags: ["前端框架设计"] }));
  assert("分类卡片只统计分类范围", !svc.skillMatcher(skill, true)({ categoryId: 12, tags: ["前端框架"] }));
  assert("独立标签技能", svc.skillMatcher({ categoryId: null, techName: "FPGA" }, true)({ tags: ["FPGA"] }));
  const ops = { id: 97, name: "公有云售后技术支持", direction: "监控运维" };
  const sales = { ...ops, id: 98, direction: "售前技术咨询" };
  const imported = { positionNames: [svc.posFullName(ops)] };
  const withId = { ...imported, positionIds: [98] };
  assert("岗位编号优先于旧名称", svc.matchPosition(withId, sales) && !svc.matchPosition(withId, ops));
  assert("无编号题按完整方向匹配", svc.matchPosition(imported, ops) && !svc.matchPosition(imported, sales)
    && !svc.matchPosition({ positionNames: [ops.name] }, ops));
  const names = new Map([[2, "数字电路"], [37, "前端"], [49, "本地岗位"]]);
  const remote = { positionIds: [37], removedPositionIds: [2], updatedAt: 10 };
  const local = { positionIds: [2, 49], updatedAt: 9 };
  const merged = svc.mergeQuestionPositions(local, remote, names);
  assert("撤销错配并保留本地岗位", merged.positionIds.join() === "49,37" &&
    merged.removedPositionIds.join() === "2" && merged.positionNames.join() === "本地岗位,前端");
  assert("重复同步不回填", JSON.stringify(merged) === JSON.stringify(svc.mergeQuestionPositions(merged, remote, names)));
  assert("保留较新的本地重新关联", svc.mergeQuestionPositions({ ...local, updatedAt: 11 }, remote, names).positionIds.includes(2));
  assert("最后一个错配也能撤销", !svc.mergeQuestionPositions({ positionIds: [2] },
    { removedPositionIds: [2] }, names).positionIds.length);
  for (const [size, options] of [[0,""],[3,"3"],[5,"5"],[8,"5,8"],[10,"5,10"],[19,"5,10,15,19"],[42,"5,10,15,20"]]) {
    assert(`模拟面试不超过 ${size} 题且选项不重复`, svc.mockCounts(size).join() === options);
  }
  svc.removedQuestions = { 100: 929 };
  const ids = new Set([929, 2, 3, 4]);
  const draft = { key: "quiz|2|||5", attempt: "a-1", ids: [100, 99, 2, 3, 4], i: 1, left: 66,
    answers: { 100: "原回答", 99: "下架题", 2: "草稿" }, marks: {100:"master"} };
  const view = svc.resumeQuiz(draft, ids);
  assert("旧小测映射合并题，跳过缺题并保留剩余时间", view.ids.join() === "929,2,3,4" &&
    view.i === 1 && view.left === 66 && view.answers[929] === "原回答" && view.marks[929] === "master");
  view.answers[2] = "续答";
  const persisted = svc.quizDraft(view, { ...view, left: 65, at: 42 });
  assert("云端草稿保留原试卷、缺题回答和位置", persisted.ids.join() === draft.ids.join() &&
    persisted.key === draft.key && persisted.i === 2 && persisted.left === 65 &&
    persisted.answers[99] === "下架题" && persisted.answers[2] === "续答" && draft.answers[2] === "草稿");
  const overlap = svc.resumeQuiz({ ...draft, ids: [100,929,2,3,4], answers: {100:"甲",929:"乙"} }, ids);
  const roundTrip = svc.resumeQuiz(svc.quizDraft(overlap, overlap), ids);
  assert("同卷两题合并时不重复计分或累加回答", roundTrip.ids.length === 4 &&
    roundTrip.i === 0 && roundTrip.answers[929] === "甲\n\n乙");
  assert("整卷不可用时不分配随机题", svc.resumeQuiz(draft, new Set()) === null);
  assert("末题移除后回到最后一个有效位置", svc.resumeQuiz({ ...draft, i: 4 }, new Set([2,3])).i === 1);
}
{
  const { skillCoverage } = require("./skill-coverage");
  const data = {
    categories: [{id:1,name:"系统"},{id:2,name:"内核",parentId:1}],
    positions: [{id:1,name:"云",direction:"运维"}],
    positionSkills: [{id:1,positionId:1,techName:"系统",categoryId:1,required:true},
      {id:2,positionId:1,techName:"Shell",required:true}, {id:3,positionId:1,techName:"监控",required:false}],
    questions: [{id:1,categoryId:2,status:"published",positionIds:[1]},
      {id:2,tags:["Shell"],status:"draft",positionIds:[1]},
      {id:3,tags:["Shell"],status:"published",positionIds:[2],positionNames:["云·运维"]}]
  };
  const stats = skillCoverage(data);
  assert("岗位题量只统计本岗发布题", stats.shortRoles.join() === "云·运维 (1)");
  assert("必考覆盖拒绝草稿和其他岗位，按子分类计入", stats.gaps.join() === "云·运维 / Shell" && !stats.errors.length);
  assert("加分项单独报告", stats.optional.join() === "云·运维 / 监控");
  data.questions[1].status = "published";
  assert("标签题可补足必考技能", skillCoverage(data).gaps.length === 0);
  data.positionSkills.push(data.positionSkills[0], {id:8,positionId:1,techName:"缺失",categoryId:3,required:true});
  assert("校验重复技能与失效分类", skillCoverage(data).errors.length === 2);
}
{
  const cloud = loadInSandbox("js/cloud.js").Cloud;
  const question = { id: 11, status: "published", updatedAt: 10, positionIds: [37], removedPositionIds: [2] };
  const other = { id: 22, status: "published" };
  const remote = { questions: [question, other], positionSkills: [{ positionId: 37 }] };
  const guard = changes => cloud.guardAgainstShrink({ ...remote, ...changes }, remote);
  assert("可发布完整快照", guard({}) === null);
  assert("拒绝同题量缺题号", !!guard({ questions: [question, { id: 23 }] }));
  assert("允许明确合并到已发布题", guard({ questions: [question], removedQuestions: { 22: 11 } }) === null);
  assert("拒绝技术栈丢失", !!guard({ positionSkills: [] }));
  for (const changes of [{ positionIds: [37, 2] }, { positionIds: [] }, { removedPositionIds: [] }, { updatedAt: 9 }]) {
    assert("拒绝旧快照 " + JSON.stringify(changes), !!guard({ questions: [{ ...question, ...changes }, other] }));
  }
  let blocked = false;
  try { cloud.guardAgainstShrink(remote, null); } catch (_) { blocked = true; }
  assert("云端不可用时暂缓发布", blocked);
}
{
  const callbacks = {};
  const questions = { hook(name, fn) { callbacks[name] = fn; } };
  const cloud = loadInSandbox("js/cloud.js", { Dexie: {}, DB: { db: { questions } } }).Cloud;
  const events = [];
  cloud.markDirty = event => events.push(event);
  cloud.installHooks();
  const old = { tags: ["a"], positionIds: [1, 2] };
  callbacks.updating({ views: 2, tags: ["a"], positionIds: [1, 2] }, 11, old);
  callbacks.updating({ favorites: 3, tags: ["a"] }, 11, old);
  assert("浏览收藏附带相同数组副本时不发布", events.length === 0);
  callbacks.updating({ views: 3, tags: ["b"] }, 11, old);
  callbacks.updating({ title: "标题" }, 11, old);
  assert("标题和标签改动仍触发发布", events.join() === "update,update");
}
{
  const { questionRedirects, redirectPage } = require("./question-redirects");
  const questions = [{ id: 404, status: "published" }, { id: 9, status: "draft" }];
  const pairs = removedQuestions => questionRedirects({ questions, removedQuestions });
  assert("真实题号 404 可作为跳转目标", pairs({ 4: 404 }).length === 1 && redirectPage(404).includes("/q/404"));
  for (const map of [{ 404: 9 }, { 4: 9 }, { 4: 8 }, { 4: 8, 8: 4 }, { 4: 8, 8: 404 }, { 9: 404 }, { "4a": 404 }]) {
    let rejected = false;
    try { pairs(map); } catch (_) { rejected = true; }
    assert("拒绝错误跳转 " + JSON.stringify(map), rejected);
  }
}

/* ---------- 汇总 ---------- */
console.log(`\n结果：${passed} 通过，${failed} 失败`);
process.exit(failed ? 1 : 0);
