# DitherHarbor

[简体中文](README.zh-CN.md)  ·  [Where did the orange go? ↗](https://lttlin.github.io/DitherHarbor/)

![Four-color dithering studio](docs/preview.png)

<details>
<summary>View the worked example</summary>

![One sunset split between a regular Bayer grid and Floyd–Steinberg error diffusion](docs/practice.png)

</details>

Turn the valley sunset or a local image into a four-ink print. Double-click `index.html` to start. The editor works offline without an installation, server or dependencies. Your images stay in the browser.

## Where did the orange go?

1. Drag the divider across the sunset. The left side shows the original and the right side shows the print. You can also focus the slider below the preview and use the arrow keys, Home or End. On touchscreens, drag horizontally to compare and swipe vertically to scroll.
2. Change **Original** to **Flat colors**, set the divider to 50% and vary **Strength**. Look at the sky on the right.
3. Switch from **Ferry** to **Fern**. The dots stay in place as the colors change. Click any swatch or type six hexadecimal digits below it, with or without the leading `#`. Try `#fa7852` for the second ink.
4. An incomplete or invalid code leaves the last valid color in the preview and pauses export. Correct the code or press Esc in the field to restore that color. **Reset inks** restores all four colors of the selected preset. Choosing a different preset replaces your edits.

## Compare the two patterns

On the valley sample, click **Compare methods**. The divider moves to 50%. Both halves use the same inks, size and strength. Look at the sky above the mountains.

- **Bayer 4×4** is the default. The dots form a regular grid that repeats every four pixels.
- **Floyd–Steinberg** passes brightness errors to neighboring pixels to smooth gradients. Transparent pixels stop the spread. Partially transparent pixels pass on less error.

Choose a method with the buttons or arrow keys. Your selection appears on the right and determines the whole export. **End comparison** restores the previous reference and divider position.

Drag **Strength** or enter a whole percentage from 0 to 150. Try 73%, then 0% to see both patterns turn into the same flat bands. The reset arrow restores 100%. Invalid entries pause export until you correct the number, move the slider or press Esc to restore the last valid value.

## What does the PNG include?

**Export full PNG** saves the entire processed image as `dither-harbor.png` with the method and dimensions shown below the button. The preview divider, reference and transparency grid stay out of the file, even at 100% original. Pixel transparency is preserved. The sample defaults to 360 × 270 pixels. Try a 160-pixel long edge for a 160 × 120 thumbnail.

Open a PNG, JPEG or WebP up to 16 MB. The working image is limited to 1400 pixels on the long edge. Output ranges from 80 to 640 pixels on the long edge, capped by the input size. Images of 80 pixels or less keep their original dimensions. You can reopen the same file or load the sample without losing your ink edits. An unreadable file leaves the previous image in place.

## Language and privacy

**Auto** follows the browser’s preferred languages and falls back to English. Choose English, Simplified Chinese, Traditional Chinese, Japanese, Korean or Spanish at any time without losing the current image or settings. Only a manual language choice is stored locally, under `DitherHarbor.language.v1`. Selecting **Auto** clears it. If storage is blocked, the choice still works in the current tab.

## Run and test

With Node.js 22 or newer, run `npm test` for the image and language tests and `npm run build` for a static copy in `dist/`. No package installation is needed.

For an optional end-to-end check, run `node tests/browser/check.mjs <chromium-executable>` from the project directory, replacing the placeholder with the path to a Chromium executable. Append `dist/index.html` to test the build. The test uses a temporary headless profile under `output/`, synthetic images and a local debugging pipe.

Inspiration · [storytold/photocraft](https://github.com/storytold/photocraft). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/ditherharbor/) · [MIT](LICENSE)
