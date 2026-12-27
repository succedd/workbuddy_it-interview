/* =========================================================================
 *  cloud.js  —  云端共享题库：同步（访客端拉取）+ 发布（编辑端推送 GitHub）
 *  架构：data/published.json 是云端主库快照，随 Cloudflare Pages 一起发布（源文件在 GitHub）；
 *        访客每次打开自动拉取最新版；配置了发布 Token 的浏览器视为编辑端
 *        （本地为主，不自动覆盖），编辑后自动/手动把本地题库推送到 GitHub。
 *
 *  v20260824c 修复：
 *   - 自动发布：编辑端题目增删改 10 秒后自动推送到 GitHub（可关闭），
 *     通过 Dexie 表钩子监听所有写入路径（含批量导入 / AI 出题）。
 *   - 顶栏状态徽章：未发布 / 发布中 / 失败。
 *   - putFile 通用上传助手（题库与加密备份共用）。
 * ========================================================================= */
(function () {
  "use strict";

  const LS_TOKEN = "gh_publish_token";
  const LS_REPO = "gh_publish_repo";
  const LS_BRANCH = "gh_publish_branch";
  const LS_AUTO = "gh_autopublish";
  const LS_AUTORESTORE = "iti_autorestore_degraded";   /* 2026-09-09：本机答案为降质短版时自动恢复云端完整版 */
  const DEFAULT_REPO = "succedd/workbuddy_it-interview";
  const DEFAULT_BRANCH = "main";
  const FILE_PATH = "data/published.json";
  const FILE_URL = "/" + FILE_PATH;

  const AUTO_DELAY = 10000;      // 防抖：最后一次改动 10 秒后自动发布
  const RETRY_DELAY = 90000;     // 失败后重试间隔

  /* ---- 访客端题库拉取可靠性（2026-09-13 P1 修复）----
     published.json 约 1.5MB，弱网下 8 秒很可能拉不完；而此前 fetchT 无重试、
     fetchRemote 超时直接返回 null，访客会**静默停在 seed 的 99 道题**且毫无提示。
     现在：单次超时提到 25s + 最多 3 次退避重试，失败原因留在 C._lastFetch，
     由 app.js 决定是否提示用户并安排重试。 */
  const FETCH_MS = 8000;         // 非关键调用（发布守卫/对比/导出）单次超时
  const FETCH_MS_FULL = 25000;   // 首次全量题库单次超时
  const FETCH_TRIES = 3;         // 同步关键路径尝试次数
  const FETCH_TRIES_QUICK = 2;   // 非关键路径尝试次数
  const SEED_ONLY_MAX = 400;     // 本机题数 ≤ 此值且从未同步过 => 视为「只有种子库」

  const C = {};
  // A caller cannot substitute unverified top-level metadata while retaining a known rows array.
  const verifiedSnapshots=new WeakSet();
  const freezeTree=obj=>{if(obj&&typeof obj==="object"&&!Object.isFrozen(obj)){Object.values(obj).forEach(freezeTree);Object.freeze(obj);}return obj;};
  const acceptSnapshot=data=>{freezeTree(data);verifiedSnapshots.add(data);return data;};

  /* ---------- 配置 ---------- */
  C.token = () => (typeof localStorage !== "undefined" ? (localStorage.getItem(LS_TOKEN) || "") : "");
  C.repo = () => {
    const v = (typeof localStorage !== "undefined" ? (localStorage.getItem(LS_REPO) || "") : "");
    return v || DEFAULT_REPO;
  };
  C.branch = () => {
    const v = (typeof localStorage !== "undefined" ? (localStorage.getItem(LS_BRANCH) || "") : "");
    return v || DEFAULT_BRANCH;
  };
  /* 编辑端：本机配置了发布 Token，本地数据为主 */
  C.isEditor = () => !!C.token();

  // The historical two-file uploader cannot create a bound, reviewed release.
  const ADMIN_AUTO="iti_admin_publish_auto_v1";
  C.autoEnabled=()=>typeof localStorage!=="undefined"&&localStorage.getItem(ADMIN_AUTO)==="1";
  C.setAutoEnabled=on=>{localStorage.setItem(ADMIN_AUTO,on?"1":"0");if(on){C.installHooks();if(C._dirty)C._schedule();}else{clearTimeout(C._timer);unbindUnload();}C._emit();};

  /* 自动恢复降质答案：默认开启 */
  C.autoRestoreEnabled = function () {
    if (typeof localStorage === "undefined") return true;
    return localStorage.getItem(LS_AUTORESTORE) !== "0";
  };
  C.setAutoRestore = function (on) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(LS_AUTORESTORE, on ? "1" : "0");
  };

  C.saveConfig = function (tok, repo, branch) {
    if (typeof localStorage === "undefined") return;
    const wasEditor = C.isEditor();
    localStorage.setItem(LS_TOKEN, (tok || "").trim());
    localStorage.setItem(LS_REPO, (repo || "").trim());
    localStorage.setItem(LS_BRANCH, (branch || "").trim());
    if (!wasEditor && C.isEditor()) C.installHooks();   // 首次配置 Token，立即开始监听
  };

  /* ---------- 工具 ---------- */
  function fetchT(url, opts, ms, read, retry) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms || 10000);
    const start = window.performance?.now();
    const asset = /^\/data\/(version|manifest|published|shards\/s\d+)\.json\b/.exec(url)?.[1];
    let result = "网络中断";
    return fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }))
      .then(async r => {
        const value = read ? await read(r) : r;
        result = r.ok ? "成功" : "HTTP " + r.status;
        return value;
      })
      .catch(error => {
        if (error.name === "SyntaxError") result = "数据格式错误";
        throw error;
      }).finally(() => {
        clearTimeout(t);
        if (asset) window.itiLoad?.log(asset, start, ctrl.signal.aborted ? "超时" : result, retry);
      });
  }

  // JSON 下载到一半断流也要超时，不能收到响应头就撤掉计时器。
  function fetchJson(url, opts, ms, retry) {
    return fetchT(url, opts, ms, async r => ({ status: r.status, ok: r.ok, data: r.ok ? await r.json() : null }), retry);
  }

  function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

  /* This legacy contents helper is retained only for encrypted backups on
     main. The public release branch can be advanced solely by trusted CI. */
  C.putFile=async function(path,content,message,branch){
    const tok=C.token(),br=branch||C.branch();
    if(!tok)throw Error("尚未配置发布 Token");
    if(path!=="data/local-backup.json"||br!=="main")throw Error("不允许旧单文件接口写入正式题库或公开图片");
    const incoming=JSON.parse(content);
    if(incoming.v!==1||!incoming.ciphertext||!Number.isSafeInteger(incoming.savedAt))throw Error("仅接受加密备份");
    const api="https://api.github.com/repos/"+C.repo()+"/contents/"+path,headers={Authorization:"Bearer "+tok,Accept:"application/vnd.github+json"};
    const b64=btoa(unescape(encodeURIComponent(content)));
    for(let i=0;i<3;i++){
      const get=await fetchT(api+"?ref=main",{headers,cache:"no-store",redirect:"error"},15000,async r=>({status:r.status,ok:r.ok,j:r.ok?await r.json():null}));
      let sha=null;
      if(get.ok){sha=get.j.sha;if(!/^[a-f0-9]{40}$/.test(sha||""))throw Error("无法验证现有加密备份，未覆盖");
        let encoded=get.j.content;
        if(typeof encoded!=="string"||!encoded){const blob=await fetchT("https://api.github.com/repos/"+C.repo()+"/git/blobs/"+sha,{headers,cache:"no-store",redirect:"error"},15000,async r=>({ok:r.ok,j:r.ok?await r.json():null}));if(!blob.ok||blob.j.sha!==sha||typeof blob.j.content!=="string")throw Error("无法认证现有加密备份，未覆盖");encoded=blob.j.content;}
        const old=JSON.parse(decodeURIComponent(escape(atob(encoded.replace(/\s/g,"")))));
        if(old.v!==1||!old.ciphertext||!Number.isSafeInteger(old.savedAt))throw Error("加密备份格式异常，未覆盖");
        if(old.ciphertext===incoming.ciphertext&&old.salt===incoming.salt&&old.iv===incoming.iv)return {content:{sha}};
        if(old.savedAt>=incoming.savedAt)throw Error("云端已有时间更新或相同的加密备份，未覆盖");
      }else if(get.status!==404)throw Error("无法核实现有加密备份（HTTP "+get.status+"），未覆盖");
      const body={message,content:b64,branch:"main",...(sha?{sha}:{})};
      try{
        const put=await fetchT(api,{method:"PUT",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body),redirect:"error"},30000,async r=>({status:r.status,ok:r.ok,j:r.ok?await r.json():null}));
        if(put.ok&&put.j?.content?.sha)return put.j;
        if(![409,422].includes(put.status))throw Object.assign(Error("加密备份请求失败（HTTP "+put.status+"）"),{terminal:true});
      }catch(e){if(e.terminal||i===2)throw e;}
      await sleep(300*(i+1));
    }
    throw Error("加密备份并发冲突；旧备份未被盲目覆盖");
  };

  /* ---------- 拉取云端快照 ----------
     契约不变：失败仍 return null（调用方都按 falsy 处理），但会把最近一次结果
     写入 C._lastFetch，让上层能区分「云端确实没有这个文件」与「网络失败/超时」。
     opts.timeout / opts.attempts 可控重试策略，默认走「首次全量」档（25s × 3）。 */
  C._lastFetch = { ok: false, reason: "", attempts: 0, at: 0 };
  C.lastFetch = function () { return C._lastFetch; };

  C.fetchRemote = async function (noCache, opts) {
    const o = opts || {};
    const attempts = Math.max(1, o.attempts || FETCH_TRIES);
    const timeout = o.timeout || FETCH_MS_FULL;
    const url = FILE_URL + (noCache ? "?v=" + Date.now() : "");
    const init = noCache ? { cache: "no-store" } : undefined;
    let reason = "", tries = 0;
    for (let i = 0; i < attempts; i++) {
      tries = i + 1;
      try {
        const r = await fetchJson(url, init, timeout, i);
        if (r.ok) {
          const j = r.data;
          /* version 兼容：历史快照恒为 1；2026-08-27 起扩充流水线每次合并会递增，
             因此只要求是正整数，不再限定 ===1 */
          if (j && Number.isInteger(j.version) && j.version >= 1 && Array.isArray(j.questions) &&
              await Services.qualityFence.verifyFull(j)) {
            C._lastFetch = { ok: true, reason: "", attempts: i + 1, at: Date.now(), count: j.questions.length };
            return acceptSnapshot(j);
          }
          reason = "badPayload";
        } else {
          reason = "http" + r.status;
          /* 404/403：云端确实没有这个文件，重试无意义 */
          if (r.status === 404 || r.status === 403) break;
        }
      } catch (e) {
        reason = (e && e.name === "AbortError") ? "timeout" : ((e && e.message) || "network");
      }
      if (i < attempts - 1) await sleep(900 * (i + 1));   // 退避 0.9s / 1.8s
    }
    C._lastFetch = { ok: false, reason: reason || "unknown", attempts: attempts, at: Date.now() };
    return null;
  };

  /* ---------- 分片加载（2026-10-06 性能优化） ----------
   * 背景：published.json 单文件约 2.9MB（brotl 后约 780KB），访客首屏必须整包拉完。
   * 实测国内访问 CF 全部命中 LAX 机房，TTFB 1.1~6s，弱网下常常拉不完 → 白屏。
   *
   * 方案（只动读路径，写路径一行不改）：
   *   data/manifest.json  —— 全部题目的**元数据**（无answer/body）+ 每题的 _sh 分片号
   *   data/shards/sNN.json —— 答案正文，按 categoryId 分桶、6 片、每片约 137KB br
   * 首屏只拉 manifest（约 123KB br，降 84%），答案在**打开题目时**按需补齐。
   *
   * 三条必须守住的安全线：
   *  ① manifest 缺失 / 版本不符 / 拉取失败 → 静默回退 C.fetchRemote() 整包，功能不降级；
   *  ② published.json **继续正常发布、继续是权威**，编辑端发布、发布守卫、
   *     absorbRemote、verify-publish.py 的语义完全不变；
   *  ③ 分片只影响「本机题目表怎么被填满」，不改变 publishedAt 指纹语义，
   *     所以 version.json 的「指纹没变就跳过」逻辑依旧成立。 */
  const MANIFEST_PATH = "/data/manifest.json";
  const SHARD_PATH = "/data/shards/";
  const SHARD_TIMEOUT = 12000;
  const shardCache = new Map(), shardInflight = new Map();
  let localIndex;
  async function getLocalIndex() {
    const at = await DB.getSetting("cloudSyncedAt");
    if (!localIndex || localIndex.at !== at) {
      localIndex = { at, version: Services.qualityPolicy.version, map: (await DB.getSetting("shardMap")) || {} };
    }
    return localIndex;
  }

  // Only the current release may memoize a successful authenticated shard.
  C.fetchShard = async function(name,index){
    const ix=index||await getLocalIndex(),p=Services.qualityPolicy;
    if(!/^s\d+$/.test(name)||ix.at!==p.at||ix.version!==p.version)return null;
    const key=p.at+":"+name;
    const hit=shardCache.get(name);
    if(hit&&hit.at===ix.at)return hit.questions;
    if(navigator.onLine===false)return null;
    if(shardInflight.has(key))return shardInflight.get(key);
    const request=(async()=>{
      try{
        const {data}=await fetchJson(SHARD_PATH+name+".json",{cache:"no-cache"},SHARD_TIMEOUT);
        const rows=await Services.qualityFence.verifyShard(data,ix);
        if(!rows)return null;
        shardCache.set(name,{at:ix.at,questions:rows});return rows;
      }catch(_){return null;}
    })();
    shardInflight.set(key,request);
    try{return await request;}finally{shardInflight.delete(key);}
  };

  // Targeted online path never mutates a local older bank or its personal records.
  let reviewedManifest,reviewedManifestRequest;
  async function currentReviewedManifest(){
    if(reviewedManifest)return reviewedManifest;
    if(reviewedManifestRequest)return reviewedManifestRequest;
    const p=C.fetchManifestSnapshot(true,{metaOnly:true,manifestBytes:10000});
    reviewedManifestRequest=p;
    try{const data=await p;if(data)reviewedManifest=data;return data;}
    finally{if(reviewedManifestRequest===p)reviewedManifestRequest=null;}
  }
  async function verifiedReviewedQuestion(id){
    if(navigator.onLine===false)return null;
    const snap=await currentReviewedManifest();
    if(!snap)return null;
    const ix={at:snap.publishedAt,version:snap.version,map:snap._shardMap};
    const arr=await C.fetchShard(ix.map[id],ix);
    const row=arr?.find(q=>q.id===id)||null;
    return Services.isOfficialWithdrawn(row)?null:row;
  }
  C.ensureQuestionBody=async function(qid){
    const id=Number(qid),p=Services.qualityPolicy;
    if(!id)return null;
    const raw=await DB.db.questions.get(id),index=await getLocalIndex();
    if(!raw||index.at>p.at||raw._qualityImported||raw._qualityLocal||raw._qualityAdminDraft||raw._adminIntent||raw._adminWithdrawal||Services.isOfficialWithdrawn(raw))return null;
    const view=await Services.publicQuestionView(raw,index.at);
    if(view?._qualityLocal||view?._qualitySeed||view?._qualityWithdrawn)return null;
    if(view?.answer&&!view._qualityPending)return view;
    if(navigator.onLine===false)return null;
    if(p.questions[id]&&(index.at!==p.at||!index.map[id]))return verifiedReviewedQuestion(id);
    const name=index.map[id],arr=await C.fetchShard(name,index);
    if(!arr||await DB.getSetting("cloudSyncedAt")!==index.at)return null;
    const full=arr.find(q=>q.id===id&&q.createdAt===raw.createdAt);
    if(!full)return null;
    if(!C.isEditor())try{if(await saveAnswers(index.at,name,arr))await Services.reload();}catch(e){console.warn("[cloud] 答案暂未写入本机",e);}
    return full;
  };

  /* 用 manifest + 分片组装出一个「与 fetchRemote 同构」的快照对象。
     这样 applyRemote / absorbRemote 等下游函数一行都不用改。 */
  C.fetchManifestSnapshot = async function (noCache, opt) {
    const o = opt || {};
    const mb = o.manifestBytes || 20000;   /* manifest 约 123KB br，给足 20s */
    const url = MANIFEST_PATH + (noCache ? "?v=" + Date.now() : "");
    let m;
    try {
      if(o.coldStartup&&typeof window.itiReadColdManifest==="function"){
        const req=(!noCache&&window.__itiColdManifest)||window.itiReadColdManifest(noCache);
        if(!noCache)window.__itiColdManifest=null;
        m=await req.promise;
      }else m = (await fetchJson(url, noCache ? { cache: "no-store" } : undefined, mb)).data;
    } catch (e) { return null; }
    const index=await Services.qualityFence.verifyManifest(m);
    if(!index)return null;
    const names=m.shards,map=index.map;
    C._manifestById=Object.fromEntries(m.questions.map(q=>[q.id,q]));
    const base={version:m.version,publishedAt:m.publishedAt,categories:m.categories,positions:m.positions,positionSkills:m.positionSkills,
      ...(Object.hasOwn(m,"removedQuestions")?{removedQuestions:m.removedQuestions}:{})};
    if(o.metaOnly)return acceptSnapshot({...base,questions:index.metaRows,_fromManifest:true,_shardMap:map,_reviewFields:m.reviewFields===true,_metaOnly:true});
    const got=await Promise.all(names.map(n=>C.fetchShard(n,index)));
    const missing=names.map((_,i)=>i).filter(i=>!got[i]);
    if(missing.length&&navigator.onLine!==false){await sleep(900);await Promise.all(missing.map(async i=>{got[i]=await C.fetchShard(names[i],index);}));}
    if(got.some(x=>!x))return null;
    const byId=new Map(got.flat().map(q=>[q.id,q]));
    if(byId.size!==m.questions.length)return null;
    const full={...base,questions:m.questions.map(q=>byId.get(q.id))};
    if(!await Services.qualityFence.verifyFull(full))return null;
    return acceptSnapshot({...full,_fromManifest:true,_shardMap:map,_missShards:[]});
  };

  /* fetchRemote 的分片版：优先走 manifest，失败自动回退整包。
     这是所有读路径的唯一入口。 */
  C.fetchSnapshot = async function (noCache, opts) {
    if (!(opts && opts.forceFull)) {
      const snap = await C.fetchManifestSnapshot(noCache, opts);
      if (snap) {
        C._lastFetch = { ok: true, reason: "", attempts: 1, at: Date.now(), count: snap.questions.length, viaManifest: true };
        return snap;
      }
      /* manifest 不可用 → 落到整包，绝不因此让访客停在种子库 */
      C._manifestMiss = (C._manifestMiss || 0) + 1;
      if(opts?.deferFullFallback){
        C._lastFetch={ok:false,reason:"manifestUnavailable",attempts:1,at:Date.now()};
        return null; // Present the local fallback now; recover full data after rendering.
      }
    }
    return C.fetchRemote(noCache, opts);
  };

  // 旧版只持久化了题号映射；首次升级按本机缺失的答案恢复进度，不重下完整分片。
  async function answerProgress(index) {
    const db = DB.db;
    return db.transaction("rw", db.settings, db.questions, async () => {
      if (C.isEditor() || index.at!==Services.qualityPolicy.at || await DB.getSetting("cloudSyncedAt") !== index.at) return [];
      const state = await DB.getSetting("answerSync");
      if (state) return state.at === index.at ? state.pending : [];
      const missing = new Set();
      await db.questions.each(q => {
        if (!q.answer && index.map[q.id]) missing.add(index.map[q.id]);
      });
      const pending = Array.from(missing);
      await DB.setSetting("answerSync", { at: index.at, pending });
      return pending;
    });
  }

  // 分片和进度原子提交。事务内重新读本机记录，避免覆盖另一标签页刚写的批注或新版题库。
  async function saveAnswers(at, name, arr) {
    const db = DB.db;
    return db.transaction("rw", db.settings, db.questions, async () => {
      const state = await DB.getSetting("answerSync");
      if (!state || state.at !== at || !state.pending.includes(name) ||
          await DB.getSetting("cloudSyncedAt") !== at || C.isEditor()) return 0;
      const rows = (await db.questions.bulkGet(arr.map(q => q.id))).filter(Boolean);
      // planHydrate uses only already verified immutable network rows; no crypto or network here.
      const changes=await Services.qualityFence.planHydrate({localEpoch:at,name,rows,verifiedShard:arr,editor:false});
      if (changes.length) await db.questions.bulkPut(changes);
      const filled=new Set(changes.map(q=>q.id));
      if(!rows.some(q=>!q.answer&&!q._qualityImported&&!q._qualityLocal&&!q._qualityAdminDraft&&!filled.has(q.id)))state.pending=state.pending.filter(n=>n!==name);
      await DB.setSetting("answerSync",state);
      return changes.length;
    });
  }

  async function hydrate(shouldContinue) {
    if (C.isEditor()) return { hydrated: 0, failed: 0 };
    const index = await getLocalIndex();
    if (index.at!==Services.qualityPolicy.at || !Object.keys(index.map).length || navigator.onLine===false) return { hydrated: 0, failed: 0 };
    const names = await answerProgress(index);
    let updated = 0, failed = 0;
    for (const name of names) {
      if (shouldContinue&&!shouldContinue() || C.isEditor() || await DB.getSetting("cloudSyncedAt") !== index.at) break;
      const arr = await C.fetchShard(name, index);
      if (!arr) { failed++; continue; }
      try {
        updated += await saveAnswers(index.at, name, arr);
      } catch (e) {
        failed++;
        console.warn("[cloud] 分片补齐失败:", name, e && e.message);
      }
      /* 让出一帧再做下一片，避免长时间占住主线程影响用户操作 */
      await new Promise(r => setTimeout(r, 0));
    }
    if (updated) {
      try { await Services.reload(); } catch (_) {}
      try { if (C._emit) C._emit(); } catch (_) {}
    }
    C._lastHydrate = { updated, failed, at: Date.now() };
    return { hydrated: updated, failed };
  }
  let hydrating;
  C.hydrateAnswers = function (shouldContinue) {
    if (!hydrating) hydrating = hydrate(shouldContinue).finally(() => { hydrating = null; });
    return hydrating;
  };

  /* ---------- 版本指纹（20261005a 数据瘦身） ----------
   * data/version.json 是 ~120B 的轻量指纹 {version, publishedAt, count, rmCount}，
   * 与 published.json 同步发布（编辑端 _publishInner 与扩充流水线都会写）。
   * 启动同步 / 增量吸收 / 发布守卫先取它：指纹没变 → 跳过全量下载；
   * 指纹缺失或解析失败 → 回退全量拉取（完全兼容旧快照，不会因缺指纹而失灵）。
   * 判定用「严格相等」而非 <=：万一某次 version.json 发布失败停留在旧值，
   * 本地较新时会走全量拉取自愈，绝不会因 stale 指纹漏更新。 */
  C.META_PATH = "data/version.json";
  C.META_URL = "/" + C.META_PATH;
  C.fetchMeta = async function (opt) {
    const o = opt || {};
    try {
      const { data: j } = await fetchJson(C.META_URL + "?v=" + Date.now(), { cache: "no-store" }, o.timeout || 6000);
      if (j && Number.isInteger(j.publishedAt) && j.publishedAt >= 0 && Number.isInteger(j.count)) return j;
      return null;
    } catch (e) { return null; }
  };
  /* 只拉 manifest 元数据（不拉分片/答案），用于分享前查「这个 id 在线上是否存在 / 同名题对应哪个 id」。
     体积约 1MB 原文 / 123KB br，按需调用并缓存；失败返回 null，调用方走本地兜底。 */
  C.fetchManifestIndex=async function(opt){
    if(C._manifestById&&Object.keys(C._manifestById).length)return C._manifestById;
    const snap=await C.fetchManifestSnapshot(true,{metaOnly:true,manifestBytes:opt?.timeout||6000});
    return snap?C._manifestById:null;
  };

  /* 由快照对象构造指纹文本（发布侧复用，保证两端字段一致） */
  C.metaOf = function (data) {
    return JSON.stringify({
      version: data.version || 1,
      publishedAt: data.publishedAt || 0,
      count: (data.questions || []).length,
      rmCount: (data.removedQuestions && typeof data.removedQuestions === "object") ? Object.keys(data.removedQuestions).length : 0
    });
  };

  /* ---------- 重复题清理（2026-09-10） ----------
     云端把同一道题的重复收录合并掉了（published.json 顶层 removedQuestions = {旧题号: 保留题号}）。
     只删云端不够：本机若还留着，编辑端下次自动发布会把它整包推回（题数没变少，发布守卫不会拦）；
     普通浏览器的本地收藏/浏览/错题记录也会变成指向不存在题目的死记录。
     这里做两件事：① 删掉本机的重复题；② 把 favorites / histories / weakBank 重定向到保留题号。
     幂等：同一份映射重复执行结果一致，失败不阻断启动流程。 */
  C.applyRemovedQuestions = async function (map) {
    const db = DB.db;
    const out = { removed: 0, remapped: 0 };
    if (!map || typeof map !== "object") return out;
    const pairs = Object.keys(map)
      .map(k => [parseInt(k, 10), parseInt(map[k], 10)])
      .filter(p => p[0] && p[1] && p[0] !== p[1]);
    if (!pairs.length) return out;
    const isPersonal=q=>q&&(q._qualityImported||q._qualityLocal||q._qualityAdminDraft||q._adminIntent||q._adminWithdrawal||q.status!=="published"||["manual","ai","import","submission","seed"].includes(q.source));
    const safeMap={};
    try {
      await db.transaction("rw", [db.questions, db.questionVersions, db.favorites, db.histories, db.weakBank, db.settings], async () => {
        for (const [from,to] of pairs) {
          const q=await db.questions.get(from),target=await db.questions.get(to);
          if(isPersonal(q)||isPersonal(target))continue;
          safeMap[from]=to;
          if(q){await db.questions.delete(from);out.removed++;}
          const vers=await db.questionVersions.where("questionId").equals(from).toArray();
          for(const v of vers)await db.questionVersions.delete(v.id);
          for(const store of [db.favorites,db.histories,db.weakBank]){
            const olds=await store.where("questionId").equals(from).toArray();
            if(!olds.length)continue;
            let keepExists=!!(await store.where("questionId").equals(to).first());
            for(const rec of olds){
              if(keepExists)await store.delete(rec.id);else{await store.update(rec.id,{questionId:to});keepExists=true;}
              out.remapped++;
            }
          }
        }
        await DB.setSetting("removedMap",safeMap);
      });
    }catch(e){/* rollback of the one transaction; preserve existing personal records */}
    C._lastRemoved = out;
    return out;
  };

  /* 已缓存的「被删题号 → 保留题号」映射（账号云同步合并后用它再清理一次，
     否则云端用户数据里残留的旧题号会被重新拉回本机，形成指向不存在题目的死记录） */
  C.getRemovedMap = async function () {
    try {
      const v = await DB.getSetting("removedMap");
      return (v && typeof v === "object") ? v : {};
    } catch (e) { return {}; }
  };

  /* ---------- 应用云端快照到本地（全量替换，保留收藏/历史/设置） ---------- */
  C._suppress = 0;   // >0 期间不触发脏标记（如手动从云端覆盖同步）
  C.applyRemote=async function(data,options={}){
    const db=DB.db,p=Services.qualityPolicy;
    if(!verifiedSnapshots.has(data)||data?.publishedAt!==p.at||data.version!==p.version)throw Error("题库版本与当前网页不匹配，请安全更新后重试。");
    const capture=()=>db.transaction("r",[db.questions,db.categories,db.positions,db.positionSkills,db.settings],async()=>({
      at:await DB.getSetting("cloudSyncedAt"),rows:await db.questions.toArray(),categories:await db.categories.toArray(),
      positions:await db.positions.toArray(),positionSkills:await db.positionSkills.toArray()
    }));
    const local=await capture(),editor=C.isEditor(),manual=!!options.manual;
    // After a verified formal version arrives, acknowledge only the exact
    // locally saved public intent now present in that authenticated snapshot.
    // New subsequent edits and private drafts are never cleared or overwritten.
    const remoteBy=new Map(data.questions.map(q=>[q.id,q])),equal=(a,b)=>QualityFenceV2.canonical(a??null)===QualityFenceV2.canonical(b??null);
    const eligible=[];
    for(const q of local.rows){
      const row=remoteBy.get(q.id),w=Services.qualityFence.anchor.withdrawnQuestions?.[q.id];
      let done=false;
      if(editor&&manual&&row&&row.createdAt===q.createdAt&&!q._qualityImported&&!q._qualityLocal&&!data._metaOnly){
        if(q._adminWithdrawal&&w&&w.createdAt===q.createdAt&&(w.replacementId??null)===(q._adminWithdrawal.replacementId??null))done=true;
        else if(q._adminIntent&&q.status==="published"&&!w){
          const keys=q._adminIntent.kind==="add"?["title","type","body","answer","source","categoryId","difficulty","positionIds","positionNames","removedPositionIds","years","tags","relatedIds"].filter(k=>q[k]!==undefined):q._adminIntent.keys||[];
          done=keys.length>0;
          for(const k of keys){
            if(equal(q[k],row[k]))continue;
            if(typeof q[k]==="string"&&q[k].includes("data:image/")){
              try{if(!window.AdminPublish&&window.ITI_RELEASE?.assets?.["/js/admin-publish.js"])await U.loadScript("AdminPublish",itiAsset("/js/admin-publish.js"));
                if(window.AdminPublish&&equal(await AdminPublish.normalizedImages(q[k]),row[k]))continue;
              }catch(_){}
            }
            done=false;break;
          }
        }
      }
      if(done){
        const {_adminIntent,_adminWithdrawal,_qualityAdminDraft,...clean}=q;
        eligible.push({...clean,status:row.status,updatedAt:Math.min(Number(q.updatedAt||0),Number(row.updatedAt||0))});
      }else eligible.push(q);
    }
    const dirtyIds=eligible.filter(q=>q._qualityAdminDraft||q._adminIntent||q._adminWithdrawal).map(q=>q.id);
    const seedOnly=!local.at&&local.rows.length<=400&&local.rows.every(q=>(q.source||"seed")==="seed"&&!q._qualityImported&&!q._qualityAdminDraft&&!q._adminIntent&&!q._adminWithdrawal);
    const plan=await Services.qualityFence.planApply({localEpoch:local.at,localRows:eligible,remoteRows:data.questions,editor:editor&&!manual,dirtyIds,seedOnly});
    if(!plan.ok){const err=Error("本机有独立题目、较新或未发布的编辑，未覆盖。本机资料保留，请在题目管理中核对。");err.qualityConflict=true;throw err;}
    const at=data.publishedAt,map=data._shardMap||{};
    const pending=data._metaOnly?Array.from(new Set(Object.values(map))):[];
    const merge=(remote,existing,protectedIds)=>{
      const by=new Map((remote||[]).map(q=>[q.id,q]));
      if(!seedOnly)for(const row of existing){
        if(!by.has(row.id))by.set(row.id,row);
        else if(row._adminMetaIntent){
          const {_adminMetaIntent,...clean}=row,current=by.get(row.id);
          const keys=_adminMetaIntent.kind==="add"?Object.keys(clean).filter(k=>k!=="id"):_adminMetaIntent.keys||[];
          if(!keys.every(k=>equal(clean[k],current[k]))){const err=Error("本机还有未提交的分类或岗位修改，未同步覆盖。");err.qualityConflict=true;throw err;}
        }
        else if(protectedIds.has(row.id)&&QualityFenceV2.canonical(by.get(row.id))!==QualityFenceV2.canonical(row)){
          const err=Error("本机独立题目的分类或岗位存在同编号冲突，未自动覆盖。");err.qualityConflict=true;throw err;
        }
      }
      return [...by.values()];
    };
    const officialIds=new Set(data.questions.map(q=>q.id)),personal=plan.rows.filter(q=>!officialIds.has(q.id));
    const cats=merge(data.categories,local.categories,new Set(personal.map(q=>q.categoryId)));
    const pos=merge(data.positions,local.positions,new Set(personal.flatMap(q=>q.positionIds||[])));
    const skills=merge(data.positionSkills,local.positionSkills,new Set());
    C._suppress++;
    try{
      await db.transaction("rw",[db.categories,db.positions,db.positionSkills,db.questions,db.settings],async()=>{
        if((C.isEditor()&&!manual)||await DB.getSetting("cloudSyncedAt")!==local.at)throw Error("本机版本已变化，未覆盖题库。");
        const compare=async(table,rows)=>QualityFenceV2.canonical(await table.toArray())===QualityFenceV2.canonical(rows);
        if(!await compare(db.questions,local.rows)||!await compare(db.categories,local.categories)||!await compare(db.positions,local.positions)||!await compare(db.positionSkills,local.positionSkills))throw Error("本机记录已变化，未覆盖题库。");
        await db.categories.clear();await db.positions.clear();await db.positionSkills.clear();await db.questions.clear();
        if(cats.length)await db.categories.bulkAdd(cats);
        if(pos.length)await db.positions.bulkAdd(pos);
        if(skills.length)await db.positionSkills.bulkAdd(skills);
        if(plan.rows.length)await db.questions.bulkAdd(plan.rows);
        await DB.setSetting("cloudSyncedAt",at);
        await DB.setSetting("qualityAppliedRelease",Services.qualityFence.anchor.release);
        await DB.setSetting("shardMap",map);
        await DB.setSetting("answerSync",{at,pending});
        if(!data._metaOnly||data._reviewFields)await DB.setSetting("reviewsSyncedAt",at);
      });
      localIndex={at,version:p.version,map};
      await C.applyRemovedQuestions(data.removedQuestions);
      return true;
    }finally{C._suppress--;}
  };

  // 旧索引漏掉了复核字段，发布指纹未变时只补齐同版本的缺失值。
  C.repairReviews = async function () {
    if (C.isEditor()) return;
    const at = await DB.getSetting("cloudSyncedAt");
    if (!at || await DB.getSetting("reviewsSyncedAt") === at) return;
    const data = await C.fetchManifestSnapshot(true, { metaOnly: true, manifestBytes: 6000 });
    if (!data?._reviewFields || data.publishedAt !== at || C.isEditor()) return;
    const reviewed = data.questions.filter(q => q.reviewedAt);
    const db = DB.db;
    await db.transaction("rw", db.questions, async () => {
      const rows = await db.questions.bulkGet(reviewed.map(q => q.id));
      const changes = [];
      reviewed.forEach((q, i) => {
        const row = rows[i];
        if (row && !row._qualityImported&&!row._qualityLocal&&!row._qualityAdminDraft&&row.createdAt===q.createdAt&& !row.reviewedAt && !row.reviewedBy && row.title === q.title &&
            row.updatedAt === q.updatedAt && row.status === q.status) {
          changes.push({ ...row, reviewedAt: q.reviewedAt, reviewedBy: q.reviewedBy });
        }
      });
      if (changes.length) await db.questions.bulkPut(changes);
    });
    await DB.setSetting("reviewsSyncedAt", at);
  };

  /* ---------- 启动时自动同步（仅非编辑端） ----------
     规则：
     - 编辑端（有 Token）：跳过，本地为主
     - 曾同步过（cloudSyncedAt 存在）：云端有新版就自动更新
     - 全新访客（本次刚种入种子）：直接采用云端版本
     - 本机已有历史数据但从未同步：不自动覆盖（保护本地数据），
       返回 pending，由设置页/提示引导手动同步 */
  C.syncIfNeeded = async function (justSeeded) {
    if (C.isEditor()) return { skipped: true, reason: "editor" };
    /* 数据瘦身（20261005a）：指纹与本地一致时直接跳过，不下载 2.8MB 全量快照。
       仅在「曾同步过」时可用此捷径；首次访客仍走全量流程 */
    try {
      const local0 = await DB.getSetting("cloudSyncedAt");
      if (Number(local0||0)>Services.qualityPolicy.at)return {pending:true,reason:"newerLocal",count:await DB.db.questions.count()};
      if (local0===Services.qualityPolicy.at&&await DB.getSetting("qualityAppliedRelease")===Services.qualityFence.anchor.release) {
        const meta0 = await C.fetchMeta();
        if (meta0 && meta0.version===Services.qualityPolicy.version && (meta0.publishedAt || 0) === (local0 || 0)) {
          return { skipped: true, reason: "upToDate", light: true };
        }
      }
    } catch (e) { /* 指纹判定失败不阻断，走原全量流程 */ }
    /* 首访（justSeeded）走 metaOnly：只拿题目元数据，答案交给懒加载 + 后台补齐。
       非首访（指纹变了的老访客）仍取完整数据——他们本机已有答案，缺一块反而不好。 */
    // Preserve K's returning-user transaction semantics: never replace a prior
    // complete local bank or advance its epoch until every current answer is verified.
    // Cold/seed-only visitors still get metadata first and existing shard lazy fill.
    const prior=await DB.getSetting("cloudSyncedAt");
    const data=await C.fetchSnapshot(false,prior==null?{metaOnly:true,coldStartup:!!justSeeded,deferFullFallback:true}:undefined);
    if (!data) {
      const st = C._lastFetch || {};
      /* 区分「云端没有快照」与「网络失败」：后者意味着访客可能只拿到本机种子库，
         必须让上层能感知（提示用户 + 安排重试），而不是静默按「无云端」处理 */
      if (!st.ok && st.reason !== "http404" && st.reason !== "http403") {
        return { failed: true, reason: "fetchFailed", detail: st.reason, attempts: st.attempts };
      }
      return { skipped: true, reason: "noCloud" };
    }
    const local = await DB.getSetting("cloudSyncedAt");
    const hasSynced = local != null;
    if((data.publishedAt||0)<(local||0))return {pending:true,reason:"newerLocal",count:await DB.db.questions.count()};
    if(data.publishedAt===local&&await DB.getSetting("qualityAppliedRelease")===Services.qualityFence.anchor.release)return {skipped:true,reason:"upToDate"};
    if (!hasSynced && !justSeeded) {
      /* 上次全量拉取失败过的话，本机就是「清一色种子题」——没有需要保护的用户数据，
         直接采用云端版本（否则访客刷新多少次都停在 99 题，还得自己找到设置页）；
         确实存在用户自己的数据时才走 pending，让用户手动确认 */
      if (!(await C.looksUnseeded())) return { pending: true, count: (data.questions || []).length };
      try{await C.applyRemote(data);}catch(e){if(e.qualityConflict)return {pending:true,count:data.questions.length,reason:"qualityConflict"};throw e;}
      return { applied: true, count: (data.questions || []).length, recovered: true, metaOnly: !!data._metaOnly };
    }
    try{await C.applyRemote(data);}catch(e){if(e.qualityConflict)return {pending:true,count:data.questions.length,reason:"qualityConflict"};throw e;}
    return { applied: true, count: (data.questions || []).length, metaOnly: !!data._metaOnly };
  };

  /* 手动立即同步（设置页按钮）：强制采用云端版本，覆盖本地题库 */
  C.syncNow = async function () {
    const data = await C.fetchSnapshot(true);
    if (!data) throw new Error("云端题库不存在或无法访问（" + ((C._lastFetch || {}).reason || "未知原因") + "）");
    await C.applyRemote(data,{manual:true});
    return data;
  };

  /* ---------- 首次访客题库不完整的判定与恢复（2026-09-13 P1 修复） ----------
     弱网下首次全量拉取失败，访客会停在本机 seed 的 99 道题却毫无察觉。
     判定「疑似只有种子库」：非编辑端 + 从未成功同步过（cloudSyncedAt 缺失）
     + 本机题数 ≤ SEED_ONLY_MAX 且**所有题的 source 都是 seed**。
     最后一条是关键护栏：只有「清一色种子题」才允许静默覆盖，用户自己导入/AI 生成的
     题目（source 为 import/ai/manual/URL…）一律视为真实数据，仍走 pending 让用户确认。 */
  C.looksUnseeded = async function () {
    if (C.isEditor()) return false;
    try {
      if ((await DB.getSetting("cloudSyncedAt")) != null) return false;
      const n = await DB.db.questions.count();
      if (!(n >= 0 && n <= SEED_ONLY_MAX)) return false;
      const foreign = await DB.db.questions.filter(q => (q.source || "") !== "seed"||q._qualityImported).count();
      return foreign === 0;
    } catch (e) { return false; }
  };

  C.recoverIncompleteSync = async function () {
    if (!(await C.looksUnseeded())) return { skipped: true, reason: "notSeedOnly" };
    const data = await C.fetchSnapshot(true,{metaOnly:true,coldStartup:true});
    if (!data) return { failed: true, detail: (C._lastFetch || {}).reason || "" };
    await C.applyRemote(data);
    return { applied: true, count: (data.questions || []).length };
  };

  /* ---------- 编辑端增量吸收（2026-08-27） ----------
   * 编辑端不做全量覆盖（会冲掉本地未发布的改动），但云端自动扩充的新题
   * 也需要让编辑端及时看到——否则编辑端标题查重/发布统计都基于旧库。
   * 策略：启动时对比云端快照，只把「本机不存在的题目、分类、岗位」追加进来：
   * - 按 title 归一化判重 + ID 判重，双保险
   * - 已存在的题目/分类/岗位一概不动（保留本地编辑）
   * - 记录 absorbedRemoteAt，同一快照只吸一次
   */
  C.absorbRemote = async function (force) {
    const db = DB.db;
    /* 规则升级时重放一次吸收：v2 修复中文标题，v3 补已存在岗位的技能，v4 摘除已纠正的岗位。 */
    const NORM_VER = 4;
    let run = !!force;
    try { if ((await DB.getSetting("absorbNormVer")) !== NORM_VER) run = true; } catch (_) {}
    const last = await DB.getSetting("absorbedRemoteAt") || 0;
    let rmApplied = 0;
    try { rmApplied = (await DB.getSetting("removedApplied")) || 0; } catch (_) {}
    /* 数据瘦身（20261005a）：指纹（publishedAt + rmCount 双字段严格相等）没变时，
       编辑端启动不再下载 2.8MB 全量快照。任一条件不确定 → 回退全量拉取走原逻辑 */
    if (!run && last > 0) {
      const meta0 = await C.fetchMeta();
      if (meta0 && (meta0.publishedAt || 0) === last && (meta0.rmCount || 0) === rmApplied) {
        return { added: 0, reason: "upToDate", light: true };
      }
    }
    const remote = await C.fetchRemote(false, { attempts: 2, timeout: 15000 });
    if (!remote || !Array.isArray(remote.questions)) return { added: 0, reason: "noCloud" };
    /* 重复题清理标记：云端 removedQuestions 条数与本机已应用的不一致时，即使快照时间戳没变也要跑一次 */
    const remoteRmCount = (remote.removedQuestions && typeof remote.removedQuestions === "object")
      ? Object.keys(remote.removedQuestions).length : 0;
    if (!run && remoteRmCount !== rmApplied) run = true;
    if (!run && (remote.publishedAt || 0) <= last) return { added: 0, reason: "upToDate" };

    const norm = s => String(s || "").toLowerCase().replace(/[\s\p{P}\p{S}_]+/gu, "");   /* 保留 CJK 等文字与数字，仅剥空白/标点/符号 */
    let addedQ = 0;
    let skillsAdded = 0;
    let restoredQ = 0;   /* 降质答案已自动恢复的题数 */
    /* 吸收期间抑制自动发布：吸收的内容本就来自云端，不能又整包推回去覆盖流水线数据 */
    C._suppress++;
    try {
      await db.transaction("rw", [db.categories, db.positions, db.positionSkills, db.questions], async () => {
        // 题目：title 归一化 + id 双重去重后追加
        const locals = await db.questions.toArray();
        const localIds = new Set(locals.map(q => q.id));
        const localTitles = new Set(locals.map(q => norm(q.title)));
        const newQuestions = remote.questions.filter(
          q => q && !localIds.has(q.id) && !localTitles.has(norm(q.title))
        );
        if (newQuestions.length) {
          await db.questions.bulkAdd(newQuestions);
          addedQ += newQuestions.length;
        }
        /* 降质答案自动恢复（2026-09-09）：本机某题的答案明显短于云端时，
           几乎只剩两种可能——① 本机是历史的降级/截断版本；② 用户刻意精简。
           默认按①处理（可用设置项关闭），取云端的完整版并把本机更大的浏览计数带过去。
           没有这一步，编辑端只能靠「手动从云端拉取」才能修复答案，十分反直觉。 */
        restoredQ = 0;
        const restoredById = new Map();
        if (C.autoRestoreEnabled()) {
          const localById = new Map(locals.map(q => [q.id, q]));
          for (const rq of remote.questions) {
            const lq = localById.get(rq.id);
            if (!lq||lq.createdAt!==rq.createdAt||lq._qualityImported||lq._qualityLocal||lq._qualityAdminDraft||Services.qualityPolicy.questions[lq.id])continue;
            const la = String(lq.answer || "").length;
            const ra = String(rq.answer || "").length;
            // 上次同步后没有改过的旧题也要吸收正文、标签等修订；不覆盖本机后续编辑。
            const unchanged = lq.updatedAt <= last && lq.createdAt === rq.createdAt;
            const newer = rq.updatedAt > lq.updatedAt;
            const truncated = ra > Math.max(la * 1.3, la + 120);
            if ((newer && unchanged) || (truncated && !(lq.updatedAt > rq.updatedAt) && (!last || unchanged))) {
              const merged = { ...rq };
              if(Object.hasOwn(lq,"remark"))merged.remark=lq.remark;
              merged.views = Math.max(Number(rq.views) || 0, Number(lq.views) || 0);
              merged.favorites = Math.max(Number(rq.favorites) || 0, Number(lq.favorites) || 0);
              restoredById.set(rq.id, merged);
            } else if (unchanged && rq.updatedAt === lq.updatedAt) {
              const patch = {};
              if (lq.difficulty + "级" === rq.difficulty) patch.difficulty = rq.difficulty;
              if (!lq.tags?.some(t => String(t || "").trim()) && rq.tags?.some(Boolean)) patch.tags = rq.tags;
              if (rq.remark && rq.remark !== lq.remark) patch.remark = rq.remark;
              if (Object.keys(patch).length) restoredById.set(rq.id, { ...lq, ...patch });
            }
          }
          if (restoredById.size) {
            await db.questions.bulkPut([...restoredById.values()]);
            restoredQ = restoredById.size;
          }
        }
        /* 保留本机额外的岗位，只撤销云端逐题标记过的错配。 */
        let posFixed = 0;
        if (C.autoRestoreEnabled()) {
          const rposName = new Map((remote.positions || []).map(p => [p.id, Services.posFullName(p)]));
          const localById2 = new Map(locals.map(q => [q.id, q]));
          const posFixes = [];
          for (const rq of remote.questions) {
            const lq = localById2.get(rq.id);
            if (!lq||lq.createdAt!==rq.createdAt||lq._qualityImported||lq._qualityLocal||lq._qualityAdminDraft)continue;
            if (!rq.positionIds?.length && !rq.removedPositionIds?.length) continue;
            const base = restoredById.get(lq.id) || lq;
            const links = Services.mergeQuestionPositions(lq, rq, rposName);
            if (Object.keys(links).every(k => JSON.stringify(links[k]) === JSON.stringify(base[k] || []))) continue;
            posFixes.push({ ...base, ...links });
          }
          if (posFixes.length) {
            await db.questions.bulkPut(posFixes);
            posFixed = posFixes.length;
          }
        }
        C._lastPosFixed = posFixed;
        /* 同名分类就地合并（2026-09-10）：本地库对分类只做「并集吸收」，云端清理掉的
           重名重复分类不会被删，编辑端下次自动发布又会把整包推回云端，让清理白做。
           这里以云端为权威就地合并：题改挂保留项、技能关联重定向、移除多余条目。
           只在本地确实存在重名分类时执行，任何异常都不影响后续吸收。 */
        let catMerged = 0;
        try {
          const localCats = await db.categories.toArray();
          const byName = new Map();
          for (const c of localCats) {
            const k = String(c.name || "").trim();
            if (!k) continue;
            if (!byName.has(k)) byName.set(k, []);
            byName.get(k).push(c);
          }
          const dupGroups = [...byName.values()].filter(g => g.length > 1);
          if (dupGroups.length) {
            const skills = await db.positionSkills.toArray();
            const inCloud = new Set((remote.categories || []).map(c => c.id));
            const qCnt = {}, sCnt = {};
            for (const q of locals) { if (q.categoryId != null) qCnt[q.categoryId] = (qCnt[q.categoryId] || 0) + 1; }
            for (const s of skills) { if (s.categoryId != null) sCnt[s.categoryId] = (sCnt[s.categoryId] || 0) + 1; }
            const drop2keep = new Map();
            for (const group of dupGroups) {
              /* 保留优先级：云端仍在 > 被技能表引用 > 题多 > id 小 */
              const rank = c => [inCloud.has(c.id) ? 1 : 0, sCnt[c.id] ? 1 : 0, qCnt[c.id] || 0, -c.id];
              const sorted = group.slice().sort((a, b) => {
                const ra = rank(a), rb = rank(b);
                for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return rb[i] - ra[i];
                return 0;
              });
              for (let i = 1; i < sorted.length; i++) drop2keep.set(sorted[i].id, sorted[0].id);
            }
            if (drop2keep.size) {
              const movedQ = (await db.questions.toArray()).filter(q => q.categoryId != null && drop2keep.has(q.categoryId))
                .map(q => Object.assign({}, q, { categoryId: drop2keep.get(q.categoryId) }));
              if (movedQ.length) await db.questions.bulkPut(movedQ);
              const movedS = skills.filter(s => s.categoryId != null && drop2keep.has(s.categoryId))
                .map(s => Object.assign({}, s, { categoryId: drop2keep.get(s.categoryId) }));
              if (movedS.length) await db.positionSkills.bulkPut(movedS);
              await db.categories.bulkDelete([...drop2keep.keys()]);
              catMerged = drop2keep.size;
            }
          }
        } catch (e) { catMerged = 0; }
        C._lastCatMerged = catMerged;
        // 分类：按 id 追加缺失的（空壳分类也能补齐树结构）
        const localCatIds = new Set((await db.categories.toArray()).map(c => c.id));
        const newCats = (remote.categories || []).filter(c => c && !localCatIds.has(c.id));
        if (newCats.length) { await db.categories.bulkAdd(newCats); }
        // 岗位：按 id 追加缺失的
        const localPosIds = new Set((await db.positions.toArray()).map(p => p.id));
        const newPositions = (remote.positions || []).filter(p => p && !localPosIds.has(p.id));
        if (newPositions.length) await db.positions.bulkAdd(newPositions);
        // 已有岗位也可能首次发布技术栈。保留本地编辑，标签技能不能按空分类去重。
        const localSkills = await db.positionSkills.toArray();
        const skillKey = s => s.positionId + ":" + s.techName;
        const keys = new Set(localSkills.map(skillKey));
        const usedIds = new Set(localSkills.map(s => s.id));
        const newSkills = [], conflicts = [];
        for (const skill of remote.positionSkills || []) {
          if (!skill?.techName || keys.has(skillKey(skill))) continue;
          keys.add(skillKey(skill));
          if (usedIds.has(skill.id) || skill.id == null) {
            const { id, ...row } = skill;
            conflicts.push(row);
          } else {
            usedIds.add(skill.id);
            newSkills.push(skill);
          }
        }
        // 先写带云端 ID 的行，再让自增键分配剩余 ID，避免与本地新增记录冲突。
        skillsAdded = newSkills.length + conflicts.length;
        if (skillsAdded) await db.positionSkills.bulkAdd(newSkills.concat(conflicts));
      });
      /* 重复题清理：云端已合并的重复题，本机同样删掉并把用户本地数据重定向（在抑制发布期间执行，
         避免清理动作触发一次携带旧数据的自动发布） */
      const rmRes = await C.applyRemovedQuestions(remote.removedQuestions);
      await DB.setSetting("absorbedRemoteAt", remote.publishedAt || Date.now());
      await DB.setSetting("absorbNormVer", NORM_VER);
      await DB.setSetting("removedApplied", remoteRmCount);
      C._lastRemoved = rmRes;
    } finally { C._suppress--; }
    return { added: addedQ, skillsAdded, restored: restoredQ, posFixed: C._lastPosFixed || 0, catMerged: C._lastCatMerged || 0,
             removed: (C._lastRemoved && C._lastRemoved.removed) || 0,
             remapped: (C._lastRemoved && C._lastRemoved.remapped) || 0 };
  };

  /* ---------- 本地 vs 云端 题量比对（2026-09-09） ----------
     用途：编辑端判断本机是否落后于云端快照，登录后人不用猜「怎么少了几百题」 */
  C.localVsRemote = async function () {
    const local = await DB.db.questions.count();
    let remote = null;
    try { remote = await C.fetchRemote(false, { attempts: FETCH_TRIES_QUICK, timeout: FETCH_MS }); } catch (e) {}
    return {
      local: local,
      remote: remote && Array.isArray(remote.questions) ? remote.questions.length : null,
      publishedAt: remote ? (remote.publishedAt || 0) : 0
    };
  };

  /* 发布前复用导出所需的完整快照。同题量也可能缺题、丢失技术栈或带回旧岗位。 */
  C._forceOnce = false;
  C.forceOnce = function () { C._forceOnce = true; };
  C.guardAgainstShrink = function (data, remote) {
    if (C._forceOnce) { C._forceOnce = false; return null; }
    if (!remote?.questions?.length) throw new Error("无法核对云端题库，暂缓发布");
    const byId = new Map(data.questions.map(q => [q.id, q]));
    const missing = remote.questions.filter(q => !byId.has(q.id) &&
      byId.get(Number(data.removedQuestions?.[q.id]))?.status !== "published");
    if (missing.length) return `本机缺少云端 ${missing.length} 道题，已拒绝发布。请先同步题库。`;
    const covered = new Set(data.positionSkills.map(s => s.positionId));
    if ((remote.positionSkills || []).some(s => !covered.has(s.positionId))) {
      return "本机缺少云端已有的岗位技术栈，已拒绝发布。请先同步题库。";
    }
    for (const q of remote.questions) {
      const local = byId.get(q.id);
      if (!local) continue;
      const ahead = (local.updatedAt || 0) > (q.updatedAt || 0);
      const lostCorrection = (q.removedPositionIds || []).some(id =>
        local.positionIds?.includes(id) || !local.removedPositionIds?.includes(id));
      const lostPosition = (q.positionIds || []).some(id => !local.positionIds?.includes(id));
      if ((q.updatedAt || 0) > (local.updatedAt || 0) || (!ahead && (lostCorrection || lostPosition))) {
        return `本机第 ${q.id} 题的内容或岗位关联已过期，已拒绝发布。请先同步题库。`;
      }
    }
    return null;
  };

  /* ---------- 导出本地全量题库 ---------- */
  C.exportAll = async function (snapshot) {
    const db = DB.db;
    const [categories, positions, positionSkills, questions] = await Promise.all([
      db.categories.toArray(), db.positions.toArray(), db.positionSkills.toArray(), db.questions.toArray()
    ]);
    /* 重复题映射必须随快照一起发布（2026-09-11 修复）：
       读取侧（applyRemovedQuestions / absorbRemote）一直都认这个字段，唯独发布侧漏了，
       于是编辑端每自动发布一次就把云端的映射整体抹掉。映射一没：被合并的重复题会被
       其它编辑端整包推回「题数不减、发布守卫拦不住」，用户本地的收藏/错题记录也会
       重新变成指向不存在题目的死记录。
       合并策略与 guardAgainstShrink 同源：以云端为底、叠加本机累积的 removedMap，
       只增不减；两端都读不到来源时干脆不写这个键，避免凭空造空对象覆盖云端。 */
    let merged = {};
    let haveSource = false;
    try {
      const remote = snapshot === undefined
        ? await C.fetchRemote(true, { attempts: FETCH_TRIES_QUICK, timeout: FETCH_MS }) : snapshot;
      if (remote && remote.removedQuestions && typeof remote.removedQuestions === "object") {
        merged = Object.assign(merged, remote.removedQuestions);
        haveSource = true;   /* 云端可达即以其为权威基线（含「确实为空」的情形） */
      }
    } catch (e) { /* 云端不可达：退化为只用本机累积，不阻断发布 */ }
    try {
      const local = await C.getRemovedMap();
      if (local && typeof local === "object" && Object.keys(local).length) {
        merged = Object.assign(merged, local);
        haveSource = true;
      }
    } catch (e) {}
    /* 版本号必须单调递增（20261019）：原先硬编码 version:1，编辑端每发布一次
       就把线上 version.json / manifest / shards 从 8 打回 1，三套数据版本互相打架。
       优先读云端指纹，其次本机上次发布版本，取最大值 +1。 */
    let nextVersion = (snapshot?.version || 0) + 1;
    const meta = await C.fetchMeta();
    if (snapshot && meta && meta.publishedAt > snapshot.publishedAt) {
      throw new Error("云端题库正在更新，暂缓发布");
    }
    if (meta && Number.isInteger(meta.version) && meta.version > 0) nextVersion = Math.max(nextVersion, meta.version + 1);
    try {
      const last = parseInt(await DB.getSetting("lastPublishVersion") || "0", 10);
      if (last > 0) nextVersion = Math.max(nextVersion, last + 1);
    } catch (_) {}
    try { await DB.setSetting("lastPublishVersion", nextVersion); } catch (_) {}
    const out = {
      version: nextVersion,
      publishedAt: Date.now(),
      categories: categories.map(({_adminMetaIntent,...r})=>r),
      positions: positions.map(({_adminMetaIntent,...r})=>r),
      positionSkills: positionSkills.map(({_adminMetaIntent,...r})=>r),
      questions: questions.map(({_qualityImported,_qualityLocal,_qualityPending,_qualitySeed,_qualityAdminDraft,_adminIntent,_adminWithdrawal,_device,...q})=>q)
    };
    if (haveSource) out.removedQuestions = merged;
    return out;
  };

  /* ---------- 发布到 GitHub（编辑端） ---------- */
  /* New direct/auto publication: one explicit public delta -> trusted CI.
     Neither this tab nor legacy backup helpers are allowed to advance release. */
  C._publishChain=Promise.resolve();
  const adminModule=async()=>{
    if(!window.Auth?.isAdmin?.()||!C.isEditor())throw Error("请先进入管理员，并配置本仓库 Contents 读写 Token");
    if(!window.ITI_RELEASE?.assets?.["/js/admin-publish.js"]||window.ITI_RELEASE.version!==Services.qualityFence.anchor.release)throw Object.assign(Error("尚未取得可信发布模块的新版本，请安全更新"),{guardBlocked:true});
    if(!window.AdminPublish)await U.loadScript("AdminPublish",itiAsset("/js/admin-publish.js"));
    return window.AdminPublish.createClient({token:C.token(),repo:C.repo()});
  };
  C.preparePublish=async(mode="manual")=>{
    const c=await adminModule(),db=DB.db;
    const snapshot=await db.transaction("r",[db.questions,db.settings,db.categories,db.positions,db.positionSkills],async()=>({rows:await db.questions.toArray(),withdraw:await DB.getSetting("adminWithdrawPendingV1")||[],metadata:{categories:await db.categories.toArray(),positions:await db.positions.toArray(),positionSkills:await db.positionSkills.toArray()},metadataWithdrawals:await DB.getSetting("adminMetaWithdrawV1")||[]}));
    return c.prepare(snapshot.rows,Services.qualityFence.anchor,mode,snapshot.withdraw,snapshot.metadata,snapshot.metadataWithdrawals);
  };
  C.publish=async({mode="manual",plan}={})=>{
    const task=C._publishChain.then(async()=>{
      const client=await adminModule();
      const before=C._dirtyRev||0,approved=plan||await C.preparePublish(mode);
      const p=await client.submit(approved);
      C._adminPublishState=p;C._lastError="";C._state=p.state==="no-change"?"idle":"pending";
      if(C._dirtyRev===before||C._dirtyRev===undefined){C._dirty=false;unbindUnload();}
      C._emit();if(p.state!=="no-change")C._startPublishPoll();return p;
    });
    C._publishChain=task.then(()=>{},()=>{});
    return task;
  };
  C._startPublishPoll=()=>{
    if(C._adminPollTimer)return;
    let busy=false,attempts=0;
    const poll=async()=>{if(attempts++>=45){clearInterval(C._adminPollTimer);C._adminPollTimer=0;return;}if(busy||!window.Auth?.isAdmin?.()||!C.isEditor())return;
      busy=true;try{const before=C._adminPublishState?.state,p=await C.refreshPublishStatus();
        if(p?.state==="published"&&before!=="published"){try{U.toast("正式版本已验证上线："+(p.release||""),"success");}catch(_){}if(C.autoEnabled()&&C._dirty)C._schedule();}
        if(!p||["published","failed","superseded","no-change"].includes(p.state)){clearInterval(C._adminPollTimer);C._adminPollTimer=0;}
      }catch(_){}finally{busy=false;}
    };
    C._adminPollTimer=setInterval(poll,60000);setTimeout(poll,1000);
  };
  C.refreshPublishStatus=async()=>{
    const client=await adminModule(),p=await client.status();C._adminPublishState=p;
    if(p){C._state=p.state==="published"?"idle":p.state==="failed"?"error":"pending";C._lastError=p.state==="failed"?"可信CI未通过；本机草稿保留":"";C._emit();}
    return p;
  };
  C.publishState=()=>C._adminPublishState||null;
  C.retryPublish=async()=>{const c=await adminModule(),p=await c.retry();C._adminPublishState=p;C._state="pending";C._emit();C._startPublishPoll();return p;};
  /* ================= 自动发布引擎（v20260824a） ================= */

  C._dirty = false;
  unbindUnload();
  C._timer = 0;
  C._publishing = false;
  C._state = "idle";          // idle | dirty | publishing | error
  C._lastError = "";
  C._lastAutoAt = 0;
  C._listeners = [];

  C.state = () => C._state;
  C.isDirty = () => C._dirty;
  C.onChange = function (cb) { if (typeof cb === "function") C._listeners.push(cb); };
  C._emit = function () { C._listeners.slice().forEach(cb => { try { cb(C._state, C); } catch (e) {} }); C._renderChip(); };

  /* 脏标记：由 Dexie 表钩子或业务代码调用 */
  C.markDirty = function (reason) {
    if (!C.isEditor() || !window.Auth?.isAdmin?.()) return;
    if (C._suppress > 0) return;
    C._dirtyRev=(C._dirtyRev||0)+1;C._dirty = true;
    bindUnload();
    if (C._state !== "publishing") C._state = "dirty";
    if(C.autoEnabled())C._schedule();
    C._emit();
  };

  C._schedule = function () {
    clearTimeout(C._timer);
    C._timer = setTimeout(() => C.autoPublish(), AUTO_DELAY);
  };

  C.autoPublish = async function () {
    if (!C._dirty || C._publishing || !C.isEditor() || !C.autoEnabled()) return;
    C._publishing = true;
    C._state = "publishing";
    C._emit();
    try {
      const r=await C.publish({mode:"auto"});
      C._lastAutoAt=Date.now();
      try{U.toast(r.state==="no-change"?"没有新的正式公开修改":"已提交公开差分，等待可信CI通过后上线","info");}catch(_){}
    } catch(e){
      C._state="error";C._lastError=String(e?.message||e);
      // Do not repeat an ambiguous dispatch or invalid/conflicting proposal automatically.
      try{U.toast("自动发布未提交或待确认："+C._lastError+"。本机编辑保留。","warn");}catch(_){}
      clearTimeout(C._timer);
    } finally {
      C._publishing = false;
      C._emit();
    }
  };

  /* Dexie 表钩子：监听题库核心表的所有写入（含导入/AI/管理端操作） */
  C.installHooks = function () {
    if (C._hooked || typeof Dexie === "undefined" || !DB || !DB.db) return;
    const db = DB.db;
    const hook = (t) => {
      if (!t || t.__autopub) return;
      t.__autopub = true;
      try {
        t.hook("creating", () => C.markDirty("create"));
        t.hook("updating", (changes, key, old) => {
          // Dexie 也会上报内容没变的数组副本；仅浏览或收藏不能触发整库发布。
          if (t === db.questions && Object.keys(changes).every(k =>
            k === "views" || k === "favorites" ||
            (Array.isArray(changes[k]) && JSON.stringify(changes[k]) === JSON.stringify(old[k])))) return;
          C.markDirty("update");
        });
        t.hook("deleting", () => C.markDirty("delete"));
      } catch (e) { console.warn("hook fail", e); }
    };
    [db.categories, db.positions, db.positionSkills, db.questions].forEach(hook);
    C._hooked = true;
  };

  /* 顶栏状态徽章 */
  C._renderChip = function () {
    const chip = document.getElementById("autopub-chip");
    if (!chip) return;
    if (!C.isEditor()) { chip.style.display = "none"; return; }
    chip.style.display = "";
    if (C._state === "publishing") { chip.className = "vis-chip autopub publishing"; chip.innerHTML = "⏳ 正在自动发布…"; }
    else if (C._state === "dirty") { chip.className = "vis-chip autopub dirty"; chip.innerHTML = "● 未发布 · 稍后自动上云"; }
    else if (C._state === "pending") {chip.className="vis-chip autopub dirty";chip.innerHTML="● 版本已提交 · 待验证上线";}
    else if (C._state === "error") { chip.className = "vis-chip autopub error"; chip.title = C._lastError; chip.innerHTML = "⚠ 自动发布失败"; }
    else { chip.className = "vis-chip autopub ok"; chip.innerHTML = C._adminPublishState?.state==="published"?"✓ 已验证正式上线":"● 安全发布"; }
  };

  /* 初始化：编辑端启用钩子 + 徽章轮询（关页提醒改为按需绑定，见下） */
  C.initAuto = function () {
    if (C.isEditor()) C.installHooks();
    // Passive status only for existing admin proposals; no visitor network or automatic resubmission.
    if(C.isEditor()&&window.Auth?.isAdmin?.()&&localStorage.getItem("iti_admin_publish_pending_v1")){
      C._startPublishPoll();
    }
    if(C.isEditor()&&window.Auth?.isAdmin?.()&&C.autoEnabled())DB.db.questions.toArray().then(rows=>{if(rows.some(q=>q.status==="published"&&q._adminIntent)){let p=null;try{p=JSON.parse(localStorage.getItem("iti_admin_publish_pending_v1")||"null");}catch(_){}if(!p||["published","superseded","failed"].includes(p.state))C.markDirty("saved");}}).catch(()=>{});
    setInterval(() => C._renderChip(), 3000);   // topbar 重渲染后恢复徽章
    C._renderChip();
  };

  /* 关页前提醒：仅在「编辑端 + 自动发布已开 + 有未发布改动」时才挂 beforeunload 监听。
     之前无条件注册，会让每个访客（尤其是未登录用户）都触发 Chrome 的
     "[Violation] Permissions policy violation: unload is not allowed in this document" 告警。
     改为脏标记产生时才绑定、清理后立即解绑，正常访客与登录但未改动的访客都不会挂监听。 */
  /* 用 C._unloadBound 记录监听是否挂载（避免用外层 let 触发 TDZ：
     initAuto 定义在先，而 C._dirty 初始化时就会调用 unbindUnload） */
  function onBeforeUnload(e) {
    if (C._dirty && C.isEditor() && C.autoEnabled()) {
      e.preventDefault();
      e.returnValue = "题库有未发布的改动，关闭后将无法自动上云（下次打开会重试）。确定离开？";
      return e.returnValue;
    }
  }
  function bindUnload() {
    if (C._unloadBound || !C.isEditor() || !C.autoEnabled()) return;
    C._unloadBound = true;
    window.addEventListener("beforeunload", onBeforeUnload);
  }
  function unbindUnload() {
    if (!C._unloadBound) return;
    C._unloadBound = false;
    window.removeEventListener("beforeunload", onBeforeUnload);
  }

  if (typeof window !== "undefined") window.Cloud = C;
})();
