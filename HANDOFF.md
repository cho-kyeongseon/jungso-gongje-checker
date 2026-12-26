# 인수인계

## 현재 상태 (2026-12-26)
- 메뉴 2개 완성: 중소기업 판단, 세액공제·감면 판단
- 시험 85건 통과(중소기업 44, 공제·감면 41)
- 같은 앱이 claude.ai 아티팩트에도 있음. 한쪽을 고치면 다른 쪽도 맞춘다.
- GitHub: https://github.com/cho-kyeongseon/jungso-gongje-checker (main 브랜치)
- 사이트: https://jungso-gongje-checker.vercel.app (Vercel 프로젝트 jungso-gongje-checker, main에 푸시하면 자동 배포)

## 남은 일
- 2027년 지방우대 1~4권역 시행령이 나오면 공제율 범위를 확정값으로 바꾸기
- 2027년 창작·예술 감면 업종 시행령 확인
- 국세청 예규 원문 확인(docs/criteria.md 참고)

## 지금까지 한 작업 (2026-12-26)
- 판단기 첫 버전을 만들어 GitHub와 Vercel에 올림.
- SUNNY 홈페이지(https://sunny-tax.vercel.app) 법인세 메뉴에 카드로 연결.
- USB 폴더를 이 저장소와 연결. 파일 이름을 저장소에 맞춤: `중소기업 판단기.html` → `index.html`, `판단기준 및 근거법령.md` → `docs/criteria.md`.
- 알려진 오류 없음.

## 주의할 점
- 화면 글꼴이 다른 도구(Pretendard)와 다름. 맞추려면 USB의 `홈페이지/모노톤.md` 기준으로 고친다(아직 정하지 않음).
- 입력 파일(`*입력*.json`)과 검토서는 `.gitignore`로 제외되어 GitHub에 올라가지 않는다.
- USB에서 git이 `dubious ownership` 오류를 내면: `git config --global --add safe.directory "<드라이브>:/법인세 작업물/중소기업 판단기"`

## 실행 방법
- 설치할 것 없음. `index.html`을 브라우저로 연다.
- 시험(Node.js 필요): `node tests/sme.test.js`, `node tests/credit.test.js`

## 원본 자료 위치
- 프로그램이 자동으로 읽는 원본 자료는 없음. 입력 파일은 화면의 '파일 열기'로 직접 고른다.
- 덕수 실습 입력값: 이 폴더의 `덕수_2026_판단기 입력.json`(USB에만 있음).
