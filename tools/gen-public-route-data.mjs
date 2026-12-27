/* Build only derived PUBLIC metadata. No user data, no network and no new content source. */
import fs from "node:fs";
import {tutorialFlow} from "./tutorial-flow.mjs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
const ROOT=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const safeId=id=>typeof id==="string"&&/^[a-z0-9-]+$/.test(id);
const input=(root,p)=>fs.readFileSync(path.join(root,p),"utf8");
const vmRead=(c,root,p)=>vm.runInContext(input(root,p),c,{filename:p,timeout:5000});
const docFiles=["java","network","dba","frontend","security","devops","ai","python","golang","bigdata","algo","sysdesign","aicoding","testing","career"];
const pinnedByChapter={"ai-gpu-lab":[2081],"k8s-ops":[2075],"cloud-network":[2076],"ts-orders-lab":[573]};
const makeRows=(ch,all)=>{
 const terms=(ch.terms||[]).filter(Boolean).map(t=>t.toLowerCase());
 const pinned=(pinnedByChapter[ch.id]||[]).map(id=>all.find(q=>Number(q.id)===id)).filter(Boolean);
 return pinned.concat(all.filter(q=>!pinned.some(p=>Number(p.id)===Number(q.id))).map(q=>({q,score:terms.filter(k=>(q.title||"").toLowerCase().includes(k)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.q)).slice(0,6).map(({id,title,difficulty})=>({id,title,difficulty}));
};
export function emitPublicRouteData(root=ROOT,out=path.join(root,"dist")){
 const c=vm.createContext({window:{}});
 for(const id of docFiles)vmRead(c,root,"js/docs/"+id+".js");
 vmRead(c,root,"js/docs-data.js");vmRead(c,root,"js/mock-rubrics.js");
 const source=JSON.parse(JSON.stringify(c.window.DOCS));
 if(!Array.isArray(source?.dirs)||!source.dirs.length)throw Error("Missing public tutorial data");
 const guides=tutorialFlow(root,source);
 const bank=JSON.parse(input(root,"data/published.json"));
 const withdrawn=bank.withdrawnQuestions||{};
 const questions=bank.questions.filter(q=>q.status==="published"&&!Object.hasOwn(withdrawn,String(q.id))).sort((a,b)=>a.id-b.id);
 const categories=new Map(bank.categories.map(c=>[c.id,c]));
 // Keep the same hidden/full-name/exact ID matching semantics as Services.
 const categoryNames=new Set(bank.categories.map(c=>c.name));
 const posName=p=>p.direction?(p.name||"")+"·"+p.direction:(p.name||"");
 const visiblePositions=bank.positions.filter(p=>p.name&&!categoryNames.has(p.name));
 const roles=[["database","Java 后端","Java后端工程师"],["monitor","前端","前端开发工程师"],["barChart","算法","算法工程师"],["layers","运维 / DevOps","DevOps工程师"],["sparkles","AI / 机器学习","机器学习工程师"],["check","测试","测试工程师"]].flatMap(([icon,label,name])=>{
   const p=visiblePositions.find(p=>posName(p)===name);if(!p)return[];
   const count=questions.filter(q=>q.positionIds?.length?q.positionIds.includes(p.id):(q.positionNames||[]).includes(posName(p))).length;
   return count>=5?[{icon,label,pos:{id:p.id},count}]:[];
 });
 const staleRubricIds=new Set(JSON.parse(input(root,"tools/public-quality-receipt.json")).adminRubricStaleIds||[]);
 const curated=questions.filter(q=>{if(staleRubricIds.has(q.id))return false;let r=c.window.InterviewRubrics[String(q.id)];return r&&Array.isArray(r.criteria)&&r.followup&&typeof r.followup.prompt==="string"}).map(({id,title,type,difficulty})=>({id,title,type,difficulty}));
 const write=(name,js)=>{const target=path.join(out,"js/docs",name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,js+"\n");};
 write("lazy-home.js","window.ITIHomeData="+JSON.stringify({roles,curated,publishedIds:questions.map(q=>q.id)})+";");
 // Three read-only preview examples from current approved publication.
 const sample=[],seenSample=new Set();
 for(const q of questions){
  if(typeof q.title!=="string"||typeof q.answer!=="string"||!q.answer.trim()||q.title.length>100||q.answer.length>1200||(q.body||"").length>300)continue;
  if(seenSample.has(q.categoryId))continue;seenSample.add(q.categoryId);
  sample.push({questionId:q.id,title:q.title,body:q.body||"",answer:q.answer});
  if(sample.length===3)break;
 }
 if(sample.length!==3)throw Error("missing approved preview examples");
 const preview="window.ITIInterviewPreview="+JSON.stringify({releaseVersion:JSON.parse(input(root,"release-info.json")).version,bankVersion:bank.version,publishedAt:bank.publishedAt,examples:sample})+";";
 if(Buffer.byteLength(preview)>12*1024)throw Error("interview preview payload exceeds 12 KiB");
 write("lazy-interview-preview.js",preview);
  // Search suggestions use the same initial published metadata fields as the bank,
 // with full question search and local edits remaining on the real /questions page.
 write("lazy-suggest.js","window.ITISuggestData="+JSON.stringify({positions:visiblePositions.map(p=>({id:p.id,name:posName(p)})),questions:questions.map(q=>({id:q.id,title:q.title,tags:q.tags,positionNames:q.positionNames,catName:categories.get(q.categoryId)?.name||""}))})+";");
 let n=0,readable=0;const seen=new Set();
 for(const dir of source.dirs){
  if(!safeId(dir.id)||seen.has(dir.id))throw Error("unsafe/duplicate tutorial direction");seen.add(dir.id);
  const bodies={};for(const level of dir.levels){
   if(!safeId(level.id))throw Error("unsafe tutorial level");
   for(const chapter of level.chapters){
    if(!safeId(chapter.id))throw Error("unsafe tutorial chapter");
    const key=level.id+"/"+chapter.id;if(Object.hasOwn(bodies,key))throw Error("duplicate tutorial chapter "+dir.id+"/"+key);
    const body=typeof chapter.body==="string"?chapter.body:"";
    bodies[key]={body,practice:makeRows(chapter,questions),guide:guides.get(chapter.id)};
    chapter.hasBody=!!body;delete chapter.body;n++;if(body)readable++;
   }
  }
  write("lazy-body-"+dir.id+".js","(window.ITIDocBodies||=(Object.create(null)))["+JSON.stringify(dir.id)+"]="+JSON.stringify(bodies)+";");
 }
 write("lazy-catalog.js","window.ITIDocsCatalog="+JSON.stringify(source)+";");
 console.log("[OK] public lazy data: "+source.dirs.length+" directions / "+n+" chapters / "+readable+" readable; "+roles.length+" homepage roles / "+curated.length+" curated questions");
 return {directions:source.dirs.length,chapters:n,readable,roles:roles.length,curated:curated.length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const pos=process.argv.indexOf("--output");emitPublicRouteData(ROOT,pos>=0?path.resolve(process.argv[pos+1]):path.join(ROOT,"dist"));
}
