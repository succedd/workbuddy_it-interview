/* IT智汇原创 · 浏览器本地专业地址规划；RFC 4632 / RFC 3021 / RFC 4291 / RFC 7421。 */
(function (root) {
  "use strict";
  const nodeCore = typeof module === "object" && module.exports ? require("../local-net.js") : null;
  const coreFor = c => { c = c || nodeCore; if (!c || typeof c.network !== "function" || typeof c.fmt !== "function") throw new Error("地址计算组件未加载。"); return c; };
  const MAX_ROWS = 100, MAX_TEXT = 24000, MAX_VISIBLE = 200;
  const err = text => { throw new Error(text); };
  const pow = bits => 1n << BigInt(bits);
  const bitLength = n => n === 0n ? 0 : n.toString(2).length;
  const cidr = (n, c) => c.fmt(n.lo, n.w) + "/" + n.p;
  const lines = raw => {
    raw = String(raw ?? "");
    if (raw.length > MAX_TEXT) err("输入超过 24,000 字符，请分批处理。");
    const result = raw.split(/\r\n|\n|\r/).map((v, i) => ({ v: v.trim(), line: i + 1 })).filter(x => x.v);
    if (!result.length) err("请至少输入一行。");
    if (result.length > MAX_ROWS) err("每次最多处理 " + MAX_ROWS + " 行，请分批操作。");
    return result;
  };
  function parsedNetwork(value, c, where) {
    try { return c.network(String(value ?? "")); }
    catch (e) { err(where + "：" + e.message); }
  }
  function block(lo, p, w) {
    const count = pow(w - p);
    return { lo, hi: lo + count - 1n, count, p, w };
  }
  // 最大对齐块分解闭区间，最多 2*w 块，不枚举单个地址。
  function intervalBlocks(lo, hi, w) {
    if (![32, 128].includes(w) || typeof lo !== "bigint" || typeof hi !== "bigint" ||
        lo < 0n || hi < lo || hi >= pow(w)) err("地址区间不合法。");
    const out = [];
    while (lo <= hi) {
      const fit = bitLength(hi - lo + 1n) - 1;
      const alignment = lo === 0n ? w : bitLength(lo & -lo) - 1;
      const p = w - Math.min(fit, alignment);
      const b = block(lo, p, w);
      out.push(b); lo = b.hi + 1n;
    }
    return out;
  }
  function demandRows(raw) {
    return lines(raw).map(({ v, line }, ordinal) => {
      const parts = v.split(/[,，\t]/).map(s => s.trim());
      if (parts.length !== 2 || !parts[0] || parts[0].length > 80 || /[\x00-\x1f\x7f]/.test(parts[0])) err("第 " + line + " 行：请填写 名称,需求数（名称 1–80 字符）。");
      if (!/^[1-9]\d{0,38}$/.test(parts[1])) err("第 " + line + " 行：需求数须为正整数，不含小数、指数、前导零。");
      const demand = BigInt(parts[1]);
      if (demand > pow(128)) err("第 " + line + " 行：超过 128 位地址空间容量。");
      return { label: parts[0], demand, line, ordinal };
    });
  }
  function allocateVLSM(parent, raw, mode = "hosts", c) {
    c = coreFor(c);
    const base = parsedNetwork(parent, c, "父网段");
    if (!String(parent).includes("/") && !/\s/.test(String(parent).trim())) err("父网段必须明确填写 CIDR 前缀或 IPv4 掩码。");
    if (!["hosts", "point", "addresses", "slaac"].includes(mode)) err("容量模式无效。");
    if (base.w === 32 && !["hosts", "point"].includes(mode)) err("IPv4 请选择常规主机或明确的点对点模式。");
    if (base.w === 128 && !["addresses", "slaac"].includes(mode)) err("IPv6 请选择数学地址容量或 /64 子网数模式。");
    if (mode === "slaac" && base.p > 64) err("该父网段短于一个完整 /64 的容量，无法分配 /64 子网。");
    const req = demandRows(raw).map(r => {
      let need = r.demand;
      if (mode === "hosts" || mode === "point") need += mode === "point" && r.demand === 2n ? 0n : 2n;
      if (mode === "slaac") need *= pow(64);
      if (need > base.count) err("第 " + r.line + " 行：单项需求超出父网段数学容量（含必要保留/对齐）。");
      const bits = bitLength(need - 1n);
      const size = pow(bits);
      return { ...r, p: base.w - bits, size };
    });
    // 降序块大小；相同需求保持输入顺序。先校验总容量，任何失败不返回部分方案。
    const used = req.reduce((sum, r) => sum + r.size, 0n);
    if (used > base.count) err("总需求按 CIDR 向上取整后需要 " + used + " 个地址，超过父网段 " + base.count + " 个地址；未分配任何子网。");
    let cursor = base.lo;
    const rows = [...req].sort((a, b) => a.size === b.size ? a.ordinal - b.ordinal : a.size > b.size ? -1 : 1).map((r, allocIndex) => {
      if (cursor % r.size !== 0n || cursor + r.size - 1n > base.hi) err("内部对齐校验未通过，未生成部分方案。");
      const net = block(cursor, r.p, base.w);
      cursor = net.hi + 1n;
      const conventional = base.w === 32 && net.p < 31;
      const first = conventional ? net.lo + 1n : net.lo;
      const last = conventional ? net.hi - 1n : net.hi;
      const capacity = mode === "slaac" ? net.count / pow(64) : conventional ? net.count - 2n : net.count;
      return { ...r, ...net, cidr: cidr(net, c), first, last, capacity, unusedCapacity: capacity - r.demand,
        allocIndex: allocIndex + 1, endpointNote: conventional ? "常规IPv4主机范围" : mode === "point" && net.p === 31 ? "RFC 3021 点对点两端" : "地址边界（不保证全部可分配）" };
    }).sort((a,b) => a.ordinal-b.ordinal);
    const free = base.count - used;
    return { base, parent: cidr(base,c), normalized: base.n !== base.lo, mode, rows, used, free,
      freeBlocks: free ? intervalBlocks(cursor, base.hi, base.w).map(b => ({...b,cidr:cidr(b,c)})) : [] };
  }
  function parseBatch(raw, c) {
    c = coreFor(c);
    return lines(raw).map(({ v, line }, ordinal) => {
      const parts = v.split(/[,，\t]/).map(s=>s.trim());
      if (parts.length > 2 || !parts[parts.length-1] || (parts.length===2 && (!parts[0] || parts[0].length>80 || /[\x00-\x1f\x7f]/.test(parts[0])))) err("第 " + line + " 行：填写 CIDR 或 名称,CIDR。");
      const n=parsedNetwork(parts[parts.length-1], c, "第 " + line + " 行");
      return { ...n, line, ordinal, label:parts.length===2 ? parts[0] : "第 "+line+" 行", input:parts[parts.length-1], cidr:cidr(n,c), normalized:n.n!==n.lo };
    });
  }
  function conflicts(raw, c) {
    c = coreFor(c);
    const networks = parseBatch(raw, c), pairs = [];
    for (let i=0; i<networks.length; ++i) for (let j=i+1; j<networks.length; ++j) {
      const a=networks[i], b=networks[j];
      if (a.w!==b.w || a.hi<b.lo || b.hi<a.lo) continue;
      const start = a.lo>b.lo?a.lo:b.lo, end=a.hi<b.hi?a.hi:b.hi;
      const relation = a.lo===b.lo && a.hi===b.hi ? "重复（规范化后相同）" :
        a.lo<=b.lo && a.hi>=b.hi ? "A 包含 B" : b.lo<=a.lo && b.hi>=a.hi ? "B 包含 A" : "区间相交";
      pairs.push({a,b,relation,start,end,count:end-start+1n,w:a.w});
    }
    return { networks,pairs };
  }
  // 只合并有交集或紧邻的闭区间，再精确转为最少前缀；从不补齐中间空洞。
  function aggregate(raw, c) {
    c = coreFor(c);
    const networks=parseBatch(raw,c), output=[], totals={32:0n,128:0n};
    for (const w of [32,128]) {
      const ordered=networks.filter(n=>n.w===w).sort((a,b)=>a.lo===b.lo?(a.hi>b.hi?-1:a.hi<b.hi?1:0):a.lo<b.lo?-1:1);
      const unions=[];
      for (const n of ordered) {
        const prev=unions.at(-1);
        if (prev && n.lo<=prev.hi+1n) { if(n.hi>prev.hi) prev.hi=n.hi; }
        else unions.push({lo:n.lo,hi:n.hi});
      }
      for (const u of unions) {
        totals[w]+=u.hi-u.lo+1n;
        for (const b of intervalBlocks(u.lo,u.hi,w)) output.push({...b,cidr:cidr(b,c)});
      }
    }
    return {networks,rows:output,totals};
  }
  function rangeToCIDRs(start,end,c) {
    c=coreFor(c);
    if (/[\/\s]/.test(String(start??"").trim()) || /[\/\s]/.test(String(end??"").trim())) err("起止值必须为单个 IP 地址，不含前缀或掩码。");
    const a=parsedNetwork(start,c,"起始地址"), b=parsedNetwork(end,c,"结束地址");
    if(a.w!==b.w) err("起止地址须使用同一地址族。");
    if(a.n>b.n) err("起始地址不能大于结束地址。");
    return {w:a.w,start:a.n,end:b.n,count:b.n-a.n+1n,rows:intervalBlocks(a.n,b.n,a.w).map(n=>({...n,cidr:cidr(n,c)}))};
  }
  function ptrName(address,c) {
    c=coreFor(c);
    if (/[\/\s]/.test(String(address??"").trim())) err("请输入单个 IP 地址，不含前缀或掩码。");
    const a=parsedNetwork(address,c,"IP 地址");
    const label=a.w===32?c.fmt4(a.n).split(".").reverse().join(".")+".in-addr.arpa.":
      a.n.toString(16).padStart(32,"0").split("").reverse().join(".")+".ip6.arpa.";
    return {w:a.w,address:c.fmt(a.n,a.w),ptr:label};
  }
  function macFormats(raw) {
    const s=String(raw??"").trim().toLowerCase();
    if(!/^(?:[0-9a-f]{12}|[0-9a-f]{2}(?::[0-9a-f]{2}){5}|[0-9a-f]{2}(?:-[0-9a-f]{2}){5}|[0-9a-f]{4}(?:\.[0-9a-f]{4}){2})$/.test(s)) err("请输入有效的 48 位 MAC 地址（12 位十六进制、冒号、连字符或三组点分格式）。");
    const compact=s.replace(/[:.-]/g,""), octets=compact.match(/../g);
    const first=parseInt(octets[0],16), modified=[(first^2).toString(16).padStart(2,"0"),...octets.slice(1,3),"ff","fe",...octets.slice(3)];
    const iid=modified.join("").match(/.{4}/g).join(":");
    return {compact,colon:octets.join(":"),dash:octets.join("-"),dotted:compact.match(/.{4}/g).join("."),iid,eui64:modified.join(":"),group:!!(first&1),local:!!(first&2)};
  }
  // CSV 单元格既按 RFC 4180 转义，也防止 Excel 等把文本名称当公式执行。
  function safeCell(value) {
    const s=String(value??"");
    return /^[\s\x00-\x1f\x7f]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s) ? "'"+s : s;
  }
  const makeCSV = rows => "\uFEFF"+rows.map(row=>row.map(value=>'"'+safeCell(value).replace(/"/g,'""')+'"').join(",")).join("\r\n")+"\r\n";
  const makeTSV = rows => rows.map(row=>row.map(value=>safeCell(value).replace(/[\t\r\n]/g," ")).join("\t")).join("\n");
  const family = w => w===32?"IPv4":"IPv6";
  const view = (headers, rows, title, info, notes = []) => ({headers,rows,title,info,notes});
  function calculate(mode, data, c) {
    c = coreFor(c);
    if(mode==="vlsm") {
      const r=allocateVLSM(data.parent,data.demands,data.mode,c);
      const unit=data.mode==="slaac"?"/64 子网":"个";
      const notes=[r.normalized?"父网段已按前缀规范化为 "+r.parent+"（输入含主机位）。":"父网段 "+r.parent, "按块大小降序分配；表格按输入顺序展示。"];
      if(r.mode==="point") notes.push("仅需求恰好为 2 的项目使用 /31，适用于明确的 RFC 3021 点对点链路；其他需求仍按常规局域网计算。");
      if(r.mode==="addresses") notes.push("IPv6 为数学地址容量，不扣首尾；不等同可配置主机数或 SLAAC 设计建议（常见 SLAAC 链路使用 /64）。");
      if(r.mode==="slaac") notes.push("每项需求为 /64 子网个数，容量与剩余需求亦按 /64 数；不表示逐个接口的地址可用性。");
      if(r.base.w===32) notes.push("未使用的主机容量不包含已扣除的网络与广播地址；未分配原始地址是父网段剩余空间。");
      if(r.freeBlocks.length) notes.push("未分配空间精确 CIDR："+r.freeBlocks.map(b=>b.cidr).join("，"));
      else notes.push("父网段没有未分配地址空间。");
      return view(["序号","名称","分配顺序","需求（"+unit+"）","分配 CIDR","范围起始","范围末尾","子网地址总数","容量（"+unit+"）","余量（"+unit+"）","边界说明"],
        r.rows.map(x=>[x.ordinal+1,x.label,x.allocIndex,x.demand,x.cidr,c.fmt(x.first,x.w),c.fmt(x.last,x.w),x.count,x.capacity,x.unusedCapacity,x.endpointNote]),
        "分配完成 · "+r.rows.length+" 项","已分配原始地址 "+r.used+" · 未分配原始地址 "+r.free,notes);
    }
    if(mode==="conflict") {
      const r=conflicts(data.cidr,c), normalized=r.networks.filter(n=>n.normalized).length;
      return view(["A 行","A 名称","A 规范 CIDR","B 行","B 名称","B 规范 CIDR","关系","交集起始","交集结束","交集地址数"],
        r.pairs.map(x=>[x.a.line,x.a.label,x.a.cidr,x.b.line,x.b.label,x.b.cidr,x.relation,c.fmt(x.start,x.w),c.fmt(x.end,x.w),x.count]),
        r.pairs.length?"发现 "+r.pairs.length+" 对重复或包含":"未发现网段相交", "共 "+r.networks.length+" 项；"+normalized+" 项含主机位已规范化",
        ["仅检验数学地址区间，不表示实际网络的路由、权限或 VLAN 冲突。IPv4 与 IPv6 独立比较。", "规范化输入："+r.networks.map(n=>"第"+n.line+"行 "+n.cidr).join("，")]);
    }
    if(mode==="aggregate") {
      const r=aggregate(data.cidr,c);
      return view(["地址族","规范 CIDR","起始地址","结束地址","地址数"],r.rows.map(x=>[family(x.w),x.cidr,c.fmt(x.lo,x.w),c.fmt(x.hi,x.w),x.count]),
        "精确汇总 · "+r.networks.length+" 项 → "+r.rows.length+" 项","IPv4 并集地址 "+r.totals[32]+" · IPv6 并集地址 "+r.totals[128],
        ["覆盖范围严格等于输入并集，不扩展到未输入的地址。混合地址族分开汇总。","仅给出数学前缀建议，不自动配置或判断路由安全。"]);
    }
    if(mode==="range") {
      const r=rangeToCIDRs(data.start,data.end,c);
      return view(["规范 CIDR","起始地址","结束地址","地址数"],r.rows.map(x=>[x.cidr,c.fmt(x.lo,x.w),c.fmt(x.hi,x.w),x.count]),
        family(r.w)+" · "+r.rows.length+" 个精确 CIDR","闭区间共 "+r.count+" 个地址",
        ["两个端点均包含；无遗漏或额外地址。不枚举单个地址。"]);
    }
    if(mode==="identity") {
      if(data.identityKind==="ptr"){
        const r=ptrName(data.value,c);
        return view(["项目","结果"],[["输入地址",r.address],["反向 DNS 查询名",r.ptr]],
          family(r.w)+" · PTR 查询名","RFC 1035 / RFC 3596",["仅生成反向 DNS 查询名，未联网；不表示该 PTR 记录已配置或存在。"]);
      }
      if(data.identityKind==="mac"){
        const r=macFormats(data.value);
        return view(["格式","结果"],[["冒号格式",r.colon],["连字符格式",r.dash],["点分格式",r.dotted],["紧凑格式",r.compact],["I/G 位",r.group?"组地址":"单个站点地址标志"],["U/L 位",r.local?"本地管理标志":"全局管理标志"],["修正 EUI-64 字节",r.eui64],["接口标识 IID（非完整 IPv6）",r.iid]],
          "MAC-48 格式规范","本地格式计算",["U/L 与 I/G 仅为位标志，不代表厂商、唯一性或真实可达性。","IPv6 修正 EUI-64 按 RFC 4291 翻转 U/L 位并插入 FF:FE，仅供计算参考；不建议以此替代隐私地址方案。"]);
      }
      err("请选择计算类型。");
    }
    err("未知计算模式。");
  }
  function mount(host, core) {
    core=coreFor(core); if(!host || typeof host.querySelector!=="function" || !root?.document) err("无法打开地址规划面板。");
    const doc=host.ownerDocument, el=doc.createElement("div"); el.className="ln-pro-plan";
    el.innerHTML=`<header class="ln-workhead"><small>本地计算 · PROFESSIONAL IP</small><h3>专业 IP 规划</h3><p>VLSM 按需求分配、批量重叠检查、无额外覆盖的精确汇总和地址范围转换。数据仅在本页计算。</p></header>
<div class="ln-actions ln-pro-tabs" role="group" aria-label="专业 IP 规划工具">
  <button type="button" class="ln-primary" data-plan-tab="vlsm" aria-pressed="true">VLSM 需求分配</button>
  <button type="button" data-plan-tab="conflict" aria-pressed="false">批量网段检查</button>
  <button type="button" data-plan-tab="aggregate" aria-pressed="false">精确 CIDR 汇总</button>
  <button type="button" data-plan-tab="range" aria-pressed="false">地址范围转换</button>
  <button type="button" data-plan-tab="identity" aria-pressed="false">PTR / MAC 计算</button>
</div>
<form data-plan-form="vlsm" novalidate><div class="ln-fields">
<label class="ln-field"><span>父网段</span><input name="parent" maxlength="180" placeholder="192.0.2.0/24" autocomplete="off" spellcheck="false"></label>
<label class="ln-field"><span>容量模式</span><select name="mode"><option value="hosts">IPv4 常规可用主机</option><option value="point">IPv4 2端点用 /31（仅点对点）</option><option value="addresses">IPv6 数学地址容量</option><option value="slaac">IPv6 所需 /64 子网数</option></select></label></div>
<label class="ln-field ln-log-field"><span>每行：子网名称,所需数量</span><textarea name="demands" rows="5" maxlength="24000" spellcheck="false" placeholder="办公网,60&#10;访客网,30&#10;管理网,10"></textarea></label>
<p class="ln-hint">最多 100 项。IPv4 常规主机模式会扣除网络与广播地址；IPv6 地址数不等同接口可用数。</p>
<div class="ln-actions"><button type="submit" class="ln-primary">计算 VLSM</button><button type="button" data-plan-example="vlsm4" class="ln-example">IPv4 示例</button><button type="button" data-plan-example="vlsm6" class="ln-example">IPv6 /64 示例</button></div></form>
<form data-plan-form="conflict" hidden novalidate><label class="ln-field"><span>每行一个 CIDR，或 名称,CIDR</span><textarea name="cidr" rows="6" maxlength="24000" spellcheck="false" placeholder="办公网,192.0.2.0/25&#10;子网,192.0.2.64/26"></textarea></label>
<p class="ln-hint">最多 100 行；支持混合 IPv4、IPv6，分别检测包含、重复和重叠。未写前缀的单地址按 /32 或 /128。</p><div class="ln-actions"><button type="submit" class="ln-primary">检查网段冲突</button><button type="button" data-plan-example="conflict" class="ln-example">冲突示例</button></div></form>
<form data-plan-form="aggregate" hidden novalidate><label class="ln-field"><span>待汇总的网段（每行 CIDR，或 名称,CIDR）</span><textarea name="cidr" rows="6" maxlength="24000" spellcheck="false" placeholder="192.0.2.0/26&#10;192.0.2.64/26"></textarea></label><p class="ln-hint">仅汇总覆盖范围完全一致的前缀；不会因存在地址间隙而扩大覆盖。混合地址族分别处理。</p><div class="ln-actions"><button type="submit" class="ln-primary">精确汇总</button><button type="button" data-plan-example="aggregate" class="ln-example">间隙示例</button></div></form>
<form data-plan-form="range" hidden novalidate><div class="ln-fields"><label class="ln-field"><span>起始 IP</span><input name="start" maxlength="180" placeholder="192.0.2.5" autocomplete="off" spellcheck="false"></label><label class="ln-field"><span>结束 IP</span><input name="end" maxlength="180" placeholder="192.0.2.130" autocomplete="off" spellcheck="false"></label></div><p class="ln-hint">IPv4 或 IPv6，同地址族的闭区间，输出完整且最精简的 CIDR 集。</p><div class="ln-actions"><button type="submit" class="ln-primary">范围转 CIDR</button><button type="button" data-plan-example="range4" class="ln-example">IPv4 示例</button><button type="button" data-plan-example="range6" class="ln-example">IPv6 示例</button></div></form>
<form data-plan-form="identity" hidden novalidate><div class="ln-fields"><label class="ln-field"><span>计算类型</span><select name="identityKind"><option value="ptr">IP → PTR 反向查询名</option><option value="mac">MAC-48 格式 / 修正 EUI-64</option></select></label><label class="ln-field"><span>单个 IP 或 MAC 地址</span><input name="value" maxlength="180" placeholder="2001:db8::1 或 00:11:22:33:44:55" autocomplete="off" spellcheck="false"></label></div><p class="ln-hint">只做字符串和地址位计算；不联网查询 DNS 或 MAC 厂商。</p><div class="ln-actions"><button type="submit" class="ln-primary">规范地址</button><button type="button" data-plan-example="ptr4" class="ln-example">IPv4 PTR 示例</button><button type="button" data-plan-example="ptr6" class="ln-example">IPv6 PTR 示例</button><button type="button" data-plan-example="mac" class="ln-example">MAC 示例</button></div></form>
<div data-plan-status class="ln-status" role="status" aria-live="polite"></div>
<section data-plan-result class="ln-answer" aria-label="规划结果" hidden>
  <div class="ln-answer-head"><b>本次结果</b><div class="ln-actions"><button type="button" data-plan-copy class="ln-copy">复制表格</button><button type="button" data-plan-download class="ln-copy">导出 CSV</button></div></div>
  <div data-plan-summary class="ln-summary"></div><div data-plan-info class="ln-hint"></div><div data-plan-table class="ln-pro-table-wrap" style="overflow-x:auto;max-width:100%" tabindex="0" aria-label="规划表格（可横向滚动）"></div><ul data-plan-notes class="ln-notes"></ul>
</section>
<p class="ln-foot">数学规则：RFC 4632（CIDR）、RFC 3021（IPv4 /31 点对点）、RFC 4291 和 RFC 7421（IPv6 地址与 /64）、RFC 1035 / RFC 3596（反向 DNS 名称）。</p>`;
    host.appendChild(el);
    const q=s=>el.querySelector(s), qs=s=>[...el.querySelectorAll(s)];
    const status=q("[data-plan-status]"), result=q("[data-plan-result]"), summary=q("[data-plan-summary]"),
      info=q("[data-plan-info]"), table=q("[data-plan-table]"), notes=q("[data-plan-notes]");
    let mode="vlsm", latest=null, disposed=false, generation=0;
    const pendingURLs=new Map();
    function clear(message="") {
      latest=null; generation++; result.hidden=true; table.replaceChildren(); notes.replaceChildren(); summary.replaceChildren(); info.textContent=""; status.textContent=message;
    }
    function choose(next) {
      if(!["vlsm","conflict","aggregate","range","identity"].includes(next))return;
      mode=next; qs("[data-plan-tab]").forEach(b=>{const on=b.dataset.planTab===mode;b.setAttribute("aria-pressed", String(on));b.classList.toggle("ln-primary",on);});
      qs("[data-plan-form]").forEach(f=>f.hidden=f.dataset.planForm!==mode);
      clear();
    }
    function render(v) {
      latest=v; const h=doc.createElement("strong"); h.textContent=v.title; summary.appendChild(h); info.textContent=v.info;
      if(v.rows.length) {
        const t=doc.createElement("table");t.className="ln-pro-table";const thead=doc.createElement("thead"),thRow=doc.createElement("tr");
        for (const x of v.headers){const th=doc.createElement("th");th.scope="col";th.textContent=x;thRow.appendChild(th);}
        thead.appendChild(thRow);t.appendChild(thead);
        const tb=doc.createElement("tbody");
        for (const row of v.rows.slice(0,MAX_VISIBLE)){const tr=doc.createElement("tr");for(const val of row){const td=doc.createElement("td");td.textContent=String(val??"");tr.appendChild(td);}tb.appendChild(tr);}
        t.appendChild(tb);table.appendChild(t);
      } else { const p=doc.createElement("p");p.textContent="未发现相交的网段对。";table.appendChild(p); }
      const tips=[...v.notes];
      if(v.rows.length>MAX_VISIBLE) tips.unshift("屏幕仅预览前 "+MAX_VISIBLE+" 行；复制和 CSV 包含全部 "+v.rows.length+" 行。");
      for (const x of tips){const li=doc.createElement("li");li.textContent=x;notes.appendChild(li);}
      result.hidden=false;status.textContent="计算完成。";
    }
    const examples = {
      vlsm4:{ tab:"vlsm",parent:"192.0.2.0/24",mode:"hosts",demands:"办公网,60\n访客网,30\n管理网,10" },
      vlsm6:{ tab:"vlsm",parent:"2001:db8:100::/56",mode:"slaac",demands:"应用网,3\n管理网,1\n实验网,8" },
      conflict:{tab:"conflict",cidr:"办公网,192.0.2.0/25\n管理网,192.0.2.64/26\n重复,192.0.2.70/26\nIPv6,2001:db8::/64"},
      aggregate:{tab:"aggregate",cidr:"192.0.2.0/26\n192.0.2.64/26\n192.0.2.192/26\n2001:db8::/65\n2001:db8:0:0:8000::/65"},
      range4:{tab:"range",start:"192.0.2.5",end:"192.0.2.130"},range6:{tab:"range",start:"2001:db8::7",end:"2001:db8::30"},
      ptr4:{tab:"identity",identityKind:"ptr",value:"192.0.2.1"},ptr6:{tab:"identity",identityKind:"ptr",value:"2001:db8::1"},mac:{tab:"identity",identityKind:"mac",value:"00:11:22:33:44:55"}
    };
    function submit(e) {
      const f=e.target.closest("[data-plan-form]");if(!f||!el.contains(f))return;
      e.preventDefault();e.stopPropagation();clear();
      const data=Object.fromEntries(new root.FormData(f));
      try{ render(calculate(f.dataset.planForm,data,core)); }catch(e){status.textContent=e.message||"输入无效，请核对。";}
    }
    function onInput(e){if(e.target.closest("[data-plan-form]"))clear("输入已修改，请重新计算。");}
    async function onClick(e){
      const b=e.target.closest("button"); if(!b||!el.contains(b))return;
      if(b.dataset.planTab){choose(b.dataset.planTab);return;}
      if(b.dataset.planExample){
        const ex=examples[b.dataset.planExample]; if(!ex)return;
        choose(ex.tab);const f=q('[data-plan-form="'+mode+'"]');for(const [key,val] of Object.entries(ex))if(key!=="tab")f.elements[key].value=val;
        clear();try{render(calculate(mode,Object.fromEntries(new root.FormData(f)),core));status.textContent="已载入并计算示例。";}catch(e){status.textContent=e.message||"示例计算失败。";}return;
      }
      if(!latest)return;
      const data=[latest.headers,...latest.rows];
      if(b.hasAttribute("data-plan-copy")){
        // 格式化 TSV，绝不复制输入原文；当前结果快照。
        const seq=generation, txt=makeTSV(data);
        try{if(!root.navigator.clipboard?.writeText)throw Error();await root.navigator.clipboard.writeText(txt);if(!disposed&&generation===seq)status.textContent="已复制结果表格。";}
        catch{if(disposed||generation!==seq)return;status.textContent="浏览器限制剪贴板权限，请使用导出 CSV 获取完整结果。";}
      }
      if(b.hasAttribute("data-plan-download")){
        try{
          const u=root.URL.createObjectURL(new root.Blob([makeCSV(data)],{type:"text/csv;charset=utf-8"})), a=doc.createElement("a");
          a.href=u;a.download="IT智汇-IP规划-"+mode+".csv";el.appendChild(a);a.click();a.remove();
          const timer=root.setTimeout(()=>{root.URL.revokeObjectURL(u);pendingURLs.delete(u);},1000);pendingURLs.set(u,timer);
          status.textContent="已生成本地 CSV 文件。";
        }catch{status.textContent="浏览器暂不支持下载，请使用复制表格。";}
      }
    }
    el.addEventListener("input",onInput);el.addEventListener("change",onInput);el.addEventListener("submit",submit);el.addEventListener("click",onClick);
    return ()=>{if(disposed)return;disposed=true;clear();for(const [kind,fn] of [["input",onInput],["change",onInput],["submit",submit],["click",onClick]])el.removeEventListener(kind,fn); // 已触发的下载获准在浏览器处理，短延时释放。
      if(el.parentNode===host)el.remove();};
  }
  const api={mount,allocateVLSM,parseBatch,conflicts,aggregate,rangeToCIDRs,intervalBlocks,ptrName,macFormats,makeCSV,makeTSV,calculate};
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root) root.ITINetProPlan=Object.freeze(api);
})(typeof window==="object"?window:null);
