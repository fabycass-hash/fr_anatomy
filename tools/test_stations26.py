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
    ev("alias='fr.castro';sessionStorage.frPro='yes';u.kind='Estudiante';home()")
    stations=ev("[...new Set(test26.filter(q=>q.station).map(q=>q[8]))]")
    for title in stations:
        p.evaluate("title=>start(title,[qTask(test26.find(q=>q.station&&q[8]===title))])",title)
        p.wait_for_selector('#stage[data-meshes]',timeout=40000)
        missing=ev("test26.filter(q=>q.station&&q[8]===game.title&&!$('#stage').studyIds.includes(q.target)).map(q=>q[3][0])")
        print(title,missing,flush=True)
        assert not missing
    assert not errors,errors
    print('OK')
