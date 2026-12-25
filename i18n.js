'use strict'

const languageKey = 'DitherHarbor.language.v1'
const messages = {
  en: {
    language: 'Language', auto: 'Auto', tagline: 'Four inks', github: 'DitherHarbor on GitHub',
    title: 'Print the sunset.',
    guide: 'Drag the divider to compare. Pick a palette, then click an ink or type a hex code.',
    preview: 'Image comparison', leftSide: 'Show on the left', original: 'Original',
    flat: 'Flat colors', result: 'Result', split: 'Left side of preview',
    comparison: 'Left: {left} ({share}). Right: four-ink result.',
    tools: 'Print settings', open: 'Open image', demo: 'Load sample',
    sample: 'Valley sample', loading: 'Opening image…',
    invalid: 'Could not open this file. Still showing {name}. Try a PNG, JPEG or WebP up to 16 MB.',
    palette: 'Ink set', reset: 'Reset inks', ferry: 'Ferry', fern: 'Fern', mono: 'Mono',
    inks: 'Four inks, darkest to lightest', color: 'Choose ink {n}', hex: 'Hex code for ink {n}',
    inkError: 'Ink {n} needs six hex digits, e.g. #132550. Press Esc to undo the edit.',
    edge: 'Long edge', small: 'This image is already small. Original size preserved.',
    strength: 'Dither', pixels: '{n} px', percent: '{n}%',
    save: 'Export full PNG', exportHint: '{size} · Full result, no divider',
    saving: 'Preparing PNG…', saved: 'PNG ready for download.', failed: 'PNG export failed. Try again.',
    limits: 'PNG / JPEG / WebP · Up to 16 MB · Working image up to {size}',
    privacy: 'Images stay in this browser.',
  },
  'zh-Hans': {
    language: '语言', auto: '自动', tagline: '四色印刷', github: '在 GitHub 查看 DitherHarbor',
    title: '把日落印成四色',
    guide: '拖动分界线对比原图和效果。选好预设后，点击色块调色，或直接输入十六进制色值。',
    preview: '画面对比', leftSide: '左侧显示内容', original: '原图',
    flat: '纯色块', result: '效果', split: '左侧画面占比',
    comparison: '左侧为{left}，占 {share}。右侧为四色效果。',
    tools: '印刷设置', open: '打开图片', demo: '载入样图',
    sample: '山谷样图', loading: '正在打开图片…',
    invalid: '无法打开该文件，仍显示「{name}」。请选用不超过 16 MB 的 PNG、JPEG 或 WebP 图片。',
    palette: '油墨预设', reset: '恢复预设', ferry: '海港', fern: '青苔', mono: '黑白',
    inks: '四种油墨，由暗到亮', color: '选择第 {n} 种油墨的颜色', hex: '第 {n} 种油墨的十六进制色值',
    inkError: '第 {n} 个色值需要六位十六进制数字，如 #132550。按 Esc 撤销本次输入。',
    edge: '长边', small: '图片较小，已保留原始尺寸。',
    strength: '抖动强度', pixels: '{n} 像素', percent: '{n}%',
    save: '导出完整 PNG', exportHint: '{size} · 仅导出整张效果图，不含分界线',
    saving: '正在生成 PNG…', saved: 'PNG 已生成，可供下载。', failed: 'PNG 导出失败，请重试。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 工作图长边上限 {size}',
    privacy: '图片仅在本机浏览器中处理。',
  },
  'zh-Hant': {
    language: '語言', auto: '自動', tagline: '四色印刷', github: '在 GitHub 上查看 DitherHarbor',
    title: '把夕陽印成四色',
    guide: '拖曳分隔線比較原圖與效果。選好預設後，點選色塊調色，或直接輸入十六進位色碼。',
    preview: '圖片比較', leftSide: '左側顯示內容', original: '原圖',
    flat: '純色塊', result: '效果', split: '左側畫面比例',
    comparison: '左側為{left}，佔 {share}。右側為四色效果。',
    tools: '印刷設定', open: '開啟圖片', demo: '載入範例',
    sample: '山谷範例', loading: '正在開啟圖片…',
    invalid: '無法開啟這個檔案，仍顯示「{name}」。請選擇不超過 16 MB 的 PNG、JPEG 或 WebP 圖片。',
    palette: '預設油墨', reset: '還原預設', ferry: '海港', fern: '青苔', mono: '黑白',
    inks: '四種油墨，由暗到亮', color: '選擇第 {n} 種油墨的顏色', hex: '第 {n} 種油墨的十六進位色碼',
    inkError: '第 {n} 個色碼需要六位十六進位數字，例如 #132550。按 Esc 取消這次輸入。',
    edge: '長邊', small: '圖片較小，已保留原始尺寸。',
    strength: '抖色強度', pixels: '{n} 像素', percent: '{n}%',
    save: '匯出完整 PNG', exportHint: '{size} · 匯出整張效果圖，不含分隔線',
    saving: '正在產生 PNG…', saved: 'PNG 已準備好，可供下載。', failed: 'PNG 匯出失敗，請再試一次。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 工作圖長邊上限 {size}',
    privacy: '圖片只在本機瀏覽器中處理。',
  },
  ja: {
    language: '言語', auto: '自動', tagline: '四色印刷', github: 'GitHub で DitherHarbor を見る',
    title: '夕焼けを四色で。',
    guide: '境界線をドラッグして見比べましょう。パレットを選び、色見本を押すか、16進数のカラーコードを入力して調整できます。',
    preview: '画像の比較', leftSide: '左側に表示する画像', original: '元の画像',
    flat: 'ベタ塗り', result: '仕上がり', split: '左側の表示割合',
    comparison: '左側は{left}（{share}）、右側は四色の仕上がりです。',
    tools: '印刷設定', open: '画像を開く', demo: '見本を読み込む',
    sample: '谷の見本画像', loading: '画像を開いています…',
    invalid: '開けないファイルです。「{name}」を引き続き表示します。16 MB 以下の PNG、JPEG、WebP を選んでください。',
    palette: 'インクセット', reset: '元の配色に戻す', ferry: '港', fern: 'シダ', mono: 'モノクロ',
    inks: '暗い順に並んだ四色のインク', color: 'インク {n} の色を選択', hex: 'インク {n} の16進カラーコード',
    inkError: 'インク {n} は #132550 のように16進数6桁で入力してください。Esc キーで入力を取り消せます。',
    edge: '長辺', small: '小さい画像のため元のサイズを維持します。',
    strength: 'ディザの強さ', pixels: '{n} ピクセル', percent: '{n}%',
    save: '全体を PNG で保存', exportHint: '{size} · 境界線を除いた仕上がり全体',
    saving: 'PNG を作成中…', saved: 'PNG のダウンロード準備ができました。', failed: 'PNG の保存に失敗しました。もう一度お試しください。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 作業画像の長辺は最大 {size}',
    privacy: '画像はこのブラウザ内でのみ処理されます。',
  },
  ko: {
    language: '언어', auto: '자동', tagline: '4색 인쇄', github: 'GitHub에서 DitherHarbor 보기',
    title: '노을을 네 가지 색으로.',
    guide: '경계선을 드래그해 비교하세요. 팔레트를 고른 뒤 색상 칸을 누르거나 16진수 색상 코드를 입력하세요.',
    preview: '이미지 비교', leftSide: '왼쪽에 표시할 이미지', original: '원본',
    flat: '단색 면', result: '결과', split: '왼쪽 이미지 비율',
    comparison: '왼쪽은 {left}({share}), 오른쪽은 4색 변환 결과입니다.',
    tools: '인쇄 설정', open: '이미지 열기', demo: '예제 불러오기',
    sample: '계곡 예제 이미지', loading: '이미지를 여는 중…',
    invalid: '파일을 열 수 없어 ‘{name}’ 이미지를 유지합니다. 16 MB 이하의 PNG, JPEG 또는 WebP를 선택하세요.',
    palette: '잉크 세트', reset: '기본색 복원', ferry: '항구', fern: '고사리', mono: '흑백',
    inks: '어두운색부터 밝은색 순으로 정렬된 잉크 네 가지', color: '잉크 {n} 색상 선택', hex: '잉크 {n}의 16진수 색상 코드',
    inkError: '잉크 {n}에 #132550처럼 16진수 여섯 자리를 입력하세요. Esc 키를 누르면 입력을 취소합니다.',
    edge: '긴 변', small: '작은 이미지여서 원래 크기를 유지합니다.',
    strength: '디더링 강도', pixels: '{n}픽셀', percent: '{n}%',
    save: '전체 PNG 내보내기', exportHint: '{size} · 경계선을 제외한 전체 결과',
    saving: 'PNG 만드는 중…', saved: 'PNG 다운로드 준비가 끝났습니다.', failed: 'PNG 내보내기에 실패했습니다. 다시 시도하세요.',
    limits: 'PNG / JPEG / WebP · 최대 16 MB · 작업 이미지 긴 변 최대 {size}',
    privacy: '이미지는 이 브라우저 안에서만 처리됩니다.',
  },
  es: {
    language: 'Idioma', auto: 'Automático', tagline: 'Cuatro tintas', github: 'DitherHarbor en GitHub',
    title: 'Imprime el atardecer.',
    guide: 'Arrastra la línea para comparar. Elige una paleta y pulsa un color o escribe su código hexadecimal.',
    preview: 'Comparación de imágenes', leftSide: 'Imagen de la izquierda', original: 'Original',
    flat: 'Colores planos', result: 'Resultado', split: 'Porcentaje de la izquierda',
    comparison: 'Izquierda: {left} ({share}). Derecha: resultado en cuatro tintas.',
    tools: 'Ajustes de impresión', open: 'Abrir imagen', demo: 'Cargar ejemplo',
    sample: 'Ejemplo del valle', loading: 'Abriendo imagen…',
    invalid: 'No se pudo abrir el archivo. Se conserva «{name}». Elige un PNG, JPEG o WebP de hasta 16 MB.',
    palette: 'Paleta de tintas', reset: 'Restablecer tintas', ferry: 'Puerto', fern: 'Helecho', mono: 'Monocromo',
    inks: 'Cuatro tintas, de la más oscura a la más clara', color: 'Elegir la tinta {n}', hex: 'Código hexadecimal de la tinta {n}',
    inkError: 'La tinta {n} requiere seis dígitos hexadecimales, como #132550. Pulsa Esc para deshacer el cambio.',
    edge: 'Lado largo', small: 'La imagen es pequeña y se conserva su tamaño original.',
    strength: 'Intensidad del tramado', pixels: '{n} px', percent: '{n} %',
    save: 'Exportar PNG completo', exportHint: '{size} · Resultado completo sin línea divisoria',
    saving: 'Preparando el PNG…', saved: 'PNG listo para descargar.', failed: 'No se pudo exportar el PNG. Inténtalo de nuevo.',
    limits: 'PNG / JPEG / WebP · Hasta 16 MB · Imagen de trabajo de hasta {size}',
    privacy: 'Las imágenes se procesan solo en este navegador.',
  },
}

function detectLanguage(languages, fallback) {
  for (const tag of [...(languages || []), fallback]) {
    if (!tag) continue
    const [base, ...parts] = tag.toLowerCase().replaceAll('_', '-').split('-')
    if (base === 'zh') {
      if (parts[0] === 'hans') return 'zh-Hans'
      if (parts[0] === 'hant') return 'zh-Hant'
      return ['tw', 'hk', 'mo'].includes(parts[0]) ? 'zh-Hant' : 'zh-Hans'
    }
    if (Object.hasOwn(messages, base)) return base
  }
  return 'en'
}

function readLanguage() {
  try {
    const saved = localStorage.getItem(languageKey)
    if (Object.hasOwn(messages, saved)) return saved
  } catch {
    // Local files and private browsing may have no storage.
  }
  return 'auto'
}

function saveLanguage(choice) {
  try {
    if (choice === 'auto') localStorage.removeItem(languageKey)
    else localStorage.setItem(languageKey, choice)
  } catch {
    // The selector remains the source of truth for the current session.
  }
}

if (typeof module !== 'undefined')
  module.exports = { messages, detectLanguage, languageKey, readLanguage, saveLanguage }
