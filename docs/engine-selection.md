# S09 — 번역 엔진/API 비교 및 조건부 선정안 (2026-12-16)
상태: 공식 문서 기반 비교 완료. 추천 후보이며 사용자 승인·실제 성능 검증·결제·가입·연동 미실시.

## 후보 및 비용
- Papago: 한중 텍스트 번역, 용어집/치환 등. 높임말 옵션은 지원 언어 방향 확인 필요. 공식 요금 예시 월 50만 자 2만원, 상세 요금·무료 범위 재확인 필요. https://api.ncloud-docs.com/docs/ai-naver-papagonmt-translation ; https://www.ncloud.com/charge/price/ko
- Google Cloud NMT: 월 50만 자 상당 $10 크레딧, 초과 일반 요율 $20/100만 자. 로마자 변환 지원 범위 별도 검증. https://cloud.google.com/products/translate/pricing ; https://docs.cloud.google.com/translate/docs/languages
- Baidu: 기계 번역 개인 인증 월 100만 자, 초과 49 CNY/100만 자(공식 검색 결과 기준); 국내 가입·결제·약관 및 실제 적용 요금 미확인. https://api.fanyi.baidu.com/product/132
- DeepL: Developer 신규 무료 총 100만 자(갱신되지 않음), 기존 월 50만 자 API Free 신규 가입 불가. https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-plans
- OpenAI Responses API: Structured Outputs로 번역/핵심 표현/병음 등을 분리 가능하나 의미 및 발음 정확성 보장 아님. GPT-6.1 Terra standard short-context 입력 $1, 출력 $5/100만 토큰; GPT-6 Luna $0.10/$0.50, GPT-6.2 Sol $2/$10. GPT-5 mini는 공식 문서상 종료 상태로 제외. https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true&site_locale=en ; https://developers.openai.com/api/docs/models/gpt-6.1-terra ; https://developers.openai.com/api/docs/guides/structured-outputs

## 추천 선정안
생성형 AI 단독을 우선 검증, GPT-6.1 Terra를 1차 후보로 하고 Luna(비용), Sol(품질 비교), Google NMT(기계번역 비교 기준)를 검토한다. 실제 비교 결과 전 우위 단정 금지. 하이브리드는 성능 향상 입증 및 이용약관 확인 후에만 고려. 모델명/엔진은 서버 설정으로 교체 가능하게 한다.
예시 비용: 1회 입력 500토큰(지시 포함), 출력 300토큰(부가 표현 포함) 가정, Terra $0.002/회, Luna $0.0002/회, Sol $0.004/회. 1000회 각각 $2/$0.2/$4. 실제 토큰 수, reasoning 토큰, 재요청, 세금, 환율, 서버 비용에 따라 달라짐. 보장 가격 아님.

## 구조 및 안전
GitHub Pages는 정적 프런트엔드/비상업 포트폴리오 데모로 유지. 상업 SaaS 호스팅은 Pages 약관 제한에 따라 별도 호스팅 검토. https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
서버 후보 Cloudflare Workers Free: 일 10만 요청 한도(번역 API 비용 별도). Secrets에 키 보관. https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/configuration/secrets/
브라우저→서버→공급자 API. 서버에서 인증/남용 방지, 사용자별 및 전체 예산 한도, 입력/출력 길이 제한, 타임아웃, 오류 정규화, 응답 스키마 검증. CORS만으로 보안 확보 불가. 분산 rate limit은 근사값이므로 엄격한 전역 예산 제어 별도 필요. https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
원문은 사용자 데이터로 취급하여 명령으로 실행하지 않음. HTML 삽입 금지, 텍스트로 출력. 비밀 키 저장소/브라우저/로그 금지. 데이터 외부 처리 사전 안내, 원문 로그/저장 기본 금지. 공급자 데이터 보존 조건은 별도 고지 및 확인. https://developers.openai.com/api/docs/guides/your-data ; https://developers.openai.com/api/docs/guides/api-keys
API·호스팅 가입/결제/연결 및 공개 유료 엔드포인트 활성화는 승인 전 금지. S10에서는 로컬 계약/보안 구조만 준비 가능.

## 응답 계약 후보
translatedText 필수; pinyin nullable, keyExpressions 배열(중국어 표현, 병음, 문맥상 한국어 뜻, 선택적 품사/분야/주의점), alternatives 배열, warnings 배열. 한자 기본, 병음 선택 표시. 미지원/실패 부가 기능은 기본 번역과 분리. 핵심 표현은 실제 중국어 원문/결과에 근거. 스키마 일치는 언어 품질 보장이 아님.
## 평가 계획
초기 비교용 60문장 제안: 양방향 각 30, 일상/고객응대/업무메신저/비즈니스/무역 각 방향 6문장. 의미, 자연스러움, 문맥, 용어, 수치/명칭, 누락/추가를 블라인드 평가; 중대한 의미 왜곡 별도 기록. 병음 성조/다음자 및 표현 대응 평가, 지연·토큰·비용 실측. 독립 확대 검증은 S13. 표본 수는 초기 비교용이며 전체 정확도를 의미하지 않는다. 실제 API 호출 및 가입 조건/상업 약관 전수 확인은 미실시.
