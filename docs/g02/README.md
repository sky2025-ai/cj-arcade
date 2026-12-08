# G02 V0.2.1 Hanja Learning Engine
기존 프로젝트 루트에 games, data를 병합하고 Live Server로 games/g02-blocks/index.html 실행. 공통 js는 기존 프로젝트 것을 사용하며 ZIP에 포함하지 않음. G01/G03/G06 및 루트 index.html 변경 없음.
단원별 4자 각각 2쌍 연결 시 완료. 종합 도전은 단일 게임판에서 전체 28자를 무작위 혼합 출제하며, 각각 1회 이상 연결하면 완료. 각 셔플 주머니에 28자×2종(56블록, 28조각)을 포함하고 순차 단원 전환을 제거함. 게임오버 또는 중도 종료 시 전체 노출·연결은 보장하지 않음. 기존 낙하 조각은 유지하고, 다음 조각 생성 시 남은 주머니의 조각 중 현재 판에서 연결 가능한 조각을 우선 선택. 이미 표시된 NEXT는 바꾸지 않음. 현재 판 기준 보정이므로 실제 다음 착지 때 연결을 보장하지 않음.
힌트 버튼은 가능한 착지 위치 또는 훈음 표시. 이동 시 위치 표시 해제. 입문 모드와 힌트 사용 턴의 모든 연결은 보조 연결로 기록. 훈음 패널은 기존대로 항상 표시되므로 미사용 연결도 숙달 증거가 아님.
원점수 유지, 환산=800×목표 달성 비율+최대200점 연쇄 보너스(연쇄 추가 원점수/2). 종합 모드는 28자 고유 연결 기준. 공통 scoring.js의 별점 기준 500/700/900 적용, storage.js recordResult(G02,score,{completed,sessionId})는 최종 결과에서만 호출. 공통 모듈이 없으면 G02 로컬 기록만 사용. 학습 기록과 최고점은 매 제거 단계 저장, 완료/플레이 횟수는 최종 결과에서 저장. 중간 보드 복원은 없음.
테스트: node games/g02-blocks/tests/engine.test.mjs 및 learning.test.mjs, mixed.test.mjs. 브라우저 검사는 localhost 및 외부 탐색이 관리자 정책으로 차단되어 Chromium에 실제 HTML/CSS/ES modules 주입, 원본 JSON 및 모의 LocalStorage 사용. 실제 HTTP / 기기 / GitHub Pages / 28자 전체 연결 연속 플레이는 미검수. 원본 DB 교재 검토대기 상태 유지.

V0.2.1 신규 검수: QA-mixed-v021.txt, QA-browser-v021.txt, challenge-v021.png. 기존 V0.2 검수 및 스크린샷은 이전 버전의 기록임.
