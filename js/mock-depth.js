/* 实战面试的本机作答、题目抽取、可解释的关键词核对。不把词语匹配称作评分。 */
window.MockDepth = (() => {
  "use strict";
  const KEY = "iti_mock_depth_private_v1";
  const MAX_MAIN = 2500, MAX_FOLLOW = 1500;
  const ID = /^[a-z0-9]+-[a-z0-9]+$/;
  const sceneTypes = new Set(["场景题","故障排查题","系统设计题","配置题","方案设计题","性能优化题"]);
  const text = (x, n) => typeof x === "string" ? x.slice(0, n) : "";
  function normalized(s) {
    return String(s || "").normalize("NFKC").toLowerCase().replace(/[\s\-_/]+/g, "");
  }
  const isWithdrawn=q=>!!(q?._qualityWithdrawn||window.Services?.isOfficialWithdrawn?.(q));
  function rubric(q) {
    if(!q||isWithdrawn(q)||q._qualitySeed||q._qualityLocal||q._qualityImported||window.Services?.qualityFence?.anchor?.adminRubricStaleIds?.includes(q?.id))return null;
    const item = window.InterviewRubrics?.[String(q.id)];
    return item && Array.isArray(item.criteria) && item.followup && typeof item.followup.prompt === "string" ? item : null;
  }
  function followup(q, mainAnswer = "") {
    if(isWithdrawn(q))return {prompt:"本题已下线，暂停追问练习。",reference:"原有作答记录保留。",criteria:[],curated:false};
    const curated = rubric(q);
    if (curated) {
      const missed=coverage(mainAnswer,curated.criteria).rows.find(x=>!x.matched);
      const probe=String(mainAnswer||"").trim()&&missed ? "补充核对：刚才未检测到「"+missed.label+"」相关表述。可结合实际场景说明它的作用与边界。关键词未命中不代表没有讲到；该补充不纳入专用追问考点统计。" : "";
      return { ...curated.followup, curated: true, probe };
    }
    const prompt = sceneTypes.has(q.type) ? "如果按你的方案处理后问题仍然存在，你会先用什么证据排除其他原因？什么时候应停止操作、回滚或升级给其他同事？"
      : q.type === "编程题" || q.type === "计算题" ? "请再说明边界情况、复杂度或计算假设，以及怎样设计一个能验证正确性的用例。"
      : "请举一个具体工程例子，说明你的做法适用的条件、一个常见反例，以及如何验证它的效果。";
    const reference = sceneTypes.has(q.type) ? "复盘自己提出的假设，补充可观测证据、失败分支、业务风险、回滚条件和验证指标。结合本题参考答案核对，不能仅靠术语判断。"
      : "结合本题标准答案，检查概念或算法是否准确、是否给出可复现的例子、边界、权衡和验证方式。此为通用反思提示，不是本题专用标准答案。";
    return { prompt, reference, criteria: [], curated: false };
  }
  function coverage(answer, criteria) {
    const val = normalized(answer), hasAnswer = !!String(answer || "").trim();
    const rows = (Array.isArray(criteria) ? criteria : []).slice(0, 8).flatMap(c => {
      if (!c || typeof c.label !== "string" || !Array.isArray(c.any)) return [];
      const aliases = c.any.filter(a => typeof a === "string" && normalized(a).length >= 2).slice(0, 16);
      if (!aliases.length) return [];
      const matched = hasAnswer ? aliases.filter(a => val.includes(normalized(a))) : [];
      return [{ label: c.label.slice(0, 180), matched: matched.length > 0, hits: matched.slice(0, 3) }];
    });
    return { rows, count: rows.filter(r => r.matched).length, total: rows.length, hasAnswer };
  }
  function sanitizeGrade(j) {
    if (!j || !Number.isFinite(j.score) || j.score < 0 || j.score > 100) return null;
    const dims = {};
    for (const k of ["correct","complete","clarity"]) if (Number.isFinite(j.dims?.[k])) dims[k] = Math.round(Math.max(0,Math.min(100,j.dims[k])));
    return { score: Math.round(j.score), verdict: text(j.verdict,30), dims,
      comment: text(j.comment,1000), missing: Array.isArray(j.missing) ? j.missing.slice(0,8).map(x=>text(x,300)).filter(Boolean) : [],
      improved: text(j.improved,3000), cached: !!j.cached };
  }
  function cleanRow(row) {
    const src = row && typeof row === "object" ? row : {};
    return { draft: text(src.draft,MAX_MAIN), follow: text(src.follow,MAX_FOLLOW),
      locked: !!src.locked, reviewed: !!src.reviewed, skipped: !!src.skipped, followSkipped: !!src.followSkipped,
      ms: Number.isFinite(src.ms) && src.ms >= 0 ? Math.min(86400000,Math.round(src.ms)) : 0,
      grade: sanitizeGrade(src.grade) };
  }
  function readAll() {
    try { const d=JSON.parse(localStorage.getItem(KEY)||"{}"); return d && typeof d==="object" && !Array.isArray(d) ? d : {}; }
    catch (_) { return {}; }
  }
  function cleanSession(s) {
    if (!s || typeof s !== "object" || !ID.test(s.id) || !Number.isSafeInteger(s.posId) ||
        !Array.isArray(s.ids) || s.ids.length > 20 || s.ids.some(x => !Number.isSafeInteger(x) || x<=0)) return null;
    const ids=[...new Set(s.ids)], rows=Object.create(null);
    for (const id of ids) rows[id]=cleanRow(s.rows?.[id]);
    const marks={};
    for(const id of ids)if(["master","familiar","unknown"].includes(s.marks?.[id]))marks[id]=s.marks[id];
    return { id:s.id,posId:s.posId,years:text(s.years,20),ids,rows,marks,at:Number.isFinite(s.at)?s.at:0,
      completedAt:Number.isFinite(s.completedAt)?s.completedAt:0,elapsed:Number.isFinite(s.elapsed)?Math.max(0,s.elapsed):0 };
  }
  function load(id) { return ID.test(String(id||"")) ? cleanSession(readAll()[id]) : null; }
  function save(session) {
    const s=cleanSession(session);
    if(!s)return false;
    const records=readAll();records[s.id]=s;
    // 只限制已经完成的本机复盘，不在没有提示的情况下丢弃未完成回答。
    const completed=Object.values(records).filter(x=>x?.completedAt).sort((a,b)=>b.completedAt-a.completedAt);
    for(const old of completed.slice(8))delete records[old.id];
    try{localStorage.setItem(KEY,JSON.stringify(records));return true;}catch(_){return false;}
  }
  function create(s) {
    const row=cleanSession({ ...s, rows:{}, marks:{}, at:Date.now() });
    return row && save(row) ? row : null;
  }
  function remove(id) {
    const all=readAll();delete all[id];
    try{localStorage.setItem(KEY,JSON.stringify(all));return true;}catch(_){return false;}
  }
  function recent() {return Object.values(readAll()).map(cleanSession).filter(x=>x?.completedAt).sort((a,b)=>b.completedAt-a.completedAt);}
  function complete(s,ms,marks) {s.completedAt=Date.now();s.elapsed=ms;s.marks={...marks};return save(s);}
  function select(preferred, matched, skills, num, deep, random=Math.random) {
    matched=matched.filter(q=>q&&!isWithdrawn(q));
    preferred=preferred.filter(q=>q&&!isWithdrawn(q));
    const roleIds=new Set(matched.map(q=>q.id));
    const primary=[...new Map(preferred.filter(q=>roleIds.has(q.id)).map(q=>[q.id,q])).values()];
    const preferredIds=new Set(primary.map(q=>q.id));
    const rest=[...new Map(matched.filter(q=>!preferredIds.has(q.id)).map(q=>[q.id,q])).values()];
    const candidates=[...primary,...rest], n=Math.min(Number(num)||0,candidates.length,20);
    if(n<=0)return [];
    const choose=[],used=new Set(),covered=new Set(),catCount=new Map();
    let sceneCount=0,curatedCount=0;
    const availableScene=(primary.length>=n?primary:candidates).filter(q=>sceneTypes.has(q.type)).length;
    const sceneGoal=deep?Math.min(availableScene,Math.ceil(n*.6)):0;
    const curatedGoal=deep?Math.min((primary.length>=n?primary:candidates).filter(rubric).length,Math.max(1,Math.min(3,Math.floor(n/3)))):0;
    const keyed=q=>skills.reduce((acc,s,idx)=>acc+(s.matches(q)?(Number(s.weight)||1)*(covered.has(idx) ? .25 : 1):0),1);
    while(choose.length<n){
      let pool=primary.filter(q=>!used.has(q.id));
      if(!pool.length)pool=rest.filter(q=>!used.has(q.id));
      // 每隔一题优先场景/排障，并在最后若配额不足时优先补齐；不越过岗位题池。
      if(deep&&sceneCount<sceneGoal&&(choose.length%2===0||n-choose.length<=sceneGoal-sceneCount)){
        const scenes=pool.filter(q=>sceneTypes.has(q.type));
        if(scenes.length)pool=scenes;
      }
      if(deep&&curatedCount<curatedGoal&&(choose.length%3===0||n-choose.length<=curatedGoal-curatedCount)){
        const curated=pool.filter(rubric);
        if(curated.length)pool=curated;
      }
      const next=pool.map(q=>{
        const variety=1/(1+(catCount.get(q.categoryId)||0)*.6);
        const reviewed=deep&&rubric(q)?1.8:1;
        const w=Math.max(.05,keyed(q)*variety*reviewed);
        const r=Math.max(1e-12,Math.min(.999999999999,Number(random())||0));
        return {q,key:-Math.log(r)/w};
      }).sort((a,b)=>a.key-b.key)[0]?.q;
      if(!next)break;
      used.add(next.id);choose.push(next);
      if(sceneTypes.has(next.type))sceneCount++;
      if(rubric(next))curatedCount++;
      catCount.set(next.categoryId,(catCount.get(next.categoryId)||0)+1);
      skills.forEach((s,idx)=>{if(s.matches(next))covered.add(idx);});
    }
    return choose;
  }
  function summary(pool,session){
    let answers=0,followups=0,reviewed=0,curated=0,matched=0,total=0,ai=0,ms=0;
    const rows=pool.map(q=>{
      const r=cleanRow(session?.rows?.[q.id]), valid=r.locked&&!r.skipped&&!!r.draft.trim(), fvalid=r.reviewed&&!r.followSkipped&&!!r.follow.trim();
      if(valid)answers++;if(fvalid)followups++;if(r.reviewed)reviewed++; if(r.grade)ai++; ms+=r.ms;
      const spec=rubric(q), main=valid&&spec?coverage(r.draft,spec.criteria):null,
        extra=fvalid&&spec?coverage(r.follow,spec.followup.criteria):null;
      if(main){curated++;matched+=main.count;total+=main.total;}
      if(extra){matched+=extra.count;total+=extra.total;}
      return {q,r,main,extra,mark:session?.marks?.[q.id]||"skip"};
    });
    return {answers,followups,reviewed,curated,matched,total,ai,ms,rows};
  }
  return { KEY, MAX_MAIN, MAX_FOLLOW, normalized, rubric, followup, coverage, sanitizeGrade, cleanRow, create, load, save, remove, recent, complete, select, summary };
})();
