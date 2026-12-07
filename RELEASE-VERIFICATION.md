# Chess Insight v1.1.0 배포 확인 · 2026-12-07

소스 커밋: cdc42ddea87d7efa5d16a59fbb674c93c2199576
배포: https://curlyr.github.io/chess-insight/
소스 ZIP: releases/chess-insight-source-v1.1.0.zip
ZIP SHA-256: 62e7fe6c55337e6421d41557e99f129799011f92a5750951e722a45b02969c7c
ZIP 크기: 1307565 bytes

검사: npm test 전체 통과. 기존 계산 회귀, 훈련 카드 DOM, 저장·가져오기·대안 정답·오답·복습일·표본 경계 검사. 보드 조작은 pointerdown 합법 수, 드래그, 오른쪽 드래그 미리보기, 색상키, 왼쪽 클릭 해제, 반전, 승진 선택을 재현했다.

소스 ZIP을 별도 폴더 chess-insight-verify-v1.1.0-final에 풀어 npm ci 및 npm test 통과. 모든 압축 해제 파일의 SOURCE-MANIFEST SHA-256 일치. 이 사이트는 빌드 변환 없이 dist를 배포한다. 커밋 고정 URL과 실제 Pages의 변경된 JS/CSS/HTML 7개 파일이 ZIP의 해시와 일치했다.

브라우저: 합성 기보에서 실제 Stockfish WASM으로 답안 평가 및 반박/추천 수순을 확인. 데스크톱과 모바일 너비 배치 확인. Chess.com 분석 보드에서 실제 기물 선택·이동·잡기 힌트·우클릭 강조를 비교했다. 공식 이동/합법 수/화살표 안내는 README에 링크했다.

Drive: 기존 ZIP ID 1MQH9WIKevhAtfnKGgM3n23FjqL3ATz78와 개발 안내 ID 11evD3CWz8Xf9TfiXs1q-O9mA5KO-lAAX 유지. 업로드 후 크기·SHA-256 readback 일치. 이 검사 기록도 기존 ID 1vYPaIDhLJdKSNJK5St4pVrHcYWTEcv5A에 갱신한다. 인수인계 문서에 최신 소스·검사·남은 작업을 추가한다.

남은 범위: 완전한 전략 AI 해설, 복수 수 연속 훈련, 컴퓨터와 끝내기, 서버 계정 동기화. Chess.com 외부 링크의 로그인 상태별 수 선택은 별도 확인 대상이다. 현재 한 수 훈련, 브라우저 저장/백업, 설명 가능한 실제 수순 중심으로 제공한다.
