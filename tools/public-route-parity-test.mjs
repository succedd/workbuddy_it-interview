import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
// Uses only public authored tutorial modules and published question data.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(root,'dist');
const ctx=vm.createContext({});ctx.window=ctx;
function run(base,file){return vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});}
for(const id of ['java','network','dba','frontend','security','devops','ai','python','golang','bigdata','algo','sysdesign','aicoding','testing','career'])run(root,'js/docs/'+id+'.js');run(root,'js/docs-data.js');const original=JSON.parse(JSON.stringify(ctx.DOCS));
run(dist,'js/docs/lazy-catalog.js');const lazy=JSON.parse(JSON.stringify(ctx.ITIDocsCatalog));
const bank=JSON.parse(fs.readFileSync(path.join(root,'data/published.json')));
const published=bank.questions.filter(q=>q.status==='published'&&!Object.hasOwn(bank.withdrawnQuestions||{},String(q.id)));
const pinned={'ai-gpu-lab':[2081],'k8s-ops':[2075],'cloud-network':[2076],'ts-orders-lab':[573]};
let bodyCount=0,refs=0;
for(const [i,d] of original.dirs.entries()){
 run(dist,'js/docs/lazy-body-'+d.id+'.js');const map=JSON.parse(JSON.stringify(ctx.ITIDocBodies[d.id]));
 for(const [j,l] of d.levels.entries())for(const [k,ch] of l.chapters.entries()){
  const row=map[l.id+'/'+ch.id],meta=lazy.dirs[i].levels[j].chapters[k];
  assert.equal(row.body,ch.body);assert.deepEqual(meta,{...Object.fromEntries(Object.entries(ch).filter(([k])=>k!=='body')),hasBody:!!ch.body});
  const all=published.slice().sort((a,b)=>a.id-b.id),terms=(ch.terms||[]).filter(Boolean).map(t=>t.toLowerCase()),p=(pinned[ch.id]||[]).map(id=>all.find(q=>q.id===id)).filter(Boolean),hits=p.concat(all.filter(q=>!p.some(z=>z.id===q.id)).map(q=>({q,score:terms.filter(t=>(q.title||'').toLowerCase().includes(t)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.q)).slice(0,6);
  assert.deepEqual(row.practice,hits.map(({id,title,difficulty})=>({id,title,difficulty})));bodyCount++;refs+=hits.length;
 }
}
assert.equal(original.dirs.length,lazy.dirs.length);console.log('PASS full chapter metadata/body exact',bodyCount,'practice links exact',refs);
for(const [dir,d] of original.dirs.entries())for(const l of d.levels)for(const ch of l.chapters){const meta=lazy.dirs[dir].levels.find(x=>x.id===l.id).chapters.find(x=>x.id===ch.id);meta.body=ctx.ITIDocBodies[d.id][l.id+'/'+ch.id].body;}
for(const term of ['inode','kafka 积压','401','PowerShell','Windows Server 2022','不存在的词zzqy']){
 const find=o=>o.dirs.flatMap(d=>d.levels.flatMap(l=>l.chapters.filter(ch=>String(term).toLowerCase().split(/\s+/).every(t=>[d.name,d.desc,l.name,ch.title,...(ch.tags||[]),...(ch.terms||[]),ch.applies,ch.body].join(' ').toLowerCase().includes(t))).map(ch=>d.id+'/'+l.id+'/'+ch.id)));assert.deepEqual(find(lazy),find(original));console.log('PASS exact full-text',term,find(lazy).length);
}
run(dist,'vendor/fuse.min.js');run(dist,'js/search.js');run(dist,'js/docs/lazy-suggest.js');const data=ctx.ITISuggestData;assert.deepEqual(Array.from(data.questions,q=>q.id),published.slice().sort((a,b)=>a.id-b.id).map(q=>q.id));const eager=ctx.Search.build(data.questions),deferred=ctx.Search.lazy(data.questions);
for(const term of ['Redis','k8s','数据库','java','高 CPU','堆转储','题号42','前端','pending','消息队列','配置','react'] ){
 const res=x=>JSON.parse(JSON.stringify([...ctx.Search.run(x,term)]));assert.deepEqual(res(deferred),res(eager));console.log('PASS deferred Fuse exact same',term,res(eager).length);
}
console.log('PARITY_OK');
