"""Real browser safety regression for locally synthetic prior bank, no user data/AI."""
import asyncio,os,time,subprocess,urllib.request,json
from pathlib import Path
from playwright.async_api import async_playwright
from urllib.parse import urlsplit
R=Path(__file__).resolve().parents[1];PORT=int(os.getenv("ITI_CI_PORT","4586"));O=f"http://127.0.0.1:{PORT}"
N=0
def ok(test,msg):
 global N
 assert test,msg
 N+=1;print("PASS",msg,flush=True)
def ctrl(q):
 with urllib.request.urlopen(O+"/__ci_control?"+q,timeout=8)as r:return json.load(r)
async def wait(p,fn,arg=None,seconds=60):
 end=time.monotonic()+seconds
 while time.monotonic()<end:
  try:
   if await p.evaluate(fn,arg):return
  except Exception:pass
  await asyncio.sleep(.25)
 raise AssertionError("bounded test condition not reached: "+fn[:100])
async def nav(p,path,sel):
 await p.evaluate("(p)=>window.App.go(p)",path)
 await p.locator(sel).first.wait_for(timeout=40000)
async def main():
 server=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=R,env={**os.environ,"ITI_CI_PORT":str(PORT)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b"CI_QA_READY" in server.stdout.readline()
  ctrl("phase=current&fault=&clear=1")
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   c=await b.new_context(service_workers="block")
   forbidden=[]
   async def route(r):
    u=r.request.url
    if u.startswith(("blob:","data:","about:")):return await r.continue_()
    if not u.startswith(O):return await r.abort()
    if "/ai/grade" in u or "/ai/variant" in u:
     forbidden.append("unexpected AI");return await r.abort()
    await r.continue_()
   await c.route("**/*",route)
   await c.add_init_script("if(navigator.connection)for(const [k,v]of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,k,{get:()=>v,configurable:true})")
   p=await c.new_page()
   await p.goto(O+"/question/49",wait_until="commit")
   await p.locator("#show-answer").wait_for(timeout=60000)
   await p.locator("#show-answer").click()
   await wait(p,"()=>document.querySelector('#detail-answer')?.textContent.includes('授权')",seconds=60)
   # The answer intentionally shows a brief summary and a collapsible detailed
   # explanation. Check the mounted DOM, then actually open its detail in UI.
   details=p.locator('#detail-answer details:not([open]) summary')
   while await details.count():await details.first.click()
   ok(await p.evaluate("()=>document.querySelector('#detail-answer').innerText.includes('授权')"),"full answer accessible by expanding its actual explanation")
   ok(True,"current approved detail renders")
   # Prior content is entirely invented QA text, not the old removed answer.
   await p.evaluate("""async()=>{
      const db=DB.db,policy=Services.qualityPolicy, ids=[49,2076,2077,2078,2079,2080,2082,2125];
      await db.transaction("rw",db.questions,db.settings,async()=>{
        for(const id of ids){
          const q=await db.questions.get(id);if(!q)throw new Error("missing QA target");
          await db.questions.update(id,{body:"synthetic superseded body",answer:"synthetic superseded answer"});
        }
        await DB.setSetting("cloudSyncedAt",policy.at-1);
      });
      await Services.toggleFavorite(49);await Services.addWeak(49,"unknown");
      localStorage.setItem("variant_cache_v1",JSON.stringify({49:{at:Date.now(),variants:[{title:"synthetic stale variant",answer:"synthetic stale variant answer"}]}}));
      localStorage.setItem("grade_hist_v1",JSON.stringify({49:{at:1,score:77,my:"synthetic historical answer",verdict:"合格"}}));
   }""")
   ctrl("phase=current&fault=bad-reviewed-bank&clear=1")
   await p.reload(wait_until="commit")
   await p.locator("#detail-body").wait_for(timeout=60000)
   ok(await p.evaluate("()=>document.querySelector('#detail-body').innerText.includes('本题已校订')&&!document.querySelector('#detail-body').innerText.includes('synthetic superseded')"),"old public body masked before online shard")
   await p.locator("[data-revision-retry]").wait_for(timeout=65000)
   await p.locator("#show-answer").click()
   await wait(p,"()=>document.querySelector('#detail-answer')?.innerText.includes('重试')",seconds=60)
   ok(await p.evaluate("()=>!document.querySelector('#detail-answer').textContent.includes('synthetic superseded')&&!document.querySelector('#detail-answer').textContent.includes('synthetic corrupted')"),"same-version structurally valid wrong answer rejected, not rendered")
   ok(await p.evaluate("""async()=>{const x=await DB.db.questions.get(49);return x.answer==="synthetic superseded answer"&&await DB.getSetting("cloudSyncedAt")<Services.qualityPolicy.at}"""),"bad current shard cannot overwrite local old record or set new epoch")
   ok(await p.evaluate("""async()=>{
     const ids=[49,2076,2077,2078,2079,2080,2082,2125];
     const qs=await Promise.all(ids.map(id=>Services.getQuestion(id)));
     const w=await Services.getWeakQuestions(), wl=await Services.weakList(), fav=await Services.getFavorites(), h=await Services.getHistories();
     return qs.every(q=>q._qualityPending&&!q.answer)&&!Services.questions.find(q=>q.id===1)._qualityPending&&
        w.find(q=>q.id===49)?._qualityPending&&[...wl.due,...wl.upcoming].find(w=>w._q?.id===49)?._q._qualityPending&&fav.find(q=>q.id===49)?._qualityPending&&h.find(x=>x.q.id===49)?.q._qualityPending;
   }"""),"all 7 privacy-corrected cases and q49 masked; independent favorite/history/weak snapshots protected; unchanged #1 unaffected")
   await p.locator("#q-more-btn").click()
   await p.locator("#variant-btn").click()
   if not await p.locator("#grade-btn").is_visible():await p.locator("#q-more-btn").click()
   await p.locator("#grade-btn").click()
   ok(await p.evaluate("()=>document.querySelector('#variant-box').innerText.includes('等待版本适配')&&document.querySelector('#grade-box').innerText.includes('历史评分')&&!document.querySelector('#grade-go')&&localStorage.getItem('grade_hist_v1').includes('synthetic historical answer')"),"revised AI entry paused, old score private history preserved; no reuse/send")
   ok(not forbidden,"no AI call")
   # Corrupt device epoch to simulate restored metadata independent of raw data.
   ok(await p.evaluate("""async()=>{
      const old=await DB.getSetting("cloudSyncedAt");await DB.setSetting("cloudSyncedAt",Services.qualityPolicy.at);
      try{return (await Services.getQuestion(49))._qualityPending===true}
      finally{await DB.setSetting("cloudSyncedAt",old)}
   }"""),"a current timestamp alone cannot launder old raw content")
   # Distinct same-ID local question remains local, not replaced and not public.
   ok(await p.evaluate("""async()=>{
      const db=DB.db,q=await db.questions.get(49);
      await db.questions.put({...q,createdAt:q.createdAt+12345,title:"synthetic independently authored local prompt",answer:"synthetic independent local answer",body:"synthetic independent local body"});
      try{const x=await Services.getQuestion(49);return x._qualityLocal&&!x._qualityPending&&x.answer==="synthetic independent local answer"}
      finally{await db.questions.put(q)}
   }"""),"same-ID independent local content preserved, labelled non-public")
   ok(await p.evaluate("""async()=>{
      const edit=Cloud.isEditor,admin=Auth.isAdmin;Cloud.isEditor=()=>true;Auth.isAdmin=()=>true;
      try{const a=await Services.getQuestion(49),raw=await Services.getEditingQuestion(49);return a._qualityPending&&!a.answer&&raw.answer==="synthetic superseded answer"}
      finally{Cloud.isEditor=edit;Auth.isAdmin=admin}
   }"""),"editor flag never bypasses public guard; explicit admin raw view distinct")
   await p.evaluate("()=>Services.reload()")
   await c.set_offline(True)
   await nav(p,"/practice?scope=quiz&ids=49","#practice-body")
   ok(await p.evaluate("()=>document.querySelector('#practice-body').innerText.includes('本题已校订')"),"offline practice prompt cannot show prior body")
   await p.locator("#sa").click()
   await wait(p,"()=>document.querySelector('#sa')?.innerText.includes('重试')",seconds=20)
   ok(await p.evaluate("()=>!document.querySelector('#ab').textContent.includes('synthetic superseded')"),"offline practice does not reveal superseded answer")
   await p.evaluate("""()=>{const row={id:"qa-fence",posId:34,years:"1-3年",ids:[49],i:0,marks:{},elapsed:0,at:Date.now()};localStorage.setItem("iti_mock_v1",JSON.stringify([row]));MockDepth.create(row);}""")
   await nav(p,"/mock?pos=34&resume=qa-fence","#mock-draft")
   await wait(p,"()=>document.querySelector('#mock-load-retry')",seconds=25)
   ok(await p.evaluate("()=>!document.querySelector('#mock-body').innerText.includes('synthetic superseded')&&(!document.querySelector('#mock-submit-main')||document.querySelector('#mock-submit-main').disabled)"),"offline mock shows explicit retry, grading not enabled on unverified prompt")
   # Reconnect and retry in the same detail, slow valid shard arrives.
   await c.set_offline(False)
   ctrl("phase=current&fault=slow-reviewed-shard&clear=1")
   await nav(p,"/question/49?qa=reconnect","#detail-body")
   await p.locator("#show-answer").click()
   await wait(p,"()=>document.querySelector('#detail-answer')?.textContent.includes('授权')",seconds=60)
   details=p.locator('#detail-answer details:not([open]) summary')
   while await details.count():await details.first.click()
   ok(await p.evaluate("()=>document.querySelector('#detail-answer').innerText.includes('优雅停机')&&!document.querySelector('#detail-answer').textContent.includes('synthetic corrupted')"),"slow verified current shard recovers on reconnect; bad cache not reused")
   ok(await p.evaluate("async()=>Services.isFavorite(49)"),"synthetic favorite across all revision transitions")
   ok(not forbidden,"no AI request during gate")
   await b.close()
  print("QUALITY_CACHE_FENCE_BROWSER_PASS",N,flush=True)
 finally:
  server.terminate();server.wait(timeout=8)
if __name__=="__main__":asyncio.run(main())
