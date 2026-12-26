import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'

const { printPixels, palettes, otherAlgorithm, parseStrength } = core
const indices = ['#000000', '#010101', '#020202', '#030303']

function gray(values, alpha = []) {
  return new Uint8ClampedArray(values.flatMap((v, i) => [v, v, v, alpha[i] ?? 255]))
}

function tones(input, width, strength = 1, method = 'floyd') {
  const pixels = input.slice()
  printPixels(pixels, width, indices, strength, method)
  return [...pixels.filter((_, i) => i % 4 === 0)]
}

test('strength allows whole percentages including both limits and rejects invalid drafts', () => {
  for (const n of [0, 1, 73, 99, 100, 101, 150]) assert.equal(parseStrength(String(n)), n)
  for (const bad of ['', '  ', '-1', '0.5', '151', 'NaN', 'Infinity', '21%']) {
    assert.equal(parseStrength(bad), null)
  }
  // A one-point change crosses the second pixel's quantization threshold.
  const pair = gray([40, 30])
  assert.deepEqual(tones(pair, 2, 0.71), [0, 0])
  assert.deepEqual(tones(pair, 2, 0.72), [0, 1])
})

test('visibility distinguishes blank, isolated and multiple visible pixels after scaling', () => {
  assert.equal(core.visibility(gray([80, 222], [0, 0])), 'empty')
  assert.equal(core.visibility(gray([80, 222], [0, 1])), 'single')
  assert.equal(core.visibility(gray([80, 222, 0], [255, 0, 128])), 'multiple')
})

test('the comparison swaps the methods and uses exactly the same complete print on either side', () => {
  const ramp = gray(Array.from({ length: 48 }, (_, i) => 30 * (i % 8)))
  const patterns = {
    bayer: ['00011223', '00112232', '01011223', '00112222', '00011223', '00112232'],
    floyd: ['00111223', '00112222', '01111223', '00111222', '00111223', '00111222'],
  }
  for (const method of ['bayer', 'floyd']) {
    const other = otherAlgorithm(method)
    assert.notEqual(other, method)
    assert.equal(otherAlgorithm(other), method)
    assert.equal(tones(ramp, 8, 1, method).join(''), patterns[method].join(''))
    assert.equal(tones(ramp, 8, 1, other).join(''), patterns[other].join(''))
    assert.deepEqual(tones(ramp, 8, 0, method), tones(ramp, 8, 0, other))
  }
})

test('Floyd–Steinberg distributes signed error to the four correct neighbors', () => {
  // An isolated source at (1,0) contributes 40 * weight / 16. Probe one
  // brightness unit either side of the 42.5 threshold at each neighbor.
  for (const [target, weight] of [[2, 7], [3, 3], [4, 5], [5, 1]]) {
    for (const sign of [-1, 1]) {
      const values = [0, 40, 0, 0, 0, 0]
      const alpha = [0, 255, 0, 0, 0, 0]
      values[target] = 42.5 - 40 * weight / 16 + sign
      alpha[target] = 255
      assert.equal(tones(gray(values, alpha), 3)[target], sign === 1 ? 1 : 0)
    }
  }
  assert.deepEqual(tones(gray([45, 59]), 2), [1, 0])
})

test('transparent gaps stop diffusion and partially transparent edges attenuate it', () => {
  for (const hidden of [0, 40, 127, 243]) {
    const pixels = gray([40, hidden, 41], [255, 0, 255])
    for (const width of [1, 3]) assert.equal(tones(pixels, width)[2], 0)
  }
  assert.equal(tones(gray([40, 32], [255, 255]), 2)[1], 1)
  assert.equal(tones(gray([40, 32], [128, 255]), 2)[1], 0)
  assert.equal(tones(gray([40, 35], [128, 255]), 2)[1], 1)
  assert.equal(tones(gray([40, 35], [0, 255]), 2)[1], 0)
})

test('one-pixel images, thin columns and row edges never receive wrapped error', () => {
  for (const strength of [0, 0.37, 1, 1.5]) {
    assert.deepEqual(tones(gray([127], [128]), 1, strength), [1])
  }
  assert.deepEqual(tones(gray([40, 31]), 1), [0, 1])
  assert.deepEqual(tones(gray([0, 0, 40, 40, 0, 0]), 3).slice(0, 4), [0, 0, 0, 0])
  assert.throws(() => tones(gray([40]), 0), RangeError)
  assert.throws(() => tones(gray([40]), 2), RangeError)
})

test('maximum output at 150% stays within four custom inks and preserves every alpha', () => {
  const colors = ['#ff0077', '#00ff66', '#0000ff', '#eef1fc']
  const allowed = new Set(colors.map(s => parseInt(s.slice(1), 16)))
  const pixels = new Uint8ClampedArray(640 * 640 * 4)
  for (let i = 0; i < pixels.length; i++) pixels[i] = (i * 73 + i % 251) % 256
  const original = pixels.slice()
  printPixels(pixels, 640, colors, 1.5, 'floyd')
  for (let i = 0; i < pixels.length; i += 4) {
    const color = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]
    assert.ok(allowed.has(color))
    assert.equal(pixels[i + 3], original[i + 3])
  }
  const repeat = original.slice()
  printPixels(original, 640, palettes[1], 1, 'floyd')
  printPixels(repeat, 640, colors, 1.5, 'floyd')
  assert.deepEqual(repeat, pixels)
})
