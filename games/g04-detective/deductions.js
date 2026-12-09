// 창작 사건의 추가 증거. 기존 학습 DB는 변경하지 않는다.
export const DEDUCTIONS={
 C01:{type:'number',title:'장부 대조',prompt:'입고 40가마, 배급 27가마, 실제 창고 13가마. 장부상 남아야 하는 쌀은 몇 가마인가?',correct:13,explain:'40−27=13. 실제 재고와 일치하므로 분실을 단정할 근거가 없다.'},
 C02:{type:'order',title:'전달 경로 복원',prompt:'편지 전달 기록을 시간 순으로 선택하세요.',items:['오후: 나루터에 편지 보관','아침: 편지 작성','정오: 전령이 편지 수령','늦은 오후: 다리 파손 확인서 작성'],correct:[1,2,0,3],explain:'작성→수령→보관→확인서 작성 순서로 전달이 지연된 과정을 확인한다.'},
 C03:{type:'multi',title:'진술의 모순 찾기',prompt:'검사표: 정상 추 1근, 고장 저울 표시 2근. 환불표: 초과금 반환 완료. 이 기록과 모순되는 진술 두 개를 선택하세요.',items:['고장 저울도 1근으로 표시했다.','초과금을 돌려주었다.','초과금은 한 푼도 반환하지 않았다.','정상 추의 무게는 1근이다.'],correct:[0,2],explain:'2근 표시와 환불 완료 기록에 어긋나는 두 진술이다.'},
 C04:{type:'match',title:'공헌 연결',prompt:'각 주민이 실제로 한 일을 연결하세요.',items:['학생','구조대','지원 주민','설계자'],options:['물길 설계','구조 활동','계획 제안','물자 지원'],correct:[2,1,3,0],explain:'계획, 구조, 지원, 설계 모두 마을을 구하는 데 기여했다.'},
 C05:{type:'single',title:'기록의 위치 추적',prompt:'별도의 출석 일지에는 공부 기록이 남아 있고, 정리 메모에는 출석부를 새 책꽂이로 옮겼다고 적혀 있다. 가장 먼저 조사할 장소는?',items:['장터','새 책꽂이','나루터','우물'],correct:1,explain:'이동 사실을 직접 기록한 정리 메모를 우선 확인한다.'},
 C06:{type:'multi',title:'증거 신뢰도 분류',prompt:'등불 심지의 상태를 판단하는 직접 관련 기록 두 개를 고르세요.',items:['내일 밝아지기를 바란다는 메모','기름과 심지 상태를 살핀 점검표','친구의 이름 목록','지난번 심지 마모 수리 기록'],correct:[1,3],explain:'점검표와 이전 수리 기록이 심지 상태를 확인할 근거다.'},
 C07:{type:'order',title:'약속 변경 순서',prompt:'기록의 날짜를 비교해 가장 오래된 일부터 배열하세요.',items:['4일: 변경 날짜를 친구에게 알림','1일: 모임 약속','3일: 폭우로 날짜 변경 합의','2일: 폭우 예보 확인'],correct:[1,3,2,0],explain:'최초 약속, 예보, 변경 합의, 전달 순서로 확인한다.'},
 C08:{type:'match',title:'수첩 기록 분류',prompt:'기록의 역할을 각각 연결하세요.',items:['마을을 위한 의견','끝까지 공부할 목표','해결 방법 비교','미래 마을 그림'],options:['상상 想','의지 志','의견 意','사고 思'],correct:[2,1,3,0],explain:'의견, 의지, 사고, 상상의 역할을 구분하여 계획을 세운다.'}
};
export function checkDeduction(d,value){if(d.type==='number'||d.type==='single')return Number.isInteger(value)&&value===d.correct;if(!Array.isArray(value)||value.length!==d.correct.length||!value.every(Number.isInteger))return false;return d.type==='multi'?[...value].sort((a,b)=>a-b).every((v,i)=>v===d.correct[i]):value.every((v,i)=>v===d.correct[i]);}
