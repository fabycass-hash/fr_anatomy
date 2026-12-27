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
    ev("u.kind='Estudiante';home()")
    p.get_by_text('Estudiar estructuras',exact=True).first.click(timeout=5000)
    print(ev('studyModels.length'),flush=True)
    print(ev('studyModels.slice(0,22).map(m=>[m.title,m.ids.length])'),flush=True)
    for i in [0,3,9,10,11,12,14,20,21,22,23,187,213]:
        ev(f'studyOpen({i})')
        print(i,ev('studyState.m.ids.filter(i=>!$("#studyBody").studyIds.includes(i)).map(nameOf)'),flush=True)
        assert ev("document.documentElement.scrollWidth<=390")
        ev("studyStart(2)")
        assert ev('!$("#studyOptions button").disabled')
        ev("studyAnswer(studyState.quiz.options.indexOf(studyState.selected.name))")
        assert p.locator('.studyGood').count()==1
        ev('studyNext()')
        ev('studyAnswer(0);studyNext()')
        assert 'aciertos' in p.inner_text('#studyInfo')
        assert not errors,errors
    run("atlas('ner')")
    run("isolate(557)")
    run("askHide(557)")
    print(ev("atlasBounds('CordGray23')"))
    assert ev("!!atlasBounds('CordGray23') && hiddenStructures.includes(557) && alone===gray23 && !atlasBounds('FR0')")
    assert not errors,errors
    run("atlas('ner')")
    run("askHide(557)")
    assert ev("!!atlasBounds('CordGray23') && !atlasBounds('FR0') && Number($('#body3').dataset.meshes)>1")
    print('OK estudio')
