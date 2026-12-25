'use strict'
function level(luma, offset, strength) {
  return Math.max(
    0,
    Math.min(
      3,
      Math.round((3 * luma) / 255 + ((offset + 0.5) / 16 - 0.5) * strength),
    ),
  )
}
if (typeof module !== 'undefined') module.exports = { level }
