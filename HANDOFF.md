# 인수인계

## 현재 상태 (2026-12-27)
- 메뉴 4개 완성: 중소기업 판단, 세액공제·감면 판단, 신고서식 작성, 판단한 회사 목록
- 시험 138건 통과(중소기업 44, 공제·감면 41, 세액·서식 53)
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

## 2026-12-27 작업
- 별지 제51호, 제1호(부표 1 포함), 제2호, 제2호의2 서식 작성 메뉴 추가.
- 월별 상시근로자, 투자자산 명세, 최저한세·이월·농어촌특별세, 조합별 세액 비교 추가.
- 회사 목록 추가. 저장, 열기, 다음 연도로 넘기기, 삭제, csv, 백업.

## 주의할 점
- 회사 목록은 사이트에서는 브라우저(localStorage), 아티팩트에서는 아티팩트 저장소(db)에 저장된다. 두 목록은 따로다. 옮기려면 ‘전체 백업 저장’ 후 ‘백업 불러오기’.
- 화면 글꼴이 다른 도구(Pretendard)와 다름. 맞추려면 USB의 `홈페이지/모노톤.md` 기준으로 고친다(아직 정하지 않음).
- 입력 파일(`*입력*.json`)과 검토서는 `.gitignore`로 제외되어 GitHub에 올라가지 않는다.
- USB에서 git이 `dubious ownership` 오류를 내면: `git config --global --add safe.directory "<드라이브>:/법인세 작업물/중소기업 판단기"`

## 실행 방법
- 설치할 것 없음. `index.html`을 브라우저로 연다.
- 시험(Node.js 필요): `node tests/sme.test.js`, `node tests/credit.test.js`, `node tests/tax.test.js`

## 원본 자료 위치
- 프로그램이 자동으로 읽는 원본 자료는 없음. 입력 파일은 화면의 '파일 열기'로 직접 고른다.
- 덕수 실습 입력값: 이 폴더의 `덕수_2026_판단기 입력.json`(USB에만 있음).
