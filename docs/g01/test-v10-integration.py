from playwright.sync_api import sync_playwright
from pathlib import Path
import zipfile,mimetypes,json,urllib.parse,base64
import sys
root=Path(__file__).resolve().parents[2];shot=root/'docs/g01/screenshots-v10';shot.mkdir(exist_ok=True)
errors=[];logs=[]
reference=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/cheongjagol_arcade_github_pages.zip')
game=root/'games/g01-pottery'; ref=zipfile.ZipFile(reference); manifest=json.loads((root/'data/g01/asset-manifest.json').read_text()); payload={}
for e in manifest['assets']:
 path=e['path']; f=root/path
 raw=f.read_bytes() if f.exists() else ref.read(path)
 payload[path]='data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(raw).decode()
learning_manifest=json.loads((root/'assets/g01/learning/learning-asset-manifest.json').read_text()); mission_data=json.loads((root/'data/g01/learning-missions.json').read_text());
for a in learning_manifest['assets']:
 path=a['path'];payload[path]='data:image/png;base64,'+base64.b64encode((root/path).read_bytes()).decode()
files={str(f.relative_to(game)):f.read_text() for f in game.rglob('*.js')}; html=(game/'index.html').read_text().replace('<script type="module" src="game.js"></script>','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (game/'style.css').read_text()+'</style>')
allocation=json.loads((root/'data/hanja-allocation/g01.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']);ctx=b.new_context(viewport={'width':1440,'height':1100},device_scale_factor=1)
 def page(state=None, stored=None):
  p=ctx.new_page();p.set_default_timeout(8000);p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());
  stored=dict(stored or {})
  if state:stored['cheongjagol_g01_prototype_v1']=json.dumps(state)
  p.set_content(html)
  p.evaluate(r'''({files,manifest,payload,stored,fail,allocation,mission_data,learning_manifest})=>{window.mem=stored||{};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});window.fetch=async url=>({ok:!fail,json:async()=>String(url).includes("hanja-allocation")?allocation:String(url).includes("learning-missions")?mission_data:String(url).includes("learning-asset-manifest")?learning_manifest:manifest});const urls={};window.build=k=>{if(urls[k])return urls[k];let s=files[k].replace(/from ['"](\.[^'"]+)['"]/g,(_,rel)=>{const parts=k.split('/');parts.pop();for(const a of rel.split('/'))if(a==='..')parts.pop();else if(a!=='.')parts.push(a);return 'from '+JSON.stringify(build(parts.join('/')))});if(k==='modules/hanja-learning.js')s=s.replace("new URL('../../../data/hanja-allocation/g01.json',import.meta.url)","'https://test.invalid/data/hanja-allocation/g01.json'");if(k==='modules/mission.js')s=s.replace("new URL('../../../',import.meta.url)","new URL('https://test.invalid/cj-arcade/')").replace('new URL(a.path,root).href','window.testImages[a.path]').replace('new URL(assets.get(x).path,root).href','window.testImages[assets.get(x).path]');if(k==='modules/assets.js')s=s.replace("new URL('../../../',import.meta.url)","new URL('https://test.invalid/cj-arcade/')").replace('new URL(path,ROOT).href','window.testImages[path]||\"data:image/png;base64,invalid\"');return urls[k]=URL.createObjectURL(new Blob([s],{type:'text/javascript'}))};window.testImages=payload}''',dict(files=files,manifest=manifest,payload=payload,stored=stored,fail=False,allocation=allocation,mission_data=mission_data,learning_manifest=learning_manifest))
  p.evaluate("async()=>{await import(build('game.js'))}");p.wait_for_selector('#focus-glyph:visible',timeout=10000);p.wait_for_selector('#mission-list button');p.wait_for_timeout(300);return p
 p=page();p.locator('#mission-list button').first.click();stored=p.evaluate('window.mem');workstate=json.loads(stored['cheongjagol_g01_prototype_v1']);workstate['active']['stage']=2;workstate['active']['spin']=65;p.close();p=page(workstate,stored);assert p.locator('#next').is_disabled();logs.append('M01 shape gate blocks progression before four successful actions')
 def drag(i,dx):
  p.locator('#work').scroll_into_view_if_needed();v=p.evaluate("""async i=>{let m=await import(build('modules/render.js'));let w=JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1')).active;let g=m.geometry(w),r=document.querySelector('#work').getBoundingClientRect();return {x:r.x+(g.cx+w.radii[i]*g.max)*r.width/800,y:r.y+(g.top+i/31*g.height)*r.height/600,s:r.width/800}}""",i);p.mouse.move(v['x'],v['y']);p.mouse.down();p.mouse.move(v['x']+dx*v['s'],v['y'],steps=8);p.mouse.up();p.wait_for_timeout(100)
 drag(15,35);assert p.locator('#next').is_disabled();assert '上 ○' in p.locator('#mission-active').inner_text();drag(4,-35)
 for ch,i,dx in [('中',15,35),('下',27,35),('間',1,35)]:
  p.locator('#stage-hanja-options button').filter(has_text=ch+' ').click();drag(i,dx);assert p.locator('#learn-feedback').get_attribute('data-state')=='correct'
 assert p.locator('#next').is_enabled();assert p.locator('#mission-list button').nth(1).is_disabled();p.screenshot(path=str(shot/'15-m01-gate.png'));logs.append('M01: real pointer wrong action rejected; four correct actions unlock next stage, not next mission')
 # Explicit state fixture for final-stage save, not an entire playthrough.
 stored=p.evaluate('window.mem');workstate=json.loads(stored['cheongjagol_g01_prototype_v1']);workstate['active']['stage']=8;workstate['active']['quality']={'material':100,'shape':90,'pattern':90,'glaze':100,'fire':80};p.close();p=page(workstate,stored);p.locator('#next').click();assert p.locator('#mission-list button').nth(1).is_enabled();assert p.locator('#mission-list button').nth(2).is_disabled();assert '완료 1/10' in p.locator('#mission-status').inner_text();logs.append('M01: final-stage fixture + actual save button completes mission and unlocks only M02')
 # Reopen saved work and mission data to verify no duplicate reward/unlock.
 stored=p.evaluate('window.mem');p.close();p=page(stored=stored);assert '완료 1/10' in p.locator('#mission-status').inner_text();assert p.locator('#mission-list button').nth(1).is_enabled();logs.append('Completion + art storage reloaded without duplicate unlock (mock storage)')
 # M07 definition and pattern gate under fixture with prior missions marked completed.
 stored=p.evaluate('window.mem');state=json.loads(stored['cheongjagol_g01_missions_v1']);state['completed']={f'M{i:02}':{'date':'fixture'} for i in range(1,7)};state['active']=None;stored['cheongjagol_g01_missions_v1']=json.dumps(state);p.close();p=page(stored=stored);p.locator('#mission-list button').nth(6).click();assert p.evaluate("JSON.parse(mem.cheongjagol_g01_prototype_v1).active.potteryId")=='P07';assert p.locator('#mission-list button').nth(7).is_disabled();logs.append('M07 launch with explicit prior-completion fixture selects P07, not P05')
 print('errors',errors);assert not errors;b.close()
(root/'docs/g01/QA-v10-integration.txt').write_text('\n'.join(logs)+'\nNo page errors. Injected modules/mock fetch/storage; stage and prior-completion fixtures; no end-to-end firing.\n')
