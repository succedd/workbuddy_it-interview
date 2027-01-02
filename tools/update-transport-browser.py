"""Exercise compressed updates, HTTP 200 body stalls and retry with two real builds.
Run from repository root after building dist. Uses no real accounts or external network.
"""
import gzip, hashlib, json, os, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

port = os.getenv('ITI_CI_PORT', '4976')
origin = 'http://127.0.0.1:' + port
dist = Path(os.getenv('ITI_CI_DIST', 'dist'))
manifest = json.loads((dist/'release-manifest.json').read_bytes())
version, previous = manifest['version'], manifest['previous']
doc = manifest['documents']['/index.html']
carrier = f"/?iti_prepare={version}&iti_doc={doc['sha256']}&iti_format=bytes"
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

def get(path, accept='identity'):
    req = urllib.request.Request(origin + path, headers={'Accept-Encoding':accept})
    with opener.open(req, timeout=15) as r:
        assert r.status == 200, r.status
        return r.headers, r.read()

def control(opts=''):
    return json.loads(get('/__ci_control?' + opts)[1])

def wire_checks():
    for path, filename in [('/release-manifest.json', 'release-manifest.json'), (carrier, 'index.html')]:
        original = (dist/filename).read_bytes()
        for encoding, zipped in [('identity', False), ('gzip;q=0, br', False), ('gzip, deflate, br', True)]:
            headers, payload = get(path, encoding)
            assert 'no-store' in headers['cache-control'] and 'no-transform' in headers['cache-control']
            assert 'accept-encoding' in headers['vary'].lower()
            assert headers.get('Content-Encoding') == ('gzip' if zipped else None)
            assert (gzip.decompress(payload) if zipped else payload) == original
            if zipped:
                assert len(payload) < len(original)
                print('PASS gzip', filename, len(original), len(payload), hashlib.sha256(original).hexdigest(), flush=True)
    assert get('/tools','gzip')[0].get('Content-Encoding') is None

def start(b, phase):
    control('phase=' + phase + '&fault=&clear=1')
    ctx = b.new_context(locale='zh-CN', viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    page.set_default_timeout(43000)
    page.goto(origin+'/tools', wait_until='domcontentloaded')
    page.wait_for_function('()=>window.ITIUpdate && !!navigator.serviceWorker.controller')
    assert page.evaluate('window.PAGE_VER') == (previous if phase=='previous' else version)
    page.evaluate("localStorage.setItem('test-keep','retained')")
    return ctx, page

def photo(page, file):
    if os.getenv('FLOW_SHOTS'):
        page.locator('#iti-update-panel').screenshot(path=Path(os.environ['FLOW_SHOTS'])/file)

def check_stalls(b):
    ctx, page = start(b, 'previous')
    panel = page.locator('#iti-update-panel')
    control('phase=current&fault=stall-document-once&clear=1')
    page.locator('#iti-version-button').click()
    panel.get_by_role('button',name='立即更新').click()
    t = time.monotonic()
    expect(panel.locator('strong')).to_have_text('更新已校验，等待生效', timeout=56000)
    elapsed = time.monotonic()-t
    rows = control()['requests']
    docs = [i for i,r in enumerate(rows) if 'iti_format=bytes' in r['query']]
    assert len(docs)==2 and elapsed>=17 and rows[docs[1]]['wireBytes']<doc['bytes'], (docs,elapsed)
    assert not any(r['path'] in manifest['assets'] for r in rows[docs[0]+1:docs[1]])
    print('PASS older version',previous,'stalled HTTP 200 body recovered in %.1fs, one retry, no repeat assets'%elapsed,flush=True)
    photo(page,'stage.png')
    panel.get_by_role('button',name='应用更新').click()
    page.wait_for_function('v=>window.PAGE_VER===v',arg=version)
    expect(panel.locator('strong')).to_have_text('更新成功', timeout=25000)
    assert page.evaluate("localStorage.getItem('test-keep')")=='retained'
    print('PASS activation',version,'preserved local marker',flush=True)
    photo(page,'success.png')
    ctx.close()
    ctx, page = start(b, 'current')
    control('phase=current&fault=stall-manifest-once&clear=1')
    panel = page.locator('#iti-update-panel')
    # A successful loopback response can replace the retry panel between two
    # polling frames. Observe the actual rendered status on every replacement.
    page.evaluate("""() => {
        window.statuses = [];
        new MutationObserver(() => {
            const message=document.querySelector('#iti-update-panel .iti-update-message');
            if (message) window.statuses.push(message.textContent);
        }).observe(document.body, {childList:true});
    }""")
    page.locator('#iti-version-button').click()
    expect(panel.locator('strong')).to_have_text('正在检查更新')
    page.locator('#iti-version-button').click()
    expect(panel.locator('strong')).to_have_text('已是最新版本', timeout=30000)
    messages=page.evaluate('window.statuses')
    assert any('正在重试' in s for s in messages), messages
    assert len([r for r in control()['requests'] if r['path']=='/release-manifest.json'])==2
    print('PASS manifest timeout, progress, duplicate click coalesced, retry succeeded',flush=True)
    ctx.close()

if __name__=='__main__':
    server=subprocess.Popen(['node','tools/ci-release-ui-server.mjs'],env={**os.environ,'ITI_CI_PORT':port},stdout=subprocess.PIPE)
    try:
        assert b'READY' in server.stdout.readline()
        wire_checks()
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or None,args=['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
            check_stalls(b)
            b.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
