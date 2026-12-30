(function(root){
"use strict";
// Work only with the current, verified answer shard. Never evaluate answer text.
function snippets(answer){
 const out=[];
 for(const m of answer.matchAll(/```([^\n`]*)\n([\s\S]*?)```/g)){
   const source=m[2].trim();
   if(source.length>2900||/^(text|plaintext|output|console|log)$/i.test(m[1].trim()))continue;
   const tokens=[...source.matchAll(/\b[A-Za-z_][\w]{2,30}\b/g)].filter(t=>{
     const before=source.slice(source.lastIndexOf("\n",t.index)+1,t.index).trim();
     return !/^(#|\/\/|--|\*)/.test(before)&&!before.includes("//")&&!/^(true|false|null|the)$/i.test(t[0]);
   });
   const words=[...new Set(tokens.map(t=>t[0]))];
   if(words.length>=4)out.push({source,words,tokens,lang:m[1].trim().slice(0,20)});
 }
 return out;
}
function excerpts(answer){
 return [...new Set(answer.replace(/```[\s\S]*?```/g,"\n").replace(/!?\[[^\]]*\]\([^)]+\)/g,"")
   .replace(/[*`]/g,"").split(/\n|(?<=[。！？])/).map(s=>s.replace(/^\s*(?:[-+>]|[0-9]+[、.)])?\s*/,"").trim())
   .filter(s=>s.length>=19&&s.length<=185&&!/^(#|\||答题|题源|参考资料|追问|来源)|https?:|原题或候选人|^.{0,4}[:：]$/.test(s)&&/[\u4e00-\u9fa5]/.test(s)))];
}
function shuffled(items){
 const a=items.slice();
 for(let j=a.length-1;j>0;j--){
   const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function codeTask(answer,round){
 const samples=snippets(answer),sample=samples[round%samples.length];
 if(!sample)throw Error("Missing code");
 const {source,tokens,words,lang}=sample;
 const picks=shuffled(words).slice(0,Math.min(3,words.length-2));
 const blanks=picks.map(w=>tokens.find(t=>t[0]===w)).sort((a,b)=>a.index-b.index);
 let cursor=0,body="";
 const items=blanks.map((t,i)=>{
   body+=source.slice(cursor,t.index)+`【${i+1}】`;
   cursor=t.index+t[0].length;
   return {prompt:`空 ${i+1}`,correct:t[0],choices:shuffled([t[0],...shuffled(words.filter(w=>w!==t[0])).slice(0,3)])};
 });
 return {title:`${lang||"代码"} · 片段还原`,intro:"按本题参考片段补全空缺，按原文核对，不执行代码。",body:body+source.slice(cursor),items,solution:source};
}
function caseTask(a,b,round){
 const questions=[a,b],choices=["A","B"],items=[];
 for(const [i,q] of questions.entries()){
   const lines=excerpts(q.answer).filter(s=>!questions[1-i].answer.includes(s));
   if(lines.length<2)throw Error("Missing evidence");
   for(let j=0;j<2;j++)items.push({correct:choices[i],choices,prompt:lines[(round*2+j)%lines.length]});
 }
 return {title:"案例辨析",intro:"把四条摘录归到对应的参考答案。每题两条，按原文出处核对。",items:shuffled(items),questions};
}
const styles=`
.bp{max-width:960px;margin:18px auto;line-height:1.65;overflow-wrap:anywhere}
.bp h2{font-size:20px;margin:4px 0}.bp p{margin:6px 0 12px}
.bp pre{font:14px/1.65 Consolas,monospace;background:#142535;color:#dbf7ef;padding:16px;white-space:pre-wrap;overflow:auto;max-height:400px;border-radius:6px}
.bp section{display:grid;gap:7px;padding:12px 0;border-top:1px solid var(--border)}
.bp .bp-choices,.bp footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.bp .bp-choices button{min-width:55px;font-family:Consolas,monospace}
.bp .bp-choices [aria-pressed=true]{background:var(--c-primary,#175ad1);color:white}
.bp .bp-line{border-left:3px solid #13877a;padding-left:12px}
.bp footer{margin:10px 0}.bp .bp-mark{font-weight:600;font-size:14px}
`;
async function mount(host,id,peer){
 const {esc,icon}=root.U;
 const qs=await Promise.all([id,peer].filter(Boolean).map(i=>root.Cloud.ensureQuestionBody(i)));
 if(qs.some(q=>!q?.answer||q.status!=="published"||q._qualityWithdrawn||q._qualityLocal))throw Error("Missing question");
 if(!host.isConnected)return;
 let round=0;
 function render(){
   const task=peer?caseTask(qs[0],qs[1],round):codeTask(qs[0].answer,round);
   const answers=[],n=task.items.length;
   host.classList.add("bp");
   host.innerHTML=`<style>${styles}</style><h2>${esc(task.title)}</h2><p class="muted">${task.intro}</p>
    ${task.body?`<pre>${esc(task.body)}</pre>`:task.questions.map((q,i)=>`<p class="bp-line"><b>${i?"B":"A"}</b> · ${esc(q.title)}</p>`).join("")}
    ${task.items.map((item,i)=>`<section><div>${esc(item.prompt)}</div><div class="bp-choices" role="group" aria-label="第 ${i+1} 项">
      ${item.choices.map((v,j)=>`<button class="btn btn-sm" data-i="${i}" data-j="${j}" aria-pressed="false">${esc(v)}</button>`).join("")}
      <span class="bp-mark"></span></div></section>`).join("")}
    <footer><button class="btn btn-primary" data-check disabled>${icon("check")}核对答案</button>
      <button class="btn" data-next title="重新练习" aria-label="重新练习">${icon("refresh")}</button>
      <b role="status">0 / ${n}</b></footer><div class="bp-solution"></div>`;
   const status=host.querySelector("[role=status]"),check=host.querySelector("[data-check]");
   host.querySelectorAll("[data-i]").forEach(btn=>btn.onclick=()=>{
     const {i,j}=btn.dataset;
     answers[i]=task.items[i].choices[j];
     for(const b of btn.parentElement.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===btn));
     const done=answers.filter(Boolean).length;
     status.textContent=`${done} / ${n}`;
     check.disabled=done<n;
   });
   check.onclick=()=>{
     let score=0;
     host.querySelectorAll(".bp-mark").forEach((el,i)=>{
       const key=task.items[i].correct,ok=key===answers[i];
       if(ok)score++;
       el.textContent=ok?"正确":`原文：${key}`;
     });
     host.querySelectorAll("button:not([data-next])").forEach(btn=>btn.disabled=true);
     host.dispatchEvent(new CustomEvent("iti-attempt",{detail:{ok:score===n}}));
     status.textContent=`答对 ${score} / ${n}`;
     host.querySelector(".bp-solution").innerHTML=task.solution?`<pre>${esc(task.solution)}</pre>`:
       task.questions.map((q,i)=>`<p><a href="/question/${q.id}">${i?"B":"A"} · ${esc(q.title)}</a></p>`).join("");
   };
   host.querySelector("[data-next]").onclick=()=>{round++;render();host.scrollIntoView({block:"start"})};
 }
 render();
}
const api={mount,snippets,excerpts,codeTask,caseTask};
if(typeof module!=="undefined")module.exports=api;
else root.BankPractice=api;
})(globalThis);
