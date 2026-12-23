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
 p.set_default_timeout(100000)
 p.goto('http://127.0.0.1:%s/'%server.server_port)
 ev("alias='qa';sessionStorage.frPro='lifetime'")
 for i in [387,531,130,61,267,456]:
  ev("start('Reconocimiento',[{type:'touch',id:%d,ids:[%d]}])"%(i,i))
  p.wait_for_selector('#stage[data-meshes]')
  print(i,ev("$('#stage').dataset.meshes"))
  assert ev('game.view.ids.includes(game.task.id)')
  if i in (387,531,130):assert ev('game.view.ids.length===150')
  if i==61:assert ev('game.view.ids.includes(356)&&game.view.ids.every(i=>concepts[i].s==="ner")')
  ev('game.view.hit({c:game.task.id})')
  assert ev("game.hits===1")
 ev("start('Direcciones',[qTask(illustrated[15]),qTask(illustrated[19])])")
 for n in range(2):
  ev("answer(game.options.indexOf(game.key))")
  assert p.locator('.ans.good').count()==1
  ev('next()')
 assert not errors,errors
 print('OK')
