# Google·Apple·Meta 디자인 비교와 적용

검토일: 2026-12-06. 공식 공개 지침과 사례를 비교했다. 브랜드 전체의 객관적 우열이나 검증되지 않은 성능 향상을 주장하지 않는다. 다음 적용 판단은 LBM 개발 작업의 특성을 고려한 설계 해석이다.

| 참고 대상 | 확인한 원칙·자료 | 적용 | 도입하지 않은 요소 |
|---|---|---|---|
| Google Material | 화면 영역과 canonical layout, 재사용 가능한 시각 규칙 | 탐색/현재 맥락/작업/근거 분리, 상태 색상 통일 | 큰 장식 카드 반복, 업무와 무관한 애니메이션 |
| Apple UI Design Tips | 읽기 쉬운 배치, 관련 콘텐츠 가까이에 조작 배치 | 제목 위계, 국소 작업 버튼, 정돈된 여백 | 불투명도를 낮춘 로그·표, 과도한 유리 효과 |
| Meta 접근성 사례 | 글자 크기 대응, 의미 있는 제목과 라벨, 포커스·키보드 | rem, 명명된 버튼, dialog 포커스 복귀, 빠른 이동 | 피드식 무한 스크롤, 근거 없는 추천 노출 |
| Meta 디자인 개편 사례 | 사용자 목적·대상·측정 기준을 통한 개편 | 화면 미관보다 다음 작업과 실패 경로 검토 | 마케팅 사이트의 대형 비주얼을 업무 표에 복제 |

## 최종 시각 방향
밝은 중립 배경, 흰 탐색 영역, 인디고 단일 강조색. 녹색은 통과, 적색은 실패/실행 오류, 황색은 재확인·검토·연결 문제. 색상만으로 구분하지 않고 아이콘과 텍스트를 함께 사용한다. 통일된 SVG 선형 아이콘으로 이모지 혼용을 없앴다. 장식은 다음 작업 카드 한 곳에 제한하고, 나머지 그래픽은 검증 흐름과 분기 관계를 설명한다.

본문 1rem, 업무 라벨 0.875rem, 작은 글자는 보조 정보에 제한. 입력·버튼에는 명확한 포커스를 둔다. 모바일에서는 탐색을 가로 스크롤로 바꾸고 근거 패널은 아래에 배치한다. 넓은 표는 화면 전체 대신 표 영역에서 스크롤한다. 이 지침은 접근성 인증이나 전체 WCAG 적합성 판정이 아니다.

## 판단 기준
- 개발 건을 바꾼 사실과 현재 범위를 모든 화면에서 식별할 수 있는가?
- 차단 이유와 해결 위치가 바로 보이는가?
- 과거 결과와 현재 유효성을 혼동하지 않는가?
- 버튼·입력이 키보드로 접근 가능한가?
- 작은 화면에서 주요 작업이 잘리지 않는가?

## 공식 출처
- Google Material foundations: https://m3.material.io/foundations/
- Google canonical layouts: https://m3.material.io/foundations/layout/canonical-layouts
- Google layout (M2 참고): https://m2.material.io/design/layout/understanding-layout.html
- Apple UI Design Tips: https://developer.apple.com/design/tips/
- Meta accessibility engineering (2020, 역사적 구현 사례): https://engineering.fb.com/2020/07/30/web/facebook-com-accessibility/
- Meta redesign research (2020, 역사적 개편 사례): https://www.meta.com/design-at-meta/blog/discovery-deck-unlocked-inside-the-new-facebook-design-site/

Material 세부 페이지는 웹 텍스트 열람 시 JavaScript 의존으로 제한되어 공식 검색 요약의 구조 원칙까지만 사용했다. Meta 사례는 최신 규격이 아닌 공개된 설계·접근성 접근법의 참고 자료다. 세 기업의 디자인 라이브러리나 브랜드 자산은 복사하지 않았다.
