// No network and no real user data. Run from the repository root.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const store=new Map(),context={window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Date,console};
for(const f of ["js/mock-rubrics.js","js/mock-depth.js"])vm.runInNewContext(fs.readFileSync(f,"utf8"),context);
const M=context.window.MockDepth,R=context.window.InterviewRubrics,d=JSON.parse(fs.readFileSync("data/published.json","utf8"));
let n=0;
function check(ok,name){assert.ok(ok,name);console.log("PASS",name);n++}
const byId=new Map(d.questions.map(q=>[q.id,q]));
const receipt=JSON.parse(fs.readFileSync("tools/public-quality-receipt.json","utf8")),staleIds=new Set(receipt.adminRubricStaleIds||[]),adminEdits=new Set((receipt.adminHistory||[]).flatMap(a=>a.edits.map(e=>e.id)));
check([...staleIds].every(id=>adminEdits.has(id)&&byId.has(id)&&R[id]),"stale rubric must still retain exact approved definition and correspond to real audited administrator change");
context.window.Services={qualityFence:{anchor:{adminRubricStaleIds:[...staleIds]}},isOfficialWithdrawn:q=>!!(q&&d.withdrawnQuestions?.[q.id]&&d.withdrawnQuestions[q.id].createdAt===q.createdAt)};

const legacyIds=[1,36,56,142,381,382,822,837,883,884,1079,1132,1145,1154,1207,1227,1253,1347,1555,1614,2031,2301], approvedIds=[1,5,12,34,36,44,49,56,77,79,86,87,106,133,142,143,160,186,208,375,381,382,448,623,791,819,822,828,829,837,883,884,885,888,890,965,1079,1130,1132,1133,1145,1154,1155,1180,1207,1227,1250,1252,1253,1347,1406,1434,1555,1604,1614,1629,1635,1646,1693,2031,2135,2211,2301];
check(Object.keys(R).map(Number).sort((a,b)=>a-b).join(",")===approvedIds.join(",")&&approvedIds.every(id=>byId.has(id)),"all authorized actual rubric-backed IDs");
check(legacyIds.every(id=>R[id].criteria.length===5&&R[id].followup.criteria.length===2&&R[id].followup.prompt.length>5&&R[id].followup.reference.length>30),"original 110 main and 44 dedicated followup checkpoints preserved");
check(legacyIds.filter(id=>!staleIds.has(id)).every(id=>/^https:\/\//.test(byId.get(id).source)&&byId.get(id).aiScore===0),"original curated source and obsolete score invariants");
check(approvedIds.every(id=>{const r=R[id],q=byId.get(id),m=M.coverage(q.answer,r.criteria),f=M.coverage(r.followup.reference,r.followup.criteria);return Array.isArray(r.criteria)&&r.criteria.length>=3&&r.criteria.length<=8&&Array.isArray(r.followup.criteria)&&r.followup.criteria.length>=2&&(staleIds.has(id)?!M.rubric(q)&&!M.followup(q).curated:m.total===r.criteria.length&&m.count===m.total)&&f.total===r.followup.criteria.length&&f.count===f.total&&r.followup.prompt.length>5&&r.followup.reference.length>20}),"all approved dedicated main/followup answers self-check; no fake source or semantic score");
check([...legacyIds,...[5,12,34,44,49,77,79,86,87]].every(id=>byId.get(id).aiScore===0),"invalidated legacy question reference scores are not personal grades");
check(M.coverage("K8s 使用 POD; Readiness",{length:0}).total===0,"invalid rubric safe");
const terms=[{label:"就绪探针",any:["readiness","就绪探针"]},{label:"证据",any:["events"]}];
let c=M.coverage("我会查 readiness 和服务端日志",terms);
check(c.count===1&&c.total===2&&c.rows[1].matched===false,"keyword coverage is presence only");
check(M.coverage("",terms).count===0&&!M.coverage("",terms).hasAnswer,"empty answer has no evidence");
const eligible=approvedIds.find(id=>!staleIds.has(id)&&!d.withdrawnQuestions?.[id]);
// If every official rubric has been explicitly superseded, keep exercising the
// original rule engine with an isolated synthetic question/rubric instead of
// pretending any outdated official reference answer is still a current rubric.
const syntheticId=Math.max(990000,...byId.keys())+1,r=eligible??syntheticId,q=eligible?byId.get(eligible):{id:syntheticId,type:"故障排查题"};
if(!eligible)R[syntheticId]=structuredClone(R[approvedIds[0]]);
check([...staleIds].every(id=>M.rubric(byId.get(id))===null&&!M.followup(byId.get(id)).curated),"explicitly superseded rubrics never score revised or withdrawn official content");
check(M.followup(q).curated&&M.followup({id:-1,type:"故障排查题"}).curated===false,"curated and generic follow-up distinction");
check(M.followup(q,"完全不同的示例回答").probe.includes("补充核对")&&!M.followup(q,R[q.id].criteria.map(x=>x.any[0]).join(" ")).probe,"rule-based adaptive follow-up without pretending semantic judgment");
const synthetic=Array.from({length:20},(_,i)=>({id:900000+i,categoryId:i%4,type:i%2?"故障排查题":"简答题",difficulty:i%2?"中级":"初级"}));
const skills=[{matches:q=>q.categoryId===0,weight:3},{matches:q=>q.categoryId===1,weight:2}];
let draw=M.select(synthetic.slice(0,12),synthetic,skills,10,true,()=>.5);
check(draw.length===10&&new Set(draw.map(x=>x.id)).size===10&&draw.every(q=>synthetic.slice(0,12).includes(q)),"role and preferred-year pool, without repeats");
check(draw.filter(x=>x.type==="故障排查题").length>=6,"prioritize scenario questions when available");
draw=M.select(synthetic.slice(0,2),synthetic,skills,15,true,()=>.5);
check(draw.length===15&&new Set(draw.map(x=>x.id)).size===15&&draw.every(q=>synthetic.includes(q)),"fallback only to same-role questions");
let session=M.create({id:"test-unit",posId:33,years:"3-5年",ids:[q.id],i:0,marks:{},elapsed:0});
session.rows[q.id].draft="PRIVATE_MARKER_0123";session.rows[q.id].locked=true;session.rows[q.id].follow="review";session.rows[q.id].reviewed=true;session.rows[q.id].ms=5500;
check(M.save(session)&&M.load(session.id).rows[q.id].draft==="PRIVATE_MARKER_0123","private draft and stage survive reload");
check(!store.has("iti_mock_v1"),"draft module never writes cloud-sync session key");
let z=M.summary([q],session);check(z.answers===1&&z.followups===1&&z.reviewed===1&&z.total===7,"summary separates actual answers from self ratings");
check(M.complete(session,6000,{[q.id]:"familiar"})&&M.recent().length===1,"completed local review");
check(M.remove(session.id)&&M.recent().length===0,"local review delete");
check(!M.sanitizeGrade({score:Infinity})&&!M.sanitizeGrade({score:130})&&M.sanitizeGrade({score:78,dims:{correct:105,complete:"bad"}}).dims.correct===100,"AI score validation and dimension bounds");
check(fs.readFileSync("js/learning-sync.js","utf8").includes('"iti_mock_depth_private_v1"'),"private key isolated on account switching");
check(!fs.readFileSync("js/mock-depth.js","utf8").includes("Account.call"),"core self-review works offline without AI service");
console.log("MOCK_DEPTH_TEST_OK",n);
