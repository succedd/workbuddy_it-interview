"""No account data, screen, microphone, or remote requests. Real production build, real Chromium.
Optionally supply the previous release checkout (with dist) to compare under the same fixture."""
import argparse, asyncio, json, os, re, shutil, subprocess, time
from pathlib import Path
from playwright.async_api import async_playwright
HERE=Path(__file__).resolve().parents[1]
CARD='a.hub-tool[href="/tools/screen-recorder"]'
INIT="""window.__captureCalls=0; if(navigator.mediaDevices){ for(const name of ['getUserMedia','getDisplayMedia']){
  Object.defineProperty(navigator.mediaDevices,name,{configurable:true,value:()=>{window.__captureCalls++;throw Error('QA: do not capture')}});}}"""
def server(root,port,delay):
    text=(HERE/'tools/screen-recorder-upgrade-qa-server.mjs').read_text().replace('path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..")','process.env.QA_SITE_ROOT').replace('path.join(ROOT,"cloudflare/pages/_worker.js")','path.join(assetRoot,"_worker.js")')
    s='  if(req.url.startsWith("/tools/screen-recorder")&&req.url.includes("slow=1"))'
    text=text.replace(s,'''  if(/^\\/(?:tools\\/screen-recorder|(?:css|js)\\/recorder-runtime)/.test(req.url))await new Promise(r=>setTimeout(r,Number(process.env.QA_RECORDER_LATENCY)));
'''+s)
    proc=subprocess.Popen(['node','--input-type=module','-e',text],env={**os.environ,'QA_SITE_ROOT':str(root),'ITI_QA_PORT':str(port),'ITI_QA_DIST':'1','QA_RECORDER_LATENCY':str(delay)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    assert proc.stdout.readline().strip()=='QA_READY'
    return proc

async def poll(p,expression):
    for _ in range(300):
        if await p.evaluate(expression):return
        await asyncio.sleep(.05)
    raise AssertionError(expression)

async def run(browser,root,port,expected,delay):
    proc=server(root,port,delay); origin='http://127.0.0.1:'+str(port)
    version=re.search(r'iti-recorder-version" content="(\d{8}[a-z])"',(root/'dist/screen-recorder.html').read_text())[1]
    results={}
    try:
      # HTTP-cache performance requires an actual cache; Playwright routing disables Chromium's HTTP cache.
      for case in ['directory','intent','fresh','economy','compare-html','home-quiet']:
        c=await browser.new_context(service_workers='block',viewport={'width':1440,'height':1080})
        await c.add_init_script(INIT)
        if case=='economy': await c.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true}})")
        p=await c.new_page();p.set_default_timeout(15000)
        path='/' if case in ['home-quiet','intent'] else '/tools'
        await p.goto(origin+path,wait_until='domcontentloaded')
        await p.locator(CARD).first.wait_for()
        if case=='intent':await p.locator(CARD).first.hover()
        if case!='fresh':await p.wait_for_timeout(delay+1400)
        pre=await p.evaluate("""performance.getEntriesByType('resource').filter(r=>/\\/(tools\\/screen-recorder|(?:js|css)\\/recorder-runtime)/.test(r.name)).map(r=>[r.name.split('/').pop(),r.transferSize])""")
        if case in ['economy','home-quiet']:
          assert not pre,(case,pre)
          results[case]={'autoRequests':len(pre)};await c.close();continue
        if case=='compare-html':
          await poll(p,'!!window.__ITI_APP_NAV_READY__')
          t=time.perf_counter();await p.locator('a.hub-tool[href="/tools/html-runner"]').first.press('Enter')
          await p.get_by_role('heading',name='HTML 在线运行').wait_for();results[case]={'uiMs':round((time.perf_counter()-t)*1000)};await c.close();continue
        if expected and case in ('directory','intent'):assert len(pre)==3,(case,pre)
        if not expected and case=='directory': assert len(pre)==0,(case,pre)
        t=time.perf_counter();await p.locator(CARD).first.press('Enter')
        await poll(p,"document.getElementById('sr-format')?.options?.length>1")
        ms=round((time.perf_counter()-t)*1000)
        sizes=await p.evaluate("""[performance.getEntriesByType('navigation')[0],...performance.getEntriesByType('resource').filter(r=>r.name.includes('recorder-runtime'))].map(r=>({name:r.name.split('/').pop(),wire:r.transferSize,ttfb:Math.round(r.responseStart-r.startTime)}))""")
        assert len(sizes)==3 and await p.evaluate("document.featurePolicy.allowsFeature('display-capture')&&!document.featurePolicy.allowsFeature('camera')&&window.__captureCalls===0")
        results[case]={'clickToReadyMs':ms,'beforeClick':len(pre),'network':sizes}
        if expected and case in ('directory','intent'): assert all(x['wire']==0 for x in sizes) and sizes[0]['ttfb']<delay,(case,ms,sizes)
        if case in ('fresh','directory'):
          await p.get_by_role('link',name='返回全部工具').click();await p.locator(CARD).first.wait_for();
          t=time.perf_counter();await p.locator(CARD).first.press('Enter');await poll(p,"document.getElementById('sr-format')?.options?.length>1")
          second=round((time.perf_counter()-t)*1000);results[case]['repeatMs']=second
          if expected: assert await p.evaluate("performance.getEntriesByType('navigation')[0].transferSize===0"),(case,second)
        await c.close()
      # Public doc only, keep old bookmark and reset URLs revalidated.
      bare=await browser.new_context();req=bare.request
      for suffix,fresh in [('',False),('?v='+version,True),('?v=20000101a',False),('?v='+version+'&resetCache=1',False)]:
        resp=await req.get(origin+'/tools/screen-recorder'+suffix)
        assert resp.status==200 and "connect-src 'none'" in resp.headers['content-security-policy']
        assert resp.headers['cache-control']==('private, max-age=300, must-revalidate' if expected and fresh else 'no-cache')
      await bare.close();return results
    finally:proc.terminate();proc.wait()

async def main():
    a=argparse.ArgumentParser();a.add_argument('--previous',type=Path);a.add_argument('--delay-ms',type=int,default=450);args=a.parse_args()
    async with async_playwright() as pw:
      browser=await pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or shutil.which('chromium'),args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
      for label,root,port,expected in ([('previous',args.previous.resolve(),int(os.getenv('ITI_PERF_PORT','4497'))-1,False)] if args.previous else [])+[('candidate',HERE,int(os.getenv('ITI_PERF_PORT','4497')),True)]:
        data=await run(browser,root,port,expected,args.delay_ms);print(label,json.dumps(data,ensure_ascii=False),flush=True)
      await browser.close()
if __name__=='__main__':asyncio.run(main())
