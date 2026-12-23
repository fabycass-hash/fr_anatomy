"""Run with Python Playwright and Chromium from repository root."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import shutil
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='docs'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 ev=p.evaluate
 p.set_default_timeout(60000)
 p.goto('http://127.0.0.1:%s/edicion15.html'%server.server_port,wait_until='commit')
 p.wait_for_url('**/?v=15')
 ev("alias=`qa`;sessionStorage.frPro=`lifetime`;atlas('esq')")
 def tap(x,y):
  p.wait_for_timeout(500)
  canvas=p.locator('#body3 canvas:not(.microDissolve)')
  box=canvas.bounding_box()
  canvas.tap(position=dict(x=x*box['width'],y=y*box['height']))
  p.wait_for_timeout(480)
 def wait_node(key):
  p.wait_for_function('id=>currentMicroNodeId===id',arg=key)
  assert ev('document.documentElement.scrollWidth<=390')
 # Touch the two alternate endpoints and confirm the actual breadcrumb.
 for route,steps in [(0,['myocardium','cardiomyocyte','sarcomere']),(4,['neuron','axon','synapse'])]:
  assert not p.locator('.journeys').count()
  ev(f"beginJourney(journeys[{route}][0])")
  p.wait_for_selector('#body3 .nextScale')
  if route==0:
   p.locator('.heartSlice input').fill('55')
   assert ev("$('#body3').dataset.meshes==='118'")
  for step in steps:
   tap(.5,.5)
   wait_node(step)
  if route==0:
   tap(.31,.46)
   wait_node('actin')
   p.locator('#microTrail').get_by_text('Sarcómero').tap()
   wait_node('sarcomere')
   tap(.37,.50)
   wait_node('myosin')
  else:
   tap(.5,.274)
   wait_node('vesicle')
   tap(.5,.5)
   wait_node('transmitter')
   assert ev("currentMicroPath.slice(-2).join('/')")== 'vesicle/transmitter'
 assert not errors,errors
 print('OK · Entrada, corte del corazón y bifurcaciones táctiles')
 browser.close()
server.shutdown()
