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
    ev('alias=`qa`;sessionStorage.frPro=`lifetime`;atlas()')
    def ready():
        p.wait_for_selector('#body3[data-meshes]')
        assert ev('document.documentElement.scrollWidth<=390')
    ready()
    assert p.locator('#systemDock [aria-pressed=true]').count()==ev('systems.length')
    assert not p.locator('.journeys').count()
    ev('window.previousPose=cameraPose()')
    p.locator('#systemDock button').first.tap()
    ready()
    assert ev("!layers.includes('teg') && layers.length===systems.length-1 && cameraPose().every((x,i)=>Math.abs(x-previousPose[i])<1e-7)")
    p.select_option('#spec','0')
    ready()
    p.select_option('#spec','-1')
    ready()
    assert ev('layers.length===systems.length && organ===null')
    p.fill('#search','epicóndilo del humero')
    assert 'Epicóndilo medial' in p.inner_text('#results') and 'Epicóndilo lateral' in p.inner_text('#results')
    ev("landmark(194,4,'D')")
    p.wait_for_selector('.boneTarget')
    ev('beginJourney(551)')
    p.wait_for_selector('#body3 .nextScale')
    for node in ['myocardium','cardiomyocyte','dna']:
        ev('id=>visitMicro(id)',node)
        assert ev('currentMicroNodeId')==node
    p.locator('#body3 canvas:not(.microDissolve)').tap()
    assert 'átomo' in p.inner_text('#residue')
    ev('sections()')
    p.wait_for_selector('#slice0')
    ev('followCT(160);pinTissue(160);pinTissue(161);stepSlice(2,1)')
    assert ev('comparison.size===2 && comparison.get(160)!==comparison.get(161) && tracked===160')
    assert not errors,errors
    browser.close()
server.shutdown()
print('OK · Capas, encuadre, búsqueda, ADN y comparación de TC')
