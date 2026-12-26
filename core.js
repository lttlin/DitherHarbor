'use strict'

const palettes = [
  ['#132550', '#e24038', '#ffad5c', '#fff1cc'],
  ['#111b24', '#246550', '#a2be60', '#fbffd4'],
  ['#171717', '#606060', '#aaa9a4', '#ffffff'],
]
const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function parseInk(value) {
  const match = /^#?([a-f0-9]{6})$/i.exec(value.trim())
  return match ? '#' + match[1].toLowerCase() : null
}

function level(luma, offset, strength) {
  return Math.max(
    0,
    Math.min(
      3,
      Math.round((3 * luma) / 255 + ((offset + 0.5) / 16 - 0.5) * strength),
    ),
  )
}

function parseStrength(value) {
  if (value.trim() === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n >= 0 && n <= 150 ? n : null
}

function otherAlgorithm(algorithm) {
  return algorithm === 'floyd' ? 'bayer' : 'floyd'
}

// Stop at the second visible pixel. A normal image needs only two reads.
function visibility(pixels) {
  let found = false
  for (let i = 3; i < pixels.length; i += 4) {
    if (!pixels[i]) continue
    if (found) return 'multiple'
    found = true
  }
  return found ? 'single' : 'empty'
}

function luminance(r, g, b) {
  return r * 0.21 + g * 0.72 + b * 0.07
}

// Group similar RGB values in one pass. Integer, alpha-weighted totals keep
// the result independent of pixel order and bound memory even for photos.
function suggestInks(pixels) {
  const bins = new Float64Array(32 * 32 * 32 * 4)
  let maxAlpha = 0
  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3]
    if (!a) continue
    maxAlpha = Math.max(maxAlpha, a)
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
    const bin = ((r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3)) * 4
    bins[bin] += a
    bins[bin + 1] += r * a
    bins[bin + 2] += g * a
    bins[bin + 3] += b * a
  }
  if (!maxAlpha) return null

  const candidates = []
  for (let i = 0; i < bins.length; i += 4) {
    const weight = bins[i]
    if (weight < maxAlpha / 8) continue
    const rgb = [1, 2, 3].map(k => Math.round(bins[i + k] / weight))
    candidates.push({ rgb, light: luminance(...rgb), mass: Math.sqrt(weight), distance: Infinity })
  }

  // Start with the most common color. Favor well-represented colors far
  // from the existing inks, giving extra weight to separation in brightness.
  const anchors = []
  while (anchors.length < 4) {
    let best, score = 0
    const last = anchors.at(-1)
    for (const candidate of candidates) {
      if (last) {
        const delta = candidate.light - last.light
        const [r, g, b] = candidate.rgb
        const distance = (r - last.rgb[0]) ** 2 + (g - last.rgb[1]) ** 2 +
          (b - last.rgb[2]) ** 2 + 3 * delta ** 2
        candidate.distance = Math.abs(delta) < 12 ? 0 : Math.min(candidate.distance, distance)
      }
      const value = candidate.mass * (last ? candidate.distance : 1)
      if (value > score) {
        best = candidate
        score = value
      }
    }
    if (!best) break
    anchors.push(best)
  }
  anchors.sort((a, b) => a.light - b.light)
  return { inks: completeInks(anchors), blended: anchors.length < 4 }
}

// Put scarce source tones as close as possible to the renderer's four
// brightness levels, then interpolate gaps and extend the ends with tints.
function completeInks(anchors) {
  const stops = [{ slot: -1, rgb: [0, 0, 0] }]
  anchors.forEach(({ light, rgb }, i) => {
    const min = stops.at(-1).slot + 1
    const max = 4 - anchors.length + i
    const slot = Math.max(min, Math.min(max, Math.round(light / 85)))
    stops.push({ slot, rgb })
  })
  stops.push({ slot: 4, rgb: [255, 255, 255] })
  const inks = []
  for (let i = 1; i < stops.length; i++) {
    const left = stops[i - 1], right = stops[i]
    for (let slot = left.slot + 1; slot <= right.slot && slot < 4; slot++) {
      const ratio = (slot - left.slot) / (right.slot - left.slot)
      const rgb = left.rgb.map((v, k) => Math.round(v + ratio * (right.rgb[k] - v)))
      inks.push('#' + rgb.map(v => v.toString(16).padStart(2, '0')).join(''))
    }
  }
  return inks
}

// The editor owns the current array. A preview and its undo snapshot each
// keep their own copy so that neither can mutate a preset or a user's edits.
function createInkState(initial) {
  const colors = initial.slice()
  let preview = null, previous = null
  return {
    colors,
    get preview() { return preview },
    get canUndo() { return !!previous && !preview },
    begin(suggestion, split) {
      if (preview || !suggestion || suggestion.inks.every((ink, i) => ink === colors[i]))
        return false
      preview = { ...suggestion, inks: suggestion.inks.slice(), split }
      return true
    },
    finish(apply = false) {
      if (!preview) return null
      const { inks, split } = preview
      if (apply) {
        previous = colors.slice()
        colors.splice(0, 4, ...inks)
      }
      preview = null
      return split
    },
    undo() {
      if (!this.canUndo) return false
      colors.splice(0, 4, ...previous)
      previous = null
      return true
    },
    reset(preset) {
      if (preview) return
      colors.splice(0, 4, ...preset)
      previous = null
    },
  }
}

// Both methods quantize brightness to four ink positions. Changing the
// actual ink colors therefore never changes the placement of the dots.
function printPixels(pixels, width, colors, strength, algorithm = 'bayer') {
  if (!Number.isInteger(width) || width <= 0 || pixels.length % (width * 4))
    throw new RangeError('Expected complete RGBA rows')
  const rgb = colors.map((color) =>
    color.slice(1).match(/../g).map((part) => parseInt(part, 16)),
  )
  const diffuse = algorithm === 'floyd' && strength > 0
  // The two extra columns absorb edge weights without wrapping to a new row.
  let row = diffuse && new Float64Array(width + 2)
  let next = diffuse && new Float64Array(width + 2)
  const height = pixels.length / (4 * width)
  for (let y = 0, i = 0; y < height; y++) {
    const offset = (y % 4) * 4
    for (let x = 0; x < width; x++, i += 4) {
      const luma = luminance(pixels[i], pixels[i + 1], pixels[i + 2])
      let index
      if (diffuse) {
        const alpha = pixels[i + 3]
        // Clear pixels break the error path. Scale outgoing error at soft
        // edges, and bound feedback even at the maximum strength of 150%.
        const light = Math.max(0, Math.min(255, luma + (alpha ? row[x + 1] : 0)))
        index = Math.round(light / 85)
        const error = (light - index * 85) * strength * alpha / (255 * 16)
        row[x + 2] += error * 7
        next[x] += error * 3
        next[x + 1] += error * 5
        next[x + 2] += error
      } else {
        index = level(luma, matrix[offset + (x % 4)], strength)
      }
      const ink = rgb[index]
      pixels[i] = ink[0]
      pixels[i + 1] = ink[1]
      pixels[i + 2] = ink[2]
    }
    if (diffuse) {
      const used = row
      row = next
      next = used.fill(0)
    }
  }
}

function fitImage(width, height, limit) {
  const scale = Math.min(1, limit / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

function splitPercent(clientX, left, width) {
  return Math.max(0, Math.min(100, Math.round(((clientX - left) * 100) / width)))
}

if (typeof module !== 'undefined')
  module.exports = {
    level, parseInk, parseStrength, otherAlgorithm, visibility, luminance, suggestInks,
    createInkState, palettes, printPixels, fitImage, splitPercent,
  }
