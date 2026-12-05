import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateMissions,missionReady} from '../../games/g01-pottery/modules/mission.js';
const data=JSON.parse(readFileSync(new URL('../../data/g01/learning-missions.json',import.meta.url)));
const ms=validateMissions(data);assert.equal(ms.length,10);assert.equal(ms[6].potteryId,'P07');
for(const m of ms){const a={passed:Object.fromEntries(m.hanja.map(h=>[h,{independent:true}])),artId:m.potteryId?'new-art':null};assert(missionReady(m,a));delete a.passed[m.hanja[0]];assert(!missionReady(m,a));a.passed[m.hanja[0]]={independent:true};if(m.potteryId){a.artId=null;assert(!missionReady(m,a));}}
const final={passed:Object.fromEntries(ms[9].hanja.map((h,i)=>[h,{independent:i<19}])),artId:'new-art'};assert(!missionReady(ms[9],final));final.passed[ms[9].hanja[19]].independent=true;assert(missionReady(ms[9],final));for(const mutate of [x=>x.missions[0].hanja[0]='水',x=>x.missions[0].hanja[0]='下',x=>x.missions[6].potteryId='P05',x=>x.missions[1].unlockAfter=null]){const d=structuredClone(data);mutate(d);assert.throws(()=>validateMissions(d));}console.log('PASS 10 mission predicates, missing learning/art rejected, 20 independent minimum, invalid allocation/sequence rejected');
