from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile,mimetypes,base64
root=Path(__file__).resolve().parents[2]; game=root/'games/g01-pottery'; out=root/'docs/g01/screenshots-v081';out.mkdir(exist_ok=True)
ref=zipfile.ZipFile('/mnt/data/cheongjagol_arcade_github_pages.zip'); manifest=json.loads((root/'data/g01/asset-manifest.json').read_text()); payload={}
for e in manifest['assets']:
 path=e['path']; f=root/path
 raw=f.read_bytes() if f.exists() else ref.read(path)
 payload[path]='data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(raw).decode()
files={str(f.relative_to(game)):f.read_text() for f in game.rglob('*.js')}; html=(game/'index.html').read_text().replace('<script type="module" src="game.js"></script>','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (game/'style.css').read_text()+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']); page=b.new_page(viewport={'width':1440,'height':1100},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 # each stage gets separate page/JS instance, same mock saved-state object passed across.
 def boot(page,stage=None,stored=None,fail=False):
  page.set_content(html)
  page.evaluate(r'''({files,manifest,payload,stored,fail})=>{window.mem=stored||{};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});window.fetch=async url=>({ok:!fail,json:async()=>manifest});const urls={};window.build=k=>{if(urls[k])return urls[k];let s=files[k].replace(/from ['"](\.[^'"]+)['"]/g,(_,rel)=>{const parts=k.split('/');parts.pop();for(const a of rel.split('/'))if(a==='..')parts.pop();else if(a!=='.')parts.push(a);return 'from '+JSON.stringify(build(parts.join('/')))});if(k==='modules/assets.js')s=s.replace("new URL('../../../',import.meta.url)","new URL('https://test.invalid/cj-arcade/')").replace('new URL(path,ROOT).href','window.testImages[path]||\"data:image/png;base64,invalid\"');return urls[k]=URL.createObjectURL(new Blob([s],{type:'text/javascript'}))};window.testImages=payload}''',dict(files=files,manifest=manifest,payload=payload,stored=stored,fail=fail))
  if stage is not None: page.evaluate('''async stage=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let w=i.craftInit(m.newWork('P05'));w.stage=stage;w.glazingVersion=4;w.radii=m.target(w);w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};if(stage>=4){w.traced=i.patternPoints(w).map((_,i)=>i);if(stage>=5){w.filled=[...w.traced];w.cleaned=[...w.traced]}}localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:w,artworks:[]}))}''',stage)
  if stage is None and stored is None: page.evaluate('''async()=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let a=m.POTTERIES.map((p,j)=>{let w=i.craftInit(m.newWork(p.id));w.stage=8;w.saved=true;delete w.artVersion;w.radii=m.target(w);w.pattern=['lotus','cloud','plum','bamboo','wave','crane'][j];w.patternLayout=j===1?'band':'center';w.glaze=['celadon','light','deep','jade','grey','dark'][j];w.traced=i.patternPoints(w).map((_,i)=>i);w.filled=[...w.traced];w.cleaned=[...w.traced];w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};return {work:w,score:96,date:new Date(2026,0,j+1).toISOString()}});localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:a[0].work,artworks:a}))}''')
  page.evaluate("async()=>{await import(build('game.js'))}")
  if not fail:
   try: page.wait_for_function("document.querySelector('#guide-img').naturalWidth>0",timeout=5000)
   except Exception: print("DEBUG",stage,errors,page.locator("#guide-name").inner_text(),page.locator("#guide-img").get_attribute("src") is not None,flush=True);raise
  page.wait_for_timeout(250)
 boot(page,stage=2)
 page.locator('#next').click()
 for k in ['주둥이','손잡이','뚜껑','꼭지']:
  assert k in page.locator('#stage-title').inner_text()
  assert page.locator('#next').is_disabled()
  r=page.locator('#controls input[type=range]').first
  if k=='주둥이':
   cv=page.locator('#work');cv.scroll_into_view_if_needed();bb=cv.bounding_box();page.mouse.move(bb['x']+bb['width']*.7,bb['y']+bb['height']*.4);page.mouse.down();page.mouse.move(bb['x']+bb['width']*.76,bb['y']+bb['height']*.36,steps=8);page.mouse.up()
  else:r.evaluate("e=>{e.value=String(+e.min+(+e.max-+e.min)*.65);e.dispatchEvent(new Event('input'))}")
  page.get_by_role('button',name='성형 완료',exact=True).click()
  assert page.locator('#next').is_enabled()
  page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out/f'craft-{k}.png'),full_page=True)
  page.locator('#next').click()
 assert '조립' in page.locator('#stage-title').inner_text()
 assert page.locator('#next').is_disabled()
 for k in ['주둥이','손잡이','뚜껑','꼭지']:
  chip=page.get_by_role('button',name=k+' 드래그',exact=True);chip.scroll_into_view_if_needed();bb=chip.bounding_box();pt=page.evaluate('''async k=>{const {joinPoint}=await import(build('modules/assembly.js'));const {geometry,radiusAt}=await import(build('modules/render.js'));const w=JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1')).active,g=geometry(w),p=joinPoint(w,g,t=>radiusAt(w.radii,t)*g.max/100,k),r=document.getElementById('work').getBoundingClientRect();return {x:r.left+p.x*r.width/800,y:r.top+p.y*r.height/600}}''',{'주둥이':'spout','손잡이':'handle','뚜껑':'lid','꼭지':'knob'}[k]);page.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2);page.mouse.down();page.mouse.move(pt['x'],pt['y'],steps=8);page.mouse.up();assert page.get_by_role('button',name=k+' ✓',exact=True).is_disabled(),k
 page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out/'assembled.png'),full_page=True);assert page.locator('#next').is_enabled();page.locator('#next').click();assert page.locator('#stage-title').inner_text()=='조각'
 print('PASS four shaping stages, four pointer drags, next gate, transition to carving',flush=True)
 w=page.evaluate("JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1')).active")
 assert all(v['crafted'] and v['attached'] and v['attachment']['method']=='canvas_drag' for v in w['parts'].values())
 page.evaluate("""async()=>{const key='cheongjagol_g01_prototype_v1',s=JSON.parse(localStorage.getItem(key));s.active.stage=8;s.active.quality={...s.active.quality,material:95,pattern:95,glaze:95,fire:95};localStorage.setItem(key,JSON.stringify(s))}""")
 saved=page.evaluate('window.mem');page.close();page=b.new_page(viewport={'width':1440,'height':1100},accept_downloads=True);page.on('pageerror',lambda e:errors.append(str(e)));boot(page,stored=saved);page.get_by_role('button',name='완성 작품 감상',exact=True).click();page.wait_for_timeout(200);print('viewer',page.locator('#view-engine').inner_text(),flush=True);page.locator('#view-canvas').screenshot(path=str(out/'gallery.png'));
 with page.expect_download() as d:page.locator('#view-png').click()
 d.value.save_as(str(out/'artwork.png'))
 with page.expect_download() as d:page.locator('#view-cert').click()
 d.value.save_as(str(out/'certificate.png'))
 assert not errors,errors;print('PASS saved manual parts, gallery, PNG, certificate, no page errors',flush=True);b.close()
