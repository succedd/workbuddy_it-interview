"""Actual Chromium / IndexedDB K->L and cold-shard tests, loopback only.
The portable previous bank uses invented answer/body for the same public ID;
local QA may independently pass the archive's exact previously public K dist.
Never includes earlier actual answer text or real account data in Git.
"""
import asyncio, hashlib, json, os, re, subprocess, time, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright, expect
R=Path(__file__).resolve().parents[1];D=Path(os.getenv('ITI_CI_DIST',R/'dist'))
PORT=int(os.getenv('ITI_CI_PORT','4596'));O=f'http://127.0.0.1:{PORT}'
qa=json.loads(subprocess.check_output(['node',str(R/'tools/release-qa-context.cjs'),str(R)],cwd=R,text=True))
manifest=json.loads((D/'release-manifest.json').read_text()); assert manifest['version']==qa['release'] and manifest['previous']==qa['previousRelease']
bank=json.loads((D/'data/published.json').read_text());idx=json.loads((D/'data/manifest.json').read_text());assert bank['version']==qa['version'] and len(bank['questions'])==qa['count']
id=qa['targetId'];q=next(x for x in bank['questions'] if x['id']==id);shard=qa['shard'];other=qa['other'];assert next(x['_sh'] for x in idx['questions'] if x['id']==id)==shard
NEW=hashlib.sha256(q['answer'].encode()).hexdigest();assert NEW==qa['newAnswerSha'];OLD=qa['oldAnswerSha'];KAT=qa['oldAt'];LAT=qa['at'];P=qa['previousRelease'];V=qa['release'];COUNT=qa['count'];OLDCOUNT=qa['oldCount'];INIT=qa['mode']=='initial-K-to-L';N=0;WID=qa.get('withdrawnRepresentative');RID=qa.get('restoredRepresentative');ACTIVE=qa.get('activeCount',COUNT)
NEEDLES=['CMS在JDK14移除','G1按Region管理'] if INIT else list(dict.fromkeys(re.findall(r'[\u4e00-\u9fff]{4,}|[A-Za-z0-9_-]{5,}',q['answer'])))[:5]
if not NEEDLES:NEEDLES=[re.sub(r'\s+','',q['answer'])[:4]]
NET="if(navigator.connection)for(const [k,v]of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,k,{get:()=>v,configurable:true})"
REAL=qa['oldFixture']=='exact-public-previous'
# Full-bank acknowledgement must be a read-only, transaction-coherent proof,
# not a timestamp shortcut. These four tables are entirely synthetic or approved public data.
TABLES=('questions','categories','positions','positionSkills')
LOCAL_QUESTION_FIELDS={'remark','views','favorites'}
def public_table_digest(rows,table):
 normalized=[{k:v for k,v in row.items() if table!='questions' or k not in LOCAL_QUESTION_FIELDS} for row in rows]
 return hashlib.sha256(json.dumps(sorted(normalized,key=lambda row:row['id']),ensure_ascii=False,separators=(',',':'),sort_keys=True).encode()).hexdigest()
SYNC_EXPECTED={'at':LAT,'marker':V,'target':id,'tables':{table:{'count':len(bank[table]),'sha':public_table_digest(bank[table],table)} for table in TABLES}}
# The trace merely observes the original promise and never replaces, delays or
# retries its work. The original result/error reaches the application unchanged.
SYNC_TRACE_JS=r"""(()=>{const entries=[];window.__itiQaSyncTrace=entries;
 Object.defineProperty(window,'Cloud',{configurable:true,enumerable:true,set(cloud){
  Object.defineProperty(window,'Cloud',{value:cloud,configurable:true,enumerable:true,writable:true});
  if(typeof cloud?.syncIfNeeded!=='function')return;const original=cloud.syncIfNeeded;
  cloud.syncIfNeeded=function(...args){
   if(entries.length>=60)return original.apply(this,args);
   const entry={seq:entries.length+1,kind:window.__itiQaExplicitSync?'explicit':'auto',start:Date.now(),finish:null,applied:false,reason:null,rejected:false};entries.push(entry);
   try{const result=original.apply(this,args);Promise.resolve(result).then(r=>{entry.applied=r?.applied===true;entry.reason=typeof r?.reason==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(r.reason)?r.reason:null;entry.finish=Date.now();},e=>{entry.rejected=true;entry.reason=e?.message==='本机版本已变化，未覆盖题库。'?'concurrentEpoch':e?.message==='本机记录已变化，未覆盖题库。'?'concurrentRows':'rejected';entry.finish=Date.now();});return result;}
   catch(e){entry.rejected=true;entry.finish=Date.now();throw e;}
  };
 }});})()"""
SYNC_EVIDENCE_JS=r"""async expected=>{
 const db=DB.db,names=Object.keys(expected.tables),state=await db.transaction('r',[db.settings,db.questions,db.categories,db.positions,db.positionSkills,db.favorites,db.weakBank],async()=>{
  const epoch=await DB.getSetting('cloudSyncedAt'),marker=await DB.getSetting('qualityAppliedRelease'),progress=await DB.getSetting('answerSync'),reviews=await DB.getSetting('reviewsSyncedAt');
  const favorite=!!await db.favorites.where('questionId').equals(expected.target).first(),weak=!!await db.weakBank.where('questionId').equals(expected.target).first();
  const out={epoch,marker,progress,reviews,favorite,weak,rows:null};
  if(epoch===expected.at&&marker===expected.marker){out.rows={};for(const name of names)out.rows[name]=await db[name].toArray();}
  return out;
 });
 const guest=!localStorage.getItem('acc_token')&&!localStorage.getItem('acc_user')&&!window.Account?.isLoggedIn?.(),note=localStorage.getItem('quality-l-regression-note')==='synthetic preserved note';
 const tables={};if(state.rows){for(const name of names){
  const rows=state.rows[name].map(row=>{if(name!=='questions')return row;const {remark,views,favorites,...published}=row;return published;}).sort((a,b)=>a.id-b.id);
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(QualityFenceV2.canonical(rows)));
  tables[name]={count:rows.length,sha:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')};
 }}
 const progressComplete=state.progress?.at===expected.at&&Array.isArray(state.progress.pending)&&state.progress.pending.length===0;
 const exact=!!state.rows&&names.every(name=>tables[name].count===expected.tables[name].count&&tables[name].sha===expected.tables[name].sha);
 return {epoch:state.epoch??null,marker:state.marker??null,reviews:state.reviews??null,progressComplete,guest,note,favorite:state.favorite,weak:state.weak,tables,
   complete:exact&&progressComplete&&state.reviews===expected.at&&guest&&note&&state.favorite&&state.weak};
}"""
async def sync_trace(c):
 traces=[]
 for i,page in enumerate(c.pages):
  try:
   value=await page.evaluate("()=>({version:window.PAGE_VER||null,entries:window.__itiQaSyncTrace||[]})")
   if value['entries']:traces.append({'tab':i,**value})
  except Exception:pass
 return traces
async def settle_real_background_sync(c,p):
 # The real existing localFast startup already schedules syncLibrary after
 # 1200ms. Do not inject another write while that test-tab call is in flight.
 end=time.monotonic()+90
 while time.monotonic()<end:
  local=await p.evaluate("()=>window.__itiQaSyncTrace||[]")
  traces=await sync_trace(c)
  if any(x['kind']=='auto' for x in local) and not any(x['finish'] is None for tab in traces if tab['version']==V for x in tab['entries']):
   return await p.evaluate(SYNC_EVIDENCE_JS,SYNC_EXPECTED),traces
  await asyncio.sleep(.25)
 raise AssertionError('actual background synchronization did not settle within bound: '+json.dumps(await sync_trace(c),sort_keys=True))
def ok(x,msg):
 global N
 assert x,msg;N+=1;print('PASS',msg,flush=True)
def ctrl(query=''):
 with urllib.request.urlopen(O+'/__ci_control?'+query,timeout=10) as r:return json.load(r)
async def wait(p,expr,arg=None,secs=60):
 end=time.monotonic()+secs
 while time.monotonic()<end:
  try:
   value=await p.evaluate(expr,arg)
   if value:return value
  except Exception:pass
  await asyncio.sleep(.25)
 raise AssertionError('bounded condition not reached: '+expr[:120])
async def ctx(browser,sw='allow',trace_sync=False):
 c=await browser.new_context(service_workers=sw,locale='zh-CN',viewport={'width':1280,'height':900});errors=[];forbidden=[]
 c.on('page',lambda p:p.on('pageerror',lambda e:errors.append(str(e)[:180])))
 async def route(r):
  if r.request.url.startswith(('blob:','data:','about:')):return await r.continue_()
  if '/ai/' in r.request.url:forbidden.append('unexpected AI path');return await r.abort()
  if not r.request.url.startswith(O):return await r.abort()
  await r.continue_()
 await c.route('**/*',route);await c.add_init_script(NET)
 if trace_sync:await c.add_init_script(SYNC_TRACE_JS)
 return c,errors,forbidden
async def goto(c,path,selector):
 p=await c.new_page();await p.goto(O+path,wait_until='commit',timeout=40000); await p.locator(selector).first.wait_for(timeout=60000);return p
async def current_answer(p,targeted=False):
 await p.locator('#show-answer').click();await wait(p,"needles=>{const t=document.querySelector('#detail-answer')?.textContent||'';return needles.some(n=>t.replace(/\\s+/g,'').includes(n.replace(/\\s+/g,'')))}",NEEDLES,secs=70)
 collapsed=p.locator('#detail-answer details:not([open]) summary')
 while await collapsed.count():await collapsed.first.click()
 if INIT:
  await expect(p.locator('#detail-answer')).to_contain_text('CMS在JDK14移除',timeout=20000)
  await expect(p.locator('#detail-answer')).to_contain_text('G1按Region管理',timeout=20000)
 else:
  ok(await p.evaluate("needles=>{const t=(document.querySelector('#detail-answer')?.innerText||'').replace(/\\s+/g,'');return needles.some(n=>t.includes(n.replace(/\\s+/g,'')))}",NEEDLES),'actual rendered current approved answer contains its real public content')
 return await p.evaluate("""async ([id,targeted])=>{const q=targeted?await Cloud.ensureQuestionBody(id):await Services.getQuestion(id);const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')}""",[id,targeted])
async def cold(browser):
 ctrl('phase=current&fault=&clear=1');c,errs,forbidden=await ctx(browser,'block')
 try:
  p=await goto(c,'/interview','#fast-example-open')
  # Full list entry is an explicit real UI transition; no proof/shard while idle metadata is loaded.
  await wait(p,"count=>window.Services&&Services.questions.length===count",COUNT,secs=90)
  before=ctrl()['requests']; paths=[r.get('path') for r in before]
  ok('/data/manifest.json' in paths and not any(x=='/data/published.json' or str(x).startswith('/data/shards/') for x in paths),'cold full list authenticated metadata, no body shard or monolith before question opens')
  ctrl('phase=current&fault=&clear=1'); await p.evaluate("id=>App.go('/question/'+id)",id);await p.locator('#detail-body').wait_for(timeout=60000)
  ok(await current_answer(p)==NEW,'cold actual reviewed question UI and canonical answer SHA')
  paths=[r.get('path') for r in ctrl()['requests']]; fetched={x for x in paths if str(x).startswith('/data/shards/')}
  ok(fetched=={f'/data/shards/{shard}.json'} and '/data/published.json' not in paths,'cold one question fetches only its own authenticated shard; no full-bank fallback')
  await c.set_offline(True)
  ok(await p.evaluate("async ([id,other])=>{const a=await Services.getQuestion(id),b=await Services.getQuestion(other);return !!a.answer&&!a._qualityPending&&b._qualityPending&&!b.answer}",[id,other]),'persisted exact shard usable offline, different unverified shard remains pending')
  ok(not forbidden,'cold proof and answer test never calls AI service')
 finally:await c.close()
async def previous_upgrade(browser):
 ctrl('phase=previous&fault='+('' if REAL else 'synthetic-previous-bank')+'&clear=1');c,errs,forbidden=await ctx(browser,trace_sync=True)
 try:
  old=await goto(c,'/tools','#hub-content');await wait(old,"v=>window.PAGE_VER===v&&!!navigator.serviceWorker.controller",P,secs=90)
  if not REAL:
   # Portable replay first uses the exact old browser's actual normal full list
   # initialization against the valid synthetic legacy manifest. Direct question
   # navigation then exercises real IndexedDB in a separate old-K document.
   warm=await goto(c,'/interview','#fast-example-open');await wait(warm,"count=>window.Services&&Services.questions.length===count",OLDCOUNT,secs=90);await warm.close()
  prior=await goto(c,f'/question/{id}','#fav-btn');await prior.locator('#show-answer').click();await wait(prior,"async id=>!!(await Services.getQuestion(id))?.answer",id,secs=95)
  raw=await prior.evaluate("""async id=>{const q=await DB.db.questions.get(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return {h:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join(''),epoch:await DB.getSetting('cloudSyncedAt'),marker:(await DB.getSetting('qualityAppliedRelease'))??null}}""",id)
  ok(raw['h']==OLD and raw['epoch']==KAT,'actual previous public app renders exact previous answer SHA and epoch (no old text emitted)')
  if qa['mode']=='site-only-prior-proof':ok(raw['marker']==P and KAT==LAT,'same bank epoch must retain exact previous release marker before upgrade')
  if qa['answerChanged']:ok(OLD!=NEW,'approved edited answer differs from prior release')
  else:ok(OLD==NEW,'same answer allowed for metadata-only/add-only change; old version proof must still fail closed')
  if not REAL:ok(await prior.evaluate("async id=> (await Services.getQuestion(id)).answer==='synthetic prior K answer for QA'",id),'portable CI previous K uses invented old answer, not historical raw answer')
  await prior.locator('#fav-btn').click();await expect(prior.locator('#fav-btn')).to_contain_text('取消收藏')
  await prior.evaluate("async id=>{await Services.addWeak(id,'unknown');localStorage.setItem('quality-l-regression-note','synthetic preserved note')}",id)
  await prior.close()
  if WID is not None:
   before_w=await goto(c,f'/question/{WID}','#fav-btn');await before_w.locator('#show-answer').click()
   await wait(before_w,"async id=>!!(await Services.getQuestion(id))?.answer",WID,secs=95)
   wsha=await before_w.evaluate("""async id=>{const q=await Services.getQuestion(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')} """,WID)
   ok(wsha==qa['withdrawnOldAnswerSha'],'previous withdrawal target uses the actual old approved answer SHA before withdrawal, no old text emitted')
   await before_w.locator('#fav-btn').click();await expect(before_w.locator('#fav-btn')).to_contain_text('取消收藏')
   await before_w.evaluate("async id=>{await Services.addWeak(id,'unknown');await Services.addHistory(id)}",WID);await before_w.close()
  if RID is not None:
   prev_r=await goto(c,f'/question/{RID}','[data-question-withdrawn]');ok(await prev_r.locator('#show-answer').count()==0,'prior explicit restoration target is actually withheld from learners');await prev_r.close()
  editor=await goto(c,'/tools/html-runner','#hr-grid');await editor.locator('#hr-file').set_input_files({'name':'qa-draft.html','mimeType':'text/html','buffer':b'<p>synthetic L upgrade draft</p>'});await expect(editor.locator('#hr-html')).to_have_value('<p>synthetic L upgrade draft</p>');t=await editor.evaluate('performance.timeOrigin')
  ctrl('phase=current&fault=bad-reviewed-new-bank&clear=1');await old.bring_to_front();await c.set_offline(True);await asyncio.sleep(.25);await c.set_offline(False)
  await wait(old,"v=>window.PAGE_VER===v",V,secs=130);await expect(old.locator('#iti-update-panel strong')).to_have_text('更新成功',timeout=25000)
  ok(True,f'previous genuine {P} app safely auto-upgrades {V} and actually reports success')
  ok(await editor.evaluate('performance.timeOrigin')==t,'active old editor not forcibly reloaded');await expect(editor.locator('#hr-html')).to_have_value('<p>synthetic L upgrade draft</p>');ok(True,'unsaved synthetic draft retained')
  p=await goto(c,f'/question/{id}','#detail-body');await wait(p,"v=>window.PAGE_VER===v",V,secs=60)
  await wait(p,"()=>document.querySelector('#detail-body')?.innerText.includes('本题已校订')",secs=70)
  ok(await p.evaluate("async id=>{const q=await Services.getQuestion(id);return q._qualityPending&&!q.answer}",id),'current cache fence masks unverified prior proof despite same stable identity')
  await p.locator('#show-answer').click();await wait(p,"()=>document.querySelector('#detail-answer')?.innerText.includes('重试')",secs=70)
  now=await p.evaluate("""async id=>{const q=await DB.db.questions.get(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return {h:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join(''),epoch:await DB.getSetting('cloudSyncedAt'),marker:(await DB.getSetting('qualityAppliedRelease'))??null}}""",id)
  ok(now==raw,'bad current shard and unavailable fallback cannot overwrite prior raw local row or advance sync epoch')
  ok(await p.evaluate("async id=>await Services.isFavorite(id)&&!!(await Services.getWeakQuestions()).find(x=>x.id===id)&&localStorage.getItem('quality-l-regression-note')==='synthetic preserved note'",id),'same ID favorite, weak review and synthetic local note preserved')
  ctrl('phase=current&fault=slow-reviewed-shard&clear=1');await p.evaluate("id=>App.go('/question/'+id+'?qa=valid-current')",id);await p.locator('#detail-body').wait_for(timeout=60000)
  ok(await current_answer(p,targeted=True)==NEW,'reconnect valid delayed proof restores exact current target row and actual UI')
  after=await p.evaluate("""async id=>{const q=await DB.db.questions.get(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return {h:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join(''),epoch:await DB.getSetting('cloudSyncedAt'),marker:(await DB.getSetting('qualityAppliedRelease'))??null}}""",id)
  ok(after==raw or after=={'h':NEW,'epoch':LAT,'marker':V},'targeted online read never partially overwrites an older verified bank or falsely advances epoch')
  # Wait for the page's genuine startup sync first. The earlier direct test
  # call raced the application's already-running transaction; the existing
  # compare-and-set correctly rejected its duplicate write.
  settled,traces=await settle_real_background_sync(c,p)
  print('SYNC_BACKGROUND_SETTLED',json.dumps({'evidence':settled,'trace':traces},sort_keys=True),flush=True)
  ok(settled['guest'] and settled['favorite'] and settled['weak'] and settled['note'],'actual settled sync preserves anonymous owner and learning data')
  if settled['marker']==V or (KAT!=LAT and settled['epoch']==LAT):
   ok(settled['complete'],'current marker is accepted only with exact four-table digests, progress and learning records')
  else:
   ok(settled['epoch']==KAT and (KAT!=LAT or settled['marker']==raw['marker']),'background failure leaves prior epoch and same-bank prior release marker unchanged before the explicit recovery')
  # Return only scalar test evidence across Playwright's serialization boundary.
  # A rejected real sync still fails the original assertion; no runtime code is bypassed.
  sync=json.loads(await p.evaluate("""async()=>{window.__itiQaExplicitSync=true;try{const r=await Cloud.syncIfNeeded(false);return JSON.stringify({applied:r?.applied===true,reason:typeof r?.reason==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(r.reason)?r.reason:null,rejected:false});}catch(e){const name=typeof e?.name==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(e.name)?e.name:'UnknownError';const known={'本机版本已变化，未覆盖题库。':'concurrentEpoch','本机记录已变化，未覆盖题库。':'concurrentRows','题库版本与当前网页不匹配，请安全更新后重试。':'revisionMismatch'};return JSON.stringify({applied:false,reason:null,rejected:true,errorName:name,errorCode:Object.hasOwn(known,e?.message)?known[e.message]:null});}finally{window.__itiQaExplicitSync=false;}}"""))
  if sync.get('rejected') or not (sync.get('applied') or sync.get('reason')=='upToDate'):print('SYNC_SAFE_STATUS',json.dumps(sync,sort_keys=True),flush=True)
  ok(sync.get('applied') or sync.get('reason')=='upToDate','real full sync succeeds after all current proofs become available')
  if settled['complete']:ok(sync.get('reason')=='upToDate' and not sync.get('rejected'),'after verified automatic commit the original sync legitimately returns upToDate')
  synced=await p.evaluate(SYNC_EVIDENCE_JS,SYNC_EXPECTED)
  print('SYNC_FINAL_EXACT_BANK',json.dumps(synced,sort_keys=True),flush=True)
  print('SYNC_OBSERVED_CALLS',json.dumps(await sync_trace(c),sort_keys=True),flush=True)
  ok(synced['complete'],'atomic full sync matches all approved public tables, epoch, release, completed answer progress and preserved records')
  # The explicit direct API is normally followed by this existing UI reload.
  # Keep the original learner-list assertion on the refreshed actual Services state.
  await p.evaluate("async()=>{await Services.reload();}")
  final=await p.evaluate("""async id=>{const q=await DB.db.questions.get(id),s=await Services.getQuestion(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.answer));return {h:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join(''),epoch:await DB.getSetting('cloudSyncedAt'),marker:await DB.getSetting('qualityAppliedRelease'),pending:s._qualityPending===true}}""",id)
  ok(final=={'h':NEW,'epoch':LAT,'marker':V,'pending':False},'atomic full sync persists new exact answer and current release marker only after proofs')
  ok(await p.evaluate("async id=>await Services.isFavorite(id)&&localStorage.getItem('quality-l-regression-note')==='synthetic preserved note'",id),'learning state unchanged after exact current row hydrates')
  ok(await p.evaluate("([all,active])=>Services.questions.length===all&&Services.published().length===active&&(typeof Services.browsableQuestions!=='function'||Services.browsableQuestions().length===active)",[COUNT,ACTIVE]),'canonical total preserves stable learned IDs, learner list excludes only authorized withdrawn rows')
  if qa.get('actualMetadata'):
   meta=await p.evaluate("""async xs=>{const canon=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';return await Promise.all(xs.map(async x=>{const row=await DB.db[x.table].get(x.id);if(!row)return false;const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canon(row)));return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')===x.afterSha256}))}""",qa['actualMetadata'])
   ok(meta and all(meta),'all approved category/role/skill changes persisted as exact current metadata rows')
  if WID is not None:
   withdrawn=await goto(c,f'/question/{WID}','[data-question-withdrawn]');await expect(withdrawn.locator('[data-question-withdrawn]')).to_contain_text('原题号、已有收藏和学习记录仍然保留');ok(await withdrawn.locator('#show-answer').count()==0,'withdrawal renders actual neutral detail with no old answer or practice button')
   checks=await withdrawn.evaluate("""async id=>{const q=await Services.getQuestion(id),raw=await DB.db.questions.get(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw.answer));return {offline:q.status==='offline'&&q._qualityWithdrawn===true&&!q.answer,raw:Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join(''),favorite:!!await DB.db.favorites.where('questionId').equals(id).first(),weak:!!await DB.db.weakBank.where('questionId').equals(id).first(),history:!!await DB.db.histories.where('questionId').equals(id).first(),publicList:Services.published().some(x=>x.id===id)}}""",WID)
   ok(checks=={'offline':True,'raw':qa['withdrawnNeutralAnswerSha'],'favorite':True,'weak':True,'history':True,'publicList':False},'withdrawal neutral raw SHA and stable favorites, weak records, histories; old answer and learner browsable list excluded')
   await withdrawn.close()
  if RID is not None:
   restored=await goto(c,f'/question/{RID}','#detail-body');await restored.locator('#show-answer').click()
   await wait(restored,"async id=>!!(await Services.getQuestion(id))?.answer",RID,secs=70)
   ok(await restored.evaluate("""async ([id,expected])=>{const q=await Services.getQuestion(id),d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.answer));return !q._qualityWithdrawn&&q.status==='published'&&Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')===expected}""",[RID,qa['restoredAnswerSha']]),'explicit audited restoration renders actual new answer SHA, never old withdrawn content');await restored.close()
  await old.goto(O+'/',wait_until='commit');await wait(old,"v=>window.PAGE_VER===v&&!!document.querySelector('.learn-updates-list .update-row')",V)
  await c.set_offline(True);await old.reload(wait_until='commit');await wait(old,"v=>window.PAGE_VER===v&&!!document.querySelector('.learn-updates-list .update-row')",V)
  ok(True,'applied L shell remains current during disconnected reload')
  ok(not forbidden,'previous upgrade and cache safety never call legacy AI service')
 finally:await c.close()
async def main():
 server=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],cwd=R,env={**os.environ,'ITI_CI_PORT':str(PORT),'ITI_QA_REVIEWED_TARGET_ID':str(id)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b'CI_QA_READY' in server.stdout.readline()
  async with async_playwright() as pw:
   browser=await pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or None,headless=True,args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
   await cold(browser);await previous_upgrade(browser);await browser.close()
  print('QUALITY_L_REAL_BROWSER_PASS',N,'exact-public-K' if INIT and REAL else 'portable-synthetic-prior-K' if INIT else qa['mode'],V,flush=True)
 finally:server.terminate();server.wait(timeout=10)
if __name__=='__main__':asyncio.run(main())
