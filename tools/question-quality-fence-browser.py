"""Real browser safety regression for locally synthetic prior bank, no user data/AI."""
import asyncio,os,time,subprocess,urllib.request,json,hashlib,re
from pathlib import Path
from playwright.async_api import async_playwright
from urllib.parse import urlsplit
R=Path(__file__).resolve().parents[1];PORT=int(os.getenv("ITI_CI_PORT","4586"));O=f"http://127.0.0.1:{PORT}";D=Path(os.getenv('ITI_CI_DIST',R/'dist'))
QA=json.loads(subprocess.check_output(['node',str(R/'tools/release-qa-context.cjs'),str(R)],cwd=R,text=True));INITIAL=QA['mode']=='initial-K-to-L';TARGET=49 if INITIAL else QA['targetId'];PROTECTED=[49,2076,2077,2078,2079,2080,2082,2125] if INITIAL else QA['protectedIds'];UNCHANGED=1 if INITIAL else QA['unreviewed']
BANK=json.loads((D/'data/published.json').read_text());ROW=next(q for q in BANK['questions'] if q['id']==TARGET);EXPECTED=hashlib.sha256(ROW['answer'].encode()).hexdigest();POS=34 if INITIAL else next((i for i in ROW.get('positionIds',[]) if any(p['id']==i for p in BANK['positions'])),BANK['positions'][0]['id']);NEEDLES=['授权','优雅停机'] if INITIAL else list(dict.fromkeys(re.findall(r'[\u4e00-\u9fff]{4,}|[A-Za-z0-9_-]{5,}',ROW['answer'])))[:5]
if not NEEDLES:NEEDLES=[re.sub(r'\s+','',ROW['answer'])[:4]]
OTHER=QA['other']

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
 server=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=R,env={**os.environ,"ITI_CI_PORT":str(PORT),"ITI_QA_ORIGINAL_TARGET_ID":str(TARGET)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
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
    if "/ai/" in u:
     forbidden.append("unexpected AI");return await r.abort()
    if not u.startswith(O):return await r.abort()
    await r.continue_()
   await c.route("**/*",route)
   await c.add_init_script("if(navigator.connection)for(const [k,v]of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,k,{get:()=>v,configurable:true})")
   p=await c.new_page()
   await p.goto(O+f"/question/{TARGET}",wait_until="commit")
   await p.locator("#show-answer").wait_for(timeout=60000)
   await p.locator("#show-answer").click()
   await wait(p,"needles=>(document.querySelector('#detail-answer')?.textContent||'').replace(/\\s+/g,'').includes(needles[0].replace(/\\s+/g,''))",NEEDLES,seconds=60) if INITIAL else await wait(p,"needles=>needles.some(n=>(document.querySelector('#detail-answer')?.textContent||'').replace(/\\s+/g,'').includes(n.replace(/\\s+/g,'')))",NEEDLES,seconds=60)
   # The answer intentionally shows a brief summary and a collapsible detailed
   # explanation. Check the mounted DOM, then actually open its detail in UI.
   details=p.locator('#detail-answer details:not([open]) summary')
   while await details.count():await details.first.click()
   ok(await p.evaluate("needles=>needles.some(n=>(document.querySelector('#detail-answer')?.innerText||'').replace(/\\s+/g,'').includes(n.replace(/\\s+/g,'')))",NEEDLES),"full answer accessible by expanding its actual explanation")
   if INITIAL:ok(await p.evaluate("()=>document.querySelector('#detail-answer').innerText.includes('授权')"),'initial L exact original #49 wording retained')
   h=await p.evaluate("""async id=>{const q=await Services.getQuestion(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')}""",TARGET)
   ok(h==EXPECTED,"current approved detail renders exact answer SHA")
   # Prior content is entirely invented QA text, not the old removed answer.
   await p.evaluate("""async([ids,target])=>{
      const db=DB.db,policy=Services.qualityPolicy;
      await db.transaction("rw",db.questions,db.settings,async()=>{
        for(const id of ids){
          const q=await db.questions.get(id);if(!q)throw new Error("missing QA target");
          await db.questions.update(id,{body:"synthetic superseded body",answer:"synthetic superseded answer"});
        }
        await DB.setSetting("cloudSyncedAt",policy.at-1);
      });
      await Services.toggleFavorite(target);await Services.addWeak(target,"unknown");
      localStorage.setItem("variant_cache_v1",JSON.stringify({[target]:{at:Date.now(),variants:[{title:"synthetic stale variant",answer:"synthetic stale variant answer"}]}}));
      localStorage.setItem("grade_hist_v1",JSON.stringify({[target]:{at:1,score:77,my:"synthetic historical answer",verdict:"合格"}}));
   }""",[PROTECTED,TARGET])
   ctrl("phase=current&fault=bad-reviewed-bank&clear=1")
   await p.reload(wait_until="commit")
   await p.locator("#detail-body").wait_for(timeout=60000)
   ok(await p.evaluate("()=>document.querySelector('#detail-body').innerText.includes('本题已校订')&&!document.querySelector('#detail-body').innerText.includes('synthetic superseded')"),"old public body masked before online shard")
   await p.locator("[data-revision-retry]").wait_for(timeout=65000)
   await p.locator("#show-answer").click()
   await wait(p,"()=>document.querySelector('#detail-answer')?.innerText.includes('重试')",seconds=60)
   ok(await p.evaluate("()=>!document.querySelector('#detail-answer').textContent.includes('synthetic superseded')&&!document.querySelector('#detail-answer').textContent.includes('synthetic corrupted')"),"same-version structurally valid wrong answer rejected, not rendered")
   ok(await p.evaluate("""async id=>{const x=await DB.db.questions.get(id);return x.answer==="synthetic superseded answer"&&await DB.getSetting("cloudSyncedAt")<Services.qualityPolicy.at}""",TARGET),"bad current shard cannot overwrite local old record or set new epoch")
   ok(await p.evaluate("""async([ids,target,unchanged,other])=>{
     const qs=await Promise.all(ids.map(id=>Services.getQuestion(id)));
     const w=await Services.getWeakQuestions(), wl=await Services.weakList(), fav=await Services.getFavorites(), h=await Services.getHistories();
     const unrelated=unchanged==null?(await Services.getQuestion(other))?._qualityPending:!Services.questions.find(q=>q.id===unchanged)?._qualityPending;
     return qs.every(q=>q._qualityPending&&!q.answer)&&unrelated&&
        w.find(q=>q.id===target)?._qualityPending&&[...wl.due,...wl.upcoming].find(w=>w._q?.id===target)?._q._qualityPending&&fav.find(q=>q.id===target)?._qualityPending&&h.find(x=>x.q.id===target)?.q._qualityPending;
   }""",[PROTECTED,TARGET,UNCHANGED,OTHER]),"all actual protected stable IDs masked; independent favorite/history/weak snapshots protected; remaining unchanged unaffected or fully reviewed unrelated proof stays pending")
   # Restored AI v2 must actually offer the user entry; stale current proof must
   # fail before capability lookup or any AI request. Mock only the user's login
   # identity and spy on the real client's forbidden network methods.
   ok(await p.evaluate("()=>!!window.AIRevisionClient?.createClient&&!!window.IAITrust?.profile&&window.IAITrust.profile.release===window.PAGE_VER"),"actual version-bound AI frontend and release trust present")
   await p.evaluate("""()=>{window.__qaAIRequestAttempts=0;const a=window.Account;window.__qaAIOriginal={login:a.isLoggedIn,user:a.getUser,token:a.getToken,active:a.learningActive,open:a.openVerifiedAI,call:a.call};a.isLoggedIn=()=>true;a.getUser=()=>({id:'synthetic-qa-ai-owner'});a.getToken=()=>'SYNTHETIC_QA_TOKEN_NEVER_SENT';a.learningActive=()=>true;a.openVerifiedAI=async()=>{window.__qaAIRequestAttempts++;throw Error('QA must reject before capability')};a.call=async(method,route)=>{if(String(route||method).includes('/ai/'))window.__qaAIRequestAttempts++;const e=Error('QA synthetic account has no real requests');e.status=401;throw e};}""")
   await p.locator("#q-more-btn").click();await p.locator("#variant-btn").click()
   await wait(p,"()=>/尚未核验|重新打开题目|联网读取|版本不符/.test(document.querySelector('#variant-box')?.innerText||'')",seconds=65)
   if not await p.locator("#grade-btn").is_visible():await p.locator("#q-more-btn").click()
   await p.locator("#grade-btn").click();await p.locator('#grade-input').fill('合成测试回答仅用于验证未核验题不会发出AI请求，不是真实用户。');await p.locator('#grade-go').click()
   await wait(p,"()=>/尚未核验|重新打开题目|联网读取|版本不符/.test(document.querySelector('#grade-box')?.innerText||'')",seconds=65)
   ok(await p.evaluate("""()=>{const v=document.querySelector('#variant-box').innerText,g=document.querySelector('#grade-box').innerText;return window.__qaAIRequestAttempts===0&&!v.includes('synthetic stale variant')&&!g.includes('synthetic historical answer')&&/历史|旧版/.test(g)&&localStorage.getItem('grade_hist_v1').includes('synthetic historical answer')&&localStorage.getItem('variant_cache_v1').includes('synthetic stale variant answer')}"""),"version-bound AI entry rejects unverified row before handshake or submit; old private score/cache preserved as history but never reused")
   await p.evaluate("()=>{const a=window.Account,o=window.__qaAIOriginal;a.isLoggedIn=o.login;a.getUser=o.user;a.getToken=o.token;a.learningActive=o.active;a.openVerifiedAI=o.open;a.call=o.call;delete window.__qaAIOriginal;}")
   ok(not forbidden,"no AI call")
   # Corrupt device epoch to simulate restored metadata independent of raw data.
   ok(await p.evaluate("""async id=>{
      const old=await DB.getSetting("cloudSyncedAt");await DB.setSetting("cloudSyncedAt",Services.qualityPolicy.at);
      try{return (await Services.getQuestion(id))._qualityPending===true}
      finally{await DB.setSetting("cloudSyncedAt",old)}
   }""",TARGET),"a current timestamp alone cannot launder old raw content")
   # Distinct same-ID local question remains local, not replaced and not public.
   ok(await p.evaluate("""async id=>{
      const db=DB.db,q=await db.questions.get(id);
      await db.questions.put({...q,createdAt:q.createdAt+12345,title:"synthetic independently authored local prompt",answer:"synthetic independent local answer",body:"synthetic independent local body"});
      try{const x=await Services.getQuestion(id);return x._qualityLocal&&!x._qualityPending&&x.answer==="synthetic independent local answer"}
      finally{await db.questions.put(q)}
   }""",TARGET),"same-ID independent local content preserved, labelled non-public")
   ok(await p.evaluate("""async id=>{
      const edit=Cloud.isEditor,admin=Auth.isAdmin;Cloud.isEditor=()=>true;Auth.isAdmin=()=>true;
      try{const a=await Services.getQuestion(id),raw=await Services.getEditingQuestion(id);return a._qualityPending&&!a.answer&&raw.answer==="synthetic superseded answer"}
      finally{Cloud.isEditor=edit;Auth.isAdmin=admin}
   }""",TARGET),"editor flag never bypasses public guard; explicit admin raw view distinct")
   await p.evaluate("()=>Services.reload()")
   await c.set_offline(True)
   await nav(p,f"/practice?scope=quiz&ids={TARGET}","#practice-body")
   ok(await p.evaluate("()=>document.querySelector('#practice-body').innerText.includes('本题已校订')"),"offline practice prompt cannot show prior body")
   await p.locator("#sa").click()
   await wait(p,"()=>document.querySelector('#sa')?.innerText.includes('重试')",seconds=20)
   ok(await p.evaluate("()=>!document.querySelector('#ab').textContent.includes('synthetic superseded')"),"offline practice does not reveal superseded answer")
   await p.evaluate("""([id,pos])=>{const row={id:"qa-fence",posId:pos,years:"1-3年",ids:[id],i:0,marks:{},elapsed:0,at:Date.now()};localStorage.setItem("iti_mock_v1",JSON.stringify([row]));MockDepth.create(row);}""",[TARGET,POS])
   await nav(p,f"/mock?pos={POS}&resume=qa-fence","#mock-draft")
   await wait(p,"()=>document.querySelector('#mock-load-retry')",seconds=25)
   ok(await p.evaluate("()=>!document.querySelector('#mock-body').innerText.includes('synthetic superseded')&&(!document.querySelector('#mock-submit-main')||document.querySelector('#mock-submit-main').disabled)"),"offline mock shows explicit retry, grading not enabled on unverified prompt")
   # Reconnect and retry in the same detail, slow valid shard arrives.
   await c.set_offline(False)
   ctrl("phase=current&fault=slow-reviewed-shard&clear=1")
   await nav(p,f"/question/{TARGET}?qa=reconnect","#detail-body")
   await p.locator("#show-answer").click()
   await wait(p,"needles=>(document.querySelector('#detail-answer')?.textContent||'').replace(/\\s+/g,'').includes(needles[0].replace(/\\s+/g,''))",NEEDLES,seconds=60) if INITIAL else await wait(p,"needles=>needles.some(n=>(document.querySelector('#detail-answer')?.textContent||'').replace(/\\s+/g,'').includes(n.replace(/\\s+/g,'')))",NEEDLES,seconds=60)
   details=p.locator('#detail-answer details:not([open]) summary')
   while await details.count():await details.first.click()
   ok(await p.evaluate("needles=>needles.some(n=>(document.querySelector('#detail-answer')?.innerText||'').replace(/\\s+/g,'').includes(n.replace(/\\s+/g,'')))&&!document.querySelector('#detail-answer').textContent.includes('synthetic corrupted')",NEEDLES),"slow verified current shard recovers on reconnect; bad cache not reused")
   if INITIAL:ok(await p.evaluate("()=>document.querySelector('#detail-answer').innerText.includes('优雅停机')"),'initial L original #49 exact safe answer retained')
   h=await p.evaluate("""async id=>{const q=await Cloud.ensureQuestionBody(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')}""",TARGET)
   ok(h==EXPECTED,'reconnected current answer exact SHA, no bad cache reuse')
   ok(await p.evaluate("async id=>Services.isFavorite(id)",TARGET),"synthetic favorite across all revision transitions")
   ok(not forbidden,"no AI request during gate")
   await b.close()
  print("QUALITY_CACHE_FENCE_BROWSER_PASS",N,flush=True)
 finally:
  server.terminate();server.wait(timeout=8)
if __name__=="__main__":asyncio.run(main())
