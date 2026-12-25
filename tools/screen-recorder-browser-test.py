"""Real Chromium, real MediaRecorder, synthetic authorized screen/audio sources.
No Internet, external screen, user data, or microphone access.
Requires Python Playwright, Chromium, ffprobe, Node.js.
Run: ITI_QA_DIST=1 CHROMIUM_BIN=/path/to/chromium python tools/screen-recorder-browser-test.py
"""
import os, asyncio, json, shutil, subprocess, tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="http://127.0.0.1:4481"
OUTPUT=Path(os.getenv("ITI_QA_OUTPUT",tempfile.mkdtemp(prefix="iti-recorder-qa-")))
OUTPUT.mkdir(parents=True,exist_ok=True)
INIT=r'''
(()=>{
  // Test canvas produces changing content every frame. No actual desktop is selected.
  window.qa={display:0,mic:0,streams:[],mode:"normal",micMode:"normal",revoked:[],requests:[]};
  let q=window.qa;
  const audio=()=>{
    const ctx=new AudioContext(); const oscillator=ctx.createOscillator(), gain=ctx.createGain(),dest=ctx.createMediaStreamDestination();
    oscillator.frequency.value=440;gain.gain.value=.025;oscillator.connect(gain);gain.connect(dest);oscillator.start();ctx.resume();
    let t=dest.stream.getAudioTracks()[0],base=t.stop.bind(t);
    t.stop=()=>{base();try{oscillator.stop();if(ctx.state!=="closed")ctx.close().catch(()=>{})}catch(_){}};
    return t;
  };
  function makeScreen(options){
    const canvas=document.createElement("canvas");canvas.width=640;canvas.height=360;
    const ctx=canvas.getContext("2d");
    let frame=0;function draw(){
      frame++;ctx.fillStyle=frame%20<10?"#164e88":"#17634d";ctx.fillRect(0,0,640,360);
      ctx.fillStyle="#fff";ctx.font="30px sans-serif";ctx.fillText("AUTHORIZED QA FIXTURE",44,150);
      ctx.fillText(String(frame),44,200);
    }
    draw();let it=setInterval(draw,35);
    const stream=canvas.captureStream(30);
    let video=stream.getVideoTracks()[0],base=video.stop.bind(video);
    video.stop=()=>{clearInterval(it);base();};
    if(options.audio&&q.mode!=="silent")stream.addTrack(audio());
    q.streams.push(stream);
    return stream;
  }
  Object.defineProperty(navigator.mediaDevices,"getDisplayMedia",{configurable:true,value:async options=>{
    q.display++;q.requests.push(options);
    if(q.mode==="deny")throw new DOMException("fixture canceled","NotAllowedError");
    if(q.mode==="delay")await new Promise(r=>setTimeout(r,1000));
    return makeScreen(options);
  }});
  Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async()=>{
    q.mic++;
    if(q.micMode==="deny")throw new DOMException("fixture mic denied","NotAllowedError");
    let stream=new MediaStream([audio()]);q.streams.push(stream);return stream;
  }});
  const revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=url=>{q.revoked.push(url);revoke(url)};
})();
'''
passed=0
def check(ok,msg):
    global passed
    assert ok,msg
    passed+=1;print("PASS",msg,flush=True)

async def session(browser, init=INIT, **kw):
    ctx=await browser.new_context(locale="zh-CN",accept_downloads=True,**kw)
    if init:await ctx.add_init_script(init)
    page=await ctx.new_page();page.set_default_timeout(20000)
    urls=[];errors=[]
    page.on("request",lambda r:urls.append(r.url))
    page.on("pageerror",lambda e:errors.append(str(e)))
    # A local fixture can use normal browser APIs; no real account or external origin is contacted.
    await ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith(ORIGIN) or route.request.url.startswith(("data:","blob:","about:")) else route.abort())
    return ctx,page,urls,errors
async def poll(page, expr, timeout=20):
    deadline=asyncio.get_running_loop().time()+timeout
    while asyncio.get_running_loop().time()<deadline:
        if await page.evaluate(expr):return
        await asyncio.sleep(.12)
    raise AssertionError('Timed out: '+expr)
async def ready(page):
    await page.wait_for_selector("#sr-start")
    await expect(page.locator("#sr-state")).to_have_text("准备就绪")
async def record(page,duration=2.5):
    await page.locator("#sr-start").click()
    await expect(page.locator("#sr-state")).to_have_text("● 正在录制",timeout=10000)
    await page.wait_for_timeout(int(duration*1000))
    await page.locator("#sr-stop").click()
    await expect(page.locator("#sr-state")).to_have_text("录制完成")
async def download(page,name):
    async with page.expect_download() as info:
        await page.locator("#sr-download").click()
    dl=await info.value; f=OUTPUT/(name+Path(dl.suggested_filename).suffix);await dl.save_as(f)
    assert f.stat().st_size>500
    result=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(f)]))
    stream_types=[s["codec_type"] for s in result["streams"]]
    check("video" in stream_types,"native file is playable by ffprobe: "+f.name+" "+str(f.stat().st_size)+" bytes")
    return f,result,stream_types
async def test(browser):
    ctx,page,urls,errors=await session(browser,service_workers="block")
    await page.goto(ORIGIN+"/",wait_until="domcontentloaded")
    await page.locator('.hub-tool[href="/tools/screen-recorder"]').wait_for()
    check(not any("/js/screen-recorder.js" in u or "/css/screen-recorder.css" in u for u in urls),"home never loads recorder script or CSS")
    recent=page.locator(".learn-updates-list a").first
    check(await recent.get_attribute("href")=="/tools/screen-recorder","recent updates points to new tool")
    await page.goto(ORIGIN+"/tools",wait_until="domcontentloaded")
    await page.get_by_role("searchbox",name="搜索工具").fill("录屏")
    check(await page.locator('.hub-tool[href="/tools/screen-recorder"]').count()==1,"tool center search finds recording tool")
    check(not any("/js/screen-recorder.js" in u or "/css/screen-recorder.css" in u for u in urls),"tool directory keeps recording assets unloaded")
    recorder_requests_at=len(urls)
    await page.locator('.hub-tool[href="/tools/screen-recorder"]').click()
    await ready(page)
    check(page.url==ORIGIN+"/tools/screen-recorder","real entry navigates to standalone canonical page")
    check(await page.evaluate("qa.display===0&&qa.mic===0"),"page load does not ask recording permission")
    check(await page.evaluate("document.featurePolicy.allowsFeature('display-capture')&&document.featurePolicy.allowsFeature('microphone')&&!document.featurePolicy.allowsFeature('camera')"),"actual browser permissions policy limited to needed sources")
    # Real MediaRecorder with a synthetic mixed stream, plus pause/resume.
    await page.locator("#sr-mic").check()
    await page.locator("#sr-start").click()
    await expect(page.locator("#sr-state")).to_have_text("● 正在录制")
    await expect(page.locator("#sr-status")).to_contain_text("系统声 + 麦克风")
    await page.wait_for_timeout(1350)
    await page.locator("#sr-pause").click();await expect(page.locator("#sr-state")).to_have_text("已暂停")
    value=await page.locator("#sr-timer").inner_text();await page.wait_for_timeout(1250)
    check(await page.locator("#sr-timer").inner_text()==value,"pause freezes the active recording clock")
    await page.locator("#sr-resume").click();await expect(page.locator("#sr-state")).to_have_text("● 正在录制")
    await page.wait_for_timeout(1450);await page.locator("#sr-stop").click();await expect(page.locator("#sr-state")).to_have_text("录制完成")
    check(await page.evaluate("qa.streams.every(s=>s.getTracks().every(t=>t.readyState==='ended'))"),"stop releases all synthetic video and audio tracks")
    f,res,st=await download(page,"mixed")
    check("audio" in st,"mixed recording contains real encoded audio")
    check(f.suffix==".webm" or f.suffix==".mp4","file uses real container extension")
    check(await page.evaluate("document.querySelector('#sr-preview').src.startsWith('blob:')"),"local Blob preview")
    await page.locator("#sr-preview").evaluate("(v)=>v.play()")
    await poll(page,"document.querySelector('#sr-preview').currentTime>0.2")
    check(await page.locator("#sr-preview").evaluate("v=>v.error===null&&v.videoWidth===640"),"recording preview actually plays encoded frames")
    await page.locator("#sr-preview").evaluate("v=>v.pause()")
    # System capture unavailable and microphone denied, no false indicator.
    await page.evaluate("qa.mode='silent';qa.micMode='deny'")
    await record(page)
    check(await page.evaluate("qa.revoked.length")>0,"re-record revokes prior object URL")
    check("无声音" in await page.locator("#sr-status").inner_text(),"unavailable system/mic reported accurately")
    check("麦克风未获授权" in await page.locator("#sr-warnings").inner_text(),"mic denial explained")
    f,res,st=await download(page,"silent")
    check(st==["video"],"silent file has no phantom audio")
    # Native browser ending sharing triggers finalization, not silent discard.
    await page.evaluate("qa.mode='normal';qa.micMode='normal'")
    await page.locator("#sr-mic").uncheck();await page.locator("#sr-system").uncheck()
    await page.locator("#sr-start").click();await expect(page.locator("#sr-state")).to_have_text("● 正在录制")
    await page.wait_for_timeout(1400)
    await page.evaluate("qa.streams.at(-1).getVideoTracks()[0].dispatchEvent(new Event('ended'))")
    await expect(page.locator("#sr-state")).to_have_text("录制完成")
    check("已结束共享" in await page.locator("#sr-status").inner_text(),"native sharing stop auto-finalizes")
    await download(page,"share-ended")
    # Cancellation and late promise cleanup.
    await page.evaluate("qa.mode='deny'")
    await page.locator("#sr-start").click();await expect(page.locator("#sr-state")).to_have_text("准备就绪")
    check("共享已取消" in await page.locator("#sr-status").inner_text(),"screen cancellation returns to retryable idle")
    await page.evaluate("qa.mode='delay'")
    await page.locator("#sr-start").click();await expect(page.locator("#sr-state")).to_have_text("等待授权")
    await page.locator("#sr-cancel").click();await expect(page.locator("#sr-state")).to_have_text("准备就绪")
    await page.wait_for_timeout(1500)
    check(await page.evaluate("qa.streams.at(-1).getTracks().every(t=>t.readyState==='ended')"),"late capture after cancellation is immediately released")
    await page.evaluate("qa.mode='normal'")
    # MP4 native when browser advertises it (headless builds can differ).
    if await page.locator("#sr-format option[value=mp4]").count():
        await page.locator("#sr-format").select_option("mp4");await record(page)
        f,res,st=await download(page,"mp4")
        check(f.suffix==".mp4" and "mp4" in res["format"]["format_name"],"native MP4 verifies real container, no rename")
    else:
        check("不将 WebM" in await page.locator("#sr-format-note").inner_text(),"unsupported MP4 not offered or fabricated")
    # Beforeunload appears after a real click while recording, dismiss keeps active.
    await page.locator("#sr-format").select_option("auto")
    await page.locator("#sr-start").click();await expect(page.locator("#sr-state")).to_have_text("● 正在录制")
    warnings=[]
    async def reject(dialog):warnings.append(dialog.type);await dialog.dismiss()
    page.on("dialog",reject)
    await page.locator(".sr-nav nav a[href='/tools']").click(no_wait_after=True)
    await page.wait_for_timeout(600)
    check(page.url.endswith("/tools/screen-recorder") and "beforeunload" in warnings,"navigation warns and dismiss preserves active recording")
    await page.locator("#sr-stop").click();await expect(page.locator("#sr-state")).to_have_text("录制完成")
    await download(page,"leave-safe")
    # Initial navigation can overlap the old SPA's pending manifest. A separate
    # pristine recorder page below verifies its exact network request list.
    capture_requests=urls[next(i for i in range(recorder_requests_at,len(urls)) if urls[i].split("?")[0]==ORIGIN+"/tools/screen-recorder"):]
    permitted=("/tools/screen-recorder","/css/screen-recorder.css","/js/screen-recorder.js","/favicon.ico","/tools")
    check(all(u.startswith(("blob:","data:","about:")) or (u.startswith(ORIGIN) and urlparse(u).path in permitted) for u in capture_requests), "recorder requests only its own static page/assets: "+str(capture_requests)[:300])
    check(await page.evaluate("fetch('/qa-unexpected-network').then(()=>false,()=>true)"),"dedicated CSP blocks fetch/network")
    await page.screenshot(path=str(OUTPUT/"desktop.png"),full_page=True)
    check(not errors or all("serviceWorker" in e for e in errors), "no unexpected page errors: "+str(errors)[:220])
    await ctx.close()
async def test_tail(browser):
    ctx,page,urls,errors=await session(browser,service_workers="block")
    await page.goto(ORIGIN+"/tools/screen-recorder");await ready(page)
    await page.screenshot(path=str(OUTPUT/"desktop-idle.png"),full_page=True)
    check(await page.evaluate("qa.display===0&&qa.mic===0"),"pristine recorder loads without permission prompts")
    await page.locator("#sr-system").uncheck()
    await record(page)
    await download(page,"privacy-local")
    from urllib.parse import urlparse
    allowed=("/tools/screen-recorder","/css/screen-recorder.css","/js/screen-recorder.js","/favicon.ico")
    check(all(u.startswith(("blob:","data:","about:")) or (u.startswith(ORIGIN) and urlparse(u).path in allowed) for u in urls),"pristine recorder exclusively requests own page, stylesheet, script")
    check(await page.evaluate("fetch('/qa-unexpected-network').then(()=>false,()=>true)"),"dedicated CSP blocks network fetch")
    check(not errors or all("serviceWorker" in e for e in errors),"no unexpected recording page errors: "+str(errors)[:120])
    await ctx.close()
    # Simulate mobile without screen-capture support and check responsive layout.
    mobile=INIT+"Object.defineProperty(navigator.mediaDevices,'getDisplayMedia',{value:undefined});"
    ctx,page,urls,errors=await session(browser,init=mobile,service_workers="block",viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    await page.goto(ORIGIN+"/tools/screen-recorder");await ready(page)
    check(await page.locator("#sr-start").is_disabled(),"unsupported mobile/browser disabled capture")
    check("系统录屏" in await page.locator("#sr-support").inner_text(),"unsupported page explains alternative")
    check(await page.evaluate("document.documentElement.scrollWidth<=390"),"mobile layout has no horizontal overflow")
    await page.screenshot(path=str(OUTPUT/"mobile.png"),full_page=True)
    await ctx.close()
    # PWA: allow SW and verify a visited recorder document is cached only after visit.
    ctx,page,urls,errors=await session(browser,service_workers="allow")
    await page.goto(ORIGIN+"/")
    await page.locator('.hub-tool[href="/tools/screen-recorder"]').wait_for()
    await poll(page,"navigator.serviceWorker.controller!==null",60)
    check(not any("/js/screen-recorder.js" in u for u in urls),"PWA install does not prefetch recorder")
    await page.goto(ORIGIN+"/tools/screen-recorder");await ready(page)
    await poll(page,"caches.open('iti-pwa-v20261225j').then(c=>c.match('/tools/screen-recorder')).then(Boolean)",15)
    await ctx.set_offline(True)
    await page.reload(wait_until="domcontentloaded");await ready(page)
    check("在线录屏" in await page.locator("h1").inner_text(),"visited PWA offline opens correct dedicated recorder page")
    check(await page.evaluate("document.featurePolicy.allowsFeature('display-capture')"),"offline cached isolated page retains capture permission")
    await ctx.close()
async def main():
    env=os.environ.copy();env["ITI_QA_PORT"]="4481"
    proc=subprocess.Popen(["node",str(ROOT/"tools/screen-recorder-qa-server.mjs")],cwd=ROOT,env=env,stdout=subprocess.PIPE,text=True)
    try:
        assert proc.stdout.readline().strip()=="QA_READY"
        async with async_playwright() as play:
            browser=await play.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or shutil.which("chromium"),args=["--no-sandbox","--disable-background-networking","--autoplay-policy=no-user-gesture-required"])
            try:
                if os.getenv("ITI_QA_TAIL_ONLY")!="1":await test(browser)
                await test_tail(browser)
            finally:await browser.close()
    finally:
        proc.terminate();proc.wait(timeout=10)
    print("SCREEN_RECORDER_QA_PASS",passed,"output:",OUTPUT,flush=True)
asyncio.run(main())
