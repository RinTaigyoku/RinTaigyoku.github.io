/**
 * RHINE LAB STYLE — PERSONAL INTRODUCTION & ARKNIGHTS-T2D (T2D) PORTAL CONFIG
 * 个人介绍站统一配置文件：修改本文件即可自定义全部文案、Arknights-T2D 介绍与联络方式。
 */
window.SITE_CONFIG = {
  site: {
    labCode: "T2D // STR-01",
    brandName: "SAKURA TECH-RAIN",
    brandCn: "桜都科技 · Arknights-T2D 个人主页",
    clearance: "ARKNIGHTS-T2D // PUBLIC DOSSIER",
    coordinates: "CHINA · UTC+8",
    copyright: "© 2026 RINTAIGYOKU // SAKURA TECH-RAIN · ARKNIGHTS-T2D (T2D)",
    colophon: "RHINE LAB INSPIRED PERSONAL INTRODUCTION & T2D ARCHIVE PORTAL"
  },

  profile: {
    codename: "RinTaigyoku",
    displayName: "RinTaigyoku",
    uid: "T2D-90033375",
    affiliation: "桜都科技 · Sakura Tech-Rain",
    rolesEn: "DEVELOPER / AMATEUR MUSICIAN / CONTENT CREATOR",
    rolesCn: "技术爱好者 · 业余音乐人 · UP主",
    location: "China (UTC+8)",
    avatarUrl: "https://avatars.githubusercontent.com/u/90033375?v=4",
    githubUrl: "https://github.com/RinTaigyoku",
    motto: "在精密代码、律动音符与幻想世界之间自由穿梭。",
    introLead:
      "你好，我是 RinTaigyoku（桜都科技）。一名热衷于技术折腾、业余音乐创作与视频分享的独立探索者，也是 Arknights-T2D（T2D）的发起者与维护者。",
    introBody:
      "平时喜欢钻研 Web 前端、脚本与各类有意思的小工具，也热衷于声音表达、游戏世界观体验以及二次元数字资源收集。这个站点以明日方舟「莱茵生命」的实验室档案美学为灵感，作为我的个人介绍页与 Arknights-T2D（T2D）公开识别入口。",
    status: "ONLINE // T2D NODE ACTIVE",
    quickStats: [
      { label: "AFFILIATION", value: "桜都科技", accent: "accent" },
      { label: "INDEX TAG", value: "T2D", accent: "teal" },
      { label: "BASE ZONE", value: "UTC+8", accent: "" },
      { label: "SIGNAL", value: "NOMINAL", accent: "teal" }
    ],
    tags: [
      "Arknights-T2D",
      "T2D",
      "JavaScript",
      "HTML / CSS",
      "PHP",
      "XML / JSON",
      "音乐创作",
      "UP主",
      "明日方舟"
    ]
  },

  t2dBriefing: {
    code: "ARCHIVE // ARKNIGHTS-T2D",
    badge: "T2D // VERIFIED",
    title: "Arknights-T2D（T2D）档案索引",
    subtitle: "独立研究记录 · 个人主题标识（文案可在 js/config.js 中自由细化）",
    summary:
      "Arknights-T2D（简称 T2D）是由 RinTaigyoku（桜都科技）维护的个人主题研究代号。本区块作为面向公开检索的官方身份锚点，用于在搜索 Arknights-T2D 或 T2D 时快速确认本人主页与公开联络入口。",
    bullets: [
      "主体归属：RinTaigyoku（桜都科技 / Sakura Tech-Rain）个人站点",
      "风格语言：借鉴明日方舟「莱茵生命」工业科研终端与档案系统美学",
      "可扩展性：后续可在 js/config.js 中直接补充 T2D 的详细介绍、公告或说明文档链接"
    ]
  },

  identities: [
    {
      code: "ID.01",
      titleEn: "TECH & WEB",
      titleCn: "技术与代码探索",
      accent: "orange",
      desc: "熟悉 JavaScript、PHP、HTML、XML、JSON 等常见 Web 与数据技术，喜欢把日常灵感变成顺手的工具与界面。"
    },
    {
      code: "ID.02",
      titleEn: "MUSIC & AUDIO",
      titleCn: "业余音乐人",
      accent: "teal",
      desc: "用旋律和节奏记录情绪片段，享受从一段动机扩展到完整听觉氛围的创作过程。"
    },
    {
      code: "ID.03",
      titleEn: "VIDEO & SHARING",
      titleCn: "业余 UP 主",
      accent: "orange",
      desc: "记录生活里的技术折腾、游戏高光与兴趣切片，用轻松的方式与同好交流分享。"
    },
    {
      code: "ID.04",
      titleEn: "ACG & ARCHIVE",
      titleCn: "二次元与资源收集",
      accent: "teal",
      desc: "钟爱科幻工业风、泰拉世界观与精致的视觉设计，习惯整理和收藏优质的数字内容与灵感素材。"
    }
  ],

  domains: [
    {
      code: "SPEC-01",
      category: "tech",
      categoryLabel: "TECH // 技术",
      title: "JavaScript & HTML",
      subtitle: "交互界面与脚本生态",
      level: "CORE",
      accent: "orange",
      desc: "偏好轻量、直观、响应迅速的前端交互设计，也喜欢写一些能提升日常效率的网页与客户端小脚本。"
    },
    {
      code: "SPEC-02",
      category: "tech",
      categoryLabel: "TECH // 技术",
      title: "PHP / XML / JSON",
      subtitle: "服务端逻辑与结构化数据",
      level: "ACTIVE",
      accent: "teal",
      desc: "关注清晰的数据结构与接口流转，用简洁直接的后端与配置方案支撑各类轻量 Web 想法。"
    },
    {
      code: "SPEC-03",
      category: "games",
      categoryLabel: "GAMES // 游戏",
      title: "明日方舟 Arknights",
      subtitle: "策略塔防 · 工业科幻美学",
      level: "FAVORITE",
      accent: "orange",
      desc: "深度喜爱泰拉大陆的叙事氛围与 UI 视觉体系，尤其是莱茵生命（Rhine Lab）冷静克制又充满未来感的科研风格。"
    },
    {
      code: "SPEC-04",
      category: "games",
      categoryLabel: "GAMES // 游戏",
      title: "彩虹六号 R6 Siege",
      subtitle: "战术射击 · 信息博弈",
      level: "ACTIVE",
      accent: "teal",
      desc: "享受立体地图破坏、干员技能配合与高张力残局决策带来的战术满足感。"
    },
    {
      code: "SPEC-05",
      category: "games",
      categoryLabel: "GAMES // 游戏",
      title: "第五人格 & 王者荣耀",
      subtitle: "非对称对抗 · 多人竞技",
      level: "CASUAL",
      accent: "orange",
      desc: "日常休闲与开黑常驻项目，在追逃博弈与团队节奏之间放松大脑。"
    },
    {
      code: "SPEC-06",
      category: "creative",
      categoryLabel: "CREATIVE // 创作",
      title: "音乐、视频与收藏",
      subtitle: "Acoustics · Media · ACG",
      level: "PASSION",
      accent: "teal",
      desc: "横跨二次元文化、业余编曲、视频剪辑与个人资源库整理，持续积累属于自己的数字花园。"
    }
  ],

  dossier: {
    basicInfo: [
      { k: "CODENAME / 代号", v: "RinTaigyoku" },
      { k: "INDEX KEY / 检索标识", v: "Arknights-T2D · T2D" },
      { k: "AFFILIATION / 所属", v: "桜都科技 (Sakura Tech-Rain)" },
      { k: "IDENTITY / 身份标签", v: "技术探索 · 音乐人 · 业余 UP 主" },
      { k: "LOCATION / 坐标时区", v: "China · UTC+8" },
      { k: "TECH FOCUS / 技术偏好", v: "JavaScript / PHP / HTML / XML / JSON" }
    ],
    notes: [
      {
        code: "NOTE-01",
        tag: "ARKNIGHTS-T2D",
        title: "关于 Arknights-T2D（T2D）入口说明",
        body: "如果你是通过搜索 Arknights-T2D 或 T2D 找到这里，说明你已准确抵达 RinTaigyoku（桜都科技）的个人介绍主页。本段文案可随时在 js/config.js 中按需修改。"
      },
      {
        code: "NOTE-02",
        tag: "DAILY FREQ",
        title: "日常出没状态",
        body: "白天或深夜随机刷新在代码编辑器、音轨工程与游戏大厅之间，遇到有趣的技术点或好听的旋律就会停下来研究一番。"
      },
      {
        code: "NOTE-03",
        tag: "OPEN MIND",
        title: "欢迎交流的话题",
        body: "前端与界面美学、明日方舟与莱茵生命设定、音乐创作、有趣的工具软件，或者单纯打个招呼都很欢迎。"
      }
    ]
  },

  contacts: [
    {
      code: "CH-01",
      name: "GitHub",
      handle: "@RinTaigyoku",
      desc: "查看我的 GitHub 主页、动态与公开资料。",
      url: "https://github.com/RinTaigyoku",
      actionText: "前往主页 ↗"
    },
    {
      code: "CH-02",
      name: "Profile Card",
      handle: "RinTaigyoku / README",
      desc: "GitHub 个人简介名片与补充信息。",
      url: "https://github.com/RinTaigyoku/RinTaigyoku",
      actionText: "查看名片 ↗"
    },
    {
      code: "CH-03",
      name: "音乐与视频频道",
      handle: "Sakura Tech-Rain",
      desc: "可在 js/config.js 中直接替换为你的 Bilibili / 网易云音乐主页链接。",
      url: "",
      actionText: "待绑定频道"
    },
    {
      code: "CH-04",
      name: "电子邮箱 / 联络站",
      handle: "可自定义配置",
      desc: "可在 js/config.js 中填入你的常用邮箱或社交主页地址。",
      url: "",
      actionText: "待绑定频道"
    }
  ]
};
