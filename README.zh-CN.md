# Animation Principles v2.0（迪士尼 12 项动画原则 Agent 技能包）

**为 AI 编程与设计 Agent 提供经过校准的迪士尼 12 项动画原则。**

开箱即用，完整兼容 **Claude Code**、**OpenAI Codex**、**Antigravity**、**DeepSeek** 编程 Agent（OpenCode / Cline / Roo Code 等）、Cursor 以及所有支持 [`agentskills.io`](https://agentskills.io) 与 `AGENTS.md` 开放规范的工具。

[![Skills](https://img.shields.io/badge/skills-12_progressive-blue)](#12-个核心技能)
[![Context Budget](https://img.shields.io/badge/L1_metadata-~3.4KB-brightgreen)](#v20-核心升级)
[![Spec](https://img.shields.io/badge/spec-agentskills.io-purple)](https://agentskills.io)
[![License](https://img.shields.io/badge/license-MIT-yellow)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

---

## 效果对比（Before & After）

现代大模型在预训练中早已背诵过迪士尼 12 原则的名词，但在实际写代码时仍会默认输出僵硬的 `linear` 位移、从中心弹出的 `scale(0)` 菜单、`transition: all` 以及同时平铺淡入。**v2.0** 通过量化物理参数、体积守恒挤压拉伸、2026–2027 现代 API、反套路护栏（Anti-Slop）与自动化视觉帧审查，显著改善动效质感。

### 1. 角色与吉祥物物理动效（`animation-principles`）
*预备下蹲 → 抛物线弧线起跳 → 触地锚点体积守恒挤压（`sx · sy = 1`）→ 耳朵延迟跟随 + 阴影联动。*

![吉祥物跳跃前后对比](./assets/demos/mascot-landing.gif)

### 2. 触感按钮与锚点弹层（`micro-interactions` + `web-motion-design`）
*70ms 按压微挤压 → 紧贴触发点的弹簧弹层（`transform-origin: 50% 0%`）→ 有上限的 `+35ms` 逐行错峰 → 利落 130ms `ease-in` 退场。*

![按钮与弹层前后对比](./assets/demos/button-popover.gif)

### 3. 舞台调度与错峰编排（`animation-principles` + `motion-react`）
*主视觉率先落位 → 次级卡片限幅级联 → 徽章在容器停稳后二次轻弹。*

![错峰入场前后对比](./assets/demos/staggered-reveal.gif)

*（交互式完整示例：[examples/pips-leap.html](./examples/pips-leap.html) · [assets/demos/demos.html](./assets/demos/demos.html)）*

---

## 快速安装

### 通用 CLI（`skills.sh` — 支持 Claude Code / Codex / Antigravity / Cursor / DeepSeek 生态）

```bash
# 安装全部 12 个精简技能（启动仅占 ~3.4KB 上下文元数据）
npx skills add dylantarre/animation-principles

# 或按需安装单个技能
npx skills add dylantarre/animation-principles --skill video-motion-graphics
```

### Claude Code（官方插件市场）

```bash
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

### OpenAI Codex

```bash
npx skills add dylantarre/animation-principles --agent codex
```

### Google Antigravity 与 DeepSeek 编程 Agent

Antigravity、OpenCode、Cline、Roo Code 等均原生识别仓库根目录的 [AGENTS.md](./AGENTS.md) 与 `.agents/skills/*/SKILL.md`。所有 12 个技能均仅使用标准开放规范 Frontmatter，零厂商绑定提示词：

```bash
npx skills add dylantarre/animation-principles
```

---

## 12 个核心技能

v2.0 将 v1 中高度重复的 144 个文件重构为 **12 个扁平化渐进披露技能** + **14 份按需加载的参考手册** + **2 个零依赖自动化审查脚本**，避免上下文超限与技能路由冲突。

| 技能 | 定位 | 2026–2027 现代覆盖 |
|------|------|-------------------|
| [`animation-principles`](./skills/animation-principles/SKILL.md) | 物理动效核心与总路由 | 体积守恒挤压拉伸、弧线、预备动作、行业与用户场景克制矩阵、反套路清单 |
| [`video-motion-graphics`](./skills/video-motion-graphics/SKILL.md) | 帧驱动视频与动态图形 | **Remotion**、Canvas/FFmpeg、**AI 视频导演提示词**（Veo/Sora/Kling/Seedance）、After Effects 表达式 |
| [`mobile-touch`](./skills/mobile-touch/SKILL.md) | 移动端触控与手势 | **SwiftUI**（`KeyframeAnimator`、`.spring`、`.sensoryFeedback`）、**Jetpack Compose**、**React Native Reanimated** 速度继承 |
| [`web-motion-design`](./skills/web-motion-design/SKILL.md) | 现代原生 Web 动效 | CSS `linear()` 弹簧、`@starting-style`、`interpolate-size`、**View Transitions API**、WAAPI、图表/Rive/dotLottie/Anime.js v4 |
| [`micro-interactions`](./skills/micro-interactions/SKILL.md) | 日常 UI 微交互（`<=300ms`） | 仅合成层按钮阴影、开关、延迟勾线复选框、工具提示、衰减报错抖动 |
| [`motion-react`](./skills/motion-react/SKILL.md) | React 与原生 JS Motion | 现代 `motion/react` 与 `motion`（统一替代旧版 `framer-motion`/`motion-one`/`popmotion`）、`layoutId`、`<MotionConfig>` |
| [`gsap-greensock`](./skills/gsap-greensock/SKILL.md) | 复杂时间线与 SVG | 全部免费 GSAP 插件（`Flip`、`SplitText`、`MorphSVG`、`DrawSVG`）、`useGSAP()`、`gsap.matchMedia()` |
| [`scroll-animations`](./skills/scroll-animations/SKILL.md) | 滚动驱动动效 | 原生 CSS **Scroll-Driven Animations**（`scroll()`/`view()`）、Motion `useScroll`、ScrollTrigger |
| [`game-development`](./skills/game-development/SKILL.md) | 游戏手感与打击感 | 60fps 前摇/判定/后摇帧数表、顿帧（Hit-Stop）、敌方预警与玩家瞬时响应、Godot 4 / Unity / Unreal / Canvas |
| [`3d-spatial`](./skills/3d-spatial/SKILL.md) | 3D 与空间计算 | Three.js / R3F / WebGPU（3D 体积守恒 `sx=sz=1/sqrt(sy)`）、Blender `bpy`、VisionOS/XR 90–120fps 舒适度规范 |
| [`accessible-motion`](./skills/accessible-motion/SKILL.md) | 无障碍与防眩晕 | 生产级 4 策略决策树（保留 / 透明替代 / 衰减 / 移除）、实时 `matchMedia` 监听、WCAG 2.2 合规 |
| [`audit-motion`](./skills/audit-motion/SKILL.md) | 动效审查与视觉验证 | 静态代码检查（`audit-motion.mjs`）+ 无头浏览器关键帧与减弱动效双行接触表截图（`capture-frames.mjs`） |

---

## 零依赖自动化审查与验证工具

```bash
# 1. 静态扫描：检测 transition: all、重排重绘属性、linear 缓动、过时 API 与缺失 prefers-reduced-motion
node skills/animation-principles/scripts/audit-motion.mjs src/

# 2. 生成双行关键帧对比图（正常动效 + prefers-reduced-motion: reduce）
node skills/animation-principles/scripts/capture-frames.mjs ./assets/demos/demos.html \
  --out /tmp/motion-filmstrip.png --duration 600 --frames 6

# 3. 验证仓库技能规范、清单、链接与工具自测
node evals/validate.mjs
```

---

## v2.0 核心升级

- **启动上下文开销降低 81%：** 从 144 个重复文件（18.4 KB 描述元数据）精简为 12 个扁平技能（约 3.4 KB）+ 14 份按需参考表。
- **跨框架原生兼容：** 完整支持 Claude Code 插件清单、`AGENTS.md`（Codex / Antigravity / DeepSeek）与 `agentskills.io` 严格规范，修复 v1 中 12 个不合规技能名称。
- **全面同步 2026–2027 技术栈：** 升级至 `motion/react`、SwiftUI/Compose/Reanimated、Remotion、AI 视频导演、现代基线 CSS 与 Three.js/R3F，并移除所有 `box-shadow`/`filter: blur()` 性能反模式。

完整变更与 v1 → v2 迁移对照表请见 [CHANGELOG.md](./CHANGELOG.md)。基于 Ollie Johnston 与 Frank Thomas 著《生命的幻象》（*The Illusion of Life*），采用 [MIT 协议](./LICENSE) 开源。
