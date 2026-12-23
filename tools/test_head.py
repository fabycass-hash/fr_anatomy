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
    for female,skin in [('false',455),('true',614)]:
        run("u.female="+female+";atlas()")
        assert ev("Number($('#body3').dataset.appendages)>0")
        print(female,ev("$('#body3').dataset.eyeHeight"))
        assert ev("$('#body3').dataset.skinOpaque==='true'")
        if female=='false':assert .89<float(ev("$('#body3').dataset.eyeHeight"))<.95
        else:assert ev("!$('#body3').dataset.eyeHeight")
        run('mask([%s])'%skin)
        assert ev("$('#body3').dataset.appendages==='0' && $('#body3').dataset.skin==='none'")
        run('historyMove()')
        assert ev("Number($('#body3').dataset.appendages)>0")
        print(female,ev("$('#body3').dataset.eyeHeight"))
        assert ev("$('#body3').dataset.skinOpaque==='true'")
        if female=='false':assert .89<float(ev("$('#body3').dataset.eyeHeight"))<.95
        else:assert ev("!$('#body3').dataset.eyeHeight")
        run("toggleLayer('teg')")
        assert ev("$('#body3').dataset.appendages==='0'")
    run('openZone(mammaryZone)')
    assert ev("Number($('#body3').dataset.meshes)===24")
    run('isolate(mammaryIds[2])')
    assert 'Lobulillos' in p.inner_text('#picked')
    for side in ['I','D']:
        run("openZone(zoneSets.findIndex(z=>z.s==='vision'&&z.side==='"+side+"'))")
        assert ev("Number($('#body3').dataset.meshes)===12")
        run('isolate(ocularMotors[0])')
        assert ev("parts.find(p=>p.id===selectedMesh).sd")==side
        p.get_by_text('Pantalla completa',exact=True).click()
        p.locator('.wideTools').click()
        assert p.locator('#fullNote').is_visible()
        assert ev("$('#body3').getBoundingClientRect().height>200")
        p.locator('.wideTools').click()
        p.get_by_text('Salir',exact=True).first.click()
        for key in ['auditoryChain','auricularRelief']:
            run("openZone(zoneSets.findIndex(z=>z.ids==="+key+"&&z.side==='"+side+"'))")
            assert ev("Number($('#body3').dataset.meshes)==="+key+".length")
            run('isolate('+key+'[0])')
            assert ev("parts.find(p=>p.id===selectedMesh).sd")==side
    run("openZone(territoryIndex('Paladar duro y blando'))")
    assert ev("Number($('#body3').dataset.meshes)>=6")
    run("isolate(extraIds['Soft palate'])")
    assert 'Paladar blando' in p.inner_text('#picked')
    run('isolate(551)')
    for node in ['myocardium','cardiomyocyte','sarcomere','myosin','sarcomere','actin']:
        ev('id=>visitMicro(id)',node)
        assert ev('currentMicroNodeId')==node
        if node in ['actin','myosin']:
            p.select_option('#microControls select','10')
            assert ('Subdominio' if node=='actin' else 'Cadena pesada') in p.inner_text('#residue')
    ev("visitMicro('gas')")
    p.click('#gasDetail')
    p.click('#volumeMode')
    assert p.inner_text('#volumeMode')=='Ver enlaces'
    p.get_by_text('Volver al intercambio gaseoso').click()
    assert p.locator('#gasDetail').count()==1
    ev("visitMicro('transmitter')")
    assert 'Acetilcolina' in p.inner_text('#microControls')
    p.click('#volumeMode')
    assert not errors,errors
    browser.close()
server.shutdown()
print('OK · piel y anexos, oídos, cavidad oral y residuos')
