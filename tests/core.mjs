import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { level } = core
test('DitherHarbor · level', () => {
  assert.equal(level(255, 15, 1.5), 3)
  assert.equal(level(0, 0, 1.5), 0)
  assert.equal(level(127, 0, 0), level(127, 15, 0))
})

const { parseInk, palettes, printPixels, fitImage, splitPercent } = core

test('ink values accept six hex digits, normalize case and reject partial or extra input', () => {
  assert.equal(parseInk(' #1FC2d0 '), '#1fc2d0')
  assert.equal(parseInk('000000'), '#000000')
  assert.equal(parseInk('#FFFFFF'), '#ffffff')
  for (const bad of ['', '#', '#fff', '00000', '#12345g', '##123456', '12345678', '123456!', '123 456']) {
    assert.equal(parseInk(bad), null, bad)
  }
})

test('presets keep their four original colors from shadows to highlights', () => {
  assert.deepEqual(palettes, [
    ['#132550', '#e24038', '#ffad5c', '#fff1cc'],
    ['#111b24', '#246550', '#a2be60', '#fbffd4'],
    ['#171717', '#606060', '#aaa9a4', '#ffffff'],
  ])
  for (const palette of palettes) {
    const pixels = new Uint8ClampedArray([0, 85, 170, 255].flatMap((x) => [x, x, x, 255]))
    printPixels(pixels, 4, palette, 0)
    for (let i = 0; i < 4; i++) {
      const rgb = pixels.slice(4 * i, 4 * i + 3)
      assert.equal('#' + Buffer.from(rgb).toString('hex'), palette[i])
    }
  }
})

test('Bayer print repeats every four pixels on both axes, preserves alpha and supports flat bands', () => {
  const pixels = new Uint8ClampedArray(8 * 8 * 4)
  const colors = ['#000000', '#010101', '#020202', '#030303']
  const rows = ['12121212', '21212121', '12121212', '21212121']
  for (let i = 0; i < 64; i++) pixels.set([127, 127, 127, i * 4], i * 4)
  const flat = pixels.slice()
  printPixels(flat, 8, colors, 0)
  printPixels(pixels, 8, colors, 1)
  for (let i = 0; i < 64; i++) {
    const ink = Number(rows[Math.floor(i / 8) % 4][i % 8])
    assert.deepEqual([...pixels.slice(i * 4, i * 4 + 4)], [ink, ink, ink, i * 4])
    assert.deepEqual([...flat.slice(i * 4, i * 4 + 4)], [1, 1, 1, i * 4])
  }
})

test('one-pixel print uses custom RGB at the luminance limits without changing alpha', () => {
  const inks = ['#abc123', '#123456', '#172839', '#000001']
  for (const [value, alpha, expected] of [[0, 0, [171, 193, 35]], [255, 128, [0, 0, 1]]]) {
    const pixel = new Uint8ClampedArray([value, value, value, alpha])
    printPixels(pixel, 1, inks, 1)
    assert.deepEqual([...pixel], [...expected, alpha])
  }
})

test('fitting preserves aspect, never upscales and keeps both dimensions positive', () => {
  assert.deepEqual(fitImage(800, 600, 360), { width: 360, height: 270 })
  assert.deepEqual(fitImage(2000, 4000, 1400), { width: 700, height: 1400 })
  assert.deepEqual(fitImage(1, 1400, 80), { width: 1, height: 80 })
  assert.deepEqual(fitImage(1400, 1, 640), { width: 640, height: 1 })
  assert.deepEqual(fitImage(1, 1, 360), { width: 1, height: 1 })
  assert.deepEqual(fitImage(43, 17, 360), { width: 43, height: 17 })
})

test('drag uses image bounds, rounds percentages and clamps beyond either edge', () => {
  for (const [x, expected] of [[-2, 0], [60, 0], [161, 34], [210, 50], [360, 100], [500, 100]]) {
    assert.equal(splitPercent(x, 60, 300), expected)
  }
})
