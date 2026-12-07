# Chess Insight v1.0.1 배포 확인 · 2026-12-07

소스 커밋: cb25f1b7c59c814512352dfd78fc18a271f48f75
사이트: https://curlyr.github.io/chess-insight/
소스 ZIP: releases/chess-insight-source-v1.0.1.zip
ZIP SHA-256: a364c9a0a7ffb0ce334c63fcc5771ea71adef24345a225392760ec9eeb995df8
ZIP 크기: 1286316 bytes

기존 회귀 검사 및 훈련 보드 재현 검사 통과. 별도 폴더에서 ZIP 해제, npm ci, npm test 검증. 별도 빌드가 없는 정적 사이트이며 dist가 배포 입력입니다. 커밋 고정 원본과 실제 Pages의 app.js/details-ui.js/position-ui.js/links.css SHA-256 일치. ZIP은 Git의 LF 바이트로 보관하여 Windows 줄바꿈 변환과 분리합니다.

남은 확인: Chess.com 외부 화면에서 로그인 상태별 특정 수 자동 선택. 보드에는 수 번호와 둔 수를 함께 표시합니다.
