"""Isolated real browser recording, with explicitly synthetic canvas and oscillator sources.
The file picker/handle is a fixture; no OS screen or file chooser is controlled."""
import os, asyncio, json, subprocess, shutil, tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="http://127.0.0.1:4481"
VERSION=json.loads((ROOT/"release-info.json").read_text())["version"]
OUT=Path(os.getenv("ITI_QA_OUTPUT",tempfile.mkdtemp(prefix="iti-recorder-upgrade-qa-")));OUT.mkdir(parents=True,exist_ok=True)
INIT=r'''
(()=>{
  const q=window.qa={display:0,mic:0,streams:[],mode:"normal",micMode:"normal",revoked:[],disk:{picks:0,chunks:[],writes:0,closed:false,aborted:false,bytes:0}};
  function tone(){
    const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain(),dest=ctx.createMediaStreamDestination();
    osc.frequency.value=440;gain.gain.value=.08;osc.connect(gain);gain.connect(dest);osc.start();ctx.resume().catch(()=>{});
    const t=dest.stream.getAudioTracks()[0],base=t.stop.bind(t);
    t.stop=()=>{if(t.readyState==="ended")return;base();try{osc.stop();if(ctx.state!=="closed")ctx.close().catch(()=>{})}catch(_){}};
    return t;
  }
  function screen(opts){
    const canvas=document.createElement("canvas");canvas.width=640;canvas.height=360;
    const ctx=canvas.getContext("2d");let frame=0;
    function draw(){frame++;ctx.fillStyle="#ff0000";ctx.fillRect(0,0,320,360);ctx.fillStyle="#00ff00";ctx.fillRect(320,0,320,360);ctx.fillStyle=frame%2?"#00ff00":"#00ef00";ctx.fillRect(420,100,100,50);}
    draw();const it=setInterval(draw,30),s=canvas.captureStream(30),t=s.getVideoTracks()[0],base=t.stop.bind(t);
    t.stop=()=>{clearInterval(it);base();};if(opts.audio&&q.mode!=="silent")s.addTrack(tone());q.streams.push(s);return s;
  }
  Object.defineProperty(navigator.mediaDevices,"getDisplayMedia",{configurable:true,value:async(opts)=>{
    q.display++;if(q.mode==="deny")throw new DOMException("fixture denied","NotAllowedError");
    if(q.mode==="delay")await new Promise(r=>setTimeout(r,800));return screen(opts);
  }});
  Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async()=>{
    q.mic++;if(q.micMode==="deny")throw new DOMException("fixture mic denied","NotAllowedError");
    const s=new MediaStream([tone()]);q.streams.push(s);return s;
  }});
  window.showSaveFilePicker=async opts=>{
    const d=q.disk;d.picks++;d.name=opts.suggestedName;
    d.chunks=[];d.bytes=0;d.writes=0;d.closed=false;d.aborted=false;
    return {name:d.name,createWritable:async()=>({
      write:async blob=>{if(d.fail)throw Error("fixture disk full");d.chunks.push(blob);d.bytes+=blob.size;d.writes++},
      close:async()=>{d.closed=true},abort:async()=>{d.aborted=true;d.chunks=[]}}),
      getFile:async()=>new File(d.chunks,d.name,{type:d.chunks[0]?.type||"video/webm"})
    };
  };
  const revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=u=>{q.revoked.push(u);revoke(u)};
})();
'''
passed=0
def ok(value,label):
    global passed
    assert value,label;passed+=1;print("PASS",label,flush=True)
async def session(browser,init=INIT,**kw):
    c=await browser.new_context(locale="zh-CN",accept_downloads=True,**kw)
    await c.add_init_script(init)
    p=await c.new_page();p.set_default_timeout(25000);urls=[];errs=[]
    p.on("request",lambda r:urls.append(r.url));p.on("pageerror",lambda e:errs.append(str(e)))
    await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((ORIGIN,"blob:","about:","data:")) else r.abort())
    return c,p,urls,errs
async def poll(p,expr,secs=20):
    end=asyncio.get_running_loop().time()+secs
    while asyncio.get_running_loop().time()<end:
        if await p.evaluate(expr):return
        await asyncio.sleep(.12)
    raise AssertionError(expr)
async def state(p,name,timeout=20000):
    await expect(p.locator("#sr-state")).to_have_text(name,timeout=timeout)
async def download(p,selector,name):
    async with p.expect_download() as d:
        await p.locator(selector).click()
    dl=await d.value;f=OUT/(name+Path(dl.suggested_filename).suffix);await dl.save_as(f)
    data=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(f)]))
    assert f.stat().st_size>500
    ok(any(x["codec_type"]=="video" for x in data["streams"]),f"{f.name} decoded into media container")
    return f,data
def duration(file):
    frames=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","frame=best_effort_timestamp_time","-of","json",str(file)]))["frames"]
    vals=[float(x["best_effort_timestamp_time"]) for x in frames if "best_effort_timestamp_time" in x]
    return max(vals)-min(vals) if len(vals)>1 else 0
async def core(browser):
    c,p,urls,errs=await session(browser,service_workers="block")
    await p.goto(ORIGIN+"/");await p.locator('.hub-tool[href="/tools/screen-recorder"]').wait_for()
    ok(not any("/recorder-" in u or "/screen-recorder.js" in u for u in urls),"home does not load recording modules")
    info=json.loads((ROOT/"release-info.json").read_text())
    ok(info["records"][0]["title"] in await p.locator(".learn-updates-list").inner_text() and await p.locator(".learn-updates-list .update-row").count()==3,"recent release follows current public manifest, recorder remains in full history")
    await p.goto(ORIGIN+"/tools");await p.get_by_role("searchbox",name="搜索工具").fill("录屏")
    ok(await p.locator('.hub-tool[href="/tools/screen-recorder"]').count()==1,"directory search actual entry")
    await p.locator('.hub-tool[href="/tools/screen-recorder"]').hover()
    await poll(p,"true",1)
    await p.locator('.hub-tool[href="/tools/screen-recorder"]').click();await state(p,"准备就绪")
    ok(urlparse(p.url).path=="/tools/screen-recorder","click opens distinct secure document")
    ok(await p.evaluate("qa.display===0&&qa.mic===0&&qa.disk.picks===0"),"no permission or picker on page load")
    ok(await p.evaluate("document.featurePolicy.allowsFeature('display-capture')&&document.featurePolicy.allowsFeature('microphone')&&!document.featurePolicy.allowsFeature('camera')"),"dedicated scoped permissions only")
    await p.screenshot(path=str(OUT/"upgrade-idle.png"),full_page=True)
    await p.locator("#sr-region").select_option("region");await p.locator("#sr-mic").check()
    await p.locator("#sr-limit").select_option("custom");await p.locator("#sr-custom").fill("4")
    await p.locator("#sr-start").click();await state(p,"请选择区域")
    fields=p.locator("#sr-region-panel input")
    for i,v in enumerate(["320","0","320","360"]):
        await fields.nth(i).fill(v);await fields.nth(i).press("Tab")
    await p.locator("#sr-region-panel [data-confirm]").click();await state(p,"即将开始")
    ok(await p.locator("#sr-timer").inner_text()=="00:00","countdown excludes pre-recording time")
    await state(p,"● 正在录制",15000)
    await expect(p.locator("#sr-label-system")).to_contain_text("有声音")
    await expect(p.locator("#sr-label-mic")).to_contain_text("有声音")
    ok(True,"independent system/mic live meters detect sound")
    await p.wait_for_timeout(1200);await p.locator("#sr-pause").click();await state(p,"已暂停")
    was=await p.locator("#sr-timer").inner_text();await p.wait_for_timeout(1400);ok(await p.locator("#sr-timer").inner_text()==was,"paused time not counted towards timed stop")
    await p.locator("#sr-resume").click();await state(p,"● 正在录制")
    await state(p,"录制完成",15000)
    ok("预设录制时间" in await p.locator("#sr-status").inner_text(),"custom timed stop auto-finalizes")
    f,d=await download(p,"#sr-download","region-audio")
    v=next(x for x in d["streams"] if x["codec_type"]=="video")
    ok((v["width"],v["height"])==(320,360),"selected area encoded at exact 320x360")
    ok(any(x["codec_type"]=="audio" for x in d["streams"]),"area includes actual encoded audio")
    rgb=subprocess.check_output(["ffmpeg","-v","error","-ss","1","-i",str(f),"-frames:v","1","-vf","crop=1:1:10:10,format=rgb24","-f","rawvideo","-"])
    ok(len(rgb)>=3 and rgb[1]>180 and rgb[0]<50 and rgb[2]<50,"cropped source pixel green, no left red")
    dur=duration(f);ok(3.2<=dur<=5.5,f"timed-stop media frames duration={dur:.2f}s")
    ok(await p.evaluate("qa.streams.every(s=>s.getTracks().every(t=>t.readyState==='ended'))"),"stop releases capture and audio tracks")
    original=await p.locator("#sr-download").get_attribute("href")
    await p.locator("#sr-trim-open").click()
    await p.locator("#sr-trim-host [data-export]:enabled").wait_for(timeout=30000)
    await p.locator("#sr-trim-host [data-in]").fill(".6");await p.locator("#sr-trim-host [data-out]").fill("2.6")
    await p.locator("#sr-trim-host [data-format]").select_option("webm")
    await p.locator("#sr-trim-host [data-export]").click();await p.locator("#sr-trim-download").wait_for(timeout=20000)
    new,nd=await download(p,"#sr-trim-download","region-trim")
    dur2=duration(new);ok(1.65<=dur2<=2.7,f"real trim media duration={dur2:.2f}s")
    ok(await p.locator("#sr-download").get_attribute("href")==original,"trim download did not replace original")
    await p.locator("#sr-trim-close").click()
    # Actual MediaRecorder + synthetic file-system handle. No physical picker.
    await p.locator("#sr-region").select_option("full");await p.locator("#sr-countdown").uncheck()
    await p.locator("#sr-system").uncheck();await p.locator("#sr-mic").uncheck()
    await p.locator("#sr-custom").fill("2")
    if await p.locator("#sr-format option[value=mp4]").count():await p.locator("#sr-format").select_option("mp4")
    elif await p.locator("#sr-format option[value=h264]").count():await p.locator("#sr-format").select_option("h264")
    else:await p.locator("#sr-format").select_option("webm")
    display=await p.evaluate("qa.display")
    await p.locator("#sr-pick-file").click()
    await expect(p.locator("#sr-file-state")).to_contain_text("已选")
    ok(await p.evaluate("qa.display")==display,"file picker does not request capture")
    await p.locator("#sr-start").click();await state(p,"● 正在录制")
    await state(p,"录制完成")
    ok(await p.evaluate("qa.disk.closed&&qa.disk.writes>0&&qa.disk.bytes>0"),"ordered writes close the synthetic disk file")
    ok("本机文件已确认保存" in await p.locator("#sr-status").inner_text(),"disk output marked saved only after close")
    disk,dd=await download(p,"#sr-download","disk-output")
    vd=next(x for x in dd["streams"] if x["codec_type"]=="video")
    details=await p.locator("#sr-details").inner_text()
    if disk.suffix==".mp4":
        ok("mp4" in dd["format"]["format_name"],"true MP4 container not renamed")
        if vd["codec_name"]=="vp9":ok("VP9" in details and "兼容编码" not in details,"VP9 MP4 is accurately identified, not called compatible H264")
    ok(disk.stat().st_size==await p.evaluate("qa.disk.bytes"),"confirmed disk bytes match actual output")
    # Permission cancel during countdown.
    await p.locator("#sr-format").select_option("auto");await p.locator("#sr-countdown").check()
    await p.locator("#sr-start").click();await state(p,"即将开始")
    await p.locator("#sr-cancel").click();await state(p,"准备就绪")
    ok(await p.evaluate("qa.streams.at(-1).getTracks().every(t=>t.readyState==='ended')"),"countdown cancellation releases shared tracks")
    await p.evaluate("qa.mode='silent';qa.micMode='deny'");await p.locator("#sr-system").check();await p.locator("#sr-mic").check();await p.locator("#sr-countdown").uncheck()
    await p.locator("#sr-start").click();await state(p,"● 正在录制")
    ok("未收到" in await p.locator("#sr-label-system").inner_text() and "未收到" in await p.locator("#sr-label-mic").inner_text(),"permission and unavailable audio visibly distinguished")
    await state(p,"录制完成");await download(p,"#sr-download","mute-fallback")
    await p.evaluate("qa.mode='deny'");await p.locator("#sr-start").click();await state(p,"准备就绪")
    ok("取消" in await p.locator("#sr-status").inner_text(),"permission denial safely returns idle")
    ok(not errs or all("serviceWorker" in e for e in errs),"no unexpected page errors: "+str(errs)[:200])
    await c.close()
async def tail(browser):
    c,p,urls,errs=await session(browser,service_workers="block")
    await p.goto(ORIGIN+"/tools/screen-recorder");await state(p,"准备就绪")
    allowed={"/tools/screen-recorder","/screen-recorder.html","/css/recorder-runtime.css","/js/recorder-runtime.js","/favicon.ico"}
    ok(all(u.startswith(("blob:","about:","data:")) or (u.startswith(ORIGIN) and urlparse(u).path in allowed) for u in urls),"pristine tool requests only dedicated assets")
    ok(not any("recorder-trim.js" in u for u in urls),"trim code loaded only when requested")
    ok(await p.evaluate("fetch('/qa-never-upload').then(()=>false,()=>true)"),"CSP prevents any fetch")
    await c.close()
    mobile=INIT+"Object.defineProperty(navigator.mediaDevices,'getDisplayMedia',{value:undefined});window.showSaveFilePicker=undefined;"
    c,p,urls,errs=await session(browser,init=mobile,service_workers="block",viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    await p.goto(ORIGIN+"/tools/screen-recorder");await state(p,"准备就绪")
    ok(await p.locator("#sr-start").is_disabled(),"mobile unsupported screen sharing explained")
    ok(await p.locator("#sr-pick-file").is_disabled(),"unsupported file picker uses fallback")
    ok(await p.evaluate("document.documentElement.scrollWidth<=390"),"mobile page no horizontal overflow")
    await p.screenshot(path=str(OUT/"upgrade-mobile.png"),full_page=True);await c.close()
    c,p,urls,errs=await session(browser,service_workers="allow")
    await p.goto(ORIGIN+"/");await p.locator('.hub-tool[href="/tools/screen-recorder"]').wait_for()
    await poll(p,"navigator.serviceWorker.controller!==null",60)
    ok(not any("/js/recorder-" in u or "/screen-recorder.js" in u for u in urls),"PWA never prefetches recorder")
    await p.goto(ORIGIN+"/tools/screen-recorder");await state(p,"准备就绪")
    await poll(p,"caches.open('iti-pwa-v"+VERSION+"').then(c=>c.match('/tools/screen-recorder')).then(Boolean)",20)
    import time as pt
    t=pt.perf_counter();await p.goto(ORIGIN+"/tools/screen-recorder?v="+VERSION+"&slow=1",wait_until="domcontentloaded");await state(p,"准备就绪")
    warm=pt.perf_counter()-t
    ok(warm<2.0,f"same-version warm cache ready in {warm:.2f}s despite 2.5s network delay")
    t=pt.perf_counter();await p.goto(ORIGIN+"/tools/screen-recorder?v=20261225z&slow=1",wait_until="domcontentloaded");await state(p,"准备就绪")
    diff=pt.perf_counter()-t
    ok(diff>=2.4,f"new/future version request waits network ({diff:.2f}s), not old cache")
    await c.set_offline(True);await p.goto(ORIGIN+"/tools/screen-recorder?v="+VERSION,wait_until="domcontentloaded");await state(p,"准备就绪")
    ok(await p.evaluate("document.featurePolicy.allowsFeature('display-capture')"),"visited recorder offline serves isolated permissions and upgraded module")
    await c.close()
async def main():
    env=os.environ.copy();env["ITI_QA_PORT"]="4481"
    server=subprocess.Popen(["node",str(ROOT/"tools/screen-recorder-upgrade-qa-server.mjs")],cwd=ROOT,env=env,stdout=subprocess.PIPE,text=True)
    try:
        assert server.stdout.readline().strip()=="QA_READY"
        async with async_playwright() as pw:
            b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or shutil.which("chromium"),args=["--no-sandbox","--disable-background-networking","--autoplay-policy=no-user-gesture-required"])
            try:
                if os.getenv("ITI_QA_TAIL_ONLY")!="1":await core(b)
                await tail(b)
            finally:await b.close()
    finally:server.terminate();server.wait(timeout=10)
    print("RECORDER_UPGRADE_QA_PASS",passed,flush=True)
asyncio.run(main())
