# G05 V0.3.3 음향 업데이트
V0.3.2 전체 패키지 기반. 기존 프로젝트 루트에 압축 내용 병합 후 games/g05-jump/index.html을 Live Server로 실행. 다른 게임 및 공통 파일은 수정하지 않음. 
- Web Audio API 원본 합성 효과음 10종, 첫 사용자 조작 이후 활성화. 음향 설정에서 효과음 65%, 훈음 80%, 음소거 및 초기화 조절. 설정은 cj-g05-audio-v1 키에 저장.
- 스테이지별 첫 한자 수집 시 한국어 TTS. 한국어 음성이 없으면 건너뛰며 화면 학습 피드백 유지.
- 배경음악 미포함. 다음 단계에서 메뉴/플레이 BGM 및 완료 음악 적용 예정.
- engine.js는 기존 점프 이벤트에 jumps 속성만 추가. 물리/학습/점수 규칙 변경 없음.
- 검증: node games/g05-jump/tests/audio.test.mjs (모의 AudioContext/TTS/저장소), engine.test.mjs, maps.test.mjs, progress.test.mjs. 실제 브라우저 음향 출력 및 모바일 검수 미완료.
