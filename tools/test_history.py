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
    ev("alias=`qa`;sessionStorage.frPro=`lifetime`;atlas()")
    def ready():
        p.wait_for_selector('#body3[data-meshes]')
    def step(cmd):
        ev(cmd)
        ready()
        print(cmd,ev("[layers.length,piece,alone,undoAtlas.length,redoAtlas.length,currentMicroNodeId]"),errors)
    def pose():
        return ev("cameraPose().map(v=>Math.round(v*1e7))")
    ready()
    assert ev("performance.getEntriesByType('resource').filter(x=>x.name.includes('.glb')).reduce((n,r)=>n+r.decodedBodySize,0)")<6500000
    assert not p.locator('.partrow').count()
    initial=pose()
    step("toggleLayer('dig')")
    p.locator('#viewer .tools').get_by_text('+',exact=True).tap()
    closer=pose()
    assert closer!=initial
    p.locator('#undo3').tap()
    assert pose()==initial and ev("!layers.includes('dig')")
    p.locator('#redo3').tap()
    assert pose()==closer
    step("historyMove()")
    step("historyMove()")
    assert ev("layers.length===systems.length && !undoAtlas.length")
    step("atlas('mus')")
    step("pickMesh(sideParts(267)[0])")
    step("hideSide(267,'D')")
    assert ev("hiddenMeshes.length>0")
    step('historyMove()')
    assert ev("piece===267 && hiddenMeshes.length===0")
    step('historyMove()')
    assert ev("piece===null && layers[0]==='mus'")
    step('historyMove(true)')
    assert ev("piece===267")
    step("isolate(194)")
    assert ev("!redoAtlas.length")
    step("historyMove()")
    assert ev("piece===267 && layers[0]==='mus'")
    step("openOrgan(0)")
    step("historyMove()")
    assert ev("organ===null && piece===267")
    step("isolate(551)")
    ev("visitMicro('myocardium')")
    ev("visitMicro('cardiomyocyte')")
    ev("historyMove()")
    assert ev("currentMicroNodeId==='myocardium'")
    ev("historyMove(true)")
    assert ev("currentMicroNodeId==='cardiomyocyte'")
    ev('historyMove()')
    step('historyMove()')
    assert ev("alone===551")
    step('historyMove()')
    assert ev("piece===267 && layers[0]==='mus'")
    assert not errors,errors
    browser.close()
server.shutdown()
print('OK · Historial de vista, zoom, selección, ocultación, búsqueda y recorrido interno')
