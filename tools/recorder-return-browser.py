"""Public fixtures only: real Chrome, verified SW, actual tool entry, navigation and delay."""
import os,pathlib,time,subprocess,json,urllib.request,re,ast
from playwright.sync_api import sync_playwright, expect
root=pathlib.Path(__file__).resolve().parents[1]
port=os.environ.get('ITI_CI_PORT','4566'); base='http://127.0.0.1:'+port
def control(q):
 with urllib.request.urlopen(base+'/__ci_control?'+q,timeout=12) as r:return json.load(r)
serv=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],cwd=root,env={**os.environ,'ITI_CI_PORT':port},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
def log(*s):print(*s,flush=True)
def until(p,js,arg=None):
 end=time.monotonic()+50
 while time.monotonic()<end:
  if p.evaluate(js,arg):return
  p.wait_for_timeout(100)
 raise AssertionError(js)
try:
 line=serv.stdout.readline();assert b'CI_QA_READY' in line,line
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
  measured={}
  data=control('fault=');phases=('previous','current') if os.getenv('ITI_EXIT_COMPARE') else ('current',)
  for phase in phases:
   control('phase='+phase+'&fault=&clear=1')
   ver=data[phase];c=b.new_context(service_workers='allow',locale='zh-CN',viewport={'width':1280,'height':860})
   c.add_init_script("if(navigator.connection){for(const [n,v] of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,n,{get:()=>v,configurable:true});}")
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((base,'blob:','data:','about:')) else r.abort())
   p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:130]))
   p.goto(base+'/tools',wait_until='domcontentloaded')
   tool='a[href^="/tools/screen-recorder"]'; jsonlink='a[href="/tools/json"]'
   p.locator(tool).first.wait_for(state='visible',timeout=30000)
   p.locator("#iti-version-button").wait_for()
   log("INFO",phase,"manager ready",p.evaluate('window.PAGE_VER'))
   try:until(p,'()=>!!navigator.serviceWorker.controller')
   except Exception:
    log("SW STATE",p.evaluate('async()=>({regs:(await navigator.serviceWorker.getRegistrations()).map(r=>[r.installing?.state,r.waiting?.state,r.active?.state]),control:!!navigator.serviceWorker.controller,cache:await caches.keys()})'),"REQUESTS",[(x['path'],x['status']) for x in control('')['requests'] if x['path'] in ['/sw.js','/','/tools','/js/update-manager.js']],"ERROR",errs);raise
   cached='async v=>{const k="iti-pwa-v"+v;if(!(await caches.has(k)))return false;const c=await caches.open(k);return !!(await c.match("/index.html"));}'
   until(p,cached,ver)
   c.set_default_timeout(25000)
   def rec():
    p.locator(tool).first.click();expect(p.locator('h1')).to_have_text('在线录屏');assert '/tools/screen-recorder' in p.url
   rec()
   control('fault=slow-recorder-exit&clear=1')
   start=time.monotonic()
   p.go_back(wait_until='commit');p.locator(jsonlink).first.wait_for(state='visible');tback=time.monotonic()-start
   p.locator(jsonlink).first.click();p.wait_for_url('**/tools/json');expect(p.locator('h1').first).to_contain_text('JSON')
   log('PASS',phase,'real directory → recorder → browser Back → JSON, usable directory after',round(tback,2),'sec')
   control('fault=');p.goto(base+'/tools',wait_until='domcontentloaded');rec()
   control('fault=slow-recorder-exit&clear=1');start=time.monotonic()
   p.locator('.sr-nav a[href="/learn"]').click();p.wait_for_url('**/learn');expect(p.locator('h1').first).to_contain_text('岗位')
   tlearn=time.monotonic()-start
   log('PASS',phase,'recorder → IT 学习, usable after',round(tlearn,2),'sec')
   measured[phase]=[tback,tlearn]
   if phase=='current':
    control('fault=');p.goto(base+'/tools',wait_until='domcontentloaded');rec();control('fault=slow-recorder-exit')
    p.locator('.sr-breadcrumb a[href="/tools"]').click();p.locator(jsonlink).first.wait_for(state='visible');p.go_forward(wait_until='domcontentloaded');expect(p.locator('h1')).to_have_text('在线录屏')
    log('PASS actual breadcrumb restores previous entry without inserting duplicate; Forward restores recording page')
    # Two clicks in the same turn before a navigation commits. Only latest destination should win.
    p.evaluate('''()=>{document.querySelector('.sr-nav a[href="/learn"]').click();document.querySelector('.sr-nav a[href="/interview"]').click()}''')
    expect(p).to_have_url(re.compile(r'/interview(?:[?#].*)?$'),timeout=20000);expect(p.locator('#main')).to_contain_text('面试',timeout=20000);p.wait_for_timeout(500);assert p.url.endswith('/interview')
    assert not (p.locator('#sr-start').count()),p.url
    log('PASS quick successive distinct destinations; final URL and heading both agree')
    control('fault=');q=c.new_page();res=q.goto(base+'/tools/screen-recorder',wait_until='domcontentloaded')
    assert res and "connect-src 'none'" in res.headers.get('content-security-policy','') and 'camera=()' in res.headers.get('permissions-policy','') and 'display-capture=(self)' in res.headers.get('permissions-policy','')
    q.locator('.sr-footer a[href="/tools"]').click();q.locator(jsonlink).first.wait_for(state='visible');assert q.url.endswith('/tools')
    log('PASS direct-link recorder returns using footer with no previous site entry; recorder privacy headers intact')
    q.close()
    # A separate isolated context with synthetic media (no OS screen/microphone).
    media=next(ast.literal_eval(n.value) for n in ast.parse((root/'tools/screen-recorder-upgrade-test.py').read_text()).body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='INIT' for t in n.targets))
    m=b.new_context(service_workers='block');m.add_init_script("if(location.pathname.startsWith('/tools/screen-recorder')){"+media+"}")
    r=m.new_page();r.goto(base+'/tools/screen-recorder');r.locator('#sr-countdown').uncheck();r.locator('#sr-system').uncheck();r.locator('#sr-mic').uncheck()
    r.locator('#sr-start').click();expect(r.locator('#sr-state')).to_have_text('● 正在录制')
    dialogs=[];r.on('dialog',lambda d:(dialogs.append(d.type),d.dismiss()))
    for state in ('recording','unsaved'):
     r.locator('.sr-nav a[href="/learn"]').click(no_wait_after=True)
     end=time.monotonic()+5
     while len(dialogs)<(1 if state=='recording' else 2) and time.monotonic()<end:r.wait_for_timeout(50)
     assert dialogs[-1:] ==['beforeunload'] and '/tools/screen-recorder' in r.url,(state,dialogs,r.url)
     if state=='recording':r.locator('#sr-stop').click();expect(r.locator('#sr-state')).to_have_text('录制完成')
    assert len(dialogs)==2
    log('PASS real native leave prompt and cancel keeps recording/unsaved file with synthetic screen; no SW in fresh context')
    m.close()
   assert not errs,errs;c.close()
  if len(measured)==2:
   assert all(n>3.8 for n in measured['previous']),measured
   assert all(n<3.5 for n in measured['current']),measured
   log('RESULT',json.dumps(measured,ensure_ascii=False))
  b.close()
finally:
 serv.terminate();serv.wait(timeout=10)
