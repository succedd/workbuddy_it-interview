"""Cloudflare-like edge HTML transform, real isolated Chromium, no external access.
For G reproduction set ITI_EDGE_BASELINE=1, ITI_CI_DIST=.../27g/repo/dist,
ITI_CI_PREVIOUS_DIST=.../27f/repo/dist. The fixture server is the H repo's
ci-release-ui-server.mjs with post-response edge transformation controls.
"""
import asyncio,hashlib,json,os,subprocess,time,urllib.request,urllib.error
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
ROOT=Path(os.getenv("ITI_EDGE_ROOT",Path(__file__).resolve().parents[1]))
DIST=Path(os.getenv("ITI_CI_DIST",ROOT/"dist"))
PORT=os.getenv("ITI_CI_PORT","4631");O="http://127.0.0.1:"+PORT
M=json.loads((DIST/"release-manifest.json").read_text());V=M["version"];P=M["previous"]
E=M["documents"]["/index.html"];EXACT=(DIST/"index.html").read_bytes()
assert len(EXACT)==E["bytes"] and hashlib.sha256(EXACT).hexdigest()==E["sha256"]
BASELINE=os.getenv("ITI_EDGE_BASELINE")=="1";N=0
DRAFT_KEY="iti_html_runner_draft_v1";DRAFT='{"html":"<p>synthetic draft</p>"}'
LEARN_KEY="edge_synthetic_learning";LEARN='{"id":456,"state":"private synthetic"}'
EXACT_URL="/?iti_prepare="+V+"&iti_doc="+E["sha256"]
CARRIER=EXACT_URL+"&iti_format=bytes"
def ok(value,label):
 global N
 assert value,label
 N+=1;print("PASS",label,flush=True)
def ctrl(q=""):
 with urllib.request.urlopen(O+"/__ci_control?"+q,timeout=10) as r:return json.load(r)
def get(path):
 try:
  with urllib.request.urlopen(O+path,timeout=10) as r:return r.status,dict(r.headers),r.read()
 except urllib.error.HTTPError as e:return e.code,dict(e.headers),e.read()
async def wait(p,expr,secs=30):
 end=time.monotonic()+secs
 while time.monotonic()<end:
  try:
   x=await p.evaluate(expr)
   if x:return x
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def verify_records(p,active=V):
 ok(await p.evaluate("([k,d,l,s])=>localStorage.getItem(k)===d&&localStorage.getItem(l)===s",[DRAFT_KEY,DRAFT,LEARN_KEY,LEARN]),"synthetic draft/learning records preserved")
 ok(await p.evaluate("async v=>{const r=await(await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return (await r?.json())?.version===v}",active),"applied pointer remains "+active)
async def fresh(b,mode,active=V,entry=E,phase="current"):
 ctrl("phase="+phase+"&fault=&clear=1")
 c=await b.new_context(service_workers="allow",locale="zh-CN")
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 p=await c.new_page()
 await p.goto(O+"/tools",wait_until="domcontentloaded")
 await p.evaluate("navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(()=>true)")
 await wait(p,"window.PAGE_VER && !!navigator.serviceWorker.controller")
 assert await p.evaluate("window.PAGE_VER")== (P if phase=="previous" else V)
 # Keep the network online during the real test. Going offline very briefly
 # only isolates deterministic cache eviction from background idle priming.
 await c.set_offline(True)
 await p.evaluate("""async({v,p,active,e,k,d,l,s})=>{
  const a=await caches.open('iti-applied-shell-v2');
  await a.put('/__iti_applied_release_v2',new Response(JSON.stringify({version:active,entry:e}),{headers:{'content-type':'application/json'}}));
  for(const version of [v,p]){
   const c=await caches.open('iti-pwa-v'+version);
   for(const key of ['/','/index.html','/offline.html'])await c.delete(key);
   await caches.delete('iti-staged-'+version);
  }
  // Make the loss of offline page deterministic if idle prime happened.
  for(const name of await caches.keys()){
   const c=await caches.open(name);
   for(const req of await c.keys()){
    const u=new URL(req.url);if(u.pathname==='/offline.html')await c.delete(req);
   }
  }
  localStorage.setItem(k,d);localStorage.setItem(l,s);return true;
 }""",{"v":V,"p":P,"active":active,"e":entry,"k":DRAFT_KEY,"d":DRAFT,"l":LEARN_KEY,"s":LEARN})
 ctrl("fault="+mode+"&clear=1")
 await c.set_offline(False)
 return c,p
async def observe(p,r,label,expected,version=None,expected_bytes=EXACT,active=V):
 # No fake browser result: the actual main resource status and response bytes.
 data=await r.body()
 info=await wait(p,"()=>document.querySelector('h1')?.innerText&&({path:location.pathname,version:window.PAGE_VER||null,h1:document.querySelector('h1').innerText,title:document.title})")
 q=ctrl()["requests"]
 print("OBSERVED",json.dumps({"label":label,"status":r.status,"worker":r.from_service_worker,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"document":info,"network":[{k:x[k] for k in ["path","query","status","bytes"]} for x in q if x["path"] in ["/","/index.html","/tools","/tools/network-toolbox"]]},ensure_ascii=False),flush=True)
 ok(r.from_service_worker and r.status==expected,label+" actual SW HTTP "+str(expected))
 ok(not await p.evaluate("!!window.__CI_EDGE_BEACON__"),label+" injected edge canary never executed")
 if expected==200:
  ok(info["version"]==version,label+" correct formal version")
  ok(data==expected_bytes,label+" response exactly matches formal HTML bytes with no injected beacon")
  headers=await r.all_headers()
  ok(headers.get("content-type","").startswith("text/html"),"carrier reconstructed as HTML for navigation")
  ok("attachment" not in headers.get("content-disposition","").lower(),"reconstructed navigation is not a download")
  ok(headers.get("x-content-type-options","").lower()=="nosniff","restored navigation preserves nosniff")
  ok("default-src" in headers.get("content-security-policy",""),"restored navigation preserves restrictive CSP")
 else:
  ok(info["h1"] in ("暂时无法加载安全版本","暂时无法打开页面") and info["version"] is None,label+" shows local recovery page rather than transformed HTML")
  if info["h1"]=="暂时无法打开页面":
   csp=(await r.all_headers()).get("content-security-policy","")
   ok("default-src 'none'" in csp and "script-src 'nonce-" in csp and "unsafe-inline" not in csp and "frame-ancestors 'none'" in csp,label+" retry document permits only nonced recovery code")
 await verify_records(p,active)
 return info
def http_controls():
 ctrl("phase=current&fault=edge-html-transform&clear=1")
 for path in ["/",EXACT_URL]:
  status,headers,data=get(path)
  ok(status==200 and len(data)>len(EXACT) and data!=EXACT,"edge injects ordinary and exact HTML "+path)
 ok(get("/release-manifest.json")[2]==(DIST/"release-manifest.json").read_bytes(),"edge does not mutate manifest")
 a=M["assets"]["/js/boot-loader.js"]
 status,headers,js=get("/js/boot-loader.js?h="+a["sha256"])
 ok(status==200 and hashlib.sha256(js).hexdigest()==a["sha256"],"edge leaves real hashed JS unchanged")
 if BASELINE:return
 status,headers,raw=get(CARRIER)
 headers={k.lower():v for k,v in headers.items()}
 ok(status==200 and raw==EXACT,"nonexecuting carrier returns exact formal document despite edge HTML transformation")
 ok(headers.get("content-type","").startswith("application/octet-stream"),"carrier MIME octet-stream")
 ok(headers.get("x-content-type-options","").lower()=="nosniff","carrier disables MIME sniffing")
 ok(headers.get("content-disposition","").lower().startswith("attachment"),"raw carrier is non-executable attachment")
 ok("noindex" in headers.get("x-robots-tag","").lower(),"carrier excluded from indexing")
 ok("no-transform" in headers.get("cache-control","").lower(),"carrier requests no-transform")
 for path in ("/tools"+CARRIER[1:], CARRIER+"&iti_format=bytes", EXACT_URL+"&iti_format=html", "/?iti_format=bytes", "/?iti_prepare="+V+"&iti_doc="+("0"*64)+"&iti_format=bytes"):
  ok(get(path)[0]==404,"invalid or unauthorized carrier route rejected "+path)
 ctrl("fault=edge-respect-no-transform&clear=1")
 for path in ("/",EXACT_URL):
  status,headers,raw=get(path)
  ok(status==200 and raw==EXACT,"standards-respecting edge leaves no-transform HTML unchanged "+path)
 ctrl("fault=&clear=1")
async def normal(b):
 c,p=await fresh(b,"edge-html-transform")
 try:
  r=await p.goto(O+"/",wait_until="domcontentloaded",timeout=45000)
  await observe(p,r,"online injected ordinary+exact HTML",503 if BASELINE else 200,None if BASELINE else V)
  if BASELINE:
   # Actual visible link retries; the server remains online but rewrites HTML.
   ctrl("clear=1")
   async with p.expect_navigation(wait_until="domcontentloaded",timeout=45000) as nav:
    await p.get_by_role("link",name="重新连接当前页面（保留资料）").click()
   await observe(p,await nav.value,"real recovery click while HTML transformed",503)
   return
  rows=ctrl()["requests"]
  ok(any("iti_format=bytes" in x["query"] and x["status"]==200 and x["bytes"]==len(EXACT) for x in rows),"actual SW archive carrier HTTP200 exact byte count")
  # Real homepage -> feature tool -> top nav plus a true new document request.
  await p.locator('.featured-tools a[href="/tools/network-toolbox"]').click()
  await p.locator('.ln-box').wait_for(timeout=30000)
  ok(await p.evaluate("window.PAGE_VER")==V,"real network tool retains current formal version")
  ok(await p.evaluate("location.pathname")=="/tools/network-toolbox","home feature opens real network tool")
  await p.locator('.hub-nav a[data-nav=portal]').first.click()
  await wait(p,"location.pathname==='/'")
  ok(await p.evaluate("window.PAGE_VER")==V,"top navigation returns correct homepage")
  await c.set_offline(True);ctrl("clear=1")
  r=await p.reload(wait_until="domcontentloaded",timeout=45000)
  await observe(p,r,"verified offline reload after edge recovery",200,V)
  ok(not [x for x in ctrl()["requests"] if x["path"] in ["/","/index.html"]],"offline reload makes no document server request")
 finally:await c.close()
async def previous_pointer(b):
 archive=ROOT/"release-history"/P
 pm=json.loads((archive/"metadata.json").read_text())
 pe=pm["documents"]["/index.html"];html=(archive/"public"/"index.html").read_bytes()
 assert len(html)==pe["bytes"] and hashlib.sha256(html).hexdigest()==pe["sha256"]
 c,p=await fresh(b,"edge-html-transform",active=P,entry=pe)
 try:
  r=await p.goto(O+"/tools/network-toolbox",wait_until="domcontentloaded",timeout=45000)
  info=await observe(p,r,V+" controller with already applied "+P+" pointer",200,P,html,P)
  ok(info["path"]=="/tools/network-toolbox","old confirmed pointer recovery preserves actual tool deep-link")
  ok(any("iti_doc="+pe["sha256"] in x["query"] and "iti_format=bytes" in x["query"] and x["bytes"]==len(html) and x["status"]==200 for x in ctrl()["requests"]),"real previous formal archive carrier used")
 finally:await c.close()
async def migration(b):
 archive=ROOT/"release-history"/P;pm=json.loads((archive/"metadata.json").read_text())
 pe=pm["documents"]["/index.html"];html=(archive/"public"/"index.html").read_bytes()
 assert len(html)==pe["bytes"] and hashlib.sha256(html).hexdigest()==pe["sha256"]
 c,p=await fresh(b,"edge-html-transform",active=P,entry=pe,phase="previous")
 try:
  r=await p.goto(O+"/",wait_until="domcontentloaded",timeout=45000)
  # Inspect the same verified previous build as the loopback server.
  # Retain the byte-length and SHA checks against archived QA metadata.
  prior=Path(os.environ.get("ITI_CI_PREVIOUS_DIST") or (archive/"qa"))
  sw=(prior/"sw.js").read_bytes()
  worker=(prior/"_worker.js").read_bytes()
  for path,content in (("/sw.js",sw),("/_worker.js",worker)):
   qe=pm["qa"][path]
   assert len(content)==qe["bytes"] and hashlib.sha256(content).hexdigest()==qe["sha256"],"previous QA source mismatch "+path
  raw_sw=b'iti_format=bytes' in sw
  raw_worker=b'iti_format' in worker and b'application/octet-stream' in worker
  assert raw_sw==raw_worker,"previous transport capability mismatch"
  label="real old "+P+" controller / transformed "+P+" origin"
  if raw_sw:
   # H and later can already recover edge-mutated HTML via an exact carrier.
   # Do not expect the old G safe-unavailable page from a capable predecessor.
   await observe(p,r,label,200,P,html,P)
   ok(any("iti_doc="+pe["sha256"] in x["query"] and "iti_format=bytes" in x["query"] and x["status"]==200 and x["bytes"]==len(html) for x in ctrl()["requests"]),"previous carrier-capable release really uses exact raw bytes")
  else:
   # Original G regression proof: no raw carrier means transformed HTML must
   # fail closed, never execute the edge canary or retain corrupted HTML.
   await observe(p,r,label,503,active=P)
  # No eviction/reset or hard refresh. The production change is represented
  # by the same origin switching to the current release with a standards-respecting edge.
  ctrl("phase=current&fault=edge-respect-no-transform&clear=1")
  if raw_sw:
   r=await p.goto(O+"/",wait_until="domcontentloaded",timeout=45000)
  else:
   async with p.expect_navigation(wait_until="domcontentloaded",timeout=45000) as nav:
    await p.get_by_role("link",name="重新连接当前页面（保留资料）").click()
   r=await nav.value
  body=await r.body();version=P if body==html else V if body==EXACT else None
  ok(r.status==200 and version in (P,V) and body==(html if version==P else EXACT),"old "+P+" formal shell remains/reconnects after "+V+" origin upgrade, without hard refresh")
  if raw_sw:
   actual=await p.evaluate("async()=>{const r=await(await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return (await r?.json())?.version}")
   ok(actual in (P,V),"carrier-capable predecessor keeps a formal pointer across origin switch")
   await observe(p,r,"carrier-capable predecessor after current origin switch",200,version,html if version==P else EXACT,actual)
  ok(await p.evaluate("location.pathname")=="/","old user recovery returns true homepage")
  actual=await p.evaluate("async()=>{const r=await(await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return (await r?.json())?.version}")
  ok(actual in (P,V),"old user recovery retains legitimate applied pointer")
  await verify_records(p,actual)
  # Real worker/page advancement may occur at its ordinary idle cadence.
  # Observe bounded, no forced reload or update API invocation.
  end=time.monotonic()+35;workers=[];page_version=version
  while time.monotonic()<end:
   try:page_version=await p.evaluate("window.PAGE_VER")
   except Exception:pass
   workers=[]
   for w in c.service_workers:
    try:workers.append(await w.evaluate("typeof VERSION==='string'?VERSION:null"))
    except Exception:pass
   if page_version==V and V in workers:break
   await asyncio.sleep(.5)
  print("MIGRATION_OBSERVED",json.dumps({"restoredVersion":version,"latestPageVersion":page_version,"workers":workers,"boundedSeconds":35,"forcedRefresh":False}),flush=True)
  ok(page_version in (P,V),"migration stays on a formal working page within observation window")
  # PAGE_VER and the new controller are visible before the ready handshake
  # commits the cache pointer. After migration require the new version, not
  # the transient value sampled between those events.
  pointer="(async()=>{const r=await(await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return (await r?.json())?.version})()"
  if page_version==V and V in workers:
   await wait(p,pointer+".then(v=>v==="+json.dumps(V)+")",secs=10)
   actual=V
  else:
   actual=await p.evaluate(pointer)
   assert actual in (P,V),"migration must retain a formal applied release"
  await verify_records(p,actual)
 finally:await c.close()
async def invalid(b,fault):
 c,p=await fresh(b,"edge-html-transform,"+fault)
 try:
  r=await p.goto(O+"/tools",wait_until="domcontentloaded",timeout=45000)
  await observe(p,r,fault,503)
  rows=ctrl()["requests"]
  ok(any("iti_format=bytes" in x["query"] for x in rows),fault+" actually exercised carrier path")
 finally:await c.close()
async def retry_after_bad(b):
 c,p=await fresh(b,"edge-html-transform,carrier-corrupt")
 try:
  r=await p.goto(O+"/tools",wait_until="domcontentloaded",timeout=45000)
  await observe(p,r,"corrupt carrier initial safe failure",503)
  ctrl("fault=edge-html-transform&clear=1")
  async with p.expect_navigation(wait_until="domcontentloaded",timeout=45000) as nav:
   await p.get_by_role("link",name="重新连接当前页面（保留资料）").click()
  info=await observe(p,await nav.value,"real visible reconnect uses intact carrier",200,V)
  ok(info["path"]=="/tools","safe reconnect preserves original deep link")
 finally:await c.close()
async def main():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env={**os.environ,"ITI_CI_PORT":PORT})
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b"CI_QA_READY" in line,line.decode()[:250]
  http_controls()
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:
    await normal(b)
    if not BASELINE:
     await previous_pointer(b)
     await migration(b)
     for f in ["carrier-truncated","carrier-wrong-mime","carrier-corrupt","carrier-fake","carrier-missing-csp","carrier-weak-csp"]:await invalid(b,f)
     await retry_after_bad(b)
   finally:await b.close()
  print("EDGE_TRANSFORM_BROWSER_PASS",N,"BASELINE" if BASELINE else "CANDIDATE",flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
