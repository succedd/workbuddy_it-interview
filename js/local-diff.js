/* IT智汇 · local config review. Independent, dependency-free implementation. */
(function (global) {
  'use strict';
  const MAX_CHARS = 1048576, MAX_BYTES = 1048576, MAX_LINES = 15000, PAGE = 60;
  function split(text) {
    if (typeof text !== 'string' || text.length > MAX_CHARS) throw new Error('每侧最多支持 1,048,576 个字符单位，请截取需要比较的配置段。');
    if (text.includes('\0')) throw new Error('检测到空字节，请选择 UTF-8 纯文本，而非二进制文件。');
    const lines = []; let pos = 0;
    const nl = /\r\n|[\r\n]/g;
    for (let match; (match = nl.exec(text));) {
      if (lines.length >= MAX_LINES) throw new Error('每侧最多支持 15,000 行，请按配置段分开比较。');
      lines.push({text:text.slice(pos, match.index), eol:true}); pos = nl.lastIndex;
    }
    if (pos < text.length) lines.push({text:text.slice(pos), eol:false});
    if (lines.length > MAX_LINES) throw new Error('每侧最多支持 15,000 行，请按配置段分开比较。');
    return lines;
  }
  // Small regions use exact LCS; large regions split on unique, order-preserving
  // anchors. A global work budget bounds pathological repeated-line inputs.
  function compare(before, after, ignoreWhitespace) {
    const left = split(before), right = split(after);
    const key = x => (ignoreWhitespace ? x.text.replace(/[ \t]+/g, '') : x.text) + (x.eol ? '\n' : '\0');
    const a = left.map(key), b = right.map(key), ops = [];
    let cellsLeft = 420000, scanLeft = 150000, probeLeft = 160000, coarse = false;
    function equal(i,j){ops.push({k:'=',i,j});}
    function cuts(i,ie,j,je){for(;i<ie;i++) ops.push({k:'-',i}); for(;j<je;j++) ops.push({k:'+',j});}
    function lcs(i,ie,j,je) {
      const n=ie-i,m=je-j,w=m+1,t=new Uint16Array((n+1)*w);
      for(let x=n-1;x>=0;x--) for(let y=m-1;y>=0;y--) {
        const p=x*w+y;t[p]=a[i+x]===b[j+y]?t[p+w+1]+1:Math.max(t[p+w],t[p+1]);
      }
      let x=0,y=0;
      while(x<n && y<m){const p=x*w+y;
        if(a[i+x]===b[j+y]) {equal(i+x,j+y);x++;y++;}
        else if(t[p+w]>=t[p+1]) {ops.push({k:'-',i:i+x++});}
        else {ops.push({k:'+',j:j+y++});}
      }
      cuts(i+x,ie,j+y,je);
    }
    function anchors(i,ie,j,je) {
      const ma=new Map(),mb=new Map(),pairs=[];
      for(let x=i;x<ie;x++) ma.set(a[x],ma.has(a[x])?-1:x);
      for(let y=j;y<je;y++) mb.set(b[y],mb.has(b[y])?-1:y);
      for(const [s,x] of ma) if(x>=0 && mb.has(s) && mb.get(s)>=0) pairs.push([x,mb.get(s)]);
      // LIS over right-side positions; map insertion order is left-side order.
      const tails=[],prev=new Int32Array(pairs.length);
      for(let k=0;k<pairs.length;k++){let lo=0,hi=tails.length;while(lo<hi){const mid=(lo+hi)>>1;
        if(pairs[tails[mid]][1]<pairs[k][1])lo=mid+1;else hi=mid;}
        prev[k]=lo?tails[lo-1]:-1; tails[lo]=k;}
      const seq=[];for(let k=tails.length?tails[tails.length-1]:-1;k>=0;k=prev[k])seq.push(pairs[k]);return seq.reverse();
    }
    // A short edit path can exist even if every line is repeated and none is
    // a unique anchor. Probe a bounded edit frontier before coarsening the block.
    function near(i,ie,j,je) {
      const n=ie-i,m=je-j,maxD=32,trace=[];
      if(Math.abs(n-m)>maxD || probeLeft<=0)return false;
      let last=new Map([[1,0]]);
      const value=(v,k)=>v.has(k)?v.get(k):-Infinity;
      function from(v,k,q){return k===-q || (k!==q && value(v,k-1)<value(v,k+1))?k+1:k-1;}
      for(let q=0;q<=maxD;q++){
        const cur=new Map();
        for(let k=-q;k<=q;k+=2){
          if(--probeLeft<0)return false;
          const pk=from(last,k,q);let x=value(last,pk)+(pk===k-1?1:0),y=x-k;
          if(!Number.isFinite(x)||x<0||y<0||x>n||y>m)continue;
          while(x<n && y<m && a[i+x]===b[j+y]){if(--probeLeft<0)return false;x++;y++;}
          cur.set(k,x);
          if(x===n && y===m){
            const rev=[];
            for(let z=q;z>0;z--){
              const k2=x-y,v=trace[z-1],p=from(v,k2,z),px=value(v,p),py=px-p;
              while(x>px && y>py){rev.push({k:'=',i:i+(--x),j:j+(--y)});}
              if(x===px)rev.push({k:'+',j:j+(--y)});else rev.push({k:'-',i:i+(--x)});
            }
            while(x>0 && y>0){rev.push({k:'=',i:i+(--x),j:j+(--y)});}
            for(let z=rev.length-1;z>=0;z--)ops.push(rev[z]);
            return true;
          }
        }
        trace.push(cur);last=cur;
      }
      return false;
    }
    function region(i,ie,j,je,depth) {
      while(i<ie && j<je && a[i]===b[j]) equal(i++,j++);
      let suffix=0;
      while(i<ie && j<je && a[ie-1]===b[je-1]){ie--;je--;suffix++;}
      const n=ie-i,m=je-j,cells=(n+1)*(m+1);
      if(!n || !m) cuts(i,ie,j,je);
      else if(cells<=65000 && cells<=cellsLeft){cellsLeft-=cells;lcs(i,ie,j,je);}
      else {
        const seq=(depth<12 && n+m<=scanLeft) ? (scanLeft-=n+m,anchors(i,ie,j,je)) : [];
        if(!seq.length){if(!near(i,ie,j,je)){coarse=true;cuts(i,ie,j,je);}}
        else {for(const [x,y] of seq){region(i,x,j,y,depth+1);equal(x,y);i=x+1;j=y+1;}region(i,ie,j,je,depth+1);}
      }
      for(let k=0;k<suffix;k++) equal(ie+k,je+k);
    }
    region(0,a.length,0,b.length,0);
    const rows=[],groups=[];let same=0,added=0,removed=0,modified=0;
    for(let p=0;p<ops.length;) {
      const o=ops[p];
      if(o.k==='='){rows.push({i:o.i,j:o.j,g:-1});p++;same++;continue;}
      const old=[],now=[],g=groups.length;groups.push(rows.length);
      while(p<ops.length && ops[p].k!=='='){const q=ops[p++];if(q.k==='-')old.push(q.i);else now.push(q.j);}
      modified+=Math.min(old.length,now.length);added+=Math.max(0,now.length-old.length);removed+=Math.max(0,old.length-now.length);
      for(let k=0;k<Math.max(old.length,now.length);k++)rows.push({i:old[k],j:now[k],g});
    }
    return {left,right,ops,rows,groups,same,added,removed,modified,coarse,ignoreWhitespace:!!ignoreWhitespace};
  }
  // Each span is {text,changed}; matching outer runs and short interior common
  // subsequences make multiple edits distinguishable without splitting emoji pairs.
  function intraline(s,t) {
    const join=(list,v,changed)=>{if(!v)return;const last=list[list.length-1];if(last && last.changed===changed)last.text+=v;else list.push({text:v,changed});};
    if(s.length+t.length>6000) return [[{text:s,changed:true}],[{text:t,changed:true}]];
    const a=Array.from(s),b=Array.from(t),out=[[],[]];let l=0,n=a.length,m=b.length;
    while(l<n && l<m && a[l]===b[l]) l++;
    while(n>l && m>l && a[n-1]===b[m-1]){n--;m--;}
    const pre=a.slice(0,l).join(''),end=a.slice(n).join('');
    join(out[0],pre,false);join(out[1],pre,false);
    const w=m-l+1,h=n-l+1;
    if(w*h>6000 || w===1 || h===1){join(out[0],a.slice(l,n).join(''),true);join(out[1],b.slice(l,m).join(''),true);}
    else {
      const dp=new Uint16Array(w*h);
      for(let i=n-1;i>=l;i--) for(let j=m-1;j>=l;j--){const p=(i-l)*w+j-l;dp[p]=a[i]===b[j]?dp[p+w+1]+1:Math.max(dp[p+1],dp[p+w]);}
      let i=l,j=l;
      while(i<n || j<m){const p=(i-l)*w+j-l;
        if(i<n && j<m && a[i]===b[j]){join(out[0],a[i++],false);join(out[1],b[j++],false);}
        else if(i<n && (j===m || dp[p+w]>=dp[p+1]))join(out[0],a[i++],true);
        else join(out[1],b[j++],true);
      }
    }
    join(out[0],end,false);join(out[1],end,false);return out;
  }
  // Canonical unified patch for LF-normalized text; never derive a patch from
  // a whitespace-ignored display. "No newline" markers apply to the actual side.
  function unifiedPatch(before,after) {
    const d=compare(before,after,false), o=d.ops;
    if(!d.groups.length)return '';
    const ranges=[];
    for(let k=0;k<o.length;k++)if(o[k].k!=='='){const s=Math.max(0,k-3),e=Math.min(o.length,k+4),last=ranges[ranges.length-1];
      if(last && s<=last[1])last[1]=e;else ranges.push([s,e]);}
    const out=['--- a/config','+++ b/config'];let ap=0,bp=0,k=0;
    for(const [s,e] of ranges){
      while(k<s){if(o[k].k!=='+')ap++;if(o[k].k!=='-')bp++;k++;}
      let an=0,bn=0;
      for(let z=s;z<e;z++){if(o[z].k!=='+')an++;if(o[z].k!=='-')bn++;}
      out.push('@@ -'+(an?ap+1:ap)+','+an+' +'+(bn?bp+1:bp)+','+bn+' @@');
      for(;k<e;k++){const q=o[k],line=q.k==='+'?d.right[q.j]:d.left[q.i];out.push((q.k==='='?' ':q.k)+line.text);
        if(!line.eol)out.push('\\ No newline at end of file');
        if(q.k!=='+')ap++;if(q.k!=='-')bp++;}
    }
    return out.join('\n')+'\n';
  }
  function summary(d) {
    return '原稿 '+d.left.length+' 行 → 新稿 '+d.right.length+' 行｜'+d.groups.length+' 处变更：修改 '+d.modified+' 行，新增 '+d.added+' 行，删除 '+d.removed+' 行。'+
      (d.ignoreWhitespace?(d.groups.length===0&&d.left.some((x,i)=>x.text!==d.right[i]?.text)?'已忽略空白，原文仍有改动。导出包含空白差异。':'已忽略空格、制表符。导出按原文比较。'):'')+(d.coarse?'（大段文本按块对齐）':'');
  }
  const SAMPLE=['service: order-api\nreplicas: 2\nlimits:\n  memory: 256Mi\nlogging:\n  level: info\n',
                'service: order-api\nreplicas: 3\nlimits:\n  memory: 512Mi\nlogging:\n  level: info\n  format: json\n'];
  // Accept only known single-line directives. Do not infer effective config across scopes/includes.
  function review(left,right){
    const rules={
      proxy_read_timeout:"上游读取超时变短，检查长请求。",
      worker_connections:"单进程连接上限降低，检查高峰并发。",
      client_max_body_size:"请求体上限降低，检查文件上传。",
      keepalive_timeout:"长连接时间变短，检查连接复用。",
      max_connections:"连接数降低，核对连接池与高峰连接数。",
      maxclients:"客户端上限降低，核对并发连接。",
      replicas:"副本减少，检查可用性与滚动发布。"
    };
    const parse=s=>{
      const map=new Map();
      for(const l of s.split(/\r?\n/)){
        const m=l.match(/^\s*([a-zA-Z_]+)(?:\s*[:=]\s*|\s+)(\d+)(ms|s|m|h|d|k|g)?\s*;?\s*(?:#.*)?$/i);
        if(!m||!Object.hasOwn(rules,m[1]))continue;
        const key=m[1],u=(m[3]||"").toLowerCase(),value=Number(m[2]);
        const units=key.endsWith("_timeout")?{"":1,ms:0.001,s:1,m:60,h:3600,d:86400}:key==="client_max_body_size"?{"":1,k:1024,m:1048576,g:1073741824}:{"":1};
        if(!Object.hasOwn(units,u))continue;
        map.set(key,map.has(key)?null:{raw:m[2]+u,n:value*units[u]});
      }
      return map;
    };
    const a=parse(left),b=parse(right),facts=[],notes=[];
    for(const key of Object.keys(rules)){
      if(!a.has(key)&&!b.has(key))continue;
      const x=a.get(key),y=b.get(key);
      if(!x||!y){notes.push(key+" 出现多处或一侧未识别，请按配置块核对。");continue}
      if(x.n===y.n)continue;
      facts.push(key+"  "+x.raw+" → "+y.raw);
      if(key==="client_max_body_size"&&y.n===0)notes.push("请求体大小限制设为 0，请核实是否允许取消上限。");
      else if(y.n<x.n||key==="client_max_body_size"&&!x.n)notes.push(rules[key]);
    }
    if(/^\s*image:\s*\S*:latest\s*$/mi.test(right))notes.push("镜像使用 latest，请确认发布和回滚版本可复现。");
    if(/^\s*privileged:\s*true\s*$/mi.test(right))notes.push("配置包含特权模式，请复核权限范围。");
    if(/^\s*kind:\s*Deployment\b/m.test(right)&&!/\breadinessProbe\s*:/.test(right))notes.push("未见就绪探针，请核对完整工作负载。");
    if(/^\s*kind:\s*Deployment\b/m.test(right)&&!/\bresources\s*:/.test(right))notes.push("未见资源配置，请核对 requests 和 limits。");
    return [...facts,...notes].join("\n")||"未识别到规则覆盖的变化，仍需核对原文。";
  }

  function mount(host) {
    if(!host || !host.ownerDocument)throw new Error('需要有效的工具容器。');
    const doc=host.ownerDocument,win=doc.defaultView;
    function el(tag,cls,str){const n=doc.createElement(tag);if(cls)n.className=cls;if(str!==undefined)n.textContent=str;return n;}
    const root=el('section','ld-tool');root.setAttribute('aria-label','配置差异对比工作区');
    const subtitle=el('p','ld-intro','把上线前后的两版配置放在一起，检查改了哪几行、哪几个字。文本只在当前页面处理，不上传、不自动保存。');root.append(subtitle);
    let d=null,page=0,active=-1,dead=false,mode=win.matchMedia('(max-width: 640px)').matches?'one':'two',filtered=[],timer=0;
    const info=el('p','ld-info');info.setAttribute('role','status');
    function notify(s){info.textContent=s;}
    function button(t,fn,cls){const b=el('button','ld-btn'+(cls?' '+cls:''),t);b.type='button';b.addEventListener('click',fn);return b;}
    function check(t,fn){const l=el('label','ld-check'),n=el('input');n.type='checkbox';n.addEventListener('change',fn);l.append(n,doc.createTextNode(t));return [l,n];}
    const editors=el('div','ld-editors'), fields=[],names=[],files=[],seq=[0,0],loading=[false,false];
    for(let s=0;s<2;s++){
      const panel=el('section','ld-panel'),head=el('div','ld-head'),title=el('strong','',s?'新稿 · 变更后':'原稿 · 变更前'),file=el('input'),txt=el('textarea','ld-input');
      txt.setAttribute('aria-label',s?'新稿文本':'原稿文本');txt.placeholder=s?'粘贴准备上线的配置…':'粘贴当前使用的配置…';txt.spellcheck=false;txt.wrap='off';txt.autocomplete='off';txt.setAttribute('autocapitalize','off');txt.setAttribute('translate','no');
      file.type='file';file.hidden=true;file.setAttribute('aria-label',s?'选择新稿文件':'选择原稿文件');
      // Do not restrict extension: dotfiles and extensionless configs are valid.
      const open=button('选择文件',()=>file.click());head.append(title,open,file);const label=el('small','ld-file','未选择文件');names.push(label);
      panel.append(head,txt,label);editors.append(panel);fields.push(txt);files.push(file);
      txt.addEventListener('input',()=>{seq[s]++;loading[s]=false;file.value='';label.textContent='手动输入';invalidate();});
      file.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;const q=++seq[s];file.value='';
        if(f.size>MAX_BYTES){loading[s]=false;notify('文件超过 1 MiB，未替换现有内容。请截取需要比较的部分。');return;}
        loading[s]=true;invalidate('正在读取本地文件…');
        try {
          const bytes=await f.arrayBuffer(),text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
          split(text);if(dead||seq[s]!==q)return;txt.value=text;label.textContent=f.name;loading[s]=false;invalidate('文件已读入，点击「开始对比」查看差异。');
        }catch(err){if(!dead && seq[s]===q){loading[s]=false;notify(err instanceof TypeError?'无法按 UTF-8 读取文件，请先另存为 UTF-8 纯文本。':err.message||'读取失败，原内容未替换。');}}
      });
    }
    root.append(editors);
    const options=el('div','ld-options');
    const [spaceLabel,space]=check('忽略空格和制表符',()=>{if(d)run();else invalidate();});
    const ignoreHint=el('small','','默认保留缩进和末尾空格；YAML 的缩进有含义，建议保持默认。CRLF / LF 按同一种换行比较。');
    options.append(spaceLabel,ignoreHint);root.append(options);
    const actions=el('div','ld-bar');
    const go=button('开始对比',run,'ld-primary'), demo=button('试用示例',()=>{
      if(fields.some(f=>f.value) && !win.confirm('用示例替换当前两侧文本？'))return;
      setAll(SAMPLE,['示例 · 原稿','示例 · 新稿']);run();
    }),swap=button('交换两侧',()=>{
      const had=!!d;setAll([fields[1].value,fields[0].value],[names[1].textContent,names[0].textContent]);if(had)run();else invalidate('两侧已交换。');
    }),clear=button('清空',()=>{
      if(fields.some(f=>f.value) && !win.confirm('清空两侧文本及本次结果？'))return;
      setAll(['',''],['未选择文件','未选择文件']);invalidate('已清空，可开始新的对比。');fields[0].focus();
    });
    actions.append(go,demo,swap,clear);root.append(actions,info);
    const result=el('section','ld-result');result.hidden=true;result.setAttribute('aria-label','对比结果');
    const resultHead=el('div','ld-rhead'),resTitle=el('h3','','对比结果'),sum=el('p','ld-summary'),bar=el('div','ld-bar');
    const copy=button('复制摘要',async()=>{
      if(!d)return;const val=summary(d);
      try {if(!win.navigator.clipboard)throw new Error();await win.navigator.clipboard.writeText(val);if(!dead)notify('摘要已复制（不含配置正文）。');}
      catch(_){if(!dead && d){manual.hidden=false;manual.value=val;manual.focus();manual.select();notify('浏览器未允许自动复制，可手动复制已选中的摘要。');}}
    }), exp=button('导出原始差异 .diff',()=>{
      if(!d)return;const patch=unifiedPatch(fields[0].value,fields[1].value);
      if(!patch){notify('两份文本一致，没有可导出的差异。');return;}
      if(!win.confirm("原始差异包含配置原文和上下文，可能含口令、令牌、内网地址。只需分享变更说明时，请取消并复制脱敏检查单。仍要导出原文吗？"))return;
      const url=win.URL.createObjectURL(new Blob([patch],{type:'text/x-diff;charset=utf-8'})),link=el('a');
      link.href=url;link.download='config-changes.diff';link.hidden=true;root.append(link);
      try{link.click();}finally{link.remove();win.setTimeout(()=>win.URL.revokeObjectURL(url),1500);}
      notify('已生成 .diff 文件，包含实际改动与上下文；分享前请检查敏感内容。');
    });
    exp.title='按实际内容导出，统一使用 LF，含上下各 3 行；不受视图或忽略空格开关影响。';
    const manual=el('textarea','ld-manual');manual.readOnly=true;manual.hidden=true;manual.setAttribute('aria-label','可手动复制的摘要');
    const report=el("section","ld-review"),notes=el("pre"),hint=el("p","","仅检查常见单行指令和部分 YAML 字段。无法解析继承、模板或多文件结构，仍需在目标环境验证。");
    const safe=button("复制脱敏检查单",async()=>{
      const text="配置变更检查（不含原文）\n"+sum.textContent+"\n"+notes.textContent+"\n发布前核对生效范围和回滚版本，发布后验证业务与告警。";
      try{await win.navigator.clipboard.writeText(text);notify("已复制脱敏检查单，仅包含数量和规则识别的配置项。")}
      catch{manual.hidden=false;manual.value=text;manual.focus();manual.select();notify("请手动复制已选中的检查单。")}
    });
    report.append(el("strong","","变更风险提示"),notes,hint,safe);
    resultHead.append(resTitle,copy,exp);result.append(resultHead,sum,report,manual);
    const two=button('并排',()=>{mode='two';draw();}),one=button('单栏',()=>{mode='one';draw();});
    const [onlyLabel,only]=check('只看差异',()=>{page=0;active=-1;draw();});
    const prev=button('上一处',()=>jump(-1)),next=button('下一处',()=>jump(1)),count=el('span','ld-count');count.setAttribute('aria-live','polite');
    bar.append(two,one,onlyLabel,prev,next,count);result.append(bar);
    const view=el('div','ld-view'),pager=el('div','ld-bar ld-pager'),prevP=button('上一页',()=>{if(page){page--;active=-1;draw();}}),nextP=button('下一页',()=>{page++;active=-1;draw();}),pageText=el('span','ld-count');pager.append(prevP,pageText,nextP);
    const foot=el('p','ld-foot','− 表示原稿删除，+ 表示新稿新增。同行替换计为修改；行内加深标出差异。超长行在此预览节选，导出保留完整内容并统一为 LF。');
    result.append(view,pager,foot);root.append(result);
    const cap=el('small','ld-cap','支持 UTF-8 纯文本文件，每个不超过 1 MiB、15,000 行；可直接粘贴配置、日志或文本。');root.append(cap);
    host.replaceChildren(root);
    function setAll(values,titles){for(let k=0;k<2;k++){seq[k]++;loading[k]=false;fields[k].value=values[k];names[k].textContent=titles[k];files[k].value='';}}
    function invalidate(s){notes.textContent='';d=null;filtered=[];view.replaceChildren();result.hidden=true;manual.hidden=true;manual.value='';sum.textContent='';notify(s||'内容已修改，点击「开始对比」查看最新结果。');}
    function run(){if(loading.some(Boolean)){notify('文件正在读取，请稍候。');return;}
      if(!fields[0].value && !fields[1].value){invalidate('先粘贴或选择至少一侧文本，也可以试用示例。');return;}
      try{d=compare(fields[0].value,fields[1].value,space.checked);}
      catch(e){invalidate(e.message);return;}
      page=0;active=-1;manual.hidden=true;manual.value='';sum.textContent=summary(d);notes.textContent=review(fields[0].value,fields[1].value);result.hidden=false;
      exp.disabled=!d.groups.length && (!space.checked || fields[0].value===fields[1].value);
      notify(d.coarse?'对比完成。大段缺少可靠对齐点的内容按块对齐，可能不是最少改动；可缩小范围复核。':d.groups.length?'对比完成。':'按当前规则，两侧内容一致。');draw();
    }
    function jump(delta){if(!d || !d.groups.length)return;const n=d.groups.length;
      active=active<0?(delta<0?n-1:0):(active+delta+n)%n;
      const index=filtered.indexOf(d.groups[active]);if(index>=0)page=Math.floor(index/PAGE);draw();
      const target=view.querySelector('.ld-current');if(target){const pane=target.closest('.ld-scroll');if(pane){pane.scrollTop=target.offsetTop;}}}
    function clipped(str,max){if(str.length<=max)return str;let n=max;
      if(n>0 && /[\uD800-\uDBFF]/.test(str[n-1]))n--;return str.slice(0,n);}
    function lineContent(code, text, parts, eolBadge){
      let remaining=1000;
      for(const seg of parts||[{text,changed:false}]){if(!remaining)break;const s=clipped(seg.text,remaining);
        if(seg.changed){const mark=el('mark','ld-mark',s);code.append(mark);}else code.append(doc.createTextNode(s));remaining-=s.length;
        if(s!==seg.text)break;}
      if(text.length>1000)code.append(el('small','ld-eol','… 长行已节选'));
      if(eolBadge)code.append(el('small','ld-eol',eolBadge));
    }
    function draw(){
      if(!d)return;const all=d.rows;filtered=[];for(let k=0;k<all.length;k++)if(!only.checked || all[k].g>=0)filtered.push(k);
      const pages=Math.max(1,Math.ceil(filtered.length/PAGE));page=Math.max(0,Math.min(page,pages-1));
      const slice=filtered.slice(page*PAGE,(page+1)*PAGE),html=doc.createDocumentFragment();
      two.setAttribute('aria-pressed',String(mode==='two'));one.setAttribute('aria-pressed',String(mode==='one'));
      prev.disabled=next.disabled=!d.groups.length;count.textContent=active<0?'共 '+d.groups.length+' 处':'第 '+(active+1)+' / '+d.groups.length+' 处';
      pager.hidden=pages===1;prevP.disabled=page===0;nextP.disabled=page===pages-1;pageText.textContent='第 '+(page+1)+' / '+pages+' 页';
      const cache=new Map();
      function row(r,k,s,unified){const idx=s?r.j:r.i,entry=s?d.right[r.j]:d.left[r.i],other=s?d.left[r.i]:d.right[r.j],change=r.g>=0,sign=entry&&change?(s?'+':'−'):' ';
        const node=el('div','ld-row'+(entry&&change?(s?' ld-plus':' ld-minus'):'')+(change&&active===r.g?' ld-current':''));
        node.dataset.row=String(k);const gutter=el('span','ld-number');gutter.textContent=unified?(change?(s?'· / '+(idx+1):(idx+1)+' / ·'):(r.i+1)+' / '+(r.j+1)):(entry?String(idx+1):'·');
        const code=el('code','ld-code');node.append(gutter,el('b','ld-sign',sign),code);
        if(entry){let parts;if(change && other){if(!cache.has(k))cache.set(k,intraline(d.left[r.i].text,d.right[r.j].text));parts=cache.get(k)[s];}
          const badge=!entry.eol?'无末尾换行':change && other && !other.eol?'含末尾换行':'';
          lineContent(code,entry.text,parts,badge);}
        return node;
      }
      function pane(label){const wrap=el('section','ld-column'),name=el('strong','ld-colname',label),body=el('div','ld-scroll');body.tabIndex=0;body.setAttribute('role','region');body.setAttribute('aria-label',label+'，可滚动');wrap.append(name,body);html.append(wrap);return body;}
      if(!slice.length)html.append(el('p','ld-nochange','没有需要显示的差异。'));
      else if(mode==='two'){
        const x=pane('原稿 · 变更前'),y=pane('新稿 · 变更后');
        for(const k of slice){x.append(row(all[k],k,0,false));y.append(row(all[k],k,1,false));}
        // Identical row heights align changes even if a side lacks a line.
        let syncing=null;
        function sync(a,b){if(syncing===b)return;syncing=a;b.scrollTop=a.scrollTop;b.scrollLeft=a.scrollLeft;
          win.cancelAnimationFrame(timer);timer=win.requestAnimationFrame(()=>{syncing=null;});}
        x.addEventListener('scroll',()=>sync(x,y),{passive:true});y.addEventListener('scroll',()=>sync(y,x),{passive:true});
      }else{
        const x=pane('单栏 · 原行号 / 新行号');
        for(let z=0;z<slice.length;){const start=z,k=slice[z],r=all[k];if(r.g<0){x.append(row(r,k,0,true));z++;continue;}
          while(z<slice.length && all[slice[z]].g===r.g)z++;
          for(const s of [0,1])for(let q=start;q<z;q++){const p=slice[q],rr=all[p];if((s?rr.j:rr.i)!==undefined)x.append(row(rr,p,s,true));}}
      }
      view.classList.toggle('ld-split',mode==='two'&&slice.length>0);view.replaceChildren(html);
    }
    return function(){dead=true;seq[0]++;seq[1]++;win.cancelAnimationFrame(timer);root.remove();};
  }
  const api=Object.freeze({mount,compare,intraline,unifiedPatch,split,summary,MAX_LINES,MAX_CHARS});
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  if(global)global.ITLocalDiff=api;
})(typeof window!=='undefined'?window:null);
