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
  await page.click('[data-action=clear]')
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
