"""Real isolated browser gate for the public AI center. Uses the existing
loopback CI server, never real accounts, upload, external APIs or user data.
Expected public resources and routes are manifest-verified formal files.
"""
from pathlib import Path
import asyncio, hashlib, json, os, subprocess, time, urllib.request, urllib.error
from urllib.parse import urlsplit,parse_qs
from playwright.async_api import async_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
PORT=os.getenv("ITI_CI_PORT","4664"); O="http://127.0.0.1:"+PORT
DIST=Path(os.getenv("ITI_CI_DIST",ROOT/"dist"));M=json.loads((DIST/"release-manifest.json").read_text());V=M["version"];P=M["previous"]
N=0
CENTER="#ai-center-root"
NAV='#topbar .hub-nav a[data-nav]'
AICSS="/css/ai-center.css";AIJS="/js/docs/ai-center.js";LABJS="/js/docs/ai-lab.js";LABCSS="/css/ai-lab.css"
KNOWN=["foundation-rule-learning","foundation-classification","foundation-kmeans","foundation-gradient","foundation-reward","foundation-overfit","neuron-activation","cnn-filter","toy-tokenizer","embedding-cosine","self-attention","llm-pretrain","llm-sft-lora","llm-sampling","llm-context","llm-quant","llm-kv","local-rag","agent-mcp","eval-metrics","prompt-injection","vision-pixels","audio-samples","vision-denoise","deployment-queue","support-diagnosis"]
CANARY="AI-PRIVATE-CANARY-9A73"
DRAFT_KEY="iti_html_runner_draft_v1"; DRAFT='{"html":"<p>synthetic unsaved record</p>","css":"","js":""}'
def ck(x,t):
 global N
 assert x,t;N+=1;print("PASS",t,flush=True)
def ctrl(q=""):
 with urllib.request.urlopen(O+"/__ci_control?"+q,timeout=10) as r:return json.load(r)
def paths():return [x["path"] for x in ctrl()["requests"]]
async def wait(p,expr,arg=None,s=35):
 end=time.monotonic()+s;last=None
 while time.monotonic()<end:
  try:
   last=await p.evaluate(expr,arg)
   if last:return last
  except Exception as e:last=type(e).__name__
  await asyncio.sleep(.15)
 raise AssertionError("timeout "+expr+" last="+str(last)[:150])
async def context(b,w=1280,sw="allow"):
 c=await b.new_context(service_workers=sw,viewport={"width":w,"height":900 if w>700 else 844},locale="zh-CN",accept_downloads=True)
 requests=[];errors=[];c.on("request",lambda r:requests.append({"url":r.url,"method":r.method,"post":r.post_data}))
 c.on("page",lambda p:p.on("pageerror",lambda e:errors.append(str(e))))
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 return c,requests,errors
async def center_ready(p):
 await p.locator(CENTER).wait_for(timeout=30000)
 await wait(p,"v=>!!document.querySelector('#ai-center-root')&&!!document.querySelector('#ai-center-root a[href*=\"view=\"]')&&window.PAGE_VER===v",V)
async def root_ready(p):
 await p.locator('.featured-tools').wait_for(timeout=30000)
 await wait(p,"v=>window.PAGE_VER===v&&!!document.querySelector('#topbar a[data-nav=ai]')",V)
async def route(p,name):
 sel=f'{CENTER} a[href="/ai?view={name}"]'
 link=p.locator(sel).first
 if not await link.count():link=p.locator(f'{CENTER} [data-ai-view="{name}"]').first
 await link.click()
 await wait(p,"v=>location.pathname==='/ai'&&new URL(location.href).searchParams.get('view')===v",name)
async def view(p,name):
 await p.goto(O+"/ai?view="+name,wait_until="domcontentloaded")
 await center_ready(p)
async def nav_order(p):
 got=await p.locator(NAV).evaluate_all("els=>els.map(e=>e.dataset.nav)")
 ck(got==["portal","learn","ai","interview","tools","study"],"actual top navigation exact order "+str(got))
async def verify_journey(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b,360)
 p=await c.new_page()
 try:
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p)
  await wait(p,"typeof document.querySelector('#hub-search')?.onsubmit==='function'")
  await expect(p.locator("#learn-resume")).to_have_attribute("href","/learn")
  field=p.locator("#hub-search input")
  await field.fill("RAG");await field.press("Enter")
  await expect(p.locator('#hub-results a[href="/docs/ai/mid/ai-rag"]')).to_be_visible()
  await expect(p.locator('#hub-results a[href*="experiment=local-rag"]')).to_be_visible()
  await field.fill("模拟面试")
  await expect(p.locator('#hub-results a[href="/mock"]')).to_be_visible()
  await field.fill("大模型技术支持")
  await p.locator('#hub-results a[href="/learn?role=llm-support"]').click()
  await p.locator('#set-focus').click()
  await expect(p.locator('#set-focus')).to_have_attribute("aria-pressed","true")
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p)
  await expect(p.locator("#learn-daily .it-tasks a")).to_have_count(4,timeout=20000)
  await p.locator('#learn-daily a[href*="audition"]').click()
  await expect(p.locator('#try-type option')).to_have_count(4)
  await p.locator('#try-type').select_option('2');await p.locator('#try-next').click()
  await expect(p.locator('#try-result')).to_contain_text('追问二')
  ck(await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),"360px role practice fits viewport")
  for k in ['rag','support','capacity','eval','label','agent']:
   await p.goto(O+"/ai?view=project&case="+k,wait_until="domcontentloaded")
   await p.locator('#case-work input').first.check()
   await p.locator('#case-work textarea').fill("本地练习记录")
   await expect(p.locator('#case-work button')).to_be_enabled()
  async with p.expect_download() as dl:await p.locator('#case-work button').click()
  ck("本地练习记录" in (await (await dl.value).path()).read_text(encoding="utf8"),"six practice projects and local export")
  await p.goto(O+"/questions?quality=focus",wait_until="domcontentloaded")
  await expect(p.locator("#q-count")).to_contain_text("300",timeout=60000)
  ck(not errors,"role practice and topic search error-free "+str(errors[:2]))
 finally:await c.close()

async def verify_home(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b)
 p=await c.new_page()
 try:
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p);await nav_order(p)
  ck(await p.locator(".featured-tools>a").count()==4,"homepage retains four featured tools")
  await p.locator('a[data-ai-home-entry]').wait_for(timeout=20000)
  forbidden=[x for x in paths() if x in [AICSS,AIJS,LABCSS,LABJS] or "/ai-lab-" in x]
  ck(not forbidden,"cold homepage makes zero AI-specific resources "+str(forbidden))
  ctrl("clear=1")
  await p.locator('a[data-ai-home-entry]').first.click()
  await wait(p,"location.pathname==='/ai'")
  await center_ready(p)
  actual=paths()
  ck(AIJS in actual and AICSS in actual,"actual homepage CTA fetches AI center CSS + JS")
  ck(not [x for x in actual if x in [LABCSS,LABJS] or "/ai-lab-" in x],"entering center does not fetch laboratory renderer")
  ck(not [x for x in actual if x in ["/data/manifest.json","/data/seed.js","/js/bundle/bundle-app.js","/js/bundle/bundle-core.js","/js/bundle/bundle-vendor.js"] or x.startswith("/data/shards/")],"light center doesn't request full question bank")
  await nav_order(p)
  ck(await p.locator("#ai-prereq .aic-card").count()==4,"four real learning prerequisite routes")
  ck(await p.locator("#ai-mainline ol>li").count()==8,"eight knowledge stages")
  ck(await p.locator("#ai-enterprise-case ol>li").count()==6 and await p.locator("#ai-enterprise-case a[href*=\"experiment=local-rag\"]").count()>=1,"six-stage enterprise case connects real RAG/agent/eval/deployment labs")
  await p.locator('details.ai-fold summary').first.click()
  for n in range(4):await p.locator("#aic-quiz input[name=q"+str(n)+"]").first.check()
  await p.locator("#aic-quiz button[type=submit]").click();await expect(p.locator("#aic-quiz-result")).to_contain_text("自测")
  ck(True,"actual beginner self-test computes local result")
  # Actual top navigation retains public center when returning.
  await p.locator('a[data-nav=portal]').first.click();await root_ready(p)
  await p.locator('a[data-nav=ai]').first.click();await center_ready(p)
  ck(not errors,"actual homepage/AI navigation page errors zero")
 finally:await c.close()
async def links(c,p):
 # Course and interview links are actual site routes, not duplicated content or
 # externally fetched questions. Count unique paths only.
 await route(p,"courses")
 a=p.locator('#aic-results a[href^="/docs/"]')
 await expect(a).to_have_count(38,timeout=25000)
 hrefs=await a.evaluate_all("els=>els.map(e=>e.getAttribute('href'))")
 ck(len(set(hrefs))==38,"38 unique real course chapter routes")
 await p.locator("#aic-search").fill("RAG");ck(0<await a.count()<38,"actual course search filters real chapters");await p.locator("#aic-search").fill("")
 await a.first.click()
 await p.locator(".doc-body").wait_for(timeout=30000)
 ck(len(await p.locator(".doc-body").inner_text())>80,"click actual AI course opens real chapter text")
 related=p.locator("section[data-ai-related] a[href^='/ai?view=lab']")
 await related.first.wait_for(timeout=20000)
 ck(1<=await related.count()<=4,"existing chapter has bounded related real AI experiments")
 await p.go_back(wait_until="domcontentloaded");await center_ready(p)
 await route(p,"interview")
 a=p.locator(CENTER+' a[href^="/question/"]')
 await expect(a).to_have_count(20,timeout=25000)
 hrefs=await a.evaluate_all("els=>els.map(e=>e.getAttribute('href'))")
 ck(len(set(hrefs))==20,"20 unique real question routes")
 # IDs must be in the exact public bank manifest, never a generated question
 # or a new private data source. No question body/answer is read here.
 public=json.loads((DIST/"data/manifest.json").read_text())
 bankids={str(q["id"]) for q in public["questions"]}
 linked={x.rsplit("/",1)[-1] for x in hrefs}
 ck(linked<=bankids,"all linked question IDs exist in formal 2290-question public manifest")
 target=hrefs[0];await a.first.click();await wait(p,"path=>location.pathname===path",target)
 ck(True,"actual click opens stable linked question ID "+target)
 await p.go_back(wait_until="domcontentloaded");await center_ready(p)
 await p.locator('#ai-center-root .aic-actions a[href="/ai?view=career"]').click()
 await expect(p.locator('.ai-career article')).to_have_count(14)
 role=p.locator(CENTER+' a[href^="/learn?role="]')
 await expect(role).to_have_count(3,timeout=25000)
 ck(len(set(await role.evaluate_all("els=>els.map(e=>e.getAttribute('href'))")))==3,"3 actual role routes")
 # Verify a genuine role link opens a real learning-route entry. Interview full
 # bank cold readiness has its existing separate official release gate.
 await p.locator('.ai-career [data-role="developer"] .job-guide > summary').click()
 await role.first.click()
 await wait(p,"location.pathname==='/learn'&&!!new URL(location.href).searchParams.get('role')")
 await p.locator("#main").wait_for()
 ck("学习" in await p.locator("#main").inner_text() or await p.locator("#learn-routes").count()>0,"actual linked role enters learning route")
 await p.go_back(wait_until="domcontentloaded");await center_ready(p)
async def controls(p,root):
 # Use browser locator fill/select/check/click rather than fake JS outputs.
 # Capture native values, try controls until a real change occurs.
 before=await root.evaluate("e=>Array.from(e.querySelectorAll('input,select,textarea')).map(x=>({value:x.value,checked:x.checked,type:x.type||x.tagName,id:x.id||''}))")
 snapshot=await root.inner_text();html=await root.inner_html()
 controls=root.locator("input[type=range], input[type=number], input[type=text], input:not([type]),select,textarea,input[type=checkbox]")
 for i in range(min(await controls.count(),10)):
  x=controls.nth(i)
  if not await x.is_visible() or not await x.is_enabled():continue
  typ=await x.evaluate("e=>e.tagName==='SELECT'?'select':e.type||e.tagName.toLowerCase()")
  try:
   if typ in ["range","number"]:
    old=await x.input_value();lo=await x.get_attribute("min") or "0";hi=await x.get_attribute("max") or "10"
    new=hi if old==lo else lo
    if new==old:continue
    await x.fill(new)
   elif typ=="select":
    count=await x.locator("option").count()
    if count<2:continue
    ix=await x.evaluate("e=>e.selectedIndex");await x.select_option(index=(ix+1)%count)
   elif typ=="checkbox":await x.set_checked(not await x.is_checked())
   else:await x.fill(CANARY)
   if (await root.inner_text())!=snapshot or (await root.inner_html())!=html:
    return before,typ
  except Exception:continue
 # Some experiments have action buttons instead of input controls.
 buttons=root.locator("button")
 for i in range(min(await buttons.count(),8)):
  x=buttons.nth(i)
  if await x.is_visible() and await x.is_enabled():
   await x.click()
   if (await root.inner_text())!=snapshot or (await root.inner_html())!=html:return before,"button"
 return before,None
async def labs(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b)
 p=await c.new_page()
 try:
  await p.goto(O+"/ai",wait_until="domcontentloaded");await center_ready(p)
  await p.evaluate("(a)=>localStorage.setItem(a[0],a[1])",[DRAFT_KEY,DRAFT])
  ctrl("clear=1")
  await route(p,"labs")
  cards=p.locator('#aic-results a[href*="view=lab"][href*="experiment="]')
  await expect(cards).to_have_count(26,timeout=25000)
  hrefs=await cards.evaluate_all("els=>els.map(e=>e.getAttribute('href'))")
  ids=[parse_qs(urlsplit(x).query).get("experiment",[""])[0] for x in hrefs]
  ck(set(ids)==set(KNOWN) and len(ids)==26,"all 26 actual experiment deep links")
  await p.locator("#aic-search").fill("RAG");ck(await cards.count()>=1 and await cards.count()<26,"actual lab search filters");await p.locator("#aic-search").fill("")
  ck(LABJS not in paths() and LABCSS not in paths(),"lab catalog alone doesn't fetch interactive renderer")
  await cards.first.click()
  await p.locator(".ailab[data-experiment]").wait_for(timeout=30000)
  ck(LABJS in paths() and LABCSS in paths(),"opening a real experiment fetches on-demand renderer/CSS")
  visited=[];changes=[]
  for index in range(26):
   lab=p.locator(".ailab[data-experiment]")
   id=await lab.get_attribute("data-experiment")
   ck(id in KNOWN and id not in visited,"unique real experiment opens "+str(id))
   visited.append(id)
   root=lab.locator("[data-lab-variables]")
   await root.wait_for(timeout=20000)
   ck(bool((await root.inner_text()).strip()) and not await root.locator(".lab-error").count(),"experiment visible "+id)
   ck(bool((await lab.locator("[data-lab-explain]").inner_text()).strip()),"explanation visible "+id)
   ck(bool((await lab.locator("[data-lab-challenge]").inner_text()).strip()),"challenge visible "+id)
   pred=lab.locator("[data-lab-prediction]")
   # Prediction option labels may wrap native radios or be buttons.
   radios=pred.locator('input[type=radio]')
   if await radios.count():
    await radios.first.check()
   else:
    await pred.locator("button").first.click()
   await lab.locator("[data-lab-check]").click()
   ck(bool((await lab.locator(".prediction-feedback").inner_text()).strip()) and "先选择你的想法" not in await lab.locator(".prediction-feedback").inner_text(),"actual prediction feedback "+id)
   ck(not errors,"prediction action no page error "+id)
   before,changed=await controls(p,root)
   ck(changed is not None,"actual experiment changes visible output "+id+" via "+str(changed));changes.append([id,changed])
   await lab.locator("[data-lab-reset]").click()
   await root.wait_for(timeout=15000)
   after=await root.evaluate("e=>Array.from(e.querySelectorAll('input,select,textarea')).map(x=>({value:x.value,checked:x.checked,type:x.type||x.tagName,id:x.id||''}))")
   if changed!="button" and before and len(after)==len(before):ck(before==after,"reset restores example inputs "+id)
   else:ck(bool((await root.inner_text()).strip()),"reset re-renders actual demo "+id)
   await lab.locator("[data-lab-finish]").click()
   ck((await lab.locator("[data-lab-finish]").is_disabled()) or (await lab.locator("[data-lab-finish]").get_attribute("aria-pressed"))=="true","mark completes "+id)
   if index<25:
    await lab.locator("[data-lab-next]").click()
    await wait(p,"id=>document.querySelector('.ailab[data-experiment]')?.dataset.experiment!==id&&!!document.querySelector('.ailab[data-experiment]')",id)
  ck(set(visited)==set(KNOWN),"all 26 actual interactive labs visited once: "+json.dumps(changes,ensure_ascii=False))
  ck(await p.evaluate("k=>localStorage.getItem(k)",DRAFT_KEY)==DRAFT,"AI lab navigation leaves other tool draft unchanged")
  # Browser-local progress may store IDs, but any entered private canary must
  # not persist in any storage key/value or network request.
  storage=await p.evaluate("()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])")
  ck(CANARY not in storage,"entered experiment text not persisted in browser storage")
  ck(not any(CANARY in str(r) for r in req),"experiment input never sent in observed requests")
  ck(not [r for r in req if r["method"]!="GET" and r["url"].startswith(O+"/api")],"experiments make no account/API mutations")
  ck(not errors,"all lab actions zero page JS errors")
  # Back link and native direct deep link with real demo.
  await p.locator("[data-lab-back]").click();await wait(p,"location.pathname==='/ai'&&new URL(location.href).searchParams.get('view')==='labs'")
  await p.goto(O+"/ai?view=lab&experiment=local-rag",wait_until="domcontentloaded")
  await p.locator('.ailab[data-experiment="local-rag"]').wait_for(timeout=30000)
  await p.locator('#rag-query').fill(CANARY+" 月球酒店")
  ck("未找到" in await p.locator("[data-rag-answer]").inner_text(),"direct RAG deep link actual no-answer result")
  await p.goto(O+"/ai?view=lab&experiment=unknown-case",wait_until="domcontentloaded")
  await center_ready(p)
  ck(not await p.locator('.ailab[data-experiment="unknown-case"]').count(),"unknown experiment safely falls back")
  await p.goto(O+"/?view=study",wait_until="domcontentloaded")
  panel=p.locator("section[data-ai-progress]")
  await panel.wait_for(timeout=30000)
  await expect(panel).to_contain_text("本会话已确认 26 / 26 项")
  ck("仅当前浏览器会话" in await panel.inner_text(),"My Learning reads session-only experiment completion summary")
  ck(await panel.locator("a[data-ai-continue]").get_attribute("href")=="/ai?view=labs","completed progress links back to full actual experiments")
  ids=await p.evaluate("()=>JSON.parse(sessionStorage.getItem('iti-ai-lab-completed-v1')||'[]')")
  ck(set(ids)==set(KNOWN) and len(ids)==26,"session stores only unique experiment IDs")
 finally:await c.close()
async def course_interview(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b)
 p=await c.new_page()
 try:
  await p.goto(O+"/ai",wait_until="domcontentloaded");await center_ready(p)
  await links(c,p)
  ck(not errors,"actual course/interview navigation zero page errors")
 finally:await c.close()
async def mobile_themes(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b,390)
 p=await c.new_page()
 try:
  await p.goto(O+"/ai",wait_until="domcontentloaded");await center_ready(p)
  for theme in ["light","dark","paper","aurora","contrast"]:
   await p.locator("#theme-btn").click()
   await p.locator('[role=menuitemradio][data-choice="'+theme+'"]').click()
   ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"AI center mobile no document overflow "+theme)
  await route(p,"labs")
  ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"mobile lab list no document overflow")
  await p.goto(O+"/ai?view=lab&experiment=local-rag",wait_until="domcontentloaded")
  await p.locator(".ailab[data-experiment=local-rag]").wait_for(timeout=30000)
  await p.locator("#rag-query").fill("网站网络慢")
  ck("[D2]" in await p.locator("[data-rag-citation]").inner_text(),"mobile actual RAG input and output")
  ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"mobile real lab no document overflow")
  await p.set_viewport_size({"width":320,"height":844})
  ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"320px real lab no document overflow")
  ck(not errors,"mobile/theme no page errors")
 finally:await c.close()
async def failure(b,resource,corrupt=False):
 # Disable SW only in this synthetic fault context so real Browser routing
 # intercepts hashed CSS/JS network fetch. No fake success is served.
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b,sw="block")
 p=await c.new_page();state={"bad":True}
 async def fault(route):
  if state["bad"]:
   if corrupt:await route.fulfill(status=200,content_type="application/javascript",body="window.__AI_CORRUPT_RAN__=true;")
   else:await route.fulfill(status=503,content_type="text/plain",body="synthetic module unavailable")
  else:await route.continue_()
 await c.route("**"+resource+"?*",fault)
 try:
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p)
  await p.locator("a[data-nav=ai]").first.click()
  if resource==LABJS:
   await center_ready(p);await route(p,"labs");await p.locator(CENTER+' a[href*="experiment="]').first.click()
  # Distinct genuine error/retry, then normal module retrieval.
  err=p.locator("[data-ai-load-error], #aic-lab-work:has(#aic-lab-retry)").first
  await err.wait_for(timeout=45000)
  ck(await err.is_visible(),"actual hashed module failure visible "+resource+(" corrupt" if corrupt else ""))
  ck(not await p.evaluate("!!window.__AI_CORRUPT_RAN__"),"wrong bytes never execute")
  state["bad"]=False
  retry=p.locator("[data-ai-retry], #aic-lab-retry").first
  await retry.click()
  if resource==AIJS:await center_ready(p)
  else:await p.locator(".ailab[data-experiment]").wait_for(timeout=30000)
  ck(True,"actual retry recovers "+resource)
  await p.locator("a[data-nav=portal]").first.click();await root_ready(p)
  ck(True,"return homepage after module recovery")
 finally:await c.close()
async def delayed_leave(b):
 ctrl("phase=current&fault=&clear=1");c,req,errors=await context(b,sw="block")
 p=await c.new_page()
 async def slow(route):
  await asyncio.sleep(4)
  try:await route.continue_()
  except Exception:pass
 await c.route("**"+AIJS+"?*",slow)
 try:
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p)
  await p.locator("a[data-nav=ai]").first.click();await wait(p,"location.pathname==='/ai'")
  await p.locator("a[data-nav=portal]").first.click();await root_ready(p)
  await asyncio.sleep(5)
  ck(await p.evaluate("location.pathname==='/'") and not await p.locator('#ai-center-root').count(),"late AI response cannot remount after user returns home")
  ck(not errors,"delayed module navigation no page errors")
 finally:await c.close()
async def old_new(b):
 # Previous exact static generation is independent of the new AI resources.
 # This test uses the actual formal predecessor from the existing CI server;
 # complex active-tab upgrade safety is separately exercised by the release gate.
 ctrl("phase=previous&fault=&clear=1");c,req,errors=await context(b,sw="block")
 p=await c.new_page()
 try:
  await p.goto(O+"/",wait_until="domcontentloaded");await wait(p,"v=>window.PAGE_VER===v",P)
  prior=json.loads((ROOT/"release-history"/P/"metadata.json").read_text())
  previous_has_ai=all(asset in prior["assets"] for asset in (AICSS,AIJS,LABJS,LABCSS))
  if previous_has_ai:
   # AI existed before this update: it must remain optional, use only the old digests,
   # and open from the exact predecessor rather than silently mixing J's newer text.
   await p.locator('#topbar a[data-nav=ai]').wait_for(timeout=30000)
   ck(not [x for x in paths() if x in (AICSS,AIJS,LABCSS,LABJS)],"previous AI-aware homepage does not preload AI resources")
   await p.locator('#topbar a[data-nav=ai]').click()
   await wait(p,"v=>window.PAGE_VER===v&&!!document.querySelector('#ai-center-root a[href*=\"view=\"]')",P)
   rows=ctrl()["requests"]
   for asset in (AICSS,AIJS):
    h=prior["assets"][asset]["sha256"]
    ck(any(r["path"]==asset and "h="+h in r["query"] and r["status"]==200 for r in rows),"previous AI page requests its own authenticated digest "+asset)
   ck(await p.evaluate("window.PAGE_VER")==P,"previous actual AI center stays in its own version")
  else:
   ck(not await p.locator('#topbar a[data-nav=ai]').count(),"pre-AI exact release does not mix in new AI navigation")
   ck(not [x for x in paths() if x in (AICSS,AIJS,LABCSS,LABJS)],"pre-AI release doesn't request new AI resources")
  ctrl("phase=current&fault=&clear=1")
  await p.goto(O+"/",wait_until="domcontentloaded");await root_ready(p)
  await p.locator('#topbar a[data-nav=ai]').click();await center_ready(p)
  await p.goto(O+"/ai?view=lab&experiment=foundation-rule-learning",wait_until="domcontentloaded")
  await p.locator(".ailab[data-experiment]").wait_for(timeout=30000)
  ck(await p.locator("#aic-lab-work").get_attribute("aria-busy") is None,"mounted experiment no longer reports loading")
  ck(await p.locator("#aic-lab-work").get_attribute("role") is None,"mounted interactive experiment is not an alert/live region")
  ck(await p.locator("#aic-lab-work").evaluate("e=>e.parentElement.querySelector('h2').textContent")=="原理实验","outer experiment title reflects interactive content")
  rows=ctrl()["requests"]
  for asset in (AICSS,AIJS):
   h=M["assets"][asset]["sha256"]
   ck(any(r["path"]==asset and "h="+h in r["query"] and r["status"]==200 for r in rows),"actual current browser requests only formal digest "+asset)
   try:
    with urllib.request.urlopen(O+asset+"?h="+("0"*64),timeout=8) as res:code=res.status
   except urllib.error.HTTPError as e:code=e.code
   ck(code==404,"incorrect resource digest fails closed "+asset)
  ck(not errors,"previous/current exact generation no page script errors")
 finally:await c.close()
async def ai_study(b):
 ctrl("phase=current&fault=&clear=1")
 c,req,errors=await context(b,360)
 try:
  p=await c.new_page()
  await p.goto(O+"/ai",wait_until="domcontentloaded");await center_ready(p)
  await expect(p.locator("#ai-lessons .ai-steps a")).to_have_count(8)
  ck("/js/docs/ai-career.js" not in paths() and "/js/docs/ai-classroom.js" not in paths() and "/vendor/qrcode.min.js" not in paths(),"classroom and QR code stay off initial landing")
  await p.locator('.ai-start a[href*="ai-mainline"]').click()
  await wait(p,"()=>Math.abs(document.querySelector('#ai-mainline').getBoundingClientRect().top)<155")
  ck(True,"actual knowledge map anchor placed within viewport")
  async def study_only():
   target=p.locator("#ai-center-root")
   ck(not await target.locator('a[href*="weixin.qq.com"],a[href*="episode="],a[href*="view=series"],.ai-qr,.ai-copy,.ai-watch').count(),"no video or share controls")
   body=await target.inner_text()
   ck(not any(t in body for t in ["视频号","扫码看","专栏目录","配套视频"]),"standalone learning copy")
   ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),'mobile study route fits')
  await route(p,'main')
  await expect(p.locator('.aic-tabs a')).to_have_text(['AI 入门','AI 知识库','AI 实验室','AI 实战','职业发展','AI 面试'])
  await study_only()
  await p.locator('.ai-start .aic-primary').click()
  await p.locator('.ai-parts').wait_for()
  await study_only()
  await p.locator('a.aic-primary[href*="step=2"]').click()
  await p.locator('.ai-options button').first.click()
  await expect(p.locator('.ai-feedback')).to_contain_text("再想")
  await p.locator('a[href*="fromLesson=1"]').click()
  await p.locator('.ailab').wait_for()
  await p.locator('.ai-return a').first.click()
  await p.locator('.ai-task').wait_for()
  await p.locator('a.aic-primary[href*="step=3"]').click()
  await p.locator('.ai-options button').first.click()
  await expect(p.locator('.ai-feedback')).to_contain_text('再想')
  await p.locator('.ai-options button').nth(1).click()
  await expect(p.locator('.ai-feedback')).to_contain_text('本课自测通过')
  ck(True,'lesson, experiment, retry and assessment flow')
  await p.close()
  p=await c.new_page();await p.goto(O+"/ai",wait_until="domcontentloaded");await center_ready(p)
  await expect(p.locator('.ai-start .aic-primary')).to_contain_text("继续第 2 课")
  ck(True,"new tab restores earned course progress")
  await p.locator('.ai-start .aic-primary').click()
  await p.locator('a[href*="aiLesson=2"]').click()
  await p.locator(".doc-body").wait_for()
  await p.get_by_text("返回 AI 短课，继续练习",exact=False).click()
  await p.locator('a[href="/tools/prompt-generator"]').wait_for()
  ck(True,'chapter links back to same lesson')
  await route(p,"courses")
  await p.locator("#aic-search").fill("回答慢")
  await p.locator('#aic-results a[href*="inference-diagnosis"]').wait_for()
  await p.locator("#aic-search").fill("幻觉")
  await p.locator('#aic-results a').first.click()
  await p.locator('.doc-body').wait_for()
  await p.go_back(wait_until="domcontentloaded");await center_ready(p)
  await expect(p.locator('#aic-search')).to_have_value('幻觉')
  ck(True,"colloquial search and history restoration")
  await route(p,'career')
  await expect(p.locator('.ai-career article')).to_have_count(14)
  await expect(p.locator('.ai-career a[href^="/learn?role="]')).to_have_count(3)
  await expect(p.locator('.aic-tabs [aria-current]')).to_have_text('职业发展')
  await study_only()
  jobs=p.locator('.ai-career')
  await expect(jobs.locator('.job-sources a[target="_blank"][rel*="noopener"]')).to_have_count(5)
  ck('/js/docs/ai-career.js' in paths() and not any(r['url'].startswith('https://') for r in req),'career lazy loaded, no recruitment tracking requests')
  titles=await jobs.locator('article h2').all_text_contents()
  ck(len(set(titles))==14,'distinct career directions')
  anchors=await jobs.locator('article').evaluate_all("els=>els.map(e=>Array.from(e.querySelectorAll('a'),a=>a.getAttribute('href')))")
  for links in anchors:
   ck(len(set(x for x in links if x.startswith('/docs/')))==2 and any(x.startswith('/question/') for x in links) and any(parse_qs(urlsplit(x).query).get('experiment',[''])[0] in KNOWN for x in links),'role has two chapters, original question and real experiment')
  await p.set_viewport_size({"width":320,"height":844})
  await expect(jobs.locator('[data-job-pick]')).to_have_count(14)
  await jobs.locator('[data-job-pick="infra"]').click()
  await expect(jobs.locator('#jd-target')).to_have_value('infra')
  await jobs.locator('#jd-city').select_option(label='成都')
  await jobs.locator('#jd-years').select_option(label='3-5年')
  await expect(jobs.locator('#jd-phrase')).to_have_value('GPU 集群运维 成都 3-5年')
  await jobs.locator('#jd-key').select_option(label='AI Infra')
  await expect(jobs.locator('#jd-phrase')).to_have_value('AI Infra 成都 3-5年')
  await c.grant_permissions(['clipboard-read','clipboard-write'],origin=O)
  await jobs.locator('.jd-copy button').click()
  await expect(jobs.locator('#jd-copied')).to_contain_text('已复制')
  ck(await p.evaluate('navigator.clipboard.readText()')=='AI Infra 成都 3-5年','JD search conditions copied')
  await jobs.locator('#jd-word').click()
  await expect(jobs.locator('#jd-copied')).to_contain_text('已复制岗位词')
  ck(await p.evaluate('navigator.clipboard.readText()')=='AI Infra','JD keyword copied independently')
  # Chromium can still allow a user-activated write after permissions reset.
  # Only inject a rejection for the failure path, after both actual clipboard reads.
  await c.clear_permissions()
  await p.evaluate("()=>{Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new DOMException('Blocked','NotAllowedError')}})}")
  await jobs.locator('.jd-copy button').click()
  await expect(jobs.locator('#jd-copied')).to_contain_text('已选中文字')
  ck(await jobs.locator('#jd-phrase').evaluate('e=>e.selectionStart===0 && e.selectionEnd===e.value.length'),'JD copy denial leaves full text selected')
  await p.evaluate("()=>{delete navigator.clipboard.writeText}")
  await jobs.locator('#jd-city').select_option(label='其他城市')
  await jobs.locator('#jd-other input').fill('眉山')
  await expect(jobs.locator('#jd-phrase')).to_have_value('AI Infra 眉山 3-5年')
  await jobs.locator('#jd-run').click()
  await expect(jobs.locator('#jd-summary')).to_contain_text('请先粘贴')
  await jobs.locator('#jd-demo').click()
  await jobs.locator('#jd-run').click()
  await expect(jobs.locator('.jd-route h3').first).to_have_text('GPU 集群运维')
  await expect(jobs.locator('.jd-checks label')).to_have_count(5)
  await expect(jobs.locator('.jd-plan')).not_to_contain_text('Python')
  await jobs.locator('.jd-checks input[value="Linux"]').check()
  await expect(jobs.locator('.jd-plan')).to_contain_text('已掌握 1 项')
  await expect(jobs.locator('.jd-plan')).not_to_contain_text('Linux')
  await study_only()
  raw=jobs.locator('#jd-content')
  await raw.fill('JD-LOCAL-CANARY-992 <img src=x onerror="throw 1"> 熟悉 RAG 和向量检索，需掌握 API，Python 加分，不要求 SQL。')
  await expect(jobs.locator('.jd-route')).to_have_count(0)
  await jobs.locator('#jd-run').click()
  await expect(jobs.locator('#jd-result img')).to_have_count(0)
  await expect(jobs.locator('.jd-checks input')).to_have_count(3)
  await expect(jobs.locator('.jd-route h3').first).to_have_text('大模型应用开发')
  await expect(jobs.locator('.jd-route').first.locator('a[href*="experiment=local-rag"]')).to_have_count(1)
  await expect(jobs.locator('.jd-route').first.locator('a[href="/question/86"]')).to_have_count(1)
  await expect(jobs.locator('.jd-plan a[href="/docs/ai/mid/ai-rag"]')).to_have_count(1)
  ck('JD-LOCAL-CANARY-992' not in str(req) and 'JD-LOCAL-CANARY-992' not in await p.evaluate("JSON.stringify([localStorage,sessionStorage,location.href])"),'JD text stays off network, history URL and browser storage')
  await raw.fill('任职要求：善于沟通')
  await jobs.locator('#jd-run').click()
  await expect(jobs.locator('#jd-summary')).to_contain_text('未识别')
  await raw.fill('熟练使用 K8s，负责 GPU 调度。')
  await jobs.locator('#jd-run').click()
  await expect(jobs.locator('.jd-checks input[value="Kubernetes"]')).to_have_count(1)
  await jobs.locator('#jd-clear').click()
  await expect(raw).to_have_value('')
  await expect(jobs.locator('#jd-result')).to_be_empty()
  await jobs.locator('.jd-tool summary').click()
  ck(True,'JD alias detection, optional skills, matching, self-check, learning links, reset at 320px')
  ck(not any('/api/ai-market' in r['url'] for r in req),'market loaded only on request')
  attempts=[]
  async def market_fixture(route):
   attempts.append(route.request.url)
   if len(attempts)==1:return await route.fulfill(status=503,json={'error':'unavailable'})
   await route.fulfill(json=dict(schema=1,snapshot=True,asOf=int(time.time())-400000,count=200,types=[40,100,60],cities=[100,50,35,14,10,7]+[0]*33,tags=[4,3,2,1,0,0]*2,roles=[5,6]+[0]*12,series=[1]*7+[3]*7))
  await p.route(O+'/api/ai-market',market_fixture)
  market=jobs.locator('.ai-market')
  await market.locator('summary').first.click()
  await expect(market.locator('button')).to_have_text('重试')
  await market.locator('button').click()
  await expect(market.locator('.market-old')).to_be_visible()
  await expect(market.locator('.market-backup')).to_contain_text('已核验快照')
  await expect(market.locator('.market-metrics strong')).to_have_text(['200','21','7'])
  await expect(market).to_contain_text('比前一周多 14 条')
  await market.locator('select').select_option(label='成都')
  await expect(market.locator('[role=status]')).to_contain_text('成都的样本 7 条')
  await expect(market.locator('a[href*="role=agent"]')).to_have_count(1)
  await market.locator('.market-method summary').click()
  await expect(market.locator('tbody tr')).to_have_count(7)
  await study_only()
  await market.locator('summary').first.click()
  await p.unroute(O+'/api/ai-market',market_fixture)
  ck(len(attempts)==2,'market retry, historical label, city selection, complete weeks at 320px')
  await jobs.locator('.job-sources summary').click()
  await study_only()
  await jobs.locator('.job-sources summary').click()
  await jobs.locator('[data-bg="ops"]').click()
  await expect(jobs.locator('article:visible')).to_have_count(6)
  plan=jobs.locator('#career-plan')
  await expect(plan.locator('[data-goal]')).to_have_count(3)
  await expect(plan.locator('h2')).to_have_text('大模型技术支持')
  await plan.locator('input[value="Linux"]').check()
  await expect(plan.locator('.path-result')).to_contain_text('下一步先学 网络排障')
  await plan.locator('[data-goal="infra"]').click()
  await expect(plan.locator('input[value="Linux"]')).to_be_checked()
  await expect(plan.locator('.path-result')).to_contain_text('1 / 5')
  for skill in ['网络排障','Docker','GPU','Kubernetes']:
   await plan.locator('input[value="'+skill+'"]').check()
  await expect(plan.locator('.path-result')).to_contain_text('已勾选全部技能')
  await plan.locator('.job-guide > summary').click()
  await plan.locator('textarea').fill('PRIVATE-INTERVIEW-001')
  await plan.locator('.job-guide details summary').click()
  await expect(plan.locator('.job-guide details')).to_contain_text('调度事件')
  await expect(plan.locator('a[href="/question/1181"]')).to_be_visible()
  ck('PRIVATE-INTERVIEW-001' not in str(req) and 'PRIVATE-INTERVIEW-001' not in await p.evaluate("JSON.stringify([localStorage,sessionStorage,location.href])"),'practice answer is ephemeral')
  await study_only()
  await plan.locator('[data-clear]').click()
  await expect(plan.locator('.path-result')).to_contain_text('0 / 5')
  await jobs.locator('#path-role').select_option('agent')
  await expect(plan.locator('h2')).to_have_text('智能体开发')
  await expect(plan.locator('.path-result .aic-primary')).to_have_attribute('href','/docs/python/basic/py-syntax')
  await jobs.locator('[data-bg="ops"]').click()
  for bg in ['start','dev','ops','biz','data','ml']:
   await jobs.locator('[data-bg="'+bg+'"]').click()
   ck(await plan.locator('[data-goal]').count()>=2,'transferable skills '+bg)
  for role_id in await jobs.locator('article').evaluate_all("els=>els.map(e=>e.dataset.role)"):
   await jobs.locator('#path-role').select_option(role_id)
   await expect(plan.locator('h2')).to_have_text(await jobs.locator('article[data-role="'+role_id+'"] h2').text_content())
   await expect(plan.locator('a[href*="fromRole='+role_id+'"]')).to_have_count(1)
   await expect(plan.locator('.path-result .aic-primary')).to_have_count(1)
   await expect(plan.locator('a[href*="undefined"]')).to_have_count(0)
   await study_only()
  await jobs.locator('[data-bg="ops"]').click()
  await jobs.locator('#job-query').fill('K8s')
  await expect(jobs.locator('[data-role="infra"]')).to_be_visible()
  await jobs.locator('#job-query').fill('不存在的岗位')
  await expect(jobs.locator('#job-count')).to_contain_text('没有匹配')
  await jobs.locator('#job-reset').click()
  await expect(jobs.locator('article:visible')).to_have_count(14)
  await jobs.locator('#job-query').fill('云售后')
  await expect(jobs.locator('article:visible')).to_have_count(1)
  await jobs.locator('article:visible .job-guide > summary').click()
  await jobs.locator('article:visible .job-guide details summary').click()
  await study_only()
  await jobs.locator('a[href*="fromRole=support"]').click()
  await p.locator('.ailab').wait_for()
  await p.locator('.ai-return a').first.click()
  await expect(jobs.locator('article:visible')).to_have_count(1)
  await expect(jobs.locator('[data-role="support"] .job-guide[open]')).to_be_visible()
  await jobs.locator('[data-bg="start"]').click()
  await expect(jobs.locator('article:visible')).to_have_count(2)
  await p.set_viewport_size({"width":360,"height":844})
  await route(p,'project')
  await p.locator('a[href*="view=career&role=evaluation"]').click()
  await expect(jobs.locator('[data-role="evaluation"] .job-guide[open]')).to_be_visible()
  await study_only()
  await route(p,'interview')
  for key,count in [('support',6),('developer',7),('annotation',4)]:
   await p.locator('.aic-actions a[href*="set='+key+'"]').click()
   await expect(p.locator('#aic-results a')).to_have_count(count)
   ck(True,'actual filtered questions for '+key)
  await study_only()
  await p.goto(O+"/ai?view=series",wait_until="domcontentloaded")
  await p.locator('.ai-start').wait_for()
  await study_only()
  await p.goto(O+"/ai?episode=001",wait_until='domcontentloaded')
  await p.locator('.ai-parts').wait_for()
  await study_only()
  remembered=await p.evaluate("localStorage.getItem('iti-ai-study-v1')")
  for eid,slug,title,right in [('002','rules','AI 和普通程序有什么区别？',1),('003','history','人工智能是怎么诞生的？',2)]:
   await p.goto(O+'/ai?episode='+eid,wait_until='domcontentloaded')
   await expect(p.locator('#ai-class h1')).to_have_text(title)
   await study_only()
   await route(p,'main')
   await p.locator('.ai-explore a[href="/ai?topic='+slug+'"]').click()
   await expect(p.locator('#ai-class h1')).to_have_text(title)
   await p.locator('.ai-options button').first.click()
   await expect(p.locator('.ai-feedback')).to_contain_text('再想')
   await p.locator('.ai-options button').nth(right).click()
   await expect(p.locator('.ai-feedback')).to_contain_text('案例自测通过')
   if slug=='rules':
    await p.locator('a[href*="fromTopic=rules"]').click()
    await p.locator('.ailab').wait_for()
    await p.locator('.ai-return a').first.click()
    await expect(p.locator('#ai-class h1')).to_have_text(title)
   else:await expect(p.locator('#ai-class')).to_contain_text('AlexNet')
   await study_only()
  ck(remembered and remembered==await p.evaluate("localStorage.getItem('iti-ai-study-v1')"),'case studies preserve progress')
  ck(not any('weixin.qq.com' in x['url'] or 'qrcode.min.js' in x['url'] for x in req),'no WeChat or QR requests')
  await p.goto(O+"/ai?episode=100",wait_until="domcontentloaded")
  await expect(p.locator('#ai-class')).to_contain_text('没有找到这节课')
  await study_only()
  for k,correct in enumerate([1,2,0,1,2,0,2,1],1):
   await p.goto(O+'/ai?lesson='+str(k)+'&step=3',wait_until='domcontentloaded')
   await p.locator('.ai-options button').nth(correct).click()
   await expect(p.locator('.ai-feedback')).to_contain_text('本课自测通过')
   ck(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),'mobile question and feedback '+str(k))
  await p.locator('.ai-feedback a').click()
  await p.locator('.ai-tickets').wait_for()
  for i,v in enumerate([0,0,0,0,1,1,2,2,3,3]):
   await p.locator('select[name=p'+str(i)+']').select_option(str(v))
  await p.locator('.ai-tickets .aic-primary').click()
  await expect(p.locator('.ai-feedback')).to_contain_text('10 / 10')
  async with p.expect_download(timeout=6000) as dl:await p.locator('.ai-feedback button').click()
  ck("10 / 10" in (await (await dl.value).path()).read_text(encoding="utf8"),"local project report download")
  ck(not errors,"study and case suite no page errors "+str(errors)[:130])
 finally:await c.close()

async def main():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env={**os.environ,"ITI_CI_PORT":PORT})
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b"CI_QA_READY" in line,line.decode()[:250]
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:
    await verify_journey(b)
    await verify_home(b)
    await ai_study(b)
    await course_interview(b)
    await labs(b)
    await mobile_themes(b)
    await failure(b,AIJS)
    await failure(b,AIJS,corrupt=True)
    await failure(b,LABJS)
    await delayed_leave(b)
    await old_new(b)
   finally:await b.close()
  print("AI_CENTER_BROWSER_GATE_PASS",N,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
