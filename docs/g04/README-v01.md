# G04 다산 암행어사 사건수첩 V0.1

8개 단원, 전담 한자 32자, 창작 사건 8개, 단서 32개. 실제 역사 재현이 아닌 교육용 허구. 기존 g04.json 원본의 검토대기 상태 유지. 화면은 HTML/CSS, 신규 이미지·음원 없음.

## 설치
기존 프로젝트 백업 후 ZIP의 games, data, docs를 프로젝트 루트에 병합. VS Code Live Server 또는 루트에서 `python -m http.server 8000` 실행 후 `http://localhost:8000/games/g04-detective/index.html` 접속. file:// 실행 미지원. 메인 화면에서 연결하려면 루트 index.html의 GAME_READY에서 G04만 true로 변경. 공통 모듈 및 다른 게임은 패키지에 포함하지 않음. 공통 storage.js가 없으면 사건별 LocalStorage 기록만 사용.

## 조작 및 점수
사건 자유 선택 → 단서 4개 조사 및 한자 매칭 → 최종 판단 → 결과·복습. 시간 제한 없음. 각 단계 첫 정답 200점, 오답 이후 50점씩 감점하여 최소 50점. 최대 1000점. 완료 시 공통 recordResult('G04', score, {completed:true, sessionId}) 호출. 900점 이상 지혜로운 암행어사 배지. 사건별 최고점은 별도 키 cj_g04_cases_v01에 저장. 공통 완료는 사건 하나 해결 시 기록.

## 검수
`node games/g04-detective/tests/engine.test.mjs` 통과: 8개 사건, 32개 고유 한자, 첫 정답 1000점, 재시도 점수, 중복 득점 및 최종 판단 잠금. `node --check games/g04-detective/game.js` 통과. 실제 브라우저 화면, 터치, 공통 저장 영구 연동, 학생 사용성은 미검증. 교재 훈음·어휘와 창작 사건의 교육적 정확성은 교사 검토 필요. 현재 사건 구조는 공통 카드형이며 차별화된 조사 방식은 추후 추가.
