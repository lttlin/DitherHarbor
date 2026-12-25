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

// Only RGB changes. In particular, transparent pixels never become paper.
function printPixels(pixels, width, colors, strength) {
  const rgb = colors.map((color) =>
    color.slice(1).match(/../g).map((part) => parseInt(part, 16)),
  )
  for (let i = 0; i < pixels.length; i += 4) {
    const x = (i / 4) % width
    const y = Math.floor(i / 4 / width)
    const luma = pixels[i] * 0.21 + pixels[i + 1] * 0.72 + pixels[i + 2] * 0.07
    const offset = matrix[(y % 4) * 4 + (x % 4)]
    pixels.set(rgb[level(luma, offset, strength)], i)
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
  module.exports = { level, parseInk, palettes, printPixels, fitImage, splitPercent }
