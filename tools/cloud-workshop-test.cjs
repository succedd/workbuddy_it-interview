const assert=require("node:assert/strict");
const {questions}=require("../js/cloud-support.js");
const labs=require("../js/cloud-workshop.js");
const nginx=require("../js/cloud-proxy-lab.js");
const init=require("../vendor/sql-asm.js");
const answers={
 1:{join:1,filter:1,count:1},2:{host:1,tls:1,table:1,access:1},
 3:{tool:1,auth:2,key:1},4:{grep:1,strip:1},5:{head:1,col:2},
 6:{app:1,port:1,type:1,acl:1},7:{controller:1,quota:1500,ready:1},
 8:{cause:2,cmd:1},9:{plugin:1,ips:1,eni:1,route:1,policy:1},
 11:{metal:3,peak:4},12:{part:8,workers:8,sink:2000},13:{store:1,backup:4,tier:1}
};
(async()=>{
 const SQL=await init();
 assert.equal(questions.length,13);
 assert.equal(Object.keys(labs).length,12);
 function run(id,vals={},s={}){
   const lab=labs[id],defaults=Object.fromEntries(lab.fields.map(f=>[f.key,f.start??0]));
   return lab.run({...defaults,...vals},SQL,s,true);
 }
 for(const [id,answer] of Object.entries(answers)){
   assert.equal(run(id).ok,false,"initial "+id);
   assert.equal(run(id,answer).ok,true,"solution "+id);
 }
 for(let extra=0;extra<=5;extra++)assert(run(1,{...answers[1],extra}).ok);
 assert(!run(2,{...answers[2],access:2}).ok);
 assert.match(run(3,{...answers[3],auth:1}).output,/PUT 200.*\nHEAD 403/);
 assert(run(3,{...answers[3],cloud:1,tool:0}).ok);
 assert.equal(run(4,answers[4]).output,"2  /pay\n1  /login");
 assert.equal(run(5,answers[5]).output,"host state port\nweb01 active 80\nweb02 active 443\nskip");
 assert.throws(()=>run(5,{val:"/" }));
 assert(!run(7,{...answers[7],capacity:750}).ok);
 for(const [sample,cause] of [[1,1],[2,3]])assert(run(8,{sample,cause,cmd:cause-1}).ok);
 assert(!run(9,{...answers[9],policy:0}).ok);
 nginx.tickets.forEach((ticket,i)=>{
   assert.equal(nginx.evaluate(i,...ticket.config).status,ticket.code);
   assert(nginx.evaluate(i,"/",18081,3).ok);
 });
 assert(!nginx.evaluate(2,"/",18081,30).ok);
 const state={};
 run(12,{},state);assert.equal(state.lag,13000);
 run(12,{part:4,workers:4,sink:750},state);assert.equal(state.lag,11500);
 assert(!run(13,{...answers[13],rate:16}).ok);
 console.log("CLOUD_WORKSHOP_PASS");
})().catch(e=>{console.error(e);process.exitCode=1});
