"""Portable local Chromium release gate. No real accounts, mic or screen capture.
Requires formal dist and an exact privacy-safe previous replay archive.
"""
from pathlib import Path
import asyncio,ast,hashlib,json,os,subprocess,time,urllib.request
from urllib.parse import urlsplit
import re
from playwright.async_api import async_playwright,expect
ROOT=Path(__file__).resolve().parents[1];PORT=os.getenv('ITI_CI_PORT','4541');O='http://127.0.0.1:'+PORT
DIST=Path(os.getenv('ITI_CI_DIST',ROOT/'dist'));M=json.loads((DIST/'release-manifest.json').read_text());V=M['version'];P=M['previous'];N=0
INIT=next(ast.literal_eval(n.value) for n in ast.parse((ROOT/'tools/screen-recorder-upgrade-test.py').read_text()).body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='INIT' for t in n.targets))
NET=";if(navigator.connection){for(const [k,v] of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,k,{get:()=>v,configurable:true});}"
def ctrl(q=''):
 with urllib.request.urlopen(O+'/__ci_control?'+q,timeout=10) as r:return json.load(r)
def ok(x,t):
 global N
 assert x,t;N+=1;print('PASS',t,flush=True)
async def wait(p,expr,arg=None,secs=55):
 end=time.monotonic()+secs;last=None
 while time.monotonic()<end:
  try:
   last=await p.evaluate(expr,arg)
   if last:return last
  except Exception as e:last=type(e).__name__
  await asyncio.sleep(.20)
 raise AssertionError(expr+' (last='+str(last)[:120]+')')
async def context(b,media=False):
 c=await b.new_context(service_workers='allow',accept_downloads=True,locale='zh-CN',viewport={'width':1280,'height':900});err=[]
 c.on('page',lambda p:p.on('pageerror',lambda e:err.append(type(e).__name__+': '+str(e)[:120]+' '+str(e.stack or '')[:600])))
 await c.add_init_script('if(window.top===window&&navigator.mediaDevices&&location.pathname.startsWith("/tools/screen-recorder")){'+(INIT if media else '')+'}'+NET)
 # Browser and runner are both loopback-only. User-like endpoints are not contacted.
 await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((O,'blob:','data:','about:')) else r.abort())
 return c,err
async def page(c,p,sel=None):
 q=await c.new_page();await q.goto(O+p,wait_until='domcontentloaded');
 if sel:await q.locator(sel).first.wait_for(timeout=40000)
 return q
async def ready(p,v):
 await wait(p,"v=>window.PAGE_VER===v&&!!document.querySelector('#iti-version-button')&&!!document.querySelector('#main')",v)
async def home(p,v):
 await expect(p.locator('.learn-updates-list .update-row')).to_have_count(3,timeout=30000)
 await expect(p.locator('.learn-updates .hub-heading a')).to_contain_text('查看全部更新')
 await ready(p,v)
async def no_heavy(reason):
 rows=ctrl()['requests'];forbidden=[x['path'] for x in rows if x['path'] in ('/js/bundle/bundle-core.js','/js/bundle/bundle-vendor.js','/js/bundle/bundle-app.js','/js/bundle/bundle-extra.js','/data/seed.js','/data/manifest.json','/data/published.json','/js/docs/lazy-suggest.js') or x['path'].startswith(('/data/shards/','/vendor/video-ai/'))]
 ok(not forbidden,reason+' zero full application/question/model traffic: '+str(forbidden[:6]))
async def cold_and_routes(b):
 ctrl('phase=current&fault=delay-bank&clear=1');c,errs=await context(b)
 p=await page(c,'/','.learn-updates-list');await home(p,V);ok(True,'real lightweight homepage version and exactly 3 updates')
 # Cold home, learning, actual catalog/chapter and tools should all remain
 # responsive while question-bank endpoints, if requested, wait ten seconds.
 await p.locator('.hub-nav a[data-nav=learn]').click();await p.locator('#learn-routes').wait_for(timeout=15000);ok(True,'actual navigation to learning works before any bank')
 await p.goto(O+'/learn?lab=sql',wait_until='domcontentloaded');await p.locator('.learn-choice').first.click();await expect(p.locator('#learn-lab-result')).not_to_have_text('请选择一个判断。此练习仅使用模拟数据，不执行任何命令。');ok(True,'real practice choice returns a result')
 await p.goto(O+'/docs',wait_until='domcontentloaded');await p.locator('#docs-query').wait_for(timeout=25000);ok(True,'real technical catalog opens')
 ctrl('fault=delay-bank,bad-doc-body');await p.goto(O+'/docs/ops/basic/fs-basics',wait_until='domcontentloaded');await p.get_by_text('正文暂未加载成功。',exact=True).wait_for(timeout=40000);retry_origin=await p.evaluate('performance.timeOrigin');ctrl('fault=delay-bank');await p.get_by_role('link',name='重新加载').click();await p.locator('.doc-body h2').first.wait_for(timeout=30000);ok(len(await p.locator('.doc-body').inner_text())>100 and await p.evaluate('performance.timeOrigin')==retry_origin,'real tutorial chapter recovers via actual same-document retry after 503')
 await p.goto(O+'/tools',wait_until='domcontentloaded');await p.get_by_role('searchbox',name='搜索工具').fill('JSON');await p.locator('.hub-tool[href="/tools/json"]').click();await p.locator('#tool-input').fill('{"n":1234567890123456789,"n":2}');await p.locator('#convert').click();ok('1234567890123456789' in await p.locator('#tool-output').input_value(),'JSON formatter gives true output without losing precision')
 await p.goto(O+'/tools/html-runner',wait_until='domcontentloaded');await p.locator('#hr-grid').wait_for(timeout=25000);await p.locator('#hr-example-select').select_option('hello');await p.locator('#hr-example').click()
 # The iframe's button can be visible before the sample script is listening.
 await expect(p.locator('#hr-status')).to_have_text('运行完成', timeout=15000)
 f=p.frame_locator('iframe.hr-frame')
 await expect(f.locator('#count')).to_have_text('已点击 0 次')
 await f.get_by_role('button',name='点我一下').click()
 await expect(f.locator('#count')).to_have_text('已点击 1 次')
 ok(True,'isolated actual HTML preview executes and updates')
 await p.goto(O+'/tools/video-ratio',wait_until='domcontentloaded');await p.locator('#vr-canvas').wait_for(timeout=25000);ok(True,'actual lightweight video workbench opens, no model until requested')
 await p.goto(O+'/',wait_until='domcontentloaded');await home(p,V)
 # Keep a real browser idle past the former 25-second full-shell prefetch.
 # No virtual timers replace this check; the fixture records actual HTTP requests.
 await asyncio.sleep(28);await no_heavy('home/learning/docs/tools, including idle 28 seconds')
 # Explicit interview navigation is the point where the full bank may start.
 await p.locator('.hub-nav a[data-nav=interview]').click();await expect(p.locator('#main')).to_contain_text('面试',timeout=20000);ok(True,'explicit interview entry usable with bank delayed')
 await p.locator('.hub-nav a[data-nav=portal]').click();await home(p,V);ok(True,'real back-to-home navigation remains responsive while question load pending')
 ok(not errs,'cold public tasks no page script errors '+str(errs));await c.close()
async def prompt_generator(b):
 # Real entry, old tools direct/back, safe synthetic values only. No model calls.
 ctrl('phase=current&fault=delay-bank&clear=1');c,errs=await context(b)
 p=await page(c,'/','.featured-tools');await home(p,V)
 requests=[]
 p.on('request',lambda r:requests.append((r.url,r.method,r.post_data or '')))
 await p.locator('.hub-nav a[data-nav=tools]').click()
 await p.get_by_role('searchbox',name='搜索工具').wait_for()
 ok(not any('local-prompt.' in x['path'] for x in ctrl()['requests']),'prompt JS/CSS not prefetched by fresh home or tools directory')
 await p.get_by_role('button',name='开发与数据',exact=True).click()
 search=p.get_by_role('searchbox',name='搜索工具')
 await search.fill('录屏');await expect(p.locator('.tool-group [href="/tools/screen-recorder"]')).to_be_visible()
 await search.fill('JSON');await p.locator('.tool-group [href="/tools/json"]').click();await p.locator('#tool-input').wait_for()
 await p.go_back();await expect(search).to_have_value('JSON')
 await expect(p.get_by_role('button',name='开发与数据',exact=True)).to_have_attribute('aria-pressed','true')
 await search.fill('')
 await expect(search).to_have_value('')
 await expect(search).to_be_focused()
 await p.get_by_role('button',name='AI 与办公',exact=True).click()
 await expect(p.locator('.tool-group h2')).to_have_text(['AI 与办公'])
 card=p.locator('.hub-tool[href="/tools/prompt-generator"]')
 await expect(card).to_have_count(1);await expect(card.locator('.iti-origin-self')).to_contain_text('自研')
 await p.get_by_role('searchbox',name='搜索工具').fill('Prompt')
 await card.click();await p.locator('#pt-output').wait_for(timeout=30000)
 await expect(p.locator('#pt-current')).to_contain_text('通用问答')
 initial=await p.locator('#pt-output').input_value()
 await p.locator('#pt-example').click()
 values={'role':'资深 Linux 运维工程师','background':'某企业生产环境出现服务器性能异常','task':'分析故障原因并提供排查方案','data':'CPU 使用率95%，内存60%，磁盘45%','rules':'不得编造数据，不确定的原因必须说明，不得直接执行危险命令','format':'故障现象、可能原因、排查命令、处理建议、风险说明'}
 for k,v in values.items():await expect(p.locator('#pt-'+k)).to_have_value(v)
 expected='\n\n'.join('【'+label+'】\n'+v for label,v in zip(['角色','业务背景','任务目标','已知数据','约束条件','输出格式'],values.values()))
 await expect(p.locator('#pt-output')).to_have_value(expected);ok(True,'actual tool entry exact six-field owner example and preview')
 await expect(p.locator('#pt-total')).to_have_text('19 类 · 81 个')
 await expect(p.locator('#pt-role')).to_be_hidden();await p.locator('#pt-advanced').click();await expect(p.locator('#pt-role')).to_be_visible()
 await p.locator('#pt-search').fill('模拟面试');await p.locator('[data-pt-id="mock-interview"]').click()
 await expect(p.locator('#pt-role')).to_have_value(re.compile('面试官'));await expect(p.locator('#pt-output')).to_have_value(re.compile('面试官'))
 await p.locator('#pt-search').fill('')
 await p.locator('#pt-category').select_option('AI 应用');await p.locator('#pt-search').fill('RAG')
 await p.locator('[data-pt-id="rag-grounded"]').click()
 await expect(p.locator('#pt-output')).to_have_value(re.compile('证据不足'))
 literal='<img src=x onerror="window.PT_INJECTION=true"> QA_ONLY_ITEVIDENCE'
 await p.locator('#pt-task').fill(literal);await expect(p.locator('#pt-output')).to_have_value(re.compile(re.escape(literal)))
 ok(await p.evaluate("!window.PT_INJECTION && !document.querySelector('.pt-workbench img[src=x]')"),'input markup is not evaluated')
 permission_granted=True
 try:await c.grant_permissions(['clipboard-read','clipboard-write'],origin=O)
 except Exception:permission_granted=False
 if permission_granted:
  await p.locator('#pt-copy').click();await expect(p.locator('#pt-status')).to_have_text('已复制提示词。')
  ok(await p.evaluate("navigator.clipboard.readText().then(x=>x.replace(/\\r\\n/g,'\\n')===document.querySelector('#pt-output').value)"),'actual clipboard copies plain prompt')
 else:print('INFO actual clipboard permission unavailable, forced denial fallback below is still mandatory')
 # Explicit forced-denial regression independent of granted clipboard.
 await p.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}});document.execCommand=()=>false")
 await p.locator('#pt-copy').click();await expect(p.locator('#pt-status')).to_contain_text('结果已全选')
 ok(await p.locator('#pt-output').evaluate("e=>e.selectionStart===0&&e.selectionEnd===e.value.length"),'clipboard fallback selection exact')
 p.once('dialog',lambda d:d.dismiss());await p.locator('#pt-example').click();await expect(p.locator('#pt-task')).to_have_value(literal)
 p.once('dialog',lambda d:d.accept());await p.locator('#pt-example').click();await expect(p.locator('#pt-output')).to_have_value(expected)
 await p.locator('#pt-clear').click();await expect(p.locator('#pt-output')).to_have_value('');await expect(p.locator('#pt-copy')).to_be_disabled()
 for theme in ['light','dark','paper','aurora','contrast']:
  await p.set_viewport_size({'width':1280,'height':900});await p.locator('#theme-btn').click();await p.locator(f'[data-choice="{theme}"][role=menuitemradio]').first.click(timeout=3000)
  await expect(p.locator('html')).to_have_attribute('data-palette',theme)
  for w in [390,320]:
   await p.set_viewport_size({'width':w,'height':900})
   ok(await p.locator('.pt-workbench').evaluate("e=>e.scrollWidth<=e.clientWidth+2"),f'prompt mobile width {w} theme {theme} no horizontal overflow')
 await p.go_back(wait_until='domcontentloaded');await p.get_by_role('searchbox',name='搜索工具').wait_for(timeout=20000)
 await p.goto(O+'/tools/prompt-generator',wait_until='domcontentloaded');await p.locator('#pt-output').wait_for(timeout=30000)
 await expect(p.locator('#pt-output')).to_have_value(initial)
 # Input never leaves page: observe real local fixture requests, no AI endpoint or value.
 ok(not any('QA_ONLY_ITEVIDENCE' in u or 'QA_ONLY_ITEVIDENCE' in d or '/api/ai' in u for u,m,d in requests),'no external model calls or user content in requests')
 await no_heavy('prompt detail, directory, back and direct deep link remain lightweight')
 ok(not errs,'prompt tool no unhandled page errors '+str(errs));await c.close()
 ctrl('phase=current&fault=bad-prompt-tool&clear=1');c,errs=await context(b)
 p=await page(c,'/tools/prompt-generator','#hub-work')
 await p.get_by_role('button',name='重新打开',exact=True).wait_for(timeout=40000)
 ok(not await p.evaluate("!!window.__QA_BAD_PROMPT__"),'wrong HTTP200 prompt module did not execute')
 origin=await p.evaluate('performance.timeOrigin')
 ctrl('phase=current&fault=&clear=1')
 await p.get_by_role('button',name='重新打开',exact=True).click();await p.locator('#pt-output').wait_for(timeout=30000)
 await expect(p.locator('#pt-output')).to_have_value(initial)
 ok(await p.evaluate('performance.timeOrigin')==origin,'verified tool recovers through same-document retry')
 await no_heavy('prompt integrity recovery')
 ok(not errs,'prompt integrity retry no unhandled page errors '+str(errs));await c.close()

async def legacy_j(b):
 ctrl('phase=j&fault=&clear=1');c,errs=await context(b);p=await page(c,'/','#legacy-draft');await wait(p,'()=>!!navigator.serviceWorker.controller');ok(await p.evaluate('window.PAGE_VER')=='20261225j','synthetic legacy J installed real versioned SW')
 await p.locator('#legacy-draft').fill('synthetic unsaved work');await p.evaluate("localStorage.setItem('ci-legacy-record','retained');localStorage.setItem('it_hub_theme','aurora')")
 ctrl('phase=current&fault=slow-home,old-worker&clear=1');await p.reload(wait_until='commit');await wait(p,"window.PAGE_VER==='20261225j'");ok(True,'legacy weak network genuinely serves old J before worker upgrade')
 probe=await p.evaluate("async()=>{const r=await fetch('/sw.js',{cache:'reload'});return (await r.text()).includes('20261225j')} ");ok(probe,'legacy cached probe falsely reports J')
 await p.locator('#legacy-draft').fill('synthetic unsaved work');t=await p.evaluate('performance.timeOrigin');ctrl('phase=current&fault=slow-home&clear=1')
 await p.evaluate('async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();}')
 # Wait from UA activation events rather than unrealistically hammering the old SW.
 await asyncio.sleep(3);await wait(p,"async()=>{const r=await navigator.serviceWorker.getRegistration();return r?.active?.state==='activated'&&!r.installing&&!r.waiting}",secs=45)
 actual=await p.evaluate("async()=>{const x=await fetch('/sw.js',{cache:'reload'});return (await x.text()).match(/const VERSION = \"([^\"]+)\"/)?.[1]}")
 ok(actual==V,'ordinary UA version-qualified worker update obtains actual current bytes')
 ok(await p.evaluate('performance.timeOrigin')==t and await p.locator('#legacy-draft').input_value()=='synthetic unsaved work','legacy still-running memory/draft not forced to reload')
 await p.goto(O+'/tools',wait_until='domcontentloaded');await ready(p,V);await p.goto(O+'/',wait_until='commit');await home(p,V);ok(True,'first actual safe document navigation now current, no cache reset')
 await wait(p,"async()=>!!(await (await caches.open('iti-pwa-v'+window.PAGE_VER)).match('/index.html'))")
 ctrl('phase=current&fault=stale-home&clear=1');await p.reload(wait_until='commit');await home(p,V);ok(True,'actual upstream old J HTTP200 cannot replace verified current page')
 await c.set_offline(True);await p.reload(wait_until='commit');await home(p,V);ok(True,'visited trusted current shell remains current offline')
 ok(await p.evaluate("localStorage.getItem('ci-legacy-record')==='retained'&&localStorage.getItem('it_hub_theme')==='aurora'"),'local data and theme preserved without cache purge');ok(not errs,'legacy path no page errors '+str(errs));await c.close()
async def modern(b):
 ctrl('phase=previous&fault=&clear=1');c,errs=await context(b,media=True)
 editor=await page(c,'/tools/html-runner','#hr-grid');await editor.locator('#hr-file').set_input_files({'name':'ci-fixture.html','mimeType':'text/html','buffer':b'<p>unpublished synthetic draft</p>'});await wait(editor,"document.querySelector('#hr-html').value.includes('unpublished synthetic draft')")
 rec=await page(c,'/tools/screen-recorder?v='+P,'#sr-state');await rec.locator('#sr-countdown').uncheck();await rec.locator('#sr-system').uncheck();await rec.locator('#sr-mic').uncheck();await rec.bring_to_front();await rec.locator('#sr-start').click()
 # Wait for MediaRecorder.onstart from the synthetic canvas stream. A visible
 # permission prompt alone is not evidence that recording actually started.
 await expect(rec.locator('#sr-state')).to_have_text('● 正在录制', timeout=20000)
 t1=await editor.evaluate('performance.timeOrigin');t2=await rec.evaluate('performance.timeOrigin');ok(True,'prior exact public HTML and isolated recorder actually active')
 oldnet=await page(c,'/tools/network-toolbox','.ln-box')
 if await oldnet.locator('[data-mode=basic]').count():await oldnet.locator('[data-mode=basic]').click()
 if await oldnet.locator('[data-family="0"]').count():await oldnet.locator('[data-family="0"]').click()
 await oldnet.locator('[data-cat=logs]').click()
 await oldnet.locator('[data-addon=logs] textarea').fill('synthetic unpublished diagnostic private draft')
 tn=await oldnet.evaluate('performance.timeOrigin')
 idle=await page(c,'/tools','#hub-content');await ready(idle,P);await wait(idle,'()=>!!navigator.serviceWorker.controller');await idle.evaluate("localStorage.setItem('ci-modern-record','keep');localStorage.setItem('it_hub_theme','aurora')")
 await idle.bring_to_front();ctrl('phase=current&fault=&clear=1');await c.set_offline(True);await asyncio.sleep(.2);await c.set_offline(False)
 await wait(idle,"window.PAGE_VER==='"+V+"'",secs=95);await expect(idle.locator('#iti-update-panel strong')).to_have_text('更新成功',timeout=20000);ok(True,'real previous release automatically prepares/verifies/applies actual new release without clicks')
 ok(await editor.evaluate('performance.timeOrigin')==t1 and await editor.evaluate('window.PAGE_VER')==P and await editor.locator('#hr-html').input_value()=='<p>unpublished synthetic draft</p>','busy old editor draft stays unchanged')
 ok(await oldnet.evaluate('performance.timeOrigin')==tn and await oldnet.evaluate('window.PAGE_VER')==P and await oldnet.locator('[data-addon=logs] textarea').input_value()=='synthetic unpublished diagnostic private draft','busy old network diagnostic draft stays unchanged across another tab applying the new release')
 ok(await rec.evaluate('performance.timeOrigin')==t2 and await rec.locator('meta[name="iti-recorder-version"]').get_attribute('content')==P and '正在录制' in await rec.locator('#sr-state').inner_text(),'busy old isolated recorder stays recording');await rec.locator('#sr-stop').click();await expect(rec.locator('#sr-state')).to_have_text('录制完成');ok(True,'old isolated recorder still stops normally')
 await idle.goto(O+'/',wait_until='commit');await home(idle,V);await c.set_offline(True);await idle.reload(wait_until='commit');await home(idle,V);ok(await idle.evaluate("localStorage.getItem('ci-modern-record')==='keep'&&localStorage.getItem('it_hub_theme')==='aurora'"),'verified new version and local data survive offline refresh');ok(not errs,'modern path no page errors '+str(errs));await c.close()
async def native_slow_shell(b):
 ctrl('phase=current&fault=delay-light&clear=1');c,errs=await context(b);p=await page(c,'/','.hub-entry[href="/learn"]');await expect(p.locator('.hub-entry[href="/learn"]')).to_be_visible(timeout=5000);await expect(p.locator('.learn-updates-list .update-row')).to_have_count(3);await p.locator('#hub-search input').fill('synthetic native search');ok(await p.locator('#hub-search input').input_value()=='synthetic native search','native real homepage/search works before delayed CSS and fast');await no_heavy('delayed initial shell');await c.close()
 ctrl('phase=current&fault=delay-optional&clear=1');c,errs=await context(b);p=await page(c,'/','.hub-entry[href="/learn"]');await wait(p,'()=>window.__ITI_PUBLIC_LIGHT_SHELL__===true');await asyncio.sleep(10);await no_heavy('manager/lazy optional delay cannot trigger full app');await p.locator('.hub-nav a[data-nav=learn]').click();await p.locator('#learn-routes').wait_for(timeout=20000);ok(True,'actual learning remains usable with optional requests pending');await c.close()
 ctrl('phase=current&fault=bad-optional&clear=1');c,errs=await context(b);p=await page(c,'/','.hub-entry[href="/learn"]');await wait(p,'()=>window.__ITI_PUBLIC_LIGHT_SHELL__===true');await asyncio.sleep(7);ok(not await p.evaluate('!!window.__CI_BAD_OPTIONAL__'),'wrong tiny HTTP200 optional scripts not executed');await no_heavy('bad optional no full application');await c.close()
async def featured_home(b):
 """Same four native anchors before/after hydration and under all five palettes."""
 ids=['prompt-generator','network-toolbox','config-diff','html-runner']
 urls=['/tools/'+i for i in ids]
 ctrl('phase=current&fault=&clear=1')
 c,errs=await context(b);p=await page(c,'/','.featured-tools');await home(p,V)
 grid=p.locator('.featured-tools');cards=grid.locator(':scope>a')
 async def check_layout(p,w,count):
  await p.set_viewport_size({'width':w,'height':880})
  g=p.locator('.featured-tools')
  got=await g.locator(':scope>a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))')
  ok(got==urls,f'{w}px: four ordered real tool anchors')
  dims=await g.locator(':scope>a').evaluate_all("""els=>els.map(a=>{const b=a.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.height),a.scrollWidth-a.clientWidth]})""")
  ok(len(set(d[0] for d in dims))==count and len(set(d[2] for d in dims))<=2 and max(d[3] for d in dims)<=1,f'{w}px: {count} columns, equal-height cards, no overflow: {dims}')
 for w,cols in [(1280,2),(768,2),(390,2),(320,1)]: await check_layout(p,w,cols)
 await p.set_viewport_size({'width':1280,'height':900})
 for theme in ['light','dark','paper','aurora','contrast']:
  await p.locator('#theme-btn').click()
  await p.locator(f'[data-choice="{theme}"][role=menuitemradio]').first.click(timeout=3000)
  await expect(p.locator('html')).to_have_attribute('data-palette',theme)
  await expect(cards).to_have_count(4)
 ok(True,'four featured cards preserved in all five real theme choices')
 await p.locator('.hub-nav a[data-nav=learn]').click();await p.locator('#learn-routes').wait_for(timeout=20000)
 await p.locator('.hub-nav a[data-nav=portal]').click();await home(p,V);await check_layout(p,1280,2)
 await expect(grid.locator('.iti-origin-self')).to_have_count(3)
 await p.locator('.hub-nav [data-nav=tools]').click()
 await expect(p.locator('.tool-group [href="/tools/qingjian"] small')).to_have_text('1.6.1 公测下载')
 for key in ("video-ratio","screen-recorder"):
  await expect(p.locator('.tool-group [href="/tools/'+key+'"]')).to_be_visible()
 await p.locator('.hub-nav [data-nav=portal]').click();await home(p,V)
 for el in await grid.locator('[data-tool-debut]').all():
  ok(await el.evaluate("""e=>{let t=Date.parse(e.dataset.toolDebut+'T00:00:00+08:00');return !e.hidden===(Date.now()>=t&&Date.now()<t+7*864e5)}"""),'NEW follows actual introduction date')
 if os.getenv('ITI_FEATURE_SCREENSHOTS'):
  await p.locator('#theme-btn').click();await p.locator('[role=menuitemradio][data-choice=light]').click()
  folder=Path(os.environ['ITI_FEATURE_SCREENSHOTS']);folder.mkdir(exist_ok=True)
  await grid.screenshot(path=folder/'home-featured-desktop.png')
  await p.set_viewport_size({'width':390,'height':844});await grid.screenshot(path=folder/'home-featured-mobile.png')
 future=await c.new_page()
 await future.clock.set_fixed_time('2030-01-01T00:00:00Z');await future.goto(O+'/',wait_until='domcontentloaded');await home(future,V)
 await expect(future.locator('.featured-tools .tool-new:visible')).to_have_count(0)
 await future.close()
 rows=ctrl()['requests']; blocked=('/js/local-diff.js','/js/local-net.js','/css/local-diff.css','/css/local-net.css','/js/recorder-runtime.js','/js/video-ratio.js','/js/html-runner.js','/js/docs/local-net-pro-diag.js','/js/docs/local-net-pro-plan.js','/js/docs/local-net-pro-ref.js','/js/docs/local-net-pro-har.js')
 ok(not [r['path'] for r in rows if r['path'] in blocked],'homepage cards never preload the tool modules')
 ok(not errs,'no feature-card browser errors');await c.close()
 # Browsers with JS disabled still have four usable links and no misleading permanent NEW badge.
 nc=await b.new_context(java_script_enabled=False,viewport={'width':390,'height':844});np=await nc.new_page()
 await np.goto(O+'/',wait_until='domcontentloaded');await check_layout(np,390,2)
 await expect(np.locator('.featured-tools .tool-new:visible')).to_have_count(0)
 await nc.close()


async def tool_journeys(b):
 ctrl('phase=current&fault=&clear=1');c,errs=await context(b,media=True)
 p=await page(c,'/tools','.tools-by-task a')
 directory=p.locator('.tools-by-task a')
 ids={'timeline','log-redact','vram','capacity','cron','network-toolbox','config-diff','json','timestamp','base64','url','html-runner','prompt-generator','ai-selector','text','screen-recorder','video-ratio','qingjian','cleanaway','software','lenomusic'}
 paths=await directory.evaluate_all("a=>a.map(e=>e.pathname.split('/').pop())")
 ok(len(paths)==len(ids) and set(paths)==ids,'all tool destinations retained exactly once')
 await p.locator('.tools-by-task a[href="/tools/ai-selector"]').click()
 await p.locator('#ai-selector').wait_for()
 await p.get_by_role('button',name='制作 PPT').click()
 await p.get_by_label('仅离线运行').check()
 await expect(p.locator('#ais-results article')).to_have_count(0)
 await p.go_back();await directory.first.wait_for()
 for width in [360,390]:
  await p.set_viewport_size({'width':width,'height':820})
  ok(await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'directory fits '+str(width))
  s=p.get_by_role('searchbox',name='搜索工具')
  await s.fill('子网掩码');await p.locator('.tool-group a[href$="open=addr"]').click()
  await expect(p.locator('[data-section=addr]')).to_be_visible(timeout=20000)
  await p.go_back();await expect(s).to_have_value('子网掩码');await s.fill('')
 await p.locator('.tool-codecs [href="/tools/base64"]').click()
 await p.locator('#tool-input').fill('first draft')
 await p.locator('.codec-switch [href="/tools/url"]').click()
 await expect(p.locator('#tool-input')).to_have_value('')
 await p.locator('#tool-input').fill('other draft')
 await p.locator('.codec-switch [href="/tools/base64"]').click()
 await expect(p.locator('#tool-input')).to_have_value('first draft')
 await p.goto(O+'/tools/json');await p.locator('#tool-input').fill('{"a":1,\n}')
 await p.locator('#convert').click();await expect(p.locator('#tool-status')).to_contain_text('第 2 行')
 await p.locator('#tool-input').fill('{"a":1,"a":2}');await p.locator('#convert').click()
 await expect(p.locator('#tool-status')).to_contain_text('重复')
 await p.goto(O+'/tools/timestamp');await p.locator('#epoch').fill('1700000000000')
 await expect(p.locator('#unit-note')).to_contain_text('毫秒')
 utc=await p.locator('#utc-date').inner_text()
 await p.locator('#epoch').fill('1700000000');await expect(p.locator('#unit-note')).to_contain_text('按秒')
 ok('2023' in utc and utc==await p.locator('#utc-date').inner_text(),'seconds and milliseconds yield same instant')
 await p.goto(O+'/tools/video-ratio');await p.locator('[data-ratio="16:10"]').click()
 await expect(p.locator('#vr-canvas')).to_have_attribute('width','1728')
 await expect(p.locator('#vr-canvas')).to_have_attribute('height','1080')
 await p.locator('#vr-pin').click();await p.reload()
 await expect(p.locator('[data-ratio="16:10"]')).to_have_attribute('aria-pressed','true',timeout=20000)
 await p.locator('#vr-pin').click()
 await p.goto(O+'/tools/software')
 await expect(p.locator('#software-list h2')).to_have_text(['音乐与音频','电脑与系统'])
 await p.locator('#software-list a[href="/tools/lenomusic"]').click()
 await expect(p.locator('#lm-files .lm-file a')).to_have_count(4)
 await expect(p.locator('#lm-files')).to_contain_text('v0.2.15.1-mac.1')
 await expect(p.locator('#lm-files .lm-file a').first).to_have_attribute('href','https://github.com/cheng8214/LenoMusic/releases/download/v0.2.16/LenoMusic.exe')
 await p.locator('#lm-verify summary').click()
 await expect(p.locator('#lm-verify code')).to_have_count(4)
 await p.goto(O+'/tools/cleanaway');await p.locator('#ca-portable').wait_for()
 await expect(p.locator('#ca-setup')).to_have_attribute('download','CleanAway-0.5.0-Setup-x64.msi')
 await expect(p.locator('#ca-safety')).to_contain_text('未签名')
 await p.locator('#ca-verify summary').click()
 await expect(p.locator('#ca-verify code')).to_have_count(3)
 ok(not any(r['path'].endswith(('.zip','.msi')) for r in ctrl()['requests']),'no utility downloads before a user click')
 for i,(button,package) in enumerate([('#ca-portable','Portable-x64.zip'),('#ca-setup','Setup-x64.msi')]):
  name='CleanAway-0.5.0-'+package
  async with p.expect_download(timeout=20000) as event:
   await p.locator(button).click()
  download=await event.value
  digest=hashlib.sha256((await download.path()).read_bytes()).hexdigest()
  published=await p.locator('#ca-verify code').nth(i).inner_text()
  ok(download.suggested_filename==name and digest==published.lower()==hashlib.sha256((ROOT/'assets/hub/cleanaway-0.5.0'/name).read_bytes()).hexdigest(),'CleanAway actual download and SHA-256 '+name)
 await p.goto(O+'/tools/qingjian');await p.locator('#qj-copy-link').wait_for()
 await expect(p.locator('#qj-guide .hub-screen')).to_be_hidden()
 await p.locator('#qj-guide>summary').click();await expect(p.locator('#qj-guide .hub-screen')).to_be_visible()
 await p.goto(O+'/tools/html-runner');await p.locator('.hr-files summary').click()
 await expect(p.locator('#hr-import')).to_be_visible()
 await p.goto(O+'/tools/screen-recorder');await p.locator('#sr-region').wait_for()
 await expect(p.locator('#sr-fps')).to_be_hidden();await p.locator('.sr-advanced>summary').click()
 await expect(p.locator('#sr-fps')).to_be_visible()
 ok(not errs,'mobile tool journeys, settings and ratio preference without exceptions '+str(errs)[:250])
 await c.close()

async def interview_navigation(b):
 ctrl('phase=current&fault=&clear=1')
 c,errs=await context(b)
 try:
  p=await page(c,'/interview','#today-set .daily-row')
  rows=p.locator('#today-set .daily-row')
  async def check_return(hrefs):
   await expect(p.locator('#today-set')).to_be_focused(timeout=15000)
   await expect(p.locator('#today-set')).to_be_in_viewport(timeout=10000)
   assert urlsplit(p.url).path=='/interview' and 'to=today-set' not in p.url
   assert await rows.evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))')==hrefs
  for w,h in [(1280,900),(360,800)]:
   await p.set_viewport_size(dict(width=w,height=h))
   await expect(rows).to_have_count(5,timeout=20000)
   hrefs=await rows.evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))')
   await rows.first.click()
   await expect(p.locator('#daily-index')).to_contain_text('1/5',timeout=15000)
   await p.locator('#next-btn').click()
   await expect(p.locator('#daily-index')).to_contain_text('2/5',timeout=15000)
   await p.locator('#daily-index').click()
   await check_return(hrefs)
   await rows.last.click()
   await expect(p.locator('#daily-index')).to_contain_text('5/5',timeout=15000)
   next_buttons=p.locator('.qd-pager .js-next')
   await expect(next_buttons).to_have_text(['返回今日题单','返回今日题单'])
   await next_buttons.nth(int(w==360)).click()
   await check_return(hrefs)
   ok(True,'interview '+str(w)+'px: both return paths keep the list and focus')
  await p.locator('.prep-links a[href="/questions?lab=1"]').click()
  await p.locator('.bank-row[href*="?lab=1"]').first.wait_for(timeout=20000)
  await expect(p.locator('[data-mode="1"]')).to_have_attribute('aria-pressed','true')
  await p.goto(O+'/question/20?lab=code',wait_until='domcontentloaded')
  await p.locator('#bank-exercise .bp pre').wait_for(timeout=25000)
  more=p.locator('[data-practice-list]')
  await expect(more).to_have_attribute('href','/questions?lab=code')
  await p.locator('[data-practice="1"]').click()
  await p.locator('#bank-exercise .cw-fields').wait_for(timeout=20000)
  await expect(more).to_have_attribute('href','/questions?lab=1')
  await p.locator('[data-practice="case"]').click()
  await expect(p.locator('.bp:visible .bp-line')).to_have_count(2,timeout=20000)
  await expect(more).to_have_attribute('href','/questions?lab=case')
  await more.click()
  await p.locator('.bank-row[href*="?lab=case"]').first.wait_for(timeout=20000)
  ok(True,'interactive, code and case exercises lead back to their own bank')
  await p.goto(O+'/question/789',wait_until='domcontentloaded')
  cats=p.locator('.breadcrumb a[href^="/category?cat="]')
  await expect(cats).to_have_count(3,timeout=25000)
  links=await cats.evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))')
  assert len(set(links))==3 and all(re.fullmatch(r'/category[?]cat=[1-9][0-9]*',s) for s in links)
  name=await cats.nth(1).inner_text()
  await cats.nth(1).click()
  await expect(p.locator('.cat-layout .section-head h2')).to_have_text(name,timeout=15000)
  ok(not errs,'distinct ancestor categories, parent list, no errors '+str(errs)[:250])
 finally:
  await c.close()

async def learning_journeys(b):
 ctrl('phase=current&fault=&clear=1')
 c,errors=await context(b)
 try:
  p=await page(c,'/','#hub-search')
  await p.set_viewport_size(dict(width=360,height=800))
  await wait(p,"typeof document.querySelector('#hub-search')?.onsubmit==='function'")
  field=p.locator('#hub-search input')
  for term,url in [('网站访问不了','/tools/network-toolbox?open=guide'),('443端口不通','/tools/network-toolbox?open=proDiag&kind=port&port=443'),('DNS解析失败','/tools/network-toolbox?open=logs'),('Nginx 502','/learn?section=workshop&item=nginx'),('Pod Pending','/learn?section=workshop&item=pod'),('动手实验','/questions?lab=1'),('云运维面试实录','/practice/interviews'),('显存不足','/learn?section=workshop&item=gpu')]:
   await field.fill(term)
   await expect(p.locator('#hub-results a').first).to_have_attribute("href",url,timeout=10000)
  await p.locator('#hub-results a').first.click()
  await p.locator('[data-pick]').first.wait_for(timeout=20000)
  assert '显存不足' in await p.locator("#journey").inner_text()
  assert '显存不足' not in (await p.evaluate("localStorage.getItem('iti_chosen_topics_v1')") or '')
  for i,term in enumerate(['对照并发','限制同时','符合，可以']):
   await p.locator('[data-pick]').filter(has_text=term).click()
   await p.locator('[data-act=next]').click()
   if i==0:await p.reload(wait_until='domcontentloaded')
  async with p.expect_download() as dl:await p.locator('[data-act=export]').click()
  assert '显存不足' in (await (await dl.value).path()).read_text(encoding='utf8')
  await p.goto(O+'/learn?section=projects&item=rag',wait_until='domcontentloaded')
  for i in [0,1]:await p.locator('[data-act=run'+str(i)+']').click()
  await expect(p.locator('[data-count]')).to_contain_text('验收通过')
  assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  await p.goto(O+'/learn?section=sprint',wait_until='domcontentloaded')
  await p.locator('[data-duration="7"]').click()
  await p.locator('[data-task="0"]').click()
  await p.reload(wait_until='domcontentloaded')
  await expect(p.locator('[data-task="0"]')).to_be_checked(timeout=20000)
  await p.goto(O+'/learn?section=report',wait_until='domcontentloaded')
  await expect(p.locator('#journey')).to_contain_text('1 / 15',timeout=20000)
  await expect(p.locator('#journey')).to_contain_text('1 / 6')
  await p.goto(O+'/tools/network-toolbox?open=guide',wait_until='domcontentloaded')
  await p.locator('button[data-walk=slow]').click()
  await expect(p.locator('[data-addon-result=guide]')).to_contain_text('怎么确认恢复')
  await p.goto(O+'/learn?role=devops',wait_until='domcontentloaded')
  await p.locator('#set-focus').click()
  await p.goto(O+'/interview',wait_until='domcontentloaded')
  await expect(p.locator('#today-set [data-daily-route]')).to_contain_text('DevOps',timeout=40000)
  await p.locator('#today-set .daily-row').first.click()
  await wait(p,"!!JSON.parse(localStorage.getItem('last_question')||'{}').daily")
  await p.goto(O+'/',wait_until='domcontentloaded')
  await expect(p.locator('#learn-resume')).to_have_attribute('href',re.compile(r'/question/[0-9]+[?]daily='),timeout=30000)
  await p.goto(O+'/question/1',wait_until='domcontentloaded')
  await p.locator('#focus-practice summary').first.click(timeout=40000)
  await p.locator('#oral-practice [data-act=short]').click()
  await expect(p.locator('#oral-practice [data-clock]')).to_contain_text('剩余')
  await expect(p.locator('#detail-answer')).to_contain_text('equals',timeout=30000)
  await p.locator('#oral-practice textarea').fill('do-not-export-draft')
  await p.locator('#oral-practice [data-act=check]').click()
  await expect(p.locator('[data-oral-card]')).to_contain_text('HashSet',timeout=20000)
  await p.locator('#oral-practice fieldset input').first.check()
  await expect(p.locator('[data-covered]')).to_contain_text('1 / 3')
  await p.locator('#oral-practice [data-act=again]').click()
  await p.locator('#oral-practice [data-act=grade]').click()
  await expect(p.locator('#weak-btn')).to_have_attribute('aria-pressed','true')
  await p.goto(O+'/questions?quality=oral',wait_until='domcontentloaded')
  await expect(p.locator('#q-count')).to_have_text('50',timeout=40000)
  ok(True,'oral examples, coverage checks and explicit review opt-in')
  await p.goto(O+'/question/2332?lab=1',wait_until='domcontentloaded')
  lab=p.locator('#bank-workbench')
  await expect(lab.locator('select')).to_have_count(3,timeout=40000)
  for i in range(3):await lab.locator('select').nth(i).select_option('1')
  await lab.locator('.cw-run').click()
  await expect(lab.locator('.cw-status')).to_have_text('目标达成')
  await expect(lab.locator('.cw-output')).to_contain_text('缺行测试 拒答')
  ok(True,'RAG checks both production value and missing evidence')
  await p.goto(O+'/learn?section=report',wait_until='domcontentloaded')
  async with p.expect_download() as dl:await p.locator('[data-act=export-progress]').click()
  data=(await (await dl.value).path()).read_bytes()
  exported=json.loads(data)
  assert exported['goal']=='devops' and exported['practice']['oral-1']['review'] and exported['practice']['case-gpu']['complete']
  assert b'do-not-export-draft' not in data and b'acc_user' not in data and b'token' not in data
  other,other_errors=await context(b)
  try:
   d=await page(other,'/learn?section=report','[data-act=import-progress]')
   await d.evaluate('''localStorage.setItem("iti_drills_v1",JSON.stringify({"oral-2":{at:1,review:false}}))''')
   initial=await d.evaluate('localStorage.getItem("iti_drills_v1")')
   async def pick(content):
    await d.locator('[data-progress-file] input[type=file]').set_input_files(dict(name='trace.json',mimeType='application/json',buffer=content))
   await pick(json.dumps(dict(exported,token='reject')).encode())
   await expect(d.locator('[data-notice]')).to_contain_text('文件无效')
   await pick(data)
   await d.locator('[data-act=cancel]').click()
   assert await d.evaluate('localStorage.getItem("iti_drills_v1")')==initial
   for i in range(2):
    await pick(data)
    await expect(d.locator('[data-preview]')).to_contain_text('合并预览')
    if i==0:await d.locator('[data-use-goal]').check()
    await d.locator('[data-act=apply]').click()
    await expect(d.locator('[data-notice]')).to_contain_text('已合并到本机')
    assert await d.evaluate('JSON.parse(localStorage.getItem("iti_drills_v1"))')==dict(exported['practice'],**json.loads(initial))
   await d.reload(wait_until='domcontentloaded')
   await expect(d.locator('#journey')).to_contain_text('1 / 15',timeout=20000)
   assert await d.evaluate('JSON.parse(localStorage.getItem("iti_focus_v1")).id')=='devops'
   ok(not other_errors,'two device backup rejects unknown data, cancels, merges twice and persists '+str(other_errors[:2]))
  finally:await other.close()
  await p.goto(O+'/?view=study',wait_until='domcontentloaded')
  await expect(p.locator('#goal-evidence')).to_contain_text('DevOps',timeout=40000)
  ok(not errors,'mobile search, case, export, AI samples, sprint, network, goal, resume, timed practice and review '+str(errors[:2]))
 finally:
  await c.close()

async def tool_start_retry(b):
 # A failed fast bundle must not make tools depend on the interview database.
 for manual in (False,True):
  ctrl('phase=current&fault=&clear=1')
  c,errs=await context(b)
  try:
   attempts=[]
   async def interrupt(r):
    attempts.append(r.request.url)
    if len(attempts)==1:
     if manual:
      await r.fulfill(status=200,content_type='application/javascript',body='window.__badToolScript=true')
     else:
      await r.abort('failed')
    else:
     await r.continue_()
   await c.route(O+'/js/bundle/bundle-fast.js*',interrupt)
   p=await page(c,'/tools?kit=career' if manual else '/tools')
   if manual:
    await p.get_by_role('button',name='重新加载',exact=True).click(timeout=5000)
    await p.locator('#kit-try').click(timeout=10000)
    assert '模拟追问' in await p.locator('#kit-output').input_value()
   else:
    await expect(p.locator('.tool-start a')).to_have_count(4,timeout=9500)
   assert len(attempts)==2 and 'h='+M['assets']['/js/bundle/bundle-fast.js']['sha256'] in attempts[1]
   assert not await p.evaluate('!!window.__badToolScript')
   assert not errs,errs[:2]
   await no_heavy('tool retry '+('invalid script / manual' if manual else 'interruption / automatic'))
  finally:await c.close()

async def kit_journeys(b):
 ctrl('phase=current&fault=&clear=1')
 c,errs=await context(b)
 try:
  destinations={
   '帮我改简历':'/tools/prompt-generator?open=resume','岗位要求怎么对照':'/tools/prompt-generator?open=fit',
   '项目经验怎么写':'/tools/prompt-generator?open=star','面试没过怎么复盘':'/tools/prompt-generator?open=review',
   '面试官会怎么追问':'/tools?kit=career','服务器空间不够了':'/tools/capacity',
   '日志里有手机号':'/tools/log-redact','美化SQL':'/tools?kit=dev&mode=sql','SQL排版':'/tools?kit=dev&mode=sql',
   '正则匹配':'/tools?kit=dev&mode=regex','YML转JSON':'/tools?kit=dev&mode=yaml','JSON 转 YAML':'/tools?kit=dev&mode=json',
   '录个操作视频':'/tools/screen-recorder','怎么录电脑屏幕':'/tools/screen-recorder','项目演示提纲':'/tools?kit=media'
  }
  p=await page(c,'/','#hub-search')
  await wait(p,"typeof document.querySelector('#hub-search')?.onsubmit==='function'")
  for term,url in destinations.items():
   await p.locator('#hub-search input').fill(term)
   await expect(p.locator('#hub-results a').first).to_have_attribute('href',url,timeout=5500)
  await p.locator('#hub-search input').fill('服务器空间不够了')
  await p.locator('#hub-search input').press('Enter')
  await p.wait_for_url(O+'/tools/capacity',timeout=12000)
  ok(True,'homepage first choices and Enter for server capacity')
  await p.close()
  p=await page(c,'/tools','.tool-start a')
  p.set_default_timeout(15000)
  for term,url in {**destinations,'C盘满':'/tools/qingjian','Nginx 502':'/tools/network-toolbox?open=proDiag&kind=http','查慢查询':'/tools/prompt-generator?open=slow-query','网站打不开':'/tools/network-toolbox?open=guide','录屏':'/tools/screen-recorder','横屏转竖屏':'/tools/video-ratio?open=9:16'}.items():
   await p.locator('.hub-find input').fill(term)
   await expect(p.locator('.tools-by-task a').first).to_have_attribute('href',url,timeout=4000)
   if term=='服务器空间不够了':assert not await p.locator('.tools-by-task a[href="/tools/qingjian"]').count()
  ok(True,'conversational tool searches, conversion direction and server vs PC')
  s=p.get_by_role("searchbox",name="搜索工具")
  terms='简历|简历优化|写简历|自我介绍|项目经历|项目经历梳理|面试复盘|模拟面试|面试题|岗位匹配|JD|薪资|谈薪|项目复盘|面试|根据简历提问|Redis|MySQL|慢 SQL|502|磁盘满|磁盘已满|服务器磁盘满|磁盘空间不足|C盘满|CPU 100%|DNS解析失败|端口不通|443|视频压缩|时间戳|JSON|格式化SQL|HAR|Excel|会议纪要|日志脱敏|网关超时'.split('|')
  for term in terms:
   await s.fill(term)
   a=p.locator('.tools-by-task a')
   assert await a.count(),term
   if term=='视频压缩':assert '暂不支持' in await a.first.inner_text()
  ok(True,'38 sample queries provide an entry or explain an unsupported operation')
  for w in [360,390,1366]:
   await p.set_viewport_size({'width':w,'height':844})
   await s.fill('')
   assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   for theme in ['light','dark','paper','aurora','contrast']:
    await p.evaluate('t=>ITITheme.set(t)',theme)
    for term,sel in [('', '.ti-quick button'),('502','.tool-other a')]:
     await s.fill(term)
     assert await p.locator(sel).evaluate_all("""els=>els.length>0&&els.every(el=>{
       const l=s=>{const a=s.match(/[\\d.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
       const c=getComputedStyle(el),a=l(c.color),b=l(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5})"""),(w,theme,term)
  ok(True,'directory fits phones and desktop, readable quick and practice links in five palettes')
  await p.evaluate('ITITheme.set("light")')
  await s.fill('模拟面试')
  assert await p.locator('.tools-by-task a').first.get_attribute('href')=='/mock'
  await s.press('Enter');await p.wait_for_url('**/mock');await p.get_by_role('button',name='开始模拟面试',exact=True).wait_for(timeout=40000)
  ok(True,'Enter starts real mock setup')
  await p.set_viewport_size({'width':390,'height':844})
  await p.goto(O+'/tools/prompt-generator?open=resume')
  await expect(p.locator('#pt-filled')).to_contain_text('待填 2')
  fields=p.locator('.pt-vars textarea,.pt-vars input')
  assert (await fields.first.bounding_box())['y']<844
  await fields.first.fill('合成简历，测试记录');await fields.last.fill('运维')
  assert '合成简历' in await p.locator('#pt-output').input_value()
  await p.locator('.pt-switch summary').click();await p.locator('#pt-search').fill('项目经历');await expect(p.locator('[data-pt-id=star]')).to_be_visible()
  ok(True,'direct resume opens at required fields, supports switching templates')
  for task,phrase in [('career','模拟追问'),('incident','恢复验证'),('media','录制前检查')]:
   await p.goto(O+'/tools');await p.locator('.tool-start a[href$="'+task+'"]').click();await p.locator('#kit-try').click()
   assert phrase in await p.locator('#kit-output').input_value()
   assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   await p.locator('#kit-output').fill('local-only-kit-draft')
   assert not await p.evaluate("JSON.stringify(localStorage).includes('local-only-kit-draft')")
   await p.reload();await expect(p.locator('#kit-output')).to_have_value('')
  ok(True,'local interview, incident and media worksheets, no automatic draft storage')
  for term,mode,phrase in [('格式化SQL','sql','\n'),('正则','regex','A1024'),('YAML','yaml','"ports"'),('JSON转YAML','json','enabled: true')]:
   await p.goto(O+'/tools');await s.fill(term);await s.press('Enter');await expect(p.locator('#kit-mode')).to_have_value(mode,timeout=18000)
   await p.locator('#kit-try').click()
   await p.wait_for_function("()=>document.querySelector('#kit-output').value||!document.querySelector('#kit-box form button').disabled")
   result=await p.locator('#kit-output').input_value()
   assert phrase in result,(term,result,await p.locator('#kit-note').inner_text())
  ok(True,'worker isolation and real SQL, regex, YAML, JSON examples')
  ok(not errs,'no tool journey script errors '+str(errs[:2]))
 finally:await c.close()



async def main():
 proc=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env=os.environ.copy())
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b'CI_QA_READY' in line,line.decode()[:250]
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or None,headless=True,args=['--no-sandbox','--disable-background-networking','--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
   try:await kit_journeys(b);await tool_start_retry(b);await learning_journeys(b);await interview_navigation(b);await tool_journeys(b);await featured_home(b);await prompt_generator(b);await native_slow_shell(b);await cold_and_routes(b);await legacy_j(b);await modern(b)
   finally:await b.close()
  print('CI_BROWSER_GATE_PASS',N,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
# The advanced local network suite is deliberately isolated from the whole-site
# fixture and makes no external probes or account requests.
import sys
# Replay two independent synthetic devices on every production deployment.
subprocess.run([sys.executable,"tools/practice-sync-browser.py"],cwd=ROOT,check=True,env=os.environ.copy())
subprocess.run([sys.executable,"tools/network-pro-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4578"})
subprocess.run([sys.executable,"tools/navigation-recovery-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4579"})
subprocess.run([sys.executable,"tools/navigation-recovery-roundtrip.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4580"})
subprocess.run([sys.executable,"tools/edge-transform-recovery-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4581"})

# AI learning center and labs are optional, first-party and tested in isolation.
subprocess.run([sys.executable,"tools/ai-center-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4582"})

# Reviewed public question cache safety, using synthetic old data only.
subprocess.run([sys.executable,"tools/question-quality-fence-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4586"})
# All reviewed questions / new proof laziness and exact K predecessor, with portable invented prior answer.
subprocess.run([sys.executable,"tools/question-quality-l-upgrade-browser.py"],cwd=ROOT,check=True,env={**os.environ,"ITI_CI_PORT":"4596"})
