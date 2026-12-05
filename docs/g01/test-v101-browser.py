from playwright.sync_api import sync_playwright
from pathlib import Path
import zipfile,mimetypes,json,urllib.parse,base64
import sys
root=Path(__file__).resolve().parents[2];shot=root/'docs/g01/screenshots-v101';shot.mkdir(exist_ok=True)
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
  p.evaluate("async()=>{await import(build('game.js'))}");p.wait_for_selector('#focus-glyph:visible',timeout=10000);p.wait_for_timeout(300);return p
 p=page();assert p.locator('#pottery-cards button').count()==6;assert p.locator('#special-pottery button').count()==1;assert p.locator('#mission-hub,#mini-list,#mission-dialog').count()==0;p.screenshot(path=str(shot/'01-home.png'));logs.append('Six ordinary cards; special teapot; mission UI absent')
 p.locator('[data-pottery-card=P07]').click();p.wait_for_timeout(300);stored=p.evaluate('window.mem');state=json.loads(stored['cheongjagol_g01_prototype_v1']);assert state['active']['potteryId']=='P07';state['active']['stage']=2;state['active']['spin']=65;stored['cheongjagol_g01_missions_v1']='{"schemaVersion":1,"active":{"id":"M01"},"completed":{}}';legacy=stored['cheongjagol_g01_missions_v1'];p.close();p=page(state,stored);assert p.locator('#next').is_enabled();assert p.locator('#focus-glyph').inner_text()=='上';assert '자유롭게' in p.locator('#learn-task').inner_text();p.screenshot(path=str(shot/'02-shape.png'));p.locator('#next').click();assert p.locator('#stage-title').inner_text()=='조각';assert p.evaluate("mem['cheongjagol_g01_missions_v1']")==legacy;logs.append('P07 selected; old active mission preserved byte-for-byte; shape advances without answer')
 p.locator('.optional-hanja summary').click();assert p.locator('#unit-cards button').count()==24;p.locator('#unit-cards button').first.click();assert p.locator('#learning-dialog').is_visible();assert p.locator('.quiz-option').count()==0;p.locator('#learning-close').click();logs.append('24 optional read-only cards; no quiz')
 p.set_viewport_size({'width':390,'height':844});p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(300);assert p.evaluate('document.documentElement.scrollWidth <= innerWidth');p.screenshot(path=str(shot/'03-mobile.png'));logs.append('390px no horizontal overflow')
 assert not errors,errors;logs.append('Page errors: 0');print('\n'.join(logs));b.close()
