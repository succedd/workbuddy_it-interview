/* 全站访问分布：仅由首页访客主动展开时加载；不改变地区统计采集。 */
window.VisitRegions = (() => {
  "use strict";
  const COUNTRY_NAMES = { CN: "中国", HK: "中国香港", TW: "中国台湾", MO: "中国澳门", US: "美国", JP: "日本", KR: "韩国", SG: "新加坡", GB: "英国", DE: "德国", FR: "法国", IN: "印度", CA: "加拿大", AU: "澳大利亚", RU: "俄罗斯", BR: "巴西", NL: "荷兰", ES: "西班牙", IT: "意大利", TH: "泰国", MY: "马来西亚", VN: "越南", ID: "印度尼西亚", PH: "菲律宾", NZ: "新西兰", SE: "瑞典", CH: "瑞士", AE: "阿联酋", ZA: "南非", XX: "未知地区" };
  function countryName(code) { return COUNTRY_NAMES[code] || code; }

  // 兼容地区数据中的 ISO 省级代码和旧数字代码。
  const cnRegions = {
    BJ: "北京", TJ: "天津", HE: "河北", SX: "山西", NM: "内蒙古", LN: "辽宁", JL: "吉林", HL: "黑龙江",
    SH: "上海", JS: "江苏", ZJ: "浙江", AH: "安徽", FJ: "福建", JX: "江西", SD: "山东", HA: "河南",
    HB: "湖北", HN: "湖南", GD: "广东", GX: "广西", HI: "海南", CQ: "重庆", SC: "四川", GZ: "贵州",
    YN: "云南", XZ: "西藏", SN: "陕西", GS: "甘肃", QH: "青海", NX: "宁夏", XJ: "新疆",
    HK: "中国香港", MO: "中国澳门", TW: "中国台湾"
  };
  const cnRegionCodes = {
    11:"BJ",12:"TJ",13:"HE",14:"SX",15:"NM",21:"LN",22:"JL",23:"HL",31:"SH",32:"JS",33:"ZJ",34:"AH",
    35:"FJ",36:"JX",37:"SD",41:"HA",42:"HB",43:"HN",44:"GD",45:"GX",46:"HI",50:"CQ",51:"SC",52:"GZ",
    53:"YN",54:"XZ",61:"SN",62:"GS",63:"QH",64:"NX",65:"XJ",71:"TW",81:"HK",82:"MO"
  };
  let regionNames;
  function visitRegionName(code) {
    if (COUNTRY_NAMES[code]) return countryName(code);
    try {
      if (!regionNames) regionNames = new Intl.DisplayNames(["zh-CN"], { type: "region" });
      return regionNames.of(code) || code;
    }
    catch (_) { return code; }
  }

  // 格网示意图：每行错开半格，点表示留白。多个格子可对应同一统计项，不重复计数。
  const regionTiles = {
    china: [
      [8, "HL"],
      [1, "XJ . . . . NM JL"],
      [1, "QH GS NX SX BJ TJ LN"],
      [1, "XZ SC SN HA HE SD"],
      [3, "CQ HB AH JS SH"],
      [2, "YN GZ HN JX ZJ"],
      [3, "GX GD FJ TW"],
      [3, "HI MO HK"]
    ],
    world: [
      [8, "CA . CA . GL GL GL GL . . . . . . . . . . . SJ"],
      [5, "CA CA . CA CA . GL GL GL . . . . . . . . NO . . . . . . RU RU"],
      [1, "US US US CA CA CA CA . CA CA . GL GL . . . IS . . . . NO SE FI . RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU"],
      [0, "US US CA CA CA CA CA CA CA CA CA CA . . . . . . . FO . NO SE AX FI RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU"],
      [3, "CA CA CA CA CA CA CA CA CA PM . . . . . . IE GB IM DK SE EE LV RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU . RU"],
      [3, "US US US US US US US US . . . . . . . GG JE NL DE PL LT BY RU RU RU RU RU RU RU RU RU RU RU RU RU RU RU"],
      [4, "US US US US US US US . BM . . . . . . BE LU CZ SK UA MD RU KZ KZ KZ KZ RU MN MN MN CN CN KP . JP"],
      [4, "US US US US US US . . . . . . . . . FR CH AT HU RO BG GE AZ UZ KG CN CN CN MN CN CN CN KR JP"],
      [5, "MX MX MX . BS TC . . . . . . . . PT ES AD MC LI SI HR RS BA ME TR AM TM CN CN CN CN CN . . JP"],
      [5, "MX GT BZ KY CU HT DO PR VI VG . . . GI ES IT SM VA AL XK GR MK CY SY IQ IR TJ AF CN CN CN CN CN"],
      [6, "SV HN NI JM AI SX MF BL AG . . . . MA DZ TN MT . . . . . LB IL JO KW IR PK NP BT CN CN CN . . . . MP"],
      [7, "CR PA AW CW BQ KN MS GP DM . . EH MA DZ DZ LY LY EG EG PS SA SA QA BH IN IN BD MM LA VN . PH . GU"],
      [8, "CO VE TT GD VC LC MQ BB . . MR ML ML NE TD SD SD ER YE SA AE OM . IN IN . TH KH MY . BN PW . FM MH"],
      [8, "EC CO BR GY SR GF . . CV SN GM GW BF NG CM CF SS ET DJ SO . . . MV LK . . SG ID ID ID . PG . . KI"],
      [8, "PE PE BR BR BR BR BR . . GN SL LR CI GH TG BJ UG RW BI KE SO . . . . . . ID ID ID ID TL PG SB NR . . UM"],
      [8, "PE BO BR BR BR BR BR . . . . . . ST GQ GA CG CD TZ KE . . SC . IO . CC CX . . . . . VU TV WS AS"],
      [9, "CL BO PY BR BR BR . . . . . . . . AO CD ZM MW TZ . KM YT . . . . . . . AU AU AU . . FJ TO NU CK PF"],
      [9, "CL AR PY BR BR . . . . . SH . . . AO NA BW ZW MZ . MG MU RE . . . . AU AU AU AU AU . NC . WF TK PN"],
      [10, "CL AR UY . . . . . . . . . . . NA BW ZA SZ MZ . MG . . . . . . AU AU AU AU AU AU NF"],
      [10, "CL AR . . . . . . . . . . . . ZA ZA LS . . . . . . . . . . AU . AU AU . . . NZ"],
      [10, "CL AR . . . . . . . . . . . . ZA . . . . . . . . . . . . . . . AU . . NZ"],
      [10, "CL FK . GS . . . . . . . . . . . . . . . . TF . . . . . . . . . . . NZ"],
      [20, "BV . . . . . AQ . . . . . . . HM"]
    ]
  };

  function visitSummary(values, scope) {
    const counts = new Map();
    let total = 0;
    for (const [code, n] of Object.entries(values)) {
      if (!/^[A-Z]{2}(-[A-Z0-9]{2})?$/.test(code) || !Number.isSafeInteger(n) || n <= 0) continue;
      const domestic = code === "CN" || code.startsWith("CN-") || ["HK","MO","TW"].includes(code);
      if (scope === "china" && !domestic) continue;
      const part = code.startsWith("CN-") ? code.slice(3) : code;
      const province = cnRegionCodes[part] || part;
      const key = scope === "china" ? (cnRegions[province] ? province : "CN") : domestic ? "CN" : code;
      counts.set(key, (counts.get(key) || 0) + n);
      total += n;
    }
    const rows = [...counts].map(([key, n]) => ({
      key, n, name: scope === "china" ? cnRegions[key] || "省份未知" : visitRegionName(key)
    })).sort((a,b) => b.n - a.n || a.name.localeCompare(b.name, "zh-CN"));
    return { rows, total };
  }

  let regionRequest, lastData, lastReadAt = 0;
  function usable(value) {
    return value && ["today","week","month","all"].every(key =>
      value[key] && typeof value[key] === "object" && !Array.isArray(value[key])) &&
      Number.isFinite(value.updatedAt) && Math.abs(value.updatedAt) < 8640000000000000 - 86400000 &&
      /^\d{4}-\d{2}-\d{2}$/.test(value.since);
  }
  async function fetchVisitRegions(refresh) {
    // 地区统计仅在访客主动展开地图后读取。仅重试网络错误或服务端临时故障。
    for (const timeout of [15000, 35000]) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeout);
      try {
        const response = await fetch("/api/visit-regions?v=2", {
          credentials: "omit", signal: ctrl.signal, cache: refresh ? "no-store" : "default"
        });
        if (response.ok) return await response.json();
        if (response.status < 500) return null;
      } catch (err) {
        if (err.name !== "AbortError" && err.name !== "TypeError") throw err;
      } finally {
        clearTimeout(timer);
      }
    }
    return null;
  }
  function mountVisitRegions(box) {
    const list = box.querySelector("ol"), info = box.querySelector(".region-info");
    const more = box.querySelector(".region-more"), refresh = box.querySelector(".region-refresh");
    const tabs = box.querySelectorAll("[data-period], [data-scope]");
    const map = box.querySelector(".region-map"), tiles = box.querySelector(".region-tiles");
    const tip = box.querySelector(".region-tip"), update = box.querySelector(".region-updated");
    const since = box.querySelector(".region-since");
    let period = "week", scope = "china", expanded = false, data, rows, total;
    let active;
    const format = n => n.toLocaleString("zh-CN");
    const share = n => n ? (100 * n / total < .1 ? "<0.1%" : +(100 * n / total).toFixed(1) + "%") : "0%";
    function highlight(key) {
      if (key === active) return;
      active = key;
      box.querySelectorAll(".is-linked").forEach(el => el.classList.remove("is-linked"));
      tip.hidden = true;
      if (!key) return;
      const group = tiles.querySelectorAll(`[data-place="${key}"]`);
      const tile = group[Math.floor(group.length / 2)];
      const row = list.querySelector(`[data-place="${key}"]`);
      if (row) row.classList.add("is-linked");
      if (!tile) return;
      group.forEach(el => el.classList.add("is-linked"));
      tip.textContent = tile.getAttribute("aria-label");
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      const center = tile.offsetLeft + tile.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(tiles.clientWidth - half, center)) + "px";
      tip.style.top = (tile.offsetTop < tip.offsetHeight + 4
        ? tile.offsetTop + tile.offsetHeight + 4 : tile.offsetTop - tip.offsetHeight - 4) + "px";
    }
    function drawMap() {
      if (!total) return;
      try {
        const grid = regionTiles[scope];
        const byKey = new Map(rows.map(row => [row.key, row]));
        const cols = scope === "china" ? 9 : 48;
        const height = (grid.length - 1) * .75 + 1;
        tiles.style.aspectRatio = `${cols} / ${height * 1.155}`;
        tiles.innerHTML = grid.map(([start, line], y) => line.split(" ").map((key, i) => {
          if (key === ".") return "";
          const n = byKey.get(key)?.n || 0;
          const name = scope === "china" ? cnRegions[key] : visitRegionName(key);
          const label = scope === "china" ? name.replace(/^中国/, "") : "";
          const level = n ? Math.ceil(5 * Math.sqrt(n / rows[0].n)) : 0;
          const x = start + i + (y % 2) / 2;
          return `<button type="button" tabindex="-1" data-place="${key}" class="region-tile heat-${level}"
            aria-label="${U.esc(`${name} · ${format(n)} 次 · ${share(n)}`)}"
            style="left:${100*x/cols}%;top:${75*y/height}%;width:${100/cols}%;height:${100/height}%">
            <span>${U.esc(label)}</span></button>`;
        }).join("")).join("");
        map.hidden = false;
      } catch (_) {
        map.hidden = true;
      }
    }
    function drawList() {
      list.innerHTML = rows.slice(0, expanded ? rows.length : 6).map(({key, name, n}, i) => `
        <li><button type="button" data-place="${key}" class="region-row">
          <span class="region-index">${i+1}</span><span>${U.esc(name)}</span>
          <span class="region-track" aria-hidden="true"><span style="width:${100*n/rows[0].n}%"></span></span>
          <span class="region-count">${format(n)} 次</span><span class="region-share">${U.esc(share(n))}</span>
        </button></li>`).join("");
      more.hidden = rows.length <= 6;
      more.setAttribute("aria-expanded", String(expanded));
      more.innerHTML = (expanded ? "收起" : "查看全部") + U.icon("chevronDown");
    }
    function draw() {
      highlight(null);
      ({ rows, total } = visitSummary(data[period], scope));
      const local = new Date(data.updatedAt + 8 * 3600000).toISOString();
      tabs.forEach(btn => {
        const selected = btn.dataset.period === period || btn.dataset.scope === scope;
        btn.classList.toggle("active", selected);
        btn.setAttribute("aria-pressed", String(selected));
      });
      const known = rows.filter(r => r.key !== (scope === "china" ? "CN" : "XX")).length;
      info.textContent = total ? `共 ${format(total)} 次访问 · ${known} 个地区` : "暂无访问记录";
      if (known < rows.length) info.textContent += "（另有未知地区）";
      const span = { today: 1, week: 7, month: 30, all: Infinity }[period];
      const elapsed = (Date.parse(local.slice(0, 10)) - Date.parse(data.since)) / 86400000;
      since.hidden = !Number.isFinite(elapsed) || elapsed + 1 >= span;
      since.textContent = since.hidden ? "" : `自 ${data.since} 起统计`;
      update.textContent = `北京时间 ${local.slice(11, 16)} 更新`;
      box.dataset.view = scope;
      map.hidden = !total;
      drawList();
      drawMap();
    }
    async function load(manual = false) {
      if (!manual && lastData) {
        data = lastData;
        draw();
        tabs.forEach(btn => { btn.disabled = false; });
        // Match the existing edge cache TTL; never reuse "today" across Beijing midnight.
        if (Date.now() - lastReadAt < 120000 &&
            Math.floor((Date.now() + 28800000) / 86400000) === Math.floor((data.updatedAt + 28800000) / 86400000)) return;
      }
      refresh.disabled = true;
      box.setAttribute("aria-busy", "true");
      if (!data) info.textContent = "正在加载访问量…";
      const slow = setTimeout(() => {
        if (!data && box.isConnected) info.textContent = "网络较慢，正在加载访问量…";
      }, 8000);
      try {
        if (!regionRequest) {
          regionRequest = fetchVisitRegions(manual).then(result => {
            if (!usable(result)) throw new Error("regions");
            lastData = result; lastReadAt = Date.now();
            return result;
          }).finally(() => { regionRequest = null; });
        }
        const result = await regionRequest;
        if (!box.isConnected) return;
        data = result;
        draw();
      } catch (_) {
        if (!box.isConnected) return;
        if (!data) info.textContent = "访问量暂时不可用，请点击刷新重试";
        else { draw(); info.textContent += " · 更新失败，显示上次统计"; }
      } finally {
        clearTimeout(slow);
        refresh.disabled = false;
        tabs.forEach(btn => { btn.disabled = !data || !!btn.dataset.period && !data[btn.dataset.period]; });
        box.setAttribute("aria-busy", "false");
      }
    }
    tabs.forEach(btn => btn.onclick = () => {
      if (btn.getAttribute("aria-pressed") === "true") return;
      period = btn.dataset.period || period;
      scope = btn.dataset.scope || scope;
      expanded = false;
      draw();
    });
    const place = e => e.target.closest("[data-place]")?.dataset.place;
    box.onpointerover = e => { if (e.pointerType !== "touch") highlight(place(e)); };
    box.onpointerleave = () => highlight(null);
    box.addEventListener("focusin", e => highlight(place(e)));
    box.addEventListener("focusout", () => highlight(null));
    box.onkeydown = e => { if (e.key === "Escape") highlight(null); };
    box.onclick = e => {
      const key = place(e);
      if (!key) return;
      if (tiles.contains(e.target)) {
        if (!expanded && rows.findIndex(r => r.key === key) >= 6) {
          expanded = true;
          drawList();
        }
        const row = list.querySelector(`[data-place="${key}"]`);
        if (row) {
          const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
          if (top < 0 || top + row.offsetHeight > list.clientHeight) {
            list.scrollTop += top - (list.clientHeight - row.offsetHeight) / 2;
          }
        }
      }
      highlight(null);
      highlight(key);
    };
    more.onclick = () => { expanded = !expanded; drawList(); };
    refresh.onclick = () => load(true);
    load();
  }


  function mount(root) {
    if (!root || root.querySelector(".visit-regions")) return;
    root.innerHTML = `
      <section class="visit-regions" aria-labelledby="region-heading">
        <div class="section-head">
          <h2 id="region-heading">全站页面打开次数</h2>
          <div class="region-scopes" role="group" aria-label="地图范围">
            <button type="button" data-scope="china" aria-pressed="true" class="active" disabled>中国地图</button>
            <button type="button" data-scope="world" aria-pressed="false" disabled>世界地图</button>
          </div>
          <div class="seg" role="group" aria-label="统计时段">
            <button type="button" data-period="today" aria-pressed="false" disabled>今天</button>
            <button type="button" data-period="week" aria-pressed="true" class="active" disabled>近 7 天</button>
            <button type="button" data-period="month" aria-pressed="false" disabled>近 30 天</button>
            <button type="button" data-period="all" aria-pressed="false" disabled>累计</button>
          </div>
        </div>
        <div class="region-content">
          <div class="region-map" hidden>
            <div class="region-tiles" role="group" aria-label="访问量分布示意图"></div>
            <span class="region-tip" role="tooltip" hidden></span>
            <div class="region-scale" aria-hidden="true">
              <i class="heat-0"></i>无访问<span>少</span>
              <i class="heat-1"></i><i class="heat-2"></i><i class="heat-3"></i><i class="heat-4"></i><i class="heat-5"></i>多
            </div>
          </div>
          <div class="region-ranking">
            <div class="region-meta">
              <span class="region-info" role="status"></span>
              <button class="icon-btn region-refresh" type="button" aria-label="刷新地区访问量" title="刷新地区访问量">${U.icon("refresh")}</button>
            </div>
            <ol id="region-list" aria-label="按访问次数排序"></ol>
            <button class="region-more" type="button" hidden aria-controls="region-list" aria-expanded="false"></button>
          </div>
        </div>
        <div class="region-foot">
          <span class="region-since" hidden></span>
          <span>按网络出口估算，统计页面打开次数（不含站内无刷新切换），不代表人数</span>
          <span class="region-updated"></span>
        </div>
      </section>
    `;
    mountVisitRegions(root.querySelector(".visit-regions"));
  }
  return { mount };
})();
