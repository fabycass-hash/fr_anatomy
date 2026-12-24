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
    for female in ('false','true'):
        run('u.female='+female+';atlas()')
        run('askHide(u.female?614:455)')
        assert ev("!atlasBounds('FMA59815nsn')&&!atlasBounds('MajorD')&&!atlasBounds('GlansCl')")
        if female=='true':assert ev("atlasBounds('BodyCl')&&!!atlasBounds('FR121')")
        run("atlas()")
        run("toggleLayer('teg')")
        assert ev("!atlasBounds('FMA59815nsn')&&!atlasBounds('MinorI')&&!atlasBounds('FMA70751')")
    run("atlas('rep')")
    assert ev("document.getElementById('cuts').textContent.includes('Vulva y periné')")
    run('openZone(uterusZone21)')
    assert ev("u.female&&uterine21.length===10&&new Set(uterine21).size===10&&!!atlasBounds('FR122')")
    run("isolate(uterine21[2])")
    assert ev("!!atlasBounds('FR116')&&!atlasBounds('FR121')")
    run("openZone(territoryIndex('Vulva y periné · esquema'))")
    assert ev("u.female&&['MajorD','MinorI','BodyCl','GlansCl','Meatus','Introitus','Vestibule'].every(id=>atlasBounds(id))")
    run("openZone(territoryIndex('Paladar y orofaringe'))")
    assert ev("atlasBounds('ZA152_0')[2]<26&&atlasBounds('HD13_0')[2]<25&&!!atlasBounds('Buccal21')")
    print('OK · piel, orofaringe, paladar, útero y vulva')
