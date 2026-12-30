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
    ev("alias='free';sessionStorage.frPro='';u=empty();u.kind='Estudiante';home()")
    ev("atlas()")
    p.wait_for_selector('#body3[data-meshes]')
    assert ev("$('#body3').dataset.meshes>100")
    ev("basicAtlas(true)")
    p.wait_for_selector('#body3[data-meshes]')
    assert ev("$('#body3').dataset.meshes>200")
    ev("sections()")
    p.wait_for_selector('#depth27:enabled')
    ev("step27(1)")
    assert ev("$('#depth27').value==='139'&&!$('#muscleList')")
    p.get_by_text('Axial',exact=True).tap()
    assert ev('modal.open')
    ev("modal.close();profile();toggleSetting('night')")
    assert ev("getComputedStyle(document.body).backgroundColor==='rgb(16, 21, 29)'")
    ev("changeLanguage27('en');home()")
    assert 'Study structures' in p.locator('main').inner_text()
    ev("changeLanguage27('es');home()")
    for n in [5,10,20]:
        ev(f"sprint();$('#length27').value='{n}';$('#length27').onchange()")
        assert ev(f"+$('#seconds27').min==={n*30}&&+$('#seconds27').max==={n*84}")
        ev("$('#subject27').value='8';timed27()")
        p.wait_for_selector('#exercise')
        assert ev(f"game.tasks.length==={n}&&game.tasks.every(t=>bank[t.i].moduleId===8||classify(bank[t.i])===8)")
        ev("finish(false,true)")
    ev("sprint()")
    assert ev("modal.open&&!$('#length27')")
    ev("modal.close();practice(2)")
    for i in range(6):
        p.wait_for_selector('#stage[data-meshes]')
        assert ev("game.options.length===2&&$('#stage').studyIds.length>0")
        if i%2==0:
            ev("inspectFlash27(1)")
            p.wait_for_selector('#stage[data-meshes]')
        ev('answer(game.options.indexOf(game.key));next()')
    assert ev("u.history[0].passed&&u.history[0].hits===6")
    ev("u.done=route.slice(0,-1).flatMap(routeKeys).concat(routeKeys(7).slice(0,25));changeLanguage27('en')")
    for hits in [7,8,8,8,8]:
        ev("pathLesson(7,'7-final-0')")
        assert ev("game.tasks.length===10&&$('#exercise').textContent.includes('shoulder')")
        ev(f"for(let j=0;j<10;j++){{answer((game.options.indexOf(game.key)+(j<{hits}?0:1))%4);next()}}")
        assert ev("allowed(7,'7-final-1')")== (hits>=8)
    ev("pathLesson(7,'7-final-1')")
    assert ev("modal.open&&!game")
    ev("modal.close();studyHome();studyOpen(3)")
    p.wait_for_selector('#studyBody[data-meshes]')
    assert ev("today().sessions.study===1&&today().sessions.route===5&&today().sessions.timed===3")
    ev("home();u.lang='es';library();selectLength('Test',test26);runSelection(5)")
    p.wait_for_selector('#exercise')
    assert ev("today().sessions.test===1")
    assert not errors,errors
    print("OK · plan, TC, flashcards, idioma, nota y tiempo")
