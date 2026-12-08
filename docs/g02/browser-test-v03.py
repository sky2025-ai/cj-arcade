from playwright.sync_api import sync_playwright
from pathlib import Path
import zipfile,mimetypes,json
root=Path('/mnt/data/g02_v03');docs=root/'docs/g02'; common=zipfile.ZipFile('/mnt/data/arcade_common_js.zip'); print(common.namelist())
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']); errors=[]
 def setup(page):
  import base64
  g=root/'games/g02-blocks'; html=(g/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(g/'style.css').read_text()+'</style>').replace('<script type="module" src="game.js"></script>','')
  assets={}
  for f in (root/'assets/g02').rglob('*'):
   if f.suffix in ['.png','.webp']:
    rel='../../'+str(f.relative_to(root)); uri='data:'+mimetypes.guess_type(str(f))[0]+';base64,'+base64.b64encode(f.read_bytes()).decode();assets[rel]=uri;html=html.replace(rel,uri)
  args={k:(g/v).read_text() for k,v in {'engine':'modules/engine.js','learning':'modules/learning.js','visual':'modules/visual.js','game':'game.js'}.items()};args.update(data=json.loads((root/'data/hanja-allocation/g02.json').read_text()),scoring=common.read('js/scoring.js').decode(),storage=common.read('js/storage.js').decode())
  args['game'] += "\nwindow.__qa={wave:(n)=>visual.wave([{id:'H001',cells:[[8,0],[9,0]]}],n),complete:()=>{epoch++;board=empty();counts=Object.fromEntries(activeTopic.hanjaIds.map(id=>[id,2]));counts[activeTopic.hanjaIds[0]]=1;board[9][0]={id:activeTopic.hanjaIds[0],type:'meaning'};piece={x:0,y:7,rot:1,blocks:[{id:activeTopic.hanjaIds[0],type:'hanja'},{id:activeTopic.hanjaIds[1],type:'hanja'}]};phase='falling';piece=landing(board,piece);return settle()}};"
  args['visual']=args['visual'].replace("const base='../../assets/g02/characters/';",'const base=""; const assets='+json.dumps({k.split('/')[-1]:v for k,v in assets.items() if k.endswith('.png')})+';').replace("base+'dasan_guide.png'","assets['dasan_guide.png']").replace("base+'ahak_correct.png'","assets['ahak_correct.png']").replace("base+(ok?'cheongjeong_clear.png':'cheongjeong_encourage.png')","assets[ok?'cheongjeong_clear.png':'cheongjeong_encourage.png']")
  page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.evaluate('''async a=>{const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));const engine=url(a.engine),learning=url(a.learning.replace("'./engine.js'",JSON.stringify(engine))),visual=url(a.visual),scoring=url(a.scoring),storage=url(a.storage.replace("'./scoring.js'",JSON.stringify(scoring)));let m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});window.fetch=async()=>({ok:true,json:async()=>a.data});await import(url(a.game.replace("'./modules/engine.js'",JSON.stringify(engine)).replace("'./modules/learning.js'",JSON.stringify(learning)).replace("'./modules/visual.js'",JSON.stringify(visual)).replace("'../../js/scoring.js'",JSON.stringify(scoring)).replace("'../../js/storage.js'",JSON.stringify(storage))));}''',args);page.wait_for_function('document.querySelectorAll("#topic option").length===8');page.wait_for_function('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');assert page.locator('#board .cell').count()==60

 p=b.new_page(viewport={'width':1440,'height':1000});setup(p);p.screenshot(path=str(docs/'home-v03.png'));p.click('#sound');assert p.locator('#sound').get_attribute('aria-pressed')=='true';p.click('#sound');assert p.locator('#sound').get_attribute('aria-pressed')=='false';p.click('#start');p.keyboard.press('ArrowLeft');p.keyboard.press('ArrowUp');p.click('#hint');p.screenshot(path=str(docs/'desktop-v03.png'));p.click('#pause');assert p.locator('#pause').inner_text()=='계속하기';p.click('#pause');p.select_option('#topic','challenge');p.click('#start');assert p.locator('#study .studyrow').count()==28;p.screenshot(path=str(docs/'challenge-v03.png'));print('PASS actual HTML/CSS/module/JSON/image loading via source injection/data URLs and mock storage; audio context enabled/muted, controls, 28-character mode')
 # use real drop with hints in normal unit, seek removal; no injected state
 p.select_option('#topic','T101');p.click('#start');p.evaluate('''()=>{window.waveSeen=0;new MutationObserver(()=>{if(document.querySelector('.fx-burst'))window.waveSeen++}).observe(document.querySelector('#fx'),{childList:true})}''')
 for i in range(24):
  if p.locator('#result').is_visible():break
  p.wait_for_function('!document.querySelector("[data-action=drop]").disabled');p.click('#hint');p.click('[data-action=drop]');p.wait_for_timeout(80)
  if p.locator('.fx-burst').count():p.screenshot(path=str(docs/'chain-v03.png'));print('PASS actual removal particle effect');break
 # test visual stages and real settle on controlled fixture, explicitly not natural play
 p.select_option('#topic','T101');p.click('#start');p.click('#pause');
 for n in range(1,6):
  p.evaluate(f'window.__qa.wave({n})');assert p.locator('.fx-burst').last.locator('i').count()==n*6
  if n==5:p.screenshot(path=str(docs/'chain-v03.png'))
  p.wait_for_timeout(900)
 print('PASS controlled visual wave fixtures 1–5, particle counts 6–30')
 p.evaluate('window.__qa.complete()');assert p.locator('#result').is_visible();assert p.locator('#result').evaluate("e=>e.classList.contains('celebrate')");p.screenshot(path=str(docs/'clear-v03.png'),full_page=True);print('PASS real settle on controlled goal-completion fixture, clear animation and result')
 p.click('#start')
 # end game by dropping repeatedly
 for i in range(40):
  if p.locator('#result').is_visible():break
  p.wait_for_function('!document.querySelector("[data-action=drop]").disabled');p.click('[data-action=drop]');p.wait_for_timeout(100)
 p.wait_for_selector('#result',timeout=10000);p.screenshot(path=str(docs/'result-v03.png'),full_page=True);assert p.locator('#resultStars').inner_text().count('★')+p.locator('#resultStars').inner_text().count('☆')==3; print('PASS actual result screen and stars; localStorage record',p.evaluate('!!localStorage.getItem("cheongjagol_g02_blocks_v1")'))
 m=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);setup(m);m.tap('#start');m.tap('[data-action=left]');m.tap('[data-action=rotate]');m.screenshot(path=str(docs/'mobile-v03.png'),full_page=True);assert m.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;print('PASS mobile touch emulation, no horizontal overflow, no JS page errors');b.close()
