const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const assetRoot=process.env.ITI_LEARN_QA_DIST==="1"?path.join(root,"dist"):root;
let chromium;try{({chromium}=require(path.join(root,"..","node_modules","playwright-core")));}catch(_){({chromium}=require("playwright"));}
const output=path.resolve(root,"..","learn-hub-qa");fs.mkdirSync(output,{recursive:true});
const events=[];const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".webp":"image/webp",".woff2":"font/woff2",".ico":"image/x-icon",".txt":"text/plain"};
const csp="default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://loremflickr.com; font-src 'self' data:; connect-src 'self'; frame-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const server=http.createServer((req,res)=>{
 let p;try{p=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname)}catch{return res.writeHead(404).end()};
 if(p.startsWith("/qa-forbidden")){events.push(p);return res.writeHead(200).end("unexpected request");}
 if(/(^|\/)\.|\\|:|\x00/.test(p))return res.writeHead(404).end();
 const name=path.extname(p)?p.slice(1):"index.html";
 if(!/^(?:index\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js))$/.test(name))return res.writeHead(404).end();
 const file=path.resolve(assetRoot,name);if(!file.startsWith(assetRoot+path.sep)||!types[path.extname(file)])return res.writeHead(404).end();
 fs.readFile(file,(err,b)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{"Content-Type":types[path.extname(file)]+"; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":csp});res.end(b);});
});
let passed=0;const check=(flag,msg)=>{assert.ok(flag,msg);passed++;console.log("PASS",msg);};
const vm=require("node:vm");
const contexts={window:{}};
for(const f of fs.readdirSync(path.join(root,"js/docs")))vm.runInNewContext(fs.readFileSync(path.join(root,"js/docs",f),"utf8"),contexts);
vm.runInNewContext(fs.readFileSync(path.join(root,"js/docs-data.js"),"utf8"),contexts);
const docs=contexts.window.DOCS.dirs, manifest=JSON.parse(fs.readFileSync(path.join(root,"data/manifest.json"),"utf8"));
const goodDoc=href=>{const [, , id, level, chapter]=href.split("/");const d=docs.find(x=>x.id===id);return !!d&&(!level||!!d.levels.find(l=>l.id===level)?.chapters.find(c=>c.id===chapter));};
(async()=>{
 await new Promise(r=>server.listen(4398,"127.0.0.1",r));
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,headless:true,args:["--no-sandbox"]}:{channel:"chrome",headless:true});
 try{
 const page=await browser.newPage({locale:"zh-CN",serviceWorkers:"block",viewport:{width:1440,height:960}});
 page.setDefaultTimeout(20000);
 const errors=[];let sandboxShim=0;page.on("pageerror",e=>{
   // Playwright serviceWorkers:"block" injects navigator.serviceWorker shim into
   // sandboxed preview frames. The exact opaque-origin warning is a test-harness
   // artifact, not a site exception. Keep all other errors as failures.
   if(e.message==="Failed to read the 'serviceWorker' property from 'Navigator': Service worker is disabled because the context is sandboxed and lacks the 'allow-same-origin' flag.")sandboxShim++;
   else errors.push(e.message);
 });
 const base="http://127.0.0.1:4398";
 await page.route("**/*",route=>{const u=route.request().url();return u.startsWith(base)||u.startsWith("about:")||u.startsWith("data:")||u.startsWith("blob:")?route.continue():route.abort();});
 const glossary=async()=>{
   await page.goto(base+"/docs/glossary");await page.waitForSelector("#docs-query");
   check(new URL(page.url()).pathname==="/docs","旧术语索引地址回到统一教程");
   check(await page.locator("a[href='/docs/glossary']").count()===0,"不再显示重复术语索引入口");
   for(const [id,lesson] of [[2081,"ai/adv/ai-gpu-lab"],[2075,"ops/adv/k8s-ops"],[2076,"support/mid/cloud-network"],[573,"testing/mid/ts-orders-lab"]]){
     await page.goto(base+"/docs/"+lesson);await page.waitForSelector(".doc-body");
     const link=page.locator("#doc-qs-body a[href='/question/"+id+"']");
     await link.waitFor({timeout:60000});
     const q=manifest.questions.find(q=>q.id===id&&q.status==="published");
     check(!!q,"教程关联真实已发布题目 "+id);
     await link.click();await page.waitForSelector(".qd-head",{timeout:60000});
     check(new URL(page.url()).pathname==="/question/"+id && (await page.locator(".qd-head").innerText()).includes(q.title),"教程点击进入题目内容 "+id);
   }
   check(errors.length===0,"教程与旧入口无页面异常");
 };
 await glossary();
 if(process.env.ITI_GLOSSARY_ONLY==="1"){console.log("GLOSSARY_QA_OK "+passed);return;}
 await page.goto(base+"/");
 await page.waitForSelector(".hub-three");
 check(await page.locator(".hub-three .hub-entry").count()===3,"三大核心入口");
 check(await page.locator(".hub-tool").count()===3,"首页仅展示三个特色工具");
 check(await page.locator(".learn-home-paths a").count()===9,"九条岗位学习路线快捷入口");
 check(await page.locator(".learn-updates-list a").count()===9,"更新板块完整保留历史记录并新增首屏优化");
 await page.waitForTimeout(600);
 await page.waitForFunction(()=>document.querySelector('#learn-daily .learn-action')?.getAttribute('href')?.startsWith('/question/'),{},{timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#hub-positions")?.hidden===false);
 await page.screenshot({path:path.join(output,"home-1440.png"),fullPage:true});
 const daily=await page.locator("#learn-daily .learn-action").getAttribute("href");
 check(manifest.questions.some(q=>q.id===Number(daily.split("/").pop())&&q.status==="published"),"每日精选关联真实已发布题目");
 const primaryPaths=["/","/learn","/interview","/tools"];
 check(JSON.stringify(await page.locator(".hub-nav a").evaluateAll(es=>es.map(e=>e.getAttribute("href"))))===JSON.stringify(primaryPaths),"顶部按学习→面试→工具排序");
 check(JSON.stringify(await page.locator(".hub-three a").evaluateAll(es=>es.map(e=>e.getAttribute("href"))))===JSON.stringify(primaryPaths.slice(1)),"首页卡片同步顺序");
 for(const width of [1440,1024,768,390,320]){
   await page.setViewportSize({width,height:900});await page.goto(base+"/");await page.waitForSelector(".hub-three");await page.waitForFunction(()=>document.querySelector("#hub-positions")?.hidden===false);
   await page.evaluate(()=>document.fonts.ready);const coords=await page.locator(".hub-nav a").evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
   for(const path of ["/learn","/interview","/tools","/"]){
     await page.locator('.hub-nav a[href="'+path+'"]').click();
     await page.waitForFunction(p=>location.pathname===p,path);
     await page.waitForSelector('.hub-nav a[href="'+path+'"][aria-current="page"]');
     await page.waitForSelector({"/learn":".learn-center","/interview":".home-search","/tools":".hub-find","/":".hub-three"}[path]);
     await page.waitForFunction(()=>[...document.querySelectorAll(".hub-nav a")].every(e=>e.getBoundingClientRect().width>0));
     await page.waitForTimeout(150);
     const now=await page.locator(".hub-nav a").evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
     check(now.every((r,i)=>r.every((n,j)=>Math.abs(n-coords[i][j])<=1)),"一级导航位置不动 "+width+" "+path);
     check(!(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2)),"统一导航无水平溢出 "+width+" "+path);
     if(path==="/interview"){
       await page.waitForSelector("#interview-subnav");await page.waitForSelector(".home-search");
       check(await page.locator("#interview-subnav").evaluate(e=>e.getBoundingClientRect().top>=document.querySelector("#topbar").getBoundingClientRect().bottom),"面试子导航显示在一级栏下方 "+width);
       if(width>1024){await page.locator("#interview-subnav .learn-nav summary[data-nav='practice']").click();check(await page.locator("#interview-subnav .learn-nav details[open] a[href='/practice/interviews']").isVisible(),"面试下拉菜单可用");await page.keyboard.press("Escape");}
       else {await page.locator("#interview-subnav #menu-toggle").click();check(await page.locator("body").evaluate(e=>e.classList.contains("drawer-open")),"移动菜单仍可打开 "+width);await page.keyboard.press("Escape");await page.waitForFunction(()=>!document.body.classList.contains("drawer-open"));}
       if(width===1440||width===390)await page.screenshot({path:require('node:path').join(output,"interview-unified-"+width+".png"),fullPage:true});
     }else check(await page.locator("#interview-subnav").count()===0,"非面试页面不显示子导航 "+width+" "+path);
   }
 }
 await page.setViewportSize({width:1440,height:960});
 await page.locator("#hub-search input").fill("学习路线");
 await page.locator("#hub-search button").click();
 await page.waitForSelector(".learn-center");
 check(new URL(page.url()).pathname==="/learn","搜索学习路线进入学习中心");
 check(await page.locator(".learn-path").count()===9,"学习中心九条路线可用");
 const hrefs=await page.locator(".learn-path").evaluateAll(es=>es.map(e=>e.getAttribute("href")));
 await page.screenshot({path:path.join(output,"learn-1440.png"),fullPage:true});
 for(const href of hrefs){
   await page.goto(base+href);
   await page.waitForSelector(".learn-role-head");
   check(await page.locator(".learn-stage").count()===3,"三阶段路线 "+href);
   const lessons=await page.locator(".learn-lesson-links a").evaluateAll(es=>es.map(e=>e.getAttribute("href")));
   check(lessons.length>=9&&lessons.every(goodDoc),"真实教程深链 "+href);
   const posLink=page.locator(".learn-role-head a[href^='/position/']");
   if(await posLink.count()){
      const pos=await posLink.getAttribute("href");
      check(manifest.positions.some(p=>p.id===Number(pos.split("/").pop())),"真实关联岗位 ID "+href);
   }else check((await page.locator(".learn-role-head").textContent()).includes("专用题库待建设"),"标注方向明确题库待建设");
   check(await page.locator(".learn-sources a[href^='https://']").count()>=2,"有招聘样本归因 "+href);
 }
 await page.goto(base+"/learn?role=devops");await page.waitForSelector("[data-learn-stage]");
 await page.locator("[data-learn-stage]").first().check();
 await page.waitForFunction(()=>document.querySelector("#learn-stage-status")?.textContent.includes("已更新"));
 check((await page.locator("#learn-recent-caption").textContent()).includes("1 / 27"),"完成阶段更新首页进度");
 await page.reload();await page.waitForSelector("[data-learn-stage]");
 check(await page.locator("[data-learn-stage]").first().isChecked(),"刷新后完成阶段仍保留");
 await page.locator("[data-learn-stage]").first().uncheck();
 await page.waitForFunction(()=>document.querySelector("#learn-recent-caption")?.textContent.includes("0 / 27"));
 check(true,"撤销阶段记录");
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:path.join(output,"route-devops.png"),fullPage:true});
 await page.goto(base+"/learn?lab=linux");await page.waitForSelector(".learn-choice");
 await page.locator("[data-answer='0']").click();
 check((await page.locator("#learn-lab-result").textContent()).includes("缺少证据"),"错误方案得到反馈且可重试");
 await page.locator("[data-answer='1']").click();
 check((await page.locator("#learn-lab-result").textContent()).includes("判断合理"),"合理方案获得证据解释");
 await page.waitForFunction(()=>document.querySelector("#learn-recent-caption")?.textContent.includes("1 / 7"));
 check(true,"模拟练习正确完成才记进度");
 await page.screenshot({path:path.join(output,"simulation.png"),fullPage:true});
 await page.goto(base+"/learn?section=practice");
 await page.waitForSelector(".learn-lab-link");
 check(await page.locator(".learn-lab-link").count()===7,"七个模拟情景");
 check((await page.locator(".learn-lab-link").first().textContent()).includes("已完成"),"返回情景列表仍保留完成");
 for(const lab of ["llm-support","bigdata-support","ai-annotation"]){
   await page.goto(base+"/learn?lab="+lab);await page.waitForSelector(".learn-choice");
   await page.locator("[data-answer='0']").click();check((await page.locator("#learn-lab-result").textContent()).includes("缺少证据"),"新岗位模拟错误反馈 "+lab);
   await page.locator("[data-answer='1']").click();check((await page.locator("#learn-lab-result").textContent()).includes("判断合理"),"新岗位模拟正确反馈 "+lab);
 }
 // 实际进入一篇教程（非仅检查 href）
 await page.goto(base+"/docs/ops/basic/fs-basics");
 await page.waitForFunction(()=>document.querySelector("#main")?.innerText.includes("Linux 目录结构与文件操作"),{},{timeout:60000});
 check(true,"真实技术教程可打开");
 check(await page.locator(".hub-nav a[href='/learn']").getAttribute("aria-current")==="page","技术教程归属 IT 学习");
 check(await page.locator("#interview-subnav").count()===0,"教程不重复显示面试子导航");
 await page.goto(base+"/docs");await page.waitForSelector("#docs-query");
 check(await page.locator(".docs-dir-card").count()===21,"统一课程库21个技术方向");
 check(await page.locator(".docs-dir-card").first().getAttribute("href")==="/docs/it-foundation","零基础方向在最前");
 check((await page.locator(".docs-hero").textContent()).includes("224 篇"),"课程数按实际可读内容统计");
 await page.locator("#docs-query").fill("Get-WinEvent");
 await page.waitForSelector(".docs-hit");
 check(await page.locator(".docs-hit[href='/docs/windows/basic/powershell-inspect']").count()===1,"搜索命令能找到新 Windows 教程");
 await page.locator("#docs-reset").click();
 await page.locator("#docs-group").selectOption("ai");
 check(await page.locator(".docs-dir-card").count()===3,"技术筛选只显示 AI 方向");
 await page.locator("#docs-focus").selectOption("fault");check(await page.locator(".docs-hit").count()>0,"故障案例筛选复用原章节");
 await page.locator("#docs-focus").selectOption("all");await page.locator("#docs-level").selectOption("mid");
 check(await page.locator(".docs-hit").count()>0,"学习阶段筛选返回章节");
 await page.locator("#docs-reset").click();await page.locator("#docs-query").fill("不存在的词-itti-qa");
 check(await page.locator(".docs-hit").count()===0,"无结果提示");
 await page.goto(base+"/docs/paths");await page.waitForSelector(".learn-center");
 check(new URL(page.url()).pathname==="/learn","旧学习路线地址兼容但统一到唯一入口");
 check(await page.locator("#learn-daily").count()===0,"学习中心不重复每日面试题");
 const newDirs=docs.filter(d=>["it-foundation","windows","support","ai-support","bigdata-support","annotation"].includes(d.id));
 for(const d of newDirs)for(const lv of d.levels)for(const ch of lv.chapters){
   const href="/docs/"+d.id+"/"+lv.id+"/"+ch.id;
   for(const match of ch.body.matchAll(/\]\((\/docs\/[^)]+)\)/g))check(goodDoc(match[1]),"新教程关联真实章节 "+match[1]);
   await page.goto(base+href);await page.waitForSelector(".doc-body");
   const content=await page.locator(".doc-body").innerText();
   check(content.includes("动手实践")&&content.includes("预期结果与验收")&&content.includes("参考答案")&&content.length>300,"真实可读实战章节 "+href);
 }
 const booked="/docs/annotation/mid/rubric-review";
 await page.goto(base+booked);await page.waitForSelector("#doc-bookmark");
 await page.locator("#doc-bookmark").click();check(await page.locator("#doc-bookmark").getAttribute("aria-pressed")==="true","收藏教程可操作");
 await page.locator("#doc-note").fill("QA 本机笔记");
 await page.locator("#doc-note-save").click();check((await page.locator("#doc-note-status").textContent()).includes("已保存"),"教程笔记保存");
 await page.locator("#doc-done").click();check((await page.locator(".docs-toc .dt-item.active").textContent()).includes("✓"),"标记学完立即更新目录");
 await page.reload();await page.waitForSelector("#doc-note");
 check(await page.locator("#doc-note").inputValue()==="QA 本机笔记","笔记刷新后保留");
 await page.goto(base+"/?view=study");await page.waitForSelector(".study-desk");
 check(await page.locator(".study-desk a[href='"+booked+"']").count()>=2,"我的学习提供继续阅读及收藏");
 check((await page.locator(".study-desk").textContent()).includes("QA 本机笔记"),"我的学习归集本机笔记");
 check((await page.locator(".study-desk").textContent()).includes("已标记学完 1 章"),"统一学习档案显示章节进度");
 check(await page.locator(".hub-nav a[href='/learn']").getAttribute("aria-current")==="page","我的学习归属 IT 学习");
 for(const width of [1440,1024,768,390,320]){
   await page.setViewportSize({width,height:900});
   for(const [url,sel] of [["/docs","#docs-query"],[booked,".doc-body"],["/?view=study",".study-desk"]]){
      await page.goto(base+url);await page.waitForSelector(sel);
      check(!(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2)),"教程板块无水平溢出 "+width+" "+url);
      if(width===390&&url===booked){await page.locator(".docs-toc-toggle").click();check(await page.locator(".docs-toc .dt-item.active").isVisible(),"手机可展开目录");}
      if((width===390||width===1440)&&url==="/docs")await page.screenshot({path:path.join(output,"docs-center-"+width+".png"),fullPage:true});
   }
 }
 await page.setViewportSize({width:1440,height:960});

 await page.goto(base+"/");
 await page.waitForSelector(".hub-three");
 await page.locator("#learn-daily .learn-action").waitFor();
 await page.waitForFunction(()=>document.querySelector('#learn-daily .learn-action')?.getAttribute('href')?.startsWith('/question/'),{},{timeout:60000});
 await page.locator("#learn-daily .learn-action").click();
 await page.waitForFunction(()=>location.pathname.startsWith("/question/")&&document.querySelector("#main")?.innerText.length>100,{},{timeout:60000});
 check(true,"每日精选进入真实题目");
 for(const width of [1440,1024,768,390,320]){
   await page.setViewportSize({width,height:900});
   for(const [url,selector] of [["/",".hub-three"],["/learn",".learn-center"],["/learn?role=devops",".learn-stage"],["/learn?lab=sql",".learn-lab"]]){
     await page.goto(base+url);await page.waitForSelector(selector);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
     check(!overflow,"无水平溢出 "+width+" "+url);
   }
   if(width===390){await page.goto(base+"/");await page.waitForSelector(".hub-three");await page.screenshot({path:path.join(output,"home-390.png"),fullPage:true});await page.goto(base+"/learn");await page.waitForSelector(".learn-center");await page.screenshot({path:path.join(output,"learn-390.png"),fullPage:true});}
 }
 await page.setViewportSize({width:1440,height:960});await page.goto(base+"/");await page.waitForSelector(".hub-three");
 const theme=await page.locator("html").getAttribute("data-theme");
 for(let i=0;i<3;i++){if(await page.locator("html").getAttribute("data-theme")==="dark")break;await page.locator("#theme-btn").click();}
 check(await page.locator("html").getAttribute("data-theme")==="dark","暗色主题可切换");
 await page.screenshot({path:path.join(output,"home-dark.png"),fullPage:true});
 await page.goto(base+"/tools/html-runner");await page.waitForSelector("#hr-grid");await page.locator("#hr-example").click();await page.waitForSelector("iframe.hr-frame");
 await page.frameLocator("iframe.hr-frame").locator("h1").waitFor();
 check((await page.frameLocator("iframe.hr-frame").locator("h1").textContent()).includes("IT智汇"),"HTML运行器保留");
 await page.goto(base+"/tools/qingjian");await page.waitForSelector("#hub-work");
 check((await page.locator("#hub-content").textContent()).includes("1.6.1"),"清鉴1.6.1入口保留");
 check(errors.length===0,"无浏览器未捕获 JS 异常 "+errors.join(";"));
 console.log("LEARN_QA_OK "+passed+" (expected sandbox test-shim warnings="+sandboxShim+")");
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1);});
