"""Optional positive real UI gate for merged L dist. Do not run against production.
Use existing loopback CI server, and a matching ephemeral SYNTHETIC ONLY P-256
fixture (never actual Cloudflare private key). All external requests intercepted.
This script is supplied unrun; shared worker/lead may run in their browser harness.
"""
import os,json,time,base64,hashlib,asyncio,subprocess
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright,expect
O=os.getenv("ITI_CI_ORIGIN","http://127.0.0.1:4664").rstrip("/")
assert urlsplit(O).hostname in ("127.0.0.1","localhost") and urlsplit(O).scheme=="http"
assert os.environ.get("ITI_AI_SYNTHETIC_ONLY")=="1","must explicitly authorize local synthetic fixture only"
DIST=Path(os.environ["ITI_CI_DIST"]).resolve()
fixture=json.loads(Path(os.environ["ITI_AI_SYNTHETIC_JWK_FILE"]).read_text())
assert fixture.get("syntheticOnly") is True
j=fixture["privateJwk"]
SOURCE=Path(os.environ["ITI_CI_SOURCE"]).resolve()
trust_src=(SOURCE/"js/ai-revision-trust.js").read_text()
trust=json.loads(trust_src[trust_src.index("IAITrust=")+len("IAITrust="):].strip().rstrip(";"))
profile=trust["profile"]
pub={k:j[k] for k in ("kty","crv","x","y")}
assert pub==trust["key"] and pub["kty"]=="EC" and pub["crv"]=="P-256"
# The local synthetic private value exists only in the temporary test fixture.
# Node receives it via stdin and prints only the public (verification) point or signature.
node_key_check="const c=require('crypto'),fs=require('fs'),j=JSON.parse(fs.readFileSync(0,'utf8'));const k=c.createPrivateKey({key:j,format:'jwk'});process.stdout.write(JSON.stringify(c.createPublicKey(k).export({format:'jwk'})));"
p_checked=json.loads(subprocess.check_output(['node','-e',node_key_check],input=json.dumps(j).encode(),stderr=subprocess.DEVNULL))
assert p_checked==pub
canon=lambda v:json.dumps(v,sort_keys=True,ensure_ascii=False,separators=(",",":")).encode()
sha=lambda b:hashlib.sha256(b).hexdigest()
kid=sha(canon(pub));policy="iti-ai-v2"
prompts={"variant":"variant-20260927e-v2","grade":"grade-20260927g-v2"}
# Sign only synthetic results, exact Worker P1363/raw ECDSA encoding.
def sign(payload):
 data={"policy":policy,"keyId":kid,"payload":payload}
 js="const c=require('crypto'),fs=require('fs'),x=JSON.parse(fs.readFileSync(0,'utf8'));const k=c.createPrivateKey({key:x.syntheticPrivate,format:'jwk'});process.stdout.write(c.sign('sha256',Buffer.from(x.canonical,'base64'),{key:k,dsaEncoding:'ieee-p1363'}).toString('base64url'));"
 sig=subprocess.check_output(['node','-e',js],input=json.dumps({'syntheticPrivate':j,'canonical':base64.b64encode(canon(data)).decode()}).encode(),stderr=subprocess.DEVNULL).decode().strip()
 assert len(base64.urlsafe_b64decode(sig+'=='))==64
 return {**data,"signature":sig}
bank=json.loads((DIST/"data/published.json").read_text())
questions={q["id"]:q for q in bank["questions"]}
model="SYNTHETIC-LOCAL-UI-TEST";uid=987654321
user={"id":uid,"email":"synthetic@example.invalid","nick":"合成用户","role":"user","status":1}
token="e"*64
my="完全合成的测试答卷，没有真实个人数据，仅验证新版AI交卷入口。"
project=lambda q:{k:q[k] for k in ["id","createdAt","categoryId","status","title","body","answer","source","type","tags"]}
seen=[];blocked=[];errors=[]
h={"Access-Control-Allow-Origin":O,"Access-Control-Allow-Headers":"Content-Type,Authorization","Access-Control-Allow-Methods":"GET,POST,PUT,DELETE,OPTIONS","Cache-Control":"no-store"}
EP={"https://iti-api.netlify.app","https://it-interview-stats.iti-interview.workers.dev"}
async def intercept(r):
 req=r.request;u=req.url;parsed=urlsplit(u);origin=parsed.scheme+"://"+parsed.netloc;path=parsed.path
 if origin==O or u.startswith(("blob:","data:","about:")):return await r.continue_()
 if origin not in EP:blocked.append("unexpected external request aborted");return await r.abort()
 if req.method=="OPTIONS":return await r.fulfill(status=204,headers=h)
 # Official account endpoint routes mocked, never proceed to network.
 if path=="/auth/me":return await r.fulfill(status=200,json={"user":user},headers=h)
 # Learning sync may negotiate background; leave actual local browser records alone.
 if path=="/me/learning":
  return await r.fulfill(status=503,json={"error":"synthetic no cloud account"},headers=h)
 if path not in ("/ai/revision","/ai/variant","/ai/grade"):
  return await r.fulfill(status=503,json={"error":"synthetic external endpoint disabled"},headers=h)
 assert (await req.all_headers()).get("authorization")=="Bearer "+token,"synthetic session required"
 now=int(time.time()*1000)
 if path=="/ai/revision":
  assert req.method=="GET"
  return await r.fulfill(status=200,json={"revisionProof":sign({"kind":"capability","profile":profile,"model":model,"prompts":prompts,"issuedAt":now,"expiresAt":now+60000})},headers=h)
 assert req.method=="POST"
 kind=path.split("/")[-1];payload=req.post_data_json
 q=questions[payload["id"]];assert q["id"] in (1,101)
 expected=project(q)
 assert payload["protocol"]==policy and payload["profile"]==profile and payload["question"]==expected
 qd=sha(canon(expected));assert payload["questionDigest"]==qd
 if kind=="grade":
  assert payload["my"]==my and payload["answerDigest"]==sha(("iti-ai-answer-v2:"+my).encode())
  own=sha(("iti-ai-owner-v2:"+str(uid)).encode());ad=payload["answerDigest"]
  result={"score":82,"verdict":"合格","dims":{"correct":85,"complete":80,"clarity":81},"comment":"合成UI新版本签名结果","missing":["合成建议"],"improved":"合成参考，不是真实AI模型返回"}
 else:
  own=None;ad=None
  result={"variants":[{"title":"合成UI新版签名变式","answer":"完全合成的新版签名变式答案，只验证真正页面和回执流程，不代表真实模型输出。","focus":"合成验收"}]}
 meta={"kind":kind,"profile":profile,"id":q["id"],"questionDigest":qd,"owner":own,"answerDigest":ad,"model":model,"prompt":prompts[kind]}
 proof=sign({"meta":meta,"result":result,"resultDigest":sha(canon(result)),"issuedAt":now,"expiresAt":now+(7 if kind=="grade" else 180)*86400000})
 seen.append((kind,q["id"]));return await r.fulfill(status=200,json={**result,"cached":False,"revisionProof":proof},headers=h)
async def bounded_evaluate(p,expr,arg=None,seconds=60):
 deadline=time.monotonic()+seconds
 while time.monotonic()<deadline:
  try:
   v=await p.evaluate(expr,arg)
   if v:return v
  except Exception:pass
  await asyncio.sleep(.25)
 raise AssertionError('bounded local UI condition not met')
async def go(p,id):
 await p.goto(O+"/question/"+str(id),wait_until="commit")
 await p.locator("#show-answer").wait_for(timeout=60000)
 await bounded_evaluate(p,"()=>window.Account?.isLoggedIn()&&Account.learningActive()")
 assert await bounded_evaluate(p,"()=>window.IAITrust") == trust
 # Real question body/answer must be hydrated before AI request.
 await p.locator("#show-answer").click()
 await bounded_evaluate(p,"async id=>{const q=await Services.getQuestion(id);return !!q?.answer&&!q._qualityPending;}",id)
 await p.evaluate("""id=>{
 localStorage.setItem("variant_cache_v1",JSON.stringify({[id]:{at:Date.now(),variants:[{title:"STALE-V1-CANARY",answer:"synthetic stale"}]}}));
 localStorage.setItem("grade_hist_v1",JSON.stringify({[id]:{at:1,score:12,my:"旧的合成答卷",verdict:"不合格"}}));
 }""",id)
 if not await p.locator("#variant-btn").is_visible():await p.locator("#q-more-btn").click()
 await p.locator("#variant-btn").click()
 await expect(p.locator("#variant-box .v-item")).to_have_count(1,timeout=40000)
 await expect(p.locator("#variant-box")).to_contain_text("合成UI新版签名变式")
 await expect(p.locator("#variant-box")).not_to_contain_text("STALE-V1-CANARY")
 if not await p.locator("#grade-btn").is_visible():await p.locator("#q-more-btn").click()
 await p.locator("#grade-btn").click()
 await expect(p.locator("#grade-box")).to_contain_text("旧版历史评分（非新版评分）")
 await expect(p.locator("#grade-res")).not_to_contain_text("12")
 await p.locator("#grade-input").fill(my)
 await p.locator("#grade-go").click()
 await expect(p.locator("#grade-res")).to_contain_text("82",timeout=40000)
 await expect(p.locator("#grade-res")).to_contain_text("当前正式题库")
 assert seen.count(("variant",id))==1 and seen.count(("grade",id))==1
async def run():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
  c=await b.new_context(service_workers="block")
  await c.route("**/*",intercept)
  await c.add_init_script("("+"""arg=>{localStorage.setItem("acc_token",arg.token);localStorage.setItem("acc_user",JSON.stringify(arg.user));}"""+")("+json.dumps({"token":token,"user":user})+")")
  p=await c.new_page();p.on("pageerror",lambda _:errors.append("page error"))
  try:
   await go(p,101);await go(p,1)
   assert seen==[("variant",101),("grade",101),("variant",1),("grade",1)],"one POST per user action"
   print("PASS real revised #101 and unchanged #1 UI entries; valid signed synthetic responses; no stale cache; exact one POST each")
   print("mocked AI actions",len(seen),"external requests continued",0,"unrelated blocked external count",len(blocked),"page errors",len(errors))
  finally:await c.close();await b.close()
asyncio.run(run())
