# G05 V0.3.2 기록 연동
기존 프로젝트 백업 후 ZIP의 assets, data, docs, games를 루트에 병합한다. 기존 js/storage.js 및 js/scoring.js는 변경하지 않는다.
루트 index.html의 GAME_READY 객체에서 G05:false만 G05:true로 바꾼다. 다른 게임의 값 및 ZEP_URL은 보존한다. 이미 true면 수정하지 않는다. G05 버튼 경로 games/g05-jump/index.html 확인. 원본 메인 화면 전체 교체 금지.
Live Server로 루트 index.html 실행. G05 완료 후 공통 기록 저장 완료와 별점 및 900점 이상 한자 모험왕을 확인한다. 메인으로 돌아가 최고 점수 및 완료/배지 합계를 확인한다. 메인 원본은 개별 별점을 표시하지 않으며 배지 합계만 표시한다.
자동 테스트: 엔진 15개, 7개 맵 자동 완주 1000점, 자체 저장, 실제 원본 공통 모듈을 모의 localStorage에 연결해 점수/별점/배지/중복/최고점/타 게임 보존/저장 실패 확인. 공통 모듈 테스트는 기존 프로젝트 루트에서 실행: node --experimental-default-type=module games/g05-jump/tests/common.test.mjs (Node 22). 실제 브라우저 HTTP 접근이 ERR_BLOCKED_BY_ADMINISTRATOR로 차단되어 화면 및 모바일 실기기, 실제 영구 저장은 미검증. 신규 이미지 없음.
