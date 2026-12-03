import {normalizeScore,getResult,BADGES} from './scoring.js';
export const STORAGE_KEY='cheongjagol_arcade_v1';
const defaults=()=>({version:1,settings:{level:'beginner',sound:true},games:{}});
const ids=Object.keys(BADGES);
let fallback=defaults();
let unavailable=false;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const nonnegative=x=>Number.isSafeInteger(x)&&x>=0?x:0;
function clean(raw){
  const s=defaults(); if(!obj(raw))return s;
  s.settings={level:raw.settings?.level==='advanced'?'advanced':'beginner',sound:raw.settings?.sound!==false};
  for(const id of ids){const g=raw.games?.[id];if(!obj(g))continue;const bestScore=normalizeScore(g.bestScore);s.games[id]={bestScore,playCount:nonnegative(g.playCount),completed:g.completed===true,badge:g.badge===true||bestScore>=900};if(typeof g.lastSessionId==='string')s.games[id].lastSessionId=g.lastSessionId;}
  return s;
}
export function loadState(){
  if(unavailable)return clean(fallback);
  try{const raw=globalThis.localStorage.getItem(STORAGE_KEY);fallback=clean(raw?JSON.parse(raw):null);}catch(e){if(e instanceof SyntaxError){fallback=defaults();}else unavailable=true;}
  return clean(fallback);
}
function save(s){fallback=clean(s);try{globalThis.localStorage.setItem(STORAGE_KEY,JSON.stringify(fallback));unavailable=false;return true;}catch{unavailable=true;return false;}}
export function getSettings(){return loadState().settings;}
export function updateSettings(patch={}){const s=loadState();if(['beginner','advanced'].includes(patch.level))s.settings.level=patch.level;if(typeof patch.sound==='boolean')s.settings.sound=patch.sound;return {settings:s.settings,persisted:save(s)};}
export function getGameRecord(id){if(!ids.includes(id))throw new Error('잘못된 게임 ID');return loadState().games[id]||{bestScore:0,playCount:0,completed:false,badge:false};}
/** 결과 화면에서 세션마다 한 번 호출. 동일한 직전 sessionId는 중복 저장하지 않음. */
export function recordResult(id,score,{completed=false,sessionId}={}){
  const result=getResult(id,score);const s=loadState();const old=s.games[id]||{bestScore:0,playCount:0,completed:false,badge:false};
  if(typeof sessionId==='string'&&sessionId&&old.lastSessionId===sessionId)return {record:old,result,persisted:!unavailable,duplicate:true};
  const record={bestScore:Math.max(old.bestScore,result.score),playCount:Math.min(Number.MAX_SAFE_INTEGER,old.playCount+1),completed:old.completed||completed===true,badge:old.badge||result.badge};
  if(typeof sessionId==='string'&&sessionId)record.lastSessionId=sessionId;
  s.games[id]=record;return {record,result,persisted:save(s),duplicate:false};
}
export function getSummary(){const s=loadState();const records=ids.map(id=>({gameId:id,...(s.games[id]||{bestScore:0,playCount:0,completed:false,badge:false})}));return {records,totalScore:records.reduce((n,g)=>n+g.bestScore,0),completedCount:records.filter(g=>g.completed).length,badgeCount:records.filter(g=>g.badge).length,totalGames:6};}
export function resetRecords(){const s=loadState();s.games={};return save(s);}
