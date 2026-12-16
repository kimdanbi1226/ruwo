# S11 — 한중 양방향 추론 실험 기반 (부분 완료)
S10 배포 성공 확인. M2M100 후보 유지. OPUS-MT 영어 경유 모델은 기본안 제외. 개발 실행 환경에서 huggingface.co DNS 조회 실패로 모델 다운로드/실제 추론 미검증. 공개 메인 UI 변경 없음.
Worker translate 메시지와 ko/zh 언어 코드 매핑, request ID, 결과/오류 처리, 동시 실행 제한, 취소 및 시간 초과 추가. 200 Unicode 코드 포인트 실험 입력 제한 및 max_new_tokens 512는 임시값으로, 실제 토큰 길이/출력 잘림 검증 후 변경. 간체 보장 미검증. 입력 문장은 worker 메시지로 전달하며 외부 전송 여부는 실제 런타임 네트워크 검증 필요.
Mock 테스트는 모델 성능 증거가 아님. 공개 연결 전 실제 브라우저 모델 로딩, 양방향 추론, 라이선스, 네트워크 확인, 동의 UI 및 결과 복사 검증 필수. 유료 fallback 금지.
실행: node --test tests/*.test.mjs
참고: https://huggingface.co/Xenova/m2m100_418M
