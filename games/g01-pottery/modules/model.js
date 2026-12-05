import {initAssembly} from './assembly.js';
import {PRESETS,createProfile,applyGaussianBrush,metrics,workTarget} from './shaping.js';
export const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
export const POTTERIES=[
{id:'P01',name:'청자 찻잔',height:180,points:[.78,.76,.69,.58,.44,.38]},
{id:'P02',name:'청자 사발',height:155,points:[.96,.93,.79,.59,.40,.32]},
{id:'P03',name:'청자 항아리',height:280,points:[.48,.72,.96,.94,.73,.49]},
{id:'P04',name:'청자 꽃병',height:330,points:[.28,.23,.40,.63,.57,.31]},
{id:'P05',name:'청자 주전자',height:235,points:[.48,.64,.87,.94,.79,.48]},
{id:'P06',name:'상감운학문 매병',height:345,points:[.23,.28,.88,.82,.58,.35]},
{id:'P07',name:'상감 청자 접시',height:78,points:[.98,.94,.80,.63,.46,.44]}];
export const STAGES=['재료','물레','성형','조각','상감','초벌','유약','재벌','감정'];
export const COLORS={celadon:'#86b5a2',deep:'#5c8c71',light:'#acc9ba',jade:'#79b7b3',grey:'#8c9f9d',dark:'#427568'};
export function profile(points){return Array.from({length:32},(_,i)=>{const t=i/31*(points.length-1),j=Math.min(points.length-2,Math.floor(t));return points[j]+(points[j+1]-points[j])*(t-j)});}
export function newWork(id='P01',difficulty='beginner'){return initAssembly({id:globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random()}`,potteryId:id,difficulty,stage:0,water:20,stones:[true,true,true],spin:0,spinCredit:0,shapeVersion:2,artVersion:8,radii:createProfile(id,'initial'),assist:true,guide:true,pattern:'cloud',traced:[],traceHits:0,traceMisses:0,inlay:'white',filled:[],glaze:'celadon',coats:{},heat:35,stable:0,fireElapsed:0,overheat:0,quality:{},saved:false});}
export function target(w){return w.shapeVersion===2?workTarget(w):profile(POTTERIES.find(p=>p.id===w.potteryId).points)}
export function shapeQuality(w){return metrics(w).total}
export function shapeAt(w,index,r){return applyGaussianBrush(w,index,r)}
export function angleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
export function spinMove(w,a,b){const delta=Math.abs(angleDelta(a,b));w.spin=clamp(w.spin+delta*18);return delta;}
export function traceAt(w,points,x,y,fill=false){const list=fill?w.filled:w.traced;const seen=new Set(list);const tolerance=fill?28:w.difficulty==='advanced'?10:18;let hit=false;points.forEach((p,i)=>{if(Math.hypot(p.x-x,p.y-y)<=tolerance&&(!fill||w.traced.includes(i))){seen.add(i);hit=true}});if(!fill){if(hit)w.traceHits++;else w.traceMisses++;w.traced=[...seen]}else w.filled=[...seen];}
export function traceQuality(w,n){return Math.round(clamp(100*(.8*w.traced.length/n+.2*w.traceHits/Math.max(1,w.traceHits+w.traceMisses))));}
export function fireTick(w,dt){w.heat=clamp(w.heat-dt*3);w.fireElapsed+=dt;if(w.heat>=60&&w.heat<=80)w.stable+=dt;if(w.heat>85)w.overheat+=dt;}
export function fireQuality(w){return Math.round(clamp(100*w.stable/Math.max(.01,w.fireElapsed)-15*w.overheat));}
export function finalQuality(q){const weights=Number.isFinite(q.assembly)?{material:10,shape:20,spout:5,handle:5,lid:5,assembly:5,pattern:20,glaze:10,fire:20}:{material:10,shape:30,pattern:25,glaze:15,fire:20};let sum=0,n=0;for(const k in weights){if(Number.isFinite(q[k])){sum+=q[k]*weights[k];n+=weights[k]}}return n?Math.round(sum/n):0;}
export const grade=q=>q>=95?'S':q>=85?'A':q>=70?'B':'C';
