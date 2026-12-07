# Arknights-T2D

RinTaigyoku（桜都科技）的个人引导主页，直接托管在 GitHub Pages。

在线地址：**https://rintaigyoku.github.io/**

平时挺喜欢《明日方舟》里莱茵生命那套偏冷峻、干净的视觉，就参考官方特别映像《莱茵生命：访问》（BV1rr4y1b7sz）自己折腾了一个极简个人页。懒得引入框架和打包工具，全站都是纯原生 HTML / CSS / JS，丢到静态空间或者本地直接打开就能跑。

## 效果预览

### 电脑端（浅色 / 深色）

![电脑端浅色模式](./assets/preview/desktop-light.png)

![电脑端深色模式](./assets/preview/desktop-dark.png)

### 手机端

<p align="center">
  <img src="./assets/preview/mobile-dark.png" alt="手机端深色模式" width="320" />
</p>

## 折腾的一些小细节

- **背景 3D 雕塑**：一开始拿 2D Canvas 画总觉得锯齿重、像低清小游戏，最后干脆自己用原生 WebGL2 搓了一个 400 片立体鳍片的 ∞ 雕塑（单次 Instanced Draw Call，零第三方库）。浅色是象牙白瓷质感，深色是哑光钛灰，悬停右边菜单或者点左边黑块的时候会沿着雕塑走一圈波纹。
- **跟着系统切黑白**：默认读系统的深浅色偏好，也可以点最左侧的切换按钮或者直接按 `T` 键手动切（`AUTO / LIGHT / DARK`）。
- **开场动画**：照着《莱茵生命：访问》的节奏做了两幕简短进场，想重看可以按 `R` 键或者点左侧重播图标，不想看点一下屏幕或按 `Esc` 直接跳过。
- **字体**：莱茵原版用的是 Novecento Wide，不过网页端商用/托管有授权限制，就挑了开源且宽体比例最接近的 `Encode Sans Expanded`（SIL OFL）搭思源黑体；如果本机装过原版字体会自动优先调用。
- **手机端**：小屏下会自动收起左侧导轨并调整 WebGL2 景深和名片排布，竖屏一屏基本就能看完。

## 目录结构

```text
.
├── index.html          # 页面主体与 SEO 元信息
├── css/style.css       # 浅/深色主题、动效与移动端适配
├── js/
│   ├── config.js       # 改名字、头像、简介和跳转链接看这里就行
│   ├── rhine-gl.js     # 原生 WebGL2 400 片 3D 雕塑渲染
│   └── app.js          # 开场编排、主题切换与交互
├── assets/
│   ├── favicon.svg     # 网页图标
│   └── preview/        # README 展示图
├── robots.txt
└── sitemap.xml
```

## 怎么改成自己的

直接编辑 [`js/config.js`](./js/config.js)，里面的标题、头像地址、自我介绍和导航链接都可以按需替换；需要改网页标题或 SEO 描述的话顺手改一下 `index.html` 顶部即可。

## 致谢与说明

- 视觉灵感来源于《明日方舟》特别映像 [《莱茵生命：访问》](https://www.bilibili.com/video/BV1rr4y1b7sz) 及开源社区的莱茵生命风格主页参考。
- 本仓库仅作个人非商用主页展示，明日方舟及莱茵生命相关设定与视觉元素版权归鹰角网络（Hypergryph）所有。
