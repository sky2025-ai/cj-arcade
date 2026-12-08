import {empty, fits, cells, landing, rotate, gravity, pairs, bag} from './engine.js';
export const KEY='cheongjagol_g02_blocks_v1';
export const capped=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.round(n))):0;
export const countGoal=(ids,counts,required)=>ids.reduce((n,id)=>n+Math.min(required,counts[id]||0),0);
export const goalMet=(ids,counts,required)=>countGoal(ids,counts,required)===ids.length*required;
export function arcadeScore(ids,counts,required,bonus){return capped(800*countGoal(ids,counts,required)/(ids.length*required)+Math.min(200,Math.max(0,bonus)/2),1000)}
export const stars=s=>s>=900?3:s>=700?2:s>=500?1:0;
// Search reachable positions from actual spawn using the original move/rotation rules.
export function bestPlacement(board,blocks,start={x:2,y:0,rot:0,blocks}){
 const seen=new Set(),queue=[start];let best=null;
 if(!fits(board,start))return null;
 for(let i=0;i<queue.length;i++){
  const p=queue[i],key=`${p.x},${p.y},${p.rot}`;if(seen.has(key))continue;seen.add(key);
  const g=landing(board,p),b=board.map(r=>r.slice());cells(g).forEach(([r,c],j)=>b[r][c]=blocks[j]);gravity(b);
  const ps=pairs(b),height=b.reduce((n,row,r)=>n+row.filter(Boolean).length*(10-r),0);
  const value=ps.length*10000-height;
  if(!best||value>best.value)best={piece:g,pairs:ps.length,value};
  for(const q of [{...p,x:p.x-1},{...p,x:p.x+1},{...p,y:p.y+1},rotate(board,p)])if(fits(board,q)&&!seen.has(`${q.x},${q.y},${q.rot}`))queue.push(q);
 }
 return best;
}
// Reorder complete original bag pieces, never change their contents or preview.
export function adaptiveBag(ids,rng=Math.random){const source=bag(ids,rng);let pending=[];return board=>{if(!pending.length)pending=Array.from({length:ids.length},()=>source());let index=0;if(board?.some(r=>r.some(Boolean))){let best=-Infinity;pending.forEach((p,i)=>{const q=bestPlacement(board,p);const value=q?.pairs||0;if(value>best){best=value;index=i}})}return pending.splice(index,1)[0]}}
const cleanCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function readRecord(storage,ids,topicIds){let raw;try{raw=JSON.parse(storage.getItem(KEY)||'null')}catch{};const r={schemaVersion:1,bestRawScore:capped(raw?.bestRawScore),bestArcadeScore:capped(raw?.bestArcadeScore,1000),bestChain:capped(raw?.bestChain),topics:{},hanja:{},challenge:{bestScore:capped(raw?.challenge?.bestScore,1000),playCount:cleanCount(raw?.challenge?.playCount),completed:raw?.challenge?.completed===true}};for(const id of ids){let h=raw?.hanja?.[id];if(h){let a=cleanCount(h.assistedMatches),u=cleanCount(h.unassistedMatches);r.hanja[id]={matches:a+u,assistedMatches:a,unassistedMatches:u}}}for(const id of topicIds){let t=raw?.topics?.[id];if(t)r.topics[id]={completed:t.completed===true,playCount:cleanCount(t.playCount),bestScore:capped(t.bestScore,1000)}}return r}
export function writeRecord(storage,r){try{storage.setItem(KEY,JSON.stringify(r));return true}catch{return false}}
export function recordWave(record,ps,assisted){for(const p of ps){const h=record.hanja[p.id]??={matches:0,assistedMatches:0,unassistedMatches:0};h.matches++;h[assisted?'assistedMatches':'unassistedMatches']++}}
export function finishRecord(r,mode,score,raw,chain,completed){r.bestRawScore=Math.max(r.bestRawScore,raw);r.bestArcadeScore=Math.max(r.bestArcadeScore,score);r.bestChain=Math.max(r.bestChain,chain);const t=mode==='challenge'?r.challenge:(r.topics[mode]??={completed:false,playCount:0,bestScore:0});t.playCount++;t.completed ||= completed;t.bestScore=Math.max(t.bestScore,score)}
