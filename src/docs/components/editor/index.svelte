<article class="editor">
  <div bind:this={_editor} class="editor__body"></div>
</article>

<script>
import { onMount, onDestroy, createEventDispatcher } from 'svelte'
import { source, theme, language, _language } from '../../store/service.js'
import JsonEditor from '../../../json-editor/exports.js'

const dispatch = createEventDispatcher()
let _editor
let editor

$: $language, restartJsonEditor()

$: if (editor) editor.options.theme = $theme

function updateSource({ detail })
{
  source.update(detail)
  dispatch('update', { src: detail })
}

function customContext({ detail: { body, node, type, isRoot } })
{
  if (![ 'object', 'array' ].includes(type)) return
  const menuItems = [
    { key: 'import', label: $_language.importJson },
    { key: 'export', label: $_language.exportJson },
  ]
  const list = body.querySelector(':scope > ol')
  const before = isRoot ? null : list.querySelector(':scope > .remove')
  for (const { key, label } of menuItems)
  {
    const item = document.createElement('li')
    item.innerHTML = '<button type="button"><em class="label"></em></button>'
    const button = item.firstElementChild
    button.dataset.mode = key
    button.firstElementChild.textContent = label
    button.addEventListener('click', () => {
      editor.context.close()
      dispatch('action', { main: 'editor', sub: key, node })
    })
    list.insertBefore(item, before)
  }
}

function setupJsonEditor()
{
  JsonEditor.prototype.updateLanguage = function()
  {
    Object.assign(this.lang, $_language.editor)
  }
  editor = new JsonEditor(_editor, {
    live: true,
    theme: $theme,
    node: $source,
    openDepth: 3,
  })
  _editor.addEventListener('update', updateSource)
  _editor.addEventListener('context', customContext)
  dispatch('init', { instance: editor })
}

function destroyJsonEditor()
{
  if (!editor) return
  editor.destroy()
  editor = undefined
  _editor.removeEventListener('update', updateSource)
  _editor.removeEventListener('context', customContext)
}

function restartJsonEditor()
{
  if (!_editor) return
  destroyJsonEditor()
  setupJsonEditor()
}

onMount(() => setupJsonEditor())
onDestroy(() => destroyJsonEditor())
</script>

<style lang="scss">
@forward './index';
</style>
