"""Required real professional-workbench browser gate. Loopback fixture only.
All targets, logs, HAR and network cases are synthetic, and no probe is run.
"""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json,os,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
PORT=os.getenv("ITI_CI_PORT","4578"); O="http://127.0.0.1:"+PORT
PRO={f"/js/docs/local-net-pro-{p}.js" for p in ("diag","plan","ref","har")}
BASE={"/css/local-net.css","/js/local-net.js"}
MARKERS=("private-diagnostic.fixture","198.51.100.137","PRIVATE_QUERY_TEST_8492","PRIVATE_AUTH_TEST_8492","PRIVATE_BODY_TEST_8492","2050-01-01T00:00:00.000Z")
N=0
def check(v,m):
 global N
 assert v,m
 N+=1;print("PASS",m,flush=True)
def ctrl(q=""):
 with urllib.request.urlopen(O+"/__ci_control?"+q,timeout=10) as r:return json.load(r)
def seen_mods(pathlog):
 return {x for x in pathlog if x in PRO}
def ready(p,id):
 el=p.locator("[data-section="+id+"][data-pro-state=ready]")
 expect(el).to_be_visible(timeout=25000);return el
def theme(p,palette):
 p.locator("#theme-btn").click()
 p.locator('#theme-menu [data-choice="'+palette+'"]').click()
 expect(p.locator("html")).to_have_attribute("data-palette",palette)
def payload_absent(text):
 return all(m not in text for m in MARKERS)
def synthetic_har():
 return json.dumps({"log":{"version":"1.2","entries":[
  {"startedDateTime":MARKERS[-1],"time":101,"request":{"method":"GET","url":"https://"+MARKERS[0]+"/api?key="+MARKERS[2],"headers":[{"name":"Authorization","value":MARKERS[3]}],"postData":{"text":MARKERS[4]}},"response":{"status":504,"headers":[{"name":"Set-Cookie","value":MARKERS[3]}],"redirectURL":"","content":{"text":MARKERS[4],"size":5}},"timings":{"blocked":0,"dns":10,"connect":25,"ssl":10,"send":1,"wait":60,"receive":5}},
  {"startedDateTime":"2050-01-01T00:00:00.030Z","time":21,"request":{"method":"GET","url":"https://"+MARKERS[0]+"/asset?token=secret"},"response":{"status":200,"content":{"size":1}},"timings":{"blocked":-1,"dns":-1,"connect":-1,"ssl":-1,"send":1,"wait":15,"receive":5}}]}})
def run(b,size):
 ctrl("phase=current&fault=&clear=1")
 c=b.new_context(viewport={"width":1280 if size=="desktop" else 390,"height":900},locale="zh-CN",service_workers="block",accept_downloads=True)
 paths=[];leaks=[];outside=[];writes=[];errors=[]
 def net(r):
  req=r.request;u=urlsplit(req.url)
  data=unquote(req.url)+" "+str(req.post_data_buffer or b"")+" "+str(req.headers)
  if not payload_absent(data):leaks.append(True)
  if u.scheme in ("blob","data","about"):return r.continue_()
  if u.netloc!=f"127.0.0.1:{PORT}":outside.append(u.scheme);return r.abort()
  if req.method not in ("GET","HEAD"):writes.append(req.method)
  paths.append(u.path);return r.continue_()
 c.route("**/*",net);p=c.new_page();p.on("pageerror",lambda e:errors.append(str(e)[:120]))
 try:
  p.goto(O+"/",wait_until="commit")
  expect(p.locator(".featured-tools>a")).to_have_count(4,timeout=25000)
  expect(p.locator("#theme-btn")).to_have_attribute("aria-haspopup","menu",timeout=25000)
  check(not seen_mods(paths) and not (BASE&set(paths)),size+" homepage never requests workbench resources")
  p.locator('.hub-nav [data-nav="tools"]').click()
  expect(p.get_by_role("searchbox",name="搜索工具")).to_be_visible(timeout=25000)
  p.get_by_role("searchbox",name="搜索工具").fill("VLSM")
  card=p.locator('.hub-tool[href="/tools/network-toolbox?open=proPlan"]')
  expect(card).to_be_visible()
  check(not seen_mods(paths),size+" directory search does not preload professional modules")
  p.get_by_role("searchbox",name="搜索工具").fill("")
  p.locator('.hub-tool[href="/tools/network-toolbox"]').click()
  expect(p.locator(".ln-family button")).to_have_count(4)
  expect(p.locator("[data-cat]")).to_have_count(9)
  check(not seen_mods(paths),size+" no professional script before choosing a tool")
  search=p.get_by_role("searchbox",name="找工具")
  search.fill("网站打不开");expect(p.locator("[data-section=guide]")).to_be_visible()
  search.fill("端口");expect(p.locator("[data-section=ports]")).to_be_visible()
  p.locator("[data-connect]").click();d=ready(p,"proDiag")
  expect(p.locator("#ln-pro-diag-purpose")).to_have_value("port")
  check(seen_mods(paths)=={"/js/docs/local-net-pro-diag.js"},size+" only selected professional diagnosis loaded")
  p.locator("[data-cat=guide]").click()
  expect(p.locator("[data-section=guide]")).to_be_visible()
  p.locator("[data-pro-cat=proDiag]").click();d=ready(p,"proDiag")
  check(True,size+" all nine original tools and task navigation available")
  # Theme/viewport and keyboard, including high-contrast palette.
  for palette in ("light","dark","paper","aurora","contrast"):
   theme(p,palette);expect(d.locator("#ln-pro-diag-target")).to_be_visible()
   check(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),size+" "+palette+" diagnostic frame fits viewport")
  theme(p,"light")
  p.locator('[data-family="1"]').click()
  p.locator("[data-pro-cat=proPlan]").focus()
  p.keyboard.press("Enter");pl=ready(p,"proPlan")
  check(seen_mods(paths)=={"/js/docs/local-net-pro-diag.js","/js/docs/local-net-pro-plan.js"},size+" keyboard opens only requested planning module")
  # Actual selected controls need readable text in all five site palettes.
  for palette in ("light","dark","paper","aurora","contrast"):
   theme(p,palette)
   val=pl.locator("[data-plan-tab=vlsm]").evaluate("""el=>{const c=getComputedStyle(el);const rgb=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number);const lum=s=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const a=lum(c.color),b=lum(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}""")
   check(val>=4.5,size+" "+palette+" selected planning tab text contrast "+str(round(val,2)))
  theme(p,"light")
  pl.locator("[data-plan-example=vlsm4]").click()
  expect(pl.locator("[data-plan-result]")).to_be_visible()
  expect(pl.locator("[data-plan-result]")).to_contain_text("/26")
  with p.expect_download() as dl:pl.locator("[data-plan-download]").click()
  data=Path(dl.value.path()).read_text(encoding="utf-8-sig")
  check("/26" in data and "/27" in data,size+" real aligned VLSM CSV export")
  pl.locator("[data-plan-tab=aggregate]").click()
  pl.locator("[data-plan-form=aggregate] textarea").fill("192.0.2.0/26\n192.0.2.128/26")
  pl.locator("[data-plan-form=aggregate] [type=submit]").click()
  out=pl.locator("[data-plan-table]")
  expect(out).to_contain_text("192.0.2.0/26");expect(out).to_contain_text("192.0.2.128/26")
  expect(out).not_to_contain_text("192.0.2.0/24")
  check(True,size+" exact CIDR summary does not introduce forbidden gap")
  p.locator("[data-favorite-toggle]").click()
  fav=p.locator("[data-favorite-list] [data-favorite-go=proPlan]");expect(fav).to_be_visible()
  check(p.evaluate("JSON.parse(localStorage.getItem('iti_network_favorites_v1'))")==["proPlan"],size+" favorites store only whitelisted tool ID")
  p.locator('[data-family="0"]').click();fav.click();ready(p,"proPlan")
  search=p.get_by_role("searchbox",name="找工具");search.fill("MTR");d=ready(p,"proDiag")
  expect(p.locator("[data-pro-cat=proDiag]")).to_have_attribute("aria-pressed","true")
  search.fill("")
  d.locator("#ln-pro-diag-os").select_option("win");d.locator("#ln-pro-diag-purpose").select_option("dns")
  d.locator("#ln-pro-diag-target").fill("example.com & echo "+MARKERS[2])
  expect(d.get_by_role("button",name="复制只读命令")).to_be_disabled()
  d.locator("#ln-pro-diag-target").fill("example.com")
  expect(d.get_by_role("button",name="复制只读命令")).to_be_enabled()
  expect(d.locator("pre.ln-command:has(code)")).to_contain_text("example.com")
  c.grant_permissions(["clipboard-read","clipboard-write"])
  d.locator("#ln-pro-diag-kind").select_option("ping")
  d.locator("#ln-pro-diag-log").fill("PING "+MARKERS[0]+" ("+MARKERS[1]+") 56(84) bytes of data.\n4 packets transmitted, 4 received, 0% packet loss, time 3000ms\nrtt min/avg/max/mdev = 143.2/760.4/2300.5/410.1 ms\n<img src='https://"+MARKERS[0]+"/pixel'>")
  d.get_by_role("button",name="分析并加入证据").click()
  evidence=d.locator(".ln-pro-evidence-list")
  expect(evidence).to_contain_text("760.4")
  check(payload_absent(evidence.inner_text()) and evidence.locator("img").count()==0,size+" high RTT recognized and dangerous text not rendered")
  d.get_by_role("button",name="复制脱敏报告").click()
  expect(d.locator(".ln-status").filter(has_text="已复制。")).to_be_visible()
  clip=p.evaluate("navigator.clipboard.readText()")
  check("760.4" in clip and payload_absent(clip),size+" actual clipboard report contains metrics not host/address")
  with p.expect_download() as dl:d.get_by_role("button",name="下载 TXT 报告").click()
  report=Path(dl.value.path()).read_text()
  check("760.4" in report and payload_absent(report),size+" downloadable diagnostic evidence is redacted")
  handoff=d.get_by_role("button",name="生成排障提示词")
  p.once("dialog",lambda dlg:dlg.dismiss());handoff.click()
  expect(p.locator(".tool-prompt-dialog")).to_have_count(0)
  p.once("dialog",lambda dlg:dlg.accept());handoff.click()
  box=p.locator(".tool-prompt-dialog")
  expect(box.locator("#pt-data")).to_be_visible(timeout=15000)
  draft=box.locator("#pt-output").input_value()
  check("760.4" in draft and payload_absent(draft) and "760.4" not in p.url,size+" confirmed local redacted prompt without original addresses or URL payload")
  box.get_by_role("button",name="关闭",exact=True).click()
  expect(box).to_have_count(0)
  search.fill("IANA");r=ready(p,"proRef");search.fill("")
  r.locator('[name="port-query"]').fill("6443")
  r.locator('[name="port-scope"]').select_option("product")
  expect(r.locator("[data-ref-out=ports]")).to_contain_text("Kubernetes")
  expect(r.locator("[data-ref-out=ports]")).to_contain_text("产品")
  r.locator("[data-ref-tab=http]").click();r.locator('[name="http-query"]').fill("504");expect(r.locator("[data-ref-out=http]")).to_contain_text("504")
  r.locator("[data-ref-tab=calc]").click();r.locator("[data-ref-example=mtu6]").click();expect(r.locator("[data-ref-out=packet]")).to_contain_text("1440 B")
  r.locator("[data-ref-example=bdp]").click();expect(r.locator("[data-ref-out=bdp]")).to_contain_text("1,000,000")
  check(True,size+" official/product port lookup, HTTP code and actual IPv6 MSS / BDP arithmetic")
  search.fill("HAR");h=ready(p,"proHar");search.fill("")
  h.locator("[data-har-file]").set_input_files({"name":"synthetic.har","mimeType":"application/json","buffer":synthetic_har().encode()})
  # The bounded file import automatically analyzes and clears its raw input.
  result=h.locator("[data-har-results]");expect(result).to_contain_text("504",timeout=12000)
  expect(result).to_contain_text("200")
  check(payload_absent(result.inner_text()) and result.locator("img").count()==0,size+" actual local HAR parsed; URL/headers/bodies/absolute time never displayed")
  h.locator("[data-har-copy]").click()
  expect(h.locator("[data-har-status]")).to_contain_text("已复制")
  clip=p.evaluate("navigator.clipboard.readText()")
  check("504" in clip and payload_absent(clip),size+" HAR report clipboard is sanitized")
  with p.expect_download() as dl:h.locator("[data-har-export]").click()
  data=Path(dl.value.path()).read_text()
  check("504" in data and payload_absent(data),size+" HAR export contains no private markers")
  check(seen_mods(paths)==PRO,size+" each professional module requested only when opened")
  for palette in ("dark","contrast","paper"):
   theme(p,palette);check(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),size+" "+palette+" HAR fits without outer overflow")
  theme(p,"light")
  p.set_viewport_size({"width":320,"height":780})
  check(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),size+" professional result 320px has bounded horizontal table scroll")
  p.locator('.hub-nav [data-nav="tools"]').click();expect(p.get_by_role("searchbox",name="搜索工具")).to_be_visible()
  check(p.evaluate("markers=>[localStorage,sessionStorage].every(s=>Object.keys(s).every(k=>markers.every(m=>!String(s.getItem(k)).includes(m))))",list(MARKERS)),size+" logs/HAR raw absent from all Web Storage")
  p.locator('.hub-tool[href="/tools/network-toolbox"]').click()
  p.locator('[data-family="0"]').click();p.locator('[data-pro-cat=proDiag]').click();d=ready(p,"proDiag")
  expect(d.locator("#ln-pro-diag-log")).to_have_value("")
  expect(d.locator(".ln-pro-evidence-list")).not_to_contain_text("760.4")
  expect(p.locator("[data-favorite-list] [data-favorite-go=proPlan]")).to_be_visible()
  check(True,size+" reopening clears evidence but preserves whitelisted favorite")
  check(not leaks and not outside and not writes,size+" no raw markers, off-origin probe or non-read network request")
  check(not errors,size+" no JS page errors: "+str(errors))
 finally:c.close()
def module_failure(b):
 ctrl("phase=current&fault=bad-net-pro-plan&clear=1")
 c=b.new_context(service_workers="block");p=c.new_page()
 c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 try:
  p.goto(O+"/tools/network-toolbox?open=proDiag",wait_until="commit");ready(p,"proDiag")
  p.locator('[data-family="1"]').click()
  p.locator("[data-pro-cat=proPlan]").click()
  expect(p.locator("[data-section=proPlan][data-pro-state=error]")).to_be_visible(timeout=25000)
  p.locator('[data-family="0"]').click();expect(p.locator("[data-section=guide]")).to_be_visible()
  ctrl("phase=current&fault=")
  p.locator('[data-family="1"]').click();p.locator("[data-pro-cat=proPlan]").click()
  p.locator("[data-pro-retry=proPlan]").click(timeout=5000);ready(p,"proPlan")
  check(True,"optional professional module 503 fails visibly, basic uses independently, explicit recovery works")
 finally:c.close()
def main():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,env={**os.environ,"ITI_CI_PORT":PORT},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  line=proc.stdout.readline();assert b"CI_QA_READY" in line,line
  with sync_playwright() as playwright:
   b=playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:run(b,"desktop");run(b,"mobile");module_failure(b)
   finally:b.close()
  print("NETWORK_WORKBENCH_BROWSER_PASS",N,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
if __name__=="__main__":main()
