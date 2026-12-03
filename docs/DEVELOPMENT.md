# G03 개발 명세 (V3.0)
초등 3~6학년 대상 한자 학습·찻집 타이쿤. 6개 단원 24자 및 제조용 재료 4종, 10개 순차 미션, 6개 가상 차 레시피, 손님 6명, 운영 캐릭터 3명, 장식품 12종.

## 시스템
- 한자 그림 매칭 및 재료 선택 → 제조 순서 검증 → 손님 대접 → 점수·엽전 → 상점/성장.
- 미션 첫 시도 100점, 두 번째 70점, 이후 30점. 총 1000점. 레벨 기준 0/3/6/10개 미션. 주전자 업그레이드 0/3/6개.
- 완벽 수행 기준 미션 엽전 합계 620, 장식품 1290, 자유 주문 100엽전(학습 점수 변화 없음).
- 보물 찻주전자: 미션 10개 완료. 명인 배지: 10개 완료 및 900점 이상. 개봉은 보상 공개이며 추가 지급 아님. 일반 동작/음향 설정에서는 5초 개봉 연출, 동작·음향 모두 비활성화 시 대기 생략.
- 저장 키: cheongjagol_g03_tycoon_v1 (진행), cheongjagol_g03_sfx_v1 (음량), cheongjagol_arcade_v1 (공통 기록). 거래 ID 중복 차단. finalRewardSeen으로 개봉 확인 여부 관리.
- 음원: 8개 MP3 + 합성음, 기본 전체·SFX 각 90%, 끓이기 종료 300ms 페이드, 동일 일회성 효과음 재시작 억제, BGM 없음.

## 소스 지도
- games/g03-tea-shop/index.html, style.css, game.js, g03-audio.js: 전용 화면과 로직.
- data/g03/{ingredients,recipes,customers,orders,decorations}.json: 학습·운영 데이터.
- data/g03/audio-manifest.json: 8종 음원 설정. asset-manifest.json: 91종 이미지 ID와 경로.
- js/{data-loader,scoring,storage,effects,rewards,audio}.js: 공유 모듈. G06는 별도 파일 유지.

## 통합 원칙
V1 통합 ZIP → V2 패치(특히 orders.json) → V2.5 누적 패치 → 기존 G06 파일. V3.0은 기능 재작성 대신 배포 통합에 집중. G03 표시와 모듈 캐시 버전 변경, 루트 G06 활성화 외 핵심 로직 보존.
