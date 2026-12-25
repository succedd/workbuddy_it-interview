"""Real account page and manual button; all browser requests are intercepted.
No actual account, network, or external DB. BASELINE_J=1 reproduces old behavior.
Requires Python Playwright/Chromium. ITI_QA_DIST=1 runs formal build.
"""
import os, json, shutil, sys, subprocess, mimetypes
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
REPO=Path(__file__).resolve().parents[1]
ROOT=REPO/("dist" if os.getenv("ITI_QA_DIST")=="1" else ".")
J=os.getenv("BASELINE_J")=="1"
user={"id":7,"email":"fixture@example.invalid","role":"admin","nick":"Synthetic Fixture"}
t=1700000000000
weak={"questionId":1,"createdAt":t,"marked":"familiar","box":1,"dueAt":t+300000,"lastOkAt":None,"updatedAt":t,"title":"synthetic"}
def w(**kwargs):return {**weak,**kwargs}
def run(name, remote, local, expected, *, hold=None, existing=False, recover=False, extra=False, local_only=False, deletion=False):
    ctx=browser.new_context(service_workers="block")
    ctx.add_init_script("localStorage.setItem('acc_user',"+json.dumps(json.dumps(user))+");localStorage.setItem('acc_token','synthetic-only');")
    p=ctx.new_page(); errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
    clock=[0];rows={};puts=[];active=[False]
    def set_remote(k,v):
        clock[0]+=1;rows[k]=(clock[0],v)
    for k,v in remote.items():set_remote(k,v)
    original=dict(rows)
    def respond(r,j,status=200):
        r.fulfill(status=status,content_type="application/json",headers={"Access-Control-Allow-Origin":"*"},body=json.dumps(j))
    def route(r):
        rq=r.request;u=urlsplit(rq.url);path=u.path
        if u.netloc=="localhost:18372":
            f=ROOT/path.lstrip("/")
            if path in ["/account","/"]:f=ROOT/"index.html"
            if J and path in ("/js/bundle/bundle-extra.js","/js/bundle/bundle-app.js","/js/bundle/bundle-core.js"):
                return r.fulfill(content_type="text/javascript",body=subprocess.check_output(["git","show","687bb72939539df4b1f2296b4690fdcdbd91dee3:"+path[1:]],cwd=REPO))
            if f.is_file():
                return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream")
            return r.fulfill(status=404,body="Not found")
        if rq.method=="OPTIONS":return r.fulfill(status=204,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,PUT,OPTIONS"},body="")
        if path=="/auth/me":return respond(r,{"user":user})
        if path!="/me/learning":return respond(r,{})
        if not active[0]:return respond(r,{},503)
        if rq.method=="GET":
            since=int(parse_qs(u.query).get("since",["0"])[0]);todo=sorted([(rev,k,v)for k,(rev,v) in rows.items() if rev>since])
            return respond(r,{"uid":7,"epoch":0,"cursor":todo[-1][0] if todo else since,
              "more":False,"changes":[{"key":k,"value":v} for rev,k,v in todo]})
        if rq.method=="PUT":
            body=rq.post_data_json
            puts.extend(body["changes"])
            assert body["uid"]==7 and body["epoch"]==0 and body["cursor"]==clock[0],body
            for c in body["changes"]:set_remote(c["key"],c["value"])
            return respond(r,{"uid":7,"epoch":0,"cursor":clock[0]})
        return respond(r,{},405)
    ctx.route("**/*",route)
    def read():
        return p.evaluate("""async()=>({weak:await DB.db.weakBank.toArray(),favorites:await DB.db.favorites.toArray(),s:await DB.db.learningSync.get('7'),stamp:localStorage.getItem('acc_sync_at')})""")
    def click(wait):
        p.locator("#acc-sync").click()
        p.wait_for_function("(s)=>document.querySelector('[data-learning-status]')?.textContent.includes(s)",arg=wait,timeout=18000)
        return read()
    try:
        p.goto("http://localhost:18372/account",wait_until="domcontentloaded",timeout=40000)
        p.locator("#acc-sync").wait_for(timeout=35000)
        p.evaluate("""async (rows)=>{for(const row of rows) await DB.db.weakBank.add(row)}""",local)
        if existing:
            p.evaluate("""async (row)=>DB.db.learningSync.put({owner:'7',cursor:0,epoch:0,base:{'weakBank:1':JSON.stringify(row)}})""",weak)
        if extra:
            p.evaluate("""DB.db.favorites.add({questionId:8,createdAt:1700000000000})""")
        p.evaluate("localStorage.setItem('stats_api_pick','https://iti-api.netlify.app');localStorage.setItem('stats_api_pick_at',String(Date.now()))")
        active[0]=True
        vals=click("CLOUD-ROW-WEAKBANK" if J else expected)
        if J:assert not vals["stamp"] and not puts
        elif expected=="已同步":
            assert vals["stamp"] and vals["s"]["cursor"]==clock[0] and not vals["s"].get("weakQuarantine"),vals
            if not local_only:
                assert len(vals["weak"])==len([x for k,x in remote.items() if k.startswith("weakBank:") and x is not None]),vals
            assert all(isinstance(row["questionId"],int) and isinstance(row["createdAt"],int) for row in vals["weak"]),vals
            if local_only: assert puts and isinstance(rows["weakBank:1"][1]["questionId"],int),vals
            if name=="blank": assert vals["weak"][0].get("marked")=="" and rows["weakBank:1"][1]["marked"]==""
            if name=="legacy-string":
                assert vals["weak"][0]["marked"]=="legacy-value" and rows["weakBank:1"][1]["marked"]=="legacy-value"
                assert p.evaluate("Services.weakLabel({marked:'legacy-value'})")=="历史标记 · 待复习"
                assert not puts
            if "numeric" in name:assert vals["weak"][0]["box"]==1 and vals["weak"][0]["dueAt"]==t+300000,vals
        else:
            assert not vals["stamp"],vals
            if hold:
                assert all(x["key"]!=hold for x in puts),puts
                assert rows[hold]==original[hold],rows
                assert vals["s"]["weakQuarantine"][0]["value"]==original[hold][1],vals
                assert vals["s"]["cursor"]==clock[0],vals
                if extra: assert any(c["key"]=="favorites:8" for c in puts),puts
                if "local" in name: assert vals["weak"] and vals["weak"][0].get("legacyCustom")==42,vals
                if "mixed" in name: assert any(r["questionId"]==2 for r in vals["weak"]),vals
                # A second sync with no newer cloud revision must still report partial and protect the key.
                vals=click(expected)
                assert not vals["stamp"] and all(c["key"]!=hold for c in puts),vals
                if recover:
                    set_remote(hold,w())
                    vals=click("已同步")
                    assert vals["stamp"] and not vals["s"]["weakQuarantine"] and any(r["questionId"]==1 for r in vals["weak"]), vals
            else:
                assert vals["weak"] and vals["weak"][0].get("legacyCustom")==42,vals
                if extra: assert any(c["key"]=="favorites:8" for c in puts),puts
                assert not any(c["key"]=="weakBank:1" for c in puts),puts
        assert not errors,errors
        print("PASS",name,"old j" if J else "candidate",flush=True)
    except Exception:
        print("FAIL",name,p.locator('[data-learning-status]').all_text_contents(),errors[:2],"synthetic puts",puts,file=sys.stderr);raise
    finally:ctx.close()

cases=[
 ("numeric",{"weakBank:1":w(questionId="1",createdAt=str(t),box="1",dueAt=str(t+300000),updatedAt=str(t))},[],"已同步",{}),
 ("blank",{"weakBank:1":w(marked="")},[],"已同步",{}),
 ("nullable",{"weakBank:1":w(marked=None,box=None,updatedAt=None,dueAt=None,title=None)},[],"已同步",{}),
 ("local-numeric",{},[w(questionId="1",createdAt=str(t),box="1",dueAt=str(t+300000),updatedAt=str(t))],"已同步",{"local_only":True}),
 ("legacy-string",{"weakBank:1":w(marked="legacy-value")},[],"已同步",{}),
 ("mixed-marked",{"weakBank:1":w(marked={"legacy-value":True}),"weakBank:2":w(questionId=2)},[],"WEAK-REMOTE-MARKED",{"hold":"weakBank:1","extra":True,"recover":True}),
 ("extra-fields",{"weakBank:1":w(legacyCustom={"exact":[1,2]})},[],"WEAK-REMOTE-FIELDS",{"hold":"weakBank:1","existing":True,"extra":True}),
 ("invalid-keyid",{"weakBank:1":w(questionId="01")},[],"WEAK-REMOTE-ID",{"hold":"weakBank:1","extra":True}),
 ("negative-created",{"weakBank:1":w(createdAt=-1)},[],"WEAK-REMOTE-CREATED",{"hold":"weakBank:1"}),
 ("invalid-box",{"weakBank:1":w(box=8)},[],"WEAK-REMOTE-BOX",{"hold":"weakBank:1"}),
 ("invalid-due",{"weakBank:1":w(dueAt="tomorrow")},[],"WEAK-REMOTE-DUE",{"hold":"weakBank:1"}),
 ("invalid-updated",{"weakBank:1":w(updatedAt=False)},[],"WEAK-REMOTE-UPDATED",{"hold":"weakBank:1"}),
 ("invalid-lastok",{"weakBank:1":w(lastOkAt=-3)},[],"WEAK-REMOTE-LASTOK",{"hold":"weakBank:1"}),
 ("invalid-title",{"weakBank:1":w(title={})},[],"WEAK-REMOTE-TITLE",{"hold":"weakBank:1"}),
 ("local-preserved",{"weakBank:1":w()},[w(legacyCustom=42)],"WEAK-REMOTE-LOCAL",{"hold":"weakBank:1","extra":True}),
 ("local-tombstone",{"weakBank:1":None},[w(legacyCustom=42)],"WEAK-REMOTE-LOCAL",{"hold":"weakBank:1","existing":True,"extra":True}),
 ("local-only-unknown",{},[w(legacyCustom=42)],"WEAK-LOCAL-FIELDS",{"extra":True})
]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
    try:
        passed=0
        for name,remote,local,expected,kwargs in cases:
            if os.getenv("CASES") and name not in os.getenv("CASES").split(","):continue
            run(name,remote,local,expected,**kwargs);passed+=1
        print("TOTAL",passed)
    finally:browser.close()
