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
    ev("u.kind='Estudiante';u.done=[];home()")
    assert ev("!openModule(1)&&!allowed(0,'0-10')")
    ev("alias='fr.castro';sessionStorage.frPro='yes';home()")
    assert ev("route.every(m=>openModule(m)&&routeKeys(m).every(k=>allowed(m,k)))")
    assert ev("!u.done.length&&typeof social==='undefined'&&typeof challenge==='undefined'")
    ev("profile();gamesMenu();modelPractice('name');practiceModel(3,'name')")
    p.wait_for_selector('#stage[data-meshes]')
    assert ev('game.options.length===4&&game.options.includes(game.key)')
    ev("answer(game.options.indexOf(game.key))")
    assert ev("game.done&&game.hits===1")
    ev("finish(false,true);studyHome();studyOpen(3)")
    ev('studySystem("mus")')
    ev('studyPick(studyState.targets.findIndex(t=>t.name.includes("palmar largo")))')
    p.select_option('.opacity24 select','1')
    p.wait_for_timeout(400)
    p.screenshot(path='/tmp/fore24.png')
    ev("studyOpen(studyModels.findIndex(m=>m.marks&&m.ids[0]===194))")
    ev("studyPick(0)")
    p.wait_for_selector('#studyBody .boneTarget')
    ev('turnBody(2);returnToLandmark()')
    p.wait_for_timeout(300)
    p.screenshot(path='/tmp/bone24.png')
    ev("modelPractice('touch');practiceModel(9,'touch')")
    p.wait_for_selector('#stage[data-meshes]')
    ev("game.view.hit({c:game.task.id})")
    assert ev("game.done&&game.hits===1")
    assert not errors,errors
    print('OK revision, personal, practice, layers, landmark')
