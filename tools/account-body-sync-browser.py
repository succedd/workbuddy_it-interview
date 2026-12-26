"""Actual account-page + real learning DB guard, synthetic users/streaming replies only.
Run after build: CHROMIUM=/path/chromium python tools/account-body-sync-browser.py
Optional ITI_ACCOUNT_QA_DIST and ITI_ACCOUNT_QA_EXTRA select isolated build/candidate extra.
No external requests leave browser; only disclosed public static assets are read.
"""
from pathlib import Path
from urllib.parse import urlparse,parse_qs
import os,json,sys,shutil,mimetypes,re
from playwright.sync_api import sync_playwright

ROOT=Path(os.getenv('ITI_ACCOUNT_QA_DIST',Path(__file__).resolve().parents[1]/'dist')).resolve()
EXTRA=os.getenv('ITI_ACCOUNT_QA_EXTRA')
O='http://localhost:18371'
BRIDGE='iti-api.netlify.app'
WORKER='it-interview-stats.iti-interview.workers.dev'
user={'id':7,'email':'fixture@example.invalid','role':'user','nick':'Fixture'}
PUBLIC=re.compile(r'^(?:index\.html|release-manifest\.json|api-endpoints\.json|manifest\.json|(?:js|css|vendor|assets)/[a-zA-Z0-9_./-]+|data/(?:version\.json|manifest\.json|seed\.js|tech-maps\.json|build-info\.json|shards/s\d+\.json))$')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
 ctx=b.new_context(service_workers='block')
 initial={'acc_user':json.dumps(user),'acc_token':'synthetic-test-only','stats_api_pick':'https://'+BRIDGE}
 ctx.add_init_script(f'''for(const [k,v] of Object.entries({json.dumps(initial)})) localStorage.setItem(k,v);
 localStorage.setItem('stats_api_pick_at',String(Date.now()));
 localStorage.setItem('stats_api_cfg',JSON.stringify({{at:Date.now(),endpoints:{json.dumps(['https://'+BRIDGE,'https://'+WORKER])}}}));''')
 p=ctx.new_page(); errors=[]; real_puts=[]; reads=[]; phase=['initial']; accepted=[None]
 p.on('pageerror',lambda e:errors.append(type(e).__name__))
 def reply(r,status,obj):
  r.fulfill(status=status,content_type='application/json',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,PUT,OPTIONS'},body=json.dumps(obj))
 def route(r):
  u=urlparse(r.request.url); method=r.request.method; path=u.path
  if u.netloc=='localhost:18371':
   rel='index.html' if path in ('/','/account') else path.lstrip('/')
   f=(ROOT/rel).resolve()
   if not PUBLIC.fullmatch(rel) or not f.is_relative_to(ROOT) or any(w in rel.lower() for w in ('backup','stale')):return r.fulfill(status=404,body='')
   if path=='/js/bundle/bundle-extra.js' and EXTRA:return r.fulfill(content_type='application/javascript',body=Path(EXTRA).read_bytes())
   if f.is_file():return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
   return r.fulfill(status=404,body='')
  if u.netloc not in (BRIDGE,WORKER):
   return r.fulfill(status=503,body='')
  if method=='OPTIONS':return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,PUT,OPTIONS'},body='')
  if path=='/auth/me':return reply(r,200,{'user':user})
  if path!='/me/learning':return reply(r,200,{})
  if phase[0]=='initial':return reply(r,503,{})
  if method=='PUT':
   real_puts.append(r.request.post_data_json);return reply(r,200,{'uid':7,'epoch':0,'cursor':3})
  reads.append({'phase':phase[0],'host':u.netloc})
  cursor=int(parse_qs(u.query).get('since',['0'])[0])
  return reply(r,200,{'uid':7,'epoch':0,'cursor':3 if accepted[0] else 0,'changes':accepted[0] if accepted[0] and cursor<3 else [],'more':False})
 ctx.route('**/*',route)
 try:
  p.goto(O+'/account',wait_until='domcontentloaded',timeout=40000);p.locator('#acc-sync').wait_for(timeout=40000)
  # Allow first background attempt to finish. No real upstream request is sent.
  p.wait_for_function("document.querySelector('[data-learning-status]')?.textContent.includes('自动重试')",timeout=15000)
  p.evaluate('''()=>{const native=window.fetch.bind(window),timer=window.setTimeout.bind(window);window.__qaMode='GET';window.__qaStalls=[];window.__qaRequests=[];
   window.setTimeout=(fn,ms,...rest)=>timer(fn,(ms===20000||ms===8000)?650:ms,...rest);
   window.fetch=(input,opts)=>{
    const u=new URL(typeof input==='string'?input:input.url,location.origin);const method=opts?.method||'GET';
    if(u.pathname!=='/me/learning')return native(input,opts);
    window.__qaRequests.push({method,host:u.hostname});
    if(window.__qaMode===method&&(method==='PUT'||u.hostname==='iti-api.netlify.app')){
     const record={method,host:u.hostname,body:opts?.body?JSON.parse(opts.body):null,aborted:false};
     window.__qaStalls.push(record);
     return Promise.resolve(new Response(new ReadableStream({start(c){
      c.enqueue(new TextEncoder().encode('{"uid":'));
      opts.signal?.addEventListener('abort',()=>{record.aborted=true;c.error(new Error('synthetic body stopped'));},{once:true});
     }}),{status:200,headers:{'content-type':'application/json'}}));
    }
    return native(input,opts);
   }}''')
  phase[0]='get'
  p.locator('#acc-sync').click()
  p.wait_for_function("document.querySelector('[data-learning-status]')?.textContent.includes('已同步')",timeout=10000)
  data=p.evaluate('''()=>({stalls:__qaStalls,requests:__qaRequests})''')
  assert len(data['stalls'])==1 and data['stalls'][0]['aborted'],data
  assert data['requests'][:2]==[{'method':'GET','host':BRIDGE},{'method':'GET','host':WORKER}],data
  assert any(r['host']==WORKER for r in reads),reads
  print('PASS GET 正文200停住：真实同步入口在截止后走官方备用并显示实际成功',flush=True)
  # For a fresh write, an earlier valid sync stamp must not be replaced by a false success.
  phase[0]='write'
  p.evaluate('''async()=>{window.__qaMode='PUT';window.__qaStalls=[];window.__qaRequests=[];window.__qaPreviousStamp=localStorage.getItem('acc_sync_at');
    await DB.db.histories.add({questionId:1,createdAt:1700000000000,views:3});
  }''')
  p.locator('#acc-sync').click()
  p.wait_for_function("document.querySelector('[data-learning-status]')?.textContent.includes('WRITE-TIMEOUT')",timeout=10000)
  vals=p.evaluate('''async()=>({rows:await DB.db.histories.toArray(),sync:await DB.db.learningSync.get('7'),activeStamp:localStorage.getItem('acc_sync_at'),previousStamp:__qaPreviousStamp,stalls:__qaStalls,requests:__qaRequests})''')
  assert len(vals['rows'])==1 and vals['rows'][0]['views']==3, vals
  assert vals['sync']['pending'] and vals['sync']['base']=={} and vals['sync']['cursor']==0, vals
  assert vals['activeStamp']==vals['previousStamp'], vals
  assert len([q for q in vals['requests'] if q['method']=='PUT'])==1 and not real_puts, vals
  assert len(vals['stalls'])==1 and vals['stalls'][0]['aborted'],vals
  print('PASS PUT正文停住：有效旧时间戳不推进、pending与本机记录保留、未重放',flush=True)
  # Simulate that the first write was accepted server-side, only its response was lost.
  accepted[0]=vals['stalls'][0]['body']['changes']
  phase[0]='confirm'
  p.evaluate('''()=>{window.__qaMode='none';window.__qaRequests=[]}''')
  p.locator('#acc-sync').click()
  p.wait_for_function("document.querySelector('[data-learning-status]')?.textContent.includes('已同步')",timeout=10000)
  vals2=p.evaluate('''async()=>({rows:await DB.db.histories.toArray(),sync:await DB.db.learningSync.get('7'),stamp:localStorage.getItem('acc_sync_at'),requests:__qaRequests})''')
  assert len(vals2['rows'])==1 and vals2['rows'][0]['views']==3, vals2
  assert not vals2['sync'].get('pending') and vals2['sync']['base'] and vals2['sync']['cursor']==3, vals2
  assert vals2['requests'] and all(q['method']=='GET' for q in vals2['requests']) and not real_puts, vals2
  assert not errors,errors
  print('PASS 下一轮先GET核对已被接受的写入：匹配回读后才推进游标并清pending，零重复PUT',flush=True)
  print('TOTAL 3',flush=True)
 except Exception:
  print('FAIL',p.locator('[data-learning-status]').all_text_contents(), 'browserErrors=',errors, 'reads=',reads, 'PUT_count=',len(real_puts),file=sys.stderr)
  raise
 finally:ctx.close();b.close()
