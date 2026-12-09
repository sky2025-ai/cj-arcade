# G04 V0.4 음향 통합
기존 프로젝트를 백업하고 assets, data, docs, games를 병합. games/g04-detective/index.html을 Live Server로 실행. 첫 클릭 이후 BGM 활성화. 음향 설정에서 BGM 25%, 효과음 60%, 훈음 80% 기본값 변경 가능. 설정은 별도 cj_g04_audio_v04 키에 저장. 조사 음악 반복, 완료 음악 1회. 두 MP3는 신규 합성 선율이며 실제 전통 악기 녹음 아님. 효과음 6종은 Web Audio 합성. 한국어 TTS는 기기 지원에 의존. 다른 게임 및 공통 모듈 변경 없음. Node 엔진/추리 및 모의 음향 테스트, MP3 디코딩 통과. 실제 브라우저 출력 및 모바일은 미검증.
