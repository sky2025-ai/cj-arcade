from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile,mimetypes,base64
root=Path(__file__).resolve().parents[2]; game=root/'games/g01-pottery'; out=root/'docs/g01/screenshots-v082';out.mkdir(exist_ok=True)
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
  if stage is not None: page.evaluate('''async stage=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let w=i.craftInit(m.newWork('P07'));w.stage=stage;w.glazingVersion=4;w.radii=m.target(w);w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};w.pattern="crane";if(stage>=4){w.traced=i.patternPoints(w).map((_,i)=>i);if(stage>=5){w.filled=[...w.traced];w.cleaned=[...w.traced]}}localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:w,artworks:[]}))}''',stage)
  if False: page.evaluate('''async()=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let a=m.POTTERIES.map((p,j)=>{let w=i.craftInit(m.newWork(p.id));w.stage=8;w.saved=true;delete w.artVersion;w.radii=m.target(w);w.pattern=['lotus','cloud','plum','bamboo','wave','crane'][j];w.patternLayout=j===1?'band':'center';w.glaze=['celadon','light','deep','jade','grey','dark'][j];w.traced=i.patternPoints(w).map((_,i)=>i);w.filled=[...w.traced];w.cleaned=[...w.traced];w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};return {work:w,score:96,date:new Date(2026,0,j+1).toISOString()}});localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:a[0].work,artworks:a}))}''')
  page.evaluate("async()=>{await import(build('game.js'))}")
  if not fail:
   try: page.wait_for_function("document.querySelector('#guide-img').naturalWidth>0",timeout=5000)
   except Exception: print("DEBUG",stage,errors,page.locator("#guide-name").inner_text(),page.locator("#guide-img").get_attribute("src") is not None,flush=True);raise
  page.wait_for_timeout(250)
 boot(page,stage=3)
 assert page.locator('#pottery optgroup').count()==2
 assert page.locator('#pottery optgroup').first.locator('option').count()==6
 assert page.locator('#pottery optgroup').last.locator('option').get_attribute('value')=='P05'
 print('PASS general 6 / special P05',flush=True)
 page.evaluate("window.events=[];document.addEventListener('g01:craft',e=>events.push(e.detail))")
 page.get_by_role('button',name='龍 용',exact=True).click()
 page.get_by_role('button',name='鶴 학',exact=True).click()
 pts=page.evaluate("""async()=>{const w=JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1')).active;const i=await import(build('modules/inlay.js')),r=await import(build('modules/render.js'));return r.mapPattern(w,i.patternPoints(w))}""")
 def draw_points(points):
  cv=page.locator('#work');cv.scroll_into_view_if_needed();bb=cv.bounding_box()
  for i,p in enumerate(points):
   x=bb['x']+p['x']*bb['width']/800;y=bb['y']+p['y']*bb['height']/600
   if i==0 or p.get('first'):
    if i:page.mouse.up()
    page.mouse.move(x,y);page.mouse.down()
   else:page.mouse.move(x,y)
  page.mouse.up()
 draw_points(pts);assert page.locator('#next').is_enabled();page.locator('#work').screenshot(path=str(out/'plate-carve.png'));page.locator('#next').click()
 draw_points(pts);page.get_by_role('button',name='표면 정리칼 선택',exact=True).click();draw_points(pts);assert page.locator('#next').is_enabled();page.locator('#work').screenshot(path=str(out/'plate-inlay.png'));page.locator('#next').click();page.locator('#next').click()
 cv=page.locator('#work');cv.scroll_into_view_if_needed();bb=cv.bounding_box();
 for y in range(105,496,20):
  page.mouse.move(bb['x']+200*bb['width']/800,bb['y']+y*bb['height']/600);page.mouse.down();page.mouse.move(bb['x']+600*bb['width']/800,bb['y']+y*bb['height']/600,steps=30);page.mouse.up()
 assert page.locator('#next').is_enabled();cv.screenshot(path=str(out/'plate-glaze.png'));page.locator('#next').click();print('PASS actual pointer carving, filling, cleaning, glazing and stage gates',flush=True)
 events=page.evaluate('events');assert any(e['type']=='plate_pattern_selected' for e in events);assert any(e['type']=='plate_surface_worked' for e in events);assert all(set(e['hanja'])<=set('上下中間光彩形影龍虎鳳鶴紙筆墨硯文武技藝詩書圖畫') for e in events if 'hanja' in e);print('PASS plate events',len(events),flush=True)
 page.evaluate("""async()=>{const key='cheongjagol_g01_prototype_v1',s=JSON.parse(localStorage.getItem(key));s.active.stage=8;s.active.quality={...s.active.quality,material:95,shape:96,fire:95};localStorage.setItem(key,JSON.stringify(s))}""")
 saved=page.evaluate('window.mem');page.close();page=b.new_page(viewport={'width':1440,'height':1100},accept_downloads=True);page.on('pageerror',lambda e:errors.append(str(e)));boot(page,stored=saved);page.get_by_role('button',name='완성 작품 감상',exact=True).click();page.wait_for_timeout(200);print('viewer',page.locator('#view-engine').inner_text(),flush=True);page.locator('#view-canvas').screenshot(path=str(out/'plate-gallery.png'))
 page.locator('#view-camera').select_option('top');page.wait_for_timeout(150);page.locator('#view-canvas').screenshot(path=str(out/'plate-gallery-top.png'))
 with page.expect_download() as d:page.locator('#view-png').click()
 d.value.save_as(str(out/'plate-artwork.png'))
 with page.expect_download() as d:page.locator('#view-cert').click()
 d.value.save_as(str(out/'plate-certificate.png'))
 page.evaluate("""async()=>{const key='cheongjagol_g01_prototype_v1',s=JSON.parse(localStorage.getItem(key)),w=s.active;const {buildCeramicMesh,textureCanvas}=await import(build('modules/ceramic3d.js'));const m=buildCeramicMesh(w);window.meshData={id:'P07',glaze:w.glaze,inlay:w.inlay,radii:w.radii,radius:m.radius,vertices:Array.from(m.vertices),indices:Array.from(m.indices)};window.uvData=textureCanvas(w).toDataURL('image/png')}""")
 (out/'P07-mesh.json').write_text(json.dumps(page.evaluate('meshData')));(out/'P07-uv.png').write_bytes(base64.b64decode(page.evaluate('uvData').split(',')[1]));assert not errors,errors;print('PASS gallery, PNG, certificate, export actual JS mesh+texture, no page errors',flush=True);b.close()
