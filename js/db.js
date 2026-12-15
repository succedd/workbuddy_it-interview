/* =========================================================================
 *  db.js  —  Dexie/IndexedDB 封装 + 初始数据写入
 * ========================================================================= */
(function () {
  "use strict";

  if (typeof Dexie === "undefined") {
    console.error("Dexie 未加载");
  }
  const db = new Dexie("it_interview_hub");
  db.version(1).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key"
  });
  db.version(2).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt"
  });

  /* v3：每日打卡表（今日5题完成记录），随个人数据云同步，换设备不丢 */
  db.version(3).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt",
    dailyDone: "++id, day"
  });

  /* v4：个人题目批注不随题库快照发布，也不会改动 questions 表本身。 */
  db.version(4).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt",
    dailyDone: "++id, day",
    notes: "++id, questionId, updatedAt"
  });

  // 同步基线与退出后的账号缓存独立存放，不进入管理员 settings 备份。
  db.version(5).stores({ learningSync: "owner" });
  const DB = { db };

  DB.getSetting = async function (key) {
    const r = await db.settings.get(key);
    return r ? r.value : undefined;
  };
  DB.setSetting = async function (key, value) {
    await db.settings.put({ key, value });
  };
  DB.isInitialized = async function () { return !!(await DB.getSetting("initialized")); };

  /* ---------- 写入初始数据 ----------
     性能说明（2026-10-06 移动端优化）：
     原实现每写一条就 `await db.xxx.add()`，也就是**每条记录一个 IndexedDB 事务**。
     实测首次访问时这段要 3.8 秒（脚本 1.13s 全部就绪，下一个网络请求 4.93s 才出现，
     中间全是这段的等待）——而移动端 IO 更慢，是首屏「一直转圈」的主因。
     现改为「收集成数组 + bulkAdd 一次性写入」：
       · 分类/岗位/技能/题目各自一个事务，而不是几百个；
       · 用 bulkAdd 的 allKeys 选项拿回自增主键，语义与原逐条 add 完全一致
         （nameToCat 深层覆盖、nameToPos 只记首个同名 都保持不变）。
     这样既没有改变写入结果的顺序（数组顺序即原循环顺序），也没有改变任何映射。 */
  DB.seed = async function (onProgress) {
    if (await DB.isInitialized()) return false;
    const S = window.SEED;
    const nameToCat = new Map();   // 分类名 -> id（深层覆盖）
    const nameToPos = new Map();   // 岗位名 -> id
    const now = Date.now();

    /* 1) 分类树：按「同层一次性 bulkAdd」写，再递归下一层。
       必须先拿到本层所有 id 才能建子层，所以分层批量而不是全树一把写。 */
    const seedCat = async (nodes, parentId, depth) => {
      if (!nodes || !nodes.length) return;
      const recs = nodes.map((n, i) => ({
        parentId: parentId || 0,
        name: n.name,
        icon: n.icon || "📁",
        era: n.era || "",
        description: "",
        sort: i,
        depth: depth,
        status: "active"
      }));
      const keys = await db.categories.bulkAdd(recs, { allKeys: true });
      const nextLayer = [];
      nodes.forEach((n, i) => {
        nameToCat.set(n.name, keys[i]);
        if (n.children) nextLayer.push([n.children, keys[i], depth + 1]);
      });
      for (const job of nextLayer) await seedCat(job[0], job[1], job[2]);
    };
    if (onProgress) onProgress("写入技术分类…");
    await seedCat(S.categoryTree, 0, 0);

    // 2) 岗位（树中所有节点都建记录，便于引用；支持细分方向 direction）
    const flatPos = [];
    const walkPos = (nodes, stage, tag, parentName) => {
      nodes.forEach(n => {
        const isObj = typeof n === "object";
        const nm = isObj ? n.name : n;
        const dir = isObj ? (n.direction || "") : "";
        flatPos.push({ name: nm, stage, tag, category: parentName || "", direction: dir, description: "", demand: "中" });
        if (isObj && n.children) walkPos(n.children, stage, tag, nm);
      });
    };
    S.positionStages.forEach(st => walkPos(st.children, st.stage, st.tag, ""));
    if (onProgress) onProgress("写入岗位体系…");
    const seenPosKeys = new Set();
    const posRecs = [];
    for (const p of flatPos) {
      const key = (p.name || "") + "|" + (p.direction || "");
      if (seenPosKeys.has(key)) continue; // 同名且同方向只写入一次
      seenPosKeys.add(key);
      posRecs.push({
        name: p.name, stage: p.stage, tag: p.tag, category: p.category,
        direction: p.direction || "", description: p.description, demand: p.demand, sort: 0, status: "active"
      });
    }
    if (posRecs.length) {
      const posKeys = await db.positions.bulkAdd(posRecs, { allKeys: true });
      posRecs.forEach((p, i) => {
        if (!nameToPos.has(p.name)) nameToPos.set(p.name, posKeys[i]); // 首条同名岗位供技术栈关联使用
      });
    }

    // 3) 岗位技术栈（一次收集后批量写）
    if (onProgress) onProgress("写入岗位技术栈…");
    const skillRecs = [];
    for (const posName in S.positionSkills) {
      const pid = nameToPos.get(posName);
      if (pid == null) continue;
      const grp = S.positionSkills[posName];
      const collect = (list, required) => {
        for (const s of (list || [])) {
          skillRecs.push({
            positionId: pid,
            categoryId: nameToCat.get(s.tech) || null,
            techName: s.tech,
            stars: s.stars || 3,
            depth: s.depth || "了解",
            required: required
          });
        }
      };
      collect(grp.required, true);
      collect(grp.bonus, false);
    }
    if (skillRecs.length) await db.positionSkills.bulkAdd(skillRecs);

    // 4) 示例题目（一次收集后批量写）
    const resolveCat = (path) => {
      if (!path) return null;
      for (const name of path) { if (nameToCat.has(name)) return nameToCat.get(name); }
      for (const name of path.slice().reverse()) { if (nameToCat.has(name)) return nameToCat.get(name); }
      return null;
    };
    const total = S.questions.length;
    const qRecs = S.questions.map(q => {
      const posIds = (q.positionNames || []).map(n => nameToPos.get(n)).filter(x => x != null);
      return {
        categoryId: resolveCat(q.catPath),
        title: q.title,
        body: q.body,
        answer: q.answer,
        difficulty: q.difficulty,
        type: q.type,
        positionIds: posIds,
        positionNames: q.positionNames || [],
        years: q.years || "",
        tags: q.tags || [],
        source: q.source || "seed",
        aiScore: q.aiScore || 80,
        status: q.status || "published",
        views: q.views || 0,
        favorites: q.favorites || 0,
        relatedIds: [],
        remark: "",
        createdAt: now,
        updatedAt: now
      };
    });
    if (onProgress) onProgress("写入题目 0/" + total);
    if (qRecs.length) await db.questions.bulkAdd(qRecs);
    if (onProgress) onProgress("写入题目 " + total + "/" + total);

    await DB.setSetting("initialized", true);
    await DB.setSetting("seedAt", now);
    if (onProgress) onProgress("初始化完成");
    return true;
  };

  /* 恢复示例数据（追加合并，不覆盖） */
  DB.resetSeedAppend = async function () {
    const S = window.SEED;
    const nameToCat = new Map();
    (await db.categories.toArray()).forEach(c => nameToCat.set(c.name, c.id));
    const nameToPos = new Map();
    (await db.positions.toArray()).forEach(p => { if (!nameToPos.has(p.name)) nameToPos.set(p.name, p.id); });
    let added = 0;
    const resolveCat = (path) => { if (!path) return null; for (const n of path) if (nameToCat.has(n)) return nameToCat.get(n); return null; };
    for (const q of S.questions) {
      const exists = await db.questions.where("title").equals(q.title).first();
      if (exists) continue;
      const posIds = (q.positionNames || []).map(n => nameToPos.get(n)).filter(x => x != null);
      await db.questions.add({
        categoryId: resolveCat(q.catPath), title: q.title, body: q.body, answer: q.answer,
        difficulty: q.difficulty, type: q.type, positionIds: posIds, positionNames: q.positionNames || [],
        years: q.years || "", tags: q.tags || [], source: "seed", aiScore: q.aiScore || 80,
        status: "published", views: 0, favorites: 0, relatedIds: [], remark: "",
        createdAt: Date.now(), updatedAt: Date.now()
      });
      added++;
    }
    return added;
  };

  /* 迁移：清理重复岗位记录（同名岗位只保留 id 最小的一条） */
  DB.migrateDedupPositions = async function () {
    const MIGRATION_KEY = "migrated_dedup_positions_v2";
    if (await DB.getSetting(MIGRATION_KEY)) return 0;
    const all = await db.positions.toArray();
    const byKey = new Map();
    for (const p of all) {
      // 去重 key 同时看名字与细分方向：同名但方向不同的岗位视为不同岗位，保留
      const key = (p.name || "") + "|" + (p.direction || "");
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(p);
    }
    let removed = 0;
    for (const [key, list] of byKey) {
      if (list.length <= 1) continue;
      // 按 id 升序，保留第一条，删除其余（仅删除真正同名字同方向的重复）
      list.sort((a, b) => a.id - b.id);
      const dupIds = list.slice(1).map(p => p.id);
      for (const did of dupIds) {
        await db.positions.delete(did);
        await db.positionSkills.where("positionId").equals(did).delete();
        removed++;
      }
    }
    if (removed > 0) await DB.setSetting(MIGRATION_KEY, true);
    return removed;
  };

  /* 迁移：合并同名同路径的重复分类（2026-10-19）
     旧版本地库 / 种子与云端分类 id 不同，会在树里留下同名重复分支
     （典型：两个「数据库与数据存储 → 非关系型数据库 → Redis」）。
     按「父链 + 名称」分组，保留题目更多 / 被技能引用 / id 更小的一条，
     把另一条的题目与技能改挂到保留项后删除；父节点被合并时同步重定向 parentId。
     每次启动都跑（无重复时只读分类表就返回），幂等，不依赖云端。 */
  DB.migrateMergeDuplicateCategories = async function () {
    const cats = await db.categories.toArray();
    if (cats.length < 2) return 0;
    const byId = new Map(cats.map(c => [c.id, c]));
    const pathKey = (c) => {
      const parts = []; let x = c; let guard = 0;
      while (x && guard++ < 20) { parts.unshift(String(x.name || "").trim()); x = byId.get(x.parentId); }
      return parts.join("\u0000");
    };
    const groups = new Map();
    for (const c of cats) {
      const k = pathKey(c);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c);
    }
    const dupGroups = [...groups.values()].filter(g => g.length > 1);
    if (!dupGroups.length) return 0;
    const dupIds = new Set(dupGroups.flat().map(c => c.id));
    const qCnt = {}, sCnt = {};
    const qs = await db.questions.where("categoryId").anyOf([...dupIds]).toArray();
    for (const q of qs) qCnt[q.categoryId] = (qCnt[q.categoryId] || 0) + 1;
    const ss = await db.positionSkills.where("categoryId").anyOf([...dupIds]).toArray();
    for (const s of ss) sCnt[s.categoryId] = (sCnt[s.categoryId] || 0) + 1;
    let merged = 0;
    const drop2keep = new Map();
    await db.transaction("rw", [db.categories, db.questions, db.positionSkills], async () => {
      for (const group of dupGroups) {
        const rank = c => [sCnt[c.id] ? 1 : 0, qCnt[c.id] || 0, -c.id];
        const sorted = group.slice().sort((a, b) => {
          const ra = rank(a), rb = rank(b);
          for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return rb[i] - ra[i];
          return 0;
        });
        const keep = sorted[0];
        for (let i = 1; i < sorted.length; i++) drop2keep.set(sorted[i].id, keep.id);
      }
      for (const [dropId, keepId] of drop2keep) {
        await db.questions.where("categoryId").equals(dropId).modify({ categoryId: keepId });
        await db.positionSkills.where("categoryId").equals(dropId).modify({ categoryId: keepId });
        await db.categories.delete(dropId);
        merged++;
      }
      const remain = await db.categories.toArray();
      for (const c of remain) {
        const nk = drop2keep.get(c.parentId);
        if (nk != null) await db.categories.update(c.id, { parentId: nk });
      }
    });
    return merged;
  };

  /* 迁移：清理与分类同名的伪岗位（如把“腾讯云”误建成岗位）
     注意：此清理每次启动都会执行（不做一次性开关），确保任何时期误建的空岗位都能被及时清除。
     仅删除「名字与分类冲突 + 无题目 + 无技术栈」的岗位，已有关联内容的岗位不会被误删（仅在前端隐藏）。 */
  DB.migrateRemoveFakePositions = async function () {
    // 分类名同时以 IndexedDB 和当前 seed.js 的 categoryTree 为准，防止 DB 分类表过旧
    const cats = await db.categories.toArray();
    const catNameSet = new Set(cats.map(c => c.name));
    if (typeof window !== "undefined" && window.SEED && Array.isArray(window.SEED.categoryTree)) {
      const walk = (nodes) => {
        for (const n of nodes || []) {
          if (n.name) catNameSet.add(n.name);
          if (n.children) walk(n.children);
        }
      };
      walk(window.SEED.categoryTree);
    }
    const allPositions = await db.positions.toArray();

    /* 短路（2026-10-06 移动端优化）：本函数只为清理「名字与分类同名的空岗位」。
       第一步只对着岗位表和分类名集合筛候选——若一个候选都没有（正常情况就是没有），
       就不必再读 questions / positionSkills 这两张大表。
       实测 1540 题时 `db.questions.toArray()` 是启动链里最重的一次全表读，
       而本函数在**每次启动**都会跑、且刻意没有一次性开关。
       逻辑等价：岗位名不与任何分类同名时，下面的循环一个都不会命中，结果必然是 0。 */
    if (!allPositions.some(p => catNameSet.has(p.name))) return 0;

    const allQuestions = await db.questions.toArray();
    const allSkills = await db.positionSkills.toArray();

    /* 性能（2026-10-06 移动端优化）：原实现对每个岗位都做
       `allQuestions.some(q => q.positionNames.includes(p.name) || ...)`，
       即 O(岗位数 × 题数)。1540 题 / 142 岗位时约 22 万次数组比较，
       且这段在**每次启动**都跑（本函数刻意没有一次性开关）。
       改为先各扫一遍建立索引，判定降到 O(1) 查表。语义完全等价：
       原来问的是「是否存在某题引用了该岗位名/id」，现在问的是同一件事。 */
    const qPosNames = new Set();
    const qPosIds = new Set();
    for (const q of allQuestions) {
      for (const n of (q.positionNames || [])) qPosNames.add(n);
      for (const i of (q.positionIds || [])) qPosIds.add(i);
    }
    const skillPosIds = new Set();
    for (const s of allSkills) skillPosIds.add(s.positionId);
    const catNameById = new Map();
    for (const c of cats) catNameById.set(c.id, c.name);

    let removed = 0;
    for (const p of allPositions) {
      if (!catNameSet.has(p.name)) continue;                 // 名字不与分类冲突
      if (p.categoryId && catNameById.has(p.categoryId) && catNameById.get(p.categoryId) !== p.name) continue; // 已关联到其它分类
      const hasQ = qPosNames.has(p.name) || qPosIds.has(p.id);
      if (hasQ) continue;
      if (skillPosIds.has(p.id)) continue;
      await db.positions.delete(p.id);
      removed++;
    }
    return removed;
  };

  /* 迁移：为“公有云售后技术支持”预置细分方向示例岗位（大客户答疑 / 监控运维 / 售前技术咨询 / 驻场交付）
     仅针对已有该基础岗位的用户库追加方向细分，方便直接看到“一岗多向”效果；已存在同名同方向的岗位则跳过（幂等）。 */
  DB.migrateSeedDirectionExamples = async function () {
    const MIGRATION_KEY = "migrated_direction_examples_v1";
    if (await DB.getSetting(MIGRATION_KEY)) return 0;
    const baseName = "公有云售后技术支持";
    const dirs = [
      { d: "大客户答疑", tag: "售后支持", desc: "纯解答大客户的产品售后问题、工单处理与客情维护" },
      { d: "监控运维", tag: "售后支持", desc: "盯监控、告警响应、稳定性保障与故障排查" },
      { d: "售前技术咨询", tag: "售后支持", desc: "技术方案咨询、POC 支持，配合销售打单" },
      { d: "驻场交付", tag: "售后支持", desc: "驻客户现场实施交付、环境部署与培训" }
    ];
    const all = await db.positions.toArray();
    const base = all.find(p => p.name === baseName && (!p.direction || p.direction === ""));
    if (!base) { await DB.setSetting(MIGRATION_KEY, true); return 0; }
    const existKeys = new Set(
      all.filter(p => p.name === baseName && p.direction)
         .map(p => p.name + "|" + p.direction)
    );
    let added = 0;
    for (const item of dirs) {
      const key = baseName + "|" + item.d;
      if (existKeys.has(key)) continue;
      const id = await db.positions.add({
        name: baseName,
        stage: base.stage || "大数据与云计算时代",
        tag: item.tag,
        category: base.category || "",
        categoryId: base.categoryId != null ? base.categoryId : null,
        direction: item.d,
        description: item.desc,
        demand: base.demand || "中",
        sort: 0,
        status: "active"
      });
      // 复制基础岗位的技术栈，方便直接看到结构
      const skills = await db.positionSkills.where("positionId").equals(base.id).toArray();
      for (const sk of skills) {
        await db.positionSkills.add({
          positionId: id, categoryId: sk.categoryId != null ? sk.categoryId : null,
          techName: sk.techName, stars: sk.stars || 3, depth: sk.depth || "了解", required: sk.required
        });
      }
      added++;
    }
    if (added > 0) await DB.setSetting(MIGRATION_KEY, true);
    return added;
  };

  /* ---------- 个人批注（题目详情页「我的批注」） ---------- */
  DB.noteGet = async function (questionId) {
    const rows = await db.notes.where("questionId").equals(questionId).toArray();
    return rows.length ? rows[rows.length - 1] : null;
  };
  DB.noteSet = async function (questionId, text) {
    const val = (text == null ? "" : String(text));
    const rows = await db.notes.where("questionId").equals(questionId).toArray();
    if (!val.trim()) {                     // 内容清空 = 删除该题批注
      for (const r of rows) await db.notes.delete(r.id);
      return null;
    }
    const now = Date.now();
    if (rows.length) {
      const keep = rows[0];
      await db.notes.update(keep.id, { text: val, updatedAt: now });
      for (const r of rows.slice(1)) await db.notes.delete(r.id);   // 清理历史重复记录
      return { id: keep.id, questionId, text: val, updatedAt: now };
    }
    const id = await db.notes.add({ questionId, text: val, updatedAt: now });
    return { id, questionId, text: val, updatedAt: now };
  };
  DB.notesAll = async function () {        // 全部批注（按更新时间倒序）
    const all = await db.notes.toArray();
    return all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  };

  window.DB = DB;
})();
