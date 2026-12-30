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
    ev("alias='fr.castro';sessionStorage.frPro='yes';u.kind='Estudiante';home();moduleView(1)")
    assert 'Cráneo' in p.locator('main').inner_text()
    ev("pathLesson(1,'1-core-0')")
    p.wait_for_selector('#stage[data-meshes]')
    assert ev('game.tasks.length>=10')
    a=ev("cameraPose()")
    p.get_by_role('button',name='Acercar',exact=True).tap()
    assert ev("cameraPose()")!=a
    p.get_by_text('Desplazar',exact=True).first.tap()
    p.locator('#stage canvas').tap()
    assert ev('!game.done')
    p.get_by_text('Volver a girar',exact=True).tap()
    p.get_by_role('button',name='Rotar a la izquierda').tap()
    ev("game.view.hit({c:game.task.id})")
    assert ev('game.done&&game.hits===1')
    ev('finish(false,true)')
    for i in range(5):
        ev(f"pathLesson(8,'8-mus-{i}')")
        assert p.locator('#exercise svg[role=img]').count()
        ev("for(let j=0;j<10;j++){answer(game.options.indexOf(game.key));next()}")
    ev("library(3)")
    print('Biblioteca',ev("document.querySelector('#count').textContent"))
    assert 'PDF de Netter' not in p.locator('main').inner_text()
    print('Tiempo de búsqueda en ms',ev("""()=>{
      library()
      const t=performance.now()
      for(const word of ['m','mu','mus','musc','musculo']){$('#term').value=word;$('#term').oninput()}
      return performance.now()-t
    }"""))
    ev("start('Artrología',[qTask(test26.find(q=>q.station&&q.moduleId===3))])")
    p.wait_for_selector('#stage[data-meshes]')
    assert ev("$('#stage').studyIds.includes(game.mark)&&game.view.highlight===game.mark")
    assert not errors,errors
    print('OK · cráneo, cámara, histología y Test')
    browser.close()
