import assert from 'node:assert/strict';
import {POTTERIES,newWork,target,shapeQuality,shapeAt,angleDelta,spinMove,traceAt,traceQuality,fireTick,fireQuality,finalQuality,grade} from '../../games/g01-pottery/modules/model.js';
import {KEY,load,persist} from '../../games/g01-pottery/modules/save.js';
for(const p of POTTERIES){let w=newWork(p.id);assert.equal(w.radii.length,32);w.radii=target(w);assert.equal(shapeQuality(w),100);shapeAt(w,10,.14);assert.ok(shapeQuality(w)<100);assert.ok(w.radii.every(x=>x>=.14&&x<=1.06))}
console.log('PASS all target profiles, local deformation, shape scores');
let w=newWork();assert.ok(Math.abs(angleDelta(3.13,-3.13))<.03);spinMove(w,0,Math.PI/2);assert.ok(w.spin>28);console.log('PASS wheel angular wrap and speed');
const points=[{x:0,y:0},{x:40,y:0},{x:80,y:0}];traceAt(w,points,0,0);traceAt(w,points,80,0,true);assert.equal(w.filled.length,0);traceAt(w,points,0,0,true);assert.equal(w.filled.length,1);assert.ok(traceQuality(w,3)<100);console.log('PASS trace coverage, uncarved fill rejected');
w.heat=75;fireTick(w,1);assert.equal(w.stable,1);w.heat=100;fireTick(w,1);assert.equal(w.overheat,1);assert.equal(fireQuality(w),35);assert.equal(finalQuality({material:100,shape:80,pattern:90,glaze:90,fire:100}),90);assert.equal(grade(95),'S');console.log('PASS firing, weighted scoring, grade boundary');
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};assert.ok(persist({version:1,active:w,artworks:[]}));assert.equal(load().active.id,w.id);assert.ok(KEY.startsWith('cheongjagol_g01'));console.log('PASS storage round trip, isolated key');
import {craftInit,craftTouch,craftMetrics} from '../../games/g01-pottery/modules/inlay.js';
const craft=craftInit(newWork());const pts=[{x:0,y:0},{x:50,y:0},{x:100,y:0}];
assert.equal(craftTouch(craft,pts,50,0,'fill'),0);assert.equal(craftTouch(craft,pts,0,0,'clean'),0);
for(const p of pts)craftTouch(craft,pts,p.x,p.y,'carve');for(const p of pts)craftTouch(craft,pts,p.x,p.y,'fill');for(const p of pts)craftTouch(craft,pts,p.x,p.y,'clean');assert.equal(craftMetrics(craft,3).total,100);assert.equal(craftTouch(craft,pts,0,0,'clean'),0);console.log('PASS V0.3 carve/fill/clean order, no duplicate coverage, 100-point quality');
