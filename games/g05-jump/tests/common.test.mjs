import assert from 'node:assert/strict';
let mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const {recordResult,getGameRecord,getSummary,STORAGE_KEY}=await import('../../../js/storage.js');
const {getStars}=await import('../../../js/scoring.js');
recordResult('G03',800,{completed:true,sessionId:'tea'});
let a=recordResult('G05',950,{completed:true,sessionId:'jump1'});assert.equal(a.persisted,true);assert.equal(a.result.stars,3);assert.equal(a.result.badgeName,'한자 모험왕');
assert.equal(recordResult('G05',950,{completed:true,sessionId:'jump1'}).duplicate,true);assert.equal(getGameRecord('G05').playCount,1);
recordResult('G05',600,{completed:true,sessionId:'jump2'});assert.equal(getGameRecord('G05').bestScore,950);assert.equal(getGameRecord('G05').playCount,2);assert.equal(getGameRecord('G03').bestScore,800);assert.equal(getSummary().totalScore,1750);assert.equal(getSummary().completedCount,2);assert.equal(getSummary().badgeCount,1);assert.equal(JSON.parse(mem.get(STORAGE_KEY)).games.G05.bestScore,950);assert.deepEqual([499,500,699,700,899,900].map(getStars),[0,1,1,2,2,3]);
globalThis.localStorage.setItem=()=>{throw Error('blocked')};assert.equal(recordResult('G05',1000,{completed:true,sessionId:'jump3'}).persisted,false);console.log('PASS common score, stars, badge, duplicate, best score, other game isolation, summary, storage failure');
