"""Run from repository root with Chromium and Playwright installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import shutil

server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='docs'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    p = browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    p.set_default_timeout(120000)
    errors = []
    p.on('pageerror',lambda error: errors.append(str(error)))
    p.goto('http://127.0.0.1:%s/'%server.server_port)
    ev = p.evaluate
    ev('alias=`qa`;sessionStorage.frPro=`lifetime`')
    def run(cmd):
        ev(cmd)
        p.wait_for_selector('#body3[data-meshes]',timeout=30000)
        assert not errors,errors
    ev('studyHome()')
    failures=[]
    for i in range(ev('studyModels.length')):
        ev(f'studyOpen({i})')
        missing=ev('studyState.m.ids.filter(i=>!$("#studyBody").studyIds.includes(i)).map(nameOf)')
        if missing:failures.append((i,missing))
        if ev('!!studyState.m.marks'):
            ev("studyPick(0)")
            if not p.locator('#studyBody .boneTarget').count():failures.append((i,'marker'))
        if i<9:
            ev('studyToggle("side")')
            missing=ev('studyState.m.ids.filter(i=>!$("#studyBody").studyIds.includes(i)).map(nameOf)')
            if missing:failures.append((i,'I',missing))
        if i%10==0:print(i,failures,flush=True)
        assert not errors,errors
    assert not failures,failures
    print('OK catálogo')
