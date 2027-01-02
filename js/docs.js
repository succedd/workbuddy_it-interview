/* =========================================================================
 *  js/docs.js — 「学」版块：技术教程（#/docs）
 *
 *  定位：按「方向 × 初级/中级/高级」组织的成套技术教程，按顺序读即可。
 *  与题库的关系：章末按关键词自动挂本知识点的题，学完就能练（学练闭环）。
 *
 *  路由：
 *    #/docs                          方向列表
 *    #/docs/<dir>                    方向页（分级目录 + 进度）
 *    #/docs/<dir>/<level>/<chapter>  阅读页（目录树 + 正文 + 上下章 + 挂题）
 *
 *  依赖：全局 U（utils） / setMain（app.js 暴露） / App.go / DB（可选，用于挂题）
 *  数据：window.DOCS（js/docs-data.js）
 * ========================================================================= */
(function () {
  "use strict";
  const $ = U.qs, $$ = U.qsa;

  /* ---------------- 样式（页面级，不动全局 style.css，避免影响其它页面） ---------------- */
  const CSS = `
.docs-wrap{display:flex;gap:22px;align-items:flex-start}
.docs-toc{flex:none;width:248px;position:sticky;top:74px;max-height:calc(100vh - 110px);overflow:auto;
  background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius);padding:12px 10px}
.docs-body{flex:1;min-width:0}
.dt-dir{font-size:16px;font-weight:700;padding:2px 8px 8px;border-bottom:1px solid var(--border);margin-bottom:6px}
.dt-level{font-size:14px;font-weight:700;color:var(--text-muted);padding:10px 8px 4px;display:flex;justify-content:space-between;align-items:center}
.dt-level .dt-cnt{font-weight:600;color:var(--text-secondary)}
.dt-item{display:block;font-size:13px;line-height:1.5;padding:6px 8px;border-radius:6px;color:var(--text-secondary);text-decoration:none;margin:1px 0}
.dt-item:hover{background:var(--bg-hover);color:var(--text)}
.dt-item.active{background:var(--c-primary-50);color:var(--c-primary);font-weight:500}
.dt-item.done{color:var(--c-success)}
.dt-item .dt-ck{flex:none;margin-right:4px}
.docs-dir-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:14px;margin-top:14px}
/* 卡片改 flex 列 + 等高（2026-09-24 评审 P2-17）：描述文字行数不同会让同排卡片高矮不齐，
   进度条位置也跟着飘。现在描述统一截断 3 行、进度条用 margin-top:auto 压到底、卡片吃满行高。 */
.docs-dir-card{background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius);padding:16px;
  text-decoration:none;color:inherit;transition:box-shadow .15s,transform .15s;display:flex;flex-direction:column;height:100%}
.docs-dir-card:hover{box-shadow:var(--shadow-md);transform:translateY(-2px)}
.docs-dir-card h3{margin:0 0 6px;font-size:16px}
.docs-dir-card p{margin:0;font-size:13px;color:var(--text-secondary);line-height:1.6;
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.docs-dir-card .docs-bar{margin-top:auto}
.docs-bar{height:6px;border-radius:999px;background:var(--bg-subtle);overflow:hidden;margin-top:10px}
.docs-bar>i{display:block;height:100%;background:var(--c-primary);border-radius:999px;transition:width .3s}
.lv-card{margin-top:14px}
.lv-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.lv-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.lv-item{display:flex;align-items:center;gap:8px;padding:11px 13px;border:1px solid var(--border);border-radius:var(--radius-sm);
  background:var(--bg-elevated);text-decoration:none;color:inherit;font-size:14px;transition:border-color .15s,background .15s}
.lv-item:hover{border-color:var(--c-primary);background:var(--c-primary-50)}
.lv-item .lv-no{flex:none;width:26px;height:26px;border-radius:50%;background:var(--bg-subtle);color:var(--text-secondary);
  display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}
.lv-item.done .lv-no{background:var(--c-success);color:#fff}
.lv-meta{margin-left:auto;font-size:12px;color:var(--text-muted);flex:none}
.doc-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--text-muted);margin:8px 0 4px}
.doc-meta .tag{cursor:default}
.doc-body{font-size:15px;line-height:1.85;color:var(--text)}
.doc-body h2{font-size:19px;margin:24px 0 10px;padding-bottom:6px;border-bottom:1px solid var(--border)}
.doc-body h3{font-size:17px;margin:18px 0 8px}
.doc-body p{margin:10px 0}
.doc-body ul,.doc-body ol{padding-left:22px;margin:10px 0}
.doc-body li{margin:5px 0}
.doc-body table{width:100%;border-collapse:collapse;margin:12px 0;font-size:13.5px}
.doc-body th,.doc-body td{border:1px solid var(--border);padding:7px 10px;text-align:left}
.doc-body th{background:var(--bg-subtle);font-weight:600}
.doc-body blockquote{margin:12px 0;padding:8px 14px;border-left:3px solid var(--c-warning);background:var(--bg-subtle);color:var(--text-secondary)}
.doc-body code{background:var(--bg-subtle);padding:1px 5px;border-radius:4px;font-size:13px}
.doc-body pre{background:var(--bg-subtle);padding:12px;border-radius:var(--radius-sm);overflow:auto;margin:12px 0}
.doc-body pre code{background:none;padding:0}
.doc-body input[type=checkbox]{margin-right:6px}
.doc-nav{display:flex;gap:10px;justify-content:space-between;margin-top:18px;flex-wrap:wrap}
.doc-nav a{flex:1;min-width:140px;display:block;padding:11px 14px;border:1px solid var(--border);border-radius:var(--radius-sm);
  text-decoration:none;color:inherit;background:var(--bg-elevated);font-size:14px}
.doc-nav a:hover{border-color:var(--c-primary)}
.doc-nav a.next{text-align:right}
.doc-nav .dn-t{display:block;font-size:12px;color:var(--text-muted);margin-bottom:3px}
.doc-done-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)}
.q-mini{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--border);font-size:13.5px;text-decoration:none;color:inherit}
.q-mini:hover{background:var(--bg-hover)}
.q-mini:last-child{border-bottom:none}

.docs-center{max-width:1180px;margin:auto}
.docs-hero{border:1px solid var(--border);background:var(--bg-elevated);border-radius:12px;padding:26px;margin-bottom:18px}
.docs-hero h1{margin:10px 0;font-size:28px;line-height:1.25}
.docs-hero p{color:var(--text-secondary);line-height:1.7;max-width:810px}
.docs-search-panel{background:var(--bg-elevated);border:1px solid var(--border);padding:17px;border-radius:10px;margin:16px 0}
.docs-search-panel label{font-weight:600;font-size:14px}
#docs-query{display:block;width:100%;border:1px solid var(--border-strong);background:var(--bg);color:var(--text);padding:13px;border-radius:7px;margin:8px 0 12px;font-size:15px}
.docs-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.docs-controls select{background:var(--bg);border:1px solid var(--border);color:var(--text);border-radius:6px;padding:7px;margin:3px}
#docs-result-count{font-size:13px;color:var(--text-secondary);margin:10px 0 0}
.docs-group{margin:24px 0}.docs-group h2{font-size:20px}.docs-group .docs-dir-grid{margin-top:8px}
.docs-footer{padding:20px 0;color:var(--text-secondary);font-size:13px;line-height:1.8}.docs-footer span{display:block}
.docs-hit-list{display:grid;gap:9px}.docs-hit{padding:15px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--text)}
.docs-hit p{margin:5px 0;color:var(--text-secondary)}.docs-hit small{color:var(--text-muted)}.docs-hit:hover{border-color:var(--c-primary);text-decoration:none}
.docs-reader-tools{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.docs-notes{border-top:1px solid var(--border);padding-top:14px;margin-top:20px}
.docs-notes label{font-weight:600;display:block;margin-bottom:8px}
.docs-notes textarea{width:100%;resize:vertical;background:var(--bg);border:1px solid var(--border);border-radius:8px;color:var(--text);padding:12px}

.flow-guide,.flow-directory{border:1px solid var(--border);border-radius:12px;padding:16px;margin:16px 0;background:var(--bg-elevated);font-size:14px;line-height:1.65;overflow-wrap:anywhere}
.flow-head{display:flex;align-items:start;gap:12px;justify-content:space-between;flex-wrap:wrap}
.flow-head h2{font-size:19px;margin:0 0 8px;color:var(--text)}
.flow-caption{font-size:12px;font-weight:700;color:var(--c-primary);margin:0 0 5px}
.flow-muted,.flow-count,.flow-step-text>span{font-size:12px;color:var(--text-secondary)}
.flow-guide p,.flow-directory p{margin:8px 0}
.flow-entry,.flow-check,.flow-upnext,.flow-prereq-wrap{padding:12px;margin-top:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle)}
.flow-guide h3{font-size:15px;margin:0 0 5px;color:var(--text)}
.flow-guide a{color:var(--c-primary);text-decoration:underline;text-underline-offset:3px}
.flow-answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0 0}
.flow-answers>div{padding:12px;border:1px solid var(--border);border-radius:8px}
.flow-answers dt{font-weight:700;color:var(--text);margin-bottom:5px}
.flow-answers dd{margin:0;color:var(--text-secondary)}
.flow-check{border-left:3px solid var(--c-primary)}
.flow-steps{list-style:none;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:12px 0 0}
.flow-step a{min-width:0;min-height:56px;padding:8px;display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:8px;text-decoration:none;color:var(--text);background:var(--bg-elevated)}
.flow-step a:hover,.flow-step a:focus-visible{border-color:var(--c-primary);background:var(--bg-subtle)}
.flow-step-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.flow-no,.flow-kind{flex:none;border:1px solid var(--border);border-radius:5px;padding:2px 5px;white-space:nowrap;font-size:11px;color:var(--text-secondary);background:var(--bg-elevated)}
.flow-kind.kind-m{color:var(--c-primary);font-weight:700}.flow-b,.flow-r{font-size:13px}
.flow-prereq,.flow-related ul{padding-left:20px;margin:4px 0}
.flow-prereq li{padding:3px 0}.flow-prereq li .flow-muted{display:block}
.flow-original summary{cursor:pointer;font-weight:700;padding:7px}
.flow-to-practice{margin-right:5px}
.doc-body,.doc-body h2,#doc-qs h3,.flow-guide{scroll-margin-top:90px}.flow-to-body{margin-left:4px}
.flow-guide :is(a,button):focus-visible,.flow-directory a:focus-visible,.flow-original summary:focus-visible{outline:2px solid var(--c-primary);outline-offset:3px}
@media(max-width:760px){.flow-answers,.flow-steps{grid-template-columns:1fr}.flow-guide,.flow-directory{padding:12px}.flow-kind{font-size:10px}.flow-count{font-size:11px}.flow-head h2{font-size:17px}}

.docs-toc-toggle{display:none}
@media(max-width:600px){.docs-hero{padding:20px}.docs-hero h1{font-size:24px}.docs-dir-grid{grid-template-columns:1fr}.docs-controls{gap:6px}.docs-controls label{font-size:12px}.docs-search-panel{padding:12px}.docs-dir-card{min-width:0}}
@media (max-width:900px){
  .docs-wrap{flex-direction:column}
  .docs-toc{width:100%;position:static;max-height:none}
  .docs-toc-toggle{display:inline-flex;margin-bottom:4px}.docs-toc.toc-collapsed .docs-toc-items{display:none}
  .docs-body{width:100%}
}`;

  function ensureCss() {
    if (document.getElementById("docs-style")) return;
    const s = document.createElement("style");
    s.id = "docs-style";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- 进度（本机存储，后续可并入云端同步体系） ---------------- */
  const P_KEY = "docs_progress";
  function progress() {
    try { return JSON.parse(localStorage.getItem(P_KEY) || "{}"); } catch (e) { return {}; }
  }
  function isDone(dirId, lvId, chId, state=progress()) { return !!state[dirId + "/" + lvId + "/" + chId]; }
  function toggleDone(dirId, lvId, chId) {
    const p = progress();
    const k = dirId + "/" + lvId + "/" + chId;
    if (p[k]) delete p[k]; else p[k] = Date.now();
    try { localStorage.setItem(P_KEY, JSON.stringify(p)); } catch (e) {}
    return !!p[k];
  }
  function dirStat(dir) {
    let total = 0, done = 0; const state=progress();
    (dir.levels || []).forEach(lv => (lv.chapters || []).forEach(ch => {
      total++; if (isDone(dir.id, lv.id, ch.id,state)) done++;
    }));
    return { total, done };
  }

  /* ---------------- 数据辅助 ---------------- */
  function flat(dir) {
    const out = [];
    (dir.levels || []).forEach(lv => (lv.chapters || []).forEach(ch => out.push({ lv, ch })));
    return out;
  }
  function findDir(id) { return (window.DOCS.dirs || []).find(d => d.id === id) || null; }
  function findChapter(dir, lvId, chId) {
    const lv = (dir.levels || []).find(l => l.id === lvId);
    if (!lv) return null;
    const ch = (lv.chapters || []).find(c => c.id === chId);
    return ch ? { lv, ch } : null;
  }

  const flowNames={m:"主线",b:"按需选学",r:"速查复盘"};
  const pathHref=(d,l,c)=>"/docs/"+d.id+"/"+l.id+"/"+c.id;
  function flowList(dir){
    const existing=flat(dir);if(!Array.isArray(dir.flow?.path))return existing;
    const map=new Map(existing.map(x=>[x.ch.id,x]));
    const rows=dir.flow.path.map(([id,kind])=>map.has(id)?{...map.get(id),kind}:null).filter(Boolean);
    return rows.length===existing.length&&new Set(rows.map(x=>x.ch.id)).size===existing.length?rows:existing;
  }
  function lookupDoc(id){
    for(const d of window.DOCS.dirs||[]){const hit=flat(d).find(x=>x.ch.id===id);if(hit)return {...hit,d};}
    return null;
  }
  const flowTag=kind=>'<span class="flow-kind kind-'+(kind==="m"?"m":kind==="b"?"b":"r")+'">'+U.esc(flowNames[kind]||"建议阅读")+'</span>';
  const flowLink=(d,lv,ch,label)=>'<a href="'+U.esc(pathHref(d,lv,ch))+'">'+U.esc(label||ch.title)+'</a>';
  function directionFlow(dir){
    const rows=flowList(dir);if(!dir.flow||!rows[0]?.kind)return "";
    const main=rows.filter(x=>x.kind==="m").length;
    return '<section class="card flow-directory" aria-labelledby="flow-dir-title"><div class="flow-head"><div><p class="flow-caption">推荐学习路线 · 可自由探索</p><h2 id="flow-dir-title">为什么按这个顺序学？</h2></div><span class="flow-count">'+main+' 主线 · '+(rows.length-main)+' 按需/速查</span></div>'+
      '<p>'+U.esc(dir.flow.intro)+'</p><div class="flow-entry"><b>适合起点：</b> '+U.esc(dir.flow.entry)+'</div>'+
      '<p class="flow-muted">已掌握的内容可跳过；按需分支不是升级必经步骤。原初级 / 中级 / 高级与阅读进度保留。</p>'+
      '<ol class="flow-steps">'+rows.map((x,i)=>{
        const done=isDone(dir.id,x.lv.id,x.ch.id);
        return '<li class="flow-step flow-'+U.esc(x.kind)+'"><a href="'+U.esc(pathHref(dir,x.lv,x.ch))+'"><span class="flow-no">'+(done?"✓":(i+1))+'</span><span class="flow-step-text"><b>'+U.esc(x.ch.title)+'</b><span>'+U.esc(x.lv.name)+' · '+(x.ch.minutes?Number(x.ch.minutes)+" 分钟":"时长未标注")+' · '+(done?"已标记阅读":"未标记阅读")+'</span></span>'+flowTag(x.kind)+'</a></li>';
      }).join("")+'</ol></section>';
  }
  function flowToc(dir,list,lv,ch){
    return '<div class="dt-level"><span>推荐阅读路线</span><span class="dt-cnt">'+dirStat(dir).done+'/'+list.length+'</span></div>'+
      list.map(x=>{const active=x.lv.id===lv.id&&x.ch.id===ch.id,d=isDone(dir.id,x.lv.id,x.ch.id),label=x.kind==="m"?"":flowNames[x.kind]+" · ";
      return '<a class="dt-item'+(active?" active":"")+(d?" done":"")+'" href="'+pathHref(dir,x.lv,x.ch)+'"'+(active?' aria-current="page"':'')+' data-flow-label="'+U.esc(label)+'">'+(d?"✓ ":"")+U.esc(label+x.ch.title)+'</a>';}).join("");
  }
  function guidePanel(dir,lv,ch,hit,next,related){
    const g=ch.guide;if(!g||!hit.kind)return "";
    const required=(Array.isArray(g.requires)?g.requires:[]).map(lookupDoc).filter(Boolean);
    const prereq=required.length?'<ul class="flow-prereq">'+required.map(({d,lv,ch})=>'<li>'+flowLink(d,lv,ch)+'<span class="flow-muted">'+(isDone(d.id,lv.id,ch.id)?"已标记阅读":"建议先学，已掌握可跳过")+'</span></li>').join("")+'</ul>':'<p>本章是可直接开始的知识起点。</p>';
    const supplement=related.length?'<div class="flow-related"><b>相关选学 / 速查</b><ul>'+related.map(x=>'<li>'+flowLink(dir,x.lv,x.ch)+'</li>').join("")+'</ul></div>':"";
    return '<section class="flow-guide" aria-labelledby="flow-guide-title"><div class="flow-head"><div><p class="flow-caption">学习导览 · '+U.esc(flowNames[hit.kind])+'</p><h2 id="flow-guide-title">这一章为什么学？</h2></div>'+flowTag(hit.kind)+'</div>'+
      '<p class="flow-muted flow-indication">先读导览，再看原教程；已会可跳过，阅读标记不等于掌握。 <button class="btn btn-sm flow-to-body" type="button">直接阅读原教程</button></p>'+
      '<div class="flow-prereq-wrap"><h3>先修知识</h3>'+prereq+'</div>'+
      '<dl class="flow-answers"><div><dt>之前的方法为什么不够？</dt><dd>'+U.esc(g.problem)+'</dd></div><div><dt>本章怎样解决？</dt><dd>'+U.esc(g.outcome)+'</dd></div></dl>'+
      '<div class="flow-check"><h3>学到什么才算会？</h3><p>'+U.esc(g.verify)+'</p><p class="flow-muted">在正文示例、隔离实验或自测中验证。不要求使用生产环境或额外购买服务。</p><button class="btn btn-sm flow-to-practice" type="button">查看本章相关练习</button> <a href="/feedback">内容有错？反馈纠正</a></div>'+
      '<div class="flow-upnext"><h3>接下来为什么学？</h3><p>'+U.esc(g.onward)+'</p>'+(next?'<p>推荐下一步：'+flowLink(dir,next.lv,next.ch)+'</p>':'<p><a href="/docs/'+U.esc(dir.id)+'">回到方向路线</a></p>')+supplement+'</div></section>';
  }

  /* ============================ 页面一：方向列表 ============================ */
  const hasBody=ch=>typeof ch.body==="string"?!!ch.body:ch.hasBody===true;
  async function ensureDocs() {
    try { return !!await window.DocsLoader?.load(); } catch (_) { return false; }
  }

  function docsLoadingHtml() {
    return `<div class="empty" style="text-align:center;padding:48px 20px">
      <div class="em-ic">${U.icon("refresh")}</div>
      <h3>正在读取教程目录…</h3>
      <p class="muted">只下载当前需要的目录或正文，其他栏目仍可使用。</p>
    </div>`;
  }

  function docsLoadFailHtml(retryHref) {
    return `<div class="empty" style="text-align:center;padding:48px 20px">
      <div style="font-size:15px;color:var(--text-secondary)">技术教程内容加载失败</div>
      <div class="muted" style="margin-top:8px;font-size:13px">请检查网络后重试；已阅读的内容可在缓存可用时离线观看。</div>
      <a class="btn btn-primary" style="margin-top:16px" href="${retryHref || "/docs"}">重新加载</a>
    </div>`;
  }

  /* pageDocsDir / pageDocsChapter 会修改学习进度（写 IndexedDB），故仍要保留 async 签名 */
  function getLocal(key, fallback={}) {
    try { const data=JSON.parse(localStorage.getItem(key)||"null"); return data && typeof data==="object" && !Array.isArray(data) ? data : fallback; } catch (_) { return fallback; }
  }
  function putLocal(key, value) {
    try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  function onDocsRoute(suffix="") {
    const path = location.hash.startsWith("#/docs") ? location.hash.slice(1).split("?")[0] : location.pathname;
    return path.replace(/\/$/,"") === "/docs"+suffix;
  }
  const groups = [
    ["foundation","零基础与编程",["it-foundation","python","golang","algo","aicoding"]],
    ["infra","系统、云计算与运维",["ops","windows","network","devops","support","security"]],
    ["development","软件开发与质量",["java","frontend","testing","sysdesign"]],
    ["data","数据库与大数据",["dba","bigdata","bigdata-support"]],
    ["ai","人工智能与数据评测",["ai","ai-support","annotation"]]
  ];
  function groupOf(id){ return groups.find(g=>g[2].includes(id))?.[0]||"other"; }
  function docsCard(d) {
    const st=dirStat(d), ready=flat(d).filter(x=>hasBody(x.ch)).length, pct=st.total?Math.round(st.done/st.total*100):0;
    return '<a class="docs-dir-card" href="/docs/'+U.esc(d.id)+'"><h3>'+U.esc(d.name)+'</h3><p>'+U.esc(d.desc||"")+'</p><div class="doc-meta"><span class="tag">'+st.total+' 章</span>'+(ready<st.total?'<span class="tag">'+ready+' 章可读</span>':'')+'</div><div class="docs-bar"><i style="width:'+pct+'%"></i></div><small class="muted">已学完 '+st.done+'/'+st.total+'</small></a>';
  }
  let renderSerial=0;
  async function pageDocs() {
    const serial=++renderSerial;ensureCss();
    document.title = "技术教程 · IT学习 · IT智汇";
    if (!(window.DOCS && Array.isArray(window.DOCS.dirs) && window.DOCS.dirs.filter(Boolean).length)) setMain(docsLoadingHtml());
    const ok=await ensureDocs(true); if(serial!==renderSerial||!onDocsRoute())return;
    if(!ok){setMain(docsLoadFailHtml());return;}
    const dirs=(window.DOCS.dirs||[]).filter(Boolean), entries=dirs.flatMap(d=>flat(d).filter(x=>hasBody(x.ch)).map(x=>({d,...x,group:groupOf(d.id)})));
    setMain('<div class="docs-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a> › <a href="/learn">IT 学习</a> › 技术教程</nav><header class="docs-hero"><span class="learn-chip">统一技术知识库</span><h1>从零基础到能独立解决问题</h1><p>按技术系统学习，按岗位组合课程。每个知识点只维护一份教程，已有 '+dirs.length+' 个方向、'+entries.length+' 篇可读内容。</p><div class="learn-actions"><a class="learn-action" href="/docs/it-foundation">零基础从这里开始</a><a href="/learn">选择目标岗位 →</a><a href="/?view=study&amp;tab=it">查看学习记录 →</a></div></header>'+
      '<div class="docs-search-panel"><label for="docs-query">搜教程、命令或报错信息</label><input id="docs-query" type="search" maxlength="120" autocomplete="off" placeholder="例如：Kafka 积压、401、PowerShell、Windows Server 2022"><div class="docs-controls"><label>技术分类 <select id="docs-group"><option value="all">全部分类</option>'+groups.map(g=>'<option value="'+g[0]+'">'+g[1]+'</option>').join("")+'<option value="other">其它</option></select></label><label>学习阶段 <select id="docs-level"><option value="all">全部阶段</option><option value="basic">初级</option><option value="mid">中级</option><option value="adv">高级</option></select></label><label>学习目的 <select id="docs-focus"><option value="all">全部内容</option><option value="project">项目实战 / 验收</option><option value="fault">故障案例 / 排障</option></select></label><label>时长 <select id="docs-time"><option value="all">不限</option><option value="20">20分钟以内</option><option value="40">40分钟以内</option></select></label><button class="btn btn-sm" id="docs-reset" type="button">清除筛选</button></div><p id="docs-result-count" role="status"></p><button type="button" class="btn btn-sm" id="docs-search-cancel" hidden>取消正文搜索</button></div>'+
      '<div id="docs-results"></div><div class="docs-footer"><a href="/learn?section=practice">项目与故障模拟练习</a> · <a href="/feedback">纠错反馈</a> <span>教程进度为本机手动标记；适用版本见各章。</span></div></div>');
    const query=$("#docs-query"), group=$("#docs-group"), level=$("#docs-level"), time=$("#docs-time"), focus=$("#docs-focus"), out=$("#docs-results"), status=$("#docs-result-count");
    let run=0, debounce;const cancel=$("#docs-search-cancel");
    const active=id=>id===run&&out.isConnected&&onDocsRoute();
    async function draw(){
      const id=++run;clearTimeout(debounce);cancel.hidden=true;
      const q=query.value.trim().toLowerCase(), terms=q.split(/\s+/).filter(Boolean), g=group.value,l=level.value,t=time.value,f=focus.value;
      if(!q&&l==="all"&&t==="all"&&f==="all"){
        const selected=dirs.filter(d=>g==="all"||groupOf(d.id)===g);
        status.textContent="共 "+selected.length+" 个技术专题";
        out.innerHTML=[...groups,["other","其它方向",[]]].filter(x=>g==="all"||g===x[0]).map(x=>{const rows=selected.filter(d=>groupOf(d.id)===x[0]).sort((a,b)=>x[2].indexOf(a.id)-x[2].indexOf(b.id));return rows.length?'<section class="docs-group"><h2>'+x[1]+'</h2><div class="docs-dir-grid">'+rows.map(docsCard).join("")+'</div></section>':"";}).join("")||'<div class="empty">暂无对应课程。</div>';
        return;
      }

      const candidates=entries.filter(e=>(g==="all"||e.group===g)&&(l==="all"||e.lv.id===l)&&(t==="all"||(Number(e.ch.minutes)>0&&Number(e.ch.minutes)<=Number(t)))&&(f==="all"||(f==="project"?/实战|实践|验收|交付|项目|部署/:/故障|排障|诊断|积压|异常|中断|慢查询|调优/).test([e.ch.title,...(e.ch.tags||[])].join(" "))));
      if(terms.length){
        const needs=[...new Set(candidates.filter(e=>typeof e.ch.body!=="string").map(e=>e.d.id))];
        if(needs.length){
          cancel.hidden=false;status.textContent="正在准备全文搜索 0/"+needs.length+" 个方向…";
          let cursor=0,completed=0,failed=false;
          const worker=async()=>{while(active(id)&&cursor<needs.length){const dir=needs[cursor++];let ok=false;try{ok=await DocsLoader.loadDirection(dir);}catch(_){}if(!active(id))return;if(!ok)failed=true;completed++;status.textContent="正在准备全文搜索 "+completed+"/"+needs.length+" 个方向…";}};
          await Promise.all(Array.from({length:Math.min(3,needs.length)},worker));
          if(!active(id))return;cancel.hidden=true;
          if(failed){status.textContent="部分正文未能加载，无法给出完整搜索结果。";out.innerHTML='<div class="empty">请检查网络后重试。<button id="docs-search-retry" class="btn" type="button">重试全文搜索</button></div>';$("#docs-search-retry").onclick=draw;return;}
        }
      }
      if(!active(id))return;
      const matches=candidates.filter(e=>!terms.length||terms.every(word=>[e.d.name,e.d.desc,e.lv.name,e.ch.title,...(e.ch.tags||[]),...(e.ch.terms||[]),e.ch.applies,e.ch.body].join(" ").toLowerCase().includes(word))).sort((a,b)=>{const score=e=>terms.reduce((n,w)=>n+(e.ch.title.toLowerCase().includes(w)?10:0)+(e.d.name.toLowerCase().includes(w)?3:0),0);return score(b)-score(a);});
      const max=60; status.textContent="找到 "+matches.length+" 篇教程"+(matches.length>max?"，显示前 "+max+" 篇，请继续缩小范围":"");
      out.innerHTML=matches.length?'<div class="docs-hit-list">'+matches.slice(0,max).map(({d,lv,ch})=>'<a class="docs-hit" href="/docs/'+U.esc(d.id)+'/'+U.esc(lv.id)+'/'+U.esc(ch.id)+'"><div><b>'+U.esc(ch.title)+'</b><p>'+U.esc(d.name)+' · '+U.esc(lv.name)+' · '+(ch.minutes?"约 "+Number(ch.minutes)+" 分钟":"时长未标注")+'</p><small>'+U.esc(ch.applies||"")+'</small></div>'+U.icon("chevronRight")+'</a>').join("")+'</div>':'<div class="empty">没有匹配的教程，尝试缩短关键词或清除筛选。</div>';
    }

    query.oninput=()=>{run++;clearTimeout(debounce);cancel.hidden=true;status.textContent="正在准备搜索…";debounce=setTimeout(draw,350);};
    group.onchange=level.onchange=time.onchange=focus.onchange=draw;
    cancel.onclick=()=>{run++;clearTimeout(debounce);cancel.hidden=true;status.textContent="搜索已取消，已发出的少量请求可能继续缓存。";};
    $("#docs-reset").onclick=()=>{query.value="";group.value=level.value=time.value=focus.value="all";draw();query.focus();};
    draw();return true;
  }

  /* ============================ 页面二：方向页（分级目录） ============================ */
  async function pageDocsDir(dirId) {
    const serial=++renderSerial;ensureCss();
    if (!(window.DOCS && Array.isArray(window.DOCS.dirs) && window.DOCS.dirs.filter(Boolean).length)) setMain(docsLoadingHtml());
    const ok=await ensureDocs(true); if(serial!==renderSerial||!onDocsRoute("/"+dirId))return; if (!ok) { setMain(docsLoadFailHtml(`/docs/${dirId}`)); return; }
    if (dirId === "glossary") { history.replaceState(null,"","/docs"); return pageDocs(); }
    if (dirId === "paths") { if(window.App){history.replaceState(null,"","/learn");return App._internals.route();} location.replace("/learn");return; }
    const dir = findDir(dirId);
    if (!dir) { setMain(`<div class="empty">未找到该方向</div>`); return; }
    document.title = dir.name + " · 技术教程";
    const st = dirStat(dir);
    const pct = st.total ? Math.round(st.done / st.total * 100) : 0;

    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/docs">技术教程</a><span class="sep">/</span><span>${U.esc(dir.name)}</span></div>
      <div class="hero" style="padding:20px 16px 16px">
        <h1 style="font-size:20px">${dir.icon || "📄"} ${U.esc(dir.name)}</h1>
        <p>${U.esc(dir.desc || "")}</p>
        <div class="docs-bar" style="max-width:420px"><i style="width:${pct}%"></i></div>
        <div class="muted" style="font-size:12px;margin-top:6px">总进度 ${st.done}/${st.total}（${pct}%）· ${dir.flow?"建议按下方知识脉络阅读；不限制跳读":"建议按 初级 → 中级 → 高级 顺序阅读"}</div>
      </div>
      ${directionFlow(dir)}
      ${dir.flow?'<details class="flow-original card"><summary>按原难度（初 / 中 / 高级）查看全部章节</summary>':""}
      ${dir.levels.map(lv => {
        const done = lv.chapters.filter(c => isDone(dir.id, lv.id, c.id)).length;
        return `
        <div class="card lv-card">
          <div class="lv-head">
            <h2 style="font-size:17px;margin:0">${U.esc(lv.name)}</h2>
            <span class="tag">${done}/${lv.chapters.length}</span>
            <span class="muted" style="font-size:13px">${U.esc(lv.desc || "")}</span>
          </div>
          <div class="lv-list">
            ${lv.chapters.map((c, i) => {
              const d = isDone(dir.id, lv.id, c.id);
              return `
              <a class="lv-item${d ? " done" : ""}" href="/docs/${dir.id}/${lv.id}/${c.id}">
                <span class="lv-no">${d ? "✓" : (i + 1)}</span>
                <span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${U.esc(c.title)}</span>
                <span class="lv-meta">${hasBody(c) ? (c.minutes ? c.minutes + " 分钟" : "可读") : "待写"}</span>
              </a>`;
            }).join("")}
          </div>
        </div>`;
      }).join("")}
      ${dir.flow?"</details>":""}
    `);return true;
  }

  /* ============================ 页面三：阅读页 ============================ */
  // Exact verified AI-lab cross-references; no AI resource request until a link is opened.
  const docLabRefs=Object.freeze({"ai/basic/ai-concepts-map":[["foundation-rule-learning","程序规则与学习规则"],["foundation-classification","分类阈值、漏报与误报"],["foundation-kmeans","无监督学习：K-means 聚类"],["foundation-gradient","梯度下降：模型如何降低误差"],["foundation-reward","强化学习：行动、奖励与Q值"],["foundation-overfit","训练集与测试集：过度拟合"]],"ai/basic/ai-nn-terms":[["neuron-activation","单神经元：权重如何影响激活"],["cnn-filter","CNN：卷积核与池化"]],"ai/basic/ai-llm-basics":[["toy-tokenizer","分词：文本怎样成为 Token"],["self-attention","Transformer：自注意力的 Q / K / V"],["llm-pretrain","预训练：猜下一个词"],["llm-sampling","推理采样：温度 / Top-k / Top-p"],["llm-context","上下文窗口：Token 预算和截断"]],"ai/mid/ai-embedding":[["embedding-cosine","词向量：余弦相似度"]],"ai/adv/ai-finetune":[["llm-sft-lora","微调：SFT 与 LoRA 小实验"]],"ai/adv/ai-serving":[["llm-quant","量化：INT8 / INT4 的真实误差"],["llm-kv","KV Cache：上下文长度与显存"]],"ai/mid/ai-rag":[["local-rag","RAG：先查资料，再回答"]],"ai/mid/ai-mcp":[["agent-mcp","Agent 与 MCP：工具怎样被安全调用"]],"annotation/mid/rubric-review":[["eval-metrics","AI 评测：准确率高就一定可靠吗？"]],"aicoding/adv/aic-security":[["prompt-injection","提示注入与最小权限"]],"ai-support/mid/inference-diagnosis":[["deployment-queue","部署压测原理：并发、排队与 P95"]],"ai/basic/ai-llm-terms":[["vision-pixels","让机器“看见”：像素、亮度与颜色通道"],["audio-samples","让机器“听见”：声音采样与波形"],["vision-denoise","生成图像原理：从噪声到结构（简化去噪）"]],"ai-support/basic/api-ticket":[["support-diagnosis","大模型服务排障：401、429、显存与首Token延迟"]]});
  function docLabLinks(path){
    const refs=Object.hasOwn(docLabRefs,path)?docLabRefs[path]:null;
    if(!refs?.length)return "";
    return '<section class="card" data-ai-related><h3>对应 AI 仿真实验</h3><p class="muted">先动手理解本章原理，再结合面试题巩固。</p><div class="pill-row">'+refs.slice(0,3).map(([id,title])=>'<a class="btn btn-sm" href="/ai?view=lab&amp;experiment='+id+'">'+U.esc(title)+' →</a>').join("")+(refs.length>3?'<a class="btn btn-sm" href="/ai?view=labs">查看全部实验 →</a>':"")+'</div></section>';
  }
  async function pageDocsChapter(dirId, lvId, chId) {
    const serial=++renderSerial;ensureCss();
    if (!(window.DOCS && Array.isArray(window.DOCS.dirs) && window.DOCS.dirs.filter(Boolean).length)) setMain(docsLoadingHtml());
    const ok=await ensureDocs(true); if(serial!==renderSerial||!onDocsRoute("/"+dirId+"/"+lvId+"/"+chId))return; if (!ok) { setMain(docsLoadFailHtml(`/docs/${dirId}/${lvId}/${chId}`)); return; }
    const dir = findDir(dirId);
    if (!dir) { setMain(`<div class="empty">未找到该方向</div>`); return; }
    const hit = findChapter(dir, lvId, chId);
    if (!hit) { setMain(`<div class="empty">未找到该章节</div>`); return; }
    const { lv, ch } = hit;
    const route="/docs/"+dirId+"/"+lvId+"/"+chId,suffix=route.slice(5);
    const current=()=>serial===renderSerial&&onDocsRoute(suffix);
    document.title=ch.title+" · IT学习 · IT智汇";
    const loadParser=()=>Promise.all([["marked","/vendor/marked.min.js"],["DOMPurify","/vendor/purify.min.js"]].map(([name,path])=>window.itiPublicDocScript?window.itiPublicDocScript(path,()=>!!window[name]):U.loadScript(name,path).then(()=>!!window[name],()=>false))).then(results=>results.every(Boolean)&&!!window.marked&&!!window.DOMPurify,()=>false);
    // Catalogue metadata is verified before this point. Show its real title
    // immediately, then read only the requested direction, without waiting for formatting.
    const chapterStage=message=>'<div class="card"><p><a href="/docs">技术教程</a> › <a href="/docs/'+U.esc(dirId)+'">'+U.esc(dir.name)+'</a></p><h1>'+U.esc(ch.title)+'</h1><p role="status">'+message+'</p></div>';
    const parser=hasBody(ch)?loadParser():Promise.resolve(false);
    if(hasBody(ch)&&typeof ch.body!=="string"){
      setMain(chapterStage("目录已读取，正在读取本章正文…"));
      const still=setTimeout(()=>{if(current()){const n=document.querySelector("#main [role=status]");if(n)n.textContent="连接较慢，正在读取本章正文，可继续使用顶部导航。";}},8000);
      const loaded=await DocsLoader.loadDirection(dirId);
      clearTimeout(still);
      if(!current())return;
      if(!loaded){setMain(chapterStage("正文暂未加载成功。")+docsLoadFailHtml(route));return;}
    }
    const list=flowList(dir);
    const idx=list.findIndex(x=>x.lv.id===lv.id&&x.ch.id===ch.id), flowHit=list[idx]||{};
    const hasFlow=!!flowHit.kind;
    const prev=hasFlow?list.slice(0,idx).reverse().find(x=>x.kind==="m")||null:idx>0?list[idx-1]:null;
    const next=hasFlow?list.slice(idx+1).find(x=>x.kind==="m")||null:idx<list.length-1?list[idx+1]:null;
    const nextIndex=next?list.indexOf(next):list.length;
    const related=hasFlow?list.slice(idx+1,nextIndex).filter(x=>x.kind!=="m"):[];
    const done = isDone(dirId, lvId, chId);
    document.title = ch.title + " · " + dir.name;
    const href="/docs/"+dir.id+"/"+lv.id+"/"+ch.id;
    const savedKey="iti_doc_saved_v1", notesKey="iti_doc_notes_v1", saved=getLocal(savedKey), notes=getLocal(notesKey);
    if(ch.body) putLocal("iti_doc_last_v1",{href,title:ch.title,at:Date.now()});


    const toc = `
      <div class="docs-toc toc-collapsed">
        <button class="btn btn-sm docs-toc-toggle" type="button" aria-expanded="false">展开课程目录</button><div class="docs-toc-items">
        <div class="dt-dir">${dir.icon || "📄"} ${U.esc(dir.name)}</div>
        ${hasFlow?flowToc(dir,list,lv,ch):dir.levels.map(l => `
          <div class="dt-level"><span>${U.esc(l.name)}</span><span class="dt-cnt">${l.chapters.filter(c => isDone(dir.id, l.id, c.id)).length}/${l.chapters.length}</span></div>
          ${l.chapters.map(c => {
            const active = (l.id === lv.id && c.id === ch.id);
            const d = isDone(dir.id, l.id, c.id);
            return `<a class="dt-item${active ? " active" : ""}${d ? " done" : ""}" href="/docs/${dir.id}/${l.id}/${c.id}">${d ? "✓ " : ""}${U.esc(c.title)}</a>`;
          }).join("")}
        `).join("")}
      </div></div>`;

    const formatted=!!(window.marked&&window.DOMPurify);
    const bodyHtml = ch.body
      ? (formatted?`<div class="doc-body">${U.md(ch.body)}</div>`:`<div class="doc-body" data-doc-plain><p role="status">正文已读取，可先阅读；正在准备排版… <button type="button" class="btn btn-sm" data-doc-format-retry hidden>重试排版</button></p><div style="white-space:pre-wrap;overflow-wrap:anywhere">${U.esc(ch.body)}</div></div>`)
      : `<div class="empty" style="padding:40px 0"><div class="em-ic">✍️</div><h3>内容建设中</h3>
           <p>这一章的目录已规划，正文正在整理。可以先看同级的其它章节，或去「技术体系」里刷这个方向的题。</p>
           <a class="btn btn-primary" href="/docs/${dir.id}">返回目录</a></div>`;

    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/docs">技术教程</a><span class="sep">/</span>
        <a href="/docs/${dir.id}">${U.esc(dir.name)}</a><span class="sep">/</span><span>${U.esc(lv.name)}</span></div>
      <div class="docs-wrap">
        ${toc}
        <div class="docs-body">
          <div class="card">
            <h1 style="font-size:22px;margin:0">${U.esc(ch.title)}</h1>
            <div class="doc-meta">
              <span class="tag">${U.esc(lv.name)}</span>
              ${ch.minutes ? `<span class="tag">约 ${ch.minutes} 分钟</span>` : ""}
              ${ch.updated ? `<span class="tag">更新 ${U.esc(ch.updated)}</span>` : ""}
              ${ch.applies ? `<span class="tag">适用 ${U.esc(ch.applies)}</span>` : ""}
              ${(ch.tags || []).map(t => `<span class="tag">${U.esc(t)}</span>`).join("")}
            </div>
            ${ch.body ? `<div style="font-size:13px;color:var(--text-muted);margin-bottom:6px">⚠ 技术文档会过时，请以「适用版本」为准，并结合官方文档核对。</div>` : ""}
            ${guidePanel(dir,lv,ch,flowHit,next,related)}
            ${ch.body && ch.body.includes("```") ? `<details><summary>实操准备与验收</summary><dl>
              <dt>环境</dt><dd>${U.esc(ch.applies || dir.name)}。先记录所用版本及示例的输入数据。</dd>
              <dt>准备知识</dt><dd>${U.esc((ch.terms || []).slice(0, 4).join("、"))}</dd>
              <dt>验证结果</dt><dd>${U.esc((ch.body.split(/## [^\n]*(?:自检清单|验收标准)[^\n]*\n/)[1] || "").match(/^- (.+)$/m)?.[1] || "按正文示例逐步核对输入、输出与最终状态。")}</dd>
              <dt>失败记录</dt><dd>保留最早失败的步骤、版本和实际输出，对照正文的排错说明。</dd>
              </dl></details>` : ""}
            <div class="docs-reader-tools"><button class="btn btn-sm" id="doc-bookmark" type="button" aria-pressed="${!!saved[href]}">${saved[href]?"已收藏 · 取消":"收藏教程"}</button><a class="btn btn-sm" href="/?view=study&amp;tab=it">查看学习记录</a></div>
            ${bodyHtml}
            ${ch.body ? docLabLinks(dirId+"/"+lvId+"/"+chId) : ""}
            <section class="docs-notes"><label for="doc-note">我的笔记（仅本机）</label><textarea rows="3" maxlength="8000" id="doc-note" placeholder="记录理解、实验结果或待解决的问题"></textarea><div class="learn-actions"><button class="btn btn-sm" id="doc-note-save" type="button">保存笔记</button><span id="doc-note-status" role="status"></span></div></section>
            ${/^[1-8]$/.test(new URLSearchParams(location.search).get("aiLesson")||"") ? '<p><a class="btn btn-primary" href="/ai?lesson='+Number(new URLSearchParams(location.search).get("aiLesson"))+'&amp;step=2">返回 AI 短课，继续练习 →</a></p>' : ""}
            <div class="doc-done-bar">
              <button class="btn ${done ? "" : "btn-primary"}" id="doc-done">${done ? "✓ 已学完（点击取消）" : "标记本章已学完"}</button>
              ${next ? `<a class="btn" href="/docs/${dir.id}/${next.lv.id}/${next.ch.id}">${hasFlow?"推荐下一步":"继续下一章"} →</a>` : `<span class="muted" style="font-size:13px">${hasFlow?"已到达主线末端，按需回顾选学内容":"🎉 本方向已读到最后一章"}</span>`}
            </div>
          </div>
          <div class="doc-nav">
            ${prev ? `<a href="/docs/${dir.id}/${prev.lv.id}/${prev.ch.id}"><span class="dn-t">← ${hasFlow?"前一个主线":"上一章"}（${U.esc(prev.lv.name)}）</span>${U.esc(prev.ch.title)}</a>`
                   : `<a style="opacity:.5;pointer-events:none"><span class="dn-t">← ${hasFlow?"前一个主线":"上一章"}</span>${hasFlow?"这里是建议起点":"已经是第一章"}</a>`}
            ${next ? `<a class="next" href="/docs/${dir.id}/${next.lv.id}/${next.ch.id}"><span class="dn-t">${hasFlow?"推荐下一步":"下一章"}（${U.esc(next.lv.name)}）→</span>${U.esc(next.ch.title)}</a>`
                   : `<a class="next" style="opacity:.5;pointer-events:none"><span class="dn-t">${hasFlow?"推荐下一步":"下一章"} →</span>${hasFlow?"已到主线末端":"已经是最后一章"}</a>`}
          </div>
          <div class="card" id="doc-qs" style="margin-top:14px${ch.body ? "" : ";display:none"}">
            <h3 style="font-size:17px;margin:0 0 8px">🎯 本章相关练习</h3>
            <div id="doc-qs-body"><div class="muted" style="font-size:13px">加载中…</div></div>
          </div>
        </div>
      </div>
    `);

    // A slow or unavailable optional renderer must not block the actual verified text.
    // Upgrade only this body; do not replace the chapter, notes, bookmarks or controls.
    const plain=document.querySelector("[data-doc-plain]");
    if(plain){
      const retry=plain.querySelector("[data-doc-format-retry]"), status=plain.querySelector("[role=status]");
      const upgrade=async pending=>{
        retry.hidden=true;status.firstChild.textContent="正文已读取，正在准备排版… ";
        if(await pending&&current()&&plain.isConnected){
          plain.innerHTML=U.md(ch.body);plain.removeAttribute("data-doc-plain");U.highlightAll?.(plain);
          if(plain.querySelector("pre code")&&!window.hljs)U.loadScript("hljs","/vendor/highlight.min.js").then(()=>{if(plain.isConnected)U.highlightAll(plain);}).catch(()=>{});
        }else if(current()&&plain.isConnected){
          status.firstChild.textContent="正文已读取；排版暂不可用，可继续阅读原文。 ";retry.hidden=false;
        }
      };
      retry.onclick=()=>upgrade(loadParser());upgrade(parser);
    }
    const read=$(".flow-to-body");if(read)read.onclick=()=>{const title=$(".doc-body h2")||$(".doc-body");if(title){title.setAttribute("tabindex","-1");title.focus({preventScroll:true});title.scrollIntoView({block:"start",behavior:"instant"});}};
    const jump=$(".flow-to-practice");if(jump)jump.onclick=()=>{const title=$("#doc-qs h3");if(title){title.setAttribute("tabindex","-1");title.focus({preventScroll:true});title.scrollIntoView({block:"start",behavior:"instant"});}};
    const bookmark=$("#doc-bookmark");
    if(bookmark)bookmark.onclick=()=>{const next=getLocal(savedKey);if(next[href])delete next[href];else next[href]=ch.title;if(putLocal(savedKey,next)){bookmark.setAttribute("aria-pressed",String(!!next[href]));bookmark.textContent=next[href]?"已收藏 · 取消":"收藏教程";}else U.toast("本机存储不可用","warn");};
    const note=$("#doc-note");
    if(note){note.value=typeof notes[href]==="string"?notes[href]:"";let savedNote=note.value;note.oninput=()=>{note.dataset.itiDirty=note.value===savedNote?"0":"1";};$("#doc-note-save").onclick=()=>{const n=getLocal(notesKey);if(note.value.trim())n[href]=note.value;else delete n[href];const done=putLocal(notesKey,n);if(done){savedNote=note.value;note.dataset.itiDirty="0";}$("#doc-note-status").textContent=done?"已保存到本机":"保存失败，请复制笔记备份";};}
    const toggle=$(".docs-toc-toggle");
    if(toggle)toggle.onclick=()=>{const toc=toggle.closest(".docs-toc"),closed=toc.classList.toggle("toc-collapsed");toggle.setAttribute("aria-expanded",String(!closed));toggle.textContent=closed?"展开课程目录":"收起课程目录";};
    /* 标记已学完 */
    const btn = $("#doc-done");
    if (btn) btn.onclick = () => {
      const now = toggleDone(dirId, lvId, chId);
      btn.textContent = now ? "✓ 已学完（点击取消）" : "标记本章已学完";
      btn.className = "btn" + (now ? "" : " btn-primary");
      if (window.U && U.toast) U.toast(now ? "已标记学完，进度已记录" : "已取消标记", "info");
      /* 左侧目录与进度同步刷新（不整页重载，保住阅读位置） */
      const tocEl = document.querySelector(".docs-toc");
      if (tocEl) {
        tocEl.querySelectorAll(".dt-item").forEach(a => {
          const m = a.getAttribute("href").match(/^\/docs\/[^/]+\/[^/]+\/(.+)$/);
          if (m && m[1] === chId) { a.classList.toggle("done", now); a.textContent = (now ? "✓ " : "") + (a.dataset.flowLabel||"") + ch.title; }
        });
        if(hasFlow){const count=tocEl.querySelector(".dt-level .dt-cnt");if(count)count.textContent=dirStat(dir).done+"/"+list.length;}
        dir.levels.forEach(l => {
          const cnt = l.chapters.filter(c => isDone(dir.id, l.id, c.id)).length;
          const els = tocEl.querySelectorAll(".dt-level");
          for (const e of els) if (e.firstElementChild && e.firstElementChild.textContent === l.name) e.querySelector(".dt-cnt").textContent = cnt + "/" + l.chapters.length;
        });
      }
    };

    /* 章末挂题：按关键词匹配题库标题 */
    if (ch.body && (ch.terms || []).length) await renderQuestions(ch); else if($("#doc-qs-body"))$("#doc-qs-body").textContent="请完成本章自测与项目验收。";return true;
  }

  async function renderQuestions(ch) {
    const box = $("#doc-qs-body");
    if (!box) return;
    try {
      const all = window.Services?.fuse ? Services.published() : null;
      const terms = (ch.terms || []).filter(Boolean).map(t=>t.toLowerCase());
      // Previously featured practice questions now live in the corresponding lesson.
      const curated={"ai-gpu-lab":[2081],"k8s-ops":[2075],"cloud-network":[2076],"ts-orders-lab":[573]}[ch.id]||[];
      const pinned=all?curated.map(id=>all.find(q=>Number(q.id)===id)).filter(Boolean):[];
      const hits = all?pinned.concat(all.filter(q=>!pinned.some(p=>Number(p.id)===Number(q.id))).map(q=>({q,score:terms.filter(k=>(q.title||"").toLowerCase().includes(k)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.q)).slice(0,6):(ch.practice||[]);
      if(!box.isConnected)return;
      if (!hits.length) {
        box.innerHTML = `<div class="muted" style="font-size:13px">题库中暂无本章相关的题，可到「技术体系」里按分类浏览。</div>`;
        return;
      }
      box.innerHTML = hits.map(q => `
        <a class="q-mini" href="/question/${q.id}">
          <span style="flex:none">📝</span>
          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${U.esc(q.title)}</span>
          <span class="tag" style="margin-left:auto;flex:none">${U.esc(q.difficulty || "—")}</span>
        </a>`).join("");
    } catch (e) {
      box.innerHTML = `<div class="muted" style="font-size:13px">练习题暂不可用（题库未加载完成）。</div>`;
    }
  }

  window.pageDocs = pageDocs;
  window.pageDocsDir = pageDocsDir;
  window.pageDocsChapter = pageDocsChapter;
})();
