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
    ev("u.kind='Estudiante';home()")
    count=ev("""()=>{
      window.checkDeck=[...syllabus26.values()].flatMap(s=>s.deck).filter(t=>t.id!=null||bank[t.i]?.target!=null)
      return checkDeck.length
    }""")
    print(count,flush=True)
    ev("start('QA',checkDeck)")
    missing=[]
    for i in range(count):
        if i:ev(f"game.at={i};taskView()")
        p.wait_for_selector('#stage[data-meshes]',timeout=30000)
        if not ev("$('#stage').studyIds.includes(game.mark)"):
            missing.append(ev("[game.at,game.mark,nameOf(game.mark)]"))
            print(missing[-1],flush=True)
    assert not errors,errors
    assert not missing,missing
    print('OK · all models')
