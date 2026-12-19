# JSON Editor 작업 가이드

이 지침은 저장소 전체에 적용한다. `@redgoose/json-editor`는 브라우저에서 JSON 객체와 배열을 트리로 편집하는 JavaScript 라이브러리다. 코어는 cash-dom으로 DOM을 다루며 문서 사이트는 Svelte 5를 사용한다.

## 작업 위치

| 경로 | 역할 |
| --- | --- |
| `src/json-editor/exports.js` | 패키지 진입점. 기본 내보내기와 SCSS를 연결한다. |
| `src/json-editor/index.js` | 노드 생성과 편집, 드래그 정렬, 이벤트 처리, 데이터 입출력을 담당한다. |
| `src/json-editor/context.js` | 노드의 컨텍스트 메뉴를 관리한다. |
| `src/json-editor/libs/` | 기본 옵션과 상수는 `assets.js`, 데이터 및 DOM 유틸리티는 `util.js`, 기본 문구는 `lang.js`에 있다. |
| `src/json-editor/assets/` | `main.scss`에서 노드와 메뉴 스타일을 모은다. 아이콘은 `icons.js`에 있다. |
| `src/dev/` | 코어를 직접 실행하는 개발 화면이다. 샘플 데이터는 `assets/resource.js`에 있다. |
| `src/docs/` | 문서 사이트 원본이다. 에디터 연동은 `components/editor/index.svelte`, 공유 상태는 `store/`에서 확인한다. |
| `vite.config/` | 개발 화면, 문서 사이트, 배포 빌드 설정을 각각 `dev.js`, `docs.js`, `lib.js`에서 관리한다. |

## 코딩 컨벤션

- 수정하는 파일의 기존 스타일을 우선한다. 관련 없는 코드의 포맷은 유지한다.
- JavaScript는 ES 모듈, 공백 2칸 들여쓰기, 작은따옴표, 세미콜론 생략을 기본으로 한다. 상대 경로 import에는 확장자를 적는다.
- 함수 선언과 클래스 메서드의 여는 중괄호는 다음 줄에 둔다. 화살표 함수는 주변 코드처럼 작성한다.
- 클래스는 PascalCase, 함수와 변수는 camelCase를 쓴다. 코어의 비공개 멤버는 `#`으로, cash-dom 객체는 `$node`처럼 표시해 DOM 요소와 구분한다.
- 코어 스타일은 `.json-editor` 범위에 둔다. 테마를 수정할 때 기존 `--json-editor-*` 사용자 지정 속성을 유지한다.
- 공개 옵션이나 메서드를 바꾸면 `src/json-editor/index.d.ts`, `README.md`, 개발 화면과 문서 사이트의 호출부를 함께 점검한다. 빌드는 타입 선언을 그대로 복사한다.

## 실행과 빌드

저장소 루트에서 Bun을 사용한다.

| 명령 | 용도 |
| --- | --- |
| `bun install --frozen-lockfile` | 기존 `bun.lock` 기준으로 의존성 설치 |
| `bun run dev` | 코어 개발 화면 실행 |
| `bun run docs` | Svelte 문서 사이트 실행 |
| `bun run build` | 라이브러리와 문서 사이트를 순서대로 빌드 |

두 개발 서버는 같은 `.env`의 `VITE_HOST`와 `VITE_PORT`를 읽는다. 동시 실행 시 터미널에 표시되는 실제 주소를 확인한다.

**빌드 주의** — `prebuild`가 Git에서 추적하는 `docs/`와 `lib/`를 먼저 삭제한다. 빌드 전에 두 경로의 미커밋 변경을 확인하고 보존한다. 원본은 `src/`에서 수정하고 생성물은 직접 편집하지 않는다. 빌드 후 `git status --short`로 생성물 변경 범위를 확인한다.

## 테스트와 검증

- **새 테스트 파일은 반드시 저장소 루트의 `test/` 아래에 만든다.** 임시 검증 스크립트와 테스트용 데이터도 여기에 둔다. 디렉터리가 없으면 생성한다. 예를 들어 유틸리티 테스트는 `test/json-editor/util.test.js`에 둔다.
- 현재 `package.json`에 테스트 스크립트가 없다. Bun 테스트를 작성했다면 `bun test ./test/json-editor/util.test.js`처럼 실제 파일을 지정해 실행한다.
- 노드 편집을 바꿨다면 `bun run dev`에서 중첩 객체와 배열을 편집하고 순서와 값의 타입이 `editor.export()` 결과에 유지되는지 확인한다. `#output()`은 DOM에서 데이터를 읽으므로 마크업 변경 시에도 이 검증이 필요하다.
- 이벤트 변경 시 `live: true`에서 래퍼의 `update` 이벤트가 `detail`로 최신 데이터를 전달하고, `live: false`에서는 해당 이벤트가 발생하지 않는지 확인한다.
- 문서 사이트 연동을 바꿨다면 `bun run docs`에서 에디터와 미리보기의 동기화를 확인한다. 완료 보고에 실행한 검증과 확인하지 못한 항목을 구분해 적는다.
