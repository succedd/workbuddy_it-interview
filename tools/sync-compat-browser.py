"""Real account-page/manual button, isolated origin + fictitious users and data only.
python3 -m pip install playwright; playwright install chromium; python3 tools/sync-compat-browser.py
Use CHROMIUM=... to override. No external network or production accounts are used.
"""
import os, json, shutil, sys, subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
if os.getenv("ITI_QA_DIST")=="1": ROOT=ROOT/"dist"
ORIGIN="http://localhost:18371"
user={"id":7,"email":"fixture@example.invalid","role":"user","nick":"Fixture"}
kind="histories"
url=ORIGIN+"/account"
passed=[]
def test(name, scenario, expected, record=False, extra=False, empty=False):
    ctx=browser.new_context(service_workers="block")
    ctx.add_init_script("localStorage.setItem('acc_user',"+json.dumps(json.dumps(user))+");localStorage.setItem('acc_token','synthetic-test-only');")
    p=ctx.new_page(); errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    calls=[]; puts=[]; active=[False]; remote=[0]
    def reply(r,status,obj):
        r.fulfill(status=status,content_type="application/json",headers={"Access-Control-Allow-Origin":"*"},body=json.dumps(obj))
    def route(r):
        u=urlparse(r.request.url); path=u.path; method=r.request.method
        if u.netloc=="localhost:18371":
            f=ROOT/path.lstrip("/")
            if path in ["/account","/"]:f=ROOT/"index.html"
            if os.getenv("BASELINE_SYNC")=="1" and path=="/js/bundle/bundle-extra.js":
                source=subprocess.check_output(["git","show","c3b210056f995b4024b40057e4dbcc9640583ff2:js/bundle/bundle-extra.js"],cwd=Path(__file__).resolve().parents[1])
                return r.fulfill(content_type="text/javascript",body=source)
            if f.is_file():
                import mimetypes
                return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream")
            return r.fulfill(status=404,body="Not found")
        if method=="OPTIONS": return r.fulfill(status=204,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,PUT,OPTIONS"},body="")
        if path=="/auth/me":return reply(r,200,{"user":user})
        if path!="/me/learning":return reply(r,200, {})
        if not active[0]:return reply(r,503,{})
        calls.append((u.netloc,method))
        if method=="PUT":
            puts.append(r.request.post_data_json)
            if scenario=="bad-ack":return r.fulfill(content_type="text/html",body="<html>receipt</html>",headers={"Access-Control-Allow-Origin":"*"})
            if scenario=="ack-account":return reply(r,200,{"uid":8,"epoch":0,"cursor":3})
            if scenario=="ack-cursor":return reply(r,200,{"uid":7,"epoch":"0","cursor":"0"})
            return reply(r,200,{"uid":"7","epoch":"0","cursor":"3"})
        if scenario=="html" or (scenario=="bridge" and "netlify" in u.netloc):
            return r.fulfill(content_type="text/html",body="<html>not learning data</html>",headers={"Access-Control-Allow-Origin":"*"})
        if scenario=="legacy-api":return reply(r,200,{"favorites":[],"daily":[],"histories":[]})
        if scenario=="mismatch":return reply(r,200,{"uid":8,"epoch":0,"cursor":0,"changes":[],"more":False})
        if scenario=="bool-meta":return reply(r,200,{"uid":7,"epoch":False,"cursor":0,"changes":[],"more":False})
        if scenario=="stuck":return reply(r,200,{"uid":7,"epoch":0,"cursor":0,"changes":[],"more":True})
        if scenario=="local-state":return reply(r,200,{})
        v={"questionId":"1","createdAt":1700000000000,"views":2}
        changes=[];cursor=0
        if scenario in ("hist","bad-hist","key","kind","missing","dup","old-hist","old-local"):
            key="histories:1"
            if scenario=="bad-hist":v["questionId"]="01"
            if scenario=="old-local":v["questionId"]=1
            if scenario=="key":key="histories:2"
            if scenario=="kind":key="future:x"
            changes=[{"key":key,"value":v}] if scenario!="missing" else [{"key":key}]
            cursor=2
        if r.request.url.endswith("since=2"):changes=[];cursor=2
        if r.request.url.endswith("since=3"):changes=[];cursor=3
        if scenario in ("old-hist","old-local"): return reply(r,200,{"uid":7,"epoch":0,"cursor":cursor,"changes":changes,"more":False})
        return reply(r,200,{"uid":"7","epoch":"0","cursor":str(cursor),"changes":changes,"more":False})
    ctx.route("**/*",route)
    try:
        p.goto(url,wait_until="domcontentloaded",timeout=35000);p.locator("#acc-sync").wait_for(timeout=30000)
        if scenario=="old-local":
            p.evaluate("DB.db.histories.add({questionId:'1',createdAt:1700000000000,views:3})")
        if record or scenario=="dup":
            p.evaluate("""async (dup)=>{await DB.db.histories.add({questionId:1,createdAt:1700000000000,views:3});if(dup)await DB.db.histories.add({questionId:'1',createdAt:1700000000000,views:2})}""",scenario=="dup")
        if scenario=="local-state":
            p.evaluate("DB.db.learningSync.put({owner:'7',cursor:null,epoch:0,base:{}})")
        p.evaluate("localStorage.setItem('stats_api_pick','https://iti-api.netlify.app');localStorage.setItem('stats_api_pick_at',String(Date.now()))")
        active[0]=True
        p.locator("#acc-sync").click()
        p.wait_for_function("(s)=>document.querySelector('[data-learning-status]')?.textContent.includes(s)",arg=expected,timeout=12000)
        vals=p.evaluate("""async()=>({rows:await DB.db.histories.toArray(),sync:await DB.db.learningSync.get('7'),stamp:localStorage.getItem('acc_sync_at')})""")
        if scenario=="old-hist" and expected=="已同步":
            assert vals["rows"][0]["questionId"]==1 and vals["rows"][0]["views"]==2 and not puts
        if scenario=="old-local" and expected=="已同步":
            assert len(vals["rows"])==1 and vals["rows"][0]["views"]==3 and len(puts)==1 and puts[0]["changes"][0]["value"]["views"]==3
        if scenario=="hist":
            assert vals["rows"][0]["questionId"]==1 and vals["rows"][0]["views"]==2, vals
            assert vals["sync"]["cursor"]==2 and vals["stamp"] and not puts, vals
        if expected!="已同步":
            assert not vals["stamp"],vals
            if scenario.startswith("ack") or scenario=="bad-ack":
                assert len(puts)==1 and vals["sync"]["pending"] and not vals["sync"]["base"] and len(vals["rows"])==1, vals
            else:
                assert not puts
                if scenario not in ("local-state",):assert not vals.get("sync") or vals["sync"]["cursor"]==0,vals
        if scenario=="dup":assert len(vals["rows"])==2
        if scenario=="put":assert len(puts)==1 and vals["stamp"] and vals["sync"]["cursor"]==3
        if scenario=="bridge":assert len(set(h for h,m in calls if m=="GET"))==2,calls
        if scenario=="mismatch":assert len(set(h for h,m in calls if m=="GET"))==1,calls
        assert not errors, errors
        passed.append(name);print("PASS",name,flush=True)
    except:
        print("FAIL",name,"state=",p.locator('[data-learning-status]').all_text_contents(),"page errors=", errors[:2],"synthetic calls=",calls,file=sys.stderr);raise
    finally:ctx.close()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium") or None,args=["--no-sandbox","--disable-dev-shm-usage"])
    try:
        for args in [
         ("复现已上线 i 旧历史兼容故障或验证候选修复","old-hist","同步数据未通过校验" if os.getenv("BASELINE_SYNC")=="1" else "已同步"),
         ("本机旧题号与同题云端记录合并后保留较大浏览次数","old-local","同步数据未通过校验" if os.getenv("BASELINE_SYNC")=="1" else "已同步"),
         ("正常空账户 + 数字字符串版本","ok","已同步"),
         ("可无损转换的历史题号保持原 ID 与浏览次数","hist","已同步"),
         ("中转网页回显仅在 GET 走另一官方入口","bridge","已同步"),
         ("两个入口均为 HTML","html","READ-SHAPE"),
         ("旧接口非增量响应","legacy-api","READ-SHAPE"),
         ("其他账号不尝试降级合并","mismatch","READ-ACCOUNT"),
         ("不把布尔值解释成版本","bool-meta","READ-META"),
         ("分页不前进时不更新游标","stuck","READ-CURSOR"),
         ("非法旧题号不转换","bad-hist","CLOUD-ROW-HISTORIES"),
         ("云端记录键不一致","key","READ-KEY-HISTORIES"),
         ("未知类别原样留在云端","kind","READ-KIND"),
         ("未给 value 不视为删除","missing","READ-ITEM"),
         ("同名旧记录不覆盖","dup","LOCAL-DUP-HISTORIES"),
         ("损坏本机基线不重置","local-state","LOCAL-STATE"),
         ("有效上传回执才记完成","put","已同步",True),
         ("写入后 HTML 不重发、不记成功","bad-ack","WRITE-SHAPE",True),
         ("不同账号回执不提交","ack-account","WRITE-ACCOUNT",True),
         ("同游标回执不提交","ack-cursor","WRITE-VERSION",True)
        ]: 
            if not os.environ.get("CASES") or args[1] in os.environ["CASES"].split(","): test(*args)
    finally:browser.close()
print("TOTAL",len(passed))
