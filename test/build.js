import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 0 },
})
let browser
try
{
  await server.listen()
  const baseURL = server.resolvedUrls.local[0]
  browser = await chromium.launch()
  const page = await browser.newPage({ baseURL })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))

  await page.goto('src/dev/index.html')
  await page.click('[data-action=theme-dark]')
  assert.equal(await page.locator('.json-editor').getAttribute('data-theme'), 'dark')
  const openExport = page.getByRole('button', { name: 'Export', exact: true })
  const dialog = page.getByRole('dialog', { name: 'Export JSON' })
  await page.evaluate(() => window.jsonEditor.replace(Array.from({ length: 100 }, (_, i) => i)))
  await openExport.click()
  assert.equal(await dialog.evaluate(el => el.matches(':modal')), true)
  assert.equal(await dialog.locator('pre').textContent(), await page.evaluate(() => JSON.stringify(window.jsonEditor.export(), null, 2)))
  await dialog.evaluate(el => {
    const code = el.querySelector('pre')
    code.scrollTop = code.scrollHeight
  })
  assert.equal(await dialog.evaluate(el => {
    const code = el.querySelector('pre')
    const button = el.querySelector('button')
    const preview = document.querySelector('.preview__header')
    const bounds = el.getBoundingClientRect()
    const rect = button.getBoundingClientRect()
    return Math.abs(bounds.height - innerHeight * .85) < 1 &&
      code.scrollTop > 0 && el.scrollHeight === el.clientHeight &&
      rect.top >= code.getBoundingClientRect().bottom &&
      rect.bottom <= bounds.bottom &&
      rect.width >= 140 && rect.height >= 44 &&
      Math.abs(rect.left + rect.width / 2 - (bounds.left + bounds.width / 2)) < 1 &&
      getComputedStyle(button).backgroundColor === getComputedStyle(preview).backgroundColor &&
      getComputedStyle(button).color === 'rgb(255, 255, 255)'
  }), true)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await openExport.evaluate(el => el === document.activeElement), true)
  await page.click('[data-action=clear]')
  await openExport.click()
  assert.equal(await dialog.locator('pre').textContent(), '{}')
  await dialog.getByRole('button', { name: 'Close' }).click()
  await dialog.waitFor({ state: 'hidden' })
  assert.deepEqual(await page.evaluate(() => window.jsonEditor.export()), {})

  await page.addScriptTag({ path: 'lib/json-editor.umd.cjs' })
  const data = { list: [ 0, false, 'a&b', null ] }
  for (const format of [ 'es', 'umd' ])
  {
    const result = await page.evaluate(async ({ format, data }) => {
      const Editor = format === 'es' ? (await import('/lib/json-editor.js')).default : window.JsonEditor
      const editor = new Editor(document.body.appendChild(document.createElement('div')), { node: data })
      const result = editor.export()
      editor.destroy()
      return result
    }, { format, data })
    assert.deepEqual(result, data)
  }

  await page.evaluate(data => localStorage.setItem('json-editor-source', JSON.stringify(data)), data)
  await page.goto('docs/index.html')
  await page.waitForSelector('.node.root')
  for (const key of [ 'fold', 'unfold' ])
  {
    await page.locator('[data-key=' + key + ']').dispatchEvent('click')
    assert.equal(await page.locator('.node[data-type=array].open').count(), key === 'fold' ? 0 : 1)
  }
  await page.locator('.node[data-type=array] .type > button').first().click()
  await page.locator('.context [data-mode=export]').click()
  assert.deepEqual(JSON.parse(await page.locator('.source-result pre').textContent()), data.list)
  assert.deepEqual(errors, [])
}
finally
{
  await browser?.close()
  await server.close()
}
