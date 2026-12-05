from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[2]/'games/g01-pottery'; out=root.parents[1]/'docs/g01/screenshots';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(root/'index.html').read_text().replace('<script type="module" src="game.js"></script>','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (root/'style.css').read_text()+'</style>');page.set_content(html)
 files={str(f.relative_to(root)):f.read_text() for f in root.rglob('*.js')}
 page.evaluate(r'''async files=>{window.mem={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});const urls={};function build(k){if(urls[k])return urls[k];let s=files[k].replace(/from ['"](\.[^'"]+)['"]/g,(_,rel)=>{const parts=k.split('/');parts.pop();for(const a of rel.split('/'))if(a==='..')parts.pop();else if(a!=='.')parts.push(a);return 'from '+JSON.stringify(build(parts.join('/')))});return urls[k]=URL.createObjectURL(new Blob([s],{type:'text/javascript'}))}window.mods={m:await import(build('modules/model.js')),i:await import(build('modules/inlay.js')),r:await import(build('modules/render.js')),p:await import(build('modules/patterns.js'))};let w=mods.i.craftInit(mods.m.newWork('P06'));w.stage=6;w.radii=mods.m.target(w);w.quality={material:100,shape:100,pattern:95};w.traced=mods.i.patternPoints(w).map((_,i)=>i);w.filled=[...w.traced];w.cleaned=[...w.traced];mem.cheongjagol_g01_prototype_v1=JSON.stringify({version:1,active:w,artworks:[]});await import(build('game.js'))}''',files)
 state=lambda:page.evaluate('JSON.parse(mem.cheongjagol_g01_prototype_v1)')
 assert page.locator('.glaze-cards button').count()==6
 page.get_by_role('button',name='옥청색').click();page.locator('#controls select').select_option('large')
 box=page.locator('#work').bounding_box();xy=lambda x,y:(box['x']+x/800*box['width'],box['y']+y/600*box['height'])
 for y in range(100,441,45):
  page.mouse.move(*xy(220,y));page.mouse.down();page.mouse.move(*xy(580,y),steps=15);page.mouse.up()
 assert page.locator('#next').is_enabled();page.screenshot(full_page=True,path=str(out/'06-glaze.png'));page.locator('#next').click()
 box=page.locator('#work').bounding_box()
 page.mouse.move(*xy(150,300));page.mouse.down();page.mouse.move(*xy(400,300),steps=8);page.mouse.up();page.get_by_role('button',name='가마 문 닫기').click()
 for _ in range(4):
  page.mouse.move(*xy(100,440));page.mouse.down();page.mouse.move(*xy(400,300),steps=8);page.mouse.up()
 assert state()['active']['heat']==75,state()['active']['heat']
 page.get_by_role('button',name='소성 시작',exact=True).click();page.screenshot(full_page=True,path=str(out/'07-firing.png'))
 for _ in range(40):
  if state()['active']['kilnPhase'] in ['cooling','ready']:break
  page.wait_for_timeout(400)
  if state()['active']['kilnPhase']=='firing' and state()['active']['heat']<65:page.get_by_role('button',name='장작 넣기 +10').click()
 page.screenshot(full_page=True,path=str(out/'08-cooling.png'));page.get_by_role('button',name='가마 문 열기').click(timeout=10000);page.screenshot(full_page=True,path=str(out/'09-reveal.png'));page.locator('#next').click(timeout=10000);page.locator('#next').click();assert len(state()['artworks'])==1;page.screenshot(full_page=True,path=str(out/'10-result.png'));assert not errors,errors;print('PASS palette 6, mouse glaze, kiln load/wood drag, real firing/cooling/reveal, mock save, zero page errors');b.close()
