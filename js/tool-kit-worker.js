/* Local-only transformations in a disposable worker. No eval or SQL execution. */
"use strict";
function plain(root){
  const seen=new Set();
  function walk(v,depth){
    if(typeof v==="number"&&(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v)))throw Error("数值超出安全精度，请用引号保留原始值。");
    if(!v||typeof v!=="object")return;
    if(depth>64||seen.has(v))throw Error("嵌套过深或包含重复引用，请展开别名后再试。");
    seen.add(v);
    for(const value of Object.values(v))walk(value,depth+1);
  }
  walk(root,0);return root;
}
self.onmessage=({data:{mode,text,lib,pattern,flags,dialect}})=>{
 try{
  if(!text.trim()||text.length>50000)throw Error("请输入 1 至 50000 个字符。");
  let out;
  if(mode==="regex"){
    if(!pattern||pattern.length>500)throw Error("请输入正则表达式，最多 500 个字符。");
    const re=new RegExp(pattern,"gu"+(flags.includes("i")?"i":"")+(flags.includes("m")?"m":""));
    const lines=[];
    for(const m of text.matchAll(re)){
      if(lines.length===200){lines.push("仅展示前 200 条");break}
      lines.push("位置 "+m.index+"　"+JSON.stringify(m[0])+(m.length>1?"　分组 "+JSON.stringify(m.slice(1)):""));
    }
    out=lines.length?lines.join("\n"):"没有匹配";
  }else{
    const path=mode==="sql"?"/vendor/sql-formatter.min.js":"/vendor/js-yaml.min.js";
    const url=new URL(lib,location.origin);
    if(url.origin!==location.origin||url.pathname!==path)throw Error("本地组件地址异常。");
    importScripts(url.href);
    if(mode==="sql")out=self.sqlFormatter.format(text,{language:dialect,tabWidth:2});
    else{
      const yaml=self.jsyaml;
      if(mode==="yaml"){
        const obj=plain(yaml.load(text,{schema:yaml.JSON_SCHEMA}));
        if(obj===undefined)throw Error("未找到 YAML 数据。");
        out=JSON.stringify(obj,null,2);
      }else if(mode==="json"){
        const obj=plain(JSON.parse(text));
        // Reject duplicate keys rather than silently keeping the last one.
        yaml.load(text,{schema:yaml.JSON_SCHEMA});
        out=yaml.dump(obj,{schema:yaml.JSON_SCHEMA,noRefs:true,lineWidth:-1});
      }else throw Error("请选择转换方式。");
    }
  }
  if(out.length>500000)throw Error("结果过长，请拆分输入。");
  self.postMessage({out});
 }catch(e){self.postMessage({error:String(e.message||"请检查格式").slice(0,280)})}
};
