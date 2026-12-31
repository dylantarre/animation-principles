# Animation Principles

**把迪士尼 12 项动画原则做成 AI 编程 Agent 的技能包。** Agent 知道这些原则的名字，但写出来的动效依然僵硬、线性。这些技能为它补上时间节奏、物理感与克制。

[![GitHub stars](https://img.shields.io/github/stars/dylantarre/animation-principles?style=flat&logo=github&label=stars&color=e3b341)](https://github.com/dylantarre/animation-principles/stargazers)
[![Skill installs on skills.sh](https://skills.sh/b/dylantarre/animation-principles)](https://skills.sh/dylantarre/animation-principles)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

<a href="https://dylantarre.github.io/animation-principles/examples/pips-leap.html"><img src="./assets/demos/mascot-landing.gif" width="680" alt="同一个角色、同一次跳跃：左侧僵硬平移，右侧有下蹲、拉伸、腾空与落地挤压"></a>

*同一个角色，同一次跳跃。右侧多了下蹲预备、拉伸起跳、体积守恒的落地挤压，以及延迟跟随的围巾。*

```bash
npx skills add dylantarre/animation-principles/v2
```

**[在线体验 →](https://dylantarre.github.io/animation-principles/examples/pips-leap.html)** 逐帧查看全部 12 项原则。

支持 Claude Code、OpenAI Codex、Google Antigravity、Cursor、OpenCode、Cline，以及所有兼容 [Agent Skills](https://agentskills.io) 开放格式的工具。

---

## 更多效果对比

### 触感按钮与锚点弹层（`micro-interactions` + `web-motion-design`）
*70ms 按压微挤压 → 紧贴触发点的弹簧弹层（`transform-origin: 50% 0%`）→ 有上限的 `+35ms` 逐行错峰 → 利落 130ms `ease-in` 退场。*

![按钮与弹层前后对比](./assets/demos/button-popover.gif)

### 舞台调度与错峰编排（`animation-principles` + `motion-react`）
*主视觉率先落位 → 次级卡片限幅级联 → 徽章在容器停稳后二次轻弹。*

![错峰入场前后对比](./assets/demos/staggered-reveal.gif)

---

## 安装

```bash
# 安装全部 12 个技能
npx skills add dylantarre/animation-principles/v2

# 只安装一个
npx skills add dylantarre/animation-principles/v2 --skill video-motion-graphics

# 指定 Agent
npx skills add dylantarre/animation-principles/v2 --agent codex
```

**Claude Code 插件**

```
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

**其他 Agent：** 让它读取 [AGENTS.md](./AGENTS.md)，其中列出了每类任务对应的技能。

---

## 正在使用 v1？

**一切照旧。** 原有 144 个技能都保留在原路径，你正在使用的命令依然有效：

```bash
npx skills add dylantarre/animation-principles                          # 完整合集
npx skills add dylantarre/animation-principles --skill framer-motion    # 单个原版技能
```

v2 是位于 [`v2/`](./v2/skills) 的一套更精简的技能。其中 9 个沿用原名，运行 `npx skills update` 即可升级，并附带原版指南；其余技能保持不变。

完整列表见 [v1 索引](./docs/index.md)，新旧对照见 [CHANGELOG.md](./CHANGELOG.md#v1--v2-skill-map)。

---

## 12 个核心技能

每个技能都是一个按需加载的短文件，并配有更深入的参考手册。

| 技能 | 定位 | 2026–2027 现代覆盖 |
|------|------|-------------------|
| [`animation-principles`](./v2/skills/animation-principles/SKILL.md) | 物理动效核心与总路由 | 体积守恒挤压拉伸、弧线、预备动作、行业与用户场景克制矩阵、反套路清单 |
| [`video-motion-graphics`](./v2/skills/video-motion-graphics/SKILL.md) | 帧驱动视频与动态图形 | **Remotion**、Canvas/FFmpeg、**AI 视频导演提示词**（Veo/Sora/Kling/Seedance）、After Effects 表达式 |
| [`mobile-touch`](./v2/skills/mobile-touch/SKILL.md) | 移动端触控与手势 | **SwiftUI**（`KeyframeAnimator`、`.spring`、`.sensoryFeedback`）、**Jetpack Compose**、**React Native Reanimated** 速度继承 |
| [`web-motion-design`](./v2/skills/web-motion-design/SKILL.md) | 现代原生 Web 动效 | CSS `linear()` 弹簧、`@starting-style`、`interpolate-size`、**View Transitions API**、WAAPI、图表/Rive/dotLottie/Anime.js v4 |
| [`micro-interactions`](./v2/skills/micro-interactions/SKILL.md) | 日常 UI 微交互（`<=300ms`） | 仅合成层按钮阴影、开关、延迟勾线复选框、工具提示、衰减报错抖动 |
| [`motion-react`](./v2/skills/motion-react/SKILL.md) | React 与原生 JS Motion | 现代 `motion/react` 与 `motion`（统一替代旧版 `framer-motion`/`motion-one`/`popmotion`）、`layoutId`、`<MotionConfig>` |
| [`gsap-greensock`](./v2/skills/gsap-greensock/SKILL.md) | 复杂时间线与 SVG | 全部免费 GSAP 插件（`Flip`、`SplitText`、`MorphSVG`、`DrawSVG`）、`useGSAP()`、`gsap.matchMedia()` |
| [`scroll-animations`](./v2/skills/scroll-animations/SKILL.md) | 滚动驱动动效 | 原生 CSS **Scroll-Driven Animations**（`scroll()`/`view()`）、Motion `useScroll`、ScrollTrigger |
| [`game-development`](./v2/skills/game-development/SKILL.md) | 游戏手感与打击感 | 60fps 前摇/判定/后摇帧数表、顿帧（Hit-Stop）、敌方预警与玩家瞬时响应、Godot 4 / Unity / Unreal / Canvas |
| [`3d-spatial`](./v2/skills/3d-spatial/SKILL.md) | 3D 与空间计算 | Three.js / R3F / WebGPU（3D 体积守恒 `sx=sz=1/sqrt(sy)`）、Blender `bpy`、VisionOS/XR 90–120fps 舒适度规范 |
| [`accessible-motion`](./v2/skills/accessible-motion/SKILL.md) | 无障碍与防眩晕 | 生产级 4 策略决策树（保留 / 透明替代 / 衰减 / 移除）、实时 `matchMedia` 监听、WCAG 2.2 合规 |
| [`audit-motion`](./v2/skills/audit-motion/SKILL.md) | 动效审查与视觉验证 | 静态代码检查（`audit-motion.mjs`）+ 无头浏览器关键帧与减弱动效双行接触表截图（`capture-frames.mjs`） |

---

## 零依赖自动化审查与验证工具

```bash
# 1. 静态扫描：检测 transition: all、重排重绘属性、linear 缓动、过时 API 与缺失 prefers-reduced-motion
node v2/skills/animation-principles/scripts/audit-motion.mjs src/

# 2. 生成双行关键帧对比图（正常动效 + prefers-reduced-motion: reduce）
node v2/skills/animation-principles/scripts/capture-frames.mjs ./assets/demos/demos.html \
  --out /tmp/motion-filmstrip.png --duration 600 --frames 6

# 3. 验证仓库技能规范、清单、链接与工具自测
node evals/validate.mjs
```

---

## v2.0 核心升级

- **启动上下文开销降低约 80%：** 12 个核心技能取代 144 个细分技能，原版技能依然保留。
- **跨框架原生兼容：** 完整支持 Claude Code 插件清单、`AGENTS.md`（Codex / Antigravity / DeepSeek）与 `agentskills.io` 严格规范，修复 v1 中 12 个不合规技能名称。
- **全面同步 2026–2027 技术栈：** 升级至 `motion/react`、SwiftUI/Compose/Reanimated、Remotion、AI 视频导演、现代基线 CSS 与 Three.js/R3F，并移除所有 `box-shadow`/`filter: blur()` 性能反模式。

完整变更与 v1 → v2 迁移对照表请见 [CHANGELOG.md](./CHANGELOG.md)。基于 Ollie Johnston 与 Frank Thomas 著《生命的幻象》（*The Illusion of Life*），采用 [MIT 协议](./LICENSE) 开源。

---

## Star 趋势

<a href="https://star-history.com/#dylantarre/animation-principles&amp;Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=dark">
    <img src="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=light" width="680" alt="dylantarre/animation-principles 的 GitHub star 数量随时间变化的折线图">
  </picture>
</a>
