# Arknights-T2D

RinTaigyoku（桜都科技）的个人主页，直接挂在GitHub Pages上。常用名：林黛玉 / 命付于君 / 054z / 铃屋什造 / 明日方舟T2D。

访问地址：https://rintaigyoku.github.io/

一直比较喜欢明日方舟里莱茵生命那套偏冷、干净的界面风格，就照着官方特别映像《莱茵生命：访问》（BV1rr4y1b7sz）自己做了一个个人引导页。不想为了一个简单主页上框架和打包工具，全站都是纯原生HTML/CSS/JS，本地直接打开或者丢到静态托管都能跑。

## 预览

### 电脑端

![电脑端浅色模式](./assets/preview/desktop-light.png)

![电脑端深色模式](./assets/preview/desktop-dark.png)

### 手机端

<p align="center">
  <img src="./assets/preview/mobile-dark.png" alt="手机端深色模式" width="320" />
</p>

## 做的一些东西

- **背景3D雕塑**：一开始用2D Canvas画，锯齿太重怎么调都糊，后来干脆直接用原生WebGL2写了400片立体鳍片的∞雕塑，不依赖任何第三方库。浅色是白瓷质感，深色偏哑光钛灰，悬停右边菜单或者点中间黑块的时候会沿着雕塑走一圈波纹，两条标引线也会跟着3D模型实时动。
- **深浅色切换**：默认跟随系统深浅色，也可以点左侧按钮或者按`T`键手动切（`AUTO / LIGHT / DARK`）。
- **开场动画**：按《莱茵生命：访问》的节奏做了两幕进场，按`R`键或点左侧图标可以重播，不想看点一下屏幕或按`Esc`就能直接跳过。
- **字体**：莱茵原版用的是Novecento Wide，但网页端托管有版权授权问题，最后选了开源里宽体比例最接近的Encode Sans Expanded（SIL OFL）搭配思源黑体。如果电脑本地装过原版字体会优先调用。
- **手机端**：小屏下会收起左侧导轨并重新排布名片和WebGL2景深，竖屏一屏基本能看完。

## 文件结构

```text
.
├── index.html          # 页面结构和SEO信息
├── css/style.css       # 样式、明暗主题和移动端适配
├── js/
│   ├── config.js       # 标题、头像、简介和跳转链接配置
│   ├── rhine-gl.js     # 原生WebGL2 400片3D雕塑和锚点投影
│   └── app.js          # 开场动效、主题切换和交互逻辑
├── assets/
│   ├── favicon.svg     # 网页图标
│   └── preview/        # README展示图
├── robots.txt
└── sitemap.xml
```

## 修改成自己的信息

直接改[`js/config.js`](./js/config.js)就行，里面的名称、头像、简介和链接都在里面。网页标题和SEO描述在`index.html`顶部。

## 说明

视觉参考了《明日方舟》特别映像[《莱茵生命：访问》](https://www.bilibili.com/video/BV1rr4y1b7sz)和开源社区的莱茵风格主页设计。本仓库仅作个人非商用展示，明日方舟及莱茵生命相关设定与视觉元素版权归鹰角网络（Hypergryph）所有。
