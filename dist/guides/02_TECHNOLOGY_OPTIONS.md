# 언어·기술 후보와 선택 기준

작성일 2026-12-05. 아래 추천은 팀 규모와 운영 부담을 고려한 설계 판단이다. 특정 버전의 최신성이나 사내 사용 승인을 의미하지 않는다. 도입 버전은 사내 레지스트리, 지원 주기, 라이선스 검토 후 고정한다.

## 전체 구성: 세 가지 선택지
| 구성 | 언어·주요 기술 | 적합한 조건 | 비용·제약 | 판단 |
|---|---|---|---|---|
| A 균형형 | TypeScript React+Vite, Python FastAPI, PostgreSQL, 기존 파일 저장소 | 대화형 화면과 API 확장 필요 | 프론트/백 두 언어 관리 | 기본 추천 |
| B Python 집중형 | Python Django+Templates, HTMX 선택, PostgreSQL | 유지보수 인력이 적고 Python 중심 | 복잡한 흐름도 편집은 JS 추가 필요 | 운영 인력 최소화 시 우선 |
| C 조직 표준형 | TypeScript Next.js, Python FastAPI, 조직 표준 DB·큐·SSO | 기존 Next.js·CI·인증 기반 보유 | Node 서버와 Python 서버 경계 증가 | 기존 표준이 있을 때 |

샘플은 HTML/CSS/JavaScript로 UX를 보여준다. 이 선택이 실제 제품 기술을 강제하지 않는다. 내부 업무 화면에는 SEO가 필요하지 않아 SSR 도입을 기본 조건으로 두지 않는다.

## 영역별 후보: 각 2~3개
| 영역 | 후보 1 | 후보 2 | 후보 3 | 권장 판단 |
|---|---|---|---|---|
| 프론트엔드 | React+Vite | Django Templates+HTMX | Next.js | A에는 React+Vite |
| API | FastAPI | Django REST Framework | NestJS | Python 재사용이면 앞의 두 후보 |
| 업무 데이터 | PostgreSQL | 조직 표준 관계형 DB | SQLite | 운영은 PostgreSQL 우선, SQLite는 단일 사용자 시범만 |
| 파일 | 기존 승인 NAS/PV | 기존 S3 호환 저장소 | 신규 객체 저장소 | 기존 인프라 우선, MinIO는 조직 지원·라이선스 확인 후 후보 |
| 검색 | 메타데이터+키워드 | PostgreSQL+pgvector | Qdrant | 초기 키워드, 평가 후 벡터 추가 |
| 문서 입력 | 승인된 Markdown 추출본 | python-pptx/python-docx/openpyxl | 승인 OCR·멀티모달 파이프라인 | 암호화 문서는 첫 경로 |
| PDF 텍스트 | pypdf | PyMuPDF | 승인 OCR | 표/이미지 요구와 라이선스 별도 평가 |
| 비동기 작업 | 기존 사내 작업 시스템 | Celery+승인 브로커 | DB 작업큐+별도 worker | 기존 시스템 우선, 직접 큐 구현은 lease/retry 복잡성 고려 |
| AI | 프롬프트 교환 | 승인 사내 LLM API | 승인 자체 호스팅 모델 | API 불명확하면 프롬프트 교환 |
| 흐름도 | Mermaid | React Flow | SVG 읽기 전용 | 초기 Mermaid, 노드 편집 필요 시 React Flow |
| 테스트 전달 | 결과 수동 업로드 | WSL CLI 업로드 | CI 완료 webhook | MVP 수동→CLI→CI |
| 서버 연동 | read-only agent | 제한된 SSH 명령 | 기존 Ansible/CI 실행 | 기존 운영 체계 우선 |
| 인증 | 기존 OIDC SSO | 인증 reverse proxy | 시범 로컬 계정 | 실제 운영은 기존 SSO |
| 배포 운영 | 기존 Kubernetes | 승인 VM+컨테이너 | 조직 PaaS | 익숙한 기존 플랫폼 우선 |

## 추천 A의 경계
브라우저 → API → PostgreSQL/파일 저장소. 문서 추출·AI·큰 보고서 처리는 별도 worker가 수행한다. API는 작업 ID를 반환하고 상태 조회를 제공한다. 연결부는 LLMProvider, DocumentExtractor, SourceAdapter, TestIngestor, ServerProbe 인터페이스로 분리한다. 외부 서비스 이름을 업무 로직에 박아 넣지 않는다.

## 도입 보류 조건
- GPU/자체 모델: 운영자, 하드웨어, 한국어·코드 평가셋이 없으면 보류.
- 벡터 검색: 버전 필터/문서 권한/정확한 키워드 검색부터 확보. 한국어 품질은 실제 질의로 측정.
- 신규 MinIO/브로커: 이미 승인된 유사 인프라가 있는지 먼저 확인.
- Next.js: 조직 표준이나 서버 렌더링 필요가 없으면 추가 운영 부담을 비교.

## 공식 참고 자료와 확인한 기능
- [Vite](https://vite.dev/guide/): 프론트엔드 개발·빌드 도구. 이 문서의 A 추천은 설계 판단이다.
- [Django admin](https://docs.djangoproject.com/en/5.2/ref/contrib/admin/): 내부 데이터 관리 UI 기반. 전체 개발 업무 UX는 별도 설계한다.
- [FastAPI Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/): 간단한 응답 후 작업 지원. 긴 중요 작업의 내구성은 별도 큐/worker로 설계한다.
- [Celery](https://docs.celeryq.dev/en/stable/getting-started/introduction.html): broker와 worker를 이용한 작업 분산.
- [pgvector](https://github.com/pgvector/pgvector): PostgreSQL 벡터 검색 확장. 검색 품질 보장은 별도 평가 사항이다.
- [pytest](https://docs.pytest.org/en/stable/how-to/output.html): JUnit XML 출력.
- [python-pptx](https://python-pptx.readthedocs.io/en/latest/): PPTX 읽기·쓰기. 도형 의미 해석과 DRM 해제 기능으로 간주하지 않는다.
- [Mermaid](https://mermaid.js.org/config/usage.html): 텍스트 기반 다이어그램 렌더링. 실제 서비스에는 번들 포함과 입력 검증 적용.

후보군은 최종 확정 목록이 아니다. 사내 기술 표준이 있다면 기술 선택보다 03의 데이터 계약과 01의 업무 규칙을 유지하는 것을 우선한다.
