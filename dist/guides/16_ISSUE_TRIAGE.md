# 이슈 조사 기록: Python 서버 인계

이 샘플은 사람이 등록한 관측을 사실로 확정하지 않고, 가설과 확인 결과를 분리합니다. 사내 연동 없이 브라우저에만 저장합니다.

| 레코드 | 필드 | 제약 |
| --- | --- | --- |
| 보고 | issue_id, change_id, reported_at, observation, reported_baseline | 등록 당시 기준 고정. 기대·실제 출력은 실제 구현 시 별도 필드 권장. |
| 가설 | issue_id, hypothesis | 검증 결과로 간주하지 않음. |
| 확인 | check_id, issue_id, checked_at, checked_baseline, outcome, evidence_ref, hypothesis_snapshot | 결과와 근거가 함께 있어야 함. 기존 결과는 덮어쓰지 않음. 실제 서버에서는 검증자 식별·권한도 별도 확인. |
| 기준 | design_revision, source_revision, build_id, config_revision | 네 필드를 모두 비교. 보고 기준과 현재 기준과 확인 기준은 같은 값이라고 가정하지 않음. |

확인 결과는 재현됨·재현되지 않음·판단 보류로 나눕니다. 어떤 결과도 자체적으로 수정 완료를 뜻하지 않습니다. 개발 건의 횡전개는 이슈별 확인 근거와 별도입니다. 사내 API에서 연결을 도입할 때는 동일 change_id뿐 아니라 issue_id와 대상 버전·빌드·검증 결과 ID를 확인하세요.

수동 검토: 가상 이슈 두 건을 등록하고 A에만 확인 결과를 저장합니다. B는 미확인으로 남아야 합니다. 새 빌드를 만들면 A의 기존 기록은 과거 기준으로 표시되어야 합니다.

변경은 비공개 GitHub PR에서 검토하고, 검증을 통과한 변경만 공개 데모에 반영합니다. 내장 소스 ZIP은 v5 기준본이며 이후 변경은 포함하지 않습니다.
