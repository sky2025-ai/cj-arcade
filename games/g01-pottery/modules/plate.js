import {drawCraft} from './inlay.js';
// P07 only: shared top-surface coordinate system (x right, z toward viewer).
export const isPlate=w=>w.potteryId==='P07';
export const plateRadius=w=>w.radii[0]*205;
export const platePoint=p=>({u:.5+(p.x-.5)*.62,v:.5+(p.y-.5)*.62});
export const plateCenter={x:400,y:300};
export function plateMap(w,pts){const R=plateRadius(w);return pts.map(p=>{const {u,v}=platePoint(p);return {...p,x:400+(u-.5)*2*R,y:300+(v-.5)*2*R}})}
export function plateCells(w){const R=plateRadius(w),out=[];for(let j=-Math.ceil(R/10);j<=Math.ceil(R/10);j++)for(let i=-Math.ceil(R/10);i<=Math.ceil(R/10);i++)if(Math.hypot(i*10,j*10)<=R-7)out.push({x:400+i*10,y:300+j*10,id:`plate:${i}:${j}`});return out}
export const plateHanja={dragon:'龍',tiger:'虎',phoenix:'鳳',crane:'鶴'};
export function drawPlateTop(c,w,points,{finished=false}={}){const R=plateRadius(w),x=400,y=300,col=({celadon:'#86b5a2',light:'#acc9ba',deep:'#5c8c71',jade:'#79b7b3',grey:'#8c9f9d',dark:'#427568'})[w.glaze]||'#86b5a2';c.save();const ring=(r,fill,stroke)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};let grad=c.createRadialGradient(x-R*.25,y-R*.32,R*.05,x,y,R);grad.addColorStop(0,finished?'#d5eadc':'#e6c8a4');grad.addColorStop(.65,finished?col:'#c5a17d');grad.addColorStop(1,finished?'#416e5b':'#876448');ring(R,grad,finished?'#bfdcc8':'#79513a');ring(R*.93,grad,finished?'#b1d4bf':'#e4c39c');c.beginPath();c.arc(x,y,R*.97,0,Math.PI*2);c.clip();if(w.stage===6&&!finished){c.fillStyle=col;for(const p of plateCells(w))if(w.coats[p.id]){c.globalAlpha=w.coats[p.id]===3?.98:.85;c.fillRect(p.x-5.5,p.y-5.5,11,11)}c.globalAlpha=1}drawCraft(c,finished?{...w,stage:8}:w,points);c.restore()}
