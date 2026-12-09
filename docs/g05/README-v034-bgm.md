# G05 V0.3.4 배경음악 통합
기존 프로젝트에 assets, data, docs, games 폴더를 병합하고 games/g05-jump/index.html을 Live Server로 실행합니다. 루트 index.html 및 공통 JS는 변경하지 않습니다.

- 메뉴 40초, 플레이 60초, 완료 6초의 오리지널 오음음계 기반 합성 MP3. 실제 국악기 녹음은 아닙니다. 생성 소스 generate-bgm.py 포함(재생에 Python 불필요).
- 첫 클릭/키 입력으로 음악 활성화. 탐험 시작 또는 이동 시 플레이 음악. 완료 시 1회 재생. 일시정지, 창 비활성화, 게임 오버 시 정지. 음소거 및 음량 조절은 기존 설정에 저장. 기본 BGM 25%.
- 기존 효과음 10종 및 TTS 유지. BGM과 SFX 음량 별도. 완료 음악과 성공 효과음이 함께 재생됨.
- tests/bgm.test.mjs 모의 Audio 테스트, engine/maps/progress/audio 테스트 실행 통과. MP3 디코딩 검사 완료. 실제 브라우저 청취, 모바일, 공통 저장 모듈 재검수는 미실시. MP3 반복 연결부에 짧은 간격이 생길 수 있음.
