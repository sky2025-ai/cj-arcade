청자골 아학편 공통 게임 연출 모듈 v1.0
기존 프로젝트 루트에서 압축 해제. 기존 파일은 수정하지 않습니다.
필수 기존 모듈: js/storage.js, js/scoring.js (이전 arcade_common_js.zip).
python -m http.server 8000 실행 후 http://localhost:8000/effects-test.html 접속.
효과 테스트 페이지는 실제 학습 기록을 바꾸지 않습니다. 음소거 설정만 공유합니다.
게임에서 사용 (games/g03-tea/game.js 기준):
import {createEffects,createCombo} from '../../js/effects.js';
import {createAudio} from '../../js/audio.js';
import {teaGrowth,getCollection,newlyUnlocked} from '../../js/rewards.js';
import {recordResult} from '../../js/storage.js';
const fx=createEffects(), combo=createCombo(), audio=createAudio();
정답 이벤트: fx.correct(button,points); const n=combo.success(); if(n>=2)fx.combo(button,n); audio.play(n>=2?'combo':'correct');
오답: combo.miss(); fx.wrong(button); audio.play('wrong');
주문 완료: const stage=teaGrowth(completedOrders); // 0~10, level/name/decorations
게임 완료 이벤트 (한 번만): const before=getCollection(); const saved=recordResult('G03',score,{completed:true,sessionId}); fx.clear(button); audio.play('clear'); for(const item of newlyUnlocked(before))fx.reward(button,item.name);
보물은 실제 완료 기록에 따라 획득, 900점 배지와 별개. 6개 보물 완료 시 통합 칭호. 기존 기록 초기화와 연동. 별도의 저장 키 없음.
배경음은 사용자 클릭 이벤트에서 audio.startMusic() 호출. 종료 시 audio.stopMusic(), 화면 해제 시 fx.destroy(), audio.destroy().
효과는 시각 연출 전용: 점수 증가/콤보 보너스는 자동 반영하지 않음. 게임 화면 내 상태 문구는 별도로 표시할 것.
효과는 최대 120개 DOM 요소 제한, OS 모션 감소 설정 준수. 외부 라이브러리 및 음원 없음.
자동 테스트: Node.js 22에서 node --experimental-default-type=module test-effects.mjs (기존 모듈 필요). 모의 저장소 사용. 브라우저 재생/시각 효과는 테스트 페이지에서 확인.
