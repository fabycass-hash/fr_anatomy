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
 ev("""write('accounts',[{n:'a'},{n:'b'}]);write('p:b',{xp:45,friends:['a']})
 write('tasks',[{owner:'b',players:['a','b'],scores:{a:1,b:2}}])
 write('duels',[{players:['a','b']}]);write('reports',[{owner:'a'},{owner:'b'}])
 switchTo('a','',true);save();profile()""")
 p.get_by_text('Eliminar cuenta local',exact=True).click()
 p.fill('#deleteAlias','b')
 assert p.is_disabled('#deleteNow')
 p.fill('#deleteAlias','a')
 with p.expect_navigation():p.click('#deleteNow')
 assert ev("""alias==='visitante'&&accounts().length===1&&accounts()[0].n==='b'
 &&read('p:b').xp===45&&!read('p:b').friends.length&&!read('p:a',null)
 &&!read('rememberSession',null)&&!read('rememberUser','')&&!shared('duels').length
 &&shared('tasks')[0].players.join()==='b'&&shared('tasks')[0].scores.b===2
 &&!shared('tasks')[0].scores.a&&shared('reports').length===1""")
 print('Borrado selectivo correcto')
 ev("alias='qa';sessionStorage.frPro='lifetime';sections()")
 p.wait_for_function("document.querySelector('#ctStatus').innerText.includes('520 × 552')")
 p.locator('#ctCompare [aria-pressed]').click()
 ids=ev('[...presentTissues].filter(isMuscleCT)')
 print(ev('[...presentTissues].filter(isMuscleCT).map(i=>tissueNames[i])'))
 for i in ids[:7]:p.select_option('#muscleList',str(i))
 assert ev("new Set([...comparison.values()].map(String)).size===6")
 ev('stepSlice(2,1);selectPlane(1)')
 assert ev("comparison.size===6")
 p.get_by_text('Limpiar marcas',exact=False).click()
 assert ev('!comparison.size&&!tracked')
 assert not errors,errors
 print('Comparación correcta')
