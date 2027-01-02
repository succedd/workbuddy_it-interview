"""Run against the built Pages worker. Only synthetic, isolated local learning records."""
import os
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = os.getenv("ITI_STUDY_PORT", "4647")
URL = "http://127.0.0.1:" + PORT
SHOTS = os.getenv("ITI_STUDY_SHOTS")
expect.set_options(timeout=25000)


def verify(page):
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: requests.append(req.url))
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith((URL, "data:", "blob:")) else r.abort())
    page.set_default_timeout(25000)
    loc = page.locator
    top = loc(".hub-nav [data-nav=study]")

    def check(section):
        expect(loc(".study-tabs [aria-current]")).to_have_text(section)
        expect(loc(".hub-nav [aria-current]")).to_have_text("我的学习")
        expect(loc(".study-head h1")).to_have_text("我的学习")
        expect(loc(".study-tabs a")).to_have_text(["全部", "IT 学习", "AI 学习"])
        assert loc("[data-ai-progress]").count() == int(section != "IT 学习")
        assert loc(".study-desk").count() == int(section != "AI 学习")
        assert loc(".hub-nav [data-nav=study]").count() == 1

    def fit(name, widths):
        for width in widths:
            page.set_viewport_size({"width": width, "height": 930})
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(260)
            bad = page.evaluate("""() => {
                const bad = [], links=[...document.querySelectorAll('.hub-nav a')];
                if (links.length!==6 || document.documentElement.scrollWidth>innerWidth+1) bad.push('page');
                const rects=links.map(el=>el.getBoundingClientRect());
                for(const [i,x] of links.entries()){
                  const r=rects[i];
                  if(!r.height || r.left<0 || r.right>innerWidth+1 || x.scrollWidth>x.clientWidth+1 ||
                    (i && r.left<rects[i-1].right-1))bad.push([x.textContent,r.left,r.right,x.scrollWidth,x.clientWidth]);
                }
                for(const a of document.querySelectorAll(".study-center a, .study-center button, #learn-progress a, .aic-hero a")){
                  const r=a.getBoundingClientRect(); if(r.width && (r.left<0||r.right>innerWidth+1))bad.push(a.textContent)
                }
                return bad;
            }""")
            if SHOTS and (width in [320,390,1280] or bad):
                page.screenshot(path=str(Path(SHOTS) / f"{name}-{width}.png"))
            assert not bad, (name,width,bad)
        print("PASS layout",name,widths,flush=True)

    page.goto(URL+"/")
    expect(top).to_be_visible()
    fit("home", [320,360,390,520,521,650,651,721,768,1024,1280])
    top.click()
    check("全部")
    expect(loc("[data-study-ai-intro]")).to_contain_text("已通过 0 / 8")
    assert not any("/js/docs/ai-" in u for u in requests)
    page.evaluate("""() => {
      const now=Date.now();
      localStorage.setItem('iti-ai-study-v1',JSON.stringify({at:3,step:2,done:[1,2,2,-1,18],review:[3],visited:now}));
      localStorage.setItem('iti_doc_last_v1',JSON.stringify({href:'/docs/ops/basic/fs-basics', title:'Linux 文件与目录',at:now-10000}));
      sessionStorage.setItem('iti-ai-lab-completed-v1',JSON.stringify(['cnn-filter','cnn-filter','made-up']));
    }""")
    page.reload()
    check("全部")
    expect(loc("[data-study-resume]")).to_have_attribute("href","/ai?lesson=3&step=2")
    expect(loc("[data-ai-progress]")).to_contain_text("1 / 26")
    fit("all", [320,390,650,768,851,1024,1280])
    loc(".study-tabs a").last.click()
    check("AI 学习")
    expect(loc("[data-study-ai-intro]")).to_contain_text("已通过 2 / 8")
    loc("[data-study-ai-intro] summary").click()
    expect(loc("[data-study-ai-intro] li")).to_have_count(8)
    fit("ai",[320,390,1280])
    page.go_back()
    check("全部")
    loc(".study-tabs a").nth(1).click()
    check("IT 学习")
    expect(loc("[data-study-resume]")).to_have_attribute("href","/docs/ops/basic/fs-basics")
    expect(loc(".study-shortcuts a")).to_have_count(5)
    fit("it",[320,390,1280])
    page.reload()
    check("IT 学习")
    loc(".hub-nav [data-nav=learn]").click()
    expect(top).to_have_text("我的学习")
    expect(loc("#learning-subnav [data-learn-nav=study]")).to_have_count(0)
    expect(loc("#learn-resume")).to_have_attribute("href","/docs/ops/basic/fs-basics")
    loc("#learn-progress").get_by_text("查看学习记录").click()
    check("IT 学习")
    loc(".hub-nav [data-nav=interview]").click()
    expect(top).to_have_text("我的学习")
    expect(loc("#interview-subnav summary[data-nav=study]")).to_have_text("刷题记录")
    expect(loc("#interview-subnav")).not_to_contain_text("我的学习")
    loc("#interview-subnav summary[data-nav=study]").click()
    loc("#interview-subnav").get_by_text("查看学习记录").click()
    check("IT 学习")
    loc(".hub-nav [data-nav=ai]").click()
    loc(".aic-hero").get_by_text("查看学习记录").click()
    check("AI 学习")
    loc("[data-study-ai-intro] .learn-actions a").click()
    expect(loc("#ai-class")).to_be_visible()
    assert "lesson=3&step=2" in page.url
    print("PASS all entry paths, scoped resume, normal and legacy navigation",flush=True)
    page.goto(URL+"/ai?view=project&case=rag")
    loc("#case-work [value='1']").check()
    loc("#case-work textarea").fill("STUDY-PRIVATE-CANARY")
    page.goto(URL+"/ai?view=project")
    loc("form.ai-tickets select").first.wait_for()
    for select in loc("form.ai-tickets select").all():
        select.select_option("0")
    loc("form.ai-tickets button").first.click()
    expect(loc("form.ai-tickets [role=status]")).to_contain_text("最近一次得分")
    top.click()
    check("全部")
    expect(loc("[data-study-project]")).to_contain_text("已练 1 / 6")
    expect(loc("[data-study-project]")).to_contain_text("判断正确")
    expect(loc("[data-study-project]")).to_contain_text("最近答对")
    assert "STUDY-PRIVATE-CANARY" not in page.evaluate("JSON.stringify([localStorage,sessionStorage])")
    assert not any("STUDY-PRIVATE-CANARY" in r for r in requests)
    page.reload()
    check("全部")
    expect(loc("[data-study-project]")).to_contain_text("已练 1 / 6")
    # A separate tab shares persistent progress, but has its own practice results.
    other = page.context.new_page()
    try:
        other.route("**/*", lambda r: r.continue_() if r.request.url.startswith((URL, "data:", "blob:")) else r.abort())
        other.goto(URL+"/?view=study&tab=ai")
        expect(other.locator("[data-study-project]")).to_contain_text("已练 0 / 6")
        expect(other.locator("[data-study-project]")).to_contain_text("尚未提交")
        expect(other.locator("[data-ai-progress]")).to_contain_text("0 / 26")
        expect(other.locator("[data-study-ai-intro]")).to_contain_text("已通过 2 / 8")
    finally:
        other.close()
    print("PASS persistent course and tab-scoped practice after reload and new tab", flush=True)
    page.evaluate("""() => {
      sessionStorage.setItem('iti-ai-session-mode','1');
      sessionStorage.setItem('iti-ai-study-v1',JSON.stringify({at:5,step:1,done:[1,2,3,4]}));
      document.documentElement.dataset.theme="dark"
    }""")
    loc(".study-tabs a").last.click()
    check("AI 学习")
    expect(loc("[data-study-ai-intro]")).to_contain_text("已通过 4 / 8")
    expect(loc("[data-study-ai-intro]")).to_contain_text("仅当前标签页")
    fit("dark",[320,390,1280])
    page.evaluate("""() => {
      sessionStorage.setItem('iti-ai-study-v1','{');
      sessionStorage.setItem('iti-ai-lab-completed-v1','{}');
    }""")
    page.goto(URL+"/?view=study&tab=bad")
    check("全部")
    expect(loc("[data-ai-progress]")).to_contain_text("无法读取")
    page.goto(URL+"/#/?view=study&tab=ai")
    check("AI 学习")
    page.goto(URL+"/?to=week-report")
    check("全部")
    expect(loc("#week-report")).to_be_visible()
    assert not errors, errors
    print("STUDY_CENTER_PASS",flush=True)


if __name__ == "__main__":
    server=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,
        env=dict(os.environ,ITI_CI_PORT=PORT),stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    try:
        ready=server.stdout.readline()
        assert b"CI_QA_READY" in ready,ready
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),headless=True)
            try:
                context=browser.new_context(locale="zh-CN",service_workers="block")
                try:
                    verify(context.new_page())
                finally:
                    context.close()
            finally:
                browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
