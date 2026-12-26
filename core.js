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
      const luma = pixels[i] * 0.21 + pixels[i + 1] * 0.72 + pixels[i + 2] * 0.07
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
    level, parseInk, parseStrength, otherAlgorithm, visibility, palettes, printPixels,
    fitImage, splitPercent,
  }
