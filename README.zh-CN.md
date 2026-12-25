# DitherHarbor

[English](README.md)  ·  [橙色去哪了？ ↗](https://lttlin.github.io/DitherHarbor/)

![四色网点转换器](docs/preview.zh.png)

在同一片晚霞上滑动分界线，对比色块和网点。

## 橙色去哪了？

1. 选海港，把纯色占比调到 50%。
2. 提高抖动强度，看右侧的天空。
3. 改选青苔，观察同一个图案如何换色。

## 做一张小缩略图

把长边改到 160 像素，导出后按原尺寸查看。

### 分界线会出现在图片里吗？

输出整张都使用当前网点强度。强度设为零就得到纯色块。 支持 16 MB 以内的 PNG、JPEG 和 WebP。以缩小的工作图处理，保留像素透明度。

## 本地运行

浏览器打开 \`index.html\` 即可。使用 Node.js 22 或更新版本可以运行 \`npm test\` 检查核心逻辑，或用 \`npm run build\` 生成静态目录 \`dist/\`。无需安装依赖。

灵感来自 [storytold/photocraft](https://github.com/storytold/photocraft)。本项目的实现和示例均独立编写。

[图文指南](https://lttlin.github.io/zh/tools/ditherharbor/) · [MIT](LICENSE)
