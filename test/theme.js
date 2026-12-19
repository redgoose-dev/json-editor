import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { chromium } from 'playwright'

const server = await createServer({
  configFile: false,
  plugins: [ svelte() ],
  server: { host: '127.0.0.1', port: 0 },
})
let browser
try
{
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0] + 'test/theme.html')
  const counts = await page.evaluate(async () => {
    const { theme } = await import('/src/docs/store/service.js')
    const { mount, unmount, tick } = await import('/test/theme-runtime.js')
    const { default: Editor } = await import('/src/docs/components/editor/index.svelte')
    let calls = 0
    const subscribe = theme.subscribe
    theme.subscribe = handler => subscribe(value => {
      calls++
      handler(value)
    })
    const first = mount(Editor, { target: document.body })
    await tick()
    await unmount(first)
    const second = mount(Editor, { target: document.body })
    await tick()
    calls = 0
    theme.change('dark')
    await tick()
    const current = document.querySelector('.json-editor').dataset.theme
    const mounted = calls
    await unmount(second)
    calls = 0
    theme.change('light')
    await tick()
    return { current, mounted, removed: calls }
  })
  assert.deepEqual(counts, { current: 'dark', mounted: 1, removed: 0 })
}
finally
{
  await browser?.close()
  await server.close()
}
