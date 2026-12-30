const assert=require("node:assert/strict");
const {tasks,products,select,filters,describe}=require("../js/local-selector.js");
const keys=Object.keys(filters);
let count=0;
for(const [task,t] of Object.entries(tasks)){
  const all=select(task,"",[]);
  assert.equal(new Set(all.map(p=>p.id)).size,t.options.length);
  for(const p of all){
    assert(products[p.id]&&p.why&&p.cost&&p.limit);
    for(const url of [p.url,p.source,p.pricing].filter(Boolean))assert.equal(new URL(url).protocol,"https:");
  }
  for(let mask=0;mask<2**keys.length;mask++){
    const active=keys.filter((_,i)=>mask&(1<<i));
    for(const focus of ["",...all.map(p=>p.id)]){
      const rows=select(task,focus,active);
      const expected=all.filter(p=>
        (!active.includes("free")||p.price!=="paid")&&(!active.includes("cn")||p.cn)&&
        (!active.includes("web")||p.mode==="web")&&(!active.includes("offline")||p.mode==="offline"));
      assert.deepEqual(new Set(rows.map(p=>p.id)),new Set(expected.map(p=>p.id)));
      if(expected.some(p=>p.id===focus))assert.equal(rows[0].id,focus);
      const text=describe(task,focus,active,rows);
      for(const p of rows)assert(text.includes(p.source)&&text.includes(p.name)&&text.includes(p.limit));
      count++;
    }
  }
}
assert.deepEqual(select("ppt","wps",["cn","free"]).map(p=>p.id),["kimi"]);
assert.match(describe("ppt","wps",["free"],select("ppt","wps",["free"])),/备选/);
assert.deepEqual(select("team","",["offline"]),[]);
assert.deepEqual(select("code","copilot",["offline"]).map(p=>p.id),["lm"]);
console.log("AI_SELECTOR_PASS",count);
