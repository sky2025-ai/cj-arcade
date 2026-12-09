# G04 V0.5 학습 및 기록 검수
기존 프로젝트 백업 후 assets, data, docs, games 병합. Live Server로 games/g04-detective/index.html 실행. 루트 GAME_READY의 G04만 true로 설정. 공통 모듈은 포함하지 않으며 변경하지 않는다.
- C02 신뢰 단서, C04 물자 지원, C05 출석부 이동 기록, C07 연기 결론 명확화.
- 사건 시작마다 한자와 최종 판단 선택지 순서를 섞고, 분석/판단 패널 내부에 피드백 표시.
- 원본 32자 DB와 사건별 복제 데이터 일치 확인. 교재 원문 및 사전 대조는 미실시, 기존 검토대기 유지.
- 엔진, 추리, 음향 모의 테스트 및 실제 원본 공통 모듈을 복사한 Node 환경에서 기록 테스트 통과. 실제 브라우저/모바일/영구 저장/학생 난이도 미검증.
- 테스트: games/g04-detective에서 node tests/engine.test.mjs, node tests/deductions.test.mjs, node tests/audio.test.mjs. records.test.mjs는 공통 storage.js를 ES 모듈로 읽을 수 있는 절대 경로를 인수로 전달한다(원본 scoring.js도 ES 모듈로 읽혀야 함).
