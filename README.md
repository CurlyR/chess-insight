# 체스 인사이트

체스닷컴 아이디로 최근 완료 대국을 가져와 브라우저의 Stockfish 19 Lite로 분석하는 한국어 사이트. 기본 아이디는 `curlymeister`입니다.

## 실행

배포 주소: https://curlyr.github.io/chess-insight/

GitHub `main` 브랜치에 push하면 Actions에서 분석 계산 검증 후 `dist`를 GitHub Pages에 배포합니다. 퍼즐 훈련은 리체스의 주제별 링크로 연결하며, 체스닷컴 일반 퍼즐 링크는 제공하지 않습니다. 엔드게임 연습 링크는 유지합니다.

Node.js에서 `node server.cjs`, 접속 주소 `http://127.0.0.1:4173`.
정적 배포 디렉터리는 `dist`이며 빌드·API 키·서버 DB가 필요하지 않습니다.

## 제공 기능

- 래피드·블리츠·불릿, 최근 10/20/50게임, 깊이 8/12/16 선택
- Stockfish MultiPV 2, 포지션당 최대 3초, 진행 표시·취소·완료된 게임까지 표시
- 승패·색상·오프닝 성적, 단계별 평가 손실과 큰 실수
- 16개 상황별 표본·자기 평균 비교, 강약점과 구체적인 훈련 카드
- 우세 전환·열세 회복, 전술 후보·방어 최선 수 일치, 시계와 증가 시간 반영
- 패배 패턴·경기 흐름 차트, 큰 실수 보드와 최선 수 펼치기
- 다크/라이트 테마, 시스템 테마 초기 적용과 선택 저장, 인쇄

## 분석 범위

같은 레이팅 유저의 비교 데이터는 보유하지 않아 백분위를 제공하지 않습니다. 체스닷컴 공식 정확도나 참고 사이트의 알고리즘을 재현한 것이 아닙니다. 전술 후보와 반복 패턴은 공개된 기보와 엔진 평가를 이용한 휴리스틱이며 정확한 정의는 사이트의 계산 방법에 표시합니다. 엔진 탐색 깊이는 시간 제한에 따라 낮아질 수 있습니다. API는 순차 호출하고 최대 최근 24개 월별 아카이브를 조회합니다.

## 검증

`node test.mjs`로 백흑 평가 부호, 결과·메이트 처리, PGN, 시계 증가 시간, 전술 문맥, 최소 표본 및 우세/열세 집계를 검증합니다. 브라우저에서는 실제 공개 대국을 불러와 Web Worker/WASM 동작과 리포트를 확인합니다.

## 외부 라이브러리

- chess.js 1.4.0 · BSD-2-Clause · `dist/vendor/Chessjs-LICENSE.txt`
- stockfish npm 19.0.1의 미수정 lite-single JS/WASM · GPL-3.0 · `dist/vendor/Stockfish-LICENSE.txt`
- 대응 소스: https://github.com/nmrugg/stockfish.js/tree/v19.0.1
- 공개 대국 API: https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it

Chess.com과 제휴하지 않은 독립 도구입니다. 사용자의 비밀번호를 요청하지 않습니다.
