# LBM Dev Hub 공개 데모 소스

[공개 데모](https://lbm-dev-hub-demo.sproutingmyrrh16.chatgpt.site)의 전체 프런트엔드입니다. 홈, 팀 할 일, 설계, 테스트 이력, 이슈 조사, 서버 검증과 구현 가이드를 포함합니다.

1. **Code → Download ZIP**으로 받아 압축을 풉니다.
2. 브라우저에서 `dist/index.html`을 엽니다. 외부 패키지 설치나 빌드는 필요하지 않습니다. HTTP가 필요하면 승인된 환경에서 `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`를 실행하고 `http://127.0.0.1:8080/`을 엽니다.
3. [사내 적용 가이드](dist/guides/14_SCREEN_HANDOFF_V4.md)와 [팀 할 일 인계](dist/guides/17_WORK_PLANNING.md)를 참고하세요. 기존 사내 시스템과 원장은 그대로 두고 한 화면씩 적용하는 것을 권장합니다.

합성 데이터만 사용하며 사내 서버, 인증, 실제 시스템 연동은 포함하지 않습니다. 루트의 `tasks.html`은 단독 예제입니다.
