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
    run('u.female=true;enterAtlas()')
    assert ev('!u.female&&layers.length===14&&visibleIds().includes(544)&&!visibleIds().includes(1044)')
    run("atlas('uri')")
    assert ev("Number($('#body3').dataset.meshes)===6")
    run("isolate(544)")
    assert "Uretra masculina" in p.inner_text('#note')
    assert "159,9 mm" not in p.inner_text("#note")
    assert ev("Math.abs(window.atlasBounds('FMA19667')[1]-83)<2")
    run("sexView(true)")
    run("isolate(544)")
    assert "35,3 mm" not in p.inner_text("#note")
    run("sexView(false)")
    for sex in ("false","true"):
        run("u.female="+sex+";openZone(territoryIndex('Colon por segmentos'))")
        assert ev("Number($('#body3').dataset.meshes)===6")
        assert ev("window.atlasBounds('ZA141_0')[1]<70")
        run("openZone(territoryIndex('Unión anorrectal y esfínteres'))")
        assert ev("Number($('#body3').dataset.meshes)===4")
        run("atlas('res')")
        assert ev("window.atlasBounds('FMA7394')[1]<100")
    run("sexView(false)")
    run("openZone(thyroidZone)")
    assert ev("hiddenStructures.includes(thyroidIds[2])")
    p.get_by_text('Mostrar lóbulo piramidal',exact=False).first.click()
    p.wait_for_selector('#body3[data-meshes]')
    assert ev("!hiddenStructures.includes(thyroidIds[2])")
    run("openZone(zoneSets.findIndex(z=>z.s==='art'&&z.name.startsWith('Rodilla')))")
    before=ev("Number($('#body3').dataset.meshes)")
    p.get_by_text('Retirar cápsula',exact=True).click()
    p.wait_for_selector('#body3[data-meshes]')
    assert ev("Number($('#body3').dataset.meshes)") == before-1
    run("atlas('car')")
    assert ev("thoracicVeins.every(i=>visibleIds().includes(i))")
    run("openZone(zoneSets.findIndex(z=>z.name.startsWith('Retorno torácico')))")
    assert ev("Number($('#body3').dataset.meshes)===5")
    run("openZone(zoneSets.findIndex(z=>z.name.startsWith('Pelvis femenina')))")
    assert ev("u.female&&visibleIds().includes(junction)")
    ev("sections()")
    p.wait_for_function("document.querySelector('#ctStatus').innerText.includes('520 × 552')")
    ev("selectPlane(0);multiCT=true;followCT(164);selectCT(165);renderSections()")
    assert ev("[164,165].every(id=>$('#slice0').tags.some(t=>t.id===id))")
    ev("toggleCommonCT()")
    assert ev("sharedSlices&&commonSlices(trackFor(tracked)[2],2).length>0&&[164,165].every(id=>$('#slice0').tags.some(t=>t.id===id))")
    assert not errors,errors
    print('OK · entrada, uretra, tiroides, cápsula, retorno torácico, pelvis y rótulos de TC')
