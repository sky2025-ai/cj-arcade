# V1.0.1 QA

실제 원본 g01_pottery_mission_v10.zip 197개 파일 대조. 기존 197개 파일 누락 없음. 실행 코드 변경 4개(index.html, style.css, game.js, modules/hanja-learning.js), README 갱신. 그 외 원본 파일 동일. 원본 mission.js 및 학습 이미지와 미션 JSON 보존. G03/G06/공통 파일 변경 없음.

Chromium: 실제 모듈을 Blob URL로 주입, fetch 및 localStorage 모의 구성. 일반 6종 카드, 특별 주전자 카드 존재, 미션 UI 제거, P07 선택, 성형 단계 fixture에서 한자 학습 없이 다음 공정 클릭 성공, 기존 미션 저장 문자열 동일, 24자 선택형 열람, 390px 가로 넘침 없음, 페이지 오류 0. 실제 전 과정 연속 플레이, 모바일 터치, 일반 HTTP 로딩, 실제 WebGL 및 인증 카드 재출력은 이번에 검사하지 않음. 제작 모듈 바이트 동일 및 모델 검사로 회귀 확인. 기존 학습 기록은 기존 readProgress/persist 구조 유지(카드 열람 시 seen 갱신); 실 브라우저 저장 재시작은 미검사.

기물 선택 카드는 기존 목표 반지름에서 생성한 2D SVG 미리보기이며 완성품의 3D 렌더링이 아님. 한자 카드 24자는 선택형 열람이며 학습 숙달을 보장하지 않음. 기존 제작 기준 유지.
