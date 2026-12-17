# RUWO · 루워

Korean–Chinese AI translation platform. Be yourself in any language.

어떤 언어로도 나답게.

## 개발 상태
S11 부분: 양방향 추론 실험 코드 및 mock 테스트 추가 (docs/local-translation.md). 메인 화면 미연결, 별도 엔진 검증실 lab/index.html 추가. M2M100 사용자 실행 확인, 품질 미달 사례 기록. 세 방식 단일 사례 비교 확인, 60개 일괄 평가 도구 추가. 실제 일괄 결과 대기. S07 로컬 인터랙션 유지. 번역·복사 버튼은 비활성화. 메뉴·세부 기능 미확정. 실제 번역 기능 미구현.

## 기술 및 구조
HTML, CSS, Vanilla JavaScript 기반 MPA. 빌드 도구 없음. 실험용 엔진 모듈만 버전 고정 외부 라이브러리를 지연 로딩하며 공개 UI에는 미연결.

- index.html: 메인 진입점
- assets/: 승인된 브랜드 자산
- css/: 공통 및 페이지별 스타일
- js/: 공통 및 기능별 스크립트, 번역 엔진 어댑터
- components/: 공통 HTML 조각 (정적 대체 마크업과 동기화)
- js/common/site-shell.js: 공통 조각 로더 및 사이트 기준 URL 처리
- data/: 언어 설정 및 테스트 데이터
- tests/: 검증 자료
- docs/: 브랜드 및 개발 기준

## 실행
프로젝트 상위 폴더에서 `python3 -m http.server 8000` 실행 후 `http://localhost:8000/ruwo/` 접속 (폴더명이 ruwo인 경우).
GitHub Pages 예정 주소: https://kimdanbi1226.github.io/ruwo/
배포 설정 및 실제 접속 검증은 별도 진행.

## 로컬 상태 테스트
Node.js 환경에서 `node --test tests/translation-state.test.mjs` 실행. 사이트 자체에는 Node.js 런타임이 필요하지 않음.

## 개발 원칙
- 하위 경로 /ruwo/를 고려하여 상대 경로 및 모듈 기준 URL 사용.
- 확정된 브랜드 자산 유지. 미확정 메뉴, 디자인 및 기능 임의 추가 금지.
- API 선정 및 연동 전 실제 번역 제공을 주장하지 않음.
- 공개 저장소에 API 키, 인증 정보, 개인정보를 포함하지 않음.
- 번역 품질은 의미 보존, 정확성, 자연스러움, 문맥, 말투, 용어, 숫자·단위·고유명사, 추가·누락 기준으로 검증.
- 단계별 변경 범위, 커밋, 검증 결과 및 제한 사항 기록.
