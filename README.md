# DitherHarbor

[简体中文](README.zh-CN.md)  ·  [Where did the orange go? ↗](https://lttlin.github.io/DitherHarbor/)

![Four-color dithering studio](docs/preview.png)

Turn the valley sunset or a local image into a four-ink print. Double-click `index.html` to start. The editor works offline without an installation, server or dependencies. Your images stay in the browser.

## Where did the orange go?

1. Drag the divider across the sunset. The left side shows the original and the right side shows the print. You can also focus the slider below the preview and use the arrow keys, Home or End. On touchscreens, drag horizontally to compare and swipe vertically to scroll.
2. Change **Original** to **Flat colors**, set the slider to 50% and raise **Dither**. Look at the sky on the right. The Bayer pattern repeats every four pixels.
3. Switch from **Ferry** to **Fern**. The dots stay in place as the colors change. Click any swatch or type six hexadecimal digits below it, with or without the leading `#`. Try `#fa7852` for the second ink.
4. An incomplete or invalid code leaves the last valid color in the preview and pauses export. Correct the code or press Esc in the field to restore that color. **Reset inks** restores all four colors of the selected preset. Choosing a different preset replaces your edits.

## What does the PNG include?

**Export full PNG** saves the entire processed image as `dither-harbor.png` at the dimensions shown below the button. The preview divider, reference and transparency grid stay out of the file, even at 100% original. Pixel transparency is preserved. Set **Dither** to zero for flat color bands, or try a 160-pixel long edge and view the thumbnail at its natural size.

Open a PNG, JPEG or WebP up to 16 MB. The working image is limited to 1400 pixels on the long edge. Output ranges from 80 to 640 pixels on the long edge, capped by the input size. Images of 80 pixels or less keep their original dimensions. You can reopen the same file or load the sample without losing your ink edits. An unreadable file leaves the previous image in place.

## Language and privacy

**Auto** follows the browser’s preferred languages and falls back to English. Choose English, Simplified Chinese, Traditional Chinese, Japanese, Korean or Spanish at any time without losing the current image or settings. Only a manual language choice is stored locally, under `DitherHarbor.language.v1`. Selecting **Auto** clears it. If storage is blocked, the choice still works in the current tab.

## Run and test

With Node.js 22 or newer, run `npm test` for the image and language tests and `npm run build` for a static copy in `dist/`. No package installation is needed.

For an optional end-to-end check, run `node tests/browser/check.mjs <chromium-executable>` from the project directory, replacing the placeholder with the path to a Chromium executable. Append `dist/index.html` to test the build. The test uses a temporary headless profile under `output/`, synthetic images and a local debugging pipe.

Inspiration · [storytold/photocraft](https://github.com/storytold/photocraft). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/ditherharbor/) · [MIT](LICENSE)
