/* =========================================================================
 *  account.js  —  用户帐号系统（前端）
 *  后端：Cloudflare Worker /auth/*、/me/learning（D1）。
 *  能力：注册/登录/退出、学习记录自动同步；
 *        管理员帐号管理（列表/搜索/禁用/重置密码）。
 * ========================================================================= */
(function () {
  "use strict";
  /* app.js 是 IIFE，setMain/route/renderTopbar 等在其闭包内。
     通过 App._internals 取用（app.js 末尾挂载）；U/DB/Services 本身就是 window 全局。 */
  const _i = (window.App && window.App._internals) || {};
  const $ = _i.$ || U.qs;
  const setMain = _i.setMain;
  const route = _i.route || (() => { location.href = "/"; });
  const renderTopbar = _i.renderTopbar;

  const A = {};
  const LS = { token: "acc_token", user: "acc_user" };

  /* ---------------- API 入口解析（2026-09-08 重构） ----------------
   * 背景：Cloudflare 的 *.workers.dev 域名在中国大陆被 DNS 投毒 + SNI 复位，
   *       手机（无代理）访问必然失败，表现为「API 暂不可达」。根治办法是给
   *       Worker 绑自有域名（api.itinterview.eu.org，eu.org 审核通过后生效）。
   * 设计：入口不再写死单点，改成「候选列表 + 自动择优 + 远程可覆盖」：
   *   1) 用户在设置里手填的地址（localStorage.stats_api）优先级最高；
   *   2) 上一次探测成功的入口（localStorage.stats_api_pick）；
   *   3) 同源远程配置 api-endpoints.json（改入口无需重新发版，可绕过 SW 缓存）；
   *   4) 内置兜底列表 BUILTIN_ENDPOINTS。
   * 只有网络层失败（fetch 抛错 / 超时）才换下一个入口；HTTP 4xx/5xx 说明这个
   * 入口是通的（比如密码错误），不切换，避免把真实错误掩盖成"网络问题"。
   * ---------------------------------------------------------------- */
  const BUILTIN_ENDPOINTS = [
    "https://it-interview-stats.iti-interview.workers.dev"
  ];
  // SPA 深层路由也必须从站点根读取同一份配置。
  const CFG_URL = "/api-endpoints.json";
  // 与站点发布的 api-endpoints.json 一致；冷启动时，配置下载可能尚未完成。
  const LEARNING_DEFAULTS = ["https://iti-api.netlify.app", BUILTIN_ENDPOINTS[0]];
  const CFG_TTL = 6 * 3600 * 1000;
  const API_DEFAULT = BUILTIN_ENDPOINTS[0];

  function ls(k, v) {
    if (v === undefined) return localStorage.getItem(k);
    v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  }

  function dedup(list) {
    const out = [];
    (list || []).forEach(function (u) {
      const s = String(u || "").trim().replace(/\/+$/, "");
      if (s && /^https?:\/\//i.test(s) && out.indexOf(s) < 0) out.push(s);
    });
    return out;
  }
  /* 远程配置：同源 JSON，形如 {"endpoints":["https://api.example.com", ...]}。
     读取失败/格式错误一律静默忽略并退回内置列表，绝不影响主流程。 */
  function readCfg() {
    try {
      const raw = localStorage.getItem("stats_api_cfg");
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || !o.at || Date.now() - o.at > CFG_TTL) return null;
      return dedup(o.endpoints);
    } catch (e) { return null; }
  }
  // 同一截止时间覆盖响应头和正文。Promise.race 同时保证不支持 AbortController
  // 或响应流未及时响应 abort 时也能退出；已知 HTTP 错误仍保留其状态，不冒充网络故障。
  async function boundedJson(url, opts, ms, headersOnly = false) {
    const ctl = (typeof AbortController === "function") ? new AbortController() : null;
    let response = null, timer, expired = false;
    const deadline = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        expired = true;
        const error = new Error("请求超时");
        error.timedOut = true;
        reject(error);
        try { ctl?.abort(); } catch (_) {}
      }, ms);
    });
    const work = (async () => {
      response = await fetch(url, { ...opts, signal: ctl?.signal });
      if (headersOnly) {
        try { response.body?.cancel().catch(() => {}); } catch (_) {}
        return { response, value: null };
      }
      let value = null;
      try { value = await response.json(); }
      catch (error) {
        // 完整但非 JSON 的正文继续按原先的 READ/WRITE-SHAPE 验证路径处理。
        // 真正断流或 abort 应交给外层超时与安全重试逻辑。
        if (error?.name !== "SyntaxError" && response.ok) throw error;
      }
      return { response, value };
    })();
    try { return await Promise.race([work, deadline]); }
    catch (cause) {
      if (response && !response.ok) return { response, value: null };
      const error = new Error(expired ? "请求超时" : "请求中断");
      error.timedOut = expired;
      error.receivedHeaders = !!response;
      throw error;
    } finally { clearTimeout(timer); }
  }

  let configRequest = null, configAttemptAt = 0;
  A.refreshEndpoints = function () {
    if (!configRequest) {
      configAttemptAt = Date.now();
      configRequest = (async () => {
        try {
          const { response, value } = await boundedJson(CFG_URL + "?t=" + Date.now(), { cache: "no-store" }, 4000);
          if (!response.ok) return null;
          const list = dedup(value && value.endpoints);
          if (!list.length) return null;
          try { localStorage.setItem("stats_api_cfg", JSON.stringify({ at: Date.now(), endpoints: list })); } catch (_) {}
          return list;
        } catch (_) { return null; }
      })().finally(() => { configRequest = null; });
    }
    return configRequest;
  };
  // 匿名首屏不做配置请求或 /stats 探测；真实 API 调用或手动选择才需要。
  // 失败时同页共享请求/短暂冷却，避免自动同步与其它模块反复同时拉取。
  A.ensureEndpoints = async function (force = false) {
    if (!force) {
      const cached = readCfg();
      if (cached?.length) return cached;
      if (configRequest) return configRequest;
      if (Date.now() - configAttemptAt < 60000) return null;
    }
    if (navigator.onLine === false) return null;
    return A.refreshEndpoints();
  };
  A.endpoints = function () {
    const manual = localStorage.getItem("stats_api") || "";
    const pick = localStorage.getItem("stats_api_pick") || "";
    // 无动态配置时依然包含两个正式入口（含国内中转）。
    return dedup([manual, pick].concat(readCfg() || LEARNING_DEFAULTS, BUILTIN_ENDPOINTS));
  };

  /* 记录「上次成功入口」并打时间戳（时间戳供启动自动择优判断还新不新鲜）。 */
  function markPick(base) {
    ls("stats_api_pick", base);
    ls("stats_api_pick_at", String(Date.now()));
  }

  /* 探测候选顺序：手动指定 > 远程配置 > 上次成功 > 内置兜底。
     注意与 A.endpoints() 不同——这里刻意把「上次成功入口」排在「远程配置」之后。
     否则本机存的旧入口会一直压住刚发布的新入口（例如新上线的国内中转桥），
     表现为「明明改了 api-endpoints.json 却还是连不上」。 */
  function probeList() {
    const manual = (localStorage.getItem("stats_api") || "").trim();
    const pick = localStorage.getItem("stats_api_pick") || "";
    return dedup([manual].concat(readCfg() || LEARNING_DEFAULTS, [pick], BUILTIN_ENDPOINTS));
  }

  /* 按顺序逐个探测，命中第一个可用即停；只返回结果，不改 pick。
     ⚠️ 长超时跟着「Netlify 桥」走而不是跟着「第一位」走（20260913g）：
     Netlify Function 冷启动实测 13s+，若 pick 记住了别的入口（如 workers.dev）排在
     调用顺序首位，桥落到第二位时只有 6s 预算 → 冷启动必被误判「不可用」。
     桥在任何位置都给 20s；其余候选保持 6s，好尽快跳到下一个。 */
  const PROBE_FIRST_MS = 20000, PROBE_MS = 6000;
  const isBridge = (base) => /netlify\.app/i.test(base || "");
  const probeLim = (base, i) => (i === 0 || isBridge(base)) ? PROBE_FIRST_MS : PROBE_MS;
  async function probeEach(eps) {
    const out = [];
    for (let i = 0; i < eps.length; i++) {
      const base = eps[i];
      const lim = probeLim(base, i);
      const t0 = Date.now();
      let ok = false;
      try {
        const { response } = await boundedJson(base + "/stats", {}, lim, true);
        ok = response.status < 500;
      } catch (_) {}
      out.push({ base: base, ok: ok, ms: Date.now() - t0 });
      if (ok) break;
    }
    return out;
  }

  /* 逐个探测候选入口，选中第一个可用的记下来（设置页「自动选择可用入口」用）。 */
  A.probeEndpoints = async function () {
    await A.ensureEndpoints(true);
    const res = await probeEach(probeList());
    const hit = res.filter(function (x) { return x.ok; })[0];
    if (hit) markPick(hit.base);
    return res;
  };

  /* 启动时的后台自动择优——让「新入口上线后自动命中」成为事实，而不是要求用户手点。
     - 用户手动填过地址 → 不干预（用户说了算）
     - 上次成功入口还新鲜（默认 30 分钟内）→ 跳过，避免每开一次页面都发探测请求
     - 否则按 probeList() 顺序探测，把第一个可用的写成新的 pick
     全程静默、绝不抛错、绝不阻塞启动（失败也只是维持现状）。 */
  const PICK_TTL = 30 * 60 * 1000;
  A.autoProbe = async function (force) {
    try {
      if (!force && (localStorage.getItem("stats_api") || "").trim()) return { skipped: "manual" };
      const at = Number(localStorage.getItem("stats_api_pick_at") || 0);
      if (!force && at && Date.now() - at < PICK_TTL) return { skipped: "fresh" };
      await A.ensureEndpoints(!!force);
      const res = await probeEach(probeList());
      const hit = res.filter(function (x) { return x.ok; })[0];
      if (hit) { markPick(hit.base); return { picked: hit.base, tested: res.length }; }
      return { picked: "", tested: res.length };
    } catch (e) { return { error: (e && e.message) || String(e) }; }
  };
  const apiBase = () => (A.endpoints()[0] || API_DEFAULT);
  A.apiBase = apiBase;
  /* 暴露统一请求通道（带 token / 多入口回退 / 统一错误），供 app.js 的
     AI 变式训练等登录态功能复用（20260927e）。 */
  A.call = call;

  A.getUser = () => { try { return JSON.parse(ls(LS.user) || "null"); } catch (e) { return null; } };
  A.getToken = () => ls(LS.token) || "";
  A.isLoggedIn = () => !!(A.getToken() && A.getUser());
  /* 服务端管理员判定（20260913f）：以登录响应里的 role 为准，
     与旧 auth.js 的本地密码门禁（Auth.isAdmin，仅题目编辑端使用）彻底解耦。 */
  A.isServerAdmin = () => { const u = A.getUser(); return !!(u && u.role === "admin" && A.getToken()); };

  /* 启动时静默刷新本地缓存的用户信息（含 role/status）：
     库内提权/禁用等变更无需重新登录即可在前端生效；token 失效则清空本地会话。 */
  A.refreshMe = async function () {
    const token = A.getToken();
    if (!token) return false;
    try {
      const j = await call("GET", "/auth/me");
      if (token !== A.getToken() || j.user.id !== A.getUser()?.id) return false;
      ls(LS.user, JSON.stringify(j.user));
      return true;
    } catch (e) {
      if (e && e.status === 401 && token === A.getToken()) {
        await A.logout();
        renderTopbar();
        App.go("/account");
      }
      return false;
    }
  };

  async function call(method, path, body) {
    const methodName = String(method).toUpperCase();
    const read = methodName === "GET" || methodName === "HEAD";
    const learningPath = /^\/me\/learning(?:\?|$)/.test(path);
    const token = A.getToken();
    const owner = A.getUser()?.id;
    const guardAccount = () => {
      // 任何异步入口配置/重试/回执等待期间都不能把旧会话用于新账户。
      if (token !== A.getToken() || owner !== A.getUser()?.id) throw new Error("账号已切换");
    };
    const shapeError = () => {
      const error = new Error("同步服务响应格式不符");
      error.syncCode = read ? "READ-SHAPE" : "WRITE-SHAPE";
      return error;
    };
    const h = { "Content-Type": "application/json" };
    if (token) h["Authorization"] = "Bearer " + token;
    await A.ensureEndpoints();
    guardAccount();

    // 保留桥冷启动预算；超时覆盖完整读取。学习写入即使无响应也不得直接重放。
    const CALL_FIRST_MS = 20000, CALL_MS = 8000;
    const callLim = (base, i) => (i === 0 || isBridge(base)) ? CALL_FIRST_MS : CALL_MS;
    const once = (base, ms) => boundedJson(base + path, {
      method: methodName, headers: h, body: body ? JSON.stringify(body) : undefined, cache: "no-store"
    }, ms);
    const manual = localStorage.getItem("stats_api");
    const pick = localStorage.getItem("stats_api_pick");
    const fresh = Date.now() - Number(localStorage.getItem("stats_api_pick_at") || 0) < PICK_TTL;
    // 有真实新配置时，过期的入口选择不要永久压住新配置。
    const eps = dedup([manual, fresh && pick].concat(readCfg() || LEARNING_DEFAULTS, [pick], BUILTIN_ENDPOINTS));
    let r = null, j = null, usedEp = null, failure = null;
    const anotherOfficial = (base, i) => read && learningPath && !manual &&
      LEARNING_DEFAULTS.includes(base) && LEARNING_DEFAULTS.includes(eps[i+1]);
    for (let i = 0; i < eps.length; i++) {
      const base = eps[i];
      guardAccount();
      let result = null;
      let attempt = 0;
      for (;;) {
        guardAccount();
        try { result = await once(base, callLim(base, i)); }
        catch (error) {
          guardAccount();
          failure = error;
          r = null; j = null; usedEp = null;
          // 保留原有学习 PUT 保护；其他写若已收到响应头，同样禁止因正文失败而重放。
          // 无响应头时，其他接口维持原来的网络回退策略。
          if ((learningPath && !read) || (!read && error.receivedHeaders)) break;
          if (i === eps.length - 1 && attempt++ === 0) continue;
          break;
        }
        break;
      }
      guardAccount();
      if (!result) {
        if ((learningPath && !read) || (!read && failure?.receivedHeaders)) break;
        if (i < eps.length - 1) await new Promise(resolve => setTimeout(resolve, 300));
        continue;
      }
      r = result.response; j = result.value; usedEp = base;
      if (anotherOfficial(base, i) && [502,503,504].includes(r.status)) continue;
      if (learningPath && r.ok && (!j || typeof j !== "object" || Array.isArray(j) || !Object.hasOwn(j, "uid"))) {
        if (anotherOfficial(base, i)) { r = null; j = null; continue; }
        throw shapeError();
      }
      break;
    }
    guardAccount();
    if (!r) {
      const timeout = !!failure?.timedOut;
      if (learningPath && !read) {
        const error = new Error("上传回执未确认，本机记录保留，稍后先核对云端版本");
        error.syncCode = timeout ? "WRITE-TIMEOUT" : "WRITE-UNCONFIRMED";
        error.network = true;
        throw error;
      }
      const ver = (window.PAGE_VER ? "（页面版本 " + window.PAGE_VER + "）" : "");
      const err = new Error((timeout ? "服务器响应超时" : "连不上服务器（API 暂不可达）") + ver +
        "。请稍后重试；仍不行可到「设置 → Cloudflare Worker」点「自动选择可用入口」。");
      err.network = true;
      throw err;
    }
    if (usedEp && (!learningPath || (r.ok && String(j.uid) === String(A.getUser()?.id)))) markPick(usedEp);
    if (!r.ok) { const e = new Error((j && j.error) || ("HTTP " + r.status)); e.status = r.status; throw e; }
    return j;
  }

  /* Only the two existing official HTTPS routes. A verified capability selects
     ONE route before submission: POST is never replayed across a lost response. */
  A.openVerifiedAI = async function(acceptCapability) {
    const token=A.getToken(),owner=A.getUser()?.id;
    if(!token||owner==null){const e=new Error("请先登录");e.status=401;throw e;}
    const guard=()=>{if(token!==A.getToken()||owner!==A.getUser()?.id||(A.learningActive&&!A.learningActive()))throw new Error("账号已切换，未应用 AI 结果");};
    const h={"Content-Type":"application/json","Authorization":"Bearer "+token};
    const picked=localStorage.getItem("stats_api_pick");
    const eps=dedup([picked].concat(LEARNING_DEFAULTS)).filter(x=>LEARNING_DEFAULTS.includes(x));
    let selected=null,cap=null;
    for(const base of eps){
      guard();
      try{
        const {response,value}=await boundedJson(base+"/ai/revision",{method:"GET",headers:h,cache:"no-store",redirect:"error"},12000);
        guard();
        if(response.status===401){const e=new Error("请先登录");e.status=401;throw e;}
        if(response.ok&&(cap=await acceptCapability(value?.revisionProof))){selected=base;break;}
      }catch(e){guard();if(e.status===401)throw e;}
    }
    guard();
    if(!selected||!cap){const e=new Error("当前正式 AI 版本尚无法核验，请更新页面或稍后重试");e.status=409;throw e;}
    return {cap,submit:async(kind,body)=>{
      guard();if(!["variant","grade"].includes(kind))throw new Error("参数错误");
      let r;
      try{r=await boundedJson(selected+"/ai/"+kind,{method:"POST",headers:h,body:JSON.stringify(body),cache:"no-store",redirect:"error"},85000);}
      catch(_){guard();throw new Error("AI 提交回执未确认，未自动重发；稍后手动重试将优先核对同版本缓存");}
      guard();
      if(!r.response.ok){const e=new Error(r.value?.error||("AI 请求失败 HTTP "+r.response.status));e.status=r.response.status;throw e;}
      if(!r.value||typeof r.value!=="object")throw new Error("AI 提交回执未确认，未自动重发");
      return r.value;
    }};
  };

  /* ---------------- 注册 / 登录 / 退出 ---------------- */
  /* turnstileToken：人机验证令牌（可空）。后端未配 TURNSTILE_SECRET 时这个字段
     会被整段忽略，因此传空也不影响。 */
  const learning = window.createLearningSync(A);
  A.register = async (email, password, nick, turnstileToken, includeGuest) => {
    const j = await call("POST", "/auth/register", { email, password, nick, turnstileToken: turnstileToken || "" });
    await learning.switchTo(j, includeGuest);
    return j.user;
  };
  A.login = async (email, password, turnstileToken, includeGuest) => {
    const j = await call("POST", "/auth/login", { email, password, turnstileToken: turnstileToken || "" });
    await learning.switchTo(j, includeGuest);
    return j.user;
  };
  A.logout = async (erase = false) => {
    if (!erase && A.isLoggedIn()) await Promise.race([learning.sync(), new Promise(resolve => setTimeout(resolve, 1500))]);
    await learning.switchTo(null, false, erase);
  };
  A.autoSyncIfDue = learning.sync;
  A.learningChanged = learning.schedule;
  A.learningActive = learning.active;
  A.learningStatus = learning.message;

  A.saveReport = async function (r) {
    if (!A.isLoggedIn() || !learning.active()) return false;
    const row = { ...r, id: r.id || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2), at: Date.now() };
    await DB.db.transaction("rw", DB.db.settings, async () => {
      const reports = await DB.getSetting("mockResults") || [];
      await DB.setSetting("mockResults", [row, ...reports.filter(old => old.id !== row.id)]);
    });
    return true;
  };
  A.getReports = async function () {
    if (!A.isLoggedIn()) return [];
    return (await DB.getSetting("mockResults") || []).slice(0, 20);
  };

  /* ---------------- 管理员接口 ---------------- */
  A.adminListUsers = (q) => call("GET", "/admin/users" + (q ? "?q=" + encodeURIComponent(q) : ""));
  A.adminSetStatus = (id, status) => call("POST", "/admin/users/" + id + "/status", { status });
  A.adminResetPassword = (id, password) => call("POST", "/admin/users/" + id + "/reset", { password });
  /* 自助改密码（20260914i）：需旧密码，改完当前会话保留，不把自己踢下线 */
  A.changePassword = (oldPassword, newPassword) => call("POST", "/auth/password", { oldPassword, newPassword });
  /* ---- 隐私政策第七条承诺的三项能力（20261101b） ----
     后端接口：DELETE /me/data（清学习数据）、POST /auth/delete（注销，需邮箱二次确认）。
     旧版 Worker 没有这两个接口时会返回 404，前端按此给提示，不让用户以为删了其实没删。 */
  A.clearCloudData = learning.clear;
  A.deleteAccount = (email) => call("POST", "/auth/delete", { email });
  /* 找回密码（20261021）：发信由 Worker 调 Resend；令牌 30 分钟、一次性、只存哈希 */
  A.forgotPassword = (email) => call("POST", "/auth/forgot", { email: email });
  A.resetPassword = (token, password) => call("POST", "/auth/reset", { token: token, password: password });

  /* ---------------- 用户投稿 / 审核 / 专家群组（20260919f） ----------------
   * 后端：Cloudflare Worker + D1（/submit、/me/submissions、/admin/*）。
   * 权限口径：**真正的门禁全在 Worker**（审核接口按 D1 role 判定：admin 看全部、
   * expert 只看「自己组 + 未分配」）。前端 isReviewer() 只用来决定入口显不显示，
   * 用户改前端也拿不到越权数据，所以这里不需要、也不能做安全兜底。
   * -------------------------------------------------------------------- */
  /* 可审核 = 服务端角色是 admin 或 expert（与本地密码门禁 Auth.isAdmin 无关） */
  A.isReviewer = () => { const u = A.getUser(); return !!(u && (u.role === "admin" || u.role === "expert") && A.getToken()); };
  A.roleLabel = (r) => (r === "admin" ? "管理员" : r === "expert" ? "专家" : "用户");

  /* 投稿：服务端会做「每日限额 → IP 限流 → 本地预筛 → AI 质检」，返回 ai 结论与剩余机会 */
  A.submitQuestion = (p) => call("POST", "/submit", p);
  A.mySubmissions = () => call("GET", "/me/submissions");
  /* 撤回自己的投稿（只能撤 pending 的；已被人认领/已审完会抛 400，抢单竞态抛 409） */
  A.withdrawSubmission = (id) => call("POST", "/submissions/" + id + "/withdraw", {});
  /* status: open（待审+审核中）/ done（已通过+已打回）/ nonit（非 IT 记录，仅 admin） */
  A.adminListSubmissions = (status) => call("GET", "/admin/submissions?status=" + encodeURIComponent(status || "open"));
  /* 抢单：乐观锁认领，被别人抢了会抛 409（错误信息里带对方昵称） */
  A.adminClaimSubmission = (id) => call("POST", "/admin/submissions/" + id + "/claim", {});
  /* action: release（释放认领）/ reject（打回）/ approve（通过）/ edit（只存改动不通过） */
  A.adminReviewSubmission = (id, payload) => call("POST", "/admin/submissions/" + id + "/review", payload || {});
  /* 入库回写：把本机题库里的新题号写回投稿记录（bankId 传 "" 即撤销入库）。
     只有管理员能调；服务端还要求该投稿处于 approved 状态。 */
  A.adminInbank = (id, bankId) => call("POST", "/admin/submissions/" + id + "/inbank", { bankId: String(bankId == null ? "" : bankId) });
  A.adminGroups = () => call("GET", "/admin/groups");
  A.adminGroupCreate = (name, scope, categoryIds) => call("POST", "/admin/groups", { name: name, scope: scope, categoryIds: categoryIds });
  A.adminGroupDelete = (id) => call("DELETE", "/admin/groups/" + id);
  A.adminGroupMember = (id, userId, remove) => call("POST", "/admin/groups/" + id + "/members", { userId: userId, remove: !!remove });
  /* 角色调整：服务端只允许 user ⇄ expert，造不出新 admin */
  A.adminUserRole = (id, role) => call("POST", "/admin/users/" + id + "/role", { role: role });

  /* ---------------- UI：登录/注册页 ---------------- */
  function resetTokenFromHash() {
    /* 邮件链接是 /#/account?reset=...；也兼容 /account?reset=... 的 history 路由 */
    let qs = "";
    const h = location.hash || "";
    const i = h.indexOf("?");
    if (i >= 0) qs = h.slice(i + 1);
    else qs = String(location.search || "").replace(/^\?/, "");
    if (!qs) return "";
    try { return new URLSearchParams(qs).get("reset") || ""; } catch (e) { return ""; }
  }

  function renderResetPage(token) {
    setMain(`<div class="section-head"><h2>设置新密码</h2></div>
      <div class="card" style="max-width:440px;margin:0 auto">
        <p class="muted" style="font-size:13px">重置链接 30 分钟内有效、只能使用一次；提交后所有旧登录会下线，请用新密码重新登录。</p>
        <label class="field"><span>新密码（8-72 位）</span><input id="reset-pw" type="password" placeholder="••••••••" autocomplete="new-password"></label>
        <label class="field"><span>确认新密码</span><input id="reset-pw2" type="password" placeholder="••••••••" autocomplete="new-password"></label>
        <button class="btn btn-primary full" id="reset-go">设置新密码</button>
        <div id="reset-out" class="muted" style="margin-top:12px;font-size:13px"></div>
        <p class="muted" style="font-size:12px;margin-top:12px"><a href="#/account" id="reset-back">返回登录</a></p>
      </div>`);
    const out = $("#reset-out");
    $("#reset-back").onclick = (e) => { e.preventDefault(); history.replaceState(null, "", "#/account"); route(); };
    $("#reset-go").onclick = async () => {
      const p1 = $("#reset-pw").value.trim(), p2 = $("#reset-pw2").value.trim();
      out.style.color = "#DC2626";
      if (p1.length < 8) { out.textContent = "新密码至少 8 位"; return; }
      if (p1 !== p2) { out.textContent = "两次输入不一致"; return; }
      const b = $("#reset-go"); b.disabled = true; b.textContent = "提交中…"; out.textContent = "";
      try {
        await A.resetPassword(token, p1);
        await A.logout();
        out.style.color = "#16A34A"; out.textContent = "密码已重置，请用新密码登录。";
        U.toast("密码已重置，请重新登录", "success");
        setTimeout(() => { history.replaceState(null, "", "#/account"); route(); }, 700);
      } catch (e) {
        out.style.color = "#DC2626"; out.textContent = e.message || "重置失败，请重新申请";
        b.disabled = false; b.textContent = "设置新密码";
      }
    };
  }

  A.renderLoginPage = function () {
    const resetToken = resetTokenFromHash();
    if (resetToken) return renderResetPage(resetToken);
    const user = A.getUser();
    setMain(`
      <div class="section-head"><h2>${user ? "我的帐号" : "登录 / 注册"}</h2></div>
      <div class="card" style="max-width:440px;margin:0 auto">
        ${user ? `
          <p>当前用户：<b>${U.esc(user.nick || user.email)}</b>${
            user.role === "admin" ? ' <span class="tag tag-primary">管理员</span>'
            : user.role === "expert" ? ' <span class="tag tag-ai">专家</span>' : ""}</p>
          <p class="muted" style="font-size:13px">学习记录 · <span data-learning-status role="status">${U.esc(learning.message())}</span></p>
          <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
            <button class="btn btn-primary" id="acc-sync">立即同步</button>
            <button class="btn" id="acc-pw-toggle">修改密码</button>
            <button class="btn btn-danger" id="acc-logout">退出登录</button>
          </div>
          <div class="pill-row" style="margin-top:14px">
            <a class="btn btn-sm" href="/submit">${U.icon("plus")} 投稿面试题</a>
            <a class="btn btn-sm" href="/me/submissions">${U.icon("fileText")} 我的投稿</a>
            <a class="btn btn-sm" href="/feedback">${U.icon("alert")} 我的反馈</a>
            ${A.isReviewer() ? `<a class="btn btn-sm" href="/admin/submissions">${U.icon("check")} 投稿审核</a>` : ""}
          </div>
          <div id="acc-pw-box" style="display:none;margin-top:14px;border-top:1px solid rgba(128,128,128,.25);padding-top:14px">
            <label class="field"><span>当前密码</span><input id="acc-pw-old" type="password" placeholder="••••••••" /></label>
            <label class="field"><span>新密码（8-72 位）</span><input id="acc-pw-new" type="password" placeholder="••••••••" /></label>
            <label class="field"><span>确认新密码</span><input id="acc-pw-new2" type="password" placeholder="••••••••" /></label>
            <button class="btn btn-primary" id="acc-pw-go">确认修改</button>
            <p class="muted" style="font-size:12px;margin-top:8px">修改后其它设备的登录会失效，本机保持登录。</p>
          </div>
          <div style="margin-top:14px;border-top:1px solid rgba(128,128,128,.25);padding-top:14px">
            <div style="font-weight:600;font-size:14px">数据与隐私</div>
            <p class="muted" style="font-size:12px;margin-top:4px">
              可随时导出或删除云端数据，详见 <a href="/privacy" style="color:var(--c-primary,#2563eb)">隐私政策</a>。
            </p>
            <div class="pill-row" style="margin-top:10px">
              <button class="btn btn-sm" id="acc-export">导出云端数据</button>
              <button class="btn btn-sm" id="acc-clear">清空云端学习数据</button>
              <button class="btn btn-sm btn-danger" id="acc-del">注销账号</button>
            </div>
            <div id="acc-priv-box" style="display:none;margin-top:12px">
              <p class="muted" style="font-size:12px">
                注销会<b>永久删除</b>账号、本机账号缓存以及云端学习数据、投稿与反馈记录。
                <b>不可撤销</b>。确认请输入账号邮箱：<b>${U.esc(user.email || "")}</b>
              </p>
              <label class="field"><span>账号邮箱</span><input id="acc-del-email" type="email" placeholder="you@example.com" autocapitalize="none" autocorrect="off" spellcheck="false" /></label>
              <button class="btn btn-danger" id="acc-del-go">确认注销</button>
            </div>
          </div>
          <div id="acc-out" class="muted" style="margin-top:12px;font-size:13px"></div>
        ` : `
          <div class="tabs" style="margin-bottom:16px">
            <button class="btn btn-sm" id="tab-login">登录</button>
            <button class="btn btn-sm btn-primary" id="tab-reg">注册新帐号</button>
          </div>
          <label class="field"><span>邮箱</span><input id="acc-email" type="email" placeholder="you@example.com" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" /></label>
          <label class="field"><span>密码（至少 8 位）</span><input id="acc-pass" type="password" placeholder="••••••••" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" /></label>
          <p style="text-align:right;margin:-2px 0 8px"><a href="#" id="acc-forgot" style="font-size:13px">忘记密码？</a></p>
          <label class="field" id="nick-row" style="display:none"><span>昵称（可选）</span><input id="acc-nick" type="text" /></label>
          <div id="acc-ts" style="margin:12px 0"></div>
          <label id="guest-option" hidden style="font-size:13px"><input type="checkbox" id="acc-guest"> 合并本机游客记录（含实战进度、批注和回答）</label>
          <button class="btn btn-primary full" id="acc-go" style="margin-top:8px">注 册</button>
          <div id="acc-out" style="margin-top:12px;color:#DC2626;font-size:13px"></div>
          <p class="muted" style="font-size:12px;margin-top:14px">登录后自动同步实战与冲刺进度、题库记录、批注和小测回答。<a href="/privacy">隐私政策</a></p>
        `}
        <div class="pill-row" style="margin-top:14px"><a href="/learn?section=report" class="btn btn-sm">实战与冲刺 · 自动同步与备份</a></div>
        <div id="learning-data" style="margin-top:14px;border-top:1px solid rgba(128,128,128,.25);padding-top:14px">
          <div style="font-weight:600;font-size:14px">${user ? "本机学习记录" : "游客学习记录"}</div>
          <p class="muted" style="font-size:12px;margin-top:4px">题库记录包含批注和小测回答，未经加密，请妥善保管。登录后实战和冲刺随账号自动同步。需要单独备份时，请使用上方入口。</p>
          <div class="pill-row" style="margin-top:10px">
            <button class="btn btn-sm" id="learning-export">${U.icon("download")} 导出记录</button>
            <button class="btn btn-sm" id="learning-import">${U.icon("upload")} 导入记录</button>
            <input type="file" hidden accept=".json,application/json" id="learning-file">
          </div>
        </div>
      </div>`);
    const file = $("#learning-file");
    $("#learning-export").onclick = () => LearningData.download(_i.learningValue)
      .catch(() => U.toast("导出失败，请检查存储权限", "warn"));
    $("#learning-import").onclick = () => file.click();
    file.onchange = async () => {
      const selected = file.files[0];
      file.value = "";
      if (!selected) return;
      if (_i.pendingWrites.size) return U.toast("本机有尚未保存的记录，请先重试保存", "warn");
      try {
        await LearningData.preview(selected, async () => {
          await _i.refreshLearning(false);
          learning.schedule();
          if (file.isConnected) A.renderLoginPage();
        });
      } catch (_) { U.toast("无法读取文件，请选择本站导出的学习记录 JSON 文件", "warn"); }
    };

    if (user) {
      $("#acc-sync").textContent = learning.message().includes("暂停") ? "恢复同步" : "立即同步";
      $("#acc-sync").onclick = async () => {
        $("#acc-out").textContent = "";
        try { await learning.manual(); } catch (e) { U.toast(e.message, "warn"); }
      };
      $("#acc-logout").onclick = async () => {
        try { await A.logout(); U.toast("已退出登录", "info"); renderTopbar(); route(); }
        catch (e) { U.toast(e.message, "warn"); }
      };
      /* 修改密码（20260914i）：原先只能靠「帐号管理 → 重置密码」，那会删掉自己的会话造成自锁 */
      $("#acc-pw-toggle").onclick = () => {
        const box = $("#acc-pw-box");
        box.style.display = box.style.display === "none" ? "" : "none";
      };
      $("#acc-pw-go").onclick = async () => {
        const out = $("#acc-out");
        const oldPw = $("#acc-pw-old").value, n1 = $("#acc-pw-new").value, n2 = $("#acc-pw-new2").value;
        out.style.color = "#DC2626";
        if (!oldPw || !n1) { out.textContent = "请填写当前密码与新密码"; return; }
        if (n1 !== n2) { out.textContent = "两次输入的新密码不一致"; return; }
        if (n1.length < 8) { out.textContent = "新密码至少 8 位"; return; }
        const btn = $("#acc-pw-go"); btn.disabled = true; out.style.color = "#64748B"; out.textContent = "提交中…";
        try {
          await A.changePassword(oldPw, n1);
          $("#acc-pw-box").style.display = "none";
          $("#acc-pw-old").value = $("#acc-pw-new").value = $("#acc-pw-new2").value = "";
          out.style.color = "#16A34A"; out.textContent = "密码已更新，本机保持登录。";
          U.toast("密码已更新", "success");
        } catch (e) {
          out.style.color = "#DC2626"; out.textContent = e.message;
        } finally { btn.disabled = false; }
      };
      /* ---- 数据与隐私：导出 / 清空 / 注销（20261101b）---- */
      $("#acc-export").onclick = async () => {
        const out = $("#acc-out");
        out.style.color = "#64748B"; out.textContent = "正在导出…";
        try {
          if (!await learning.sync()) throw new Error(learning.message());
          const state = await DB.db.learningSync.get(String(user.id));
          const data = LearningData.empty();
          for (const [key, value] of Object.entries(state.base)) data[key.split(":")[0]].push(JSON.parse(value));
          const activities=Object.values(state.activityBase||{}).map(v=>JSON.parse(v));
          const payload = { format: "itinterview-learning", version: 1, at: Date.now(), data, activities,
            account: { email: user.email || "", nick: user.nick || "", role: user.role || "user" } };
          U.download("it-interview-my-data.json", JSON.stringify(payload, null, 2), "application/json");
          out.style.color = "#16A34A";
          out.textContent = `已导出账号信息和 ${Object.keys(state.base).length+activities.length} 条学习记录。文件未经加密，请妥善保管。`;
        } catch (e) {
          out.style.color = "#DC2626"; out.textContent = "导出失败：" + e.message;
        }
      };
      $("#acc-clear").onclick = async () => {
        if (!confirm("清空云端全部学习数据？\n\n计划、进度、批注、回答和面试报告等将从云端永久删除。账号和本机记录保留，同步将暂停。")) return;
        const out = $("#acc-out");
        out.style.color = "#64748B"; out.textContent = "正在清空…";
        try {
          await A.clearCloudData();
          out.style.color = "#16A34A"; out.textContent = "云端已清空。本机记录保留，恢复同步后将重新上传。";
          U.toast("云端学习数据已清空", "success");
        } catch (e) {
          /* 旧版后端没有该接口：明确告诉用户没删成，别留「以为清了」的错觉 */
          out.style.color = "#DC2626";
          out.textContent = (e && e.status === 404)
            ? "当前服务端尚未支持自助清空（接口未部署）。可通过「关于本站」页的联系方式提出删除请求。"
            : "清空失败：" + e.message;
        }
      };
      $("#acc-del").onclick = () => {
        const box = $("#acc-priv-box");
        box.style.display = box.style.display === "none" ? "" : "none";
        if (box.style.display !== "none") $("#acc-del-email").focus();
      };
      $("#acc-del-go").onclick = async () => {
        const out = $("#acc-out");
        const email = ($("#acc-del-email").value || "").trim();
        if (!email) { out.style.color = "#DC2626"; out.textContent = "请输入账号邮箱以确认注销"; return; }
        if (!confirm("确认注销账号？\n\n账号与云端全部数据将被永久删除，不可撤销。")) return;
        const btn = $("#acc-del-go");
        btn.disabled = true; out.style.color = "#64748B"; out.textContent = "正在注销…";
        try {
          await A.deleteAccount(email);
          await A.logout(true);
          U.toast("账号已注销", "success");
          renderTopbar();
          setMain(`<div class="empty"><div class="em-ic">${U.icon("check")}</div>
            <h3>账号已注销</h3>
            <p class="muted">云端数据和本机账号缓存已删除。</p>
            <p class="muted" style="font-size:12px">感谢使用，祝你面试顺利。</p></div>`);
        } catch (e) {
          out.style.color = "#DC2626";
          out.textContent = (e && e.status === 404)
            ? "当前服务端尚未支持自助注销（接口未部署）。可通过「关于本站」页的联系方式提出注销请求。"
            : "注销失败：" + e.message;
        } finally { btn.disabled = false; }
      };
      return;
    }

    const option = $("#guest-option");
    LearningData.snapshot().then(data => {
      if (option.isConnected) option.hidden = !Object.values(data).some(rows => rows.length)&&
        !["iti_drills_v1","iti_learn_hub_v1","iti_focus_v1","iti_attempt_v1"].some(k=>localStorage.getItem(k));
    }).catch(() => {});
    let mode = "reg";
    const nickRow = $("#nick-row"), goBtn = $("#acc-go"), out = $("#acc-out");
    /* 人机验证（开关式）：未配置 sitekey 时 mount 直接返回 null，界面无任何变化 */
    const tsBox = $("#acc-ts");
    if (window.TS && TS.enabled()) TS.mount(tsBox);
    $("#acc-forgot").onclick = (e) => {
      e.preventDefault();
      const m = U.modal({ title: "找回密码" });
      m.body.innerHTML = `<p class="muted" style="font-size:13px;margin:0 0 10px">输入注册邮箱，我们会发送一封重置邮件（30 分钟内有效）。无论邮箱是否注册，页面都会显示相同提示。</p>
        <label class="field"><span>邮箱</span><input id="forgot-email" type="email" placeholder="you@example.com" autocomplete="email" value="${U.esc($("#acc-email").value.trim())}"></label>
        <div id="forgot-out" class="muted" style="font-size:13px"></div>`;
      const btn = document.createElement("button"); btn.className = "btn btn-primary"; btn.textContent = "发送重置邮件";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消"; cancel.onclick = () => m.close();
      const send = async () => {
        const email = (m.body.querySelector("#forgot-email").value || "").trim();
        const out = m.body.querySelector("#forgot-out");
        if (!email) { out.textContent = "请填写邮箱"; return; }
        btn.disabled = true; btn.textContent = "发送中…"; out.style.color = "#64748B"; out.textContent = "";
        try {
          await A.forgotPassword(email);
          m.body.innerHTML = `<div style="padding:8px 0"><h3 style="margin:0 0 6px">如果邮箱已注册</h3><p class="muted" style="font-size:13px;margin:0">你会收到一封重置邮件，请检查收件箱和垃圾箱；30 分钟内有效。没收到可稍后再试，或联系管理员。</p></div>`;
          m.foot.innerHTML = ""; const close = document.createElement("button"); close.className = "btn btn-primary"; close.textContent = "关闭"; close.onclick = () => m.close(); m.foot.appendChild(close);
        } catch (err) {
          btn.disabled = false; btn.textContent = "发送重置邮件"; out.style.color = "#DC2626"; out.textContent = err.message || "发送失败，请稍后重试";
        }
      };
      btn.onclick = send; m.foot.appendChild(cancel); m.foot.appendChild(btn);
    };
    $("#tab-login").onclick = () => { mode = "login"; nickRow.style.display = "none"; goBtn.textContent = "登 录"; };
    $("#tab-reg").onclick   = () => { mode = "reg";   nickRow.style.display = "";     goBtn.textContent = "注 册"; };
    goBtn.onclick = async () => {
      const email = $("#acc-email").value.trim(), pass = $("#acc-pass").value.trim(), nick = ($("#acc-nick") && $("#acc-nick").value.trim()) || "";
      if (!email || !pass) { out.textContent = "请填写邮箱和密码"; return; }
      goBtn.disabled = true; out.style.color = "#64748B";
      /* 先过人机验证再发请求：token 一次性且有 300 秒有效期，所以放在点击时取 */
      let tk = "";
      if (window.TS && TS.enabled()) {
        out.textContent = "正在进行人机验证…（若页面上出现确认框，点一下即可）";
        tk = await TS.token(tsBox);
        if (!tk) { goBtn.disabled = false; out.style.color = "#DC2626"; out.textContent = TS.statusText(); return; }
      }
      out.textContent = mode === "reg" ? "注册中…" : "登录中…";
      try {
        const includeGuest = $("#acc-guest").checked;
        if (mode === "reg") await A.register(email, pass, nick, tk, includeGuest);
        else await A.login(email, pass, tk, includeGuest);
        U.toast("欢迎，" + email, "success");
        renderTopbar(); route();
      } catch (e) {
        out.style.color = "#DC2626"; out.textContent = e.message;
        /* 令牌已被这次请求消耗掉，必须复位才能重新挑战，否则再点一次必报「已使用」 */
        if (window.TS && TS.enabled()) TS.reset(tsBox);
      } finally { goBtn.disabled = false; }
    };
  };

  /* ---------------- UI：管理员帐号管理页 ---------------- */
  A.renderAdminPage = function () {
    const myId = (A.getUser() || {}).id;
    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/admin/dashboard">管理</a><span class="sep">/</span><span>帐号管理</span></div>
      <div class="section-head"><h2>帐号管理</h2></div>
      <div class="toolbar"><input id="u-q" class="full" style="max-width:280px" placeholder="搜索邮箱或昵称…" />
        <button class="btn" id="u-refresh">${U.icon("refresh")} 刷新</button></div>
      <div class="card" style="padding:0"><table class="data">
        <thead><tr><th>ID</th><th>邮箱</th><th>昵称</th><th>角色</th><th>状态</th><th>注册时间</th><th>操作</th></tr></thead>
        <tbody id="u-tb"><tr><td colspan="7">加载中…</td></tr></tbody></table></div>
      <div class="note" style="margin-top:10px">禁用会立即踢掉该用户的全部登录会话；重置密码同样使其下线。
        「专家」拥有投稿审核权限，可在<a href="/admin/groups">专家群组</a>里按技术分类分配负责范围。</div>`);

    const load = async (q) => {
      const tb = $("#u-tb");
      try {
        const r = await A.adminListUsers(q);
        tb.innerHTML = (r.users || []).map(u => `
          <tr>
            <td>${u.id}</td><td>${U.esc(u.email)}</td><td>${U.esc(u.nick || "-")}</td>
            <td>${u.role === "admin" ? '<span class="tag tag-primary">管理员</span>'
                  : u.role === "expert" ? '<span class="tag tag-ai">专家</span>'
                  : '<span class="muted">普通用户</span>'}</td>
            <td>${u.status === 1 ? '<span class="tag tag-success">正常</span>' : '<span class="tag tag-danger">禁用</span>'}</td>
            <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            <td>
              ${u.id === myId
                ? '<span class="muted" style="font-size:12px">当前登录帐号（改密码请到「帐号」页）</span>'
                : `${u.role === "admin" ? "" :
                     `<button class="btn btn-sm" data-act="role" data-id="${u.id}" data-r="${u.role === "expert" ? "user" : "expert"}">${u.role === "expert" ? "取消专家" : "设为专家"}</button>`}
                   <button class="btn btn-sm" data-act="toggle" data-id="${u.id}" data-s="${u.status}">${u.status === 1 ? "禁用" : "启用"}</button>
                   <button class="btn btn-sm" data-act="reset" data-id="${u.id}">重置密码</button>`}
            </td>
          </tr>`).join("") || '<tr><td colspan="7">暂无用户</td></tr>';
        tb.querySelectorAll("button[data-act]").forEach(b => {
          b.onclick = async () => {
            const id = parseInt(b.dataset.id), act = b.dataset.act;
            /* 角色调整（20260919f）：设/取消专家。专家可进审核队列，但没有题目编辑端（本地密码）权限。
               降级为普通用户时服务端会顺手清掉其群组成员关系。 */
            if (act === "role") {
              const to = b.dataset.r;
              const okMsg = to === "expert"
                ? "设为「专家」？该用户将能进入投稿审核队列（只能审自己群组 + 未分配的投稿），并且不能审核自己提交的题目。"
                : "取消「专家」？该用户将立即失去审核权限，并从所有专家群组中移除。";
              if (!(await U.confirm(okMsg, { okText: "确定" }))) return;
              b.disabled = true;
              try { await A.adminUserRole(id, to); if (window.Audit) Audit.log("admin.user.role", "用户 #" + id + " → " + to); U.toast(to === "expert" ? "已设为专家" : "已取消专家", "success"); load($("#u-q").value.trim()); }
              catch (e) { U.toast(e.message, "error"); b.disabled = false; }
              return;
            }
            if (act === "toggle") {
              const s = b.dataset.s === "1" ? 0 : 1;
              if (!(await U.confirm(s === 0 ? "禁用该用户？其所有会话将失效。" : "重新启用该用户？", { okText: "确定" }))) return;
              try { await A.adminSetStatus(id, s); if (window.Audit) Audit.log("admin.user.status", "用户 #" + id + " → " + (s === 1 ? "启用" : "禁用")); U.toast("已更新", "success"); load($("#u-q").value.trim()); }
              catch (e) { U.toast(e.message, "error"); }
            } else {
              const pw = prompt("为该用户设置新密码（至少 8 位）：");
              if (!pw) return;
              try { await A.adminResetPassword(id, pw); if (window.Audit) Audit.log("admin.user.reset", "用户 #" + id + " 重置密码"); U.toast("已重置并强制下线", "success"); }
              catch (e) { U.alert(e.message); }
            }
          };
        });
      } catch (e) {
        /* 403=登录态失效或非管理员（20260914i）：单纯显示「需要管理员权限」会让人以为是权限配错，
           直接给出「重新登录」入口，并说明可能是会话被重置密码/禁用清掉了。 */
        if (e && e.status === 403) {
          tb.innerHTML = `<tr><td colspan="7">
            <div style="padding:10px 4px">
              <span class="tag tag-danger">需要管理员权限</span> ${U.esc(e.message || "")}
              <div class="muted" style="font-size:12px;margin-top:6px">你的登录会话可能已失效（例如该帐号被「重置密码」或「禁用」）。重新登录即可恢复。</div>
              <div style="margin-top:8px"><button class="btn btn-sm btn-primary" id="u-relogin">${U.icon("user")} 重新登录</button></div>
            </div></td></tr>`;
          const lb = tb.querySelector("#u-relogin");
          if (lb) lb.onclick = async () => { await A.logout(); App.go("/account"); };
          return;
        }
        tb.innerHTML = `<tr><td colspan="7">
          <div style="padding:10px 4px">
            <span class="tag tag-danger">加载失败</span> ${U.esc(e.message || "未知错误")}
            <div style="margin-top:8px"><button class="btn btn-sm btn-primary" id="u-retry">${U.icon("refresh")} 重试</button></div>
          </div></td></tr>`;
        const rb = tb.querySelector("#u-retry");
        if (rb) rb.onclick = () => { tb.innerHTML = '<tr><td colspan="7">加载中…</td></tr>'; load(q); };
      }
    };
    $("#u-refresh").onclick = () => load("");
    $("#u-q").addEventListener("keydown", e => { if (e.key === "Enter") load($("#u-q").value.trim()); });
    load("");
  };

  // 真实已有会话仍在启动后校验身份与权限；没有会话的匿名用户不探测账户服务。
  // 自动同步及登录/统计的真实需求通过 ensureEndpoints 复用缓存配置。
  try {
    if (window.App && A.getToken()) A.refreshMe().then(function (ok) { if (ok && window.App && App.onAccountRefreshed) App.onAccountRefreshed(); }).catch(function () {});
  } catch (_) {}

  window.Account = A;
})();
