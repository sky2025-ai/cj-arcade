import {DEDUCTIONS,checkDeduction} from './deductions.js';
export function newCase(c){return {id:c.id,seen:[false,false,false,false],solved:[false,false,false,false],attempts:[0,0,0,0],deductionSolved:false,deductionAttempts:0,verdictAttempts:0,complete:false,score:0};}
export function inspect(s,i){if(!s.complete&&Number.isInteger(i)&&i>=0&&i<4)s.seen[i]=true;}
export function answer(c,s,i,id){if(s.complete||!Number.isInteger(i)||i<0||i>=4||!s.seen[i]||s.solved[i]||!c.hanja.some(h=>h.id===id))return null;s.attempts[i]++;const ok=c.clues[i].answer===id;if(ok){s.solved[i]=true;s.score+=Math.max(50,200-50*(s.attempts[i]-1));}return ok;}
export function deduce(c,s,value){if(s.complete||!s.solved.every(Boolean)||s.deductionSolved)return null;s.deductionAttempts++;const ok=checkDeduction(DEDUCTIONS[c.id],value);if(ok)s.deductionSolved=true;return ok;}
export function verdict(c,s,i){if(s.complete||!s.solved.every(Boolean)||!s.deductionSolved||!Number.isInteger(i)||i<0||i>=c.verdicts.length)return null;s.verdictAttempts++;if(i!==c.correct)return false;s.score=Math.min(1000,s.score+Math.max(50,200-50*(s.verdictAttempts-1+Math.max(0,s.deductionAttempts-1))));s.complete=true;return true;}
export const stars=s=>s>=900?3:s>=700?2:s>=500?1:0;
