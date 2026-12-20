# 팀 할 일과 내 할 일: 사내 구현 인계

공개 샘플은 등록·배정·기한·상태·개인/팀 보기만 보여 준다. 브라우저 저장이고 실제 권한, 사용자, 협업, 검증 결과의 연결은 구현되지 않았다. 기존 사내 Python 서버와 업무 원장을 유지하고 이 코드는 UI와 동작의 참고로 쓴다.

## 참고한 외부 패턴
- [Jira 커스텀 필터](https://support.atlassian.com/jira-software-cloud/docs/configure-quick-filters/): 원장 하나를 팀과 내 할 일로 나눈다.
- [Linear My Issues](https://linear.app/docs/my-issues): 내가 지금 할 일을 별도 화면에서 우선순위로 본다.
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects): 동일 항목을 밀도 높은 표와 여러 보기로 나타낸다. 첫 단계는 표와 기한 필터이고 보드·로드맵은 뒤로 미룬다.

## 연결 순서
1. 사용 중인 공식 업무 원장이 있는지 확인한다. 있으면 일방향 읽기로 시작하고 이중 등록을 만들지 않는다. 없다면 기존 Python 서비스에 단일 작업 모델을 만든다.
2. 최소 필드: task_id, title, team_id, assignee_id(nullable), due_date(nullable, 팀 시간대의 날짜), state, change_id(nullable), revision. 내 할 일은 로그인 사용자 ID로 필터링한다. 목록과 쓰기 권한은 서버에서 판단하고 변경 시 담당자·기한·상태 감사기록을 남긴다. revision 충돌은 덮어쓰지 않고 새로 읽도록 안내한다.
3. 일의 상태와 검증 판정을 분리한다. 예시는 관련 화면으로 이동만 한다. 실제 연동은 승인된 식별자로 P4 shelf/제출 기준, GitHub PR, 테스트 실행, 성능시료서버 빌드나 Kubernetes 상태를 조회한다. 연동 실패나 권한 없음은 검증 성공이 아니다. 제출·승격·배포는 자동화하지 않는다.

## 합격 기준
- 미배정 업무를 나에게 배정하면 팀/내 목록에 같은 ID로 나타나고, 동료에게 재배정하면 팀에는 남지만 내 목록에서는 사라진다.
- 기한 없음과 기한 초과를 구분하고, 완료한 업무는 기한 초과로 표시하지 않는다.
- 취소는 저장하지 않는다. 같은 항목을 동시에 수정하면 충돌을 보여 준다(서버 적용 기준).
- 1366×768 및 1920×1080에서 표와 폼을 키보드로 조작할 수 있다.
