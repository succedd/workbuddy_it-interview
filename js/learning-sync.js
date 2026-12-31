/* 以已确认的云端版本为基线。本机数据与基线的差异就是待提交的变更，离线重开也能恢复。 */
window.createLearningSync = function (account) {
  "use strict";
  const data = LearningData, db = DB.db, store = db.learningSync;
  const current = () => account.isLoggedIn() ? String(account.getUser().id) : "guest";
  const initial = owner => ({ owner, cursor: 0, epoch: null, base: {} });
  const keyOf = (kind, row) => kind + ":" + data.identity(kind, row);
  // Only lossless, canonical decimal integers. Never coerce null, floats, booleans or leading zeros.
  const uint = n => typeof n === "string" && /^(0|[1-9][0-9]{0,15})$/.test(n) &&
    Number.isSafeInteger(Number(n)) && String(Number(n)) === n ? Number(n) : n;
  const nat = n => Number.isSafeInteger(n) && n >= 0;
  // The retired /me/data endpoint accepted arbitrary "marked" strings and parsed loose numbers;
  // the incremental endpoint allowed these field names without checking their values.
  // Canonical decimal integers and the retired marker contract (strings up to 32 code units)
  // have lossless compatibility. The original legacy marker is preserved, not reinterpreted.
  // Unknown fields, ambiguous IDs and unsupported value types are never dropped to make a row valid.
  const weakNumbers = ["questionId","createdAt","updatedAt","box","dueAt","lastOkAt"];
  const weakFields = new Set(["questionId","createdAt","updatedAt","marked","title","box","dueAt","lastOkAt"]);
  const weakIssues = new Set(["SHAPE","FIELDS","ID","CREATED","MARKED","BOX","DUE","UPDATED","LASTOK","TITLE","FORMAT","LOCAL"]);
  const weakKey = key => typeof key === "string" && /^weakBank:[1-9][0-9]{0,15}$/.test(key) &&
    Number.isSafeInteger(Number(key.slice(9)));
  function weakError(issue) { const error = new Error("错题记录需核对"); error.weakIssue = issue; throw error; }
  const weakIssue = error => weakIssues.has(error?.weakIssue) ? error.weakIssue : "FORMAT";
  function cleanWeak(row, cloud) {
    if (!row || typeof row !== "object" || Array.isArray(row)) weakError("SHAPE");
    if (Object.keys(row).some(k => !weakFields.has(k) && (cloud || k !== "id"))) weakError("FIELDS");
    const value = { ...row };
    for (const name of weakNumbers)
      value[name] = uint(value[name]);
    if (!nat(value.questionId) || value.questionId === 0) weakError("ID");
    if (!nat(value.createdAt) || value.createdAt === 0) weakError("CREATED");
    if (value.marked != null && (typeof value.marked !== "string" || value.marked.length > 32)) weakError("MARKED");
    if (value.box != null && (!nat(value.box) || value.box >= (window.Services?.EBBS?.length ?? 8))) weakError("BOX");
    for (const [name,issue] of [["dueAt","DUE"],["updatedAt","UPDATED"],["lastOkAt","LASTOK"]])
      if (value[name] != null && !nat(value[name])) weakError(issue);
    if (value.title != null && typeof value.title !== "string") weakError("TITLE");
    return data.clean("weakBank", value);
  }
  function cleanRow(kind, row, cloud = false) {
    if (kind === "weakBank") return cleanWeak(row, cloud);
    // Older versions stored question IDs as decimal strings in histories.
    if (kind === "histories" && row && typeof row.questionId === "string")
      return data.clean(kind, { ...row, questionId: uint(row.questionId) });
    return data.clean(kind, row);
  }
  const encode = (kind, row) => JSON.stringify(cleanRow(kind, row));
  const fail = code => { const error = new Error("同步未获确认"); error.syncCode = code; throw error; };
  const kinds = new Set(Object.keys(data.empty()));
  const kindCode = kind => kinds.has(kind) ? kind.toUpperCase() : "UNKNOWN";
  // Signed-in learning pages share the same database, lock and sync protocol
  // without loading the question bank or constructing a full router.
  const app = window.App?._internals || { pendingWrites:new Map(),stopLearning(){},
    async refreshLearning(){await window.LearningHub?.refresh()} };
  let cloud;
  async function practice(){
    return cloud ||= (await U.loadScript("ITIDrills","/js/drills.js")).cloud;
  }
  let owner = current(), timer, running, runningToken, retry = 0, dirty = false, paused = false, switching = false, clearing = false;
  let message = owner === "guest" ? "仅保存在本机" : "等待同步";

  function status(text) {
    message = text;
    for (const el of document.querySelectorAll("[data-learning-status]")) el.textContent = text;
    const button = document.querySelector("#acc-sync");
    if (button) button.textContent = paused ? "恢复同步" : "立即同步";
  }
  const matches = token => !switching && owner !== "guest" && owner === current() && account.getToken() === token;
  function guard(token, allowPaused = false) {
    if (!matches(token)) throw new Error("账号已切换");
    if (clearing || (paused && !allowPaused)) throw new Error("同步已暂停");
    if (app.pendingWrites.size) throw new Error("本机有未保存的学习记录");
  }
  function schedule(delay = 650) {
    if (switching || owner === "guest" || owner !== current() || paused) return;
    dirty = true;
    if (!navigator.onLine) return status("离线，联网后自动同步");
    status("同步中…");
    if (!timer && !running) timer = setTimeout(sync, delay);
  }
  // 只在写入事务成功之后触发。settings 表还包含很多与学习无关的配置。
  for (const table of [...data.tables, "settings"]) {
    function watch(key, transaction) {
      if (table === "settings" && !Object.values(data.settings).includes(key)) return;
      if (transaction._learningWatched) return;
      transaction._learningWatched = true;
      transaction.on("complete", () => schedule());
    }
    db[table].hook("creating", (key, row, tx) => { watch(key ?? row.key, tx); });
    db[table].hook("updating", (changes, key, row, tx) => { watch(key, tx); });
    db[table].hook("deleting", (key, row, tx) => { watch(key, tx); });
  }

  // 切换时隔离浏览器原始值。仅白名单内的练习标记参与同步，其他值只在本机存储。
  const privateKeys = ["iti_pt_local_v1","iti_pt_cloud_v1","iti_pt_fav_v1","iti_tool_pins_v1","iti_video_default_ratio_v1","iti_network_favorites_v1","iti_tools_recent_v1","iti_drills_v1","iti_attempt_v1","iti_drills_last_v1","iti_focus_v1","iti_learn_hub_v1","iti_chosen_topics_v1",
    "last_question","iti_daily_extra","iti_weekly_log","grade_hist_v1","variant_stats_v1",
    "search_history","iti_saved_filters_v1","local_stats", "iti_answer_view_v1", "iti_feedback_tickets", "iti_plan_budget_v1", "iti_mock_depth_private_v1"];
  async function switchTo(session, includeGuest = false, erase = false) {
    if (switching || clearing || owner !== current()) throw new Error("账号状态已变更，请刷新");
    if (app.pendingWrites.size) throw new Error("请先重试保存本机记录");
    const next = session ? String(session.user.id) : "guest";
    if (session && (!Number.isSafeInteger(session.user.id) || session.user.id <= 0 || !session.token)) throw new Error("账号信息无效");
    app.stopLearning();
    switching = true;
    clearTimeout(timer);
    timer = null;
    try {
      const previousToken = account.getToken();
      const local = await data.snapshot();
      const destination = await store.get(next) || initial(next);
      const source = await store.get(owner) || initial(owner);
      const keys = new Set([...privateKeys, ...Object.keys(localStorage).filter(k => /^(?:daily_done_\d{4}-\d{2}-\d{2}|iti_ai_receipt_v2:[a-f0-9]{64}|iti_grade_history_v2:\d+:\d+)$/.test(k)),
        ...Object.keys(destination.privateData || {})]);
      const privateData = Object.fromEntries([...keys].map(k => [k, localStorage.getItem(k)]));
      let result = next === owner ? local : destination.archive || data.empty();
      if (includeGuest && owner === "guest" && session) result = data.merge(result, local, false).result;
      const mergePractice=next!==owner&&includeGuest&&owner==="guest"&&session;
      const targetPrivate=mergePractice?(await practice()).mergeGuest(privateData,destination.privateData):destination.privateData;
      await data.replace(local, result, async write => {
        if (owner !== current() || account.getToken() !== previousToken) throw new Error("账号已切换");
        if (next !== owner) {
          if (erase) await store.delete(owner);
          else await store.put({ ...source, archive: local, privateData });
          for (const key of keys) write(key, targetPrivate?.[key] ?? null);
          if (result.summaries.length) {
            const stats = JSON.parse(destination.privateData?.local_stats || "null") || { total: 0, daily: {}, views: {} };
            write("local_stats", JSON.stringify({ ...stats, quizzes: result.summaries }));
          }
          delete destination.archive;
          delete destination.privateData;
          await store.put(destination);
        }
        write("acc_user", session ? JSON.stringify(session.user) : null);
        write("acc_token", session?.token || null);
        write("acc_sync_at", null);
      });
      owner = next;
      retry = 0;
      paused = !!destination.paused;
      dirty = false;
      status(session ? paused ? "云端已清空，同步已暂停" : "等待同步" : "仅保存在本机");
    } finally { switching = false; }
    await app.refreshLearning(false);
    // 网络慢时让用户先进入账号页，剩余下载在后台完成。
    if (session && !paused) await Promise.race([sync(), new Promise(resolve => setTimeout(resolve, 2500))]);
  }

  // 用上次成功同步的快照判断每道题谁改过，避免整场覆盖。
  function mergeExercise(kind, local, remote, base) {
    const previous = base && JSON.parse(base);
    const latest = local.at > remote.at ? local : remote;
    const sameIds = row => row && JSON.stringify(row.ids) === JSON.stringify(remote.ids);
    if (!sameIds(local) || !sameIds(previous)) return latest;
    const merged = { ...latest };
    for (const field of kind === "quizzes" ? ["marks", "answers"] : ["marks"]) {
      const result = {};
      for (const id of remote.ids) {
        const a = local[field]?.[id], b = remote[field]?.[id], was = previous[field]?.[id];
        const value = a === was ? b : b === was ? a : latest[field]?.[id];
        if (value != null) result[id] = value;
      }
      merged[field] = result;
    }
    if (kind === "quizzes") merged.left = Math.min(local.left, remote.left);
    if (kind === "mocks") merged.elapsed = Math.max(local.elapsed, remote.elapsed);
    return merged;
  }

  function reconcile(kind, local, remote, base) {
    if (!remote || (!local && base)) return null;
    if (!local || encode(kind, local) === base) return remote;
    if (["quizzes", "mocks", "practices"].includes(kind)) return mergeExercise(kind, local, remote, base);
    if (kind === "reviews") return { ...remote, done: Math.max(local.done, remote.done) };
    if (kind === "dailyDone") return { ...remote, ids: [...new Set([...remote.ids, ...local.ids])],
      updatedAt: Math.max(remote.updatedAt || 0, local.updatedAt || 0) };
    if (kind === "histories") return { ...remote, createdAt: Math.max(local.createdAt, remote.createdAt),
      views: Math.max(local.views || 1, remote.views || 1), viewedAt: Math.max(local.viewedAt || local.createdAt, remote.viewedAt || remote.createdAt) };
    if (kind === "plan") return local.day > remote.day ? local : remote;
    const time = r => r.updatedAt || r.savedAt || r.at || r.createdAt || 0;
    return time(local) > time(remote) ? local : remote;
  }
  // 下载后重新读取本机，不能用网络请求发出时的旧快照覆盖用户刚输入的内容。
  async function pull(state, token) {
    // Previously quarantined rows are retried from the account's own local checkpoint.
    // A newer cloud revision always replaces that checkpoint. The raw row stays intact.
    const oldQuarantine = state.weakQuarantine || [];
    if (!Array.isArray(oldQuarantine) || oldQuarantine.some(r => !r || !weakKey(r.key) ||
        !Object.hasOwn(r, "value") || !weakIssues.has(r.issue))) fail("LOCAL-STATE");
    const updates = new Map(oldQuarantine.map(r => [r.key, r.value]));
    const quarantine = new Map();
    let cursor = state.cursor, epoch = state.epoch;
    for (;;) {
      guard(token);
      const page = await account.call("GET", "/me/learning?since=" + cursor);
      guard(token);
      if (!page || typeof page !== "object" || Array.isArray(page) ||
          !Object.hasOwn(page, "uid")) fail("READ-SHAPE");
      if (String(page.uid) !== owner || !Number.isSafeInteger(uint(page.uid)) || uint(page.uid) <= 0) fail("READ-ACCOUNT");
      if (!nat(uint(page.epoch)) || !nat(uint(page.cursor)) ||
          !Array.isArray(page.changes) || typeof page.more !== "boolean") fail("READ-META");
      const nextEpoch = uint(page.epoch), nextCursor = uint(page.cursor);
      if (epoch !== null && nextEpoch !== epoch) {
        await store.put({ owner, paused: true, epoch: nextEpoch, cursor: 0, base: {} });
        paused = true;
        status("云端已清空，同步已暂停");
        return false;
      }
      if (nextCursor < cursor || ((page.more || page.changes.length) && nextCursor === cursor) ||
          (!page.changes.length && (page.more || nextCursor !== cursor))) fail("READ-CURSOR");
      epoch = nextEpoch;
      cursor = nextCursor;
      for (const change of page.changes) {
        if (!change || typeof change.key !== "string" || !/^[A-Za-z]+:.+/.test(change.key) ||
            !Object.hasOwn(change, "value") || change.value === undefined) fail("READ-ITEM");
        updates.set(change.key, change.value);
      }
      if (!page.more) break;
    }
    if (!updates.size && state.epoch === epoch && state.cursor === cursor && !state.pending) return true;
    const local = await data.snapshot();
    guard(token);
    const activity=cloud.stage(state,updates);
    const result = { ...local }, groups = new Map();
    const changedKeys = new Set();
    for (const [key, value] of updates) {
      const kind = key.split(":")[0];
      if (!Object.hasOwn(result, kind) || !kinds.has(kind)) fail("READ-KIND");
      let remote;
      try { remote = value === null ? null : cleanRow(kind, value, true); }
      catch (error) {
        // Isolate a bad row only if its authenticated protocol key is valid. Never
        // infer a deletion, sanitize away an unknown field, or advance its baseline.
        if (!weakKey(key)) fail("CLOUD-ROW-" + kindCode(kind));
        quarantine.set(key, { key, value, issue: weakIssue(error) });
        continue;
      }
      if (remote && keyOf(kind, remote) !== key) fail("READ-KEY-" + kindCode(kind));
      if (!groups.has(kind)) {
        const entries = new Map(local[kind].map(r => [keyOf(kind, r), r]));
        if (entries.size !== local[kind].length) fail("LOCAL-DUP-" + kindCode(kind));
        groups.set(kind, entries);
      }
      const rows = groups.get(kind), old = rows.get(key);
      if (old) {
        try { encode(kind, old); } catch (error) {
          if (!weakKey(key)) fail("LOCAL-ROW-" + kindCode(kind));
          // Keep this local row and the remote revision intact, even for a tombstone.
          quarantine.set(key, { key, value, issue: "LOCAL" });
          continue;
        }
      }
      const text = remote && JSON.stringify(remote);
      // 请求已落库但响应丢失时，保留此后本机发生的修改或删除。
      const next = state.pending?.[key] === text ? old : reconcile(kind, old, remote, state.base[key]);
      if ((old ? encode(kind, old) : null) !== (next ? encode(kind, next) : null) ||
          (kind === "weakBank" && old && next && weakNumbers.some(k => old[k] !== uint(old[k]))))
        changedKeys.add(key);
      if (next) rows.set(key, data.tables.includes(kind) && old ? { ...next, id: old.id } : next);
      else rows.delete(key);
      if (remote) state.base[key] = text;
      else delete state.base[key];
    }
    for (const [kind, rows] of groups) result[kind] = [...rows.values()];
    const changed = changedKeys.size > 0;
    const weakQuarantine = [...quarantine.values()];
    const advance = state.epoch !== epoch || state.cursor !== cursor || state.pending ||
      JSON.stringify(oldQuarantine) !== JSON.stringify(weakQuarantine);
    Object.assign(state, { cursor, epoch, weakQuarantine });
    delete state.pending;
    if (changed || activity?.changed) {
      if(changed)data.order(result);
      for (const kind of ["quizzes","mocks"]) {
        const kept = new Set(result[kind].map(r => keyOf(kind, r)));
        for (const row of local[kind]) if (!kept.has(keyOf(kind, row))) changedKeys.add(keyOf(kind, row));
      }
      await data.replace(local, result, async write => {
        guard(token);
        activity?.apply(write);
        await store.put(state);
        guard(token);
      });
      if(activity?.changed)window.dispatchEvent(new Event("iti:practice-merged"));
      if(changed)await app.refreshLearning(true, [...groups.keys()], changedKeys);
    } else if (advance) await store.put(state);
    return true;
  }
  async function push(state, token) {
    let local = await data.snapshot();
    guard(token);
    // Normalize valid local-only legacy rows as well, so numeric question IDs remain
    // searchable in IndexedDB. Unknown fields, held rows and invalid values stay untouched.
    const held = new Set((state.weakQuarantine || []).map(r => r.key));
    const normalized = local.weakBank.map(row => {
      try {
        if (held.has(keyOf("weakBank", row))) return row;
        cleanWeak(row, false);
        if (!weakNumbers.some(k => row[k] !== uint(row[k]))) return row;
        return { ...row, ...Object.fromEntries(weakNumbers.filter(k => Object.hasOwn(row,k)).map(k => [k,uint(row[k])])) };
      } catch (_) { return row; }
    });
    const weakIds = normalized.map(r => keyOf("weakBank",r));
    if (new Set(weakIds).size !== weakIds.length) fail("LOCAL-DUP-WEAKBANK");
    if (normalized.some((row,i) => row !== local.weakBank[i])) {
      const result = { ...local, weakBank: normalized };
      await data.replace(local, result, async () => guard(token));
      guard(token);
      await app.refreshLearning(true, ["weakBank"], new Set(weakIds));
      local = await data.snapshot();
      guard(token);
    }
    const remaining = new Set(Object.keys(state.base));
    const changes = [];
    let invalid = false, incomplete = false, weakLocal = null;
    for (const [kind, rows] of Object.entries(local)) {
      const keysSeen = new Set();
      for (const row of rows) {
        let key;
        try {
          key = keyOf(kind, row);
          remaining.delete(key);
          if (held.has(key)) continue;
          if (keysSeen.has(key)) fail("LOCAL-DUP-" + kindCode(kind));
          keysSeen.add(key);
          const value = cleanRow(kind, row);
          if (JSON.stringify(value) !== state.base[key]) changes.push({ key, value });
        } catch (error) {
          if (error.syncCode) throw error;
          invalid = true; incomplete = true;
          if (kind === "weakBank") weakLocal = weakIssue(error);
        }
      }
    }
    // 无法完整解析本机快照时，不能推断未找到的云端条目已被用户删除。
    if (!incomplete) for (const key of remaining) if (!held.has(key)) changes.push({ key, value: null });
    changes.push(...cloud.changes(state));
    const encoder = new TextEncoder();
    for (let i = 0; i < changes.length;) {
      const batch = [];
      let bytes = 0;
      while (i < changes.length && batch.length < 200) {
        bytes += encoder.encode(JSON.stringify(changes[i])).length + 1;
        if (batch.length && bytes > 512 * 1024) break;
        batch.push(changes[i++]);
      }
      guard(token);
      state.pending = Object.fromEntries(batch.map(c => [c.key, c.value && JSON.stringify(c.value)]));
      await store.put(state);
      guard(token);
      const reply = await account.call("PUT", "/me/learning", {
        uid: Number(owner), epoch: state.epoch, cursor: state.cursor, changes: batch
      });
      guard(token);
      if (!reply || typeof reply !== "object" || !Object.hasOwn(reply, "uid")) fail("WRITE-SHAPE");
      if (String(reply.uid) !== owner || !Number.isSafeInteger(uint(reply.uid)) || uint(reply.uid) <= 0) fail("WRITE-ACCOUNT");
      if (uint(reply.epoch) !== state.epoch || !nat(uint(reply.cursor)) ||
          uint(reply.cursor) <= state.cursor) fail("WRITE-VERSION");
      state.cursor = uint(reply.cursor);
      for (const [key, value] of Object.entries(state.pending)) {
        const base=cloud.owns(key)?(state.activityBase||={}):state.base;
        if (value == null) delete base[key];
        else base[key] = value;
      }
      delete state.pending;
      await store.put(state);
    }
    // The successful batches above do not prove quarantined rows are synchronized.
    // Never update the global last-sync stamp until every row is confirmed.
    if (held.size) fail("WEAK-REMOTE-" + state.weakQuarantine[0].issue);
    if (weakLocal) fail("WEAK-LOCAL-" + weakLocal);
    if (invalid) throw new Error("部分学习记录格式异常");
  }

  async function exchange(token) {
    guard(token);
    const state = await store.get(owner) || initial(owner);
    guard(token);
    if (state.owner !== owner || !nat(state.cursor) || (state.epoch !== null && !nat(state.epoch)) ||
        !state.base || typeof state.base !== "object" || Array.isArray(state.base)) fail("LOCAL-STATE");
    if (state.paused) {
      paused = true;
      status("云端已清空，同步已暂停");
      return false;
    }
    await practice();
    guard(token);
    for (let n = 0; n < 3; n++) {
      if (!await pull(state, token)) return false;
      try { await push(state, token); return true; }
      catch (error) { if (error.status !== 409 || n === 2) throw error; }
    }
  }
  // 状态不显示服务端任意文本、账户名或学习内容。
  function failure(error) {
    const code = Number(error?.status);
    if (!navigator.onLine) return "离线，联网后自动同步";
    if (code === 401) return "登录已过期，本机记录保留；请重新登录";
    if (code === 403) return "云端拒绝访问（403），请检查帐号权限";
    if (code === 404 || code === 405) return "学习同步接口不可用（" + code + "），本机记录保留";
    if (code === 429) return "同步请求过于频繁，稍后自动重试";
    if (code >= 500) return "云端暂不可用（" + code + "），稍后自动重试";
    if (code === 409) return "另一设备正在更新，稍后重新合并";
    if (code === 413) return "单次学习记录过大，暂未上传";
    if (error?.message === "部分学习记录格式异常") return "有学习记录格式不兼容，已留在本机；其余记录已同步";
    if (code === 400) return "云端未接受这批记录（400），本机记录保留";
    const diagnostic = error?.syncCode;
    if (typeof diagnostic === "string" && /^WEAK-(REMOTE|LOCAL)-[A-Z]+$/.test(diagnostic) &&
        weakIssues.has(diagnostic.split("-")[2]))
      return "部分同步完成，个别错题保留原记录、待核对（" + diagnostic + "）";
    if (typeof diagnostic === "string" && /^(READ|WRITE|CLOUD|LOCAL)-[A-Z]+(-[A-Z]+)?$/.test(diagnostic)) {
      const hint = diagnostic.endsWith("-ACCOUNT") ? "返回的账号与当前账号不符，已停止合并" :
        diagnostic.startsWith("WRITE-") ? "未收到有效的上传回执，稍后核对" :
        diagnostic.startsWith("LOCAL-") ? "本机记录需要核对，未覆盖原记录" :
        diagnostic.startsWith("CLOUD-ROW") || diagnostic.startsWith("READ-KEY") ? "云端有一条记录格式不兼容，未覆盖本机" :
        diagnostic === "READ-KIND" ? "遇到新版记录，暂未合并" : "云端返回的同步格式不符，本机记录保留";
      return hint + "（" + diagnostic + "）";
    }
    if (error?.network) return "暂时连不上同步服务，稍后自动重试";
    if (error?.message === "本机有未保存的学习记录") return "本机仍有未保存记录，请先重试保存";
    if (["同步版本无效", "云端未确认", "学习记录不匹配", "请刷新后同步", "记录格式不正确"].includes(error?.message)) return "同步数据未通过校验，未确认的更改不会标为已同步";
    return "暂未同步，稍后自动重试";
  }
  function sync() {
    clearTimeout(timer);
    timer = null;
    const token = account.getToken();
    if (!matches(token) || paused) return Promise.resolve(false);
    if (running) return token === runningToken ? running : running.then(() => matches(token) && sync());
    if (!navigator.onLine) { status("离线，联网后自动同步"); return Promise.resolve(false); }
    dirty = false;
    runningToken = token;
    status("同步中…");
    const work = () => exchange(token);
    running = (navigator.locks ? navigator.locks.request("iti-learning", work) : work()).then(ok => {
      if (!matches(token) || paused || !ok) return false;
      retry = 0;
      localStorage.setItem("acc_sync_at", String(Date.now()));
      if (!dirty) status("已同步");
      return true;
    }).catch(error => {
      if (!matches(token) || paused) return false;
      const expired = error.status === 401;
      status(failure(error));
      if (!expired && navigator.onLine) timer = setTimeout(sync, Math.min(60000, 2000 * 2 ** retry++));
      return false;
    }).finally(() => {
      running = null;
      runningToken = null;
      if (dirty && !timer) schedule();
    });
    return running;
  }

  async function clear() {
    const token = account.getToken();
    guard(token, true);
    const uid = owner, wasPaused = paused;
    clearing = true;
    paused = true;
    try {
      const result = await account.call("DELETE", "/me/data");
      if (!result?.ok || !Number.isSafeInteger(result.epoch)) throw new Error("云端未确认清空");
      if (!matches(token)) throw new Error("账号已切换");
      await store.put({ ...initial(uid), epoch: result.epoch, paused: true });
      status("云端已清空，同步已暂停");
      return result;
    } catch (error) {
      if (matches(token)) { paused = wasPaused; schedule(); }
      throw error;
    } finally { clearing = false; }
  }
  async function manual() {
    if (clearing) return;
    if (paused) {
      if (!confirm("恢复同步将把本机保留的学习记录重新上传到云端，是否继续？")) return;
      await store.put(initial(owner));
      paused = false;
    }
    return sync();
  }
  window.addEventListener("storage", event => {
    if(!switching&&["iti_drills_v1","iti_learn_hub_v1","iti_focus_v1","iti_attempt_v1","iti_tool_pins_v1","iti_video_default_ratio_v1","iti_network_favorites_v1","iti_pt_fav_v1","iti_pt_cloud_v1"].includes(event.key)&&owner===current()){
      window.dispatchEvent(new Event("iti:practice-merged"));
      schedule();
    }
    if (!switching && (event.key === "acc_token" || event.key === null ||
        (event.key === "acc_user" && owner !== current()))) {
      clearTimeout(timer);
      app.stopLearning();
      switching = true;
      location.reload();
    }
  });
  window.addEventListener("online", sync);
  window.addEventListener("pageshow",e=>{if(e.persisted&&matches(account.getToken()))sync()});
  window.addEventListener("offline", () => { if (matches(account.getToken()) && !paused) status("离线，联网后自动同步"); });
  window.addEventListener("focus", sync);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden || dirty || document.querySelector("[data-learning-key]")) sync();
  });
  setInterval(() => { if (!document.hidden && !running && !timer) sync(); }, 30000);
  window.ITIUpdateSyncBusy = () => !!running || clearing || switching;
  return { sync, switchTo, manual, clear, schedule, message: () => message, active: () => !switching && owner === current() };
};
