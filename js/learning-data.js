/* 个人学习数据。文件里的字段只能映射到下列学习记录，不接受任意设置键。 */
(function () {
  "use strict";
  const format = "itinterview-learning";
  const db = DB.db;
  const tables = ["favorites", "histories", "weakBank", "dailyDone", "notes"];
  const labels = {
    profile: "备考目标", plan: "每日题单", routes: "岗位计划", mastered: "掌握标记",
    favorites: "收藏", histories: "浏览历史", weakBank: "错题排期", dailyDone: "每日完成",
    notes: "批注", reviews: "复习打卡", practices: "练习和 JD 题单", mocks: "模拟面试",
    quizzes: "未交卷小测", reports: "小测复盘", summaries: "小测统计", interviews: "面试成绩"
  };
  const localKeys = {
    profile: "iti_profile", plan: "iti_daily_plan", practices: "iti_practice_v1",
    mocks: "iti_mock_v1", quizzes: "iti_quiz_state"
  };
  const settings = { mastered: "roadmapMastered", routes: "roadmapRoutes", reports: "quizResults", interviews: "mockResults" };
  const array = value => value == null ? [] : Array.isArray(value) ? value : [value];
  const parse = key => JSON.parse(localStorage.getItem(key) || "null");
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const natural = n => Number.isSafeInteger(n) && n >= 0;
  const date = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    new Date(v).toISOString().slice(0, 10) === v;
  const session = v => typeof v === "string" && /^[a-z0-9]+-[a-z0-9]+$/.test(v);
  const attempt = v => session(v) || positive(v);
  const ids = (a, max = 50000) => Array.isArray(a) && a.length && a.length <= max &&
    a.every(positive) && new Set(a).size === a.length;
  const check = condition => { if (!condition) throw new Error("记录格式不正确"); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const pick = (r, keys) => Object.fromEntries(keys.split(" ").filter(k => r[k] != null).map(k => [k, r[k]]));
  const byDate = (a,b) => b.at - a.at;
  const object = v => v && typeof v === "object" && !Array.isArray(v);

  function practiceUrl(value) {
    check(typeof value === "string" && value.startsWith("/practice?"));
    const url = new URL(value, location.origin);
    const p = url.searchParams;
    check(!url.hash && ["all","pos","cat","weak","hist","featured","roadmap","jd","mock","quiz","interview"].includes(p.get("scope")));
    if (p.get("scope") === "interview") {
      check([...p].length === 2 && p.has("ids") && ids(p.get("ids").split(",").map(Number), 50));
    }
    for (const [key, v] of p) {
      check(p.getAll(key).length === 1);
      if (["pos", "cat", "week"].includes(key)) check(/^\d+$/.test(v));
      else if (key === "sheet") check(session(v));
      else if (key === "ids") check(/^\d+(,\d+){0,49}$/.test(v));
      else if (key === "mode") check(["seq", "random"].includes(v));
      else if (key === "diff") check(["初级","中级","高级","专家"].includes(v));
      else if (key === "all" || key === "run") check(v === "1");
      else check(key === "scope");
    }
    return "/practice?" + p.toString();
  }
  function exercise(kind, r) {
    const quiz = kind === "quizzes" || kind === "reports";
    check(ids(r.ids, quiz ? 50 : kind === "mocks" ? 20 : 50000));
    const row = { ids: r.ids, marks: {}, at: r.at ?? 0 };
    check(natural(row.at));
    if (kind !== "reports") {
      check(natural(r.i) && r.i < r.ids.length);
      row.i = r.i;
    }
    for (const id of r.ids) {
      const mark = r.marks?.[id];
      if (mark == null) continue;
      check(["master","unknown"].includes(mark) || (!quiz && mark === "familiar"));
      row.marks[id] = mark;
    }
    if (quiz) {
      row.attempt = r.attempt || r.at || 1;
      check(attempt(row.attempt));
      row.answers = {};
      for (const id of r.ids) if (r.answers?.[id] != null) {
        check(typeof r.answers[id] === "string");
        row.answers[id] = r.answers[id];
      }
      if (kind === "reports") {
        check(positive(r.duration) && typeof r.scope === "string");
        return { ...row, duration: r.duration, scope: r.scope };
      }
      check(typeof r.key === "string" && /^quiz\|\d*\|\d*\|(初级|中级|高级|专家)?\|\d+$/.test(r.key) &&
        Number(r.key.split("|")[4]) === r.ids.length && natural(r.left) && r.left <= 4500);
      return { ...row, key: r.key, left: r.left };
    }
    if (kind === "mocks") {
      check(session(r.id) && positive(r.posId) && natural(r.elapsed) &&
        ["校招/实习","0-1年","1-3年","3-5年","5年以上"].includes(r.years));
      return { ...row, ...pick(r, "id posId years elapsed") };
    }
    row.url = practiceUrl(r.url);
    const params = new URL(row.url, location.origin).searchParams;
    if (params.get("scope") === "interview") check(params.get("ids") === row.ids.join(",") && !r.sheet);
    if (r.sheet) {
      const s = r.sheet;
      check(session(s.id) && ids(s.all) && natural(s.offset) && s.offset < s.all.length &&
        params.get("sheet") === s.id);
      row.sheet = { id: s.id, all: s.all, offset: s.offset, keep: !!s.keep };
      row.complete = !!r.complete;
    }
    return row;
  }
  function clean(kind, r) {
    check(object(r));
    switch (kind) {
      case "profile":
        check(positive(r.posid) && ["0-1年","1-3年","3-5年","5年以上"].includes(r.years) &&
          positive(r.daily) && r.daily <= 20 && (!r.start || date(r.start)) && (!r.interview || date(r.interview)) &&
          (!r.savedAt || positive(r.savedAt)));
        return pick(r, "posid years daily start interview savedAt");
      case "plan":
        check(ids(r.ids, 20) && date(r.day) && typeof r.key === "string" && /^[\d|年以上-]+$/.test(r.key));
        return pick(r, "day key ids");
      case "mastered":
        check(positive(r.questionId) && (positive(r.at) || r.at === true));
        return pick(r, "questionId at");
      case "routes":
        check(positive(r.posId) && Array.isArray(r.pending) && r.pending.every(positive));
        return { posId: r.posId, started: !!r.started, pending: r.pending };
      case "dailyDone":
        check(date(r.day) && (ids(r.ids) || (Array.isArray(r.ids) && !r.ids.length)) && natural(r.updatedAt || 0));
        return pick(r, "day ids updatedAt");
      case "interviews":
        check(session(r.id) && positive(r.at) && [r.position,r.years,r.coverage].every(s => typeof s === "string") &&
          [r.total,r.master,r.familiar,r.unknown,r.duration].every(natural));
        return pick(r, "id at position years total master familiar unknown duration coverage");
      case "reviews":
        check(date(r.day) && natural(r.done));
        return pick(r, "day done");
      case "notes":
        check(positive(r.questionId) && typeof r.text === "string" && positive(r.updatedAt));
        return pick(r, "questionId text updatedAt");
      case "favorites":
      case "histories":
      case "weakBank": {
        check(positive(r.questionId) && positive(r.createdAt));
        if (kind === "favorites") return pick(r, "questionId createdAt");
        if (kind === "histories") {
          check(natural(r.views ?? 0) && natural(r.viewedAt ?? 0));
          return pick(r, "questionId createdAt views viewedAt");
        }
        check((r.marked == null || (typeof r.marked === "string" && r.marked.length <= 32)) && natural(r.box ?? 0) && !(r.box >= (window.Services?.EBBS?.length ?? 8)) &&
          [r.dueAt, r.updatedAt, r.lastOkAt].every(t => t == null || natural(t)) && typeof (r.title ?? "") === "string");
        return pick(r, "questionId createdAt updatedAt marked title box dueAt lastOkAt");
      }
      case "summaries":
        check(typeof r.scope === "string" && positive(r.at) && positive(r.total) && (!r.attempt || attempt(r.attempt)) &&
          [r.ok, r.bad, r.skipped ?? 0, r.unrated ?? 0, r.score, r.duration].every(natural));
        return pick(r, "scope total ok bad skipped unrated score duration at attempt");
      default: return exercise(kind, r);
    }
  }
  async function snapshot(read = key => localStorage.getItem(key)) {
    await Roadmap.flush();
    const data = {};
    const load = key => JSON.parse(read(key) || "null");
    for (const name of tables) data[name] = await db[name].toArray();
    for (const [name, key] of Object.entries(localKeys)) data[name] = array(load(key));
    data.mastered = Object.entries(await DB.getSetting(settings.mastered) || {}).map(([id, at]) => ({ questionId: Number(id), at }));
    data.routes = Object.entries(await DB.getSetting(settings.routes) || {}).map(([id, value]) => ({
      posId: Number(id), started: !!value.started, pending: Object.keys(value.pending || {}).map(Number)
    }));
    data.reports = await DB.getSetting(settings.reports) || [];
    data.interviews = await DB.getSetting(settings.interviews) || [];
    data.summaries = load("local_stats")?.quizzes || [];
    data.reviews = (load("review_days") || []).map(day => ({ day, done: Number(read("review_done_" + day)) || 0 }));
    return data;
  }
  function identity(kind, r) {
    if (kind === "plan" || kind === "profile") return kind;
    if (kind === "summaries") return r.attempt || r.at;
    if (kind === "quizzes" || kind === "reports") return r.attempt || r.at || 1;
    return r.questionId ?? r.day ?? r.sheet?.id ?? r.url ?? r.attempt ?? r.id ?? r.posId ?? kind;
  }
  function merge(local, incoming, preferFile) {
    const valid = new Set(Services.published().map(q => q.id));
    const result = {}, counts = { added: 0, conflicts: 0, merged: 0, skipped: 0 };
    for (const kind of Object.keys(labels)) {
      const rows = new Map(local[kind].map(r => [identity(kind, r), r]));
      for (const raw of incoming[kind]) {
        let row;
        try {
          row = clean(kind, raw);
          if (row.questionId) check(valid.has(row.questionId));
          if (kind === "profile" || kind === "routes" || kind === "mocks") check(Services.getPosition(row.posId || row.posid));
          if (kind === "plan") check(row.ids.every(id => valid.has(id)));
          if (kind === "quizzes") check(Services.resumeQuiz(row, valid));
          if (kind === "practices" || kind === "mocks") check(row.ids.some(id => valid.has(id)));
        } catch (_) { counts.skipped++; continue; }
        const key = identity(kind, row);
        const old = rows.get(key);
        if (!old) counts.added++;
        else if (kind === "dailyDone" || kind === "reviews") {
          if (kind === "reviews") row.done = Math.max(row.done, old.done);
          else {
            row.ids = [...new Set([...old.ids, ...row.ids])];
            row.updatedAt = Math.max(row.updatedAt || 0, old.updatedAt || 0);
          }
          if (kind === "reviews" ? row.done === old.done : row.ids.length === old.ids.length) continue;
          counts.merged++;
        } else {
          if (same(clean(kind, old), row)) continue;
          counts.conflicts++;
          if (!preferFile) continue;
        }
        if (tables.includes(kind) && old) row.id = old.id;
        rows.set(key, row);
      }
      result[kind] = Array.from(rows.values());
    }
    order(result);
    return { result, counts };
  }
  function order(result) {
    const submitted = new Set(result.reports.map(r => r.attempt));
    result.quizzes = result.quizzes.filter(r => !submitted.has(r.attempt));
    const completed = new Set(result.interviews.map(r => r.id));
    result.mocks = result.mocks.filter(r => !completed.has(r.id));
    for (const kind of ["quizzes","practices","mocks","reports","summaries","interviews"]) result[kind].sort(byDate);
  }
  async function apply(local, incoming, preferFile) {
    const { result } = merge(local, incoming, preferFile);
    await replace(local, result);
  }
  async function replace(local, result, extra) {
    const before = new Map();
    function store(key, next) {
      const previous = localStorage.getItem(key);
      if (previous === next) return;
      if (!before.has(key)) before.set(key, previous);
      if (next == null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    }
    const write = (key, value) => store(key, JSON.stringify(value));
    try {
      await Roadmap.flush();
      await db.transaction("rw", [...tables.map(name => db[name]), db.settings, db.learningSync], async () => {
        // 确认期间另一标签页可能已经修改记录，拒绝用旧预览直接覆盖。
        if (!same(local, await snapshot())) throw new Error("changed");
        for (const kind of tables) {
          if (same(result[kind], local[kind])) continue;
          const old = new Map(local[kind].map(row => [row.id, row]));
          const writes = result[kind].filter(row => {
            const previous = old.get(row.id);
            old.delete(row.id);
            return !same(previous, row);
          });
          if (old.size) await db[kind].bulkDelete([...old.keys()]);
          if (writes.length) await db[kind].bulkPut(writes);
        }
        if (!same(result.mastered, local.mastered)) await DB.setSetting(settings.mastered, Object.fromEntries(result.mastered.map(r => [r.questionId, r.at])));
        if (!same(result.routes, local.routes)) await DB.setSetting(settings.routes, Object.fromEntries(result.routes.map(r => [r.posId, {
          started: r.started, pending: Object.fromEntries(r.pending.map(id => [id, true]))
        }])));
        for (const k of ["reports","interviews"]) if (!same(result[k], local[k])) await DB.setSetting(settings[k], result[k]);
        for (const [name, key] of Object.entries(localKeys)) {
          const rows = result[name];
          if (same(rows, local[name])) continue;
          if (!same(array(parse(key)), local[name])) throw new Error("changed");
          if (!rows.length) store(key, null);
          else write(key, ["profile","plan"].includes(name) || (name === "quizzes" && rows.length === 1) ? rows[0] : rows);
        }
        if (!same(result.summaries, local.summaries)) {
          const stats = parse("local_stats") || { total: 0, daily: {}, views: {} };
          write("local_stats", { ...stats, quizzes: result.summaries });
        }
        if (!same(result.reviews, local.reviews)) {
          write("review_days", result.reviews.map(r => r.day).sort());
          const days = new Set(result.reviews.map(r => r.day));
          for (const r of local.reviews) if (!days.has(r.day)) store("review_done_" + r.day, null);
          for (const r of result.reviews) write("review_done_" + r.day, r.done);
        }
        if (extra) await extra(store);
      });
    } catch (error) {
      // localStorage 不参与 IndexedDB 事务，写入失败时按相反顺序恢复。
      for (const [key, old] of [...before].reverse()) {
        if (old == null) localStorage.removeItem(key);
        else localStorage.setItem(key, old);
      }
      throw error;
    }
  }

  async function preview(file, afterRestore) {
    const parsed = JSON.parse(await file.text());
    check(parsed?.format === format && parsed.version === 1 && positive(parsed.at) && object(parsed.data));
    const incoming = parsed.data;
    if (!Object.hasOwn(incoming, "interviews")) incoming.interviews = [];
    check(Object.keys(labels).every(name => Array.isArray(incoming[name])));
    check(incoming.plan.length <= 1 && incoming.profile.length <= 1);
    const local = await snapshot();
    const { counts } = merge(local, incoming, false);
    const dialog = U.modal({ title: "导入学习数据" });
    dialog.body.innerHTML = `<p>备份时间 ${U.fmtDate(parsed.at)}</p>
      <div class="pill-row">${Object.entries(labels).filter(([k]) => incoming[k].length)
        .map(([k, label]) => `<span class="tag">${label} ${incoming[k].length}</span>`).join("")}</div>
      <p id="restore-counts">新增 ${counts.added} · 合并 ${counts.merged} · 冲突 ${counts.conflicts} · 跳过 ${counts.skipped}</p>
      ${counts.conflicts ? `<label class="field"><span>遇到同一条记录的不同版本</span>
        <select id="restore-choice" class="full"><option value="local">保留本机记录</option><option value="file">采用备份记录</option></select></label>` : ""}
      <p class="muted">每日完成题目取并集，复习次数取较大值。无效记录会跳过。</p>
      <div role="alert" id="restore-error"></div>`;
    dialog.foot.innerHTML = `<button class="btn" id="restore-cancel">取消</button>
      <button class="btn btn-primary" id="restore-confirm">合并恢复</button>`;
    const cancel = dialog.foot.querySelector("#restore-cancel");
    const confirm = dialog.foot.querySelector("#restore-confirm");
    cancel.onclick = dialog.close;
    confirm.onclick = async () => {
      confirm.disabled = cancel.disabled = true;
      try {
        await apply(local, incoming, dialog.body.querySelector("select")?.value === "file");
      } catch (e) {
        dialog.body.querySelector("#restore-error").textContent = e.message === "changed" ?
          "本机记录已变更，请重新选择文件预览。" : "恢复失败，请检查可用存储空间后重试。";
        confirm.disabled = cancel.disabled = false;
        return;
      }
      dialog.close();
      await afterRestore();
      U.toast("学习数据已合并恢复", "success");
    };
  }
  window.LearningData = {
    snapshot, replace, identity, clean, tables, settings, order, merge,
    empty: () => Object.fromEntries(Object.keys(labels).map(k => [k, []])),
    async download(read) {
      const data = await snapshot(read);
      let skipped = 0;
      for (const name of Object.keys(labels)) data[name] = data[name].flatMap(row => {
        try { return [clean(name, row)]; }
        catch (_) { skipped++; return []; }
      });
      const at = Date.now();
      U.download("IT面试学习记录-" + U.fmtDate(at).slice(0, 10) + ".json",
        JSON.stringify({ format, version: 1, at, data }), "application/json");
      if (skipped) U.toast(`备份已导出，有 ${skipped} 条格式异常的记录未导出`, "warn", 0);
    },
    preview
  };
})();
