# DitherHarbor

[简体中文](README.zh-CN.md)  ·  [Where did the orange go? ↗](https://lttlin.github.io/DitherHarbor/)

![Four-color dithering studio](docs/preview.png)

Slide between solid bands and tiny dots on the same sunset.

## Where did the orange go?

1. Choose Ferry and set the plain area to 50%.
2. Raise Dither and look at the sky on the right.
3. Select Fern. The colors change while the pattern stays put.

## Try a tiny thumbnail

Set the long edge to 160 pixels and export. View the PNG at its natural size.

The Bayer threshold repeats every four pixels. Shrink the image before you increase the dither strength to see what the palette is doing.

### Does the divider print?

The full output uses the current dither setting. Set the strength to zero to print flat bands. PNG, JPEG and WebP up to 16 MB. The editor works with a reduced source and preserves pixel alpha.

## Run and test

Open \`index.html\` directly in a browser. With Node.js 22 or newer, run \`npm test\` for the core logic and \`npm run build\` for a static copy in \`dist/\`. No package installation is needed.

Inspiration · [storytold/photocraft](https://github.com/storytold/photocraft). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/ditherharbor/) · [MIT](LICENSE)
