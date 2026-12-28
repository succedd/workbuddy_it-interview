"""Real Chromium verification of every authored flow, on the isolated Pages fixture."""
import json, os, subprocess
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
PORT=os.getenv('ITI_FLOW_PORT','4597');ORIGIN='http://127.0.0.1:'+PORT
count=0
def ok(test,msg):
 global count
 assert test,msg
 count+=1
 print('PASS',msg,flush=True)
env={**os.environ,'ITI_CI_PORT':PORT}
server=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],cwd=ROOT,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
try:
 line=server.stdout.readline();assert b'CI_QA_READY' in line,line
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),headless=True,args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
  c=b.new_context(viewport={'width':1280,'height':880},locale='zh-CN',service_workers='allow')
  requests=[];errs=[]
  c.on('request',lambda r:requests.append(urlsplit(r.url).path))
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((ORIGIN,'blob:','data:','about:')) and r.request.resource_type not in ('image','font') else r.abort())
  p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:200]))
  p.goto(ORIGIN+'/',wait_until='domcontentloaded');expect(p.locator('.hub-entry')).to_have_count(4)
  ok(p.locator('.hub-entry').evaluate_all("(els)=>els.map(a=>a.getAttribute('href'))")==['/learn','/ai','/interview','/tools'],'four ordered home entries including AI study')
  p.wait_for_timeout(1000)
  ok(not any('/js/docs/lazy-catalog.js' in u or '/js/docs/lazy-body-' in u for u in requests),'ordinary homepage has no tutorial flow/data request')
  p.goto(ORIGIN+'/docs',wait_until='domcontentloaded');expect(p.locator('#docs-query')).to_be_visible(timeout=35000)
  catalog=p.evaluate('window.DOCS.dirs.map(d=>({id:d.id,order:d.flow.path,chapters:d.levels.flatMap(l=>l.chapters.map(c=>({id:c.id,lv:l.id,title:c.title,href:"/docs/"+d.id+"/"+l.id+"/"+c.id})))}))')
  hrefs={x['href'] for d in catalog for x in d['chapters']}
  exact=0;links=0;size=0
  for d in catalog:
   p.evaluate('''async d=>{history.replaceState(null,"","/docs/"+d);await pageDocsDir(d);}''',d['id'])
   actual=p.locator('.flow-steps a').evaluate_all("(els)=>els.map(a=>a.getAttribute('href'))")
   ids={x['id']:x for x in d['chapters']}; expected=[ids[x[0]]['href'] for x in d['order']]
   ok(actual==expected,'ordered directory '+d['id']+' '+str(len(actual)))
   stage=p.locator('.flow-original .lv-item').evaluate_all("(els)=>els.map(a=>a.getAttribute('href'))")
   assert set(stage)==set(expected)
   for ix,(id,kind) in enumerate(d['order']):
    x=ids[id]
    result=p.evaluate('''async a=>{history.replaceState(null,"",a.href);await pageDocsChapter(a.dir,a.lv,a.id);const g=document.querySelector(".flow-guide"),body=document.querySelector(".doc-body");return {guide:!!g,heading:document.querySelector(".docs-body h1")?.textContent,verify:g?.querySelector(".flow-check p")?.textContent,linked:[...g.querySelectorAll("a")].map(x=>x.getAttribute("href")),body:body?.textContent.length||0,active:document.querySelector(".dt-item.active")?.getAttribute("href"),next:document.querySelector(".doc-done-bar a")?.getAttribute("href")||null};}''',{**x,'dir':d['id']})
    assert result['guide'] and result['heading']==x['title'] and result['body']>100 and result['active']==x['href'] and len(result['verify'])>=5,(x,result)
    assert all(a in hrefs or a=='/feedback' or a.startswith('/docs/') and a.count('/')==2 for a in result['linked']),(x,result['linked'])
    next_id=next((s[0] for s in d['order'][ix+1:] if s[1]=='m'),None)
    assert result['next']==(ids[next_id]['href'] if next_id else None),(x,result['next'])
    exact+=1;links+=len(result['linked']);size+=result['body']
   print('RENDERED',d['id'],len(d['order']),flush=True)
  ok(exact==len(hrefs),'every real chapter reader rendered '+str(exact)+' / guide links '+str(links))
  # Real clicking + keyboard (not just rendering helpers).
  p.goto(ORIGIN+'/docs/devops',wait_until='domcontentloaded')
  a=p.locator('.flow-steps a').first;expect(a).to_be_visible(timeout=35000);target=a.get_attribute('href')
  a.focus();a.press('Enter');p.wait_for_url('**'+target,timeout=25000);expect(p.locator('.flow-guide')).to_be_visible()
  ok(p.locator('.doc-body').inner_text()!="",'keyboard navigation opens real lesson body')
  p.locator('.flow-to-body').focus();p.locator('.flow-to-body').press('Enter');ok(p.evaluate("!!document.activeElement.closest('.doc-body')"),'keyboard skips guide to original body')
  p.locator('.flow-to-practice').click();ok(p.evaluate("document.activeElement===document.querySelector('#doc-qs h3')"),'practice button scrolls and focuses real existing chapter exercises')
  p.locator('#doc-bookmark').click();expect(p.locator('#doc-bookmark')).to_have_attribute('aria-pressed','true')
  p.locator('#doc-note').fill('本机隔离测试笔记');p.locator('#doc-note-save').click()
  p.locator('#doc-done').click();expect(p.locator('.dt-item.active')).to_have_class(__import__('re').compile('done'))
  p.reload(wait_until='domcontentloaded');expect(p.locator('.flow-guide')).to_be_visible(timeout=30000)
  expect(p.locator('#doc-bookmark')).to_have_attribute('aria-pressed','true');expect(p.locator('#doc-note')).to_have_value('本机隔离测试笔记');expect(p.locator('.dt-item.active')).to_have_class(__import__('re').compile('done'))
  ok(True,'existing local URL-key reading state, bookmark and notes survive reload')
  evidence=os.getenv('ITI_FLOW_SCREENSHOT_DIR')
  for theme in ['light','dark','paper','aurora','contrast']:
   p.locator('#theme-btn').click();p.locator('[role=menuitemradio][data-choice='+theme+']').click();expect(p.locator('html')).to_have_attribute('data-palette',theme);expect(p.locator('.flow-guide')).to_be_visible()
   for width in (1280,390,320):
    p.set_viewport_size({'width':width,'height':880})
    box=p.locator('.flow-guide').bounding_box()
    over=p.locator('.flow-guide').evaluate('e=>e.scrollWidth-e.clientWidth')
    ok(box['x']>=-1 and box['x']+box['width']<=width+1 and over<=1,theme+' '+str(width)+' guide no overflow')
   if theme=='paper' and evidence:
    folder=Path(evidence);folder.mkdir(parents=True,exist_ok=True);p.set_viewport_size({'width':1280,'height':900});p.locator('.flow-guide').screenshot(path=folder/'tutorial-guide-desktop.png')
    p.set_viewport_size({'width':390,'height':844});p.locator('.flow-guide').screenshot(path=folder/'tutorial-guide-mobile.png')
  p.goto(ORIGIN+'/docs/devops',wait_until='domcontentloaded');expect(p.locator('.flow-directory')).to_be_visible(timeout=35000)
  for width in (390,320):
   p.set_viewport_size({'width':width,'height':880})
   ok(p.locator('.flow-steps').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),'mobile route list '+str(width)+' no overflow')
  if evidence:
   p.set_viewport_size({'width':1280,'height':900});p.locator('.flow-directory').screenshot(path=Path(evidence)/'tutorial-direction-desktop.png')
  ok(not errs,'no JS page errors '+str(errs[:3]));c.close();b.close()
finally:
 server.terminate();server.wait(timeout=10)
print('TUTORIAL_FLOW_BROWSER_PASS',count,'all chapters',exact,flush=True)

