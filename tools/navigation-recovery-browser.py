"""Real loopback Chromium CacheStorage/ServiceWorker navigation recovery regression.

Runs exact formal current and predecessor public HTML, byte-checked locally.
No accounts, external targets, private fixtures, or browser reset.
Set ITI_NAV_BASELINE=1 to reproduce the former defect (expects HTTP 503).
Normal run expects verified application shell restoration, reports actual status.
"""
import asyncio, hashlib, json, os, subprocess, time, urllib.request, urllib.error
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright

ROOT=Path(os.getenv("ITI_NAV_ROOT",Path(__file__).resolve().parents[1]))
PORT=os.getenv("ITI_CI_PORT","4588"); O="http://127.0.0.1:"+PORT
DIST=Path(os.getenv("ITI_CI_DIST",ROOT/"dist"))
M=json.loads((DIST/"release-manifest.json").read_text())
V=M["version"]; P=M["previous"]; BASELINE=os.getenv("ITI_NAV_BASELINE")=="1"
N=0
DRAFT_KEY="iti_html_runner_draft_v1"
DRAFT='{"html":"<p>synthetic private draft</p>","css":"body{}","js":"","mode":"full"}'
LEARNING_KEY="ci-nav-synthetic-learning"
LEARNING='{"question":123,"notes":"synthetic only"}'
def check(x,t):
 global N
 assert x,t; N+=1; print("PASS",t,flush=True)
def ctrl(q=""):
 with urllib.request.urlopen(O+"/__ci_control?"+q,timeout=10) as r:return json.load(r)
def checked_bytes(path,entry):
 b=path.read_bytes()
 assert len(b)==entry["bytes"] and hashlib.sha256(b).hexdigest()==entry["sha256"],str(path)+" is not the exact formal public entry"
 return b.decode("utf-8")
CURRENT=checked_bytes(DIST/"index.html",M["documents"]["/index.html"])
prev=Path(os.getenv("ITI_CI_PREVIOUS_DIST",ROOT/"release-history"/P/"public"))
PM=(json.loads((prev/"release-manifest.json").read_text()) if (prev/"release-manifest.json").exists() else json.loads((prev.parent/"metadata.json").read_text()))
PE=PM["documents"]["/index.html"]
PREVIOUS=checked_bytes(prev/"index.html",PE)
# Synthetic tampering retains the real version marker but alters the bytes.
BAD=CURRENT+"\n<script>window.__BAD_CACHE_CANARY__=true</script>"
OLD='<!doctype html><html><title>Old untrusted</title><script>window.PAGE_VER = "20261225j";window.__BAD_CACHE_CANARY__=true</script></html>'
ENTRY={V:M["documents"]["/index.html"],P:PE}
HTML={V:CURRENT,P:PREVIOUS}
BOOT=("/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/update-manager.js")
LIGHT={}
for version,manifest,directory in [(V,M,DIST),(P,PM,prev)]:
 LIGHT[version]=[]
 for path in BOOT:
  e=manifest["assets"][path]
  src=directory/path[1:]
  if not src.exists():src=DIST/path[1:]
  LIGHT[version].append({"url":path+"?h="+e["sha256"],"body":checked_bytes(src,e),"type":"text/css" if path.endswith(".css") else "application/javascript"})

SETUP="""async({v,p,entry,html,active,shells,stage,pruneOffline,draft,draftKey,learn,learnKey,light,bootFault})=>{
 const pointer=await caches.open('iti-applied-shell-v2');
 await pointer.delete('/__iti_applied_release_v2');
 if(active){await pointer.put('/__iti_applied_release_v2',new Response(JSON.stringify({version:active,entry:entry[active]}),{headers:{'content-type':'application/json'}}))}
 for(const ver of [v,p]){
  const c=await caches.open('iti-pwa-v'+ver);
  await c.delete('/index.html');await c.delete('/');
  if(pruneOffline)await c.delete('/offline.html');
  for(const [path,t] of Object.entries(shells[ver]||{}))await c.put(path,new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}}));
  await caches.delete('iti-staged-'+ver);
 }
 if(stage){
  const c=await caches.open('iti-staged-'+stage.v);
  await c.put('/index.html',new Response(stage.html,{headers:{'content-type':'text/html; charset=utf-8'}}));
  await c.put('/release-manifest.json',new Response(JSON.stringify({schema:1,activationProtocol:2,version:stage.v,documents:{'/index.html':stage.entry}}),{headers:{'content-type':'application/json'}}));
 }
 const content=await caches.open('iti-content-v1');
 for(const version of [v,p]){
  for(const a of light[version]){
   // Remove possible existing matches in all CacheStorage buckets so the
   // deliberately missing/corrupt test cannot accidentally find another alias.
   if(bootFault?.version===version&&a.url.startsWith(bootFault.path+'?')){
    for(const name of await caches.keys()){const cache=await caches.open(name);await cache.delete(a.url);await cache.delete(bootFault.path)}
    if(bootFault.kind==='corrupt')await content.put(a.url,new Response('/* bad fixture */',{headers:{'content-type':a.type}}));
   }else await content.put(a.url,new Response(a.body,{headers:{'content-type':a.type}}));
  }
 }
 localStorage.setItem(draftKey,draft);localStorage.setItem(learnKey,learn);
 return await Promise.all([v,p].map(async ver=>{const c=await caches.open('iti-pwa-v'+ver);return [ver,!!await c.match('/index.html'),!!await c.match('/'),!!await c.match('/offline.html')]}));
}"""
async def wait(p,expr,seconds=25):
 end=time.monotonic()+seconds
 while time.monotonic()<end:
  try:
   x=await p.evaluate(expr)
   if x:return x
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError("timeout "+expr)
async def new_case(b):
 ctrl("phase=current&fault=&clear=1")
 c=await b.new_context(service_workers="allow",locale="zh-CN")
 # No third-party access, even if fixture has a deferred analytics script.
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 p=await c.new_page()
 await p.goto(O+"/",wait_until="domcontentloaded")
 # The regression targets actual navigation and eviction, not the production
 # idle registration scheduler. Install the same real formal worker now.
 await p.evaluate("navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(()=>true)")
 await wait(p,"window.PAGE_VER && !!navigator.serviceWorker.controller")
 assert await p.evaluate("window.PAGE_VER")==V
 # Actual current worker controls this context; offline removes network races.
 await c.set_offline(True)
 return c,p
async def seed(p,active,shells,stage=None,pruneOffline=True,bootFault=None):
 return await p.evaluate(SETUP,{"v":V,"p":P,"entry":ENTRY,"html":HTML,"active":active,"shells":shells,"stage":stage,"pruneOffline":pruneOffline,"draft":DRAFT,"draftKey":DRAFT_KEY,"learn":LEARNING,"learnKey":LEARNING_KEY,"light":LIGHT,"bootFault":bootFault})
async def nav(p,path,label,expected,version=None):
 ctrl("clear=1")
 r=await p.goto(O+path,wait_until="domcontentloaded",timeout=30000)
 info=await p.evaluate("""async()=>{const ptr=await (await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return {version:window.PAGE_VER||null,title:document.title,heading:document.querySelector('h1')?.innerText||'',canary:!!window.__BAD_CACHE_CANARY__,pointer:(await ptr?.json())?.version||null,pathname:location.pathname}}""")
 requests=ctrl()["requests"]
 print("OBSERVED",json.dumps(dict(label=label,path=path,status=r.status,worker=r.from_service_worker,serverRequests=[{k:x[k] for k in ['path','status']} for x in requests],**info),ensure_ascii=False),flush=True)
 check(r.from_service_worker and r.status==expected,label+" actual SW HTTP "+str(expected))
 check(not info["canary"],label+" no untrusted injected script")
 if version is not None:check(info["version"]==version,label+" exact trusted "+version)
 if expected==503:
  expected_title="暂时无法加载安全版本" if V<"20261228c" else "暂时无法打开页面"
  check(info["heading"]==expected_title and info["version"] is None,label+" verified rejection and local recovery page")
 check(info["pathname"]==urlsplit(path).path,label+" deep link preserved")
 check(await p.evaluate("([k,d,l,s])=>localStorage.getItem(k)===d&&localStorage.getItem(l)===s",[DRAFT_KEY,DRAFT,LEARNING_KEY,LEARNING]),label+" synthetic draft/learning untouched")
 return info
async def case(b,label,active,shells,stage,path,status,version=None,reconnect=False,ptr=None,expect_cache=False,bootFault=None):
 c,p=await new_case(b)
 try:
  print("SEED",label,await seed(p,active,shells,stage,bootFault=bootFault),flush=True)
  info=await nav(p,path,label,status,version)
  if ptr is not None:check(info['pointer']==ptr,label+" applied pointer not silently changed")
  if expect_cache:
   check(await p.evaluate("""async([v,e])=>{const c=await caches.open('iti-pwa-v'+v),a=await c.match('/index.html'),b=await c.match('/');if(!a||!b)return false;for(const d of [a,b]){const data=await d.arrayBuffer();const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==e.sha256||data.byteLength!==e.bytes)return false}return true}""",[version,ENTRY[version]]),label+" both ordinary shell aliases restored verified")
  if reconnect:
   await c.set_offline(False)
   await nav(p,path,label+" reconnect",200,V)
 finally:await c.close()
def exact_http_checks():
 ctrl("phase=current&fault=stale-home&clear=1")
 def get(path):
  try:
   with urllib.request.urlopen(O+path,timeout=10) as r:return r.status,r.read()
  except urllib.error.HTTPError as e:return e.code,e.read()
 for version in (V,P):
  query="?iti_prepare="+version+"&iti_doc="+ENTRY[version]["sha256"]
  for path in ("/","/index.html"):
   status,body=get(path+query)
   check(status==200 and hashlib.sha256(body).hexdigest()==ENTRY[version]["sha256"],"exact formal HTTP "+version+" "+path+" returns real manifest bytes despite stale ordinary home")
 status,_=get("/tools?iti_prepare="+V+"&iti_doc="+ENTRY[V]["sha256"])
 check(status==404,"exact recovery non-root rejected")
 status,_=get("/?iti_prepare=20261225j&iti_doc="+ENTRY[V]["sha256"])
 check(status==404,"retired version rejected")
 status,_=get("/?iti_prepare="+V+"&iti_doc="+"0"*64)
 check(status==404,"wrong digest rejected")
 status,_=get("/?iti_prepare="+P+"&iti_doc="+ENTRY[V]["sha256"])
 check(status==404,"wrong version/digest combination rejected")
 status,_=get("/?iti_prepare="+V+"&iti_prepare="+V+"&iti_doc="+ENTRY[V]["sha256"])
 check(status==404,"duplicate version parameter rejected")
 status,_=get("/?iti_prepare="+V+"&iti_doc="+ENTRY[V]["sha256"]+"&iti_doc="+ENTRY[V]["sha256"])
 check(status==404,"duplicate digest parameter rejected")
 ctrl("fault=&clear=1")
async def online_recovery(b,active,path,fault):
 c,p=await new_case(b)
 try:
  await seed(p,active,{})
  ctrl("fault="+fault+"&clear=1")
  await c.set_offline(False)
  info=await nav(p,path,"exact active origin recovery through "+fault,200,active)
  check(info["pointer"]==active,"exact origin repair preserves active pointer")
  rows=ctrl()["requests"]
  check(any(r["path"] in ("/","/index.html") and "iti_doc="+ENTRY[active]["sha256"] in r["query"] and r["status"]==200 for r in rows),"actual archive HTTP request for applied digest")
  await c.set_offline(True)
  await nav(p,path,"repaired exact document survives disconnected reload",200,active)
 finally:await c.close()
async def retry_link(b,previous=False):
 c,p=await new_case(b)
 try:
  await seed(p,V,{})
  await nav(p,"/tools","real deep-link failure before recovery click",503)
  ctrl("fault="+("no-current-document" if previous else "stale-deep")+"&clear=1")
  await c.set_offline(False)
  link=p.get_by_role("link",name="重新连接当前页面（保留资料）")
  check(await link.get_attribute("href")=="/tools?iti_recover=1","visible retry link explicitly enters secure SW recovery path")
  if previous:
   await nav(p,"/tools","ordinary current unavailable does not automatically load previous network shell",503)
   link=p.get_by_role("link",name="重新连接当前页面（保留资料）")
  async with p.expect_navigation(wait_until="domcontentloaded",timeout=30000) as promise:
   await link.click()
  response=await promise.value
  check(response.from_service_worker and response.status==200,"real 503 retry link is handled by verified worker")
  check(await p.evaluate("window.PAGE_VER")== (P if previous else V),"real retry restores exact formal "+("previous" if previous else "current")+" shell")
  check(await p.evaluate("async()=>{const r=await (await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return (await r.json()).version}")==V,"retry does not silently downgrade applied pointer")
  check(await p.evaluate("location.pathname")=="/tools","real retry retains deep-link path")
  check(await p.evaluate("([k,d,l,s])=>localStorage.getItem(k)===d&&localStorage.getItem(l)===s",[DRAFT_KEY,DRAFT,LEARNING_KEY,LEARNING]),"real retry retains synthetic draft/learning")
 finally:await c.close()
async def old_resume(b):
 c,p=await new_case(b)
 try:
  await seed(p,V,{})
  ctrl("fault=stale-deep&clear=1")
  await c.set_offline(False)
  path="/tools?iti_update="+P+"&iti_resume=1"
  info=await nav(p,path,"retained previous update URL, missing stage",200,V)
  check(info["pointer"]==V,"obsolete resume URL does not restore previous pointer")
  rows=ctrl()["requests"]
  check(any("iti_doc="+ENTRY[V]["sha256"] in r["query"] and r["status"]==200 for r in rows),"retained resume uses current verified exact archive")
  await c.set_offline(True)
  await nav(p,path,"retained resume restored exact document offline",200,V)
 finally:await c.close()
async def old_pointer_without_boot(b):
 # Only a vetted public historical document is required, not historical data.
 # Choose the closest available archive older than the supported predecessor.
 archives=sorted((x for x in (ROOT/"release-history").iterdir() if x.is_dir() and x.name<P and (x/"metadata.json").is_file() and (x/"public"/"index.html").is_file()),reverse=True)
 assert archives,"older public document archive required by recovery regression"
 old=archives[0];meta=json.loads((old/"metadata.json").read_text());ov=meta["version"]
 assert ov==old.name and ov<P
 entry=meta["documents"]["/index.html"]
 html=checked_bytes(old/"public"/"index.html",entry)
 boot=meta["assets"]["/js/bundle/bundle-fast.js"]["sha256"]
 c,p=await new_case(b)
 try:
  await seed(p,None,{})
  # Seed the exact, older applied pointer and document. The old critical boot
  # hash is removed in every bucket; old shell must never be returned blindly.
  await p.evaluate("""async ({v,entry,html,hash})=>{
   const a=await caches.open('iti-applied-shell-v2');
   await a.put('/__iti_applied_release_v2',new Response(JSON.stringify({version:v,entry}),{headers:{'content-type':'application/json'}}));
   const c=await caches.open('iti-pwa-v'+v);
   for(const path of ['/','/index.html'])await c.put(path,new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}}));
   const key='/js/bundle/bundle-fast.js?h='+hash;
   for(const name of await caches.keys()){const part=await caches.open(name);await part.delete(key);}
   return true;
  }""",{"v":ov,"entry":entry,"html":html,"hash":boot})
  ctrl("fault=&clear=1")
  await c.set_offline(False)
  info=await nav(p,"/tools","applied public "+ov+" shell without critical boot",200,V)
  check(info["pointer"]==ov,"old missing boot recovery does not rewrite confirmed pointer")
 finally:await c.close()
async def partial_outage(b):
 # Reuse the same scenarios against the previous and current formal worker builds.
 baseline=V=="20261228b"
 for fault,route in [("manifest-gap","/"),("one-page-failure","/tools"),("manifest-gap","/learn?iti_update="+P+"&iti_resume=1")]:
  c,p=await new_case(b)
  try:
   await seed(p,None,{})
   ctrl("fault="+fault+"&clear=1");await c.set_offline(False)
   label=("prior reproduction " if baseline else "automatic repair ")+fault+" "+route
   await nav(p,route,label,503 if baseline else 200,None if baseline else V)
   rows=ctrl()["requests"]
   if baseline:continue
   if fault=="manifest-gap":
    check(any(x["path"]=="/release-manifest.json" and x["status"]==503 for x in rows),"manifest unavailable during navigation")
    check(any("iti_doc="+ENTRY[V]["sha256"] in x["query"] and x["status"]==200 for x in rows),"installed release restores only exact pinned bytes")
   else:
    check([x["status"] for x in rows if x["path"]=="/tools"]==[503,200],"one automatic document replay, no loop")
   await wait(p,"async()=>!!await (await caches.open('iti-pwa-v"+V+"')).match('/index.html')")
   await c.set_offline(True)
   await nav(p,"/",label+" survives offline reopening",200,V)
  finally:await c.close()
 if baseline:return
 # The strict fallback is a dedicated document, not a timer on a live app.
 c,p=await new_case(b)
 try:
  await seed(p,V,{})
  path="/tools?view=all#tools"
  await nav(p,path,"temporarily offline",503)
  check(await p.locator("#retry").get_attribute("href")==O+"/tools?view=all&iti_recover=1#tools","retry preserves route, query and fragment")
  await c.set_offline(False)
  await wait(p,"window.PAGE_VER==='"+V+"'",16)
  check(await p.evaluate("location.pathname+location.search+location.hash")==path,"online reconnect preserved the exact URL without a forced home jump")
  check(await p.evaluate("([k,d,l,s])=>localStorage.getItem(k)===d&&localStorage.getItem(l)===s",[DRAFT_KEY,DRAFT,LEARNING_KEY,LEARNING]),"automatic reconnect keeps drafts and learning history")
 finally:await c.close()
 # Leave the simulated network broken. It may retry just once, not reload forever.
 c,p=await new_case(b)
 try:
  await seed(p,V,{})
  ctrl("fault=no-verified-document&clear=1");await c.set_offline(False)
  docs=[]
  # replaceState fires framenavigated too. Count actual document responses.
  p.on("response",lambda r:docs.append((r.status,r.from_service_worker)) if r.request.is_navigation_request() and r.frame==p.main_frame else None)
  await nav(p,"/","persistent loss",503)
  await wait(p,"history.state?.itiReconnectOnce===true && !!document.getElementById('retry')",14)
  await asyncio.sleep(5.4)
  print("PERSISTENT_OUTAGE_RESPONSES",docs,flush=True)
  check(docs==[(503,True),(503,True)] and await p.evaluate("history.state?.itiReconnectOnce===true && !window.PAGE_VER && !!document.getElementById('retry')"),"persistent outage stops after one automatic page reload")
  ctrl("fault=&clear=1")
  async with p.expect_navigation(wait_until="domcontentloaded",timeout=20000) as navres:await p.locator("#retry").click()
  rr=await navres.value
  check(rr.status==200 and rr.from_service_worker and await p.evaluate("window.PAGE_VER")==V,"manual reconnect still works after bounded retry")
 finally:await c.close()

async def run(b):
 await partial_outage(b)
 if os.getenv("ITI_VERIFY_PREVIOUS_GAP")=="1":
  assert V=="20261228b"
  return
 await case(b,"applied pointer + missing /index.html, intact /",V,{V:{"/":CURRENT}},None,"/",503 if BASELINE else 200,None if BASELINE else V,True,ptr=V,expect_cache=not BASELINE)
 if BASELINE:return
 exact_http_checks()
 await online_recovery(b,V,"/","stale-home")
 await online_recovery(b,P,"/tools","stale-deep")
 await retry_link(b)
 await retry_link(b,previous=True)
 await old_resume(b)
 await old_pointer_without_boot(b)
 await case(b,"intact same-version applied stage",V,{},{"v":V,"html":CURRENT,"entry":ENTRY[V]},"/tools",200,V,ptr=V,expect_cache=True)
 await case(b,"bad /index.html + exact /",V,{V:{"/index.html":BAD,"/":CURRENT}},None,"/learn",200,V,ptr=V,expect_cache=True)
 await case(b,"no pointer + same formal shell",None,{V:{"/index.html":CURRENT}},None,"/tools",200,V)
 await case(b,"missing active bytes + formal previous shell",V,{P:{"/":PREVIOUS,"/index.html":PREVIOUS}},None,"/tools",200,P,ptr=V)
 await case(b,"formal previous missing required boot CSS",V,{P:{"/":PREVIOUS}},None,"/tools",503,ptr=V,bootFault={"version":P,"path":"/css/bundle.css","kind":"missing"})
 await case(b,"formal previous corrupt essential boot asset",V,{P:{"/":PREVIOUS}},None,"/tools",503,ptr=V,bootFault={"version":P,"path":"/js/bundle/bundle-fast.js","kind":"corrupt"})
 await case(b,"new stage not applied, previous remains",P,{P:{"/":PREVIOUS}},{"v":V,"html":CURRENT,"entry":ENTRY[V]},"/",200,P,ptr=P)
 await case(b,"new stage not applied, no trustworthy normal shell",P,{},{"v":V,"html":CURRENT,"entry":ENTRY[V]},"/",503,ptr=P)
 await case(b,"bad HTML and old HTML not returned",V,{V:{"/index.html":BAD,"/":OLD},P:{"/":OLD}},None,"/",503,ptr=V)
 await case(b,"same-version stage digest mismatch rejected",V,{},{"v":V,"html":BAD,"entry":ENTRY[V]},"/",503,ptr=V)
 # Even a self-consistent tampered stage manifest is not a trusted exact applied entry.
 badbytes=BAD.encode("utf-8")
 await case(b,"tampered stage manifest cannot redefine applied digest",V,{},{"v":V,"html":BAD,"entry":{"sha256":hashlib.sha256(badbytes).hexdigest(),"bytes":len(badbytes)}},"/",503,ptr=V)
async def main():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env={**os.environ,"ITI_CI_PORT":PORT})
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b"CI_QA_READY" in line,line.decode()[:250]
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:await run(b)
   finally:await b.close()
  print("NAVIGATION_RECOVERY_BROWSER_PASS",N,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
