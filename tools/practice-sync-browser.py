"""Two isolated devices. Local static files and an in-memory mock of the versioned learning API.
No production accounts, DNS, or HTTP calls. Check every submitted row against the actual Worker validator."""
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
import json,mimetypes,subprocess
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'dist'
O="http://localhost:18602"
rag="practices:/learn?section=projects&item=rag"
week="practices:/learn?section=sprint&role=all"
class Cloud:
 def __init__(self):
  self.cursor=0
  self.rows={}
  self.calls=[]
  self.batches=[]
  self.epoch=2
  self.race=False
  self.drop=False
  self.lost=0
  self.conflicts=0
  self.errors=[]
 def put(self,k,v):
  self.cursor+=1
  self.rows[k]=(self.cursor,v)
 def handle(self,r):
  q=r.request
  u=urlsplit(q.url)
  if u.netloc=='localhost:18602':
   name=u.path.lstrip('/')
   f=D/('index.html' if name.startswith('tools/') or name in ('','learn','account','question/2332','question/1') else name)
   if f.is_file() and D in f.resolve().parents:
    return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream")
   return r.fulfill(status=404,body="missing")
  def respond(data,status=200):
   return r.fulfill(status=status,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET, PUT, OPTIONS'},content_type="application/json",body=json.dumps(data))
  if q.method=="OPTIONS":return respond({})
  if u.path=="/auth/me":return respond(dict(user=dict(id=7,nick="Synthetic",role="user")))
  if u.path!="/me/learning":return respond({})
  self.calls.append(q.method)
  if q.headers.get("authorization")!="Bearer test-only":
   self.errors.append("wrong profile")
   return respond({},401)
  if q.method=="GET":
   since=int(parse_qs(u.query)["since"][0])
   todo=sorted([(v,k,row) for k,(v,row) in self.rows.items() if v>since])
   todo_page=todo[:2]
   return respond(dict(uid=7,cursor=todo_page[-1][0] if todo_page else since,epoch=self.epoch,more=len(todo)>2,changes=[dict(key=k,value=row) for v,k,row in todo_page]))
  assert q.method=="PUT"
  body=q.post_data_json
  assert body["uid"]==7 and 0<len(body["changes"])<=200
  if self.race:
   self.race=False
   self.put(week,dict(url=week.split(":",1)[1],marks=dict(total=7,d7=[0,2])))
  if body["cursor"]!=self.cursor or self.epoch!=body["epoch"]:
   self.conflicts+=1
   return respond({},409)
  self.batches.append(body["changes"])
  for item in body["changes"]: self.put(item['key'],item['value'])
  if self.drop:
   self.drop=False
   self.lost+=1
   return r.abort("failed")
  return respond(dict(uid=7,epoch=self.epoch,cursor=self.cursor))
def ready(p):
 try:
  p.wait_for_function("window.Account?.learningStatus?.()==='已同步'",timeout=18000)
 except Exception:
  print("SYNC STATUS",p.evaluate('window.Account?.learningStatus?.()'),p.locator('body').inner_text()[:260],cloud.errors,cloud.calls[-8:],flush=True)
  raise
def visit(p,path):
 p.goto(O+path,wait_until="domcontentloaded")
 p.locator("[data-learning-status]").first.wait_for(timeout=25000)
 ready(p)
def device(b,login=True):
 c=b.new_context(service_workers="block",viewport=dict(width=375,height=824))
 c.route("**/*",cloud.handle)
 if login:
  c.add_init_script("""if (!sessionStorage.getItem('fixture')) {
   sessionStorage.setItem('fixture','1');
   localStorage.setItem('acc_user',JSON.stringify({id:7,nick:'Synthetic',role:'user'}));
   localStorage.setItem('acc_token','test-only');
  }""")
 p=c.new_page()
 p.on("pageerror",lambda e:cloud.errors.append(str(e)[:140]+str(e.stack or "")[:340]))
 return p
cloud=Cloud()
with sync_playwright() as w:
 browser=w.chromium.launch(args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"])
 guest=device(browser,False)
 guest.goto(O+"/learn?section=projects&item=rag")
 guest.locator("[data-act=run0]").click()
 assert not cloud.calls and guest.evaluate('!window.Account')
 print("PASS anonymous practice stays on the device",flush=True)
 a,b=device(browser),device(browser)
 visit(a,"/learn?section=projects&item=rag")
 a.locator("textarea").fill("do-not-upload")
 a.locator("[data-act=run0]").click()
 ready(a)
 assert cloud.rows[rag][1]["marks"]["tested"]==[0]
 visit(b,"/learn?section=projects&item=rag")
 expect(b.locator('[data-count]')).to_contain_text('1 / 2')
 b.locator("[data-act=run1]").click()
 ready(b)
 assert cloud.rows[rag][1]["marks"]["tested"]==[0,1]
 a.evaluate('window.dispatchEvent(new Event("focus"))')
 ready(a)
 assert a.locator('textarea').input_value()=="do-not-upload"
 assert a.evaluate('JSON.parse(localStorage.iti_drills_v1)["project-rag"].tested')==[0,1]
 assert 'do-not-upload' not in json.dumps(cloud.batches)
 print("PASS automatic multi-device project updates and draft isolation",flush=True)
 a.goto(O+"/tools/log-redact")
 a.locator("#wb-entry textarea").first.fill("do-not-upload")
 ready(a)
 a.locator(".tool-pin").click()
 a.wait_for_function("window.Account.learningStatus()==='已同步' && localStorage.iti_tool_pins_v1")
 ready(a)
 assert cloud.rows['practices:/tools'][1]['marks']['pins']==['log-redact']
 assert 'do-not-upload' not in json.dumps(cloud.batches)
 b.goto(O+"/tools/log-redact")
 expect(b.locator(".tool-pin")).to_have_attribute("aria-pressed","true",timeout=25000)
 print("PASS catalog-only favorites across signed-in browsers",flush=True)
 a.goto(O+"/tools/prompt-generator?open=weekly")
 a.locator("#pt-pin").wait_for();ready(a)
 a.locator("#pt-task").fill("never-sync-my-draft")
 a.locator("#pt-pin").click();ready(a)
 assert cloud.rows["practices:/tools/prompt-generator"][1]["marks"]["ids"]==["weekly"]
 a.locator("#pt-save").click()
 a.locator("#pt-name").fill("local-example")
 a.locator("#pt-local").click()
 a.locator("#pt-task").fill("weekly-qa")
 a.locator("#pt-name").fill("shared-example")
 a.once("dialog",lambda d:d.accept())
 a.locator("#pt-cloud").click();ready(a)
 assert "never-sync-my-draft" not in json.dumps(cloud.batches)
 assert "local-example" not in json.dumps(cloud.batches)
 b.goto(O+"/tools/prompt-generator?open=weekly")
 expect(b.locator("#pt-pin")).to_have_attribute("aria-pressed","true",timeout=25000)
 b.locator("#pt-private summary").click()
 expect(b.locator("#pt-mine")).to_contain_text("shared-example",timeout=15000)
 b.locator("#pt-mine").get_by_text("shared-example").click()
 expect(b.locator("#pt-task")).to_have_value("weekly-qa")
 b.once("dialog",lambda d:d.accept())
 b.locator("#pt-mine").get_by_text("删除").click()
 ready(b)
 a.goto(O+"/tools/network-toolbox?open=guide")
 a.locator("[data-favorite-toggle]").wait_for();ready(a)
 a.locator("[data-favorite-toggle]").click();ready(a)
 b.goto(O+"/tools/network-toolbox?open=guide")
 expect(b.locator("[data-favorite-toggle]")).to_have_attribute("aria-pressed","true",timeout=25000)
 assert "weekly-qa" not in json.dumps(cloud.rows)
 print("PASS network favorites, library favorites, private drafts, explicit template sync and deletion",flush=True)
 visit(a,"/learn?section=sprint")
 a.locator('[data-duration="7"]').click()
 a.locator('[data-task="0"]').click()
 ready(a)
 visit(b,"/learn?section=sprint")
 expect(b.locator('[data-task="0"]')).to_be_checked()
 b.context.set_offline(True)
 b.wait_for_function("!navigator.onLine")
 writes=len(cloud.batches)
 b.locator('[data-task="1"]').click()
 assert len(cloud.batches)==writes
 cloud.race=True
 b.context.set_offline(False)
 b.wait_for_function("navigator.onLine")
 ready(b)
 assert cloud.conflicts==1 and cloud.rows[week][1]["marks"]["d7"]==[0,1,2]
 a.evaluate('window.dispatchEvent(new Event("focus"))')
 ready(a)
 expect(a.locator('[data-task="1"]')).to_be_checked()
 cloud.drop=True
 writes=len(cloud.batches)
 a.locator('[data-task="0"]').click()
 ready(a)
 assert cloud.lost==1 and len(cloud.batches)==writes+1
 assert set(cloud.rows[week][1]['marks']['d7'])=={1,2}
 print("PASS reconnect, 409 merge, untick and lost write receipt",flush=True)
 visit(a,"/learn?role=devops")
 a.locator("#set-focus").click()
 a.locator("[data-learn-stage]").first.check()
 ready(a)
 assert cloud.rows["practices:/learn"][1]["marks"]["id"]=="devops"
 visit(b,"/learn?role=devops")
 expect(b.locator("[data-learn-stage]").first).to_be_checked()
 visit(a,"/learn?section=workshop&item=gpu")
 a.locator("[data-pick]").filter(has_text="对照并发").click()
 a.locator("[data-act=next]").click()
 ready(a)
 visit(b,"/learn?section=workshop&item=gpu")
 expect(b.locator("[data-pick]").filter(has_text="限制同时")).to_be_visible()
 visit(a,"/account")
 a.evaluate("""() => {
  let p=JSON.parse(localStorage.iti_drills_v1);
  p['oral-1']={at:Date.now(),review:true};
  localStorage.setItem('iti_drills_v1',JSON.stringify(p));
  localStorage.setItem('iti_attempt_v1',JSON.stringify({'2332:1':{passed:true,at:Date.now(),count:2}}));
  window.Account.learningChanged();
 }""")
 ready(a)
 fresh=device(browser)
 visit(fresh,"/learn?section=report")
 expect(fresh.locator("#journey")).to_contain_text("口述已自评 1 题")
 expect(fresh.locator("#journey")).to_contain_text("最近通过 1 项")
 assert fresh.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 assert len(cloud.rows)>=7
 writes=len(cloud.batches)
 fresh.evaluate("window.dispatchEvent(new Event('focus'))")
 ready(fresh)
 assert len(cloud.batches)==writes
 print("PASS goal, route, incident, oral and lab progress, paged download, no echo",flush=True)
 a.evaluate('Account.logout()')
 assert a.evaluate('!localStorage.getItem("iti_drills_v1")&&!localStorage.getItem("iti_attempt_v1")&&!localStorage.getItem("acc_token")')
 cloud.epoch+=1
 fresh.evaluate("window.dispatchEvent(new Event('focus'))")
 fresh.wait_for_function("Account.learningStatus().includes('暂停')")
 assert len(cloud.batches)==writes
 assert not cloud.errors,cloud.errors
 src=(ROOT/'cloudflare/worker.js').read_text()
 check=src[src.index('const learningFields ='):src.index('async function handleLearning(')]
 subprocess.run(['node','-e',check+"""
 const list=JSON.parse(require("fs").readFileSync(0,"utf8"));
 if(!list.length || !list.every(validLearningItem))throw Error('bad protocol');
 """],input=json.dumps(sum(cloud.batches,[])),text=True,check=True)
 print("PASS logout isolation, cloud reset pause, exact Worker acceptance for submitted records",flush=True)
 browser.close()
