from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile,mimetypes,base64
root=Path(__file__).resolve().parents[2]; game=root/'games/g01-pottery'; out=root/'docs/g01/screenshots-v08';out.mkdir(exist_ok=True)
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
  if stage is not None: page.evaluate('''async stage=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let w=i.craftInit(m.newWork('P06'));w.stage=stage;w.glazingVersion=4;w.radii=m.target(w);w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};if(stage>=4){w.traced=i.patternPoints(w).map((_,i)=>i);if(stage>=5){w.filled=[...w.traced];w.cleaned=[...w.traced]}}localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:w,artworks:[]}))}''',stage)
  if stage is None and stored is None: page.evaluate('''async()=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js'));let a=m.POTTERIES.map((p,j)=>{let w=i.craftInit(m.newWork(p.id));w.stage=8;w.saved=true;delete w.artVersion;w.radii=m.target(w);w.pattern=['lotus','cloud','plum','bamboo','wave','crane'][j];w.patternLayout=j===1?'band':'center';w.glaze=['celadon','light','deep','jade','grey','dark'][j];w.traced=i.patternPoints(w).map((_,i)=>i);w.filled=[...w.traced];w.cleaned=[...w.traced];w.quality={material:95,shape:96,pattern:95,glaze:94,fire:98};return {work:w,score:96,date:new Date(2026,0,j+1).toISOString()}});localStorage.setItem('cheongjagol_g01_prototype_v1',JSON.stringify({version:1,active:a[0].work,artworks:a}))}''')
  page.evaluate("async()=>{await import(build('game.js'))}")
  if not fail:
   try: page.wait_for_function("document.querySelector('#guide-img').naturalWidth>0",timeout=5000)
   except Exception: print("DEBUG",stage,errors,page.locator("#guide-name").inner_text(),page.locator("#guide-img").get_attribute("src") is not None,flush=True);raise
  page.wait_for_timeout(250)
 boot(page);print('PASS actual Chromium Canvas fallback, 6 saved works',flush=True)
 for j in range(6):
  page.locator('#gallery .art').nth(j).get_by_role('button',name='작품 감상',exact=True).click();page.wait_for_timeout(100);assert 'Canvas 대체' in page.locator('#view-engine').inner_text();page.locator('#view-canvas').screenshot(path=str(out/f'fallback-{6-j}.png'));page.locator('#view-close').click()
  print('PASS fallback',6-j,flush=True)
 checks=page.evaluate("""async()=>{let m=await import(build('modules/model.js')),i=await import(build('modules/inlay.js')),p=await import(build('modules/patterns.js')),c=await import(build('modules/ceramic3d.js'));return Object.keys(p.PATTERNS).map(id=>{let w=i.craftInit(m.newWork());w.pattern=id;let n=i.patternPoints(w).length;let old={...w};delete old.artVersion;let legacy=i.patternPoints(old).length;let blank=c.textureCanvas(w).getContext('2d').getImageData(0,0,2048,1024).data;let empty=!blank.some(v=>v);w.filled=[0];let single=c.textureCanvas(w).getContext('2d').getImageData(0,0,2048,1024).data;let ink=0;for(let j=3;j<single.length;j+=4)if(single[j])ink++;return {id,n,legacy,empty,ink}})}""")
 assert len(checks)==12 and all(x['n']>x['legacy'] and x['empty'] and 0<x['ink']<300 for x in checks),checks
 print('PASS 12 new pattern designs; old counts unchanged; blank and single filled sample texture',checks,flush=True)
 page.locator('#gallery .art').nth(4).get_by_role('button',name='작품 감상',exact=True).click();page.wait_for_timeout(100);page.locator('#view-right').click();page.wait_for_timeout(100);assert '15°' in page.locator('#view-angle').inner_text();page.locator('#view-zoom').evaluate("e=>{e.value=250;e.dispatchEvent(new Event('input'))}");page.wait_for_timeout(100);assert '250%' in page.locator('#view-angle').inner_text();page.locator('#view-reset').click();page.locator('#view-camera').select_option('top');page.wait_for_timeout(100);assert '상단 시점 미지원' in page.locator('#view-engine').inner_text();page.locator('#view-camera').select_option('side');page.wait_for_timeout(100);page.locator('#view-reset').click();assert page.locator('#view-camera').input_value()=='front'
 with page.expect_download() as d:page.locator('#view-png').click()
 d.value.save_as(str(out/'fallback-artwork.png'))
 with page.expect_download() as d:page.locator('#view-cert').click()
 d.value.save_as(str(out/'fallback-certificate.png'))
 page.locator('#view-close').click();page.set_viewport_size({'width':390,'height':844});page.locator('#gallery .art').first.get_by_role('button',name='작품 감상',exact=True).click();page.wait_for_timeout(150);page.screenshot(path=str(out/'mobile-fallback.png'));assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;print('PASS fallback rotation UI, zoom 250%, PNG, certificate, mobile width, zero page errors',flush=True);b.close()
