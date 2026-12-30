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
 ev("u.layers=systems.map(s=>s.k);atlas('car')")
 p.wait_for_selector('#body3[data-meshes]',timeout=30000)
 assert ev("layers.join()==='esq'&&!$('#spec')&&!$('#search')")
 ev("sections()")
 assert ev("!$('#views')&&$('#coronal27')&&!$('#muscleList')&&scan.data.length===260*276*469")
 ev("alias=`qa`;sessionStorage.frPro=`lifetime`")
 def model(expr):
  ev(expr)
  p.wait_for_selector('#body3[data-meshes]',timeout=30000)
  assert ev("document.documentElement.scrollWidth<=390"),expr
  assert ev("Number($('#body3').dataset.meshes)>0"),expr
 model("atlas('ner')")
 assert ev('!visibleIds().includes(128)&&!visibleIds().includes(104)')
 model("atlas('hearing')")
 assert ev('visibleIds().includes(104)&&visibleIds().includes(extraIds.Cochlea)')
 model("isolate(extraIds.Cochlea)")
 p.get_by_text('Pantalla completa',exact=True).click()
 p.wait_for_selector('#fullNote:visible')
 assert 'órgano espiral' in p.locator('#fullNote').inner_text()
 p.get_by_text('Salir',exact=True).click()
 for state in ['false','true']:
  model("u.female="+state+";atlas('teg')")
  assert ev("document.querySelectorAll('.atlasPins button').length")==26
  p.locator('.atlasPins button:visible').first.tap()
  assert 'frontal' in p.locator('#picked').inner_text().lower()
  model("atlas('rep')")
  assert ev('visibleIds().length')==(26 if state=='true' else 10)
 for key in ev('systems.map(s=>s.k)'):model("atlas('%s')"%key)
 for i in range(ev('organGroups.length')):model('openOrgan(%s)'%i)
 for i in range(ev('zoneSets.length')):model('openZone(%s)'%i)
 model("openZone(territoryIndex('Arterias encefálicas'))")
 assert ev("visibleIds().some(i=>nameOf(i).includes('M3'))")
 model("openZone(territoryIndex('Arcos de la mano'))")
 assert ev("visibleIds().includes(609)")
 model("landmark(194,3,'D')")
 p.wait_for_selector('.boneTarget')
 p.get_by_text('Cambiar de lado',exact=True).click()
 p.wait_for_selector('.boneTarget')
 assert ev('sidePart')=='FMA23131'
 model("openOrgan(13)")
 p.get_by_text('Solo vasos',exact=True).click()
 p.wait_for_selector('#body3[data-meshes="34"]')
 model("openOrgan(0)")
 ev('turnBody(.7);zoom3(.38);window.savedPose=cameraPose()')
 model('mask(visibleIds().slice(23,30))')
 assert ev('cameraPose().every((x,i)=>Math.abs(x-savedPose[i])<1e-7)')
 assert ev("$('#body3').dataset.meshes")=='25'
 model('isolate(visibleIds()[18])')
 assert ev("nameOf(piece)")=='Retina'
 model("atlas('mus')")
 model("isolate(267)")
 assert p.locator('#picked').get_by_text('Exploración interna').count()==1
 model("isolate(551)")
 ev("window.originalCanvas=$('#body3 canvas')")
 p.locator('#picked').get_by_text('Exploración interna').click()
 def micro(key):
  p.wait_for_function("currentMicroNodeId==='"+key+"'")
  assert ev("originalCanvas===$('#body3 canvas')")
 micro('myocardium')
 for key,label in [('cardiomyocyte','Cardiomiocito'),('sarcomere','Sarcómero')]:
  p.locator('#picked').get_by_text(label,exact=True).click()
  micro(key)
 assert '2.20' in p.locator('#measures').inner_text()
 p.locator('#microControls input').fill('100')
 assert '1.80 · A 1.60 · I total 0.20 · H 0.40' in p.locator('#measures').inner_text()
 p.locator('#play').click()
 p.locator('#play').click()
 p.locator('#bandQuiz').click()
 assert not p.locator('.microLabel:visible').count()
 p.locator('#bandQuiz').click()
 for key,label in [('actin','Actina'),('myosin','Miosina')]:
  p.locator('#picked').get_by_text(label,exact=True).click()
  micro(key)
  p.locator('#microTrail').get_by_text('Sarcómero').click()
  micro('sarcomere')
 p.locator('#microTrail').get_by_text('Corazón').click()
 micro('551')
 model("isolate(129,'FMA24475')")
 assert ev("sidePart==='FMA24475'&&$('#body3').dataset.meshes==='1'")
 ev("exploreInside(129)")
 micro('osteon')
 p.locator('#picked').get_by_text('Osteocito',exact=True).click()
 micro('osteocyte')
 p.get_by_text('Hacer quiz de esta estructura').click()
 assert ev('game.tasks.length===2&&game.m===8')
 ev('answer(game.options.indexOf(game.key));finish(false,true);atlas()')
 ev("downloadLayers(systems.map(s=>s.k))")
 p.wait_for_function("document.querySelector('output').textContent.includes('Guardado')",timeout=75000)
 p.context.set_offline(True)
 p.reload()
 ev("alias=`qa`;sessionStorage.frPro=`lifetime`;sections()")
 p.wait_for_selector('#slice0')
 p.wait_for_function("document.querySelector('#ctStatus').innerText.includes('520 × 552')")
 assert ev("masks.length===260*276*469")
 assert p.locator("#muscleList option").count()==48
 for i in ev("[...presentTissues].filter(isMuscleCT)"):
  p.select_option("#muscleList",str(i))
  ev("stepSlice(2,1)")
  assert ev("tracked===tissueAt(scan.p)&&[0,1,2].every(i=>document.getElementById('slice'+i).tags.some(t=>t.id===tracked))")
 ev("resetSections()")
 ev("chooseTissue(52,0)")
 assert ev("tracked===52&&tissueAt(scan.p)===52")
 for i in range(3):
  ev('selectPlane(%s)'%i)
  p.locator('#follow button').last.click()
  assert ev('tissueAt(scan.p)===52')
 ev('selectPlane(-1)')
 ev("stepSlice(2,-1)")
 assert ev("tracked===52&&$('#trackName').innerText.includes('Aorta')")
 ev("resetSections()")
 assert ev("ctLabels.length") == 62
 ev("selectPlane(0)")
 assert p.locator('.slice:visible').count()==1
 ev("markSection(24)")
 assert ev("scan.p[2]")==380
 ev("resetSections()")
 assert ev("sectionCases.length")==24
 ev("ctLabels.forEach((_,i)=>markSection(i));resetSections()")
 p.locator('#slice0').tap(position={'x':70,'y':80})
 assert ev("scan.p[0]!==130&&scan.p[1]!==138")
 ev("start('Cortes',[qTask(sectionCases[4])])")
 p.locator('.plate').first.tap()
 p.wait_for_selector('#plateZoom')
 ev("modal.close();finish(false,true)")
 for i in range(0,128,4):
  ev("start('Prueba',[qTask(applied[%s])])"%i)
  p.wait_for_selector('#stage[data-meshes]')
  ev('answer(game.options.indexOf(game.key));next()')
 ev("start('Test',[qTask(bank[0]),qTask(bank[1])])")
 for correct in ['true','false']:
  ev("answer(game.options.findIndex(x=>(x===game.key)==="+correct+"))")
  assert ev("getComputedStyle($('.ans.good')).color")== 'rgb(18, 100, 56)'
  assert p.locator('.ans.bad').count()==int(correct=='false')
  ev("next()")
 assert not errors,errors
 print(f'OK · 14 sistemas, 19 despieces, {len(ev("zoneSets"))} territorios, puntos cutáneos, TC sin conexión y 32 talleres')
 browser.close()
server.shutdown()
