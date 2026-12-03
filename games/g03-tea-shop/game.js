import {loadHanja} from '../../js/data-loader.js';
import {attemptScore,sumScores,getStars} from '../../js/scoring.js';
import {recordResult,getSettings,updateSettings} from '../../js/storage.js';
import {createEffects,createCombo} from '../../js/effects.js';
import {createG03Audio} from './g03-audio.js?v=3.0';
import {getCollection} from '../../js/rewards.js';
const ROOT=new URL('../../',import.meta.url), $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=async p=>{const r=await fetch(new URL(p,ROOT));if(!r.ok)throw Error(`${p}: ${r.status}`);return r.json()};
const uid=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let manifest,ing,rec,cust,orders,deco,items,recipes,customers,hanja=new Map(),state,view='start',busy=false,feedback='',bad=false,selected=null,customerMood='idle',hostMood='guide',tab='A',bookTab=0,toastTimer,drag=null,suppressClick=0,storageOK=true,lights=new Set(),previewId=null;
let effects=createEffects(), combo=createCombo();const audio=createG03Audio();
const asset=id=>{const p=manifest.assetsById[id];if(!p)throw Error('등록되지 않은 이미지: '+id);return new URL(p,ROOT).href};
const img=(id,alt='',attrs='')=>`<img src="${esc(asset(id))}" alt="${esc(alt)}" draggable="false" ${attrs}>`;
const count=()=>state.completedMissionIds.length, score=()=>sumScores(Object.values(state.missionScores));
const level=()=>deco.levels.filter(x=>count()>=x.unlockCompleted).at(-1),tool=()=>rec.tools.filter(x=>count()>=x.unlockCompleted).at(-1);
const mission=()=>state.practice?{id:'FREE',title:'자유 주문',customerId:state.practice.customerId,orderDialogue:customers.get(state.practice.customerId).dialogue.order,tasks:[{type:'brew',recipeId:state.practice.recipeId,optionItemIds:state.practice.options,requiredIngredientIds:recipes.get(state.practice.recipeId).ingredientIds}],hint:'차 이름과 재료를 다시 확인해 보세요.'}:orders.missions.find(m=>!state.completedMissionIds.includes(m.id));
const task=()=>mission()?.tasks[state.taskIndex];const recipe=()=>recipes.get(task()?.recipeId);
const actionNames={heat:'가열하기',cool:'식히기',steep:'차 우리기',stir:'섞기',pour:'차 따르기'};
const stepName=s=>s.action==='add'?`${items.get(s.itemId).name} 넣기`:actionNames[s.action]??s.action;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function fresh(){return {version:1,sessionId:uid(),completedMissionIds:[],missionScores:{},coins:orders.currency.initial,ownedDecorationIds:[],rewardIds:[],paidTransactionIds:[],taskIndex:0,pairIndex:0,attempt:1,phase:'select',selectedIngredients:[],brewStepIndex:0,practice:null,options:[],motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,started:false,resultRecorded:false,finalRewardSeen:false}};
function restore(){const base=fresh();try{const raw=JSON.parse(localStorage.getItem(orders.persistence.key)||'null');if(!raw||raw.version!==1)return base;const ids=new Set(orders.missions.map(m=>m.id));const done=Array.isArray(raw.completedMissionIds)?[...new Set(raw.completedMissionIds.filter(x=>ids.has(x)))]:[];if(done.some((id,i)=>id!==orders.missions[i].id))return base;const s={...base,...raw,completedMissionIds:done,missionScores:Object.fromEntries(done.map(id=>[id,[100,70,30].includes(raw.missionScores?.[id])?raw.missionScores[id]:30])),coins:Number.isSafeInteger(raw.coins)&&raw.coins>=0?raw.coins:0,ownedDecorationIds:[...new Set((Array.isArray(raw.ownedDecorationIds)?raw.ownedDecorationIds:[]).filter(id=>deco.decorations.some(d=>d.id===id)))],rewardIds:(Array.isArray(raw.rewardIds)?raw.rewardIds:[]).filter(id=>orders.rewards.some(r=>r.id===id)),paidTransactionIds:Array.isArray(raw.paidTransactionIds)?raw.paidTransactionIds.filter(x=>typeof x==='string'):[],attempt:Math.max(1,Number.isInteger(raw.attempt)?raw.attempt:1),motion:raw.motion!==false};if(s.practice&&(!recipes.has(s.practice.recipeId)||!customers.has(s.practice.customerId)||done.length<10))s.practice=null;return s}catch{return base}}
function save(){try{localStorage.setItem(orders.persistence.key,JSON.stringify(state));storageOK=true}catch{storageOK=false;$('#live').textContent='저장 공간에 접근할 수 없습니다. 현재 화면에서만 진행됩니다.'}}
function announce(t){$('#live').textContent=t;const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2700)}
function resetTask(){hintSpeech='';state.pairIndex=0;state.phase='select';state.selectedIngredients=[];state.brewStepIndex=0;state.options=[];selected=null;customerMood='idle';hostMood='guide';feedback='';bad=false;prepare()}
function prepare(){const m=mission();if(!m)return;if(!m.tasks[state.taskIndex]){state.taskIndex=0;state.pairIndex=0;state.phase='select';state.brewStepIndex=0;state.selectedIngredients=[]}const t=task();if(!Array.isArray(state.options)||state.options.length!==t.optionItemIds.length||new Set(state.options).size!==t.optionItemIds.length||state.options.some(x=>!t.optionItemIds.includes(x)))state.options=shuffle(t.optionItemIds);if(t.type==='match_hanja'){if(!Number.isInteger(state.pairIndex)||state.pairIndex<0||state.pairIndex>=t.pairs.length)state.pairIndex=0;state.phase='match'}else{if(!['select','brew','serve'].includes(state.phase))state.phase='select';state.selectedIngredients=Array.isArray(state.selectedIngredients)?[...new Set(state.selectedIngredients.filter(x=>t.optionItemIds.includes(x)))]:[];if(!Number.isInteger(state.brewStepIndex)||state.brewStepIndex<0||state.brewStepIndex>recipe().steps.length)state.brewStepIndex=0;if(state.phase==='serve'&&state.brewStepIndex!==recipe().steps.length)state.phase='brew';if(state.phase==='brew'&&state.brewStepIndex===recipe().steps.length)state.phase='serve'}save()}
function hud(){if(!state)return;$('#hud').innerHTML=`<div class="statbox"><b>LV.${level().level}</b> ${esc(level().name)}</div><div class="statbox">미션 <b>${count()}/10</b></div><div class="statbox">학습 <b>${score().toLocaleString()}점</b></div><div class="statbox" id="coin-hud">${img('item_coin','')} <b>${state.coins.toLocaleString()}</b>엽전</div>${storageOK?'':'<div class="statbox">저장 불가</div>'}`;}
function setView(v){if(busy)return;if(view!==v)audio.stopLoops();hintSpeech='';view=v;previewId=null;selected=null;feedback='';bad=false;render();window.scrollTo({top:0,behavior:'instant'})}
function sprite(id,cls,x,y,w,anchor={x:256,y:488},z){return img(id,'',`class="sprite ${cls}" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;transform:translate(${-anchor.x/512*100}%,${-anchor.y/512*100}%);${z?`z-index:${z}`:''}"`)}
// Derive shelf contents from existing progress; no storage migration.
function learningShelfPairs(){
    const m=mission(), t=task();
    if(t?.type==='match_hanja') return t.pairs.slice(0,state.pairIndex);
    const prior=m?.tasks.slice(0,state.taskIndex).filter(t=>t.type==='match_hanja').at(-1);
    if(prior) return prior.pairs;
    for(const previous of [...orders.missions].reverse()){
        if(!state.completedMissionIds.includes(previous.id))continue;
        const matched=previous.tasks.filter(t=>t.type==='match_hanja').at(-1);
        if(matched)return matched.pairs;
    }
    return [];
}
function renderLearningShelf(){
    return learningShelfPairs().slice(0,4).map((pair,i)=>{
        const a=items.get(pair.answerItemId);
        return sprite(a.assetId,'shelf-item',.085+(i%2)*.085,.32+Math.floor(i/2)*.09,.052,{x:256,y:460},24);
    }).join('');
}
// The bubble is anchored to the visible sprite head, not the screen corner.
function characterSpeech(id, name, message, side, x, y, w){
    if (!message) return '';
    const bbox=manifest.assets.find(a=>a.id===id)?.actual?.bbox;
    const headY=y-(488-(bbox?.[1]??28))/512*w*16/9;
    return `<div class="speech speech-${side}" style="--speaker-x:${x*100}%;--head-y:${Math.max(22,headY*100)}%"><small>${esc(name)}</small>${esc(message)}</div>`;
}
let hintSpeech='';
let tasting=false;
const TEA_TASTING_MS=4000;
const CLASSIFICATION_CELEBRATION_MS=1500;
const HOST_WELCOMES={dasan:'어서 오시게! 청자골 찻집이네.',ahak:'어서 오세요! 맛있는 차를 준비해 드릴게요.',cheongjeong:'어서 오세요! 청자골 찻집에 오신 것을 환영해요.'};
function activeHost(m){
    if(hintSpeech)return cust.hosts.find(h=>h.id==='dasan')||cust.hosts[0];
    const id=['dasan','ahak','cheongjeong'][(Math.max(1,m?.order??count()+1)-1)%3];
    return cust.hosts.find(h=>h.id===id)||cust.hosts[0];
}
function guestSpeech(c,m,brewing){
    if(customerMood==='happy')return tasting?c.dialogue.happy:'고마워요! 덕분에 잘 해결했어요.';
    if(customerMood==='retry')return c.dialogue.retry;
    if(brewing)return `${recipe().name} 한 잔 부탁해요!`;
    const text=m?.orderDialogue;
    return text&&!/어서\s*오(세요|십시오|시게)/.test(text)?text:'안녕하세요! 오늘도 잘 부탁드려요.';
}
function hostSpeech(h){
    if(hintSpeech)return hintSpeech;
    if(tasting)return '정성껏 만든 차예요. 천천히 맛보세요!';
    if(feedback)return feedback;
    return HOST_WELCOMES[h.id]||'어서 오세요!';
}
const HOST_DISPLAY_WIDTH = {dasan: .30, ahak: .29, cheongjeong: .24};
// Permanent rear interior layout, shared by play and shop preview.
const REAR_DECOR_LAYOUT = Object.freeze({
  "plum": [
    0.217,
    0.326,
    0.052,
    18
  ],
  "orchid": [
    0.382,
    0.453,
    0.06,
    18
  ],
  "chrysanthemum": [
    0.465,
    0.453,
    0.06,
    18
  ],
  "bamboo": [
    0.748,
    0.557,
    0.075,
    18
  ],
  "celadon_vase": [
    0.217,
    0.401,
    0.045,
    18
  ],
  "celadon_jar": [
    0.545,
    0.453,
    0.057,
    18
  ],
  "lantern": [
    0.217,
    0.473,
    0.047,
    18
  ],
  "windbell": [
    0.835,
    0.175,
    0.048,
    12
  ],
  "tea_table": [
    0.942,
    0.545,
    0.108,
    16
  ],
  "cushion": [
    0.943,
    0.6,
    0.085,
    18
  ],
  "display_shelf": [
    0.052,
    0.65,
    0.09,
    12
  ],
  "folding_screen": [
    0.655,
    0.465,
    0.13,
    12
  ]
});
function renderDecorations(preview = false){
    return deco.decorations
        .filter(d => state.ownedDecorationIds.includes(d.id) || (preview && d.id === previewId))
        .map(d => {
            const owned = state.ownedDecorationIds.includes(d.id);
            const [x,y,w,z] = REAR_DECOR_LAYOUT[d.id] ?? [d.position.x,d.position.y,d.displayWidthRatio,18];
            const cls = `deco ${preview && !owned ? 'preview-ghost' : ''} ${!preview && lights.has(d.id) ? 'lit' : ''}`;
            const html = sprite(d.assetId, cls, x,y,w,d.anchor,Math.min(z,20));
            return preview ? html : html.replace('draggable="false"', `draggable="false" data-deco="${esc(d.id)}" tabindex="0" role="button" aria-label="${esc(d.name)}"`);
        }).join('');
}
function scene(){const m=mission(),t=task(),c=customers.get(m?.customerId)||cust.customers[0],h=activeHost(m);const hostWidth=HOST_DISPLAY_WIDTH[h.id]??.24;const brewing=t?.type==='brew';const message=guestSpeech(c,m,brewing);const decorations=renderDecorations();return `<div class="scene" id="scene" style="background-image:url('${asset(orders.backgroundAssetId)}')">${decorations}${renderLearningShelf()}${sprite(c.sprites[customerMood],'customer '+(tasting?'tasting':state.phase==='serve'?'target':''),.18,.88,.27)}${sprite(h.sprites[hintSpeech?'guide':hostMood]||h.sprites.idle,'host',.84,.87,hostWidth)}${brewing?sprite('deco_tea_table','worktable',.51,.99,.31,{x:256,y:488},35):''}${brewing?sprite(tool().assetId,'pot '+(state.phase==='brew'&&recipe().steps[state.brewStepIndex]?.action==='pour'?'pour-target':''),.55,.69,.135,{x:256,y:256}):''}${brewing&&!tasting?sprite(state.phase==='serve'?recipe().assetId:rec.emptyCupAssetId,'cup '+(state.phase==='serve'?'target':state.phase==='brew'&&recipe().steps[state.brewStepIndex]?.action==='pour'?'pour-target':''),.44,.75,.072,{x:256,y:256}):''}${characterSpeech(c.sprites[customerMood],c.name,message,'customer',.18,.88,.27)}${characterSpeech(h.sprites[hintSpeech?'guide':hostMood]||h.sprites.idle,h.name,hostSpeech(h),'host',.84,.87,hostWidth)}<div class="scene-tag">${esc(level().name)}</div>${combo.count>1?`<div class="combo-counter">${combo.count} COMBO!</div>`:''}${brewing&&state.phase==='brew'&&recipe().steps[state.brewStepIndex]?.action!=='add'?`<button class="station-action gold" data-step="${recipe().steps[state.brewStepIndex].action}">${esc(stepName(recipe().steps[state.brewStepIndex]))}</button>`:''}${brewing&&(state.phase==='select'||state.phase==='brew'&&recipe().steps[state.brewStepIndex]?.action==='add')?`<button class="dropzone" id="dropzone" aria-label="선택한 재료 투입">${state.phase==='select'?'재료 선택':'재료 투입'}</button>`:''}${state.phase==='serve'&&!tasting?'<button class="dropzone" id="serve-target" style="left:5%;top:38%;width:25%;height:48%">손님에게 대접</button>':''}</div>`}
function itemCard(id,t){const a=items.get(id);const used=t.type==='match_hanja'&&t.pairs.slice(0,state.pairIndex).some(p=>p.answerItemId===id);const chosen=state.phase==='select'&&state.selectedIngredients.includes(id);let label=t.type==='match_hanja'?(getSettings().level==='advanced'?'그림 선택':a.name):(getSettings().level==='advanced'&&a.hanja?'':a.meaningReading||a.name);return `<button class="item ${used?'used':''} ${chosen?'active':''} ${selected===id?'active':''}" data-item="${id}" ${used?'disabled':''} aria-pressed="${chosen||selected===id}" aria-label="${esc(a.name)}">${img(a.assetId,a.name)}${t.type==='brew'&&a.hanja?`<span class="glyph">${a.hanja}</span>`:''}<small>${esc(label)}</small></button>`}
function controls(){const t=task();if(!t)return '';if(tasting)return `<h2>손님이 차를 맛보고 있어요</h2><p>정성껏 만든 ${esc(recipe().name)}를 즐기는 중이에요.</p><div class="tasting-meter" aria-label="잠시 후 다음 미션으로 이동"><span></span></div><p>잠시 후 다음 문제로 넘어갑니다.</p>`;if(t.type==='match_hanja'){const p=t.pairs[Math.min(state.pairIndex,t.pairs.length-1)];return `<h2>한자와 알맞은 그림을 연결하세요</h2><div class="match-track">${t.pairs.map((p,i)=>`<span class="${i<state.pairIndex?'done':i===state.pairIndex?'current':''}">${esc(p.prompt)}${i<state.pairIndex?' ✓':''}</span>`).join('')}</div><div class="match-board"><div class="match-prompt" id="match-target" tabindex="0" role="button" aria-label="${esc(p.prompt)}에 선택한 그림 연결">${esc(p.prompt)}</div><div class="match-options">${state.options.map(id=>itemCard(id,t)).join('')}</div></div><p class="center">그림을 누르거나 바로 옆 한자 위에 끌어 놓으세요.</p>`}const r=recipe();if(state.phase==='select')return `<h2>${esc(r.name)} 재료 고르기</h2><p>필요한 재료 ${t.requiredIngredientIds.length}개를 골라 주세요.</p><div class="slots" id="slot-target">${Array.from({length:t.requiredIngredientIds.length},(_,i)=>{const id=state.selectedIngredients[i];return `<div class="slot">${id?img(items.get(id).assetId,items.get(id).name)+`<button data-remove="${id}">빼기</button>`:'?'}</div>`}).join('')}</div><div class="actions"><button class="primary" data-action="confirm" ${state.selectedIngredients.length!==t.requiredIngredientIds.length?'disabled':''}>재료 확인하기</button><button data-action="clear-select">다시 고르기</button></div>`;if(state.phase==='serve')return `<h2>${esc(r.name)} 완성!</h2><p>찻잔을 손님에게 전달해 주세요.</p><div class="actions"><button class="gold" data-action="serve" id="serve-button">${esc(r.name)} 대접하기</button></div>`;const current=r.steps[state.brewStepIndex];return `<h2>정성껏 차 만들기</h2><div class="meter"><span style="width:${state.brewStepIndex/r.steps.length*100}%"></span></div><ol class="steps">${r.steps.map((s,i)=>`<li class="${i<state.brewStepIndex?'done':i===state.brewStepIndex?'now':''}">${i<state.brewStepIndex?'✓ ':''}${i+1}. ${esc(stepName(s))}</li>`).join('')}</ol><p><b>다음 단계: ${esc(stepName(current))}</b></p><div class="actions">${['heat','cool','steep','stir','pour'].filter(a=>r.steps.some(s=>s.action===a)).map(a=>`<button data-step="${a}" class="${current.action===a?'primary':''}">${actionNames[a]}</button>`).join('')}${current.action==='add'?`<button class="primary" data-action="add-selected" ${!selected?'disabled':''}>선택 재료 넣기</button>`:''}</div>`}
function play(){const m=mission();if(!m){view='result';return result()}const t=task();return `<div class="layout ${t.type==='match_hanja'?'matching-layout':''}"><aside class="panel inventory"><h2>${t.type==='match_hanja'?'그림 보관함':'재료 보관함'}</h2><p class="muted">${t.type==='match_hanja'?'알맞은 그림을 찾으세요.':'재료를 누르거나 끌어 넣으세요.'}</p><div class="inventory-grid">${t.type==='match_hanja'?'<p class="muted">그림을 아래 학습판에서 선택하세요.</p>':state.options.map(id=>itemCard(id,t)).join('')}</div></aside><section class="scene-wrap">${scene()}<section class="panel stage-controls">${controls()}<div class="notice ${bad?'bad':''}" id="feedback" role="status">${esc(feedback||'차근차근 도전해 보세요!')}</div></section></section><aside class="panel order"><div class="eyeline">${m.id==='FREE'?'FREE PLAY':`MISSION ${m.order} / 10`}</div><div class="mission-title">${esc(m.title)}</div><p>${esc(m.orderDialogue&&!/어서\s*오(세요|십시오|시게)/.test(m.orderDialogue)?m.orderDialogue:'손님을 맞이하고 오늘의 미션을 시작하세요.')}</p><p class="sub">활동 ${state.taskIndex+1}/${m.tasks.length} · 도전 ${state.attempt}회</p><div class="meter"><span style="width:${state.taskIndex/m.tasks.length*100}%"></span></div><div class="details"><h3 style="margin-top:16px">오늘의 손님</h3><p>${esc(customers.get(m.customerId).name)}</p><p>미션당 최대 100점</p></div><button data-action="hint" style="width:100%;margin-top:10px">다산쌤의 힌트</button>${state.practice?'<button data-action="cancel-practice" style="width:100%;margin-top:8px">자유 주문 나가기</button>':''}</aside></div>`}
function start(){return `<section class="start" style="background-image:url('${asset(orders.backgroundAssetId)}')"><div class="start-card"><div class="eyeline">K-HERITAGE FANTASY ARCADE</div><h1>다산쌤의 약초 찻집</h1><div class="host-row">${cust.hosts.map(h=>img(h.sprites.idle,h.name)).join('')}</div><p>한자를 배우고 맛있는 차를 만들어 청자골 최고의 찻집을 운영해 보세요!</p><div class="actions"><button class="primary" data-action="start">${state.started?'이어서 운영하기':'새 찻집 운영하기'}</button>${state.started?'<button data-action="reset">새 게임</button>':''}<button data-action="help">게임 방법</button></div></div></section>`}
function mapView(){return `<section class="page"><div class="eyeline">MISSION ROAD</div><h1>차 명인이 되는 길</h1><p>완료한 미션 ${count()}/10 · ${score()}점</p><div class="map-grid">${orders.missions.map(m=>{const done=state.completedMissionIds.includes(m.id),current=m.id===mission()?.id;return `<button class="map-node ${done?'done':current?'current':''}" data-mission="${m.id}" ${!done&&!current?'disabled':''}><b>${String(m.order).padStart(2,'0')}</b>${esc(m.title)}<small>${done?`${state.missionScores[m.id]}점 · 완료`:current?'도전하기':'잠금'}</small></button>`}).join('')}</div></section>`}
function book(){const topics=ing.topics;const topic=topics[bookTab];const cards=ing.items.filter(x=>x.topicId===topic.id);return `<section class="page"><div class="eyeline">AHAK COLLECTION</div><h1>아학편 한자 도감</h1><p>6개 단원의 한자 24자를 복습해 보세요.</p><div class="tabs">${topics.map((t,i)=>`<button data-book="${i}" class="${i===bookTab?'active':''}">${esc(t.name)}</button>`).join('')}</div><div class="cards">${cards.map(a=>`<article class="collection-card">${img(a.assetId,a.name)}<div class="hanja">${esc(a.hanja)}</div><b>${esc(hanja.get(a.hanjaId)?.hunEum||a.meaningReading)}</b><small>${esc(a.brewAllowed?'차 제조 재료':'한자 학습 아이템')}</small></article>`).join('')}</div><p class="muted" style="margin-top:15px">${esc(topic.source)}</p></section>`}
function shopPreview(){return `<div class="shop-preview"><h2>나의 찻집 미리보기</h2><div class="scene" style="background-image:url('${asset(orders.backgroundAssetId)}')">${renderDecorations(true)}</div><p>${previewId?esc(deco.decorations.find(d=>d.id===previewId)?.name)+' · 배치 미리보기':'상품을 선택하면 배치 모습을 볼 수 있어요.'}</p></div>`}
function shop(){const groups={A:deco.decorations.slice(0,4),B:deco.decorations.slice(4,8),C:deco.decorations.slice(8,12)};return `<section class="page shop-page"><div class="eyeline">CHEONGJAGOL SHOP</div><h1>찻집 꾸미기 상점</h1><p>${state.coins}엽전 · 수집 ${state.ownedDecorationIds.length}/12</p><div class="tabs">${Object.entries({A:'사군자',B:'전통 공예',C:'전통 가구'}).map(([k,n])=>`<button data-tab="${k}" class="${tab===k?'active':''}">${n}</button>`).join('')}</div><div class="shop-layout">${shopPreview()}<div class="cards">${groups[tab].map(d=>{const owned=state.ownedDecorationIds.includes(d.id),locked=count()<d.unlockCompleted;return `<article class="collection-card ${locked&&!owned?'locked':''}"><button class="preview-button" data-preview="${d.id}" aria-label="${esc(d.name)} 배치 미리보기">${img(d.assetId,d.name)}</button><b>${esc(d.name)}</b><small>미션 ${d.unlockCompleted}개 완료 시 해금</small><button class="gold" data-buy="${d.id}" ${owned||locked||state.coins<d.price?'disabled':''}>${owned?'구매 완료':locked?'잠금':state.coins<d.price?`${d.price}엽전 · ${d.price-state.coins} 부족`:`${d.price}엽전 구매`}</button></article>`}).join('')}</div></div><button data-view="play" style="margin-top:18px">찻집으로 돌아가기</button></section>`}
function rewardsCards(){return `<div class="cards">${orders.rewards.map(r=>{const owned=state.rewardIds.includes(r.id);return `<article class="collection-card ${owned?'':'locked'}">${img(r.assetId,r.id==='tea_master'?'차 명인 배지':'다산의 보물 찻주전자')}<b>${r.id==='tea_master'?'청자골 차 명인 배지':'다산의 보물 찻주전자'}</b><small>${owned?'획득 완료':`미션 ${r.requiredCompleted}개 완료${r.minScore?' 및 '+r.minScore+'점 이상':''}`}</small></article>`}).join('')}</div>`}
function treasure(){let col;try{col=getCollection()}catch{}return `<section class="page"><div class="eyeline">LEGENDARY REWARDS</div><h1>보물 수집</h1>${rewardsCards()}<p style="margin-top:18px">아케이드 전체 보물 ${col?.count??0}/${col?.total??6}종</p></section>`}
// Rewards are granted by the existing mission rule, not by animation playback.
function reconcileFinalRewards(){
    if(count()!==orders.missions.length)return;
    state.rewardIds=[...new Set([...state.rewardIds,...orders.rewards.filter(r=>count()>=r.requiredCompleted&&score()>=(r.minScore||0)).map(r=>r.id)])];
    state.finalRewardSeen=state.finalRewardSeen===true;
}
let chestStage='closed';
const rewardNames={tea_master:'청자골 차 명인 배지',treasure_teapot:'다산의 보물 찻주전자'};
const celebrationLines={dasan:'열 가지 수련을 모두 마쳤구나. 참 훌륭하네!',ahak:'와! 우리가 만든 찻집이 정말 멋져요!',cheongjeong:'보물을 함께 확인해 봐요. 축하해요!'};
function celebrationHosts(){return `<div class="host-row reward-hosts">${cust.hosts.map(h=>`<div class="result-speaker"><div class="result-speech"><small>${esc(h.name)}</small>${esc(celebrationLines[h.id]||'축하해요!')}</div>${img(h.sprites.clear,h.name)}</div>`).join('')}</div>`}
function chestView(){
    const eligible=orders.rewards.filter(r=>count()>=r.requiredCompleted&&score()>=(r.minScore||0));
    const opened=chestStage!=='closed';
    return `<section class="page result center final-chest ${opened?'chest-opened':''} ${chestStage==='revealed'?'chest-settled':''}" aria-labelledby="chest-title"><div class="eyeline">G03 · TREASURE CEREMONY</div><h1 id="chest-title">${score()>=900?'청자골 차 명인 탄생!':'찻집 수련 완료!'}</h1><p>미션 ${count()}/10 · 학습 ${score()}점</p><div class="chest-stage">${opened?'<div class="chest-rays" aria-hidden="true"></div><div class="chest-sparks" aria-hidden="true">'+Array.from({length:16},(_,i)=>`<i style="--angle:${i*22.5}deg;--delay:${i%4*70}ms"></i>`).join('')+'</div>':''}<button class="chest-trigger" data-action="open-chest" aria-label="보물상자 열기" ${opened?'disabled':''}>${img(opened?'reward_chest_open':'reward_chest_closed','', 'class="chest-image"')}</button>${opened?`<div class="chest-reveals">${eligible.map((r,i)=>`<article class="chest-reveal" style="--reveal-delay:${1500+i*1200}ms">${img(r.assetId,rewardNames[r.id])}<b>${esc(rewardNames[r.id])}</b></article>`).join('')}</div>`:''}</div><p class="chest-message">${opened?(score()>=900?'두 가지 보물을 획득했어요!':'보물 찻주전자를 획득했어요! 명인 배지는 900점 이상에서 지급돼요.'):'보물상자를 직접 눌러 열어 보세요.'}</p>${celebrationHosts()}<div class="actions">${opened?`<button class="gold" data-action="finish-chest" ${chestStage==='opening'?'disabled':''}>${chestStage==='opening'?'보물이 등장하고 있어요…':'보상 확인 완료'}</button>`:'<button class="gold" data-action="open-chest">보물상자 열기</button>'}</div></section>`;
}
async function openFinalChest(){
    if(busy||view!=='result'||count()!==orders.missions.length||chestStage!=='closed')return;
    reconcileFinalRewards();save();busy=true;chestStage='opening';render();audio.play('chest_open');
    await sleep(state.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches||!audio.isMuted()?5000:0);
    chestStage='revealed';busy=false;render();announce('보물 공개 완료! 보상을 확인해 주세요.');
}
function finishFinalChest(){
    if(busy||chestStage!=='revealed'||count()!==orders.missions.length)return;
    state.finalRewardSeen=true;save();chestStage='closed';render();audio.play('game_clear');$('#final-result-title')?.focus();
}
function result(){if(count()===orders.missions.length&&!state.finalRewardSeen)return chestView();return `<section class="page result center"><div class="eyeline">MISSION COMPLETE</div><h1 id="final-result-title" tabindex="-1">${score()>=900?'청자골 최고의 차 명인!':'청자골 찻집 운영 완료!'}</h1><div class="host-row">${cust.hosts.map(h=>`<div class="result-speaker"><div class="result-speech"><small>${esc(h.name)}</small>${esc(celebrationLines[h.id]||'축하해요!')}</div>${img(h.sprites.clear,h.name)}</div>`).join('')}</div><div class="result-score">${score()} / 1,000</div><div class="result-stars" aria-label="별 ${getStars(score())}개">${'★'.repeat(getStars(score()))}${'☆'.repeat(3-getStars(score()))}</div><p>미션 ${count()}/10 · 보유 ${state.coins}엽전</p>${rewardsCards()}<div class="actions"><button class="primary" data-action="practice-menu">찻집 계속 운영하기</button><button data-view="shop">꾸미기 상점</button><button data-view="treasure">보물 수집</button><button data-action="replay-chest">개봉 연출 다시 보기</button><button data-action="reset">새롭게 도전하기</button><a href="../../index.html">아케이드 돌아가기</a></div></section>`}
let lastArrival=null;
function render(){if(!state)return;const arrival=view==='play'&&mission()?`${state.sessionId}:${state.practice?.id||mission().id}`:null;if(arrival&&arrival!==lastArrival){lastArrival=arrival;audio.play('customer_enter');}if(view==='start')lastArrival=null;document.body.classList.toggle('no-motion',!state.motion);hud();const pages={start,play,map:mapView,book,shop,treasure,result};app.innerHTML=(pages[view]||start)();app.setAttribute('aria-busy','false');$('#nav').hidden=view==='start';$('#nav').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));}
function modal(title,body){$('#modal-title').textContent=title;$('#modal-body').innerHTML=body;if(!$('#modal').open)$('#modal').showModal()}
function closeModal(){if($('#modal').open)$('#modal').close()}
function wrong(message){if(busy)return;hintSpeech='';state.attempt++;feedback=message;bad=true;customerMood='retry';hostMood='encourage';combo.miss();save();render();effects.wrong($('#feedback'));audio.play('wrong');announce(message)}
function positive(message){hintSpeech='';feedback=message;bad=false;customerMood='idle';hostMood='correct';const c=combo.success();render();effects.correct($('#feedback'));if(c>1){effects.combo($('#feedback'),c);audio.play('combo');}else audio.play('correct');announce(message)}
async function completeTask(){if(busy)return;const m=mission();if(state.taskIndex+1<m.tasks.length){state.taskIndex++;resetTask();feedback='잘했어요! 다음 활동에 도전해요.';save();render();effects.correct($('#feedback'));return}await completeMission(m)}
function coinFly(n){const from=$('#scene')?.getBoundingClientRect(),to=$('#coin-hud')?.getBoundingClientRect();if(!from||!to||!state.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<8;i++){const el=document.createElement('img');el.className='coin-fly';el.src=asset('item_coin');document.body.append(el);el.style.left=from.left+from.width*.5+'px';el.style.top=from.top+from.height*.5+'px';const a=el.animate([{transform:'translate(0,0) scale(.8)'},{transform:`translate(${to.left-from.left-from.width*.5}px,${to.top-from.top-from.height*.5}px) scale(.4)`}],{duration:650+i*50,delay:i*50});a.onfinish=()=>el.remove();a.oncancel=()=>el.remove()}}
async function completeMission(m){if(busy)return;hintSpeech='';busy=true;const practice=!!state.practice;const r=m.tasks.find(t=>t.type==='brew');const coins=practice?orders.currency.practice.recipeSaleCoins:r?recipes.get(r.recipeId).saleCoinsByLevel[String(tool().level)]:orders.currency.classificationReward;const transaction=practice?state.practice.id:`${state.sessionId}:${m.id}`;const oldLevel=level().level;tasting=!!r&&state.phase==='serve';customerMood='happy';hostMood='correct';feedback=`${practice?'판매 완료':m.feedback?.success||'미션 완료!'} +${coins}엽전`;bad=false;render();effects.clear($('#scene'));if(!practice)effects.label($('#scene'),`+${attemptScore('G03',state.attempt)}점`);audio.play(tasting?'customer_happy':'clear');coinFly(coins);await sleep(tasting?TEA_TASTING_MS:CLASSIFICATION_CELEBRATION_MS);tasting=false;if(!state.paidTransactionIds.includes(transaction)){state.paidTransactionIds.push(transaction);state.coins+=coins;audio.play('coin');if(!practice&&!state.completedMissionIds.includes(m.id)){state.completedMissionIds.push(m.id);state.missionScores[m.id]=attemptScore('G03',state.attempt)}}state.practice=null;state.taskIndex=0;state.attempt=1;combo.reset();resetTask();for(const r of orders.rewards)if(count()>=r.requiredCompleted&&score()>=(r.minScore||0)&&!state.rewardIds.includes(r.id))state.rewardIds.push(r.id);if(count()===10&&!state.resultRecorded){recordResult('G03',score(),{completed:true,sessionId:state.sessionId});state.resultRecorded=true}save();busy=false;view=count()===10?'result':'play';render();if(level().level>oldLevel){effects.reward($('#hud'),'레벨업');effects.burst($('#scene')||app,{type:'reward',count:55});audio.play('reward');announce(`LV.${level().level} ${level().name}!`)}else announce(`+${coins}엽전 획득!`);}
async function choose(id,drop=false){if(busy||view!=='play'||!state.options.includes(id))return;hintSpeech='';const t=task();audio.play('click');if(t.type==='match_hanja'){if(t.pairs.slice(0,state.pairIndex).some(p=>p.answerItemId===id))return;if(id!==t.pairs[state.pairIndex].answerItemId){wrong('한자의 뜻과 그림을 한 번 더 살펴보세요.');return}const a=items.get(id);state.pairIndex++;if(state.pairIndex===t.pairs.length){positive(`${a.meaningReading||a.name}, 정답이에요!`);await completeTask();return}save();positive(`${a.meaningReading||a.name}, 정답이에요!`);return}if(state.phase==='select'){const list=state.selectedIngredients;if(list.includes(id)){if(!drop)state.selectedIngredients=list.filter(x=>x!==id)}else if(list.length<t.requiredIngredientIds.length)list.push(id);else{announce('선택한 재료를 먼저 빼 주세요.');return}save();render();return}if(state.phase==='brew'){selected=id;if(drop){await doStep('add',id);return}render();announce(`${items.get(id).name} 선택. 주전자에 넣어 보세요.`)}}
function confirmIngredients(){const t=task();if(busy||state.phase!=='select'||t?.type!=='brew')return;const ids=state.selectedIngredients;if(ids.length!==t.requiredIngredientIds.length)return;if(!t.requiredIngredientIds.every(id=>ids.includes(id))||ids.some(id=>!items.get(id).brewAllowed)){state.selectedIngredients=[];wrong('주문에 맞는 식용 재료를 다시 골라 보세요.');return}state.phase='brew';state.brewStepIndex=0;hostMood='brew';save();positive('좋아요! 순서대로 차를 만들어 보세요.')}
async function doStep(action,id){if(busy||state.phase!=='brew')return;const r=recipe(),s=r.steps[state.brewStepIndex];if(s.action!==action||(action==='add'&&(id!==s.itemId||!state.selectedIngredients.includes(id)||!items.get(id)?.brewAllowed))){wrong(`다음 제조 순서를 확인해 보세요. ${stepName(s)}`);return}busy=true;hintSpeech='';const pot=$('.pot'),sc=$('#scene');hostMood='brew';if(action==='add'&&sc){sc.insertAdjacentHTML('beforeend',img(items.get(id).assetId,'', 'class="ingredient-flight"'));}if(action==='heat')pot?.classList.add('heating');if(action==='stir')pot?.classList.add('stirring');if(action==='cool')sc?.insertAdjacentHTML('beforeend','<div class="cool-fx">❄</div>');if(action==='pour')pot?.classList.add('pouring');if(['heat','steep'].includes(action))sc?.insertAdjacentHTML('beforeend','<div class="steam"><i></i><i></i><i></i></div>');if(action==='pour')sc?.insertAdjacentHTML('beforeend','<div class="stream"></div>');const simmer=action==='heat'||action==='steep';const cue=simmer?'water_boiling':action==='pour'?'tea_pour':'click';audio.play(cue,{loop:simmer,gain:action==='steep'?.55:1});app.querySelectorAll('button').forEach(b=>b.disabled=true);try{await sleep(state.motion?Math.max(800,Math.round(tool().brewDurationMs/r.steps.length)):20);}finally{if(simmer)audio.fadeStop('water_boiling',300);}state.brewStepIndex++;selected=null;if(state.brewStepIndex===r.steps.length)state.phase='serve';feedback=state.phase==='serve'?`${r.name}가 완성됐어요!`:`${stepName(s)} 완료!`;bad=false;save();busy=false;render();effects.correct($('#feedback'));}
function practiceMenu(){if(count()<orders.currency.practice.unlockCompleted)return;modal('자유 주문 선택',`<p>차 한 잔당 ${orders.currency.practice.recipeSaleCoins}엽전을 획득합니다. 학습 점수는 변하지 않아요.</p><div class="cards">${rec.recipes.map(r=>`<article class="collection-card">${img(r.assetId,r.name)}<button data-practice="${r.id}" class="primary">${esc(r.name)} 만들기</button></article>`).join('')}</div>`)}
function beginPractice(id){if(count()<10||!recipes.has(id))return;const r=recipes.get(id),c=cust.customers.find(x=>x.preferredRecipeId===id);state.practice={id:uid(),recipeId:id,customerId:c.id,options:shuffle([...r.ingredientIds,...ing.items.filter(x=>!r.ingredientIds.includes(x.id)&&x.brewAllowed===false).slice(0,2).map(x=>x.id)])};state.taskIndex=0;state.attempt=1;resetTask();closeModal();setView('play')}
function buy(id){const d=deco.decorations.find(x=>x.id===id);if(!d||busy||count()<d.unlockCompleted||state.coins<d.price||state.ownedDecorationIds.includes(id))return;state.coins-=d.price;state.ownedDecorationIds.push(id);previewId=null;save();render();effects.reward(app,d.name);audio.play('coin');announce(`${d.name} 구매 완료! 찻집에 배치했어요.`)}
function inspectDeco(id,el){const d=deco.decorations.find(x=>x.id===id);if(!d||busy)return;if(d.interaction==='toggle_light'){lights.has(id)?lights.delete(id):lights.add(id);el.classList.toggle('lit',lights.has(id));audio.play('click');return}if(d.interaction==='swing_and_sound'){el.classList.remove('swing');void el.offsetWidth;el.classList.add('swing');audio.play('serve');return}if(d.interaction==='show_four_gentlemen'){modal(d.name,`<div class="cards">${['plum_blossom','orchid','chrysanthemum','bamboo'].map(k=>{const a=items.get(k);return `<article class="collection-card">${img(a.assetId,a.name)}<b>${a.hanja} · ${esc(a.meaningReading)}</b></article>`}).join('')}</div>`);return}const a=items.get(id==='plum'?'plum_blossom':id);modal(d.name,`${img(d.assetId,d.name,'style="max-height:200px;margin:auto"')}<p>${esc(a?.meaningReading||'청자골의 전통문화 장식품입니다.')}</p>`)}
function settings(){const s=getSettings();modal('게임 설정',`<label class="setting-row"><input type="checkbox" id="sound-setting" ${!audio.isMuted()?'checked':''}> G03 효과음 사용</label><label class="setting-row">전체 음량 <input type="range" id="g03-master" min="0" max="100" value="${Math.round(audio.settings.master*100)}"><output id="g03-master-value">${Math.round(audio.settings.master*100)}%</output></label><label class="setting-row">효과음 음량 <input type="range" id="g03-sfx" min="0" max="100" value="${Math.round(audio.settings.sfx*100)}"><output id="g03-sfx-value">${Math.round(audio.settings.sfx*100)}%</output></label><label class="setting-row"><input type="checkbox" id="motion-setting" ${state.motion?'checked':''}> 동적 연출 사용</label><label class="setting-row"><input type="checkbox" id="level-setting" ${s.level==='advanced'?'checked':''}> 심화 학습 (그림 이름 숨기기)</label><p>기록은 이 브라우저에 저장됩니다.</p><button data-action="reset">새 게임 시작 (G03 진행 초기화)</button>`)}
function help(){modal('게임 방법','<p>1. 한자를 보고 알맞은 그림을 선택하거나 끌어 놓으세요.</p><p>2. 주문에 필요한 재료를 고른 뒤 제조 순서대로 조작하세요.</p><p>3. 완성된 차를 손님에게 대접해 엽전을 얻으세요.</p><p>4. 미션을 마치면 장식품을 구매하고 찻집을 꾸밀 수 있어요.</p><p>틀려도 재도전할 수 있어요. 첫 성공 100점, 두 번째 70점, 세 번째 이후 30점입니다.</p><p>이 게임의 차 제조는 가상 활동으로 실제 조리 지침이 아닙니다.</p>')}
async function serveTea(){if(busy||state.phase!=='serve')return;busy=true;const cup=$('.cup');if(cup&&state.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){cup.classList.add('serving');await sleep(500)}busy=false;await completeTask()}
function act(a){if(busy)return;switch(a){case 'open-chest':openFinalChest();break;case 'finish-chest':finishFinalChest();break;case 'replay-chest':if(count()===orders.missions.length){state.finalRewardSeen=false;chestStage='closed';save();render()}break;case 'start':state.started=true;prepare();setView(count()===10&&!state.practice?'result':'play');break;case 'reset':modal('새 찻집 시작','<p>현재 G03 미션, 엽전, 장식품 기록이 초기화됩니다. 아케이드 최고 기록은 유지됩니다.</p><button class="primary" data-action="reset-confirm">초기화하고 새 게임 시작</button>');break;case 'reset-confirm':audio.stopAll();chestStage='closed';state=fresh();lights.clear();combo.reset();resetTask();save();closeModal();setView('start');break;case 'help':help();break;case 'hint':hintSpeech=mission()?.hint||'재료와 제조 순서를 다시 확인해 보세요.';render();announce(hintSpeech);break;case 'confirm':confirmIngredients();break;case 'clear-select':state.selectedIngredients=[];save();render();break;case 'add-selected':if(selected)doStep('add',selected);break;case 'serve':serveTea();break;case 'practice-menu':practiceMenu();break;case 'cancel-practice':state.practice=null;state.taskIndex=0;state.attempt=1;resetTask();save();setView('result');break}}
function bind(){document.addEventListener('input',e=>{const key={'g03-master':'master','g03-sfx':'sfx'}[e.target.id];if(key){audio.setVolume(key,Number(e.target.value)/100);const out=$('#'+e.target.id+'-value');if(out)out.textContent=e.target.value+'%';}});document.addEventListener('click',e=>{const b=e.target.closest('button,[data-deco],#match-target');if(!b||b.disabled)return;if(b.id==='close-modal'){closeModal();return}if(b.id==='settings'){if(!busy)settings();return}if(busy)return;if(b.dataset.item){if(performance.now()<suppressClick)return;choose(b.dataset.item);return}if(b.dataset.view){if(b.dataset.view==='play'&&count()===10&&!state.practice){setView('result');return}setView(b.dataset.view);return}if(b.dataset.action){act(b.dataset.action);return}if(b.dataset.remove){state.selectedIngredients=state.selectedIngredients.filter(x=>x!==b.dataset.remove);save();render();return}if(b.dataset.step){doStep(b.dataset.step);return}if(b.dataset.mission){const m=orders.missions.find(x=>x.id===b.dataset.mission);if(state.completedMissionIds.includes(m.id))modal(m.title,`<p>완료 · ${state.missionScores[m.id]}점</p><p>한자 도감에서 복습할 수 있습니다.</p>`);else setView('play');return}if(b.dataset.book!==undefined){bookTab=Number(b.dataset.book);render();return}if(b.dataset.tab){tab=b.dataset.tab;render();return}if(b.dataset.preview){previewId=b.dataset.preview;render();return}if(b.dataset.buy){buy(b.dataset.buy);return}if(b.dataset.practice){beginPractice(b.dataset.practice);return}if(b.dataset.deco){inspectDeco(b.dataset.deco,b);return}if(b.id==='dropzone'&&selected)choose(selected,true);if(b.id==='serve-target')act('serve')});document.addEventListener('change',e=>{if(e.target.id==='sound-setting')audio.setMuted(!e.target.checked);if(e.target.id==='level-setting')updateSettings({level:e.target.checked?'advanced':'beginner'});if(e.target.id==='motion-setting'){state.motion=e.target.checked;effects.destroy();effects=createEffects({motion:state.motion});save()}render()});document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.deco){e.preventDefault();inspectDeco(e.target.dataset.deco,e.target)}});document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-item],.cup,.pot');if(!b||b.disabled||busy||e.button!==0||(!b.dataset.item&&!(b.classList.contains('pot')?state.phase==='brew'&&recipe().steps[state.brewStepIndex]?.action==='pour':state.phase==='serve')))return;drag={id:b.dataset.item||(b.classList.contains('pot')?'__pour':'__serve'),x:e.clientX,y:e.clientY,pointer:e.pointerId,button:b,ghost:null};});document.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.ghost=document.createElement('img');drag.ghost.className='drag-ghost';drag.ghost.src=asset(drag.id==='__serve'?recipe().assetId:drag.id==='__pour'?tool().assetId:items.get(drag.id).assetId);document.body.append(drag.ghost);drag.button.classList.add('dragging');try{drag.button.setPointerCapture(e.pointerId)}catch{}}if(drag.ghost){e.preventDefault();drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const hit=document.elementFromPoint(e.clientX,e.clientY);for(const sel of ['#dropzone','#match-target','#slot-target','#serve-target','.cup.pour-target'])$(sel)?.classList.toggle('hot',!!hit?.closest(sel))}},{passive:false});function end(e,cancel=false){if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;if(!d.ghost)return;d.ghost.remove();d.button.classList.remove('dragging');for(const sel of ['#dropzone','#match-target','#slot-target','#serve-target','.cup.pour-target'])$(sel)?.classList.remove('hot');suppressClick=performance.now()+450;const hit=document.elementFromPoint(e.clientX,e.clientY);if(!cancel&&d.id==='__serve'&&hit?.closest('#serve-target'))act('serve');else if(!cancel&&d.id==='__pour'&&hit?.closest('.cup'))doStep('pour');else if(!cancel&&!d.id.startsWith('__')&&hit?.closest('#dropzone,#match-target,#slot-target'))choose(d.id,true)}document.addEventListener('pointerup',e=>end(e));document.addEventListener('pointercancel',e=>end(e,true));}
async function boot(){try{await audio.init();[manifest,ing,rec,cust,orders,deco]=await Promise.all([load('asset-manifest.json'),...['ingredients','recipes','customers','orders','decorations'].map(n=>load(`data/g03/${n}.json`))]);items=new Map(ing.items.map(x=>[x.id,x]));recipes=new Map(rec.recipes.map(x=>[x.id,x]));customers=new Map(cust.customers.map(x=>[x.id,x]));try{hanja=new Map((await loadHanja()).map(x=>[x.id,x]))}catch(e){console.warn('공통 한자 DB 로드 실패, G03 훈음 사용',e)}state=restore();reconcileFinalRewards();effects.destroy();effects=createEffects({motion:state.motion});prepare();bind();render();}catch(e){console.error(e);app.setAttribute('aria-busy','false');app.innerHTML=`<section class="page"><h1>찻집을 열 수 없어요</h1><p>${esc(e.message)}</p><p>프로젝트 폴더 구조와 로컬 HTTP 서버를 확인한 후 새로고침하세요.</p></section>`}}
boot();
