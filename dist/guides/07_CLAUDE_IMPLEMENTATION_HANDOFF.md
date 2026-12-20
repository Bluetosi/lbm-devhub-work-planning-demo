# 사내 Claude 구현 인계 프롬프트

아래 내용을 복사하고 이 문서 묶음을 함께 제공한다. 샘플 화면을 복제하는 것보다 업무 계약 준수를 우선한다.

## 시작 프롬프트
당신은 사내 LBM 개발자 허브 구현 담당자다. 00~09 문서를 읽고 현재 저장소·AGENTS.md·사용 가능한 Python/Node 버전·사내 레지스트리·SSO·CI·Claude API·문서 암호화 제약을 조사하라. 조사하지 못한 사실을 가능하다고 가정하지 말라. 개인 계정이나 외부망 서비스를 대안으로 도입하지 말라.

기본 제안은 React+Vite/TypeScript + FastAPI/Python + PostgreSQL + 기존 승인 파일 저장소다. Python 운영 인력만 있다면 Django 구성을 대안으로 비교하라. 기존 조직 표준이 있으면 이를 우선하되 데이터/API·gate 규칙을 보존하라. 기술 선택은 ADR로 짧게 기록하라.

먼저 M0를 수행하여 CURRENT_ENVIRONMENT.md, DESIGN_PLAN.md, IMPLEMENTATION_HANDOFF.md를 작성하라. 계획에는 데이터 관계, 상태 전환, 권한, API, 오류/재시도, 테스트와 배포 방식, 미확정 사항을 포함하라. 고성능 모델은 구조와 실패 경로 검토에 사용하되 실제 사용 가능한 모델명을 확인하라.

이후 M1부터 작게 구현하라. 구현마다 변경 범위, 검증 방법, 결과, 다음 작업을 기록하라. 테스트에 필요한 fixture는 합성 데이터로 구성하라. Perforce Shelve/Review/Submit과 현장 배포는 사람의 기존 절차를 유지하라. 자동화는 결과 수집부터 시작하라. 기존 프로젝트 소스나 test_vectors를 임의 재배치하지 말라.

## M1 구현 요청
프로젝트·범위·개발 건·문서 버전·FR·설계 기준본과 TraceLink를 구현하라. 목록 필터와 상세, 역할 검사, 감사, optimistic concurrency를 포함하라. DB migration과 합성 seed를 제공하라. 다음 단계 AI 연결 없이도 동작해야 한다.

## M2 구현 요청
pytest JUnit XML+manifest 수집과 idempotency를 구현하라. 동일 실행 중복/변조, skip/error, stale source, 불완전 업로드를 검증하라. UI 색상이 아닌 서버 readiness 결과를 사용하라. 설계 패키지 내보내기/결과 가져오기에 기준본 해시 검사를 구현하라.

## 검토 프롬프트
현재 구현을 문서와 비교하여 요구사항별 implemented/partial/missing을 근거 파일과 함께 보고하라. 특히 다른 버전 지식 혼용, dirty source 누락, old test의 재사용, 권한 필터 우회, approval 시점 경쟁 상태, 미연결 adapter의 가짜 성공을 확인하라. 발견한 핵심 결함을 수정한 뒤 해당 위험을 재현하는 테스트로 검증하라.

## 작업 종료 보고 형식
완료된 요구사항 / 변경 파일 / 수행한 검증과 실제 결과 / 남은 제한 / 실행·복구 방법 / 다음 작업. 실행하지 않은 테스트를 통과로 쓰지 말라. 외부 샘플에서 동작한 UX를 실제 사내 서버 연동 완료라고 표현하지 말라.
