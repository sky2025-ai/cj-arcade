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
 p=page(); assert p.locator('#mission-list button').count()==10;assert p.locator('#mini-list button').count()==6;assert p.locator('#mission-list button:disabled').count()==9;p.screenshot(path=str(shot/'01-mission-hub.png'));logs.append('10 missions / 6 mini games; M02–M10 initially locked')
 p.locator('#mission-list button').first.click();assert 'M01' in p.locator('#mission-active').inner_text();assert p.evaluate("JSON.parse(mem.cheongjagol_g01_missions_v1).active.potteryId")=='P01';logs.append('M01 starts new P01 and binds unique work ID')
 # free mini-game station with real pointer actions
 p.locator('#mini-list button').nth(3).click();p.wait_for_selector('#mission-dialog[open]');p.locator('.mission-item').nth(1).click();assert '다시' in p.locator('#mini-feedback').inner_text();p.locator('.mission-item').first.click();p.get_by_role('button',name='한지 펼치기',exact=True).click();p.screenshot(path=str(shot/'02-paper.png'));p.get_by_role('button',name='다음 도구').click();p.locator('.mission-item').nth(3).click();p.get_by_role('button',name='다음 도구').click();p.locator('.mission-item').nth(2).click();cv=p.locator('.mission-draw');cv.scroll_into_view_if_needed();r=cv.bounding_box();p.mouse.move(r['x']+20,r['y']+r['height']/2);p.mouse.down();
 for i in range(12):p.mouse.move(r['x']+(r['width']-20 if i%2==0 else 20),r['y']+r['height']/2,steps=12)
 p.mouse.up();p.screenshot(path=str(shot/'03-grind.png'));p.get_by_role('button',name='다음 도구').click();p.locator('.mission-item').nth(1).click();p.get_by_role('button',name='붓에 먹 묻히기').click();cv=p.locator('.mission-draw');cv.scroll_into_view_if_needed();r=cv.bounding_box();p.mouse.move(r['x']+20,r['y']+20);p.mouse.down();p.mouse.move(r['x']+r['width']-20,r['y']+r['height']-20,steps=25);p.mouse.up();p.screenshot(path=str(shot/'04-draft.png'));p.get_by_role('button',name='다음 도구').click();assert '수련 완료' in p.locator('#mission-body').inner_text();p.locator('#mission-close').click();logs.append('MG04: wrong tool rejected; paper, inkstone, real grinding gesture, dip and drawing completed')
 p.locator('#mini-list button').nth(4).click();p.screenshot(path=str(shot/'05-talent.png'));
 for i in range(4):p.locator('.mission-choice').nth(i).click();p.get_by_role('button',name='다음 활동').click()
 assert '수련 완료' in p.locator('#mission-body').inner_text();p.locator('#mission-close').click();logs.append('MG05 four representative activities')
 p.locator('#mini-list button').nth(5).click();p.screenshot(path=str(shot/'06-exhibit.png'));
 for i in range(4):p.locator('.mission-item').nth(i).click();p.get_by_role('button',name='다음 전시물').click()
 assert '수련 완료' in p.locator('#mission-body').inner_text();p.locator('#mission-close').click();logs.append('MG06 four exhibit classifications')
 stored=p.evaluate('window.mem');assert len(json.loads(stored['cheongjagol_g01_learning_v2'])['hanjaProgress'])>=12; p.close();p=page(stored=stored);assert 'M01' in p.locator('#mission-active').inner_text();p.set_viewport_size({'width':390,'height':844});p.locator('#mission-hub').scroll_into_view_if_needed();p.screenshot(path=str(shot/'07-mobile.png'));assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');logs.append('mock storage reload, 390px no overflow');print('errors',errors);assert not errors;b.close()
(root/'docs/g01/QA-v10-browser.txt').write_text('\n'.join(logs)+'\nNo page errors. Injected modules/mock fetch/storage; not real HTTP or WebGL.\n')
