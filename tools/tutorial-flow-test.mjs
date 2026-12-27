import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {tutorialFlow} from './tutorial-flow.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(root,'dist');
const c=vm.createContext({});c.window=c;
function src(base,p){vm.runInContext(fs.readFileSync(path.join(base,p),'utf8'),c,{filename:p});}
for(const id of ['java','network','dba','frontend','security','devops','ai','python','golang','bigdata','algo','sysdesign','aicoding','testing','career'])src(root,'js/docs/'+id+'.js');
src(root,'js/docs-data.js');
const original=JSON.parse(JSON.stringify(c.DOCS)),enriched=JSON.parse(JSON.stringify(c.DOCS));
const expected=tutorialFlow(root,enriched);
src(dist,'js/docs/lazy-catalog.js');
const actual=JSON.parse(JSON.stringify(c.ITIDocsCatalog));
const entries=new Map(),hrefs=new Set();let main=0,branch=0,ref=0,edge=0;
for(const d of actual.dirs){
 const base=original.dirs.find(x=>x.id===d.id),desired=enriched.dirs.find(x=>x.id===d.id);
 assert.deepEqual(d.flow,desired.flow);
 const oldEntries=base.levels.flatMap(l=>l.chapters.map(ch=>[l.id,ch.id]));
 assert.deepEqual(d.levels.flatMap(l=>l.chapters.map(ch=>[l.id,ch.id])),oldEntries);
 const found=new Set();
 for(const [id,kind] of d.flow.path){
  assert(!found.has(id));found.add(id);if(kind==='m')main++;else if(kind==='b')branch++;else ref++;
 }
 assert.equal(found.size,oldEntries.length);
 src(dist,'js/docs/lazy-body-'+d.id+'.js');
 for(const l of d.levels)for(const ch of l.chapters){
  const p='/docs/'+d.id+'/'+l.id+'/'+ch.id;hrefs.add(p);entries.set(ch.id,p);
  const row=JSON.parse(JSON.stringify(c.ITIDocBodies[d.id][l.id+'/'+ch.id]));
  const old=base.levels.find(x=>x.id===l.id).chapters.find(x=>x.id===ch.id);
  assert.equal(old.body,row.body,'original text '+p);
  for(const key of ['updated','applies','title','minutes','terms','tags'])assert.deepEqual(ch[key],old[key],'original metadata '+p+' '+key);
  assert.deepEqual(row.guide,expected.get(ch.id),'authored guide '+p);
  assert(Array.isArray(row.practice));
  edge+=row.guide.requires.length;
 }
}
assert.equal(expected.size,hrefs.size);
for(const [id,g] of expected)for(const p of g.requires)assert(entries.has(p)&&entries.get(p)!==entries.get(id));
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'release-manifest.json'),'utf8'));
assert(!manifest.essentials.some(p=>p.includes('lazy-body-')||p.includes('lazy-catalog')));
const catalog=fs.readFileSync(path.join(dist,'js/docs/lazy-catalog.js'));
assert(catalog.length<=512*1024,'directory metadata budget');
console.log('TUTORIAL_FLOW_PASS',JSON.stringify({directions:actual.dirs.length,chapters:expected.size,main,branch,ref,edges:edge,catalogBytes:catalog.length}));

