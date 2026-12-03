/** 공통 점수 규칙. 모든 점수는 0~1000 정수. */
export function normalizeScore(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(1000, Math.max(0, Math.round(value))) : 0;
}
export function getStars(score) {
  score = normalizeScore(score);
  return score >= 900 ? 3 : score >= 700 ? 2 : score >= 500 ? 1 : 0;
}
export const BADGES = Object.freeze({G01:'청자 명인',G02:'한자 퍼즐왕',G03:'차 명인',G04:'지혜로운 암행어사',G05:'한자 모험왕',G06:'한자 기억왕'});
export function getResult(gameId, score) {
  if (!Object.hasOwn(BADGES, gameId)) throw new Error('잘못된 게임 ID');
  score = normalizeScore(score);
  return {gameId, score, stars:getStars(score), badge:score>=900, badgeName:score>=900?BADGES[gameId]:null};
}
function count(n) { if(!Number.isInteger(n)||n<0) throw new Error('횟수는 0 이상의 정수여야 합니다.'); return n; }
export function memoryScore(matched,total,attempts) {
  [matched,total,attempts].forEach(count);
  if(!total||matched>total||attempts<matched) throw new Error('카드 매칭 횟수 오류');
  return normalizeScore(800*matched/total+(matched===total?200*total/attempts:0));
}
export function attemptScore(gameId, attempt) {
  count(attempt); if(attempt<1) throw new Error('시도 횟수 오류');
  if(gameId==='G03') return attempt===1?100:attempt===2?70:30;
  if(gameId==='G05') return attempt===1?100:attempt===2?50:0;
  throw new Error('시도별 점수 미지원 게임');
}
export function blockScore(combinations) { return normalizeScore(count(combinations)*100); }
export function sumScores(scores) { if(!Array.isArray(scores)||scores.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0)) throw new Error('배점 오류'); return normalizeScore(scores.reduce((a,b)=>a+b,0)); }
