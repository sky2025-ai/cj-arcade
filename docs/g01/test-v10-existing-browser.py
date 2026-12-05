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
 p=page();print('home',p.locator('#learning-status').inner_text(),flush=True);assert p.locator('.unit-glyph').count()==24;p.screenshot(path=str(shot/'08-original-home.png'));logs.append('Injected actual module code; mocked fetch with original JSON: 24 cards, 6 topics')
 for _ in range(3):p.get_by_role('button',name='물 추가 +10',exact=True).click()
 for _ in range(3):p.get_by_role('button',name='돌 하나 제거',exact=True).click()
 p.locator('#next').click();assert p.locator('#focus-glyph').inner_text()=='形';state=p.evaluate("JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1'))");stored=p.evaluate('window.mem');p.close();state['active']['stage']=2;state['active']['spin']=65;p=page(state,stored);p.screenshot(path=str(shot/'09-shape.png'))
 def drag(i,dx):
  p.locator('#work').scroll_into_view_if_needed();v=p.evaluate("""async i=>{let m=await import(build('modules/render.js'));let w=JSON.parse(localStorage.getItem('cheongjagol_g01_prototype_v1')).active;let g=m.geometry(w),r=document.querySelector('#work').getBoundingClientRect();return {x:r.x+(g.cx+w.radii[i]*g.max)*r.width/800,y:r.y+(g.top+i/31*g.height)*r.height/600,s:r.width/800}}""",i);p.mouse.move(v['x'],v['y']);p.mouse.down();p.mouse.move(v['x']+dx*v['s'],v['y'],steps=8);p.mouse.up();p.wait_for_timeout(100)
 drag(15,35);print('wrong',p.locator('#learn-feedback').inner_text(),flush=True);assert p.locator('#learn-feedback').get_attribute('data-state')=='retry';drag(4,-35);print('correct',p.locator('#learn-feedback').inner_text(),flush=True);assert p.locator('#learn-feedback').get_attribute('data-state')=='correct';p.screenshot(path=str(shot/'10-shape-correct.png'));logs.append('Real mouse: wrong region rejected, 上 accepted')
 for ch,i,dx in [('中',15,35),('下',27,35),('間',1,35)]:
  p.locator('#stage-hanja-options button').filter(has_text=ch+' ').click();drag(i,dx);print(ch,p.locator('#learn-feedback').inner_text(),flush=True);assert p.locator('#learn-feedback').get_attribute('data-state')=='correct'
 logs.append('中/下/間 actual pointer shaping success');p.locator('#next').click();assert p.locator('#focus-glyph').inner_text()=='龍';p.locator('[data-pattern=tiger]').click();assert p.locator('#learn-feedback').get_attribute('data-state')=='retry';p.locator('[data-pattern=dragon]').click();assert p.locator('#learn-feedback').get_attribute('data-state')=='correct'
 for ch in '虎鳳鶴':
  p.locator('#stage-hanja-options button').filter(has_text=ch+' ').click();p.locator('[data-pattern='+{'虎':'tiger','鳳':'phoenix','鶴':'crane'}[ch]+']').click();assert p.locator('#learn-feedback').get_attribute('data-state')=='correct'
 p.screenshot(path=str(shot/'11-pattern.png'));logs.append('Actual pattern cards: wrong rejected, four assigned animals accepted')
 p.locator('#observation-open').click();p.locator('.quiz-option').filter(has_text='光').click();assert '먼저' in p.locator('.quiz-feedback').inner_text();p.get_by_role('button',name='오른쪽',exact=True).click();p.locator('.quiz-option').filter(has_text='光').click();assert p.locator('.quiz-feedback').get_attribute('data-state')=='correct';p.screenshot(path=str(shot/'12-observation.png'))
 for ch,control in [('彩','녹청'),('形','상단'),('影','왼쪽')]:
  p.locator('.obs-switch').first.get_by_role('button',name=ch+' ',exact=False).click();p.get_by_role('button',name=control,exact=True).click();p.locator('.quiz-option').filter(has_text=ch).click();assert p.locator('.quiz-feedback').get_attribute('data-state')=='correct'
 logs.append('4 observation tasks: action required, correct answer accepted');p.locator('#learning-close').click();p.locator('.unit-glyph').filter(has_text='紙').click();p.locator('#learning-dialog-body').get_by_role('button',name='힌트 보기',exact=True).click();p.locator('.quiz-option').filter(has_text='紙').click();assert p.locator('.quiz-feedback').get_attribute('data-state')=='correct';p.screenshot(path=str(shot/'13-quiz.png'));p.locator('#learning-close').click();assert p.evaluate("JSON.parse(localStorage.getItem('cheongjagol_g01_learning_v2')).hanjaProgress.H069.assistedCorrect")==1;stored=p.evaluate('window.mem');p.close();p=page(stored=stored);assert p.evaluate("JSON.parse(localStorage.getItem('cheongjagol_g01_learning_v2')).hanjaProgress.H069.assistedCorrect")==1;logs.append('Hint-assisted record saved by original ID and survives new page with same mock storage');p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300);assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');p.locator('#learning-panel').scroll_into_view_if_needed();p.screenshot(path=str(shot/'14-mobile.png'));logs.append('390px viewport: no horizontal overflow');print('errors',errors,flush=True);assert not errors;b.close()
(root/'docs/g01/QA-v10-existing-browser.txt').write_text('\n'.join(logs)+'\nPage errors: '+str(errors)+'\n',encoding='utf-8')
