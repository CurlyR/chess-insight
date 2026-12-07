# Chess Insight v1.1.2 배포 확인 · 2026-12-07

소스 커밋: 3577aa4a71db7a1f427b277187b5811028056a77
배포: https://curlyr.github.io/chess-insight/
소스 ZIP: releases/chess-insight-source-v1.1.2.zip
ZIP SHA-256: e9a5f604fd68cd54dff00086411161aebd52e325e5ff4fbf020dfda5d7df70cf
ZIP 크기: 1316646 bytes

변경: 글꼴 기물을 직접 작성한 백흑 12종 SVG 이미지로 통일. 장식·정적 카드·복기·훈련·승진 선택에 적용. 복기 시작 시 이전 상대 수와 마지막 이동 칸을 표시하고 전체 대국을 처음/이전/다음/끝 및 기보 클릭으로 탐색한다. 현재 수·분석 대상·가상 수순을 구분하고 훈련에서는 기보를 숨긴다.

검사: npm test 전체 통과. 기존 계산·훈련·저장 회귀 및 드래그/우클릭/승진, 직전 상대 수, 전체 기보 선택과 끝 이동, 가상 수순에서 실제 경기 복귀, 훈련 정답 비노출, 12종 SVG 검사 포함. 실제 로컬 브라우저에서 SVG 로딩과 이전 버튼·기보 클릭을 확인했다. 로컬 서버의 SVG Content-Type도 수정했다.

별도 폴더 chess-insight-verify-v1.1.2에 ZIP을 풀어 npm ci 및 npm test 통과. 45개 소스 파일의 SOURCE-MANIFEST.json SHA-256 일치. dist는 빌드 변환 없이 배포한다. 커밋 고정 원본 및 실제 Pages에서 변경된 HTML/JS/CSS/SVG 20개 파일의 해시가 모두 일치했다.

Drive: 기존 ZIP·개발 안내 ID를 유지해 교체했으며 크기·SHA-256 일치 확인. 이 기록은 기존 ID 1vYPaIDhLJdKSNJK5St4pVrHcYWTEcv5A에 올리고 기존 인수인계 문서에 같은 소스 커밋·자료·검사 결과를 기록한다. 소스 ZIP에 개인정보·로컬 합성 미리보기·node_modules·자격 증명을 포함하지 않았다.

남은 범위: 일반 전략 AI 해설, 복수 수 연속 훈련, 컴퓨터와 끝내기, 서버 계정 동기화. 외부 Chess.com 링크의 로그인 상태별 특정 수 선택은 추가 확인 대상이다. 코치 번역 사용자 스크립트와 별개 사이트이며 번역 검수 집계는 변경하지 않았다.

추가 신고: 보드도 단일 SVG 배경 이미지로 교체. 8×8 및 4×4 배경을 직접 작성하고 CSS grid 행·열을 minmax(0,1fr)로 고정했다. 브라우저에서 작은 카드 여덟 행은 모두 32.25px, 조작 보드 여덟 행은 모두 47.5px로 동일했고 배경 SVG 로딩 확인. 전체 npm test 및 별도 ZIP 재현도 통과했다. 기물·강조·드래그·화살표는 별도 레이어로 유지한다.
