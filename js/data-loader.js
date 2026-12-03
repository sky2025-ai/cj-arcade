// import.meta.url 기준: 메인과 games/g06-memory 모두 같은 data 폴더 사용.
const ROOT=new URL('../data/',import.meta.url);
const cache=new Map();
const text=(v)=>typeof v==='string'?v.trim():'';
const list=v=>Array.isArray(v)?v.map(text).filter(Boolean):text(v).split(/[,，]/).map(s=>s.trim()).filter(Boolean);
const pick=(r,...keys)=>keys.map(k=>r[k]).find(v=>v!==undefined&&v!==null);
const requireText=(v,label)=>{if(!text(v))throw new Error(`${label}: 필수 값 누락`);return text(v);};
const num=v=>v===null||v===''||v===undefined?null:Number.isFinite(Number(v))?Number(v):null;
const pages=r=>Array.isArray(r.pages)?r.pages.map(num):[num(pick(r,'page','쪽','startPage','시작쪽')),num(pick(r,'endPage','끝쪽'))].filter(v=>v!==null);
export function normalizeRows(name,rows){
 if(!Array.isArray(rows)||!rows.length)throw new Error(`${name}: 비어 있거나 배열 아님`);
 if(rows.some(r=>!r||typeof r!=='object'||Array.isArray(r)))throw new Error(`${name}: 객체 배열 필요`);
 if(Object.keys(rows[0]).some(k=>k.startsWith('Unnamed:'))){const marker={hanja:'한자ID',topics:'단원ID',questions:'문제ID'}[name];const i=rows.findIndex(r=>Object.values(r).includes(marker));if(i<0)throw new Error(`${name}: 머리글 찾기 실패`);const headers=rows[i];rows=rows.slice(i+1).map(r=>Object.fromEntries(Object.entries(headers).filter(([,v])=>text(v)).map(([k,v])=>[v,r[k]])));}
 const seen=new Set();return rows.map((r,i)=>{
 const id=requireText(pick(r,'id',name==='hanja'?'hanjaId':name==='topics'?'topicId':'questionId', {hanja:'한자ID',topics:'단원ID',questions:'문제ID'}[name]),`${name} ${i+1} ID`);
 if(seen.has(id))throw new Error(`${name}: 중복 ID ${id}`);seen.add(id);
 if(name==='hanja')return {...r,id,topicId:requireText(pick(r,'topicId','단원ID'),id+' 단원'),hanja:requireText(pick(r,'hanja','character','한자'),id+' 한자'),hunEum:requireText(pick(r,'hunEum','huneum','hun_eum','교재 훈음','훈음'),id+' 훈음'),meaning:text(pick(r,'meaning','교재 뜻')),reading:text(pick(r,'reading','교재 음')),words:list(pick(r,'words','vocabulary','확장 어휘')),games:list(pick(r,'games','gameIds','연계 게임')),book:num(pick(r,'book','편')),pages:pages(r),reviewStatus:text(pick(r,'reviewStatus','검수 상태'))};
 if(name==='topics'){const chars=pick(r,'characters','hanja','한자조합','hanjaCombination');return {...r,id,title:requireText(pick(r,'title','name','topicName','단원명'),id+' 제목'),characters:Array.isArray(chars)?chars:Array.from(text(chars).replace(/[,\s]/g,'')),hanjaIds:list(pick(r,'hanjaIds','hanjaIDs','한자ID 목록')),book:num(pick(r,'book','편')),pages:pages(r)};}
 if(name==='questions'){const options=Array.isArray(r.options)?r.options.map(text):[1,2,3,4].map(n=>text(pick(r,'option'+n,'선택'+n))).filter(Boolean);const answer=requireText(pick(r,'answer','정답'),id+' 정답');if(options.length<2||new Set(options).size!==options.length||!options.includes(answer))throw new Error(`${id}: 선택지 중복 또는 정답 불일치`);return {...r,id,hanjaId:text(pick(r,'hanjaId','한자ID')),topicId:requireText(pick(r,'topicId','단원ID'),id+' 단원'),gameIds:list(pick(r,'gameIds','games','게임')),type:text(pick(r,'type','유형')),difficulty:pick(r,'difficulty','난이도'),question:requireText(pick(r,'question','문제'),id+' 문제'),options,answer,explanation:requireText(pick(r,'explanation','해설'),id+' 해설'),reviewStatus:text(pick(r,'reviewStatus','검수 상태'))};}
 throw new Error('지원하지 않는 데이터 종류');
 });
}
async function load(name){if(!cache.has(name)){cache.set(name,(async()=>{const response=await fetch(new URL(name+'.json',ROOT));if(!response.ok)throw new Error(`${name}.json 로딩 실패 (HTTP ${response.status})`);return normalizeRows(name,await response.json());})().catch(e=>{cache.delete(name);throw e;}));}return cache.get(name);}
export const loadHanja=()=>load('hanja');
export const loadTopics=()=>load('topics');
export const loadQuestions=()=>load('questions');
export async function getHanjaByTopic(topicId){return (await loadHanja()).filter(h=>h.topicId===topicId);}
export async function getTopicsByBook(book){return (await loadTopics()).filter(t=>t.book===Number(book));}
export async function getQuestions({topicId,gameId,difficulty,reviewedOnly=false}={}){return (await loadQuestions()).filter(q=>(!topicId||q.topicId===topicId)&&(!gameId||q.gameIds.includes(gameId))&&(difficulty==null||String(q.difficulty)===String(difficulty))&&(!reviewedOnly||['검수완료','approved'].includes(q.reviewStatus)));}
export async function loadLearningData(){const [hanja,topics,questions]=await Promise.all([loadHanja(),loadTopics(),loadQuestions()]);const t=new Set(topics.map(x=>x.id));const h=new Map(hanja.map(x=>[x.id,x]));for(const row of hanja)if(!t.has(row.topicId))throw new Error(`${row.id}: 단원 참조 오류`);for(const row of topics)for(const id of row.hanjaIds)if(h.get(id)?.topicId!==row.id)throw new Error(`${row.id}: 한자 참조 오류 ${id}`);for(const q of questions)if(!t.has(q.topicId)||(q.hanjaId&&h.get(q.hanjaId)?.topicId!==q.topicId))throw new Error(`${q.id}: 참조 오류`);return {hanja,topics,questions};}
export function clearDataCache(){cache.clear();}
