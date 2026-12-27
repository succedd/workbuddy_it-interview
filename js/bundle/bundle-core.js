/* =========================================================================
 *  js/bundle/bundle-core.js  —— **自动生成，请勿直接编辑**
 * =========================================================================
 *  由 tools/bundle-js.py 按依赖顺序拼接以下 11 个文件（基础设施：工具 / 数据库 / 服务 / 云端）：
 *    · js/utils.js
 *    · js/turnstile.js
 *    · js/db.js
 *    · js/auth.js
 *    · js/search.js
 *    · js/aiprompts.js
 *    · js/api.js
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

;/* ===== >> js/services.js ===== */
/* =========================================================================
 *  services.js  —  业务查询 / 题目增删改 / 版本 / 收藏历史 / 统计
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  const db = DB.db;
  const qualityPolicy = /*PUBLIC_QUESTION_CACHE_FENCE*/{"version":131,"at":1798357328194,"questions":{"2":{"keys":["answer","source"],"sha256":"cf8fc77d4dd7b96c1dabe1990851e4ef88c8670ee9a263a1776b0389a33a6f02","c":1787402858021},"3":{"keys":["answer","source"],"sha256":"b3592dbfe6b4716df7e778afbd46c787a887c6cb8c47779e35faa1d804b44b54","c":1787402858021},"5":{"keys":["aiScore","answer","source"],"sha256":"4220824064c575f6741542de91b37d1e0a124b5f38e2d3550aa159a0d4e066b9","c":1787402858021},"6":{"keys":["answer","source"],"sha256":"f44e92548fbb1e651b6bed284bf5fc3edab378217b7937a6b57477ed1df274bb","c":1787402858021},"7":{"keys":["answer","source"],"sha256":"9db5ad84cb9ff464db5fb503b7280dc73a5701cfe4f8029edf9a4e455eafc71a","c":1787402858021},"8":{"keys":["answer","source"],"sha256":"6762d65389f5c15d7e01298fdd0e0f47842843a63ecec0a1ab13835989d9f221","c":1787402858021},"9":{"keys":["answer","source"],"sha256":"86309a068cbfa0d92dbc155babd94fa341bced179a0b24bf83199071c4d6b5be","c":1787402858021},"10":{"keys":["answer","source"],"sha256":"d3cd7e7508d333141faa429e517d27b034bf5cc7a8cfb787501e143667e00ed2","c":1787402858021},"12":{"keys":["aiScore","answer","source"],"sha256":"1b2af83ebae78643f3bfd103f59c3de5bfc8be9ec3b5238ae23d8b1aafb26b5e","c":1787402858021},"13":{"keys":["answer","source"],"sha256":"5eeb6d06c4c69f4dbb7bcd0b7d0fd90f437e8d22c7bca642800300755777e4d9","c":1787402858021},"14":{"keys":["answer","source"],"sha256":"13824744d0c0c780f7f1ce50de6d224ae410ed9513bb7ebbf59fa016b2cbbc08","c":1787402858021},"15":{"keys":["answer","source"],"sha256":"e8ba5427415fecd7cdf639ceb536cde003ebf8c8a12c135a0f3cb272adafabd5","c":1787402858021},"16":{"keys":["answer","source"],"sha256":"4fc546b21bb0b977cccafad2ffc99f97b91096bbf8870b9eff328dc23f2cba2a","c":1787402858021},"17":{"keys":["answer","body","source","title"],"sha256":"bd08ea1baeb9a1e4bd51a73f8b6222acd184875a8adc54c0b2ec3775eb235abd","title":"JavaScript 闭包为何能让两个计数器各自记住状态？","c":1787402858021},"18":{"keys":["answer","source"],"sha256":"9e2a254c08c765ec12a11c904aeddd62499f13f05d51319fadd2e22f9894c74a","c":1787402858021},"19":{"keys":["answer","source"],"sha256":"41e8af77f77dcaf24ef28d2e0555834e855d7de707721e7333bcdbf34e7bb4cd","c":1787402858021},"20":{"keys":["answer","source"],"sha256":"1ea045057deacec13ab4f0bce73196f41d3c2df29f1c4d644877f55dbf4895a2","c":1787402858021},"21":{"keys":["answer","source"],"sha256":"8874ea6feba0251f73435eb62e20200e3515ad8e10fe9ca170bae501dc06cf01","c":1787402858021},"22":{"keys":["answer","source"],"sha256":"74b5bfb6c9b347b638fdfd7bea15bcf23567b59c58456ee93bfad1b64c3423ad","c":1787402858021},"23":{"keys":["answer","source"],"sha256":"fbfb29885780c0f0630eeea8ea3669de79c55c48bb0dfdea437a8e33c44e4ca7","c":1787402858021},"24":{"keys":["answer","source"],"sha256":"42b6b5c727cd94a102e92bcd851cd19adb511660226dc4c87ddcbdad90c2a338","c":1787402858021},"25":{"keys":["answer","source"],"sha256":"323a8b3cdf6cc627cb6893092c22208dedcd4e5d49dcc9df8428423a007dd89c","c":1787402858021},"26":{"keys":["answer","source"],"sha256":"ea1d32efd0b67f2de60646dada360d6280583e0f61c62a9044d2ec23a826ed60","c":1787402858021},"27":{"keys":["answer","source"],"sha256":"21ba1ad96bd936718106768745c32220e7a04fd39c688811e395637e8464aae3","c":1787402858021},"28":{"keys":["answer","source"],"sha256":"dd19471647a1a04dee2c0d2ed4483d3dedc5745a46775bc531de468c60ab052e","c":1787402858021},"29":{"keys":["answer","source"],"sha256":"4bd80d9549a460957de9b65573101ef8c593e3541984f032f7882244787f6dbe","c":1787402858021},"30":{"keys":["answer","source"],"sha256":"65f1bd075c75df0f5c6028e0fd722aad51c0b6b2a401b7561cde484b11389949","c":1787402858021},"31":{"keys":["answer","source"],"sha256":"98683050c0bb7191fb8ba131d72cfce489a0508879b5034080aaeb05f0529c16","c":1787402858021},"32":{"keys":["answer","source"],"sha256":"09e881b5e428a39e5d998d38841accc7288c29d9825d4ed47c6dd16baf64f2bf","c":1787402858021},"33":{"keys":["answer","source"],"sha256":"503fc84afa0f1e4fb5ee8b982be593cb4ec4b5f93fe6822b56cb146bf0ddd5f0","c":1787402858021},"34":{"keys":["aiScore","answer","source"],"sha256":"5aca147d9f03603cd415b46f737281ce5ad00da6af7777c5251f6cf5eb7f31f9","c":1787402858021},"35":{"keys":["answer","source"],"sha256":"06f9cbdd735ec1be4b086054d4cf73b79425a765f8992eddca4d79899fe23a9c","c":1787402858021},"38":{"keys":["answer","source"],"sha256":"2a26ce94d2038e03b78cc23707d2db990577043dcd24cb874427414c5dd4a984","c":1787402858021},"40":{"keys":["answer","source"],"sha256":"a2f0a759fbb68d36299a3a7ec0df45e59708e4d0a4b88ac820169645e380038e","c":1787402858021},"44":{"keys":["aiScore","answer","source"],"sha256":"36b56025695283eea0c9a61323baaa21a46d90bc4ebdcc8e28d87f8c384c862d","c":1787402858021},"45":{"keys":["answer","source"],"sha256":"e209dd39adde87de14f28dbc22e6ca80bd508f3522910cf3affa2d56bc8ff7bd","c":1787402858021},"46":{"keys":["answer","source"],"sha256":"9820cf64167ae086dfafcedaad328e99b9ca49e8a8a43b3dfe12abdbc3787be3","c":1787402858021},"47":{"keys":["answer","source"],"sha256":"6dc8895da844cdbc14a9985be799680508db1f74d4ebefa38169d76a62a5d9a7","c":1787402858021},"48":{"keys":["answer","source"],"sha256":"cbe8c4f4f7d454dfd291a43232011a331c137df21ad576887c2ce6892d325138","c":1787402858021},"49":{"keys":["aiScore","answer","source"],"sha256":"f156950cca19b64fd53f9c3508d092b6de4c5272273eb497c6939befa0d83c2c","c":1787402858021},"50":{"keys":["answer","source"],"sha256":"0bd4373c9799cc0d73744cafcff6c44ccf4845d40098ca476bd1e8375b5d8732","c":1787402858021},"51":{"keys":["answer","source"],"sha256":"7d6928a63edb01511c383c84db3d354d446218957d4942726b5f0d29d5eeefc6","c":1787402858021},"52":{"keys":["answer","source"],"sha256":"77d13db8a913c31f270140617d85f5878689768c1f204b4c95e69af9690fcd15","c":1787402858021},"53":{"keys":["answer","source"],"sha256":"1c1355c7d262e2adb5653bf30dad0ca55f5c3ca5495d833e442a7557933a7ef7","c":1787402858021},"54":{"keys":["answer","source"],"sha256":"59ef83c5c122925708a682188662ad94b4dff9703988a8dc3a44ee3fa4e0c6fd","c":1787402858021},"55":{"keys":["answer","source"],"sha256":"17034e0174c025dca15c288632525859667b4af356e604ad8940026b78dd06fc","c":1787402858021},"57":{"keys":["answer","source"],"sha256":"dd070d3ba4f339e73938c8a4598a69cbbcdcd6460dc5196726a3f84a4655d968","c":1787402858021},"58":{"keys":["answer","source"],"sha256":"04c8e521f7e3e93dd9b5c5cdd3c329c264b2d130cfd519628f4f6432418f771f","c":1787402858021},"59":{"keys":["answer","source"],"sha256":"9a979b2bf932117b30797eb689e998faa8ef52ef472aedbb89e8b5a6e6e6eef0","c":1787402858021},"60":{"keys":["answer","source"],"sha256":"1e997c8141aff1648abcdbce7447d67dfb35aca565f45afbac1b5fc80f507d5e","c":1787402858021},"61":{"keys":["answer","source"],"sha256":"47afb79849651b3bc5c052e45b1bc405eb17d43b826d279237a6e4c9a5aa3f7d","c":1787402858021},"62":{"keys":["answer","source"],"sha256":"93e984f3193370b8f09d2ead384ea6708ba2fc0df6714ff67f6bb9191a587eb4","c":1787402858021},"63":{"keys":["answer","source"],"sha256":"63364b167bad1ff56260dbcddc346093ba929fc9b69586bce40616fa70a0ed1d","c":1787402858021},"64":{"keys":["answer","source"],"sha256":"0626aa593732bdbd999c90f7fee1526fa3628287804a69f9180425ce679e2977","c":1787402858021},"66":{"keys":["answer","source"],"sha256":"ecbe86a06931d37e4938854ff728ba098a9e214cdbd29286deb3cb8ebc166261","c":1787402858021},"67":{"keys":["answer","source"],"sha256":"92da25ea26e1270e5490b28daa55c5a609a704f405e469ad3dacfc4c40ef9248","c":1787402858021},"68":{"keys":["answer","source"],"sha256":"04f6925bef8786eaa91561aa2fa61a67108bd4199744a462a878f9dd6d12f041","c":1787402858021},"69":{"keys":["answer","source"],"sha256":"e1e425c4c91b724fa96138b0a2f60af32fbbbfb5f5307a854becae844b9c455d","c":1787402858021},"70":{"keys":["answer","source"],"sha256":"a2f669f247806a846a142e936ef0f29d90cbe886096ffa1b4c6c8eacc31083ad","c":1787402858021},"71":{"keys":["answer","source"],"sha256":"c593d1df1c3d785b0c3258f74bf9bdeafe19b66fad526f649976fdee8ccd31bb","c":1787402858021},"72":{"keys":["answer","source"],"sha256":"22ddcedad927d49b16fb2dc5e8c9b775631bb0be690c891674b8f7962eb31d87","c":1787402858021},"73":{"keys":["answer","source"],"sha256":"fb8d05c13b32be001f11608d53a30b3c50a9cda16452358d91f3ea1e91029f43","c":1787402858021},"74":{"keys":["answer","source"],"sha256":"ed8041721f4bb37bb49335651ceef6cdd75e0e036bac1fb2b11fecb4fd953e67","c":1787402858021},"75":{"keys":["answer","source"],"sha256":"49ff48c77f2f44abb0fd564903dc5c6fbc3b57e2c48e8b6967f3fcabe1a399e3","c":1787402858021},"76":{"keys":["answer","source"],"sha256":"2887a63a484669455aeb84079c2b2d3a5dd10745b69025f5c586876779f21646","c":1787402858021},"77":{"keys":["aiScore","answer","source"],"sha256":"911f44aeb900eb89a1a828193f53cd28b83fd21ba040251c3b5cfe67b1085e5c","c":1787402858021},"78":{"keys":["answer","source"],"sha256":"2b401fd713e6c3ec5e2152905d3c2da2e99364c5cb72609abaa017f14a3559f8","c":1787402858021},"79":{"keys":["aiScore","answer","source"],"sha256":"6c97a20078de8efebfaf2ea97aedc0ba0a2ba9f8f6df938aa9f5437f0b3ef38b","c":1787402858021},"80":{"keys":["answer","source"],"sha256":"4a5dbc81ad020647a20eb29c84ee12fe576a848dcd83b0d247eafbdacc0640fb","c":1787402858021},"81":{"keys":["answer","source"],"sha256":"f6f28a318de2cf5a59d063d6fa511cdbab4d617a150463e74b7280bd488a5c40","c":1787402858021},"82":{"keys":["answer","source"],"sha256":"1cdab84f16c8a4c21c23f243c88ff77d2260e06215ab36374ce83bf547e83bcf","c":1787402858021},"83":{"keys":["answer","source"],"sha256":"c439e769020629b8f435419cba148e11cd85850fe82c372b8cf37126489c8e42","c":1787402858021},"84":{"keys":["answer","source"],"sha256":"7b1e26886402253781cfefdce18147cb1fe6d75844e7de73902868f02bab33cb","c":1787402858021},"85":{"keys":["answer","source"],"sha256":"0d7d8460041fe663f994a6663d1e6c8ccdb188196929d301dfb2013f9f88b0b1","c":1787402858021},"86":{"keys":["aiScore","answer","source"],"sha256":"61769dc42f633beb511c3d44d26f542ff48d52be06faec134c01fb509a53f525","c":1787402858021},"87":{"keys":["aiScore","answer","source"],"sha256":"4b390bb185c19c0591b7525cf777eef2759134f3271f1800a1485c1b4c296638","c":1787402858021},"88":{"keys":["answer","source"],"sha256":"836b59ae6e21f1000472463dae137648215e1c09996df6a12d3f1ce2bd2bb0ca","c":1787402858021},"89":{"keys":["answer","source"],"sha256":"cf049bd8875f566bbcbff0ce8a8e47002abc840a0815137bd87f454d7bff2151","c":1787402858021},"92":{"keys":["answer"],"sha256":"4aa436e1ce028ded5dd6ca55fc2738ed102dca9bc1bb2bb9fb0c798eeb8a3227","c":1787402858021},"93":{"keys":["answer","source"],"sha256":"9fc56b86a5fa9a8c96afe2ca45f938476689c59d4e3574602c9bb01e92eda5cf","c":1787402858021},"95":{"keys":["answer"],"sha256":"7344673eda2d23ce9fc7b735cb34d170adbe68349e47cba206d188883d3a6938","c":1787402858021},"96":{"keys":["answer"],"sha256":"04a92d2eae41357f415d33361bc6c2c4fbf7eae30eeb8a3893ed1fc06361edcc","c":1787402858021},"97":{"keys":["answer","source"],"sha256":"1c0deb7a5e92a2f36b260743d371f735241b328c23dff5355340e5f45e13f483","c":1787402858021},"98":{"keys":["answer"],"sha256":"a9506bd415a59a4f3db2980ecb63841f419ca3ce1bb019a15d7da87ea165b12d","c":1787402858021},"99":{"keys":["answer"],"sha256":"8349246b1ca557d1041b8b6139777cee02f4a13c7c1a1769afbcf14fa0c39a47","c":1787402858021},"106":{"keys":["answer","source"],"sha256":"7996fd2aa75164f0070bb96b85cb0d6581d5861396534935b7711ad28070e32f","c":1785488722338},"130":{"keys":["answer","source"],"sha256":"851797119de2a3e0aa5cf21056a254afa13a86911f2ebf97d9e0667330c85028","c":1786479786332},"133":{"keys":["answer","source"],"sha256":"3e60fe3d8629c4588c7250fe738c3e4d36beba29bae412077c4a0a36c2e18a42","c":1785015033814},"135":{"keys":["answer","source"],"sha256":"10990f99b8a0df843a585d7794fa06816c5e1c56141b0332719b8c1eab385489","c":1786318260124},"143":{"keys":["answer","source"],"sha256":"945d133ed8ddf5728ec858f25b66e36355d3c69a94e2fdc49eb0021f63fa4abb","c":1785529351826},"146":{"keys":["answer"],"sha256":"0f186df358d8814b6aabb221b17ca096e8550411524a211467c6b7449a9031cd","c":1785665336879},"147":{"keys":["answer"],"sha256":"de1c48a740ec724867263e719c282d3efae1c2bbc63f489799a4d8deb6989bf0","c":1785485207483},"153":{"keys":["answer","source"],"sha256":"d9ca12b3f3c85aba2d1cd3a21e587e7530a5be63cd8a5d52c114ba636a267d7a","c":1786599104566},"160":{"keys":["answer","source"],"sha256":"3ab03073500a6b03312c7be4d81fe9d8718742cd566791fd432c32312af65497","c":1784847791801},"166":{"keys":["answer","source"],"sha256":"2d9d1fcff58b6916620c6c2ae6a3cc14c91c9b08338874a14571ce0599c10152","c":1786550970978},"173":{"keys":["answer","source"],"sha256":"284c9f91a259cd4c7f2c9b942fbcb1d2b60dfc7a1fba016de385cca642c77396","c":1786925636773},"185":{"keys":["answer","source"],"sha256":"3f0cb7089b105a867eee046117580f7969d44c1492d3997cb44eebf6c0dc3522","c":1786996368879},"186":{"keys":["answer","source"],"sha256":"523f2921f9d7654995c73bca56fc55aea9ccb1dfefa54450509acfe61329f832","c":1786028278182},"191":{"keys":["answer","source"],"sha256":"b76740444dd798953745989667bd28878825b0ad2a0a81c32b6b8d18e07ad1cc","c":1786889578271},"192":{"keys":["answer","source"],"sha256":"9ad9c9735824501218b53ba26d9deadf84205e925d73c0e2399d1226c787ea2d","c":1786398432566},"193":{"keys":["answer"],"sha256":"caf8c056c664048b259799dccea0a639997d6ea0caaf16a1351b822bcbdffb81","c":1784859136542},"194":{"keys":["answer"],"sha256":"ab321568643b2301cc08d528358e848ecd75362d385fdc7d1fee3ea246a7574f","c":1786271185676},"196":{"keys":["answer"],"sha256":"ac31bdc3d8ba42271dd6562dc18664d57798fd15fdb9883f39ca8461574851e6","c":1787027602866},"199":{"keys":["answer","source"],"sha256":"8f362741edf8cac83428eab947dc4b9dc9bd23f309f410d797563d884e4a2c48","c":1787447817982},"200":{"keys":["answer","source"],"sha256":"ac0ce273a8a6c37abf06813e90b39dbcfce764df104a94527f463334c244612a","c":1787447817982},"201":{"keys":["answer","source"],"sha256":"c8a55800e2c4d51ec1a3555381336a9f77418644afe06b7467ebdab7f96433f5","c":1787447817982},"202":{"keys":["answer","source"],"sha256":"de2f0cae9526b8323614035067e605cc74575dc35ec1fb7ef05f12575f29a07b","c":1787447817982},"203":{"keys":["answer","body","source","title"],"sha256":"df92b10ffec013944cf8651f8efa1e7512c21dbd209299fb5ad94cb8446c946e","title":"大客户服务器重启、维修与内部资源平台（如 EVA）操作如何管控风险并汇总故障？","c":1787447817982},"204":{"keys":["answer","source"],"sha256":"ed62dfd371a0121af72e1780ffa98fcf103f919bb2307cb4b66adb524df4da75","c":1787447817982},"205":{"keys":["answer","source"],"sha256":"1e28f2cfee874d40e48e6ba0551b3e5f69d2c876f643cc1045db1d59284a8179","c":1787447817982},"206":{"keys":["answer","source"],"sha256":"964e2d93d7a0621270c2f3226383f65ce769b32aedc3b328914142554c346659","c":1787447817982},"207":{"keys":["answer","source"],"sha256":"7981b2108150a5a01837f08e5bbb29e0d1bbdbfbe772963f33982b6316f81668","c":1787447817982},"208":{"keys":["answer","source"],"sha256":"28f5fb72330f5a5dc5e9fea4e7eb2f1a9767001e7b9d90dde973808db166646b","c":1787447817982},"209":{"keys":["answer","body","source"],"sha256":"0c624c8c2cd5b5df50605ed5a4b2af8da2ce5428857c81ffb62e345658732c46","c":1787447817982},"210":{"keys":["answer","body","source"],"sha256":"78c57e6a0d8844cfcf3a63662bc22386fdf03b7594a4e725c0066ebcacf502fd","c":1787447817982},"211":{"keys":["answer","source"],"sha256":"437ee1429a9ee94171ad06d21b7141dcb6199fd9c196b8506cb88894297c5ca9","c":1787447817982},"212":{"keys":["answer","source"],"sha256":"132e2ea0242fa21a14e3d6721e630eeeacce1670969cb11cbf35953940da3ad9","c":1787447817982},"213":{"keys":["answer","source"],"sha256":"b4ce53fedb20409d06eadbea214d2485572e33c267c1daa350a7415a019264ee","c":1787447817982},"214":{"keys":["answer","source"],"sha256":"341ff6c633a667485b42eabef3475d086ffe8a37809e8b8da74f0b4e47ed119c","c":1787447817982},"215":{"keys":["answer","source"],"sha256":"3c00aa152b482ddf5a3ddfea52086aa988521bb740df782c51edc31fac3f4733","c":1787447817982},"216":{"keys":["answer","source"],"sha256":"8f2cfcaa56b51489d7854da55c8f8d4c864ef9d3a128ea0d08431b14c70b4fcb","c":1787447817982},"217":{"keys":["answer","source"],"sha256":"5a5adc943d7159b1060b2ec2abcce1b5686b182299ae6e362adc64708bb5d2ae","c":1787447817982},"218":{"keys":["answer","source"],"sha256":"f7baec09fc883333e8300f9645b00d413aff7665c77572ab0a41512f01051f51","c":1787447817982},"219":{"keys":["answer","source"],"sha256":"25e9a2be3076d7ceb61598373023ca2e2fb2a3ddfa745c3631c23417da0827da","c":1787447817982},"220":{"keys":["answer","source"],"sha256":"b638d2b7f7e23782fcfe3395de45a4d96b9485159328f85f6f707e9083428b60","c":1787447817982},"221":{"keys":["answer"],"sha256":"69a10cf60d7c5b4368ceb23b15cc14b8e17a2e18ba9c03a040c01460f2e579d1","c":1787447817982},"222":{"keys":["answer","title"],"sha256":"f76a395785dabece27d586e11164a51a5b28ada91a5aab75d4062f05a00b93cf","title":"为什么选择公有云售后技术支持岗位？","c":1787447817982},"223":{"keys":["answer"],"sha256":"9ea81dc20c1bbd9e9cd6f7ac9cf7f34cb4ee8504d96bee985842390c453ba010","c":1787447817982},"224":{"keys":["answer","source"],"sha256":"22bd42684b59b9f7094f31974c77adeb35720ccf9d1b258d66ecb346118e25f5","c":1787447817982},"225":{"keys":["answer","source"],"sha256":"f4cfaa4553c9822c4c0326702192c4483fb9df39624d0cf0dc739feda7165499","c":1787447817982},"226":{"keys":["answer","source"],"sha256":"9de70878f6365f7cb6d63a6c1d7519ad30e9679caed27d46e47f03892e485f66","c":1787562245325},"227":{"keys":["answer","body","source"],"sha256":"45e0b9ea28598935da42bd7b633ddab6042cc831bd32a436cd7b2cd04d36249e","c":1787634327539},"228":{"keys":["answer"],"sha256":"d500e9e73ced0a67215473ed49fae387ab4625eb712c32e3848e67a8a80f1d47","c":1787635266587},"229":{"keys":["answer","source"],"sha256":"cbb03dc0de7e207ae95903568e684dc168ba25f81afe3d006c919db3d5105f60","c":1787638021198},"230":{"keys":["answer","source"],"sha256":"d7571137ffc63fe346afbb3e43874956961ac6cb74e24e30dade74263b3892c1","c":1787641202569},"231":{"keys":["answer","source"],"sha256":"7d0365e78509e40f94c8f9cfd74c184cea1d8895e371c10fe522c9fad59258b3","c":1787641421007},"232":{"keys":["answer"],"sha256":"d42e4f400d45e8a119057a7340fb43f74249f94192aebaef6447ac92a67a338f","c":1787641634078},"233":{"keys":["answer"],"sha256":"d638246f707c5a3086f6f68fd32fd7432521ecb29235f56a36457df27b30ee8f","c":1787641737942},"234":{"keys":["answer"],"sha256":"fdf5cc1250ed61eb6f823f945324c5625938265db29ff8776b27aecf1c4b25ae","c":1787641823781},"235":{"keys":["answer"],"sha256":"2733bf01f65557c21c2726f0529d24e7c48bbc59c96aea448ec9b0f139d5998a","c":1787641922871},"236":{"keys":["answer","body","title"],"sha256":"852f3b009b2378735da529e273a531910c6f74f69b9aae85f890f99412c09120","title":"客户提出的扩容数量远超估算，该怎么处理？","c":1787642001713},"237":{"keys":["answer"],"sha256":"393f07c3f2bb307b70e0cbc8ab2f44d1f6fb1ccaa5134f131f815f35bf414238","c":1787642072761},"238":{"keys":["answer"],"sha256":"85ca669d6ec2daeecae122f973df65768da0296b9b0d0787a4460bebb6ab290b","c":1787642153617},"239":{"keys":["answer","body","source","title"],"sha256":"12a10ed4cb5e0e9c19943c606a64c26467355aea608be5c26ec85eb86f239c95","title":"技术岗位面试如何准备与表达？","c":1787642234475},"265":{"keys":["answer","source","title"],"sha256":"1a99a3910d84d13f086ba2862265621dac69950e46c2f32f4b9b7a5e035c7947","title":"为什么框架不断变化，计算机基础仍值得长期学习？","c":1788080334026},"266":{"keys":["answer","source"],"sha256":"1f6ad78951c13d0393b1043225c7c6742c802bd4bb91e4d5ba9913a680892352","c":1788080334026},"267":{"keys":["answer","source"],"sha256":"0950ac70b3f326f38de1c195acc63512bc6aa46642e37820d34a50ca78fdccdb","c":1788080334026},"268":{"keys":["answer"],"sha256":"cb58ddf4707f11f608d5ebbeab30c1643261ea0f95c1587960ab5f8546af8d17","c":1788080334026},"269":{"keys":["answer","source"],"sha256":"0f1999f83cdc576a36e01cf314ade2a82bdcfb7e7bba74325382a740386caf4d","c":1788080334026},"270":{"keys":["answer","source"],"sha256":"1950091e178a9acb7db22639b39397b3e117cb5805df6817c41a555656a90880","c":1788080334026},"271":{"keys":["answer","source"],"sha256":"30baa78a10ff5898a3070ad147ff0a9ee5bb6f176b48437a872d0eec046f7e59","c":1788080334026},"272":{"keys":["answer"],"sha256":"d5e7cd362e2f48b9b13ed6ee55038720e763340a28ec28651374e5d594de6ca0","c":1788080334026},"273":{"keys":["answer","source"],"sha256":"104029e6893bb4b7bb030010696f0e671590b93473934d206aa141e94ff2d543","c":1788080334026},"274":{"keys":["answer","source","title"],"sha256":"7bcbce10ed186377d0e149896c31e3525009e9a239fbf7134a913d4935d20245","title":"关系模型与 SQL 的声明式查询有哪些长期价值？","c":1788080334026},"275":{"keys":["answer","body","source"],"sha256":"af40a40d6fccf62218b10f44b1b9a3232cf011f6dbaf32e4a1d28aea450f966c","c":1788080334026},"276":{"keys":["answer","source"],"sha256":"6147a5df237443c776607d7a2ed5c751d069c19217fd7945b6eb7c46bde8ec09","c":1788080334026},"277":{"keys":["answer","source"],"sha256":"58be61c81036a0cb6f526c0b12c272f0b2549b59ef7a9d02c2dac5cf30430d64","c":1788080334026},"278":{"keys":["answer","body","source","title"],"sha256":"45e8f6f5aadb46085638930560d932c7a580325eb4fbf27756d016dfb5b52b6d","title":"运维【本质】Linux 为什么适合许多服务器工作负载？重新设计服务器操作系统时，哪些值得借鉴？","c":1788080334026},"279":{"keys":["answer","source"],"sha256":"79e264b0d9808fc5042fa0510f0466821ec5e4d2067e2bbc94a1673a36bef02b","c":1788080334026},"280":{"keys":["answer","body","source","title"],"sha256":"aa450fca89de07c6a269d1c4c21b1c4f06a349509f61fe20bd2c6f6fb9330f0f","title":"运维【演化】为什么规模扩大时经常采用自动化、DevOps与云原生？人工运维的边界和选型依据是什么？","c":1788080334026},"281":{"keys":["answer","body","source","title"],"sha256":"116beeff4b56c13bda247b86318b26c38f9ae90f85cb68bab9f09572784d82aa","title":"网络【诞生】网络协议为何普遍采用分层与标准化？二者分别解决什么问题？","c":1788080334026},"282":{"keys":["answer","source"],"sha256":"f00704ce86d53b0f7db8f6fc75afca00cfc0900db6348e17999a5413098bd2a9","c":1788080334026},"283":{"keys":["answer","source","title"],"sha256":"d4da134e193f1b465f25724454f9e63675028d8d2af34a78b6a150094d2c895d","title":"网络【边界】HTTP/1.1、HTTP/2、HTTP/3分别解决哪些传输问题？队头阻塞有什么区别？","c":1788080334026},"284":{"keys":["answer","body","source"],"sha256":"42b8a9394e1b1f116add2979bb490bee0369be3ae6ce10c8dea82fd50b108eb2","c":1788080334026},"285":{"keys":["answer","body","source"],"sha256":"6798af24f69d68be4d6e483adb07414d2389318bbe7b24af8c257ee6d267be15","c":1788080334026},"286":{"keys":["answer","source"],"sha256":"b9d6c75cce4c570744c7516dedd0078518816e9be30b4d318ca3dcba4f750b98","c":1788080334026},"287":{"keys":["answer","source"],"sha256":"c5a93d71ce15abf106d02e18e5a4da4d6ac8d65a06c9acee4594c265a3da0931","c":1788080334026},"288":{"keys":["answer","body","source","title"],"sha256":"3da6502fe3abd8725601b53197610d77d22ab6d760d812b4bd04f22a211bf425","title":"前端框架【演化】SPA、SSR、SSG与微前端各解决哪些问题？它们如何兼容与取舍？","c":1788080334026},"289":{"keys":["answer","source"],"sha256":"2b20e4aecc7afe047abe1512abfae0c66e3e0821b324520c5252fe485b608f5a","c":1788080334026},"290":{"keys":["answer","source"],"sha256":"3bbcc4e06b85c7f12ab1967904babd52850cdbde1dcb0f4ce5aa9e31a8abb73a","c":1788080334026},"291":{"keys":["answer","source","title"],"sha256":"718b0bb352c53d62ebba08d15884b8d948c455adfd4f4b7eb4c0ec634153d195","title":"后端框架【本质】REST架构风格和GraphQL分别解决什么问题？如何选型？","c":1788080334026},"292":{"keys":["answer","body","source"],"sha256":"231a2f3629bf1f655fde9645018d22bc8695c9ee8602039c5eb521350a1bbc71","c":1788080334026},"293":{"keys":["answer","source"],"sha256":"21aac0a51f08a665463889c8696a55043a9301bb468a6a180249ddc87d0da012","c":1788080334026},"294":{"keys":["answer"],"sha256":"3567fd225d5ab073fc9152e177beb4181c3bf50b676caef494e70ea7d977c684","c":1788080334026},"295":{"keys":["answer","source"],"sha256":"b873165511bb80f109c9c909b7f1f5173b784f4608ce0d4cdff8057b470d842f","c":1788080334026},"296":{"keys":["answer","source"],"sha256":"8f00926fe4fa6e5837d0ea224cfbdef3f97b37900ed60aa142cba21d23175192","c":1788080334026},"297":{"keys":["answer","body","source"],"sha256":"0437ea8b4dc4781715f00a2e59ed251308047925ac9e47761e01be49b29b9546","c":1788080334026},"298":{"keys":["answer","source"],"sha256":"44cd42b030d4e5668e6810063fbfb8fc83869dad82cf96f1a87c554c79e64f54","c":1788080334026},"299":{"keys":["answer","source"],"sha256":"ea83c7bc12a82761f8c94ff555c5f43d59e1bd81dc9f3812060520aad4ce742a","c":1788080334026},"300":{"keys":["answer","source"],"sha256":"4ab93275fc7e0a8cda01b13f9c2300a8980e8e1f0f905d722d9f03c2ed248054","c":1788080334026},"301":{"keys":["answer","body","source","title"],"sha256":"e312d81d76cf7898f06a6f019bacbb2b7b557077af1089e22ad600ee21dc0463","title":"分布式【诞生】什么时候需要分布式？与单体相比有哪些新的成本？","c":1788080334026},"302":{"keys":["answer","source"],"sha256":"0287ccb163af0a93b2775e1a74658577c4cbad10de2d69d20f17adf76896058c","c":1788080334026},"303":{"keys":["answer","body","source"],"sha256":"0631d5439a2ce84fddb244215bbbabe34f96bdf5bc1c60e0be19e4170dcd152c","c":1788080334026},"304":{"keys":["answer","source"],"sha256":"2a0f558fad3f03dc778ed0aea2293d2edabcab54aae33b357fcef9b0afb76e8e","c":1788080334026},"305":{"keys":["answer","source"],"sha256":"373a391fe7e96d0a497441411ecda4eb826ac9bc3c000ad07f619226e0996c5f","c":1788080334026},"306":{"keys":["answer","source"],"sha256":"46e0f3c435c9794ea7ede80f1e537dd35fa468f73725b7b9ac1256bced6e8d1f","c":1788080334026},"307":{"keys":["answer","source"],"sha256":"b4c4b6838d14cc486666a184e07902b92a3136fd69b164e262938923c6e619c9","c":1788080334026},"308":{"keys":["answer","source"],"sha256":"026de60f68d1c8ffe469b2ed4630b6b8b2fc449619f8d2aea389b98dbd715720","c":1788080334026},"309":{"keys":["answer","source"],"sha256":"f5ec32e7536fcaabbb118b0793cbe89f6b0f1607760a41dd3a921316fbca49cf","c":1788080334026},"310":{"keys":["answer","body","source","title"],"sha256":"d0ed92cc83d1f1763cc0d415a45fa376b4a35902ea1b39db49495ad1f2b8c0e9","title":"大数据【本质】MapReduce、Spark、Flink 分别如何处理数据？怎样选型？","c":1788080334026},"311":{"keys":["answer","source"],"sha256":"d589da98d7aea0ee25e338b7a3f2a8ce2d5e3dc99517f1985c5db77af5d88e9d","c":1788080334026},"312":{"keys":["answer","source"],"sha256":"c856c3be25969fcc6e52050326e0968db656a18c9481b5befd5266a5f01ec820","c":1788080334026},"313":{"keys":["answer","source"],"sha256":"350265ff35b0f997305fbcf4b3264ccc7b45d972a820e163e32ed6e143467303","c":1788080334026},"314":{"keys":["answer","body","source"],"sha256":"831c492c1f853f2a88a7858f7e7825171d420afab2d0c2ac0ef222e3aee2b75f","c":1788080334026},"315":{"keys":["answer","source"],"sha256":"f2212562efacef4b20623d8f63dd35977640adfc3b0fb49f85e4b357b814321a","c":1788080334026},"316":{"keys":["answer","source"],"sha256":"574087995684dab3df3d0f9baf1a90c0d00002af6fdbe7970c10be04a1f30dac","c":1788080334026},"317":{"keys":["answer","source"],"sha256":"616be6f7a70797ebb5994d0efc3f96bb77c2a3427513f1b9d98d8b1254ecfe6e","c":1788080334026},"318":{"keys":["answer","source"],"sha256":"4d26327d25dd1956bb08d30201d5e898592e40fc4a0a2cd03086dd3748f7cd78","c":1788080334026},"319":{"keys":["answer","body","source"],"sha256":"24f24eafab763101732f78509fbf955afa0da51f0e79f9525fde0a3431145a36","c":1788080334026},"320":{"keys":["answer","source"],"sha256":"ebf81b7b273f732234b7db21ca31e13846ad7fbd8b738dfa5706b73e332d7c09","c":1788080334026},"321":{"keys":["answer","body","source"],"sha256":"2ded2d3c3c8a3f0053866f940765fea625247cd724bed99505d6bd69c77f5f48","c":1788080334026},"322":{"keys":["answer","body","source"],"sha256":"234dd310b3e76bd12653f67d36e1fd23e80a780e9b1104f4dc27e8a1c5e89eaa","c":1788080334026},"323":{"keys":["answer","source"],"sha256":"d562de0a5548ef6d937a78c147148c54e074e5c10b54f7c410ef281e8e48a2fa","c":1788080334026},"324":{"keys":["answer","body","source","title"],"sha256":"c88a588ce2d2301ad94ad83e5783b42426a1b0054e44e3b0d8462b596a706ab1","title":"移动端【演化】为何会发展跨平台框架？技术选择应看哪些长期因素？","c":1788080334026},"325":{"keys":["answer","body","source"],"sha256":"d3617f42c2e3ef3bd410bf6e6da3793f6067eecd42a42e71cdc1a566039b8343","c":1788080334026},"326":{"keys":["answer","source"],"sha256":"f46934f6fcdf248b90d3184ce230976cf0ee16fb8050d24b057c3edce0521e48","c":1788080334026},"327":{"keys":["answer","source"],"sha256":"a1398557b882f4f51f1bf1557e1e496b8dddd58bce52b8d2a552fb10dfa0286b","c":1788080334026},"328":{"keys":["answer","body","source"],"sha256":"99b4ef12cdf9c4a259df18d8c869a750ac927021f89c6b290388a45ed8212d6d","c":1788080334026},"329":{"keys":["answer","source"],"sha256":"4cb453cc5dcc9857997f58598728102d32f6ea3fcb452242ad13d8f3b645558c","c":1788080334026},"330":{"keys":["answer","body","source"],"sha256":"c684ed5a7e5b3daba9eb13d41ea1a3935345b1c986f3feccd62ee19dcdf2faaf","c":1788080334026},"331":{"keys":["answer","source"],"sha256":"0375dbce012c981af97b6d4d4503cd4797ada3c6579fa452a3fbf3eeee8a51bf","c":1788080334026},"332":{"keys":["answer","source"],"sha256":"1376d301fa74954093de97bdff257e5dfefbb8dc7a2eec6468393d0301f8f002","c":1788080334026},"333":{"keys":["answer","source"],"sha256":"a849a3f18739a8d4ebacfe1c1e9ba65cbe7feadb2f5ec9b5399cd7d930f193ff","c":1788080334026},"334":{"keys":["answer","source"],"sha256":"88bc436f18175bc749d4a0e7962b7bbe405455b5f803a6b56d368dc1966f487e","c":1788080334026},"335":{"keys":["answer","source"],"sha256":"50948a09dfa39875311d4e58237596b3285c645bbb714a4cd98be4082a6cd4d8","c":1788080334026},"336":{"keys":["answer","source"],"sha256":"3078839736bbc1f7be423ef144a284136c2c43afce6d74ab4303a205930dac1d","c":1788080334026},"337":{"keys":["answer","source"],"sha256":"23ec0742f4e4666d57c321596ea3a500fb07c3675063a31c8c5f383a9c3f504f","c":1788080334026},"338":{"keys":["answer","source"],"sha256":"ceb4a99eb9d88621c566414982b9fd51d767ce42dbfb9ab51b732de05976b2db","c":1788080334026},"339":{"keys":["answer","body","source"],"sha256":"bc1b8d6529ba8f26eda653cdf4f2b6d1d587e42635f427437d5523d34186eb76","c":1788080334026},"340":{"keys":["answer","source"],"sha256":"cd707016513ac8292ee704655ef572f7f7888f5b117b237b4b8072006e301f15","c":1788080334026},"375":{"keys":["answer"],"sha256":"0de10354abfb4cf75426400fb3af5c73863746e56d9c727a9ad5531077d80955","c":1788253743434},"380":{"keys":["answer"],"sha256":"a83ee459fd5a7cb782803f4800efb00b8a7e0d31df398afc3529d5ff7dbc482c","c":1788254736994},"549":{"keys":["answer","source"],"sha256":"2f7abeaa38128ecee57f16ef05c3ac3dc5ea0dd1ffa963168449a68d80950619","c":1788617818532},"607":{"keys":["answer","source"],"sha256":"5ee218ff46e96772d44d9c6023c6cedabc3b5df151076962d2a7d25edf70ca2e","c":1788617818532},"608":{"keys":["answer","source"],"sha256":"4fd603e77a9f0534d3cc6e1d6373b06dedd0cefbf56a11c5c1fb789490a60825","c":1788617818532},"609":{"keys":["answer","source"],"sha256":"38e6c60e79a8fb269ff0aa6e8780d050104943bf912d7a2129cf8e1bf3c7973b","c":1788617818532},"610":{"keys":["answer","source"],"sha256":"4aa0f7b3290a91d24c01a6acc62be5c9b59f99f9aa0a9df72377760db4be73e7","c":1788617818532},"611":{"keys":["answer"],"sha256":"9fe7ba2aeb0769a946112942f3b70664eff966d3d66b7459cef0d73a636d7007","c":1788617818532},"612":{"keys":["answer"],"sha256":"dafb11259872600ee378983c80708014f2b7c8fa1d628652c0af98dbab5250d1","c":1788617818532},"613":{"keys":["answer"],"sha256":"61a7c5a77eea71e33049901e77c83765957850bfe09038e27867828c61b18665","c":1788617818532},"614":{"keys":["answer"],"sha256":"c6a338615e798f58947252ecb6857cf31c42ba5470942b295a1767e40ea760a0","c":1788617818532},"616":{"keys":["answer"],"sha256":"351ae2967beab0dd6b6d8a8edacb56273dcec6037fe2d5c2eaf86f4afb6b97e7","c":1788617818532},"623":{"keys":["answer","source"],"sha256":"04dd209e7b77bafc9077ceb95f47eb893de7244b11a43f35a25e7a25fc19e8a9","c":1788661417223},"641":{"keys":["answer","body","source","title"],"sha256":"f566903c5a54eebcb2984875fed03d955eafeefa8b7f80543c2a73b3aed6a21a","title":"Java CAS 与 ABA：下面哪项描述正确？","c":1788786866366},"645":{"keys":["answer","body","source","title"],"sha256":"b26ccec7d852e856fa0228d14d34e2c7c814bf7e722ba4dc371f94978d4030f0","title":"MySQL InnoDB：关于一致性读的版本可见性，哪项正确？","c":1788787121465},"653":{"keys":["answer","body","source","title"],"sha256":"4581dd5e574c8c768901a522932afe902347d5f7a09d393b8b4bfbd1f33accda","title":"DNS 解析与缓存：下列哪项正确？","c":1788787318731},"678":{"keys":["answer"],"sha256":"4f9c5efd7b9591072fc2a282d3b6393aa23daa1fd8abeeb01fca742da71cc879","c":1788876248273},"679":{"keys":["answer","source"],"sha256":"f9bb80bd5272721bc3b2bc286584aedd44676d7d4386a3eb93073749adccad5b","c":1788876248273},"681":{"keys":["answer","source"],"sha256":"38dc4d9a64cbb677bfe128ddfc5485915cf4cef1cefd838d2be147172735c848","c":1788876248273},"682":{"keys":["answer","source"],"sha256":"41895e7088491e51972c12d5dbd68b90ced6eac6a069bda20083c06bf5ac84ad","c":1788876248273},"683":{"keys":["answer","source"],"sha256":"98620dd985913ac9daa8631767b39d7a38e630cb78ab5b6b877620d5b585b7b6","c":1788876248273},"690":{"keys":["answer","source"],"sha256":"d32684f44feeff484f3019f2c7a87c7a165418fe48d30aabede59b44be0c633a","c":1788876248273},"691":{"keys":["answer","source"],"sha256":"9f6d3be95e0a21c3ec781ca78d7a75226671c1ebe94f3dd7a51669150e6116c2","c":1788876248273},"692":{"keys":["answer"],"sha256":"ec47c9494dce857a66010e712eeec9012ee56c2f7f8628f259100e6a3a687277","c":1788876248273},"693":{"keys":["answer"],"sha256":"810d22a6068c2c9e568f15c2dc8d29ca2c4779bd438bbea20afb96b93135cb9d","c":1788876248273},"694":{"keys":["answer","source"],"sha256":"19fa12c3879979a7b360bef4a768a22bb151b136e0b9ffb10bdd2e13be60954d","c":1788876248273},"696":{"keys":["answer","source"],"sha256":"7c042bff3283921e51f310863da503127a65e002e5f3b29ae7643ea4d6b84a29","c":1788876248273},"697":{"keys":["answer","source"],"sha256":"cd85690b7fe8cc5d13bda3af6b811fb4126691bb1f2b4f630d8086f97aec963e","c":1788876248273},"698":{"keys":["answer","source"],"sha256":"7b42beb691eb842224717bf2042e76fea7a87edee0f1f2077cd381768a358f3c","c":1788876248273},"699":{"keys":["answer","source"],"sha256":"5455f58665e0f20791a38823d35b63dd98f2661bb238b85b0f5b1e9bd1ab12ed","c":1788876248273},"700":{"keys":["answer","source"],"sha256":"ca84b198f09241091c1d440e4bc02cc45a62e7d67e5cc7fa548c91c49e9a80fc","c":1788876248273},"701":{"keys":["answer"],"sha256":"3c142efe5438e75d0a12b81d0f0fd7ebccb8f2819b6d4a0c2dafdd8a4ed879c6","c":1788876248273},"704":{"keys":["answer","source"],"sha256":"7e6893c79fe30eee33c5f4092d40d329bb4497da04823e7052ef38c778f04c4e","c":1788876248273},"706":{"keys":["answer","source"],"sha256":"9c7248c29ae2242734e03fbddcf454d513c2c36770031b7f659fe7a5b838b0fc","c":1788876248273},"707":{"keys":["answer"],"sha256":"06daa6ec6ebe22fa8ab294873f25540131a6de594b7696c128d03f6ea0949c00","c":1788876248273},"708":{"keys":["answer","source"],"sha256":"4b68ac23a09ac0d195743e5d56bb416f8604232e2235a6ea386586c9044aeb2f","c":1788876248273},"709":{"keys":["answer","source"],"sha256":"84ca3f693189dcae660f3b10982c8be8e22eb643cfff98330cbda6a0a4a3d6a5","c":1788876248273},"710":{"keys":["answer","source"],"sha256":"d63f737d17d5736f7d7f74e8516c99d7f62ba8b4bd2e36f1f91975ee0f883be7","c":1788876248273},"711":{"keys":["answer","source"],"sha256":"66e0a42b7f65a15dfc855cacf91e19467aa5035695e562ac80002e72120efe8d","c":1788876248273},"714":{"keys":["answer","source"],"sha256":"b5ee1dd36bd755a3c3d50008c990cc61451f46807edccb05dd60d439ba8e5c16","c":1788876248273},"715":{"keys":["answer","body","source","title"],"sha256":"86a937a2861432b87978f1e84fe9a46f04af45de142fcea6859e56bb32c9dbbd","title":"Angular 的双向数据绑定与变更检测：Zone.js 和 Zoneless 有何区别？","c":1788876248273},"716":{"keys":["answer","source"],"sha256":"ad143d48cd5a9342311b360ea1f8c32fbdd216ca9ed34ef8493a2e700bcdd0c7","c":1788876248273},"719":{"keys":["answer","source","title"],"sha256":"b40a121c17b8c9a31b9b95fba5f3f59ccb5d818bba14b58540c97c757e594288","title":"npm 构建环境有 TypeScript，而生产环境只部署产物，依赖与版本如何配置？","c":1788876248273},"722":{"keys":["answer","source"],"sha256":"bbfa21914f7c30cc98d3a42ca7a9650c87a9eadca9818bc95782a4d550828892","c":1788876248273},"723":{"keys":["answer","source"],"sha256":"2914f57d2c322de6d9150f00187e1514afe47152e73f76f8c9594d6a5c7baad0","c":1788876248273},"724":{"keys":["answer","source"],"sha256":"39f73c03efe453f0f7b6a2549ca9d42e6deb46f85117a31857b34445b69fb105","c":1788876248273},"729":{"keys":["answer","source"],"sha256":"f61dd272b3b4ba073dfca8e74fd7e4a5eddac3db7579fbc0d2c28ef18f8bfc14","c":1788876248273},"730":{"keys":["answer","source"],"sha256":"49d0c9002d2f8ec11b80fc37b7a2bbca847e9d18c43450fca88508d3e395e1d3","c":1788876248273},"731":{"keys":["answer"],"sha256":"43bb45d31b78f9fac3110e56ff2c3edcab88d2c20eb13132e5c2418a5af42aa8","c":1788876248273},"732":{"keys":["answer","source"],"sha256":"332c40a2db8a40b792620ccb957408046bb55ceeb8833021750b407d38c1af39","c":1788876248273},"733":{"keys":["answer","source"],"sha256":"f8725634fbc1abb7b6cec6a6a61b73f72d3cb9a2411a8c5ed03fddfc1c717a39","c":1788876248273},"735":{"keys":["answer","source"],"sha256":"8c3f47d8fcaacf9157a18c257cf93bc983a9a2739a4b02562a92439b70fae4f4","c":1788876248273},"737":{"keys":["answer","source"],"sha256":"2cc21bee9bac270b6512180fa0f2479f023bca43bb0cc3a10f7c2810797ab3cd","c":1788876248273},"739":{"keys":["answer","source"],"sha256":"4f2aca3518b57a25c512b0df7efb3c0841d5a21a9ce94e40db0ba92dd2e8cb78","c":1788876248273},"741":{"keys":["answer"],"sha256":"e312013536fc1a129906aa3d3a78ef47a7e1faebe5284f46717e9afcb02ecae0","c":1788876248273},"744":{"keys":["answer"],"sha256":"c7ccfca8867d459b2b5457e639f0adb5eb6035851e46056e4056a21a372bd62c","c":1788876248273},"745":{"keys":["answer","source"],"sha256":"e0a4927e4bfb79181db73470c137e99d505437354c90da9d7e3e47e72511be52","c":1788876248273},"747":{"keys":["answer","source"],"sha256":"9560cd555b1451bff0a8faf830da7ef71ce7575b024cb1f60b3e1cb5c0ad3660","c":1788876248273},"749":{"keys":["answer","source"],"sha256":"3957b0be04f8dbb741d661d0432a0045cd0dc3ef108a30f5832d8bbe7db966d1","c":1788876248273},"756":{"keys":["answer","source"],"sha256":"594fa583195792a6ee05df63b1ff962d3fa547320e2b7c8afb4203fa0b8dac93","c":1788876248273},"757":{"keys":["answer","source"],"sha256":"03ddfde7e618456c531ef6e6f0f528f97608e6ca899d61f5410af731e440a190","c":1788876248273},"758":{"keys":["answer","source"],"sha256":"ac4ecb9fa59189a6a1876c6771b0f19e1f84ad4321a5535f622d5bc0f5a88b83","c":1788876248273},"759":{"keys":["answer","source"],"sha256":"02c084960e3667127c4344099a0804a641283b57e1e2287ebef857f32acffc37","c":1788876248273},"785":{"keys":["answer","source"],"sha256":"b1c68769a75182661c47291f9578a49f417b651ffcf8984adf3ce6d65e6d28f3","c":1788876248273},"786":{"keys":["answer","source"],"sha256":"5f50ba3bbfeeb50ec150d5fb3924b21a35a1da82ed13ecd328e8163de9cafe9c","c":1788876248273},"787":{"keys":["answer","source"],"sha256":"7316b9adba3a1f65c739d59bffb977ccf3a48db1cc3055de70b1137460d2909d","c":1788876248273},"788":{"keys":["answer","source"],"sha256":"391559c8c999039b1a67f0629a4a7aba78e85d039e68952cc6511ca36fcebe26","c":1788876248273},"789":{"keys":["answer","source"],"sha256":"43b4c1859d03da6c038d97fe7ac5e1f1f60f27da9d6c503a372e7722c398ad41","c":1788876248273},"790":{"keys":["answer","body","source","title"],"sha256":"4b933a2f1eb3bb5bbe8ee6fe1cfe5ebeabed79c407a9e169d1e77736c72e323f","title":"搜索系统的召回与排序：粗排、精排和重排怎样配合？","c":1788876248273},"791":{"keys":["answer","source"],"sha256":"fa01ae9649dc479fb2c0ae2fb0b43cf0972df3cdc5acaf2e697a17426e98419e","c":1788876248273},"792":{"keys":["answer","source"],"sha256":"16cc795ac2f685138f7af60e19dfe5e19c6466e47aa445725ddcb594ebe60a40","c":1788876248273},"794":{"keys":["answer","source"],"sha256":"c3b3494a020736db0ea28ec7598909f72cacb65b1abc8f771fcc6a33e9e71d8e","c":1788876248273},"795":{"keys":["answer","source"],"sha256":"9256a1f1b6446892f34a06294d450f274728972acfa990cfcc3dcc1db6180010","c":1788876248273},"796":{"keys":["answer","source"],"sha256":"9e455b6ee94106a2fec25fba1c0a09e5dee3c64110cd3fd32e125186191bccba","c":1788876248273},"813":{"keys":["answer","source"],"sha256":"77a72d405823c5ab2d1d9360f7e5b30c702d23d2847ca91b77fd8b6420323e80","c":1788876248273},"814":{"keys":["answer","source"],"sha256":"840cd4091342ca8d0e33f2f13ca67350cb25dd3087e6c2529a4679652391ca4b","c":1788876248273},"843":{"keys":["answer","source"],"sha256":"7341a9fe3aa310a4dbd1879822e505019dc4650309f7e6a7cd16fd102a2d0270","c":1788876248273},"844":{"keys":["answer","source"],"sha256":"b24c5b449efe1f58de1e45ec4a6877340868307076358ecc17b47c7f06a679dc","c":1788876248273},"845":{"keys":["answer","source"],"sha256":"63fca68bc99b4d538aad9b85fe186a16579c4b0e497d8e5801c61dae942b8203","c":1788876248273},"846":{"keys":["answer","source"],"sha256":"44cf7c1b7138dba7eeaa2b0aa37b7a6057fc0e9ae30d912ff5f3a22e3e8757b5","c":1788876248273},"847":{"keys":["answer","source"],"sha256":"cabc560e00efaf557162af745cee60bace137d4238fc7b1112a8d6d2804415cd","c":1788876248273},"848":{"keys":["answer","source"],"sha256":"afa5609ce642e5ed9d55c790db475df53c2a7877a8de2fdcddb940429c2fc0a7","c":1788876248273},"849":{"keys":["answer","source"],"sha256":"c9faf599c1f33f918a2aab4a2d728fcf4a7352171534550a813e9a3bb1382730","c":1788876248273},"851":{"keys":["answer","source"],"sha256":"9ab43c72a07f3932e5d327d57d1b9801a73643e91a0cba35d09bf04e6a15dc7d","c":1788876248273},"852":{"keys":["answer","source"],"sha256":"ebf5f6193d8a4f88d0565a5289dcecf7995a844588e820727430aff7f7c2a679","c":1788876248273},"856":{"keys":["answer","source"],"sha256":"f5aefda1bc1ee5f7eb9e9ca18ee61035bcccfd4799c8cc3d7266662caff4f76f","c":1788876248273},"871":{"keys":["answer","body","source","title","type"],"sha256":"837ccdad4426aefde2120c6a3932c9217ebb951cf9ba2c8969226d40b7f201b7","title":"Git 常用操作如何逐项辨析？","type":"简答题","c":1788876248273},"872":{"keys":["answer","body","source","title","type"],"sha256":"e616b270f16444f67fbb3dac19d929bd6e62487471fde97f0289f2cb192281ee","title":"浏览器任务与微任务：逐项判断常见回调","type":"简答题","c":1788876248273},"877":{"keys":["answer","body","title"],"sha256":"f4bfdcfe06956e0ad929f5c5812262187df4a5063fd2b3ead37b81a7b38be84a","title":"Bash 特殊参数、默认值替换和命令替换，下列哪项正确？","c":1788920526086},"888":{"keys":["answer","source"],"sha256":"918d7ec941fbe3dde66831a49e6a34e435ff42929721b25450cda3fffbe92ee7","c":1788920570423},"895":{"keys":["answer","body","source","title"],"sha256":"f845e3912f38e4b9e720684bf0e6145e1211147865853cf91494f020bb294b76","title":"分布式锁选型：下列说法正确的是？","c":1788920598089},"896":{"keys":["answer","source"],"sha256":"16c396a655b36befa82f625ed4a46239d685918d9aae35428537505326dd0ae2","c":1788961798435},"897":{"keys":["answer","source"],"sha256":"43fa684aa16549d6b6478189e9c731047b21cd1582ab12555ff0ab1683168169","c":1788961798435},"898":{"keys":["answer","source"],"sha256":"ca636a00001b40eb2c0f8beaf545939521aff868554776f476ffd17d7adc1e4c","c":1788961798435},"899":{"keys":["answer","source"],"sha256":"c260fb11cd105cf4d5cbc96ea94318802ced87063ba20d6d86b4a70f1a629fb8","c":1788961798435},"900":{"keys":["answer","source"],"sha256":"7ab67c66a1811d6b2f1e3469b75b07bb80a6a37c6ea2f9983d3f9a730a2f0e01","c":1788961798435},"901":{"keys":["answer","source"],"sha256":"fd9a90090c1dd9eb8bc63d0a013faadc733ead4daa77e0bcf4996a2f638deb70","c":1788961798435},"902":{"keys":["answer","source","title"],"sha256":"11bcfdea04dce068dcf1742be35b0dbc1141d7d66b3b47fb93d97894832f39ba","title":"InnoDB 的 B+树式索引为何适合范围扫描？页宽与主键宽度怎样影响成本？","c":1788961798435},"903":{"keys":["answer","source"],"sha256":"61f7eaf79f10a0fc47770281f92263a9f6606230767a31afccd3b8afbb4d5592","c":1788961798435},"904":{"keys":["answer","source"],"sha256":"72824784874f6f297c51068811d993b4f0ebb5fc40ff54bca31cf7440c248815","c":1788961798435},"905":{"keys":["answer","source"],"sha256":"ff9809395f29bbbe66dc648f8e9f6817bd68c17bad3cfcfd1e0ba7820dcaafe5","c":1788961798435},"906":{"keys":["answer","source"],"sha256":"d1f7b44bd148cd456196a3e06aa8a34c58e13e0cdcc90df9b2c69a57fed91366","c":1788961798435},"907":{"keys":["answer","source"],"sha256":"cfa882694c0099309a98ee3adb55c8ce80f0761d1328d89782c2b31914d5892b","c":1788961798435},"908":{"keys":["answer","source"],"sha256":"1c778c157910aed030fb1b55822a9cc3b419bb95d0a9a39e7b6d7f7c87078b6b","c":1788961798435},"910":{"keys":["answer","source","title"],"sha256":"dccd6a17db0112d0b467c1b6ef9040f0b612453d2e861c36da9b80f5902c665f","title":"数据库写入成功、缓存失效失败或读副本延迟时，怎样恢复数据一致性？","c":1788961798435},"911":{"keys":["answer","source"],"sha256":"f2061a560471d1ce4c9fc92a3cad30cd40f68d22735c1b2ff99a7d7b2a2e4a06","c":1788961798435},"912":{"keys":["answer","source"],"sha256":"1d438c22162ee024d5e39c3bace51b72834917d993805b11e383df3c870e400c","c":1788961798435},"913":{"keys":["answer","source","title"],"sha256":"8735ff0c921c01f7ec879efbd8070eac6410d88ef3f87931bd39457ec044e01d","title":"首次打开网页很慢，如何用关键路径时序区分网络、服务器与浏览器渲染？","c":1788961798435},"914":{"keys":["answer","source"],"sha256":"3a61527ab36fca568a374dc35d400fe971a9a899ff4b3c4be7f4fcc9537f4639","c":1788961798435},"915":{"keys":["answer","source"],"sha256":"ae91f19052a8bf38fe868d4e37e9aa6d24f0f5e490a70189b5a61a7e806c9ab6","c":1788961798435},"916":{"keys":["answer","source"],"sha256":"fe1150e2b130fa38f805435c312aad67095240f4c681bcae8b10fe4e2f306f68","c":1788961798435},"918":{"keys":["answer","source"],"sha256":"8574f3704c72d6dad525a6efd88249deadc9ac1e88f37772dd18bcea6ac53302","c":1788961798435},"919":{"keys":["answer","source"],"sha256":"787eaf74589dd911d3314c1e0bd74e276f1bc6cb01689e9ec3b63ff5f2d3dcc6","c":1788961798435},"920":{"keys":["answer","source"],"sha256":"53f8ab55374a8903830a3a5e666519a6f0011c9a4d73f0c43250d39509d131b4","c":1788961798435},"921":{"keys":["answer","source"],"sha256":"8f8537ec89341ceb43fa675d9f89da64011dee8277ce16d2821b6e4cad5963a6","c":1788961798435},"922":{"keys":["answer","source"],"sha256":"3054ffb969010a5ae52b9e1dc1a82f2e1d22f2167799a0b08c6023e17adf0668","c":1788961798435},"923":{"keys":["answer","source"],"sha256":"a6f3c29ea08a078be2374ea4cfce25b6a38f01e8a0371b06c137942f9ae2ba2f","c":1788961798435},"924":{"keys":["answer","source"],"sha256":"60426fadfe471a6852da9c829d133474f8b26ec808fcebb66a7bd57520304084","c":1788961798435},"926":{"keys":["answer","source"],"sha256":"5a1c0504b168935266354ed2b44b931b8bc17a001505814572c1d1cc36d9570c","c":1788961798435},"927":{"keys":["answer","source"],"sha256":"502a545f9d0df02e363241183aec121f861e02852984f2ca99a83988064b3e66","c":1788961798435},"929":{"keys":["answer","source"],"sha256":"ea8456eb4813fb1e843975975da7457a9a7b6c83ad994b2459141d4c3da67b97","c":1788961798435},"930":{"keys":["answer","source"],"sha256":"b89f43d67289e265aef4d5c1e49b5aa3475bdedb9c79884bc0bf972282700111","c":1788961798435},"931":{"keys":["answer","source"],"sha256":"8838b3a35e440d55a8540d34eb2f19be4e09c417b142c2fa4b510dcd86ca678d","c":1788961798435},"932":{"keys":["answer","source"],"sha256":"690ddaaacfce84b48160b38cd10212e68d1c412dd179e15e9391e0b0b366512c","c":1788961798435},"933":{"keys":["answer","source"],"sha256":"d590c080a4ed7b7c576f792832feec9e62c8a1d04bcc8c01a05f827adcc02d75","c":1788961798435},"934":{"keys":["answer","source"],"sha256":"d13908e235a6caeb15e0a861e27c1dc08511c86c324bc333f6afb25d128560f5","c":1788961798435},"936":{"keys":["answer","source"],"sha256":"18c48448a1aa50e1990e5029df3d9b6d5e852c10d3e84e8a1c451be0f6f59ab6","c":1788961798435},"937":{"keys":["answer","source"],"sha256":"24e27367b1e01e38a16e410edc5b4fed0b6076279d1515160c367e1dda806280","c":1788961798435},"938":{"keys":["answer","source"],"sha256":"55aeb9e4f6bac232b22e157a3351e31fd90d373e59fdd5b28fc61b194bfa370b","c":1788961798435},"939":{"keys":["answer","source"],"sha256":"bc5cd0d2a28c12b9810ed90ad915dc2e8e24343981db013d5aa04b4ff896137e","c":1788961798435},"940":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1788961798435},"941":{"keys":["answer","source"],"sha256":"383af2ae4e961f89d59de3b0d215b1a7e0feafac253c71781ef6ffc82784abeb","c":1788961798435},"942":{"keys":["answer","source"],"sha256":"fefbf4070985a335f0e09d0a9a3affe9073e895dc03b7ff2453c218bcd8d34ef","c":1788961798435},"943":{"keys":["answer","source"],"sha256":"778a61946e1ed2ad413396116c41ec4065034bc7ee15021264b74e29843e04e2","c":1788961798435},"944":{"keys":["answer","source"],"sha256":"05302ca66a834224c8adcee87d4ac55b1b3184e5c6033ffa925e7f87669dc973","c":1788961798435},"945":{"keys":["answer","source"],"sha256":"5efed334a8e5e5aeca09f2bdbc5d92e42d63351b9ab1f966d868d53e7c09735d","c":1788961798435},"946":{"keys":["answer","source"],"sha256":"d76dbd8ad2b212f0c75ca8704d6de60495b4fb951762855613bd22229b5d2e27","c":1788961798435},"947":{"keys":["answer","body","source","title"],"sha256":"a179a1601463413229c0a8c03cec3ae8b02854dd2364c9c0cbba915a280e24b7","title":"闭包与内存泄漏：反复进入页面后监听器持续增加怎么排查？","c":1788961798435},"948":{"keys":["answer","source"],"sha256":"ab2e8dcfa345d93b2217ed7a5b719f7a98adbae0778f50f8f3a1642dd2f8298a","c":1788961798435},"949":{"keys":["answer","source"],"sha256":"a5f1e67be681367922d9557a8ebfa8a22c743a60cbbf3c4f2c66e3a5089f5e0e","c":1788961798435},"950":{"keys":["answer","body","source"],"sha256":"6b26d3e6068873e89822a3f4440aa12a6f086dbd939b0a2ee0b7fd91216d0d02","c":1788961798435},"951":{"keys":["answer","source"],"sha256":"65d348dc8969aae49ed92bd8727d4124a4e0a1ede4cfbcbebfc950e3fbcd5a29","c":1788961798435},"952":{"keys":["answer","source"],"sha256":"fed9a45081d8e7d0b47d2190ad910996648386dce79fa3cff252bcbe0cc63673","c":1788961798435},"953":{"keys":["answer","source"],"sha256":"4547abd5645fde441ed50d99699ea68e03d02d1f3ef4396cd063319c6c33a5eb","c":1788961798435},"955":{"keys":["answer","body","source","title"],"sha256":"86c7bda2c545e8cf1e1eb104480e94361f171379cba552fcf70471792d8d65e5","title":"JavaScript：let 的暂时性死区与 const 对象属性，下列哪项正确？","c":1789007316853},"965":{"keys":["answer","body","title"],"sha256":"277d33f990664d1f078a42c83df74d91da9c2e5300d8c2615fefad3e51aa1a1d","title":"已知二叉树中序和前序遍历，求后序遍历","c":1789007377187},"974":{"keys":["answer","body","title"],"sha256":"3aed649a4686b34621beb2f938dbf7ec11db6350903790c5ffcc92c7998df3cb","title":"提示词设计：关于示例、推理与输出校验，哪个说法正确？","c":1789007420353},"1088":{"keys":["answer","body","title"],"sha256":"c99e6984eb56ce2e635080d8d887c08469526f9010f0c0c63edc39bb41117d70","title":"行为面试：哪段回答最符合 STAR 的表达？","c":1789127754484},"1095":{"keys":["answer","body","title"],"sha256":"fba3b33c920cc546dfc348c213d53374b1229fe89a8932dc47a66d9c6e24ad3f","title":"腾讯云 CLB 会话保持：下列哪项正确？","c":1789127767856},"1101":{"keys":["answer","body","title"],"sha256":"31f7986ce1f689cf6cf1408805d73d5ec0bf6df85996f7c4533a23049f0704a6","title":"Spring Bean 三种初始化回调，通常哪种顺序正确？","c":1789127779051},"1115":{"keys":["answer","body","source","title"],"sha256":"e0479196453d20df232dd47cb956588a0a0852d4d1261d4bfedda12ffa735ad2","title":"Spring 事务传播：REQUIRED 和 REQUIRES_NEW 的区别","c":1789267215208},"1131":{"keys":["answer","body","source","title"],"sha256":"f2accee456d62fbc3f0d6af6dd1c06bc113bc513d1f07595094ee81cefcf411c","title":"HTTP 缓存：下面哪项正确？","c":1789354044827},"1138":{"keys":["answer","body","title"],"sha256":"182390b82183904ceeb14e0ea62f5290fbd942f95c230b54dc1df171d0173159","title":"systemd 的 enable 与 start：哪项正确？","c":1789354048894},"1139":{"keys":["answer","source"],"sha256":"5bf15522d49e622b0214b51011fe5ad0dfb24c412348f6d906fda00226ff6b11","c":1789354049433},"1150":{"keys":["answer","body","source","title"],"sha256":"c22c5f5527a91e9ca8c8994349e77503e6006d8045b0457ca76581c37dd01915","title":"Kafka 顺序性与业务键，哪个说法正确？","c":1789472981370},"1155":{"keys":["answer","body","source","title"],"sha256":"4b0d41c4c7e12c74f45f6f46b105c68938197ab118ab1d38f10ef60fff83c519","title":"Kafka 消费位移：哪种说法正确？","c":1789472981783},"1157":{"keys":["answer","body","source","title"],"sha256":"9ed8d584ed0fcd6abe748fc50ca66833581d50b56eb10b59cfb7d363079c8526","title":"浏览器动画属性和渲染步骤，哪个说法正确？","c":1789472995076},"1161":{"keys":["answer","body","source","title"],"sha256":"55f4cd34d161f51697f6c20ce81e32e4fbbef11cbdaf031246d8d3a9ef186b59","title":"Cookie 与 Web Storage 区别，哪个说法正确？","c":1789472996703},"1173":{"keys":["answer","body","source","title"],"sha256":"e467e16b39518d7a6422a8e5a905fc786a906e2e691087349bceec2aefcec6ef","title":"Vue 3：关于 ref 与 reactive 的用法，下列哪项正确？","c":1789612066344},"1180":{"keys":["answer","body","title"],"sha256":"b6e5ba08583725afa086901e8c92b8d5bfd8ceaeed81c80811e0a33d5161afd6","title":"大模型推理 KV Cache 与显存占用，哪个描述合理？","c":1789612552535},"1186":{"keys":["answer","body","title"],"sha256":"3d446a4727731349b42f7e1c9c16bdaac247990bd652ed16d8c694de1e2ea05d","title":"行为面试：如何表达真实、可改进的短板？","c":1789612773590},"1212":{"keys":["answer","source"],"sha256":"063d3363e661a20342537529a9547bb99cbf2130764c32be80685876ef7b8aa0","c":1789956995765},"1243":{"keys":["answer","source"],"sha256":"95a95c5524d49304316b68cabfdb2fa6426578d4817e299f161050c8aaadf77d","c":1790386835774},"1246":{"keys":["answer","body","source","title"],"sha256":"66f5ccf97f4cffd6953fb2a344ee3f84d1c9f0bfcbc35aeb37e735a3de1586a6","title":"MyBatis 与 JPA/Hibernate、Spring 事务集成，哪个说法正确？","c":1790386837720},"1368":{"keys":["answer","source"],"sha256":"9c206cf648e8b4d4e5a9fbeec4ff26fae7618c2e39cd9d762d9510ce25a4ccda","c":1790399980025},"1412":{"keys":["answer","body","source","title"],"sha256":"b37392d0da39aeaf69b3c04f430273ec1a146200712a5c447bcbfe05cc9c387e","title":"MongoDB 与关系数据库：下列哪项正确？","c":1790826823892},"1419":{"keys":["answer","body","source","title"],"sha256":"92b63ba8437acd68fe663a41ed3256420bea5bc5c985df63f16202715f023eee","title":"CSS 盒模型：下列哪项正确？","c":1790827132842},"1426":{"keys":["answer","body","source","title"],"sha256":"b15f0fc26decdc7535e619c6e3439433a10bf30ce8469f3756ee63afca132190","title":"Java == 和 equals()：下列哪种说法准确？","c":1790827347992},"1434":{"keys":["answer","source"],"sha256":"2f8c99a0543e82822925b134d3ea0df199878ee0e8173ae5b0a0f6610675c256","c":1790828439449},"1567":{"keys":["answer","source"],"sha256":"35e9a3477e101bb14681de022665d632f4eefaa7ad3e468518401a35ce8fe956","c":1791277338641},"1568":{"keys":["answer","source"],"sha256":"291fa3c19231a662aa0d72e537fdf947ce47991780d02dc61140772956b44792","c":1791277338855},"1569":{"keys":["answer","source"],"sha256":"6e76d297de6acf99a3fc475e6c95eaa9e475ac57fc024ac31f3d9032a0134def","c":1791277339127},"1570":{"keys":["answer","source"],"sha256":"14472bf5c18555dc3180519a75db06b88c10ce4c35b078b4b7fcd43a3f95142a","c":1791277339274},"1572":{"keys":["answer"],"sha256":"2845f91692bff6def02f6ee171b47e28fd72e11929f2d116c8487af2e31d8fe3","c":1791277339686},"1573":{"keys":["answer","source"],"sha256":"beb60ade0cbcafb82d75e0c7db84cfcc9a17aecd9f3b54529e703f89a8fe5354","c":1791277340053},"1574":{"keys":["answer","title"],"sha256":"9fd1d50187fd555e4e582f5c34d3b8d1827224885844a02eb6487b4597fc9a02","title":"订单分析数仓：用星型还是雪花模型，如何保证聚合不重复？","c":1791277370330},"1580":{"keys":["answer","title"],"sha256":"48ba939e7b225ff250bd7c00b23fb3f2913a8e79f07051954fc3af458ebf4aaa","title":"两部门报表口径不一致，怎样用数据治理与血缘查证并建立质量闭环？","c":1791277373027},"1625":{"keys":["answer","source"],"sha256":"49f3b994a06b557e6797dc58631724d9e042b540c78c537dd8edd8564dd6b47b","c":1792068880899},"1626":{"keys":["answer","source"],"sha256":"115a747414f9e27af4214399120cf2de3c4936b18575024fd38f51d4221237b7","c":1792068880955},"1628":{"keys":["answer","source"],"sha256":"f405d64eb48a634fbaebe04b401051e9789464a53fcb5444c61779379fe4a047","c":1792068881102},"1629":{"keys":["answer","source"],"sha256":"669c34273c98693160676b340778cd2005d9758153e7939a177efe898662f92f","c":1792068881146},"1633":{"keys":["answer"],"sha256":"fe09662ad5434206480017370f3263505198110a053022d0c11e4f973d616ade","c":1792068881365},"1635":{"keys":["answer","source"],"sha256":"a0c8aed02db9e79dbddc523076a867ab0d3f5f0aecca91ff5027a5d6960620e5","c":1792068881507},"1637":{"keys":["answer","source"],"sha256":"1d96993e5d9b2620dcdb6d8272df4a0b86f88133a37008fc490d0719f68c7578","c":1792068881619},"1639":{"keys":["answer","source"],"sha256":"f0e9936f67cd1aff2c37b1f0ce1535df73d9ac947353615191b91b6bf3b8a7df","c":1792068881691},"1640":{"keys":["answer","source"],"sha256":"0bfe56dad47f978f1234f69a8569cfee4b51a06b0d95777a62e827d15da60e88","c":1792068881720},"1641":{"keys":["answer","source"],"sha256":"39e77ee39923a92fae8ea704201ebf6e381f1ebb6faf61bc43b88c503c1ecfbf","c":1792068881776},"1642":{"keys":["answer"],"sha256":"50cb784ac4a54a4eacc38f989c122547ab477e883c00758f4fce23c2ba538883","c":1792068881831},"1643":{"keys":["answer","source"],"sha256":"d656a39095f60c64bf6953d9337487ec044fcf46b95a5f8fe8e17236cd87e6ae","c":1792068881870},"1644":{"keys":["answer","source"],"sha256":"563acafd9da5e33add726aeee0a0f4ea3145b3ed139bb4ee0f3f7ed4f4af31e7","c":1792068881910},"1645":{"keys":["answer"],"sha256":"c6c22fb8c92ee40c3900fbbc2550ea91555e0f7778d25fc9e37a580fb36dda39","c":1792068881983},"1646":{"keys":["answer"],"sha256":"3eab8772af21721914e4ff471420b5b363b4aef7207c5e24fbd40e0a0211335a","c":1792068882028},"1647":{"keys":["answer","source"],"sha256":"f042ddaa299f84621dfdee10eee42c2384e5cba592eed4e0dd1d985eb1b98e5f","c":1792068882087},"1648":{"keys":["answer","source"],"sha256":"4eed663e696da518525e78ec62b44c57dc602a685bd9a36b8fc8c204bd65d737","c":1792068882142},"1649":{"keys":["answer","title"],"sha256":"b5f281bb54a1125bf5b713dd957f88933ff5384c056774ef8bd53a71aa2b81fd","title":"授权内网安全评估中，怎样以最小权限识别关键资产并核验防护？","c":1792068882186},"1650":{"keys":["answer","source"],"sha256":"33b5a339778cb41ea94024ce00ae26032e1ef9cc9611369a45810f73028bd1fc","c":1792068882216},"1651":{"keys":["answer"],"sha256":"e7753064ec9c5d760dd7ac843b4f6939d052a1e35bcea85420107a83cc0cb88f","c":1792068882273},"1652":{"keys":["answer"],"sha256":"a964a3f7eafaa186196d9a2bf187ba6d84ea97a63617568d425b1f2aee30b9ef","c":1792068882314},"1653":{"keys":["answer","source"],"sha256":"db1e0d36408450881e058d0d63c4f0a881e4afc9d23fde071948ea3e4de0c972","c":1792068882357},"1654":{"keys":["answer"],"sha256":"a90b779926850d4bc40a59d09e13f25a5c480de8204e49fda70a3ff56e0873e1","c":1792068882406},"1655":{"keys":["answer","source"],"sha256":"d7ff469d68ab582cc486ac1864c3c1f5f99d5c3b926d9b43e35fc8a31efd84f3","c":1792068882461},"1656":{"keys":["answer","source"],"sha256":"da5db0c8b7304258cadaf10589126214e214c78e79780cb1785b8d4e5486f8d1","c":1792068882545},"1657":{"keys":["answer","source"],"sha256":"b8b02336417d2e9dbf085b34275c53c22a11a16af9a42e40ea5f5729804d95de","c":1792068882601},"1658":{"keys":["answer"],"sha256":"4afe8b934c396bf39b659579e8fc08d9a654fe18869e895402482c3d3985a6fb","c":1792068882696},"1659":{"keys":["answer"],"sha256":"d37bfd46dffd622e3e02a2d778c934f29aeca4acdc7e0fba3ba6c562675d0c80","c":1792068882784},"1660":{"keys":["answer","source"],"sha256":"e05842526db924350c35fd2952cce1b59bc0213606f45e4d7226507da290c36a","c":1792068882841},"1661":{"keys":["answer"],"sha256":"fc74ef27a2b16539dace6bc7f4ce5e91af4d52ee57ad38adc4eeb39b24f1a1fd","c":1792068882935},"1662":{"keys":["answer","source"],"sha256":"ce7c30519816ba3e0455e63b3585e5b49606d9366f65177145140aacdccae07a","c":1792068882978},"1663":{"keys":["answer","source"],"sha256":"0bef8671f470388aab066bc46e361ef868c9963a25b1abdc2312279409ac64a7","c":1792068883020},"1664":{"keys":["answer","source"],"sha256":"40247574ae57d46ce4dc4ec0c2184c3ea3f614756c2548791fee6775fcd3d109","c":1792068883054},"1665":{"keys":["answer","source"],"sha256":"6a151486d5402c616ee2dc8bed0ac1b211e96059d90216c7acbb77e591732c3b","c":1792068883092},"1666":{"keys":["answer","source"],"sha256":"bf61dd1208f18fc80a5a1e7bfc1962f7068d6c41ef1deb2515f28ea626c03f28","c":1792068883135},"1667":{"keys":["answer","source","title"],"sha256":"8d9399d92e8fb091a5af602932f107673210b5d3f0a66d40a2385ef9c7f492f1","title":"AMM与订单簿为何不同？无常损失是什么（并非协议的目的）？","c":1792068883178},"1668":{"keys":["answer"],"sha256":"bc896fdadd4b0fa225e2f1875e36fa42a460c1732338b06480d3ba0cf8c45e6c","c":1792068883236},"1671":{"keys":["answer"],"sha256":"dd44c84b277f1472f0304d8c49ccde649a6280ce9994fc6c17a90d8e2d5f2b08","c":1792068883382},"1672":{"keys":["answer"],"sha256":"4d02d72897307b6d12b306342384d125d3cd35f2118464200f24fd0dc15f4aae","c":1792068883423},"1675":{"keys":["answer"],"sha256":"db44888c4dacd7b44dfad11969ae489bc448a98c90ab48ee28947222e9d2e74b","c":1792068883557},"1705":{"keys":["answer"],"sha256":"69a523cfbad2059e167219b61db79e16dcdcd38a1f4d5b5b25cbb8d4ba58f52f","c":1792233505412},"1708":{"keys":["answer","source","title"],"sha256":"36d6a2d0bf114fd997ba14864ef6bab13db0bc29ba73bc86d1f85fbd619562bc","title":"LL-HLS、HTTP-FLV、WebRTC观看直播：如何比较实际延迟和选型？","c":1792233509548},"1711":{"keys":["answer","source","title"],"sha256":"d6b960fdef0fb2e55e2c0abd077f01b67353dae8e314366f08b527da3bc9d1d1","title":"跨iOS/Android/Windows音视频SDK如何划分共享内核与平台适配层？","c":1792233512727},"1713":{"keys":["answer","source","title"],"sha256":"da03665e06425bc5fa02a6385262ee5421c4d346a14c722ef7da7091909d923d","title":"连麦媒体架构中端侧合成、SFU选择性转发与MCU集中混合有何区别？","c":1792233513523},"1927":{"keys":["answer"],"sha256":"c2edefae1dc0cb50b8442a7d9e9b2f1184bf2997669d5ea40b389fe4420f3511","c":1792658142446},"2069":{"keys":["answer","body","source"],"sha256":"cedab579ae048b383a807b913a5a99fdccaf00b4c23f742fe6207d30b2a8e538","c":1793500245654},"2076":{"keys":["answer","body","source"],"sha256":"b732d1005bf0bcc10082792edde5b2d44d58933e0a6d832033e10ceabe93d2a0","c":1795180744836},"2077":{"keys":["answer","body","title"],"sha256":"7bcaf40495b025ed6bb7c11433b538a4b9486241356406089ceb7702479ce515","title":"云上出口网关加速已配置白名单，仍无法访问特定外部服务，如何合规排查？","c":1795429260554},"2078":{"keys":["answer","body","source"],"sha256":"235067dd17cf4a6e07e535e67f3071e3e5c8f0b96a330904e91bc48669142a14","c":1795573003650},"2079":{"keys":["answer","body","source"],"sha256":"ce937c9fd9cb4a69c90b2bbfc19b95fe0da23182142983e1cc67eb3c9b1be8f2","c":1795574039724},"2080":{"keys":["answer","body","source"],"sha256":"874cf2ef4aa08c9b63fdb2dd5c6743f8ac5ec49d7711a520b50989365b4a0db0","c":1795660412062},"2082":{"keys":["answer","body","source"],"sha256":"21791fd7851e26947898c281ae41e934281d1273a74d41178a61c2ca2c8dc77f","c":1795748964283},"2104":{"keys":["answer","title"],"sha256":"86487a77d28723a05da8c3a7b15cc5d1c0505e23eab901fbdd7a7938adcf250e","title":"npm 组件库为何需要 peerDependencies？如何验证与宿主版本兼容？","c":1795922796292},"2105":{"keys":["answer","body","title"],"sha256":"3c5cd0c8d65c47f18517105034135f114e93394ea06653968c5fe28b4c4836ef","title":"npm semver 与 lockfile，哪个说法正确？","c":1795922796469},"2113":{"keys":["answer","body","title"],"sha256":"23cf29869730039455db1c1d8a236342c28c8a411aca8b3e6f37a19c155e3bbc","title":"JMeter 线程数与 Ramp-Up：下面哪项正确？","c":1795922828055},"2125":{"keys":["answer","body","source"],"sha256":"5d906eb5e9e901f3c5ba141cc09f27f755ad99f05928b9cfb233c5c3b28d2fb8","c":1796021291394},"2176":{"keys":["answer","body","title"],"sha256":"5662fb0d8b3b01df7389183e2ef272aee0143c3adfb77ec4d2f588ca623fce63","title":"动态应用安全测试（DAST）的边界，哪项正确？","c":1796261705792},"2183":{"keys":["answer","body","title"],"sha256":"c9d68e9b6596d81bbad9ecd5a1831d64b94a901a6fe1e8c04461b3d8b787ed39","title":"YARN 调度职责，以下哪项正确？","c":1796261779465},"2191":{"keys":["answer","body","source","title"],"sha256":"4b36563513bbc94ed9647b917f567f09596e669d24df5700bc5440f5cf0463f0","title":"ESLint flat config 中 ignores 的区别，哪个说法正确？","c":1796264555115},"2197":{"keys":["answer","body","source","title"],"sha256":"f7c996d646ba22fe0de368c2ca53ee2f16c4cce1325fe45d0433dcb574876abb","title":"FinOps：以下哪项主要属于费率优化？","c":1796264611886},"2205":{"keys":["answer","body","source","title"],"sha256":"bf0c232d3da9316c6af45fb4f9ffb6070cf934cd03e24951e9e4e5dcd8177b7c","title":"Android Service 启动与绑定的生命周期，哪个说法正确？","c":1796264670697},"2214":{"keys":["answer","body","title"],"sha256":"de24aedec93e8f6ecb268583f55ceb2df66b6edb2ec09bcf595ff0a208bf9884","title":"DPO 偏好对齐方法，哪项描述符合原论文？","c":1796351102270},"2223":{"keys":["answer","body","title"],"sha256":"e92ea123ded1766215a06a3abe5be64d173b24ebf51f26737d471e471f7c4cb8","title":"Windows 远程服务工具的安全与防守边界，哪项准确？","c":1796351146712},"2227":{"keys":["answer","body","source","title"],"sha256":"e00b87eeec579c15c64ed83dc154a3886c2434e8365c855f4ee04030366f5a53","title":"Appium/WebDriver 等待机制，哪个说法正确？","c":1796351189150},"2230":{"keys":["answer","body","source","title"],"sha256":"c74293e05ecc5f10d557ac418e0e4ec9b2b9f45b7bac6fb77484f56d15f8a3c1","title":"Appium 1 升级到 Appium 2：下列哪项正确？","c":1796351192702},"2234":{"keys":["answer","body","source","title"],"sha256":"908985db97ed1d3c992bec9b8e22625556be805d4c39a058c767b5c9f61db92e","title":"Yarn PnP workspace 里找不到 tsc，合理做法是什么？","c":1796476126675},"2241":{"keys":["answer","body","source","title"],"sha256":"c4e37f8138afd9ec022cfc51c935330ea614d72c9ff320c8dd5ba96441932424","title":"MapReduce Combiner，哪个关于语义的说法正确？","c":1796476212296},"2248":{"keys":["answer","body","source","title"],"sha256":"3172f94147251f2262980a01ee42a9de13526f8f264a0aac550713ea23383445","title":"反汇编器与反编译器，哪个说法正确？","c":1796476291092},"2272":{"keys":["answer","body","title"],"sha256":"4b4336c3f5617d59e1ea1d44a74f9d0d3c096c955cb98db10c6534817cec69ee","title":"敏捷团队使用 Velocity 预测容量，哪项正确？","c":1796524411071},"2281":{"keys":["answer","source"],"sha256":"79da157b51dc7c032ea489969a1fae80a5438a32402d907ce7e00b282e0b83ea","c":1796609982219},"2284":{"keys":["answer","source"],"sha256":"dfae50a1850d9f563f2d12ce16ea79f9ed244e611f1d2cfb33eb24cf5ed038de","c":1796609990333},"2285":{"keys":["answer","source"],"sha256":"32ac2a4c9a593799778e55e3b874d1afc1ef717c8d807c16989af9f0e4edd5f6","c":1796609993098},"2286":{"keys":["answer","source","title"],"sha256":"b4dfe18dd2032b2314e9e88709bcc386b31147e0030d1ec093b5d9e8d4562703","title":"片元着色器重复采样 16 次导致移动端帧率下降，如何在明确画质约束下优化？","c":1796609994939},"2291":{"keys":["source","title"],"sha256":"5855537603330226edf2dbe87fe5c9e35e23edf6a5153a7713dde7a11d6abe4a","title":"一份故障复盘同时给值班同学和负责人看，怎样兼顾快速行动与深度归因而不写成流水账？","c":1796610038417},"2294":{"keys":["source"],"sha256":"7f8567eeba4a2704648e0f64900e84ea0b73ddb4402d126a18337d6875741093","c":1797484794064},"2295":{"keys":["source"],"sha256":"acd3485934a1bc214f27dcd62cd615019be837699e6b2b5b60c3f7459021492f","c":1797484794064},"2296":{"keys":["source"],"sha256":"27dd272c20811656d2b74a12705e90acad64f41f247d7cb7fe112675561c4a22","c":1797484794064},"2297":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1797484794064},"2298":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1797484794064},"2299":{"keys":["source"],"sha256":"be0289db0e34cd5146a71b60805f59371cda562087f4239ce2278a03f8d87ec2","c":1797484794064},"2300":{"keys":["source"],"sha256":"45e0c37ae99c0be6c94a079e166f04059394e9f216180f634d98ab0dee07544a","c":1797484794064},"2302":{"keys":["source"],"sha256":"d28754aae256829a12c5ad4ea4cadd35096c2a017278b115b2256ae2e054f8b4","c":1797484794064},"2303":{"keys":["source"],"sha256":"d69d3d8b76001aca7f554c4e1bc0260f7e6ebce551e8422adb34515445436016","c":1797484794064},"2304":{"keys":["source"],"sha256":"47d4993940974828d0f4cdc42fd0a706a0e445bbcf8d57863b0dd37f61261970","c":1797491927914},"2305":{"keys":["source"],"sha256":"f8a6e3d4f7e5d8d7f2c4a3fd4d104f1a337563d3e170eac4f007e1f822872425","c":1797491927914},"2306":{"keys":["source"],"sha256":"b36c08f962a7b23474ea83668c4ade2c2d9b58161a68f03a2e570c9d6552143f","c":1797491927914},"2307":{"keys":["source"],"sha256":"8e7e24a7a8e05195a38f2a444bdc38de1133a223695447944eb6d838ad73dd29","c":1797491927914},"2308":{"keys":["source"],"sha256":"424a0627e1ec7843e7476c8390471feebd8cdc423c532d6502662652b46e4391","c":1797491927914},"2309":{"keys":["answer","source"],"sha256":"4bdb5d4067b26a3a2400d8b6b969740ad97f8e2906e0fe583d1a464b24c28b0e","c":1797491927914},"2310":{"keys":["source"],"sha256":"d4e02b9f3652d052a226d1727a82ff2192b579f0e88146047c7d71a8dd0c4a2d","c":1797491927914},"2311":{"keys":["source"],"sha256":"9205f419160f667504c666fa9df1a6a4d7a244659d23c951764e32eba34b0d43","c":1797491927914},"2312":{"keys":["source"],"sha256":"663719e6a3a2b341e00bbac0306944cce919750b07e310d708ed234e575dffad","c":1797491927914},"2313":{"keys":["source"],"sha256":"d69d3d8b76001aca7f554c4e1bc0260f7e6ebce551e8422adb34515445436016","c":1797491927914},"2315":{"keys":["source"],"sha256":"858a12e8c623989586d21390c42d19189c473e245b545bf037ed10885d2a3518","c":1797491927914},"2316":{"keys":["source"],"sha256":"04160d1298abf86e81a99f278099f67e9aff0cafc3d3b98f5fbaae52625d8ed5","c":1797491927914},"2317":{"keys":["answer","source"],"sha256":"7c8502708c920e0d113a5f730b20f8bddbec2d808a1604841271b7a28b1d07f3","c":1797491927914},"2330":{"keys":["answer","source"],"sha256":"5b4a6778f29d9781e266eb22ef388f569069349efa31bfb11fd9574295de8179","c":1797598026933},"2332":{"keys":["source"],"sha256":"acd3485934a1bc214f27dcd62cd615019be837699e6b2b5b60c3f7459021492f","c":1797598026933}},"oldSeed":{"636a3005589be420a2f87469311f50cb21f584b5162165fffcb769fb0d78b917":{"id":2,"title":"String、StringBuffer、StringBuilder 有什么区别？","type":"简答题"},"321db7e925577abc0bd8c6ca7a0b6e6b3cbb9041531425fe2e24408af843e499":{"id":3,"title":"Java 集合框架中 ArrayList 与 LinkedList 的区别？","type":"简答题"},"8ae21026f5b45b246ed67de43110ff7537e2bc5757bc81116ce3601203ef7189":{"id":5,"title":"volatile 关键字的作用是什么？它能保证原子性吗？","type":"简答题"},"2505da690e4b4825f03bee49e24e5bb4b7c3f33a1396a5ec56f91ed94eeabc2e":{"id":6,"title":"synchronized 与 ReentrantLock 的区别？","type":"简答题"},"bec7fd7357679c7cf9daabb66dbec21f633b318d0cb4d86f2095c3561d7e8bcf":{"id":7,"title":"Java 反射是什么？有哪些应用场景与风险？","type":"简答题"},"9ccd32d95e538907cb00d24ce062d749122d1ab1b9aacc35bee968f9d458ac00":{"id":8,"title":"讲讲 Java 的四种引用类型及其用途。","type":"简答题"},"78da665ac5a6a173723b7743e6b740d680ebbf9996cd5e4e7af78ee55d43b8e8":{"id":9,"title":"什么是 Java 内存模型（JMM）？happens-before 原则是什么？","type":"简答题"},"09c15fcae1bad968f6cac87dadb96701182fe53f8d23128064bf6e128f788229":{"id":10,"title":"设计一个线程安全的单例（双重检查锁）。","type":"编程题"},"e3233803297b26231ea5e652f6158017def57dd3d016bc794ede1a2fcc44b5d9":{"id":12,"title":"解释 Python 的 GIL 是什么，对多线程有什么影响？","type":"简答题"},"37a9b758e1c58ca9026ece10f16a111a3c240bcb6c5b613cd0b8de104dfb08cb":{"id":13,"title":"Python 装饰器原理与示例。","type":"编程题"},"3dc79334461e1b63df565c341b495ef7b337f88709b065a99537df56ad0ff9de":{"id":14,"title":"Python 中深拷贝与浅拷贝的区别？","type":"简答题"},"00d0995ae76736d60643fa0937ca211d0b6fca423e3a77c460f291338eb90ff1":{"id":15,"title":"解释 Python 的迭代器与生成器。","type":"简答题"},"18d0abf0ace30a51554de2c4ef621f34537015a60db9de00537be3525cd1c957":{"id":16,"title":"var、let、const 的区别？","type":"简答题"},"e610ff2dc684e03877bf39ceac747a820d879fe1deb3b2b7eef38cd29571af6a":{"id":17,"title":"JavaScript 闭包为何能让两个计数器各自记住状态？","type":"简答题"},"01583195075fc6cdb4c67eab5f6b9c0b68b839dc3eb76217d51703b3fa804063":{"id":18,"title":"事件冒泡与事件委托是什么？","type":"简答题"},"1a5aa6273ca6e103a9af8e6184d925bb51d537048173f99596a39abcd3b81efc":{"id":19,"title":"Promise 与 async/await 的区别与联系？","type":"简答题"},"bc23eaa046f5ec457f81fb9a51ef0b6f4484fd0bee32970635557dbb39a0dad2":{"id":20,"title":"什么是防抖（debounce）和节流（throttle）？","type":"编程题"},"1dd865b4a429ad1f3409f520e45d1f3a4ab28f2fbc41348ae0b972de65508e6e":{"id":21,"title":"CSS 盒模型与 BFC 是什么？","type":"简答题"},"e9a7307513439d7dba661ecc95157ac57e13d47f721aa10d5fd00376795c3ad0":{"id":22,"title":"Flex 布局常用属性与两端对齐怎么写？","type":"简答题"},"b79aa274a619d1f811682ed6dd50fb8cb7ecdc868b9e51f4e490aea4ade74a75":{"id":23,"title":"浏览器从输入 URL 到页面展示发生了什么？","type":"简答题"},"45980810056cec5b1973e5e6d7b960198d4bb0cef15b0bdcf056b720a571f26e":{"id":24,"title":"什么是跨域？如何解决？","type":"简答题"},"01c428564a7d19d44c657946fa7d8bdef7b315d0ec0d9efb12797bbf69315e71":{"id":25,"title":"localStorage、sessionStorage、cookie 的区别？","type":"简答题"},"c34976a8e4b0079a0a3a619e3c58d521a55008af55a117dfe7b581dd87abc2a5":{"id":26,"title":"Vue3 的响应式原理是什么？与 Vue2 有何不同？","type":"简答题"},"fe037b544cca156df1dd071159d08aab6eb4cadcdba8e47ef8a9c885bd18e779":{"id":27,"title":"Vue 中 key 的作用是什么？为什么列表要用 key？","type":"简答题"},"18402fa5246cda68aff21e101955efd65d2f321e6617b7e5bcd3ad4d0f8dd7e1":{"id":28,"title":"React 中 useEffect 的依赖数组怎么用？","type":"简答题"},"cfebfbd2c24562f7a975349eb87171a5150d5be2ac2be97e96fa4797d83ea770":{"id":29,"title":"Vue 与 React 的核心差异有哪些？","type":"开放讨论题"},"518136384a02acb60282ea6d41ac788a31139accd1b74208ef5eede1dd8fa3bd":{"id":30,"title":"什么是虚拟 DOM？它一定比直接操作 DOM 快吗？","type":"开放讨论题"},"b1f272c59ea61fdac8225e160676e534ca35ed2454c09e390d587bbc327161a2":{"id":31,"title":"MySQL 索引为什么用 B+ 树而不是 B 树或 Hash？","type":"简答题"},"ec8fbe4fbeff575fa95d3f56dc6def620c1bcc99535dd94e300d7f543b9df06a":{"id":32,"title":"什么是回表？什么是覆盖索引？","type":"简答题"},"c5b959ce0db20a890ceb131eafb89dc578227f644730a33878d3b575615878fd":{"id":33,"title":"MySQL 事务的 ACID 与隔离级别？","type":"简答题"},"5501d6608c3cec8077086494e997b24a6598be037a8954701ad1643af699c460":{"id":34,"title":"什么是最左前缀原则？","type":"简答题"},"c5af82dd2f1165c59561f80883de22b5bb2a537f3dac84beaf78c5e3cdf5d7e5":{"id":35,"title":"如何排查慢 SQL？","type":"故障排查题"},"9ccfbaf5be7935a6f83e96af8ece47fc4104a52645fef0ca06e76e53c58c546a":{"id":38,"title":"char 与 varchar 的区别？怎么选？","type":"简答题"},"4853a4e9c036f1391dda41cf2e31bb3554ef2187324b937d6b69917536a46faa":{"id":40,"title":"Redis 常见数据类型及使用场景？","type":"简答题"},"05a93c8d73e3bbd781551974b4209beb70714abef9cc073ff2c1e98441136a00":{"id":44,"title":"什么是缓存与数据库一致性问题？如何保证？","type":"场景题"},"39aaa4dc36a7c83a6c0b63e89267d07395b6a04fdd395f5efb98c762db712ae6":{"id":45,"title":"Redis 跳表（zset）的原理？","type":"简答题"},"630b2c5e211a42ae0a09bc7de510fbddbb338bb9225e761df63429d8c6a6023d":{"id":46,"title":"如何使用 Redis 做限流？","type":"场景题"},"53b584c64bb263d70bbeba00af88af3d502f3e91e37941e0baf734f2c182ad95":{"id":47,"title":"如何查看 Linux 系统的 CPU、内存、磁盘使用情况？","type":"简答题"},"41b73f1a1b83c824b02fdf8e6fe2737c63a423b5bfa73d11e31bc0c6add602e3":{"id":48,"title":"chmod 755 是什么含义？","type":"简答题"},"87be845a83aaefc4122e1d633965a97b2a265552f8b500b8d66a726663b4d2d0":{"id":49,"title":"如何排查一个端口被占用、服务起不来的问题？","type":"故障排查题"},"a6f629f66fe378b1d51c0494e817d1e48c7d98c117ac64fb99571902ca67fe77":{"id":50,"title":"grep / awk / sed 的常见用法？","type":"简答题"},"160bbfa141b0c5d987e784ace56f5a0d3ad6c0598a5ccaa5737c82b8ba5d96cc":{"id":51,"title":"如何用 crontab 定时执行脚本？","type":"简答题"},"ccc09d2883ffddc27be98a30258b807748249e89d24bd7ba23422d74103b33c0":{"id":52,"title":"Docker 镜像与容器的区别？","type":"简答题"},"db4cf6a32b64b62dad36f6e6a98649b85f93cef8736bf24cbf4db193ca008a46":{"id":53,"title":"Dockerfile 最佳实践有哪些？","type":"简答题"},"aa28e33193eb8f25dce3cb8097bde1c1d28b2d192701b9aa9fbf78e022b65f46":{"id":54,"title":"Kubernetes 的核心组件有哪些？","type":"简答题"},"768ee7dd349064ff481d516d9ee4dbf6d4688e7ab9985479362dd3f3c69d2592":{"id":55,"title":"Pod、Deployment、Service 的关系？","type":"简答题"},"fb055aaf257bb1e215dcbc0838d9437fd01b958f0c82510579f82042a4cd698b":{"id":57,"title":"K8s 的 liveness 与 readiness 探针区别？","type":"简答题"},"5d451259e5a06bbe8d6650b3749e67b4761a4e2905641ce021a3ecc944b52be7":{"id":58,"title":"什么是 Helm？解决什么问题？","type":"简答题"},"9451c53e236df11a67920191b662195864030ff58e0d5dacbe8020c75a13ea96":{"id":59,"title":"如何实现 K8s 的滚动更新与回滚？","type":"场景题"},"e1830d07141f94fdde5c03cb576e70092778a90694996b2edfda751047b96505":{"id":60,"title":"TCP 三次握手与四次挥手的过程？","type":"简答题"},"1aabe9ecd248a41f2ea4163392784603a44ea551cc335053cbe9b20f2aa3cf45":{"id":61,"title":"TIME_WAIT 的作用与过多怎么办？","type":"简答题"},"8f5f6300063dac2e9058832a84a5597030009032361b6c85c51c9ecca08f89d8":{"id":62,"title":"HTTP 与 HTTPS 的区别？HTTPS 的握手过程？","type":"简答题"},"e46aa01d1bce6f1350c82cd0725cbdc3cd67120d78538c4ca264bc4744b6a393":{"id":63,"title":"GET 与 POST 的区别？","type":"简答题"},"c33b9309a1d817ddad472746b6de9b1e167312b81eb70839f30ccb1b91f69b3c":{"id":64,"title":"浏览器同源策略下，如何解决跨域资源共享？","type":"简答题"},"99d254f203633aa56ab3f754813237b0b674fee64a1d9d2e338d8d5be66966c6":{"id":66,"title":"什么是时间复杂度与空间复杂度？","type":"简答题"},"b14adbbcbd3725ea22d064f4635f4a0212cc96192c69dfad4118ddcdc0ce88b5":{"id":67,"title":"快速排序的思想与最坏情况？","type":"简答题"},"dc764c66e26e81e3702f96a6dcf0822b5bea3e2c63fe1a7165cab894380a2e94":{"id":68,"title":"哈希表冲突的解决方法？","type":"简答题"},"e0f871924a0d7050c974a5955453a672f1de8e76dba3934ad40bbfcff7abec72":{"id":69,"title":"二叉树、二叉搜索树、平衡二叉树、红黑树的关系？","type":"简答题"},"1a6c2ad96930039d4ecd8e3c1fcc722e90085c71353666ee8332a2895d54c236":{"id":70,"title":"什么是递归？写阶乘并说明栈溢出风险。","type":"编程题"},"61f28cd497c8571166dbf7ce23502a5a4baba348fc2b5e55a671e145d8bad0f9":{"id":71,"title":"如何判断链表是否有环？","type":"编程题"},"48f8943942ffc5f11f57107c678ad937ac780f68017e6ab0a19e9138ea70f97e":{"id":72,"title":"Top K 问题（最大 K 个数）有哪些解法？","type":"简答题"},"b38c6447c0990f5a7943a01f13530e9c960b5a24dcb530c71789c819314dac7a":{"id":73,"title":"Spring Boot 自动配置原理（@SpringBootApplication）？","type":"简答题"},"0dbbff0f6d700f1c2bd62b3e028ce7a2c4e4078fe88a786124d088a66768dbfd":{"id":74,"title":"Spring 的 IOC 与 DI 是什么？","type":"简答题"},"09ee006b2e59eadb159ddf9c013462a98f84eed2daaab6548884d3aa6231c684":{"id":75,"title":"Spring Bean 的作用域与生命周期？","type":"简答题"},"c4377c714fbd1db77c38a68d6079511a2c3953aefa2217b792a4c88b1f954292":{"id":76,"title":"Spring 事务传播行为有哪些？","type":"简答题"},"654098df2fbb64314cfde71fe379ea63ae4e9a80c2695386bd3801612f109393":{"id":77,"title":"@Transactional 失效的常见场景？","type":"简答题"},"592986a63cb5655a8862ba7d5022a2536c7c04390b736a8fddedf6bb3dc6980f":{"id":78,"title":"Spring Boot 中如何处理全局异常？","type":"简答题"},"1b12e4d5d34098ff774ad6756fabe5a7d9ecd3af0b322c70cdebebb90bf9f25e":{"id":79,"title":"MyBatis 中 #{} 与 ${} 的区别？","type":"简答题"},"f07236a7d9ec53ad9b655c71354da69de8bd9fb85128fb33d430b2d38ddde35c":{"id":80,"title":"Kafka 的核心概念有哪些？","type":"简答题"},"ad145d62ee4e28e719e914bd5412b889f8ed75205e3584eafaf159208d172def":{"id":81,"title":"Kafka 如何保证消息不丢失？","type":"简答题"},"3339b66eb39eeb735a8511f624b551e1d968cfd5fe4d265a3e69704ccdd15752":{"id":82,"title":"Kafka 消费组重平衡（rebalance）是什么？","type":"简答题"},"973262cc58e3c3395611d58d14d07e49485093c3af35556c201a2a838a33a8e9":{"id":83,"title":"Kafka 为什么吞吐高、速度快？","type":"简答题"},"ff538d48464576db373d1bfc318b09006e162454cb2549961ea7bdfaca0d0dbb":{"id":84,"title":"Kafka 与 RabbitMQ 如何选型？","type":"开放讨论题"},"43561e1bc69c22ffbc104c37787cea71947f2afd9fcd73f6d3654d1bd64f75c7":{"id":85,"title":"Transformer 的 Self-Attention 原理是什么？","type":"简答题"},"7412bd38b553609af416003c56bd32c3e599f770989527a8bab565a05c42980b":{"id":86,"title":"什么是 RAG（检索增强生成）？典型流程？","type":"简答题"},"01c3fc2128d3447e526514fe8f3b18e56c61444639377ffb327cb3b0d0cd5456":{"id":88,"title":"模型微调（Fine-tuning）与 RAG 如何选？","type":"开放讨论题"},"8c6588f5d021a049c48dbeef87a43c0028b4d4eace1e91d39fc6cdc882138783":{"id":89,"title":"向量数据库在 AI 应用中起什么作用？","type":"简答题"},"acdc4c286660f386c23a85c818a07e0f50698a5f2fa85f1c3fec28954554baa7":{"id":92,"title":"你最大的优点和缺点是什么？","type":"开放讨论题"},"7336ae237fa60703dc8660945f0388916d23b80a75c7869b67a5029d24b3ddb4":{"id":93,"title":"遇到与同事/领导的技术分歧怎么处理？","type":"场景题"},"27192cbcaaa320073ddaf17f25dca5d2710a07a7874c3aef00c9822029779d94":{"id":95,"title":"你为什么想离开上一家公司？","type":"开放讨论题"},"c4b7fbe9640124ee8c514cf079d4b4ed8114814e16701966eccf203caf0c2852":{"id":96,"title":"你期望的薪资是多少？如何谈薪？","type":"开放讨论题"},"418e82e05fd5baf47acf29e3e1f2115f8875d1ac4f9c2381450d62cf62e64c2f":{"id":97,"title":"项目中你遇到的最大困难是什么？怎么解决的？","type":"场景题"},"d184f0bc96fb5740e5776d82e569847e3208d7043f752a8be49ce9a87666ceef":{"id":98,"title":"你如何看待加班？","type":"开放讨论题"},"0b71236fde6e37920b2f097f7159a573a6be7ea0077801c6d36397faf5f19271":{"id":99,"title":"你有什么想问我们的？","type":"开放讨论题"}},"metaSha256":"eb5e97dfcfdbd440b96f60f496b354eafd6a24909377841bf978bde5c6877580","metaCount":441}/*END_PUBLIC_QUESTION_CACHE_FENCE*/;
  S.qualityPolicy=qualityPolicy;
  const pendingMessage="本题已校订，正在等待新版题干和参考答案。请联网读取新版，旧答案不会当作新版展示。";
  const revision=id=>qualityPolicy.questions[id]||null;
  S.requiresCurrentQuestion=(id,at)=>Number(at||0)<qualityPolicy.at&&!!revision(id);
  const mask=(q,meta,seed=false)=>({...q,title:meta.title??q.title,type:meta.type??q.type,body:pendingMessage,answer:"",source:"",aiScore:0,reviewedAt:0,firstPrinciples:null,_qualityPending:true,_qualitySeed:seed});
  function officialIdentity(q){const e=revision(q?.id);return !!e&&q.createdAt===e.c;}
  function safeQuestion(q,at,seeds,verified){
    if(!q||q.status!=="published")return q;
    if(q._qualityImported)return {...q,_qualityLocal:true};
    if(!at){
      const seed=seeds?.get(q.id);
      if(seed)return mask(q,seed,true);
    }
    if(!revision(q.id))return q;
    if(!officialIdentity(q))return {...q,_qualityLocal:true};
    // For current or imported epochs the full field hash, rather than a
    // timestamp alone, is what permits an approved question to display.
    return verified?.has(q.id)?q:mask(q,revision(q.id));
  }
  async function readQuestionRows(ids){
    return db.transaction("r",db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const rows=ids?await db.questions.bulkGet(ids):await db.questions.toArray();
      return {at,rows};
    });
  }
  async function digestSeed(q){
    if(!globalThis.crypto?.subtle)return "";
    const text=JSON.stringify([q.title||"",q.body||"",q.answer||""]);
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  async function seedMatches(rows,at){
    const matches=new Map();
    if(at)return matches;
    // Exact retired public seed fingerprints only. Never mask a different
    // personal/local item merely because its generated ID happens to coincide.
    await Promise.all(rows.filter(q=>q&&q.status==="published"&&(q.source||"seed")==="seed").map(async q=>{
      try{const m=qualityPolicy.oldSeed[await digestSeed(q)];if(m)matches.set(q.id,m);}catch(_){}
    }));
    return matches;
  }
  const checkedLocal=new Map();
  function canonicalQuality(v){
    if(v===null||typeof v!=="object")return JSON.stringify(v);
    if(Array.isArray(v))return "["+v.map(canonicalQuality).join(",")+"]";
    return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonicalQuality(v[k])).join(",")+"}";
  }
  async function checkLocalQuality(rows,at){
    const verified=new Set();
    if(at&&Number(at)<qualityPolicy.at)return verified;
    const candidates=rows.filter(q=>q?.status==="published"&&!q._qualityImported&&officialIdentity(q)&&!!q.answer);
    const encoder=new TextEncoder();
    for(let i=0;i<candidates.length;i+=32)await Promise.all(candidates.slice(i,i+32).map(async q=>{
      const e=revision(q.id),fields=Object.fromEntries(e.keys.map(k=>[k,q[k]]));
      try{
        if(!q.answer||e.keys.some(k=>typeof fields[k]==="undefined")||!globalThis.crypto?.subtle)return;
        const raw=canonicalQuality(fields),old=checkedLocal.get(q.id);
        if(old?.raw===raw){if(old.ok)verified.add(q.id);return;}
        const bytes=await crypto.subtle.digest("SHA-256",encoder.encode(raw));
        const ok=[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")===e.sha256;
        checkedLocal.set(q.id,{raw,ok});if(ok)verified.add(q.id);
      }catch(_){}
    }));
    return verified;
  }
  async function safeRows(pack){
    const seeds=await seedMatches(pack.rows,pack.at),verified=await checkLocalQuality(pack.rows,pack.at);
    return pack.rows.map(q=>safeQuestion(q,pack.at,seeds,verified));
  }
  S.publicQuestionView=async(q,at)=>(await safeRows({rows:[q],at}))[0];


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
    S.fuse = Search.lazy(S.questions); // Build the exact original Fuse index only on the first real search of this data generation.
    S.weakCount=weakCount;
  };

  S._computeCounts = function () {
    S.catCounts = {}; S.catDirect = {};
    S.questions.forEach(q => {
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
    return S.questions.filter(q => S.matchPosition(q, target)).length;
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
  S.getQuestion = async function (id) { return (await safeRows(await readQuestionRows([id])))[0]; };
  S.getEditingQuestion=async function(id){return window.Auth?.isAdmin?.()?await db.questions.get(id):null;};
  S.allQuestions = () => S.questions;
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
      if(!w.dueAt){w.box=0;w.dueAt=(w.createdAt||now)+S.EBBS[0];db.weakBank.update(w.id,{box:0,dueAt:w.dueAt});}
      if(!q||q.status!=="published")continue;
      w._q=q;(w.dueAt<=now?due:upcoming).push(w);
    }
    due.sort((a,b)=>a.dueAt-b.dueAt);upcoming.sort((a,b)=>a.dueAt-b.dueAt);
    return {due,upcoming};
  };
  S.weakGrade = async function (qid, ok) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return;
    const now = Date.now();
    if (ok) { const nb = Math.min((w.box || 0) + 1, S.EBBS.length - 1); await db.weakBank.update(w.id, { box: nb, dueAt: now + S.EBBS[nb], lastOkAt: now, updatedAt: now }); }
    else await db.weakBank.update(w.id, { box: 0, dueAt: now + S.EBBS[0], updatedAt: now });
  };
  S.incViews = async function (qid) { const q=await db.questions.get(qid);if(q){const views=(q.views||0)+1;await db.questions.update(qid,{views});const local=S.questions.find(row=>row.id===qid);if(local)local.views=views;} };

  /* 题目版本与 CRUD */
  S.addQuestion = async function (data) {
    const now = Date.now();
    const id = await db.questions.add({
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
    });
    return id;
  };
  S.updateQuestion = async function (id, data) {
    if (data.type) data = { ...data, type: Search.questionType(data.type) };
    const old = await db.questions.get(id);
    if (old) {
      const v = (await db.questionVersions.where("questionId").equals(id).count()) + 1;
      await db.questionVersions.add({ questionId: id, version: v, snapshot: old, createdAt: Date.now() });
      if (data.positionIds) {
        const removedPositionIds = [...new Set([...(old.removedPositionIds || []), ...(old.positionIds || [])])]
          .filter(pid => !data.positionIds.includes(pid));
        data = { ...data, removedPositionIds };
      }
    }
    await db.questions.update(id, Object.assign({}, data, { updatedAt: Date.now() }));
  };
  S.deleteQuestion = async function (id) {
    await db.questions.delete(id);
    await db.questionVersions.where("questionId").equals(id).delete();
  };
  S.duplicateQuestion = async function (id) {
    const q = await db.questions.get(id);
    if (!q) return null;
    const now = Date.now();
    const copy = Object.assign({}, q);
    delete copy.id;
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
    await db.questions.update(v.questionId, Object.assign({}, snap, { id: v.questionId, updatedAt: Date.now() }));
  };

  /* 分类 / 岗位 管理 */
  S.addCategory = async function (parentId, data) {
    const siblings = S.childrenOf(parentId);
    return await db.categories.add({
      parentId: parentId || 0, name: data.name, icon: data.icon || "📁", era: data.era || "",
      description: data.description || "", sort: siblings.length, depth: parentId ? (S.catMap.get(parentId).depth + 1) : 0, status: "active"
    });
  };
  S.updateCategory = async function (id, data) { await db.categories.update(id, data); };
  S.deleteCategory = async function (id) {
    const cnt = S.catCounts[id] || 0;
    if (cnt > 0) return { error: "hasQuestions", count: cnt };
    // 递归删子分类
    const kids = S.childrenOf(id);
    for (const k of kids) { const r = await S.deleteCategory(k.id); if (r && r.error) return r; }
    await db.categories.delete(id);
    return { ok: true };
  };
  S.addPosition = async function (data) {
    const categoryId = data.categoryId != null ? data.categoryId : null;
    const category = categoryId != null ? (S.catName(categoryId) || data.category || "") : (data.category || "");
    return await db.positions.add({ name: data.name, direction: data.direction || "", stage: data.stage || "未分类", tag: data.tag || "", category: category, categoryId: categoryId, description: data.description || "", demand: data.demand || "中", sort: 0, status: "active" });
  };
  S.updatePosition = async function (id, data) {
    if (data.categoryId != null) data.category = S.catName(data.categoryId) || data.category || "";
    await db.positions.update(id, data);
  };
  S.deletePosition = async function (id) { await db.positions.delete(id); await db.positionSkills.where("positionId").equals(id).delete(); };
  S.addPositionSkill = async function (data) { return await db.positionSkills.add(data); };
  S.deletePositionSkill = async function (id) { await db.positionSkills.delete(id); };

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

  C.autoEnabled = function () {
    if (typeof localStorage === "undefined") return false;
    return localStorage.getItem(LS_AUTO) !== "0";   // 默认开启
  };
  C.setAutoEnabled = function (on) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(LS_AUTO, on ? "1" : "0");
    if (!on) { C._dirty = false; unbindUnload(); clearTimeout(C._timer); C._emit(); }
    else if (C._dirty) C._schedule();
  };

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

  /* ---------- 通用文件上传（GitHub Contents API，乐观锁重试） ---------- */
  C.putFile = async function (path, content, message, branch) {
    const tok = C.token();
    if (!tok) throw new Error("尚未配置发布 Token");
    const br = branch || C.branch();
    const b64 = btoa(unescape(encodeURIComponent(content)));
    const api = "https://api.github.com/repos/" + C.repo() + "/contents/" + path;
    let lastErr = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      /* 每次尝试都重新取最新 sha，避免多标签页 / 并发提交造成的 stale sha */
      let sha = null;
      try {
        const r = await fetchT(api + "?ref=" + encodeURIComponent(br), {
          headers: { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json" }
        }, 10000);
        if (r.ok) { const j = await r.json(); sha = j.sha || null; }
      } catch (e) { /* 网络抖动：sha 为 null，下面走创建路径 */ }
      const body = { message: message, content: b64, branch: br };
      if (sha) body.sha = sha;   // 文件存在才带 sha，否则创建
      try {
        const r = await fetchT(api, {
          method: "PUT",
          headers: {
            "Authorization": "Bearer " + tok,
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }, 30000);
        if (r.ok) return await r.json().catch(() => ({}));
        const j = await r.json().catch(() => ({}));
        const msg = (j && j.message) ? String(j.message) : ("HTTP " + r.status);
        lastErr = new Error("GitHub：" + msg);
        /* 仅冲突类错误重试：sha 不匹配 / 缺 sha（文件已存在但 GET 失败） / 分支问题 */
        const retryable = /does not match|sha.*(wasn't|was not) supplied|branch.*(not found|did not match)/i.test(msg);
        if (!retryable || attempt === 4) throw lastErr;
      } catch (e) {
        lastErr = e;
        if (attempt === 4) throw e;
      }
      await new Promise(res => setTimeout(res, 700 * (attempt + 1)));  // 退避后重取最新 sha
    }
    throw lastErr;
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
              await verifyQualityRows(j.questions,j.publishedAt,true)) {
            C._lastFetch = { ok: true, reason: "", attempts: i + 1, at: Date.now(), count: j.questions.length };
            return j;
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
      localIndex = { at, map: (await DB.getSetting("shardMap")) || {} };
    }
    return localIndex;
  }

  // 仅复用同一版、同一片的成功结果。失败后立即释放请求，手动重试无需刷新页面。
  C.fetchShard = async function (name, index) {
    if (!/^s\d+$/.test(name)) return null;
    const { at, map } = index || await getLocalIndex();
    if (!at) return null;
    const key = at + ":" + name;
    const hit = shardCache.get(name);
    if (hit && hit.at === at) return hit.questions;
    if (shardInflight.has(key)) return shardInflight.get(key);
    const request = (async () => {
      try {
        const { data } = await fetchJson(SHARD_PATH + name + ".json", { cache: "no-cache" }, SHARD_TIMEOUT);
        if (!data || data.name !== name || data.publishedAt !== at || !Array.isArray(data.questions)) return null;
        const ids = new Set(Object.keys(map).filter(id => map[id] === name).map(Number));
        if (!ids.size || data.questions.length !== ids.size || data.questions.some(q =>
          !q || !ids.delete(q.id) || typeof q.answer !== "string" || !q.answer.trim())) return null;
        // Verify approved fields before ANY successful cache or persistent fill.
        // A same-version corrupted response is not a legitimate current shard.
        if(!await verifyQualityRows(data.questions,at,false))return null;
        shardCache.set(name, { at, questions: data.questions });
        return data.questions;
      } catch (_) { return null; }
    })();
    shardInflight.set(key, request);
    try { return await request; } finally { shardInflight.delete(key); }
  };


  // Corrected question bodies must never be served from a superseded cache.
  // This targeted online path does not overwrite the bank or personal history.
  let reviewedManifest,reviewedManifestRequest;
  const reviewedRequests=new Map();
  const reviewedMemory=new Map();
  async function currentReviewedManifest(){
    if(reviewedManifest)return reviewedManifest;
    if(reviewedManifestRequest)return reviewedManifestRequest;
    const p=(async()=>{
      const data=await C.fetchManifestSnapshot(true,{metaOnly:true,manifestBytes:10000});
      const policy=Services.qualityPolicy;
      if(!data||data.version<policy.version||data.publishedAt<policy.at)return null;
      reviewedManifest=data;return data;
    })();
    reviewedManifestRequest=p;
    try{return await p;}finally{if(reviewedManifestRequest===p)reviewedManifestRequest=null;}
  }
  function canonicalQuality(v){
    if(v===null||typeof v!=="object")return JSON.stringify(v);
    if(Array.isArray(v))return "["+v.map(canonicalQuality).join(",")+"]";
    return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonicalQuality(v[k])).join(",")+"}";
  }
  async function verifyQualityRows(rows,at,complete){
    const policy=Services.qualityPolicy;
    if(Number(at||0)<policy.at)return true;
    if(!globalThis.crypto?.subtle||!Array.isArray(rows))return false;
    const filtered=rows.filter(q=>q&&policy.questions[q.id]);
    if(complete&&new Set(filtered.map(q=>q.id)).size!==Object.keys(policy.questions).length)return false;
    const encoder=new TextEncoder();
    // Limit concurrent WebCrypto requests; keep lightweight routes and old
    // unchanged rows out of this path. Bounded per-shard validation only.
    for(let i=0;i<filtered.length;i+=32){
      const check=await Promise.all(filtered.slice(i,i+32).map(async q=>{
        const e=policy.questions[q.id];
        if(q.createdAt!==e.c||e.keys.some(k=>typeof q[k]==="undefined"))return false;
        const fields=Object.fromEntries(e.keys.map(k=>[k,q[k]]));
        const bytes=await crypto.subtle.digest("SHA-256",encoder.encode(canonicalQuality(fields)));
        return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")===e.sha256;
      }));
      if(check.some(x=>!x))return false;
    }
    return true;
  }
  async function verifiedReviewedQuestion(id){
    const e=Services.qualityPolicy.questions[id];
    if(!e)return null;
    if(reviewedMemory.has(id))return reviewedMemory.get(id);
    if(navigator.onLine===false||!globalThis.crypto?.subtle)return null;
    if(reviewedRequests.has(id))return reviewedRequests.get(id);
    const p=(async()=>{
      const snapshot=await currentReviewedManifest();
      if(!snapshot)return null;
      const meta=snapshot.questions.find(row=>row.id===id&&row.status==="published");
      const index={at:snapshot.publishedAt,map:snapshot._shardMap};
      if(!meta||!index.map[id])return null;
      const shard=await C.fetchShard(index.map[id],index);
      const body=shard?.find(row=>row.id===id);
      if(!body)return null;
      const full={...meta,...body};
      if(!await verifyQualityRows([full],snapshot.publishedAt,false)){
        shardCache.delete(index.map[id]);reviewedManifest=null;return null;
      }
      reviewedMemory.set(id,full);return full;
    })().catch(()=>null);
    reviewedRequests.set(id,p);
    try{return await p;}finally{reviewedRequests.delete(id);}
  }
  /* 只使用本机已应用的索引，避免分享、复核或后台检查新版本时串用其他版本的分片。 */
  C.ensureQuestionBody = async function (qid) {
    const id = Number(qid);
    if (!id) return null;
    const index = await getLocalIndex();
    if(Services.requiresCurrentQuestion(id,index.at))return verifiedReviewedQuestion(id);
    const name = index.map[id];
    const arr = await C.fetchShard(name, index);
    if (!arr || await DB.getSetting("cloudSyncedAt") !== index.at) return null;
    // 手动重试成功的整片也要落盘，避免用户在下一次后台重试前关页而丢失进度。
    if (!C.isEditor()) {
      try {
        if (await saveAnswers(index.at, name, arr)) await Services.reload();
      } catch (e) { console.warn("[cloud] 答案暂未写入本机", e); }
    }
    return arr.find(q => q.id === id) || null;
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
    if (!m || m.schema !== "manifest-v1" || !Array.isArray(m.questions)) return null;
    /* ⚠️ 这里曾经用 version.json 的 count 做硬校验（题数必须严格相等），
       结果是**分片功能线上从未生效过**：线上 version.json 报 1519 题、
       而题库实际 1540 题（两个发布流程各写各的，天然会漂移），
       校验永远失败 → 每次都静默回退整包 published.json（2.9MB）。
       教训：不要用「另一个可独立变化的文件」去校验本文件的正确性。

       现在改为校验 manifest 与分片的**自洽性**（见下面拉完分片后的题数比对）——
       manifest 与 shards 由 tools/split-published.py 一次产出，它们之间必须一致，
       这个约束才是真正有意义的。外部指纹只用于「要不要重新下载」的判断，
       不该拿来决定「这份数据能不能用」。 */
    if (!Number.isInteger(m.publishedAt) || !m.publishedAt || !m.questions.length ||
        !Array.isArray(m.shards) || !m.shards.length || m.shards.some(n => !/^s\d+$/.test(n))) return null;
    const names = m.shards, map = {};
    if (new Set(names).size !== names.length) return null;
    for (const q of m.questions) {
      if (!q || !Number.isInteger(q.id) || q.id <= 0 || map[q.id] || !names.includes(q._sh)) return null;
      const e=Services.qualityPolicy.questions[q.id];
      if(m.publishedAt>=Services.qualityPolicy.at&&e&&(q.createdAt!==e.c||(Object.hasOwn(e,"title")&&q.title!==e.title)||(Object.hasOwn(e,"type")&&q.type!==e.type)))return null;
      map[q.id] = q._sh;
    }
    if(m.publishedAt>=Services.qualityPolicy.at){
      const policy=Services.qualityPolicy,byId=new Map(m.questions.map(q=>[q.id,q]));
      if(!globalThis.crypto?.subtle||Object.keys(policy.questions).some(id=>!map[id]))return null;
      const meta=[];
      for(const id of Object.keys(policy.questions).map(Number).sort((a,b)=>a-b)){
        const keys=policy.questions[id].keys.filter(k=>["title","type","source","aiScore"].includes(k));
        if(!keys.length)continue;
        const q=byId.get(id);if(!q||keys.some(k=>typeof q[k]==="undefined"))return null;
        meta.push({id,fields:Object.fromEntries(keys.map(k=>[k,q[k]]))});
      }
      const raw=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonicalQuality(meta)));
      const hash=[...new Uint8Array(raw)].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(meta.length!==policy.metaCount||hash!==policy.metaSha256)return null;
    }
    if (new Set(Object.values(map)).size !== names.length) return null;

    /* ---- metaOnly：首访专用，只拿元数据不拿答案 ----
       为什么首访要这样：实测首访若把 manifest + 全部 6 片都拉下来要 3.4MB 原文，
       比整包 published.json(1.64MB) **还多**（分片的价值在回访者的「指纹没变就跳过」，
       对首访反而是负优化）。而首屏真正需要的只是「有哪些题、标题/分类/难度」——
       列表、筛选、统计全靠元数据就能渲染。
       所以首访只拉 manifest（br 约 123KB），答案改成：
         · 打开某道题时按片懒加载（C.ensureQuestionBody，已有）
         · 首屏渲染完成后在后台静默补齐（C.hydrateAnswers）
       这样首访传输量从 3.4MB 降到约 0.9MB 原文（br 约 123KB）。 */
    if (o.metaOnly) {
      const metaQuestions = m.questions.map(meta => {
        const c = Object.assign({}, meta);
        delete c._sh;
        /* answer 留空：由懒加载 / 后台补齐填上。绝不能留 undefined，
           否则下游 `(q.answer || "")` 之外的原地拼接会产出 "undefined"。 */
        if (c.answer == null) c.answer = "";
        if (c.body == null) c.body = "";
        return c;
      });
      return {
        version: m.version,
        publishedAt: m.publishedAt,
        categories: m.categories || [],
        positions: m.positions || [],
        positionSkills: m.positionSkills || [],
        questions: metaQuestions,
        removedQuestions: m.removedQuestions || {},
        _fromManifest: true,
        _shardMap: map,
        _reviewFields: m.reviewFields === true,
        _metaOnly: true
      };
    }

    const index = { at: m.publishedAt, map };
    const got = await Promise.all(names.map(n => C.fetchShard(n, index)));
    const missing = names.map((_, i) => i).filter(i => !got[i]);
    if (missing.length && navigator.onLine !== false) {
      await sleep(900);
      await Promise.all(missing.map(async i => { got[i] = await C.fetchShard(names[i], index); }));
    }

    /* ⚠️ 严格的一票否决：只要有**任何一片**没拉下来，整个 manifest 快照直接作废，
       回退整包 published.json。
       为什么不能「部分接受」——applyRemote 是整包替换本机题库，编辑端还会把它
       推回云端。若带着「部分题目 answer 为空」的快照做替换，等于用空答案覆盖了
       云端的好答案，而且题数没减少，guardAgainstShrink 拦不住。
       宁可多下一次 780KB，也不能出现这种静默降质。 */
    const missShards = names.filter((n, i) => !got[i]);
    if (names.length && missShards.length) return null;

    /* 自洽校验：所有分片的题目数之和必须等于 manifest 声明的题数。
       两者由同一次 split-published.py 产出，对不上就说明 manifest 与 shards
       不是同一批（例如只重发了其中一个），此时拼出来的快照会缺题 —— 弃用。 */
    let shardTotal = 0;
    for (const g of got) shardTotal += g ? g.length : 0;
    if (shardTotal !== m.questions.length) {
      console.warn("[cloud] manifest 与分片题数不一致，回退整包：manifest=" +
        m.questions.length + " shards=" + shardTotal);
      return null;
    }

    /* 以 manifest 元数据为骨架，叠加分片里的 answer/body 字段。
       合并策略：manifest 打底（保证 id/title/categoryId 等一定在），
       分片里同id 的对象用它的 answer/body/firstPrinciples 覆盖。 */
    const byId = {};
    names.forEach((n, i) => {
      const arr = got[i];
      if (!arr) return;
      for (const q of arr) byId[Number(q.id)] = q;
    });
    const questions = m.questions.map(meta => {
      const body = byId[Number(meta.id)];
      if (!body) return null;               /* 理论到不了这里（一票否决已拦），留作兜底 */
      const merged = Object.assign({}, meta, body);
      delete merged._sh;
      /* 分片里的 remark 是本机批注，不该从云端来（历史行为就是不带 remark 的） */
      if (merged.remark == null) delete merged.remark;
      return merged;
    }).filter(Boolean);
    if (questions.length !== m.questions.length) return null;

    C._manifestById = {};
    for (const q of m.questions) C._manifestById[Number(q.id)] = q;

    return {
      version: m.version,
      publishedAt: m.publishedAt,
      categories: m.categories || [],
      positions: m.positions || [],
      positionSkills: m.positionSkills || [],
      questions: questions,
      removedQuestions: m.removedQuestions || {},
      _fromManifest: true,
      _shardMap: map,
      _missShards: missShards
    };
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
      if (C.isEditor() || await DB.getSetting("cloudSyncedAt") !== index.at) return [];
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
      const rows = await db.questions.bulkGet(arr.map(q => q.id));
      const changes = [];
      arr.forEach((q, i) => {
        const row = rows[i];
        if (!row || row.answer || row.title !== q.title) return;
        row.answer = q.answer;
        if (!row.body && q.body) row.body = q.body;
        if (!row.firstPrinciples && q.firstPrinciples) row.firstPrinciples = q.firstPrinciples;
        changes.push(row);
      });
      if (changes.length) await db.questions.bulkPut(changes);
      state.pending = state.pending.filter(n => n !== name);
      await DB.setSetting("answerSync", state);
      return changes.length;
    });
  }

  async function hydrate(shouldContinue) {
    if (C.isEditor()) return { hydrated: 0, failed: 0 };
    const index = await getLocalIndex();
    if (!index.at || !Object.keys(index.map).length) return { hydrated: 0, failed: 0 };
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
  C.fetchManifestIndex = async function (opt) {
    if (C._manifestById && Object.keys(C._manifestById).length) return C._manifestById;
    const o = opt || {};
    try {
      const { data: m } = await fetchJson(MANIFEST_PATH + "?v=" + Date.now(), { cache: "no-store" }, o.timeout || 6000);
      if (!m || !Array.isArray(m.questions)) return null;
      const idx = {};
      for (const q of m.questions) idx[Number(q.id)] = q;
      C._manifestById = idx;
      return idx;
    } catch (e) { return null; }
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
    try { await DB.setSetting("removedMap", map); } catch (_) {}   /* 缓存映射，供账号云同步合并后再次清理 */
    try {
      await db.transaction("rw", [db.questions, db.questionVersions, db.favorites, db.histories, db.weakBank], async () => {
        for (const pair of pairs) {
          const from = pair[0], to = pair[1];
          if (await db.questions.get(from)) { await db.questions.delete(from); out.removed++; }
          const vers = await db.questionVersions.where("questionId").equals(from).toArray();
          for (const v of vers) await db.questionVersions.delete(v.id);
          for (const store of [db.favorites, db.histories, db.weakBank]) {
            const olds = await store.where("questionId").equals(from).toArray();
            if (!olds.length) continue;
            let keepExists = !!(await store.where("questionId").equals(to).first());
            for (const rec of olds) {
              if (keepExists) await store.delete(rec.id);          /* 保留题已有同类记录，旧的直接去重 */
              else { await store.update(rec.id, { questionId: to }); keepExists = true; }
              out.remapped++;
            }
          }
        }
      });
    } catch (e) { /* 清理失败只影响去重，不阻断同步 */ }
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
  C.applyRemote = async function (data) {
    const db = DB.db;
    C._suppress++;
    try {
      const at = data.publishedAt || 0, map = data._shardMap || {};
      const pending = data._metaOnly ? Array.from(new Set(Object.values(map))) : [];
      await db.transaction("rw", [db.categories, db.positions, db.positionSkills, db.questions, db.settings], async () => {
        await db.categories.clear();
        await db.positions.clear();
        await db.positionSkills.clear();
        await db.questions.clear();
        if (data.categories && data.categories.length) await db.categories.bulkAdd(data.categories);
        if (data.positions && data.positions.length) await db.positions.bulkAdd(data.positions);
        if (data.positionSkills && data.positionSkills.length) await db.positionSkills.bulkAdd(data.positionSkills);
        if (data.questions && data.questions.length) await db.questions.bulkAdd(data.questions);
        await DB.setSetting("cloudSyncedAt", at);
        await DB.setSetting("shardMap", map);
        await DB.setSetting("answerSync", { at, pending });
        if (!data._metaOnly || data._reviewFields) await DB.setSetting("reviewsSyncedAt", at);
      });
      localIndex = { at, map };
      /* 题目已整包替换，被合并的重复题自然消失；这里只需把用户本地数据重定向到保留题 */
      await C.applyRemovedQuestions(data.removedQuestions);
    } finally { C._suppress--; }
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
        if (row && !row.reviewedAt && !row.reviewedBy && row.title === q.title &&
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
      if (local0 != null) {
        const meta0 = await C.fetchMeta();
        if (meta0 && (meta0.publishedAt || 0) === (local0 || 0)) {
          return { skipped: true, reason: "upToDate", light: true };
        }
      }
    } catch (e) { /* 指纹判定失败不阻断，走原全量流程 */ }
    /* 首访（justSeeded）走 metaOnly：只拿题目元数据，答案交给懒加载 + 后台补齐。
       非首访（指纹变了的老访客）仍取完整数据——他们本机已有答案，缺一块反而不好。 */
    const data = await C.fetchSnapshot(false, justSeeded ? { metaOnly: true, coldStartup: true, deferFullFallback: true } : undefined);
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
    if ((data.publishedAt || 0) <= (local || 0)) return { skipped: true, reason: "upToDate" };
    if (!hasSynced && !justSeeded) {
      /* 上次全量拉取失败过的话，本机就是「清一色种子题」——没有需要保护的用户数据，
         直接采用云端版本（否则访客刷新多少次都停在 99 题，还得自己找到设置页）；
         确实存在用户自己的数据时才走 pending，让用户手动确认 */
      if (!(await C.looksUnseeded())) return { pending: true, count: (data.questions || []).length };
      await C.applyRemote(data);
      return { applied: true, count: (data.questions || []).length, recovered: true, metaOnly: !!data._metaOnly };
    }
    await C.applyRemote(data);
    return { applied: true, count: (data.questions || []).length, metaOnly: !!data._metaOnly };
  };

  /* 手动立即同步（设置页按钮）：强制采用云端版本，覆盖本地题库 */
  C.syncNow = async function () {
    const data = await C.fetchSnapshot(true);
    if (!data) throw new Error("云端题库不存在或无法访问（" + ((C._lastFetch || {}).reason || "未知原因") + "）");
    await C.applyRemote(data);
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
            if (!lq) continue;
            const la = String(lq.answer || "").length;
            const ra = String(rq.answer || "").length;
            // 上次同步后没有改过的旧题也要吸收正文、标签等修订；不覆盖本机后续编辑。
            const unchanged = lq.updatedAt <= last && lq.createdAt === rq.createdAt;
            const newer = rq.updatedAt > lq.updatedAt;
            const truncated = ra > Math.max(la * 1.3, la + 120);
            if ((newer && unchanged) || (truncated && !(lq.updatedAt > rq.updatedAt) && (!last || unchanged))) {
              const merged = { ...rq };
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
            if (!lq) continue;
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
      categories: categories,
      positions: positions,
      positionSkills: positionSkills,
      questions: questions.map(({_qualityImported,_qualityLocal,_qualityPending,_qualitySeed,_device,...q})=>q)
    };
    if (haveSource) out.removedQuestions = merged;
    return out;
  };

  /* ---------- 发布到 GitHub（编辑端） ---------- */
  /* 同标签页串行化：手动发布与自动发布可能同时触发，排队避免并发 PUT 同一文件 */
  C._publishChain = Promise.resolve();
  C._publishInner = async function () {
    const remote = await C.fetchRemote(true, { attempts: FETCH_TRIES_QUICK, timeout: FETCH_MS_FULL });
    const data = await C.exportAll(remote);
    const guard = C.guardAgainstShrink(data, remote);
    if (guard) { const ge = new Error(guard); ge.guardBlocked = true; throw ge; }
    const msg = "发布题库 " + new Date(data.publishedAt).toLocaleString("zh-CN") +
      "（" + data.questions.length + " 题 / " + data.positions.length + " 岗位）";
    /* 题库双推 release+main（与扩充流水线一致）：Pages 发布源是 release，
       此前编辑端默认只推 main，导致管理端的发布/删除从未出现在线上站点 */
    const branches = [...new Set(["release", "main", C.branch()])];
    for (const br of branches) {
      await C.putFile(FILE_PATH, JSON.stringify(data), msg, br);
      /* 同步发布 ~120B 版本指纹（20261005a 数据瘦身）：访客/编辑端启动据此跳过全量下载。
         失败不阻断发布主流程——指纹缺失时读取端自动回退全量拉取 */
      try { await C.putFile(C.META_PATH, C.metaOf(data), msg, br); }
      catch (e) { console.warn("version.json 发布失败（下次发布会重试）:", e); }
    }
    /* ⚠️ 2026-10-06新增：data/manifest.json 与 data/shards/*.json 是首屏优化的运行时依赖，
       它们由仓库侧 `python tools/split-published.py --write` 从 published.json 生成，
       **不会**被这里推送（一次 Contents API PUT 只能写一个文件，分片有6 个）。
       所以本机题库一旦发布，仓库里的分片就落后了。
       好在读取端有两道兜底：manifest 题数与 version.json 的 count 不一致即弃用 manifest，
       任一分片缺失也直接回退整包 —— 表现为「功能正常但首屏慢」，不会出错题。
       要恢复优化效果，在仓库执行：
         python tools/split-published.py --write && git add -A data/ && git commit -m "同步题库分片"
       详见 docs/性能诊断-20261006.md。 */
    await DB.setSetting("cloudSyncedAt", data.publishedAt);
    /* 不再在此显式调 Backup.publishBackup：cloudSyncedAt 落库会经 settings 表
       钩子让备份引擎 12 秒后自动接手，显式调用等于同一次改动备份两遍 */
    return { count: data.questions.length, positions: data.positions.length };
  };
  C.publish = async function () {
    const task = C._publishChain.then(() => C._publishInner());
    C._publishChain = task.then(() => {}, () => {});   // 单个失败不阻断后续排队
    return task;
  };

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
    if (!C.isEditor() || !C.autoEnabled()) return;
    if (C._suppress > 0) return;
    C._dirty = true;
    bindUnload();
    if (C._state !== "publishing") C._state = "dirty";
    C._schedule();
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
      const r = await C.publish();
      C._dirty = false;
      unbindUnload();
      C._state = "idle";
      C._lastAutoAt = Date.now();
      C._lastError = "";
      try { U.toast("已自动发布 " + r.count + " 题到云端", "success"); } catch (e) {}
    } catch (e) {
      C._state = "error";
      C._lastError = String((e && e.message) || e);
      console.warn("自动发布失败", e);
      try { U.toast("自动发布失败：" + C._lastError + (e && e.guardBlocked ? "（本机落后于云端，请先拉取）" : "，稍后自动重试"), "error"); } catch (_) {}
      clearTimeout(C._timer);
      /* 保护性拒绝不重试：本机落后必须人工拉取，自动重试只会反复弹同一条错 */
      if (e && e.guardBlocked) { C._dirty = false; unbindUnload(); }
      else C._timer = setTimeout(() => C.autoPublish(), RETRY_DELAY);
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
    else if (C._state === "error") { chip.className = "vis-chip autopub error"; chip.title = C._lastError; chip.innerHTML = "⚠ 自动发布失败"; }
    else { chip.className = "vis-chip autopub ok"; chip.innerHTML = "✓ 已同步云端"; }
  };

  /* 初始化：编辑端启用钩子 + 徽章轮询（关页提醒改为按需绑定，见下） */
  C.initAuto = function () {
    if (C.isEditor() && C.autoEnabled()) C.installHooks();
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

  /* 恢复直接读取 release 上的密文，备份提交无需重建站点。 */
  B.publishBackup = async function () {
    if (!Cloud || !Cloud.token()) throw new Error("尚未配置发布 Token");
    const pass = B.getPassphrase();
    if (!pass) throw new Error("尚未设置备份密码");
    const payload = await B.encrypt(await B.collect(), pass);
    const branches = [...new Set(["release", "main", Cloud.branch()])];
    for (const br of branches) {
      await Cloud.putFile(FILE_PATH, JSON.stringify(payload),
        "[skip ci] 备份本地数据（加密） " + new Date(payload.savedAt).toLocaleString("zh-CN"), br);
    }
    /* 写「备份时间」本身也是一次 settings 写入：不压制会被本模块自己的
       settings 表钩子当作数据变化再次拉起备份，形成自触发死循环 */
    B._suppress++;
    try { await DB.setSetting("backupAt", payload.savedAt); } catch (e) {} finally { B._suppress--; }
    return { savedAt: payload.savedAt };
  };

  /* ---------- 从云端恢复 ---------- */
  B.fetchBackup = async function () {
    const url = "https://api.github.com/repos/" + Cloud.repo() + "/contents/" + FILE_PATH + "?ref=release";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const headers = { Accept: "application/vnd.github.raw+json" };
      if (Cloud.token()) headers.Authorization = "Bearer " + Cloud.token();
      const r = await fetch(url, { headers, cache: "no-store", signal: controller.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const payload = await r.json();
      if (payload?.v !== 1 || !payload.ciphertext) throw new Error("备份格式异常");
      return payload;
    } catch (error) {
      const fallback = await fetch(FILE_URL + "?v=" + Date.now(), { cache: "no-store" });
      if (!fallback.ok) throw new Error("无法读取最新备份，请稍后重试");
      const payload = await fallback.json();
      const at = payload.savedAt ? new Date(payload.savedAt).toLocaleString("zh-CN") : "时间未知";
      if (!confirm("暂时无法读取最新备份。站点副本（" + at + "）可能较旧，确定使用它恢复吗？")) {
        throw new Error("已取消恢复");
      }
      return payload;
    } finally { clearTimeout(timeout); }
  };

  B.restore = async function (pass) {
    const payload = await B.fetchBackup();
    const data = await B.decrypt(payload, pass);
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
