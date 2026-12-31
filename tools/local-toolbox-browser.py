"""Browser gate for the two local tools, using the actual Pages Worker fixture.

Run after the formal candidate build:
  python tools/local-toolbox-browser.py
Optional: ITI_CI_PORT, ITI_CI_DIST, ITI_CI_PREVIOUS_DIST and CHROMIUM_BIN.
Uses disposable, signed-out browser storage and synthetic inputs; no live services.
"""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import os
import shutil
import subprocess
import urllib.request

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
PORT = os.environ.get("ITI_CI_PORT", "4571")
ORIGIN = f"http://127.0.0.1:{PORT}"
ASSETS = {k: {f"/js/{n}.js", f"/css/{n}.css"}
          for k, n in [("config-diff", "local-diff"), ("network-toolbox", "local-net")]}
PRO_DETAILS = {f"/js/docs/local-net-pro-{n}.js" for n in ("diag", "plan", "ref", "har")}
PRO_DEFAULT = "/js/docs/local-net-pro-diag.js"
ALL_DETAILS = set.union(*ASSETS.values()) | PRO_DETAILS
# The example IP is from TEST-NET-2. Neither example is a real secret.
MARKERS = ("configuration-fixture-canary-5472", "198.51.100.137", "diagnostic-private-host.example")
ITDOG = "https://www.itdog.cn/http/"
THEMES = ("light", "dark", "paper", "aurora", "contrast")
total = 0


def check(value, name):
    global total
    if not value:
        raise AssertionError(name)
    total += 1
    print("PASS", name, flush=True)


def control(query=""):
    with urllib.request.urlopen(ORIGIN + "/__ci_control?" + query, timeout=10) as reply:
        return json.load(reply)


class Trace:
    """Inspect all requests, including blocked off-origin requests, without logging their contents."""
    def __init__(self, ctx):
        self.paths = []
        self.leak = False
        self.phase = None
        self.non_read = set()
        self.errors = []
        self.http_fail = []
        self.external = set()
        self.messages = []
        self.handoff = False
        self.handled = 0
        self.bad_handoff = False
        ctx.route("**/*", self.route)
        ctx.on("page", self.attach)

    def attach(self, page):
        page.on("pageerror", lambda err: self.errors.append(type(err).__name__))
        page.on("response", self.response)
        page.on("websocket", self.websocket)

    def websocket(self, ws):
        ws.on("framesent", lambda msg: self.messages.append(any(x in str(msg) for x in MARKERS)))

    def response(self, res):
        p = urlsplit(res.url).path
        if any(p.endswith(asset) for asset in ALL_DETAILS) and not res.ok:
            self.http_fail.append(res.status)

    def route(self, r):
        req = r.request
        u = urlsplit(req.url)
        payload = "|".join([unquote(req.url), str(req.post_data_buffer or b""), str(req.headers)])
        self.leak |= any(m in payload for m in MARKERS)
        if u.scheme in ("data", "blob", "about"):
            return r.continue_()
        if u.hostname == "www.itdog.cn":
            # Never reach ITDOG. Only this explicit user-action scenario receives a synthetic shell.
            if self.handoff and req.url == ITDOG and req.method == "GET" and req.is_navigation_request():
                self.handled += 1
                self.bad_handoff |= bool(req.headers.get("referer")) or bool(req.post_data_buffer)
                return r.fulfill(status=200, content_type="text/html", body="<!doctype html><title>Local fixture</title>")
            self.bad_handoff = True
            return r.abort()
        if u.scheme != "http" or u.netloc != f"127.0.0.1:{PORT}":
            if self.phase:
                self.external.add(self.phase)
            return r.abort()
        self.paths.append(u.path)
        if self.phase and req.method not in ("GET", "HEAD"):
            self.non_read.add(self.phase)
        return r.continue_()

    def requested(self, offset):
        return {asset for asset in ALL_DETAILS
                if any(path.endswith(asset) for path in self.paths[offset:])}


def viewport_ok(p):
    return p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")


def contrast(element):
    # Measure the rendered text against its nearest opaque background,
    # not against a theme swatch or a value from the stylesheet.
    return element.evaluate("""e=>{
          function lum(rgb) {
            const v=rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
            return .2126*v[0]+.7152*v[1]+.0722*v[2];
          }
          function rgb(s){const x=s.match(/[0-9.]+/g).map(Number);return [x.slice(0,3),x[3]??1];}
          let bg=[255,255,255]; const layers=[];
          for(let n=e;n;n=n.parentElement)layers.push(rgb(getComputedStyle(n).backgroundColor));
          for(const [color,a] of layers.reverse())bg=bg.map((v,i)=>color[i]*a+v*(1-a));
          const [raw,a]=rgb(getComputedStyle(e).color),fg=bg.map((v,i)=>raw[i]*a+v*(1-a));
          const [x,y]=[lum(fg),lum(bg)].sort((a,b)=>b-a);return (x+.05)/(y+.05);
        }""")


def source_badge(label, external, scope):
    expect(label).to_be_visible()
    expect(label).to_contain_text("第三方" if external else "自研")
    expect(label.locator('[aria-hidden=true]')).to_have_text("↗" if external else "‹/›")
    val = contrast(label)
    hue = label.evaluate("""e=>{const c=getComputedStyle(e).color.match(/[0-9.]+/g).map(Number);
         return c[2]>c[0]&&c[2]>c[1]?"blue":c[0]>c[1]&&c[1]>c[2]?"amber":"other"}""")
    check(val>=4.5 and hue==("amber" if external else "blue"), f"{scope}: {hue} source label, icon, text and contrast {val:.2f}:1")


def tab_to(p, element):
    # Exercise native focus order; never dispatch synthetic click events.
    for _ in range(65):
        p.keyboard.press("Tab")
        if element.evaluate("e=>e===document.activeElement"):
            return
    raise AssertionError("Control not reachable via native Tab navigation")


def themes(p, tool, selector, size):
    element = p.locator(selector).first
    for palette in THEMES:
        p.locator("#theme-btn").click()
        p.locator(f"#theme-menu [data-choice={palette}]").click()
        expect(p.locator("html")).to_have_attribute("data-palette", palette)
        expect(element).to_be_visible()
        check(viewport_ok(p), f"{size} {tool} {palette}: workspace fits viewport")
        value = contrast(element)
        own = p.locator('.hub-head .iti-origin-self' if tool != "directory" else ".hub-tool .iti-origin-self")
        expect(own).to_have_count(2 if tool == "directory" else 1)
        for label in own.all():
            source_badge(label, False, f"{size} {tool} {palette}")
        if tool == "network":
            source_badge(p.locator(".ln-external .ln-origin-external"), True, f"{size} {tool} {palette}")
        check(value >= 4.5, f"{size} {tool} {palette}: text contrast {value:.2f}:1")


def no_stored_input(p):
    return p.evaluate("""markers=>[localStorage,sessionStorage].every(s=>Object.keys(s)
       .every(k=>markers.every(m=>!k.includes(m)&&!String(s.getItem(k)).includes(m))))""", list(MARKERS))


def open_card(p, tool, term):
    q = p.get_by_role("searchbox", name="搜索工具")
    q.fill(term)
    card = p.locator(f'.hub-tool[href="/tools/{tool}"]')
    expect(card).to_be_visible()
    if tool in ASSETS:
        expect(card).to_contain_text("自研")
        tab_to(p, card)
        p.keyboard.press("Enter")
    else:
        card.click()


def directory(p):
    expect(p.get_by_role("searchbox", name="搜索工具")).to_be_visible()
    assert urlsplit(p.url).path == "/tools"


def diff(p, size):
    root = p.locator(".ld-tool")
    orig, new = (root.get_by_role("textbox", name=n) for n in ("原稿文本", "新稿文本"))
    a = f"# {MARKERS[0]}\nreplicas: 2\nmode: active\n"
    b = f"# {MARKERS[0]}\nreplicas: 3\nmode: active\ntimeout: 5s\n"
    root.get_by_label("选择原稿文件").set_input_files(
        {"name": "old-example.conf", "mimeType": "text/plain", "buffer": a.encode()})
    expect(orig).to_have_value(a)
    new.fill(b)
    tab_to(p, root.get_by_role("button", name="开始对比"))
    p.keyboard.press("Enter")
    for term in ("2 处变更", "修改 1 行", "新增 1 行", "删除 0 行"):
        expect(root.locator(".ld-summary")).to_contain_text(term)
    view = root.get_by_role("button", name="单栏" if size == "mobile" else "并排", exact=True)
    expect(view).to_have_attribute("aria-pressed", "true")
    root.get_by_role("checkbox", name="只看差异").check()
    expect(root.locator(".ld-view")).not_to_contain_text(MARKERS[0])
    root.get_by_role("button", name="下一处").click()
    expect(root.locator(".ld-current").first).to_be_visible()
    p.once("dialog",lambda dialog: dialog.accept())
    with p.expect_download() as dl:
        root.get_by_role("button", name="导出原始差异 .diff").click()
    d = dl.value
    patch = Path(d.path()).read_text()
    check(d.suggested_filename.endswith(".diff") and all(x in patch for x in
          ("@@", "-replicas: 2", "+replicas: 3", "+timeout: 5s")), f"{size}: real diff download matches edits")
    check(no_stored_input(p), f"{size}: diff fixtures absent from web storage")
    themes(p, "diff", ".ld-primary", size)


def network(p, size):
    root = p.locator(".ln-box")
    def cat(name):
        root.locator(f"button[data-cat={name}]").click()
        expect(root.locator(f"[data-section={name}]")).to_be_visible()
    def form(name):
        return root.locator(f"form[data-tool={name}]")
    def result(name):
        return root.locator(f"[data-result={name}] [data-body]")
    expect(root.locator("[data-cat]")).to_have_count(9)
    expect(root.locator("[data-pro-cat]")).to_have_count(4)
    expect(root.locator("[data-section=proDiag][data-pro-state=ready]")).to_be_visible()
    root.locator("[data-mode=basic]").click()
    expect(root.locator("[data-section=guide]")).to_be_visible()
    guide = root.locator("[data-addon=guide]")
    guide.locator("[name=symptom]").select_option("slow")
    guide.locator("[name=scope]").select_option("single")
    guide.locator("[name=other]").select_option("better")
    guide.get_by_role("button", name="给我排查步骤").click()
    answer = root.locator("[data-addon-result=guide]")
    expect(answer).to_contain_text("网络路径可能有关")
    expect(answer).to_contain_text("不能仅凭这一次")
    guide.locator("[name=scope]").select_option("many")
    expect(answer).to_be_hidden()
    check(True,f"{size}: guide reachable in new beginner mode, adapts to choices and clears stale answer")
    cat("timing")
    before_req=len(p.context.pages)
    root.locator("[data-timing]").click()
    timing=root.locator("[data-addon-result=timing]")
    expect(timing).to_be_visible()
    expect(timing).to_contain_text("初始文档")
    expect(timing).to_contain_text("不是 Ping")
    expect(timing).to_contain_text("站内切换")
    check(len(p.context.pages)==before_req, f"{size}: timing uses current browser document, no new tab")
    cat("commands")
    cmd=root.locator("[data-addon-result=commands] code")
    expect(cmd).to_have_text("ipconfig")
    root.locator("[name=os]").select_option("linux")
    root.locator("[name=purpose]").select_option("route")
    expect(cmd).to_have_text("ip route show")
    root.locator("[name=os]").select_option("mac")
    expect(cmd).to_have_text("route -n get default")
    root.locator("[name=purpose]").select_option("ping")
    expect(cmd).to_have_text("ping -c 4 example.com")
    p.context.grant_permissions(["clipboard-read","clipboard-write"])
    root.locator("[data-addon-copy=commands]").click()
    expect(root.locator("[data-addon-result=commands] .ln-status")).to_have_text("已复制。")
    check(p.evaluate("navigator.clipboard.readText()")=="ping -c 4 example.com", f"{size}: all OS templates, clipboard contains only command")
    cat("logs")
    log=root.locator("[data-addon=logs]")
    log.get_by_role("button",name="IP 示例").click()
    out=root.locator("[data-addon-result=logs]")
    expect(out).to_contain_text("IPv4 链路本地")
    log.get_by_role("button",name="DNS 示例").click()
    expect(out).to_contain_text("超时")
    log.get_by_role("button",name="Ping 示例").click()
    expect(out).to_contain_text("25.0%")
    log.locator("[name=kind]").select_option("auto")
    log.locator("textarea").fill("Server: diagnostic-private-host.example\nAddress: 192.0.2.1\nName: diagnostic-private-host.example\nAddress: 198.51.100.137\n<img src='https://diagnostic-private-host.example/pixel'>")
    expect(out).to_be_hidden()
    log.get_by_role("button",name="本地解读").click()
    expect(out).to_contain_text("答案段")
    expect(out).not_to_contain_text(MARKERS[1])
    expect(out).not_to_contain_text(MARKERS[2])
    expect(out.locator("img")).to_have_count(0)
    root.locator("[data-addon-copy=logs]").click()
    expect(out.locator(".ln-status")).to_have_text("已复制。")
    clipboard=p.evaluate("navigator.clipboard.readText()")
    check(not any(x in clipboard for x in MARKERS) and "答案段" in clipboard,f"{size}: privacy-safe summary only, no sensitive log text or executable HTML")
    log.get_by_role("button",name="清空").click()
    expect(log.locator("textarea")).to_have_value("")
    expect(out).to_be_hidden()
    log.get_by_role("button",name="本地解读").click()
    expect(out).to_contain_text("等待输入")
    expect(out.locator("[data-addon-copy=logs]")).to_be_hidden()
    check(True,f"{size}: clearing, unknown input and no misleading copy")
    cat("addr")
    ip = form("addr").locator("[name=cidr]")
    ip.fill(MARKERS[1] + "/27")
    form("addr").get_by_role("button", name="计算网段").click()
    for term in ("198.51.100.128/27", "255.255.255.224", "198.51.100.159", "198.51.100.129 ～ 198.51.100.158"):
        expect(result("addr")).to_contain_text(term)
    expect(result("addr").get_by_text("30", exact=True)).to_be_visible()
    ip.fill("192.0.2.1/33")
    form("addr").get_by_role("button", name="计算网段").click()
    expect(root.locator("[data-result=addr] .ln-status")).not_to_be_empty()
    expect(root.locator("[data-result=addr] [data-copy]")).to_be_hidden()
    expect(result("addr")).to_be_empty()
    ip.fill("2001:db8::9/127")
    ip.press("Enter")
    expect(result("addr")).to_contain_text("2001:db8::8/127")
    expect(result("addr")).to_contain_text("IPv6 没有广播地址")
    check(True, f"{size}: IPv4/IPv6 subnet results, stale clear and invalid prefix")
    root.get_by_role("searchbox", name="找工具").focus()
    tab_to(p, root.locator("button[data-cat=plan]"))
    p.keyboard.press("Enter")
    expect(root.locator("[data-section=plan]")).to_be_visible()
    form("plan").locator("[name=parent]").fill("192.0.2.0/24")
    form("plan").locator("[name=child]").fill("28")
    form("plan").get_by_role("button", name="划分子网").click()
    expect(result("plan")).to_contain_text("16 个 /28 子网")
    root.get_by_role("button", name="末页").click()
    expect(result("plan")).to_contain_text("192.0.2.240/28")
    form("relation").get_by_role("button", name="试试相邻网段").click()
    expect(result("relation")).to_contain_text("互不重叠")
    expect(result("relation")).to_contain_text("192.168.10.0/24")
    check(True, f"{size}: subnet pagination and adjacent CIDR relationship")
    cat("convert")
    form("convert").locator('[name=format]').select_option("hex")
    form("convert").locator('[name=value]').fill("0xc0000201")
    form("convert").get_by_role("button", name="转换地址").click()
    expect(result("convert")).to_contain_text("192.0.2.1")
    form("convert").get_by_role("button", name="IPv6 示例").click()
    expect(result("convert")).to_contain_text("2001:db8::1")
    check(True, f"{size}: hex to IPv4 and IPv6 compressed format")
    cat("ports")
    form("ports").locator("[name=query]").fill("53")
    form("ports").locator("[name=proto]").select_option("UDP")
    rows = root.locator(".ln-portrows article")
    expect(rows).to_have_count(1)
    expect(rows.first).to_contain_text("DNS")
    expect(rows.first).to_contain_text("UDP")
    form("ports").locator("[name=query]").fill("not-in-local-catalog")
    expect(rows).to_have_count(0)
    check(True, f"{size}: local port dictionary filters protocol and handles no matches")
    search = root.get_by_role("searchbox", name="找工具")
    search.fill("网速")
    expect(root.locator("[data-cat]:visible")).to_have_count(1)
    expect(root.locator("[data-section=speed]")).to_be_visible()
    form("speed").locator("[name=rate]").fill("100")
    form("speed").locator("[name=ru]").select_option("Mbit/s")
    form("speed").locator("[name=size]").fill("1")
    form("speed").locator("[name=su]").select_option("GB")
    form("speed").get_by_role("button", name="换算速度与耗时").click()
    expect(result("speed").get_by_text("80", exact=True)).to_be_visible()
    expect(result("speed").get_by_text("12.5", exact=True)).to_be_visible()
    check(True, f"{size}: tool search and 1 GB / 100 Mbit/s = 80 seconds at 12.5 MB/s")
    search.fill("")
    check(no_stored_input(p), f"{size}: network fixtures absent from Web Storage")
    themes(p, "network", ".ln-work:not([hidden]) .ln-primary", size)


def run_one(b, size, version):
    viewport = {"width": 390, "height": 844} if size == "mobile" else {"width": 1280, "height": 900}
    # Block service workers in the *inspection* context so route() sees all requests.
    # Navigation and all public files still come from the real compiled Pages Worker.
    ctx = b.new_context(viewport=viewport, has_touch=size == "mobile", locale="zh-CN",
                        service_workers="block", accept_downloads=True)
    tr = Trace(ctx)
    p = ctx.new_page()
    try:
        p.goto(ORIGIN + "/", wait_until="domcontentloaded")
        # CSP disallows the JS eval used internally by Playwright wait_for_function.
        expect(p.locator("#theme-btn")).to_have_attribute("aria-haspopup", "menu")
        check(p.evaluate("!!window.__ITI_PUBLIC_LIGHT_SHELL__"), f"{size}: hydrated real light shell")
        check(p.evaluate("window.PAGE_VER") == version, f"{size}: current candidate homepage")
        p.locator('.hub-nav a[data-nav="tools"]').click()
        directory(p)
        themes(p, "directory", '.hub-tool[href="/tools/config-diff"] .iti-origin-self', size)
        # Give the idle card observer and normal async requests a chance to run.
        p.wait_for_timeout(1300)
        check(not tr.requested(0), f"{size}: home and directory request neither detail JS nor CSS")
        for cat, term, f in (("config-diff","配置",diff), ("network-toolbox","CIDR",network)):
            begin = len(tr.paths)
            open_card(p, cat, term)
            if cat == "config-diff":
                expect(p.locator(".ld-tool")).to_be_visible()
            else:
                expect(p.locator("[data-section=proDiag][data-pro-state=ready]")).to_be_visible()
            expected = ASSETS[cat] | ({PRO_DEFAULT} if cat=="network-toolbox" else set())
            check(tr.requested(begin) == expected, f"{size}: {cat} requests own detail assets; network loads only the default professional module")
            tr.phase = cat
            f(p, size)
            if cat == "network-toolbox":
                link = p.locator('#hub-work a[href^="https://"]')
                expect(link).to_have_count(1)
                expect(link).to_have_attribute("href", ITDOG)
                expect(link).to_have_attribute("target", "_blank")
                expect(link).to_have_attribute("referrerpolicy", "no-referrer")
                check({"noopener","noreferrer"} <= set(link.get_attribute("rel").split()) and
                      not tr.bad_handoff and tr.handled == 0, f"{size}: the fixed optional provider link did not prefetch or navigate")
                tab_to(p, link)
                tr.handoff = True
                with ctx.expect_page() as popup:
                    p.keyboard.press("Enter")
                dest = popup.value
                dest.wait_for_load_state("domcontentloaded")
                check(dest.url == ITDOG and dest.evaluate("!window.opener && !document.referrer") and
                      tr.handled==1 and not tr.bad_handoff, f"{size}: user click only opens a new tab, no query, referrer or content sent (intercepted)")
                tr.handoff = False
                dest.close()
            tr.phase = None
            p.go_back(wait_until="commit")
            directory(p)
            check(no_stored_input(p), f"{size}: no automatic Web Storage copy after leaving {cat}")
        open_card(p, "json", "JSON")
        p.locator("#tool-input").fill('{"precise":12345678901234567891,"duplicate":1,"duplicate":2}')
        p.locator("#convert").click()
        out = p.locator("#tool-output").input_value()
        check("\n" in out and "12345678901234567891" in out and out.count('"duplicate"')==2,
              f"{size}: browser back to directory, JSON formatter functional and precise")
        # Use a fresh page per direct URL, not the already-running SPA.
        for path, component, other in (("config-diff", ".ld-tool", ".ln-box"),
                                       ("network-toolbox", ".ln-box", ".ld-tool")):
            fresh = ctx.new_page()
            start = len(tr.paths)
            fresh.goto(ORIGIN + "/tools/" + path, wait_until="domcontentloaded")
            expect(fresh.locator(component)).to_be_visible()
            expect(fresh.locator(other)).to_have_count(0)
            if path == "config-diff":
                expect(fresh.get_by_role("textbox", name="原稿文本")).to_have_value("")
                expect(fresh.get_by_role("textbox", name="新稿文本")).to_have_value("")
            else:
                expect(fresh.locator("[data-section=proDiag][data-pro-state=ready]")).to_be_visible()
                fresh.locator("[data-mode=basic]").click()
                expect(fresh.locator("[data-section=guide]")).to_be_visible()
                fresh.locator("[data-cat=timing]").click()
                fresh.locator("[data-timing]").click()
                expect(fresh.locator("[data-addon-result=timing]")).to_be_visible()
                expect(fresh.locator("[data-addon-result=timing]")).not_to_contain_text("本工具由站内切换进入")
                fresh.locator("[data-cat=addr]").click()
                expect(fresh.locator('[name=cidr]')).not_to_have_value(MARKERS[1] + "/27")
            check(fresh.evaluate("!!window.__ITI_PUBLIC_LIGHT_SHELL__") and
                  tr.requested(start) == ASSETS[path] | ({PRO_DEFAULT} if path=="network-toolbox" else set()), f"{size}: {path} direct URL opens independently with no prior inputs")
            fresh.close()
        check(not tr.leak and not any(tr.messages) and not tr.non_read,
              f"{size}: no fixture in requests or WebSocket frames, no writes on edits")
        check(not tr.external, f"{size}: no off-origin request during use")
        check(not tr.errors and not tr.http_fail, f"{size}: no page error or failed tool asset")
    finally:
        ctx.close()


def main():
    env = {**os.environ, "ITI_CI_PORT":PORT}
    proc = subprocess.Popen(["node","tools/ci-release-ui-server.mjs"], cwd=ROOT, env=env,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    try:
        line = proc.stdout.readline()
        if b"CI_QA_READY" not in line:
            raise RuntimeError("CI fixture failed to start: " + line.decode(errors="replace").strip()[:250])
        version = control("phase=current&fault=&clear=1")["current"]
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or shutil.which("chromium") or None,
                headless=True, args=["--no-sandbox","--disable-background-networking",
                "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
            try:
                for size in ("desktop", "mobile"):
                    run_one(b, size, version)
            finally:
                b.close()
        print("LOCAL_TOOLBOX_BROWSER_PASS", total, version, flush=True)
    finally:
        proc.terminate()
        proc.wait(timeout=10)


if __name__ == "__main__":
    main()
