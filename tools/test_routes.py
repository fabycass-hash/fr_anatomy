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
    run("u.female=true;atlas('uri')")
    assert ev("Number($('#body3').dataset.meshes)===6")
    run('isolate(544)')
    assert "Uretra femenina" in p.inner_text('#note')
    run('openZone(mammaryZone)')
    assert ev("Number($('#body3').dataset.meshes)===24")
    p.get_by_text('Exponer glándula',exact=True).click()
    p.wait_for_selector('#body3[data-meshes="20"]')
    run('historyMove()')
    assert ev("Number($('#body3').dataset.meshes)===24")
    run('selectPart(mammaryIds[3])')
    assert ev('hiddenStructures.includes(mammaryIds[2]) && hiddenStructures.includes(breastPlanes[1])')
    run('historyMove()')
    assert ev('!hiddenStructures.length')
    for sex in ['true','false']:
        run("u.female="+sex+";atlas('car')")
        run('isolate(475)')
        assert ev("Number($('#body3').dataset.meshes)===1")
        for side in ['D','I']:
            run("openZone(zoneSets.findIndex(z=>z.route&&z.side==='"+side+"'&&z.ids.includes(219)))")
            assert ev("Number($('#body3').dataset.meshes)===6")
            run("openZone(zoneSets.findIndex(z=>z.route&&z.side==='"+side+"'&&z.ids.includes(981)))")
            p.get_by_text('Mostrar guías de continuidad',exact=True).click()
            p.get_by_text('Ocultar guías',exact=True).click()
            run('selectPart(981)')
            assert ev("parts.find(m=>m.id===selectedMesh).sd")==side
            for j in ev("zoneSets.map((z,j)=>z.paths&&z.s==='lin'&&z.side==='"+side+"'?j:-1).filter(j=>j>=0)"):
                run('openZone('+str(j)+')')
                assert ev("Number($('#body3').dataset.meshes)===zoneSets[zone].ids.length")
                run('selectPart(zoneSets[zone].ids[0])')
                assert ev("parts.find(m=>m.id===selectedMesh).sd")==side
    assert not errors,errors
    print('OK · pelvis, planos mamarios, recorridos por lado y guías de continuidad')
    browser.close()
server.shutdown()
