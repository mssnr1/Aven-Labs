// Renders stills from the scratch renderer: node shoot.cjs <outDir> <shot:k:name>...
const { chromium } = require('playwright')
;(async () => {
  const [out, ...jobs] = process.argv.slice(2)
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 720, height: 960 }, deviceScaleFactor: 1 })
  page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()) })
  page.on('pageerror', (e) => console.log('pageerror:', e.message))
  for (const job of jobs) {
    const [shot, k, name] = job.split(':')
    await page.goto(`http://localhost:4180/render.html?shot=${shot}&k=${k}${process.env.EXTRA ?? ''}`)
    await page.waitForFunction(() => window.done === true, null, { timeout: 120000 })
    await page.waitForTimeout(200)
    await page.locator('canvas').screenshot({ path: `${out}/${name}.png` })
    console.log('ok', name)
  }
  await browser.close()
})()
