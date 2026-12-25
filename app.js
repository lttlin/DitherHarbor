'use strict'

const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
const source = $('source')
const src = source.getContext('2d')
const art = $('art')
const printCtx = art.getContext('2d', { willReadFrequently: true })
const colors = [...palettes[0]]
let language, fileName = '', loadState = '', saveState = ''
let epoch = 0, preferredWidth = val('width')

function t(key, params = {}) {
  return messages[language][key].replace(/\{(\w+)\}/g, (_, name) => params[name])
}

function translate() {
  const choice = $('lang').value
  language = choice === 'auto'
    ? detectLanguage(navigator.languages, navigator.language)
    : choice
  document.documentElement.lang = language
  document.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = t(el.dataset.text)
  })
  document.querySelectorAll('[data-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.label))
  })
  editors.forEach(({ color, hex }, i) => {
    color.setAttribute('aria-label', t('color', { n: i + 1 }))
    hex.setAttribute('aria-label', t('hex', { n: i + 1 }))
  })
  $('limits').textContent = t('limits', { size: t('pixels', { n: 1400 }) })
  showSplit()
  showSize()
  showStatus()
}

function setStatus(id, text, error = false) {
  const el = $(id)
  if (el.textContent !== text) el.textContent = text
  el.classList.toggle('error', error)
}

function showStatus() {
  const name = fileName || t('sample')
  setStatus('status', loadState ? t(loadState, { name }) : name, loadState === 'invalid')
  setStatus('saveStatus', saveState ? t(saveState) : '', saveState === 'failed')
  let firstError = ''
  editors.forEach(({ hex }, i) => {
    const error = parseInk(hex.value) ? '' : t('inkError', { n: i + 1 })
    hex.setCustomValidity(error)
    hex.setAttribute('aria-invalid', String(!!error))
    firstError ||= error
  })
  setStatus('inkError', firstError, !!firstError)
  $('reset').disabled = !firstError && colors.every((ink, i) => ink === palettes[val('set')][i])
  $('save').disabled = !!firstError || loadState === 'loading' || saveState === 'saving'
}

function showSize() {
  const size = t('pixels', { n: art.width + ' × ' + art.height })
  $('exportHint').textContent = t('exportHint', { size })
  for (const id of ['width', 'strength']) {
    const label = t(id === 'width' ? 'pixels' : 'percent', { n: val(id) })
    $(id + 'Value').textContent = label
    $(id).setAttribute('aria-valuetext', label)
  }
}

function showSplit() {
  const left = $('reference').value
  const share = t('percent', { n: val('split') })
  $('source').hidden = left !== 'original'
  $('flat').hidden = left !== 'flat'
  $('comparison').style.setProperty('--split', val('split') + '%')
  $('comparison').setAttribute('aria-label', t('comparison', { left: t(left), share }))
  $('splitValue').textContent = share
  $('split').setAttribute('aria-valuetext', t(left) + ' ' + share)
}

// The preview only clips layers in CSS. The export canvas always contains the
// complete print, even with the divider at the far right.
function render() {
  const { width, height } = fitImage(source.width, source.height, val('width'))
  art.width = width
  art.height = height
  $('comparison').style.setProperty('--ratio', width / height)
  printCtx.drawImage(source, 0, 0, width, height)
  const image = printCtx.getImageData(0, 0, width, height)
  if ($('reference').value === 'flat') {
    const flat = $('flat')
    flat.width = width
    flat.height = height
    const copy = new ImageData(image.data.slice(), width, height)
    printPixels(copy.data, width, colors, 0)
    flat.getContext('2d').putImageData(copy, 0, 0)
  }
  printPixels(image.data, width, colors, val('strength') / 100)
  printCtx.putImageData(image, 0, 0)
  showSize()
}

function updatePrint() {
  if (saveState !== 'saving') saveState = ''
  render()
  showStatus()
}

function createEditor(ink, i) {
  const wrapper = document.createElement('div')
  const color = document.createElement('input')
  const hex = document.createElement('input')
  color.type = 'color'
  color.id = 'color' + i
  hex.type = 'text'
  hex.id = 'hex' + i
  hex.spellcheck = false
  hex.autocomplete = 'off'
  hex.setAttribute('autocapitalize', 'off')
  color.value = hex.value = ink
  wrapper.append(color, hex)
  $('inks').append(wrapper)

  function edit(value) {
    const valid = parseInk(value)
    if (valid && valid !== colors[i]) {
      colors[i] = color.value = valid
      updatePrint()
    } else {
      showStatus()
    }
  }
  color.oninput = color.onchange = () => {
    hex.value = color.value
    edit(hex.value)
  }
  hex.oninput = () => edit(hex.value)
  hex.onblur = () => {
    if (parseInk(hex.value)) hex.value = colors[i]
  }
  hex.onkeydown = (event) => {
    if (event.key === 'Escape') {
      hex.value = colors[i]
      edit(hex.value)
      hex.select()
    }
    if (event.key === 'Enter' && parseInk(hex.value)) {
      hex.value = colors[i]
      hex.select()
    }
  }
  return { color, hex }
}

const editors = colors.map(createEditor)
function resetInks() {
  editors.forEach(({ color, hex }, i) => {
    colors[i] = color.value = hex.value = palettes[val('set')][i]
  })
  updatePrint()
}

function imageReady(name) {
  fileName = name
  loadState = saveState = ''
  const limit = Math.min(640, Math.max(source.width, source.height))
  const width = $('width')
  width.min = Math.min(80, limit)
  width.max = limit
  width.step = limit === 640 ? 8 : 1
  width.value = Math.min(preferredWidth, limit)
  width.disabled = limit <= 80
  $('small').hidden = !width.disabled
  updatePrint()
}

function sample() {
  epoch++
  $('file').value = ''
  source.width = 800
  source.height = 600
  const g = src
  const col = g.createLinearGradient(0, 0, 0, 600)
  col.addColorStop(0, '#36325f')
  col.addColorStop(0.55, '#ff9867')
  col.addColorStop(1, '#fae492')
  g.fillStyle = col
  g.fillRect(0, 0, 800, 600)
  g.fillStyle = '#fff8b8'
  g.beginPath()
  g.arc(511, 222, 121, 0, Math.PI * 2)
  g.fill()
  let r = 94
  function noise() {
    r = (Math.imul(1664525, r) + 1013904223) >>> 0
    return r / 4294967296
  }
  for (let i = 0; i < 5; i++) {
    g.fillStyle = ['#cb6561', '#9d455a', '#70305a', '#392955', '#181735'][i]
    g.beginPath()
    g.moveTo(-1, 601)
    let y = 0
    for (let x = -1; x < 802; x += 2) {
      y = y * 0.928 + (noise() - 0.5) * 11
      const h =
        288 +
        72 * i +
        Math.sin(x / 106 + i * 4) * 66 +
        Math.sin(x / 43 + i) * 16 +
        y
      g.lineTo(x, h)
      if (i > 2 && noise() > 0.6) {
        const t = 22 + noise() * 44
        g.lineTo(x + 4, h - t)
        g.lineTo(x + 11, h + 3)
      }
    }
    g.lineTo(803, 601)
    g.fill()
  }
  imageReady('')
}

async function openImage() {
  const file = $('file').files[0]
  if (!file) return
  $('file').value = '' // Selecting the same file again must fire change.
  const ticket = ++epoch
  loadState = 'loading'
  saveState = ''
  showStatus()
  let bitmap
  try {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
        file.size > 16000000) throw new Error()
    bitmap = await createImageBitmap(file)
    if (ticket !== epoch) return
    const size = fitImage(bitmap.width, bitmap.height, 1400)
    source.width = size.width
    source.height = size.height
    src.drawImage(bitmap, 0, 0, size.width, size.height)
    imageReady(file.name)
  } catch {
    if (ticket !== epoch) return
    loadState = 'invalid'
    showStatus()
  } finally {
    bitmap?.close()
  }
}

function exportPNG() {
  if ($('save').disabled) return
  const ticket = epoch
  saveState = 'saving'
  showStatus()
  function finish(state) {
    if (ticket !== epoch) return
    saveState = state
    showStatus()
  }
  try {
    art.toBlob((blob) => {
      if (!blob) return finish('failed')
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'dither-harbor.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      finish('saved')
    }, 'image/png')
  } catch {
    finish('failed')
  }
}

function enableComparison(frame) {
  let drag
  function move(event) {
    if (!drag || event.pointerId !== drag.id) return
    if (drag.pending) {
      const dx = Math.abs(event.clientX - drag.x)
      const dy = Math.abs(event.clientY - drag.y)
      if (Math.max(dx, dy) < 6) return
      if (dy >= dx) {
        drag = null
        return
      }
      drag.pending = false
    }
    const { left, width } = frame.getBoundingClientRect()
    $('split').value = splitPercent(event.clientX, left, width)
    showSplit()
  }
  frame.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      pending: event.pointerType === 'touch',
    }
    frame.setPointerCapture(event.pointerId)
    if (!drag.pending) {
      event.preventDefault()
      $('split').focus({ preventScroll: true })
      move(event)
    }
  }
  frame.onpointermove = move
  frame.onpointerup = frame.onpointercancel = frame.onlostpointercapture = (event) => {
    if (drag?.id === event.pointerId) drag = null
  }
}

$('lang').value = readLanguage()
$('lang').onchange = () => {
  saveLanguage($('lang').value)
  translate()
}
window.addEventListener('languagechange', () => {
  if ($('lang').value === 'auto') translate()
})
$('demo').onclick = sample
$('open').onclick = () => $('file').click()
$('file').onchange = openImage
$('set').onchange = resetInks
$('reset').onclick = () => {
  resetInks()
  $('set').focus({ preventScroll: true })
}
$('width').oninput = () => {
  preferredWidth = val('width')
  updatePrint()
}
$('strength').oninput = updatePrint
$('split').oninput = showSplit
$('reference').onchange = () => {
  render()
  showSplit()
}
$('save').onclick = exportPNG
enableComparison($('comparison'))
translate()
sample()
