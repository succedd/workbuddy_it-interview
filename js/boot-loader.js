/* Original G startup logic, now an exact-hash deferred resource. */
  (function(){var V=window.PAGE_VER;
    var pending = new Map();
    // 只记录资源标识和时长；刷新后在当前标签页保留最近一次失败。
    var events = [], lastError = "", storageKey = "iti_load_error_v1";
    try { lastError = sessionStorage.getItem(storageKey) || ""; } catch (_) {}
    window.itiLoad = {
      log: function (asset, start, result, retry) {
        var elapsed = Math.round(performance.now() - start);
        var line = asset + " · " + elapsed + " ms · " + result + (retry ? " · 重试 " + retry : "");
        if (result !== "成功") {
          try { sessionStorage.setItem(storageKey, V + " · " + line); } catch (_) {}
        }
        // 大量后台分片不应挤掉最初的启动记录。
        if (events.length === 48) events.splice(24, 1);
        events.push(line);
      },
      report: function () {
        return ["页面 " + V, navigator.onLine === false ? "当前离线" : "当前在线"]
          .concat(lastError ? ["上次异常：" + lastError] : [], events).join("\n");
      }
    };
    function bundle(name) { return "js/bundle/bundle-" + name + ".js"; }
    // 等待首字节和传输停滞分别计时，慢速但持续传输的文件不从头重下。
    async function download(file, attempt, timeout, hard=60000) {
      var controller = new AbortController();
      var abort = function () { controller.abort(); };
      var cancel = setTimeout(abort, timeout);
      var limit = setTimeout(abort, hard);
      var start = performance.now(), result = "网络中断";
      try {
        var res = await fetch(window.itiAsset("/"+file) + (attempt ? "&r=" + attempt : ""), {
          mode: "same-origin", redirect: "error", signal: controller.signal, priority:file==="js/update-manager.js"?"low":"auto"
        });
        if (!res.ok) { result = "HTTP " + res.status; return ""; }
        if (!/(?:javascript|ecmascript)/i.test(res.headers.get("content-type") || "")) {
          result = "脚本类型错误"; return "";
        }
        var source = "";
        if (!res.body || !res.body.getReader || !window.TextDecoder) source = await res.text();
        else {
          var reader = res.body.getReader(), decoder = new TextDecoder();
          while (true) {
            clearTimeout(cancel);
            cancel = setTimeout(abort, timeout);
            var chunk = await reader.read();
            if (chunk.done) break;
            source += decoder.decode(chunk.value, { stream: true });
          }
          source += decoder.decode();
        }
        if(source){const expect=window.ITI_RELEASE?.assets["/"+file];if(expect){const b=new TextEncoder().encode(source);if(b.byteLength!==expect.bytes){result="脚本长度校验失败";return "";}const sha=await crypto.subtle.digest("SHA-256",b);const actual=[...new Uint8Array(sha)].map(x=>x.toString(16).padStart(2,"0")).join("");if(actual!==expect.sha256){result="脚本指纹校验失败";return "";}}}
        result = source ? "成功" : "脚本为空";
        return controller.signal.aborted ? "" : source;
      } catch (_) { return ""; }
      finally {
        clearTimeout(cancel); clearTimeout(limit);
        window.itiLoad.log(file, start, controller.signal.aborted ? "超时" : result, attempt);
      }
    }
    // Tutorials use the same formal byte/hash validation as boot bundles, but do not
    // compete before the route needs them. Idle timeout resets only on received bytes.
    const docsPending=new Map(),docsExecuted=new Set();
    window.itiPublicDocScript=function(path,ready){
      if(ready())return Promise.resolve(true);
      if(!/^\/(?:js\/(?:local-prompt|local-selector|docs-loader|docs|docs\/lazy-(?:catalog|body-[a-z0-9-]+))\.js|vendor\/(?:marked|purify)\.min\.js)$/.test(path)||!window.ITI_RELEASE?.assets[path])return Promise.resolve(false);
      if(docsExecuted.has(path))return Promise.resolve(ready());
      if(docsPending.has(path))return docsPending.get(path);
      const job=(async()=>{
        for(let attempt=0;attempt<2;attempt++){
          if(ready())return true;
          const source=await download(path.slice(1),attempt,12000,90000);
          if(source){
            if(ready())return true;
            // Never execute an unverified or duplicate script after a slow retry.
            docsExecuted.add(path);const script=document.createElement("script");
            script.textContent=source+"\n//# sourceURL="+path;document.head.appendChild(script);script.remove();
            return !!ready();
          }
          if(navigator.onLine===false)break;
          if(attempt===0)await new Promise(r=>setTimeout(r,400));
        }
        return false;
      })().catch(()=>false).finally(()=>docsPending.delete(path));
      docsPending.set(path,job);return job;
    };
    // Cold interview only. Keep advancing transfers (idle timeout) rather than
    // discarding a large metadata response after a fixed twenty seconds.
    // A hard deadline still bounds a stalled or exceptionally slow transfer.
    function readColdManifest(noCache=false){
      const ctrl=new AbortController(), abort=()=>ctrl.abort(), started=performance.now();
      let idle,limit=setTimeout(abort,60000),result="网络中断";
      const arm=()=>{clearTimeout(idle);idle=setTimeout(abort,12000);};
      arm();
      const promise=(async()=>{
        try{
          const res=await fetch("/data/manifest.json"+(noCache?"?v="+Date.now():""),{signal:ctrl.signal,credentials:"same-origin",priority:"low",cache:noCache?"no-store":"default"});
          if(!res.ok){result="HTTP "+res.status;return null;}
          let data;
          if(res.body?.getReader&&window.TextDecoder){
            const reader=res.body.getReader(),decoder=new TextDecoder();let text="";
            while(true){
              arm();const c=await reader.read();if(c.done)break;
              text+=decoder.decode(c.value,{stream:true});
              if(text.length>8*1024*1024){result="元数据过大";abort();return null;}
            }
            text+=decoder.decode();data=JSON.parse(text);
          }else data=await res.json();
          result="成功";return ctrl.signal.aborted?null:data;
        }catch(e){if(e?.name==="SyntaxError")result="数据格式错误";return null;}
        finally {clearTimeout(idle);clearTimeout(limit);window.itiLoad?.log("manifest",started,ctrl.signal.aborted?"超时":result);}
      })();
      return {promise,abort};
    }
    window.itiReadColdManifest=readColdManifest;
    function preload(file, timeout) {
      if (!pending.has(file)) pending.set(file, download(file, 0, timeout || 15000));
    }
    var order = ["vendor", "core", "app"];
    if(window.__itiFastHubRoute) preload(bundle("fast"), 7000);
    else order.forEach(function (name) { preload(bundle(name)); });
    window.itiBoot = { pending: pending, order: order, download: download, preload: preload, bundle: bundle };

    // 访问记录仅用于决定是否预取。是否需要更新始终由本地数据库与云端指纹决定。
    if (window.__itiVideoToolOnly || window.__itiFastHubRoute) return; // Hub routes never compete with question-bank downloads before the first screen.
    try { if (localStorage.getItem("local_stats")) return; } catch (_) {}
    var manifest = document.createElement("link");
    manifest.rel = "preload";
    manifest.as = "fetch";
    manifest.href = "/data/manifest.json";
    manifest.crossOrigin = "anonymous";
    document.head.appendChild(manifest);
  })();

  (function () {
    var V = window.PAGE_VER;
    var { pending, order, download, preload, bundle } = window.itiBoot;
    delete window.itiBoot;
    var files = {
      vendor: ["vendor/dexie.min.js", "vendor/purify.min.js", "vendor/marked.min.js", "vendor/fuse.min.js"],
      core: ["js/utils.js", "js/turnstile.js", "js/db.js", "js/auth.js", "js/search.js", "js/aiprompts.js",
        "js/api.js", "js/services.js", "js/roadmap.js", "js/cloud.js", "js/backup.js"],
      app: ["js/theme.js", "js/update-manager.js", "js/daily-quote.js", "js/docs-loader.js", "js/sharecard.js", "js/learning-data.js", "js/cleanaway.js", "js/qingjian.js", "js/html-runner.js", "js/video-ratio.js", "js/learn-hub.js", "js/hub.js", "js/mock-rubrics.js", "js/mock-depth.js", "js/app.js"]
    };
    var status = document.getElementById("boot-status");
    var skip = document.getElementById("boot-skip");
    var retry = document.createElement("button");
    retry.id = "boot-script-retry";
    retry.type = "button";
    retry.className = "btn btn-primary";
    retry.textContent = "重新加载";
    retry.hidden = true;
    retry.style.display = "none";
    retry.style.marginTop = "16px";
    skip.hidden = true;
    skip.insertAdjacentElement("afterend", retry);
    status.setAttribute("role", "status");

    async function load(file, attempt, timeout) {
      var request = pending.get(file) || download(file, attempt, timeout);
      pending.delete(file);
      var source = await request;
      if (!source) return false;
      var script = document.createElement("script");
      script.textContent = source + "\n//# sourceURL=/" + file;
      document.head.appendChild(script);
      script.remove();
      return true;
    }

    var stage = 0, offset = 0, active = false, timer, rounds = 0, fastAttempted = false;
    var labels = ["基础组件", "题库服务", "应用功能"];
    function describe(text) {
      status.textContent = text;
      const currentBank=document.querySelector("#fast-bank-status [data-bank-stage]");
      if(currentBank&&window.__ITI_FAST_HUB__?.page==="interview")currentBank.textContent=text+"（面试入口可直接使用）";
      // 应用接手时从 8% 继续，避免进度倒退。
      var pct = Math.round((stage + offset / files[order[stage]].length) * 8 / order.length);
      document.getElementById("boot-pct").textContent = "组件 " + Math.min(stage + 1, order.length) + "/" + order.length;
      var fill = document.getElementById("boot-bar-fill");
      fill.style.width = pct + "%";
      fill.dataset.v = pct;
    }
    function showRetry(visible) {
      var notice = document.getElementById("fast-bank-status");
      if (window.__ITI_FAST_HUB__ && notice) {
        document.documentElement.classList.add("boot-skip");
        notice.hidden = !visible && window.__ITI_FAST_HUB__?.page !== "interview";
        if (visible){notice.querySelector("[data-bank-watchdog]")?.remove();if(retry.parentNode!==notice)notice.appendChild(retry);}
      } else if (visible) document.documentElement.classList.remove("boot-skip");
      retry.hidden = !visible;
      retry.style.display = visible ? "" : "none";
    }
    async function start() {
      if (active || stage === order.length) return;
      clearTimeout(timer);
      showRetry(false);
      active = true;
      try {
        if (window.__itiFastHubRoute && !fastAttempted) {
          fastAttempted = true;
          status.textContent = "正在准备可用页面…";
          document.getElementById("boot-pct").textContent = "准备页面";
          // Tool routes can run without the bank. Retry only their verified
          // entry script, preserving the requested tool, mode and query.
          const tools=window.__itiFastHubRoute.page==="tools";
          const fastOK=await load(bundle("fast"), rounds, rounds?20000:7000);
          if(!fastOK&&tools){
            fastAttempted=false;
            status.textContent=navigator.onLine===false?"已离线，联网后自动继续":"工具加载中断，稍后自动重试";
            showRetry(true);
            rounds++;
            if(navigator.onLine!==false)timer=setTimeout(start,Math.min(30000,3000*2**Math.min(4,rounds-1)));
            return;
          }
          if(!fastOK&&(document.documentElement.classList.contains("iti-shell-home")||window.__itiFastHubRoute?.page==="docs")){
            fastAttempted=false;document.documentElement.classList.add("boot-skip");
            document.getElementById("iti-static-status")?.removeAttribute("hidden");
            if(navigator.onLine!==false)timer=setTimeout(start,Math.min(30000,4000*Math.pow(2,rounds++)));
            return;
          }
          // A mounted lightweight UI owns the document regardless of update-manager
          // network conditions. Never fall through into the full application to
          // repair this optional background controller.
          if(window.__ITI_FAST_HUB__?.page==="updates"||window.__ITI_PUBLIC_LIGHT_SHELL__||window.__ITI_LIGHT_TOOL_SHELL__){
            stage=order.length;window.removeEventListener("online",start);retry.remove();
            window.__ITI_APP_NAV_READY__=true;document.getElementById("iti-static-status")?.setAttribute("hidden","");
            let loading=false,attempts=0,managerTimer=0;
            async function startManager(){
              if(loading||window.ITIUpdate)return; // Offline first attempt may succeed from the verified local SW cache.
              loading=true;clearTimeout(managerTimer);
              try{if(await load("js/update-manager.js",attempts,7000)&&window.ITIUpdate){
                window.removeEventListener("online",startManager);window.dispatchEvent(new Event("iti:boot-loaded"));
                const ready=window.__ITI_FAST_HUB__?.page==="updates"?window.__ITI_UPDATES_READY__:window.__ITI_LIGHT_READY__;
                if(await ready)window.dispatchEvent(new Event("iti:app-ready"));return;
              }}finally{loading=false;}
              attempts++;if(navigator.onLine!==false)managerTimer=setTimeout(startManager,Math.min(60000,4000*Math.pow(2,Math.min(attempts-1,4))));
            }
            window.addEventListener("online",startManager);
            if(window.requestIdleCallback)requestIdleCallback(startManager,{timeout:1200});else setTimeout(startManager,500);
            return;
          }
          // Paint and permit navigation before the larger bundles compete for bandwidth.
          if (window.__ITI_FAST_HUB__) {
            await new Promise(function(resolve){var timer=setTimeout(resolve,150);requestAnimationFrame(function(){clearTimeout(timer);setTimeout(resolve,0);});});
          }
          order.forEach(function(name){preload(bundle(name));});
          // A known empty-origin bank can download its metadata concurrently with
          // full application scripts, but never on ordinary home/tools/learn pages.
          // Existing DBs and editors retain their original local-first sync path.
          if(window.__ITI_FAST_HUB__?.page==="interview"&&navigator.onLine!==false&&
             !navigator.connection?.saveData&&!/^(?:slow-2g|2g)$/.test(navigator.connection?.effectiveType||"")&&
             typeof window.indexedDB?.databases==="function"){
            try{
              window.indexedDB.databases().then(dbs=>{
                if(window.__ITI_FAST_HUB__?.page!=="interview"||window.App||
                   dbs.some(d=>d.name==="it_interview_hub"))return;
                if(!window.__itiColdManifest)window.__itiColdManifest=window.itiReadColdManifest();
              }).catch(()=>{});
            }catch(_){}
          }
        }
        while (stage < order.length) {
          var name = order[stage], list = files[name];
          var ok = false;
          if (!offset) {
            describe("正在加载" + labels[stage] + "…");
            ok = await load(bundle(name), 0, 15000);
            if (!ok && navigator.onLine !== false) {
              describe("正在重试" + labels[stage] + "…");
              ok = await load(bundle(name), rounds + 1, 20000);
            }
          }
          if (!ok && navigator.onLine !== false) {
            describe("正在恢复" + labels[stage] + "…");
            if (!offset && !rounds) list.forEach(function(file){preload(file);});
            while (offset < list.length) {
              if (!await load(list[offset], rounds, 20000)) break;
              offset++;
            }
            ok = offset === list.length;
          }
          if (!ok) {
            console.warn("[boot]", V, name, offset, navigator.onLine);
            describe(navigator.onLine === false ? "网络已断开，联网后自动继续" : labels[stage] + "加载中断，稍后自动重试");
            showRetry(true);
            if (navigator.onLine !== false) timer = setTimeout(start, Math.min(30000, 3000 * Math.pow(2, rounds)));
            rounds++;
            return;
          }
          stage++;
          offset = rounds = 0;
        }
        window.removeEventListener("online", start);
        retry.remove();
        const bankNotice=document.getElementById("fast-bank-status");
        if(window.__ITI_FAST_HUB__?.page==="interview"){
          const label=bankNotice?.querySelector("[data-bank-stage]");
          if(label)label.textContent="应用组件已加载，正在读取题库与本机进度…";
        }else bankNotice?.remove();
        skip.hidden = false;
        startExtra();
        window.dispatchEvent(new Event("iti:boot-loaded"));
      } finally { active = false; }
    }
    retry.onclick = start;
    window.addEventListener("online", start);
    start();

    function startExtra() {
      try { performance.mark("boot:scripts-loaded"); } catch (e) {}
      var extra, retryTimer, attempts = 0;
      function loadDeferred() {
        if (extra) return extra;
        clearTimeout(retryTimer);
        extra = (async function () {
          if (await load(bundle("extra"), attempts++, 12000) && window.Account) {
            window.__extraReady = true;
            if (window.App && window.App.deferredReady) window.App.deferredReady();
            return true;
          }
          extra = null;
          window.__extraReady = false;
          if (attempts < 5 && navigator.onLine !== false) {
            retryTimer = setTimeout(loadDeferred, 1000 * Math.pow(2, attempts - 1));
          }
          return false;
        })();
        return extra;
      }
      window.__itiLoadExtra = loadDeferred;
      if (window.__itiVideoToolOnly||window.__ITI_TOOL_ONLY_BOOT__) return;
      window.addEventListener("online", function () { if (!window.__extraReady) loadDeferred(); });
      function scheduleExtra(){
        if ("requestIdleCallback" in window) requestIdleCallback(loadDeferred,{timeout:2200});
        else setTimeout(loadDeferred,1800);
      }
      let anonymousInterview=false;
      try{anonymousInterview=window.__ITI_FAST_HUB__?.page==="interview"&&!localStorage.getItem("acc_token")&&!localStorage.getItem("gh_publish_token");}catch(_){}
      // Extra is not required to render the public bank; keep explicit deferred
      // module entry available, but don't compete for the cold visitor's bandwidth.
      if(anonymousInterview)window.addEventListener("iti:app-ready",scheduleExtra,{once:true});else scheduleExtra();
    }
  })();
