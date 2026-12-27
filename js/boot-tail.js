/* Independent install/update visibility and explicit recovery controls. */
    (function () {
      if (!window.matchMedia || window.matchMedia("(display-mode: standalone)").matches) return;
      try { if (localStorage.getItem("iti_pwa_install_dismissed") === "1") return; } catch (e) {}
      var prompt = null, restoreInstallFocus = false;
      function isHome() {
        var h=location.hash||"", p=location.pathname.replace(/\/$/,"")||"/";
        return (p==="/"||p==="/index.html")&&(h===""||h==="#/")&&(!document.body.dataset.page||document.body.dataset.page==="portal")&&!(new URLSearchParams(location.search).has("view"));
      }
      function updateVisible(){return !!document.getElementById("iti-update-panel");}
      function mountPill() {
        if (!prompt || !isHome() || updateVisible() || document.getElementById("pwa-install-pill")) return;
        try { if (localStorage.getItem("iti_pwa_install_dismissed") === "1") return; } catch (e) {}
        if(!document.getElementById("iti-pwa-style")){const s=document.createElement("style");s.id="iti-pwa-style";s.textContent=`#pwa-install-pill{position:fixed;right:16px;bottom:64px;z-index:850;display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;background:#2563EB;color:#fff;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.24);font-family:inherit;border:none;line-height:1;max-width:calc(100vw - 24px)}
    #pwa-install-pill:focus-visible{outline:2px solid #93c5fd;outline-offset:2px}
    #pwa-install-pill .pwa-x{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.2);font-size:14px;line-height:1;margin-left:2px}
    @media (max-width:640px){#pwa-install-pill{right:12px;bottom:calc(68px + env(safe-area-inset-bottom,0px));font-size:12px;padding:9px 12px}}`;document.head.appendChild(s);}
        var pill = document.createElement("button");
        pill.id = "pwa-install-pill";
        pill.type = "button";
        pill.setAttribute("aria-label", "安装到主屏幕，离线继续刷题；点 × 可关闭提示");
        pill.title = "将 IT智汇 安装到主屏幕";
        pill.innerHTML = '<span>安装应用</span><span class="pwa-x" aria-hidden="true">×</span>';
        pill.addEventListener("click", function (event) {
          if (event.target && event.target.classList && event.target.classList.contains("pwa-x")) {
            try { localStorage.setItem("iti_pwa_install_dismissed", "1"); } catch (e) {}
            pill.remove();
            return;
          }
          if (!prompt) return;
          document.body.dataset.itiInstallPending="true";
          try{prompt.prompt();}catch(_){delete document.body.dataset.itiInstallPending;return;}
          prompt.userChoice.then(function () { prompt = null; pill.remove(); }).catch(function () {}).finally(function(){delete document.body.dataset.itiInstallPending;});
        });
        document.body.appendChild(pill);
        if(restoreInstallFocus){restoreInstallFocus=false;pill.focus();}
      }
      function syncPill() {
        var pill = document.getElementById("pwa-install-pill");
        if (!isHome() || updateVisible()) {
          if(pill){
            if(document.activeElement===pill && updateVisible()){
              restoreInstallFocus=true;document.querySelector("#iti-update-panel button")?.focus();
            }
            pill.remove();
          }
          return;
        }
        mountPill();
      }
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault();
        prompt = e;
        mountPill();
      });
      window.addEventListener("hashchange", syncPill);
      window.addEventListener("popstate", syncPill);
      window.addEventListener("iti:update-visibility", syncPill);
      window.addEventListener("appinstalled", function(){prompt=null;document.getElementById("pwa-install-pill")?.remove();});
      if(window.MutationObserver)new MutationObserver(syncPill).observe(document.body,{attributes:true,attributeFilter:["data-page"]});
    })();

    /* 2026-10-24：普通窗口加载异常时的自助修复入口（只清 SW/Cache，不清 IndexedDB）。
       打开 /?resetCache=1 会注销 Service Worker、清空同源 CacheStorage，再带新版本参数重开。 */
    (function () {
      try {
        if (!/[?&]resetCache=1/.test(location.search)) return;
        var jobs = [];
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
        }
        if (window.caches && caches.keys) {
          jobs.push(caches.keys().then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); }));
        }
        Promise.all(jobs).then(function () {
          var u = new URL(location.href);
          u.searchParams.delete("resetCache");
          u.searchParams.set("v", String(Date.now()));
          location.replace(u.toString());
        }).catch(function () { location.reload(); });
      } catch (_) {}
    })();
    /* 悬停/触摸/聚焦「技术教程」时预取教程数据；点开指南时提前催 extra，减少点击后的等待。
       （首页不再空闲自动预热教程，这里是唯一的提前加载入口） */
    function itiPrefetch(e) {
      var a = e.target && e.target.closest && e.target.closest('a[href="/docs"]');
      if (a && window.DocsLoader && window.DocsLoader.load) { try { window.DocsLoader.load(); } catch (_) {} }
      var h = e.target && e.target.closest && e.target.closest('a[href="/help"]');
      if (h && typeof window.pageHelp !== "function" && window.__itiLoadExtra) { try { window.__itiLoadExtra(); } catch (_) {} }
    }
    document.addEventListener("pointerover", itiPrefetch, { passive: true });
    document.addEventListener("touchstart", itiPrefetch, { passive: true });
    document.addEventListener("focusin", itiPrefetch);
