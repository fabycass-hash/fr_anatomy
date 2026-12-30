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
    ev("alias='fr.castro';sessionStorage.frPro='yes';u.kind='Estudiante';u.done=[];home();moduleView(7)")
    for k in reversed(range(25)):
        ev(f"pathLesson(7,'7-c25-{k}')")
        assert ev("game?.tasks.length===10 && game.clinicalSet")
        ev("""for(let j=0;j<10;j++){
          answer(game.options.indexOf(game.key))
          if(!document.querySelector('#feedback details a'))throw Error('Sin referencia')
          next()
        }""")
        assert ev(f"u.done.includes('7-c25-{k}')")
    ev("alias='qa';sessionStorage.frPro='lifetime';u.done=route.slice(0,-1).flatMap(routeKeys);moduleView(7);pathLesson(7,'7-c25-0')")
    ev("for(let j=0;j<10;j++){answer((game.options.indexOf(game.key)+(j<3?1:0))%4);next()}")
    assert ev("!u.done.includes('7-c25-0')&&u.history[0].hits===7")
    assert not errors,errors
    print('OK · 250 casos y umbral clínico')
