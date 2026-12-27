/* =========================================================================
 *  backup.js  —  本地数据加密云备份（v20260825a）
 *  作用：把「只存在本机、清缓存即丢」的数据完整加密备份到 GitHub 仓库：
 *    - localStorage：发布 Token / 仓库分支 / AI Key 与配置 / 统计配置 / 主题
 *    - IndexedDB settings 表：管理员密码哈希等
 *    - IndexedDB favorites / histories / weakBank：收藏、浏览历史、薄弱题本
 *    - IndexedDB notes：题目「我的批注」（用户自己的理解笔记）
 *  安全：文件以 AES-256-GCM 加密（PBKDF2-SHA256 派生密钥，默认 600,000 迭代，
 *        旧备份 iter 字段缺失时回退 150,000 以保证向后兼容），仓库公开也只有密文；
 *        备份密码只存在本机 localStorage，清缓存后需凭记忆的密码恢复。
 *  位置：data/local-backup.json（与题库快照 data/published.json 并列）
 * ========================================================================= */
(function () {
  "use strict";

  const LS_PASS = "backup_passphrase";
  const FILE_PATH = "data/local-backup.json";
  const FILE_URL = "/" + FILE_PATH;

  /* 需要备份的 localStorage 键（云端发布 + AI + 统计 + 主题） */
  const LS_KEYS = [
    "gh_publish_token", "gh_publish_repo", "gh_publish_branch", "gh_autopublish",
    "stats_api", "stats_key",
    "it_hub_theme",
    "it_hub_ai_key", "it_hub_ai_base", "it_hub_ai_model", "it_hub_ai_store",
    "it_hub_ai_timeout", "it_hub_ai_temp", "it_hub_ai_max"
  ];

  const B = {};
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  /* ---------- base64 工具（Uint8Array <-> string） ---------- */
  function b64enc(u8) { let s = ""; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function b64dec(str) { const s = atob(str); const u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return u8; }

  /* ---------- 密钥派生：PBKDF2 -> AES-256-GCM ---------- */
  // iterations 默认 150000 以保证旧备份（无 iter 字段）向后兼容；新加密传 600000
  async function deriveKey(pass, salt, iterations = 150000) {
    const km = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: salt, iterations: iterations, hash: "SHA-256" },
      km, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }

  /* ---------- 备份密码 ---------- */
  B.hasPassphrase = () => !!(typeof localStorage !== "undefined" && localStorage.getItem(LS_PASS));
  B.getPassphrase = () => (typeof localStorage !== "undefined" ? (localStorage.getItem(LS_PASS) || "") : "");
  B.setPassphrase = function (p) {
    if (typeof localStorage === "undefined") return;
    if (p) localStorage.setItem(LS_PASS, p);
    else localStorage.removeItem(LS_PASS);
  };

  /* ---------- 收集本地数据 ---------- */
  B.collect = async function () {
    const db = DB.db;
    const ls = {};
    LS_KEYS.forEach(k => {
      const v = (typeof localStorage !== "undefined") ? localStorage.getItem(k) : null;
      if (v != null) ls[k] = v;
    });
    const [settings, favorites, histories, weakBank, notes] = await Promise.all([
      db.settings.toArray(), db.favorites.toArray(), db.histories.toArray(), db.weakBank.toArray(),
      db.notes ? db.notes.toArray() : Promise.resolve([])
    ]);
    return {
      version: 1, savedAt: Date.now(),
      localStorage: ls,
      settings: settings, favorites: favorites, histories: histories, weakBank: weakBank,
      notes: notes
    };
  };

  /* ---------- 加密 / 解密 ---------- */
  B.encrypt = async function (plainObj, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ITER = 600000;
    const key = await deriveKey(pass, salt, ITER);
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, enc.encode(JSON.stringify(plainObj)));
    return {
      v: 1, alg: "AES-256-GCM/PBKDF2-SHA256-600k",
      savedAt: plainObj.savedAt || Date.now(),
      iter: ITER,
      salt: b64enc(salt), iv: b64enc(iv), ciphertext: b64enc(new Uint8Array(ct))
    };
  };

  B.decrypt = async function (payload, pass) {
    if (!payload || payload.v !== 1 || !payload.ciphertext) throw new Error("备份文件格式不正确");
    const key = await deriveKey(pass, b64dec(payload.salt), payload.iter || 150000);
    let plain;
    try {
      plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64dec(payload.iv) }, key, b64dec(payload.ciphertext));
    } catch (e) { throw new Error("解密失败：备份密码不正确"); }
    return JSON.parse(dec.decode(plain));
  };

  /* Future encrypted backup writes stay on previously-used main only. The historical release ciphertext is read-only compatibility. */
  B.publishBackup = async function () {
    if (!Cloud || !Cloud.token()) throw new Error("尚未配置发布 Token");
    const pass = B.getPassphrase();
    if (!pass) throw new Error("尚未设置备份密码");
    const payload = await B.encrypt(await B.collect(), pass);
    await Cloud.putFile(FILE_PATH,JSON.stringify(payload),
      "[skip ci] 备份本地数据（加密） "+new Date(payload.savedAt).toLocaleString("zh-CN"),"main");
    /* 写「备份时间」本身也是一次 settings 写入：不压制会被本模块自己的
       settings 表钩子当作数据变化再次拉起备份，形成自触发死循环 */
    B._suppress++;
    try { await DB.setSetting("backupAt", payload.savedAt); } catch (e) {} finally { B._suppress--; }
    return { savedAt: payload.savedAt };
  };

  /* ---------- 从云端恢复 ---------- */
  // Fetch only requested encrypted existing copies. Authenticate each with
  // the user's passphrase BEFORE comparing their timestamps; never silently
  // restore when the other source failed or when the local backup is newer.
  B.fetchBackup = async function(pass) {
    const readBranch=async branch=>{
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
      try{
        const headers={Accept:"application/vnd.github.raw+json"};
        if(Cloud.token())headers.Authorization="Bearer "+Cloud.token();
        const r=await fetch("https://api.github.com/repos/"+Cloud.repo()+"/contents/"+FILE_PATH+"?ref="+branch,{headers,cache:"no-store",redirect:"error",signal:controller.signal});
        if(r.status===404)return {branch,absent:true};
        if(!r.ok)throw Error("HTTP "+r.status);
        const payload=await r.json(),data=await B.decrypt(payload,pass);
        if(!Number.isSafeInteger(data.savedAt)||data.savedAt<=0||data.savedAt!==payload.savedAt)throw Error("加密备份时间校验失败");
        return {branch,payload,data};
      }catch(e){return {branch,error:String(e.message||e)};}finally{clearTimeout(timeout);}
    };
    const copies=await Promise.all(["main","release"].map(readBranch));
    const good=copies.filter(x=>x.data).sort((a,b)=>b.data.savedAt-a.data.savedAt||(a.branch==="main"?-1:1));
    if(!good.length)throw Error("未找到可解密的备份；未覆盖本机数据，请检查密码和网络");
    const chosen=good[0],at=new Date(chosen.data.savedAt).toLocaleString("zh-CN");
    if(good.length>1&&good[0].data.savedAt===good[1].data.savedAt&&JSON.stringify(good[0].data)!==JSON.stringify(good[1].data)&&!confirm("存在同一时间但内容不同的两个已认证备份。确认使用 main 优先副本（本机内容将按原恢复流程处理）？"))throw Error("已取消恢复");
    if(copies.some(x=>x.error)&&!confirm("无法同时认证两个历史备份来源。当前可验证副本（"+at+"，"+chosen.branch+"）可能较旧，确认恢复？"))throw Error("已取消恢复");
    const local=Number(await DB.getSetting("backupAt")||0);
    if(local>chosen.data.savedAt&&!confirm("本机有更新的备份记录，所选云端副本（"+at+"）较旧，确认恢复？"))throw Error("已取消恢复");
    return chosen;
  };

  B.restore = async function (pass) {
    const {payload,data}=await B.fetchBackup(pass);
    /* 1) localStorage */
    if (typeof localStorage !== "undefined" && data.localStorage) {
      Object.keys(data.localStorage).forEach(k => localStorage.setItem(k, data.localStorage[k]));
    }
    /* 2) IndexedDB：settings / favorites / histories / weakBank */
    const db = DB.db;
    B._suppress++;
    try {
    /* 批注表可能不存在（本模块先于 DB v4 升级加载的极端情况）→ 动态纳入事务表清单 */
    const rwTables = [db.settings, db.favorites, db.histories, db.weakBank];
    if (db.notes) rwTables.push(db.notes);
    // A personal backup contains no public question table. These device-
    // specific data-version markers may only accompany the actual bank.
    const publicBankSettings=new Set(["cloudSyncedAt","shardMap","answerSync","reviewsSyncedAt","removedMap","absorbedRemoteAt"]);
    const restoredSettings=(Array.isArray(data.settings)?data.settings:[]).filter(row=>row&&!publicBankSettings.has(row.key));
    await db.transaction("rw", rwTables, async () => {
      if (restoredSettings.length) await db.settings.bulkPut(restoredSettings);
      if (Array.isArray(data.favorites)) {
        await db.favorites.clear();
        if (data.favorites.length) await db.favorites.bulkAdd(data.favorites);
      }
      if (Array.isArray(data.histories)) {
        await db.histories.clear();
        if (data.histories.length) await db.histories.bulkAdd(data.histories);
      }
      if (Array.isArray(data.weakBank)) {
        await db.weakBank.clear();
        if (data.weakBank.length) await db.weakBank.bulkAdd(data.weakBank);
      }
      /* 批注：仅当备份里确实带了这个字段才覆盖，避免旧备份把现有批注清空 */
      if (db.notes && Array.isArray(data.notes)) {
        await db.notes.clear();
        if (data.notes.length) await db.notes.bulkAdd(data.notes);
      }
    });
    } finally { B._suppress--; }
    return {
      savedAt: data.savedAt || payload.savedAt || 0,
      settings: (Array.isArray(data.settings)?data.settings:[]).filter(row=>row&&!["cloudSyncedAt","shardMap","answerSync","reviewsSyncedAt","removedMap","absorbedRemoteAt"].includes(row.key)).length,
      favorites: (data.favorites || []).length,
      histories: (data.histories || []).length,
      weakBank: (data.weakBank || []).length,
      notes: Array.isArray(data.notes) ? data.notes.length : 0,
      hasToken: !!(data.localStorage && data.localStorage.gh_publish_token)
    };
  };

  /* ---------- 自动备份引擎（v20260824b）：不依赖题目发布 ---------- */
  B._timer = 0; B._backing = false; B._suppress = 0;
  B._state = "idle";        // idle | dirty | backing | error
  B._lastError = ""; B._lastAt = 0;
  B._hooked = false; B._lsWrapped = false;
  const BACKUP_DELAY = 12000, BACKUP_RETRY = 90000;

  B.scheduleBackup = function () {
    if (!B.hasPassphrase() || !Cloud || !Cloud.isEditor()) return;
    B._state = "dirty"; B._emit();
    clearTimeout(B._timer);
    B._timer = setTimeout(() => B._runBackup(), BACKUP_DELAY);
  };

  B._emit = function () {
    try {
      const chip = document.getElementById("bk-chip");
      if (!chip) return;
      chip.style.display = "";
      if (B._state === "backing") { chip.textContent = "⏳ 备份中"; chip.className = "vis-chip bk backing"; }
      else if (B._state === "dirty") { chip.textContent = "● 待备份"; chip.className = "vis-chip bk dirty"; }
      else if (B._state === "error") { chip.textContent = "⚠ 备份失败"; chip.className = "vis-chip bk error"; chip.title = B._lastError; }
      else { chip.textContent = "✓ 已备云端"; chip.className = "vis-chip bk ok"; }
    } catch (e) {}
  };

  B._runBackup = async function () {
    if (B._backing || !B.hasPassphrase() || !Cloud || !Cloud.isEditor()) return;
    B._backing = true; B._state = "backing"; B._emit();
    try {
      await B.publishBackup();
      B._state = "idle"; B._lastAt = Date.now(); B._lastError = "";
      /* 成功不弹 toast：顶栏徽章已示「✓ 已备云端」，自动备份高频触发时弹窗纯属打扰 */
    } catch (e) {
      B._state = "error"; B._lastError = String((e && e.message) || e);
      console.warn("自动备份失败", e);
      clearTimeout(B._timer);
      B._timer = setTimeout(() => B._runBackup(), BACKUP_RETRY);
    } finally { B._backing = false; B._emit(); }
  };

  B.initAuto = function () {
    if (!B.hasPassphrase() || !Cloud || !Cloud.isEditor()) return;
    /* Dexie 钩子：设置 / 收藏 / 历史 任意增删改 */
    if (!B._hooked && typeof Dexie !== "undefined" && DB && DB.db) {
      const db = DB.db;
      const hook = (t) => {
        if (!t) return;
        try {
          t.hook("creating", () => { if (B._suppress <= 0) B.scheduleBackup(); });
          t.hook("updating", () => { if (B._suppress <= 0) B.scheduleBackup(); });
          t.hook("deleting", () => { if (B._suppress <= 0) B.scheduleBackup(); });
        } catch (e) {}
      };
      [db.settings, db.favorites, db.histories, db.weakBank, db.notes].filter(Boolean).forEach(hook);
      B._hooked = true;
    }
    /* 包装 localStorage.setItem：配置类键被写入时顺带备份 */
    if (!B._lsWrapped && typeof localStorage !== "undefined" && localStorage.setItem) {
      try {
        const _set = localStorage.setItem.bind(localStorage);
        localStorage.setItem = function (k, v) {
          const ret = _set(k, v);
          if (B._suppress <= 0 && LS_KEYS.indexOf(k) >= 0) B.scheduleBackup();
          return ret;
        };
        B._lsWrapped = true;
      } catch (e) { console.warn("无法包装 localStorage", e); }
    }
    B._emit();
  };

  if (typeof window !== "undefined") window.Backup = B;
})();
