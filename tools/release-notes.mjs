// One auditable source for all three user-facing release surfaces.
const types=new Set(["feature","improve","fix"]), categories=new Set(["learn","interview","tools","site"]);
const validHref=/^\/(?:\?view=study|updates|learn|ai(?:\?view=career(?:&tool=(?:market|jd))?)?|interview|tools|tools\/(?:screen-recorder|video-ratio|html-runner|qingjian|cleanaway|software|lenomusic|config-diff|network-toolbox|prompt-generator|ai-selector)|questions\?quality=curated)$/;
const isVersion=v=>typeof v==="string"&&/^\d{8}[a-z]$/.test(v);
export function releaseNotes(source){
 const {version,previous,date,records}=source;
 if(!isVersion(version)||!isVersion(previous)||version===previous||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Array.isArray(records)||!records.length)throw Error("invalid release notes");
 const seen=new Set();
 for(const r of records){
  if(!r||!/^[a-z0-9-]+$/.test(r.id)||seen.has(r.id)||!categories.has(r.category)||!types.has(r.type)||
   typeof r.title!=="string"||r.title.length>100||typeof r.summary!=="string"||r.summary.length>180||
   !/^\d{4}-\d{2}-\d{2}$/.test(r.date)||(r.version!=null&&!isVersion(r.version))||
   !Array.isArray(r.changes)||!r.changes.length||r.changes.length>10||!r.changes.every(s=>typeof s==="string"&&s.length<=250)||
   (r.href&&!validHref.test(r.href))||(r.action&&r.action!=="theme")||(r.href&&r.action))throw Error("invalid release record "+r?.id);
  seen.add(r.id);
 }
 if(records.some((r,i)=>i&&r.date>records[i-1].date))throw Error("release records must be newest first");
 const head=records[0];
 if(head.version!==version||head.date!==date)throw Error("release notes first item must match current version");
 const compact=r=>{const {id,date,version,category,type,title,summary,href,action}=r;return {id,date,version,category,type,title,summary,...(href?{href}:{}),...(action?{action}:{})}};
 const homeUpdates=records.filter(r=>r.featured).slice(0,3).map(compact);
 if(homeUpdates.length!==3||homeUpdates[0].id!==head.id)throw Error("three recent updates, latest first, required");
 const homeToolDebuts = {};
 for (const id of ['local-network-utilities','private-config-diff','local-prompt-generator']) {
  const r=records.find(x=>x.id===id&&x.type==='feature'&&x.href);
  if(r)homeToolDebuts[r.href.split('/').pop()]=r.date;
 }
 return {publicMeta:{version,previous,date,title:head.title,changes:head.changes,homeUpdates,homeToolDebuts},records};
}
