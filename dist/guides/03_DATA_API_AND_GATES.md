# 데이터 모델·API·검증 판정 계약

이 문서는 구현 계약 초안이다. 키 이름과 상태 enum은 구현 전에 고정하고 마이그레이션을 관리한다.

## 엔티티
| 엔티티 | 필수 필드·관계 |
|---|---|
| Project / ReleaseScope | id, project_id, release, customer, radio_mode |
| Change | id, scope_id, title, owner_id, state, revision |
| DocumentVersion | id, document_id, sha256, source_revision, extraction_status, storage_key, visibility |
| Requirement | stable_id, document_version_id, external_fr_id, source_locator, text, review_state |
| DesignBaseline | id, change_id, document_version_id, approved_by, approved_at |
| TraceLink | from_type/id, to_type/id, relation, provenance |
| SourceSnapshot | vcs, depot_or_repo, branch_or_stream, submitted_cl_or_commit, workspace_manifest_hash, dirty |
| TestRun | id, source_snapshot_id, suite_revision, vectors_hash, config_hash, environment_id, start/end, status |
| TestCaseResult | run_id, case_id, scenario_id, outcome, duration, log_ref |
| Build | id, source_snapshot_id, artifact_sha256, image_digest, toolchain_ref |
| EnvironmentCheck | environment_id, build_id, config_hash, observed_at, expires_at, outcomes |
| Deployment | build_id, environment_id, config_hash, stage, status, actor, timestamps |
| Issue | scope_id, observed_build_id, facts, hypotheses, confirmed_cause, evidence_refs |
| Propagation | issue_id, target_scope_id, assessment, source_snapshot_id, fix_ref, verification_refs |
| KnowledgeEntry | source_version_id, approval_state, scope, visibility, superseded_by |
| Job / AuditEvent | job_type, state, retry_count / actor, action, target, before_after, timestamp |

FR 번호는 문서 개정에서 바뀔 수 있다. stable_id와 원문 FR 번호를 분리하고 번호 변경을 별칭 이력으로 기록한다. 검색·AI 문맥의 권한 필터는 서버에서 적용한다.

## API 초안
| Method / 경로 | 입력 | 결과·주의 |
|---|---|---|
| POST /api/v1/changes | scope_id,title | 201 + id |
| PATCH /api/v1/changes/{id} | revision,fields | 충돌은 409 |
| POST /api/v1/documents | multipart + scope | 202 + job_id; 크기·형식 검증 |
| POST /api/v1/design-packages | change_id,baseline_ids | 자료 묶음과 prompt, manifest |
| POST /api/v1/design-results | package_id,result | 버전 일치 검증 후 draft 저장 |
| POST /api/v1/test-runs | manifest + report_ref | Idempotency-Key 필요 |
| GET /api/v1/changes/{id}/readiness | 대상 build_id | 충족/미충족 이유 목록 |
| POST /api/v1/server-checks | environment_id,check_profile | 등록된 점검만 허용 |
| POST /api/v1/releases/{id}/promotions | build_id,expected_revision | 서버에서 gate 재계산 |
| POST /api/v1/issues/{id}/analysis | evidence_refs | AI 연결 시 202 + job_id |
| PUT /api/v1/issues/{id}/propagation/{scope} | assessment,evidence,revision | 감사 기록 |
| GET /api/v1/jobs/{id} | 없음 | pending/running/succeeded/failed/cancelled |

인증은 서버 세션 또는 사내 표준 토큰을 사용한다. 브라우저에 LLM 키나 SSH 키를 전달하지 않는다. 날짜는 저장 시 UTC, 화면은 사용자 시간대. 오류는 code/message/request_id/details 구조를 사용하고 비밀값을 로그에 기록하지 않는다.

## 테스트 수집 manifest 예
```json
{
  "schema_version": "1.0",
  "run_id": "demo-run-101",
  "change_id": "DEMO-142",
  "scope_id": "demo-26b-a",
  "source_snapshot_id": "demo-snapshot-8",
  "suite": "BT",
  "suite_revision": "fixture-rev-3",
  "vectors_sha256": "<64 hex characters>",
  "config_sha256": "<64 hex characters>",
  "environment_id": "demo-wsl",
  "report_format": "junit_xml",
  "report_sha256": "<64 hex characters>",
  "started_at": "2026-12-05T00:00:00Z",
  "finished_at": "2026-12-05T00:15:00Z"
}
```
예시 ID와 해시는 실제 값이 아니다. 구현 시 해시 자리표시자를 실제 값으로 대체한다.

## 수집과 판정 규칙
동일 run_id/동일 payload는 같은 결과를 반환한다. 동일 run_id/다른 payload는 409. 원본 보고서는 보존하고 파서 버전을 기록한다. XML 외부 엔티티와 DTD를 차단하고 크기·압축 해제 한도를 둔다. 사용자 제출 집계 숫자보다 파싱한 testcase 결과를 기준으로 합계를 검증한다.

readiness는 화면 색상으로 결정하지 않는다. 서버에서 현재 기준본, 소스, 빌드 해시, 필수 시나리오, 환경·설정 일치를 계산한다. 최신 실행이라는 이유만으로 이전 실패를 숨기지 않으며 재실행 관계를 기록한다. 승인과 승격 사이 변경을 막기 위해 트랜잭션과 expected_revision을 사용한다.

## 실패 설계
업로드 완료/DB 기록 사이 실패는 임시 업로드 상태와 정리 작업으로 복구한다. 외부 job 재시도는 멱등 키를 사용한다. 오래된 서버 상태는 unknown/stale로 표시한다. 작업 취소는 안전한 지점에서 수행하고 결과를 성공으로 바꾸지 않는다. 백업 복구는 DB와 파일 버전의 연결 일관성을 함께 검증한다.


## 사내 적용 예: 동일 BT 케이스를 환경별로 확인
합성 케이스 `BT-boundary-03`의 로컬/CI 실행(`demo-run-ci-101`)과 설치된 대상 서버 실행(`demo-run-target-201`)을 같은 케이스 ID로 조회하되 별도 기록으로 유지한다. 실행마다 환경 ID, 소스/설계 기준, 테스트 정의·벡터 버전, 실행한 빌드와 설정, 결과 및 시각을 기록한다. 실행하지 않으면 결과 없음으로 두며, 설치 정상이나 CI 통과로 대상 서버 결과를 채우지 않는다. 대상 빌드·설정이 바뀌면 기존 결과는 보존하고 현재 기준에는 사용할 수 없다고 표시한다. 같은 케이스 ID라도 서로 다른 테스트 정의/벡터 버전이면 동등 비교로 취급하지 않는다.

완료 확인: ① CI 통과 + 대상 미실행 → 대상 결과 없음 ② CI 통과 + 대상 실패 → 두 결과 그대로 표시 ③ 대상 통과 뒤 설치 빌드나 설정 변경 → 과거 통과 보존, 현재 근거 불일치. 데모 화면은 BT 묶음과 기존 합성 기능 점검을 나란히 보여 주는 참고용이며, 실제 대상 BT 수집이나 승인 규칙은 변경하지 않는다.
