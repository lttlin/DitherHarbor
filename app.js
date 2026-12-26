'use strict'

const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
const source = $('source')
const src = source.getContext('2d')
const art = $('art')
const printCtx = art.getContext('2d', { willReadFrequently: true })
const inkState = createInkState(palettes[0])
const colors = inkState.colors
let suggestion, inkNotice = ''
const method = () => $('floyd').checked ? 'floyd' : 'bayer'
const comparing = () => !inkState.preview && $('reference').value === 'alternate'
let previousView = { reference: 'original', split: val('split') }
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
  $('resetStrength').title = t('resetStrength')
  showMethods()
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
  const previewing = !!inkState.preview
  let firstError = ''
  editors.forEach(({ color, hex }, i) => {
    color.disabled = hex.disabled = previewing
    const error = parseInk(hex.value) ? '' : t('inkError', { n: i + 1 })
    hex.setCustomValidity(error)
    hex.setAttribute('aria-invalid', String(!!error))
    firstError ||= error
  })
  setStatus('inkError', firstError, !!firstError)
  $('set').disabled = previewing
  const preset = palettes[val('set')]
  $('reset').disabled = previewing || (!firstError && colors.every((ink, i) => ink === preset[i]))
  const invalid = parseStrength($('strengthValue').value) === null
  const warning = invalid ? t('strengthError', { n: val('strength') }) : ''
  $('strengthValue').setCustomValidity(warning)
  $('strengthValue').setAttribute('aria-invalid', String(invalid))
  $('resetStrength').disabled = !invalid && val('strength') === 100
  setStatus('strengthError', warning, invalid)
  const blocked = invalid || !!firstError || loadState === 'loading' || saveState === 'saving'
  $('save').disabled = blocked || previewing
  $('suggest').disabled = blocked || previewing
  $('suggest').setAttribute('aria-expanded', String(previewing))
  $('applyInks').disabled = blocked || !previewing
  $('undoInks').hidden = !inkState.canUndo
  $('undoInks').disabled = blocked
  $('inkPreview').hidden = !previewing
  setStatus('inkStatus', inkNotice ? t(inkNotice) : '', inkNotice === 'suggestFailed')
}

function showSize() {
  const size = t('pixels', { n: art.width + ' × ' + art.height })
  const percent = t('percent', { n: val('strength') })
  $('exportHint').textContent = inkState.preview
    ? t('previewExport')
    : t('exportHint', { size, method: t(method()) })
  $('widthValue').textContent = t('pixels', { n: val('width') })
  $('width').setAttribute('aria-valuetext', $('widthValue').textContent)
  $('strength').setAttribute('aria-valuetext', percent)
  let hint = method() === 'floyd' ? 'floydHint' : 'bayerHint'
  if (coverage === 'empty') hint = 'emptyHint'
  else if (val('strength') === 0) hint = 'zeroHint'
  else if (coverage === 'single' && (method() === 'floyd' || comparing()))
    hint = 'singleHint'
  setStatus('modeHint', t(hint))
}

function showSplit() {
  const reference = $('reference').value
  const previewing = !!inkState.preview
  const left = t(previewing ? 'currentInks' : comparing() ? otherAlgorithm(method()) : reference)
  const right = previewing ? t('suggested') : t(method())
  const share = t('percent', { n: val('split') })
  if (!previewing && !comparing()) previousView = { reference, split: val('split') }
  $('source').hidden = previewing || reference !== 'original'
  $('flat').hidden = !$('source').hidden
  $('comparison').style.setProperty('--split', val('split') + '%')
  const description = t(previewing ? 'inkComparison' : 'comparison', { left, right, share })
  $('comparison').setAttribute('aria-label', description)
  $('splitValue').textContent = share
  $('split').setAttribute('aria-valuetext', left + ' ' + share)
}

function setReference(reference) {
  $('reference').value = reference
  $('split').value = comparing() ? 50 : previousView.split
  render()
}

function showMethods() {
  $('alternate').textContent = t(otherAlgorithm(method()))
  $('reference').hidden = !!inkState.preview
  $('currentInks').hidden = !inkState.preview
  $('result').textContent = inkState.preview ? t('suggested') : t(method())
  $('compareModes').disabled = !!inkState.preview
  $('compareModes').setAttribute('aria-pressed', String(comparing()))
  $('compareLabel').textContent = t(comparing() ? 'stopCompare' : 'compare')
}

// The preview only clips layers in CSS. The export canvas always contains the
// complete print, even with the divider at the far right.
let scaled, work, coverage
const painted = new Map()
function paint(canvas, algorithm, strength, inks = colors) {
  const settings = [algorithm, strength, ...inks].join('|')
  if (painted.get(canvas) === settings) return
  work.data.set(scaled.data)
  printPixels(work.data, canvas.width, inks, strength / 100, algorithm)
  canvas.getContext('2d').putImageData(work, 0, 0)
  painted.set(canvas, settings)
}

function render() {
  const { width, height } = fitImage(source.width, source.height, val('width'))
  // Resample only on a new source or size. Both layers read identical
  // unmodified pixels, even after repeated edits and method swaps.
  if (!scaled || scaled.width !== width || scaled.height !== height) {
    art.width = $('flat').width = width
    art.height = $('flat').height = height
    $('comparison').style.setProperty('--ratio', width / height)
    printCtx.drawImage(source, 0, 0, width, height)
    scaled = printCtx.getImageData(0, 0, width, height)
    coverage = visibility(scaled.data)
    work = printCtx.createImageData(width, height)
    painted.clear()
  }
  const strength = val('strength')
  if (inkState.preview) paint($('flat'), method(), strength)
  else if (comparing()) paint($('flat'), otherAlgorithm(method()), strength)
  else if ($('reference').value === 'flat') paint($('flat'), 'bayer', 0)
  paint(art, method(), strength, inkState.preview?.inks ?? colors)
  showMethods()
  showSplit()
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
    inkNotice = ''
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
function syncEditors() {
  editors.forEach(({ color, hex }, i) => {
    color.value = hex.value = colors[i]
  })
  updatePrint()
}

function resetInks() {
  inkNotice = ''
  inkState.reset(palettes[val('set')])
  syncEditors()
}

function previewInks() {
  if ($('suggest').disabled) return
  // Read the source once per image, independently of output size and method.
  if (suggestion === undefined) {
    try {
      suggestion = suggestInks(src.getImageData(0, 0, source.width, source.height).data)
    } catch {
      inkNotice = 'suggestFailed'
      showStatus()
      return
    }
  }
  if (!inkState.begin(suggestion, val('split'))) {
    inkNotice = suggestion ? 'sameInks' : 'noInks'
    showStatus()
    return
  }
  inkNotice = ''
  $('suggestedInks').replaceChildren(...suggestion.inks.map(ink => {
    const chip = document.createElement('span')
    chip.style.borderTopColor = ink
    chip.textContent = ink
    return chip
  }))
  $('blendHint').hidden = !suggestion.blended
  $('split').value = 50
  updatePrint()
  $('split').focus({ preventScroll: true })
  $('preview').scrollIntoView({ block: 'nearest' })
}

function finishPreview(apply) {
  if (!inkState.preview || (apply && $('applyInks').disabled)) return
  $('split').value = inkState.finish(apply)
  inkNotice = apply ? 'applied' : ''
  if (apply) syncEditors()
  else updatePrint()
  const next = $(apply ? 'undoInks' : 'suggest')
  if (next.disabled) $('strengthValue').focus()
  else next.focus()
}

function undoInks() {
  if ($('undoInks').disabled || !inkState.undo()) return
  inkNotice = 'restored'
  syncEditors()
  $('suggest').focus()
}

function discardPreview() {
  if (inkState.preview) $('split').value = inkState.finish()
  inkNotice = ''
}

function imageReady(name) {
  discardPreview()
  suggestion = undefined
  $('suggestedInks').replaceChildren()
  fileName = name
  loadState = saveState = ''
  scaled = null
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
  if (inkState.preview) {
    discardPreview()
    render()
  }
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
$('suggest').onclick = previewInks
$('applyInks').onclick = () => finishPreview(true)
$('cancelInks').onclick = () => finishPreview(false)
$('undoInks').onclick = undoInks
document.addEventListener('keydown', (event) => {
  if (inkState.preview && event.key === 'Escape' && !event.isComposing) finishPreview(false)
})
$('set').onchange = resetInks
$('reset').onclick = () => {
  resetInks()
  $('set').focus({ preventScroll: true })
}
$('width').oninput = () => {
  preferredWidth = val('width')
  updatePrint()
}
$('algorithm').onchange = updatePrint
$('strength').oninput = () => {
  $('strengthValue').value = $('strength').value
  updatePrint()
}
$('strengthValue').oninput = () => {
  const value = parseStrength($('strengthValue').value)
  if (value === null) {
    showStatus()
    return
  }
  $('strength').value = value
  updatePrint()
}
$('strengthValue').onkeydown = (event) => {
  if (event.key === 'Escape') {
    if (parseStrength($('strengthValue').value) === null) event.stopPropagation()
    $('strengthValue').value = $('strength').value
    showStatus()
  }
}
$('resetStrength').onclick = () => {
  $('strengthValue').value = $('strength').value = '100'
  updatePrint()
  $('strength').focus({ preventScroll: true })
}
$('split').oninput = showSplit
$('reference').onchange = () => setReference($('reference').value)
$('compareModes').onclick = () => setReference(comparing() ? previousView.reference : 'alternate')
$('save').onclick = exportPNG
enableComparison($('comparison'))
translate()
sample()
