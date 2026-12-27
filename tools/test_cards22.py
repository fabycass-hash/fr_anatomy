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
    run("enterAtlas()")
    run("atlas('mus')")
    for female in [False,True]:
        if female:run("sexView(true)")
        for mesh,label in [('FMA33581','ascendente'),('FMA33587','descendente'),('FMA45739','platisma'),('FMA46762','occipital')]:
            ev(f"chooseMesh('{mesh}')")
            for panel in ['#note','#fullNote']:
                text=p.text_content(panel)
                assert label in text and 'Inervación' in text and 'Contexto' not in text,text
            assert ev(f"!!atlasBounds('{mesh}')")
        assert ev("concepts.every((_,i)=>{const {d,g,f}=atlasCard(i);return !technicalText.test(d+ ' '+g)&&!f.some(([k,v])=>technicalField.test(k)||technicalText.test(v))})")
    assert not errors,errors
    print('OK fichas')
