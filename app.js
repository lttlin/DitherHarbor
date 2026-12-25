'use strict'
const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
let cn = navigator.language.toLowerCase().startsWith('zh')
const tr = (en, zh) => (cn ? zh : en)
function update() {
  document.documentElement.lang = tr('en', 'zh')
  $('lang').textContent = tr('中文', 'EN')
  document
    .querySelectorAll('input[type=range]')
    .forEach((el) => ($(el.id + 'Value').textContent = el.value))
  render()
}
function init() {
  $('lang').onclick = () => {
    cn = !cn
    update()
  }
  document.querySelector('main').addEventListener('input', (event) => {
    if (event.target.type !== 'file') update()
  })
  update()
}
function download(name, data, type) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

const source = document.createElement('canvas')
const src = source.getContext('2d', { willReadFrequently: true })
let invalid = false,
  epoch = 0
function sample() {
  epoch++
  $('file').value = ''
  invalid = false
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
  update()
}
$('demo').onclick = sample
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  const k = ++epoch
  try {
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 16000000
    )
      throw Error()
    const bmp = await createImageBitmap(file)
    if (k !== epoch) {
      bmp.close()
      return
    }
    const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height))
    source.width = Math.max(1, Math.round(bmp.width * s))
    source.height = Math.max(1, Math.round(bmp.height * s))
    src.drawImage(bmp, 0, 0, source.width, source.height)
    bmp.close()
    invalid = false
  } catch {
    invalid = true
  }
  update()
}
function png(canvas, name) {
  canvas.toBlob((blob) => {
    if (blob) download(name + '.png', blob)
    else $('status').textContent = tr('PNG export failed', 'PNG 导出失败')
  })
}

const palettes = [
  ['132550', 'e24038', 'ffad5c', 'fff1cc'],
  ['111b24', '246550', 'a2be60', 'fbffd4'],
  ['171717', '606060', 'aaa9a4', 'ffffff'],
]
const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function render(all = false) {
  const colors = palettes[val('set')],
    rgb = colors.map((c) => c.match(/../g).map((x) => parseInt(x, 16)))
  $('inks').innerHTML = colors
    .map((c) => '<div style="background:#' + c + '"></div>')
    .join('')
  const scale = val('width') / Math.max(source.width, source.height)
  const art = $('art'),
    g = art.getContext('2d', { willReadFrequently: true })
  const w = (art.width = Math.max(1, Math.round(source.width * scale))),
    h = (art.height = Math.max(1, Math.round(source.height * scale)))
  g.drawImage(source, 0, 0, w, h)
  const data = g.getImageData(0, 0, w, h),
    v = data.data
  const split = all ? 0 : Math.round((w * val('split')) / 100),
    s = val('strength') / 100
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        l = v[i] * 0.21 + v[i + 1] * 0.72 + v[i + 2] * 0.07
      v.set(rgb[level(l, matrix[(y % 4) * 4 + (x % 4)], x < split ? 0 : s)], i)
    }
  g.putImageData(data, 0, 0)
  if (split > 0 && split < w) {
    g.fillStyle = '#ffffff'
    g.fillRect(split, 0, 1, h)
  }
  $('status').textContent = invalid
    ? tr(
        'Unsupported file. Previous image retained.',
        '文件不受支持，已保留原图',
      )
    : w + ' × ' + h + ' px   /   ' + colors.map((c) => '#' + c).join(' ')
}
$('save').onclick = () => {
  render(true)
  png($('art'), 'dither-harbor')
  render()
}
sample()

init()
