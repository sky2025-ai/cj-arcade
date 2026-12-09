import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {CASES} from '../cases.js';
import {stars} from '../engine.js';
const db=JSON.parse(readFileSync(new URL('../../../data/hanja-allocation/g04.json',import.meta.url)));
assert.equal(db.hanja.length,32);
for(const c of CASES){assert.equal(c.clues.length,4);assert.equal(new Set(c.clues.map(x=>x.answer)).size,4);assert.deepEqual(c.hanja,db.hanja.filter(h=>h.topicId===c.topic.id));assert.equal(c.hanja.map(h=>h.hanja).join(''),c.topic.characters);assert.ok(c.clues.every(x=>c.hanja.some(h=>h.id===x.answer)));}
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const common=await import(pathToFileURL(process.argv[2]).href);
common.recordResult('G03',800,{completed:true,sessionId:'tea'});
const r=common.recordResult('G04',950,{completed:true,sessionId:'first'});assert.equal(r.persisted,true);assert.equal(r.result.badgeName,'지혜로운 암행어사');assert.equal(r.result.stars,3);
assert.equal(common.recordResult('G04',950,{sessionId:'first'}).duplicate,true);
common.recordResult('G04',500,{completed:true,sessionId:'retry'});assert.equal(common.getGameRecord('G04').bestScore,950);assert.equal(common.getGameRecord('G04').playCount,2);assert.equal(common.getGameRecord('G04').badge,true);assert.equal(common.getGameRecord('G03').bestScore,800);assert.equal(common.getSummary().totalScore,1750);
for(const score of [0,499,500,699,700,899,900,1000])assert.equal(common.recordResult('G04',score).result.stars,stars(score));
globalThis.localStorage.setItem=()=>{throw Error('blocked')};assert.equal(common.recordResult('G04',1000,{sessionId:'blocked'}).persisted,false);
console.log('32 DB entries, 8 case mappings, common score, badge, duplicate, best score, G03 preservation, storage failure: PASS');
