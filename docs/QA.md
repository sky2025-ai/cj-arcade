# V0.5 실제 검수
원본: g01_pottery_glazing_firing_v04.zip. 변경 index.html, style.css, game.js, modules/render.js, 신규 modules/gallery.js. 나머지 6개 모듈(model, shaping, patterns, inlay, glazing, save) 원본과 바이트 동일. ZIP에 G01 파일만 포함.

## Chromium 검사 (test-gallery.py, QA-browser-v05.txt)
로컬 HTTP 접속 시도 실패 후 새 페이지에 실제 HTML/CSS 및 ES modules(Blob)를 주입, 모의 localStorage 사용. 테스트 시작 상태: 재벌 완료 P06, 앞 공정 품질 및 상감 데이터 사전 입력, 기존 저장 작품 1개(score 90) 주입. 실제 UI로 감정 단계 진입, 5초 경과 후 점수 5개 표시, 마우스 좌우 회전, 확대 250%, 이동 드래그, 기본 보기, PNG 및 인증 카드 실제 다운로드, 작품 저장, 즐겨찾기/대표 지정, 필터/정렬, JSON 다운로드 및 데이터 구조 확인, 기존 작품 점수 보존, 390px 모바일 화면 가로 넘침 없음. 페이지 오류 0건. PNG 실제 파일 확인: 1024×1024 RGBA 모서리 alpha 0, 인증 카드 1080×1350 RGBA 모서리 alpha 255. 11~14 화면 및 sample PNG는 신규 결과. 01~10은 이전 버전 기록.

## 모델 및 문법
9개 JS 파일 문법 검사 통과. 기존 test-model.mjs 및 test-glazing.mjs 재실행 통과(6개 목표, 회전, 성형, 조각, 상감, 정리, 점수, 모의 저장, 유약 6종/붓 3종, 8/12초 소성 계산, 냉각 및 개봉). 테스트 로그 QA-model-v05.txt.

## 제한
실제 HTTP ES module 로딩 및 영속 localStorage 새로고침 복원은 미검증. 사용자 실기기 터치, 전체 9개 공정 연속 브라우저 회귀, 6기물 × 12문양 × 6유약 모든 조합, 자동 회전 및 등급 4종 각각의 브라우저 연출은 미검증. 기존 데이터 호환은 모의 저장 데이터와 모듈 비교 기준. G03/G06 파일은 변경하지 않았으나 실제 재실행은 안 함. V0.5는 Canvas 2.5D(앞면 문양 투영 및 뒷면 가림), 실제 3D 메시 아님. 인증 카드에는 선택 문양명(한자 포함 여부는 원본 문양명에 따름), 유약, 점수, 날짜, 닉네임 표시. 점수 항목 순차 표시, 숫자 카운트업은 미구현. JSON 내보내기만 지원. 작품 수집 현황은 현재 저장 작품 기준(삭제 시 감소). 기존 V0.4 가마 경첩 애니메이션 미구현 상태 유지. 신규 이미지 및 BGM 제작 없음.
