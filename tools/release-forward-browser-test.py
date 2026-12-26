"""Actual formal E->F versions, isolated Chrome profile. No account or real user data."""
import asyncio,json,subprocess,urllib.request,os,tempfile
from pathlib import Path
from playwright.async_api import async_playwright,expect
ROOT=Path(__file__).resolve().parents[1];O='http://127.0.0.1:4523'; D='20261226e'; E='20261226f'
OUT=Path(os.getenv('ITI_RECENT_OUT',tempfile.mkdtemp(prefix='iti-recent-')));OUT.mkdir(parents=True,exist_ok=True)
count=0;TITLE='旧缓存兼容与版本防回退'; OLD='首屏提速与版本显示修复'
def ctrl(s):return json.load(urllib.request.urlopen(O+'/__qa_control?'+s))
def ok(v,desc):
 global count;assert v,desc;count+=1;print('PASS',desc,flush=True)
async def wait(p,expr,arg=None,secs=60):
 end=asyncio.get_running_loop().time()+secs
 while asyncio.get_running_loop().time()<end:
  try:
   if await p.evaluate(expr,arg):return
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def ready(p,v):await wait(p,'v=>window.PAGE_VER===v&&!!window.__ITI_APP_NAV_READY__&&!!document.querySelector("#iti-version-button")',v)
async def marker(p):return await p.evaluate("async()=> (await (await (await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2'))?.json())?.version||null")
async def marker_wait(p,v):
 end=asyncio.get_running_loop().time()+80
 while asyncio.get_running_loop().time()<end:
  try:
   if await marker(p)==v:return
  except Exception:pass
  await asyncio.sleep(.2)
 raise AssertionError('version pointer did not become '+v+' actual '+str(await marker(p)))
async def recent(p,v,title):
 await expect(p.locator('.learn-updates-list .update-title b').first).to_have_text(title,timeout=35000)
 await expect(p.locator('#iti-version-button')).to_contain_text(v,timeout=45000)
 return await p.evaluate("v=>window.PAGE_VER===v&&window.ITI_RELEASE.version===v&&document.querySelector('#iti-version-button').textContent.includes(v)&&document.querySelectorAll('.learn-updates-list .update-row').length===3&&document.querySelectorAll('.learn-updates-list .update-new').length===1",v)
async def seed(p,v):
 await p.evaluate('''async v=>{const m=await (await fetch('/release-manifest.json',{cache:'no-store'})).json();if(m.version!==v)throw Error('wrong fixture');const doc=await fetch('/?iti_prepare='+m.version,{cache:'no-store'});const buf=await doc.clone().arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==m.documents['/index.html'].sha256)throw Error('bad fixture');const stable=await caches.open('iti-pwa-v'+m.version);await stable.put('/index.html',doc.clone());await stable.put('/',doc.clone());for(const p of m.essentials){let r=await fetch(p+'?h='+m.assets[p].sha256);await (await caches.open('iti-content-v1')).put(p+'?h='+m.assets[p].sha256,r.clone());}const a=await caches.open('iti-applied-shell-v2');await a.put('/__iti_applied_release_v2',new Response(JSON.stringify({version:m.version,entry:m.documents['/index.html']}),{headers:{'content-type':'application/json'}}));localStorage.setItem('qa-version-user','untouched');localStorage.setItem('it_hub_theme','aurora')}''',v)
async def ctx(b):
 c=await b.new_context(viewport={'width':1300,'height':900});p=await c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));return c,p,errors
async def reload(p,v):
 t=await p.evaluate('performance.timeOrigin');await p.reload(wait_until='commit',timeout=25000);await ready(p,v);ok(await p.evaluate('t=>performance.timeOrigin!==t',t),'真实重新加载文档 '+v)
async def clicknav(p,name):await p.locator('.hub-nav a[data-nav="'+name+'"]').click();await wait(p,'v=>document.body.dataset.page===v||v==="interview"&&document.body.dataset.page==="home"',name,35)
async def main():
 proc=subprocess.Popen(['node','tools/release-forward-qa-server.mjs'],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b'QA_READY' in proc.stdout.readline();ctrl('generation=d&fault=&clear=1')
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
   c,p,err=await ctx(b);await p.goto(O+'/',wait_until='domcontentloaded');await ready(p,D);await wait(p,'!!navigator.serviceWorker.controller');await seed(p,D);ok(await recent(p,D,OLD),'实测旧E首页与已提交E指针')
   other=await c.new_page();await other.goto(O+'/tools',wait_until='domcontentloaded');await ready(other,D)
   ctrl('generation=e&fault=&clear=1');await p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())')
   d=await c.new_cdp_session(p);await d.send('Network.enable');await d.send('Network.setBypassServiceWorker',{'bypass':True});await p.reload(wait_until='commit');await ready(p,E);await d.send('Network.setBypassServiceWorker',{'bypass':False});await marker_wait(p,E)
   ok(await recent(p,E,TITLE),'强制联网打开F实际初始化后自动纠正旧E指针，无需点应用')
   ok(await marker(p)==E,'确认的新F持久指针已到位')
   ok(await p.evaluate('''async()=>{const m=await (await (await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2')).json();const doc=await (await caches.open('iti-pwa-v'+m.version)).match('/index.html'),b=await doc.clone().arrayBuffer();const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');const c=await caches.open('iti-content-v1');return h===m.entry.sha256&&b.byteLength===m.entry.bytes&&(await Promise.all(window.ITI_RELEASE.essentials.map(x=>c.match(window.itiAsset(x))))).every(Boolean)}'''),'F同版本HTML与完整离线关键资源校验后提交')
   ok(await other.evaluate('window.PAGE_VER')==D,'另一打开的旧任务页不被强制刷新')
   await p.locator('#iti-version-button').click();await expect(p.locator('#iti-update-panel strong')).to_have_text('已是最新版本');ok(TITLE in await p.locator('#iti-update-panel').inner_text(),'实际更新提示与F首页同一发布');await p.locator('#iti-update-panel').get_by_role('button',name='关闭').click();
   await p.locator('.learn-updates a[href="/updates"]').first.click();await expect(p.locator('.updates-entry h3').first).to_have_text(TITLE,timeout=35000);ok(await p.evaluate('window.PAGE_VER')==E,'完整F日志与首页同一发布')
   await clicknav(p,'portal');ok(await recent(p,E,TITLE),'完整日志返回首页不回退')
   for nav in ('learn','interview','tools'):
    await clicknav(p,nav);await clicknav(p,'portal');ok(await recent(p,E,TITLE),'首页/'+nav+'真实双向切换保持F')
   await wait(p,"!location.search.includes('iti_update')",secs=60);await c.set_offline(True)
   for i in range(2):await reload(p,E);ok(await recent(p,E,TITLE),'普通离线刷新首页最近更新保持F '+str(i+1))
   await c.set_offline(False);await reload(p,E);ok(await recent(p,E,TITLE),'恢复联网普通刷新仍F')
   ok(await p.evaluate("localStorage.getItem('qa-version-user')==='untouched'&&localStorage.getItem('it_hub_theme')==='aurora'"),'用户本机学习/主题存储保持')
   await p.screenshot(path=str(OUT/'stable-home.png'));ok(not err,'无页面脚本异常 '+str(err));await c.close()
   # Unmodified real production E automatically applies the exact actual F candidate.
   ctrl('generation=d&fault=&clear=1');c,p,err=await ctx(b);await p.goto(O+'/tools',wait_until='domcontentloaded');await ready(p,D);await wait(p,'!!navigator.serviceWorker.controller');await seed(p,D)
   ctrl('generation=e&fault=&clear=1');await marker_wait(p,E);await ready(p,E);ok(True,'正式E至正式F：未点任何更新按钮，空闲工具目录自动真实启用F');ok(await p.evaluate("localStorage.getItem('qa-version-user')==='untouched'"),'自动升级保留本机记录')
   await expect(p.locator('#iti-update-panel strong')).to_have_text('更新成功',timeout=2500);await p.screenshot(path=str(OUT/'automatic-success.png'));await expect(p.locator('#iti-update-panel')).to_have_count(0,timeout=13000);ok(True,'新版真实启用后一次短成功提示自动关闭')
   await p.goto(O+'/',wait_until='commit');await ready(p,E);ok(await recent(p,E,TITLE),'自动升级后真正跨文档首页显示F')
   ok(not err,'真实自动更新无脚本异常 '+str(err));await c.close();await b.close();print('RELEASE_FORWARD_PASS',count,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
