/* IT智汇 HTML 在线运行器。用户源码只在浏览器中处理；不在父页面执行。 */
window.HtmlRunner = (() => {
  "use strict";
  const DRAFT = "iti_html_runner_draft_v1";
  const MAX = 1000000;
  const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'; manifest-src 'none'";
  const keys = ["html","css","js"];
  const examples = {
    hello: {html:'<main class="card">\n  <h1>你好，IT智汇！</h1>\n  <p>编辑左侧代码，看看页面会怎样变化。</p>\n  <button id="click">点我一下</button>\n  <p id="count">已点击 0 次</p>\n</main>',
      css:'body { font-family: system-ui, sans-serif; background: #eef3ff; padding: 32px; color: #14264a; }\n.card { max-width: 460px; margin: auto; padding: 28px; border-radius: 18px; background: white; box-shadow: 0 12px 36px #15387518; }\nbutton { background: #2162e5; color: white; border: 0; border-radius: 8px; padding: 12px 20px; cursor: pointer; }\nh1 { font-size: 24px; }',
      js:'let count = 0;\ndocument.querySelector("#click").addEventListener("click", () => {\n  document.querySelector("#count").textContent = "已点击 " + (++count) + " 次";\n  console.log("点击次数", count);\n});'},
    responsive:{html:'<h1>响应式布局</h1>\n<section class="grid">\n  <article>HTML</article><article>CSS</article><article>JavaScript</article>\n</section>\n<p>切换手机、平板、桌面尺寸观察变化。</p>',css:'body { margin: 24px; font-family: system-ui; color: #153159; }\n.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\narticle { padding: 24px 14px; background: #e4eeff; border-radius: 10px; text-align: center; }\n@media (max-width: 540px) { .grid { grid-template-columns: 1fr; } }',js:'console.info("当前预览宽度:", innerWidth);'},
    full:{html:'<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>完整 HTML 文档</title>\n  <style>body { font-family: system-ui; margin: 32px; color: #14264a; }</style>\n</head>\n<body>\n  <h1>完整 HTML 可以直接粘贴运行</h1>\n  <button onclick="document.querySelector(\'h1\').textContent=\'运行成功！\'">运行测试</button>\n</body>\n</html>',css:"",js:""}
  };
  // JSON embeds are script-safe. User HTML is appended only AFTER the restrictive iframe CSP.
  const safeJSON = v => JSON.stringify(v).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  const escDoc = h => h.replace(/^\s*<!doctype[^>]*>/i,"");
  function bootstrap(values, token) {
    const config=safeJSON({css:values.css,token});
    return "(function(config){'use strict';"
      +"const send=(level,args)=>{try{const out=args.map(x=>{try{if(typeof x==='string')return x;const j=JSON.stringify(x);return j===undefined?String(x):j;}catch(e){return String(x);}}).join(' ').slice(0,1600);parent.postMessage({kind:'iti-html-preview',token:config.token,level,text:out},'*');}catch(e){}};"
      +"['log','info','warn','error','debug'].forEach(level=>{const fn=console[level];console[level]=function(...args){send(level,args);if(fn)fn.apply(console,args);};});"
      +"addEventListener('error',e=>send('error',[e.message||'资源加载失败',e.lineno?'行 '+e.lineno:'']));"
      +"addEventListener('unhandledrejection',e=>send('error',['Promise 错误:',String(e.reason)]));"
      +"addEventListener('securitypolicyviolation',e=>send('warn',['安全预览已阻止外部资源:',e.violatedDirective||'资源']));"
      +"if(config.css){const s=document.createElement('style');s.textContent=config.css;document.head.append(s);}"
      +"addEventListener('DOMContentLoaded',()=>send('ready',['预览已就绪']));"
      +"})("+config+");";
  }
  function previewDocument(values,token) {
    return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'">'
      +'<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1">'
      +'<script>'+bootstrap(values,token)+'</script>'+escDoc(values.html)
      +'<script>(function(code){if(code){const s=document.createElement("script");s.textContent=code;document.body.append(s);}})('+safeJSON(values.js)+');</script>';
  }
  function downloadDocument(values) {
    let page=/^\s*<!doctype/i.test(values.html)?values.html:'<!doctype html>\n'+values.html;
    if (!values.css && !values.js) return page;
    // Merge separate panels without interpreting or escaping the user's code itself.
    const c=safeJSON({css:values.css,js:values.js});
    const extra='<script>(function(c){if(c.css){const s=document.createElement("style");s.textContent=c.css;document.head.append(s);}if(c.js){const s=document.createElement("script");s.textContent=c.js;document.body.append(s);}})('+c+');</script>';
    if (/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i.test(page)) return page.replace(/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i,tail=>extra+'\n'+tail);
    if (/<\/html\s*>\s*$/i.test(page)) return page.replace(/<\/html\s*>\s*$/i,tail=>extra+'\n'+tail);
    return page+'\n'+extra;
  }
  let editorLoad;
  function loadEditor() {
    if (window.ITIHtmlCodeEditor) return Promise.resolve(true);
    if (!editorLoad) editorLoad = new Promise(resolve => {
      const s=document.createElement("script");
      s.src="/vendor/html-runner-editor.js?v="+encodeURIComponent(window.PAGE_VER||"1");
      s.onload=()=>resolve(typeof window.ITIHtmlCodeEditor==="function");
      s.onerror=()=>{editorLoad=null;resolve(false);};
      document.head.append(s);
    });
    return editorLoad;
  }
  function mount(work) {
    const $=s=>work.querySelector(s), $$=s=>[...work.querySelectorAll(s)];
    let active="html", frame=null, token="", timer=null, removed=false, changing=false, count=0, lastRun="", initial=true;
    let remembered=false;
    let values={...examples.hello};
    try {
      const raw=localStorage.getItem(DRAFT);
      if(raw) {
        const d=JSON.parse(raw);
        if(keys.every(k=>typeof d[k]==="string"&&d[k].length<=MAX)) {values={html:d.html,css:d.css,js:d.js};remembered=true;initial=false;}
      }
    } catch(_){}
    const editor={};
    work.innerHTML = [
      '<section class="hr-about"><div><b>粘贴即运行 · Web 前端工作台</b><p>完整 HTML 文档或 HTML / CSS / JavaScript 独立编辑。代码在浏览器内处理，预览独立隔离。</p></div><span class="hr-safe">本地沙箱 · 无需账号</span></section>',
      '<div class="hr-toolbar">',
      '<button type="button" class="btn btn-primary" id="hr-run">▶ 运行 <kbd>Ctrl/⌘ + Enter</kbd></button>',
      '<button type="button" class="btn" id="hr-stop" disabled>■ 停止</button>',
      '<label class="hr-toggle"><input type="checkbox" id="hr-auto"> 实时运行</label>',
      '<div class="hr-examples"><select id="hr-example-select" aria-label="示例类型"><option value="hello">基础交互</option><option value="responsive">响应式布局</option><option value="full">完整 HTML</option></select><button type="button" class="btn" id="hr-example">载入示例</button></div>',
      '<button type="button" class="btn" id="hr-import">导入 HTML</button><input id="hr-file" type="file" accept=".html,.htm,text/html" hidden>',
      '<button type="button" class="btn" id="hr-copy">复制 HTML</button><button type="button" class="btn" id="hr-download">下载 HTML</button>',
      '<button type="button" class="btn hr-clear" id="hr-clear">清空</button>',
      '</div><div class="hr-options"><label class="hr-toggle"><input type="checkbox" id="hr-remember"> 记住本机草稿</label>',
      '<button type="button" class="btn btn-sm" id="hr-layout" aria-pressed="false">三栏编辑</button>',
      '<button type="button" class="btn btn-sm" id="hr-expand" aria-pressed="false">放大预览</button><button type="button" class="btn btn-sm hr-mobile-result" id="hr-result">查看结果 ↓</button>',
      '<span id="hr-status" role="status" aria-live="polite">准备就绪</span></div>',
      '<div class="hr-grid" id="hr-grid"><section class="hr-edit" aria-label="代码编辑器">',
      '<div class="hr-panelhead"><div class="hr-tabs" role="tablist" aria-label="代码语言">',
      '<button type="button" role="tab" data-lang="html" id="hr-tab-html" aria-selected="true" aria-controls="hr-panel-html">HTML</button>',
      '<button type="button" role="tab" data-lang="css" id="hr-tab-css" aria-selected="false" aria-controls="hr-panel-css" tabindex="-1">CSS</button>',
      '<button type="button" role="tab" data-lang="js" id="hr-tab-js" aria-selected="false" aria-controls="hr-panel-js" tabindex="-1">JavaScript</button></div><span id="hr-length">0 字符</span></div>',
      '<div class="hr-panels">',
      ...keys.map(k=>'<section class="hr-lang" id="hr-panel-'+k+'" role="tabpanel" aria-labelledby="hr-tab-'+k+'"'+(k==="html"?"":" hidden")+'><div class="hr-pane-label">'+(k==="js"?"JavaScript":k.toUpperCase())+'</div><textarea class="hr-source" id="hr-'+k+'" aria-label="'+k.toUpperCase()+' 源码" autocomplete="off" spellcheck="false" maxlength="'+MAX+'"></textarea><div class="hr-cm" id="hr-cm-'+k+'" hidden></div></section>'),
      '</div><div class="hr-editorfoot">Tab 缩进 · 支持粘贴整份 HTML · 点击运行或 Ctrl/⌘ + Enter</div></section>',
      '<section class="hr-preview" aria-label="运行预览"><div class="hr-panelhead"><b>运行结果</b><div class="hr-devices" role="group" aria-label="预览设备">',
      '<button type="button" data-width="full" aria-pressed="true">自适应</button><button type="button" data-width="768" aria-pressed="false">平板</button><button type="button" data-width="375" aria-pressed="false">手机</button></div></div>',
      '<div class="hr-viewport" id="hr-viewport"><div class="hr-placeholder">点击「运行」查看网页效果</div></div>',
      '<div class="hr-consolehead"><b>控制台 <span id="hr-console-count">0</span></b><button type="button" class="btn btn-sm" id="hr-console-clear">清空日志</button></div><div id="hr-console" class="hr-console" role="log" aria-label="控制台输出" aria-live="polite"></div></section></div>',
      '<aside class="hr-help"><h2>如何使用</h2><p>把 HTML 代码粘贴到左侧，也可以分别填写 CSS 和 JavaScript。点击运行，右侧即可预览；手机/平板按钮可查看响应式布局。支持完整的 HTML 文档。</p>',
      '<p><b>安全预览说明：</b>本工具禁止预览访问外部网络资源、接口、表单提交、弹窗和本站账户数据。含外部 CDN 的代码可能与独立网页不同。只运行可信代码；无限循环可能使浏览器标签页卡住。下载的 HTML 是普通网页文件，打开前仍请检查代码。</p></aside>'
    ].join("");
    const input=Object.fromEntries(keys.map(k=>[k,$("#hr-"+k)]));
    const status=(text,error=false)=>{const s=$("#hr-status");if(!s)return;s.textContent=text;s.classList.toggle("hub-error",error);};
    const auto=$("#hr-auto"), rememberedBox=$("#hr-remember");
    rememberedBox.checked=remembered;
    let saveTimer=null;
    const persist=()=>{
      clearTimeout(saveTimer);
      if(!rememberedBox.checked)return;
      saveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT,JSON.stringify(values));}catch(_){status("本机草稿保存失败",true);}},300);
    };
    const lengths=()=>{const total=keys.reduce((s,k)=>s+values[k].length,0);$("#hr-length").textContent=total.toLocaleString()+" 字符";};
    function edit(k,value) {
      values[k]=value;input[k].value=value;lengths();
      if(changing)return;
      status("代码已更改，点击运行");
      persist();clearTimeout(timer);
      if(auto.checked)timer=setTimeout(run,600);
    }
    for(const k of keys) {
      input[k].value=values[k];
      input[k].addEventListener("input",()=>edit(k,input[k].value));
      input[k].addEventListener("keydown",e=>{
        if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();input[k].setRangeText("  ",input[k].selectionStart,input[k].selectionEnd,"end");edit(k,input[k].value);}
      });
    }
    const showTab=k=>{
      active=k;
      $$(".hr-tabs button").forEach(b=>{const on=b.dataset.lang===k;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;});
      keys.forEach(x=>{$("#hr-panel-"+x).hidden=!$("#hr-grid").classList.contains("hr-three")&&x!==k;});
      editor[k]?.measure();
    };
    $$(".hr-tabs button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.lang)));
    $(".hr-tabs").addEventListener("keydown",e=>{
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();let i=keys.indexOf(active);i=e.key==="Home"?0:e.key==="End"?2:(i+(e.key==="ArrowLeft"?2:1))%3;
      showTab(keys[i]);$("#hr-tab-"+keys[i]).focus();
    });
    const logs=$("#hr-console");
    function clearLogs(){logs.replaceChildren();count=0;$("#hr-console-count").textContent="0";}
    function appendLog(level,text){
      const div=document.createElement("div");div.className="hr-log hr-log-"+level;
      const b=document.createElement("span");b.textContent=level.toUpperCase();const s=document.createElement("span");s.textContent=text;
      div.append(b,s);logs.append(div);
      if(logs.childElementCount>100)logs.firstElementChild.remove();
      count++;$("#hr-console-count").textContent=String(count);logs.scrollTop=logs.scrollHeight;
    }
    const handle=e=>{
      const m=e.data;
      if(!frame||e.source!==frame.contentWindow||e.origin!=="null"||!m||typeof m!=="object"||m.kind!=="iti-html-preview"||m.token!==token)return;
      if(m.level==="ready"){status("运行完成 · 本地安全预览");return;}
      if(!["log","info","warn","error","debug"].includes(m.level)||typeof m.text!=="string")return;
      appendLog(m.level,m.text.slice(0,1600));
    };
    window.addEventListener("message",handle);
    function stop(){
      clearTimeout(timer);token="";frame?.remove();frame=null;
      const placeholder=document.createElement("div");placeholder.className="hr-placeholder";placeholder.textContent="预览已停止，点击「运行」重新开始";
      $("#hr-viewport").replaceChildren(placeholder);$("#hr-stop").disabled=true;status("已停止");
    }
    function activeDevice(){
      const b=work.querySelector(".hr-devices button[aria-pressed=true]");
      return b?b.dataset.width:"full";
    }
    function sizeFrame(){if(frame){const w=activeDevice();frame.style.width=w==="full"?"100%":w+"px";}}
    function run(){
      if(removed)return;
      clearTimeout(timer);
      if(keys.some(k=>values[k].length>MAX)){status("单个编辑栏最多 100 万字符",true);return;}
      if(!keys.some(k=>values[k].trim())){status("请先输入代码",true);return;}
      clearLogs();token=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join("-");
      const next=document.createElement("iframe");next.title="HTML 沙箱运行预览";
      next.setAttribute("sandbox","allow-scripts");next.setAttribute("referrerpolicy","no-referrer");
      next.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
      next.className="hr-frame";frame=next;sizeFrame();next.srcdoc=previewDocument(values,token);
      $("#hr-viewport").replaceChildren(next);$("#hr-stop").disabled=false;lastRun=JSON.stringify(values);status("正在运行…");
      // A deliberate delayed notification never assumes a hung iframe can be forcibly canceled.
      setTimeout(()=>{if(frame===next&&$("#hr-status")?.textContent==="正在运行…")status("预览已载入；如脚本未完成，请停止或修改代码");},1600);
    }
    function updateAll(next){
      changing=true;values={...next};keys.forEach(k=>{input[k].value=values[k];editor[k]?.set(values[k]);});changing=false;lengths();persist();status("代码已更新");clearTimeout(timer);
      if(auto.checked)timer=setTimeout(run,600);
    }
    $("#hr-run").onclick=run;$("#hr-stop").onclick=stop;
    $("#hr-result").onclick=()=>$(".hr-preview").scrollIntoView({behavior:"smooth",block:"start"});
    $("#hr-console-clear").onclick=clearLogs;
    auto.onchange=()=>{status(auto.checked?"已启用实时运行；编辑将自动执行":"实时运行已关闭");if(auto.checked)run();else clearTimeout(timer);};
    $("#hr-example").onclick=()=>{if(lastRun&&JSON.stringify(values)!==lastRun&&!confirm("载入示例会替换当前三栏内容，继续？"))return;updateAll(examples[$("#hr-example-select").value]);run();};
    $("#hr-clear").onclick=()=>{if(keys.some(k=>values[k])&&!confirm("确定清空当前三栏代码？"))return;updateAll({html:"",css:"",js:""});stop();clearLogs();showTab("html");if(editor.html)editor.html.focus();else input.html.focus();};
    $("#hr-import").onclick=()=>$("#hr-file").click();
    $("#hr-file").onchange=async e=>{
      const f=e.target.files?.[0];e.target.value="";
      if(!f)return;if(!/\.(html?|HTML?)$/i.test(f.name)||f.size>MAX*4){status("请选择不超过4MB的 .html 或 .htm 文件",true);return;}
      if(keys.some(k=>values[k])&&!confirm("导入文件会替换当前代码，继续？"))return;
      try{const h=await f.text();if(h.length>MAX){status("HTML 内容超过100万字符",true);return;}updateAll({html:h,css:"",js:""});showTab("html");status("已导入文件，点击运行预览");}catch(_){status("读取文件失败",true);}
    };
    $("#hr-copy").onclick=async()=>{const ok=await U.copyText(downloadDocument(values));status(ok?"完整 HTML 已复制":"复制失败，请手动选择内容",!ok);};
    $("#hr-download").onclick=()=>{
      if(!keys.some(k=>values[k].trim()))return status("请先输入代码",true);
      const blob=new Blob([downloadDocument(values)],{type:"text/html;charset=utf-8"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="itinterview-preview.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status("已下载完整 HTML");
    };
    rememberedBox.onchange=()=>{
      if(rememberedBox.checked){persist();status("已启用本机草稿（不上传）");}
      else{clearTimeout(saveTimer);try{localStorage.removeItem(DRAFT);}catch(_){}status("已关闭并删除本机草稿");}
    };
    $$(".hr-devices button").forEach(b=>b.onclick=()=>{$$(".hr-devices button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));sizeFrame();});
    $("#hr-layout").onclick=()=>{
      const on=$("#hr-grid").classList.toggle("hr-three");$("#hr-layout").setAttribute("aria-pressed",String(on));
      $("#hr-layout").textContent=on?"工作台布局":"三栏编辑";keys.forEach(k=>{$("#hr-panel-"+k).hidden=!on&&k!==active;editor[k]?.measure();});
    };
    $("#hr-expand").onclick=()=>{
      const on=$("#hr-grid").classList.toggle("hr-expanded");$("#hr-expand").setAttribute("aria-pressed",String(on));$("#hr-expand").textContent=on?"恢复编辑":"放大预览";
      if(!on)keys.forEach(k=>editor[k]?.measure());
    };
    work.addEventListener("keydown",e=>{if(!e.defaultPrevented&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run();}});
    const cleanup=new MutationObserver(()=>{
      if(work.isConnected)return;
      removed=true;clearTimeout(timer);clearTimeout(saveTimer);token="";frame?.remove();window.removeEventListener("message",handle);
      Object.values(editor).forEach(ed=>ed.destroy());cleanup.disconnect();themeObserver.disconnect();
    });
    cleanup.observe(document.body,{childList:true,subtree:true});
    const themeObserver=new MutationObserver(()=>Object.values(editor).forEach(ed=>ed.dark(document.documentElement.dataset.theme==="dark")));
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    lengths();
    if(initial)run();else status("已恢复本机草稿，确认代码后点击运行");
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
  return {mount,previewDocument,downloadDocument};
})();
