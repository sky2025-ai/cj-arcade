import {getSummary} from './storage.js';
export const TREASURES=Object.freeze([
 ['G01','비색 청자','陶'],['G02','지혜의 한자석','字'],['G03','다산의 찻주전자','茶'],['G04','정의의 마패','義'],['G05','모험의 나침반','道'],['G06','지혜의 아학편','學']
].map(([gameId,name,symbol])=>Object.freeze({gameId,name,symbol})));
// Derived directly from existing records: no additional storage or reset needed.
export function collectionFromRecords(records=[]){const byId=new Map(records.map(r=>[r.gameId,r]));const items=TREASURES.map(t=>({...t,unlocked:byId.get(t.gameId)?.completed===true,badge:byId.get(t.gameId)?.badge===true}));const count=items.filter(t=>t.unlocked).length,badgeCount=items.filter(t=>t.badge).length;return {items,count,total:items.length,badgeCount,title:count===6?'다산의 지혜 명인':null};}
export function getCollection(){return collectionFromRecords(getSummary().records);}
const stages=[{level:1,threshold:0,name:'작은 찻집',decorations:[]},{level:2,threshold:3,name:'꽃향기 찻집',decorations:['사군자 화분']},{level:3,threshold:6,name:'청자 찻집',decorations:['사군자 화분','청자 찻잔','전통 조명']},{level:4,threshold:10,name:'청자골 명품 찻집',decorations:['사군자 화분','청자 찻잔','전통 조명','꽃 정원']}];
export function teaGrowth(completed){if(!Number.isInteger(completed)||completed<0||completed>10)throw new RangeError('완료 주문 수는 0~10 정수입니다.');const stage=stages.filter(s=>completed>=s.threshold).at(-1),next=stages[stage.level];return {...stage,decorations:[...stage.decorations],completed,total:10,remaining:next?next.threshold-completed:0,nextLevel:next?.level??null};}
export function newlyUnlocked(before,after=getCollection()){const previous=new Set(before.items.filter(t=>t.unlocked).map(t=>t.gameId));return after.items.filter(t=>t.unlocked&&!previous.has(t.gameId));}
