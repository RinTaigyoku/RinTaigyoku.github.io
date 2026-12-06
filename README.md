# RinTaigyoku // 桜都科技 — Arknights-T2D (T2D) 个人介绍主页

> 在线访问：https://rintaigyoku.github.io/

类明日方舟「莱茵生命（Rhine Lab）」视觉风格的纯静态个人介绍网站与 **Arknights-T2D（T2D）** 公开识别入口。零构建依赖，支持本地双击 `index.html` 预览与 GitHub Pages 直接托管。

## 目录结构

```text
E:\T2D
├── index.html          # 主页面入口（内置完整 SEO 元标签与 JSON-LD 结构化数据）
├── css/style.css       # 莱茵生命风格样式（日间实验室 / 夜间观测双主题）
├── js/config.js        # 统一内容配置（修改这里即可自定义个人简介、T2D 介绍与联络链接）
├── js/app.js           # 交互逻辑（兴趣筛选、档案标签页、交互终端、实时波形与时钟）
├── assets/favicon.svg  # 矢量站点图标
├── robots.txt          # 搜索引擎抓取规则
├── sitemap.xml         # 站点地图（用于 Google / Bing / 百度收录）
└── .nojekyll           # 禁用 GitHub Pages 的 Jekyll 处理
```

## 快速自定义

直接编辑 `js/config.js` 即可修改全部页面内容，无需编译打包：
- `profile`：个人代号、头衔、宣言、自我介绍与标签
- `t2dBriefing`：**Arknights-T2D（T2D）** 档案简报模块的标题、摘要与要点
- `identities` / `domains`：身份维度卡片与技术/游戏/创作兴趣矩阵
- `dossier` / `contacts`：个人档案室字段、便签以及 Bilibili / 音乐 / 邮箱等外部链接
