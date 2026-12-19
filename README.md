# JSON Editor

브라우저에서 JSON 객체와 배열을 트리로 편집하는 JavaScript 라이브러리입니다.
노드의 타입 아이콘을 눌러 항목을 추가하거나 삭제하고, 드래그해서 순서를 바꿀 수 있습니다.

[데모에서 직접 편집하기](https://redgoose-dev.github.io/json-editor/) · 데스크톱이나 화면이 큰 태블릿을 권장합니다.

## 시작하기

```sh
bun add @redgoose/json-editor
```

HTML에 에디터를 표시할 요소를 추가합니다.

```html
<div id="editor"></div>
```

JavaScript와 스타일시트를 불러온 뒤 에디터를 생성합니다. 아래 예제에서는 데이터를 편집하면 콘솔에 변경된 전체 데이터가 표시됩니다.

```javascript
import JsonEditor from '@redgoose/json-editor'
import '@redgoose/json-editor/css'

const wrap = document.getElementById('editor')
const jsonEditor = new JsonEditor(wrap, {
  node: { title: '재생 목록', tracks: [ 'Jazz', 'Rock' ] },
  openDepth: 2,
  live: true,
})

wrap.addEventListener('update', ({ detail }) => {
  console.log(detail)
})
```

UMD 빌드가 필요하면 `@redgoose/json-editor/umd` 경로를 사용하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `node` | `{}` | 처음 표시할 객체 또는 배열 |
| `openDepth` | `0` | 처음 펼칠 깊이. 기본으로 루트만 열리며 `2`이면 바로 아래의 객체와 배열도 열립니다. |
| `live` | `false` | `true`이면 데이터가 변경될 때 `update` 이벤트를 보냅니다. |
| `theme` | `'system'` | 시스템 설정을 따르거나 `'light'`, `'dark'`로 지정합니다. |
| `edit` | `'all'` | `'all'`은 전체 편집, `'value'`는 값만 편집, `'none'`은 읽기 전용입니다. |

생성 후에도 `jsonEditor.options.theme = 'dark'`처럼 테마와 편집 모드를 변경할 수 있습니다.

## 데이터 가져오기와 내보내기

`replace()`는 전체 데이터를 교체하고, `importData()`는 지정한 객체나 배열에 항목을 추가합니다.

```javascript
jsonEditor.replace({ title: '재생 목록', tracks: [] }, { openDepth: 2 })
const root = jsonEditor.el.tree.firstElementChild
const tracks = root.querySelector('.node[data-type="array"]')
jsonEditor.importData(tracks, [ 'Jazz', 'Rock' ])

const data = jsonEditor.export()                       // 전체 객체
const list = jsonEditor.export(tracks)                 // [ 'Jazz', 'Rock' ]
const formatted = jsonEditor.export(undefined, true, 2) // 공백 2칸으로 들여쓴 JSON
const compact = jsonEditor.export(undefined, true, false) // 한 줄 JSON
```

- `replace(data, options, useUpdate)`는 객체, 배열 또는 이를 나타내는 JSON 문자열을 받습니다. 잘못된 JSON은 `SyntaxError`, 객체나 배열이 아닌 루트는 `TypeError`를 발생시킵니다. 두 경우 모두 기존 데이터가 유지되고 `update` 이벤트가 발생하지 않습니다.
- `importData(node, data, useUpdate, useUpdateCount)`의 `data`에는 객체나 배열을 전달합니다.
- `export(node, json, space)`는 기본적으로 전체 데이터를 반환합니다. `node`로 하위 객체나 배열을 선택하고, `json`을 `true`로 설정하면 문자열로 받습니다. `space`는 공백 수(기본값 `2`), 탭(`true`), 들여쓰기 없음(`false`) 중에서 선택합니다.

가져온 데이터의 빈 문자열 키는 유지합니다. 새 객체 항목은 키를 입력할 때까지 내보내지 않습니다.

## 노드 편집

메서드의 `node`는 화면에서 해당 항목을 나타내는 DOM 요소입니다. `replace()`나 `clear()`를 호출하면 트리가 새로 만들어지므로 노드도 다시 선택하세요.

```javascript
const artist = { key: 'artist', value: 'Miles Davis' }
jsonEditor.addNode(root, artist)
jsonEditor.fold(tracks, true)
```

| 메서드 | 동작 |
| --- | --- |
| `addNode(node, data, options, useUpdate, useUpdateCount)` | 객체나 배열에 자식 하나를 추가합니다. `data`에 `key`, `value`를 지정하고 필요하면 `type`을 지정합니다. |
| `removeNode(node, useUpdate)` | 선택한 노드를 삭제합니다. |
| `duplicate(node, useUpdate)` | 하위 항목까지 복제해 원본 바로 뒤에 추가합니다. |
| `changeKey(node, key)` | 객체 항목의 키를 변경합니다. |
| `changeValue(node, value)` | 문자열, 숫자, 불리언 값을 현재 타입에 맞게 변경합니다. |
| `changeType(node, type, useUpdate)` | 타입을 `object`, `array`, `string`, `number`, `boolean`, `null` 중 하나로 변경합니다. |
| `fold(node, open)` | `true`이면 펼치고 `false`이면 접습니다. 생략하면 현재 상태를 전환합니다. |
| `clear()` | 전체 데이터를 빈 객체로 초기화합니다. |
| `destroy()` | 에디터를 화면에서 제거하고 전역 이벤트 리스너를 해제합니다. |

`addNode()`의 `options.open`은 새 노드를 펼칠지 정합니다(기본값 `true`). 객체나 배열을 추가하면 `options.callback(node, value)`로 새 노드와 값을 받을 수 있습니다.

`useUpdate`와 `useUpdateCount`의 기본값은 모두 `true`입니다. `false`로 지정하면 각각 해당 호출의 `update` 이벤트와 부모 노드의 항목 수 갱신을 건너뜁니다.

## 이벤트

에디터를 생성할 때 전달한 `wrap`에 이벤트 리스너를 등록합니다.

| 이벤트 | 발생 시점 | `event.detail` |
| --- | --- | --- |
| `update` | `live: true`일 때 편집 내용이 반영되면 발생합니다. | 변경된 전체 객체 또는 배열 |
| `context` | 노드의 컨텍스트 메뉴가 열릴 때 발생합니다. | 메뉴 요소 `body`, 선택한 요소 `node`, 노드 타입 `type`, 루트 여부 `isRoot` |

다음 예제는 루트 메뉴에 현재 JSON을 콘솔에 출력하는 버튼을 추가합니다.

```javascript
wrap.addEventListener('context', ({ detail: { body, isRoot } }) => {
  if (!isRoot) return
  const item = document.createElement('li')
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'JSON 출력'
  button.addEventListener('click', () => {
    console.log(jsonEditor.export(undefined, true))
    jsonEditor.context.close()
  })
  item.append(button)
  body.querySelector('ol').append(item)
})
```

## 스타일과 언어

에디터를 감싸는 요소에 [CSS 변수](https://github.com/redgoose-dev/json-editor/blob/main/src/json-editor/assets/main.scss)를 지정해 글자색과 포커스 색상 등을 변경할 수 있습니다.

```css
#editor {
  --json-editor-color-base: #222;
  --json-editor-color-focus: #0168c9;
}

@media (prefers-color-scheme: dark) {
  #editor {
    --json-editor-color-base: #eee;
    --json-editor-color-focus: #80bfff;
  }
}
```

메뉴와 도움말 문구를 바꾸려면 **에디터를 생성하기 전에** `updateLanguage()`를 정의하세요. [기본 문구 목록](https://github.com/redgoose-dev/json-editor/blob/main/src/json-editor/libs/lang.js)에서 필요한 키만 선택할 수 있습니다.

```javascript
JsonEditor.prototype.updateLanguage = function()
{
  this.lang = {
    ...this.lang,
    nodeFold: '접기/펼치기',
    contextInsertNode: '노드 추가',
    contextRemove: '삭제',
  }
}
```

## 프레임워크별 연동 예제

- [Web Component](https://github.com/redgoose-dev/json-editor/wiki/json%E2%80%90editor-for-web-component)
- [React](https://github.com/redgoose-dev/json-editor/wiki/json%E2%80%90editor-for-react)
- [Vue](https://github.com/redgoose-dev/json-editor/wiki/json%E2%80%90editor-for-vue)
- [Svelte](https://github.com/redgoose-dev/json-editor/wiki/json%E2%80%90editor-for-svelte)
