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
    ev("alias=`qa`;sessionStorage.frPro=`lifetime`;atlas('esq')")
    p.wait_for_selector('#body3[data-meshes]')
    print(ev("[zoneSets.length,Object.values(boneRows).flat().length,Object.values(boneRows).flat().filter(r=>r.manual).length]"))
    for id,key,expected in [(44,'Anterior arch',1),(45,'Dens axis',1),(324,'Foramen magnum',1),(345,'coronal',2),(338,'palatina media',2),(249,'Hilum',1),(265,'Bare area',1),(341,'Head of pancreas',1),(286,'Ángulo',1)]:
        j=ev("([i,k])=>boneRows[i].findIndex(r=>(r.key||r.name).includes(k))",[id,key])
        if j<0:raise AssertionError((id,key))
        ev("([i,j])=>landmark(i,j,'D')",[id,j])
        assert p.locator('.boneTarget').count()==1,(id,errors)
        assert ev("Number($('#body3').dataset.meshes)")==expected
        print(id,ev("$('.landmark b').textContent"),errors)
    ev("isolate(286)")
    p.wait_for_selector('#body3[data-meshes]')
    p.locator('.measureButton').tap()
    box=p.locator('#body3 canvas').bounding_box()
    for u,v in [(.5,.67),(.52,.67),(.47,.7),(.56,.71),(.45,.61),(.54,.6),(.52,.62),(.54,.64)]:
        p.locator('#body3 canvas').tap(position=dict(x=u*box['width'],y=v*box['height']))
        if 'mm' in p.locator('.measureResult').inner_text():break
    print(p.locator('.measureResult').inner_text(),errors)
    assert 'mm' in p.locator('.measureResult').inner_text()
    ev("visitMicro('dna')")
    p.locator('#bonds').tap()
    assert p.locator('#bonds').inner_text()=='Ver volumen'
    assert p.locator('#microControls select option').count()==13
    p.select_option('#microControls select','1')
    assert 'C1 · G24' in p.inner_text('#residue')
    ev("visitMicro('actin')")
    p.get_by_text('Enlaces',exact=True).tap()
    assert ev("document.documentElement.scrollWidth<=390")
    assert not errors,errors
    browser.close()
server.shutdown()
print('OK · referencias, medición y enlaces')
