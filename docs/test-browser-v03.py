from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[2]/'games/g01-pottery'; out=root.parents[1]/'docs/g01/screenshots';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(root/'index.html').read_text().replace('<script type="module" src="game.js"></script>','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (root/'style.css').read_text()+'</style>');page.set_content(html)
 files={str(f.relative_to(root)):f.read_text() for f in root.rglob('*.js')}
 page.evaluate(r'''async files=>{window.mem={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});const urls={};function build(k){if(urls[k])return urls[k];let s=files[k].replace(/from ['"](\.[^'"]+)['"]/g,(_,rel)=>{const parts=k.split('/');parts.pop();for(const a of rel.split('/'))if(a==='..')parts.pop();else if(a!=='.')parts.push(a);return 'from '+JSON.stringify(build(parts.join('/')))});return urls[k]=URL.createObjectURL(new Blob([s],{type:'text/javascript'}))}window.mods={m:await import(build('modules/model.js')),i:await import(build('modules/inlay.js')),r:await import(build('modules/render.js')),p:await import(build('modules/patterns.js'))};let w=mods.i.craftInit(mods.m.newWork('P06'));w.stage=3;w.radii=mods.m.target(w);w.quality={material:100,shape:100};mem.cheongjagol_g01_prototype_v1=JSON.stringify({version:1,active:w,artworks:[]});await import(build('game.js'))}''',files)
 state=lambda:page.evaluate('JSON.parse(mem.cheongjagol_g01_prototype_v1)')
 assert page.locator('.pattern-card').count()==12
 assert page.evaluate('''()=>Object.keys(mods.p.PATTERNS).every(id=>['center','repeat','band'].every(l=>{let p=mods.p.craftPoints(id,l);return p.length>10&&p.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y))&&p[0].first}))''')
 page.get_by_role('button',name='鶴 학',exact=True).click();page.locator('#controls select').select_option('repeat');assert state()['active']['patternLayout']=='repeat';page.locator('#controls select').select_option('band');assert state()['active']['patternLayout']=='band';page.locator('#controls select').select_option('center');page.screenshot(path=str(out/'01-patterns.png'),full_page=True)
 def draw():
  pts=page.evaluate('''()=>{let w=JSON.parse(mem.cheongjagol_g01_prototype_v1).active;return mods.r.mapPattern(w,mods.i.patternPoints(w))}''');box=page.locator('#work').bounding_box();xy=lambda q:(box['x']+q['x']/800*box['width'],box['y']+q['y']/600*box['height']);
  for i,q in enumerate(pts):
   if q['first'] or i==0:
    if i:page.mouse.up()
    page.mouse.move(*xy(q));page.mouse.down()
   elif i%3==0 or i==len(pts)-1:page.mouse.move(*xy(q))
  page.mouse.up()
 draw();assert page.locator('#next').is_enabled();page.screenshot(path=str(out/'02-carving.png'),full_page=True);page.locator('#next').click()
 page.locator('#controls select').select_option('dark');draw();assert not page.locator('#next').is_enabled();page.screenshot(path=str(out/'03-filling.png'),full_page=True)
 page.get_by_role('button',name='표면 정리칼 선택').click();draw();assert page.locator('#next').is_enabled();page.screenshot(path=str(out/'04-cleaning.png'),full_page=True);page.locator('#next').click();page.locator('#next').click()
 for _ in range(300):
  if page.locator('#next').is_enabled():break
  page.get_by_role('button',name='대체 조작: 한 영역 칠하기').click()
 assert page.locator('#next').is_enabled();page.locator('#next').click()
 for _ in range(4):page.get_by_role('button',name='장작 넣기 +10').click()
 page.get_by_role('button',name='소성 시작 / 계속').click()
 for _ in range(30):
  if page.locator('#next').is_enabled():break
  page.wait_for_timeout(400)
  if int(page.locator('#feedback').inner_text().split()[2])<65:page.get_by_role('button',name='장작 넣기 +10').click()
 assert page.locator('#next').is_enabled();page.locator('#next').click();page.locator('#next').click();assert len(state()['artworks'])==1;page.screenshot(path=str(out/'05-result.png'),full_page=True)
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;print('PASS 12 patterns × 3 layouts, real mouse carving/fill/clean, gate, glaze alternative, real firing, mock gallery save, mobile width, zero errors')
 b.close()
