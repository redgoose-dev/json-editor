import { beforeAll, afterAll, beforeEach, afterEach, test, expect } from 'bun:test'
import { chromium } from 'playwright'

let browser, page, script

beforeAll(async () => {
  const bundle = await Bun.build({
    entrypoints: [ './src/json-editor/index.js' ],
    target: 'browser',
  })
  script = await bundle.outputs[0].text()
  browser = await chromium.launch()
})

beforeEach(async () => {
  page = await browser.newPage()
  await page.setContent('<main></main>')
  await page.evaluate(async script => {
    const url = URL.createObjectURL(new Blob([ script ], { type: 'text/javascript' }))
    const { default: Editor } = await import(url)
    URL.revokeObjectURL(url)
    const wrap = document.querySelector('main')
    window.updates = []
    wrap.addEventListener('update', e => updates.push(e.detail))
    window.editor = new Editor(wrap, { live: true })
    window.node = type => wrap.querySelector('.node[data-type="' + type + '"]')
  }, script)
})

afterEach(() => page?.close())
afterAll(() => browser?.close())

test('keys remain literal text', async () => {
  const data = { '<b>이름</b>': 1, 'a&amp;b': 2 }
  expect(await page.evaluate(data => {
    editor.replace(data)
    return editor.export()
  }, data)).toEqual(data)
  expect(await page.locator('.key b').count()).toBe(0)
})

test('renaming a parent preserves child keys', async () => {
  expect(await page.evaluate(() => {
    editor.replace({ a: { b: 1, c: 2 } })
    editor.changeKey(document.querySelector('.node:not(.root)'), 'x')
    return editor.export()
  })).toEqual({ x: { b: 1, c: 2 } })
})

test('typed controls, export and live updates agree', async () => {
  const result = await page.evaluate(() => {
    editor.replace([ 1, true, 'old' ], {}, false)
    editor.changeValue(node('number'), 0)
    editor.changeValue(node('boolean'), false)
    editor.changeValue(node('string'), 'new')
    editor.changeValue(node('array'), 'ignored')
    return { data: editor.export(), updates }
  })
  expect(result.data).toEqual([ 0, false, 'new' ])
  expect(result.updates).toEqual([ [ 0, true, 'old' ], [ 0, false, 'old' ], result.data ])
  expect(await page.locator('input').inputValue()).toBe('0')
  expect(await page.locator('.type-boolean i').textContent()).toBe('FALSE')
})

test('invalid replacements preserve the tree without emitting updates', async () => {
  expect(await page.evaluate(() => {
    editor.replace('{"a":1}', {}, false)
    const original = node('number')
    const errors = []
    for (const input of [ '{', 'null', 42 ])
    {
      try { editor.replace(input) }
      catch (error) { errors.push(error.name) }
    }
    return { errors, same: original === node('number'), data: editor.export(), updates }
  })).toEqual({
    errors: [ 'SyntaxError', 'TypeError', 'TypeError' ],
    same: true, data: { a: 1 }, updates: [],
  })
})

test('boolean clicks after API changes respect live false', async () => {
  expect(await page.evaluate(() => {
    editor.options.live = false
    editor.replace({ enabled: true })
    editor.changeValue(node('boolean'), false)
    const button = document.querySelector('.type-boolean')
    button.click()
    return { label: button.textContent, data: editor.export(), updates }
  })).toEqual({ label: 'TRUE', data: { enabled: true }, updates: [] })
})

test('imported empty keys survive while unfinished keys stay out of exports', async () => {
  for (const data of [ { '': 0 }, { '': { a: 1 } } ])
  {
    expect(await page.evaluate(data => {
      editor.replace(data)
      editor.addNode(node('object'), { key: '', value: 'draft' })
      return JSON.parse(editor.export(undefined, true))
    }, data)).toEqual(data)
  }
})

test('export supports compact, tab and numeric indentation', async () => {
  expect(await page.evaluate(() => {
    editor.replace({ a: 1 })
    return [ false, true, 4, undefined ].map(space => editor.export(undefined, true, space))
  })).toEqual([ 0, '\t', 4, 2 ].map(space => JSON.stringify({ a: 1 }, null, space)))
})

test('destroying a second editor preserves Escape and outside click handling', async () => {
  for (const action of [ 'Escape', 'click' ])
  {
    await page.evaluate(() => {
      const other = new editor.constructor(document.body.appendChild(document.createElement('aside')))
      document.querySelector('main .type > button').click()
      document.querySelector('aside:last-child .type > button').click()
      other.destroy()
    })
    expect(await page.locator('main .context').count()).toBe(1)
    if (action === 'Escape') await page.keyboard.press('Escape')
    else await page.evaluate(() => document.body.click())
    expect(await page.locator('main .context').count()).toBe(0)
  }
})

test('destroying another editor during a drag preserves the drop', async () => {
  expect(await page.evaluate(() => {
    editor.replace([ 1, 2 ])
    const other = new editor.constructor(document.createElement('aside'))
    const items = document.querySelectorAll('.node[data-type="number"]')
    items[0].querySelector('.sort').dispatchEvent(new PointerEvent('pointerdown'))
    const { bottom } = items[1].querySelector('.node__body').getBoundingClientRect()
    items[1].dispatchEvent(new PointerEvent('pointermove', { clientY: bottom - 1 }))
    other.destroy()
    window.dispatchEvent(new PointerEvent('pointerup'))
    return editor.export()
  })).toEqual([ 2, 1 ])
})

test('native context events support custom buttons and built-in node actions', async () => {
  const result = await page.evaluate(() => {
    editor.replace([])
    const { wrap, tree } = editor.el
    const root = tree.firstElementChild
    let selected
    wrap.addEventListener('context', ({ detail }) => {
      const button = document.createElement('button')
      button.className = 'custom'
      button.addEventListener('click', () => {
        selected = detail.node === root && detail.isRoot && detail.type === 'array'
        editor.context.close()
      })
      detail.body.append(button)
    })
    function choose(node, selector)
    {
      node.querySelector('.type > button').click()
      wrap.querySelector('.context ' + selector).click()
    }
    choose(root, '.custom')
    choose(root, '[data-mode=insert][data-type=number]')
    editor.changeValue(node('number'), 42)
    choose(node('number'), '[data-mode=change-type][data-type=string]')
    choose(node('string'), '[data-mode=duplicate]')
    const copied = editor.export()
    choose(node('string'), '[data-mode=remove]')
    return { selected, copied, data: editor.export(), count: root.querySelector('.count').textContent }
  })
  expect(result).toEqual({ selected: true, copied: [ '42', '42' ], data: [ '42' ], count: '1' })
})

test('nested clones retain input state, folding and independent events', async () => {
  expect(await page.evaluate(() => {
    editor.replace([ { n: 1, b: false } ], { openDepth: 2 })
    const original = node('object')
    const open = original.classList.contains('open')
    editor.changeValue(node('number'), 7)
    editor.duplicate(original)
    const copy = original.nextElementSibling
    copy.querySelector('.fold').click()
    copy.querySelector('.type-boolean').click()
    const data = editor.export()
    const folded = !copy.classList.contains('open')
    editor.clear()
    return { open, folded, data, cleared: editor.export() }
  })).toEqual({ open: true, folded: true, data: [ { n: 7, b: false }, { n: 7, b: true } ], cleared: {} })
})

test('text edits emit on blur and read-only mode blocks menus and switches', async () => {
  await page.evaluate(() => editor.replace({ a: 'old', b: true }, {}, false))
  await page.locator('.type-string').fill('<new>')
  await page.locator('.type-string').blur()
  await page.evaluate(() => { editor.options.edit = 'none' })
  await page.locator('.type-string').focus()
  await page.keyboard.type('ignored')
  expect(await page.evaluate(() => {
    node('boolean').querySelector('.type-boolean').click()
    node('object').querySelector('.type > button').click()
    return { updates, data: editor.export(), menu: !!editor.context }
  })).toEqual({ updates: [ { a: '<new>', b: true } ], data: { a: '<new>', b: true }, menu: false })
})
