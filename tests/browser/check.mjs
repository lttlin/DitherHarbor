// Optional Chromium smoke test. No server, installed packages or existing profile.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

const executable = process.argv[2]
assert.ok(executable, 'Pass the path to a Chromium executable as the first argument')
assert.ok(existsSync(executable), 'Chromium executable not found')
mkdirSync('output', { recursive: true })
const temp = mkdtempSync(resolve('output/ditherharbor-check-'))
const chrome = spawn(executable, [
  '--headless', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--disable-component-update', '--disable-sync',
  '--use-mock-keychain', '--password-store=basic',
  '--host-resolver-rules=MAP * ~NOTFOUND', '--remote-debugging-pipe',
  '--user-data-dir=' + temp, 'about:blank',
], {
  env: { HOME: temp, TMPDIR: temp },
  stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
})

// Chrome DevTools Protocol over pipes. The child owns this session exclusively.
const closed = once(chrome, 'close')
const calls = new Map()
const errors = []
let serial = 0, sessionId, buffer = ''
function call(method, params = {}, session = sessionId) {
  const id = ++serial
  return new Promise((resolve, reject) => {
    calls.set(id, { resolve, reject })
    const request = { id, method, params, sessionId: session || undefined }
    chrome.stdio[3].write(JSON.stringify(request) + '\0')
  })
}
chrome.stdio[4].setEncoding('utf8').on('data', data => {
  const lines = (buffer + data).split('\0')
  buffer = lines.pop()
  for (const line of lines) {
    const { id, result, error, method, params } = JSON.parse(line)
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text)
    const op = calls.get(id)
    if (!op) continue
    calls.delete(id)
    if (error) op.reject(Error(error.message))
    else op.resolve(result)
  }
})
chrome.on('exit', () => {
  for (const op of calls.values()) op.reject(Error('Browser exited'))
})
async function js(expression) {
  const { result, exceptionDetails } = await call('Runtime.evaluate', {
    expression, returnByValue: true, awaitPromise: true,
  })
  if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
  return result.value
}
async function until(predicate) {
  for (let i = 0; i < 100; i++) {
    await wait(30)
    if (await predicate()) return
  }
  throw Error('Timed out: ' + predicate)
}
async function navigate() {
  const url = pathToFileURL(resolve(process.argv[3] || 'index.html')).href
  await call('Page.navigate', { url })
  await until(() => js("document.readyState === 'complete' && !!document.getElementById('hex3')"))
}
const viewport = (width, height) => call('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: 1, mobile: width < 500,
})
const change = (id, value, type = 'change') => js(`{
  const el = document.getElementById('${id}')
  el.value = ${JSON.stringify(value)}
  el.dispatchEvent(new Event('${type}', { bubbles: true }))
}`)
async function key(key, windowsVirtualKeyCode) {
  for (const type of ['rawKeyDown', 'keyUp'])
    await call('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode })
}
async function drag(x, y, dx, dy) {
  for (let i = 0; i <= 6; i++) {
    await call('Input.dispatchTouchEvent', {
      type: i ? 'touchMove' : 'touchStart',
      touchPoints: [{ x: x + dx * i / 6, y: y + dy * i / 6 }],
    })
    await wait(20)
  }
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

async function layoutAndLanguage() {
  await call('Page.addScriptToEvaluateOnNewDocument', {
    source: "Object.defineProperty(navigator, 'languages', {value:['de', 'zh-Hant-CN'], configurable:true})",
  })
  await navigate()
  assert.equal(await js('document.documentElement.lang'), 'zh-Hant')
  for (const width of [320, 390, 1366]) {
    await viewport(width, 800)
    for (const lang of ['zh-Hans', 'zh-Hant', 'ja', 'ko', 'es', 'en']) {
      await change('lang', lang)
      assert.equal(await js('document.documentElement.lang'), lang)
      assert.equal(await js('document.body.scrollWidth'), width)
      assert.deepEqual(await js(`[...document.querySelectorAll('button,input,select')]
        .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.id)`), [])
    }
  }
  await navigate()
  assert.equal(await js("document.getElementById('lang').value"), 'en')
  await js("dispatchEvent(new Event('languagechange'))")
  assert.equal(await js('document.documentElement.lang'), 'en')
  await change('lang', 'auto')
  assert.equal(await js("localStorage.getItem('DitherHarbor.language.v1')"), null)
  assert.equal(await js('document.documentElement.lang'), 'zh-Hant')
  await js(`Object.defineProperty(navigator, 'languages', { value:['es-MX'] })
    dispatchEvent(new Event('languagechange'))`)
  assert.equal(await js('document.documentElement.lang'), 'es')
}

async function blockedStorage() {
  await call('Page.addScriptToEvaluateOnNewDocument', {
    source: `Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError') }
    })`,
  })
  await navigate()
  assert.equal(await js('document.documentElement.lang'), 'zh-Hant')
  await change('lang', 'ko')
  assert.equal(await js('document.documentElement.lang'), 'ko')
  await change('lang', 'auto')
  assert.equal(await js('document.documentElement.lang'), 'zh-Hant')
}

async function divider() {
  const { x, y, width } = await js("document.getElementById('comparison').getBoundingClientRect().toJSON()")
  const mouse = (type, share) => call('Input.dispatchMouseEvent', {
    type, x: x + width * share, y: y + 30, button: 'left', clickCount: 1,
  })
  await mouse('mousePressed', 0.34)
  await mouse('mouseMoved', 0.72)
  await mouse('mouseReleased', 0.72)
  const split = () => js("document.getElementById('split').valueAsNumber")
  assert.equal(await split(), 72)
  assert.equal(await js('document.activeElement.id'), 'split')
  await key('ArrowRight', 39)
  assert.equal(await split(), 73)
  await key('Home', 36)
  assert.equal(await split(), 0)
  await key('End', 35)
  assert.equal(await split(), 100)
  await change('reference', 'flat')
  assert.equal(await js("document.getElementById('flat').hidden"), false)
  await change('reference', 'original')
  await viewport(390, 700)
  await call('Emulation.setTouchEmulationEnabled', { enabled: true })
  await js('scrollTo(0, 0)')
  await drag(100, 340, 150, 2)
  const moved = await split()
  assert.ok(moved > 60 && moved < 70)
  await drag(150, 380, 2, -120)
  assert.ok(await js('scrollY > 0'))
  assert.equal(await split(), moved)
  await call('Emulation.setTouchEmulationEnabled', { enabled: false })
}

async function palette() {
  await change('set', 1)
  await change('color1', '#ffee33', 'input')
  await change('hex0', 'ED0000', 'input')
  await js("document.getElementById('hex0').focus()")
  await key('Tab', 9)
  assert.equal(await js('document.activeElement.id'), 'color1')
  assert.equal(await js("document.getElementById('hex0').value"), '#ed0000')
  await change('hex0', 'wrong', 'input')
  await change('lang', 'ja')
  assert.deepEqual(await js(`['set','color0','hex0','hex1'].map(id => document.getElementById(id).value)`),
    ['1', '#ed0000', 'wrong', '#ffee33'])
  assert.equal(await js("document.getElementById('save').disabled"), true)
  assert.equal(await js("document.getElementById('hex0').checkValidity()"), false)
  assert.match(await js("document.getElementById('inkError').textContent"), /インク/)
  await js("document.getElementById('hex0').focus()")
  await key('Escape', 27)
  assert.equal(await js("document.getElementById('hex0').value"), '#ed0000')
  assert.equal(await js("document.getElementById('hex0').checkValidity()"), true)
  assert.equal(await js("document.getElementById('save').disabled"), false)
  await js("document.getElementById('reset').click()")
  assert.equal(await js("document.getElementById('hex0').value"), '#111b24')
  assert.equal(await js("document.getElementById('reset').disabled"), true)
  assert.equal(await js('document.activeElement.id'), 'set')
}

async function filesAndExport() {
  await change('lang', 'en')
  await change('width', '160', 'input')
  await change('split', '100', 'input')
  await change('hex0', '#00ff00', 'input')
  await js(`
    window.loadSynthetic = async (width, height, type = 'image/png') => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.fillRect(0, 0, 1, 1)
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.fillRect(1, 0, 1, 1)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, type))
      const dt = new DataTransfer()
      dt.items.add(new File([width ? blob : 'invalid'], 'synthetic.png', { type }))
      const input = document.getElementById('file')
      input.files = dt.files
      input.dispatchEvent(new Event('change'))
    }
  `)
  const load = async (w, h, type = 'image/png') => {
    await js(`loadSynthetic(${w}, ${h}, '${type}')`)
    await until(() => js("!document.getElementById('save').disabled"))
  }
  const dimensions = () => js(`[
    document.getElementById('art').width, document.getElementById('art').height,
    document.getElementById('width').disabled, document.getElementById('file').value,
  ]`)
  await load(1, 1)
  assert.deepEqual(await dimensions(), [1, 1, true, ''])
  await load(3, 1)
  assert.deepEqual(await dimensions(), [3, 1, true, ''])
  await js("document.getElementById('save').click()")
  const png = resolve(temp, 'dither-harbor.png')
  await until(() => existsSync(png))
  const bytes = readFileSync(png)
  assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
  const exported = await js(`(async () => {
    const bytes = Uint8Array.from(atob('${bytes.toString('base64')}'), ch => ch.charCodeAt(0))
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.drawImage(image, 0, 0)
    return [image.width, image.height, ...ctx.getImageData(0, 0, 3, 1).data]
  })()`)
  // Converting premultiplied half-transparent colors can round RGB by one.
  assert.deepEqual(exported.slice(0, 6), [3, 1, 0, 255, 0, 255])
  assert.ok([251, 255, 212].every((v, i) => Math.abs(exported[6 + i] - v) <= 1))
  assert.deepEqual(exported.slice(9), [128, 0, 0, 0, 0])
  assert.equal(await js("document.getElementById('split').value"), '100')
  rmSync(png)
  await change('split', '50', 'input')
  await change('reference', 'flat')
  await js("document.getElementById('save').click()")
  await until(() => existsSync(png))
  assert.deepEqual(readFileSync(png), bytes)
  await load(0, 0)
  assert.match(await js("document.getElementById('status').textContent"), /Could not open/)
  assert.deepEqual(await dimensions(), [3, 1, true, ''])
  await load(81, 27)
  assert.deepEqual(await dimensions(), [81, 27, false, ''])
  await load(2000, 1000, 'image/jpeg')
  assert.deepEqual(await dimensions(), [160, 80, false, ''])
  assert.equal(await js("document.getElementById('source').width"), 1400)
  await load(41, 79, 'image/webp')
  assert.deepEqual(await dimensions(), [41, 79, true, ''])
  await js(`
    window.createImageBitmap = () => new Promise((_, reject) => { window.fail = reject })
    loadSynthetic(10, 10)
  `)
  await until(() => js('!!window.fail'))
  assert.ok(await js("document.getElementById('save').disabled"))
  await js("document.getElementById('demo').click(); window.fail(Error('stale'))")
  assert.deepEqual(await dimensions(), [160, 120, false, ''])
  assert.equal(await js("document.getElementById('status').textContent"), 'Valley sample')
  await js(`
    document.getElementById('art').toBlob = callback => callback(null)
    document.getElementById('save').click()
  `)
  assert.match(await js("document.getElementById('saveStatus').textContent"), /failed/)
  assert.equal(await js("document.getElementById('save').disabled"), false)
}

const timeout = setTimeout(() => chrome.kill(), 30000)
try {
  const { targetInfos } = await call('Target.getTargets')
  const targetId = targetInfos.find(t => t.type === 'page').targetId
  sessionId = (await call('Target.attachToTarget', { targetId, flatten: true })).sessionId
  await call('Runtime.enable')
  await call('Page.enable')
  await call('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: temp }, null)
  for (const run of [layoutAndLanguage, divider, palette, filesAndExport, blockedStorage]) {
    await run()
    assert.deepEqual(errors, [])
    console.log('OK', run.name)
  }
} finally {
  if (chrome.pid && chrome.exitCode === null && !chrome.signalCode) {
    await call('Browser.close', {}, null)
    await closed
  }
  clearTimeout(timeout)
  rmSync(temp, { recursive: true, maxRetries: 3 })
}
