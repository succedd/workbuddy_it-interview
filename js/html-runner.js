/* IT智汇 HTML 在线运行器。用户源码只在浏览器中处理；不在父页面执行。 */
window.HtmlRunner = (() => {
  "use strict";
  const DRAFT = "iti_html_runner_draft_v1";
  const MAX = 1000000;
  const EMPTY = {html:"",css:"",js:""};
  const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'; manifest-src 'none'";
  const keys = ["html","css","js"];
  const examples = {
    hello: {html:'<main class="card">\n  <h1>你好，IT智汇！</h1>\n  <p>编辑左侧代码，看看页面会怎样变化。</p>\n  <button id="click">点我一下</button>\n  <p id="count">已点击 0 次</p>\n</main>',
      css:'body { font-family: system-ui, sans-serif; background: #eef3ff; padding: 32px; color: #14264a; }\n.card { max-width: 460px; margin: auto; padding: 28px; border-radius: 18px; background: white; box-shadow: 0 12px 36px #15387518; }\nbutton { background: #2162e5; color: white; border: 0; border-radius: 8px; padding: 12px 20px; cursor: pointer; }\nh1 { font-size: 24px; }',
      js:'let count = 0;\ndocument.querySelector("#click").addEventListener("click", () => {\n  document.querySelector("#count").textContent = "已点击 " + (++count) + " 次";\n  console.log("点击次数", count);\n});'},
    responsive:{html:'<h1>响应式布局</h1>\n<section class="grid">\n  <article>HTML</article><article>CSS</article><article>JavaScript</article>\n</section>\n<p>切换手机、平板、桌面尺寸观察变化。</p>',css:'body { margin: 24px; font-family: system-ui; color: #153159; }\n.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\narticle { padding: 24px 14px; background: #e4eeff; border-radius: 10px; text-align: center; }\n@media (max-width: 540px) { .grid { grid-template-columns: 1fr; } }',js:'console.info("当前预览宽度:", innerWidth);'},
    full:{html:'<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>完整 HTML 文档</title>\n  <style>body { font-family: system-ui; margin: 32px; color: #14264a; }</style>\n</head>\n<body>\n  <h1>完整 HTML 可以直接粘贴运行</h1>\n  <button onclick="document.querySelector(\'h1\').textContent=\'运行成功！\'">运行测试</button>\n</body>\n</html>',css:"",js:""}
  };
  // Never parse user markup in the parent page. The fixed CSP comes before executable content.
  const safeJSON = v => JSON.stringify(v).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  // Linear scan: large HTML comments cannot cause regex backtracking.
  function firstMarkup(value) {
    let i=value.charCodeAt(0)===0xfeff?1:0;
    while(i<value.length){
      while(i<value.length&&/\s/.test(value[i]))i++;
      if(value.startsWith("<!--",i)){const end=value.indexOf("-->",i+4);if(end<0)return "";i=end+3;}
      else break;
    }
    return value.slice(i);
  }
  const isFullDocument = value => /^(?:<!doctype\s+html\b|<(?:html|head|body)(?=[\s>]))/i.test(firstMarkup(value));
  // The restrictive CSP must precede ALL user markup, including root attributes,
  // comments and external resources. Never move untrusted bytes ahead of it.
  function sourceParts(html) {
    const match=html.match(/^\uFEFF?\s*<!doctype\s+html\s*>/i);
    const originalPrefix=match?match[0]:"";
    return {prefix:"<!doctype html>",originalPrefix,suffix:html.slice(originalPrefix.length)};
  }
  const lineCount = s=>1+(s.match(/\n/g)||[]).length;
  function bootstrap(values, token, map) {
    const config=safeJSON({css:values.css,token,map,jsName:"iti-runner-js-"+token+".js"});
    return "(function(config){'use strict';"
      +"const send=(level,args,location)=>{try{const out=args.map(x=>{try{if(typeof x==='string')return x;const j=JSON.stringify(x);return j===undefined?String(x):j;}catch(e){return String(x);}}).join(' ').slice(0,1600);parent.postMessage({kind:'iti-html-preview',token:config.token,level,text:out,location},'*');}catch(e){}};"
      +"function locate(file,line,column){if(!Number.isInteger(line)||line<1)return null;column=Number.isInteger(column)&&column>0?column:1;if(typeof file==='string'&&file.endsWith(config.jsName))return {source:'js',line,column};if((file==='about:srcdoc'||(file||'').endsWith('/tools/html-runner'))&&line>=config.map.start&&line<=config.map.end)return {source:'html',line:line-config.map.start+config.map.original,column:line===config.map.start?column+config.map.column:column};return null;}"
      +"['log','info','warn','error','debug'].forEach(level=>{const fn=console[level];console[level]=function(...args){send(level,args,null);if(fn)fn.apply(console,args);};});"
      +"addEventListener('error',e=>send('error',[e.message||'资源加载失败'],locate(e.filename,e.lineno,e.colno)));"
      +"addEventListener('unhandledrejection',e=>{const stack=e.reason&&e.reason.stack;const m=typeof stack==='string'&&stack.match(/(about:srcdoc|iti-runner-js-[a-f0-9-]+\\.js):(\\d+):(\\d+)/);send('error',['Promise 错误:',String(e.reason)],m?locate(m[1],+m[2],+m[3]):null);});"
      +"addEventListener('securitypolicyviolation',e=>send('blocked',['安全预览已阻止外部资源:',e.violatedDirective||'资源'],null));"
      +"if(config.css){const s=document.createElement('style');s.textContent=config.css;document.head.append(s);}"
      +"addEventListener('DOMContentLoaded',()=>send('ready',['预览已就绪'],null));"
      + "})("+config+");";
  }
  function previewDocument(values,token) {
    const parts=sourceParts(values.html);
    const map={start:lineCount(parts.prefix)+2,original:lineCount(parts.originalPrefix),column:parts.originalPrefix.split("\n").pop().length};
    map.end=map.start+lineCount(parts.suffix)-1;
    const injection='<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'">'
      +'<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1">'
      +'<script>'+bootstrap(values,token,map)+'</script>';
    // The single-line prelude makes inline HTML error mapping deterministic.
    const extra=values.js?'<script>(function(code){const s=document.createElement("script");s.textContent=code;document.body.append(s);})('+safeJSON(values.js+'\n//# sourceURL=iti-runner-js-'+token+'.js')+');</script>':"";
    return parts.prefix+"\n"+injection+"\n"+parts.suffix+"\n"+extra;
  }
  function downloadDocument(values) {
    let page=/^<!doctype\s+html\b/i.test(firstMarkup(values.html))?values.html:'<!doctype html>\n'+values.html;
    if (!values.css && !values.js) return page;
    const c=safeJSON({css:values.css,js:values.js});
    const extra='<script>(function(c){if(c.css){const s=document.createElement("style");s.textContent=c.css;document.head.append(s);}if(c.js){const s=document.createElement("script");s.textContent=c.js;document.body.append(s);}})('+c+');</script>';
    if (/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i.test(page)) return page.replace(/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i,tail=>extra+'\n'+tail);
    if (/<\/html\s*>\s*$/i.test(page)) return page.replace(/<\/html\s*>\s*$/i,tail=>extra+'\n'+tail);
    return page+'\n'+extra;
  }
  const validSplit=d=>d&&keys.every(k=>typeof d[k]==="string"&&d[k].length<=MAX);
  function restoreDraft(raw) {
    const fallback={mode:"full",full:"",split:{...EMPTY}};
    if(!raw)return fallback;
    try {
      const d=JSON.parse(raw);
      if(d.version===2 && (d.mode==="full"||d.mode==="split") && typeof d.full==="string"&&d.full.length<=MAX&&validSplit(d.split)){
        return {mode:d.mode,full:d.full,split:{html:d.split.html,css:d.split.css,js:d.split.js}};
      }
      if(validSplit(d)){
        const staleExample=d.css===examples.hello.css&&d.js===examples.hello.js&&d.html!==examples.hello.html&&!/id\s*=\s*["']?click\b/.test(d.html);
        if(isFullDocument(d.html)||staleExample)return {mode:"full",full:d.html,split:{html:d.css===examples.hello.css&&d.js===examples.hello.js?examples.hello.html:"",css:d.css,js:d.js}};
        return {mode:"split",full:"",split:{html:d.html,css:d.css,js:d.js}};
      }
    } catch(_){}
    return fallback;
  }
  let editorLoad;
  function loadEditor() {
    if (window.ITIHtmlCodeEditor) return Promise.resolve(true);
    if (!editorLoad) editorLoad = new Promise(resolve => {
      const s=document.createElement("script");
      s.src=window.itiAsset?window.itiAsset("/vendor/html-runner-editor.js"):"/vendor/html-runner-editor.js?v="+encodeURIComponent(window.PAGE_VER||"1");
      s.onload=()=>resolve(typeof window.ITIHtmlCodeEditor==="function");
      s.onerror=()=>{editorLoad=null;resolve(false);};
      document.head.append(s);
    });
    return editorLoad;
  }
  function mount(work) {
    const $=s=>work.querySelector(s), $$=s=>[...work.querySelectorAll(s)];
    let active="html",frame=null,token="",timer=null,removed=false,changing=false,count=0,dirty=false;
    let errors=0,blocked=0,ready=false,manualConsole=false,remembered=false;
    let draft=restoreDraft(null);
    try{const raw=localStorage.getItem(DRAFT);if(raw){draft=restoreDraft(raw);remembered=true;}}catch(_){}
    let mode=draft.mode;
    let values=mode==="full"?{...EMPTY,html:draft.full}:{...draft.split};
    const capture=()=>{if(mode==="full")draft.full=values.html;else draft.split={...values};draft.mode=mode;return {version:2,mode:draft.mode,full:draft.full,split:{...draft.split}};};
    // A migrated or manually crafted split draft containing an entire document must
    // still execute only its HTML; explicit split mode is for code fragments.
    const effective=()=>mode==="full"||isFullDocument(values.html)?{...EMPTY,html:values.html}:{...values};
    const editor={};
    work.innerHTML = [
      '<section class="hr-about"><div><b>粘贴即运行 · Web 前端工作台</b><p>整页 HTML 与分栏代码独立保存和运行，均在本地安全沙箱中处理。</p></div><span class="hr-safe">本地沙箱 · 无需账号</span></section>',
      '<div class="hr-toolbar">',
      '<button type="button" class="btn btn-primary" id="hr-run">▶ 运行 <kbd>Ctrl/⌘ + Enter</kbd></button>',
      '<button type="button" class="btn" id="hr-stop" disabled>■ 停止</button>',
      '<label class="hr-toggle"><input type="checkbox" id="hr-auto"> 实时运行</label>',
      '<div class="hr-examples"><select id="hr-example-select" aria-label="示例类型"><option value="hello">基础交互</option><option value="responsive">响应式布局</option><option value="full">完整 HTML</option></select><button type="button" class="btn" id="hr-example">载入示例</button></div>',
      '<details class="hr-files"><summary>文件</summary><div><button type="button" class="btn" id="hr-import">导入 HTML</button><input id="hr-file" type="file" accept=".html,.htm,text/html" hidden>',
      '<button type="button" class="btn" id="hr-copy">复制 HTML</button><button type="button" class="btn" id="hr-download">下载 HTML</button></div></details>',
      '<button type="button" class="btn hr-clear" id="hr-clear">清空</button>',
      '</div><div class="hr-options"><div class="hr-modes" role="group" aria-label="编辑模式"><button type="button" data-mode="full" aria-pressed="true">完整 HTML</button><button type="button" data-mode="split" aria-pressed="false">HTML / CSS / JS 分栏</button></div><label class="hr-toggle"><input type="checkbox" id="hr-remember"> 记住本机草稿</label>',
      '<button type="button" class="btn btn-sm" id="hr-layout" aria-pressed="false">三栏同屏</button>',
      '<button type="button" class="btn btn-sm" id="hr-expand" aria-pressed="false">放大预览</button><button type="button" class="btn btn-sm hr-mobile-result" id="hr-result">查看结果 ↓</button>',
      '<span id="hr-status" role="status" aria-live="polite">准备就绪</span></div>',
      '<p class="hr-modehint" id="hr-modehint"></p>',
      '<div class="hr-grid" id="hr-grid"><section class="hr-edit" aria-label="代码编辑器">',
      '<div class="hr-panelhead"><div class="hr-tabs" role="tablist" aria-label="代码语言">',
      '<button type="button" role="tab" data-lang="html" id="hr-tab-html" aria-selected="true" aria-controls="hr-panel-html">HTML</button>',
      '<button type="button" role="tab" data-lang="css" id="hr-tab-css" aria-selected="false" aria-controls="hr-panel-css" tabindex="-1">CSS</button>',
      '<button type="button" role="tab" data-lang="js" id="hr-tab-js" aria-selected="false" aria-controls="hr-panel-js" tabindex="-1">JavaScript</button></div><span id="hr-length">0 字符</span></div>',
      '<div class="hr-panels">',
      ...keys.map(k=>'<section class="hr-lang" id="hr-panel-'+k+'" role="tabpanel" aria-labelledby="hr-tab-'+k+'"'+(k==="html"?"":" hidden")+'><div class="hr-pane-label">'+(k==="js"?"JavaScript":k.toUpperCase())+'</div><textarea class="hr-source" id="hr-'+k+'" aria-label="'+k.toUpperCase()+' 源码" autocomplete="off" spellcheck="false" maxlength="'+MAX+'"'+(k==="html"?' placeholder="粘贴完整 HTML 代码，点击运行"':"")+'></textarea><div class="hr-cm" id="hr-cm-'+k+'" hidden></div></section>'),
      '</div><div class="hr-editorfoot">左侧代码可独立滚动 · Ctrl/⌘ + Enter 运行</div></section>',
      '<div id="hr-splitter" class="hr-splitter" role="separator" aria-label="调整编辑与预览宽度" aria-orientation="vertical" aria-valuemin="25" aria-valuemax="75" aria-valuenow="50" tabindex="0" title="拖动调整两栏宽度；也可使用方向键"></div>',
      '<section class="hr-preview" aria-label="运行预览"><div class="hr-panelhead"><b>运行结果<small class="hr-limit">预览不加载外部资源</small></b><div class="hr-devices" role="group" aria-label="预览设备">',
      '<button type="button" data-width="full" aria-pressed="true">自适应</button><button type="button" data-width="768" aria-pressed="false">平板</button><button type="button" data-width="375" aria-pressed="false">手机</button><button type="button" id="hr-fullscreen" aria-label="全屏预览">全屏</button></div></div>',
      '<div class="hr-viewport" id="hr-viewport"><div class="hr-placeholder">粘贴 HTML 后，点击「运行」查看效果</div></div>',
      '<div class="hr-consolehead"><button type="button" id="hr-console-toggle" class="btn btn-sm" aria-expanded="false" aria-controls="hr-console">控制台 <span id="hr-console-count">0</span> <span id="hr-console-indicator">▸</span></button><button type="button" class="btn btn-sm" id="hr-console-clear">清空日志</button></div><div id="hr-console" class="hr-console" role="log" aria-label="控制台输出" aria-live="polite" hidden></div></section></div>',
      '<aside class="hr-help"><h2>如何使用</h2><p>完整模式：直接粘贴整页 HTML，内置 CSS / JS 一起运行。分栏模式：分别编写 HTML 片段、CSS、JavaScript。两套草稿互不混入。拖动中间分隔线调整宽度；使用手机/平板按钮查看实际视口。</p>',
      '<p><b>安全预览说明：</b>本工具禁止预览访问外部网络资源、接口、表单提交、弹窗和本站账户数据。含外部 CDN 的代码可能与独立网页不同。只运行可信代码；无限循环可能使浏览器标签页卡住。下载的 HTML 是普通网页文件，打开前仍请检查代码。</p></aside>'
    ].join("");
    const input=Object.fromEntries(keys.map(k=>[k,$("#hr-"+k)]));
    const grid=$("#hr-grid"),status=(text,error=false)=>{
      const s=$("#hr-status");if(!s)return;s.textContent=text;s.classList.toggle("hub-error",error);
    };
    const auto=$("#hr-auto"), rememberedBox=$("#hr-remember");
    rememberedBox.checked=remembered;
    let saveTimer=null;
    const persist=()=>{
      clearTimeout(saveTimer);
      if(!rememberedBox.checked)return;
      saveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT,JSON.stringify(capture()));}catch(_){status("本机草稿保存失败",true);}},300);
    };
    const lengths=()=>{$("#hr-length").textContent=keys.reduce((s,k)=>s+values[k].length,0).toLocaleString()+" 字符";};
    function showTab(k) {
      if(mode==="full")k="html";
      active=k;
      $$(".hr-tabs button").forEach(b=>{const on=b.dataset.lang===k;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;b.hidden=mode==="full"&&b.dataset.lang!=="html";});
      keys.forEach(x=>{$("#hr-panel-"+x).hidden=mode==="full"?x!=="html":!grid.classList.contains("hr-three")&&x!==k;});
      editor[k]?.measure();
    }
    function syncEditors(){
      changing=true;
      try{for(const k of keys){input[k].value=values[k];if(editor[k]&&editor[k].get()!==values[k])editor[k].set(values[k]);}}
      finally{changing=false;}
      lengths();showTab(active);
    }
    function syncMode(){
      grid.classList.toggle("hr-full-mode",mode==="full");
      if(mode==="full"){grid.classList.remove("hr-three");$("#hr-layout").setAttribute("aria-pressed","false");$("#hr-layout").textContent="三栏同屏";}
      $("#hr-layout").hidden=mode==="full";
      $$(".hr-modes button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
      $("#hr-modehint").textContent=mode==="full"?"完整 HTML 模式：内置 CSS / JavaScript 一起运行，不会混入分栏草稿。":"分栏模式：完整 HTML 草稿仍保留在另一页签。粘贴完整文档会自动切换，保留分栏草稿。";
      active="html";syncEditors();
    }
    function changed(message="代码已更改，点击运行"){
      dirty=true;status(message);persist();clearTimeout(timer);
      if(auto.checked)timer=setTimeout(run,600);
    }
    function switchMode(next){
      if(next===mode)return;
      capture();stop();clearLogs();setConsole(false);mode=next;values=mode==="full"?{...EMPTY,html:draft.full}:{...draft.split};syncMode();changed("已切换编辑模式，点击运行");
    }
    function edit(k,value) {
      if(changing)return;
      if(mode==="full"&&k!=="html")return;
      if(mode==="split"&&k==="html"&&isFullDocument(value)){
        // CodeMirror update listeners cannot dispatch to themselves synchronously.
        // Keep the previous split state and switch on the following microtask.
        queueMicrotask(()=>{
          if(removed||mode!=="split")return;
          if(draft.full.trim()&&draft.full!==value&&!confirm("检测到完整 HTML。切换后将替换已有完整 HTML 草稿，当前分栏草稿仍保留。继续？")){
            syncEditors();status("已取消切换，分栏草稿未修改");return;
          }
          capture();stop();clearLogs();setConsole(false);draft.full=value;mode="full";values={...EMPTY,html:value};syncMode();changed("已识别完整 HTML · 分栏 CSS / JS 已隔离");
        });return;
      }
      values[k]=value;input[k].value=value;lengths();changed();
    }
    for(const k of keys){
      input[k].value=values[k];
      input[k].addEventListener("input",()=>edit(k,input[k].value));
      input[k].addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();input[k].setRangeText("  ",input[k].selectionStart,input[k].selectionEnd,"end");edit(k,input[k].value);}});
    }
    $$(".hr-tabs button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.lang)));
    $(".hr-tabs").addEventListener("keydown",e=>{
      if(mode==="full"||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();let i=keys.indexOf(active);i=e.key==="Home"?0:e.key==="End"?2:(i+(e.key==="ArrowLeft"?2:1))%3;
      showTab(keys[i]);$("#hr-tab-"+keys[i]).focus();
    });
    $$(".hr-modes button").forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
    const logs=$("#hr-console");
    function setConsole(on){logs.hidden=!on;$("#hr-console-toggle").setAttribute("aria-expanded",String(on));$("#hr-console-indicator").textContent=on?"▾":"▸";}
    function clearLogs(){logs.replaceChildren();count=0;$("#hr-console-count").textContent="0";}
    function jump(location){
      if(grid.classList.contains("hr-expanded"))$("#hr-expand").click();
      if(document.fullscreenElement===$(".hr-preview"))document.exitFullscreen?.().catch(()=>{});
      showTab(location.source);
      if(editor[location.source]?.jump){editor[location.source].jump(location.line,location.column);return;}
      const el=input[location.source];if(el.hidden)return;
      const rows=el.value.split("\n");if(location.line>rows.length)return;
      const pos=rows.slice(0,location.line-1).reduce((sum,line)=>sum+line.length+1,0)+Math.min(rows[location.line-1].length,location.column-1);
      el.focus();el.setSelectionRange(pos,pos);el.scrollTop=Math.max(0,(location.line-3)*parseFloat(getComputedStyle(el).lineHeight));
    }
    function safeLocation(location){
      if(!location||!["html","js"].includes(location.source)||!Number.isInteger(location.line)||location.line<1||!Number.isInteger(location.column)||location.column<1)return null;
      if(location.source==="js"&&mode!=="split")return null;
      if(location.line>lineCount(values[location.source]))return null;
      return location;
    }
    function appendLog(level,text,location){
      const div=document.createElement("div");div.className="hr-log hr-log-"+level;
      const b=document.createElement("span");b.textContent=level==="blocked"?"拦截":level.toUpperCase();const s=document.createElement("span");s.textContent=text;
      div.append(b,s);
      const target=safeLocation(location);
      if(target){
        const btn=document.createElement("button");btn.type="button";btn.className="hr-log-location";
        btn.textContent=(target.source==="html"?"HTML":"JavaScript")+" 第 "+target.line+" 行，第 "+target.column+" 列 ↗";
        btn.onclick=()=>{if(!dirty)jump(target);else status("代码已修改，请重新运行后定位错误",true);};s.append(document.createElement("br"),btn);
      }else if(level==="error"){
        const small=document.createElement("small");small.className="hr-log-detail";small.textContent="脚本日志 / 未能确定源码位置";s.append(document.createElement("br"),small);
      }
      logs.append(div);if(logs.childElementCount>100)logs.firstElementChild.remove();
      count++;$("#hr-console-count").textContent=String(count);logs.scrollTop=logs.scrollHeight;
    }
    function renderRunStatus(){
      if(dirty)return;
      const extra=(errors?" · "+errors+" 个脚本错误":"")+(blocked?" · "+blocked+" 项外部资源被阻止":"");
      status((ready?"运行完成": "正在运行…")+extra,errors>0);
    }
    const handle=e=>{
      const m=e.data;
      if(!frame||e.source!==frame.contentWindow||e.origin!=="null"||!m||typeof m!=="object"||m.kind!=="iti-html-preview"||m.token!==token)return;
      if(m.level==="ready"){ready=true;renderRunStatus();return;}
      if(!["log","info","warn","error","debug","blocked"].includes(m.level)||typeof m.text!=="string")return;
      if(m.level==="error"){errors++;setConsole(true);}else if(m.level==="blocked"){blocked++;setConsole(true);}
      appendLog(m.level,m.text.slice(0,1600),m.location);renderRunStatus();
    };
    window.addEventListener("message",handle);
    function stop(){
      clearTimeout(timer);token="";frame?.remove();frame=null;ready=false;dirty=false;
      const placeholder=document.createElement("div");placeholder.className="hr-placeholder";placeholder.textContent="预览已停止，点击「运行」重新开始";
      $("#hr-viewport").replaceChildren(placeholder);$("#hr-stop").disabled=true;status("已停止");
    }
    function sizeFrame(){
      if(frame){const b=work.querySelector(".hr-devices [data-width][aria-pressed=true]"),w=b?.dataset.width||"full";frame.style.width=w==="full"?"100%":w+"px";}
    }
    function run(){
      if(removed)return;clearTimeout(timer);
      const code=effective();
      if(keys.some(k=>code[k].length>MAX)){status("单个编辑栏最多 100 万字符",true);return;}
      if(!keys.some(k=>code[k].trim())){status("请先输入代码",true);return;}
      clearLogs();setConsole(manualConsole);token=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join("-");
      errors=blocked=0;ready=false;dirty=false;
      const next=document.createElement("iframe");next.title="HTML 沙箱运行预览";
      next.setAttribute("sandbox","allow-scripts");next.setAttribute("referrerpolicy","no-referrer");
      next.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
      next.className="hr-frame";frame=next;sizeFrame();next.srcdoc=previewDocument(code,token);
      $("#hr-viewport").replaceChildren(next);$("#hr-stop").disabled=false;renderRunStatus();
      setTimeout(()=>{if(frame===next&&!ready&&!dirty){status("预览已载入；如脚本未完成，请停止或修改代码"+(errors?" · "+errors+" 个脚本错误":""),errors>0);}},1600);
    }
    function updateAll(next,targetMode=mode){
      capture();stop();clearLogs();setConsole(false);mode=targetMode;values=mode==="full"?{...EMPTY,html:next.html}:{...next};syncMode();capture();changed("代码已更新，点击运行");
    }
    function hasTarget(target){capture();return target==="full"?!!draft.full.trim():keys.some(k=>!!draft.split[k].trim());}
    $("#hr-run").onclick=run;$("#hr-stop").onclick=stop;
    $("#hr-result").onclick=()=>$(".hr-preview").scrollIntoView({behavior:"smooth",block:"start"});
    $("#hr-console-toggle").onclick=()=>{manualConsole=logs.hidden;setConsole(manualConsole);};
    $("#hr-console-clear").onclick=clearLogs;
    auto.onchange=()=>{status(auto.checked?"已启用实时运行；编辑将自动执行":"实时运行已关闭");if(auto.checked)run();else clearTimeout(timer);};
    $("#hr-example").onclick=()=>{
      const key=$("#hr-example-select").value,target=key==="full"?"full":"split";
      if(hasTarget(target)&&!confirm("载入示例会替换对应模式草稿，另一模式草稿保持不变，继续？"))return;
      updateAll(examples[key],target);run();
    };
    $("#hr-clear").onclick=()=>{if(keys.some(k=>values[k])&&!confirm("确定清空当前模式代码？另一模式草稿仍保留。"))return;updateAll({...EMPTY});stop();clearLogs();setConsole(false);showTab("html");if(editor.html)editor.html.focus();else input.html.focus();};
    $("#hr-import").onclick=()=>$("#hr-file").click();
    $("#hr-file").onchange=async e=>{
      const f=e.target.files?.[0];e.target.value="";
      if(!f)return;if(!/\.(html?|HTML?)$/i.test(f.name)||f.size>MAX*4){status("请选择不超过4MB的 .html 或 .htm 文件",true);return;}
      if(hasTarget("full")&&!confirm("导入将替换完整 HTML 草稿，分栏草稿仍保留。继续？"))return;
      try{const h=await f.text();if(removed)return;if(h.length>MAX){status("HTML 内容超过100万字符",true);return;}updateAll({...EMPTY,html:h},"full");status("已导入完整 HTML，点击运行预览");}catch(_){status("读取文件失败",true);}
    };
    $("#hr-copy").onclick=async()=>{const code=effective();if(!keys.some(k=>code[k].trim()))return status("请先输入代码",true);const ok=await U.copyText(downloadDocument(code));status(ok?"完整 HTML 已复制":"复制失败，请手动选择内容",!ok);};
    $("#hr-download").onclick=()=>{
      const code=effective();if(!keys.some(k=>code[k].trim()))return status("请先输入代码",true);
      const blob=new Blob([downloadDocument(code)],{type:"text/html;charset=utf-8"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="itinterview-preview.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status("已下载完整 HTML");
    };
    rememberedBox.onchange=()=>{
      if(rememberedBox.checked){persist();status("已启用本机草稿（不上传）");}
      else{clearTimeout(saveTimer);try{localStorage.removeItem(DRAFT);}catch(_){}status("已关闭并删除本机草稿");}
    };
    $$(".hr-devices button[data-width]").forEach(b=>b.onclick=()=>{$$(".hr-devices button[data-width]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));sizeFrame();});
    $("#hr-layout").onclick=()=>{
      if(mode!=="split")return;const on=grid.classList.toggle("hr-three");$("#hr-layout").setAttribute("aria-pressed",String(on));
      $("#hr-layout").textContent=on?"恢复左右布局":"三栏同屏";showTab(active);keys.forEach(k=>editor[k]?.measure());
    };
    $("#hr-expand").onclick=()=>{
      const on=grid.classList.toggle("hr-expanded");$("#hr-expand").setAttribute("aria-pressed",String(on));$("#hr-expand").textContent=on?"恢复编辑":"放大预览";
      if(!on)keys.forEach(k=>editor[k]?.measure());
    };
    const fullButton=$("#hr-fullscreen"),preview=$(".hr-preview");
    if(!preview.requestFullscreen)fullButton.hidden=true;
    fullButton.onclick=async()=>{try{if(document.fullscreenElement===preview)await document.exitFullscreen();else await preview.requestFullscreen();}catch(_){status("浏览器不支持全屏，请使用放大预览",true);}};
    const fullChange=()=>{fullButton.textContent=document.fullscreenElement===preview?"退出全屏":"全屏";};
    document.addEventListener("fullscreenchange",fullChange);
    const splitter=$("#hr-splitter");
    let share=50;
    function resizeSplit(n){share=Math.max(25,Math.min(75,n));grid.style.setProperty("--hr-split",share+"%");splitter.setAttribute("aria-valuenow",String(Math.round(share)));Object.values(editor).forEach(ed=>ed.measure());}
    splitter.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();splitter.setPointerCapture(e.pointerId);grid.classList.add("hr-dragging");});
    splitter.addEventListener("pointermove",e=>{if(!splitter.hasPointerCapture(e.pointerId))return;const r=grid.getBoundingClientRect();resizeSplit((e.clientX-r.left)/r.width*100);});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])splitter.addEventListener(type,()=>grid.classList.remove("hr-dragging"));
    splitter.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();resizeSplit(e.key==="Home"?25:e.key==="End"?75:share+(e.key==="ArrowRight"?5:-5));});
    splitter.addEventListener("dblclick",()=>resizeSplit(50));
    work.addEventListener("keydown",e=>{if(!e.defaultPrevented&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run();}});
    const cleanup=new MutationObserver(()=>{
      if(work.isConnected)return;
      // Persist the most recent opted-in data even when route navigation precedes debounce.
      if(rememberedBox.checked)try{localStorage.setItem(DRAFT,JSON.stringify(capture()));}catch(_){}
      removed=true;clearTimeout(timer);clearTimeout(saveTimer);token="";frame?.remove();window.removeEventListener("message",handle);document.removeEventListener("fullscreenchange",fullChange);
      Object.values(editor).forEach(ed=>ed.destroy());cleanup.disconnect();themeObserver.disconnect();
    });
    cleanup.observe(document.body,{childList:true,subtree:true});
    const themeObserver=new MutationObserver(()=>Object.values(editor).forEach(ed=>ed.dark(document.documentElement.dataset.theme==="dark")));
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    syncMode();setConsole(false);
    if(remembered)status("已恢复本机草稿，确认代码后点击运行");else status("准备就绪 · 粘贴完整 HTML 即可运行");
    loadEditor().then(ok=>{
      if(removed||!work.isConnected||!ok)return;
      for(const k of keys){
        const host=$("#hr-cm-"+k);host.hidden=false;
        try{editor[k]=window.ITIHtmlCodeEditor({element:host,value:values[k],mode:k,onChange:v=>edit(k,v),onRun:run,dark:document.documentElement.dataset.theme==="dark"});input[k].hidden=true;}
        catch(_){host.hidden=true;input[k].hidden=false;}
      }
      editor[active]?.measure();
    });
  }
  return {mount,previewDocument,downloadDocument,isFullDocument,restoreDraft};
})();
