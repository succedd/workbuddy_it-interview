"""Local, synthetic journeys against the release build, with no network service or real accounts."""
from pathlib import Path
import os,subprocess,json,re,sys
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent
port=os.getenv('FLOW_PORT','4905')
url='http://127.0.0.1:'+port
labels={'nginx':('502',763,'502','检查 B 的上游端口','确认剩余容量','符合，可以进入观察期'),'disk':('服务器磁盘满',375,'磁盘','核对进程持有','确认日志已归档','未达标，继续跟踪'),'sql':('慢 SQL',35,'查询','对比过滤条件','测试同一业务时区','符合，可以进入观察期')}
marker='演练记录-测试资料49231'
def fits(p):
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.url
def take(node,filename):
 if os.getenv('FLOW_SHOTS'):node.screenshot(path=Path(os.environ['FLOW_SHOTS'])/filename)
def test(b,width,case,source,mode):
 term,qid,key,*answers=labels[case]
 c=b.new_context(locale='zh-CN',viewport={'width':width,'height':840},service_workers='block',has_touch=width<500)
 c.set_default_timeout(13000)
 errors=[];sent=[]
 c.on('page',lambda page:page.on('pageerror',lambda error:errors.append(str(error))))
 def intercept(route):
  req=route.request
  sent.append(req.url+' '+(req.post_data or ''))
  if req.url.startswith(url+'/'):route.continue_()
  else:route.abort()
 c.route('**/*',intercept)
 p=c.new_page()
 try:
  p.goto(url+source,wait_until='domcontentloaded')
  s=p.get_by_role("searchbox").first
  if source=='/':
   s=p.locator('#hub-search input')
   s.wait_for()
  s.fill(term)
  href=('/learn?section=workshop&item='+case if mode=='drill' else '/tools?kit=incident&case='+case)
  entry=p.locator(('#hub-results ' if source=='/' else '.tool-other ')+f'a[href="{href}"]').first
  entry.wait_for()
  fits(p)
  if mode=='drill' and case=='nginx' and width==360:take(p.locator('#hub-results'),'search.png')
  entry.click()
  if mode=='drill':
   for step,answer in enumerate(answers):
    opts=p.locator('[data-decision] [data-pick]')
    opts.first.wait_for()
    if step==0:
     opts.filter(has_not_text=answer).first.click()
     expect(p.locator('[data-decision] [data-status]')).to_contain_text('再想一想')
     assert not p.locator('[data-decision] [data-act=next]').is_visible()
    opts.filter(has_text=answer).click()
    p.locator('[data-decision] [data-act=next]').click()
   area=p.locator('[data-decision] textarea')
   area.fill(marker)
   expect(p.locator('[data-decision]')).to_contain_text('本轮记录 · 定位原因')
   with p.expect_download() as result:p.locator('[data-decision] [data-act=export]').click()
   export=Path(result.value.path()).read_text('utf8')
   assert marker in export and '面试追问' in export and '验收标准' in export
   link=p.locator(f'[data-decision] a[href="/question/{qid}"]')
   expect(p.locator(f'[data-decision] a[href="/tools?kit=incident&case={case}"]')).to_be_visible()
   if width==360 and case=='sql':take(p.locator('[data-decision]'),'drill.png')
  else:
   assert not p.locator('#kit-practice').is_visible()
   p.locator('#kit-try').click()
   area=p.locator('#kit-output')
   assert key in area.input_value(),area.input_value()
   area.fill(area.input_value()+'\n'+marker)
   with p.expect_download() as result:p.locator('#kit-down').click()
   assert Path(result.value.path()).read_bytes()==area.input_value().encode()
   link=p.locator('#kit-practice a')
   expect(link).to_have_count(1)
   expect(link).to_have_attribute('href',f'/question/{qid}')
   if width==360 and case=='disk':take(p.locator('.kit-pair section').last,'report.png')
  fits(p)
  text=area.input_value()
  with c.expect_page() as opened:link.click()
  q=opened.value
  q.wait_for_url(url+'/question/'+str(qid))
  q.locator('#show-answer').click()
  expect(q.locator('#answer-box')).to_be_visible()
  expect(q.locator("#answer-box")).to_contain_text(re.compile(r"[\s\S]{90}"),timeout=18000)
  assert str(qid) in q.url and {35:'SQL',763:'502',375:'磁盘'}[qid] in q.locator("body").inner_text()
  q.locator('#master-btn').click()
  expect(q.locator('#master-btn')).to_have_attribute('aria-pressed','true')
  fits(q)
  if width==360 and case=='nginx' and mode=='drill':
   q.locator("#show-answer").scroll_into_view_if_needed()
   take(q,'practice.png')
  q.close()
  assert area.input_value()==text
  assert p.evaluate("m=>!JSON.stringify([localStorage,sessionStorage]).includes(m)",marker)
  from urllib.parse import unquote
  assert not any(marker in unquote(z) for z in sent)
  assert not errors,errors
  print('PASS',width,source,mode,term,'→',qid,'export, answer, self-evaluation, original retained, no overflow')
 except Exception:
  print('FAILED',p.url,p.locator('body').inner_text()[-500:],errors)
  raise
 finally:c.close()
def extra(b):
 c=b.new_context(service_workers='block',viewport={'width':390,'height':844})
 p=c.new_page();p.set_default_timeout(15000)
 p.goto(url+'/tools');p.get_by_role('searchbox').first.fill('慢 SQL');p.get_by_role('searchbox').first.press('Enter')
 expect(p.locator('.kit-next a')).to_have_attribute('href','/tools?kit=incident&case=sql')
 p.locator('#pt-data').fill(marker)
 with c.expect_page() as new:p.locator('.kit-next a').click()
 report=new.value
 report.locator('#kit-try').click()
 assert '查询' in report.locator('#kit-output').input_value()
 assert marker not in report.locator('#kit-output').input_value()
 report.close()
 expect(p.locator('#pt-data')).to_have_value(marker)
 print('PASS SQL template → SQL worksheet without passing private fields')
 p.goto(url+'/tools?kit=incident')
 p.locator('#kit-try').click()
 expect(p.locator('#kit-practice a')).to_have_count(3)
 p.locator('#kit-output').fill('')
 expect(p.locator('#kit-practice')).to_be_hidden()
 print('PASS generic report shows all cases and hides navigation when empty')
 c.close()
def main():
 server=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],env={**os.environ,'ITI_CI_PORT':port},stdout=subprocess.PIPE)
 try:
  assert b'READY' in server.stdout.readline()
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
   for width in (360,1366):
    for case in labels:
     for src,mode in [('/','drill'),('/tools','report')]:
      test(b,width,case,src,mode)
   extra(b);b.close()
 finally:server.terminate();server.wait(timeout=10)
if __name__=='__main__':main()
