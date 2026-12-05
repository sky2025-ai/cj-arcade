import {samplePattern,craftPoints} from './patterns.js';
export const isCraft=w=>w.inlayVersion===3;
export const patternPoints=w=>isCraft(w)?craftPoints(w.pattern,w.patternLayout,w.artVersion):samplePattern(w.pattern);
export function resetCraft(w){w.traced=[];w.filled=[];w.cleaned=[];w.traceHits=0;w.traceMisses=0;w.traceAccuracySum=0;}
export function craftInit(w){w.inlayVersion=3;w.patternLayout='center';resetCraft(w);return w;}
export function craftTouch(w,points,x,y,mode){
 const key=mode==='carve'?'traced':mode==='fill'?'filled':'cleaned',arr=new Set(w[key]||[]),allowed=new Set(mode==='fill'?w.traced:mode==='clean'?w.filled:[]),tol=mode==='carve'?(w.difficulty==='advanced'?10:18):mode==='fill'?23:30;
 let nearest=Infinity,added=0;
 points.forEach((p,i)=>{if(mode!=='carve'&&!allowed.has(i))return;const d=Math.hypot(p.x-x,p.y-y);nearest=Math.min(nearest,d);if(d<=tol&&!arr.has(i)){arr.add(i);added++}});
 if(mode==='carve'){if(nearest<=tol){w.traceHits++;w.traceAccuracySum=(w.traceAccuracySum||0)+Math.max(0,1-nearest/tol*.5)}else w.traceMisses++;}
 w[key]=[...arr];return added;
}
export function craftMetrics(w,n){const pct=(a,b)=>Math.min(100,Math.round(100*a/Math.max(1,b)));const carve=pct(w.traced.length,n),accuracy=pct(w.traceAccuracySum||0,w.traceHits+w.traceMisses),fill=pct(w.filled.length,w.traced.length),clean=pct((w.cleaned||[]).length,w.filled.length);return {carve,accuracy,fill,clean,total:Math.round(.35*carve+.25*accuracy+.25*fill+.15*clean)}}
let particles=[],tool=null,combo=0,last=0,flash=0;
export function clearFX(){particles=[];tool=null;combo=0;flash=0;last=0;}
export function toolFX(x,y,mode,added,prev,color){let now=performance.now();tool={x,y,mode,angle:prev?Math.atan2(y-prev.y,x-prev.x):-.7,time:now};if(!added)return;combo=now-last<700?combo+1:1;last=now;flash=now;for(let i=0;i<4&&particles.length<90;i++)particles.push({x,y,vx:(Math.random()-.5)*85,vy:-20-Math.random()*55,t:now,life:250+Math.random()*200,color:mode==='carve'?'#a16d43':color==='dark'?'#49382e':'#fff0cf'});}
export function drawFX(c){const now=performance.now();if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;particles=particles.filter(p=>now-p.t<p.life);for(const p of particles){let t=(now-p.t)/1000;c.globalAlpha=1-(now-p.t)/p.life;c.fillStyle=p.color;c.beginPath();c.arc(p.x+p.vx*t,p.y+p.vy*t+100*t*t,2.2,0,Math.PI*2);c.fill()}c.globalAlpha=1;if(tool&&now-tool.time<350){c.save();c.translate(tool.x,tool.y);c.rotate(tool.angle+.8);c.lineCap='round';c.strokeStyle='#71482d';c.lineWidth=9;c.beginPath();c.moveTo(12,-12);c.lineTo(41,-41);c.stroke();c.strokeStyle=tool.mode==='fill'?'#e9d7b2':'#c4c9c4';c.lineWidth=tool.mode==='clean'?11:5;c.beginPath();c.moveTo(0,0);c.lineTo(15,-15);c.stroke();c.restore();}if(combo>=3&&now-flash<600){c.fillStyle='#9c6116';c.font='bold 20px sans-serif';c.fillText(`COMBO ${combo}`,575,90)}}
export function drawCraft(c,w,points){const carved=new Set(w.traced),filled=new Set(w.filled),cleaned=new Set(w.cleaned||[]),editing=w.stage===3||w.stage===4;
 function strokes(set,color,width,dy=0,dash=[]){c.strokeStyle=color;c.fillStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);c.beginPath();for(let i=0;i<points.length;i++){if(!set.has(i))continue;const p=points[i];if(p.first||!set.has(i-1)){c.moveTo(p.x,p.y+dy);c.lineTo(p.x+.01,p.y+dy)}else c.lineTo(p.x,p.y+dy);}c.stroke();c.setLineDash([])}
 if(editing)strokes(new Set(points.map((_,i)=>i)),'#fff2d2aa',2,0,[3,4]);
 if(editing){strokes(carved,'#f1cfa0',7,1.5);strokes(carved,'#62432f',4.5);}
 const color=w.inlay==='dark'?'#443329':'#f5e9cc';
 if(w.stage===4){strokes(new Set([...filled].filter(i=>!cleaned.has(i))),w.inlay==='dark'?'#695044aa':'#f5e9ccaa',12);}
 strokes(filled,color,3.7);
}
