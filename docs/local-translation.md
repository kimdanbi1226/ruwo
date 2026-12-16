# S11 — 한중 양방향 추론 실험 기반 (부분 완료)
S10 배포 성공 확인. M2M100 후보 유지. OPUS-MT 영어 경유 모델은 기본안 제외. 개발 실행 환경에서 huggingface.co DNS 조회 실패로 모델 다운로드/실제 추론 미검증. 공개 메인 UI 변경 없음.
Worker translate 메시지와 ko/zh 언어 코드 매핑, request ID, 결과/오류 처리, 동시 실행 제한, 취소 및 시간 초과 추가. 200 Unicode 코드 포인트 실험 입력 제한 및 max_new_tokens 512는 임시값으로, 실제 토큰 길이/출력 잘림 검증 후 변경. 간체 보장 미검증. 입력 문장은 worker 메시지로 전달하며 외부 전송 여부는 실제 런타임 네트워크 검증 필요.
Mock 테스트는 모델 성능 증거가 아님. 공개 연결 전 실제 브라우저 모델 로딩, 양방향 추론, 라이선스, 네트워크 확인, 동의 UI 및 결과 복사 검증 필수. 유료 fallback 금지.
실행: node --test tests/*.test.mjs
참고: https://huggingface.co/Xenova/m2m100_418M

## S11 보완 검증 (2026-12-16)
Node v22.16.0: node --test tests/*.test.mjs, 12 pass / 0 fail / 0 skip. 로컬 실행에 사용한 6개 파일의 git blob SHA가 원격 커밋 0cb2945의 SHA와 모두 일치함. 실제 모델 추론이 아닌 mock/state 단위 테스트임. S11 부분 배포 성공 확인. 실행 환경 curl huggingface.co DNS 실패(code 6), GitHub 직접 연결도 DNS 실패; 사용자의 브라우저 또는 GitHub Actions 러너에서의 접근 가능 여부는 별도 확인 필요. 공개 메인 화면은 비활성화 유지. 다음: 별도 실험 페이지에서 명시적 다운로드 동의 후 고정 모델을 검증하거나 네트워크 접근 가능한 검증 환경에서 실제 추론 수행. 사용자 비용/결제 금지. 경량 모델 추가 검토는 아직 미완료.
