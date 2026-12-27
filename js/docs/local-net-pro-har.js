/* IT智汇 · HAR 证据离线分析。仅分析用户主动提供的文件，不访问其中的 URL。 */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) root.ITINetProHar = Object.freeze(api);
})(typeof globalThis === 'object' ? globalThis : this, function (root) {
  'use strict';
  const MAX_BYTES = 3 * 1024 * 1024;
  const MAX_ENTRIES = 1000;
  const MAX_MS = 7 * 86400 * 1000;
  const DISPLAY_ROWS = 12;
  const METHODS = new Set(['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS','CONNECT','TRACE']);
  const STAGES = ['blocked','dns','connect','send','wait','receive'];
  const STAGE_LABELS = {blocked:'阻塞',dns:'DNS',connect:'连接',send:'发送',wait:'等待',receive:'接收',ssl:'其中 TLS'};
  const own = (o, k) => o && Object.prototype.hasOwnProperty.call(o,k) ? o[k] : undefined;
  const obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const validMs = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= MAX_MS ? n : null;
  const msText = n => n === null ? '未记录' : Number(n.toFixed(2)).toLocaleString('en-US', {maximumFractionDigits:2}) + ' ms';
  const NUM_STATUS = s => Number.isInteger(s) && s >= 100 && s <= 599 ? s : null;
  const redirects = new Set([300,301,302,303,305,307,308]);
  const die = message => { throw new Error(message); };
  const pad = n => String(n).padStart(4,'0');
  const keys = ['1xx','2xx','3xx','4xx','5xx','无HTTP状态'];

  // HAR captures can contain IPs, credentials, request and response bodies. No original
  // input string is allowed into the result model. The hostname is only a temporary Map key.
  function anonymizeURL(raw, hosts) {
    if (typeof raw !== 'string' || raw.length > 8192 || /[\u0000-\u001f\u007f]/.test(raw) || !/^https?:\/\//i.test(raw))
      return {host:'未知主机',scheme:'未知'};
    try {
      const u = new URL(raw);
      if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname) return {host:'未知主机',scheme:'未知'};
      const key = u.hostname.toLowerCase().replace(/\.$/,'');
      if (!hosts.has(key)) hosts.set(key, '主机 ' + pad(hosts.size + 1));
      return {host:hosts.get(key),scheme:u.protocol==='https:'?'HTTPS':'HTTP'};
    } catch { return {host:'未知主机',scheme:'未知'}; }
  }
  function dateValue(s) {
    if (typeof s !== 'string' || s.length > 35) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/.exec(s);
    if (!m) return null;
    const [year, month, day, hour, minute, sec] = m.slice(1,7).map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
    if (year < 1900 || month < 1 || month > 12 || day < 1 || day > days[month-1] || hour > 23 || minute > 59 || sec > 59) return null;
    if (m[7]!=='Z' && (+m[7].slice(1,3)>23 || +m[7].slice(4)>59)) return null;
    const n = Date.parse(s);
    return Number.isFinite(n) ? n : null;
  }
  function parseHAR(text) {
    if (typeof text !== 'string') die('请选择 HAR / JSON 文件或粘贴 HAR 文本。');
    if (text.length > MAX_BYTES || new TextEncoder().encode(text).byteLength > MAX_BYTES) die('HAR 超过 3 MiB 限制，请在浏览器开发者工具筛选后重新导出。');
    if (!text.trim()) die('请选择 HAR / JSON 文件或粘贴 HAR 文本。');
    let json;
    try { json = JSON.parse(text.replace(/^\uFEFF/,'')); } catch { die('无法解析 HAR JSON，请确认导出格式正确。'); }
    const log = own(json,'log'), entries = own(log,'entries');
    if (!obj(json) || !obj(log) || !Array.isArray(entries)) die('不是有效的 HAR 结构（缺少 log.entries）。');
    if (entries.length > MAX_ENTRIES) die('请求条数超过 1000，请先筛选并重新导出。');
    if (!entries.length) die('HAR 中没有请求记录。');
    if (entries.some(e=>!obj(e))) die('HAR 含无效请求记录，请检查文件。');

    const hosts = new Map();
    const counts = Object.fromEntries(keys.map(k=>[k,0]));
    const times = entries.map(e=>dateValue(own(e,'startedDateTime')));
    let first = null;
    for (const time of times) if (time !== null && (first===null || time<first)) first=time;
    let redirection=0, notModified=0, unknownDuration=0, unknownStart=0, noStatus=0, inconsistent=0;
    const rows = entries.map((e,i)=>{
      const req=own(e,'request'), res=own(e,'response'), rawTimings=own(e,'timings');
      const info=anonymizeURL(own(req,'url'),hosts);
      const methodValue=own(req,'method');
      const method=typeof methodValue === 'string' && METHODS.has(methodValue) ? methodValue : '未知';
      const status=NUM_STATUS(own(res,'status'));
      const group=status===null?'无HTTP状态':Math.floor(status/100)+'xx';
      counts[group]++;
      if (status===null) noStatus++;
      if (status!==null && redirects.has(status)) redirection++;
      if (status===304) notModified++;
      const duration=validMs(own(e,'time'));
      if(duration===null) unknownDuration++;
      let start=first!==null && times[i]!==null ? validMs(times[i]-first) : null;
      if(start===null) unknownStart++;

      const phases={};
      let stageSum=0, knownPhases=0, mismatch=false;
      for(const stage of STAGES){
        const value=validMs(own(rawTimings,stage));
        phases[stage]=value;
        if(value!==null){stageSum+=value;knownPhases++;}
      }
      // HAR ssl 是 connect 中已经包含的子阶段，不能再计入各阶段之和。
      let ssl=validMs(own(rawTimings,'ssl'));
      if(ssl!==null && phases.connect!==null && ssl>phases.connect+0.01){ssl=null;mismatch=true;}
      phases.ssl=ssl;
      if(duration!==null && knownPhases>0){
        const tolerance=Math.max(2, duration*0.02);
        // 仅在已知阶段累计超出总值，或六阶段都记录但差异过大时标记。
        if(stageSum>duration+tolerance || (knownPhases===STAGES.length && Math.abs(stageSum-duration)>tolerance)) mismatch=true;
      }
      if(mismatch) inconsistent++;
      // Only a whitelist of fixed strings, booleans and validated numerical values leave this function.
      return {id:'请求 '+pad(i+1),host:info.host,scheme:info.scheme,method,status,group,start,duration,phases,
        mismatch,knownPhases};
    });
    const measured=rows.filter(r=>r.duration!==null).sort((a,b)=>b.duration-a.duration);
    const slowest=measured.slice(0,DISPLAY_ROWS);
    const unmeasured=rows.filter(r=>r.duration===null).slice(0,Math.max(0,DISPLAY_ROWS-slowest.length));
    const sample=slowest.concat(unmeasured);
    const sum=measured.length?measured.reduce((a,r)=>a+r.duration,0):null;
    const validStarts=rows.filter(r=>r.start!==null&&r.duration!==null);
    const windowMs=validStarts.length?Math.max(...validStarts.map(r=>r.start+r.duration)):null;
    return {
      total:entries.length, hostCount:hosts.size, counts, redirection, notModified, noStatus, unknownDuration, unknownStart, inconsistent,
      measuredCount:measured.length, sum, windowMs, windowPartial:validStarts.length!==rows.length,
      top:sample
    };
  }
  function report(result) {
    const r=result;
    const lines=[
      'IT智汇 · 本地 HAR 脱敏摘要',
      '请求总数：'+r.total+'；已识别匿名主机：'+r.hostCount,
      'HTTP状态：'+keys.map(k=>k+' '+r.counts[k]).join(' / '),
      'HTTP 4xx/5xx：'+(r.counts['4xx']+r.counts['5xx'])+'；重定向类状态：'+r.redirection+'；304：'+r.notModified+'；无HTTP状态：'+r.noStatus,
      '可用时长记录：'+r.measuredCount+'/'+r.total+'；未记录时长：'+r.unknownDuration+'；未记录相对开始：'+r.unknownStart+'；阶段口径不一致：'+r.inconsistent,
      '全部已记录耗时相加：'+msText(r.sum)+'（请求可并行，不是页面加载耗时）',
      '相对请求覆盖区间：'+msText(r.windowMs)+(r.windowPartial?'（部分记录缺失）':'')+'（不是页面可用时间）',
      '',
      '耗时前 '+DISPLAY_ROWS+' 条（不足则补充未知时长记录）',
      ...r.top.map(e=>[e.id,e.host,e.scheme,e.method,e.status===null?'未记录 HTTP 状态':String(e.status),'相对开始 '+msText(e.start),'耗时 '+msText(e.duration),
        STAGES.concat('ssl').map(k=>STAGE_LABELS[k]+' '+msText(e.phases[k])).join(' / '),e.mismatch?'阶段口径不一致，请核对原始 HAR':''].filter(Boolean).join(' | ')),
      '',
      '说明：HAR 是浏览器记录的历史证据，不执行任何网络检测；DNS、TLS 等未记录/负值不等于 0；TLS 包含在 connect 中，不重复累计。HTTP 错误不等于网络故障；无状态可能为失败、取消或未记录。3xx 状态不证明重定向链路完整。',
      '建议：先查看 4xx/5xx、无状态与耗时项，结合 DevTools Timing、DNS/连接/代理与服务器日志核实。仅凭阶段等待不能判定服务器慢。',
      '隐私：摘要不含原始 URL、主机名、查询参数、请求/响应头、Cookie、正文、文件名或捕获绝对时间。匿名编号只对本次文件有效。'
    ];
    return lines.join('\n');
  }
  function exampleText(){
    const base='2026-01-01T00:00:00.000Z';
    const row=(method,url,status,time,started,timings)=>({startedDateTime:started,request:{method,url,headers:[]},response:{status},time,timings});
    return JSON.stringify({log:{version:'1.2',entries:[
      row('GET','https://example.invalid/api?a=demo',200,580,base,{blocked:2,dns:8,connect:50,send:5,wait:480,receive:35,ssl:30}),
      row('POST','https://example.invalid/orders',503,1900,'2026-01-01T00:00:00.080Z',{blocked:5,dns:-1,connect:-1,send:10,wait:1850,receive:35,ssl:-1}),
      row('GET','https://assets.invalid/cache',304,12,'2026-01-01T00:00:00.110Z',{blocked:0,dns:-1,connect:-1,send:1,wait:11,receive:0,ssl:-1}),
      row('GET','https://example.invalid/redirect',302,115,'2026-01-01T00:00:00.130Z',{blocked:0,dns:-1,connect:-1,send:5,wait:105,receive:5,ssl:-1}),
      row('GET','https://api.invalid/cancelled',0,-1,'2026-01-01T00:00:00.210Z',{blocked:-1,dns:-1,connect:-1,ssl:-1,send:-1,wait:-1,receive:-1})
    ]}},null,2);
  }

  function mount(host,core){
    if(!host || typeof host.querySelector !== 'function') return ()=>{};
    const doc=host.ownerDocument || root.document;
    host.innerHTML =
      '<div class="ln-workhead"><small>HTTP / API · 离线证据</small><h3>HAR 网络请求分析</h3><p>导入浏览器开发者工具导出的 HAR，按状态、耗时与阶段定位排查方向。只分析已采集记录，不重新访问地址。</p></div>'+
      '<div class="ln-fields"><label class="ln-field"><span>选择本地 HAR / JSON 文件（最多 3 MiB、1000 请求）</span><input type="file" accept=".har,.json,application/json" data-har-file></label>'+
      '<label class="ln-field"><span>或粘贴 HAR JSON（分析成功后清除原文）</span><textarea rows="4" maxlength="'+MAX_BYTES+'" spellcheck="false" autocomplete="off" placeholder="仅本地读取，不保存原始内容" data-har-text></textarea></label></div>'+
      '<p class="ln-hint">建议在 DevTools → Network 导出 HAR (sanitized)。本工具会额外删除结果中的原始地址、文件名、认证信息、请求/响应头及正文；仅输出匿名编号及统计值。导入仍有敏感信息风险，请勿粘贴不需要的内容。</p>'+
      '<div class="ln-actions"><button type="button" class="ln-primary" data-har-analyze>本地分析</button><button type="button" class="ln-example" data-har-example>加载模拟示例</button><button type="button" data-har-clear>清空</button></div>'+
      '<div class="ln-pro-status" role="status" aria-live="polite" data-har-status>等待导入文件或文本。</div>'+
      '<section class="ln-answer" data-har-results hidden aria-label="HAR 脱敏分析结果">'+
      '<div class="ln-answer-head"><h4>本次证据摘要</h4><div class="ln-actions"><button type="button" data-har-copy>复制脱敏摘要</button><button type="button" data-har-export>导出 TXT 报告</button></div></div>'+
      '<div data-har-summary></div><p class="ln-hint">耗时条显示相对本次最长单个请求的时长；不代表并发时间线。未记录不显示为零，TLS 不重复计入连接。</p>'+
      '<div class="ln-pro-table-wrap" tabindex="0" aria-label="慢请求表，可横向滚动"><table class="ln-pro-table"><caption>耗时前 '+DISPLAY_ROWS+' 条（含补充未知项）</caption><thead><tr><th scope="col">请求 / 主机</th><th scope="col">协议 / 方法</th><th scope="col">HTTP 状态</th><th scope="col">相对开始</th><th scope="col">总耗时</th><th scope="col">阶段耗时</th></tr></thead><tbody data-har-rows></tbody></table></div>'+
      '<p class="ln-hint">状态码 0 或缺失只表示此 HAR 没有有效 HTTP 状态，可能失败、取消或无法记录；3xx 不等于完整跳转链。HAR 不证明远程可达，也不能单独定位服务器问题。</p>'+
      '<details><summary>预览将复制或导出的脱敏摘要</summary><pre class="ln-pro-report" data-har-preview tabindex="0"></pre></details></section>'+
      '<p class="ln-hint">参考：Chrome DevTools Network features reference（Export requests as HAR / Timing），developer.chrome.com/docs/devtools/network/reference/ 。仅作本地历史记录分析。</p>';
    const q=s=>host.querySelector(s);
    const file=q('[data-har-file]'), input=q('[data-har-text]'), status=q('[data-har-status]'), results=q('[data-har-results]'), table=q('[data-har-rows]'), summary=q('[data-har-summary]'), preview=q('[data-har-preview]');
    const copyBtn=q('[data-har-copy]'), exportBtn=q('[data-har-export]');
    const listeners=[], urls=new Set();
    let generation=0, disposed=false, last=null;
    function on(el,type,fn){el.addEventListener(type,fn);listeners.push([el,type,fn]);}
    function node(tag,text,cls){const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
    function setStatus(text){status.textContent=text;}
    function clearResult(){last=null;results.hidden=true;summary.replaceChildren();table.replaceChildren();preview.textContent='';}
    function reset(text){generation++;file.value='';input.value='';clearResult();setStatus(text||'已清空本地输入。');}
    function render(r,isExample){
      clearResult();
      last=r;
      const list=node('dl',undefined,'ln-list');
      const rows=[
        ['请求总数',String(r.total)],['匿名主机数',String(r.hostCount)],
        ['HTTP 状态分布',keys.map(k=>k+' '+r.counts[k]).join(' / ')],
        ['HTTP错误 / 无状态',String(r.counts['4xx']+r.counts['5xx'])+' / '+r.noStatus],
        ['重定向类状态 / 304',String(r.redirection)+' / '+r.notModified],
        ['时长已记录 / 未记录',String(r.measuredCount)+' / '+r.unknownDuration],
        ['相对起始未知 / 阶段口径不一致',String(r.unknownStart)+' / '+r.inconsistent],
        ['已记录请求耗时合计',msText(r.sum)+'（并行请求不可当页面加载时长）'],
        ['相对请求覆盖区间',msText(r.windowMs)+(r.windowPartial?'（部分记录缺失）':'')+'（非页面可用时间）']
      ];
      for(const [label,value] of rows) {
        const div=node('div');
        div.append(node('dt',label),node('dd',value));list.append(div);
      }
      summary.append(list);
      const maxDuration=Math.max(1,...r.top.map(e=>e.duration===null?0:e.duration));
      for(const e of r.top){
        const tr=node('tr');
        const ident=node('th',e.id);ident.scope='row';ident.append(node('br'),node('small',e.host));tr.append(ident);
        tr.append(node('td',e.scheme+' / '+e.method),node('td',e.status===null?'无 HTTP 状态':String(e.status)),node('td',msText(e.start)));
        const elapsed=node('td',msText(e.duration));
        if(e.duration!==null){const meter=node('progress');meter.max=maxDuration;meter.value=e.duration;meter.setAttribute('aria-label','请求耗时 '+msText(e.duration)+'（本次最长 '+msText(maxDuration)+'）');elapsed.append(node('br'),meter);}
        tr.append(elapsed);
        const stages=node('td');
        stages.textContent=STAGES.concat('ssl').map(k=>STAGE_LABELS[k]+': '+msText(e.phases[k])).join(' · ');
        if(e.mismatch)stages.append(node('br'),node('strong','阶段口径不一致'));
        tr.append(stages);table.append(tr);
      }
      preview.textContent=report(r)+(isExample?'\n\n（当前为模拟示例；不是实测。）':'');
      results.hidden=false;
      setStatus(isExample?'已分析模拟示例，不代表真实网络检测。':'已完成本地分析；原始输入已清除。');
    }
    function analyze(text,isExample,token){
      if(disposed||token!==generation)return;
      try{ const r=parseHAR(text); input.value=''; file.value=''; render(r,isExample); }
      catch(err){ clearResult(); setStatus(err instanceof Error ? err.message : '无法完成分析。'); }
    }
    on(input,'input',()=>{generation++;file.value='';clearResult();setStatus('文本已修改，请重新分析。');});
    on(file,'change',async()=>{
      const token=++generation; clearResult();input.value='';
      const f=file.files&&file.files[0];
      if(!f){setStatus('未选择文件。');return;}
      if(!/\.(?:har|json)$/i.test(f.name)||f.size>MAX_BYTES){file.value='';setStatus('请选择不超过 3 MiB 的 .har 或 .json 文件。');return;}
      setStatus('正在读取本地文件…');
      try{const content=await f.text();if(!disposed&&token===generation){file.value='';analyze(content,false,token);}}
      catch{if(!disposed&&token===generation){file.value='';setStatus('无法读取文件，请重新选择。');}}
    });
    on(q('[data-har-analyze]'),'click',()=>{const token=++generation;clearResult();file.value='';analyze(input.value,false,token);});
    on(q('[data-har-example]'),'click',()=>{reset();analyze(exampleText(),true,generation);});
    on(q('[data-har-clear]'),'click',()=>reset());
    on(copyBtn,'click',async()=>{
      if(!last||disposed)return;
      const token=generation;
      const content=preview.textContent;
      try{
        if(!root.navigator||!root.navigator.clipboard||typeof root.navigator.clipboard.writeText!=='function')throw Error('clipboard');
        await root.navigator.clipboard.writeText(content);
        if(!disposed&&generation===token)setStatus('已复制脱敏摘要。');
      }catch{if(!disposed&&generation===token){preview.parentElement.open=true;preview.focus();setStatus('浏览器不允许自动复制；已打开脱敏摘要，可手动选择复制。');}}
    });
    on(exportBtn,'click',()=>{
      if(!last||disposed)return;
      let url=null;
      try{
        url=root.URL.createObjectURL(new Blob([preview.textContent],{type:'text/plain;charset=utf-8'}));
        urls.add(url);
        const a=node('a');a.href=url;a.download='IT智汇-HAR-脱敏摘要.txt';a.hidden=true;host.append(a);a.click();a.remove();
        setStatus('已生成脱敏 TXT 报告。');
        setTimeout(()=>{if(urls.delete(url))root.URL.revokeObjectURL(url);},1000);
      }catch{if(url&&urls.delete(url))root.URL.revokeObjectURL(url);setStatus('导出失败，可复制脱敏摘要。');}
    });
    return ()=>{
      disposed=true;generation++;listeners.forEach(([el,type,fn])=>el.removeEventListener(type,fn));listeners.length=0;
      file.value='';input.value='';clearResult();urls.forEach(url=>root.URL.revokeObjectURL(url));urls.clear();
      host.replaceChildren();
    };
  }
  return {parseHAR,report,exampleText,mount,MAX_BYTES,MAX_ENTRIES};
});
