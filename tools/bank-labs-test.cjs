"use strict";
require("./bank-labs.cjs");
const {byId,labs}=require("../js/bank-labs.js");
const {questions}=require("../data/published.json");
const cloud=require("../js/cloud-workshop.js");
const assert=require("node:assert/strict");
const solutions={
 "530":[2,20],"32":[1,1,20],"765":[1,1,30],"130":[32,80],"560":[1,1],"1041":[1,6],"691":[10,1],"414":[1,160],"664":[1,1,0],"89":[4,5],"618":[1,1],"620":[1,1,1],"621":[2,20],"589":[41,1],"1250":[2,1,1],"619":[1,2],"199":[1,6,1],"2137":[8,4,0],"760":[1,8],"825":[1,1],"817":[1,1,1],"2127":[120,100],
 407:[1],1383:[4,5,0],1389:[6,4,0],1391:[7,-3],1371:[-53],1393:[11,6],1394:[2,500],
 219:[1000,100],1180:[2,8192,1],2325:[2200],31:[2,1],529:[1,1],132:[1],143:[150,2],383:[3,3],
 36:[1],141:[9,5,2],44:[1,1,1],578:[10,1,1],580:[undefined,1],46:[6,5],81:[1,1],106:[5,15],
 450:[1,0],341:[80,5],48:[7,5,5],202:[1,1],2331:[1,1],57:[10,1],59:[5,1],163:[30,1],
 655:[60,1],24:[1,1,1],160:[1024,1024],60:[2,101],21:[1],116:[1,1],20:[1],258:[1,5,2,3],
 1370:[7,2],427:[1],1:[1,1],101:[5,1],465:[2,1000,100],821:[11],333:[1500,200,2],705:[4,1],
 791:[60],86:[2,2],88:[8],741:[10000,10],2270:[40,55],166:[undefined,1],849:[1,1,1],
 1716:[3],12:[4,1],512:[4,1],564:[1],1830:[25,10],2263:[16,2],1584:[3,2],71:[0,2]
};
for(const [id,x] of Object.entries({
 1362:"0 1",67:"3",68:"4",70:"120",72:"4",396:"3",397:"2",399:"5",171:"1",865:"1 1 4 2 1 1 0 0",
 170:"13",1164:"12",1166:"3",1167:"4",1795:"6",66:"3"
}))solutions[id]=[undefined,x];
(async()=>{
 const SQL=await require("../vendor/sql-asm.js")();
 function run(id,values=[]){
   const lab=byId.get(+id);
   const v=Object.fromEntries(lab.fields.map((f,i)=>[f.key,values[i]??f.start??0]));
   const r=lab.run(v,SQL);
   assert.equal(r.stages.length,4);
   assert(r.output&&r.note&&r.config);
   assert(!/undefined|NaN/.test(r.output),lab.title);
   return r;
 }
 for(const lab of labs.filter(x=>x.cloud))assert(cloud[lab.cloud]);
 const checked=new Set();
 for(const [id,v] of Object.entries(solutions)){
   const lab=byId.get(+id);
   assert.equal(run(id).ok,false,lab.title+" initial");
   assert.equal(run(id,v).ok,true,lab.title+" solution");
   for(const [i,f] of lab.fields.entries()){
     for(const x of f.rows?[]:f.values?f.values.keys():[f.min,f.max]){
       const args=v.slice();args[i]=x;run(id,args);
     }
   }
   checked.add(lab);
 }
 assert.equal(checked.size,labs.filter(l=>!l.cloud).length);
 for(const q of questions.filter(q=>q.type==="计算题"))assert(byId.has(q.id));
 for(let a=-8;a<=7;a++)for(let b=-8;b<=7;b++)assert.equal(run(1391,[a,b]).stages.at(-1),"积 "+a*b);
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
   const xs=[a,3,b,1,-1];let count=0;
   for(let i=0;i<xs.length;i++)for(let j=i+1;j<=xs.length;j++){
     if(xs.slice(i,j).reduce((s,x)=>s+x,0)===3)count++;
   }
   assert(run(399,[xs.join(" "),String(count)]).ok);
 }
 for(let a=0;a<16;a++)for(let b=0;b<8;b++){
   const result=run(1393,[a,b]).output.split("\n");
   assert.equal(result[0].slice(-7),result[2].slice(-7));
 }
 assert.match(run(408,[1]).output,/1\.660477/);
 assert.match(run(1392,[-53]).stages.at(-1),/c0d40000/);
 assert.match(run(31,[2,1]).output,/SEARCH orders USING COVERING INDEX/);
 assert.equal(run(1612,[1,1]).output.split("\n").length,7);
 assert(!run(2325,[4700]).ok&&!run(2325,[900]).ok);
 assert(!run(333,[1500,0,1]).ok);
 assert.throws(()=>run(1362,["not an array"]));
 assert.throws(()=>run(1796,["4 2"]));
 console.log("Verified",checked.size,"bank models and",labs.length-checked.size,"shared cloud bindings");
})().catch(e=>{console.error(e);process.exitCode=1});
