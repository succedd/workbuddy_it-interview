/* =========================================================================
 *  services.js  —  业务查询 / 题目增删改 / 版本 / 收藏历史 / 统计
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  const db = DB.db;

  /* 内存缓存 */
  S.categories = [];
  S.positions = [];
  S.positionSkills = [];
  S.questions = [];
  S.removedQuestions = {};
  S.catMap = new Map();
  S.posMap = new Map();
  S.catCounts = {};      // categoryId -> 含子孙的题目数
  S.catDirect = {};      // categoryId -> 直接题目数
  S.fuse = null;

  S.reload = async function () {
    const [categories,positions,positionSkills,questions,removed,weakCount]=await Promise.all([db.categories.toArray(),db.positions.toArray(),db.positionSkills.toArray(),db.questions.toArray(),DB.getSetting("removedMap"),db.weakBank.count()]);
    S.categories=categories;S.positions=positions;S.positionSkills=positionSkills;S.questions=questions;S.removedQuestions=removed||{};
    if (window.Roadmap) Roadmap.invalidate();
    S.catMap = new Map(S.categories.map(c => [c.id, c]));
    S.posMap = new Map(S.positions.map(p => [p.id, p]));
    S._computeCounts();
    const paths=new Map();
    S.questions.forEach(q=>{q.catName=S.catName(q.categoryId);if(!paths.has(q.categoryId))paths.set(q.categoryId,S.categoryPath(q.categoryId));q.catPath=paths.get(q.categoryId).slice();q.type=Search.questionType(q.type);});
    S.fuse = Search.lazy(S.questions); // Build the exact original Fuse index only on the first real search of this data generation.
    S.weakCount=weakCount;
  };

  S._computeCounts = function () {
    S.catCounts = {}; S.catDirect = {};
    S.questions.forEach(q => {
      if (q.categoryId != null) { S.catDirect[q.categoryId] = (S.catDirect[q.categoryId] || 0) + 1; }
    });
    // 自底向上累加到祖先
    const byDepth = S.categories.slice().sort((a, b) => b.depth - a.depth);
    byDepth.forEach(c => {
      const d = S.catDirect[c.id] || 0;
      S.catCounts[c.id] = (S.catCounts[c.id] || 0) + d;
      if (c.parentId) S.catCounts[c.parentId] = (S.catCounts[c.parentId] || 0) + (S.catCounts[c.id] || 0);
    });
  };

  /* 分类辅助 */
  S.catName = function (id) { const c = S.catMap.get(id); return c ? c.name : ""; };
  S.categoryPath = function (id) {
    const path = []; let cur = S.catMap.get(id);
    while (cur) { path.unshift(cur.name); cur = S.catMap.get(cur.parentId); }
    return path;
  };
  S.getCategory = id => S.catMap.get(id);
  S.childrenOf = function (parentId) { return S.categories.filter(c => c.parentId === (parentId || 0)).sort((a, b) => a.sort - b.sort); };
  S.descendantIds = function (id) {
    const out = []; const stack = [id];
    const seen = new Set([id]);
    while (stack.length) {
      const cur = stack.pop();
      for (const c of S.categories) if (c.parentId === cur && !seen.has(c.id)) {
        seen.add(c.id); out.push(c.id); stack.push(c.id);
      }
    }
    return out;
  };

  /* 构建用于前端的分类树（含题目数） */
  S.categoryTree = function () {
    const build = (parentId) => S.childrenOf(parentId).map(c => ({
      ...c, count: S.catCounts[c.id] || 0, children: build(c.id)
    }));
    return build(0);
  };

  /* 岗位 */
  S.positionsByStage = function () {
    const map = new Map();
    S.positions.forEach(p => {
      if (!map.has(p.stage)) map.set(p.stage, []);
      map.get(p.stage).push(p);
    });
    return Array.from(map.entries()).map(([stage, list]) => ({ stage, list }));
  };
  S.getPosition = id => S.posMap.get(id);
  /* 岗位完整显示名：含细分方向时为「岗位名·方向」，否则为岗位名 */
  S.posFullName = function (p) { if (!p) return ""; return p.direction ? (p.name || "") + "·" + p.direction : (p.name || ""); };
  /* 去重 key：名字 + 细分方向，同名异方向视为不同岗位 */
  S.posKey = function (p) { return (p.name || "") + "|" + (p.direction || ""); };
  S.skillsOf = function (positionId) { return S.positionSkills.filter(s => s.positionId === positionId); };
  // 一次展开技能分类，供整轮抽题和复盘复用。分类入口只统计点进去能看到的题。
  S.skillMatcher = function (skill, categoryOnly = false) {
    const ids = skill.categoryId != null
      ? new Set([skill.categoryId, ...S.descendantIds(skill.categoryId)]) : null;
    if (ids && categoryOnly) return q => ids.has(q.categoryId);
    return q => !!(ids?.has(q.categoryId) || (skill.techName &&
      (q.catName === skill.techName || (q.tags || []).includes(skill.techName))));
  };
  S.matchPosition = function (q, pos) {
    if (!pos) return false;
    // 优先按 id 精确匹配（方向岗位各自独立题库）
    const ids = q.positionIds || [];
    if (pos.id != null && ids.length) return ids.includes(pos.id);
    // 旧导入数据可能只有名字；细分岗位须匹配完整方向名。
    return !!pos.name && (q.positionNames || []).includes(S.posFullName(pos));
  };
  // 旧题库的并集同步会重新引入已摘除的岗位。只剔除双方明确记录的旧关联。
  S.mergeQuestionPositions = function (local, remote, names) {
    const ids = local.positionIds || [], incoming = remote.positionIds || [];
    const removed = new Set(remote.removedPositionIds || []);
    const locallyRemoved = new Set(local.removedPositionIds || []);
    const merged = [...new Set([...ids.filter(id => !removed.has(id) || local.updatedAt > remote.updatedAt),
      ...incoming.filter(id => !locallyRemoved.has(id) || remote.updatedAt > local.updatedAt)])];
    const labels = new Map();
    for (const q of [local, remote]) {
      (q.positionIds || []).forEach((id, i) => {
        if (q.positionNames?.[i]) labels.set(id, q.positionNames[i]);
      });
    }
    const positionIds = merged.filter(id => names.get(id) || labels.get(id));
    const positionNames = positionIds.map(id => names.get(id) || labels.get(id));
    const removedPositionIds = [...new Set([...locallyRemoved, ...removed])]
      .filter(id => !positionIds.includes(id));
    return { positionIds, positionNames, removedPositionIds };
  };
  S.questionCountForPosition = function (pos) {
    if (!pos) return 0;
    const target = typeof pos === "string" ? { name: pos } : pos;
    return S.questions.filter(q => S.matchPosition(q, target)).length;
  };
  S.getCategoryByName = function (name) { return S.categories.find(c => c.name === name); };
  /* 从当前 seed.js 的 categoryTree 展开出所有分类名（兜底，防止 IndexedDB 分类表过旧未包含新增叶子） */
  S.categoryNamesFromSeed = function () {
    if (typeof window === "undefined" || !window.SEED || !window.SEED.categoryTree) return new Set();
    const names = new Set();
    const walk = (nodes) => {
      for (const n of nodes || []) {
        if (n.name) names.add(n.name);
        if (n.children) walk(n.children);
      }
    };
    walk(window.SEED.categoryTree);
    return names;
  };
  /* 判断一个名字是否对应任何分类（DB 中已有或当前 seed 中存在） */
  S.isCategoryName = function (name) {
    if (!name) return false;
    return !!S.getCategoryByName(name) || S.categoryNamesFromSeed().has(name);
  };
  /* 隐藏岗位：岗位名与某个分类名相同，就不应该在岗位体系/岗位管理里显示（它是分类，不是岗位） */
  S.isHiddenPosition = function (p) {
    if (!p || !p.name) return false;
    return S.isCategoryName(p.name);
  };
  /* 伪岗位检测：岗位名与某个分类名相同，且没有实质关联内容（无题目、无技术栈），可安全删除 */
  S.isFakePosition = function (p) {
    if (!S.isHiddenPosition(p)) return false;
    if (S.questionCountForPosition(p) > 0) return false;
    if (S.skillsOf(p.id).length > 0) return false;
    return true;
  };

  /* 题目查询 */
  S.getQuestion = async function (id) { return await db.questions.get(id); };
  S.allQuestions = () => S.questions;
  S.published = () => S.questions.filter(q => q.status === "published");
  S.positionPool = pos => pos ? S.questions.filter(q => q.status === "published" && S.matchPosition(q, pos)) : [];
  S.skillPool = (skill, pool = S.published()) => pool.filter(S.skillMatcher(skill));
  S.mockCounts = function (size) {
    if (!size) return [];
    const limit = Math.min(20, size);
    return [5, 10, 15, 20].filter(n => n < limit).concat(limit);
  };
  // 续练跟随开卷时的题号，不受后续岗位、分类和难度调整影响。
  S.resumeQuiz = function (quiz, byId) {
    const ids = [], indices = [], answers = {}, marks = {};
    let focus = -1;
    for (const [index, source] of quiz.ids.entries()) {
      const id = byId.has(source) ? source : Number(S.removedQuestions[source]);
      if (!byId.has(id)) continue;
      let slot = ids.indexOf(id);
      if (slot < 0) {
        slot = ids.push(id) - 1;
        indices.push(index);
      }
      if (index >= quiz.i && focus < 0) focus = slot;
      const answer = quiz.answers?.[source];
      if (answer && answer !== answers[id]) answers[id] = [answers[id], answer].filter(Boolean).join("\n\n");
      if (quiz.marks?.[source] && (!marks[id] || source === id)) marks[id] = quiz.marks[source];
    }
    if (!ids.length) return null;
    return { ...quiz, ids, i: focus < 0 ? ids.length - 1 : focus, answers, marks, indices, original: quiz };
  };
  // 双端合并按原试卷的题号序列识别同一场小测。只在交卷时换成实际计分题号。
  S.quizDraft = function (view, progress) {
    const original = view.original;
    const row = { ...original, i: view.indices[progress.i], at: progress.at, left: progress.left,
      answers: { ...original.answers }, marks: { ...original.marks } };
    for (const [index, id] of view.ids.entries()) {
      const key = original.ids[view.indices[index]];
      if (progress.answers[id] != null) row.answers[key] = progress.answers[id];
      if (progress.marks[id]) row.marks[key] = progress.marks[id];
    }
    for (const [index, key] of original.ids.entries()) {
      // 同卷中两个旧题合并为一题时，答案已合并到首个位置。
      if (!view.indices.includes(index) && (view.ids.includes(key) || view.ids.includes(Number(S.removedQuestions[key])))) {
        delete row.answers[key];
        delete row.marks[key];
      }
    }
    return row;
  };
  const jobAliases = {
    Java: ["Java后端", "JDK"], Python: ["Python后端"], Go: ["Golang"],
    JavaScript: ["Java Script", "JS", "JavaScript基础"], TypeScript: ["Type Script", "TS", "TypeScript前端"],
    "Node.js": ["NodeJS", "Node.js后端"], "Next.js": ["NextJS"], Nuxt: ["Nuxt.js", "NuxtJS"],
    Vue: ["Vue.js", "VueJS"], Vue2: ["Vue 2"], Vue3: ["Vue 3"], React: ["React.js", "ReactJS"],
    Kubernetes: ["K8s"], PostgreSQL: ["Postgres"], Elasticsearch: ["Elastic Search"],
    JVM: ["JVM调优"], SQL: ["SQL基础"], Linux: ["Linux操作系统"],
    Git: ["Git版本控制"], 微服务: ["微服务架构"], 分布式: ["分布式系统"],
    "HTTP与HTTPS": ["HTTP", "HTTPS"], "TCP/IP协议": ["TCP/IP"],
    LLM: ["LLM原理", "大语言模型"], RAG: ["RAG检索增强生成", "检索增强生成"],
    "机器学习": ["机器学习基础"], "自然语言处理": ["自然语言处理NLP", "NLP"],
    "计算机视觉": ["计算机视觉CV"], Shell: ["Shell脚本"]
  };
  // ReAct 是 Agent 推理方法。把库名末尾的 .js 合并，避免 JS 专项匹配到所有框架。
  const jobText = value => String(value || "").normalize("NFKC").replace(/\bReAct\b/g, " ")
    .toLowerCase().replace(/(\w)\.js\b/g, "$1js").trim();
  const jobKey = value => jobText(value).replace(/\s+/g, "");
  function jobPattern(terms) {
    const parts = terms.slice().sort((a, b) => b.length - a.length).map(name => {
      const key = jobText(name);
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
      // 保留中英文相邻和版本号，避免把 JavaScript、MySQL、Django 拆成其他技术。
      const left = /^[a-z]/.test(key) ? "\\b" : "";
      const right = /[a-z0-9+#]$/.test(key) ? "(?![a-z]|[0-9]+[a-z])" : "";
      const suffix = key === "react" ? "(?!\\s*native\\b)" : key === "java" ? "(?!\\s*script\\b)" : "";
      return left + escaped + right + suffix;
    });
    return parts.join("|");
  }
  S.jobQuestions = function (text, status = () => "new") {
    const names = new Map();
    const add = (term, name) => {
      if (jobKey(term).length >= 2 && !names.has(jobKey(term))) names.set(jobKey(term), {term, name});
    };
    for (const [name, aliases] of Object.entries(jobAliases)) {
      // 带空格的别名同时匹配紧凑写法，例如 Vue 3 和 Vue3。
      for (const term of [...aliases, name]) add(term, name);
    }
    for (const c of S.categories) add(c.name, c.name);
    for (const skill of S.positionSkills) add(skill.techName, skill.techName);
    for (const name of ["Pinia", "Vuex", "Svelte", "LangGraph", "OpenTelemetry", "DevOps", "CI/CD", "Nginx", "Nacos", "Hadoop", "MQTT"]) add(name, name);
    const pattern = new RegExp(jobPattern([...names.values()].map(x => x.term)), "g");
    const found = new Set();
    // 先取最长词，单独列出的 Spring 和 Spring Boot 仍可各自匹配。
    for (const match of jobText(text).matchAll(pattern)) found.add(names.get(jobKey(match[0])).name);
    const groups = [...found].map(name => {
      const terms = [name, ...(jobAliases[name] || [])];
      if (name === "Vue") terms.push("Vue 2", "Vue 3");
      const categoryKeys = new Set(terms.map(jobKey));
      return { name, categoryKeys, pattern: new RegExp(jobPattern(terms)), rows: [] };
    });
    if (groups.length) {
      for (const q of S.published()) {
        const category = jobKey(q.catName);
        const tags = (q.tags || []).map(jobText);
        const title = jobText(q.title);
        for (const g of groups) {
          const rank = g.categoryKeys.has(category) ? 0 : tags.some(t => g.pattern.test(t)) ? 1 : g.pattern.test(title) ? 2 : -1;
          if (rank >= 0) g.rows.push({ q, rank, state: status(q.id) });
        }
      }
    }
    const priority = { weak: 0, new: 1, done: 2, mastered: 3 };
    for (const g of groups) {
      g.rows.sort((a, b) => priority[a.state] - priority[b.state] || a.rank - b.rank || a.q.id - b.q.id);
    }
    const hits = groups.filter(g => g.rows.length);
    return {
      groups: hits, missing: groups.filter(g => !g.rows.length).map(g => g.name),
      terms: hits.map(g => g.name), list: S.jobSelection(hits).slice(0, 10)
    };
  };
  S.jobSelection = function (groups, filter = "all") {
    const selected = new Map();
    const lists = groups.map(g => g.rows.filter(row => filter === "all" || row.state === filter));
    // 每个方向轮流取一题，多方向共用题目只出一次。
    for (let i = 0; lists.some(rows => i < rows.length); i++) {
      for (const rows of lists) {
        const q = rows[i]?.q;
        if (q) selected.set(q.id, q);
      }
    }
    return [...selected.values()];
  };
  /* 展示和练习共用题单。小题库按原顺序列出，不做分组。 */
  S.positionPlan = function (pool) {
    if (pool.length < 5) return { all: pool };
    const base = pool.filter(q => q.difficulty === "初级" || q.difficulty === "中级").slice(0, 8);
    const picked = new Set(base.map(q => q.id));
    const rest = pool.filter(q => !picked.has(q.id)).slice(0, 16);
    return { base, adv: rest.slice(0, 8), sprint: rest.slice(8), all: base.concat(rest) };
  };

  /* 收藏 / 历史 */
  S.isFavorite = async function (qid) { const r = await db.favorites.where("questionId").equals(qid).first(); return !!r; };
  S.addFavorites = async function (ids) {
    const count = await db.transaction("rw", db.questions, db.favorites, async () => {
      const existing = await db.favorites.where("questionId").anyOf(ids).keys();
      const missing = [...new Set(ids)].filter(id => !existing.includes(id));
      if (!missing.length) return 0;
      const questions = (await db.questions.bulkGet(missing)).filter(Boolean);
      const createdAt = Date.now();
      await db.favorites.bulkAdd(questions.map(q => ({ questionId: q.id, createdAt })));
      await db.questions.bulkPut(questions.map(q => ({ ...q, favorites: (q.favorites || 0) + 1 })));
      return questions.length;
    });
    if (count) await S.reload();
    return count;
  };
  S.toggleFavorite = async function (qid) {
    const r = await db.favorites.where("questionId").equals(qid).first();
    const q = await db.questions.get(qid);
    if (r) {
      await db.favorites.delete(r.id);
      if (q) await db.questions.update(qid, { favorites: Math.max(0, (q.favorites || 0) - 1) });
      await S.reload();
      return false;
    }
    await db.favorites.add({ questionId: qid, createdAt: Date.now() });
    if (q) await db.questions.update(qid, { favorites: (q.favorites || 0) + 1 });
    await S.reload();
    return true;
  };
  S.getFavorites = async function () {
    const fs = await db.favorites.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const qs = await db.questions.bulkGet(fs.map(f => f.questionId));
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return fs.filter(f => qmap.has(f.questionId)).map(f => qmap.get(f.questionId));
  };
  S.addHistory = async function (qid) {
    const existing = await db.histories.where("questionId").equals(qid).first();
    if (existing) await db.histories.delete(existing.id);
    /* views：重访计数（第 1 次访问记 1），「看过 N 次」是薄弱信号 */
    await db.histories.add({ questionId: qid, createdAt: Date.now(), views: ((existing && existing.views) || 0) + 1 });
    const all = await db.histories.toArray();
    if (all.length > 300) { all.sort((a, b) => a.createdAt - b.createdAt); for (const h of all.slice(0, all.length - 300)) await db.histories.delete(h.id); }
  };
  S.removeHistory = async function (qid) {
    await db.histories.where("questionId").equals(qid).delete();
  };
  S.getHistories = async function () {
    const hs = await db.histories.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const qs = await db.questions.bulkGet(hs.map(h => h.questionId));
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return hs.filter(h => qmap.has(h.questionId)).map(h => ({ q: qmap.get(h.questionId), at: h.createdAt, views: h.views || 1 }));
  };
  /* 一次性修复：历史上路由字符串 id 被直接写入 histories（questionId 为字符串），
     导致读取时 bulkGet 数字主键全部 miss（浏览历史页永远为空）。
     把字符串 questionId 转为数字并去重（已存在数字行只保留最早/既有行，删字符串行）。 */
  S.repairHistoryIds = async function () {
    const rows = await db.histories.toArray();
    const bad = rows.filter(h => typeof h.questionId !== "number" && /^\d+$/.test(String(h.questionId)));
    if (!bad.length) return 0;
    const numIds = new Set(rows.filter(h => typeof h.questionId === "number").map(h => h.questionId));
    let fixed = 0;
    for (const b of bad) {
      await db.histories.delete(b.id);
      const nid = parseInt(b.questionId);
      if (!numIds.has(nid)) { numIds.add(nid); await db.histories.add({ questionId: nid, createdAt: b.createdAt }); fixed++; }
    }
    return fixed;
  };

  /* 薄弱题本：标记「不熟悉 / 不会」的题目持久化收集
     关联键同时存 questionId 与 title 双重冗余：题目以 Dexie 自增主键(id)入库，
     云端同步 clear+bulkAdd 或本地重建都可能让 id 错位于"另一道题"，
     因此取回时若按 id 找不到（或题目已被删除），用 title 兜底定位原题。 */
  /* ---------- 错题重练（艾宾浩斯记忆曲线调度） ----------
     间隔序列：5分钟 → 30分钟 → 12小时 → 1天 → 2天 → 4天 → 7天 → 15天
     会了：box+1 并按新间隔排期；还不会：回到 box=0，5分钟后重来。 */
  S.EBBS = [5 * 60e3, 30 * 60e3, 12 * 3600e3, 864e5, 2 * 864e5, 4 * 864e5, 7 * 864e5, 15 * 864e5];
  S.EBBS_LABEL = ["5分钟", "30分钟", "12小时", "1天", "2天", "4天", "7天", "15天"];
  S.weakLabel = w => {
    if (!["unknown","familiar"].includes(w.marked)) return "历史标记 · 待复习";
    const repeated = w.updatedAt > w.createdAt && (!w.lastOkAt || w.updatedAt > w.lastOkAt);
    return (repeated ? "反复答错" : "首次答错") + (w.marked === "familiar" ? " · 不熟悉" : " · 不会");
  };
  S.addWeak = async function (qid, marked) {
    const q = await db.questions.get(qid);
    const title = q ? (q.title || "") : "";
    const now = Date.now();
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    const repeated = !!existing;
    const box = marked === "familiar" && !repeated ? 1 : 0;
    const wait = repeated && marked === "unknown" ? 2 * 60e3 : S.EBBS[box];
    const values = { marked, title, updatedAt: now, box, dueAt: now + wait };
    if (existing) await db.weakBank.update(existing.id, values);
    else await db.weakBank.add({ questionId: qid, createdAt: now, ...values });
    S.weakCount = await db.weakBank.count();
  };
  S.removeWeak = async function (qid) {
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    if (existing) { await db.weakBank.delete(existing.id); S.weakCount = await db.weakBank.count(); }
  };
  S.isWeak = async function (qid) { const r = await db.weakBank.where("questionId").equals(qid).first(); return !!r; };
  /* 单题复习详情：详情页展示记忆曲线状态用（box 阶段 / 下次到期时间） */
  S.reviewDelay = dueAt => {
    const minutes = Math.ceil((dueAt - Date.now()) / 60000);
    if (minutes <= 0) return "待复习";
    if (minutes < 60) return minutes + "分钟后";
    if (minutes < 1440) return Math.ceil(minutes / 60) + "小时后";
    return Math.ceil(minutes / 1440) + "天后";
  };
  S.weakInfo = async function (qid) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return null;
    if (!w.dueAt) { w.box = 0; w.dueAt = (w.createdAt || Date.now()) + S.EBBS[0]; }
    return { box: w.box || 0, dueAt: w.dueAt, marked: w.marked || "" };
  };
  S.getWeakQuestions = async function () {
    const ws = await db.weakBank.toArray();
    ws.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
    const out = [], seen = new Set();
    for (const w of ws) {
      let q = null;
      if (w.questionId != null) q = await db.questions.get(w.questionId);     // 主关联：稳定 id
      if (!q && w.title) q = await db.questions.where("title").equals(w.title).first();  // 兜底：title
      if (q && q.status === "published") {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        q._weakMarked = w.marked;   // 标记类型（familiar/unknown），供前端展示
        out.push(q);
      }
    }
    return out;
  };
  S.clearWeak = async function () { await db.weakBank.clear(); S.weakCount = 0; };
  S.weakList = async function () {
    const ws = await db.weakBank.toArray();
    const now = Date.now(); const due = [], upcoming = [];
    for (const w of ws) {
      if (!w.dueAt) { w.box = 0; w.dueAt = (w.createdAt || now) + S.EBBS[0]; db.weakBank.update(w.id, { box: 0, dueAt: w.dueAt }); }
      let q = null;
      if (w.questionId != null) q = await db.questions.get(w.questionId);
      if (!q && w.title) q = await db.questions.where("title").equals(w.title).first();
      if (!q || q.status !== "published") continue;
      w._q = q;
      (w.dueAt <= now ? due : upcoming).push(w);
    }
    due.sort((a, b) => a.dueAt - b.dueAt);
    upcoming.sort((a, b) => a.dueAt - b.dueAt);
    return { due, upcoming };
  };
  S.weakGrade = async function (qid, ok) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return;
    const now = Date.now();
    if (ok) { const nb = Math.min((w.box || 0) + 1, S.EBBS.length - 1); await db.weakBank.update(w.id, { box: nb, dueAt: now + S.EBBS[nb], lastOkAt: now, updatedAt: now }); }
    else await db.weakBank.update(w.id, { box: 0, dueAt: now + S.EBBS[0], updatedAt: now });
  };
  S.incViews = async function (qid) { const q=await db.questions.get(qid);if(q){const views=(q.views||0)+1;await db.questions.update(qid,{views});const local=S.questions.find(row=>row.id===qid);if(local)local.views=views;} };

  /* 题目版本与 CRUD */
  S.addQuestion = async function (data) {
    const now = Date.now();
    const id = await db.questions.add({
      categoryId: data.categoryId ?? null,
      title: data.title || "未命名题目",
      body: data.body || "",
      answer: data.answer || "",
      difficulty: data.difficulty || "中级",
      type: Search.questionType(data.type) || "简答题",
      positionIds: data.positionIds || [],
      positionNames: data.positionNames || [],
      years: data.years || "",
      tags: data.tags || [],
      source: data.source || "manual",
      aiScore: data.aiScore || 0,
      status: data.status || "draft",
      views: 0, favorites: 0,
      relatedIds: data.relatedIds || [],
      remark: data.remark || "",
      createdAt: now, updatedAt: now
    });
    return id;
  };
  S.updateQuestion = async function (id, data) {
    if (data.type) data = { ...data, type: Search.questionType(data.type) };
    const old = await db.questions.get(id);
    if (old) {
      const v = (await db.questionVersions.where("questionId").equals(id).count()) + 1;
      await db.questionVersions.add({ questionId: id, version: v, snapshot: old, createdAt: Date.now() });
      if (data.positionIds) {
        const removedPositionIds = [...new Set([...(old.removedPositionIds || []), ...(old.positionIds || [])])]
          .filter(pid => !data.positionIds.includes(pid));
        data = { ...data, removedPositionIds };
      }
    }
    await db.questions.update(id, Object.assign({}, data, { updatedAt: Date.now() }));
  };
  S.deleteQuestion = async function (id) {
    await db.questions.delete(id);
    await db.questionVersions.where("questionId").equals(id).delete();
  };
  S.duplicateQuestion = async function (id) {
    const q = await db.questions.get(id);
    if (!q) return null;
    const now = Date.now();
    const copy = Object.assign({}, q);
    delete copy.id;
    copy.title = q.title + "（副本）";
    copy.status = "draft";
    copy.views = 0; copy.favorites = 0;
    copy.createdAt = now; copy.updatedAt = now;
    return await db.questions.add(copy);
  };
  S.versionsOf = function (id) { return db.questionVersions.where("questionId").equals(id).reverse().sortBy("version"); };
  S.restoreVersion = async function (versionId) {
    const v = await db.questionVersions.get(versionId);
    if (!v) return;
    const snap = v.snapshot;
    const { id, createdAt } = snap;
    await db.questions.update(v.questionId, Object.assign({}, snap, { id: v.questionId, updatedAt: Date.now() }));
  };

  /* 分类 / 岗位 管理 */
  S.addCategory = async function (parentId, data) {
    const siblings = S.childrenOf(parentId);
    return await db.categories.add({
      parentId: parentId || 0, name: data.name, icon: data.icon || "📁", era: data.era || "",
      description: data.description || "", sort: siblings.length, depth: parentId ? (S.catMap.get(parentId).depth + 1) : 0, status: "active"
    });
  };
  S.updateCategory = async function (id, data) { await db.categories.update(id, data); };
  S.deleteCategory = async function (id) {
    const cnt = S.catCounts[id] || 0;
    if (cnt > 0) return { error: "hasQuestions", count: cnt };
    // 递归删子分类
    const kids = S.childrenOf(id);
    for (const k of kids) { const r = await S.deleteCategory(k.id); if (r && r.error) return r; }
    await db.categories.delete(id);
    return { ok: true };
  };
  S.addPosition = async function (data) {
    const categoryId = data.categoryId != null ? data.categoryId : null;
    const category = categoryId != null ? (S.catName(categoryId) || data.category || "") : (data.category || "");
    return await db.positions.add({ name: data.name, direction: data.direction || "", stage: data.stage || "未分类", tag: data.tag || "", category: category, categoryId: categoryId, description: data.description || "", demand: data.demand || "中", sort: 0, status: "active" });
  };
  S.updatePosition = async function (id, data) {
    if (data.categoryId != null) data.category = S.catName(data.categoryId) || data.category || "";
    await db.positions.update(id, data);
  };
  S.deletePosition = async function (id) { await db.positions.delete(id); await db.positionSkills.where("positionId").equals(id).delete(); };
  S.addPositionSkill = async function (data) { return await db.positionSkills.add(data); };
  S.deletePositionSkill = async function (id) { await db.positionSkills.delete(id); };

  /* 统计 */
  S.stats = async function () {
    const qs = S.questions;
    const byDiff = {}, byType = {}, bySource = {}, byAiBand = { "0-59": 0, "60-79": 0, "80-89": 0, "90-100": 0 };
    qs.forEach(q => {
      byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1;
      byType[q.type] = (byType[q.type] || 0) + 1;
      bySource[q.source] = (bySource[q.source] || 0) + 1;
      const s = q.aiScore || 0;
      if (s < 60) byAiBand["0-59"]++; else if (s < 80) byAiBand["60-79"]++; else if (s < 90) byAiBand["80-89"]++; else byAiBand["90-100"]++;
    });
    // 分类题目数分布（仅一级）
    const byCat = {};
    S.childrenOf(0).forEach(c => { byCat[c.name] = S.catCounts[c.id] || 0; });
    // 岗位题目数 top
    const byPos = {};
    qs.forEach(q => (q.positionNames || []).forEach(n => byPos[n] = (byPos[n] || 0) + 1));
    // 不足/空分类
    const insufficient = [], empty = [];
    S.childrenOf(0).forEach(c => {
      const n = S.catCounts[c.id] || 0;
      if (n === 0) empty.push(c.name); else if (n < 5) insufficient.push({ name: c.name, count: n });
    });
    const aiLogs = await db.aiGenerateLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const importLogs = await db.importLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const recent = qs.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 10);
    const topFav = qs.slice().sort((a, b) => (b.favorites || 0) - (a.favorites || 0)).slice(0, 10);
    return {
      total: qs.length, published: qs.filter(q => q.status === "published").length,
      draft: qs.filter(q => q.status === "draft").length, offline: qs.filter(q => q.status === "offline").length,
      ai: qs.filter(q => q.source === "ai").length, manual: qs.filter(q => q.source === "manual").length,
      import: qs.filter(q => q.source === "import").length,
      categories: S.categories.length, positions: S.positions.length,
      byDiff, byType, bySource, byAiBand, byCat, byPos, insufficient, empty, aiLogs, importLogs, recent, topFav
    };
  };

  /* 备份日志 */
  S.logAI = async function (rec) { await db.aiGenerateLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };
  S.logImport = async function (rec) { await db.importLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };

  window.Services = S;
})();
