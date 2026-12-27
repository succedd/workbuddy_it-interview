import fs from 'node:fs';
import path from 'node:path';
// Authored pedagogical metadata only; preserve original bodies, IDs/stages, practice links and dates.
export function tutorialFlow(root, source) {
 const data = JSON.parse(fs.readFileSync(path.join(root,'tools/tutorial-flow-data.json'),'utf8'));
 const fail=s=>{throw Error('tutorial flow: '+s);};
 const idMap=new Map(),guideMap=new Map(),kinds=new Map(),stepsByDir=new Map();
 for(const d of source.dirs)for(const l of d.levels)for(const c of l.chapters){
  if(idMap.has(c.id))fail('duplicate chapter ID '+c.id);
  idMap.set(c.id,{dir:d.id,lv:l.id});
 }
 if(Object.keys(data).length!==source.dirs.length)fail('direction coverage');
 const text=(v,label,max)=>{if(typeof v!=='string'||v.trim().length<5||v.length>max||/[<>]/.test(v))fail(label);return v;};
 for(const d of source.dirs){
  const info=data[d.id],own=d.levels.flatMap(l=>l.chapters.map(c=>c.id));
  if(!info||!Array.isArray(info.order)||info.order.length!==own.length||new Set(info.order).size!==own.length||!info.order.every(x=>own.includes(x))||Object.keys(info.chapters||{}).length!==own.length)fail('chapter coverage '+d.id);
  const steps=info.order.map(id=>{
   const g=info.chapters[id];
   if(!g||!['m','b','r'].includes(g.kind)||!Array.isArray(g.requires)||new Set(g.requires).size!==g.requires.length)fail('chapter kind/requirements '+id);
   for(const key of ['problem','outcome','verify','onward'])text(g[key],id+' '+key,220);
   guideMap.set(id,{problem:g.problem,outcome:g.outcome,verify:g.verify,onward:g.onward,requires:g.requires});kinds.set(id,g.kind);
   return [id,g.kind];
  });
  if(!steps.some(([,k])=>k==='m'))fail('missing main route '+d.id);
  stepsByDir.set(d.id,info.order);
  d.flow={intro:text(info.intro,d.id+' intro',450),entry:text(info.entry,d.id+' entry',280),path:steps};
 }
 const visited=new Set(),visiting=new Set();
 function walk(id){
  if(visited.has(id))return;
  if(visiting.has(id))fail('cycle '+id);
  visiting.add(id);
  for(const pre of guideMap.get(id).requires){
   if(!idMap.has(pre)||!guideMap.has(pre)||pre===id)fail('unknown/self prerequisite '+id+' '+pre);
   const a=idMap.get(id),b=idMap.get(pre),order=stepsByDir.get(a.dir);
   if(a.dir===b.dir&&order.indexOf(pre)>=order.indexOf(id))fail('reverse prerequisite '+id+' '+pre);
   if(kinds.get(id)==='m'&&kinds.get(pre)!=='m')fail('required optional chapter '+pre);
   walk(pre);
  }
  visiting.delete(id);visited.add(id);
 }
 for(const id of idMap.keys())walk(id);
 if(guideMap.size!==idMap.size)fail('uncovered authored chapter');
 return guideMap;
}

