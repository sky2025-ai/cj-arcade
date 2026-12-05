# V0.8.2 검수 기록

- 원본 ZIP 122개 파일 누락 0, 기존 D03 바이트 동일, G03/G06/공통 모듈 미포함.
- JS 13개 문법 검사, 상대 모듈 36개 참조 확인.
- P01~P06 초기/목표 배열 및 해당 3D 정점/인덱스 배열 원본과 동일. 주전자 4부속품 모델 회귀 통과.
- P07 실제 메시 25,317 정점 / 49,920 삼각형; 조작 반지름 반영; 상판 UV, 상감/정리/유약 모델 통과.
- Chromium: 모의 fetch/localStorage 및 소스 주입, 접시 조각 단계부터 실제 마우스 조작으로 유약 완료까지 검사. 감정은 저장 상태를 사전 설정. WebGL 컨텍스트 차단으로 Canvas 대체 경로 확인. PNG/인증 카드 출력 확인.
- 별도 Mesa GLES: 브라우저에서 추출한 실제 메시와 UV 및 동일 셰이더로 정면/측면/상단/180도 검사.
- 전체 공정 연속 플레이, 실제 브라우저 WebGL 통합 배치, 모바일 터치, 배포 환경 미검수. 접시 상판 조각/유약은 정사영 2D 편집, 최종 유약은 기존과 동일하게 선택색 전체 적용; 개별 붓질 흔적은 최종 3D 재질에 저장되지 않음. Canvas 대체는 실제 입체가 아닌 투영 표현.
- M07은 설계 JSON만 변경, 미션 실행 엔진 및 학습 점수 미구현. 특별 제작은 선택 그룹 분리이며 별도 잠금 조건 없음.

## 변경된 원본 파일
- README_G01_PROTOTYPE.md
- data/g01/craft-event-contract.json
- docs/g01/test-model.mjs
- games/g01-pottery/game.js
- games/g01-pottery/index.html
- games/g01-pottery/modules/ceramic3d.js
- games/g01-pottery/modules/gallery.js
- games/g01-pottery/modules/model.js
- games/g01-pottery/modules/render.js
- games/g01-pottery/modules/shaping.js
