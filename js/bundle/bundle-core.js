/* =========================================================================
 *  js/bundle/bundle-core.js  —— **自动生成，请勿直接编辑**
 * =========================================================================
 *  由 tools/bundle-js.py 按依赖顺序拼接以下 12 个文件（基础设施：工具 / 数据库 / 服务 / 云端）：
 *    · js/utils.js
 *    · js/turnstile.js
 *    · js/db.js
 *    · js/auth.js
 *    · js/search.js
 *    · js/aiprompts.js
 *    · js/api.js
 *    · js/quality-fence-v2.js
 *    · js/services.js
 *    · js/roadmap.js
 *    · js/cloud.js
 *    · js/backup.js

 *
 *  为什么合并：实测 Cloudflare 到中国大陆链路约一半请求会卡死，请求数直接决定
 *  首屏能否加载成功（27 个文件全成功概率约 2.7%，4 个约 88%，详见脚本注释）。
 *
 *  ⚠️ 修改上述任一源文件后，必须重跑：python tools/bundle-js.py --write
 * ========================================================================= */

;/* ===== >> js/utils.js ===== */
/* =========================================================================
 *  utils.js  —  通用工具与 UI 基础组件（图标 / Toast / Modal）
 * ========================================================================= */
(function () {
  "use strict";
  const U = {};

  /* ---------- 图标（内联 SVG，stroke 用 currentColor） ---------- */
  /* width/height 属性直接写在 svg 上：无 CSS 或 CSS 异常时也不会撑满容器渲染成巨型图形（比纯 CSS 兜底更彻底），
     实际尺寸仍由 CSS .btn .ic 等规则覆盖，此处仅为默认保底值 */
  const P = 'width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  U.ICONS = {
    search: `<svg class="ic" viewBox="0 0 24 24" ${P}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
    home: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>`,
    bookmark: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M6 4h12v16l-6-4-6 4z"/></svg>`,
    bookmarkFill: `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>`,
    history: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 4v4h4"/><path d="M12 8v4l3 2"/></svg>`,
    dice: `<svg class="ic" viewBox="0 0 24 24" ${P}><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.3" cy="8.3" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.7" cy="15.7" r="1.5" fill="currentColor" stroke="none"/></svg>`,
    grid: `<svg class="ic" viewBox="0 0 24 24" ${P}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    briefcase: `<svg class="ic" viewBox="0 0 24 24" ${P}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>`,
    user: `<svg class="ic" viewBox="0 0 24 24" ${P}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
    shield: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/></svg>`,
    sun: `<svg class="ic" viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    moon: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
    monitor: `<svg class="ic" viewBox="0 0 24 24" ${P}><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>`,
    menu: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
    plus: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 5v14M5 12h14"/></svg>`,
    edit: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
    trash: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>`,
    copy: `<svg class="ic" viewBox="0 0 24 24" ${P}><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>`,
    download: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>`,
    upload: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 3h14"/></svg>`,
    chevronRight: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="m9 6 6 6-6 6"/></svg>`,
    chevronDown: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="m6 9 6 6 6-6"/></svg>`,
    arrowDown: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 5v14M6 13l6 6 6-6"/></svg>`,
    x: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    eye: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
    eyeOff: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M3 3l18 18"/><path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"/><path d="M9.4 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a13 13 0 0 1-2.2 3M6.1 6.1A13 13 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 3.3-.6"/></svg>`,
    sparkles: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/></svg>`,
    check: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M20 6 9 17l-5-5"/></svg>`,
    alert: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h.01"/></svg>`,
    info: `<svg class="ic" viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`,
    layers: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>`,
    database: `<svg class="ic" viewBox="0 0 24 24" ${P}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>`,
    barChart: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>`,
    play: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M7 4v16l13-8z"/></svg>`,
    clock: `<svg class="ic" viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    star: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M12 3l2.6 5.7L21 9.6l-4.5 4.3 1.1 6.1L12 17.8 6.4 20l1.1-6.1L3 9.6l6.4-.9z"/></svg>`,
    refresh: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v4h-4"/></svg>`,
    fileText: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>`,
    /* 技术教程（翻开的书，2026-09-14 新增，供「学」版块侧栏入口使用） */
    bookOpen: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>`,
    link: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg>`,
    /* 岗位路线图（地图/路径） */
    map: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M9 3 3 5.4v15.8L9 19l6 2.2 6-2.2V3.2L15 5.4z"/><path d="M9 3v16M15 5.4v15.8"/></svg>`,
    /* 筛选（漏斗，2026-09-24 题目列表移动端折叠筛选按钮） */
    filter: `<svg class="ic" viewBox="0 0 24 24" ${P}><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>`
  };
  U.icon = function (name) { return U.ICONS[name] || ""; };

  /* 复制文本到剪贴板：优先 Clipboard API，失败降级 textarea + execCommand，返回是否成功 */
  U.copyText = async function (text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* 权限被拒或非安全上下文，继续降级 */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.top = "-9999px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e2) { return false; }
  };

  /* ---------- DOM 与字符串 ---------- */
  U.qs = (s, r) => (r || document).querySelector(s);
  U.qsa = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = function (s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  };
  U.debounce = function (fn, wait) {
    let t; return function (...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), wait); };
  };
  U.fmtDate = function (ts) {
    if (!ts) return "";
    const d = (ts instanceof Date) ? ts : new Date(ts);
    const p = n => (n < 10 ? "0" + n : "" + n);
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  };
  U.fmtSize = function (bytes) {
    if (!bytes) return "0 B";
    const u = ["B", "KB", "MB", "GB"]; let i = 0;
    while (bytes >= 1024 && i < u.length - 1) { bytes /= 1024; i++; }
    return bytes.toFixed(1) + " " + u[i];
  };
  U.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  U.stars = function (n) {
    let s = "";
    for (let i = 1; i <= 5; i++) s += i <= n ? "★" : '<span class="off">★</span>';
    return '<span class="stars">' + s + "</span>";
  };

  /* ---------- Markdown 渲染 ---------- */
  U.md = function (text) {
    if (!text) return "";
    try {
      marked.setOptions({ breaks: true, gfm: true });
      var html = marked.parse(text);
      html = window.DOMPurify ? DOMPurify.sanitize(html) : html;
      /* 表格包一层可横向滚动的容器（2026-09-19）：手机上 4 列表格会被压到窄列只有
         30~40px，「日志」这种两字词被拆成「一列一个字」，完全没法读。
         包一层 overflow-x:auto 后，表格保持自然列宽、超出部分横向滚动。
         全站 markdown 只有这一个出口，改这里即覆盖题目答案 / 教程正文 / AI 输出。
         注意顺序：先过 DOMPurify 再包，包出来的 div 是我们自己的、不含用户输入。 */
      html = html
        .replace(/<table(\s[^>]*)?>/g, '<div class="md-table-wrap"><table$1>')
        .replace(/<\/table>/g, "</table></div>");
      /* 题内图片懒加载（innerHTML 注入无法依赖浏览器原生的 loading 属性来源） */
      return html.replace(/<img /g, '<img loading="lazy" ');
    } catch (e) { return U.esc(text); }
  };
  U.highlightAll = function (root) {
    if (window.hljs) {
      U.qsa("pre code", root || document).forEach(b => { try { hljs.highlightElement(b); } catch (e) {} });
    }
    U.addCodeCopy(root);
  };
  /* ---------- 代码块一键复制：pre 右上角悬浮复制钮（幂等，随 highlightAll 自动挂载） ---------- */
  U.addCodeCopy = function (root) {
    U.qsa("pre", root || document).forEach(pre => {
      if (pre.querySelector(".code-copy")) return;
      pre.style.position = "relative";
      const btn = document.createElement("button");
      btn.className = "code-copy";
      btn.type = "button";
      btn.textContent = "复制";
      btn.onclick = async () => {
        const text = ((pre.querySelector("code") || pre).innerText || "").replace(/\n+$/, "");
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; }
        catch (e) {
          try {
            const ta = document.createElement("textarea");
            ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            ok = document.execCommand("copy"); ta.remove();
          } catch (_) {}
        }
        btn.textContent = ok ? "已复制" : "失败";
        setTimeout(() => { btn.textContent = "复制"; }, 1500);
      };
      pre.appendChild(btn);
    });
  };
  /* ---------- 图片灯箱（点击 Markdown 内容图片全屏预览） ---------- */
  U.initLightbox = function () {
    if (document.getElementById("lightbox")) return;
    const mask = document.createElement("dialog");
    mask.id = "lightbox";
    mask.className = "lightbox-mask";
    mask.setAttribute("aria-label", "图片预览");
    mask.innerHTML = '<button type="button" class="icon-btn" title="关闭预览" aria-label="关闭预览">' + U.icon("x") + '</button><img alt="图片预览" />';
    mask.addEventListener("click", () => mask.close());
    document.body.appendChild(mask);
  };
  U.openLightbox = function (src, alt) {
    U.initLightbox();
    const mask = document.getElementById("lightbox");
    if (!mask || !src) return;
    const img = mask.querySelector("img");
    img.src = src; img.alt = alt || "图片预览";
    mask.showModal();
  };

  /* ---------- Toast ----------
     opts.action = { label, onClick } → 右侧一个操作按钮（点了先关提示再回调）
     timeout = 0 → 不自动关闭（常驻，直到用户关闭或点了操作按钮） */
  U.toast = function (msg, type, timeout, opts) {
    type = type || "info";
    opts = opts || {};
    const root = document.getElementById("toast-root");
    if (!root) return null;
    const ic = type === "success" ? U.icon("check") : type === "warn" ? U.icon("alert") : type === "error" ? U.icon("alert") : U.icon("info");
    const hasAct = !!(opts.action && opts.action.label);
    const el = document.createElement("div");
    el.className = "toast " + type + (hasAct ? " has-act" : "");
    el.setAttribute("role", "status");
    el.innerHTML = `<span class="t-ic">${ic}</span><span class="t-msg">${U.esc(msg)}</span>${hasAct ? `<button class="t-act" type="button">${U.esc(opts.action.label)}</button>` : ""}<span class="t-close" role="button" tabindex="0" aria-label="关闭提示">${U.icon("x")}</span>`;
    const close = () => { el.classList.add("out"); setTimeout(() => el.remove(), 250); };
    const tclose = el.querySelector(".t-close");
    tclose.onclick = close;
    tclose.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); close(); } };
    if (hasAct) {
      const btn = el.querySelector(".t-act");
      btn.onclick = () => { close(); try { opts.action.onClick && opts.action.onClick(); } catch (e) { console.warn("toast action error", e); } };
    }
    root.appendChild(el);
    if (timeout !== 0) setTimeout(close, timeout || 3000);
    return el;
  };

  /* ---------- Modal ---------- */
  U.modal = function (opts) {
    opts = opts || {};
    const root = document.getElementById("modal-root");
    const mask = document.createElement("div");
    mask.className = "modal-mask";
    const wide = opts.wide ? " wide" : "";
    mask.innerHTML = `<div class="modal${wide}" role="dialog" aria-modal="true"${opts.title ? ` aria-label="${U.esc(opts.title)}"` : ""}>
      <div class="modal-head"><h3>${U.esc(opts.title || "")}</h3><button class="icon-btn" data-close aria-label="关闭对话框">${U.icon("x")}</button></div>
      <div class="modal-body">${opts.body || ""}</div>
      ${opts.footer !== false ? '<div class="modal-foot"></div>' : ""}
    </div>`;
    root.appendChild(mask);
    /* 滚动锁：弹窗打开时锁住背景滚动（计数支持嵌套弹窗），关闭时按计数恢复 */
    U._openModals = (U._openModals || 0) + 1;
    document.body.classList.add("modal-open");
    const modalEl = mask.querySelector(".modal");
    const focusables = () => Array.prototype.filter.call(
      modalEl.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"),
      el => !el.disabled && el.offsetParent !== null
    );
    const previousFocus = document.activeElement;
    const focusFirst = () => {
      const list = focusables();
      if (list.length) try { list[0].focus(); } catch (e) {}
    };
    const trapKey = e => {
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); try { last.focus(); } catch (e2) {} }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); try { first.focus(); } catch (e2) {} }
    };
    const close = () => {
      mask.remove();
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("keydown", trapKey);
      U._openModals = Math.max(0, (U._openModals || 1) - 1);
      if (!U._openModals) document.body.classList.remove("modal-open");
      try { if (previousFocus && previousFocus.focus) previousFocus.focus(); } catch (e) {}
    };
    const onKey = e => { if (e.key === "Escape" && opts.closable !== false) close(); };
    mask.querySelector("[data-close]").onclick = () => { if (opts.closable !== false) close(); };
    mask.addEventListener("click", e => { if (e.target === mask && opts.closable !== false) close(); });
    document.addEventListener("keydown", onKey);
    document.addEventListener("keydown", trapKey);
    setTimeout(focusFirst, 0);
    return {
      el: modalEl,
      body: modalEl.querySelector(".modal-body"),
      foot: modalEl.querySelector(".modal-foot"),
      close
    };
  };
  U.confirm = function (message, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const m = U.modal({ title: opts.title || "确认操作", closable: true });
      m.body.innerHTML = `<p style="margin:0">${U.esc(message)}</p>${opts.note ? `<div class="note">${U.esc(opts.note)}</div>` : ""}`;
      const ok = document.createElement("button");
      ok.className = "btn " + (opts.danger ? "btn-danger" : "btn-primary");
      ok.textContent = opts.okText || "确定";
      const cancel = document.createElement("button");
      cancel.className = "btn"; cancel.textContent = opts.cancelText || "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      cancel.onclick = () => { m.close(); resolve(false); };
      ok.onclick = () => { m.close(); resolve(true); };
    });
  };
  U.prompt = function (message, def) {
    return new Promise(resolve => {
      const m = U.modal({ title: message, closable: true });
      m.body.innerHTML = `<input type="text" id="prompt-input" value="${U.esc(def || "")}" />`;
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "确定";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      const input = m.body.querySelector("#prompt-input");
      setTimeout(() => input.focus(), 50);
      const done = v => { m.close(); resolve(v); };
      ok.onclick = () => done(input.value.trim());
      cancel.onclick = () => done(null);
      input.onkeydown = e => { if (e.key === "Enter") done(input.value.trim()); };
    });
  };

  /* 数字滚动动画 */
  U.rollNumber = function (el, target, dur) {
    dur = dur || 1200; const start = performance.now(); const from = 0;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(from + (target - from) * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(step); else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  };

  U.download = function (filename, content, mime) {
    const blob = (content instanceof Blob) ? content : new Blob([content], { type: mime || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* ---- 第三方大库按需加载（echarts / xlsx 首屏不再全量下载） ----
     鲁棒性：失败自动重试（每次加 ?_t= 时间戳破 Service Worker / HTTP 缓存）+ CDN 兜底，
     确保即便本地 vendor 被拦截或 SW 缓存了损坏响应，全景图也能恢复。 */
  const _scriptCache = {};
  const _scriptRetries = {};          // 每个 name 已重试次数
  const RETRY_LIMIT = 3;              // 单 URL 重试上限（含首次）
  const RETRY_DELAY_MS = 400;         // 重试退避基数
  /* 全局 CDN 兜底（jsdelivr 同步命中 GitHub，1MB 大库也能稳定加载） */
  const FALLBACKS = {
    echarts: [
      "/vendor/echarts.min.js",
      "https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"
    ],
    xlsx: [
      "/vendor/xlsx.full.min.js",
      "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"
    ]
  };
  function _tryLoad(name, url, attempt) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      /* ?_t= 时间戳仅破缓存，对 Vite/相对路径无副作用；外链 CDN 自带 ?v= 不再加 */
      const logical=url.split("?")[0];
      const hashed=logical.startsWith("/")&&window.ITI_RELEASE?.assets[logical]&&window.itiAsset;
      s.src = hashed?window.itiAsset(logical)+(attempt?"&r="+attempt:""):url + (url.indexOf("?") >= 0 ? "&" : "?") + "_t=" + Date.now() + "_" + attempt;
      if(hashed){const h=window.ITI_RELEASE.assets[logical].sha256;s.integrity="sha256-"+btoa(String.fromCharCode(...h.match(/../g).map(x=>parseInt(x,16))));}
      s.async = true;
      if(name==="ITIHomeData")s.fetchPriority="low";
      s.crossOrigin = "anonymous";
      s.onload = () => { if (window[name]) resolve(window[name]); else reject(new Error("loaded but " + name + " 未挂载到 window")); };
      s.onerror = () => reject(new Error("脚本加载失败：" + name + " @ " + url));
      document.head.appendChild(s);
    });
  }
  U.loadScript = function (name, url) {
    if (window[name]) return Promise.resolve(window[name]);
    if (_scriptCache[name]) return _scriptCache[name];
    const candidates = FALLBACKS[name] ? FALLBACKS[name].slice() : [url];
    if (url && candidates.indexOf(url) < 0) candidates.unshift(url);
    _scriptCache[name] = (async () => {
      let lastErr;
      for (const u of candidates) {
        _scriptRetries[name] = 0;
        for (let i = 0; i < RETRY_LIMIT; i++) {
          _scriptRetries[name] = i + 1;
          try {
            const v = await _tryLoad(name, u, i + 1);
            if (window[name]) return v;
          } catch (e) { lastErr = e; }
          /* 退避后重试：400 / 800 / 1200ms */
          if (i < RETRY_LIMIT - 1) await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (i + 1)));
        }
      }
      delete _scriptCache[name];
      throw lastErr || new Error("脚本加载失败：" + name);
    })();
    return _scriptCache[name];
  };
  U.CONFETTI_URL = "/vendor/canvas-confetti.min.js";
  U.ECHARTS_URL = "/vendor/echarts.min.js";
  U.XLSX_URL = "/vendor/xlsx.full.min.js";
  /* 暴露给用户/调试：当前累计重试次数，0 表示首次 */
  U.loadRetries = name => _scriptRetries[name] || 0;
  /* 手动作废某个 name 的脚本缓存，让下次 U.loadScript(name) 走网络重抓（含新的 ?_t= 破缓存） */
  U.invalidateCache = function (name) { delete _scriptCache[name]; delete _scriptRetries[name]; };

  /* ---- 能力探测：设备是否具备「能悬浮的指针」（鼠标 / 触控板）----
   * 触屏手机 / 平板返回 false。用于**只在桌面上才有意义的提示**：
   *   ① 键盘快捷键文案（手机上没实体键盘，纯噪音）；
   *   ② hover 气泡（触屏的 :hover 会「粘住」→ 气泡一直挂在按钮上不消失）。
   * 探测不到（老浏览器 / 无 matchMedia）时**按桌面处理**——宁可多显示，也不要误藏掉桌面提示。 */
  U.canHover = function () {
    try {
      return !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    } catch (e) { return true; }
  };

  /* ---- Tooltip 浮层（JavaScript 控制，支持多行 / 动态更新 / 自动跟随） ---- */
  let _tooltipEl = null;
  let _tooltipTarget = null;
  let _tooltipTimer = null;
  U.tooltip = function (el, text, opts) {
    opts = opts || {};
    const multiline = !!opts.multiline;
    const dir = opts.dir || "top";
    if (!el) return;
    /* 给元素加 data-tooltip 属性（CSS :hover 也生效），同时用 JS 控制动态内容 */
    el.setAttribute("data-tooltip", multiline ? "" : text);
    el.setAttribute("data-tooltip-multiline", multiline ? "1" : "");
    if (dir === "bottom") el.classList.add("tip-bottom");
    else el.classList.remove("tip-bottom");
    /* JS 兜底：支持鼠标进入时更新文案（如动态计数） */
    el.addEventListener("mouseenter", () => {
      clearTimeout(_tooltipTimer);
      _tooltipTimer = setTimeout(() => _showTooltip(el, text, opts), 200);
    });
    el.addEventListener("mouseleave", () => { clearTimeout(_tooltipTimer); _hideTooltip(); });
  };
  U.updateTooltip = function (el, newText) {
    if (!el) return;
    el.setAttribute("data-tooltip", newText);
  };
  function _showTooltip(el, text, opts) {
    _hideTooltip();
    const t = document.createElement("div");
    t.className = "js-tooltip";
    t.style.cssText = `position:fixed;z-index:9999;background:var(--bg-elevated);color:var(--text);border:1px solid var(--border);border-radius:6px;padding:4px 9px;font-size:12px;line-height:1.4;white-space:${opts.multiline ? "normal" : "nowrap"};max-width:${opts.multiline ? "220px" : "none"};pointer-events:none;box-shadow:var(--shadow-sm);opacity:0;transition:opacity .15s;`;
    t.textContent = text;
    document.body.appendChild(t);
    const rect = el.getBoundingClientRect();
    const isBottom = opts.dir === "bottom";
    const top = isBottom ? (rect.bottom + 6) : (rect.top - 6 - t.offsetHeight);
    const left = Math.min(Math.max(rect.left + rect.width / 2 - t.offsetWidth / 2, 4), window.innerWidth - t.offsetWidth - 4);
    t.style.top = top + "px"; t.style.left = left + "px";
    requestAnimationFrame(() => { t.style.opacity = "1"; });
    _tooltipEl = t; _tooltipTarget = el;
    const hide = () => { clearTimeout(_tooltipTimer); _hideTooltip(); };
    el.addEventListener("mouseleave", hide, { once: true });
  }
  function _hideTooltip() {
    if (_tooltipEl) { _tooltipEl.remove(); _tooltipEl = null; _tooltipTarget = null; }
  }

  window.U = U;
})();

;/* ===== << js/utils.js ===== */

;/* ===== >> js/turnstile.js ===== */
/* =========================================================================
 *  turnstile.js — Cloudflare Turnstile 人机验证（前端挂载层，开关式）
 * =========================================================================
 *  和后端 cloudflare/worker.js 的 verifyTurnstile() 是一对：
 *    未配置 => 两边都整段跳过，行为与旧版一模一样；配置了才真正启用。
 *
 *  三条设计取舍（都是踩过/想过才这么定的）：
 *   1) 提交时才执行（execution:"execute"），不在页面加载时就换 token。
 *      投稿表单可能写了十几分钟，若挂载时就换取 token，提交时早超过
 *      Turnstile 的 300 秒有效期，用户会看到「人机验证未通过」这种
 *      完全看不懂、也无从自救的报错。
 *   2) appearance:"interaction-only" —— 不需要人工点选时组件完全隐形，
 *      表单观感与以前一致；真要人工确认时才浮出来。
 *   3) 失败一律不阻塞表单：拿不到 token 时把原因交回调用方，由调用方
 *      给出人话提示；后端仍会 403，属于双保险。
 *
 *  主题：站内是 html[data-theme] 自管主题（不跟随系统），所以这里读
 *  站点当前主题传给 widget，而不是用 "auto"。
 * ========================================================================= */
(function () {
  "use strict";
  const TS = {};

  /* sitekey 是公开值（会出现在前端源码里），必须与 Cloudflare 面板里
     那个 widget 的 Site Key 一致；改动它等于换 widget。
     secret 绝不能出现在前端，它只存在于 Worker 的环境变量 TURNSTILE_SECRET。 */
  const SITEKEY = "0x4AAAAAAE__jtzqP599LSsj";

  /* 可选远程覆盖：api-endpoints.json 里若写了 turnstileSiteKey，就用它。
     纯 best-effort —— 读不到/格式不对一律退回内置常量，避免「配置拉取失败
     导致登录入口整体不可用」这种本末倒置的故障。 */
  function remoteSitekey() {
    try {
      const raw = localStorage.getItem("stats_api_cfg");
      if (!raw) return "";
      const o = JSON.parse(raw);
      const k = o && o.turnstileSiteKey;
      return (typeof k === "string" && /^[0-9a-zA-Z_-]{10,}$/.test(k.trim())) ? k.trim() : "";
    } catch (e) { return ""; }
  }

  TS.status = "idle";              /* idle | loading | ready | failed */

  TS.sitekey = function () { return remoteSitekey() || SITEKEY; };
  TS.enabled = function () { return !!TS.sitekey(); };

  /* ---------- 单例加载 api.js ---------- */
  let loadP = null;
  function load() {
    if (window.turnstile && window.turnstile.render) { TS.status = "ready"; return Promise.resolve(true); }
    if (loadP) return loadP;
    TS.status = "loading";
    loadP = new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsOnload";
      s.async = true;
      s.defer = true;
      const timer = setTimeout(function () { TS.status = "failed"; reject(new Error("timeout")); }, 12000);
      window.__tsOnload = function () { clearTimeout(timer); TS.status = "ready"; resolve(true); };
      s.onerror = function () { clearTimeout(timer); TS.status = "failed"; reject(new Error("network")); };
      document.head.appendChild(s);
    });
    /* 失败后放开单例，允许用户再点一次提交时重试（网络抖动常常只差一次） */
    loadP.catch(function () { loadP = null; });
    return loadP;
  }

  /* ---------- 挂载 ---------- */
  /* 把 widget 渲染进 el；未启用/挂了都返回 null，调用方据 TS.status 提示。 */
  TS.mount = function (el) {
    if (!el || !TS.enabled()) return Promise.resolve(null);
    return load().then(function () {
      if (el.__tsWid != null) {
        try { turnstile.reset(el.__tsWid); } catch (e) {}
        return el.__tsWid;
      }
      el.__tsTok = "";
      const theme = (document.documentElement.getAttribute("data-theme") === "dark") ? "dark" : "light";
      const wid = turnstile.render(el, {
        sitekey: TS.sitekey(),
        execution: "execute",
        appearance: "interaction-only",
        theme: theme,
        "refresh-expired": "auto",
        "refresh-timeout": "auto",
        callback: function (t) { el.__tsTok = t || ""; settle(el, el.__tsTok); },
        "error-callback": function () { settle(el, ""); },
        "timeout-callback": function () { settle(el, ""); }
      });
      el.__tsWid = wid;
      return wid;
    }).catch(function () { return null; });
  };

  /* 等待中的调用方（一次只有一个：用户点一次提交等一次） */
  function settle(el, token) {
    el.__tsTok = token || "";
    const f = el.__tsWait;
    el.__tsWait = null;
    if (f) f(el.__tsTok);
  }

  /* ---------- 取 token（点提交时调） ----------
     已有令牌直接复用；否则执行挑战并等回调。超时/出错返回 ""。 */
  TS.token = function (el, ms) {
    if (!el || el.__tsWid == null) return Promise.resolve("");
    let cur = "";
    try { cur = turnstile.getResponse(el.__tsWid) || ""; } catch (e) { cur = ""; }
    if (cur) return Promise.resolve(cur);
    el.__tsTok = "";
    return new Promise(function (resolve) {
      let done = false;
      const fin = function (v) {
        if (done) return;
        done = true;
        el.__tsWait = null;
        resolve(v || "");
      };
      el.__tsWait = fin;
      setTimeout(function () { fin(""); }, ms || 25000);
      try { turnstile.execute(el.__tsWid); }
      catch (e) { fin(""); }
    });
  };

  /* ---------- 复位（一次提交后必须调） ----------
     Turnstile 令牌是一次性的：提交过一次（哪怕服务端判失败）后再拿旧令牌
     去验必然报 timeout-or-duplicate，所以失败后要 reset 才能重新挑战。 */
  TS.reset = function (el) {
    if (!el || el.__tsWid == null) return;
    el.__tsTok = "";
    el.__tsWait = null;
    try { turnstile.reset(el.__tsWid); } catch (e) {}
  };

  /* ---------- 给人看的提示文案 ---------- */
  TS.statusText = function () {
    if (TS.status === "failed") {
      return "人机验证组件加载失败（多为网络拦截 challenges.cloudflare.com）。请刷新页面重试，或换个网络。";
    }
    return "人机验证未通过。若上方刚刚出现过确认框，请先点掉它，再点一次提交。";
  };

  window.TS = TS;
})();

;/* ===== << js/turnstile.js ===== */

;/* ===== >> js/db.js ===== */
/* =========================================================================
 *  db.js  —  Dexie/IndexedDB 封装 + 初始数据写入
 * ========================================================================= */
(function () {
  "use strict";

  if (typeof Dexie === "undefined") {
    console.error("Dexie 未加载");
  }
  const db = new Dexie("it_interview_hub");
  db.version(1).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key"
  });
  db.version(2).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt"
  });

  /* v3：每日打卡表（今日5题完成记录），随个人数据云同步，换设备不丢 */
  db.version(3).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt",
    dailyDone: "++id, day"
  });

  /* v4：个人题目批注不随题库快照发布，也不会改动 questions 表本身。 */
  db.version(4).stores({
    categories: "++id, parentId, name, depth, status",
    positions: "++id, name, stage",
    positionSkills: "++id, positionId, categoryId, techName",
    questions: "++id, categoryId, difficulty, type, status, source, aiScore, createdAt, updatedAt, title",
    questionVersions: "++id, questionId, version",
    favorites: "++id, questionId, createdAt",
    histories: "++id, questionId, createdAt",
    aiGenerateLogs: "++id, createdAt",
    importLogs: "++id, createdAt",
    backups: "++id, createdAt",
    settings: "key",
    weakBank: "++id, questionId, createdAt",
    dailyDone: "++id, day",
    notes: "++id, questionId, updatedAt"
  });

  // 同步基线与退出后的账号缓存独立存放，不进入管理员 settings 备份。
  db.version(5).stores({ learningSync: "owner" });
  const DB = { db };

  DB.getSetting = async function (key) {
    const r = await db.settings.get(key);
    return r ? r.value : undefined;
  };
  DB.setSetting = async function (key, value) {
    await db.settings.put({ key, value });
  };
  DB.isInitialized = async function () { return !!(await DB.getSetting("initialized")); };

  /* ---------- 写入初始数据 ----------
     性能说明（2026-10-06 移动端优化）：
     原实现每写一条就 `await db.xxx.add()`，也就是**每条记录一个 IndexedDB 事务**。
     实测首次访问时这段要 3.8 秒（脚本 1.13s 全部就绪，下一个网络请求 4.93s 才出现，
     中间全是这段的等待）——而移动端 IO 更慢，是首屏「一直转圈」的主因。
     现改为「收集成数组 + bulkAdd 一次性写入」：
       · 分类/岗位/技能/题目各自一个事务，而不是几百个；
       · 用 bulkAdd 的 allKeys 选项拿回自增主键，语义与原逐条 add 完全一致
         （nameToCat 深层覆盖、nameToPos 只记首个同名 都保持不变）。
     这样既没有改变写入结果的顺序（数组顺序即原循环顺序），也没有改变任何映射。 */
  DB.seed = async function (onProgress) {
    if (await DB.isInitialized()) return false;
    const S = window.SEED;
    const nameToCat = new Map();   // 分类名 -> id（深层覆盖）
    const nameToPos = new Map();   // 岗位名 -> id
    const now = Date.now();

    /* 1) 分类树：按「同层一次性 bulkAdd」写，再递归下一层。
       必须先拿到本层所有 id 才能建子层，所以分层批量而不是全树一把写。 */
    const seedCat = async (nodes, parentId, depth) => {
      if (!nodes || !nodes.length) return;
      const recs = nodes.map((n, i) => ({
        parentId: parentId || 0,
        name: n.name,
        icon: n.icon || "📁",
        era: n.era || "",
        description: "",
        sort: i,
        depth: depth,
        status: "active"
      }));
      const keys = await db.categories.bulkAdd(recs, { allKeys: true });
      const nextLayer = [];
      nodes.forEach((n, i) => {
        nameToCat.set(n.name, keys[i]);
        if (n.children) nextLayer.push([n.children, keys[i], depth + 1]);
      });
      for (const job of nextLayer) await seedCat(job[0], job[1], job[2]);
    };
    if (onProgress) onProgress("写入技术分类…");
    await seedCat(S.categoryTree, 0, 0);

    // 2) 岗位（树中所有节点都建记录，便于引用；支持细分方向 direction）
    const flatPos = [];
    const walkPos = (nodes, stage, tag, parentName) => {
      nodes.forEach(n => {
        const isObj = typeof n === "object";
        const nm = isObj ? n.name : n;
        const dir = isObj ? (n.direction || "") : "";
        flatPos.push({ name: nm, stage, tag, category: parentName || "", direction: dir, description: "", demand: "中" });
        if (isObj && n.children) walkPos(n.children, stage, tag, nm);
      });
    };
    S.positionStages.forEach(st => walkPos(st.children, st.stage, st.tag, ""));
    if (onProgress) onProgress("写入岗位体系…");
    const seenPosKeys = new Set();
    const posRecs = [];
    for (const p of flatPos) {
      const key = (p.name || "") + "|" + (p.direction || "");
      if (seenPosKeys.has(key)) continue; // 同名且同方向只写入一次
      seenPosKeys.add(key);
      posRecs.push({
        name: p.name, stage: p.stage, tag: p.tag, category: p.category,
        direction: p.direction || "", description: p.description, demand: p.demand, sort: 0, status: "active"
      });
    }
    if (posRecs.length) {
      const posKeys = await db.positions.bulkAdd(posRecs, { allKeys: true });
      posRecs.forEach((p, i) => {
        if (!nameToPos.has(p.name)) nameToPos.set(p.name, posKeys[i]); // 首条同名岗位供技术栈关联使用
      });
    }

    // 3) 岗位技术栈（一次收集后批量写）
    if (onProgress) onProgress("写入岗位技术栈…");
    const skillRecs = [];
    for (const posName in S.positionSkills) {
      const pid = nameToPos.get(posName);
      if (pid == null) continue;
      const grp = S.positionSkills[posName];
      const collect = (list, required) => {
        for (const s of (list || [])) {
          skillRecs.push({
            positionId: pid,
            categoryId: nameToCat.get(s.tech) || null,
            techName: s.tech,
            stars: s.stars || 3,
            depth: s.depth || "了解",
            required: required
          });
        }
      };
      collect(grp.required, true);
      collect(grp.bonus, false);
    }
    if (skillRecs.length) await db.positionSkills.bulkAdd(skillRecs);

    // 4) 示例题目（一次收集后批量写）
    const resolveCat = (path) => {
      if (!path) return null;
      for (const name of path) { if (nameToCat.has(name)) return nameToCat.get(name); }
      for (const name of path.slice().reverse()) { if (nameToCat.has(name)) return nameToCat.get(name); }
      return null;
    };
    const total = S.questions.length;
    const qRecs = S.questions.map(q => {
      const posIds = (q.positionNames || []).map(n => nameToPos.get(n)).filter(x => x != null);
      return {
        categoryId: resolveCat(q.catPath),
        title: q.title,
        body: q.body,
        answer: q.answer,
        difficulty: q.difficulty,
        type: q.type,
        positionIds: posIds,
        positionNames: q.positionNames || [],
        years: q.years || "",
        tags: q.tags || [],
        source: q.source || "seed",
        aiScore: q.aiScore || 80,
        status: q.status || "published",
        views: q.views || 0,
        favorites: q.favorites || 0,
        relatedIds: [],
        remark: "",
        createdAt: now,
        updatedAt: now
      };
    });
    if (onProgress) onProgress("写入题目 0/" + total);
    if (qRecs.length) await db.questions.bulkAdd(qRecs);
    if (onProgress) onProgress("写入题目 " + total + "/" + total);

    await DB.setSetting("initialized", true);
    await DB.setSetting("seedAt", now);
    if (onProgress) onProgress("初始化完成");
    return true;
  };

  /* 恢复示例数据（追加合并，不覆盖） */
  DB.resetSeedAppend = async function () {
    const S = window.SEED;
    const nameToCat = new Map();
    (await db.categories.toArray()).forEach(c => nameToCat.set(c.name, c.id));
    const nameToPos = new Map();
    (await db.positions.toArray()).forEach(p => { if (!nameToPos.has(p.name)) nameToPos.set(p.name, p.id); });
    let added = 0;
    const resolveCat = (path) => { if (!path) return null; for (const n of path) if (nameToCat.has(n)) return nameToCat.get(n); return null; };
    for (const q of S.questions) {
      const exists = await db.questions.where("title").equals(q.title).first();
      if (exists) continue;
      const posIds = (q.positionNames || []).map(n => nameToPos.get(n)).filter(x => x != null);
      await db.questions.add({
        categoryId: resolveCat(q.catPath), title: q.title, body: q.body, answer: q.answer,
        difficulty: q.difficulty, type: q.type, positionIds: posIds, positionNames: q.positionNames || [],
        years: q.years || "", tags: q.tags || [], source: "seed", aiScore: q.aiScore || 80,
        status: "published", views: 0, favorites: 0, relatedIds: [], remark: "",
        createdAt: Date.now(), updatedAt: Date.now()
      });
      added++;
    }
    return added;
  };

  /* 迁移：清理重复岗位记录（同名岗位只保留 id 最小的一条） */
  DB.migrateDedupPositions = async function () {
    const MIGRATION_KEY = "migrated_dedup_positions_v2";
    if (await DB.getSetting(MIGRATION_KEY)) return 0;
    const all = await db.positions.toArray();
    const byKey = new Map();
    for (const p of all) {
      // 去重 key 同时看名字与细分方向：同名但方向不同的岗位视为不同岗位，保留
      const key = (p.name || "") + "|" + (p.direction || "");
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(p);
    }
    let removed = 0;
    for (const [key, list] of byKey) {
      if (list.length <= 1) continue;
      // 按 id 升序，保留第一条，删除其余（仅删除真正同名字同方向的重复）
      list.sort((a, b) => a.id - b.id);
      const dupIds = list.slice(1).map(p => p.id);
      for (const did of dupIds) {
        await db.positions.delete(did);
        await db.positionSkills.where("positionId").equals(did).delete();
        removed++;
      }
    }
    if (removed > 0) await DB.setSetting(MIGRATION_KEY, true);
    return removed;
  };

  /* 迁移：合并同名同路径的重复分类（2026-10-19）
     旧版本地库 / 种子与云端分类 id 不同，会在树里留下同名重复分支
     （典型：两个「数据库与数据存储 → 非关系型数据库 → Redis」）。
     按「父链 + 名称」分组，保留题目更多 / 被技能引用 / id 更小的一条，
     把另一条的题目与技能改挂到保留项后删除；父节点被合并时同步重定向 parentId。
     每次启动都跑（无重复时只读分类表就返回），幂等，不依赖云端。 */
  DB.migrateMergeDuplicateCategories = async function () {
    const cats = await db.categories.toArray();
    if (cats.length < 2) return 0;
    const byId = new Map(cats.map(c => [c.id, c]));
    const pathKey = (c) => {
      const parts = []; let x = c; let guard = 0;
      while (x && guard++ < 20) { parts.unshift(String(x.name || "").trim()); x = byId.get(x.parentId); }
      return parts.join("\u0000");
    };
    const groups = new Map();
    for (const c of cats) {
      const k = pathKey(c);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c);
    }
    const dupGroups = [...groups.values()].filter(g => g.length > 1);
    if (!dupGroups.length) return 0;
    const dupIds = new Set(dupGroups.flat().map(c => c.id));
    const qCnt = {}, sCnt = {};
    const qs = await db.questions.where("categoryId").anyOf([...dupIds]).toArray();
    for (const q of qs) qCnt[q.categoryId] = (qCnt[q.categoryId] || 0) + 1;
    const ss = await db.positionSkills.where("categoryId").anyOf([...dupIds]).toArray();
    for (const s of ss) sCnt[s.categoryId] = (sCnt[s.categoryId] || 0) + 1;
    let merged = 0;
    const drop2keep = new Map();
    await db.transaction("rw", [db.categories, db.questions, db.positionSkills], async () => {
      for (const group of dupGroups) {
        const rank = c => [sCnt[c.id] ? 1 : 0, qCnt[c.id] || 0, -c.id];
        const sorted = group.slice().sort((a, b) => {
          const ra = rank(a), rb = rank(b);
          for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return rb[i] - ra[i];
          return 0;
        });
        const keep = sorted[0];
        for (let i = 1; i < sorted.length; i++) drop2keep.set(sorted[i].id, keep.id);
      }
      for (const [dropId, keepId] of drop2keep) {
        await db.questions.where("categoryId").equals(dropId).modify({ categoryId: keepId });
        await db.positionSkills.where("categoryId").equals(dropId).modify({ categoryId: keepId });
        await db.categories.delete(dropId);
        merged++;
      }
      const remain = await db.categories.toArray();
      for (const c of remain) {
        const nk = drop2keep.get(c.parentId);
        if (nk != null) await db.categories.update(c.id, { parentId: nk });
      }
    });
    return merged;
  };

  /* 迁移：清理与分类同名的伪岗位（如把“腾讯云”误建成岗位）
     注意：此清理每次启动都会执行（不做一次性开关），确保任何时期误建的空岗位都能被及时清除。
     仅删除「名字与分类冲突 + 无题目 + 无技术栈」的岗位，已有关联内容的岗位不会被误删（仅在前端隐藏）。 */
  DB.migrateRemoveFakePositions = async function () {
    // 分类名同时以 IndexedDB 和当前 seed.js 的 categoryTree 为准，防止 DB 分类表过旧
    const cats = await db.categories.toArray();
    const catNameSet = new Set(cats.map(c => c.name));
    if (typeof window !== "undefined" && window.SEED && Array.isArray(window.SEED.categoryTree)) {
      const walk = (nodes) => {
        for (const n of nodes || []) {
          if (n.name) catNameSet.add(n.name);
          if (n.children) walk(n.children);
        }
      };
      walk(window.SEED.categoryTree);
    }
    const allPositions = await db.positions.toArray();

    /* 短路（2026-10-06 移动端优化）：本函数只为清理「名字与分类同名的空岗位」。
       第一步只对着岗位表和分类名集合筛候选——若一个候选都没有（正常情况就是没有），
       就不必再读 questions / positionSkills 这两张大表。
       实测 1540 题时 `db.questions.toArray()` 是启动链里最重的一次全表读，
       而本函数在**每次启动**都会跑、且刻意没有一次性开关。
       逻辑等价：岗位名不与任何分类同名时，下面的循环一个都不会命中，结果必然是 0。 */
    if (!allPositions.some(p => catNameSet.has(p.name))) return 0;

    const allQuestions = await db.questions.toArray();
    const allSkills = await db.positionSkills.toArray();

    /* 性能（2026-10-06 移动端优化）：原实现对每个岗位都做
       `allQuestions.some(q => q.positionNames.includes(p.name) || ...)`，
       即 O(岗位数 × 题数)。1540 题 / 142 岗位时约 22 万次数组比较，
       且这段在**每次启动**都跑（本函数刻意没有一次性开关）。
       改为先各扫一遍建立索引，判定降到 O(1) 查表。语义完全等价：
       原来问的是「是否存在某题引用了该岗位名/id」，现在问的是同一件事。 */
    const qPosNames = new Set();
    const qPosIds = new Set();
    for (const q of allQuestions) {
      for (const n of (q.positionNames || [])) qPosNames.add(n);
      for (const i of (q.positionIds || [])) qPosIds.add(i);
    }
    const skillPosIds = new Set();
    for (const s of allSkills) skillPosIds.add(s.positionId);
    const catNameById = new Map();
    for (const c of cats) catNameById.set(c.id, c.name);

    let removed = 0;
    for (const p of allPositions) {
      if (!catNameSet.has(p.name)) continue;                 // 名字不与分类冲突
      if (p.categoryId && catNameById.has(p.categoryId) && catNameById.get(p.categoryId) !== p.name) continue; // 已关联到其它分类
      const hasQ = qPosNames.has(p.name) || qPosIds.has(p.id);
      if (hasQ) continue;
      if (skillPosIds.has(p.id)) continue;
      await db.positions.delete(p.id);
      removed++;
    }
    return removed;
  };

  /* 迁移：为“公有云售后技术支持”预置细分方向示例岗位（大客户答疑 / 监控运维 / 售前技术咨询 / 驻场交付）
     仅针对已有该基础岗位的用户库追加方向细分，方便直接看到“一岗多向”效果；已存在同名同方向的岗位则跳过（幂等）。 */
  DB.migrateSeedDirectionExamples = async function () {
    const MIGRATION_KEY = "migrated_direction_examples_v1";
    if (await DB.getSetting(MIGRATION_KEY)) return 0;
    const baseName = "公有云售后技术支持";
    const dirs = [
      { d: "大客户答疑", tag: "售后支持", desc: "纯解答大客户的产品售后问题、工单处理与客情维护" },
      { d: "监控运维", tag: "售后支持", desc: "盯监控、告警响应、稳定性保障与故障排查" },
      { d: "售前技术咨询", tag: "售后支持", desc: "技术方案咨询、POC 支持，配合销售打单" },
      { d: "驻场交付", tag: "售后支持", desc: "驻客户现场实施交付、环境部署与培训" }
    ];
    const all = await db.positions.toArray();
    const base = all.find(p => p.name === baseName && (!p.direction || p.direction === ""));
    if (!base) { await DB.setSetting(MIGRATION_KEY, true); return 0; }
    const existKeys = new Set(
      all.filter(p => p.name === baseName && p.direction)
         .map(p => p.name + "|" + p.direction)
    );
    let added = 0;
    for (const item of dirs) {
      const key = baseName + "|" + item.d;
      if (existKeys.has(key)) continue;
      const id = await db.positions.add({
        name: baseName,
        stage: base.stage || "大数据与云计算时代",
        tag: item.tag,
        category: base.category || "",
        categoryId: base.categoryId != null ? base.categoryId : null,
        direction: item.d,
        description: item.desc,
        demand: base.demand || "中",
        sort: 0,
        status: "active"
      });
      // 复制基础岗位的技术栈，方便直接看到结构
      const skills = await db.positionSkills.where("positionId").equals(base.id).toArray();
      for (const sk of skills) {
        await db.positionSkills.add({
          positionId: id, categoryId: sk.categoryId != null ? sk.categoryId : null,
          techName: sk.techName, stars: sk.stars || 3, depth: sk.depth || "了解", required: sk.required
        });
      }
      added++;
    }
    if (added > 0) await DB.setSetting(MIGRATION_KEY, true);
    return added;
  };

  /* ---------- 个人批注（题目详情页「我的批注」） ---------- */
  DB.noteGet = async function (questionId) {
    const rows = await db.notes.where("questionId").equals(questionId).toArray();
    return rows.length ? rows[rows.length - 1] : null;
  };
  DB.noteSet = async function (questionId, text) {
    const val = (text == null ? "" : String(text));
    const rows = await db.notes.where("questionId").equals(questionId).toArray();
    if (!val.trim()) {                     // 内容清空 = 删除该题批注
      for (const r of rows) await db.notes.delete(r.id);
      return null;
    }
    const now = Date.now();
    if (rows.length) {
      const keep = rows[0];
      await db.notes.update(keep.id, { text: val, updatedAt: now });
      for (const r of rows.slice(1)) await db.notes.delete(r.id);   // 清理历史重复记录
      return { id: keep.id, questionId, text: val, updatedAt: now };
    }
    const id = await db.notes.add({ questionId, text: val, updatedAt: now });
    return { id, questionId, text: val, updatedAt: now };
  };
  DB.notesAll = async function () {        // 全部批注（按更新时间倒序）
    const all = await db.notes.toArray();
    return all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  };

  window.DB = DB;
})();

;/* ===== << js/db.js ===== */

;/* ===== >> js/auth.js ===== */
/* =========================================================================
 *  auth.js  —  管理员密码哈希（Web Crypto PBKDF2）与登录态
 * ========================================================================= */
(function () {
  "use strict";
  const A = {};

  function bufToHex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  function hexToBuf(hex) {
    const a = new Uint8Array(hex.length / 2);
    for (let i = 0; i < a.length; i++) a[i] = parseInt(hex.substr(i * 2, 2), 16);
    return a.buffer;
  }
  async function derive(password, saltHex) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: hexToBuf(saltHex), iterations: 100000, hash: "SHA-256" },
      keyMaterial, 256
    );
    return bufToHex(bits);
  }

  A.hasAdmin = async function () { return !!(await DB.getSetting("adminHash")); };

  A.setup = async function (password) {
    const salt = bufToHex(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await derive(password, salt);
    await DB.setSetting("adminHash", { salt, hash });
  };

  A.verify = async function (password) {
    const rec = await DB.getSetting("adminHash");
    if (!rec) return false;
    const hash = await derive(password, rec.salt);
    return hash === rec.hash;
  };

  A.changePassword = async function (newPassword) { return A.setup(newPassword); };

  /* 登录态用 sessionStorage（关闭网页失效）；提供持久标志可选 localStorage */
  const SKEY = "it_hub_admin";
  A.login = function () { try { sessionStorage.setItem(SKEY, "1"); } catch (e) {} };
  A.logout = function () { try { sessionStorage.removeItem(SKEY); } catch (e) {} };
  A.isAdmin = function () { try { return sessionStorage.getItem(SKEY) === "1"; } catch (e) { return false; } };

  window.Auth = A;
})();

;/* ===== << js/auth.js ===== */

;/* ===== >> js/search.js ===== */
/* =========================================================================
 *  search.js  —  Fuse 模糊搜索 + 筛选 + 排序
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  S.questionTypes = Object.freeze(["单选题", "多选题", "判断题", "填空题", "简答题", "编程题", "场景题",
    "故障排查题", "系统设计题", "开放讨论题", "计算题", "配置题", "方案设计题", "性能优化题"]);
  const typeAliases = new Map([["开放讨论", "开放讨论题"], ["开放题", "开放讨论题"], ["场景排查题", "故障排查题"]]);
  S.questionType = value => typeAliases.get(value) || value;
  const sources = new Set(["manual", "ai", "import", "submission", "seed", "principles"]);
  S.sourceGroup = value => sources.has(value) ? value : /^https?:\/\//i.test(value || "") ? "url" : "other";

  S.SYNONYMS = {
    "缓存一致性": "Redis MySQL 分布式缓存 cache",
    "缓存": "cache Redis",
    "数据库": "DB MySQL",
    "消息队列": "MQ Kafka RabbitMQ RocketMQ",
    "微服务": "Spring Cloud Dubbo",
    "容器": "Docker Kubernetes K8s",
    "部署": "DevOps CI CD",
    "前端": "Vue React 浏览器 Web",
    "后端": "Java Spring 服务端",
    "大模型": "LLM AI RAG Agent",
    "检索增强": "RAG 向量检索",
    "认证": "JWT OAuth 登录",
    "并发": "线程 锁 多线程",
    "事务": "ACID 隔离级别"
  };
  S.PINYIN = {
    "缓存": "huancun",
    "数据库": "shujuku",
    "消息队列": "xiaoxiduilie",
    "微服务": "weifuwu",
    "容器": "rongqi",
    "部署": "bushu",
    "前端": "qianduan",
    "后端": "houduan",
    "大模型": "damoxing",
    "事务": "shiwu",
    "并发": "bingfa",
    "线程": "xiancheng",
    "锁": "suo"
  };

  const groups = [
    ["k8s", "kubernetes"], ["js", "javascript"], ["ts", "typescript"],
    ["jvm", "java虚拟机", "java 虚拟机"], ["gc", "垃圾回收", "垃圾收集"],
    ["mq", "消息队列", "message queue"], ["db", "数据库", "database", "shujuku"],
    ["llm", "大语言模型", "大模型"], ["rag", "检索增强生成", "检索增强"],
    ["ci/cd", "持续集成", "持续交付"], ["ioc", "控制反转"], ["aop", "面向切面"],
    ["cas", "比较并交换"], ["jwt", "json web token"], ["rpc", "远程过程调用"],
    ["mvcc", "多版本并发控制"], ["cache", "缓存"],
    ["i2c", "i²c"], ["golang", "go"], ["heap dump", "heapdump", "堆转储", "堆快照"],
    ["提示词", "prompt"], ["幻觉", "hallucination"], ["尾斜杠", "末尾斜杠", "trailing slash"]
  ];
  const equivalents = new Map(groups.flatMap(group => group.map(word => [word, group])));
  const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const documents = new WeakMap();
  const lazyIndexes=new WeakMap();
  const fields = [["title", 12], ["tags", 8], ["cat", 7], ["body", 4], ["positions", 2], ["answer", 1]];
  function matcher(words) {
    return new RegExp(words.map(word => {
      const escaped = escapeRegex(word);
      return /^[a-z0-9]+$/.test(word) ? "(?<![a-z0-9])" + escaped + "(?![a-z0-9])" : escaped;
    }).join("|"), "gi");
  }

  // 组合查询逐词求交集。别名只在本词组内扩展，避免把 JavaScript 当作 Java。
  function combined(docs, words, query) {
    const patterns = words.map(word => matcher(equivalents.get(word) || [word]));
    const hits = [];
    for (const item of docs) {
      let score = 0, matched = 0;
      const matches = [];
      for (const pattern of patterns) {
        let best = 0;
        for (const [key, weight] of fields) {
          if (!item[key]) continue;
          pattern.lastIndex = 0;
          if (!pattern.test(item[key])) continue;
          pattern.lastIndex = 0;
          const indices = Array.from(item[key].matchAll(pattern), m => [m.index, m.index + m[0].length - 1]);
          if (!best) best = weight;
          else if (key === "tags") best++;
          matches.push({ key, indices });
        }
        if (!best) break;
        score += best;
        matched++;
      }
      if (matched !== patterns.length) continue;
      const title = item.title.toLowerCase();
      if (title.includes(query)) score += 15;
      if (title.startsWith(query)) score += 2;
      if (item.tags.toLowerCase().split(" ", 1)[0] === query) score++;
      hits.push({ id: item.ref, score, matches });
    }
    return new Map(hits.sort((a,b) => b.score - a.score).map(h => [h.id, h.matches]));
  }

  S.aliases = function (q) {
    const hay = [q.title, q.body, q.answer, q.catName, (q.tags || []).join(" "), (q.positionNames || []).join(" ")].join(" ");
    let out = [];
    Object.keys(S.SYNONYMS).forEach(k => { if (hay.indexOf(k) >= 0) out.push(k, S.SYNONYMS[k]); });
    Object.keys(S.PINYIN).forEach(k => { if (hay.indexOf(k) >= 0) out.push(S.PINYIN[k]); });
    return out.join(" ");
  };

  S.build = function (questions) {
    const docs = questions.map(q => ({
      ref: q.id,
      title: q.title || "",
      body: q.body || "",
      answer: q.answer || "",
      tags: (q.tags || []).join(" "),
      positions: (q.positionNames || []).join(" "),
      cat: q.catName || "",
      alias: S.aliases(q)
    }));
    const fuse = new Fuse(docs, {
      keys: [
        { name: "title", weight: 0.4 },
        { name: "tags", weight: 0.2 },
        { name: "body", weight: 0.15 },
        { name: "positions", weight: 0.12 },
        { name: "answer", weight: 0.08 },
        { name: "cat", weight: 0.05 },
        { name: "alias", weight: 0.18 }
      ],
      includeMatches: true,
      threshold: 0.45,
      ignoreLocation: true,
      minMatchCharLength: 1
    });
    documents.set(fuse, docs);
    return fuse;
  };

  S.lazy=function(questions){const key={};lazyIndexes.set(key,{questions,index:null});return key;};
  S.run = function (fuse, term) {
    if (!term || !term.trim()) return null;
    const lazy=lazyIndexes.get(fuse);if(lazy){if(!lazy.index){lazy.index=S.build(lazy.questions);lazy.questions=null;}fuse=lazy.index;}
    const query = term.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ").replace(/\bpendding\b/g, "pending");
    if (query.length > 512) return new Map();
    const number = /^(?:#|题号\s*:?)\s*(\d+)$/.exec(query);
    if (number && documents.has(fuse)) {
      const id = Number(number[1]);
      return documents.get(fuse).some(item => item.ref === id) ? new Map([[id, []]]) : new Map();
    }
    const group = equivalents.get(query);
    const words = group ? [query] : [...new Set(query.replace(/\bheap dump\b/g, "heapdump")
      .replace(/高cpu/g, "高 cpu").replace(/cpu高/g, "cpu 高").split(" "))];
    const precise = group || /^(?:java|pending|cpu|\d{3}|\/\S+)$/.test(query) || query.endsWith("面试实录");
    if (documents.has(fuse) && (precise || words.length > 1)) {
      return combined(documents.get(fuse), words.length <= 10 ? words : [query], query);
    }
    const terms = group ? [query, ...group.filter(word => word !== query)] : [query];
    const map = new Map();
    const exact = matcher(terms);
    const strict = precise || query.length < 3;
    const hits = [];
    for (const word of terms) {
      for (const { item, matches } of fuse.search(word)) {
        if (map.has(item.ref)) continue;
        const found = [];
        for (const key of ["title", "tags", "cat", "body", "positions", "answer", "alias"]) {
          const value = item[key] || "";
          const indices = Array.from(value.matchAll(exact), m => [m.index, m.index + m[0].length - 1]);
          if (indices.length) found.push({ key, indices });
        }
        if (strict && !found.length) continue;
        const rank = !found.length ? 4 : found[0].key === "title" ?
          (item.title.toLowerCase().includes(query) ? 0 : 1) : found[0].key === "alias" ? 3 : 2;
        hits.push({ id: item.ref, rank, matches: found.length ? found : matches || [] });
        map.set(item.ref, true);
      }
    }
    return new Map(hits.sort((a, b) => a.rank - b.rank).map(row => [row.id, row.matches]));
  };

  S.highlight = function (text, matches, key) {
    if (!text) return "";
    const ranges = (matches || []).filter(m => m.key === key)
      .flatMap(m => m.indices || []).sort((a, b) => a[0] - b[0]);
    let out = "", cursor = 0;
    for (const [start, end] of ranges) {
      if (end < cursor || start >= text.length) continue;
      const from = Math.max(start, cursor);
      out += U.esc(text.slice(cursor, from)) + "<mark>" + U.esc(text.slice(from, end + 1)) + "</mark>";
      cursor = end + 1;
    }
    return out + U.esc(text.slice(cursor));
  };

  S.excerpt = function (text, matches) {
    const hit = matches.find(m => m.key === "answer")?.indices?.[0]?.[0] || 0;
    const start = Math.max(0, hit - 50);
    const fragment = (text || "").slice(start, start + 180);
    const indices = matches.filter(m => m.key === "answer").flatMap(m => m.indices || [])
      .map(([a,b]) => [a - start, b - start]).filter(([a,b]) => a >= 0 && b < fragment.length);
    return (start ? "…" : "") + S.highlight(fragment, [{ key: "answer", indices }], "answer");
  };

  /* 筛选 */
  S.filter = function (questions, f) {
    f = f || {};
    const types = f.type?.length ? f.type.map(S.questionType) : null;
    return questions.filter(q => {
      if (f.categoryId != null) {
        // 含子分类：调用方已展开，这里直接比较
        if (q.categoryId !== f.categoryId) return false;
      }
      if (f.difficulty && f.difficulty.length && f.difficulty.indexOf(q.difficulty) < 0) return false;
      if (types && !types.includes(S.questionType(q.type))) return false;
      if (f.source?.length && !f.source.includes(q.source) && !f.source.includes(S.sourceGroup(q.source))) return false;
      if (f.status && f.status.length && f.status.indexOf(q.status) < 0) return false;
      if (f.positions && f.positions.length) {
        const inter = (q.positionNames || []).filter(n => f.positions.indexOf(n) >= 0);
        if (!inter.length) return false;
      }
      if (f.tags && f.tags.length) {
        const inter = (q.tags || []).filter(t => f.tags.indexOf(t) >= 0);
        if (!inter.length) return false;
      }
      if (f.years && f.years.length && f.years.indexOf(q.years) < 0) return false;
      if (f.aiMin != null && (q.aiScore || 0) < f.aiMin) return false;
      if (f.aiMax != null && (q.aiScore || 0) > f.aiMax) return false;
      if (f.q && f.q.trim()) {
        const t = f.q.toLowerCase();
        const hay = ((q.title || "") + " " + (q.body || "") + " " + (q.tags || []).join(" ") + " " + (q.positionNames || []).join(" ") + " " + S.aliases(q)).toLowerCase();
        if (hay.indexOf(t) < 0) return false;
      }
      if (f.predicates && f.predicates.length && !f.predicates.every(p => p(q))) return false;
      return true;
    });
  };

  S.sort = function (arr, by) {
    const a = arr.slice();
    switch (by) {
      case "views": a.sort((x, y) => (y.views || 0) - (x.views || 0)); break;
      case "favorites": a.sort((x, y) => (y.favorites || 0) - (x.favorites || 0)); break;
      case "aiScore": a.sort((x, y) => (y.aiScore || 0) - (x.aiScore || 0)); break;
      case "updated":
      default: a.sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0)); break;
    }
    return a;
  };

  window.Search = S;
})();

;/* ===== << js/search.js ===== */

;/* ===== >> js/aiprompts.js ===== */
/* =========================================================================
 *  aiprompts.js  —  AI Prompt 模板（DeepSeek Harness）
 * ========================================================================= */
(function () {
  "use strict";
  const P = {};

  P.SYSTEM = `你是一名资深IT技术面试官和IT技术体系专家。请根据提供的岗位名称、工作年限和岗位JD，生成高质量、可用于真实技术面试的题目。要求优先覆盖岗位JD中明确要求的技术栈，题目难度应匹配目标工作年限，题目需覆盖基础理论、实际场景、故障排查、设计思路等多个维度，每道题必须提供专业准确结构化的参考答案，避免重复题目和过于简单的问题，为每道题提供建议技术分类路径，如果现有技术体系中没有对应分类则在指定字段中说明，必须按照指定JSON结构返回不要输出JSON以外的解释文字，编程题应给出题目要求和考察点和参考解法和示例代码，系统设计题应给出架构思路和关键组件和风险点和扩展追问。`;

  P.analyzeJD = function (jd, years) {
    return `请解析以下岗位JD，提取结构化信息并以JSON返回，不要输出JSON以外的任何文字。
要求返回格式：
{
  "positionName": "识别到的岗位名称",
  "years": "工作年限要求",
  "required": ["必备技术栈列表"],
  "bonus": ["加分技术栈列表"],
  "soft": ["软技能要求列表"]
}
岗位JD原文：
"""
${jd}
"""
目标工作年限：${years || "未指定"}

 只返回JSON。严禁使用 markdown 代码块围栏，不要输出任何解释性文字，必须直接以 { 开头、以 } 结尾。`;
  };

  P.generate = function (spec) {
    const diffPart = spec.diffRatio && Object.keys(spec.diffRatio).length
      ? `\n各难度题目数量比例（仅供参考，自行合理分配）：${JSON.stringify(spec.diffRatio)}` : "";
    const typePart = spec.typeRatio && Object.keys(spec.typeRatio).length
      ? `\n各题型数量比例：${JSON.stringify(spec.typeRatio)}` : "";
    const jdPart = spec.jd ? `\n岗位JD原文：\n"""\n${spec.jd}\n"""` : "";
    const techPart = spec.techList && spec.techList.length
      ? `\n必须覆盖的技术栈及建议题量：${JSON.stringify(spec.techList)}` : "";
    return `请根据以下信息生成面试题，并以JSON返回，不要输出JSON以外的任何文字。
岗位名称：${spec.positionName}
工作年限：${spec.years || "未指定"}
生成题目总数：${spec.count || 10}${jdPart}${techPart}${diffPart}${typePart}
${spec.answer !== false ? "为每道题生成标准答案。" : "不生成答案。"}
${spec.followup ? "为每道题生成2-3个面试追问问题。" : ""}

重要输出顺序要求：必须先输出完整的 questions 数组（这是核心内容），再输出其他字段。如果输出长度接近上限，优先保证 questions 完整，missingCategories 可省略。

返回JSON结构（按此顺序输出）：
{
  "positionName": "岗位名称",
  "techStack": ["识别到的技术栈"],
  "questions": [
    {
      "title": "题目标题",
      "body": "题目正文（Markdown）",
      "answer": "参考答案（Markdown，含代码示例）",
      "categoryPath": ["建议技术分类路径"],
      "difficulty": "初级|中级|高级|专家",
      "type": "${Search.questionTypes.join("|")}",
      "tags": ["技术标签"],
      "years": "工作年限要求",
      "followups": ["追问问题"]
    }
  ],
  "missingCategories": [
    { "name": "建议新增的分类名称", "parentPath": "建议父级分类路径", "reason": "缺失原因" }
  ]
}

只返回JSON。严禁使用 markdown 代码块围栏，不要输出任何解释性文字，必须直接以 { 开头。`;
  };

  P.optimize = function (question, action) {
    const map = {
      "optimize": "请优化以下题目的表述，指出表述是否清晰、有无歧义或不专业之处，并给出优化后的完整题目正文（Markdown）。",
      "answer": "请为以下题目补充或完善更详细专业的参考答案（Markdown，必要时含代码）。",
      "followup": "请基于以下题目生成3-5个适合深入追问的问题。",
      "similar": "请基于以下题目生成2-3道考查相同知识点但表述不同的相似题（含答案）。",
      "difficulty": "请评估以下题目的实际难度，给出建议难度等级（初级/中级/高级/专家）及修改意见。",
      "check": "请检查以下参考答案中是否存在技术性错误，逐条指出并给出修正。",
      "rubric": "请为以下题目生成面试官评分参考标准（按要点给分）。"
    };
    return `${map[action] || map.optimize}
请以JSON返回：{"result": "你的输出内容"}，不要输出JSON以外的文字，严禁使用 markdown 代码块围栏，必须直接以 { 开头、以 } 结尾。

题目：
标题：${question.title}
正文：${question.body}
参考答案：${question.answer || "（无）"}`;
  };

  P.completeness = function (categories, questionsCount) {
    return `我是IT面试题库管理员。当前技术分类体系如下（格式：分类名(题目数)）：
${categories.map(c => `- ${c.name}(${c.count})`).join("\n")}

请分析该技术体系与主流IT技术栈相比缺少哪些内容、哪些分类题目数量严重不足、是否存在命名不规范和分类层级不合理、是否存在内容重复。

以JSON返回：
{
  "gaps": [{"name":"建议新增分类","parentPath":"建议父级分类路径","reason":"缺失原因"}],
  "insufficient": [{"name":"题目不足的分类","count":当前数量,"suggest":建议数量}],
  "issues": [{"name":"分类名","problem":"规范性问题说明"}]
}
只返回JSON。严禁使用 markdown 代码块围栏，不要输出任何解释性文字，必须直接以 { 开头、以 } 结尾。`;
  };

  window.AIPrompts = P;
})();

;/* ===== << js/aiprompts.js ===== */

;/* ===== >> js/api.js ===== */
/* =========================================================================
 *  api.js  —  DeepSeek Harness API 调用（流式）
 * ========================================================================= */
(function () {
  "use strict";
  const API = {};
  const LS = {
    key: "it_hub_ai_key", base: "it_hub_ai_base", model: "it_hub_ai_model",
    store: "it_hub_ai_store", timeout: "it_hub_ai_timeout",
    temp: "it_hub_ai_temp", max: "it_hub_ai_max"
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} }

  API.defaults = { base: "https://api.deepseek.com/v1", model: "deepseek-chat", timeout: 300, temp: 0.7, max: 20, store: "local" };

  API.getConfig = function () {
    return {
      base: lsGet(LS.base) || API.defaults.base,
      model: lsGet(LS.model) || API.defaults.model,
      store: lsGet(LS.store) || API.defaults.store,
      timeout: parseInt(lsGet(LS.timeout)) || API.defaults.timeout,
      temp: parseFloat(lsGet(LS.temp)) || API.defaults.temp,
      max: parseInt(lsGet(LS.max)) || API.defaults.max
    };
  };
  API.saveConfig = function (cfg) {
    lsSet(LS.base, cfg.base); lsSet(LS.model, cfg.model); lsSet(LS.store, cfg.store);
    lsSet(LS.timeout, cfg.timeout); lsSet(LS.temp, cfg.temp); lsSet(LS.max, cfg.max);
  };
  API.getKey = function () {
    const store = lsGet(LS.store) || API.defaults.store;
    return store === "session" ? ssGet(LS.key) : lsGet(LS.key);
  };
  API.setKey = function (key) {
    const store = lsGet(LS.store) || API.defaults.store;
    if (store === "session") { ssSet(LS.key, key); lsSet(LS.key, null); }
    else { lsSet(LS.key, key); ssSet(LS.key, null); }
  };
  API.clearKey = function () { lsSet(LS.key, null); ssSet(LS.key, null); };

  /* 流式对话，返回完整文本。
   * opts:
   *   onToken(delta, full) — 每收到一个 token 回调
   *   onEvent(type, payload) — 生命周期事件：connecting/connected/first/done/error/tick
   *   maxTokens            — 传给 API 的 max_tokens（不传则不设）
   *   timeout              — 本次请求覆盖超时（秒），不传用配置值
   * 返回 AbortController（调用方可 .abort() 取消），以及完整文本。
   */
  API.streamChat = async function (messages, opts) {
    opts = opts || {};
    const ev = opts.onEvent;
    const cfg = API.getConfig();
    const key = API.getKey();
    if (!key) { const e = new Error("NO_KEY"); e.code = "NO_KEY"; throw e; }
    const url = (cfg.base || API.defaults.base).replace(/\/$/, "") + "/chat/completions";
    if (ev) ev("connecting", { model: cfg.model || "deepseek-chat" });
    const ctrl = new AbortController();
    const effectiveTimeout = (opts.timeout || cfg.timeout || 300) * 1000;
    const timer = setTimeout(() => ctrl.abort(), effectiveTimeout);
    // 心跳：每 15 秒发一次 tick（含已耗时），让 UI 显示"仍在工作中"
    let t0 = Date.now(), heartbeat;
    const startHeartbeat = () => {
      heartbeat = setInterval(() => {
        if (ev) ev("tick", { elapsed: Math.round((Date.now() - t0) / 1000), chars: full.length });
      }, 15000);
    };
    const stopHeartbeat = () => { if (heartbeat) { clearInterval(heartbeat); heartbeat = null; } };
    let res;
    try {
      const body = { model: cfg.model || "deepseek-chat", messages: messages, stream: true, temperature: cfg.temp ?? 0.7 };
      if (opts.maxTokens) body.max_tokens = opts.maxTokens;
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
    } catch (e) {
      clearTimeout(timer); stopHeartbeat();
      if (e && e.name === "AbortError") {
        if (ev) ev("error", { code: "CANCELLED" });
        const err = new Error("CANCELLED"); err.code = "CANCELLED"; throw err;
      }
      if (ev) ev("error", { code: "CORS" });
      const err = new Error("CORS"); err.code = "CORS"; err.raw = e; throw err;
    }
    clearTimeout(timer);
    if (res.status === 401 || res.status === 403) {
      stopHeartbeat();
      if (ev) ev("error", { code: "INVALID_KEY" });
      const err = new Error("INVALID_KEY"); err.code = "INVALID_KEY"; throw err;
    }
    if (!res.ok) {
      stopHeartbeat();
      if (ev) ev("error", { code: "HTTP", status: res.status });
      const err = new Error("HTTP_" + res.status); err.code = "HTTP"; err.status = res.status; throw err;
    }
    if (ev) ev("connected", { model: cfg.model || "deepseek-chat" });
    startHeartbeat();

    if (!res.body) {
      stopHeartbeat();
      const j = await res.json();
      const content = j.choices && j.choices[0] && j.choices[0].message.content;
      if (ev) ev("done", { chars: (content || "").length, elapsed: Math.round((Date.now() - t0) / 1000) });
      return content;
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", full = "", first = true;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const line of lines) {
        const t = line.trim();
        if (!t || !t.startsWith("data:")) continue;
        const data = t.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const j = JSON.parse(data);
          const c = j.choices && j.choices[0];
          if (c && c.delta && c.delta.content) {
            if (first) { first = false; if (ev) ev("first", {}); }
            full += c.delta.content; if (opts.onToken) opts.onToken(c.delta.content, full);
          }
        } catch (_) {}
      }
    }
    stopHeartbeat();
    if (ev) ev("done", { chars: full.length, elapsed: Math.round((Date.now() - t0) / 1000) });
    // 暴露控制器供外部取消（挂在 opts 对象上，避免对字符串基本类型赋值报错）
    opts._ctrl = ctrl;
    return full;
  };

  /* 解析 AI 返回：尽可能容错地把"非标准 JSON"解析成对象。
   * 处理的常见故障：
   *   - markdown 代码围栏（```json / ``` 等）及前后多余解释文字
   *   - 字符串值内含真实换行符 / 制表符（JSON 只允许 \n / \t 转义）
   *   - 行内 // 或 /* *\/ 注释
   *   - 未加引号的对象键
   *   - 尾随逗号
   *   - 顶层直接是数组而非 {questions:[...]} 对象（配合 opts.asQuestions 自动包装）
   * 成功返回解析对象；彻底失败返回 { raw: text } 供上层降级展示。
   */
  const _UNSET = Symbol("unset");

  function _tryParseFull(s) {
    try { return JSON.parse(s); } catch (e) { return _UNSET; }
  }

  // 从文本中截取出最外层平衡括号包裹的区域。
  // 策略：优先尝试 {（对象），其次 [（数组）；取能配平且跨度最大的那个。
  function _extractBalanced(s) {
    let best = null;
    // 按优先级尝试：先 { 后 [
    const attempts = [];
    const bi = s.indexOf("{");
    if (bi >= 0) attempts.push({ start: bi, openCh: "{", closeCh: "}" });
    const ai = s.indexOf("[");
    if (ai >= 0) attempts.push({ start: ai, openCh: "[", closeCh: "]" });
    for (const { start, openCh, closeCh } of attempts) {
      let depth = 0, inStr = false, escaped = false, end = -1;
      for (let i = start; i < s.length; i++) {
        const c = s[i];
        if (escaped) { escaped = false; continue; }
        if (c === "\\") { escaped = true; continue; }
        if (c === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (c === openCh) depth++;
        else if (c === closeCh) { depth--; if (depth === 0) { end = i; break; } }
      }
      if (end >= 0) {
        const region = s.slice(start, end + 1);
        // 对象类型优先（同样大小时优先选 { 开头的）
        const isObj = openCh === "{";
        if (!best || (region.length > best.length) || (region.length === best.length && isObj)) best = region;
      }
    }
    return best;
  }

  // 字符级容错清洗：转义字符串内的控制符、删除注释、修尾逗号、补未加引号的键
  function _cleanJSON(s) {
    let out = "", i = 0, inStr = false, escaped = false;
    while (i < s.length) {
      const c = s[i];
      if (escaped) { out += c; escaped = false; i++; continue; }
      if (c === "\\") { out += c; escaped = true; i++; continue; }
      if (c === '"') { out += c; inStr = !inStr; i++; continue; }
      if (inStr) {
        if (c === "\n") { out += "\\n"; i++; continue; }
        if (c === "\r") { i++; continue; }       // 丢弃回车
        if (c === "\t") { out += "\\t"; i++; continue; }
        out += c; i++; continue;
      }
      // 仅字符串外才处理注释
      if (c === "/" && s[i + 1] === "/") { while (i < s.length && s[i] !== "\n") i++; continue; }
      if (c === "/" && s[i + 1] === "*") { i += 2; while (i < s.length && !(s[i] === "*" && s[i + 1] === "/")) i++; i += 2; continue; }
      out += c; i++;
    }
    // 尾随逗号：{,} 或 [,]
    out = out.replace(/,(\s*[}\]])/g, "$1");
    // 未加引号的对象键（仅 ASCII 标识符，降低误伤中文正文的风险）
    out = out.replace(/([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)(\s*):/g, '$1"$2"$3:');
    return out;
  }

  API.parseJSON = function (text, opts) {
    opts = opts || {};
    if (typeof text !== "string") text = String(text);
    if (!text || !text.trim()) return null;
    let s = text.trim();

    // 1) 剥离 markdown 代码围栏（json / javascript / js / jsonc 等）
    const fence = s.match(/```(?:json|javascript|js|jsonc)?\s*([\s\S]*?)```/i);
    if (fence) s = fence[1].trim();

    // 2) 直接解析（模型听话时）
    let obj = _tryParseFull(s);
    if (obj === _UNSET) {
      // 3) 截取最外层平衡括号区域再解析
      const region = _extractBalanced(s);
      if (region) {
        obj = _tryParseFull(region);
        if (obj === _UNSET) obj = _tryParseFull(_cleanJSON(region)); // 容错清洗后重试
      }
    }
    // 4) 尽力提取：当 asQuestions 但结果中没有 questions 数组时，尝试从原始文本中暴力提取
    if (opts.asQuestions && (obj === _UNSET || !Array.isArray(obj.questions))) {
      const extracted = _extractQuestions(s);
      if (extracted !== _UNSET) obj = extracted;
    }
    if (obj === _UNSET) return { raw: text };

    // 顶层为数组时，按需包装成 { questions: [...] }
    if (opts.asQuestions && Array.isArray(obj)) obj = { questions: obj };
    return obj;
  };

  /* 从可能残缺的文本中尽力提取 questions 数组。
   * 策略：
   *   a) 找 "questions": [ ... ] 并尝试解析为对象数组
   *   b) 如果 a 失败，找每个独立的 { "title": ... } 对象块逐个解析
   * 返回 { questions: [...] } 或 _UNSET
   */
  function _extractQuestions(text) {
    // 策略 a：提取 "questions" 键值对应的数组内容
    const qMatch = text.match(/"questions"\s*:\s*\[/);
    if (qMatch) {
      const start = qMatch.index + qMatch[0].length - 1; // [ 的位置
      // 从 [ 开始向前找匹配的 ]
      let depth = 0, inStr = false, escaped = false, end = -1;
      for (let i = start; i < text.length; i++) {
        const c = text[i];
        if (escaped) { escaped = false; continue; }
        if (c === "\\") { escaped = true; continue; }
        if (c === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (c === "[") depth++;
        else if (c === "]") { depth--; if (depth === 0) { end = i; break; } }
      }
      if (end > start) {
        let arrText = text.slice(start, end + 1);
        // 先尝试直接解析
        let arr = _tryParseFull(arrText);
        if (arr === _UNSET) arr = _tryParseFull(_cleanJSON(arrText));
        if (arr !== _UNSET && Array.isArray(arr)) return { questions: arr, _extracted: true };
      }
    }

    // 策略 b：逐个提取 { "title": "..." } 对象块
    const objs = [];
    const re = /\{\s*"title"\s*:\s*"[^"]*"/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const objStart = m.index;
      // 从这个 { 开始找配平的 }
      let depth = 0, inStr2 = false, escaped2 = false, objEnd = -1;
      for (let i = objStart; i < text.length; i++) {
        const c = text[i];
        if (escaped2) { escaped2 = false; continue; }
        if (c === "\\") { escaped2 = true; continue; }
        if (c === '"') { inStr2 = !inStr2; continue; }
        if (inStr2) continue;
        if (c === "{") depth++;
        else if (c === "}") { depth--; if (depth === 0) { objEnd = i; break; } }
      }
      if (objEnd > objStart) {
        const chunk = text.slice(objStart, objEnd + 1);
        let o = _tryParseFull(chunk);
        if (o === _UNSET) o = _tryParseFull(_cleanJSON(chunk));
        if (o !== _UNSET && typeof o === "object" && !Array.isArray(o)) objs.push(o);
      }
    }
    if (objs.length > 0) return { questions: objs, _extracted: true };

    return _UNSET;
  }

  API.testConnection = async function () {
    const r = await API.streamChat([{ role: "user", content: "ping，只回复 OK" }]);
    return { ok: !!r, sample: (r || "").slice(0, 50) };
  };

  API.analyzeJD = async function (jd, years, onToken, onEvent) {
    const opts = { onToken, onEvent };
    const text = await API.streamChat(
      [{ role: "system", content: AIPrompts.SYSTEM }, { role: "user", content: AIPrompts.analyzeJD(jd, years) }],
      opts
    );
    const parsed = API.parseJSON(text) || { raw: text };
    parsed._ctrl = opts._ctrl;
    return parsed;
  };

  API.generate = async function (spec, onToken, onEvent, extra) {
    // 每道题预估 2000 token（含正文+答案+追问+元数据），给足空间避免截断
    const estTokens = Math.max(4000, (spec.count || 10) * 2000);
    const opts = { onToken, onEvent, maxTokens: estTokens };
    const text = await API.streamChat(
      [{ role: "system", content: AIPrompts.SYSTEM }, { role: "user", content: AIPrompts.generate(spec) }],
      opts
    );
    if (extra && extra.onCtrl) extra.onCtrl(opts._ctrl);
    const parsed = API.parseJSON(text, { asQuestions: true });
    parsed._ctrl = opts._ctrl;
    return parsed;
  };

  API.optimize = async function (question, action, onToken, onEvent) {
    const opts = { onToken, onEvent };
    const text = await API.streamChat(
      [{ role: "system", content: AIPrompts.SYSTEM }, { role: "user", content: AIPrompts.optimize(question, action) }],
      opts
    );
    const parsed = API.parseJSON(text) || { raw: text };
    parsed._ctrl = opts._ctrl;
    return parsed;
  };

  API.completeness = async function (categories, onToken, onEvent) {
    const opts = { onToken, onEvent };
    const text = await API.streamChat(
      [{ role: "system", content: AIPrompts.SYSTEM }, { role: "user", content: AIPrompts.completeness(categories) }],
      opts
    );
    const parsed = API.parseJSON(text) || { raw: text };
    parsed._ctrl = opts._ctrl;
    return parsed;
  };

  window.API = API;
})();

;/* ===== << js/api.js ===== */

;/* ===== >> js/quality-fence-v2.js ===== */
/* Isolated browser-compatible candidate. No fetch or storage at import time.
 * Immutable release anchor, lazy per-shard receipts, never trust unpublished data.
 * Integration should inject the anchor into a verified release's bundle-core. */
(function(global){
  "use strict";
  const SCHEMA="quality-v2";
  const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const canonical=x=>{
    if(x===null||typeof x!=="object")return JSON.stringify(x);
    if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
    return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
  };
  const equal=(a,b)=>canonical(a)===canonical(b);
  // Protect *all* publicly displayed content, not volatile local counters/notes.
  // absent optional values are normalized to null (empty string remains distinct).
  const bodyFields=["id","createdAt","status","title","type","body","answer","source","aiScore","reviewedAt","reviewedBy","firstPrinciples"];
  const metaFields=["id","createdAt","status","title","type","source","aiScore","reviewedAt","reviewedBy"];
  const pick=(row,fields)=>fields.map(k=>row[k]===undefined?null:row[k]);
  const contentProjection=row=>pick(row,bodyFields);
  const metaProjection=row=>pick(row,metaFields);
  const envelope=(anchor,name,rows)=>({schema:SCHEMA,release:anchor.release,version:anchor.version,publishedAt:anchor.at,name,rows});
  function identityIndex(anchor){
    const entries=Object.create(null);let id=0;
    for(const packed of anchor.index.split(";").filter(Boolean)){
      const parts=packed.split(".");if(parts.length!==3||parts.some(x=>!(/^[0-9a-z]+$/.test(x))))throw Error("bad quality index");
      const [d,delta,sh]=parts.map(x=>parseInt(x,36));
      id+=d;
      if(d<1||!Number.isSafeInteger(id)||!Number.isSafeInteger(delta)||!anchor.names[sh])throw Error("bad quality identity");
      entries[id]={c:anchor.baseC+delta,name:anchor.names[sh]};
    }
    if(Object.keys(entries).length!==anchor.reviewedCount)throw Error("bad reviewed count");
    return entries;
  }
  function create(anchor,opts={}){
    const {digest:customDigest,store,clientRelease=anchor.release,online=()=>global.navigator?.onLine!==false}=opts;
    const acceptedRows=new WeakSet(),acceptedShards=new WeakSet(),localChecks=new Map();
    const misses={meta:new Map(),proof:new Map()};
    const freezeDeep=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(freezeDeep);Object.freeze(x);}return x;};
    if(anchor.schema!==SCHEMA||clientRelease!==anchor.release||!Array.isArray(anchor.names)||new Set(anchor.names).size!==anchor.names.length)
      throw Error("quality release mismatch");
    const questions=identityIndex(anchor);
    const memory={meta:new Map(),proof:new Map()},inflight={meta:new Map(),proof:new Map()};
    const digest=customDigest||async function(v){
      if(!global.crypto?.subtle)throw Error("SHA-256 unavailable");
      const b=await global.crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(v)));
      return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    };
    const anchored=(obj,name)=>obj&&obj.schema===SCHEMA&&obj.release===anchor.release&&obj.version===anchor.version&&obj.publishedAt===anchor.at&&obj.name===name;
    const epoch=obj=>obj?.version===anchor.version&&obj?.publishedAt===anchor.at;
    const key=(kind,name)=>"quality-v2:"+anchor.release+":"+anchor.version+":"+anchor.at+":"+kind+":"+name;
    const listFor=name=>Object.keys(questions).map(Number).filter(id=>questions[id].name===name);
    function official(q){return !!q&&q.status==="published"&&!q._qualityImported&&!q._qualityLocal&&q.createdAt===questions[q.id]?.c;}
    async function validatePart(kind,name,obj){
      try {
        const expected=anchor.shards[name]?.[kind+"Sha256"];
        if(!expected||!anchored(obj,name)||!Array.isArray(obj.rows))return null;
        const ids=listFor(name);
        if(obj.rows.length!==ids.length)return null;
        // Exact coverage/order; each ID belongs to this independently anchored shard.
        if(obj.rows.some((x,i)=>!Array.isArray(x)||x[0]!==ids[i]||
            (kind==="proof"?(x.length!==2||!(/^[a-f0-9]{64}$/.test(x[1]))):
            (x.length!==metaFields.length||x[1]!==questions[x[0]].c||x[2]!=="published"))))return null;
        if(await digest(obj)!==expected)return null;
        return new Map(obj.rows.map(x=>[x[0],kind==="proof"?x[1]:Object.fromEntries(metaFields.map((k,i)=>[k,x[i]]))]));
      }catch(_){return null;}
    }
    async function persistPart(kind,name,obj){
      const checked=await validatePart(kind,name,obj);if(!checked)return null;
      memory[kind].set(name,checked);misses[kind].delete(name);
      try{await store?.put(key(kind,name),obj);}catch(_){} // quota: not yet offline-safe across reload; memory only
      return checked;
    }
    async function part(kind,name){
      if(memory[kind].has(name))return memory[kind].get(name);
      if((misses[kind].get(name)||0)>Date.now())return null;
      if(inflight[kind].has(name))return inflight[kind].get(name);
      const job=(async()=>{
        try{
          const obj=await store?.get(key(kind,name));
          const checked=await validatePart(kind,name,obj);
          if(checked)memory[kind].set(name,checked);else misses[kind].set(name,Date.now()+1000);
          return checked;
        }catch(_){return null;}
      })();
      inflight[kind].set(name,job);
      try{return await job;}finally{inflight[kind].delete(name);}
    }
    async function verifyManifest(m){
      try{
        if(!epoch(m)||m.schema!=="manifest-v1"||m.qualityRelease!==anchor.release||
           !equal(m.shards,anchor.names)||!Array.isArray(m.questions)||m.questions.length!==anchor.total)return null;
        const ids=new Set(),byId=new Map(),map=Object.create(null);
        for(const q of m.questions){
          if(!q||!Number.isSafeInteger(q.id)||ids.has(q.id)||!anchor.names.includes(q._sh)||q.status!=="published")return null;
          ids.add(q.id);byId.set(q.id,q);map[q.id]=q._sh;
          const e=questions[q.id];if(e&&(e.c!==q.createdAt||e.name!==q._sh))return null;
        }
        if(Object.keys(questions).some(id=>!ids.has(Number(id)))||await digest(m)!==anchor.manifestSha256)return null;
        const prepared=[];
        // Validate ALL small metadata projections locally against the core anchor before committing any.
        for(const name of anchor.names){
          const obj=envelope(anchor,name,listFor(name).map(id=>metaProjection(byId.get(id))));
          if(!await validatePart("meta",name,obj))return null;
          prepared.push([name,obj]);
        }
        for(const [name,obj] of prepared)await persistPart("meta",name,obj);
        const metaRows=m.questions.map(q=>{const {_sh,...row}=q;return {...row,body:"",answer:""};});
        freezeDeep(metaRows);acceptedRows.add(metaRows);
        return {at:anchor.at,version:anchor.version,map,byId,metaRows};
      }catch(_){return null;}
    }
    async function verifyShard(data,index){
      try{
        const name=data?.name;
        if(!anchor.names.includes(name)||!epoch(data)||data.qualityRelease!==anchor.release||
           !index||index.at!==anchor.at||index.version!==anchor.version||!Array.isArray(data.questions))return null;
        const ids=new Set(Object.keys(index.map).filter(id=>index.map[id]===name).map(Number));
        if(!ids.size||data.questions.length!==ids.size||data.questions.some(q=>!q||!ids.delete(q.id)||q.status!=="published"||typeof q.answer!=="string"||!q.answer.trim()))return null;
        if(await digest(data)!==anchor.shards[name].sha256)return null;
        const proof=await validatePart("proof",name,data.qualityReceipt);
        if(!proof)return null;
        const by=new Map(data.questions.map(q=>[q.id,q]));
        // One hash per shard rejects same-version bad bytes; row-level proof is used for offline revalidation.
        for(const id of proof.keys())if(!official(by.get(id)))return null;
        if(!await persistPart("proof",name,data.qualityReceipt))return null;
        freezeDeep(data.questions);acceptedShards.add(data.questions);
        return data.questions;
      }catch(_){return null;}
    }
    async function verifyFull(bank){
      try{
        if(!epoch(bank)||!Array.isArray(bank.questions)||bank.questions.length!==anchor.total||
           await digest(bank)!==anchor.publishedSha256)return null;
        const by=new Map(bank.questions.map(q=>[q.id,q]));
        if(by.size!==bank.questions.length||bank.questions.some(q=>q.status!=="published"))return null;
        const prepared=[];
        for(const name of anchor.names){
          const ids=listFor(name),meta=envelope(anchor,name,ids.map(id=>metaProjection(by.get(id))));
          const proof=envelope(anchor,name,[]);
          if(ids.some(id=>!official(by.get(id))))return null;
          for(let i=0;i<ids.length;i+=32)proof.rows.push(...await Promise.all(ids.slice(i,i+32).map(async id=>[id,await digest(contentProjection(by.get(id)))])));
          if(!await validatePart("meta",name,meta)||!await validatePart("proof",name,proof))return null;
          prepared.push([name,meta,proof]);
        }
        for(const [name,meta,proof] of prepared){await persistPart("meta",name,meta);await persistPart("proof",name,proof);}
        freezeDeep(bank.questions);acceptedRows.add(bank.questions);
        return bank;
      }catch(_){return null;}
    }
    // Exact seed identity, not numeric ID. Callers can batch old rows only when no sync marker.
    async function retiredSeed(q,at){
      if(at||!q||q._qualityImported||q.status!=="published"||(q.source||"seed")!=="seed")return null;
      try{return anchor.oldSeed[await digest([q.title||"",q.body||"",q.answer||""])]||null;}catch(_){return null;}
    }
    const pending="本题已校订，等待读取当前版本；旧题干/答案不会当作新版展示。";
    async function safeView(q,at){
      if(!q||q.status!=="published")return q;
      if(q._qualityImported||q._qualityLocal)return {...q,_qualityLocal:true};
      const seed=await retiredSeed(q,at);
      if(seed)return {...q,title:seed.title,type:seed.type,body:pending,answer:"",source:"",aiScore:0,reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:true,_qualitySeed:true};
      const e=questions[q.id];if(!e)return q;
      if(!official(q))return {...q,_qualityLocal:true};
      const meta=(await part("meta",e.name))?.get(q.id);
      const current=Number(at)===anchor.at;
      if(current&&q.answer){
        const hash=(await part("proof",e.name))?.get(q.id);
        try{
          const projection=contentProjection(q),raw=canonical(projection),prev=localChecks.get(q.id);
          if(hash){
            if(prev?.raw===raw&&prev.hash===hash){if(prev.ok)return q;}else{
              const ok=await digest(projection)===hash;localChecks.set(q.id,{raw,hash,ok});if(ok)return q;
            }
          }
        }catch(_){}
      }
      const overrides=anchor.mask[q.id]||{};
      return {...q,title:meta?.title??overrides.title??("已校订题目 #"+q.id),type:meta?.type??overrides.type??q.type,body:pending,answer:"",source:"",aiScore:0,reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:true,_qualityClientOlder:Number(at)>anchor.at};
    }
    async function safeViews(rows,at){
      const output=[];for(let i=0;i<rows.length;i+=32)output.push(...await Promise.all(rows.slice(i,i+32).map(q=>safeView(q,at))));
      return output;
    }
    function requiresCurrentQuestion(id,at){return !!questions[id]&&Number(at)!==anchor.at;}
    function legacyAI(q){
      if(q?._qualitySeed)return "paused-retired-seed";
      if(!questions[q?.id])return "unaffected";
      // Numeric IDs key existing AI caches. Never reuse a public cache for an independent local same-ID question.
      return official(q)?"paused-reviewed":"paused-id-collision";
    }
    // A validated snapshot is a prerequisite. The caller must compare-and-set
    // localEpoch and preserve dirty edit state in one Dexie transaction.
    async function planApply({localEpoch,localRows,remoteRows,editor=false,dirtyIds=[],seedOnly=false}){
      if(editor||Number(localEpoch)>anchor.at)return {ok:false,reason:editor?"editor":"newer-local"};
      if(!Array.isArray(localRows)||!Array.isArray(remoteRows)||!acceptedRows.has(remoteRows))return {ok:false,reason:"unverified-input"};
      const by=new Map(remoteRows.map(q=>[q.id,q])),keep=[],conflicts=[];
      const dirty=new Set(dirtyIds);
      const allowSeedReset=seedOnly&&localEpoch==null&&localRows.length<=400&&!dirty.size&&localRows.every(q=>!q._qualityImported&&!q._qualityLocal&&(q.source||"seed")==="seed");
      if(by.size!==remoteRows.length)return {ok:false,reason:"duplicate-remote"};
      for(const q of localRows){
        const next=by.get(q.id);if(allowSeedReset)continue;if(!next){
          // Non-colliding personal data is not deleted by a bank refresh;
          // removal of genuinely retired public IDs uses the existing confirmed removedMap migration.
          keep.push(q);continue;
        }
        if(q._qualityImported||q._qualityLocal||q.status!==next.status||q.createdAt!==next.createdAt||dirty.has(q.id)||
           Number(q.updatedAt||0)>Number(next.updatedAt||0)) {conflicts.push(q.id);continue;}
        // Only recognized same-identity rows get replaced; keep local annotations/counters.
        const merged={...next};
        if(Number(localEpoch)===anchor.at&&!next.answer&&q.answer){
          const verified=await safeView(q,localEpoch);
          if(!verified?._qualityPending&&!verified?._qualityLocal&&equal(metaProjection(q),metaProjection(next))){
            for(const k of ["answer","body","firstPrinciples"])if(own(q,k))merged[k]=q[k];
          }
        }
        for(const k of ["remark","views","favorites"])if(own(q,k))merged[k]=q[k];
        by.set(q.id,merged);
      }
      if(conflicts.length)return {ok:false,reason:"identity-or-newer-edit-conflict",conflicts};
      return {ok:true,at:anchor.at,rows:[...by.values(),...keep]};
    }
    async function planHydrate({localEpoch,name,rows,verifiedShard,editor=false}){
      if(editor||Number(localEpoch)!==anchor.at||!acceptedShards.has(verifiedShard))return [];
      const by=new Map((verifiedShard||[]).map(q=>[q.id,q])),changes=[];
      for(const q of rows||[]){
        const body=by.get(q.id);if(!body||q.answer||q._qualityImported||q._qualityLocal||q._qualityAdminDraft||q.createdAt!==body.createdAt||
           q.status!=="published"||Number(q.updatedAt||0)>Number(body.updatedAt||0))continue;
        const e=questions[q.id];
        if(e&&(e.name!==name||!equal(metaProjection(q),metaProjection(body))))continue;
        changes.push({...q,answer:body.answer,body:body.body||"",...(own(body,"firstPrinciples")?{firstPrinciples:body.firstPrinciples}:{})});
      }
      return changes;
    }
    // No network when opening an old ID offline, nor from a different release.
    async function fetchCurrent({id,localEpoch,loadManifest,loadShard}){
      if(!questions[id]||Number(localEpoch)>anchor.at||!online())return null;
      const manifest=await loadManifest(),index=await verifyManifest(manifest);
      if(!index)return null;
      const name=index.map[id],arr=await verifyShard(await loadShard(name),index);
      return arr?.find(q=>q.id===id)||null;
    }
    return {anchor,questions,official,verifyManifest,verifyShard,verifyFull,safeView,safeViews,requiresCurrentQuestion,legacyAI,planApply,planHydrate,fetchCurrent,part};
  }
  const api={SCHEMA,canonical,contentProjection,metaProjection,envelope,identityIndex,create};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else global.QualityFenceV2=api;
})(globalThis);

;/* ===== << js/quality-fence-v2.js ===== */

;/* ===== >> js/services.js ===== */
/* =========================================================================
 *  services.js  —  业务查询 / 题目增删改 / 版本 / 收藏历史 / 统计
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  const db = DB.db;
  const qualityAnchor=/*PUBLIC_QUESTION_CACHE_FENCE_V2*/{"schema":"quality-v2","release":"20261228d","version":132,"at":1798363333183,"total":2290,"reviewedCount":2133,"baseC":1784712928499,"names":["s00","s01","s02","s03","s04","s05","s06","s07","s08"],"index":"2.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;3.18hiiwi.0;2.18hiiwi.0;4.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.5;1.18hiiwi.5;1.18hiiwi.4;1.18hiiwi.4;1.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.0;1.18hiiwi.8;1.18hiiwi.0;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;2.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.6;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.7;1.18hiiwi.6;3.18hiiwi.6;1.18hiiwi.8;2.18hiiwi.6;1.18hiiwi.8;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;2.y1i8p8.0;1.a6f6q0.0;4.ctvycv.0;2.zyzai6.0;1.zbrmmx.0;1.0.6;2.td6el9.6;3.juwrvm.3;1.vakusq.3;1.29c0so.3;1.90bal3.3;1.160gmes.3;1.ddwcdh.3;1.8d3an6.3;3.11irr7o.3;2.od4ndo.3;4.t7xw89.0;2.xd13be.0;1.4zv5yb.0;1.10icg3g.0;1.qjrtt5.0;1.vd1ogv.0;1.bexfh1.0;4.w95of7.0;2.di2s9r.0;1.tgybxl.0;1.1486g2s.0;1.fr1f0c.1;1.crsma0.1;1.g82ek9.1;1.hopaew.5;1.iny1wk.1;2.emmi4l.4;1.v6zarn.0;1.2zx5qs.0;2.cmfo5k.0;1.5q1tz9.4;1.hzur2n.0;2.28al6u.2;1.uafdgd.1;1.tyecwg.1;1.1akkxf.4;2.vb7ke0.2;1.uebmnj.2;1.14p94sg.1;1.2wq6p5.2;2.br9mu6.1;1.mkgtr6.2;1.2jk0uk.2;1.10le0mq.2;1.ti081g.2;1.fvjj6.2;1.12ctxhq.2;1.z6feuz.2;1.5vblv.2;4.jmubxe.1;1.2ymcbp.1;1.g7g9ph.3;1.11ri1vg.3;1.lr4ib7.3;1.9adrts.3;3.9aqbk3.6;1.zzx5po.6;1.rvi79f.4;1.2f1quj.8;1.prquxl.6;1.l343zr.5;1.12a3i67.8;1.rqfkbx.6;1.x6v34b.5;1.198a68b.0;1.198a68b.0;1.198a68b.3;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.1b4eqxm.0;1.1cbbpxc.0;1.1cbvui0.0;1.1cdivyz.6;1.1cff2qe.1;1.1cfjra4.0;1.1cfobor.2;1.1cfqjtv.6;1.1cfse2a.0;1.1cfuiis.0;1.1cfw7cu.0;1.1cfxq6e.0;1.1cfzgke.0;1.1cg16yg.6;1.1eynu2f.6;1.1eynu2f.1;2.1eynu2f.5;2.1eynu2f.4;1.1eynu2f.6;1.1eynu2f.1;1.1eynu2f.1;1.1eynu2f.7;1.1go901h.4;1.1go903c.4;1.1go904q.6;1.1go906o.6;1.1go908f.6;1.1go90a3.6;1.1go90cn.6;1.1go90e6.3;1.1go90f4.3;2.1jc5u5z.3;1.1jc5u6a.3;1.1jc5u70.3;1.1jc5u7o.3;1.1jc5u82.3;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1kr2a3e.3;1.1kr2a3r.3;1.1kr2a45.3;1.1kr2a4k.3;1.1kr2a4v.3;1.1kr2a56.3;1.1l34p9v.0;1.1l34rfr.0;1.1l34rhk.0;1.1l34sye.0;1.1l34tvs.0;1.1l34twt.0;1.1l3uvdy.0;1.1l3uxnj.0;1.1l3uxrn.0;1.1l3uxt6.0;1.1l3uxu9.0;1.1l3uxvm.0;1.1mk2wit.2;1.1mk2zr5.2;1.1mk2zro.2;1.1mk2zsg.2;1.1mk31kw.2;1.1mk31ln.2;1.1mk3a1s.2;1.1mk3agf.2;1.1mk3dmf.2;1.1mk3hqj.2;1.1mk3iid.2;1.1mk3ij2.2;1.1mk3r7n.1;1.1mk3trv.1;1.1mk3vdr.1;1.1mk3xf4.1;1.1mk3yaf.1;1.1mk3z57.1;1.1mkp4go.4;1.1mkp63g.4;1.1mkp7jk.4;1.1mkp8xb.4;3.1mkpjtx.6;1.1mkpm9j.6;1.1mkpmaz.6;1.1mkpmc6.6;1.1mkpme8.6;1.1mkpmfv.6;2.1mkpv5a.1;1.1mkpwni.1;1.1mkpxgn.1;1.1mkpyb0.1;2.1mlbd73.1;1.1mlbe7k.1;1.1mlbfes.1;1.1mlbhc8.1;1.1mlbiae.1;1.1mlbibd.1;1.1mlbr9p.5;1.1mlbtzf.5;1.1mlbtzz.5;1.1mlbu0s.5;1.1mlbvbm.5;1.1mlbvck.5;1.1mln1b2.6;1.1mln36q.6;1.1mln45x.6;1.1mln47x.6;1.1mln4a4.6;1.1mln6ts.6;1.1mm9s74.2;1.1mm9sn5.2;1.1mm9vbk.2;1.1mm9w3g.2;1.1mm9x9u.2;1.1mm9xb8.2;1.1mmg92d.0;1.1mmg9px.0;1.1mmga8s.0;1.1mmgapt.0;1.1mmgbll.0;1.1mmgc5l.0;1.1mmlo1a.0;1.1mmly15.0;1.1mmm25x.0;1.1mmm4ma.0;1.1mmm4rs.0;1.1mmm4zf.0;1.1oxa5dd.4;1.1oxa6l5.4;1.1oxa7sr.5;1.1oxa8qs.3;1.1oxa9s4.6;1.1oxaaqk.6;1.1oxabor.5;1.1oxaphu.2;2.1oxat7i.3;1.1oxau2z.4;1.1oxavc3.3;1.1oxawiz.7;1.1oxaxg4.5;1.1oxb70w.3;1.1oxb8oa.7;1.1oxb9g2.5;1.1oxbaki.6;1.1oxbboq.6;1.1oxbcrp.2;1.1oxbe5k.5;1.1oxbg41.6;1.1oxbqed.3;1.1oxbrsw.3;1.1oxbsv9.3;1.1oxbuu4.8;1.1oxbw0l.7;1.1oxby96.8;1.1oxbypf.1;1.1oxcvfh.7;1.1oxcwrx.7;1.1oxcy9q.5;1.1oxczlj.3;1.1oxd0x1.6;1.1oxd268.4;1.1oxd3di.7;1.1oxd4av.7;1.1oxna5a.5;1.1oxnbk7.4;1.1oxncfg.8;2.1oxnekb.5;1.1oxnfup.8;1.1oxnhl1.4;1.1oxnj35.1;1.1s3rll0.1;1.1s3rm23.1;1.1s3rmkg.1;1.1s3rmlc.1;1.1s3rmmd.1;1.1s3rnij.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;2.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.6;1.1skvcfl.6;2.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;2.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;2.1skvcfl.2;1.1skvcfl.2;2.1skvcfl.6;2.1skvcfl.6;1.1skvcfl.6;3.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;2.1skvcfl.7;1.1tatjjb.2;1.1tatkwh.2;1.1tatozv.2;1.1tatpj8.2;1.1tats0v.2;1.1tatsnr.2;1.1tattec.2;1.1tau462.2;1.1tau7j7.2;1.1tau7m5.2;1.1tauano.2;1.1tauc3l.2;1.1tauc5m.2;1.1tauc77.2;1.1tauh92.0;1.1tauiy1.0;1.1tauj5r.0;1.1taukks.0;1.1taul2w.0;1.1taul4t.0;1.1taul7c.0;1.1vdimcf.0;1.1vdimff.0;1.1vdimih.0;1.1vdimkr.0;1.1vdimmv.0;1.1vdimrv.0;1.1vdimwk.0;1.1vdo3eu.0;1.1vdo3i2.0;1.1vdo3n4.0;1.1vdo3sw.0;1.1vdo3wh.0;1.1vdo40b.0;1.1vdo45q.0;1.1vdsbkf.4;1.1vdsbmg.4;1.1vdsbne.4;1.1vdsbpe.4;1.1vdsbqw.4;1.1vdsbsk.4;1.1wtw9sn.1;1.1wtwa3r.1;1.1wtwalh.1;1.1wtwb02.1;1.1wtwb14.1;1.1wtwfp4.1;1.1wtwgdh.1;1.1wtwgh3.1;1.1wtwglc.1;1.1wtwgow.1;1.1wtwlr9.0;1.1wtwmo6.0;1.1wtwmsh.0;1.1wtwmws.0;1.1wtwn38.0;1.1wtwn69.0;1.1wtwsif.1;1.1wtwtcs.1;1.1wtwu37.1;1.1wtwu4u.1;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;2.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.6;1.1wuqe3i.6;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.7;3.1wuqe3i.8;1.1wuqe3i.3;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;1.1wuqe3i.5;1.1wuqe3i.4;2.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.4;1.1wuqe3i.4;2.1wuqe3i.7;1.1wuqe3i.3;1.1wuqe3i.4;1.1wuqe3i.4;1.1wuqe3i.4;1.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.3;2.1wuqe3i.8;2.1wuqe3i.5;2.1wuqe3i.4;1.1wuqe3i.8;2.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.6;2.1wuqe3i.6;1.1wuqe3i.3;1.1wuqe3i.5;1.1wuqe3i.4;2.1wuqe3i.4;2.1wuqe3i.5;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.7;1.1wuqe3i.3;1.1wuqe3i.4;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.8;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.7;2.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.6;1.1wuqe3i.1;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;1.1wuqe3i.5;1.1wuqe3i.1;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.7;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.6;3.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.2;3.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.3;1.1wuqe3i.3;2.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.6;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.3;1.1wuqe3i.5;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;2.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.2;2.1wuqe3i.2;2.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1xl35nz.5;1.1xl3f0r.5;1.1xl3f2r.5;1.1xl3f49.5;1.1xl3f63.5;1.1xl3f8o.5;2.1xl3pq1.0;3.1xl3xxl.0;1.1xl43sx.0;1.1xl4d8c.0;1.1xl4dac.0;1.1xl4h9t.3;1.1xl4kj9.3;1.1xl4n0q.3;1.1xl4n24.3;1.1xl4sko.3;1.1xl4ykq.3;1.1xl4ymu.3;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;2.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.4;1.1y9o10w.2;2.1y9o10w.2;1.1y9o10w.2;1.1y9o10w.6;1.1y9o10w.6;1.1y9o10w.2;1.1y9o10w.6;1.1y9o10w.2;2.1y9o10w.2;1.1y9o10w.2;2.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;2.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.6;1.1y9o10w.6;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.1;1.1y9o10w.3;1.1y9o10w.4;2.1z0rn9e.1;1.1z0ro4z.1;2.1z0rr1k.1;1.1z0rsfi.1;1.1z0rtld.1;2.1z0svnx.2;1.1z0svov.2;1.1z0swpj.2;1.1z0sxtc.2;2.1z0syow.2;1.1z0tbq1.2;1.1z0th0s.2;1.1z0th2i.2;1.1z0tp9e.2;1.1z0tq3l.2;1.1z0tv2z.2;1.1z0tv4e.2;1.1z9mzpy.5;1.1z9n7lb.5;1.1z9nfgk.5;1.1z9nnbg.5;1.1z9nncr.0;1.1z9nv7o.0;1.1z9nwre.0;1.1z9o4n2.0;1.1zb9uvd.8;1.1zb9vys.8;1.1zb9x0q.8;1.1zb9y2m.8;1.1zb9yry.8;1.1zb9zht.8;1.1zb9zuo.8;1.1zba087.8;1.1zba0ln.8;1.1zba0yw.8;1.1zba8v4.8;1.1zbags3.8;1.1zbaon7.8;1.1zbaq55.8;1.1zbat1g.8;1.1zbaugn.8;1.1zbaxsz.8;1.1zbb0v4.8;1.1zbb1wt.8;1.1zbb9s0.8;1.1zbbhnu.8;1.1zbbpjo.3;1.1zbbpvh.3;1.1zbethr.3;1.1zbevjh.3;1.1zbez8r.8;1.1zbf0aj.8;1.1zbf2md.7;1.1zbf4w0.7;1.1zbf7c5.8;1.1zbffbx.8;1.1zkudz9.2;1.1zkugbh.2;1.1zkuhrg.2;1.1zkuk0n.7;1.1zkumev.7;1.1zkunqv.7;1.1zkuoxv.7;1.1zkur68.7;1.1zkuswh.7;1.1zkuui5.7;1.1zkuwfb.7;1.1zkuxxm.7;1.1zkv3md.7;1.1zkv55y.7;1.1zkv6wn.7;1.1zkv7lh.7;1.1zkva6u.7;1.1zkvb09.7;1.1zkvfku.6;1.1zkvgj2.6;1.1zkvhnf.6;1.1zkvj0y.7;1.1zkvofe.7;1.1zkvqtv.7;1.1zkwj7a.6;1.1zkwlv0.6;1.1zkwpkr.6;1.1zkws5j.7;1.1zkwshg.7;1.1zkwsrp.7;1.1zkwt2a.3;1.1zkwufl.3;1.1zkwxjl.3;1.1zkwz4w.6;1.1zkx1ba.6;1.1zkx28r.6;1.1zkx2ac.4;1.1zkx5di.4;1.1zkx7q0.4;1.1zkxbdo.4;1.1zkxejr.4;1.1zkxjgd.4;1.1zkxn2s.5;1.1zkxoa4.5;1.1zkxrae.5;1.1zkxsk5.1;1.1zkxx37.1;1.1zkxywp.1;1.1zkysf2.5;1.1zkyufe.5;1.1zkyver.5;2.1zkz0ju.2;1.1zkz32e.2;1.1zkz4pv.6;1.1zkz6vp.6;1.1zkz8lk.6;1.1zkz8qo.6;1.1zkzamz.6;1.1zkze3y.6;1.1zkznec.6;1.1zkzptd.6;1.1zkzreg.6;1.1zkzutb.2;1.1zkzyrf.2;2.1zl04tx.5;1.1zl07sn.5;1.1zl09tz.5;1.1zl0au4.5;1.1zl0eom.5;1.1zl0ga2.5;1.210gy9d.5;1.210gzvv.5;1.210h1j5.5;1.210h1nf.5;1.210h3b9.5;1.210h3da.5;1.210h3f8.5;1.210h8kq.0;1.210ha7r.0;1.210hbul.0;1.210hc08.0;1.210hc2b.0;1.210hc4z.0;1.210hdtr.0;1.210hiti.1;1.210hkhk.1;1.210hm9g.1;1.210hnyz.1;1.210hpnt.1;1.210hpq5.1;1.210hpsi.1;1.23bhv5n.0;1.23bhv9h.0;1.23bhvdl.0;1.23bhvi6.0;1.23bhvm4.0;1.23bhvpe.0;1.23bhvt2.0;1.23bi60d.1;1.23bi645.1;1.23bi67n.1;1.23bi6av.1;1.23bi6da.1;1.23bi6g6.1;1.23bi6js.1;1.23bick7.0;1.23bicqd.0;1.23bicuj.0;1.23bicyc.0;1.23bid2u.0;1.23bid6a.0;1.23bidd0.0;1.24r783y.1;1.24r785s.1;1.24r787n.1;1.24r78a0.1;2.24r78gx.1;1.24r78jd.3;1.24r7at9.1;1.24r7axv.1;1.24r7b47.1;1.24r7bez.1;1.24r7bty.1;1.24r7c0x.1;1.24r7c73.1;1.24r7fcz.5;1.24r7fli.5;1.24r7fsi.5;2.24r7g46.5;1.24r7g80.5;1.24r7gdx.5;1.26q0g7n.1;1.26q0gav.1;1.26q0gd5.1;1.26q0gf2.1;1.26q0ghu.1;2.26q0gmc.1;1.26q0qg1.1;1.26q0qvl.1;1.26q0ray.1;1.26q0rke.1;1.26q0rqx.1;1.26q0s4s.1;1.26q0slk.1;1.26q10s3.1;1.26q110z.1;1.26q116t.1;3.26q11nj.1;1.26q11s3.1;2.290tit9.3;1.290tivd.3;1.290tiyd.3;2.290tj5s.3;1.290tj88.3;1.2913xyw.5;1.2913y0b.5;1.2913y1q.5;1.2913y3o.5;1.2913y8u.5;1.2913yai.5;1.2913yc0.5;1.2918olp.6;1.2918omr.6;1.2918oo3.6;1.2918orh.6;1.2918ost.6;1.2918ouy.6;1.2918owd.6;1.2dax856.2;1.2dax9tc.2;1.2daxbi7.2;1.2daxd88.2;1.2daxews.2;1.2daxezk.2;1.2daxsxp.0;1.2daxulb.0;1.2daxun0.0;1.2daxuoj.0;1.2daxupz.0;1.2daxus7.0;1.2daxwgf.0;1.2day9rs.2;1.2daybfn.2;1.2dayd3r.2;2.2dayesp.2;1.2dayevc.2;1.2eq6hh5.4;1.2eq6ior.4;1.2eq6k76.4;1.2eq6luw.4;1.2eq6mz2.4;1.2eq6oet.4;1.2eqdphl.3;1.2eqdq0r.3;1.2eqdqkw.3;1.2eqdqmq.3;1.2eqdr71.3;1.2eqdr98.3;1.2eqdsel.3;1.2eqrvao.0;1.2eqrvtr.0;1.2eqrwd2.0;1.2eqrwfi.0;2.2eqrxds.0;2.2lu2s1d.2;1.2lu2s6l.2;1.2lu2sel.2;1.2lu2sm8.2;1.2lu2stz.2;1.2lu3atd.3;1.2lu3b1z.3;1.2lu3b6i.3;1.2lu3bbc.3;1.2lu3bfk.3;1.2lu3bne.3;1.2lu3hv6.2;1.2lu3ih4.2;1.2lu3ivf.2;1.2lu3je7.2;1.2lu3jw0.2;1.2lu3kdh.2;1.2lvw2ud.6;1.2lvwb0q.6;1.2lvwiyq.6;1.2lvwqw6.1;1.2lvwqyv.1;1.2lvwr1i.1;2.2lvwr62.1;1.2lvws2f.5;1.2lvws5x.5;1.2lvws98.5;1.2lvwsbp.5;1.2lvwsdy.5;2.2lvx0g4.6;1.2lvx0jf.6;1.2lvx0lx.3;1.2lvx8kq.3;1.2lvxa48.5;1.2lvxbgc.5;1.2lvxbjf.2;1.2lvxcxv.2;1.2lvxef1.2;1.2lvxlb3.4;1.2lvxmqa.4;1.2lvxo6m.4;1.2lvxobz.4;1.2lvxpvg.2;1.2lvxrng.2;1.2lvxruj.6;1.2lvxtkt.7;1.2lvxtoo.7;1.2lvxv7j.3;1.2lvxwry.3;1.2lvxycc.7;1.2lvxzoz.7;1.2lvy12t.2;1.2lvy2eg.5;1.2lvy3pj.4;1.2lvy3s3.4;3.2lvy6vk.1;1.2lvy6xc.2;1.2lvy8cc.2;1.2lvy9ch.1;1.2lvy9dy.2;1.2lvybdt.2;1.2lvydjy.2;1.2lvyfmw.2;1.2lvyhon.2;1.2lvyjmq.2;1.2lvylmk.2;1.2lvyn5m.7;1.2lvyovl.7;1.2lvyqk4.2;1.2lvys7w.2;1.2lvyu19.2;1.2lvyvus.1;1.2lvyy26.1;1.2lvyzkp.1;1.2lvz1h8.1;1.2ly1fqy.2;1.2ly1paw.2;1.2ly1x8j.2;1.2ly1xsm.2;1.2ly25tk.6;1.2ly2dwy.3;1.2ly2ey0.0;1.2ly2n6i.0;1.2ly2xee.1;1.2ly35i8.1;1.2ly3dn3.1;1.2ly3dqu.1;1.2ly3du2.0;1.2ly3fbz.0;1.2ly3hd5.1;1.2ly3pk5.0;1.2ly3ro9.0;1.2ly3sda.0;1.2ly3t4a.1;1.2ly3vo8.2;1.2ly3y2y.2;1.2ly40eo.2;1.2ly42v5.1;1.2ly4448.1;1.2m1x6ar.2;1.2m1x6dp.2;1.2m1x6gu.1;1.2m1x6jc.1;1.2m1x6mw.4;1.2m1x6q0.3;1.2m1x6uy.2;1.2m1x6x4.2;1.2m1x6zn.1;1.2m1x73l.0;1.2m1x75t.0;1.2m1x77f.0;1.2m1x79t.0;1.2m1x7cs.0;4.2m1x7ni.0;1.2m1x7r2.0;1.2m1x7u1.0;1.2m1x7vo.0;1.2m1x7yx.0;1.2m1x82u.0;1.2m1x868.0;2.2m1x8b2.1;1.2m1x8d9.1;1.2m1x8f3.1;1.2m1x8hx.1;1.2m1x8l2.1;2.2m1x8on.1;1.2m1x8qt.2;2.2m1x8wy.3;1.2m1x91i.2;1.2m1x93i.5;1.2m9rgx4.1;1.2m9rgz3.1;2.2m9rh2s.1;1.2m9rh44.1;1.2m9rh5j.1;1.2m9rh70.1;1.2m9rh9a.1;1.2m9rhas.1;1.2m9rhds.1;1.2m9rhfg.1;1.2m9rhht.1;1.2m9rhki.1;1.2m9rhn7.1;1.2m9rhpd.1;1.2m9rhru.1;1.2me9kp7.1;1.2me9kru.1;2.2me9kxz.1;1.2me9l1g.1;1.2me9l4u.1;1.2me9l77.1;1.2me9la6.1;1.2me9ld6.1;1.2me9lfo.1;1.2me9lhj.1;1.2me9lk6.1;1.2me9lmp.1;1.2qtrjkn.6;1.2qtrl51.8;1.2qtrndq.8;1.2qtrpsc.7;1.2qtrqkh.7;1.2qtryow.6;1.2qts6p6.5;1.2qtsese.5;1.2qtsmt9.8;1.2qtsp57.3;1.2qtsq89.7;1.2qtsrka.5;1.2qtssw6.8;1.2t41zvl.3;1.2t420im.3;2.2t4211a.3;1.2t4219s.3;1.2t421kj.3;1.2t421us.3;1.2t48m9j.2;1.2t48mxy.2;1.2t48nd8.2;1.2t48nqk.2;1.2t48oaf.2;1.2t48ots.2;1.2t48pca.2;1.2t4d89x.0;1.2t4d8zq.0;1.2t4d99f.0;1.2t4d9kk.0;1.2t4d9yw.0;1.2t4da9d.0;1.2t4dakj.0;1.2t50keu.6;1.2t50mg6.3;1.2t50o4m.4;1.2t50p63.4;1.2t50s21.4;1.2t50ugw.7;1.2t50wiz.7;1.2t50xjm.8;1.2t50yve.7;1.2t5109y.4;1.2t511ir.7;1.2t512pe.7;1.2t51bww.5;1.2t51e24.8;1.2t7lvh8.7;1.2t7lwlq.7;1.2t7m4nx.6;1.2t7m62v.6;1.2t7m6uv.6;1.2t7m8x3.6;1.2t7mbhv.7;1.2t7mcr8.7;1.2t7md9b.4;1.2t7mfhk.5;1.2t7mhbl.8;1.2t7mi8x.8;1.2t7mj57.8;1.2t7mkew.6;1.2uh2d1y.1;1.2uh2d3k.1;1.2uh2d4w.1;1.2uh2d6i.1;1.2uh2d81.1;1.2uh2d9i.1;1.2uh2dbf.1;1.2uh2ne4.7;1.2uh2nhh.7;1.2uh2nk0.7;1.2uh2nmn.7;1.2uh2np5.7;1.2uh2nsu.3;1.2uh2nvc.8;1.2uh2xq8.3;1.2uh2xvf.8;1.2uh2y3p.3;1.2uh2ycl.7;1.2uh2yly.7;1.2uh2yun.8;1.2uh2z1m.8;1.2ynr0v1.7;1.2ynr0yi.7;1.2ynr11x.7;1.2ynr14i.7;1.2ynr17m.8;1.2ynr1by.8;1.2ynr1ff.8;1.2ynr1jy.6;1.2ynr1ny.6;1.2ynr1rw.6;1.2ynr1uv.4;1.2ynr1zk.4;1.2ynr22a.4;1.2ynr25l.4;1.2ynr29r.4;1.2ynr2cq.4;1.2ynr2kt.6;1.2ynr2or.6;1.2ynr2st.6;1.2ynr2vk.4;1.2ynr30s.4;1.2ynr33p.4;1.2ynr37c.4;1.2ynr3bg.6;1.2ynr3ej.6;1.2ynr3j4.6;1.2ynr3mr.6;1.2ynr3q3.7;1.2ynr3sb.7;1.2ynr3v2.7;1.2ynr3x4.7;1.2ynr403.5;1.2ynr42h.5;1.2ynr451.5;1.2ynr484.5;1.2ynr4bh.5;1.2ynr4fi.5;1.2ynr4i4.5;1.2ynr4kq.7;1.2ynr4q2.7;1.2ynr4sw.7;1.2ynr4ww.7;1.2ynr51h.8;1.2ynr55s.8;1.2ynr5ad.8;1.2ynr5dp.6;1.2ynr5he.6;1.2ynr5l3.6;1.2ynr5o0.8;1.2ynr5rj.8;1.2ynr5vm.7;1.2ynr5zd.7;1.2ynr64r.7;1.2ynr67w.7;1.2ynr6bn.7;1.2ynr6ei.7;1.2ynr6gd.7;1.2yquhw5.8;1.2yqui06.4;1.2yqui3q.6;1.2yqui6j.6;1.2yqui8l.8;1.2yquibm.6;1.2yquifh.7;1.2yqutq4.8;1.2yquty5.8;1.2yquu4t.7;1.2yquudq.6;1.2yquuje.5;2.2yquute.6;1.2yqv3mu.4;3.2yqv4wx.8;1.2yqv58l.6;1.2yqv63j.5;1.2yqv6ue.8;1.30k9bxb.4;1.30k9c4r.4;1.30k9caf.3;1.30k9cg1.4;1.30k9cl0.3;1.30k9cpc.3;1.30k9cuk.6;1.30ka3a6.6;1.30ka3g4.6;1.30ka3no.7;1.30ka3rr.7;1.30ka3x9.6;1.30ka437.4;1.30ka4de.6;1.30karqf.7;1.30kasar.7;1.30kaskf.8;1.30kasxs.5;1.30kat82.8;1.30katk2.6;1.30kattc.5;1.31xp2dj.8;1.31xp2o1.7;1.31xp2xx.7;1.31xp3a9.8;2.31xp3zz.7;1.31xp4fu.7;1.31xpqfy.7;1.31xpqz0.7;1.31xpr6s.7;1.31xpsb0.5;1.31xpunt.7;1.31xpuvy.5;1.31xpv84.5;1.31xqbhn.6;1.31xqc2w.6;2.31xqcu0.6;1.31xqddc.5;1.31xqdys.6;1.31xqek2.7;1.36g5w85.5;1.36g5wdz.5;1.36g5wio.5;1.36g5wph.5;1.36g5wuv.5;1.36g5x2l.5;1.36g5x8l.5;1.36g6k1v.3;1.36g6kh2.3;1.36g6kqh.3;1.36g6l2w.3;1.36g6lbh.3;2.36g6lu5.3;1.36g70mt.4;1.36g70u5.4;1.36g7161.4;1.36g71dz.4;1.36g71oe.4;1.36g722a.4;1.36g72eo.4;2.3dnjl56.3;1.3dnjl74.3;1.3dnjl8o.4;1.3dnjlb9.6;1.3dnjlcr.3;1.3dnjldz.5;1.3dnjlf9.5;1.3dnjlga.4;1.3dnjlht.4;1.3dnjlk2.4;1.3dnjlm5.7;1.3dnjlo0.8;2.3dnjlr4.5;2.3dnjlt4.3;1.3dnjltx.4;1.3dnjlvh.4;1.3dnjlx0.5;1.3dnjly3.5;1.3dnjlz7.4;1.3dnjm18.5;1.3dnjm2h.3;1.3dnjm44.8;1.3dnjm5n.4;1.3dnjm6v.5;1.3dnjm7p.5;1.3dnjm9a.8;1.3dnjmaf.8;1.3dnjmbm.5;1.3dnjmcz.5;1.3dnjmei.4;1.3dnjmgu.8;1.3dnjmie.4;1.3dnjml1.6;1.3dnjmnh.6;1.3dnjmp2.7;1.3dnjmro.7;1.3dnjmsv.7;1.3dnjmu1.7;1.3dnjmuz.7;1.3dnjmw1.7;1.3dnjmx8.7;1.3dnjmyf.8;1.3dnjn01.7;3.3dnjn43.7;1.3dnjn58.4;3.3dnjn8y.8;1.3g0e0z2.3;1.3g0e13y.3;1.3g0e189.3;1.3g0e1bx.6;1.3g0e1ln.6;1.3g0e1wu.8;1.3g0e260.3;1.3g0erdc.6;1.3g0erhu.5;1.3g0erne.7;1.3g0errl.4;1.3g0eruw.5;1.3g0ery0.8;1.3g0es2x.8;2.3g0fezy.8;1.3g0ff2n.8;1.3g0ff57.5;1.3g0ff95.8;1.3g0ffcs.8;1.3g0fff5.5;1.3gdjqsf.7;1.3gdjsid.7;1.3gdjtoy.7;1.3gdjts2.7;1.3gdjtwn.7;1.3gdjzmd.7;1.3gdjzof.7;1.3gdk0xi.7;1.3gdk2a9.7;1.3gdk3y9.7;1.3gdk5dy.7;1.3gdk5h5.7;1.3gdk638.7;1.3gdk7ck.7;1.3gdk7xg.7;1.3gdk80o.7;1.3gdk8jk.7;1.3gdk8lr.7;1.3ixwd8f.7;1.3ixwd9s.7;1.3ixwdb2.7;1.3ixwdcq.7;1.3ixwdex.7;1.3ixwdh7.7;1.3ixwdje.5;1.3ixwdl3.5;1.3ixwdn1.5;1.3ixwdp7.7;1.3ixwdrn.7;1.3ixwdt4.7;1.3ixwdv7.8;1.3ixwdwe.8;1.3ixwdxl.8;1.3ixwdys.7;1.3ixwe0p.7;1.3ixwe1x.7;1.3ixwe3j.5;1.3ixwe5o.5;1.3ixwe7b.5;2.3ixwebi.6;1.3ixwedp.6;1.3ixwefs.6;1.3ixwehk.6;1.3ixwejj.6;1.3ixweld.7;1.3ixwemz.7;1.3ixweom.7;1.3ixweqi.6;1.3ixwerx.6;1.3ixwet7.6;1.3ixweui.7;1.3ixwevv.7;1.3ixwexx.7;1.3ixwez9.7;1.3ixwf1c.7;1.3ixwf2y.7;2.3ljyjdr.5;1.3ljyjf9.7;1.3ljyjgy.6;1.3ljyjit.5;1.3ljyjjy.6;2.3ljyjno.8;1.3ljyjp2.5;5.3lk8zc1.6;2.3lk8zf4.2;1.3lk8zg9.2;2.3lk8ziy.5;2.3lk8zlp.6;1.3lk8zna.7;1.3lk8zok.4;1.3lk8zq0.4;1.3lk8zrg.7;1.3lk8zso.7;1.3lk8zu8.7;1.3lk8zvx.7;1.3lk8zxy.8;1.3lk8zz0.7;1.3lk9003.7;1.3lk901j.7;2.3lk903t.2;2.3lk9060.2;1.3lkvmta.0;1.3lkvmvq.2;1.3lkvmxu.0;1.3lkvn0f.7;1.3lkvn2n.2;1.3lkvn4o.1;1.3lkvn6f.1;1.3lkvn7y.1;1.3lkvn9l.1;1.3lkvnbs.1;1.3nae07a.6;1.3nae09t.6;1.3nae0bc.6;1.3nae0d8.6;2.3nae0gu.2;1.3nae0ic.2;1.3nae0jn.2;1.3nae0l5.2;1.3nae0mp.2;1.3nae0o3.2;1.3nae0pn.2;1.3nae0rr.7;1.3nae0tk.7;1.3nae0vd.7;1.3nae0wm.7;1.3nae0xn.7;1.3nae10c.7;1.3nae12o.7;3.3nae17y.7;1.3nae19q.8;1.3nae1b9.7;1.3nae1d8.7;1.3nae1ep.7;1.3nae1fu.7;1.3nae1go.7;1.3nae1hz.2;1.3nae1jv.2;1.3nae1lj.2;1.3nae1md.2;1.3nbcyml.3;2.3nbcyq7.3;1.3nbcyr4.3;1.3nbcysz.6;1.3nbcyuz.5;1.3nbcyw6.6;1.3nbcyxb.5;1.3nbcyys.6;1.3nbcz07.7;1.3nbcz1c.6;1.3nbcz2l.6;1.3nbcz3y.5;1.3nbcz55.5;1.3nbcz68.5;1.3nbcz7l.5;1.3nbcz8m.4;1.3nbcz9x.4;1.3nbczbh.4;1.3nbczdf.4;1.3nbczev.4;1.3nbczg8.4;1.3nbczh2.4;1.3nbczic.4;1.3nbczjj.7;1.3nbczks.7;1.3nbczmf.7;1.3nbcznt.2;1.3nbczpt.2;1.3nbczr1.2;1.3nbczrx.2;1.3nbcztd.2;4.3nbuehi.2;1.3nbuej9.6;1.3nbuel9.6;1.3nbuemu.2;1.3nbueoc.7;1.3nbueps.6;1.3nbuerl.6;1.3nbuetq.6;1.3nbuevl.6;1.3nbuex3.7;1.3nbuezs.7;1.3nbuf1k.7;1.3nbuf3p.7;1.3nbuf5k.6;1.3nbuf7q.6;1.3nbuf9p.6;1.3nbufbg.6;1.3nbufde.7;1.3nbufeo.7;1.3nbufg9.7;1.3nbufhr.7;1.3nbufj0.6;1.3nbufl0.6;1.3nbufna.6;1.3nbufpm.6;1.3nbufro.2;1.3nbufti.2;1.3nbufvn.2;2.3nedgg4.6;1.3nedgq1.6;1.3nedgti.6;1.3nedgwi.6;2.3nedh0s.2;1.3nedh2b.2;2.3nedh5u.6;1.3nedh80.6;1.3nedhar.6;1.3nedhc3.6;1.3nedhdm.7;1.3nedhg1.7;1.3nedhig.7;3.3nedhn2.7;1.3nedhnx.7;1.3nedhpu.7;1.3nedhr6.6;1.3nedht2.6;1.3nedhu3.6;2.3nedhwt.7;1.3nedhzi.7;1.3nedi1b.7;1.3nedi4h.7;2.3nedi86.3;1.3nedia8.3;1.3nedibf.3;1.3ptyuba.4;1.3ptyume.4;1.3ptyuy2.4;1.3ptyvcx.4;1.3ptyvob.4;1.3ptyw5u.4;1.3ptywkf.4;2.3pu00ui.5;1.3pu01bg.5;1.3pu01ms.5;1.3pu01vn.5;1.3pu0261.5;1.3pu02j0.5;1.3pu136c.5;1.3pu13hk.5;1.3pu13xl.5;1.3pu147l.5;1.3pu14lv.5;1.3pu14z4.5;1.3pu159u.5;1.3pvrdx8.4;1.3pvre27.4;1.3pvreb7.4;1.3pvrek4.4;1.3pvrerw.4;1.3pvrey1.4;1.3pvrf5h.4;1.3pvs89a.5;1.3pvs8hc.5;1.3pvs8oz.5;1.3pvs8xx.5;1.3pvs96v.5;1.3pvs9do.5;1.3pvs9l0.5;1.3pvsw40.5;1.3pvsxbp.5;1.3pvsy36.5;1.3pvszim.5;1.3pvt0ie.5;1.3pvt0sh.5;1.3pvt136.5;1.3rb6any.4;1.3rb6arz.4;1.3rb6avp.4;1.3rb6azi.4;1.3rb6b3t.4;1.3rb6b8f.4;1.3rb6be6.4;1.3rb71gw.5;1.3rb7232.5;1.3rb72ad.5;1.3rb72m5.5;1.3rb72u8.5;1.3rb7348.5;1.3rb73dh.5;1.3rb7ong.5;1.3rb7pc2.5;1.3rb7pny.5;1.3rb7qli.5;1.3rb7rhg.5;1.3rb7s7y.5;1.3rb7sgv.5;1.3sr2n7n.3;1.3sr2ncd.3;1.3sr2ngm.3;1.3sr2njr.3;1.3sr2nos.3;1.3sr2nr5.3;1.3sr2nu0.3;1.3sr355v.4;1.3sr36ea.4;1.3sr37r2.4;1.3sr37ys.4;1.3sr389z.4;1.3sr38jh.4;1.3sr38ti.4;1.3sr3wqk.4;1.3sr3xpq.4;1.3sr3yqm.4;1.3sr3zzq.4;1.3sr40q3.4;1.3sr4112.4;1.3sr41ax.4;1.3u6fmb6.5;1.3u6fme8.5;1.3u6fmi5.5;1.3u6fmmr.5;1.3u6fmp0.5;1.3u6fmrm.5;1.3u6fmwk.5;1.3u6gxkt.4;1.3u6gxpb.4;1.3u6gxta.4;1.3u6gxwy.4;1.3u6gxzg.4;1.3u6gy2h.4;1.3u6gy52.4;1.3u6hfy6.3;1.3u6hg87.3;1.3u6hggq.3;1.3u6hgo2.3;1.3u6hgsb.3;2.3u6hh1q.3;1.40k1pzo.4;1.40k1q93.4;1.40k1qgk.4;1.40k1qsu.4;1.40k1rc0.4;1.40k1rwj.4;1.40k1s6s.4;2.40k2zh4.4;1.40k305r.4;1.40k30n5.4;2.40k31ob.4;1.40k3206.4;1.40k42qa.5;1.40k43eg.5;1.40k445f.5;1.40k44qj.5;1.40k451y.5;1.40k45ei.5;1.40k45om.5;1.41bnyw2.5;1.41bnzp1.5;1.41bo0rq.5;1.41bo1eq.5;1.41bo1xc.5;1.41bo2ke.5;1.41bo32a.5;1.41bpapf.5;1.41bpbxz.5;1.41bpcvp.5;1.41bpdxy.5;1.41bpg54.5;2.41bphis.5;2.41bqpb7.6;1.41bqr7k.6;5.4t3g06u.2;1.4t49ms1.2;1.4x886qf.2;1.4zlt3m7.2;1.4zmfb21.2;1.511ukdn.2;1.52gkn78.2;1.52ikjpk.2;1.559mckf.4;1.559mcnv.4;1.559mcqk.4;1.559mcvi.4;1.559mcyu.4;1.559md3r.4;1.559md9h.4;1.559nqiy.4;1.559nqu0.4;1.559nraz.4;1.559nrpt.4;1.559nrz0.4;1.559ns5c.4;1.559nsi0.4;1.559oxjd.3;1.559oxsp.3;1.559oy4q.3;1.559oyg6.3;1.559oyqf.3;1.559oyvt.3;1.559oz8i.3;1.55e2dch.4;1.55e2dhe.4;1.55e2dke.4;2.55e2dru.4;1.55e2dug.4;1.55e2dy6.4;1.55e30bv.4;1.55e30uc.4;1.55e31us.4;1.55e32pt.4;1.55e3394.4;1.55e34fi.4;1.55e34wf.4;1.55e3tuf.3;1.55e3ulu.3;1.55e3v8b.3;1.55e3w5e.3;1.55e3x99.3;1.55e3ybf.3;1.55e3ywb.3;1.570pgnj.2;1.57aoz6f.3;1.57aozct.3;1.57aozi5.3;1.57aozpm.3;1.57aozuz.3;1.57aozzl.3;1.57ap05v.3;1.57aq0ix.3;1.57aq10f.3;1.57aq1mo.3;1.57aq20n.3;1.57aq2b3.3;1.57aq2sv.3;1.57aq3io.3;1.57ar4mw.3;1.57ar4uw.3;1.57ar53r.3;1.57ar5bs.3;1.57ar5h2.3;1.57ar5p7.3;1.57ar609.3;1.586ul1m.3;1.586um3o.3;1.586umnr.3;1.586umut.3;1.586un0c.3;1.586uneu.3;1.586unku.3;2.586vkev.5;1.586vlgv.5;1.586vlqv.5;1.586vmf8.5;1.586vmpz.5;1.586vnb4.5;1.586wggp.4;1.586wh9f.4;1.586whef.4;1.586wi8p.4;1.586wiry.4;1.586wiyg.4;1.586wj57.4;1.5azt54q.3;1.5azt681.3;1.5azt6s6.3;1.5azt7ii.3;1.5azt88u.3;1.5azt9a7.3;1.5azta9i.3;1.5azuc8d.3;1.5azudl9.3;1.5azuffo.3;1.5azufv4.3;1.5azuhfg.3;1.5azuib0.3;1.5azuj29.3;1.5azvx5l.3;1.5azvyfq.3;1.5azw0cj.3;1.5azw15i.3;1.5azw2dh.3;1.5azw3hk.3;1.5azw4qa.3;1.5b1jf89.4;1.5b1jfk1.4;1.5b1jg54.4;1.5b1jgc2.4;1.5b1jgp2.4;1.5b1jh3p.4;1.5b1jhg0.4;1.5b1knfc.5;1.5b1kny3.5;1.5b1kodh.5;1.5b1kovm.5;1.5b1kp6w.5;1.5b1kpga.5;1.5b1kq0d.5;1.5b1lwk0.4;1.5b1lwwr.4;1.5b1lxbq.4;1.5b1lxmq.4;1.5b1ly1l.4;1.5b1lyec.4;1.5b1lyu1.4;1.5ch2f8f.4;1.5ch2fkm.4;1.5ch2fpv.4;1.5ch2g0s.4;1.5ch2gcr.4;1.5ch2gt4.4;1.5ch2h49.4;1.5ch3bzq.5;1.5ch3ci2.5;1.5ch3d0x.5;1.5ch3dp3.5;2.5ch3eij.5;1.5ch3en9.5;1.5ch48hh.4;1.5ch49zf.4;1.5ch4b7y.4;1.5ch4be3.4;1.5ch4c41.4;1.5ch4df2.4;1.5ch4e4r.4;1.5eji410.4;1.5eji4l3.4;1.5eji572.4;1.5eji5sw.4;1.5eji6d0.4;1.5eji77a.4;1.5eji7qx.4;1.5ejjxp0.3;1.5ejjytz.3;1.5ejjzew.3;1.5ejjzv9.3;1.5ejk055.3;1.5ejk18q.3;1.5ejk1u4.3;1.5ejlnm0.5;1.5ejlnvj.5;1.5ejlo9v.5;1.5ejloo1.5;1.5ejlp3w.5;1.5ejlpoa.5;1.5ejlq0l.5;2.5fc70xp.4;1.5fc713n.4;1.5fc71e7.4;1.5fc71rs.4;1.5fc72cs.4;1.5fc72xc.4;1.5fc7zp8.4;1.5fc81s2.4;1.5fc81yt.4;1.5fc826a.4;1.5fc82uc.4;1.5fc83va.4;1.5fc85d6.4;1.5fc8ycm.5;1.5fc8z90.5;1.5fc8zvj.5;1.5fc906j.5;1.5fc90qh.5;1.5fc91pm.5;1.5fc92a4.5;2.5gr5wvj.6;2.5gr5xas.6;1.5gr5xgs.6;1.5gr5xqb.6;1.5gr5xya.6;1.5gr73fb.6;1.5gr75eg.6;1.5gr77kq.6;1.5gr79si.6;1.5gr7bnu.6;1.5gr7dsn.6;1.5gr7f7s.6;2.5gr8afc.6;3.5gr8cri.6;3.5v81ejh.5;1.5v81ejh.2;1.5v81ejh.1;1.5v81ejh.1;1.5v81ejh.1;1.5v81ejh.6;1.5v81ejh.1;2.5v81ejh.5;1.5v81ejh.5;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.7;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;2.5vcab1z.1;1.5vcab1z.3;1.5vcab1z.7;d.5x3gdky.5;2.5x3gdky.2","mask":{"17":{"title":"JavaScript 闭包为何能让两个计数器各自记住状态？"},"203":{"title":"大客户服务器重启、维修与内部资源平台（如 EVA）操作如何管控风险并汇总故障？"},"222":{"title":"为什么选择公有云售后技术支持岗位？"},"236":{"title":"客户提出的扩容数量远超估算，该怎么处理？"},"239":{"title":"技术岗位面试如何准备与表达？"},"265":{"title":"为什么框架不断变化，计算机基础仍值得长期学习？"},"274":{"title":"关系模型与 SQL 的声明式查询有哪些长期价值？"},"278":{"title":"运维【本质】Linux 为什么适合许多服务器工作负载？重新设计服务器操作系统时，哪些值得借鉴？"},"280":{"title":"运维【演化】为什么规模扩大时经常采用自动化、DevOps与云原生？人工运维的边界和选型依据是什么？"},"281":{"title":"网络【诞生】网络协议为何普遍采用分层与标准化？二者分别解决什么问题？"},"283":{"title":"网络【边界】HTTP/1.1、HTTP/2、HTTP/3分别解决哪些传输问题？队头阻塞有什么区别？"},"288":{"title":"前端框架【演化】SPA、SSR、SSG与微前端各解决哪些问题？它们如何兼容与取舍？"},"291":{"title":"后端框架【本质】REST架构风格和GraphQL分别解决什么问题？如何选型？"},"301":{"title":"分布式【诞生】什么时候需要分布式？与单体相比有哪些新的成本？"},"310":{"title":"大数据【本质】MapReduce、Spark、Flink 分别如何处理数据？怎样选型？"},"324":{"title":"移动端【演化】为何会发展跨平台框架？技术选择应看哪些长期因素？"},"359":{"title":"TCP 三次握手的过程及状态？握手报文能否携带数据？"},"401":{"title":"Java 双重检查锁单例为什么必须 volatile？如何正确发布懒加载实例？"},"430":{"title":"高级：高并发计数器与本地缓存如何选同步机制？如何验证正确性与性能？"},"468":{"title":"BERT 的 MLM/NSP：15% 是预测目标还是全部替换成 [MASK]？"},"521":{"title":"为什么在 WinForms/WPF 里用 .Result/.Wait() 可能让 async 方法死锁？Console/ASP.NET Core 有何区别，如何避免？"},"541":{"title":"TCP 长度前缀协议遇到半个消息头/两个消息同 read，怎样正确解码？"},"621":{"title":"混合检索与重排序的区别？RRF 和分数融合有什么边界？"},"641":{"title":"Java CAS 与 ABA：下面哪项描述正确？"},"645":{"title":"MySQL InnoDB：关于一致性读的版本可见性，哪项正确？"},"653":{"title":"DNS 解析与缓存：下列哪项正确？"},"715":{"title":"Angular 的双向数据绑定与变更检测：Zone.js 和 Zoneless 有何区别？"},"719":{"title":"npm 构建环境有 TypeScript，而生产环境只部署产物，依赖与版本如何配置？"},"790":{"title":"搜索系统的召回与排序：粗排、精排和重排怎样配合？"},"840":{"title":"Active Directory 域控制器、黄金票据与白银票据是什么安全风险？"},"857":{"title":"缓存命中与 fetch 未命中的异步完成时序不同，如何统一调用契约并避免竞态？"},"871":{"title":"Git 常用操作如何逐项辨析？","type":"简答题"},"872":{"title":"浏览器任务与微任务：逐项判断常见回调","type":"简答题"},"877":{"title":"Bash 特殊参数、默认值替换和命令替换，下列哪项正确？"},"895":{"title":"分布式锁选型：下列说法正确的是？"},"902":{"title":"InnoDB 的 B+树式索引为何适合范围扫描？页宽与主键宽度怎样影响成本？"},"910":{"title":"数据库写入成功、缓存失效失败或读副本延迟时，怎样恢复数据一致性？"},"913":{"title":"首次打开网页很慢，如何用关键路径时序区分网络、服务器与浏览器渲染？"},"947":{"title":"闭包与内存泄漏：反复进入页面后监听器持续增加怎么排查？"},"955":{"title":"JavaScript：let 的暂时性死区与 const 对象属性，下列哪项正确？"},"965":{"title":"已知二叉树中序和前序遍历，求后序遍历"},"974":{"title":"提示词设计：关于示例、推理与输出校验，哪个说法正确？"},"979":{"title":"Java早期设计解决了哪些跨平台和内存管理问题？"},"980":{"title":"JVM的核心抽象是什么？字节码与运行时如何支持可移植性和多语言？"},"1022":{"title":"WSGI 和 ASGI 有什么区别？Flask 在哪些场景适合迁移到原生 ASGI 框架？"},"1026":{"title":"Express 4/5 的错误处理中间件为何使用四个参数？async 路由异常分别如何传递？"},"1027":{"title":"Node.js 的 JavaScript 执行通常单线程，Express 服务怎样利用多核？cluster 有哪些坑？"},"1028":{"title":"Express 与 Fastify 的性能设计有何区别？什么时候值得迁移？"},"1040":{"title":"TypeScript 装饰器（Decorator）的原理是什么？为什么某些依赖注入框架需要反射元数据？"},"1053":{"title":"Vite 开发时用原生 ESM，为什么生产构建仍要打包？Rollup 与 Rolldown 如何演进？"},"1058":{"title":"Next.js 的 Middleware（Next.js 16 起称 Proxy）运行在哪？为什么不宜在这里做重业务逻辑？"},"1088":{"title":"行为面试：哪段回答最符合 STAR 的表达？"},"1095":{"title":"腾讯云 CLB 会话保持：下列哪项正确？"},"1101":{"title":"Spring Bean 三种初始化回调，通常哪种顺序正确？"},"1115":{"title":"Spring 事务传播：REQUIRED 和 REQUIRES_NEW 的区别"},"1131":{"title":"HTTP 缓存：下面哪项正确？"},"1133":{"title":"如何用Service Worker实现可靠离线及更快重复访问？与HTTP缓存有何边界？"},"1138":{"title":"systemd 的 enable 与 start：哪项正确？"},"1141":{"title":"为什么许多现代 Linux 发行版采用 systemd？相对 SysVinit 的改进与取舍是什么？"},"1150":{"title":"Kafka 顺序性与业务键，哪个说法正确？"},"1151":{"title":"Kafka消费者为何会重复消费？如何实现业务幂等并避免漏处理？"},"1153":{"title":"Kafka为何适合高吞吐日志流？顺序IO、页缓存和零拷贝如何配合？"},"1155":{"title":"Kafka 消费位移：哪种说法正确？"},"1157":{"title":"浏览器动画属性和渲染步骤，哪个说法正确？"},"1161":{"title":"Cookie 与 Web Storage 区别，哪个说法正确？"},"1173":{"title":"Vue 3：关于 ref 与 reactive 的用法，下列哪项正确？"},"1180":{"title":"大模型推理 KV Cache 与显存占用，哪个描述合理？"},"1186":{"title":"行为面试：如何表达真实、可改进的短板？"},"1246":{"title":"MyBatis 与 JPA/Hibernate、Spring 事务集成，哪个说法正确？"},"1333":{"title":"TCP 为什么用三次握手建立连接？为什么正常关闭常见四次报文交互？"},"1405":{"title":"原始 BERT 与 GPT 的编码/训练目标有何区别？自回归训练为何需要因果掩码？"},"1412":{"title":"MongoDB 与关系数据库：下列哪项正确？"},"1419":{"title":"CSS 盒模型：下列哪项正确？"},"1426":{"title":"Java == 和 equals()：下列哪种说法准确？"},"1497":{"title":"Vite 插件机制与 Rollup/Rolldown 插件是什么关系？生产构建为什么仍需要打包器？"},"1574":{"title":"订单分析数仓：用星型还是雪花模型，如何保证聚合不重复？"},"1580":{"title":"两部门报表口径不一致，怎样用数据治理与血缘查证并建立质量闭环？"},"1582":{"title":"对象池（Object Pool）在游戏里解决什么问题？请描述特效或棋子对象池的实现思路。"},"1591":{"title":"用 Solidity 写一个教学版 Ownable 权限状态示例，并说明重入边界。"},"1649":{"title":"授权内网安全评估中，怎样以最小权限识别关键资产并核验防护？"},"1667":{"title":"AMM与订单簿为何不同？无常损失是什么（并非协议的目的）？"},"1708":{"title":"LL-HLS、HTTP-FLV、WebRTC观看直播：如何比较实际延迟和选型？"},"1711":{"title":"跨iOS/Android/Windows音视频SDK如何划分共享内核与平台适配层？"},"1713":{"title":"连麦媒体架构中端侧合成、SFU选择性转发与MCU集中混合有何区别？"},"1729":{"title":"预言机价格异常与短时流动性风险：TWAP、多源聚合和熔断如何防护？"},"1893":{"title":"流式大模型 JSON 只输出了一半就中断，如何验证、重试与交付？"},"2055":{"title":"Babel转译后旧浏览器仍缺少Promise/includes怎么办？Babel 7与Babel 8的polyfill配置有何区别？"},"2077":{"title":"云上出口网关加速已配置白名单，仍无法访问特定外部服务，如何合规排查？"},"2104":{"title":"npm 组件库为何需要 peerDependencies？如何验证与宿主版本兼容？"},"2105":{"title":"npm semver 与 lockfile，哪个说法正确？"},"2113":{"title":"JMeter 线程数与 Ramp-Up：下面哪项正确？"},"2142":{"title":"出现 unrecognized selector sent to instance 崩溃时，如何理解消息转发并安全修复？"},"2147":{"title":"文件上传在什么条件下可能形成远程代码执行风险？如何设计防御并无害验证？"},"2148":{"title":"为什么文件名黑名单不可靠？如何以规范化、允许列表和存储隔离控制风险？"},"2149":{"title":"为什么只校验 Content-Type 或文件签名不足以保证上传安全？如何提高格式校验可靠性？"},"2152":{"title":"文件上传在校验与发布之间为什么容易出现竞态？如何设计安全状态机？"},"2175":{"title":"SAST 与 DAST 的核心区别、适用范围和覆盖局限是什么？为何需要组合？"},"2176":{"title":"动态应用安全测试（DAST）的边界，哪项正确？"},"2177":{"title":"如何为真实生产 Web 系统规划安全评估，并在隔离环境进行动态验证以避免事故？"},"2183":{"title":"YARN 调度职责，以下哪项正确？"},"2191":{"title":"ESLint flat config 中 ignores 的区别，哪个说法正确？"},"2193":{"title":"编程题：写ESLint flat config：JavaScript项目启用recommended，测试文件仅放宽指定规则并保留no-undef，所有dist目录全局忽略。"},"2197":{"title":"FinOps：以下哪项主要属于费率优化？"},"2205":{"title":"Android Service 启动与绑定的生命周期，哪个说法正确？"},"2214":{"title":"DPO 偏好对齐方法，哪项描述符合原论文？"},"2218":{"title":"NTLM 凭据泄露为何可能造成 Pass-the-Hash 风险？蓝队如何防御？"},"2219":{"title":"Kerberos 黄金票据与白银票据的信任边界是什么？如何检测和防护？"},"2220":{"title":"防火墙已做网段隔离，为何仍需识别异常协议隧道？蓝队如何治理？"},"2223":{"title":"Windows 远程服务工具的安全与防守边界，哪项准确？"},"2227":{"title":"Appium/WebDriver 等待机制，哪个说法正确？"},"2230":{"title":"Appium 1 升级到 Appium 2：下列哪项正确？"},"2234":{"title":"Yarn PnP workspace 里找不到 tsc，合理做法是什么？"},"2241":{"title":"MapReduce Combiner，哪个关于语义的说法正确？"},"2247":{"title":"无符号或疑似受保护的 Windows EXE 如何做安全、合规的静态分析？"},"2248":{"title":"反汇编器与反编译器，哪个说法正确？"},"2260":{"title":"二维游戏里移动的圆形为什么会跨过一条细障碍线？什么是连续碰撞检测（CCD）？"},"2272":{"title":"敏捷团队使用 Velocity 预测容量，哪项正确？"},"2286":{"title":"片元着色器重复采样 16 次导致移动端帧率下降，如何在明确画质约束下优化？"},"2291":{"title":"一份故障复盘同时给值班同学和负责人看，怎样兼顾快速行动与深度归因而不写成流水账？"}},"oldSeed":{"636a3005589be420a2f87469311f50cb21f584b5162165fffcb769fb0d78b917":{"id":2,"title":"String、StringBuffer、StringBuilder 有什么区别？","type":"简答题"},"321db7e925577abc0bd8c6ca7a0b6e6b3cbb9041531425fe2e24408af843e499":{"id":3,"title":"Java 集合框架中 ArrayList 与 LinkedList 的区别？","type":"简答题"},"8ae21026f5b45b246ed67de43110ff7537e2bc5757bc81116ce3601203ef7189":{"id":5,"title":"volatile 关键字的作用是什么？它能保证原子性吗？","type":"简答题"},"2505da690e4b4825f03bee49e24e5bb4b7c3f33a1396a5ec56f91ed94eeabc2e":{"id":6,"title":"synchronized 与 ReentrantLock 的区别？","type":"简答题"},"bec7fd7357679c7cf9daabb66dbec21f633b318d0cb4d86f2095c3561d7e8bcf":{"id":7,"title":"Java 反射是什么？有哪些应用场景与风险？","type":"简答题"},"9ccd32d95e538907cb00d24ce062d749122d1ab1b9aacc35bee968f9d458ac00":{"id":8,"title":"讲讲 Java 的四种引用类型及其用途。","type":"简答题"},"78da665ac5a6a173723b7743e6b740d680ebbf9996cd5e4e7af78ee55d43b8e8":{"id":9,"title":"什么是 Java 内存模型（JMM）？happens-before 原则是什么？","type":"简答题"},"09c15fcae1bad968f6cac87dadb96701182fe53f8d23128064bf6e128f788229":{"id":10,"title":"设计一个线程安全的单例（双重检查锁）。","type":"编程题"},"e3233803297b26231ea5e652f6158017def57dd3d016bc794ede1a2fcc44b5d9":{"id":12,"title":"解释 Python 的 GIL 是什么，对多线程有什么影响？","type":"简答题"},"37a9b758e1c58ca9026ece10f16a111a3c240bcb6c5b613cd0b8de104dfb08cb":{"id":13,"title":"Python 装饰器原理与示例。","type":"编程题"},"3dc79334461e1b63df565c341b495ef7b337f88709b065a99537df56ad0ff9de":{"id":14,"title":"Python 中深拷贝与浅拷贝的区别？","type":"简答题"},"00d0995ae76736d60643fa0937ca211d0b6fca423e3a77c460f291338eb90ff1":{"id":15,"title":"解释 Python 的迭代器与生成器。","type":"简答题"},"18d0abf0ace30a51554de2c4ef621f34537015a60db9de00537be3525cd1c957":{"id":16,"title":"var、let、const 的区别？","type":"简答题"},"e610ff2dc684e03877bf39ceac747a820d879fe1deb3b2b7eef38cd29571af6a":{"id":17,"title":"JavaScript 闭包为何能让两个计数器各自记住状态？","type":"简答题"},"01583195075fc6cdb4c67eab5f6b9c0b68b839dc3eb76217d51703b3fa804063":{"id":18,"title":"事件冒泡与事件委托是什么？","type":"简答题"},"1a5aa6273ca6e103a9af8e6184d925bb51d537048173f99596a39abcd3b81efc":{"id":19,"title":"Promise 与 async/await 的区别与联系？","type":"简答题"},"bc23eaa046f5ec457f81fb9a51ef0b6f4484fd0bee32970635557dbb39a0dad2":{"id":20,"title":"什么是防抖（debounce）和节流（throttle）？","type":"编程题"},"1dd865b4a429ad1f3409f520e45d1f3a4ab28f2fbc41348ae0b972de65508e6e":{"id":21,"title":"CSS 盒模型与 BFC 是什么？","type":"简答题"},"e9a7307513439d7dba661ecc95157ac57e13d47f721aa10d5fd00376795c3ad0":{"id":22,"title":"Flex 布局常用属性与两端对齐怎么写？","type":"简答题"},"b79aa274a619d1f811682ed6dd50fb8cb7ecdc868b9e51f4e490aea4ade74a75":{"id":23,"title":"浏览器从输入 URL 到页面展示发生了什么？","type":"简答题"},"45980810056cec5b1973e5e6d7b960198d4bb0cef15b0bdcf056b720a571f26e":{"id":24,"title":"什么是跨域？如何解决？","type":"简答题"},"01c428564a7d19d44c657946fa7d8bdef7b315d0ec0d9efb12797bbf69315e71":{"id":25,"title":"localStorage、sessionStorage、cookie 的区别？","type":"简答题"},"c34976a8e4b0079a0a3a619e3c58d521a55008af55a117dfe7b581dd87abc2a5":{"id":26,"title":"Vue3 的响应式原理是什么？与 Vue2 有何不同？","type":"简答题"},"fe037b544cca156df1dd071159d08aab6eb4cadcdba8e47ef8a9c885bd18e779":{"id":27,"title":"Vue 中 key 的作用是什么？为什么列表要用 key？","type":"简答题"},"18402fa5246cda68aff21e101955efd65d2f321e6617b7e5bcd3ad4d0f8dd7e1":{"id":28,"title":"React 中 useEffect 的依赖数组怎么用？","type":"简答题"},"cfebfbd2c24562f7a975349eb87171a5150d5be2ac2be97e96fa4797d83ea770":{"id":29,"title":"Vue 与 React 的核心差异有哪些？","type":"开放讨论题"},"518136384a02acb60282ea6d41ac788a31139accd1b74208ef5eede1dd8fa3bd":{"id":30,"title":"什么是虚拟 DOM？它一定比直接操作 DOM 快吗？","type":"开放讨论题"},"b1f272c59ea61fdac8225e160676e534ca35ed2454c09e390d587bbc327161a2":{"id":31,"title":"MySQL 索引为什么用 B+ 树而不是 B 树或 Hash？","type":"简答题"},"ec8fbe4fbeff575fa95d3f56dc6def620c1bcc99535dd94e300d7f543b9df06a":{"id":32,"title":"什么是回表？什么是覆盖索引？","type":"简答题"},"c5b959ce0db20a890ceb131eafb89dc578227f644730a33878d3b575615878fd":{"id":33,"title":"MySQL 事务的 ACID 与隔离级别？","type":"简答题"},"5501d6608c3cec8077086494e997b24a6598be037a8954701ad1643af699c460":{"id":34,"title":"什么是最左前缀原则？","type":"简答题"},"c5af82dd2f1165c59561f80883de22b5bb2a537f3dac84beaf78c5e3cdf5d7e5":{"id":35,"title":"如何排查慢 SQL？","type":"故障排查题"},"9ccfbaf5be7935a6f83e96af8ece47fc4104a52645fef0ca06e76e53c58c546a":{"id":38,"title":"char 与 varchar 的区别？怎么选？","type":"简答题"},"4853a4e9c036f1391dda41cf2e31bb3554ef2187324b937d6b69917536a46faa":{"id":40,"title":"Redis 常见数据类型及使用场景？","type":"简答题"},"05a93c8d73e3bbd781551974b4209beb70714abef9cc073ff2c1e98441136a00":{"id":44,"title":"什么是缓存与数据库一致性问题？如何保证？","type":"场景题"},"39aaa4dc36a7c83a6c0b63e89267d07395b6a04fdd395f5efb98c762db712ae6":{"id":45,"title":"Redis 跳表（zset）的原理？","type":"简答题"},"630b2c5e211a42ae0a09bc7de510fbddbb338bb9225e761df63429d8c6a6023d":{"id":46,"title":"如何使用 Redis 做限流？","type":"场景题"},"53b584c64bb263d70bbeba00af88af3d502f3e91e37941e0baf734f2c182ad95":{"id":47,"title":"如何查看 Linux 系统的 CPU、内存、磁盘使用情况？","type":"简答题"},"41b73f1a1b83c824b02fdf8e6fe2737c63a423b5bfa73d11e31bc0c6add602e3":{"id":48,"title":"chmod 755 是什么含义？","type":"简答题"},"87be845a83aaefc4122e1d633965a97b2a265552f8b500b8d66a726663b4d2d0":{"id":49,"title":"如何排查一个端口被占用、服务起不来的问题？","type":"故障排查题"},"a6f629f66fe378b1d51c0494e817d1e48c7d98c117ac64fb99571902ca67fe77":{"id":50,"title":"grep / awk / sed 的常见用法？","type":"简答题"},"160bbfa141b0c5d987e784ace56f5a0d3ad6c0598a5ccaa5737c82b8ba5d96cc":{"id":51,"title":"如何用 crontab 定时执行脚本？","type":"简答题"},"ccc09d2883ffddc27be98a30258b807748249e89d24bd7ba23422d74103b33c0":{"id":52,"title":"Docker 镜像与容器的区别？","type":"简答题"},"db4cf6a32b64b62dad36f6e6a98649b85f93cef8736bf24cbf4db193ca008a46":{"id":53,"title":"Dockerfile 最佳实践有哪些？","type":"简答题"},"aa28e33193eb8f25dce3cb8097bde1c1d28b2d192701b9aa9fbf78e022b65f46":{"id":54,"title":"Kubernetes 的核心组件有哪些？","type":"简答题"},"768ee7dd349064ff481d516d9ee4dbf6d4688e7ab9985479362dd3f3c69d2592":{"id":55,"title":"Pod、Deployment、Service 的关系？","type":"简答题"},"fb055aaf257bb1e215dcbc0838d9437fd01b958f0c82510579f82042a4cd698b":{"id":57,"title":"K8s 的 liveness 与 readiness 探针区别？","type":"简答题"},"5d451259e5a06bbe8d6650b3749e67b4761a4e2905641ce021a3ecc944b52be7":{"id":58,"title":"什么是 Helm？解决什么问题？","type":"简答题"},"9451c53e236df11a67920191b662195864030ff58e0d5dacbe8020c75a13ea96":{"id":59,"title":"如何实现 K8s 的滚动更新与回滚？","type":"场景题"},"e1830d07141f94fdde5c03cb576e70092778a90694996b2edfda751047b96505":{"id":60,"title":"TCP 三次握手与四次挥手的过程？","type":"简答题"},"1aabe9ecd248a41f2ea4163392784603a44ea551cc335053cbe9b20f2aa3cf45":{"id":61,"title":"TIME_WAIT 的作用与过多怎么办？","type":"简答题"},"8f5f6300063dac2e9058832a84a5597030009032361b6c85c51c9ecca08f89d8":{"id":62,"title":"HTTP 与 HTTPS 的区别？HTTPS 的握手过程？","type":"简答题"},"e46aa01d1bce6f1350c82cd0725cbdc3cd67120d78538c4ca264bc4744b6a393":{"id":63,"title":"GET 与 POST 的区别？","type":"简答题"},"c33b9309a1d817ddad472746b6de9b1e167312b81eb70839f30ccb1b91f69b3c":{"id":64,"title":"浏览器同源策略下，如何解决跨域资源共享？","type":"简答题"},"99d254f203633aa56ab3f754813237b0b674fee64a1d9d2e338d8d5be66966c6":{"id":66,"title":"什么是时间复杂度与空间复杂度？","type":"简答题"},"b14adbbcbd3725ea22d064f4635f4a0212cc96192c69dfad4118ddcdc0ce88b5":{"id":67,"title":"快速排序的思想与最坏情况？","type":"简答题"},"dc764c66e26e81e3702f96a6dcf0822b5bea3e2c63fe1a7165cab894380a2e94":{"id":68,"title":"哈希表冲突的解决方法？","type":"简答题"},"e0f871924a0d7050c974a5955453a672f1de8e76dba3934ad40bbfcff7abec72":{"id":69,"title":"二叉树、二叉搜索树、平衡二叉树、红黑树的关系？","type":"简答题"},"1a6c2ad96930039d4ecd8e3c1fcc722e90085c71353666ee8332a2895d54c236":{"id":70,"title":"什么是递归？写阶乘并说明栈溢出风险。","type":"编程题"},"61f28cd497c8571166dbf7ce23502a5a4baba348fc2b5e55a671e145d8bad0f9":{"id":71,"title":"如何判断链表是否有环？","type":"编程题"},"48f8943942ffc5f11f57107c678ad937ac780f68017e6ab0a19e9138ea70f97e":{"id":72,"title":"Top K 问题（最大 K 个数）有哪些解法？","type":"简答题"},"b38c6447c0990f5a7943a01f13530e9c960b5a24dcb530c71789c819314dac7a":{"id":73,"title":"Spring Boot 自动配置原理（@SpringBootApplication）？","type":"简答题"},"0dbbff0f6d700f1c2bd62b3e028ce7a2c4e4078fe88a786124d088a66768dbfd":{"id":74,"title":"Spring 的 IOC 与 DI 是什么？","type":"简答题"},"09ee006b2e59eadb159ddf9c013462a98f84eed2daaab6548884d3aa6231c684":{"id":75,"title":"Spring Bean 的作用域与生命周期？","type":"简答题"},"c4377c714fbd1db77c38a68d6079511a2c3953aefa2217b792a4c88b1f954292":{"id":76,"title":"Spring 事务传播行为有哪些？","type":"简答题"},"654098df2fbb64314cfde71fe379ea63ae4e9a80c2695386bd3801612f109393":{"id":77,"title":"@Transactional 失效的常见场景？","type":"简答题"},"592986a63cb5655a8862ba7d5022a2536c7c04390b736a8fddedf6bb3dc6980f":{"id":78,"title":"Spring Boot 中如何处理全局异常？","type":"简答题"},"1b12e4d5d34098ff774ad6756fabe5a7d9ecd3af0b322c70cdebebb90bf9f25e":{"id":79,"title":"MyBatis 中 #{} 与 ${} 的区别？","type":"简答题"},"f07236a7d9ec53ad9b655c71354da69de8bd9fb85128fb33d430b2d38ddde35c":{"id":80,"title":"Kafka 的核心概念有哪些？","type":"简答题"},"ad145d62ee4e28e719e914bd5412b889f8ed75205e3584eafaf159208d172def":{"id":81,"title":"Kafka 如何保证消息不丢失？","type":"简答题"},"3339b66eb39eeb735a8511f624b551e1d968cfd5fe4d265a3e69704ccdd15752":{"id":82,"title":"Kafka 消费组重平衡（rebalance）是什么？","type":"简答题"},"973262cc58e3c3395611d58d14d07e49485093c3af35556c201a2a838a33a8e9":{"id":83,"title":"Kafka 为什么吞吐高、速度快？","type":"简答题"},"ff538d48464576db373d1bfc318b09006e162454cb2549961ea7bdfaca0d0dbb":{"id":84,"title":"Kafka 与 RabbitMQ 如何选型？","type":"开放讨论题"},"43561e1bc69c22ffbc104c37787cea71947f2afd9fcd73f6d3654d1bd64f75c7":{"id":85,"title":"Transformer 的 Self-Attention 原理是什么？","type":"简答题"},"7412bd38b553609af416003c56bd32c3e599f770989527a8bab565a05c42980b":{"id":86,"title":"什么是 RAG（检索增强生成）？典型流程？","type":"简答题"},"01c3fc2128d3447e526514fe8f3b18e56c61444639377ffb327cb3b0d0cd5456":{"id":88,"title":"模型微调（Fine-tuning）与 RAG 如何选？","type":"开放讨论题"},"8c6588f5d021a049c48dbeef87a43c0028b4d4eace1e91d39fc6cdc882138783":{"id":89,"title":"向量数据库在 AI 应用中起什么作用？","type":"简答题"},"acdc4c286660f386c23a85c818a07e0f50698a5f2fa85f1c3fec28954554baa7":{"id":92,"title":"你最大的优点和缺点是什么？","type":"开放讨论题"},"7336ae237fa60703dc8660945f0388916d23b80a75c7869b67a5029d24b3ddb4":{"id":93,"title":"遇到与同事/领导的技术分歧怎么处理？","type":"场景题"},"27192cbcaaa320073ddaf17f25dca5d2710a07a7874c3aef00c9822029779d94":{"id":95,"title":"你为什么想离开上一家公司？","type":"开放讨论题"},"c4b7fbe9640124ee8c514cf079d4b4ed8114814e16701966eccf203caf0c2852":{"id":96,"title":"你期望的薪资是多少？如何谈薪？","type":"开放讨论题"},"418e82e05fd5baf47acf29e3e1f2115f8875d1ac4f9c2381450d62cf62e64c2f":{"id":97,"title":"项目中你遇到的最大困难是什么？怎么解决的？","type":"场景题"},"d184f0bc96fb5740e5776d82e569847e3208d7043f752a8be49ce9a87666ceef":{"id":98,"title":"你如何看待加班？","type":"开放讨论题"},"0b71236fde6e37920b2f097f7159a573a6be7ea0077801c6d36397faf5f19271":{"id":99,"title":"你有什么想问我们的？","type":"开放讨论题"}},"shards":{"s00":{"sha256":"2482a7be31287ddae0dcadf17abb9cde0e30934d58848f8ef37569e3cbb39c17","metaSha256":"e6e41c25383070a497b6e9ee7600e94b53e649cdfc5205f7c691746b9c0ec036","proofSha256":"9733e225eb3d7020638472144578a24f506232385032637f305f6e6dab2efb4f","questionCount":241,"reviewedCount":231},"s01":{"sha256":"d60850b9d75727ef6c1ea0b262de5ad65390d9d5e6cfaaf0bd3ce83a4a1e3129","metaSha256":"5d8c9ea49081d7bb3edaa32e4d4b96d6c6b0c1ea0f30b8337b790226f59effe5","proofSha256":"edac0cb327baa9ca59c37b12d7c90ca570f04021dc4d6597766ab890ef560698","questionCount":244,"reviewedCount":228},"s02":{"sha256":"8f51e561bc1b7dd59f46dd16b7a9283a342e89e332e722ee14f14cf893468b85","metaSha256":"c18bab017d0dafb9fe9c8ac2408c0e10115bbb4e803a5e460674f096332af80d","proofSha256":"e88b4b81458c46366540e2daff100edfbd2e956b759c5a8c9bf221a71915723b","questionCount":241,"reviewedCount":220},"s03":{"sha256":"bddcdcb6b72c488adf8cd5d17593b23cb27e45085cc4aee401a6f96bdaf2297f","metaSha256":"32b6e6126f09b6125248306f6519b512d609a289ca8951b3c1724085b3558b2f","proofSha256":"b11ff03cff6f1e67063383301f3e22330d0d740e16ae75f5798a87df7ba55339","questionCount":245,"reviewedCount":228},"s04":{"sha256":"d194ba7da04a30b70025584a2f006bd8386b525af36a686622f87333d3dadcf6","metaSha256":"7ce582b6a97da1bcf90640dd162e124184983d5906f75f4f31b7ca579bbadb70","proofSha256":"169d811a685b2d93c0a5026a2b639ef6a1252553e322cc59a2d1e0f8492989c2","questionCount":260,"reviewedCount":250},"s05":{"sha256":"be5aa0785e6fee6626bb5bad68b4359d24d2ce5b5bcc0e7c88a2506b4df504e6","metaSha256":"0c50aaa25f8e89f9fa86cf90e0fd31035d03feae440933790e583369c302637c","proofSha256":"68f7f3a99034da3800d60e79c2a9781ecf5d2036a2f422dc2e160ad69185d86b","questionCount":273,"reviewedCount":259},"s06":{"sha256":"02d07131efcb79fb5a62e6a0ef0ba5d1e61b8f9c41805be290eceb483d260cff","metaSha256":"06553b4ef3e3221006cb7dd7b29edeccd7e545d74cef6d6dbcba19afbab1aecf","proofSha256":"2e00cf55825da4c06639442e1d7a07ebd069eeedd1a149b3ccc5fe256e823d8d","questionCount":294,"reviewedCount":254},"s07":{"sha256":"f413b57f7b84ce76f22db94471691cd79871777ee72223dbd4cbb973707bffa0","metaSha256":"194527c5770a5f465f23d6989b8a450ce375c676fba6da8e2a8a842f23210052","proofSha256":"0297eeb694b96fc1f917ff0387acfb55652819478ddd1db7dca6663a52b96e89","questionCount":299,"reviewedCount":283},"s08":{"sha256":"953f92c8ba43c18727a54dc1981717f2f40dcdbfb1cd6f4f4b5d989d9d811f9e","metaSha256":"eff5ce9787a345c82b9f469b80879d154a2d33c90807f2dfefaebc65e05c2826","proofSha256":"152c15ef956372ad48a5bfd4c9e3686177057f6bb7a8d08ac198052700a536fa","questionCount":193,"reviewedCount":180}},"manifestSha256":"78885404658a80f5399b553fc1fb82b92cd2c15370e6bc68bf350e07f25ff032","publishedSha256":"1548497bc7d4b882b33aa810dfe5121a5c0e5972c3bf69259cbb237bfc9bbb1a"}/*END_PUBLIC_QUESTION_CACHE_FENCE_V2*/;
  const fence=QualityFenceV2.create(qualityAnchor,{clientRelease:window.PAGE_VER,store:{
    get:key=>DB.getSetting(key),put:(key,value)=>DB.setSetting(key,value)
  }});
  S.qualityFence=fence;
  S.qualityPolicy={version:qualityAnchor.version,at:qualityAnchor.at,questions:fence.questions};
  S.requiresCurrentQuestion=fence.requiresCurrentQuestion;
  const withdrawn=qualityAnchor.withdrawnQuestions||{},hasWithdrawals=Object.keys(withdrawn).length>0;
  function withdrawalOf(q){
    if(!q||q._qualityImported||q._qualityLocal)return null;
    const w=Object.hasOwn(withdrawn,String(q.id))&&withdrawn[q.id];
    return w&&Number.isSafeInteger(w.createdAt)&&q.createdAt===w.createdAt?w:null;
  }
  S.isOfficialWithdrawn=q=>!!withdrawalOf(q);
  function withdrawnView(q,w){
    const replacement=Number.isSafeInteger(w.replacementId)&&w.replacementId>0&&w.replacementId!==q.id&&!Object.hasOwn(withdrawn,String(w.replacementId))?w.replacementId:null;
    return {...q,status:"offline",title:"题目 #"+q.id+" 已下线",body:"本题已下线，暂不提供原题内容和参考答案。原题号及已有学习记录保留。",answer:"",
      source:"",aiScore:0,tags:[],relatedIds:[],reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:false,_qualityWithdrawn:true,withdrawnReplacementId:replacement};
  }
  S.legacyAI=q=>withdrawalOf(q)||q?._qualityWithdrawn?"paused-withdrawn":fence.legacyAI(q);
  async function readQuestionRows(ids){
    return db.transaction("r",db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const rows=ids?await db.questions.bulkGet(ids):await db.questions.toArray();
      return {at,rows};
    });
  }
  async function safeRows(pack){
    if(!hasWithdrawals)return fence.safeViews(pack.rows,pack.at);
    // The verified release anchor is authoritative even over an older cached row.
    const rows=pack.rows.map(q=>{const w=withdrawalOf(q);return w?withdrawnView(q,w):q;});
    const views=await fence.safeViews(rows,pack.at);
    return Promise.all(views.map(async(q,i)=>{
      // Legacy seed IDs may differ from the official ID; only a matched seed digest identifies it.
      const raw=pack.rows[i];
      if(!q?._qualitySeed||raw?._qualitySeed||q._qualityLocal||q._qualityImported)return q;
      try{
        const data=QualityFenceV2.canonical([raw.title||"",raw.body||"",raw.answer||""]);
        const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(data));
        const seed=qualityAnchor.oldSeed?.[[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("")];
        const w=seed&&Object.hasOwn(withdrawn,String(seed.id))?withdrawn[seed.id]:null;
        return w?withdrawnView(q,w):q;
      }catch(_){return q;} // Fence already withholds old sensitive content if proof is unavailable.
    }));
  }
  S.publicQuestionView=async(q,at)=>(await safeRows({rows:[q],at}))[0];
  S.isPrivateReviewedDraft=q=>!!(window.Auth?.isAdmin?.()&&q?._qualityAdminDraft?.id===q.id&&
      q._qualityAdminDraft.createdAt===q.createdAt&&q._qualityAdminDraft.release<=qualityAnchor.release&&
      q._qualityAdminDraft.at<=qualityAnchor.at&&fence.questions[q.id]?.c===q.createdAt);

  /* 内存缓存 */
  S.categories = [];
  S.positions = [];
  S.positionSkills = [];
  S.questions = [];
  S.removedQuestions = {};
  S.catMap = new Map();
  S.posMap = new Map();
  S.catCounts = {};      // categoryId -> 含子孙的题目数
  S.catDirect = {};      // categoryId -> 直接题目数
  S.fuse = null;

  S.reload = async function () {
    const [categories,positions,positionSkills,pack,removed,weakCount]=await Promise.all([db.categories.toArray(),db.positions.toArray(),db.positionSkills.toArray(),readQuestionRows(),DB.getSetting("removedMap"),db.weakBank.count()]);
    const safe=await safeRows(pack);
    S.categories=categories;S.positions=positions;S.positionSkills=positionSkills;S.questions=safe;S.removedQuestions=removed||{};
    if (window.Roadmap) Roadmap.invalidate();
    S.catMap = new Map(S.categories.map(c => [c.id, c]));
    S.posMap = new Map(S.positions.map(p => [p.id, p]));
    S._computeCounts();
    const paths=new Map();
    S.questions.forEach(q=>{q.catName=S.catName(q.categoryId);if(!paths.has(q.categoryId))paths.set(q.categoryId,S.categoryPath(q.categoryId));q.catPath=paths.get(q.categoryId).slice();q.type=Search.questionType(q.type);});
    S.fuse = Search.lazy(S.questions.filter(q=>!q._qualityWithdrawn)); // Build the exact original Fuse index only on the first real search of this data generation.
    S.weakCount=weakCount;
  };

  S._computeCounts = function () {
    S.catCounts = {}; S.catDirect = {};
    S.questions.forEach(q => {
      if (q._qualityWithdrawn) return;
      if (q.categoryId != null) { S.catDirect[q.categoryId] = (S.catDirect[q.categoryId] || 0) + 1; }
    });
    // 自底向上累加到祖先
    const byDepth = S.categories.slice().sort((a, b) => b.depth - a.depth);
    byDepth.forEach(c => {
      const d = S.catDirect[c.id] || 0;
      S.catCounts[c.id] = (S.catCounts[c.id] || 0) + d;
      if (c.parentId) S.catCounts[c.parentId] = (S.catCounts[c.parentId] || 0) + (S.catCounts[c.id] || 0);
    });
  };

  /* 分类辅助 */
  S.catName = function (id) { const c = S.catMap.get(id); return c ? c.name : ""; };
  S.categoryPath = function (id) {
    const path = []; let cur = S.catMap.get(id);
    while (cur) { path.unshift(cur.name); cur = S.catMap.get(cur.parentId); }
    return path;
  };
  S.getCategory = id => S.catMap.get(id);
  S.childrenOf = function (parentId) { return S.categories.filter(c => c.parentId === (parentId || 0)).sort((a, b) => a.sort - b.sort); };
  S.descendantIds = function (id) {
    const out = []; const stack = [id];
    const seen = new Set([id]);
    while (stack.length) {
      const cur = stack.pop();
      for (const c of S.categories) if (c.parentId === cur && !seen.has(c.id)) {
        seen.add(c.id); out.push(c.id); stack.push(c.id);
      }
    }
    return out;
  };

  /* 构建用于前端的分类树（含题目数） */
  S.categoryTree = function () {
    const build = (parentId) => S.childrenOf(parentId).map(c => ({
      ...c, count: S.catCounts[c.id] || 0, children: build(c.id)
    }));
    return build(0);
  };

  /* 岗位 */
  S.positionsByStage = function () {
    const map = new Map();
    S.positions.forEach(p => {
      if (!map.has(p.stage)) map.set(p.stage, []);
      map.get(p.stage).push(p);
    });
    return Array.from(map.entries()).map(([stage, list]) => ({ stage, list }));
  };
  S.getPosition = id => S.posMap.get(id);
  /* 岗位完整显示名：含细分方向时为「岗位名·方向」，否则为岗位名 */
  S.posFullName = function (p) { if (!p) return ""; return p.direction ? (p.name || "") + "·" + p.direction : (p.name || ""); };
  /* 去重 key：名字 + 细分方向，同名异方向视为不同岗位 */
  S.posKey = function (p) { return (p.name || "") + "|" + (p.direction || ""); };
  S.skillsOf = function (positionId) { return S.positionSkills.filter(s => s.positionId === positionId); };
  // 一次展开技能分类，供整轮抽题和复盘复用。分类入口只统计点进去能看到的题。
  S.skillMatcher = function (skill, categoryOnly = false) {
    const ids = skill.categoryId != null
      ? new Set([skill.categoryId, ...S.descendantIds(skill.categoryId)]) : null;
    if (ids && categoryOnly) return q => ids.has(q.categoryId);
    return q => !!(ids?.has(q.categoryId) || (skill.techName &&
      (q.catName === skill.techName || (q.tags || []).includes(skill.techName))));
  };
  S.matchPosition = function (q, pos) {
    if (!pos) return false;
    // 优先按 id 精确匹配（方向岗位各自独立题库）
    const ids = q.positionIds || [];
    if (pos.id != null && ids.length) return ids.includes(pos.id);
    // 旧导入数据可能只有名字；细分岗位须匹配完整方向名。
    return !!pos.name && (q.positionNames || []).includes(S.posFullName(pos));
  };
  // 旧题库的并集同步会重新引入已摘除的岗位。只剔除双方明确记录的旧关联。
  S.mergeQuestionPositions = function (local, remote, names) {
    const ids = local.positionIds || [], incoming = remote.positionIds || [];
    const removed = new Set(remote.removedPositionIds || []);
    const locallyRemoved = new Set(local.removedPositionIds || []);
    const merged = [...new Set([...ids.filter(id => !removed.has(id) || local.updatedAt > remote.updatedAt),
      ...incoming.filter(id => !locallyRemoved.has(id) || remote.updatedAt > local.updatedAt)])];
    const labels = new Map();
    for (const q of [local, remote]) {
      (q.positionIds || []).forEach((id, i) => {
        if (q.positionNames?.[i]) labels.set(id, q.positionNames[i]);
      });
    }
    const positionIds = merged.filter(id => names.get(id) || labels.get(id));
    const positionNames = positionIds.map(id => names.get(id) || labels.get(id));
    const removedPositionIds = [...new Set([...locallyRemoved, ...removed])]
      .filter(id => !positionIds.includes(id));
    return { positionIds, positionNames, removedPositionIds };
  };
  S.questionCountForPosition = function (pos) {
    if (!pos) return 0;
    const target = typeof pos === "string" ? { name: pos } : pos;
    return S.questions.filter(q => !q._qualityWithdrawn && S.matchPosition(q, target)).length;
  };
  S.getCategoryByName = function (name) { return S.categories.find(c => c.name === name); };
  /* 从当前 seed.js 的 categoryTree 展开出所有分类名（兜底，防止 IndexedDB 分类表过旧未包含新增叶子） */
  S.categoryNamesFromSeed = function () {
    if (typeof window === "undefined" || !window.SEED || !window.SEED.categoryTree) return new Set();
    const names = new Set();
    const walk = (nodes) => {
      for (const n of nodes || []) {
        if (n.name) names.add(n.name);
        if (n.children) walk(n.children);
      }
    };
    walk(window.SEED.categoryTree);
    return names;
  };
  /* 判断一个名字是否对应任何分类（DB 中已有或当前 seed 中存在） */
  S.isCategoryName = function (name) {
    if (!name) return false;
    return !!S.getCategoryByName(name) || S.categoryNamesFromSeed().has(name);
  };
  /* 隐藏岗位：岗位名与某个分类名相同，就不应该在岗位体系/岗位管理里显示（它是分类，不是岗位） */
  S.isHiddenPosition = function (p) {
    if (!p || !p.name) return false;
    return S.isCategoryName(p.name);
  };
  /* 伪岗位检测：岗位名与某个分类名相同，且没有实质关联内容（无题目、无技术栈），可安全删除 */
  S.isFakePosition = function (p) {
    if (!S.isHiddenPosition(p)) return false;
    if (S.questionCountForPosition(p) > 0) return false;
    if (S.skillsOf(p.id).length > 0) return false;
    return true;
  };

  /* 题目查询 */
  S.getQuestion = async function (id) {
    const q=(await safeRows(await readQuestionRows([id])))[0];
    if(q||!hasWithdrawals||!Object.hasOwn(withdrawn,String(id)))return q;
    const w=withdrawn[id];return withdrawnView({id:Number(id),createdAt:w.createdAt},w);
  };
  S.getEditingQuestion=async function(id){return window.Auth?.isAdmin?.()?await db.questions.get(id):null;};
  S.allQuestions = () => S.questions;
  S.browsableQuestions = () => S.questions.filter(q=>!q._qualityWithdrawn);
  S.published = () => S.questions.filter(q => q.status === "published");
  S.positionPool = pos => pos ? S.questions.filter(q => q.status === "published" && S.matchPosition(q, pos)) : [];
  S.skillPool = (skill, pool = S.published()) => pool.filter(S.skillMatcher(skill));
  S.mockCounts = function (size) {
    if (!size) return [];
    const limit = Math.min(20, size);
    return [5, 10, 15, 20].filter(n => n < limit).concat(limit);
  };
  // 续练跟随开卷时的题号，不受后续岗位、分类和难度调整影响。
  S.resumeQuiz = function (quiz, byId) {
    const ids = [], indices = [], answers = {}, marks = {};
    let focus = -1;
    for (const [index, source] of quiz.ids.entries()) {
      const id = byId.has(source) ? source : Number(S.removedQuestions[source]);
      if (!byId.has(id)) continue;
      let slot = ids.indexOf(id);
      if (slot < 0) {
        slot = ids.push(id) - 1;
        indices.push(index);
      }
      if (index >= quiz.i && focus < 0) focus = slot;
      const answer = quiz.answers?.[source];
      if (answer && answer !== answers[id]) answers[id] = [answers[id], answer].filter(Boolean).join("\n\n");
      if (quiz.marks?.[source] && (!marks[id] || source === id)) marks[id] = quiz.marks[source];
    }
    if (!ids.length) return null;
    return { ...quiz, ids, i: focus < 0 ? ids.length - 1 : focus, answers, marks, indices, original: quiz };
  };
  // 双端合并按原试卷的题号序列识别同一场小测。只在交卷时换成实际计分题号。
  S.quizDraft = function (view, progress) {
    const original = view.original;
    const row = { ...original, i: view.indices[progress.i], at: progress.at, left: progress.left,
      answers: { ...original.answers }, marks: { ...original.marks } };
    for (const [index, id] of view.ids.entries()) {
      const key = original.ids[view.indices[index]];
      if (progress.answers[id] != null) row.answers[key] = progress.answers[id];
      if (progress.marks[id]) row.marks[key] = progress.marks[id];
    }
    for (const [index, key] of original.ids.entries()) {
      // 同卷中两个旧题合并为一题时，答案已合并到首个位置。
      if (!view.indices.includes(index) && (view.ids.includes(key) || view.ids.includes(Number(S.removedQuestions[key])))) {
        delete row.answers[key];
        delete row.marks[key];
      }
    }
    return row;
  };
  const jobAliases = {
    Java: ["Java后端", "JDK"], Python: ["Python后端"], Go: ["Golang"],
    JavaScript: ["Java Script", "JS", "JavaScript基础"], TypeScript: ["Type Script", "TS", "TypeScript前端"],
    "Node.js": ["NodeJS", "Node.js后端"], "Next.js": ["NextJS"], Nuxt: ["Nuxt.js", "NuxtJS"],
    Vue: ["Vue.js", "VueJS"], Vue2: ["Vue 2"], Vue3: ["Vue 3"], React: ["React.js", "ReactJS"],
    Kubernetes: ["K8s"], PostgreSQL: ["Postgres"], Elasticsearch: ["Elastic Search"],
    JVM: ["JVM调优"], SQL: ["SQL基础"], Linux: ["Linux操作系统"],
    Git: ["Git版本控制"], 微服务: ["微服务架构"], 分布式: ["分布式系统"],
    "HTTP与HTTPS": ["HTTP", "HTTPS"], "TCP/IP协议": ["TCP/IP"],
    LLM: ["LLM原理", "大语言模型"], RAG: ["RAG检索增强生成", "检索增强生成"],
    "机器学习": ["机器学习基础"], "自然语言处理": ["自然语言处理NLP", "NLP"],
    "计算机视觉": ["计算机视觉CV"], Shell: ["Shell脚本"]
  };
  // ReAct 是 Agent 推理方法。把库名末尾的 .js 合并，避免 JS 专项匹配到所有框架。
  const jobText = value => String(value || "").normalize("NFKC").replace(/\bReAct\b/g, " ")
    .toLowerCase().replace(/(\w)\.js\b/g, "$1js").trim();
  const jobKey = value => jobText(value).replace(/\s+/g, "");
  function jobPattern(terms) {
    const parts = terms.slice().sort((a, b) => b.length - a.length).map(name => {
      const key = jobText(name);
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
      // 保留中英文相邻和版本号，避免把 JavaScript、MySQL、Django 拆成其他技术。
      const left = /^[a-z]/.test(key) ? "\\b" : "";
      const right = /[a-z0-9+#]$/.test(key) ? "(?![a-z]|[0-9]+[a-z])" : "";
      const suffix = key === "react" ? "(?!\\s*native\\b)" : key === "java" ? "(?!\\s*script\\b)" : "";
      return left + escaped + right + suffix;
    });
    return parts.join("|");
  }
  S.jobQuestions = function (text, status = () => "new") {
    const names = new Map();
    const add = (term, name) => {
      if (jobKey(term).length >= 2 && !names.has(jobKey(term))) names.set(jobKey(term), {term, name});
    };
    for (const [name, aliases] of Object.entries(jobAliases)) {
      // 带空格的别名同时匹配紧凑写法，例如 Vue 3 和 Vue3。
      for (const term of [...aliases, name]) add(term, name);
    }
    for (const c of S.categories) add(c.name, c.name);
    for (const skill of S.positionSkills) add(skill.techName, skill.techName);
    for (const name of ["Pinia", "Vuex", "Svelte", "LangGraph", "OpenTelemetry", "DevOps", "CI/CD", "Nginx", "Nacos", "Hadoop", "MQTT"]) add(name, name);
    const pattern = new RegExp(jobPattern([...names.values()].map(x => x.term)), "g");
    const found = new Set();
    // 先取最长词，单独列出的 Spring 和 Spring Boot 仍可各自匹配。
    for (const match of jobText(text).matchAll(pattern)) found.add(names.get(jobKey(match[0])).name);
    const groups = [...found].map(name => {
      const terms = [name, ...(jobAliases[name] || [])];
      if (name === "Vue") terms.push("Vue 2", "Vue 3");
      const categoryKeys = new Set(terms.map(jobKey));
      return { name, categoryKeys, pattern: new RegExp(jobPattern(terms)), rows: [] };
    });
    if (groups.length) {
      for (const q of S.published()) {
        const category = jobKey(q.catName);
        const tags = (q.tags || []).map(jobText);
        const title = jobText(q.title);
        for (const g of groups) {
          const rank = g.categoryKeys.has(category) ? 0 : tags.some(t => g.pattern.test(t)) ? 1 : g.pattern.test(title) ? 2 : -1;
          if (rank >= 0) g.rows.push({ q, rank, state: status(q.id) });
        }
      }
    }
    const priority = { weak: 0, new: 1, done: 2, mastered: 3 };
    for (const g of groups) {
      g.rows.sort((a, b) => priority[a.state] - priority[b.state] || a.rank - b.rank || a.q.id - b.q.id);
    }
    const hits = groups.filter(g => g.rows.length);
    return {
      groups: hits, missing: groups.filter(g => !g.rows.length).map(g => g.name),
      terms: hits.map(g => g.name), list: S.jobSelection(hits).slice(0, 10)
    };
  };
  S.jobSelection = function (groups, filter = "all") {
    const selected = new Map();
    const lists = groups.map(g => g.rows.filter(row => filter === "all" || row.state === filter));
    // 每个方向轮流取一题，多方向共用题目只出一次。
    for (let i = 0; lists.some(rows => i < rows.length); i++) {
      for (const rows of lists) {
        const q = rows[i]?.q;
        if (q) selected.set(q.id, q);
      }
    }
    return [...selected.values()];
  };
  /* 展示和练习共用题单。小题库按原顺序列出，不做分组。 */
  S.positionPlan = function (pool) {
    if (pool.length < 5) return { all: pool };
    const base = pool.filter(q => q.difficulty === "初级" || q.difficulty === "中级").slice(0, 8);
    const picked = new Set(base.map(q => q.id));
    const rest = pool.filter(q => !picked.has(q.id)).slice(0, 16);
    return { base, adv: rest.slice(0, 8), sprint: rest.slice(8), all: base.concat(rest) };
  };

  /* 收藏 / 历史 */
  S.isFavorite = async function (qid) { const r = await db.favorites.where("questionId").equals(qid).first(); return !!r; };
  S.addFavorites = async function (ids) {
    const count = await db.transaction("rw", db.questions, db.favorites, async () => {
      const existing = await db.favorites.where("questionId").anyOf(ids).keys();
      const missing = [...new Set(ids)].filter(id => !existing.includes(id));
      if (!missing.length) return 0;
      const questions = (await db.questions.bulkGet(missing)).filter(Boolean);
      const createdAt = Date.now();
      await db.favorites.bulkAdd(questions.map(q => ({ questionId: q.id, createdAt })));
      await db.questions.bulkPut(questions.map(q => ({ ...q, favorites: (q.favorites || 0) + 1 })));
      return questions.length;
    });
    if (count) await S.reload();
    return count;
  };
  S.toggleFavorite = async function (qid) {
    const r = await db.favorites.where("questionId").equals(qid).first();
    const q = await db.questions.get(qid);
    if (r) {
      await db.favorites.delete(r.id);
      if (q) await db.questions.update(qid, { favorites: Math.max(0, (q.favorites || 0) - 1) });
      await S.reload();
      return false;
    }
    await db.favorites.add({ questionId: qid, createdAt: Date.now() });
    if (q) await db.questions.update(qid, { favorites: (q.favorites || 0) + 1 });
    await S.reload();
    return true;
  };
  S.getFavorites = async function () {
    const fs = await db.favorites.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const pack = await readQuestionRows(fs.map(f => f.questionId));const qs=await safeRows(pack);
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return fs.filter(f => qmap.has(f.questionId)).map(f => qmap.get(f.questionId));
  };
  S.addHistory = async function (qid) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const existing = await db.histories.where("questionId").equals(qid).first();
    if (existing) await db.histories.delete(existing.id);
    /* views：重访计数（第 1 次访问记 1），「看过 N 次」是薄弱信号 */
    await db.histories.add({ questionId: qid, createdAt: Date.now(), views: ((existing && existing.views) || 0) + 1 });
    const all = await db.histories.toArray();
    if (all.length > 300) { all.sort((a, b) => a.createdAt - b.createdAt); for (const h of all.slice(0, all.length - 300)) await db.histories.delete(h.id); }
  };
  S.removeHistory = async function (qid) {
    await db.histories.where("questionId").equals(qid).delete();
  };
  S.getHistories = async function () {
    const hs = await db.histories.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const pack = await readQuestionRows(hs.map(h => h.questionId));const qs=await safeRows(pack);
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return hs.filter(h => qmap.has(h.questionId)).map(h => ({ q: qmap.get(h.questionId), at: h.createdAt, views: h.views || 1 }));
  };
  /* 一次性修复：历史上路由字符串 id 被直接写入 histories（questionId 为字符串），
     导致读取时 bulkGet 数字主键全部 miss（浏览历史页永远为空）。
     把字符串 questionId 转为数字并去重（已存在数字行只保留最早/既有行，删字符串行）。 */
  S.repairHistoryIds = async function () {
    const rows = await db.histories.toArray();
    const bad = rows.filter(h => typeof h.questionId !== "number" && /^\d+$/.test(String(h.questionId)));
    if (!bad.length) return 0;
    const numIds = new Set(rows.filter(h => typeof h.questionId === "number").map(h => h.questionId));
    let fixed = 0;
    for (const b of bad) {
      await db.histories.delete(b.id);
      const nid = parseInt(b.questionId);
      if (!numIds.has(nid)) { numIds.add(nid); await db.histories.add({ questionId: nid, createdAt: b.createdAt }); fixed++; }
    }
    return fixed;
  };

  /* 薄弱题本：标记「不熟悉 / 不会」的题目持久化收集
     关联键同时存 questionId 与 title 双重冗余：题目以 Dexie 自增主键(id)入库，
     云端同步 clear+bulkAdd 或本地重建都可能让 id 错位于"另一道题"，
     因此取回时若按 id 找不到（或题目已被删除），用 title 兜底定位原题。 */
  /* ---------- 错题重练（艾宾浩斯记忆曲线调度） ----------
     间隔序列：5分钟 → 30分钟 → 12小时 → 1天 → 2天 → 4天 → 7天 → 15天
     会了：box+1 并按新间隔排期；还不会：回到 box=0，5分钟后重来。 */
  S.EBBS = [5 * 60e3, 30 * 60e3, 12 * 3600e3, 864e5, 2 * 864e5, 4 * 864e5, 7 * 864e5, 15 * 864e5];
  S.EBBS_LABEL = ["5分钟", "30分钟", "12小时", "1天", "2天", "4天", "7天", "15天"];
  S.weakLabel = w => {
    if (!["unknown","familiar"].includes(w.marked)) return "历史标记 · 待复习";
    const repeated = w.updatedAt > w.createdAt && (!w.lastOkAt || w.updatedAt > w.lastOkAt);
    return (repeated ? "反复答错" : "首次答错") + (w.marked === "familiar" ? " · 不熟悉" : " · 不会");
  };
  S.addWeak = async function (qid, marked) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const q = await S.getQuestion(qid);
    const title = q ? (q.title || "") : "";
    const now = Date.now();
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    const repeated = !!existing;
    const box = marked === "familiar" && !repeated ? 1 : 0;
    const wait = repeated && marked === "unknown" ? 2 * 60e3 : S.EBBS[box];
    const values = { marked, title, updatedAt: now, box, dueAt: now + wait };
    if (existing) await db.weakBank.update(existing.id, values);
    else await db.weakBank.add({ questionId: qid, createdAt: now, ...values });
    S.weakCount = await db.weakBank.count();
  };
  S.removeWeak = async function (qid) {
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    if (existing) { await db.weakBank.delete(existing.id); S.weakCount = await db.weakBank.count(); }
  };
  S.isWeak = async function (qid) { const r = await db.weakBank.where("questionId").equals(qid).first(); return !!r; };
  /* 单题复习详情：详情页展示记忆曲线状态用（box 阶段 / 下次到期时间） */
  S.reviewDelay = dueAt => {
    const minutes = Math.ceil((dueAt - Date.now()) / 60000);
    if (minutes <= 0) return "待复习";
    if (minutes < 60) return minutes + "分钟后";
    if (minutes < 1440) return Math.ceil(minutes / 60) + "小时后";
    return Math.ceil(minutes / 1440) + "天后";
  };
  S.weakInfo = async function (qid) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return null;
    if (!w.dueAt) { w.box = 0; w.dueAt = (w.createdAt || Date.now()) + S.EBBS[0]; }
    return { box: w.box || 0, dueAt: w.dueAt, marked: w.marked || "" };
  };
  async function weakSnapshot(){
    const pack=await db.transaction("r",db.weakBank,db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const ws=await db.weakBank.toArray();
      const rows=[];
      for(const w of ws){
        let q=w.questionId!=null?await db.questions.get(w.questionId):null;
        if(!q&&w.title)q=await db.questions.where("title").equals(w.title).first();
        rows.push(q);
      }
      return {at,ws,rows};
    });
    const rows=await safeRows(pack);
    return pack.ws.map((w,i)=>({w,q:rows[i]}));
  }
  S.getWeakQuestions = async function () {
    const pairs=await weakSnapshot();
    pairs.sort((a,b)=>(b.w.updatedAt||b.w.createdAt)-(a.w.updatedAt||a.w.createdAt));
    const out=[],seen=new Set();
    for(const {w,q} of pairs){
      if(!q||q.status!=="published"||seen.has(q.id))continue;
      seen.add(q.id);q._weakMarked=w.marked;out.push(q);
    }
    return out;
  };
  S.clearWeak = async function () { await db.weakBank.clear(); S.weakCount = 0; };
  S.weakList = async function () {
    const pairs=await weakSnapshot(),now=Date.now(),due=[],upcoming=[];
    for(const {w,q} of pairs){
      if(q?._qualityWithdrawn)continue;
      if(!w.dueAt){w.box=0;w.dueAt=(w.createdAt||now)+S.EBBS[0];db.weakBank.update(w.id,{box:0,dueAt:w.dueAt});}
      if(!q||q.status!=="published")continue;
      w._q=q;(w.dueAt<=now?due:upcoming).push(w);
    }
    due.sort((a,b)=>a.dueAt-b.dueAt);upcoming.sort((a,b)=>a.dueAt-b.dueAt);
    return {due,upcoming};
  };
  S.weakGrade = async function (qid, ok) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return;
    const now = Date.now();
    if (ok) { const nb = Math.min((w.box || 0) + 1, S.EBBS.length - 1); await db.weakBank.update(w.id, { box: nb, dueAt: now + S.EBBS[nb], lastOkAt: now, updatedAt: now }); }
    else await db.weakBank.update(w.id, { box: 0, dueAt: now + S.EBBS[0], updatedAt: now });
  };
  S.incViews = async function (qid) { const q=await db.questions.get(qid);if(q&&!withdrawalOf(q)){const views=(q.views||0)+1;await db.questions.update(qid,{views});const local=S.questions.find(row=>row.id===qid);if(local)local.views=views;} };

  /* Only explicit admin saves carry a local-only public amendment intent.
     Never export this marker, never infer publication from arbitrary cached rows. */
  const adminFields=["title","type","body","answer","source","categoryId","difficulty","positionIds","positionNames","removedPositionIds","years","tags","relatedIds"];
  function adminIntent(old,data,kind){
    const prev=old?._adminIntent, m=prev?JSON.parse(JSON.stringify(prev)):{kind,release:qualityAnchor.release,at:qualityAnchor.at,before:{},keys:[]};
    if(m.kind==="add"){m.keys=adminFields.filter(k=>(Object.hasOwn(data,k)?data[k]:old?.[k])!==undefined);return m;}
    for(const k of adminFields)if(Object.hasOwn(data,k)&&QualityFenceV2.canonical(data[k]??null)!==QualityFenceV2.canonical(old?.[k]??null)){
      if(!Object.hasOwn(m.before,k))m.before[k]=JSON.parse(JSON.stringify(old?.[k]??null));
      if(!m.keys.includes(k))m.keys.push(k);
    }
    m.keys.sort();return m;
  }
  /* 题目版本与 CRUD */
  S.addQuestion = async function (data) {
    const now = Date.now();
    const row = {
      categoryId: data.categoryId ?? null,
      title: data.title || "未命名题目",
      body: data.body || "",
      answer: data.answer || "",
      difficulty: data.difficulty || "中级",
      type: Search.questionType(data.type) || "简答题",
      positionIds: data.positionIds || [],
      positionNames: data.positionNames || [],
      years: data.years || "",
      tags: data.tags || [],
      source: data.source || "manual",
      aiScore: data.aiScore || 0,
      status: data.status || "draft",
      views: 0, favorites: 0,
      relatedIds: data.relatedIds || [],
      remark: data.remark || "",
      createdAt: now, updatedAt: now
    };
    if(window.Auth?.isAdmin?.()&&row.status==="published")row._adminIntent=adminIntent(null,row,"add");
    return await db.questions.add(row);
  };
  S.updateQuestion = async function (id, data) {
    if (data.type) data = { ...data, type: Search.questionType(data.type) };
    const old = await db.questions.get(id);
    if(old&&fence.questions[id]?.c===old.createdAt&&!old._qualityImported){
      const view=await S.getQuestion(id);
      if(!window.Auth?.isAdmin?.()||(view?._qualityPending&&!S.isPrivateReviewedDraft(old)))throw Error("请先取得已校验新版，再编辑本题。");
      data={...data,_qualityAdminDraft:{id,createdAt:old.createdAt,release:qualityAnchor.release,at:qualityAnchor.at}};
    }
    if (old) {
      const v = (await db.questionVersions.where("questionId").equals(id).count()) + 1;
      await db.questionVersions.add({ questionId: id, version: v, snapshot: old, createdAt: Date.now() });
      if (data.positionIds) {
        const removedPositionIds = [...new Set([...(old.removedPositionIds || []), ...(old.positionIds || [])])]
          .filter(pid => !data.positionIds.includes(pid));
        data = { ...data, removedPositionIds };
      }
    }
    if(old&&window.Auth?.isAdmin?.()){
      const replacement=data._withdrawalReplacementId;delete data._withdrawalReplacementId;
      if(data.status==="offline"&&(old.status==="published"||old._adminWithdrawal)&&old._adminIntent?.kind!=="add"&&!old._qualityImported){
        data._adminWithdrawal={id,createdAt:old.createdAt,replacementId:replacement||null};
      }else if(data.status==="published")data._adminWithdrawal=null;
      const isOfficial=fence.questions[id]?.c===old.createdAt||old.status==="published"&&!old._qualityImported;
      if(isOfficial||data.status==="published"||old._adminIntent){
        data={...data,_adminIntent:adminIntent(old,data,isOfficial&&!old._adminIntent?"edit":"add")};
      }
    }
    await db.questions.update(id, Object.assign({}, data, { updatedAt: Date.now() }));
  };
  S.deleteQuestion = async function (id) {
    const old=await db.questions.get(id);
    if(old&&window.Auth?.isAdmin?.()&&old._adminWithdrawal)return {soft:true};
    if(old&&window.Auth?.isAdmin?.()&&(old.status==="published"||fence.questions[id]?.c===old.createdAt)&&old._adminIntent?.kind!=="add"&&!old._qualityImported){
      await db.questions.update(id,{status:"offline",_adminWithdrawal:{id,createdAt:old.createdAt,replacementId:null},_qualityAdminDraft:{id,createdAt:old.createdAt,release:qualityAnchor.release,at:qualityAnchor.at},updatedAt:Date.now()});
      return {soft:true}; // Raw private editor copy and all study/version records remain.
    }
    await db.questions.delete(id);
    await db.questionVersions.where("questionId").equals(id).delete();return {soft:false};
  };
  S.duplicateQuestion = async function (id) {
    const q = await db.questions.get(id);
    if (!q) return null;
    const now = Date.now();
    const copy = Object.assign({}, q);
    delete copy.id;delete copy._qualityAdminDraft;delete copy._adminIntent;delete copy._adminWithdrawal;
    copy.title = q.title + "（副本）";
    copy.status = "draft";
    copy.views = 0; copy.favorites = 0;
    copy.createdAt = now; copy.updatedAt = now;
    return await db.questions.add(copy);
  };
  S.versionsOf = function (id) { return db.questionVersions.where("questionId").equals(id).reverse().sortBy("version"); };
  S.restoreVersion = async function (versionId) {
    const v = await db.questionVersions.get(versionId);
    if (!v) return;
    const snap = v.snapshot;
    const { id, createdAt } = snap;
    // Restoring an older snapshot is itself an explicit edit; keep its provenance local.
    const { _adminIntent,_qualityAdminDraft,...value }=snap;
    await S.updateQuestion(v.questionId,Object.assign({},value,{id:v.questionId}));
  };

  const metaFields={categories:["parentId","name","icon","era","description","sort","depth","status"],positions:["name","direction","stage","tag","category","categoryId","description","demand","sort","status"],positionSkills:["positionId","categoryId","techName","required","stars","depth"]};
  function metaIntent(table,old,data,kind){
    if(!window.Auth?.isAdmin?.())return data;
    const marker=old?._adminMetaIntent?JSON.parse(JSON.stringify(old._adminMetaIntent)):{kind,release:qualityAnchor.release,at:qualityAnchor.at,before:{},keys:[]};
    if(marker.kind==="add")marker.keys=metaFields[table].filter(k=>Object.hasOwn(data,k)||Object.hasOwn(old||{},k));
    else for(const k of metaFields[table])if(Object.hasOwn(data,k)&&QualityFenceV2.canonical(data[k]??null)!==QualityFenceV2.canonical(old?.[k]??null)){
      if(!Object.hasOwn(marker.before,k))marker.before[k]=JSON.parse(JSON.stringify(old?.[k]??null));
      if(!marker.keys.includes(k))marker.keys.push(k);
    }
    return {...data,_adminMetaIntent:marker};
  }
  async function markMetaDelete(table,id){
    if(!window.Auth?.isAdmin?.())return;
    const old=await db[table].get(id);if(!old||old._adminMetaIntent?.kind==="add")return;
    const list=await DB.getSetting("adminMetaWithdrawV1")||[];if(!list.some(x=>x.table===table&&x.id===id))await DB.setSetting("adminMetaWithdrawV1",[...list,{table,id}]);
  }
  /* 分类 / 岗位 管理 */
  S.addCategory = async function (parentId, data) {
    const siblings = S.childrenOf(parentId);
    return await db.categories.add(metaIntent("categories",null,{
      parentId: parentId || 0, name: data.name, icon: data.icon || "📁", era: data.era || "",
      description: data.description || "", sort: siblings.length, depth: parentId ? (S.catMap.get(parentId).depth + 1) : 0, status: "active"
    },"add"));
  };
  S.updateCategory = async function (id, data) { await db.categories.update(id,metaIntent("categories",await db.categories.get(id),data,"edit")); };
  S.deleteCategory = async function (id) {
    const cnt = S.catCounts[id] || 0;
    if (cnt > 0) return { error: "hasQuestions", count: cnt };
    // 递归删子分类
    const kids = S.childrenOf(id);
    for (const k of kids) { const r = await S.deleteCategory(k.id); if (r && r.error) return r; }
    await markMetaDelete("categories",id);await db.categories.delete(id);
    return { ok: true };
  };
  S.addPosition = async function (data) {
    const categoryId = data.categoryId != null ? data.categoryId : null;
    const category = categoryId != null ? (S.catName(categoryId) || data.category || "") : (data.category || "");
    return await db.positions.add(metaIntent("positions",null,{ name: data.name, direction: data.direction || "", stage: data.stage || "未分类", tag: data.tag || "", category: category, categoryId: categoryId, description: data.description || "", demand: data.demand || "中", sort: 0, status: "active" },"add"));
  };
  S.updatePosition = async function (id, data) {
    if (data.categoryId != null) data.category = S.catName(data.categoryId) || data.category || "";
    await db.positions.update(id,metaIntent("positions",await db.positions.get(id),data,"edit"));
  };
  S.deletePosition = async function (id) { await markMetaDelete("positions",id);await db.positions.delete(id); await db.positionSkills.where("positionId").equals(id).delete(); };
  S.addPositionSkill = async function (data) { return await db.positionSkills.add(metaIntent("positionSkills",null,data,"add")); };
  S.deletePositionSkill = async function (id) { await markMetaDelete("positionSkills",id);await db.positionSkills.delete(id); };

  /* 统计 */
  S.stats = async function () {
    const qs = S.questions;
    const byDiff = {}, byType = {}, bySource = {}, byAiBand = { "0-59": 0, "60-79": 0, "80-89": 0, "90-100": 0 };
    qs.forEach(q => {
      byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1;
      byType[q.type] = (byType[q.type] || 0) + 1;
      bySource[q.source] = (bySource[q.source] || 0) + 1;
      const s = q.aiScore || 0;
      if (s < 60) byAiBand["0-59"]++; else if (s < 80) byAiBand["60-79"]++; else if (s < 90) byAiBand["80-89"]++; else byAiBand["90-100"]++;
    });
    // 分类题目数分布（仅一级）
    const byCat = {};
    S.childrenOf(0).forEach(c => { byCat[c.name] = S.catCounts[c.id] || 0; });
    // 岗位题目数 top
    const byPos = {};
    qs.forEach(q => (q.positionNames || []).forEach(n => byPos[n] = (byPos[n] || 0) + 1));
    // 不足/空分类
    const insufficient = [], empty = [];
    S.childrenOf(0).forEach(c => {
      const n = S.catCounts[c.id] || 0;
      if (n === 0) empty.push(c.name); else if (n < 5) insufficient.push({ name: c.name, count: n });
    });
    const aiLogs = await db.aiGenerateLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const importLogs = await db.importLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const recent = qs.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 10);
    const topFav = qs.slice().sort((a, b) => (b.favorites || 0) - (a.favorites || 0)).slice(0, 10);
    return {
      total: qs.length, published: qs.filter(q => q.status === "published").length,
      draft: qs.filter(q => q.status === "draft").length, offline: qs.filter(q => q.status === "offline").length,
      ai: qs.filter(q => q.source === "ai").length, manual: qs.filter(q => q.source === "manual").length,
      import: qs.filter(q => q.source === "import").length,
      categories: S.categories.length, positions: S.positions.length,
      byDiff, byType, bySource, byAiBand, byCat, byPos, insufficient, empty, aiLogs, importLogs, recent, topFav
    };
  };

  /* 备份日志 */
  S.logAI = async function (rec) { await db.aiGenerateLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };
  S.logImport = async function (rec) { await db.importLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };

  window.Services = S;
})();

;/* ===== << js/services.js ===== */

;/* ===== >> js/roadmap.js ===== */
/* =========================================================================
 *  roadmap.js  —  岗位刷题计划
 *  把岗位题目按技术分类聚合成周计划，少于 20 题时使用短期计划。
 *  本模块只做纯计算与进度存取，不操作 DOM；页面渲染在 app.js 的
 *  pageRoadmap / pageRoadmapDetail，周计划练习复用现有 pagePractice。
 * ========================================================================= */
(function () {
  "use strict";
  const R = {};

  /* 本机共用旧版题号集合。各岗位只另存参与记录和需要重新练习的题，
     重置路线不删除原题的掌握记录，也不会改变其他岗位。 */
  const KEY = "roadmapMastered";
  const ROUTES = "roadmapRoutes";
  let routes = {};
  let cache = null;          // 内存缓存，避免每次渲染都读 IndexedDB
  let writeTimer = null;
  const buildCache = new Map();   // posId -> 路线图对象（勾选后由 invalidateBuild 清空）

  R.load = async function () {
    if (cache) return cache;
    const [raw, saved] = await Promise.all([DB.getSetting(KEY), DB.getSetting(ROUTES)]);
    routes = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    cache = (raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : {};
    invalidateBuild();
    return cache;
  };
  R.ready = function () { return cache !== null; };
  R.reload = async function () {
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = null;
    cache = null;
    return R.load();
  };
  R.flush = async function () {
    if (!writeTimer) return;
    clearTimeout(writeTimer);
    writeTimer = null;
    await DB.db.transaction("rw", DB.db.settings, async () => {
      await DB.setSetting(KEY, cache);
      await DB.setSetting(ROUTES, routes);
    });
  };
  /* 合并写入：连续勾选时只落盘一次，避免大批量点击打爆 IndexedDB */
  function persist() {
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = setTimeout(() => R.flush().catch(() => {
      U.toast("计划进度未保存", "warn", 0, { action: { label: "重试", onClick: persist } });
    }), 250);
  }
  R.isMastered = function (qid, posId) {
    return !!(cache && cache[qid]) && !routes[posId]?.pending?.[qid];
  };
  R.started = posId => !!routes[posId]?.started;
  R.start = function (posId) {
    if (!posId || R.started(posId)) return;
    routes[posId] = { ...routes[posId], started: true };
    persist();
  };
  R.reset = function (posId, ids, whole = false) {
    const pending = whole ? {} : { ...routes[posId]?.pending };
    for (const id of ids) if (R.isMastered(id)) pending[id] = true;
    routes[posId] = { started: !whole && R.started(posId), pending };
    persist();
    invalidateBuild();
  };
  /* 勾选会改变构建结果里的 mastered 汇总值，必须让构建缓存失效，
     否则从详情页返回列表页时进度条还停在旧数字 */
  function invalidateBuild() { buildCache.clear(); }
  R.setMastered = function (qid, on, posId) {
    if (!cache) cache = {};
    R.start(posId);
    if (routes[posId]?.pending) delete routes[posId].pending[qid];
    if (on) cache[qid] = Date.now(); else delete cache[qid];
    persist();
    invalidateBuild();
  };
  R.toggle = function (qid, posId) {
    if (posId && R.isMastered(qid, posId)) R.reset(posId, [qid]);
    else R.setMastered(qid, !R.isMastered(qid, posId), posId);
    return R.isMastered(qid, posId);
  };
  /* 刷题页标记「已掌握」时同步记入路线图进度（题目未在任何路线图里也无害） */
  R.markMastered = async function (qid) {
    await R.load();
    if (!cache[qid]) { cache[qid] = Date.now(); persist(); invalidateBuild(); }
  };
  R.masteredCount = function (ids, posId) {
    let n = 0;
    for (const id of ids) if (R.isMastered(id, posId)) n++;
    return n;
  };
  R.clearAll = async function () {
    cache = {};
    routes = {};
    persist();
    await R.flush();
    invalidateBuild();
  };

  /* ---------- 周计划生成 ---------- */
  const MIN_WEEKS = 4, MAX_WEEKS = 8;
  const PER_WEEK = 28;                                  // 每周目标题量（每题 ≈ 6 分钟 → 约 3 小时/周）
  const MINUTE_PER_Q = 6;                               // 单题预估耗时（分钟），含读题 + 理解答案
  const DIFF_W = { "初级": 1, "中级": 2, "高级": 3, "专家": 4 };

  R.invalidate = function () { buildCache.clear(); };

  /* 返回 { pos, total, mastered, minutes, weeks: [...] }；参数非法或无题时 weeks 为空数组 */
  R.build = function (pos) {
    const empty = { pos: pos || null, total: 0, mastered: 0, minutes: 0, weeks: [] };
    if (!pos || pos.id == null || typeof Services === "undefined") return empty;
    const cached = buildCache.get(pos.id);
    if (cached) return cached;

    const S = Services;
    const qs = S.positionPool(pos);
    if (!qs.length) return empty;

    /* ① 按分类分组 */
    const groups = new Map();
    qs.forEach(function (q) {
      const key = q.categoryId != null ? q.categoryId : 0;
      if (!groups.has(key)) {
        groups.set(key, {
          catId: q.categoryId != null ? q.categoryId : null,
          name: q.categoryId != null ? (S.catName(q.categoryId) || "未分类") : "综合练习",
          path: q.categoryId != null ? S.categoryPath(q.categoryId).join(" / ") : "岗位综合",
          questions: []
        });
      }
      groups.get(key).questions.push(q);
    });
    const list = Array.from(groups.values());
    list.forEach(function (g) {
      const sum = g.questions.reduce(function (s, q) { return s + (DIFF_W[q.difficulty] || 2); }, 0);
      g.avgDiff = sum / g.questions.length;
      /* 浏览或收藏题目不会改变学习路线和断点的顺序。 */
      g.questions.sort(function (a, b) {
        return (DIFF_W[a.difficulty] || 2) - (DIFF_W[b.difficulty] || 2) ||
          a.id - b.id;
      });
    });

    const short = qs.length < 20;
    const n = short ? (qs.length < 10 ? 1 : 2)
      : Math.max(MIN_WEEKS, Math.min(MAX_WEEKS, Math.round(qs.length / PER_WEEK)));
    const cap = Math.ceil(qs.length / n);

    /* ③ 超大分类先切片，否则「后端开发」这类岗位会被一个巨型分类（如 Spring）
          一次性吃掉好几周，其余分类全挤到最后 */
    const chunks = [];
    list.forEach(function (g) {
      if (g.questions.length <= cap * (short ? 1 : 1.6)) { chunks.push(g); return; }
      const rest = g.questions.slice();
      let part = 0;
      while (rest.length) {
        part++;
        chunks.push({
          catId: g.catId,
          name: g.name + (part > 1 ? "（续 " + part + "）" : ""),
          path: g.path,
          avgDiff: g.avgDiff,
          questions: rest.splice(0, cap)
        });
      }
    });

    /* ④ 贪心装箱：按「简单优先」顺序，把每块放进当前题量最少的那一周。
          既保证整体由浅入深，又让每周题量尽量拉平 */
    chunks.sort(function (a, b) { return a.avgDiff - b.avgDiff || b.questions.length - a.questions.length; });
    const weeks = [];
    for (let i = 0; i < n; i++) weeks.push({ topics: [], questions: [] });
    chunks.forEach(function (g) {
      let best = 0;
      for (let i = 1; i < weeks.length; i++) if (weeks[i].questions.length < weeks[best].questions.length) best = i;
      weeks[best].topics.push({ catId: g.catId, name: g.name, path: g.path, count: g.questions.length });
      Array.prototype.push.apply(weeks[best].questions, g.questions);
    });

    /* ⑤ 由浅入深排序，编号 1..N（空周丢弃） */
    const kept = weeks.filter(function (w) { return w.questions.length > 0; });
    kept.forEach(function (w) {
      const ids = w.questions.map(function (q) { return q.id; });
      const sum = w.questions.reduce(function (s, q) { return s + (DIFF_W[q.difficulty] || 2); }, 0);
      w.avgDiff = sum / w.questions.length;
      w.count = w.questions.length;
      w.minutes = w.count * MINUTE_PER_Q;
      w.daily = Math.max(1, Math.ceil(w.count / 7));     // 按一周 7 天分摊的每日题量
      w.mastered = R.masteredCount(ids, pos.id);
      w.ids = ids;
      const dist = { "初级": 0, "中级": 0, "高级": 0, "专家": 0 };
      w.questions.forEach(function (q) { if (dist[q.difficulty] != null) dist[q.difficulty]++; });
      w.diffDist = dist;
      /* 标题只表达「这一周的主导方向」：主分类过半就直接用它，占三分之一以上标「为主」，
         再碎就叫综合强化。刻意不做「A + B」并列 —— 装箱是按题量分配的，
         两个分类被拼在一起往往是凑数的结果（如「Java + 常见HR面试题」），读起来莫名其妙。
         具体包含哪些分类，交给你下面那排分类标签表达。 */
      const sorted = w.topics.slice().sort(function (a, b) { return b.count - a.count; });
      if (!sorted.length) w.title = "综合强化";
      else if (sorted[0].count >= w.count * 0.6) w.title = sorted[0].name;
      else if (sorted[0].count >= w.count * 0.35) w.title = sorted[0].name + " 为主";
      else w.title = "综合强化";
    });
    kept.sort(function (a, b) { return a.avgDiff - b.avgDiff; });
    kept.forEach(function (w, i) { w.n = i + 1; });

    const out = {
      pos: pos,
      short,
      total: qs.length,
      minutes: qs.length * MINUTE_PER_Q,
      mastered: R.masteredCount(qs.map(function (q) { return q.id; }), pos.id),
      weeks: kept
    };
    buildCache.set(pos.id, out);
    return out;
  };

  /* 供 pagePractice 用：某岗位第 N 周的题目 id 列表 */
  R.weekQuestionIds = function (posId, weekNo) {
    const pos = (typeof Services !== "undefined") ? Services.getPosition(parseInt(posId)) : null;
    if (!pos) return [];
    const r = R.build(pos);
    const w = r.weeks[parseInt(weekNo) - 1];
    return w ? w.ids.slice() : [];
  };

  /* 某一周在整条路线里的位置（用于「继续学习」定位下一周） */
  R.nextWeek = function (roadmap) {
    if (!roadmap || !roadmap.weeks.length) return null;
    for (let i = 0; i < roadmap.weeks.length; i++) {
      const w = roadmap.weeks[i];
      /* 边缘情况：勾选状态变化后 w.mastered 可能过期，这里实时算一次 */
      if (R.masteredCount(w.ids, roadmap.pos.id) < w.count) return w.n;
    }
    return null;
  };

  window.Roadmap = R;
})();

;/* ===== << js/roadmap.js ===== */

;/* ===== >> js/cloud.js ===== */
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

;/* ===== << js/cloud.js ===== */

;/* ===== >> js/backup.js ===== */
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

;/* ===== << js/backup.js ===== */
