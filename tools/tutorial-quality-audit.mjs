import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function get(base){
 const c=vm.createContext({window:{}});
 for(const d of ['java','network','dba','frontend','security','devops','ai','python','golang','bigdata','algo','sysdesign','aicoding','testing','career'])vm.runInContext(fs.readFileSync(path.join(base,'js/docs/'+d+'.js'),'utf8'),c);
 vm.runInContext(fs.readFileSync(path.join(base,'js/docs-data.js'),'utf8'),c);
 const dirs=JSON.parse(JSON.stringify(c.window.DOCS)).dirs;
 return dirs.flatMap(d=>d.levels.flatMap(l=>l.chapters.map(ch=>({...ch,dir:d.id,level:l.id,href:'/docs/'+d.id+'/'+l.id+'/'+ch.id}))));
}
const current=get(root),rows=current.map(c=>({id:c.id,href:c.href,title:c.title,updated:c.updated,applies:c.applies,chars:c.body.length,
 sourceLink:/https?:\/\//.test(c.body),selfCheck:/自检|验收|自测|预期结果|练习/.test(c.body),
 explicitOutput:/预期结果|期望输出|预期输出|验证结果|验收/.test(c.body),fencePairs:(c.body.match(/^\s*```/gm)||[]).length%2===0}));
const hrefs=new Set(current.map(c=>c.href)),dirs=new Set(current.map(c=>'/docs/'+c.dir)),unresolved=[];
let dupBodies=0;const bodies=new Set(),paragraphs=new Map();let dupParagraphs=0;
for(const c of current){
 for(const m of c.body.matchAll(/\]\((\/docs\/[a-z0-9/-]+)\)/g))if(!hrefs.has(m[1])&&!dirs.has(m[1]))unresolved.push([c.id,m[1]]);
 const n=c.body.trim().replace(/\s+/g,' ');if(bodies.has(n))dupBodies++;bodies.add(n);
 for(const p of c.body.split(/\n\s*\n/)){let n=p.trim().replace(/\s+/g,' ');if(n.length<150||n.startsWith('#')||n.startsWith('> **官方文档')||n.startsWith('> 参考资料')||n.startsWith('> **版本核对'))continue;
 const s=paragraphs.get(n)||new Set();s.add(c.id);paragraphs.set(n,s);}
}
dupParagraphs=[...paragraphs.values()].filter(s=>s.size>1).length;
let changes=[];
if(process.argv[2]&&process.argv[2]!=="--summary"){
 const before=get(path.resolve(process.argv[2])),byId=new Map(before.map(c=>[c.id,c]));
 assert.equal(current.length,before.length);
 for(const c of current){const b=byId.get(c.id);assert(b);for(const k of ['id','href','title','updated','minutes','tags','terms'])assert.deepEqual(c[k],b[k],k+' '+c.id);if(c.body!==b.body||c.applies!==b.applies)changes.push({id:c.id,dir:c.dir,oldChars:b.body.length,newChars:c.body.length,versionScopeChanged:c.applies!==b.applies});}
}
const overview={directions:dirs.size,chapters:rows.length,withBody:rows.filter(x=>x.chars).length,withDate:rows.filter(x=>x.updated).length,withScope:rows.filter(x=>x.applies).length,withURL:rows.filter(x=>x.sourceLink).length,withSelfCheckText:rows.filter(x=>x.selfCheck).length,withExplicitOutputWords:rows.filter(x=>x.explicitOutput).length,short1200:rows.filter(x=>x.chars<1200).length,unbalancedFences:rows.filter(x=>!x.fencePairs).length,exactDuplicateBodies:dupBodies,exactDuplicateLongParagraphs:dupParagraphs,missingInternalTutorialLinks:unresolved.length,changedChapters:changes.length};
assert.equal(overview.chapters,hrefs.size);assert.equal(overview.withBody,overview.chapters);assert.equal(overview.withDate,overview.chapters);assert.equal(overview.withScope,overview.chapters);assert.equal(overview.withURL,overview.chapters);assert.equal(overview.withSelfCheckText,overview.chapters);assert.equal(overview.unbalancedFences,0);assert.equal(unresolved.length,0);
console.log(JSON.stringify(process.argv.includes("--summary")?overview:{overview,rows,changes},null,2));
