/* Deterministic pure builder + synthetic DOM event test. No external calls or private data. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const file=path.join(__dirname,"../js/local-prompt.js"),source=fs.readFileSync(file,"utf8"),P=require(file);
let n=0;const ok=(x,label)=>{assert.ok(x,label);n++;console.log("PASS",label);};
const keys=["role","background","task","data","rules","format"];
ok(P.fields.map(x=>x[0]).join()===keys.join(),"six fields stable order");
ok(P.templates.length===81&&P.categories.length===19&&new Set(P.templates.map(t=>t.id)).size===81,"81 distinct templates / 19 categories");
for(const c of P.categories)ok(P.searchTemplates(c,"").length===(P.categories.indexOf(c)<11?3:6),"exact category coverage "+c);
for(const t of P.templates){
 ok(Object.keys(t.values).join()===keys.join()&&P.fields.every(([k,,,max])=>typeof t.values[k]==="string"&&t.values[k].trim()&&t.values[k].length<=max),"complete bounded template "+t.id);
 const v=P.buildPrompt(t.values);assert.equal((v.match(/【(?:角色|业务背景|任务目标|已知数据|约束条件|输出格式)】/g)||[]).length,6);
}
const ex=P.templates[0].values;
ok(JSON.stringify(ex)===JSON.stringify({role:"资深 Linux 运维工程师",background:"某企业生产环境出现服务器性能异常",task:"分析故障原因并提供排查方案",data:"CPU 使用率95%，内存60%，磁盘45%",rules:"不得编造数据，不确定的原因必须说明，不得直接执行危险命令",format:"故障现象、可能原因、排查命令、处理建议、风险说明"}),"exact owner example 6 values");
ok(P.buildPrompt({task:"  核查证据\r\n保留行  ",data:" \n"})==="【任务目标】\n核查证据\n保留行","omit unknown/empty, preserve internal multiline");
ok(P.buildPrompt({})===""&&P.buildPrompt({task:false})==="【任务目标】\nfalse","empty input no fabricated sections");
const unsafe='<img src=x onerror=alert(1)>\n<script>window.PT_TEST=true</script>';
ok(P.buildPrompt({task:unsafe})==="【任务目标】\n"+unsafe,"treat markup as literal text, not execution");
ok(P.searchTemplates("","ＲＡＧ").some(x=>x.id==="rag-grounded")&&P.searchTemplates("数据库","SQL").some(x=>x.id==="slow-query")&&P.searchTemplates("测试与质量","无匹配测试zzz").length===0,"case/full-width search and category/no-match");
ok(P.sources.length===4&&P.sources.every(x=>["developers.openai.com","platform.claude.com","aistudio.google.com","docs.github.com"].includes(new URL(x[1]).hostname)),"four official source links");
ok(!/\b(?:fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|eval)\s*\(/.test(source)&&!/\b(?:localStorage|sessionStorage|indexedDB|sendBeacon)\b/.test(source),"no network/storage/eval in tool module");
class El{
 constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.value="";this.textContent="";this.disabled=false;this.isConnected=true;this.events={};this.classList={toggle(){}};this.focused=false;}
 append(...args){this.children.push(...args);if(this.tagName==="SELECT"&&!this.value)this.value=this.children[0]?.value||"";}
 replaceChildren(...args){this.children=args;this.value=this.tagName==="SELECT"?args[0]?.value||"":this.value;}
 get options(){return this.children;}
 addEventListener(k,fn){this.events[k]=fn;}
 focus(){this.focused=true;}
 select(){this.selected=true;}
 setSelectionRange(a,b){this.range=[a,b];}
 fire(k){return this.events[k]?.({preventDefault(){}});}
}
const elements=new Map(),doc={createElement:t=>new El(t),createTextNode:s=>String(s),execCommand:()=>false};
const root=new El();root.querySelector=s=>elements.get(s);for(const id of ["form","category","search","template","template-desc","output","status","copy","select","apply","total","sources","filled","chars","output-hint","clear","example"])elements.set("#pt-"+id,new El(id==="category"||id==="template"?"select":id==="output"?"textarea":"div"));
const clipboard={text:"",writeText:async x=>{clipboard.text=x;}};let confirm=true;
const context=vm.createContext({window:{confirm:()=>confirm},document:doc,navigator:{clipboard},module:{exports:{}},console});
vm.runInContext(source,context);const S=context.module.exports;S.mount(root);
const get=x=>elements.get("#pt-"+x),inputs=Object.fromEntries(get("form").children.map(x=>[x.children[1].name,x.children[1]]));
(async()=>{
 ok(Object.keys(inputs).join()===keys.join()&&get("output").value===P.buildPrompt(P.templates.find(t=>t.id==="general").values),"real mount starts with general questions and exact preview");
 get("category").value="AI 应用";get("category").fire("change");ok(get("template").options.length===3,"category selector updates available templates");
 get("search").value="RAG";get("search").fire("input");ok(get("template").options.some(x=>x.value==="rag-grounded"),"search filters template picker");
 get("template").value="rag-grounded";get("apply").fire("click");ok(get("output").value.includes("证据不足")&&inputs.role.value.includes("知识库"),"actual apply handler updates six fields and preview");
 inputs.task.value=unsafe;get("form").fire("input");ok(get("output").value.includes(unsafe)&&!get("copy").disabled,"real input event updates text-only preview");
 confirm=false;get("example").fire("click");ok(inputs.task.value===unsafe,"cancel overwrite retains custom text");
 confirm=true;get("example").fire("click");ok(get("output").value===P.buildPrompt(ex),"confirmed restore exact screenshot example");
 await get("copy").fire("click");ok(clipboard.text===get("output").value&&get("status").textContent==="已复制提示词。","actual successful copy reports success");
 clipboard.writeText=async()=>{throw Error("clipboard blocked");};await get("copy").fire("click");ok(get("output").selected&&get("status").textContent.includes("自动复制不可用")&&get("output").range[1]===get("output").value.length,"denied Clipboard/execCommand correctly selects for manual copy");
 get("clear").fire("click");ok(Object.values(inputs).every(x=>x.value==="")&&get("output").value===""&&get("copy").disabled,"clear all fields and empty output");
 inputs.role.value="角色仍可编辑";get("form").fire("input");ok(get("copy").disabled,"require explicit task before prompt copy");
 get("category").value="";get("category").fire("change");get("search").value="无结果xyz";get("search").fire("input");ok(get("template").disabled&&get("apply").disabled&&get("template-desc").textContent.includes("没有匹配"),"no match clear state");
 console.log("LOCAL_PROMPT_TEST_PASS",n);
})().catch(e=>{console.error(e);process.exitCode=1;});
