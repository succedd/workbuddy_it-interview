/* =========================================================================
 *  js/bundle/bundle-fast.js  —— **自动生成，请勿直接编辑**
 * =========================================================================
 *  由 tools/bundle-js.py 按依赖顺序拼接以下 5 个文件（首页 / 学习中心 / 工具目录可交互首屏）：
 *    · js/utils.js
 *    · js/theme.js
 *    · js/learn-hub.js
 *    · js/hub.js
 *    · js/fast-hub.js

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

;/* ===== >> js/theme.js ===== */
/* Shared, local-only appearance preferences. No dependency, network or account writes. */
(function(){
"use strict";
if(window.ITITheme)return;
const key="it_hub_theme",root=document.documentElement;
const options=[
 ["light","经典浅色","清爽科技蓝"],
 ["dark","夜间深色","沉静藏蓝"],
 ["paper","纸感阅读","暖米色长文阅读"],
 ["aurora","极光紫","轻盈雾紫"],
 ["contrast","高对比石墨","清晰黑白与琥珀"],
 ["system","跟随系统","自动切换浅色 / 深色"]
];
const valid=v=>options.some(o=>o[0]===v)?v:"light";
let mode="light";
try{mode=valid(localStorage.getItem(key));}catch(_){}
const media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
const effective=()=>mode==="system"?(media?.matches?"dark":"light"):mode;
const title=()=>options.find(o=>o[0]===mode)[1];
function apply(){
 const p=effective(),dark=p==="dark"||p==="contrast";
 root.dataset.palette=p;
 // Preserve the existing semantic dark/light hooks for diagrams, code highlighting and captcha.
 root.dataset.theme=dark?"dark":"light";
 const l=document.getElementById("hljs-light"),d=document.getElementById("hljs-dark");
 if(l)l.disabled=dark;if(d)d.disabled=!dark;
 const button=document.getElementById("theme-btn");
 if(button){
  button.dataset.choice=mode;
  button.setAttribute("aria-label","外观主题（当前"+title()+"）");
  button.title="外观主题："+title();
 }
 const settings=document.getElementById("theme-seg");
 settings?.querySelectorAll("button[data-t]").forEach(b=>{
  const selected=b.dataset.t===mode;
  b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected));
 });
 panel?.querySelectorAll("[role=menuitemradio]").forEach(b=>b.setAttribute("aria-checked",String(b.dataset.choice===mode)));
}
function set(value){
 mode=valid(value);try{localStorage.setItem(key,mode);}catch(_){}
 apply();
}
let panel=null,trigger=null;
function close(restore=false){
 if(!panel)return;
 panel.remove();panel=null;
 if(trigger?.isConnected){trigger.setAttribute("aria-expanded","false");if(restore)trigger.focus();}
 trigger=null;
}
function open(button){
 if(panel&&trigger===button){close();return;}
 close();trigger=button;
 panel=document.createElement("div");panel.id="theme-menu";panel.className="iti-theme-menu";panel.setAttribute("role","menu");panel.setAttribute("aria-label","选择外观主题");
 panel.innerHTML='<div class="iti-theme-heading" aria-hidden="true">外观主题 <small>仅保存在此浏览器</small></div><div class="iti-theme-build" aria-hidden="true">当前版本 '+(window.PAGE_VER||document.querySelector('meta[name="iti-recorder-version"]')?.content||'')+'</div>'+options.map(([id,label,desc])=>'<button type="button" role="menuitemradio" aria-checked="'+String(id===mode)+'" data-choice="'+id+'"><span class="iti-theme-swatch" aria-hidden="true"><i></i><i></i><i></i></span><span class="iti-theme-copy"><b>'+label+'</b><small>'+desc+'</small></span><span class="iti-theme-tick" aria-hidden="true">✓</span></button>').join("");
 document.body.append(panel);
 button.setAttribute("aria-expanded","true");
 panel.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{set(b.dataset.choice);close(true);}));
 panel.querySelector('[aria-checked="true"]')?.focus();
}
function bind(button=document.getElementById("theme-btn")){
 if(!button)return;
 if(panel&&trigger!==button)close();
 button.classList.add("iti-theme-trigger");
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.3 1.3 0 0 1 .9-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><path d="M7.5 10h.01M10 6.8h.01M14.6 7h.01M17 10h.01" stroke-width="3"/></svg>';
 button.setAttribute("type","button");button.setAttribute("aria-haspopup","menu");button.setAttribute("aria-controls","theme-menu");button.setAttribute("aria-expanded",String(panel&&trigger===button?true:false));
 button.onclick=()=>open(button);
 button.onkeydown=e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!panel)open(button);if(e.key==="ArrowUp")panel?.querySelector("button:last-child")?.focus();}};
 apply();
}
document.addEventListener("pointerdown",e=>{if(panel&&!panel.contains(e.target)&&!trigger?.contains(e.target))close();});
document.addEventListener("focusin",e=>{if(panel&&!panel.contains(e.target)&&e.target!==trigger)close();});
document.addEventListener("keydown",e=>{
 if(!panel)return;
 if(e.key==="Escape"){e.preventDefault();close(true);return;}
 const buttons=[...panel.querySelectorAll("button")],i=buttons.indexOf(document.activeElement);
 if(i<0)return;
 let n;
 if(e.key==="ArrowDown")n=(i+1)%buttons.length;
 else if(e.key==="ArrowUp")n=(i+buttons.length-1)%buttons.length;
 else if(e.key==="Home")n=0;else if(e.key==="End")n=buttons.length-1;else return;
 e.preventDefault();buttons[n].focus();
});
window.addEventListener("storage",e=>{if(e.key===key||e.key===null){mode=valid(e.key===key?e.newValue:null);apply();}});
const mediaChanged=()=>{if(mode==="system")apply();};
if(media?.addEventListener)media.addEventListener("change",mediaChanged);else media?.addListener?.(mediaChanged);
window.addEventListener("pageshow",()=>{try{mode=valid(localStorage.getItem(key));}catch(_){}apply();close();});
window.ITITheme={get:()=>mode,set,apply,bind,options,close};
apply();
})();

;/* ===== << js/theme.js ===== */

;/* ===== >> js/learn-hub.js ===== */
/* IT智汇学习中心：公开招聘样本归纳、教程深链、模拟情景与本机进度。 */
window.LearningHub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const KEY = "iti_learn_hub_v1";
  const date = "2026-12-24";
  // 招聘样本来自公开搜索索引；不抓取登录后资料、不保留招聘者信息、不宣称实时在招。
  const paths = [
    { id:"devops", name:"运维 / DevOps 工程师", pos:86, ic:"layers", color:"teal", desc:"部署服务、监控告警、故障排查与自动化交付",
      skills:["Linux","Shell / Python","Docker","Kubernetes","CI/CD","监控与排障"],
      sources:[["高级运维开发工程师招聘样本","https://m.zhipin.com/zhaopin/bf0aface0dfa680d0nB53d-8Fg~~/"],["运维开发与容器平台岗位样本","https://m.zhipin.com/zhaopin/e43c8b9bc08432411Hd50965FA~~/"]],
      stages:[
        ["基础 · 系统与网络","理解 Linux、进程权限、网络、Git，用 Shell 完成巡检。",[["Linux 文件与目录","ops/basic/fs-basics"],["进程资源","ops/basic/process-basics"],["Linux 与网络排障","devops/basic/devops-basic-4"],["Git 协作","devops/basic/devops-basic-2"]],"交付一份服务巡检记录，解释 CPU、内存、磁盘及端口状态。"],
        ["实战 · 容器与交付","把服务装进容器，搭建 CI/CD，学会 K8s 发布和回滚。",[["Docker 基础","devops/basic/devops-basic-1"],["镜像制作","devops/mid/devops-mid-1"],["CI/CD","devops/mid/devops-mid-2"],["K8s 生产实战","devops/mid/devops-mid-6"]],"部署一个测试应用，配置健康检查，演示一次可验证的回滚。"],
        ["进阶 · 稳定性与面试","学习可观测性、日志、容量、应急与复盘，按证据解释故障。",[["日志排障","ops/mid/log-system"],["SRE 与可观测性","devops/adv/devops-adv-4"],["发布策略","devops/adv/devops-adv-3"],["复盘与变更","ops/adv/incident-review"]],"复盘一个模拟 502 事件，提交时间线、定位证据和恢复验证。"]
      ]},
    { id:"java", name:"Java 后端开发工程师", pos:42, ic:"database", color:"blue", desc:"业务接口、数据库、中间件与服务稳定性",
      skills:["Java","Spring Boot","MySQL","Redis","消息队列","性能与并发"],
      sources:[["Java 后端开发招聘样本","https://www.zhipin.com/zhaopin/2fbd05cf715be1d51H17290~/"],["Java 开发工程师招聘样本","https://m.zhipin.com/zhaopin/84bfbd65404448b80nx40965/"]],
      stages:[
        ["基础 · 编程与接口","Java、集合、异常、SQL、Git 与 Spring Boot。",[["Java 与集合","java/basic/syntax-collection"],["SQL","java/basic/mysql-basic"],["Spring Boot","java/basic/springboot-first"],["Git","java/basic/git-flow"]],"开发带参数校验、分页和异常处理的订单查询接口。"],
        ["实战 · 业务服务","事务、索引、Redis、消息队列、幂等。",[["Spring 事务","java/mid/spring-principle"],["索引","java/mid/mysql-index"],["Redis","java/mid/redis-cache"],["幂等","java/mid/distributed-lock-idempotent"]],"实现订单创建与重复请求防护，写出数据库索引验证和测试用例。"],
        ["进阶 · 高并发与稳定性","线程池、JVM、微服务治理与性能优化。",[["并发","java/mid/concurrency"],["JVM 排障","java/adv/jvm-troubleshoot"],["高并发设计","java/adv/high-concurrency"],["微服务治理","java/adv/microservice-governance"]],"用压测数据分析瓶颈，说明限流、回滚与监控方案。"]
      ]},
    { id:"frontend", name:"Web 前端开发工程师", pos:37, ic:"monitor", color:"purple", desc:"交互界面、组件化、接口联调与多端适配",
      skills:["HTML / CSS","JavaScript","Vue / React","TypeScript","Git / 构建","性能"],
      sources:[["前端研发工程师岗位样本","https://www.zhipin.com/zhaopin/5139c710b4894e510nR_3Ny-EQ~~/"],["前端开发工程师岗位样本","https://m.zhipin.com/zhaopin/1a6188fd9a3e20c203Ry2N2_FA~~/"]],
      stages:[
        ["基础 · 网页与交互","HTML、CSS、JavaScript、DOM、HTTP 和响应式。",[["HTML 与布局","frontend/basic/html-css-layout"],["JS 核心","frontend/basic/js-core"],["DOM 事件","frontend/basic/dom-event"],["移动端适配","frontend/basic/responsive"]],"使用 HTML 运行器制作适配手机的表单页面。"],
        ["实战 · 组件与工程化","选 Vue 或 React 深入学习，配合 TypeScript 和构建工具。",[["框架原理","frontend/mid/framework-principle"],["组件与状态","frontend/mid/component-state"],["TypeScript","frontend/mid/typescript"],["工程化","frontend/mid/build-tooling"]],"制作带加载、空态和错误态的后台数据列表，完成接口联调。"],
        ["进阶 · 体验与稳定性","性能、异常监控、安全、可维护性。",[["渲染性能","frontend/adv/render-perf"],["前端监控","frontend/adv/fe-monitor"],["安全","frontend/adv/fe-security"]],"检查移动端布局与性能，提交优化前后的证据。"]
      ]},
    { id:"ai", name:"AI 大模型应用开发工程师", pos:108, ic:"sparkles", color:"blue", desc:"大模型 API、知识库、Agent 与评测上线",
      skills:["Python","LLM API","Prompt","RAG","Agent","评测与部署"],
      sources:[["AI 应用研发工程师招聘样本","https://www.zhipin.com/zhaopin/412851ba074609580nBy29m1Fg~~/"],["企业知识库研发岗位样本","https://m.zhipin.com/zhaopin/807b5bd2cf2ee72b1HV53Ni-/"],["RAG / Agent 招聘样本","https://www.zhipin.com/gongsi/job/31902674e23d967a1HN_2Ni_GVM~.html"]],
      stages:[
        ["基础 · 编程与模型调用","掌握 Python 基础、Token、Prompt、API 与 JSON。",[["Python 教程","python"],["大模型原理","ai/basic/ai-llm-basics"],["提示词工程","ai/basic/ai-prompt"],["模型 API","ai/basic/ai-api"]],"编写一个结构化输出助手，处理超时、失败和输入边界。"],
        ["实战 · RAG 与 Agent","Embedding、切块、检索、引用、工具调用和工作流。",[["向量检索","ai/mid/ai-embedding"],["RAG","ai/mid/ai-rag"],["Agent","ai/mid/ai-agent"],["MCP 与框架","ai/mid/ai-mcp"]],"建立小型知识库，能给出引用；无证据时拒答，验证工具授权。"],
        ["进阶 · 评估与部署","设计回归样本，测延迟与成本，理解推理部署和安全。",[["评测与安全","ai/adv/ai-eval-safety"],["推理部署","ai/adv/ai-serving"],["发布实战","ai/adv/ai-release-lab"],["进阶面试","ai/adv/ai-interview-advanced"]],"维护一套可复现的评测集和发布门槛，说明失败样本改进过程。"]
      ]},
    { id:"dba", name:"数据库工程师 / DBA", pos:24, ic:"database", color:"amber", desc:"数据库管理、备份恢复、性能调优与高可用",
      skills:["SQL","MySQL / PostgreSQL","备份恢复","索引与锁","复制","高可用"],
      sources:[["数据库运维岗位样本","https://www.zhipin.com/zhaopin/a0745ed5c2e1f7931nV-09q0Eg~~/"],["数据库工程师招聘样本","https://m.zhipin.com/zhaopin/6b104c3a10097bba1HB929W1Eg~~/"]],
      stages:[
        ["基础 · 数据管理","SQL、库表设计、权限、备份与恢复。",[["SQL","dba/basic/sql-basics"],["库表设计","dba/basic/schema-normalization"],["权限","dba/basic/user-privilege"],["备份恢复","dba/basic/backup-restore"]],"在测试库完成备份和恢复并验证行数及样本数据。"],
        ["实战 · 性能与复制","执行计划、慢 SQL、锁、连接和主从复制。",[["执行计划","dba/mid/index-execplan"],["锁与隔离","dba/mid/tx-isolation-lock"],["慢查询","dba/mid/slow-query"],["复制","dba/mid/replication"]],"对慢查询完成定位、改进和前后对比，不直接操作生产库。"],
        ["进阶 · 容灾与变更","高可用、容量规划、迁移和一致性校验。",[["高可用容灾","dba/adv/ha-dr"],["容量压测","dba/adv/capacity-bench"],["迁移","dba/adv/migration-doublewrite"],["一致性","dba/adv/consistency-check"]],"设计演练方案，明确 RPO/RTO、回滚条件与数据校验。"]
      ]},
    { id:"testing", name:"软件测试 / 测试开发工程师", pos:27, ic:"check", color:"teal", desc:"需求评审、用例、接口与自动化质量保障",
      skills:["测试设计","HTTP / SQL","Python / Java","接口测试","自动化","CI/CD"],
      sources:[["接口自动化测试招聘样本","https://m.zhipin.com/zhaopin/d8456c289929678403J43966FQ~~/"],["自动化测试岗位样本","https://m.zhipin.com/zhaopin/8969ddecf24787180nR83Nm4Ew~~/"],["软件测试开发样本","https://m.zhipin.com/zhaopin/f86eed69cc7ebeae0nB509m4Fg~~/"]],
      stages:[
        ["基础 · 测试思维","需求、测试用例、边界值、缺陷管理、HTTP 与 SQL。",[["测试基础","testing/basic/ts-basics"],["用例设计","testing/basic/ts-case-design"],["缺陷管理","testing/basic/ts-defect"],["接口测试","testing/basic/ts-api"]],"为登录或订单功能设计正常、异常、边界用例，写一份缺陷报告。"],
        ["实战 · 自动化","选择 Python 或 Java，编写接口和 UI 自动化，接入 CI。",[["Python 教程","python"],["单元测试","testing/mid/ts-unit"],["UI 自动化","testing/mid/ts-ui-auto"],["持续集成","testing/mid/ts-pyramid-ci"]],"在模拟项目中实现接口及浏览器回归，提交报告和失败截图。"],
        ["进阶 · 质量与性能","性能、契约测试、风险策略、质量指标。",[["性能测试","testing/mid/ts-perf"],["订单验收实战","testing/mid/ts-orders-lab"],["质量策略","testing/adv/ts-strategy"],["契约测试","testing/adv/ts-contract"]],"从业务风险选取自动化覆盖对象，演示一次版本验收与发布判断。"]
      ]}
,
    { id:"llm-support", name:"大模型技术支持工程师", pos:117, related:true, lab:"llm-support", ic:"sparkles", color:"teal", desc:"客户答疑、模型平台交付、API / GPU 故障排查与闭环",
      skills:["大模型 API","Linux / Python","GPU / 显存","vLLM / RAG","监控 / 日志","工单与验收"],
      sources:[["北京大模型技术支持招聘样本","https://www.zhipin.com/zhaopin/8203979283858eec1X183t69GA~~/"],["腾讯云训推平台技术支持招聘样本","https://www.zhipin.com/zhaopin/fd2b0ecd658e65411nVz3Nq5Eg~~/"],["企业 AI 应用交付与售后岗位样本","https://m.zhipin.com/zhaopin/f1ca9d9000142e321H1z39-8EA~~/"]],
      stages:[
        ["入门 · 大模型与客户问题","理解 Token、上下文、API 鉴权、HTTP 状态码、Linux 日志。学习工单五要素：影响范围、时间、环境、复现步骤与脱敏证据。区分 401、429、5xx，避免客户上传密钥。",[["专项 API 工单","ai-support/basic/api-ticket"],["大模型基础","ai/basic/ai-llm-basics"],["API 调用与重试","ai/basic/ai-api"],["Linux 网络排障","devops/basic/devops-basic-4"],["日志排障","ops/mid/log-system"]],"制作一份包含 401、429、超时和 5xx 的模拟工单；逐一列出定位证据、止损、客户回复和升级边界。"],
        ["实战 · 私有模型交付","理解 GPU 显存、推理吞吐、容器、模型文件、服务健康检查、RAG 检索与引用。先在测试机复现，再对照版本、资源、配置与请求日志。",[["推理排障实验","ai-support/mid/inference-diagnosis"],["GPU 与推理术语","ai/adv/ai-infra-terms"],["推理服务部署","ai/adv/ai-serving"],["RAG 知识库","ai/mid/ai-rag"],["Docker 基础","devops/basic/devops-basic-1"]],"设计小型模型服务验收：记录模型版本、API 成功请求、失败请求、延迟、资源情况和回滚步骤，使用脱敏示例。"],
        ["进阶 · 平台稳定性与二线支持","掌握 GPU / K8s 资源调度、首字延迟、并发容量、模型回归评测、定级升级及客户复盘。出具可追溯的故障记录与改进建议。",[["知识库交付与验收","ai-support/adv/rag-customer-acceptance"],["GPU 平台故障实战","ai/adv/ai-gpu-lab"],["稳定性指标","ops/adv/slo-sli"],["大模型发布验收","ai/adv/ai-release-lab"],["事故复盘","ops/adv/incident-review"]],"用模拟工单分析推理延迟上升，区分配额限制、GPU 资源、服务排队和应用侧故障；提交恢复验证与后续预防方案。"]
      ]},
    { id:"bigdata-support", name:"大数据技术支持工程师", pos:72, related:true, lab:"bigdata-support", ic:"layers", color:"purple", desc:"数据平台交付、离线与实时链路、集群稳定性和客户排障",
      skills:["Linux / SQL","HDFS / YARN","Hive","Kafka / Spark","Flink","监控 / 工单"],
      sources:[["大数据项目交付与技术支持招聘样本","https://www.zhipin.com/zhaopin/b8fc3357efd186321nZ80tu0/"],["大数据平台部署运维招聘样本","https://www.zhipin.com/zhaopin/992ad636ff7153cb1HN_3Ni8GQ~~/"],["大数据平台集群技术支持招聘样本","https://www.zhipin.com/zhaopin/d07402e7f8145a491nx60tq5Fw~~/"]],
      stages:[
        ["入门 · 数据平台基础","掌握 Linux、SQL、权限、日志、分布式存储与计算。分清 HDFS 保存文件、YARN 分配计算资源、Hive 提供 SQL 查询；理解离线与实时处理。",[["HDFS / YARN 巡检实验","bigdata-support/basic/hdfs-yarn-inspection"],["Linux 文件","ops/basic/fs-basics"],["SQL 查询","dba/basic/sql-basics"],["Hadoop / HDFS / YARN","bigdata/basic/bd-overview"],["Hive SQL","bigdata/basic/bd-hive"]],"用测试数据说明从原始文件写入到查询的流程，记录文件权限、分区与结果行数。"],
        ["实战 · 作业和实时链路","掌握 Spark、Kafka、Flink 作业的关键指标，识别数据倾斜、消费积压、检查点失败；区分平台、应用与上游数据问题。",[["实时积压排障实验","bigdata-support/mid/stream-lag"],["Spark 作业","bigdata/mid/bd-spark"],["Kafka 可靠性","bigdata/mid/bd-kafka"],["Flink 状态与窗口","bigdata/mid/bd-flink"],["性能分析","ops/mid/perf-four"]],"建立一个小规模日志分析或模拟数据流，按输入、处理、输出记录数量和延时；构造一次消费积压，先定位后验证恢复。"],
        ["进阶 · 企业平台交付","理解 OLAP 与湖仓、容量、权限、备份恢复、告警和变更；编制巡检、升级、验收、回滚与工单升级文档。",[["数据平台交付验收","bigdata-support/adv/data-delivery"],["OLAP 与 Doris / ClickHouse","bigdata/adv/bd-olap"],["湖仓架构","bigdata/adv/bd-lakehouse"],["数据迁移与校验","dba/adv/consistency-check"],["事故复盘","ops/adv/incident-review"]],"以日报延迟为故障场景完成时间线、各阶段作业证据、资源判断及数据完整性验证，提交客户可理解的复盘报告。"]
      ]},
    { id:"ai-annotation", name:"AI 数据标注 / 模型评测", lab:"ai-annotation", ic:"check", color:"amber", desc:"从规则学习到文本图像标注、回答评测、质量抽检与交付",
      skills:["标注规则","文本 / 图像","模型评测","错误归因","质检 / 一致性","数据安全"],
      sources:[["文本大模型数据标注与评估招聘样本","https://www.zhipin.com/zhaopin/5ece9bfa9bc4f044031_2N64/"],["多模态标注与质检招聘样本","https://m.zhipin.com/zhaopin/9d9f6b889b14b2bc1HZ929-4Fg~~/"],["数据标注与质量审核招聘样本","https://www.zhipin.com/zhaopin/8d238bed7cf59b650nV739y_Fw~~/"]],
      stages:[
        ["入门 · 规则与样本","基础岗位通常重视阅读、细心和规范意识；部分方向要求专业知识或学历，不把零基础等同于保证录用。理解分类、实体标注、图像框选、音视频描述、标签边界、未知/无法判断；使用虚构样本，保护个人信息。",[["标注规则与样本实战","annotation/basic/annotation-guidelines"],["AI 概念入门","ai/basic/ai-concepts-map"],["大模型基础","ai/basic/ai-llm-basics"],["Prompt 与要求","ai/basic/ai-prompt"],["边界值与测试设计","testing/basic/ts-case-design"]],"制定 3 类文本意图（咨询、故障、投诉）加“不确定”规则，标注 20 条自拟样本，为歧义样本保留理由；按规则复核，不凭感觉打标。"],
        ["实战 · 模型回答评测","按指令遵循、事实正确性、证据充分性、可读性和安全性拆分评分；对 A/B 回答盲评，记录理由、错误类别、严重程度，无法核实单独标记。多模态关注可见内容而非推测。",[["模型问答盲评实践","annotation/mid/rubric-review"],["评测与安全","ai/adv/ai-eval-safety"],["大模型测试方法","testing/adv/ts-llm"],["检索引用与事实","ai/mid/ai-rag"],["缺陷记录","testing/basic/ts-defect"]],"对 10 组虚构问答逐项打分、记录证据和错误标签，复核评分分歧。不要把通顺当作正确，不把含个人信息的样本上传外部工具。"],
        ["进阶 · 质检、规则迭代与交付","学习试标、金标、分层抽检、双人一致性、返工管理、争议仲裁及规则版本。基础标注无强制编程，自动化方向可选 Python 与 JSON。",[["质检抽样与交付","annotation/adv/qa-sampling"],["质量策略与指标","testing/adv/ts-strategy"],["模型发布回归样本","ai/adv/ai-release-lab"],["数据结构（选学）","python/basic/py-datastruct"],["测试数据与契约","testing/adv/ts-contract"]],"模拟批次验收：从 100 条虚构样本抽检 20 条，区分严重、一般、可接受问题；报告样本数、错误数、准确率口径、分歧处理与返工方案，不把抽检结果等同全量质量。"]
      ]}
  ];
  const labs = [
    { id:"linux", tag:"Linux / 运维", name:"磁盘满但文件删不掉空间", prompt:"模拟环境中根目录使用率 99%，删除应用日志后使用率仍未下降。以下是只读检查结果。", evidence:"df -h /  →  99%\nlsof +L1  →  java  PID 3124  /var/log/app.log (deleted)  SIZE 9.4G", options:["继续随意删除其他目录","确认进程仍占用已删除文件，评估服务影响并按变更流程释放文件描述符","直接重启整台生产服务器"], answer:1, explain:"删除目录项不代表释放被打开文件的磁盘块。先确认服务和文件描述符，采用经批准的日志重开或受控重启，再用 df/lsof 验证。", href:"/docs/ops/mid/log-system"},
    { id:"sql", tag:"SQL / DBA", name:"订单查询突然变慢", prompt:"模拟订单表有 200 万行，查询指定 user_id，执行计划出现以下信息。", evidence:"SELECT * FROM orders WHERE user_id = 42;\nEXPLAIN: type = ALL, key = NULL, rows ≈ 2000000", options:["按已知查询模式评估 user_id 索引，在测试库验证执行计划与写入代价","直接删除历史订单","无条件增加数据库连接数"], answer:0, explain:"证据指向全表扫描，索引是待验证方案；应比较选择性、现有索引、执行计划和性能，写入也有成本。", href:"/docs/dba/mid/index-execplan"},
    { id:"docker", tag:"Docker / 发布", name:"新容器启动后无法访问应用", prompt:"模拟服务日志显示应用已监听容器 8080，宿主机访问 localhost:8080 失败。", evidence:"docker ps  →  PORTS: 8080/tcp\n容器内 curl 127.0.0.1:8080  →  200 OK\n宿主机 curl 127.0.0.1:8080  →  Connection refused", options:["给应用增加 CPU","检查容器端口映射和目标访问方式，再按部署方案在测试环境验证","先禁用所有防火墙"], answer:1, explain:"容器内可访问、宿主机不可访问，且 PORTS 只有 8080/tcp，首先核对宿主端口发布和绑定方式；不应直接关闭防火墙。", href:"/docs/devops/basic/devops-basic-1"},
    { id:"k8s", tag:"Kubernetes", name:"Pod 一直处于 Pending", prompt:"模拟集群事件如下。这时应优先核对什么？", evidence:"kubectl get pods  →  api-7b8  Pending\nEvents: FailedScheduling\n0/3 nodes are available: 3 Insufficient cpu", options:["增加副本数","删除命名空间","核对 Pod CPU requests、节点可分配 CPU 和已申请资源，再评估容量或申请量"], answer:2, explain:"调度根据请求量与节点可分配资源判断，而不是仅看实时 CPU 使用率；先用描述与资源数据验证，再经过审批调整。", href:"/docs/devops/mid/devops-mid-6"}
,
    { id:"llm-support", tag:"大模型技术支持", name:"客户 API 突然频繁 429", prompt:"模拟模型平台客户反馈失败率突然上升；以下响应和监控来自测试环境。", evidence:"HTTP 429 Too Many Requests\nRetry-After: 20\n请求量: 120/min（账户配额 60/min）\nGPU 与服务健康: 正常", options:["判断模型损坏并重装","核对账户速率配额与请求日志，按 Retry-After 退避限速，验证成功率；必要时提交配额需求","要求客户直接发真实 API 密钥"], answer:1, explain:"429 和配额证据指向限流。按文档退避、限速、确认影响范围与复测，勿索要明文密钥或擅自扩容。", href:"/docs/ai/basic/ai-api"},
    { id:"bigdata-support", tag:"大数据技术支持", name:"Kafka 积压导致报表延迟", prompt:"模拟实时链路延迟，客户报表更新变慢。", evidence:"生产速率: 1000 msg/s\n消费速率: 350 msg/s\nConsumer lag: 持续增长\nBroker 磁盘: 35%\n消费者日志: 下游写入超时", options:["删除主题并重建","先检查消费端及下游写入超时、积压增长率与分区负载，评估经批准的缓解措施，再验证数据完整性","只增加 Broker 磁盘"], answer:1, explain:"消费慢于生产且下游写入超时，应沿链路核对瓶颈。删除主题会造成数据损失；扩磁盘也不解决当前证据指向的问题。", href:"/docs/bigdata/mid/bd-kafka"},
    { id:"ai-annotation", tag:"AI 数据标注", name:"模型回答流畅但事实有误", prompt:"假设标注任务要求回答仅依据提供的资料，不能推断资料以外的信息。", evidence:"给定资料：系统维护窗口为周六 02:00 至 03:00。\n问题：维护几点结束？\n模型回答：周六凌晨 4 点结束，期间不会影响任何业务。", options:["语言流畅，给满分","事实错误（结束时间错误）且无证据承诺（无影响）；按规范扣分并记录原文依据","回答风格友好所以忽略事实"], answer:1, explain:"结束时间应为 03:00；资料没有说业务不受影响。评分以规则和证据为准，分开记录事实错误与无依据断言。", href:"/docs/testing/adv/ts-llm"}
  ];
  function read() {
    try { const d=JSON.parse(localStorage.getItem(KEY)||"{}"); return { done:Array.isArray(d?.done)?d.done.filter(x=>paths.some(p=>[0,1,2].some(i=>x===p.id+":"+i))):[], labs:Array.isArray(d?.labs)?d.labs.filter(x=>labs.some(l=>l.id===x)):[] }; }
    catch (_) { return {done:[],labs:[]}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY,JSON.stringify(d)); window.Account?.learningChanged(); return true; }
    catch (_) { return false; }
  }
  const link=(href,text,cls="")=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+href+'">'+text+'</a>';
  const section=(title,more,href)=>'<div class="hub-heading"><h2>'+title+'</h2>'+link(href,more+icon("chevronRight"))+'</div>';
  const listLinks=()=>'<div class="learn-quick">'+[["/roadmap","map","岗位刷题计划","按周掌握岗位题目"],["/docs","bookOpen","技术教程","系统阅读与动手项目"],["/practice","refresh","题库练习","自由选题、错题复习"],["/mock","play","模拟面试","练习回答与追问"]].map(([href,ic,title,sub])=>link(href,icon(ic)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+icon("chevronRight"),"learn-quick-link")).join("")+'</div>';
  function dailyHtml(staticMode=false) {
    const role=!staticMode&&focusRole();if(role)return daily(role);
    // Build-time fallback stays deterministic and labels its publication day; actual visitor day is resolved only in browser.
    const day = staticMode?new Date(window.ITI_RELEASE.date+"T12:00:00Z"):new Date();
    const month=String(day.getMonth()+1).padStart(2,"0"), dayNum=String(day.getDate()).padStart(2,"0");
    const pool = window.Services?.fuse && window.MockDepth ? Services.published().filter(q=>MockDepth.rubric(q)).sort((a,b)=>a.id-b.id):(window.ITIHomeData?.curated||[]);
    const n=Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000);
    const q=pool.length?pool[n%pool.length]:null;
    return '<div class="learn-card-top"><span class="learn-chip">'+icon("sparkles")+' 每日精选</span><small>'+month+' 月 '+dayNum+' 日 · '+(staticMode?'发布精选':'每日轮换')+'</small></div>'+
      (q?'<h3>'+esc(q.title)+'</h3><p>'+esc(q.difficulty||"实战")+' · '+esc(q.type||"面试题")+' · 独立思考后查看解析与专用追问</p>'+link('/question/'+Number(q.id),'开始今日一题 '+icon("chevronRight"),"learn-action"): '<h3>今天，积累一个实战知识点</h3><p>精选实战题随每日公开题单加载后显示，含专用追问。</p>'+link("/questions?quality=curated","查看精选实战题 "+icon("chevronRight"),"learn-action"));
  }
  const focusKey="iti_focus_v1";
  const areas={ai:"developer","llm-support":"support","ai-annotation":"annotation"};
  const scene={devops:"/learn?lab=docker",frontend:"/tools/html-runner",dba:"/learn?lab=sql",testing:"/question/573",java:"/question/1",ai:"/ai?view=lab&experiment=local-rag"};
  function focusRole(){
    const choice=docLocal(focusKey,null),profile=docLocal("iti_profile",{});
    if(choice&&Number(choice.at)>=Number(profile?.savedAt||0))return paths.find(p=>p.id===choice.id);
    return paths.find(p=>!p.related&&p.pos&&p.pos===Number(profile?.posid));
  }
  function startAt(p){
    const done=read().done;
    return p.stages.findIndex((_,i)=>!done.includes(p.id+":"+i));
  }
  function trial(p){
    return p.related||!p.pos?"/learn?role="+p.id+"&section=audition":"/mock?pos="+p.pos;
  }
  function daily(p){
    const i=startAt(p),stage=p.stages[i<0?2:i],slot=Math.floor((Date.now()+28800000)/86400000)%stage[2].length;
    const [name,slug]=stage[2][slot];
    const items=[
      ["/docs/"+slug,(i<0?"温习":"学")+" · "+name,"10 分钟"],
      [p.lab?"/learn?lab="+p.lab:scene[p.id],"练 · "+(p.lab?labs.find(l=>l.id===p.lab).name:{java:"比较对象引用",frontend:"练习页面布局",devops:"排查容器访问",testing:"对比黑盒与白盒测试",dba:"定位慢查询",ai:"验证知识库引用"}[p.id]),"10 分钟"],
      [trial(p),"答 · 岗位面试","10 分钟"],
      ["/review","复盘 · 错题重练","5 分钟"]
    ];
    return '<div class="learn-card-top"><span class="learn-chip">今日任务 · 约 35 分钟</span>'+link('/learn','换目标')+'</div><h3>'+esc(p.name)+'</h3><div class="it-tasks">'+items.map(([href,title,time])=>link(href,'<span>'+esc(title)+'</span><small>'+time+'</small>')).join('')+'</div>';
  }
  function resumePath(last) {
    const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
    const args=new URLSearchParams();
    if(last.daily===today)args.set("daily",today);
    else if(Number.isSafeInteger(last.roadmap)&&last.roadmap>0)args.set("roadmap",last.roadmap);
    if(last.interview===true&&!args.size)args.set("interview","1");
    if(["1","case","code"].includes(last.lab))args.set("lab",last.lab);
    return "/question/"+Number(last.id)+(args.toString()?"?"+args:"");
  }
  // Read only progress markers. No course catalog or classroom request on startup.
  function aiCourse(){
    let a,session=false,readable=true;
    try{
      session=sessionStorage.getItem("iti-ai-session-mode")==="1";
      const raw=(session?sessionStorage:localStorage).getItem("iti-ai-study-v1");
      if(raw && raw.length>8192)throw Error("invalid course record");
      a=JSON.parse(raw||"null");
    }catch(_){readable=false;}
    const valid=n=>Number.isInteger(n)&&n>0&&n<=8;
    const ids=xs=>Array.isArray(xs)?[...new Set(xs.filter(valid))]:[];
    const started=valid(a?.at)&&[1,2,3].includes(a?.step), done=started?ids(a.done):[];
    const href=done.length===8?"/ai?view=project":started?"/ai?lesson="+a.at+"&step="+a.step:"/ai";
    return {started,done,href,session,readable,review:started?ids(a.review):[],at:a?.at,step:a?.step,visited:a?.visited};
  }
  function nextStudy(scope="all"){
    const p=focusRole(),seen=docLocal("iti_doc_last_v1",null),last=docLocal("last_question",null);
    const options=[],add=(at,title,href,action)=>options.push({at:Number(at)||0,title,href,action});
    if(p){
      const i=startAt(p);
      add(docLocal(focusKey,{})?.at,i<0?p.name:p.stages[i][0],i<0?trial(p):"/learn?role="+p.id+"&stage="+i,i<0?"进入岗位面试":"继续岗位路线");
    }
    if(docPath(seen?.href)&&typeof seen.title==="string")add(seen.at,seen.title,seen.href,"继续阅读");
    if(scope!=="it"){
      const a=aiCourse();
      if(a.started)add(a.visited,a.done.length===8?"AI 入门已完成":"AI 入门 · 第 "+a.at+" 课",a.href,a.done.length===8?"开始项目实战":"继续短课");
    }
    if(Number.isSafeInteger(last?.id)&&typeof last.title==="string"&&(window.Services?.fuse?Services.published().some(q=>q.id===last.id):window.ITIHomeData?.publishedIds?.includes(last.id)))
      add(last.at,last.title,resumePath(last),"继续上次练习");
    const recent=docLocal("iti_drills_last_v1",null);
    if(["workshop","projects","sprint"].includes(recent?.section)&&/^[a-z-]{1,24}$/.test(recent.item)&&typeof recent.title==="string")
      add(recent.at,recent.title,"/learn?section="+recent.section+"&item="+recent.item,"继续实战与冲刺");
    return options.sort((a,b)=>b.at-a.at)[0];
  }
  function progressHtml(staticMode=false,it=false){
    const next=!staticMode&&nextStudy(it?"it":"all"),p=!staticMode&&focusRole();
    const count=p?p.stages.filter((x,i)=>read().done.includes(p.id+":"+i)).length:0;
    const note=p?p.name+" · "+count+" / 3 阶段":next?"继续学习，或选择新岗位。":"从感兴趣的岗位开始。";
    return '<div class="learn-card-top"><span class="learn-chip learn-green">'+icon("history")+(it?" IT 学习进度":" 最近学习")+'</span><small>路线进度仅存本机</small></div><h3 id="learn-recent-title">'+esc(next?.title||"选择岗位路线")+'</h3><p id="learn-recent-caption">'+esc(note)+'</p><div class="learn-actions"><a class="learn-action" id="learn-resume" href="'+esc(next?.href||"/learn")+'">'+esc(next?(it?"继续上次学习":next.action):"选择学习目标")+'</a>'+link(it?"/?view=study&amp;tab=it":"/?view=study","查看学习记录")+link("/favorites","收藏")+link("/review","错题")+'</div>';
  }
  function docLocal(key, fallback) {
    try { const v=JSON.parse(localStorage.getItem(key)||"null"); return v ?? fallback; } catch (_) { return fallback; }
  }
  const docPath = x => typeof x==="string" && /^\/docs\/[a-z0-9-]+\/(basic|mid|adv)\/[a-z0-9-]+$/.test(x);
  function studyPanel() {
    const last=docLocal("iti_doc_last_v1",null);
    const saved=docLocal("iti_doc_saved_v1",{});
    const progress=docLocal("docs_progress",{}), notes=docLocal("iti_doc_notes_v1",{});
    const rows=Object.entries(saved && typeof saved==="object" ? saved : {}).filter(([href,title])=>docPath(href)&&typeof title==="string").slice(-12).reverse();
    const noteRows=Object.entries(notes && typeof notes==="object" ? notes : {}).filter(([href,value])=>docPath(href)&&typeof value==="string"&&value.trim()).slice(-12).reverse();
    const total=Object.keys(progress && typeof progress==="object" ? progress : {}).filter(k=>docPath("/docs/"+k)&&progress[k]).length;
    const p=focusRole();
    return (p?'<section class="learn-card">'+daily(p)+'</section>':'')+'<section class="learn-card study-desk"><h2>技术学习档案</h2><div class="wj-short"><a href="/learn?section=report">实战练习报告</a><a href="/learn?section=sprint">面试冲刺</a></div><p>已标记学完 '+total+' 章 · 教程阅读、收藏和笔记保存在本浏览器，登录后实战进度自动同步。</p><div class="learn-actions">'+(last&&docPath(last.href)&&typeof last.title==="string"?link(last.href,"继续阅读："+esc(last.title),"learn-action"):link("/docs","开始阅读教程","learn-action"))+link("/learn","岗位路线")+link("/docs","全部教程")+'</div><h3>收藏的教程</h3>'+(rows.length?'<div class="learn-quick">'+rows.map(([href,title])=>link(href,icon("bookOpen")+esc(title),"learn-quick-link")).join("")+'</div>':'<p>阅读页点击「收藏教程」后会出现在这里。</p>')+'<h3>我的笔记</h3>'+(noteRows.length?'<div class="learn-quick">'+noteRows.map(([href,value])=>link(href,'<span><b>'+esc(saved?.[href]||(last?.href===href?last.title:href.split("/").pop()))+'</b><small>'+esc(value.slice(0,90))+'</small></span>',"learn-quick-link")).join("")+'</div>':'<p>教程中记录的笔记会在这里显示。</p>')+'</section>';
  }
  function homePanels(staticMode=false) {
    const flag=staticMode?' data-iti-start="1"':'';
    return '<section class="learn-home-panel"><div class="learn-card" id="learn-daily"'+flag+'>'+dailyHtml(staticMode)+'</div><div class="learn-card" id="learn-progress"'+flag+'>'+progressHtml(staticMode)+'</div></section>';
  }
  async function refresh() {
    const daily=$("#learn-daily"), progress=$("#learn-progress");
    if(daily&&(!daily.dataset.itiStart||window.ITIHomeData||window.Services?.fuse)){const html=dailyHtml();if(daily.innerHTML!==html)daily.innerHTML=html;delete daily.dataset.itiStart;}
    if(!progress)return;
    const html=progressHtml(false,!!progress.closest(".learn-center"));
    if(!progress.contains(document.activeElement)&&progress.innerHTML!==html)progress.innerHTML=html;
    delete progress.dataset.itiStart;
  }
  const updateTypes={feature:"新功能",improve:"体验优化",fix:"问题修复"};
  const updateCategories={all:"全部",learn:"学习",interview:"面试",tools:"工具",site:"全站"};
  const updateDate=r=>r.date.slice(5).replace("-", ".");
  function updateBadge(r){return '<span class="update-badge update-'+esc(r.type)+'">'+esc(updateTypes[r.type]||"更新")+'</span>';}
  function updateAction(r,home){
    if(r.action==="theme")return '<button type="button" class="update-action" data-update-theme>立即体验 '+icon("chevronRight")+'</button>';
    if(!r.href)return home?'<a class="update-action update-detail" href="/updates#'+esc(r.id)+'">详情 '+icon("chevronRight")+'</a>':"";
    const label=r.href==="/updates"?"查看日志":"立即体验";
    if(!home&&r.href==="/updates")return "";
    return '<a class="update-action" href="'+esc(r.href)+'">'+label+' '+icon("chevronRight")+'</a>';
  }
  function bindUpdateTheme(root=document){
    root.querySelectorAll("[data-update-theme]").forEach(btn=>btn.onclick=()=>{
      const theme=document.querySelector("#theme-btn");
      if(theme){if(theme.getAttribute("aria-expanded")!=="true")theme.click();}
    });
  }
  function updates(beforeFooter = "") {
    const records=window.ITI_RELEASE?.homeUpdates||[];
    return '<section class="learn-updates">'+section("最近更新","查看全部更新","/updates")+
      '<div class="learn-updates-list">'+records.map((r,i)=>'<article class="update-row"><time datetime="'+esc(r.date)+'">'+updateDate(r)+'</time><div class="update-row-main"><div class="update-title"><b>'+esc(r.title)+'</b>'+updateBadge(r)+(i===0?'<span class="update-new">NEW</span>':"")+'</div></div>'+updateAction(r,true)+'</article>').join("")+'</div>'+beforeFooter+'<div class="learn-footer"><span>IT智汇 · 让学习、面试与实践连接起来</span>'+link("/about","联系与建议")+link("/feedback","我的题目反馈")+link("/privacy","隐私政策")+'</div></section>';
  }
  async function mountUpdates(query={}){
    document.title="更新日志 · IT智汇";
    setMain('<div id="hub-content" class="updates-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<span>更新日志</span></nav><header class="updates-hero"><div><h1>更新日志</h1><p>每次改进，都让学习、面试和工具更顺手。</p></div><div class="updates-version">当前版本 <b>'+esc(window.PAGE_VER||"")+'</b></div></header><div class="update-filters" aria-label="按栏目筛选" role="group">'+Object.entries(updateCategories).map(([id,label])=>'<button type="button" data-update-category="'+id+'" aria-pressed="false">'+label+'</button>').join("")+'</div><p class="updates-status" id="updates-status" role="status">正在读取更新记录…</p><div id="updates-results"></div></div>');
    const target=document.querySelector("#updates-results"),status=document.querySelector("#updates-status");
    const active=()=>target.isConnected;
    let selected=Object.prototype.hasOwnProperty.call(updateCategories,query.category)?query.category:"all";
    try{
      const data=window.ITIUpdateHistory||await U.loadScript("ITIUpdateHistory",window.itiAsset("/js/docs/update-history-data.js"));
      if(!active())return false;
      if(data.version!==window.PAGE_VER||!Array.isArray(data.records))throw Error("更新记录版本不一致");
      function render(){
        const items=data.records.filter(r=>selected==="all"||r.category===selected);
        target.innerHTML="";
        status.textContent="共 "+items.length+" 条更新";
        document.querySelectorAll("[data-update-category]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.updateCategory===selected)));
        const groups=new Map();
        for(const r of items){const key=r.date+"|"+(r.version||"");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
        target.innerHTML=[...groups.values()].map(rows=>{
          const r=rows[0],current=r.version===data.version;
          return '<section class="updates-group"><h2><time datetime="'+esc(r.date)+'">'+esc(r.date)+'</time><span>'+esc(r.version||"历史记录")+'</span>'+(current?'<span class="update-new">NEW</span>':"")+'</h2><div class="updates-group-list">'+rows.map(x=>'<article class="updates-entry" id="'+esc(x.id)+'"><div class="update-title"><h3>'+esc(x.title)+'</h3>'+updateBadge(x)+'<span class="update-category">'+esc(updateCategories[x.category])+'</span></div><p>'+esc(x.summary)+'</p><ul>'+x.changes.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul>'+updateAction(x,false)+'</article>').join("")+'</div></section>';
        }).join("")||'<p class="updates-empty">这个栏目暂时没有更新记录。</p>';
        bindUpdateTheme(target);
      }
      document.querySelectorAll("[data-update-category]").forEach(b=>b.onclick=()=>{
        selected=b.dataset.updateCategory;const u=new URL(location.href);if(selected==="all")u.searchParams.delete("category");else u.searchParams.set("category",selected);u.hash="";history.replaceState(history.state,"",u.href);render();
      });
      render();
      const id=location.hash.slice(1);if(/^[a-z0-9-]+$/.test(id))requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}));
      window.ITIUpdate?.ready();return true;
    }catch(_){
      if(active()){status.textContent="更新记录暂时未加载，请检查网络后重试。";const button=document.createElement("button");button.className="btn";button.type="button";button.textContent="重试";button.onclick=()=>mountUpdates(query);target.append(button);}
      return false;
    }
  }
  function routeCards() {
    return '<div class="learn-path-grid">'+paths.map(p=>'<a class="learn-path" href="/learn?role='+p.id+'"><span class="learn-path-icon learn-'+p.color+'">'+icon(p.ic)+'</span><h3>'+p.name+'</h3><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.slice(0,4).map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-path-foot"><span>'+new Set(read().done.filter(x=>x.startsWith(p.id+":"))).size+' / 3 阶段完成</span><b>查看路线 '+icon("chevronRight")+'</b></div></a>').join("")+'</div>';
  }
  function audition(p,query){
    const cases={
      devops:["发布后部分请求返回 502","健康检查通过还会在哪一层失败","只有一个可用区异常，怎么验证","按区域比较上游超时、版本和流量，先隔离异常副本，再核对错误率与延迟。"],
      java:["用户双击支付后收到两次扣款通知","订单号怎样约束并发写入","回调先于接口返回怎么办","区分通知重复和实际扣款，核对流水，使用唯一业务键和条件状态变更，异常进入对账。"],
      frontend:["切换筛选条件后列表偶尔退回旧结果","异步请求如何影响渲染顺序","取消请求后旧回调仍执行怎么办","记录请求序号和筛选快照，用最新序号约束状态写入，模拟逆序返回并检查加载状态。"],
      ai:["客服助手引用过期政策","如何区分召回错误和生成错误","新旧两版都召回时怎么办","检查生效日期、文档版本和引用段落，在检索前筛选有效版本，冲突时暂停作答并回归测试。"],
      dba:["大客户查历史订单耗时翻倍","索引顺序如何影响范围查询","小客户查询反而更快，说明什么","对比相同参数下的执行计划、扫描行数和数据分布，灰度验证读延迟与写入开销。"],
      testing:["优惠叠加后退款少了一分钱","哪个环节需要约定舍入精度","拆成两次退款怎么测","明确分摊和尾差规则，覆盖多次部分退款、重复请求与边界值，核对累计退款和原始实付。"],
      "llm-support":["客户批量调用模型时出现 429","如何区分请求数限制和 Token 限制","请求数减半后仍报错怎么办","按时间窗口核对响应提示、配额和实际用量，控制并发与重试上限，向客户反馈成功率和下一次更新时间。"],
      "bigdata-support":["报表延迟但上游仍在写入","分区积压与端到端延迟有什么区别","只有单个分区积压，扩容有用吗","比较分区流量、消费速度和下游写入耗时，验证热点键，恢复后检查数据完整性。"],
      "ai-annotation":["两位标注员对同一答案判断相反","如何区分证据不足与事实矛盾","一半答案有依据怎么办","按原子事实对齐证据，区分未提及和明确冲突，记录仲裁样例，用独立样本复检一致性。"]
    };
    const [scene,tech,follow,guide]=cases[p.id];
    const modes=[["技术面",tech+"？","请举一个能推翻你判断的例子。"],["项目面","如何设计一个项目来减少这类问题？","你负责哪一步，用什么指标验收？"],["场景面","你先确认什么，如何降低影响？","怎样确认问题已经恢复？"],["综合面",tech+"？请再说明应对方案。","如何向非技术同事解释影响和后续计划？"]];
    $(".learn-role-head").insertAdjacentHTML("afterend",'<details class="learn-card" id="try-role" '+(query.section==="audition"?"open":"")+'><summary>岗位面试练习 · '+scene+'</summary><label>练习类型 <select id="try-type">'+modes.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join("")+'</select></label><p id="try-ask"></p><label>先用自己的话回答，草稿仅在当前页面保留<textarea rows="4" maxlength="3000" id="try-draft"></textarea></label><button class="learn-action" id="try-next" type="button">查看追问</button><div id="try-result" aria-live="polite"></div></details>');
    const mode=$("#try-type"),out=$("#try-result"),draft=$("#try-draft"),answers=[];
    let i=0;
    mode.onchange=()=>{
      answers[i]=draft.value;i=Number(mode.value);draft.value=answers[i]||"";
      $("#try-ask").textContent=scene+"。"+modes[i][1];out.innerHTML="";
    };
    $("#try-next").onclick=()=>{out.innerHTML="<p>追问一 · "+follow+"？</p><p>追问二 · "+modes[i][2]+"</p><details><summary>对照回答要点</summary><p>"+guide+"</p><p>自查有没有说清判断依据、处理顺序和验证方法。练习经历请注明模拟。</p></details>";};
    mode.onchange();
  }
  function roleView(p) {
    const d=read();
    const active=focusRole()?.id===p.id;
    const action='<button type="button" id="set-focus" class="learn-action" aria-pressed="'+active+'">'+(active?'取消学习目标':'设为学习目标')+'</button><span role="status" id="focus-msg">'+(active?'已设为本机目标':'在本机生成今日任务')+'</span>';
    return '<div class="learn-role-head"><a href="/learn">‹ 全部岗位路线</a><h2>'+p.name+'</h2><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-actions">'+action+link(trial(p),p.related||!p.pos?'岗位情景面试':'模拟面试')+(areas[p.id]?link('/ai?view=career&role='+areas[p.id],'能力自测'):'')+(p.pos?link('/position/'+p.pos,p.related?(p.id==='llm-support'?'拓展题 · 模型部署':'拓展题 · 大数据工程师'):'岗位题单')+link('/roadmap/'+p.pos,p.related?'拓展刷题计划':'岗位刷题计划'):'')+(p.lab?link("/learn?lab="+p.lab,"岗位专属模拟练习","learn-action"):'')+'</div>'+(p.related?'<p class="learn-intro">现有题库关联相近技术方向，尚非独立岗位题库。</p>':!p.pos?'<p class="learn-intro">该岗位专用题库待建设，先通过岗位模拟练习和关联教程掌握方法。</p>':'')+'</div>'+
      '<div class="learn-sources"><b>招聘样本依据</b><p>检索日期：'+date+'。根据 BOSS 直聘公开索引的岗位描述归纳技能，不是实时招聘列表或全市场统计；学习顺序及项目为本站原创建议。职业要求因公司与资历而异。</p><div>'+p.sources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>').join("")+'</div></div>'+
      '<div class="learn-stages">'+p.stages.map(([name,desc,lessons,task],i)=>'<article class="learn-stage"><div class="learn-stage-number">0'+(i+1)+'</div><div class="learn-stage-main"><h3>'+name+'</h3><p>'+desc+'</p><div class="learn-lesson-links">'+lessons.map(([label,slug])=>link("/docs/"+slug,label+" "+icon("chevronRight"))).join("")+'</div><div class="learn-outcome"><b>验收项目</b><p>'+task+'</p><label><input type="checkbox" data-learn-stage="'+p.id+':'+i+'" '+(d.done.includes(p.id+":"+i)?"checked":"")+'/> 我已完成本阶段（自我记录）</label></div></div></article>').join("")+'</div><p class="learn-status" role="status" id="learn-stage-status"></p>';
  }
  function labCards() {
    const done=read().labs;
    return '<div class="learn-lab-grid">'+labs.map(l=>'<a class="learn-lab-link" href="/learn?lab='+l.id+'"><span class="learn-chip">'+l.tag+'</span><b>'+l.name+'</b><small>'+ (done.includes(l.id)?"已完成 · 可重练":"模拟情景 · 证据判断")+'</small>'+icon("chevronRight")+'</a>').join("")+'</div>';
  }
  function labView(l) {
    return '<article class="learn-lab"><div class="learn-card-top"><span class="learn-chip">'+l.tag+' · 模拟</span><a href="/learn?section=practice">全部情景</a></div><h3>'+l.name+'</h3><p>'+l.prompt+'</p><pre>'+esc(l.evidence)+'</pre><fieldset><legend>你会怎样处理？</legend>'+l.options.map((opt,i)=>'<button class="learn-choice" type="button" data-answer="'+i+'">'+(i+1)+'. '+opt+'</button>').join("")+'</fieldset><p class="learn-lab-result" id="learn-lab-result" role="status">请选择一个判断。此练习仅使用模拟数据，不执行任何命令。</p><div class="learn-actions">'+link(l.href,"阅读关联教程")+link("/questions?quality=curated","更多实战题")+'</div></article>';
  }
  // The public learning shell stays light for guests. Signed-in visits load
  // the existing authenticated sync stack after render, without seeding the bank.
  let loading,again;
  function signed(){
    try{return !!(localStorage.getItem("acc_token")&&JSON.parse(localStorage.getItem("acc_user"))?.id)}
    catch(_){return false}
  }
  function syncHint(){
    if(!signed())return '<a href="/account">登录后自动同步</a>';
    const msg=window.Account?.learningStatus()||(navigator.onLine?"准备同步…":"离线，联网后自动同步");
    return '<a href="/account">账号同步</a> · <span data-learning-status role="status">'+esc(msg)+'</span>';
  }
  async function startSync(){
    if(!signed()||!window.__ITI_PUBLIC_LIGHT_SHELL__||window.App||loading)return;
    if(window.Account){Account.autoSyncIfDue();return}
    clearTimeout(again);
    const load=(n,p)=>U.loadScript(n,p);
    loading=true;
    try{
      await Promise.all([
        load("Dexie","/vendor/dexie.min.js").then(()=>load("DB","/js/db.js")).then(()=>load("LearningData","/js/learning-data.js")),
        load("Roadmap","/js/roadmap.js"),load("createLearningSync","/js/learning-sync.js")
      ]);
      if(!signed()||window.App)return;
      const account=await load("Account","/js/account.js");
      await account.autoSyncIfDue();
    }catch(_){
      for(const n of document.querySelectorAll("[data-learning-status]"))
        n.textContent=navigator.onLine?"暂未同步，稍后自动重试":"离线，联网后自动同步";
      again=setTimeout(startSync,15000);
    }finally{loading=false}
  }
  if(typeof window.addEventListener==="function"){
    window.addEventListener("online",()=>{if(!window.Account&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))startSync()});
    window.addEventListener("storage",e=>{
      if(!window.Account&&(e.key==="acc_token"||e.key===null)&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))location.reload();
    });
    // A returning learner may only visit the homepage. Fetch after the first
    // paint so pending offline edits are also delivered on that visit.
    if(window.__itiFastHubRoute?.page==="portal"&&signed()){
      const resume=()=>{if(document.getElementById("learn-daily")&&!window.Account)startSync()};
      if(window.requestIdleCallback)window.requestIdleCallback(resume,{timeout:2500});
      else setTimeout(resume,1200);
    }
    window.addEventListener("iti:practice-merged",()=>{
      refresh();
      const d=read(),goal=focusRole();
      for(const box of $$("[data-learn-stage]"))box.checked=d.done.includes(box.dataset.learnStage);
      const btn=$("#set-focus"),role=btn?.dataset.focus;
      if(btn&&role){
        const on=goal?.id===role;
        btn.setAttribute("aria-pressed",String(on));
        btn.textContent=on?"取消学习目标":"设为学习目标";
      }
      const root=$("#journey");
      if(root?.isConnected&&root.cloudRefresh)root.cloudRefresh();
    });
  }

  function mount(query={}) {
    if(signed())setTimeout(startSync,0);
    if(["workshop","projects","sprint","report"].includes(query.section)){
      document.title="实战与冲刺 · IT智汇";
      setMain('<div id="hub-content" class="learn-center"><div id="journey" aria-live="polite">正在载入练习…</div></div>');
      const node=$("#journey");
      async function start(){
        try{
          const api=await U.loadScript("ITIDrills","/js/drills.js");
          if(node.isConnected)api.mount(node,query);
        }catch(_){
          if(node.isConnected){node.innerHTML='<p>暂时打不开练习，请检查网络。</p><button class="btn">重新加载</button> <a href="/learn">回到岗位路线</a>';node.querySelector("button").onclick=start}
        }
      }
      start();return;
    }
    const p=paths.find(x=>x.id===query.role), l=labs.find(x=>x.id===query.lab);
    document.title=(p?p.name+" · 学习路线":l?l.name+" · 模拟练习":"IT学习 · 岗位成长路线")+" · IT智汇";
    setMain('<div id="hub-content" class="learn-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<a href="/learn">IT 学习</a></nav><header class="learn-hero"><span class="learn-chip">岗位能力路线 · 从学到会</span><h1>从真实岗位要求出发，学会实际工作</h1><p>'+syncHint()+'</p><p>选择目标岗位，循序渐进学习知识、完成项目、练习面试。</p><div class="learn-actions">'+link("/learn","选择岗位","learn-action")+link("/docs/it-foundation","零基础入门")+link("/docs","全部技术教程")+'</div><div class="wj-short"><a href="/learn?section=workshop">故障演练</a><a href="/learn?section=projects">AI 项目实操</a><a href="/learn?section=sprint">面试冲刺</a><a href="/learn?section=report">练习报告</a></div></header>'+
      '<div class="learn-card learn-compact" id="learn-progress">'+progressHtml(false,true)+'</div><section id="learn-routes">'+section("岗位学习路线","岗位题库","/position")+(p?roleView(p):'<p class="learn-intro">九大岗位方向。技能来自招聘样本，路线和验收任务由本站整理；不是对学历或录用结果的承诺。</p>'+routeCards())+'</section>'+
      '<section id="learn-practice">'+section("实战情景练习","精选实战题","/questions?quality=curated")+'<p class="learn-intro">根据模拟现场证据选择合理操作，得到解释与关联教程。真实系统实践须在自己的测试环境进行。</p>'+(l?labView(l):labCards())+'</section>'+
      '<section>'+section("更多学习资源","全部技术教程","/docs")+listLinks()+'</section></div>');
    if(p){
      const btn=$("#set-focus");btn.dataset.focus=p.id;
      btn.onclick=()=>{
        const on=btn.getAttribute("aria-pressed")==="true";
        try{
          localStorage.setItem(focusKey,JSON.stringify({id:on?"":p.id,at:Date.now()}));window.Account?.learningChanged();
          btn.textContent=on?"设为学习目标":"取消学习目标";btn.setAttribute("aria-pressed",String(!on));
          $("#focus-msg").textContent=on?"已取消学习目标":"首页任务和今日题单已按岗位调整，原计划保留";
          refresh();
        }catch(_){$("#focus-msg").textContent="本机无法保存，仍可继续学习。";}
      };
      audition(p,query);
    }
    $$("[data-learn-stage]").forEach(box=>box.onchange=()=>{
      const d=read(), key=box.dataset.learnStage;
      d.done=d.done.filter(x=>x!==key); if(box.checked)d.done.push(key);
      const ok=save(d); if(!ok)box.checked=!box.checked;
      if(ok&&focusRole()?.id===p.id)try{localStorage.setItem(focusKey,JSON.stringify({id:p.id,at:Date.now()}));}catch(_){}
      $("#learn-stage-status").textContent=ok?"进度已保存":"本机存储不可用，进度未保存。";
      $("#learn-progress").innerHTML=progressHtml(false,true); refresh();
    });
    $$("[data-answer]").forEach(btn=>btn.onclick=()=>{
      const correct=Number(btn.dataset.answer)===l.answer;
      $$("[data-answer]").forEach(b=>b.classList.remove("learn-wrong","learn-right"));
      btn.classList.add(correct?"learn-right":"learn-wrong");
      const out=$("#learn-lab-result"); out.className="learn-lab-result "+(correct?"learn-right":"learn-wrong");
      if(correct) {const d=read(); if(!d.labs.includes(l.id))d.labs.push(l.id); const ok=save(d); out.textContent="判断合理。"+l.explain+(ok?" 已记录本机完成进度。":" 本机记录保存失败。"); $("#learn-progress").innerHTML=progressHtml(false,true);refresh();}
      else {out.textContent="这个操作缺少证据或可能带来风险。再看一下模拟检查结果，重新判断。";}
    });
    refresh();
    if(l || query.section==="practice") requestAnimationFrame(()=>$("#learn-practice")?.scrollIntoView({block:"start"}));
    else if(p) requestAnimationFrame(()=>{
      const target=query.section==="audition"?$("#try-role"):/^[012]$/.test(query.stage)?document.querySelectorAll(".learn-stage")[Number(query.stage)]:null;
      (target||$("#learn-routes"))?.scrollIntoView({block:"start"});
    });
  }
  return { aiCourse, nextStudy, startSync, syncHint, routes:paths, labIds:labs.map(l=>l.id), focusRole, resumePath, daily, homePanels, updates, mountUpdates, bindUpdateTheme, refresh, mount, studyPanel };
})();

;/* ===== << js/learn-hub.js ===== */

;/* ===== >> js/hub.js ===== */
/* IT智汇：总入口和本地工具。只读已发布的面试数据，不保存工具输入。 */
window.Hub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const extraTools=["log-redact","timeline","vram","capacity","cron"];
  const catalog = [
    {id:"log-redact",title:"日志脱敏",description:"遮盖账号、地址、令牌和自定义内容",group:"文本处理",icon:"shield",keys:"日志脱敏 隐私 打码 掩码 打星 敏感信息 数据脱敏 密码隐藏 过滤密钥"},
    {id:"timeline",title:"多日志时间线",description:"合并多份日志，按时间查异常、写复盘",group:"日志分析",icon:"clock",keys:"故障复盘 工单 事故报告 日志合并 日志分析 排查日志 Linux 日志时间线"},
    {id:"vram",title:"大模型显存估算",description:"估算模型权重、KV 缓存与推理余量",group:"AI",icon:"layers",keys:"推理 部署模型 量化 GPU 显存计算 显存估算 显存不足 显存占用 参数量 大模型部署 显存需求"},
    {id:"capacity",title:"容量与带宽规划",description:"算磁盘还能用多久，估算备份带宽",group:"运维",icon:"layers",keys:"容量规划 磁盘空间 服务器容量 日志增长 备份多久 带宽计算 硬盘"},
    {id:"cron",title:"Cron 表达式",description:"解释五段式定时任务，预览执行时间",group:"开发",icon:"clock",keys:"定时任务 计划任务 cron表达式 crontab 调度"},
    { id: "ai-selector", title: "AI 工具选型助手", description: "按任务、费用和隐私筛选 AI 工具", group: "AI 工具", icon: "filter", keys: "AI选型 AI工具推荐 选AI 大模型对比 写代码 PPT 视频生成 本地部署 知识库 Copilot Qoder Kimi ChatGPT 即梦 Ollama Dify" },
    {id:"software",title:"软件收藏",description:"按用途浏览软件，查看版本和下载来源",group:"软件分类",icon:"bookmark",keys:"软件库",collection:"按用途浏览"},
    {id:"lenomusic",title:"LenoMusic",description:"导入歌单、查看歌词，整理音乐库",group:"音乐与音频",icon:"play",keys:"听歌 歌曲 音乐播放器 音乐下载 歌词 音频 cheng8214",collection:"音乐与音频 · 第三方"},
    {id:"cleanaway",win:"0.5.0 预览",title:"净卸",description:"卸载 Windows 软件，核对并清理残留",group:"电脑维护",icon:"download",keys:"jingxie"},
    { id: "qingjian", win:"1.6.1 公测", title: "清鉴", description: "Windows 便携版 · 查占用、卡顿与启动项", group: "电脑维护", icon: "shield", keys: "Windows 磁盘 C盘 木马 病毒 安全 空间清理 电脑清理 电脑体检 清理优化 小米 挖矿 Defender 启动项 维护报告 图文手册" },
    { id: "html-runner", title: "HTML 在线运行", description: "HTML / CSS / JS 编辑与安全预览，支持控制台与导出", group: "开发工具", icon: "&lt;/&gt;", keys: "HTML 在线运行 HTML在线运行 HTML编辑器 网页在线运行 编辑器 代码预览 网页前端 CSS JavaScript CodePen JSFiddle playground" },
    { id: "screen-recorder", title: "在线录屏", description: "电脑录屏、试录声音、裁剪片段", group: "创作者工具", icon: "monitor", keys: "录屏 在线录屏 屏幕录制 录制电脑 录屏软件 录像 屏幕 窗口 标签页 系统声音 麦克风 教程 WebM MP4 screen recorder" },
    { id: "video-ratio", title: "视频比例转换", description: "横屏改竖屏，预览补边和字幕位置", group: "创作者工具", icon: "monitor", keys: "视频比例转换 视频尺寸 横屏 竖屏 9:16 16:9 抖音 视频号 快手 小红书 B站 YouTube 裁切 补边 安全区域" },
    { id: "prompt-generator", title: "AI 提示词生成器", description: "选择模板，填写资料，复制到常用 AI", group: "AI 工具", icon: "sparkles", keys: "AI Prompt 提示词 提示语 生成器 模板 角色 大模型 prompt generator 企业级 RAG" },
    { id: "config-diff", title: "配置文件对比", description: "对照变更、检查风险、导出差异", group: "开发工具", icon: "layers", keys: "配置比较 文本对比 代码差异 文件 diff 比较 YAML nginx conf JSON INI patch" },
    { id: "network-toolbox", title: "网络工具箱", description: "定位网络异常、解析 HAR、出诊断报告", group: "网络运维", icon: "link", keys: "IP IPv4 IPv6 CIDR 子网划分 规划 掩码 广播 范围 地址转换 进制 TCP UDP 常用端口 网络单位 Mbps MiB/s 网速 运维 带宽 打不开 网络慢 加载耗时 故障 日志 命令 Ping nslookup DNS ipconfig HTTP TLS VLSM MTR MTU MSS BDP curl 证书 路由 工作台" },
    { id: "json", title: "JSON 格式化", description: "格式化、压缩与语法校验", group: "开发工具", icon: "{}", keys: "校验 美化" },
    { id: "timestamp", title: "时间戳转换", description: "Unix 时间戳与日期互转", group: "开发工具", icon: "clock", keys: "timestamp 时间 秒 毫秒" },
    { id: "base64", title: "Base64 编解码", description: "UTF-8 文本与 Base64 互转", group: "开发工具", icon: "layers", keys: "编码 解码" },
    { id: "url", title: "URL 编解码", description: "网址参数编码与解码", group: "开发工具", icon: "link", keys: "链接 百分号" },
    { id: "text", title: "字数统计", description: "字符、汉字、行数与字节数", group: "文本处理", icon: "fileText", keys: "文本 长度 统计" }
  ];

  const groups=[
    ["网络与诊断","network-toolbox"],
    ["AI 与办公","prompt-generator","ai-selector","vram","text"],
    ["录屏与视频","screen-recorder","video-ratio"],
    ["开发与数据","html-runner","json","timestamp","base64","url"],
    ["运维与日志","config-diff","timeline","log-redact","capacity","cron"],
    ["电脑与系统","qingjian","cleanaway"],
    ["软件收藏","software","lenomusic"]
  ];
  for(const item of catalog){
    item.keys+=" "+item.group;
    item.group=groups.find(([, ...ids])=>ids.includes(item.id))[0];
  }
  const featured = [
    ["prompt-generator","AI 提示词生成器","写作、办公、面试与排障"],
    ["network-toolbox","网络工具箱","排查故障、算网段、查端口"],
    ["config-diff","配置文件对比","定位两份配置的差异"],
    ["html-runner","HTML 在线运行","粘贴代码，预览网页"]
  ].map(([id,title,description])=>({...catalog.find(t=>t.id===id),title,description}));
  function updateFeaturedBadges() {
    const nodes=document.querySelectorAll(".featured-tools [data-tool-debut]");
    clearTimeout(updateFeaturedBadges.timer);
    if(!nodes.length)return;
    let next=Infinity;
    const now=Date.now(), day=86400000;
    for(const el of nodes){
      const first=Date.parse(el.dataset.toolDebut+"T00:00:00+08:00"),end=first+7*day;
      el.hidden=!(now>=first && now<end);
      if(now<first)next=Math.min(next,first);else if(now<end)next=Math.min(next,end);
    }
    if(next<Infinity)updateFeaturedBadges.timer=setTimeout(updateFeaturedBadges,Math.min(next-now+50,2147483647));
  }
  // Dedicated capture never runs in the hub. Warm at most three small public
  // resources without evaluating them. Only the tools directory may warm on
  // card visibility, never the homepage / learning / interview or a hidden tab.
  if (!window.__itiRecorderIntentBound) {
    window.__itiRecorderIntentBound = true;
    let warmedVersion = "", observer, idleTimer;
    const recorderLink = e => {
      const a=e.target.closest?.('a[href^="/tools/screen-recorder"]');
      return a && /^\/tools\/screen-recorder\/?(?:[?#]|$)/.test(a.getAttribute("href")) ? a : null;
    };
    function warmRecorder(automatic) {
      const conn=navigator.connection;
      if (!navigator.onLine || conn?.saveData || document.hidden ||
        (automatic && /^(slow-2g|2g)$/.test(conn?.effectiveType||""))) return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v)||warmedVersion===v) return;
      warmedVersion=v;const query="?v="+encodeURIComponent(v);
      Promise.allSettled(["/tools/screen-recorder","/css/recorder-runtime.css","/js/recorder-runtime.js"].map(async p=>{
        const result=await fetch(p==="/tools/screen-recorder"?p+query:(window.itiAsset?window.itiAsset(p):p+query),{credentials:"same-origin", cache:"default", priority:automatic?"low":"auto"});
        if(!result.ok)throw Error("unavailable");
        await result.arrayBuffer();
      })).then(results=>{if(results.some(r=>r.status==="rejected") && warmedVersion===v)warmedVersion="";});
    }
    const isInDirectory=a=>a?.isConnected && location.pathname.replace(/\/$/,"")==="/tools" &&
      a.closest("#hub-content")?.querySelector(".hub-find") && !document.hidden;
    window.__itiObserveRecorderCard = function(a) {
      observer?.disconnect();clearTimeout(idleTimer);
      if (!isInDirectory(a)||!window.IntersectionObserver||navigator.connection?.saveData) return;
      observer=new IntersectionObserver(entries=>{
        const visible=entries.some(item=>item.target===a&&item.isIntersecting);
        clearTimeout(idleTimer);
        if(visible)idleTimer=setTimeout(()=>{
          const run=()=>{
            const box=a.getBoundingClientRect();
            if(isInDirectory(a) && box.height>0 && box.bottom>0 && box.top<innerHeight)warmRecorder(true);
          };
          if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1100});else run();
        },350);
      });
      observer.observe(a);
    };
    for (const name of ["pointerover","focusin","touchstart"]) document.addEventListener(name,e=>{
      if(e.isTrusted && recorderLink(e))warmRecorder(false);
    },{passive:true});
    document.addEventListener("click", e=>{
      const a=recorderLink(e);
      if (!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v))return;
      e.preventDefault();
      const url="/tools/screen-recorder?v="+encodeURIComponent(v);
      if(window.App?.go)window.App.go(url);else location.assign(url);
    });
  }

  function nav() {
    return `<nav class="hub-nav" aria-label="主导航">
      <a href="/" data-nav="portal">首页</a>
      <a href="/learn" data-nav="learn">IT 学习</a>
      <a href="/ai" data-nav="ai">AI 学习</a>
      <a href="/interview" data-nav="interview">IT 面试</a>
      <a href="/tools" data-nav="tools">IT 工具</a>
      <a href="/?view=study" data-nav="study">我的学习</a>
    </nav>`;
  }

  const badge = (t,staticMode=false) => `<span aria-hidden="true" class="hub-icon hub-${t.id}">${t.id === "qingjian" && !staticMode ? '<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" alt="">' : (icon(t.icon) || t.icon)}</span>`;
  const isLocalDetail = id => extraTools.includes(id)||["config-diff","network-toolbox","prompt-generator","ai-selector"].includes(id);
  const ownLabel = t => isLocalDetail(t.id) ? '<small class="iti-origin-self"><i aria-hidden="true">‹/›</i>自研</small>' : "";
  const newLabel = t => {
    const d=window.ITI_RELEASE?.homeToolDebuts?.[t.id];
    return /^\d{4}-\d{2}-\d{2}$/.test(d||"") ? `<small class="tool-new" data-tool-debut="${d}" aria-label="最近七天新增" hidden>NEW</small>` : "";
  };
  const toolLinks = (tools,staticMode=false,isFeatured=false) => tools.map(t =>
    `<a class="hub-tool" href="/tools/${t.id}">${badge(t,staticMode)}
      <span><b>${t.title}${isFeatured ? newLabel(t) : ""}${ownLabel(t)}${t.collection ? `<small>${t.collection}</small>` : ""}${t.win ? `<small>${t.win}下载</small>` : ""}</b>
      <span>${t.description}</span></span>${icon("chevronRight")}</a>`).join("");
  const heading = (title, more, path) => `<div class="hub-heading"><h2>${title}</h2>
    <a href="${path}">${more}${icon("chevronRight")}</a></div>`;
  // Names and task synonyms are small, public metadata. No tool module or bank is loaded here.
  const synonyms={
    "network-toolbox":"网站打不开 网页打不开 网站打开慢 上不了网 断网 连不上 网络卡顿 网络不通 网页很慢 访问慢 子网掩码 网段计算 IP地址 子网规划 端口查询 查端口 端口连通性 443 日志解读 丢包 HAR 网络诊断 三网测速",
    "prompt-generator":"面试 模拟面试 面试练习 技术面试 学习计划 故障分析 排障提示词 写提示词",
    "screen-recorder":"区域录制 屏幕录像 录制视频 录制屏幕 电脑录屏 录声音",
    "video-ratio":"改成竖屏 横屏转竖屏 横转竖 视频裁剪 视频改比例 16:10",
    "text":"文字 字数 统计字数 多少字 计算字数 字节数",
    "timestamp":"时间转换 时间戳转日期 日期转时间戳", "json":"json格式化 json校验 json压缩",
    "config-diff":"配置对比 对比文件 对比文本 比较文件 差异对比", "qingjian":"电脑慢 清理C盘 C盘满 清理磁盘"
  };
  const norm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
  const netIssue=q=>/^(网站|网页|页面|站点|网址|网络|服务).*(进不去|访问不了|无法访问|不能访问|打不开|连不上|不通|很慢|太慢|加载慢|超时|一直转圈)$|^(?:tcp)?(?:端口)?\d{0,5}(?:端口)?(?:不通|没通|连不上|无法连接|连接失败|连接超时)$|^(?:dns|域名)(?:解析)?(?:异常|失败|不通|超时|错误|不了)$|^(?:nginx)?(?:502|504)(?:错误)?$/.test(q);
  // Only allow fixed routes. Never pass user text, hosts or pasted logs into a URL.
  // Index public titles only. Keep the template bodies out of the startup bundles.
  const promptTitles=new Map(([["服务器性能故障分析","linux-performance"],["应用日志故障定位","log-diagnosis"],["上线前检查与回滚预案","release-check"],["代码审查与改进","code-review"],["功能拆解与实现方案","feature-plan"],["API 接口设计","api-design"],["功能测试用例设计","test-cases"],["API 测试与边界","api-test"],["版本回归验收","regression"],["网络连通性分层分析","network-check"],["HTTPS 证书与配置核查","tls-check"],["安全告警初步研判","security-triage"],["慢 SQL 分析","slow-query"],["备份恢复演练方案","backup-restore"],["数据库变更风险评审","schema-change"],["零基础技术学习计划","beginner-roadmap"],["结构化模拟面试","mock-interview"],["技术概念通俗讲解","explain-topic"],["RAG 证据式问答","rag-grounded"],["结构化 JSON 提取","json-output"],["Agent 工具权限与方案评审","agent-boundary"],["事件复盘与技术报告","incident-report"],["项目实施计划","project-plan"],["技术文档与操作手册","technical-doc"],["通用问答","general"],["方案比较","compare"],["通俗讲解","plain"],["改写与润色","rewrite"],["摘要与行动清单","summary"],["翻译与校对","translate"],["客户回复","reply"],["工单整理与交接","ticket"],["故障复盘","postmortem"],["两难选择","decision"],["商品对比","shopping"],["短途行程","travel"],["一周安排","week"],["搬家清单","move"],["活动策划","event"],["会议纪要","minutes"],["写邮件","email"],["工作周报","weekly"],["工作月报","monthly"],["通知公告","notice"],["PPT 大纲","slides"],["简历优化","resume"],["岗位匹配分析","fit"],["面试自我介绍","introduce"],["项目经历梳理","star"],["薪资沟通","salary"],["面试复盘","review"],["短视频脚本","short"],["公众号文章","wechat"],["小红书笔记","xiaohongshu"],["标题与封面文案","headline"],["系列选题规划","series"],["口播稿改写","voice"],["活动海报","poster"],["商品展示图","product"],["视频封面","cover"],["环境场景设计","scene"],["原创角色设定","character"],["知识配图","illustration"],["分镜表","shots"],["运镜设计","camera"],["图片转视频","imagevideo"],["微短剧情节","drama"],["字幕断句","subtitle"],["剪辑方案","editplan"],["Excel 公式","excel"],["数据清洗","clean"],["趋势分析","trend"],["报表设计","dashboard"],["数据透视表","pivot"],["反馈归类","feedback"],["零基础第一课","lesson"],["模拟考试","quiz"],["错题分析","mistakes"],["记忆卡片","flashcard"],["阅读笔记","reading"],["动手实操","practice"]]).map(([title,id])=>[norm(title),[null,"prompt-generator",id,title]]));
  const tasks=[
    [/卸载|卸不干净|卸不掉|软件残留|残留清理|清理残留/,"cleanaway","","净卸 · 软件卸载与残留检查"],
    [/^(写|改|修改|个人|求职)?简历(怎么写|诊断|检查)?$/,"prompt-generator","resume","简历优化"],
    [/^(岗位匹配|jd|招聘要求|职位匹配|人岗匹配)$/,"prompt-generator","fit","岗位匹配分析"],
    [/^(项目经历|项目复盘|项目经验|项目介绍|根据简历提问)$/,"prompt-generator","star","项目经历梳理"],
    [/^(薪资|谈薪|谈工资|薪酬|薪资谈判)$/,"prompt-generator","salary","薪资沟通"],
    [/^excel$/,"prompt-generator","excel","Excel 公式"],
    [/^(磁盘满了?|磁盘空间满了?|磁盘100%|磁盘空间100%|磁盘空间不足|diskfull)$/,"capacity","","估算磁盘剩余时间"],
    [/^(网关超时|网关错误|gatewaytimeout)$/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析"],
    [/慢sql|sql.*慢|慢查询/,"prompt-generator","slow-query","慢 SQL 分析"],
    [/服务器.*磁盘.*满|磁盘.*快满|日志.*存几天|磁盘告警|磁盘已满/,"capacity","","估算磁盘剩余时间"],
    [/合并.*日志|日志.*排序|按时间.*日志/,"timeline","","合并日志并按时间排序"],
    [/隐藏.*手机|手机.*打码/,"log-redact","","日志脱敏"],
    [/对比.*文件|比较.*文件/,"config-diff","","对比文本文件"],
    [/显卡.*模型|显存.*模型/,"vram","","大模型显存估算"],
    [/每天凌晨|每天早上|定时执行/,"cron","","Cron 表达式"],
    [/工单整理|整理工单|工单交接|交接工单|工单交班/,"prompt-generator","ticket","工单整理与交接"],
    [/客户回复|回复客户/,"prompt-generator","reply","客户回复"],
    [/故障复盘|事故复盘/,"prompt-generator","postmortem","故障复盘","/tools/timeline","合并多份日志"],
    [/周报/,"prompt-generator","weekly","写周报"],
    [/月报/,"prompt-generator","monthly","写月报"],
    [/会议纪要|会议记录|会议总结|huiyijiyao/,"prompt-generator","minutes","会议纪要"],
    [/邮件|写信/,"prompt-generator","email","撰写邮件"],
    [/学习计划|学习安排/,"prompt-generator","beginner-roadmap","制定学习计划"],
    [/简历.*(优化|修改)|优化简历/,"prompt-generator","resume","简历优化"],
    [/自我介绍/,"prompt-generator","introduce","面试自我介绍"],
    [/短视频脚本|视频号脚本/,"prompt-generator","short","短视频脚本"],
    [/比较方案|对比方案|方案对比/,"prompt-generator","compare","方案比较"],
    [/写.*总结|生成.*总结|总结.*故障/,"prompt-generator","summary","摘要与行动清单"],
    [/网页.*打不开|网站.*打不开|上不了网|无法上网|wangzhandabukai/,"network-toolbox","guide","网站打不开"],
    [/^(视频转竖屏|竖屏视频|视频改竖屏|转竖屏|横屏转竖屏|横转竖)$/,"video-ratio","9:16","转为 9:16 竖屏"],
    [/^(视频转横屏|转横屏|竖屏转横屏|竖转横)$/,"video-ratio","16:9","转为 16:9 横屏"],
    [/电脑空间不够|磁盘空间不足|空间不够|系统盘满/,"qingjian","","清鉴 · Windows 维护"],
    [/^录屏$|录(制)?(电脑)?屏幕(视频)?$/,"screen-recorder","","在线录屏"],
    [/三网|多地测速|全国拨测|itdog/,"network-toolbox","carrier","全国三网拨测 · 第三方 ITDOG"],
    [/证书|ssl|tls/,"network-toolbox","proDiag&kind=tls","TLS 证书排查"],
    [/mtr|路由追踪|tracert|traceroute/,"network-toolbox","proDiag&kind=route","路由与 MTR 分析"],
    [/(?:端口|tcp|:\d{1,5}|^(?!50[24])\d{2,5}).*(不通|没通|失败|拒绝|连不上|超时|无法连接|连通性)/,"network-toolbox","proDiag&kind=port","端口连通性排查"],
    [/502|504|网关错误/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析","/learn?section=workshop&item=nginx","进入 Nginx 502 故障演练"],
    [/^har$|har分析|慢请求|请求瀑布/,"network-toolbox","proHar","HAR 慢请求分析"],
    [/dns解析失败|域名解析失败/,"network-toolbox","logs","DNS 日志解读"],
    [/网页慢|网站慢|网页很慢|访问慢/,"network-toolbox","guide","网页访问慢"],
    [/脱敏|隐藏密钥|去除敏感/,"log-redact","","日志脱敏"],
    [/配置.*(对比|比较|变更|差异|检查)|(对比|比较|检查).*配置|yaml检查/,"config-diff","","配置文件对比"],
    [/时间戳|北京时间|时区转换|unix时间/,"timestamp","","时间戳与北京时间"],
    [/^(?:b站|哔哩哔哩|bilibili)$/,"video-ratio","bili","B站横屏 · 16:9"],
    [/16:10|9:16|16:9|3:4|1:1/,"video-ratio","ratio","视频比例转换"],
    [/录.*(声音|音频|系统声|屏幕)|录屏.*(声|音|麦克风)|试录/,"screen-recorder","","在线录屏 · 录制声音"],
    [/c盘.*(红|满|清理|不足)|电脑.*卡|开机.*慢/,"qingjian","","清鉴 · Windows 维护"],
    [/模拟面试|^面试$|^面试模拟$/,"prompt-generator","mock-interview","模拟面试提示词","/mock","开始模拟面试"],
    [/通用|润色|改写|总结|翻译|方案比较|写作|客户回复|工单整理/,"prompt-generator","general","通用与工作提示词"]
  ];
  const alias={luping:"录屏",pingmuluzhi:"录屏",tishici:"提示词",aitishici:"提示词",rizhituomin:"日志脱敏",shijianchuo:"时间戳",shipinbili:"视频比例",shipinzhuanshuping:"视频转竖屏",peizhiduibi:"配置对比",wangluo:"网络",dingshirenwu:"定时任务",duankou:"端口",jianli:"简历优化",gongdan:"工单整理",wangluogongju:"网络工具",zishu:"字数",rizhi:"日志",tuomin:"脱敏",wangye:"网页",shipin:"视频",zhoubao:"周报",xieyoujian:"写邮件"};
  // Both search boxes use the same fixed destinations. Keep server storage
  // distinct from Windows cleanup, and preserve exact prompt titles.
  const phrases=[
    [/^(写|改|修改|优化)(一下|下)?(我的|个人)?简历$|^简历(要|应该)?(怎么|如何)(写|改|优化)$/,"简历"],
    [/^(岗位|职位|招聘)(要求|描述)(怎么|如何)?(对照|匹配|分析)$|^(对照|匹配)(岗位|职位|招聘)要求$/,"岗位匹配"],
    [/^(项目经验|项目经历)(怎么|如何)(写|说|讲|介绍|整理)$|^(写|整理|梳理)(项目经历|项目经验)$/,"项目经历"],
    [/^面试(后|没过|失败|结束后)?(怎么|如何)?复盘$|^复盘(一下)?面试$/,"面试复盘"],
    [/^面试(官)?(会|可能)?(怎么|如何)?追问(项目|简历)?$|^(项目|简历)(会)?(怎么|如何)被追问$/,"项目追问"],
    [/^(服务器|主机|linux)(的)?(磁盘|硬盘|存储)?(空间|容量)?(不够用?|不足|快满|满|已满)了?(怎么办)?$/,"服务器磁盘满"],
    [/^日志(中|里)?(含有?|有|出现|包含|带有?)?(手机(号|号码)?|电话号码|邮箱|个人信息|敏感信息)(怎么办|怎么处理)?$/,"日志脱敏"],
    [/^((美化|排版|格式化)(一下)?sql|sql(语句)?(美化|排版|格式化))$/,"sql格式化"],
    [/^(测试|验证)?(正则(表达式)?|regex)(匹配|测试|调试|验证)?$/,"正则"],
    [/^(yml|yaml)(转(换成|成|为)?json)?$/,"yaml转json"],
    [/^json转(换成|成|为)?ya?ml$/,"json转yaml"],
    [/^录(制)?(一?个|一?段)?(操作|演示|教学|教程|屏幕)视频$/,"录屏"],
    [/^(项目|产品|操作)?演示(视频)?(提纲|大纲|计划|步骤|脚本)$/,"录制演示"]
  ];
  const lookup=term=>{
    const q=norm(term);
    if(Object.hasOwn(alias,q))return alias[q];
    if(promptTitles.has(q))return q;
    const short=q.replace(/^(请问|请帮我|帮我|我想|我要|如何|怎么)/,"").replace(/[?。!]+$/,"");
    return phrases.find(([re])=>re.test(short))?.[1]||q;
  };
  const intent=term=>{
    const q=lookup(term);
    if(!q)return;
    const title=promptTitles.get(q);
    if(title)return title[2]==="postmortem"?[...title,"/tools/timeline","合并多份日志"]:title;
    return tasks.find(r=>r[0].test(q));
  };
  function portOf(raw){
    const q=String(raw).normalize("NFKC").toLowerCase();
    const stripped=q.replace(/\[[\da-f:.]+\]/g," ").replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g," ").replace(/\bipv[46]\b/g," ");
    if(/::|(?:[\da-f]+:){2}/.test(stripped))return 0;
    const hits=[...stripped.matchAll(/(?:^|[^\d.])(\d+)(?![\d.])/g)].map(m=>Number(m[1]));
    return hits.length===1&&hits[0]>0&&hits[0]<65536?hits[0]:0;
  }
  // Shared, public destinations only. Never append tool input to a link.
  const kits=[
    ["career","求职准备","简历、项目与面试追问","fileText"],
    ["incident","排查故障","分析、演练与复盘","link"],
    ["dev","开发测试","SQL、正则与数据转换","layers"],
    ["media","录制演示","试录、剪辑与发布","monitor"]
  ];
  function routes(term){
    const q=lookup(term),hit=intent(q),result=[];
    if(!q)return result;
    const add=(path,label)=>result.push([path,label]);
    const kit=i=>add("/tools?kit="+kits[i][0],kits[i][1]);
    const lab=(id,label)=>add("/learn?section=workshop&item="+id,label);
    if(/^(模拟面试|面试模拟|面试|mock)$/.test(q))add("/mock","开始模拟面试");
    else if(/^(面试题|题库|刷题)$/.test(q))add("/questions","浏览面试题库");
    else if(/^(jd|招聘要求)$/.test(q))add("/ai?view=career&tool=jd","分析 AI 岗位招聘要求");
    else if(/^(redis|redis超时|redis慢)$/.test(q))lab("redis","缓存延迟演练");
    else if(q==="mysql")lab("sql","慢 SQL 演练");
    else if(/^cpu.*(高|满|100%|飙升)/.test(q))lab("cpu","CPU 使用率突增演练");
    else if(/^(求职准备|简历诊断|根据简历提问|项目追问|求职|项目复盘)$/.test(q))kit(0);
    else if(/^(排查故障|排障|故障报告|故障复盘报告)$/.test(q))kit(1);
    else if(/^(sql格式化|格式化sql|sql|正则表达式|正则|regex|yaml|yaml转json|json转yaml|开发测试)$/.test(q)){
      const mode=/正则|regex/.test(q)?"regex":q==="json转yaml"?"json":q.includes("yaml")?"yaml":"sql";
      add("/tools?kit=dev&mode="+mode,({regex:"正则测试",yaml:"YAML 转 JSON",json:"JSON 转 YAML",sql:"SQL 格式化"})[mode]);
    }
    else if(/^(录制演示|项目演示)$/.test(q))kit(3);
    else if(/^视频压缩$/.test(q))add("/tools/video-ratio","仅支持调整比例，暂不支持指定压缩大小");
    else if(["resume","star","fit","review","introduce","salary"].includes(hit?.[2]))kit(0);
    const related=[
      [/502|504|网关错误|网关超时/,"nginx",763,"网关故障"],
      [/磁盘.*(满|100%|不足|告警)|diskfull/,"disk",375,"磁盘空间"],
      [/慢sql|sql.*慢|慢查询/,"sql",35,"慢 SQL"]
    ].find(([re])=>re.test(q));
    if(related&&["network-toolbox","capacity","qingjian","prompt-generator"].includes(hit?.[1])){
      const [,id,n,label]=related;
      lab(id,label+"演练");
      add("/tools?kit=incident&case="+id,"写故障复盘");
      add("/question/"+n,"练一道面试题");
      if(id==="disk"&&!/服务器|日志/.test(q))add("/tools/qingjian","Windows 电脑清理");
    }else if(!result.length&&hit?.[4])add(hit[4],hit[5]);
    return result;
  }
  const taskName=(t,q)=>intent(q)?.[1]===t.id?intent(q)[3]:t.title;
  const matches=(t,term)=>{
    const q=lookup(term),hit=intent(q);
    if(hit)return hit[1]===t.id;
    const parts=[t.id,t.title,t.description,t.keys,t.group,synonyms[t.id]].map(norm);
    return (t.id==="network-toolbox"&&netIssue(q))||parts.some(v=>v.includes(q))||
      (/\s/.test(term.trim())&&term.trim().split(/\s+/).every(k=>parts.some(v=>v.includes(norm(k)))));
  };
  const toolURL=(t,q)=>{
    const term=lookup(q),hit=intent(q);
    let pane=hit?.[1]===t.id?hit[2]:"";
    if(pane==="ratio")pane=term.match(/16:10|9:16|16:9|3:4|1:1/)[0];
    if(pane==="general"&&!promptTitles.has(term))pane=/客户|工单/.test(term)?"reply":/翻译/.test(term)?"translate":/润色|改写/.test(term)?"rewrite":/总结/.test(term)?"summary":/比较/.test(term)?"compare":"general";
    if(pane.endsWith("kind=port")){
      const n=portOf(q);if(n>0&&n<65536)pane+="&port="+n;
    }
    if(t.id==="network-toolbox"&&!pane){
      if(/掩码|网段计算|^cidr$/.test(term))pane="addr";
      else if(netIssue(term)||/打不开|上不了网|断网|网站打开慢|不通|连不上/.test(term))pane="guide";
      else if(/端口|^443$/.test(term))pane="ports";
      else if(term==="vlsm")pane="proPlan";
    }
    if(!pane&&t.id==="prompt-generator"&&term.includes("面试"))pane="mock-interview";
    return "/tools/"+t.id+(pane?"?open="+pane:"");
  };

  function chromeMarkup(){return '<button class="icon-btn menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-controls="sidebar" hidden></button><a class="brand" href="/" aria-label="IT智汇首页"><span class="logo" aria-hidden="true">IT</span> IT智汇</a>'+nav()+'<div class="topbar-actions"><button class="icon-btn" id="theme-btn" type="button" aria-label="外观主题"></button></div>';}
  function rolesMarkup(roles){return roles.map(({label,pos,count,icon:ic})=>`<a href="/position/${pos.id}">${icon(ic)}<b>${esc(label)}</b><span>${count} 题</span></a>`).join("");}
  function homeMarkup(roles=[],staticMode=false) {
    return `<div id="hub-content"${staticMode?' data-iti-first="1"':''}>
      <header class="hub-home-title"><h1>学会一项技术，胜任一个岗位</h1><p>选岗位，跟着路线练实战，再用模拟面试检验所学。</p></header>
      <form id="hub-search" role="search" action="/questions">
        ${icon("search")}
        <input type="search" name="q" aria-label="搜岗位、教程、实验、面试题或工具" placeholder="搜岗位、教程、实验、面试题或工具" autocomplete="off" maxlength="100" required>
        <button type="submit">搜索</button>
        <div id="hub-results" hidden></div>
      </form>
      <div class="hub-entries hub-three">
        <a class="hub-entry hub-learn" href="/learn"><h2>IT 学习</h2>
          <p>招聘导向的岗位路线与实战练习</p><span>按岗位学习${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-aistudy" data-ai-home-entry href="/ai"><h2>AI 学习</h2>
          <p>入门短课、互动实验与实战</p><span>从零学 AI${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-interview" href="/interview"><h2>IT 面试</h2>
          <p>岗位题单、刷题练习与模拟面试</p><span>准备面试${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-tools-entry" href="/tools"><h2>IT 工具</h2>
          <p>网络排查、代码预览与录屏</p><span>打开工具箱${icon("chevronRight")}</span></a>
      </div>
      ${staticMode?'<!-- ITI_STATIC_REST_STYLE -->':''}${LearningHub.homePanels(staticMode)}
      <section>${heading("岗位学习路线", "全部学习路线", "/learn")}
        <div class="learn-home-paths">${[
          ["devops","layers","运维 / DevOps"],["java","database","Java 后端"],["frontend","monitor","Web 前端"],
          ["ai","sparkles","AI 大模型应用"],["dba","database","数据库 / DBA"],["testing","check","测试开发"],
          ["llm-support","sparkles","大模型技术支持"],["bigdata-support","layers","大数据技术支持"],["ai-annotation","check","AI 数据标注"]
        ].map(([id,ic,label])=>'<a href="/learn?role='+id+'">'+icon(ic)+label+icon("chevronRight")+'</a>').join("")}</div>
      </section>
      <details id="hub-positions"${roles.length?"":" hidden"}><summary>按岗位直接练题</summary><a href="/position">全部岗位题单 →</a>
        <div class="hub-roles">${rolesMarkup(roles)}</div>
      </details>
      <section>${heading("特色工具", "全部工具", "/tools")}
        <div class="hub-tools featured-tools">${toolLinks(featured,staticMode,true)}</div>
      </section>
      ${LearningHub.updates()}
    </div>`;
  }
  function home(getRoles) {
    const first=$("#hub-content[data-iti-first]");
    if(first&&document.documentElement.classList.contains("iti-shell-home")){first.removeAttribute("data-iti-first");for(const node of first.querySelectorAll("[data-iti-icon]")){const mark=icon(node.dataset.itiIcon);if(mark)node.outerHTML=mark;}const image=$(".hub-qingjian",first);if(image)image.innerHTML='<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" loading="lazy" alt="">';}
    else setMain(homeMarkup((window.Services?.fuse||window.ITIHomeData)?getRoles():[]));
    updateFeaturedBadges();
    LearningHub.bindUpdateTheme();
    bindSearch();
    const lead=$("#hub-content .hub-home-title p");
    if(lead)lead.innerHTML='<span class="wj-short"><a href="/learn">选岗位</a><a href="/learn?section=sprint">面试冲刺</a><a href="/ai">从零学 AI</a><a href="/learn?section=workshop">排查故障</a></span>';

    refresh(getRoles);
  }

  // Only a user's explicit expansion may load the optional region module and its API.
  function visitEntry() {
    return `<details id="site-visits" class="card" style="margin-top:16px;padding:12px 16px;scroll-margin-top:calc(var(--topbar-h) + 12px)">
      <summary style="cursor:pointer;padding-block:8px;color:var(--text);line-height:1.6">
        <b>全站访问分布</b> <span data-map-action style="color:var(--sub)">· 查看地图</span>
      </summary>
      <div data-visit-body><p role="status" style="color:var(--sub)">地图仅在展开时加载。</p></div>
    </details>`;
  }

  function visitModule() {
    if (window.VisitRegions) return Promise.resolve(window.VisitRegions);
    if (!window.__itiVisitRegionRequest) {
      window.__itiVisitRegionRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = window.itiAsset?window.itiAsset("/js/visit-regions.js"):"/js/visit-regions.js?v=" + encodeURIComponent(window.PAGE_VER || "1");
        script.async = true;
        const finish = err => {
          clearTimeout(timer);
          script.remove();
          if (!err && window.VisitRegions) resolve(window.VisitRegions);
          else reject(err || new Error("地图模块未就绪"));
        };
        const timer = setTimeout(() => finish(new Error("地图模块加载超时")), 15000);
        script.onload = () => finish();
        script.onerror = () => finish(new Error("地图模块加载失败"));
        document.head.append(script);
      }).finally(() => { window.__itiVisitRegionRequest = null; });
    }
    return window.__itiVisitRegionRequest;
  }

  function bindVisitEntry() {
    const details = $("#site-visits");
    if (!details) return;
    const summary = $("summary", details), body = $("[data-visit-body]", details);
    const action = $("[data-map-action]", details);
    let loading = false;
    async function openMap() {
      if (!details.open || body.querySelector(".visit-regions") || loading) return;
      loading = true;
      body.innerHTML = '<p role="status" style="color:var(--sub)">正在加载全站访问地图…</p>';
      try {
        const module = await visitModule();
        if (details.isConnected && details.open) module.mount(body);
      } catch (_) {
        if (!details.isConnected) return;
        body.innerHTML = '<p role="status" style="color:var(--sub)">地图暂时无法加载。<button type="button" class="btn btn-sm" data-visit-retry>重试</button></p>';
        $("[data-visit-retry]", body).onclick = openMap;
      } finally { loading = false; }
    }
    details.addEventListener("toggle", () => {
      action.textContent = details.open ? "· 收起地图" : "· 查看地图";
      if (details.open) openMap();
    });
    // A click in recent updates explicitly requests the same map, without route reload or hash changes.
    $('a[href="#site-visits"]')?.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      details.open = true;
      summary.focus({ preventScroll: true });
      details.scrollIntoView({ block: "start" });
      openMap();
    });
  }

  function refresh(getRoles) {
    LearningHub.refresh();
    const section = $("#hub-positions");
    if (!section || (!window.Services?.fuse&&!window.ITIHomeData)) return;
    const roles = getRoles();
    section.hidden = !roles.length;
    const grid=$(".hub-roles",section),markup=rolesMarkup(roles);if(grid.innerHTML!==markup)grid.innerHTML=markup;
    const input = $("#hub-search input");
    if (input === document.activeElement) input.oninput();
  }

  function bindSearch() {
    const form = $("#hub-search"), input = $("input", form), box = $("#hub-results");
    let timer;
    const close = () => { clearTimeout(timer); box.hidden = true; };
    const row = (kind, href, label) => `<a href="${href}"><small>${kind}</small><span>${esc(label)}</span></a>`;
    let suggestionIndex=null,suggestionRequest=null;
    const actions=[
      ['动手实验 实验题 实操题','动手实验','/questions?lab=1'],
      ['片段还原 代码填空','片段还原','/questions?lab=code'],
      ['案例辨析 案例对比','案例辨析','/questions?lab=case'],
      ['面试实录 云运维面试实录 运维实录','云运维面试实录','/practice/interviews'],
      ['故障演练 企业故障 排查故障','故障演练','/learn?section=workshop'],
      ['冲刺 面试冲刺 明天面试 临时抱佛脚','面试冲刺','/learn?section=sprint'],
      ['项目实操 AI项目实战','AI 项目实操','/learn?section=projects'],
      ['能力报告 练习报告','练习报告','/learn?section=report'],
      ['AI选型 AI工具选型 AI工具推荐 选AI 大模型对比','AI 工具选型助手','/tools/ai-selector'],
      ['模拟面试 面试模拟 mock','模拟面试','/mock'],['刷题计划 备考计划','岗位刷题计划','/roadmap'],
      ['错题 复习','错题重练','/review'],['面试题库 题库','面试题库','/questions'],
      ['我的学习 进度','我的学习','/?view=study'],['学习 学习路线 岗位路线 IT学习','岗位学习路线','/learn'],
      ['教程 技术教程','技术教程','/docs'],['实战练习','实战练习','/learn?section=practice'],
      ['AI学习 AI入门 零基础AI','AI 入门','/ai'],['AI面试','AI 面试','/ai?view=interview'],
      ['AI就业指南 就业指南 职业发展 转行 转型','AI 就业指南','/ai?view=career'],
      ['招聘趋势 招聘数据','国内 AI 招聘趋势','/ai?view=career&tool=market'],
      ['JD 求职助手','分析招聘要求','/ai?view=career&tool=jd'],['AI实战','AI 项目实战','/ai?view=project'],
      ['实验室 AI实验室','AI 实验室','/ai?view=labs'],['工具 IT工具 工具箱','全部工具','/tools']
    ];
    const labs=[
      ['RAG 知识库 检索 文档问答','知识库检索与拒答','local-rag'],
      ['Agent 智能体 MCP 工具调用','智能体与工具调用','agent-mcp'],
      ['GPU 模型部署 显存 KV缓存','显存与缓存估算','llm-kv'],
      ['工单 大模型技术支持 API 429 排障','接口故障排查','support-diagnosis'],
      ['模型评测 准确率 召回率','评测指标','eval-metrics'],
      ['Docker 容器','新容器启动后无法访问应用','/learn?lab=docker'],
      ['Linux 磁盘','删除文件后磁盘仍满','/learn?lab=linux'],
      ['Kubernetes K8s Pod','Pod 一直等待','/learn?lab=k8s'],['SQL MySQL','订单查询突然变慢','/learn?lab=sql']
    ];
    const quick=[['rag','ai/mid/ai-rag','RAG 知识库问答'],['docker','devops/basic/devops-basic-1','容器与 Docker 基础'],['大模型技术支持','ai-support/basic/api-ticket','大模型 API 支持']];
    const exactAction=q=>actions.find(([aliases])=>aliases.split(' ').some(x=>norm(x)===norm(q)));
    let reading;
    const incidents=[
      [/nginx.*(502|报错)|^502$|网关错误/,'nginx','网关返回 502'],
      [/pod.*(pending|等待|调度失败)|k8s调度/,'pod','Pod 一直 Pending'],
      [/磁盘.*(满|空间不足)|磁盘告警|diskfull/,'disk','磁盘空间耗尽'],
      [/显存.*(不足|满|溢出)|gpuoom|cudaoutofmemory/,'gpu','显存不足'],
      [/cpu.*(高|满|飙升)/,'cpu','CPU 使用率突增'],
      [/内存.*(高|不足|泄漏|满)/,'memory','服务内存持续增长'],
      [/慢sql|sql.*慢|慢查询/,'sql','慢查询'],
      [/redis.*(慢|超时)/,'redis','缓存延迟'],
      [/接口.*限流|(?:api)?429/,'limit','API 限流'],
      [/rag.*(幻觉|答错|引用)/,'rag','知识库引用错误']
    ];
    const recentKey="iti_chosen_topics_v1";
    const topics=new Map([...actions.map(([,t,p])=>[p,t]),...incidents.map(([,id,t])=>["/learn?section=workshop&item="+id,t]),...LearningHub.routes.map(p=>["/learn?role="+p.id,p.name]),...catalog.map(t=>["/tools/"+t.id,t.title])]);
    function recent(){try{return JSON.parse(localStorage.getItem(recentKey)||"[]").filter(k=>topics.has(k)).slice(0,4)}catch(_){return []}}
    box.addEventListener("click",e=>{
      if(e.target.closest("[data-forget]")){try{localStorage.removeItem(recentKey)}catch(_){}close();input.focus();return}
      const url=e.target.closest("a")?.getAttribute("href");
      if(!url)return;
      const key=topics.has(url)?url:url.split("?")[0];
      if(topics.has(key))try{localStorage.setItem(recentKey,JSON.stringify([key,...recent().filter(x=>x!==key)].slice(0,4)))}catch(_){}
    });
    const directUtility=hit=>hit&&["capacity","log-redact","screen-recorder"].includes(hit[1]);
    function discovery(value){
      const q=norm(value),results=[],seen=new Set();
      function add(type,path,label){
        if(!seen.has(path)){results.push(row(type,path,label));seen.add(path);}
      }
      const direct=exactAction(value);
      const hit=intent(q),related=routes(value);
      if(directUtility(hit))add("工具",toolURL({id:hit[1]},value),hit[3]);
      const lead=hit?.[1]==="prompt-generator"&&hit[2]&&!/^(模拟面试|面试|面试模拟|jd|招聘要求|简历诊断|项目复盘|根据简历提问)$/.test(q);
      const template=()=>add("提示词",toolURL({id:"prompt-generator"},value),hit[3]);
      if(lead)template();
      for(const [path,label] of related)add("相关",path,label);
      if(!lead&&hit?.[1]==="prompt-generator"&&hit[2])template();
      for(const [pattern,id,label] of incidents)if(pattern.test(q))add("演练","/learn?section=workshop&item="+id,label);
      if(netIssue(q)){
        const logs=/dns|域名/.test(q);
        add("工具",toolURL({id:"network-toolbox"},value),logs?"解读域名解析结果":intent(q)?.[3]||"按现象排查网络故障");
      }
      if(direct)add('功能',direct[2],direct[1]);
      for(const p of LearningHub.routes.filter(p=>norm(p.name).includes(q)||norm(p.id)===q||p.skills.some(x=>norm(x)===q)).slice(0,2))
        add('路线','/learn?role='+p.id,p.name);
      const docs=window.ITIDocsCatalog?.dirs||window.DOCS?.dirs;
      for(const [tag,slug,title] of quick)if(tag===q)add('教程','/docs/'+slug,title);
      if(docs){
        const hits=[];
        for(const d of docs)for(const l of d.levels)for(const c of l.chapters){
          const title=norm(c.title);
          const score=title===q?4:title.startsWith(q)?3:title.includes(q)?2:c.terms?.some(x=>norm(x)===q)?1:0;
          if(score&&(c.hasBody||c.body))hits.push({score,path:'/docs/'+d.id+'/'+l.id+'/'+c.id,title:c.title});
        }
        for(const c of hits.sort((a,b)=>b.score-a.score).slice(0,3))add('教程',c.path,c.title);
      }
      for(const [keys,title,id] of labs.filter(([s])=>norm(s).includes(q)).slice(0,2))
        add('实战',id.startsWith('/')?id:'/ai?view=lab&experiment='+id,title);
      for(const [keys,title,url] of actions.filter(([s])=>norm(s).includes(q)).slice(0,2))add('功能',url,title);
      return results;
    }
    function suggestionsData(){
      if(suggestionIndex)return Promise.resolve(suggestionIndex);
      if(!suggestionRequest)suggestionRequest=Promise.all([U.loadScript("Fuse","/vendor/fuse.min.js"),U.loadScript("Search","/js/search.js"),U.loadScript("ITISuggestData","/js/docs/lazy-suggest.js")]).then(()=>{
        const data=window.ITISuggestData;suggestionIndex={positions:data.positions,questions:new Map(data.questions.map(q=>[q.id,q])),fuse:Search.lazy?Search.lazy(data.questions):Search.build(data.questions)};return suggestionIndex;
      }).finally(()=>{suggestionRequest=null;});
      return suggestionRequest;
    }
    function suggest(allowLoad=true) {
      const value = input.value.trim(), term = value.toLowerCase();
      if (!term) return close();
      const hit=intent(term);
      const list = discovery(value).concat(catalog.filter(t=>matches(t,term)&&!directUtility(hit)&&!(t.id==="prompt-generator"&&hit?.[2])&&!(t.id==="network-toolbox"&&netIssue(norm(term)))).sort((a,b)=>Number(b.id===term)-Number(a.id===term)).slice(0, 5)
        .map(t => row("工具", toolURL(t,term), taskName(t,term))));
      if(allowLoad&&!window.ITIDocsCatalog&&!window.DOCS?.dirs&&!reading){
        reading=U.loadScript("ITIDocsCatalog","/js/docs/lazy-catalog.js").then(()=>{
          if(input.isConnected&&input.value.trim()&&document.activeElement===input)suggest(false);
        }).catch(()=>{reading=null;});
      }
      if (window.Services?.fuse) {
        const positions = Services.positions.filter(p => !Services.isHiddenPosition(p) &&
          Services.posFullName(p).toLowerCase().includes(term)).slice(0, 2);
        for (const p of positions) list.push(row("岗位", "/position/" + p.id, Services.posFullName(p)));
        const published = new Map(Services.published().map(q => [q.id, q]));
        let count = 0;
        for (const [id] of Search.run(Services.fuse, value)) {
          const q = published.get(id);
          if (!q) continue;
          list.push(row("面试题", "/question/" + q.id, q.title));
          if (++count === 4) break;
        }
      }
      else if(suggestionIndex){
        for(const p of suggestionIndex.positions.filter(p=>p.name.toLowerCase().includes(term)).slice(0,2))list.push(row("岗位","/position/"+p.id,p.name));
        let count=0;for(const [id] of Search.run(suggestionIndex.fuse,value)){const q=suggestionIndex.questions.get(id);if(q)list.push(row("面试题","/question/"+q.id,q.title));if(q&&++count===4)break;}
      }else if(allowLoad&&window.__ITI_PUBLIC_LIGHT_SHELL__){
        list.push('<div role="status" class="muted" style="font-size:12px;padding:8px">正在准备公开题目与岗位建议；可直接进入完整搜索。</div>');
        suggestionsData().then(()=>{if(input.isConnected&&input.value.trim()===value&&document.activeElement===input)suggest(false);}).catch(()=>{if(input.isConnected&&input.value.trim()===value)suggest(false);});
      }
      list.push(row("题库", "/questions?q=" + encodeURIComponent(value), `搜索“${value}”的全部面试题`));
      box.innerHTML = list.join("");
      box.hidden = false;
    }
    input.oninput = input.onfocus = () => {
      close();
      if (input.value.trim()) timer = setTimeout(suggest, 150);
      else if(recent().length){
        box.innerHTML=recent().map(k=>row("最近",k,topics.get(k))).join("")+'<button type="button" class="btn btn-sm" data-forget>清除本机最近选择</button>';
        box.hidden=false;
      }
    };
    form.onfocusout = e => { if (!form.contains(e.relatedTarget)) close(); };
    form.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === "Escape") { input.focus(); close(); e.preventDefault(); }
      if (box.hidden || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const items = [input, ...$$("a,button", box)];
      items[(items.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      suggest(true);
      const results = $$("a", box);
      clearTimeout(timer);
      const value=input.value.trim(),q=norm(value);
      const direct=exactAction(value),tool=catalog.find(t=>norm(t.title)===q||t.id===q);
      const first=routes(q)[0];
      const hit=intent(q);
      if(directUtility(hit)&&results[0]?.getAttribute("href")===toolURL({id:hit[1]},value)){results[0].click();return;}
      if(first&&!promptTitles.has(q)&&!tool&&(!intent(q)?.[2]||/^(根据简历提问|简历诊断|项目复盘)$/.test(q))&&!direct&&results[0]?.getAttribute("href")===first[0]){results[0].click();return;}
      if(promptTitles.has(q)||intent(q)?.[1]==="prompt-generator"&&!direct&&results[0]?.getAttribute("href")===toolURL({id:"prompt-generator"},value)){
        const next=toolURL({id:"prompt-generator"},value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(direct||tool){
        const next=direct?direct[2]:toolURL(tool,value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(results.length>1){box.hidden=false;box.scrollTop=0;return;}
      if(!window.ITIDocsCatalog&&!window.DOCS?.dirs||(!window.Services?.fuse&&!suggestionIndex)){suggest();return;}
      results[0]?.click();
    };
  }

  let lastDirectory=null;
    const pinKey="iti_tool_pins_v1",recentKey="iti_tools_recent_v1";
  const validIds=(items)=>Array.isArray(items)?[...new Set(items.filter(id=>catalog.some(t=>t.id===id)))]:[];
  function readIds(k){try{return validIds(JSON.parse(localStorage.getItem(k)))}catch{return []}}
  function saveIds(k,a){try{localStorage.setItem(k,JSON.stringify(validIds(a)));if(k===pinKey)window.Account?.learningChanged();return true}catch{return false}}
  function bindPin(id,work){
    const b=document.createElement("button");b.className="tool-pin";b.type="button";work.previousElementSibling.append(b);
    function paint(){const yes=readIds(pinKey).includes(id);b.setAttribute("aria-pressed",String(yes));b.textContent=yes?"★ 已收藏":"☆ 收藏工具"}
    b.onclick=()=>{const ids=readIds(pinKey);if(saveIds(pinKey,ids.includes(id)?ids.filter(i=>i!==id):[id,...ids]))paint();else b.textContent="未能保存收藏"};
    paint();b.redraw=paint;
    try{if(localStorage.getItem("iti_tools_history_off")!=="1")saveIds(recentKey,validIds([id,...readIds(recentKey)]).slice(0,4))}catch{}
  }
  function bindShelf(){
    const shelf=$("#tool-shelf");
    const row=(title,ids)=>ids.length?'<div><b>'+title+'</b>'+ids.map(i=>'<a href="/tools/'+i+'">'+catalog.find(t=>t.id===i).title+'</a>').join("")+'</div>':"";
    function paint(){
      let off=false;try{off=localStorage.getItem("iti_tools_history_off")==="1"}catch{}
      const recent=readIds(recentKey),pins=readIds(pinKey);
      shelf.innerHTML=row("我的收藏",pins)+(!off?row("最近打开",recent):"")+
         '<details class="ts-hint"><summary>管理使用记录</summary>收藏登录后同步。最近打开仅在本机记录工具名。<button type="button">'+(off?"开启记录":"清除并关闭最近记录")+'</button></details>';
      $("button",shelf).onclick=()=>{try{localStorage.removeItem(recentKey);localStorage.setItem("iti_tools_history_off",off?"0":"1");paint()}catch{$("button",shelf).textContent="本机不允许保存"}};
    }
    shelf.redraw=paint;paint();
  }
  if(window.addEventListener)for(const ev of ["iti:practice-merged","storage","pageshow"])window.addEventListener(ev,()=>{
    $("#tool-shelf")?.redraw?.();$(".tool-pin")?.redraw?.();
  });

  function directory() {
    const kit=kits.find(k=>k[0]===new URLSearchParams(location.search).get("kit"));
    if(kit){
      document.title=kit[1]+" · IT工具 · IT智汇";
      setMain(`<div id="hub-content"><nav class="hub-crumb"><a href="/tools">全部工具</a> / ${kit[1]}</nav><div id="kit-box" role="region" aria-label="${kit[1]}">正在打开…</div></div>`);
      const box=$("#kit-box");
      async function open(){
        try{await Promise.all([toolStyle("/css/tool-kits.css"),U.loadScript("ITKits","/js/tool-kits.js")]);
          if(box.isConnected)window.ITKits.mount(box,kit[0]);
        }catch{box.innerHTML='<button class="btn" type="button">未能打开，重新加载</button>';box.firstChild.onclick=open}
      }
      open();return;
    }
    setMain(`<div id="hub-content">
      <div class="hub-head"><h1>IT 工具</h1>
        <label class="hub-find">${icon("search")}<input type="search" placeholder="搜工具或问题，如简历、磁盘满、JSON" maxlength="100" aria-label="搜索工具"></label>
      </div>
      <nav class="tool-start" aria-label="按任务进入">${kits.map(([key,name,sub,ic])=>`<a href="/tools?kit=${key}">${icon(ic)}<span><b>${name}</b><small>${sub}</small></span></a>`).join("")}</nav>
      <div class="hub-filters" role="group" aria-label="工具分类">
        ${["全部", ...groups.map(t=>t[0])].map(name =>
          `<button type="button" aria-pressed="${name === "全部"}">${name}</button>`).join("")}
      </div>
      <div class="ti-quick" aria-label="常用搜索"></div><div id="tool-shelf"></div><p class="tool-feedback" role="status" hidden></p><div class="tools-by-task" aria-live="polite"></div>
    </div>`);
    const input = $(".hub-find input"), list = $(".tools-by-task"), filters = $$(".hub-filters button");
    const status=$(".tool-feedback");
    bindShelf();
    const quick=$(".ti-quick");
    function hints(term,found){
      quick.replaceChildren();
      const list=term&&found?[]:term?["日志脱敏","视频转竖屏","网站打不开","通用提示词"]:["简历","模拟面试","端口不通","日志脱敏"];
      quick.hidden=!list.length||(!term&&filters[0].getAttribute("aria-pressed")!=="true");
      if(quick.hidden)return;
      quick.append(term?"试试":"常用");
      for(const q of list){
        const b=document.createElement("button");b.type="button";b.textContent=q;
        b.onclick=()=>{input.value=q;choose(filters[0]);input.focus()};quick.append(b);
      }
    }
    function draw() {
      const active=filters.find(b=>b.getAttribute("aria-pressed")==="true"), term=input.value.trim();
      const found=catalog.filter(t=>matches(t,term)).sort((a,b)=>Number(b.id===norm(term))-Number(a.id===norm(term)));
      const related=routes(term);
      $(".tool-start").hidden=!!term||active!==filters[0];
      hints(term,found.length+related.length);
      const subset=found.filter(t=>active===filters[0]||t.group===active.textContent);
      const visible=subset.length?subset:found;
      status.textContent=term&&found.length&&!subset.length?"本分类没有匹配，已显示其他分类的结果。":"";
      status.hidden=!status.textContent;
      const renderLink=t=>toolLinks([{...t,title:t.id==="software"?"全部分类":taskName(t,term),description:t.id==="prompt-generator"&&intent(term)?"填写资料，复制提示词到常用 AI":t.description}]).replace('href="/tools/'+t.id+'"','href="'+toolURL(t,term)+'"');
      const available=new Map(visible.map(t=>[t.id,t]));
      list.innerHTML=groups.map(([name,...ids])=>{
        const rows=ids.filter(id=>available.has(id));
        if(!rows.length)return "";
        const items=rows.map(id=>{
          if(available.has("url")&&available.has("base64")){
            if(id==="url")return "";
            if(id==="base64")return '<div class="tool-codecs"><b>文本与网址编解码</b><div><a href="/tools/base64">Base64 编解码</a><a href="/tools/url">URL 编解码</a></div></div>';
          }
          return renderLink(available.get(id));
        });
        return '<section class="tool-group"><h2>'+name+'</h2><div class="hub-tools">'+items.join("")+'</div></section>';
      }).join("")||'<p>没有匹配的工具。换个关键词，或<button type="button" class="btn btn-sm">重置筛选</button></p>';
      if(!visible.length){
        if(related.length)list.replaceChildren();
        else $("button",list).onclick=()=>{input.value="";filters[0].click();input.focus();};
      }
      if(related.length){
        const primary=related[0][0].startsWith("/tools?kit=dev")||/^(模拟面试|面试|面试模拟|jd|招聘要求|根据简历提问|简历诊断|项目复盘)$/.test(norm(term));
        list.insertAdjacentHTML(primary?"afterbegin":"beforeend",'<div class="tool-other">'+related.map(([url,label])=>'<a href="'+esc(url)+'">'+esc(label)+' →</a>').join("")+'</div>');
      }
      $("#tool-shelf").hidden=!!term||active!==filters[0];
      window.__itiObserveRecorderCard?.(list.querySelector('a[href="/tools/screen-recorder"]'));
    }
    function choose(b){filters.forEach(item=>item.setAttribute("aria-pressed",String(item===b)));draw();}
    input.oninput=draw;
    input.onkeydown=e=>{
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==="Escape"){input.value="";choose(filters[0]);return}
      if(e.key==="Enter"&&input.value.trim()){
        const first=$("a",list);
        if(first){e.preventDefault();first.click()}
      }
    };
    filters.forEach(b=>b.onclick=()=>choose(b));
    // Use only this tab's history entry for a search, never log data or tool content.
    list.addEventListener("click",e=>{
      const link=e.target.closest('a[href]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      lastDirectory={group:filters.findIndex(b=>b.getAttribute("aria-pressed")==="true"),term:input.value,top:scrollY,path:link.pathname+link.search};
      try{history.replaceState({...history.state,itiToolList:lastDirectory},"");}catch{}
    },true);
    const saved=history.state?.itiToolList||lastDirectory;
    lastDirectory=null;
    if(saved&&typeof saved.term==="string"&&filters[saved.group]){
      input.value=saved.term.slice(0,100);choose(filters[saved.group]);
      // Restore keyboard focus now. A delayed focus can steal the first
      // keystroke from someone already editing the restored search field.
      const previousLink=$$("a",list).find(a=>a.pathname+a.search===saved.path);
      previousLink?.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(list.isConnected&&document.activeElement===previousLink)
          window.scrollTo(0,Math.max(0,Number(saved.top)||0));
      });
    }else draw();
  }

  // Only the selected tool requests its own first-party resources. Never prefetch
  // configuration text, subnet inputs or the tool itself in the directory.
  const detailStyles=new Map();
  function toolStyle(path) {
    const url=window.itiAsset ? window.itiAsset(path) : path;
    if(!detailStyles.has(url)){
      detailStyles.set(url,new Promise((resolve,reject)=>{
        const link=document.createElement("link");link.rel="stylesheet";link.href=url;
        const sha=window.ITI_RELEASE?.assets?.[path]?.sha256;
        if(sha){link.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(x=>parseInt(x,16))));link.crossOrigin="anonymous";}
        const finish=ok=>{clearTimeout(timer);link.onload=link.onerror=null;if(ok){resolve();return;}link.remove();detailStyles.delete(url);reject(Error("工具样式未就绪"));};
        const timer=setTimeout(()=>finish(false),15000);link.onload=()=>finish(true);link.onerror=()=>finish(false);document.head.append(link);
      }));
    }
    return detailStyles.get(url);
  }
  function promptDialog(work,summary){
    if(typeof summary!=="string"||!summary||work.querySelector("dialog[open]"))return;
    const box=document.createElement("dialog"),body=document.createElement("div");
    box.className="tool-prompt-dialog";
    box.setAttribute("aria-label","编辑排障提示词");
    box.innerHTML='<header><strong>编辑排障提示词</strong><button type="button" class="btn">关闭</button></header>';
    box.querySelector("button").onclick=()=>box.close();
    box.addEventListener("close",()=>box.remove(),{once:true});
    box.append(body);work.append(box);box.showModal();
    localDetail(body,"prompt-generator",summary);
  }
  async function localDetail(work,id,summary) {
    const [file,globalName]=(id==="software"||id==="lenomusic")?["software","ITSoftware"]:extraTools.includes(id)?["local-workbench","ITWorkBench"]:{
      "ai-selector":["local-selector","ITLocalSelector"],
      "prompt-generator":["local-prompt","ITLocalPrompt"],
      "config-diff":["local-diff","ITLocalDiff"],
      "network-toolbox":["local-net","ITLocalNet"]
    }[id];
    const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开本地工具…";work.replaceChildren(status);
    try{
      const uri="/js/"+file+".js";
      const load=(id==="prompt-generator"||id==="ai-selector")&&window.itiPublicDocScript?window.itiPublicDocScript(uri,()=>!!window[globalName]).then(ok=>{if(!ok)throw Error("工具脚本未就绪");}):U.loadScript(globalName,uri);
      const lib=id==="prompt-generator"?U.loadScript("ITPromptLibrary","/js/prompt-library.js"):null;
      await Promise.all([toolStyle("/css/"+file+".css"),load,lib]);
      if(!work.isConnected)return false;
      const cleanup=window[globalName].mount(work,extraTools.includes(id)?id:summary);
      if(id==="network-toolbox")work.addEventListener("iti:network-prompt",e=>promptDialog(work,e.detail));
      if(typeof cleanup==="function"){
        const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
        observer.observe(document.getElementById("main"),{childList:true,subtree:true});
      }
      return true;
    }catch(e){
      if(!work.isConnected)return false;
      status.textContent="本地工具暂时没能打开。请检查网络后重试。";
      const retry=document.createElement("button");retry.type="button";retry.className="btn";retry.textContent="重新打开";
      retry.onclick=()=>localDetail(work,id,summary);work.replaceChildren(status,retry);return true;
    }
  }

  // Keep separate drafts only during a direct switch between the two codec tabs.
  let codecDraft=Object.create(null);
  function tools(id) {
    if(!["base64","url"].includes(id)||!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
    else{
      const prev=document.querySelector(".codec-switch [aria-current]");
      if(prev)codecDraft[prev.pathname.split("/").pop()]=document.querySelector("#tool-input")?.value||"";
    }
    setTimeout(()=>window.LearningHub?.startSync?.(),0);
    if (!id) {
      document.title = "IT工具 · IT智汇";
      directory();
      return true;
    }
    const tool = catalog.find(t => t.id === id);
    if (!tool) return false;
    document.title = tool.title + " · IT工具 · IT智汇";
    setMain(`<div id="hub-content" class="hub-detail">
      <nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>${icon("chevronRight")}
        <a href="/tools">IT 工具</a>${icon("chevronRight")}${tool.title}</nav>
      <div class="hub-head">${badge(tool)}<h1>${tool.title}</h1>${ownLabel(tool)}
        <span>${tool.collection || (tool.win ? "Windows · "+tool.win+"版" : id==="ai-selector" ? "筛选在本机完成" : "浏览器本地处理")}</span>
      </div>
      <div id="hub-work"></div>
    </div>`);
    const work = $("#hub-work");
    bindPin(id,work);
    const next={"network-toolbox":1,timeline:1,"log-redact":1,capacity:1,"config-diff":1,json:2,base64:2,url:2,"html-runner":2,"video-ratio":3}[id];
    if(next!=null)work.insertAdjacentHTML("afterend",'<nav class="tool-other kit-next"><a href="/tools?kit='+kits[next][0]+'">'+kits[next][1]+' · '+kits[next][2]+' →</a></nav>');
    if(id==="url"||id==="base64"){
      const mode=document.createElement("nav");mode.className="codec-switch";mode.setAttribute("aria-label","编解码方式");
      mode.innerHTML=["base64","url"].map(key=>'<a '+(key===id?'aria-current="page" ':'')+'href="/tools/'+key+'">'+(key==="url"?"URL 参数":"Base64 文本")+'</a>').join("");
      work.before(mode);
    }
    if(tool.collection)return localDetail(work,id,tool);
    if (isLocalDetail(id)) return localDetail(work,id);
    if(id==="cleanaway") window.CleanAwayGuide(work);
    else if (id === "qingjian") window.QingJianGuide(work);
    else if (id === "html-runner") window.HtmlRunner.mount(work);
    else if (id === "video-ratio") window.VideoRatio.mount(work);
    else if (id === "timestamp") timestamp(work);
    else editor(work, id);
    return true;
  }

  function duplicateField(text) {
    // Already validated JSON. Match names within the same object, including escaped keys.
    const stack=[];
    for(const m of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
      const piece=m[0];
      if(piece==="{")stack.push(new Set());
      else if(piece==="}")stack.pop();
      else if(piece.endsWith(":")){
        const key=JSON.parse(piece.slice(0,-1)),keys=stack.at(-1);
        if(keys.has(key))return true;
        keys.add(key);
      }
    }
    return false;
  }
  function jsonError(text,e){
    if(e.message.includes("嵌套超过"))return e.message;
    const match=/position (\d+)/.exec(e.message),end=/end of JSON/i.test(e.message);
    const pos=match?Number(match[1]):end?text.length:-1;
    if(pos<0)return "JSON 格式错误，请检查双引号、逗号和括号。";
    const before=text.slice(0,pos),rows=before.split("\n");
    const tip=/,\s*$/.test(before)&&/[}\]]/.test(text[pos]||"")?"删除结束括号前多余的逗号。":end?"内容不完整，请检查引号和右括号。":"请检查附近的双引号、逗号和括号。";
    return "JSON 格式错误，第 "+rows.length+" 行第 "+(rows.at(-1).length+1)+" 列。"+tip;
  }
  function formatJson(text, compact) {
    // 用原生解析器校验，仅调整字符串外的空白，避免损失长整型 ID、精度和重复键。
    JSON.parse(text);
    let depth = 0, previous = "";
    const line = () => compact ? "" : "\n" + "  ".repeat(depth);
    return text.replace(/"(?:\\.|[^"\\])*"|\s+|[{}[\],:]|[^"{}\s[\],:]+/g, token => {
      if (!token.trim()) return "";
      const open = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      if (closing) depth--;
      let prefix = "";
      if ((closing && !open) || (!closing && open) || previous === ",") prefix = line();
      else if (previous === ":" && !compact) prefix = " ";
      if (token === "{" || token === "[") depth++;
      if (depth > 128) throw new Error("JSON 嵌套超过 128 层。");
      previous = token;
      return prefix + token;
    });
  }

  function convert(id, value, reverse) {
    if (id === "json") return formatJson(value, reverse);
    if (id === "url") return reverse ? decodeURIComponent(value) : encodeURIComponent(value);
    if (reverse) {
      const bytes = Uint8Array.from(atob(value), ch => ch.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    }
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }

  function copyButton(button, read) {
    button.onclick = async () => {
      const ok = await U.copyText(read());
      U.toast(ok ? "已复制" : "复制失败，请手动选择内容", ok ? "success" : "warn");
    };
  }

  function editor(work, id) {
    const count = id === "text", json = id === "json";
    const actions = json ? ["格式化", "压缩"] : ["编码", "解码"];
    const sample = { json: '{"name":"IT智汇","topics":["开发","面试"],"id":1234567890123456789}',
      base64: "IT智汇", url: "Java & Python / 面试题", text: "IT智汇\n面试与工具" }[id];
    work.innerHTML = `<div class="hub-controls">
      ${count ? "" : `<button class="btn btn-primary" id="convert">${actions[0]}</button>
        <button class="btn" id="reverse">${actions[1]}</button>`}
      <button class="btn" id="example">填入示例</button>
      <button class="icon-btn" title="清空内容" aria-label="清空内容" id="clear-text">${icon("trash")}</button>
      <span role="status" id="tool-status"></span>
    </div>
    <div class="hub-editor">
      <label><b>输入</b><textarea id="tool-input" autocomplete="off" spellcheck="false"
        placeholder="${json ? "粘贴 JSON" : "输入或粘贴文本"}" maxlength="1000000"></textarea></label>
      ${count ? `<dl class="hub-counts"></dl>` : `<div>
        <div class="hub-output"><label for="tool-output">结果</label>
          <button class="icon-btn" id="use-result" title="将结果移到输入区" aria-label="将结果移到输入区" disabled>${icon("refresh")}</button>
          <button class="icon-btn" id="copy-result" title="复制结果" aria-label="复制结果" disabled>${icon("copy")}</button>
        </div><textarea id="tool-output" readonly spellcheck="false"></textarea>
      </div>`}
    </div>`;
    const input = $("#tool-input"), output = $("#tool-output"), status = $("#tool-status");
    if(id==="url"||id==="base64"){
      input.value=codecDraft[id]||"";
      const draftObserver=new MutationObserver(()=>{
        if(work.isConnected)return;
        draftObserver.disconnect();
        if(!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
      });
      draftObserver.observe(document.getElementById("main"),{childList:true,subtree:true});
      const help=document.createElement("p"); help.className="tool-tip";
      help.textContent=id==="url"?"按单个参数值编码。例如 q=成都 旅游，只粘贴「成都 旅游」。整条网址的冒号和斜杠也会被编码。":"按 UTF-8 文本进行 Base64 编解码。请勿输入密码或密钥。";
      work.prepend(help);
    }
    if(count){const help=document.createElement("p");help.className="tool-tip";help.textContent="字符按 Unicode 码点统计，含换行和空格。组合表情可能计作多个字符。";work.prepend(help);}
    function result(value) {
      output.value = value;
      $("#copy-result").disabled = $("#use-result").disabled = !value;
    }
    function update() { const hits=$(".hub-lookup pre",work);if(hits)hits.textContent="";
      status.textContent = "";
      status.className = "";
      if (!count) return result("");
      const text = input.value;
      let chars = 0, han = 0, solid = 0;
      for (const ch of text) {
        chars++;
        if (/\p{Script=Han}/u.test(ch)) han++;
        if (/\S/u.test(ch)) solid++;
      }
      const counts = [["汉字", han], ["非空白字符", solid], ["字符（含空白）", chars],
        ["行数", text ? text.split("\n").length : 0], ["UTF-8 字节", new TextEncoder().encode(text).length]];
      $(".hub-counts").innerHTML = counts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString()}</dd></div>`).join("");
    }
    function run(reverse) {
      update();
      if (!input.value) { input.focus(); status.textContent = "请输入内容"; return; }
      try {
        result(convert(id, input.value, reverse));
        status.textContent = json ? (duplicateField(input.value)?"语法正确，发现同一对象内有重复字段。已原样保留，请检查。":"JSON 语法正确") :
          id==="url"&&!reverse&&/^https?:\/\//i.test(input.value)?"已按参数值编码整条网址，请核对范围。":actions[+reverse] + "完成";
      } catch (e) {
        status.className = "hub-error";
        status.textContent = json ? jsonError(input.value,e) :
          id === "url" ? "URL 百分号编码无效" : "无效的 Base64 编码或非 UTF-8 文本";
      }
    }
    if(json){
      work.insertAdjacentHTML("beforeend",'<details class="hub-lookup"><summary>查找字段 · 显示 JSON 路径</summary><input placeholder="输入字段名，如 id" maxlength="90" aria-label="字段名"><button type="button" class="btn">查找路径</button><pre></pre></details>');
      const box=$(".hub-lookup",work),out=$("pre",box);
      $("button",box).onclick=()=>{
        const key=$("input",box).value.trim();
        if(!key){out.textContent="请填写字段名。";return}
        try{
          if(input.value.length>500000){out.textContent="请将查找范围缩小到 50 万字符。";return}
          const obj=JSON.parse(input.value),queue=[[obj,"$"]],hits=[];
          if(duplicateField(input.value)){out.textContent="存在重复字段，请先确认后再查找路径。";return}
          while(queue.length&&hits.length<50){
            const [v,p]=queue.pop();
            if(p.length>1500)throw Error();
            if(v&&typeof v==="object")for(const k of Object.keys(v)){
              const path=p+"["+(Array.isArray(v)?k:JSON.stringify(k))+"]";
              if(k===key)hits.push(path);
              if(v[k]&&typeof v[k]==="object")queue.push([v[k],path]);
            }
          }
          out.textContent=hits.length?hits.slice(0,50).join("\n")+(hits.length>=50?"\n最多显示 50 条":""):"未找到该字段。";
        }catch{out.textContent="请检查 JSON 格式和嵌套深度。"}
      };
      box.oninput=()=>out.textContent="";
    }
    input.oninput = update;
    $("#clear-text").onclick = () => { input.value = ""; update(); input.focus(); };
    $("#example").onclick = () => { input.value = sample; count ? update() : run(false); };
    if (count) return update();
    $("#convert").onclick = () => run(false);
    $("#reverse").onclick = () => run(true);
    $("#use-result").onclick = () => { input.value = output.value; update(); input.focus(); };
    copyButton($("#copy-result"), () => output.value);
  }

  function timestamp(work) {
    work.innerHTML = `<div class="hub-time">
      <div><label for="epoch">Unix 时间戳</label>
        <div class="hub-controls"><input id="epoch" inputmode="numeric" autocomplete="off" maxlength="18">
          <select id="epoch-unit" aria-label="时间戳单位"><option value="auto">自动识别</option><option value="1000">秒</option><option value="1">毫秒</option></select>
          <button class="btn" id="time-now">当前时间</button>
          <button class="icon-btn" id="copy-epoch" title="复制时间戳" aria-label="复制时间戳">${icon("copy")}</button></div>
      </div>
      <div><label for="local-date">本地日期与时间 · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</label>
        <div class="hub-controls"><input type="datetime-local" id="local-date" step="0.001"><button class="icon-btn" id="copy-local" aria-label="复制本地时间" title="复制本地时间">${icon("copy")}</button></div>
      </div>
      <div><b>UTC</b><div class="hub-controls"><output id="utc-date"></output>
        <button class="icon-btn" id="copy-utc" title="复制 UTC 时间" aria-label="复制 UTC 时间">${icon("copy")}</button></div></div>
      <span role="status" id="unit-note"></span><span role="status" class="hub-error"></span>
    </div>`;
    const autoScale=v=>/^-?\d{11,15}$/.test(v)?1:1000;
    const fmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
    const bj=d=>fmt.format(d)+"."+String(d.getUTCMilliseconds()).padStart(3,"0");
    $(".hub-time",work).insertAdjacentHTML("beforeend",'<div><b>北京时间 · Asia/Shanghai</b><div class="hub-controls"><output id="bj-time"></output><button class="btn" id="copy-bj">复制北京时间</button></div></div><small id="time-alt"></small><details><summary>批量换算 · 每行一个时间戳</summary><textarea aria-label="批量时间戳" rows="5" maxlength="30000"></textarea><button type="button" class="btn" id="times-run">按所选单位转换</button><textarea readonly aria-label="批量北京时间" rows="6" hidden></textarea></details>');
    copyButton($("#copy-bj"),()=>$("#bj-time").textContent);
    $("#times-run").onclick=()=>{
      const [src,dst]=$$(".hub-time textarea",work);dst.hidden=false;
      dst.value=src.value.trim().split(/\r?\n/).map(s=>{
        const t=s.trim(),k=unit.value==="auto"?autoScale(t):Number(unit.value),d=new Date(Math.round(Number(t)*k));
        return t+"  "+((k===1?/^-?\d+$/:/^-?\d+(\.\d{1,3})?$/).test(t)&&d.getUTCFullYear()>0&&d.getUTCFullYear()<10000?(k===1?"毫秒":"秒")+"  "+bj(d):"请检查时间戳");
      }).join("\n");
    };

    const epoch = $("#epoch"), unit = $("#epoch-unit"), local = $("#local-date"), utc = $("#utc-date");
    let instant,automatic=1000;
    const scale=()=>unit.value==="auto"?automatic:Number(unit.value);
    function display(ms, source) {
      const date = new Date(ms);
      const valid = Number.isFinite(date.getTime()) && date.getFullYear() > 0 && date.getFullYear() < 10000;
      instant = valid ? ms : NaN;
      $(".hub-error", work).textContent = valid ? "" : "时间无效，请检查输入和单位。";
      $("#copy-local").disabled = $("#copy-epoch").disabled = $("#copy-utc").disabled = !valid;
      $("#unit-note").textContent=unit.value==="auto"&&valid?"已按"+(automatic===1?"毫秒":"秒")+"换算，可手动选择单位。":"";
      if (source !== epoch) epoch.value = valid ? String(ms / scale()) : "";
      if (source !== local) local.value = valid ? new Date(ms - date.getTimezoneOffset() * 60000).toISOString().slice(0, -1) : "";
      utc.textContent = valid ? date.toISOString() : "";
      $("#bj-time").textContent=valid?bj(date):"";
      $("#time-alt").textContent="";
      if(valid&&unit.value==="auto"&&source===epoch&&/^-?\d{9,13}$/.test(epoch.value.trim())){
        const d=new Date(Number(epoch.value)*(automatic===1?1000:1));
        if(d.getUTCFullYear()>0&&d.getUTCFullYear()<10000)$("#time-alt").textContent="若按"+(automatic===1?"秒":"毫秒")+"理解，北京时间为 "+bj(d)+"。可切换单位。";
      }
    }
    epoch.oninput = () => {
      const value = epoch.value.trim();
      if(unit.value==="auto")automatic=autoScale(value);
      const valid = scale() === 1000 ? /^-?\d+(\.\d{1,3})?$/.test(value) : /^-?\d+$/.test(value);
      display(valid ? Math.round(Number(value) * scale()) : NaN, epoch);
    };
    local.oninput = () => display(Date.parse(local.value), local);
    unit.onchange = () => epoch.oninput();
    copyButton($("#copy-local"),()=>local.value.replace("T"," "));
    $("#time-now").onclick = () => {automatic=1000;display(Date.now());};
    copyButton($("#copy-epoch"), () => epoch.value);
    copyButton($("#copy-utc"), () => utc.textContent);
    display(Math.floor(Date.now() / 1000) * 1000);
  }

  // The AI centre is not a home/learning/interview dependency. Load only its
  // two verified release resources when the user opens /ai; modules and any
  // heavier experiments are delegated to AICenter after it mounts.
  const aiJS="/js/docs/ai-center.js",aiCSS="/css/ai-center.css";
  let aiRequest=null;
  function aiScript(){
    if(window.AICenter?.mount)return Promise.resolve(window.AICenter);
    if(aiRequest)return aiRequest;
    const sha=window.ITI_RELEASE?.assets?.[aiJS]?.sha256;
    if(!/^[a-f0-9]{64}$/.test(sha||"")||!window.itiAsset)return Promise.reject(Error("AI 学习发布资源未登记"));
    aiRequest=new Promise((resolve,reject)=>{
      const script=document.createElement("script");let done=false;
      const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(ok&&window.AICenter?.mount){resolve(window.AICenter);return;}script.remove();reject(Error("AI 学习脚本未就绪"));};
      const timer=setTimeout(()=>finish(false),12000);
      script.src=window.itiAsset(aiJS);script.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(h=>parseInt(h,16))));
      script.crossOrigin="anonymous";script.async=true;script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script);
    });
    aiRequest.catch(()=>{aiRequest=null;});
    return aiRequest;
  }
  async function ai(query={}){
    document.title="AI 学习 · IT智汇";
    setMain('<div id="hub-content"><div id="ai-center-root" aria-busy="true"><div class="hub-head"><h1>AI 学习</h1></div><p role="status">正在打开课程与实验…</p><a href="/">返回首页</a> · <a href="/learn">IT 学习</a></div></div>');
    const work=document.getElementById("ai-center-root");let attempt=0;
    if(!work)return false;
    const open=async()=>{
      if(!work.isConnected)return false;
      const g=++attempt,active=()=>work.isConnected&&g===attempt;
      work.setAttribute("aria-busy","true");
      const h=document.createElement("h1");h.textContent="AI 学习";
      const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开课程与实验…";
      const home=document.createElement("a");home.href="/";home.textContent="返回首页";
      work.replaceChildren(h,status,home);
      try{
        if(!/^[a-f0-9]{64}$/.test(window.ITI_RELEASE?.assets?.[aiCSS]?.sha256||""))throw Error("AI 学习样式未登记");
        const [module]=await Promise.all([aiScript(),toolStyle(aiCSS)]);
        if(!active())return false;
        work.replaceChildren();const cleanup=await module.mount(work,{...query});
        if(!active()){if(typeof cleanup==="function")cleanup();return false;}
        if(typeof cleanup==="function"){
          const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
          observer.observe(document.getElementById("main"),{childList:true,subtree:true});
        }
        work.dataset.aiReady="1";work.removeAttribute("aria-busy");return true;
      }catch(_){
        if(!active())return false;
        work.removeAttribute("aria-busy");status.setAttribute("role","alert");status.dataset.aiLoadError="1";status.textContent="AI 学习暂时未能打开，请检查网络后重试。";
        const retry=document.createElement("button");retry.type="button";retry.className="btn btn-primary";retry.dataset.aiRetry="1";retry.textContent="重试打开";
        retry.onclick=()=>{open().then(ok=>{if(ok&&work.dataset.aiReady)window.dispatchEvent(new Event("iti:app-ready"));});};
        work.replaceChildren(h,status,retry,home);
        // A visible bounded failure is a usable shell, not a trigger for the
        // heavyweight interview app or a permanent loading spinner.
        return true;
      }
    };
    return open();
  }

  return { visitEntry, bindVisitEntry, nav, chromeMarkup, homeMarkup, home, refresh, tools, ai };
})();

;/* ===== << js/hub.js ===== */

;/* ===== >> js/fast-hub.js ===== */
/* Lightweight real navigation: render public routes and local tools without the question DB. */
(function () {
  "use strict";
  const initial = window.__itiFastHubRoute;
  if (!initial || window.__ITI_APP_BOOTED__ || window.__ITI_FAST_HUB__) return;
  const page=initial.page;
  if (!["portal","learn","ai","interview","tools","updates","docs"].includes(page)) return;
  const main=document.getElementById("main"),topbar=document.getElementById("topbar"),footer=document.getElementById("footer");
  if (!main||!topbar||!footer) return;
  const localTools=/^\/tools(?:\/(qingjian|cleanaway|software|lenomusic|html-runner|json|base64|url|timestamp|text|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?\/?$/;
  const modules={cleanaway:["CleanAwayGuide","/js/cleanaway.js","净卸"],qingjian:["QingJianGuide","/js/qingjian.js","清鉴"],"html-runner":["HtmlRunner","/js/html-runner.js","HTML 在线运行"],"video-ratio":["VideoRatio","/js/video-ratio.js","视频比例转换"]};
  const standalone=page!=="interview";
  const isLight=r=>["portal","learn","ai","tools","docs"].includes(r.page);
  window.__ITI_LIGHT_OFFLINE_PATHS__=[];
  function remember(path){if(!window.__ITI_LIGHT_OFFLINE_PATHS__.includes(path))window.__ITI_LIGHT_OFFLINE_PATHS__.push(path);}
  function lightVisit(){ // Match local per-document visit only; the Pages Worker already records global visits.
    if(window.__itiLightVisit)return;window.__itiLightVisit=true;
    try{if(localStorage.getItem("acc_token"))return;const d=JSON.parse(localStorage.getItem("local_stats")||'{"total":0,"daily":{},"views":{}}');if(!d||typeof d!=="object"||!d.daily||typeof d.daily!=="object")return;const date=new Date(), day=date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");d.total=(Number(d.total)||0)+1;d.daily[day]=(Number(d.daily[day])||0)+1;localStorage.setItem("local_stats",JSON.stringify(d));}catch(_){}
  }
  let generation=0,mounted=null;
  const current=()=>location.pathname+location.search+location.hash;
  function read(raw){
    const u=new URL(raw,location.origin),src=u.hash!=="#/"&&u.hash.startsWith("#/")?u.hash.slice(1):u.pathname+u.search;
    const parts=src.split("?"),path=parts[0].replace(/\/+$/,"")||"/",query=Object.fromEntries(new URLSearchParams(parts.slice(1).join("?")));
    if(u.origin!==location.origin)return null;
    if((path==="/"||path==="/index.html")&&query.view!=="study"&&query.to!=="week-report")return {page:"portal",query};
    if(path==="/learn")return {page:"learn",query};
    if(path==="/ai")return {page:"ai",query};
    const d=/^\/docs(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+)\/([a-z0-9-]+))?)?$/.exec(path);if(d)return {page:"docs",query,dir:d[1],level:d[2],chapter:d[3]};
    if(path==="/interview")return {page:"interview",query};
    if(path==="/updates")return {page:"updates",query};
    const m=localTools.exec(path);return m?{page:"tools",query,tool:m[1]||""}:null;
  }
  function mayLeaveVideo(){
    const busy=main.querySelector("#vr-cancel:not([hidden]),#vr-ai-stop:not([hidden])");
    if(!busy)return true;
    if(!window.confirm("视频仍在分析或转换，离开将取消当前任务。确定离开？"))return false;
    busy.click();return true;
  }
  function chrome(r){
    document.body.classList.add("hub-site","public-site");
    document.body.dataset.page=r.page;topbar.dataset.hub="true";topbar.dataset.workspace="false";topbar.dataset.learning=String(r.page==="learn"||r.page==="docs");
    if(r.page==="portal"&&topbar.hasAttribute("data-iti-first")){topbar.removeAttribute("data-iti-first");}
    else {topbar.removeAttribute("data-iti-first");topbar.innerHTML=Hub.chromeMarkup();}
    document.getElementById("theme-btn")?.removeAttribute("disabled");
    topbar.querySelector('[data-nav="'+(r.page==="updates"?"portal":r.page==="docs"?"learn":r.page)+'"]')?.setAttribute("aria-current","page");window.ITITheme.bind();
    document.getElementById("learning-subnav")?.remove();document.getElementById("interview-subnav")?.remove();
    if(r.page==="learn"||r.page==="docs"){
      topbar.insertAdjacentHTML("afterend",'<div id="learning-subnav"><nav class="learning-subnav-inner" aria-label="学习功能导航"><a href="/learn" data-learn-nav="routes">岗位路线</a><a href="/docs" data-learn-nav="docs">技术教程</a><a href="/learn?section=practice" data-learn-nav="practice">实战练习</a><div class="interview-actions"></div></nav></div>');
      document.querySelector('#learning-subnav [data-learn-nav="'+(r.page==="docs"?"docs":r.query.lab||r.query.section==="practice"?"practice":"routes")+'"]')?.setAttribute("aria-current","page");
    }
    const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=location.origin+(r.page==="portal"?"/":r.page==="tools"?"/tools"+(r.tool?"/"+r.tool:""):r.page==="docs"?"/docs"+(r.dir?"/"+r.dir:"")+(r.chapter?"/"+r.level+"/"+r.chapter:""):"/"+r.page);
  }
  let cssWatch=0,cssAutoRetry=false;
  function docsStyle(r){
    clearTimeout(cssWatch);if(r.page!=="docs"||!document.documentElement.classList.contains("hc"))return;
    const link=document.getElementById("iti-main-css"),bar=document.querySelector("#learning-subnav .interview-actions");
    if(!link||!bar)return;
    const retry=()=>{if(!link.dataset.href)return;link.href=link.dataset.href+"&r="+Date.now();};
    const show=()=>{if(!bar.isConnected||!document.documentElement.classList.contains("hc"))return;let b=bar.querySelector("[data-style-retry]");if(!b){b=document.createElement("button");b.type="button";b.className="btn btn-sm";b.dataset.styleRetry="1";b.textContent="样式加载较慢 · 重试";b.onclick=retry;bar.append(b);}};
    link.addEventListener("load",()=>bar.querySelector("[data-style-retry]")?.remove(),{once:true});
    link.addEventListener("error",()=>{show();if(!cssAutoRetry&&navigator.onLine!==false){cssAutoRetry=true;setTimeout(()=>{if(bar.isConnected)retry();},500);}},{once:true});
    cssWatch=setTimeout(show,8000);
  }
  function notice(){if(!main.querySelector("#fast-bank-status")){const n=document.createElement("div");n.id="fast-bank-status";n.className="fast-bank-status";n.setAttribute("role","status");n.hidden=window.__ITI_FAST_HUB__?.page!=="interview";const label=document.createElement("span");label.dataset.bankStage="1";label.textContent=window.__ITI_FAST_HUB__?.page==="interview"?"面试入口已就绪，正在加载完整题库所需组件。":"核心页面已可使用，题库和扩展功能连接较慢。";n.append(label);main.firstElementChild?.prepend(n);if(!n.hidden)setTimeout(()=>{if(!n.isConnected||window.__ITI_FAST_HUB__?.page!=="interview"||n.querySelector("button")||document.querySelector("#fast-example [data-example-enter]:not([hidden])"))return;const a=document.createElement("button");a.type="button";a.dataset.bankWatchdog="1";a.className="btn btn-sm";a.textContent="等太久？重新加载";a.onclick=()=>location.reload();n.append(a);},16000);}}
  // A tiny exact-hash sample file is generated from three original seed
  // questions at build time. No full seed or DB transaction just to preview.
  let sampleRequest;
  function readSeedPreview(){
    const valid=p=>p&&p.releaseVersion===window.PAGE_VER&&Number.isSafeInteger(p.bankVersion)&&Number.isSafeInteger(p.publishedAt)&&p.publishedAt>0&&Array.isArray(p.examples)&&p.examples.length===3&&new Set(p.examples.map(q=>q.questionId)).size===3&&p.examples.every(q=>Number.isSafeInteger(q.questionId)&&q.questionId>0&&typeof q.title==="string"&&typeof q.answer==="string"&&q.answer.trim());
    if(valid(window.ITIInterviewPreview))return Promise.resolve(window.ITIInterviewPreview);
    if(sampleRequest)return sampleRequest;
    const promise=new Promise(resolve=>{
      let done=false;const script=document.createElement("script");
      const finish=data=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(!data)script.remove();resolve(data);};
      const timer=setTimeout(()=>finish(null),12000);
      const uri="/js/docs/lazy-interview-preview.js",e=window.ITI_RELEASE?.assets?.[uri];
      if(!e||!/^[a-f0-9]{64}$/.test(e.sha256)){finish(null);return;}
      script.integrity="sha256-"+btoa(String.fromCharCode(...e.sha256.match(/../g).map(x=>parseInt(x,16))));
      script.crossOrigin="anonymous";
      script.src=window.itiAsset?window.itiAsset(uri):uri;
      script.fetchPriority="high";script.onload=()=>finish(valid(window.ITIInterviewPreview)?window.ITIInterviewPreview:null);script.onerror=()=>finish(null);
      document.head.append(script);
    });
    sampleRequest=promise;promise.then(data=>{if(!data&&sampleRequest===promise)sampleRequest=null;});
    return promise;
  }
  function bindInterviewPreview(){
    const area=document.getElementById("fast-example"),open=document.getElementById("fast-example-open");
    if(!area||!open)return;
    const content=area.querySelector("[data-example-list]"),result=area.querySelector("[data-example-ready]"),enter=area.querySelector("[data-example-enter]");
    let busy=false;
    const hide=(node,hidden)=>{node.hidden=hidden;node.style.display=hidden?"none":"";};
    window.__itiInterviewPreviewActive=false;
    window.__itiPreviewBankAvailable=(count,incomplete)=>{
      if(!area.isConnected||!window.__itiInterviewPreviewActive)return;
      const status=document.querySelector("#fast-bank-status [data-bank-stage]");if(status)status.textContent=incomplete?"本机题库可用，未补齐的部分可联网重试。":"题库已准备好；示例阅读保持不变，主动点击可进入。";
      document.querySelector("#fast-bank-status [data-bank-watchdog]")?.remove();
      const subtitle=area.closest("#hub-content")?.querySelector(".hub-head>span");if(subtitle)subtitle.textContent=incomplete?"当前是本机可用题库，尚未全量补齐":"正式题库已准备好，示例可继续阅读";
      result.textContent=incomplete?"当前本机可用 "+count+" 道题，完整题库尚未补齐。":"正式题库当前可用 "+count+" 道题；你可以继续看示例或主动进入。";
      enter.textContent=incomplete?"进入当前可用题库":"进入正式题库";hide(enter,false);
    };
    open.onclick=async()=>{
      hide(area,false);window.__itiInterviewPreviewActive=true;hide(open,true);
      if(busy||content.querySelector("details"))return;
      busy=true;content.textContent="正在读取当前发布版的只读试题示例…";
      const seed=await readSeedPreview();
      busy=false;
      if(!area.isConnected||!window.__itiInterviewPreviewActive)return;
      const sample=(Array.isArray(seed?.examples)?seed.examples:[]).filter(q=>q&&typeof q.title==="string"&&typeof q.answer==="string"&&q.answer.trim()).slice(0,3);
      if(!sample.length){content.textContent="示例暂未加载成功或版本不匹配。可返回入口等待完整题库，或再试一次。";hide(open,false);return;}
      content.innerHTML='<p class="muted">'+(navigator.onLine?'当前发布版题库试读（仅预览）':'离线缓存试读（仅示例，联网后可获取更新）')+' · 题库 v'+U.esc(String(seed.bankVersion))+'</p>'+sample.map((q,i)=>'<details class="card" style="margin:8px 0"><summary><b>'+String(i+1)+'. '+U.esc(q.title)+'</b></summary>'+(q.body&&q.body!==q.title?'<p style="white-space:pre-wrap">'+U.esc(q.body)+'</p>':"")+'<h4>参考答案（只读试读）</h4><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+U.esc(q.answer)+'</p></details>').join("");
    };
    area.querySelector("[data-example-close]").onclick=()=>{
      window.__itiInterviewPreviewActive=false;hide(area,true);hide(open,false);
      if(!enter.hidden&&window.__ITI_APP_NAV_READY__&&window.App)window.App.go("/interview");
    };
    enter.onclick=()=>{if(window.__ITI_APP_NAV_READY__&&window.App){window.__itiInterviewPreviewActive=false;window.App.go("/interview");}};
  }
  function interview(){
    document.title="IT面试题库 · IT智汇";
    // Genuine direct entries, no fake question counts or disabled links. The full
    // question list takes over only after the metadata and local progress are ready.
    window.setMain(`<div id="hub-content"><div class="hub-head"><h1>IT 面试题库</h1><span>先使用下方入口，完整题库数据正在准备</span></div>
      <form class="hub-search" role="search" action="/questions"><label>搜索面试题 <input type="search" name="q" placeholder="搜索技术、岗位或题目" required maxlength="100"></label><button class="btn btn-primary" type="submit">搜索</button></form>
      <div class="hub-entries hub-three"><a class="hub-entry hub-interview" href="/questions"><h2>浏览题库</h2><p>按技术搜索、练习面试题</p><span>打开题库</span></a><a class="hub-entry hub-learn" href="/position"><h2>岗位题单</h2><p>按招聘岗位练习</p><span>选择岗位</span></a><a class="hub-entry hub-tools-entry" href="/mock"><h2>模拟面试</h2><p>独立作答与追问复盘</p><span>进入模拟面试</span></a></div>
      <section class="card" style="margin:12px 0"><p>网络较慢时可先查看少量只读示例，不用等待完整题库。</p><button type="button" class="btn btn-primary" id="fast-example-open">先看3道试题示例</button>
        <div id="fast-example" style="display:none" hidden><p><b>题库试读 · 非完整题库</b>（仅预览参考答案，不计入正式学习记录。）</p><div data-example-list></div><p role="status" data-example-ready>正在准备正式题库，你可继续阅读示例。</p><div class="pill-row"><button type="button" class="btn btn-primary" data-example-enter style="display:none" hidden>进入正式题库</button><button type="button" class="btn" data-example-close>收起示例</button></div></div>
      </section>
      <section class="card" aria-live="polite"><h2>今日题单</h2><p>真实题目及个人进度在加载完成后显示。</p><a class="btn" href="/questions?lab=1">动手实验</a> <a class="btn" href="/practice">自由练习</a> <a class="btn" href="/practice/interviews">面试实录</a> <a class="btn" href="/quiz">限时小测</a></section></div>`);
    bindInterviewPreview();
  }
  async function mount(r){
    const g=++generation; const url=current(); mounted=null;
    if(r.page!=="interview"){window.__itiColdManifest?.abort?.();window.__itiInterviewPreviewActive=false;}
    window.__ITI_FAST_HUB__={url,page:r.page,tool:r.tool||"",moduleReady:false};
    window.__itiVideoToolOnly=r.page==="tools"&&r.tool==="video-ratio";chrome(r);docsStyle(r);
    if(r.page!=="portal")document.documentElement.classList.remove("iti-shell-home"); // Critical styling remains until the verified full stylesheet actually loads.
    if(r.page==="portal"){
      document.title="IT智汇 · IT学习、面试与实用工具";Hub.home(()=>window.ITIHomeData?.roles||[]);
      async function enhanceHome(){
        try{await U.loadScript("ITIHomeData","/js/docs/lazy-home.js");remember("/js/docs/lazy-home.js");if(g!==generation||url!==current())return;Hub.refresh(()=>window.ITIHomeData.roles);}
        catch(_){if(g!==generation||url!==current())return;const node=document.getElementById("learn-daily");if(node&&!node.querySelector("[data-home-retry]")){const retry=document.createElement("button");retry.className="btn btn-sm";retry.dataset.homeRetry="1";retry.textContent="重试加载今日精选和岗位数";retry.onclick=()=>{retry.remove();enhanceHome();};node.appendChild(retry);}}
      }
      // The real home already contains published entry links and current notes.
      // Optional visitor-specific/day-specific additions do not hold app-ready.
      enhanceHome();
    }
    else if(r.page==="learn")LearningHub.mount(r.query);
    else if(r.page==="ai"){
      const ready=await Hub.ai(r.query);
      if(g!==generation||url!==current())return false;
      if(document.querySelector("#ai-center-root[data-ai-ready]")){remember("/js/docs/ai-center.js");remember("/css/ai-center.css");}
      if(!ready)return false;
    }
    else if(r.page==="docs"){
      if(r.dir==="paths"&&!r.chapter){history.replaceState(null,"",window.ITIUpdate?.holdURL?.("/learn")||"/learn");return mount({page:"learn",query:{}});}
      if(r.dir==="glossary"&&!r.chapter){history.replaceState(null,"",window.ITIUpdate?.holdURL?.("/docs")||"/docs");return mount({page:"docs",query:{}});}
      window.setMain('<div id="hub-content"><h1>技术教程</h1><p id="docs-stage" role="status">正在打开教程组件…</p><p><a href="/docs">返回教程目录</a> · <a href="/learn">IT 学习</a></p></div>');
      const timer=setTimeout(()=>{const n=document.getElementById("docs-stage");if(g===generation&&url===current()&&n)n.textContent="连接较慢，正在读取教程组件。已完成的资源无需重复下载，可继续使用导航。";},8000);
      const load=(name,path)=>window.itiPublicDocScript?window.itiPublicDocScript(path,()=>!!window[name]):U.loadScript(name,path).then(()=>!!window[name],()=>false);
      // Fetch only for the real docs route, concurrently with the renderer.
      window.itiPublicDocScript?.("/js/docs/lazy-catalog.js",()=>!!window.ITIDocsCatalog?.dirs?.length);
      let loaded=false;
      try{loaded=(await Promise.all([load("DocsLoader","/js/docs-loader.js"),load("pageDocs","/js/docs.js")])).every(Boolean);}
      finally{clearTimeout(timer);}
      if(!loaded){
        if(g!==generation||url!==current())return false;
        window.setMain('<div id="hub-content"><h1>技术教程</h1><p role="alert">教程组件暂未加载成功。请检查网络，已完成的资源及学习记录不会被清除。</p><button class="btn" id="docs-light-retry" type="button">重试打开</button> · <a href="/docs">教程目录</a></div>');document.getElementById("docs-light-retry").onclick=()=>open(r);return false;
      }
      remember("/js/docs-loader.js");remember("/js/docs.js");
      if(g!==generation||url!==current())return false;
      const fn=r.chapter?window.pageDocsChapter:r.dir?window.pageDocsDir:window.pageDocs;
      const result=await fn(r.dir,r.level,r.chapter);
      if(g!==generation||url!==current())return false;
      mounted=result===true?url:null;window.__ITI_FAST_HUB__.moduleReady=result===true;return result===true;
    }
    else if(r.page==="interview")interview();
    else if(r.page==="updates"){const ready=LearningHub.mountUpdates(r.query);window.__ITI_UPDATES_READY__=ready;return !!await ready;}
    else if(r.page==="tools"){
      const m=modules[r.tool];
      if(m&&!window[m[0]]){
        window.setMain(`<div id="hub-content"><div class="hub-head"><h1>${m[2]}</h1><p role="status">正在打开本地工具…</p></div></div>`);
        try{await U.loadScript(m[0],window.itiAsset?window.itiAsset(m[1]):m[1]);}
        catch(_){if(g!==generation)return false;window.setMain(`<div id="hub-content"><h1>${m[2]}</h1><p role="alert">本地工具加载失败，请重新尝试。</p><button class="btn" id="fast-tool-retry" type="button">重试打开</button></div>`);document.getElementById("fast-tool-retry").onclick=()=>{window.__ITI_LIGHT_READY__=mount(r);window.__ITI_LIGHT_READY__.then(ok=>{if(ok)window.dispatchEvent(new Event("iti:app-ready"));});};return false;}
      }
      if(g!==generation||url!==current())return false;
      if (!await Hub.tools(r.tool||undefined)) return false;
      if(r.tool==="prompt-generator"&&document.getElementById("pt-output")){remember("/js/local-prompt.js");remember("/css/local-prompt.css");}
      if(r.tool==="ai-selector"&&document.getElementById("ai-selector")){remember("/js/local-selector.js");remember("/css/local-selector.css");}
    }
    if(g!==generation||url!==current())return false;
    if(!main.querySelector("#hub-content"))return false;
    notice();mounted=url;window.__ITI_FAST_HUB__.moduleReady=true;
    return true;
  }
  function open(r){
    window.__ITI_LIGHT_READY__=mount(r);
    if(standalone)window.__ITI_LIGHT_READY__.then(ok=>{if(ok&&window.ITIUpdate)window.dispatchEvent(new Event("iti:app-ready"));});
  }
  try{
    footer.dataset.filled="1";footer.removeAttribute("data-iti-first");footer.innerHTML='<div class="f-bottom"><a href="/">IT智汇</a><a href="/learn">IT学习</a><a href="/ai">AI 学习</a><a href="/interview">IT面试</a><a href="/tools">IT工具</a><a href="/about">关于本站</a><a href="/help">使用指南</a><a href="/submit">投稿面试题</a><a href="/privacy">隐私政策</a><a href="/terms">用户协议</a><a href="https://github.com/succedd/workbuddy_it-interview" target="_blank" rel="noopener">开源仓库</a></div>';
    window.setMain=(html,after)=>{main.removeAttribute("data-iti-first");main.innerHTML='<div class="container">'+html+'</div>';if(after)after();if(main.querySelector(".doc-body")){U.highlightAll(main);if(main.querySelector(".doc-body pre code")&&!window.hljs){const body=main.querySelector(".doc-body");U.loadScript("hljs","/vendor/highlight.min.js").then(()=>{if(body.isConnected)U.highlightAll(body);}).catch(()=>{});}}};
    window.__ITI_LIGHT_TOOL_SHELL__=page==="tools";
    window.__ITI_PUBLIC_LIGHT_SHELL__=standalone&&page!=="updates";
    window.__ITI_LIGHT_READY__=mount({...initial,tool:initial.tool||""});
    if(!main.querySelector("#hub-content"))return;
    if(window.__ITI_PUBLIC_LIGHT_SHELL__)lightVisit();
    document.documentElement.classList.add("boot-skip");document.getElementById("boot-loader").style.display="none";
    try{performance.mark("boot:fast-hub-visible");}catch(_){}
    if(page==="updates")return; // Keep the independent history document in traditional navigation.
    function accept(r){return r&&r.page!=="updates"&&(standalone?isLight(r):["portal","learn","ai","interview","tools"].includes(r.page));}

    document.addEventListener("click",e=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const a=e.target.closest?.('a[href^="/"]');if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
      if(window.__ITI_APP_NAV_READY__&&window.App)return;
      const raw=a.getAttribute("href"),r=read(raw);if(window.__ITI_HOME_CSS_PENDING__&&r?.page!=="portal")return;if(!accept(r)){if(!mayLeaveVideo())e.preventDefault();else if(window.ITIUpdate?.holdURL){const held=window.ITIUpdate.holdURL(raw);if(held!==raw){e.preventDefault();location.assign(held);}}return;}
      e.preventDefault();if(mounted===raw||!mayLeaveVideo())return;
      history.pushState(null,"",window.ITIUpdate?.holdURL?.(raw)||raw);open(r);window.scrollTo(0,0);
    });
    window.addEventListener("popstate",()=>{
      if(window.__ITI_APP_NAV_READY__&&window.App)return;
      const r=read(current());if(!accept(r)){
        // An address-bar legacy deep link can change only the fragment.
        // Load the full document when the light shell cannot serve that explicit route.
        if(location.hash.startsWith("#/")&&location.hash!=="#/"){if(mayLeaveVideo())location.reload();else history.pushState(null,"","/tools/video-ratio");}
        return;
      }
      if(mounted===current())return;
      if(!mayLeaveVideo()){history.pushState(null,"","/tools/video-ratio");return;}open(r);
    });
  }catch(e){console.warn("[fast-hub] fallback",e);document.getElementById("learning-subnav")?.remove();document.body.classList.remove("hub-site","public-site");topbar.replaceChildren();main.replaceChildren();footer.replaceChildren();delete footer.dataset.filled;window.__ITI_FAST_HUB__=null;window.__ITI_LIGHT_TOOL_SHELL__=false;window.__ITI_PUBLIC_LIGHT_SHELL__=false;}
})();

;/* ===== << js/fast-hub.js ===== */
