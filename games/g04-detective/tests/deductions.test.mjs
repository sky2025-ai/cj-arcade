import assert from 'node:assert/strict';
import {CASES} from '../cases.js';
import {DEDUCTIONS,checkDeduction} from '../deductions.js';
import {newCase,inspect,answer,deduce,verdict} from '../engine.js';
for(const c of CASES){const d=DEDUCTIONS[c.id],s=newCase(c);assert.equal(deduce(c,s,d.correct),null);for(let i=0;i<4;i++){inspect(s,i);answer(c,s,i,c.clues[i].answer);}assert.equal(verdict(c,s,c.correct),null);assert.equal(deduce(c,s,null),false);assert.equal(deduce(c,s,d.correct),true);assert.equal(deduce(c,s,d.correct),null);assert.equal(verdict(c,s,c.correct),true);assert.equal(s.score,950);if(d.type==='multi')assert.equal(checkDeduction(d,[...d.correct].reverse()),true);if(d.type==='order'||d.type==='match')assert.equal(checkDeduction(d,[...d.correct].reverse()),false);console.log(c.id,d.type,'PASS');}
