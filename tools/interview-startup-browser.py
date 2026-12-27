from pathlib import Path
from urllib.parse import urlsplit
import urllib.request
import subprocess,time,os,json
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1];port=int(os.getenv('ITI_CI_PORT','4583'));origin=f'http://127.0.0.1:{port}'
D=Path(os.getenv('ITI_CI_DIST',ROOT/'dist'));COUNT=json.loads((D/'data/version.json').read_text())['count'];assert COUNT==len(json.loads((D/'data/published.json').read_text())['questions']);PLACEHOLDER=f'搜索 {COUNT:,} 道面试题'
server=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],cwd=ROOT,env={**os.environ,'ITI_CI_PORT':str(port)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
assert b'CI_QA_READY' in server.stdout.readline()
B=os.getenv('CHROMIUM_BIN') or None
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=B,headless=True,args=['--no-sandbox','--disable-background-networking'])
  # Fresh no-account context. Initially simulated manifest HTTP503.
  c=b.new_context(service_workers='block')
  fail=[True];requests=[]
  def route(r):
   u=urlsplit(r.request.url)
   if u.scheme in ('blob','data','about'):return r.continue_()
   if u.netloc!=f'127.0.0.1:{port}':return r.abort()
   requests.append(u.path)
   if fail[0] and u.path=='/data/manifest.json':return r.fulfill(status=503,body='temporary synthetic error')
   if fail[0] and u.path=='/data/published.json':return r.fulfill(status=503,body='simulated fallback failure')
   return r.continue_()
  c.route('**/*',route);p=c.new_page();t=time.monotonic();p.goto(origin+'/interview',wait_until='commit')
  expect(p.locator('#hero-search')).to_be_visible(timeout=40000)
  print('FAULT initial complete local fallback',round(time.monotonic()-t,2),p.locator('#hero-search').get_attribute('placeholder'),flush=True)
  assert '/data/published.json' not in requests,'heavy full snapshot blocked initial view'
  assert p.evaluate('Services.questions.length')>0 and p.evaluate('Services.questions.length')<400
  expect(p.get_by_text('题库未完整下载',exact=False)).to_be_visible(timeout=10000)
  print('PASS first-view metadata 503 shows real seed subset and clear error, no heavy snapshot before render',flush=True)
  # Network restores. Existing UI recovery must fill 2290 without losing local state.
  p.evaluate("localStorage.setItem('iti-synthetic-keep','keep')")
  fail[0]=False
  p.get_by_role('button',name='立即重试').click()
  expect(p.locator('#hero-search')).to_have_attribute('placeholder',PLACEHOLDER,timeout=40000)
  assert p.evaluate("localStorage.getItem('iti-synthetic-keep')")== 'keep'
  assert p.evaluate('Services.questions.length')==COUNT
  print(f'PASS explicit recovery reaches all {COUNT} with local marker kept',flush=True)
  # Warm repeat: only local DB in same context, no bank metadata while first render.
  requests.clear();t=time.monotonic();p.reload(wait_until='commit')
  expect(p.locator('#hero-search')).to_have_attribute('placeholder',PLACEHOLDER,timeout=35000)
  print('PASS warm re-entry in %.2fs, first-screen network requests: %s'%(time.monotonic()-t,[x for x in requests if x.startswith('/data/')]),flush=True)
  assert '/data/manifest.json' not in requests
  # Search and filter through real entry path.
  p.locator('#hero-search').fill('Linux');p.locator('#hero-go').click()
  expect(p.locator('#main')).to_contain_text('Linux',timeout=25000)
  print('PASS search remains functional after recovering full metadata',flush=True)
  c.close()
  c=b.new_context(service_workers='block');fail[0]=True;requests.clear()
  c.route('**/*',route);draft=c.new_page();draft.goto(origin+'/interview',wait_until='commit')
  expect(draft.locator('#hero-search')).to_be_visible(timeout=40000)
  expect(draft.get_by_text('题库未完整下载',exact=False)).to_be_visible(timeout=15000)
  with urllib.request.urlopen(origin+'/__ci_control?phase=current&fault=delay-bank&clear=1',timeout=10):pass
  fail[0]=False;draft.get_by_role('button',name='立即重试').click()
  draft.locator('.hub-nav a[data-nav=tools]').click()
  expect(draft.locator('.hub-tool[href="/tools/html-runner"]')).to_be_visible(timeout=20000)
  draft.locator('.hub-tool[href="/tools/html-runner"]').click()
  expect(draft.locator('#hr-grid')).to_be_visible(timeout=20000)
  draft.locator('#hr-file').set_input_files({'name':'synthetic-draft.html','mimeType':'text/html','buffer':b'<p>synthetic draft must remain</p>'})
  expect(draft.locator('#hr-html')).to_have_value('<p>synthetic draft must remain</p>',timeout=10000)
  deadline=time.monotonic()+40000/1000
  while time.monotonic()<deadline and draft.evaluate('Services.questions.length')!=COUNT:draft.wait_for_timeout(200)
  assert draft.evaluate('Services.questions.length')==COUNT
  expect(draft.locator('#hr-html')).to_have_value('<p>synthetic draft must remain</p>')
  print('PASS late bank recovery leaves active HTML draft untouched',flush=True)
  c.close()
  with urllib.request.urlopen(origin+'/__ci_control?phase=current&fault=&clear=1',timeout=10):pass
  # Synthetic browser IndexedDB failure: visible retry and native navigation, not endless "preparing".
  c=b.new_context(service_workers='block')
  c.add_init_script("IDBFactory.prototype.open=function(){throw new DOMException('Synthetic disabled DB','InvalidStateError')}")
  c.route('**/*',lambda r:r.continue_() if urlsplit(r.request.url).netloc==f'127.0.0.1:{port}' else r.abort())
  q=c.new_page();q.goto(origin+'/interview',wait_until='commit')
  expect(q.locator('#interview-init-retry')).to_be_visible(timeout=45000)
  expect(q.locator('#fast-bank-status')).to_contain_text('完整题库加载未完成')
  expect(q.locator('a[href="/learn"]').first).to_be_visible()
  print('PASS disabled IndexedDB displays explicit retry instead of permanent pending shell',flush=True)
  c.close()
  # Delay only public bank metadata. The optional read-only preview uses the
  # existing seed module, never claims all 2290, and does not start a DB write.
  c=b.new_context(service_workers='block');preview_requests=[]
  def preview_route(rr):
   u=urlsplit(rr.request.url)
   if u.netloc!=f'127.0.0.1:{port}':return rr.abort()
   preview_requests.append(u.path);return rr.continue_()
  c.route('**/*',preview_route)
  fault='delay-bank' if os.getenv('ITI_INTERVIEW_TEST_WEAK')!='1' else ''
  with urllib.request.urlopen(origin+'/__ci_control?phase=current&fault='+fault+'&clear=1',timeout=10):pass
  q=c.new_page()
  if os.getenv('ITI_INTERVIEW_TEST_WEAK')=='1':
   session=c.new_cdp_session(q);session.send('Network.enable')
   session.send('Network.emulateNetworkConditions',{'offline':False,'latency':140,'downloadThroughput':64000,'uploadThroughput':32000,'connectionType':'cellular3g'})
  q.goto(origin+'/',wait_until='commit')
  expect(q.locator('.hub-nav a[data-nav=interview]')).to_be_visible(timeout=30000)
  assert '/js/docs/lazy-interview-preview.js' not in preview_requests
  t=time.monotonic();q.locator('.hub-nav a[data-nav=interview]').click()
  expect(q.locator('#fast-example-open')).to_be_visible(timeout=30000)
  assert '/js/docs/lazy-interview-preview.js' not in preview_requests
  print('INTERVIEW first usable sample/entry button',round(time.monotonic()-t,2),flush=True)
  q.locator('#fast-example-open').click()
  expect(q.locator('#fast-example [data-example-list] details')).to_have_count(3,timeout=20000)
  print('INTERVIEW three real preview samples usable',round(time.monotonic()-t,2),flush=True)
  assert preview_requests.count('/js/docs/lazy-interview-preview.js')==1
  expect(q.locator('#fast-example')).to_contain_text('非完整题库');expect(q.locator('#fast-example')).to_contain_text('不计入正式学习记录')
  expect(q.locator('[data-example-enter]')).to_be_hidden()
  q.locator('#fast-example details summary').first.click()
  expect(q.locator('#fast-example details[open]')).to_have_count(1)
  title=q.locator('#fast-example details summary').first.inner_text()
  # Complete actual bank in background. Do not overwrite an open preview.
  expect(q.locator('[data-example-enter]')).to_be_visible(timeout=80000)
  expect(q.locator('[data-example-ready]')).to_contain_text(str(COUNT))
  expect(q.locator('#fast-example details[open]')).to_have_count(1)
  expect(q.locator('#fast-example details summary').first).to_have_text(title)
  q.locator('[data-example-enter]').click()
  expect(q.locator('#hero-search')).to_have_attribute('placeholder',PLACEHOLDER,timeout=20000)
  print(f'PASS full bank ready without replacing reading preview; explicit entry loads all {COUNT}',flush=True)
  c.close();b.close()
finally:server.terminate();server.wait(timeout=10)

