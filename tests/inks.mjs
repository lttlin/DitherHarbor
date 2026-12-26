import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'

const { suggestInks, createInkState, luminance, palettes, printPixels } = core
const rgb = ink => ink.match(/[0-9a-f]{2}/gi).map(v => parseInt(v, 16))
const pixels = (...inks) => new Uint8ClampedArray(inks.flatMap(ink => [...rgb(ink), 255]))

function checkInks(inks) {
  assert.equal(inks.length, 4)
  let previous = -1
  for (const ink of inks) {
    assert.match(ink, /^#[0-9a-f]{6}$/)
    const light = luminance(...rgb(ink))
    assert.ok(light > previous)
    previous = light
  }
}

test('four distinct source colors keep their exact values in the order used by both methods', () => {
  const ordered = ['#0000ff', '#ff0000', '#00ff00', '#fff000']
  const data = pixels(ordered[2], ordered[1], ordered[3], ordered[0])
  const original = data.slice()
  const result = suggestInks(data)
  assert.deepEqual(result, { inks: ordered, blended: false })
  assert.deepEqual(data, original)
  assert.deepEqual(suggestInks(pixels(...ordered)), result)
  for (const method of ['floyd', 'bayer']) {
    const ramp = pixels('#000000', '#555555', '#aaaaaa', '#ffffff')
    printPixels(ramp, 4, result.inks, 1, method)
    assert.deepEqual(ramp, pixels(...ordered))
  }
})

test('transparent pixels add no color, partial coverage weights the mean and faint single pixels work', () => {
  const clear = new Uint8ClampedArray([55, 99, 255, 0, 255, 0, 0, 0])
  assert.equal(suggestInks(clear), null)
  assert.equal(suggestInks(new Uint8ClampedArray()), null)
  const source = new Uint8ClampedArray([32, 32, 32, 255, 36, 36, 36, 85, 255, 255, 255, 255])
  assert.equal(suggestInks(source).inks[0], '#212121')
  assert.deepEqual(suggestInks(new Uint8ClampedArray([...clear, ...source])), suggestInks(source))
  const faint = new Uint8ClampedArray([11, 117, 199, 1])
  assert.ok(suggestInks(faint).inks.includes('#0b75c7'))
  assert.deepEqual(suggestInks(new Uint8ClampedArray([...source, ...faint])), suggestInks(source))
})

test('one to three tones, pure black, white and near-identical colors fill four ordered positions', () => {
  for (const ink of ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#818181']) {
    const { inks, blended } = suggestInks(pixels(ink))
    assert.ok(blended)
    checkInks(inks)
    assert.equal(inks[Math.round(luminance(...rgb(ink)) / 85)], ink)
  }
  assert.deepEqual(suggestInks(pixels('#000000', '#ffffff')).inks,
    ['#000000', '#555555', '#aaaaaa', '#ffffff'])
  for (const group of [
    ['#ff0000', '#00ff00', '#0000ff'],
    ['#010101', '#080808', '#131313'],
    ['#fefefe', '#fefeff', '#fdfdfd', '#f9f9f9'],
  ]) {
    const result = suggestInks(pixels(...group))
    checkInks(result.inks)
    assert.ok(result.blended)
  }
})

test('synthetic valley gradient, sun and ridges yield reproducible sample inks', () => {
  // Approximate visible areas at 1/100 scale without relying on canvas rasterization.
  const data = []
  for (let y = 0; y < 320; y++) {
    const f = (y + 0.5) / 330
    const count = y < 100 ? 8 : y < 280 ? 6 : Math.ceil((320 - y) / 10)
    const sky = [Math.round(54 + 201 * f), Math.round(50 + 102 * f), Math.round(95 + 8 * f)]
    for (let i = 0; i < count; i++) data.push(...sky, 255)
  }
  for (const [ink, area] of [
    ['#181735', 530], ['#392955', 550], ['#70305a', 350],
    ['#9d455a', 620], ['#cb6561', 510], ['#fff8b8', 250],
  ]) {
    const color = rgb(ink)
    for (let i = 0; i < area; i++) data.push(...color, 255)
  }
  const source = new Uint8ClampedArray(data)
  const expected = ['#181735', '#9d455a', '#e38a66', '#fff8b8']
  assert.deepEqual(suggestInks(source).inks, expected)
  const oldColors = new Uint32Array(pixels(...palettes[1]).buffer)
  const newColors = new Uint32Array(pixels(...expected).buffer)
  for (const method of ['bayer', 'floyd']) {
    const left = source.slice(), right = source.slice()
    printPixels(left, 10, palettes[1], 1.5, method)
    printPixels(right, 10, suggestInks(source).inks, 1.5, method)
    // Every dot changes to the corresponding ink, in the same position.
    const recolored = new Uint32Array(left.buffer).map(pixel => newColors[oldColors.indexOf(pixel)])
    assert.deepEqual(new Uint32Array(right.buffer), recolored)
  }
})

test('maximum working image accumulates alpha-weighted RGB sums without integer overflow', () => {
  const image = new Uint8ClampedArray(1400 * 1400 * 4).fill(255)
  image.set([0, 0, 0, 255])
  assert.deepEqual(suggestInks(image).inks, ['#000000', '#555555', '#aaaaaa', '#ffffff'])
})

test('preview, cancel, apply and undo preserve custom inks, split endpoints and immutable presets', () => {
  const preset = Object.freeze([...palettes[1]])
  const state = createInkState(preset)
  state.colors[1] = '#ff8844'
  const before = state.colors.slice()
  const suggestion = suggestInks(pixels('#000000', '#ffffff'))
  assert.equal(state.begin(null, 0), false)
  assert.equal(state.begin({ inks: before }, 0), false)
  assert.ok(state.begin(suggestion, 0))
  assert.deepEqual(state.colors, before)
  assert.equal(state.begin(suggestion, 50), false)
  assert.equal(state.finish(), 0)
  assert.deepEqual(state.colors, before)
  assert.equal(state.finish(true), null) // stale apply after cancellation or image change
  assert.equal(state.canUndo, false)
  assert.ok(state.begin(suggestion, 100))
  assert.equal(state.finish(true), 100)
  assert.deepEqual(state.colors, suggestion.inks)
  assert.equal(state.canUndo, true)
  assert.equal(state.begin(suggestion, 50), false)
  state.colors[0] = '#001122'
  assert.equal(suggestion.inks[0], '#000000')
  state.begin(suggestion, 37)
  assert.equal(state.undo(), false)
  assert.equal(state.finish(), 37)
  assert.equal(state.colors[0], '#001122')
  assert.equal(state.undo(), true)
  assert.deepEqual(state.colors, before)
  assert.equal(state.undo(), false)
  assert.deepEqual(palettes[1], preset)
})

test('a new preset discards stale undo history and preview never changes a preset', () => {
  const state = createInkState(palettes[0])
  const suggestion = suggestInks(pixels('#235680'))
  state.begin(suggestion, 34)
  state.reset(palettes[1])
  assert.deepEqual(state.colors, palettes[0])
  state.finish(true)
  state.reset(palettes[2])
  assert.deepEqual(state.colors, palettes[2])
  assert.equal(state.undo(), false)
})
