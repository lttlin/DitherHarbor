'use strict'

const languageKey = 'DitherHarbor.language.v1'
const messages = {
  en: {
    language: 'Language', auto: 'Auto', tagline: 'Four inks', github: 'DitherHarbor on GitHub',
    title: 'Print the sunset.',
    guide: 'Drag the divider to compare. Pick a palette, then click an ink or type a hex code.',
    preview: 'Image comparison', leftSide: 'Show on the left', original: 'Original',
    flat: 'Flat colors', split: 'Left side of preview',
    comparison: '{left} on the left ({share}), {right} on the right for export.',
    method: 'Dithering', compare: 'Compare methods', stopCompare: 'End comparison',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: 'Ordered dots repeat every four pixels for a regular print texture.',
    floydHint: 'Spreading brightness errors to nearby pixels smooths out gradients.',
    zeroHint: 'At 0%, both methods give the same flat colors.',
    emptyHint: 'Every pixel is transparent at this size. The PNG will be transparent too.',
    singleHint: 'Only one pixel is visible. Floyd–Steinberg uses the nearest ink tone.',
    preciseStrength: 'Strength in percent', resetStrength: 'Reset strength to 100%',
    strengthError: 'Enter a whole number from 0 to 150. Esc restores {n}%.',
    tools: 'Print settings', open: 'Open image', demo: 'Load sample',
    sample: 'Valley sample', loading: 'Opening image…',
    invalid: 'Could not open this file. Still showing {name}. Try a PNG, JPEG or WebP up to 16 MB.',
    palette: 'Ink set', reset: 'Reset inks', ferry: 'Ferry', fern: 'Fern', mono: 'Mono',
    inks: 'Four inks, darkest to lightest', color: 'Choose ink {n}', hex: 'Hex code for ink {n}',
    inkError: 'Ink {n} needs six hex digits, e.g. #132550. Press Esc to undo the edit.',
    edge: 'Long edge', small: 'This image is already small. Original size preserved.',
    strength: 'Strength', pixels: '{n} px', percent: '{n}%',
    save: 'Export full PNG', exportHint: '{size} · {method} across the full image, no divider',
    saving: 'Preparing PNG…', saved: 'PNG ready for download.', failed: 'PNG export failed. Try again.',
    limits: 'PNG / JPEG / WebP · Up to 16 MB · Working image up to {size}',
    privacy: 'Images stay in this browser.',
  },
  'zh-Hans': {
    language: '语言', auto: '自动', tagline: '四色印刷', github: '在 GitHub 查看 DitherHarbor',
    title: '把日落印成四色',
    guide: '拖动分界线对比画面。选好预设后，点击色块调色，或直接输入十六进制色值。',
    preview: '画面对比', leftSide: '左侧显示内容', original: '原图',
    flat: '纯色块', split: '左侧画面占比',
    comparison: '左侧为{left}，占 {share}。右侧为将要导出的 {right} 效果。',
    method: '抖动算法', compare: '对比两种算法', stopCompare: '结束对比',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: '有序抖动每四个像素重复一次，形成整齐的印刷网点。',
    floydHint: '将亮度误差扩散到相邻像素，让渐变过渡更平滑。',
    zeroHint: '强度为 0% 时，两种算法都会输出相同的纯色块。',
    emptyHint: '当前尺寸下所有像素都透明，导出的 PNG 也会完全透明。',
    singleHint: '只有一个可见像素，Floyd–Steinberg 会直接选取最接近的色阶。',
    preciseStrength: '抖动强度百分比', resetStrength: '恢复到 100% 强度',
    strengthError: '请输入 0 到 150 之间的整数。按 Esc 恢复到 {n}%。',
    tools: '印刷设置', open: '打开图片', demo: '载入样图',
    sample: '山谷样图', loading: '正在打开图片…',
    invalid: '无法打开该文件，仍显示「{name}」。请选用不超过 16 MB 的 PNG、JPEG 或 WebP 图片。',
    palette: '油墨预设', reset: '恢复预设', ferry: '海港', fern: '青苔', mono: '黑白',
    inks: '四种油墨，由暗到亮', color: '选择第 {n} 种油墨的颜色', hex: '第 {n} 种油墨的十六进制色值',
    inkError: '第 {n} 个色值需要六位十六进制数字，如 #132550。按 Esc 撤销本次输入。',
    edge: '长边', small: '图片较小，已保留原始尺寸。',
    strength: '抖动强度', pixels: '{n} 像素', percent: '{n}%',
    save: '导出完整 PNG', exportHint: '{size} · 整张图使用 {method}，不含分界线',
    saving: '正在生成 PNG…', saved: 'PNG 已生成，可供下载。', failed: 'PNG 导出失败，请重试。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 工作图长边上限 {size}',
    privacy: '图片仅在本机浏览器中处理。',
  },
  'zh-Hant': {
    language: '語言', auto: '自動', tagline: '四色印刷', github: '在 GitHub 上查看 DitherHarbor',
    title: '把夕陽印成四色',
    guide: '拖曳分隔線比較畫面。選好預設後，點選色塊調色，或直接輸入十六進位色碼。',
    preview: '圖片比較', leftSide: '左側顯示內容', original: '原圖',
    flat: '純色塊', split: '左側畫面比例',
    comparison: '左側為{left}，佔 {share}。右側為即將匯出的 {right} 效果。',
    method: '抖色演算法', compare: '比較兩種演算法', stopCompare: '結束比較',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: '有序抖色每四個像素重複一次，形成整齊的印刷網點。',
    floydHint: '將亮度誤差擴散到相鄰像素，讓漸層過渡更平滑。',
    zeroHint: '強度為 0% 時，兩種演算法都會產生相同的純色塊。',
    emptyHint: '目前尺寸下所有像素都透明，匯出的 PNG 也會完全透明。',
    singleHint: '只有一個可見像素，Floyd–Steinberg 會直接選用最接近的色階。',
    preciseStrength: '抖色強度百分比', resetStrength: '將強度還原為 100%',
    strengthError: '請輸入 0 到 150 之間的整數。按 Esc 還原為 {n}%。',
    tools: '印刷設定', open: '開啟圖片', demo: '載入範例',
    sample: '山谷範例', loading: '正在開啟圖片…',
    invalid: '無法開啟這個檔案，仍顯示「{name}」。請選擇不超過 16 MB 的 PNG、JPEG 或 WebP 圖片。',
    palette: '預設油墨', reset: '還原預設', ferry: '海港', fern: '青苔', mono: '黑白',
    inks: '四種油墨，由暗到亮', color: '選擇第 {n} 種油墨的顏色', hex: '第 {n} 種油墨的十六進位色碼',
    inkError: '第 {n} 個色碼需要六位十六進位數字，例如 #132550。按 Esc 取消這次輸入。',
    edge: '長邊', small: '圖片較小，已保留原始尺寸。',
    strength: '抖色強度', pixels: '{n} 像素', percent: '{n}%',
    save: '匯出完整 PNG', exportHint: '{size} · 整張圖使用 {method}，不含分隔線',
    saving: '正在產生 PNG…', saved: 'PNG 已準備好，可供下載。', failed: 'PNG 匯出失敗，請再試一次。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 工作圖長邊上限 {size}',
    privacy: '圖片只在本機瀏覽器中處理。',
  },
  ja: {
    language: '言語', auto: '自動', tagline: '四色印刷', github: 'GitHub で DitherHarbor を見る',
    title: '夕焼けを四色で。',
    guide: '境界線をドラッグして見比べましょう。パレットを選び、色見本を押すか、16進数のカラーコードを入力して調整できます。',
    preview: '画像の比較', leftSide: '左側に表示する画像', original: '元の画像',
    flat: 'ベタ塗り', split: '左側の表示割合',
    comparison: '左側は{left}（{share}）、右側は保存する {right} の仕上がりです。',
    method: 'ディザ方式', compare: '方式を比較', stopCompare: '比較を終了',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: '4 ピクセルごとに同じ模様を繰り返し、規則的な網点を作ります。',
    floydHint: '明るさの誤差を周囲のピクセルに分散し、階調を滑らかにします。',
    zeroHint: '強さが 0% のときはどちらも同じベタ塗りになります。',
    emptyHint: 'このサイズではすべてのピクセルが透明です。保存する PNG も透明になります。',
    singleHint: '見えるピクセルは 1 つだけです。Floyd–Steinberg は最も近い階調を使います。',
    preciseStrength: 'ディザの強さ（パーセント）', resetStrength: '強さを 100% に戻す',
    strengthError: '0 から 150 までの整数を入力してください。Esc キーで {n}% に戻せます。',
    tools: '印刷設定', open: '画像を開く', demo: '見本を読み込む',
    sample: '谷の見本画像', loading: '画像を開いています…',
    invalid: '開けないファイルです。「{name}」を引き続き表示します。16 MB 以下の PNG、JPEG、WebP を選んでください。',
    palette: 'インクセット', reset: '元の配色に戻す', ferry: '港', fern: 'シダ', mono: 'モノクロ',
    inks: '暗い順に並んだ四色のインク', color: 'インク {n} の色を選択', hex: 'インク {n} の16進カラーコード',
    inkError: 'インク {n} は #132550 のように16進数6桁で入力してください。Esc キーで入力を取り消せます。',
    edge: '長辺', small: '小さい画像のため元のサイズを維持します。',
    strength: 'ディザの強さ', pixels: '{n} ピクセル', percent: '{n}%',
    save: '全体を PNG で保存', exportHint: '{size} · 全体を {method} で保存（境界線なし）',
    saving: 'PNG を作成中…', saved: 'PNG のダウンロード準備ができました。', failed: 'PNG の保存に失敗しました。もう一度お試しください。',
    limits: 'PNG / JPEG / WebP · 最大 16 MB · 作業画像の長辺は最大 {size}',
    privacy: '画像はこのブラウザ内でのみ処理されます。',
  },
  ko: {
    language: '언어', auto: '자동', tagline: '4색 인쇄', github: 'GitHub에서 DitherHarbor 보기',
    title: '노을을 네 가지 색으로.',
    guide: '경계선을 드래그해 비교하세요. 팔레트를 고른 뒤 색상 칸을 누르거나 16진수 색상 코드를 입력하세요.',
    preview: '이미지 비교', leftSide: '왼쪽에 표시할 이미지', original: '원본',
    flat: '단색 면', split: '왼쪽 이미지 비율',
    comparison: '왼쪽은 {left}({share}), 오른쪽은 내보낼 {right} 결과입니다.',
    method: '디더링 방식', compare: '두 방식 비교', stopCompare: '비교 종료',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: '4픽셀마다 같은 패턴이 반복되어 규칙적인 인쇄 망점이 생깁니다.',
    floydHint: '밝기 오차를 주변 픽셀에 분산해 그라데이션을 부드럽게 만듭니다.',
    zeroHint: '강도가 0%이면 두 방식 모두 같은 단색 면을 만듭니다.',
    emptyHint: '현재 크기에서는 모든 픽셀이 투명합니다. 내보낸 PNG도 완전히 투명합니다.',
    singleHint: '보이는 픽셀이 하나뿐이라 Floyd–Steinberg 방식은 가장 가까운 명암 단계를 사용합니다.',
    preciseStrength: '디더링 강도(백분율)', resetStrength: '강도를 100%로 복원',
    strengthError: '0부터 150까지의 정수를 입력하세요. Esc 키로 {n}%로 되돌릴 수 있습니다.',
    tools: '인쇄 설정', open: '이미지 열기', demo: '예제 불러오기',
    sample: '계곡 예제 이미지', loading: '이미지를 여는 중…',
    invalid: '파일을 열 수 없어 ‘{name}’ 이미지를 유지합니다. 16 MB 이하의 PNG, JPEG 또는 WebP를 선택하세요.',
    palette: '잉크 세트', reset: '기본색 복원', ferry: '항구', fern: '고사리', mono: '흑백',
    inks: '어두운색부터 밝은색 순으로 정렬된 잉크 네 가지', color: '잉크 {n} 색상 선택', hex: '잉크 {n}의 16진수 색상 코드',
    inkError: '잉크 {n}에 #132550처럼 16진수 여섯 자리를 입력하세요. Esc 키를 누르면 입력을 취소합니다.',
    edge: '긴 변', small: '작은 이미지여서 원래 크기를 유지합니다.',
    strength: '디더링 강도', pixels: '{n}픽셀', percent: '{n}%',
    save: '전체 PNG 내보내기', exportHint: '{size} · 경계선 없이 전체에 {method} 적용',
    saving: 'PNG 만드는 중…', saved: 'PNG 다운로드 준비가 끝났습니다.', failed: 'PNG 내보내기에 실패했습니다. 다시 시도하세요.',
    limits: 'PNG / JPEG / WebP · 최대 16 MB · 작업 이미지 긴 변 최대 {size}',
    privacy: '이미지는 이 브라우저 안에서만 처리됩니다.',
  },
  es: {
    language: 'Idioma', auto: 'Automático', tagline: 'Cuatro tintas', github: 'DitherHarbor en GitHub',
    title: 'Imprime el atardecer.',
    guide: 'Arrastra la línea para comparar. Elige una paleta y pulsa un color o escribe su código hexadecimal.',
    preview: 'Comparación de imágenes', leftSide: 'Imagen de la izquierda', original: 'Original',
    flat: 'Colores planos', split: 'Porcentaje de la izquierda',
    comparison: '{left} a la izquierda ({share}) y {right} a la derecha para exportar.',
    method: 'Tramado', compare: 'Comparar métodos', stopCompare: 'Terminar comparación',
    bayer: 'Bayer 4×4', floyd: 'Floyd–Steinberg',
    bayerHint: 'Los puntos forman una trama regular que se repite cada cuatro píxeles.',
    floydHint: 'Los errores de brillo se reparten entre píxeles vecinos para suavizar los degradados.',
    zeroHint: 'Al 0 %, ambos métodos producen los mismos colores planos.',
    emptyHint: 'A este tamaño todos los píxeles son transparentes. El PNG también será transparente.',
    singleHint: 'Solo hay un píxel visible. Floyd–Steinberg usa el tono más cercano.',
    preciseStrength: 'Intensidad en porcentaje', resetStrength: 'Restablecer la intensidad al 100 %',
    strengthError: 'Escribe un entero de 0 a 150. Pulsa Esc para volver al {n} %.',
    tools: 'Ajustes de impresión', open: 'Abrir imagen', demo: 'Cargar ejemplo',
    sample: 'Ejemplo del valle', loading: 'Abriendo imagen…',
    invalid: 'No se pudo abrir el archivo. Se conserva «{name}». Elige un PNG, JPEG o WebP de hasta 16 MB.',
    palette: 'Paleta de tintas', reset: 'Restablecer tintas', ferry: 'Puerto', fern: 'Helecho', mono: 'Monocromo',
    inks: 'Cuatro tintas, de la más oscura a la más clara', color: 'Elegir la tinta {n}', hex: 'Código hexadecimal de la tinta {n}',
    inkError: 'La tinta {n} requiere seis dígitos hexadecimales, como #132550. Pulsa Esc para deshacer el cambio.',
    edge: 'Lado largo', small: 'La imagen es pequeña y se conserva su tamaño original.',
    strength: 'Intensidad del tramado', pixels: '{n} px', percent: '{n} %',
    save: 'Exportar PNG completo', exportHint: '{size} · {method} en toda la imagen, sin línea divisoria',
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
