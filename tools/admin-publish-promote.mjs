/* Run only after every official required gate succeeded in trusted CI.
 * No force, no candidate checkout, no private/draft files staged. */
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {allowed} from "./release-assets.mjs";
import {assertPublicQuality} from "./public-quality-build-gate.mjs";
const run=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024,stdio:["ignore","pipe","pipe"]}).trim();
const must=(v,m)=>{if(!v)throw Error("[admin-promotion] "+m)};
const read=f=>JSON.parse(fs.readFileSync(f,"utf8"));
const headRemote=()=>{const a=run("ls-remote","origin","refs/heads/release").split(/\s+/);must(/^[a-f0-9]{40}$/.test(a[0])&&a[1]==="refs/heads/release","release ref missing");return a[0]};
export function permittedPath(p,previous,edits,version,at){
 const fixed=new Set(["data/published.json","data/version.json","data/manifest.json","tools/public-quality-receipt.json","release-info.json","js/ai-revision-trust.js","index.html","screen-recorder.html","sw.js","js/services.js","sitemap.xml","llms.txt","data/ai-revision-publication.json"]);
 if(fixed.has(p)||/^data\/shards\/s0[0-8]\.json$/.test(p)||/^js\/bundle\/bundle-(?:fast|core|app|extra|vendor)\.js$/.test(p))return true;
 if(new RegExp("^data/ai-revision-index/"+version+"-"+at+"/[0-8]\\.json$").test(p))return true;
 if(/^assets\/q\/admin-[a-f0-9]{64}\.jpg$/.test(p))return true;
 if(/^assets\/og\/q\/\d+\.jpg$/.test(p))return edits.some(e=>e.id===Number(p.match(/(\d+)\.jpg$/)[1]));
 if(/^(q|c|p)\/\d+\.html$/.test(p))return true;
 const prefix="release-history/"+previous+"/";
 if(!p.startsWith(prefix))return false;
 const rest=p.slice(prefix.length);
 if(rest==="metadata.json"||["qa/sw.js","qa/_worker.js","qa/release-manifest.json"].includes(rest))return true;
 return rest.startsWith("public/")&&(allowed("/"+rest.slice(7))||["public/index.html","public/screen-recorder.html"].includes(rest));
}
function promote(temp){
 must(process.env.GITHUB_EVENT_NAME==="repository_dispatch"&&process.env.GITHUB_REPOSITORY==="succedd/workbuddy_it-interview"&&process.env.ITI_ADMIN_GATES_PASSED==="1","not the trusted validated job");
 const plan=read(temp),receipt=read("tools/public-quality-receipt.json"),info=read("release-info.json");
 const a=(receipt.adminHistory||[]).find(x=>x.requestId===plan.requestId);
 must(a&&a.version===receipt.minPublicVersion&&a.release===info.version,"approved proposal not current bank");
 must(headRemote()===plan.head&&run("rev-parse","HEAD")===plan.head,"release moved during gates; no overwrite");
 assertPublicQuality(process.cwd());
 if(plan.retryDeployment){console.log("[OK] retry existing verified source commit; no new push");return plan.head;}
 must(a.parent===plan.head&&info.previous<a.release,"exact proposal parent/new release");
 const existing=run("diff","--name-only","HEAD").split("\n").filter(Boolean);
 const untracked=run("ls-files","--others","--exclude-standard").split("\n").filter(Boolean);
 const changed=[...new Set([...existing,...untracked])];
 // Only known derived public paths. Ignore build dist, which is never committed.
 const stages=changed.filter(p=>permittedPath(p,info.previous,a.edits,a.version,a.publishedAt)).sort();
 const required=["data/published.json","data/version.json","data/manifest.json","tools/public-quality-receipt.json","release-info.json","js/ai-revision-trust.js","index.html","screen-recorder.html","sw.js","js/services.js","release-history/"+info.previous+"/metadata.json",...Array.from({length:9},(_,i)=>"data/shards/s0"+i+".json")];
 if(fs.existsSync("tools/gen-ai-revision-index.cjs")){
  required.push("data/ai-revision-publication.json","js/ai-revision-trust.js",...Array.from({length:9},(_,i)=>"data/ai-revision-index/"+a.version+"-"+a.publishedAt+"/"+i+".json"));
 }
 must(required.every(p=>stages.includes(p)),"required derived files missing from candidate tree");
 const updated=read("data/published.json"),amended=new Set(a.edits.map(e=>e.id));
 for(const name of stages.filter(x=>/^assets\/q\/admin-[a-f0-9]{64}\.jpg$/.test(x))){
  const b=fs.readFileSync(name),h=createHash("sha256").update(b).digest("hex");
  must(name==="assets/q/admin-"+h+".jpg"&&updated.questions.some(q=>amended.has(q.id)&&[q.body,q.answer].some(t=>String(t).includes(name))),"unbound public image payload");
 }
 // Any unexpected tracked source change is a blocker, not silently accepted.
 const permittedGenerated=p=>stages.includes(p)||/^dist\//.test(p)||/^assets\/og\/q\/\d+\.jpg$/.test(p);
 must(existing.every(permittedGenerated),"unexpected tracked source changes: "+existing.filter(p=>!permittedGenerated(p)).join(",").slice(0,500));
 for(let i=0;i<stages.length;i+=100)run("add","--",...stages.slice(i,i+100));
 const staged=run("diff","--cached","--name-only").split("\n").filter(Boolean);
 must(staged.length===stages.length&&staged.every(p=>stages.includes(p)),"staged path mismatch");
 // Check again immediately before commit/push. Non-force update rejects new divergent commits.
 must(headRemote()===plan.head,"release advanced; proposal not applied");
 run("config","user.name","github-actions[bot]");run("config","user.email","41898282+github-actions[bot]@users.noreply.github.com");
 run("commit","-m","Admin public bank "+info.version+" ("+plan.requestId.slice(0,12)+")");
 const c=run("rev-parse","HEAD");must(run("rev-parse","HEAD^")===plan.head&&/^[a-f0-9]{40}$/.test(c),"new commit parent mismatch");
 must(headRemote()===plan.head,"release advanced before push; no force");
 run("push","origin",c+":refs/heads/release");
 must(headRemote()===c,"formal ref update not confirmed");
 console.log("[OK] one complete non-force release commit "+c+"; official deployment still pending");
 return c;
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve("tools/admin-publish-promote.mjs")){
 const temp=process.argv[2];must(temp&&path.isAbsolute(temp),"verified runner proposal required");
 const c=promote(temp);fs.appendFileSync(process.env.GITHUB_OUTPUT,"commit="+c+"\n");
}
