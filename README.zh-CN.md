# Animation Principles（动画原则）

**把迪士尼动画 12 原则做成 AI 编程智能体可用的技能。** 你的智能体早就知道这些原则的名字。这套技能教它什么时候该用、怎样让动效与你的项目保持一致，以及在交付之前先看一眼实际效果。

[![GitHub stars](https://img.shields.io/github/stars/dylantarre/animation-principles?style=flat&logo=github&label=stars&color=e3b341)](https://github.com/dylantarre/animation-principles/stargazers)
[![skills.sh 安装量](https://skills.sh/b/dylantarre/animation-principles)](https://skills.sh/dylantarre/animation-principles)
[![MIT 许可证](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

<a href="https://dylantarre.github.io/animation-principles/examples/pips-leap.html"><img src="./assets/demos/mascot-landing.gif" width="680" alt="海鹦 Pip 在左右两侧同时跳跃。左侧僵硬地上下平移，右侧先下蹲，再拉伸跃起，落地时压扁。"></a>

*同一个跳跃：左边没有运用原则，右边运用了。[逐帧查看 →](https://dylantarre.github.io/animation-principles/examples/pips-leap.html)*

```bash
npx skills add dylantarre/animation-principles/v2
```

适用于所有支持开放 [Agent Skills](https://agentskills.io) 格式的智能体，包括 Claude Code、Codex、Cursor、Antigravity 和 OpenCode。

## 你可以这样提需求

- “订单发货时，让我们的吉祥物开心地跳起来。”
- “这个下拉菜单感觉很廉价，改好它。”
- “加一个侧边面板，风格要和应用其他部分一致。”
- “这个动画为什么看起来卡顿？”
- “用 Remotion 做一段十秒的片头。”

## 六个技能

| 技能 | 作用 |
|---|---|
| [`animation-principles`](./v2/skills/animation-principles/SKILL.md) | 判断该不该动、应该是什么感觉：时长、重量感、角色、克制，以及减弱动态效果 |
| [`web-motion`](./v2/skills/web-motion/SKILL.md) | 菜单、对话框、列表、页面切换和滚动，支持 CSS、Tailwind、Radix、Motion 和 GSAP |
| [`mobile-motion`](./v2/skills/mobile-motion/SKILL.md) | SwiftUI、Jetpack Compose 和 Reanimated 中的手势、底部面板与触感反馈 |
| [`video-motion`](./v2/skills/video-motion/SKILL.md) | 用 Remotion 和 After Effects 制作标题、标志动画和讲解视频，以及 AI 视频提示词 |
| [`game-motion`](./v2/skills/game-motion/SKILL.md) | Godot、Unity、Three.js 和 Blender 中的跳跃、打击感与镜头 |
| [`motion-audit`](./v2/skills/motion-audit/SKILL.md) | 截取并测量真实画面，找出问题所在 |

每个技能都是一个简短的文件，细节放在参考文件中，需要时才加载。

## 它能看见动效

看起来没问题的代码，动起来仍可能很糟。`motion-audit` 会在无头浏览器中运行你的页面，逐帧推进时间，然后给智能体一张连续画面图和一组测量数据：每个元素移动了多远、何时最快、在哪里停顿，以及开启“减弱动态效果”后的表现。

```bash
node v2/skills/motion-audit/scripts/capture-frames.mjs http://localhost:3000 \
  --do click:#open-menu --duration 400 --clip '#menu' --out menu.png
```

只需要 Node 22 和 Chrome，无需安装任何 npm 包。它在本项目自己的跳跃示例中发现了一处没人注意到的空中停顿。

## 真的有用吗？

在最近一次盲测中，两位评审对比了使用和不使用这套技能制作的页面，题目都是我们事先没有针对性调整过的：

- **Opus 5.6：** 8 次评判中有 7 次更偏好使用技能的版本。
- **Haiku（较小的模型）：** 8 次中有 6 次更偏好，但它做的待办列表有一个撤销功能的错误。

这是一次小规模测试，评审也是 AI。早期草稿对 Opus 没有帮助，[那些结果同样公开](./evals/RESULTS.md)。

## 更多对比

![两侧都有按钮打开弹出菜单。左侧从零缓慢放大，右侧从按钮处展开并迅速关闭。](./assets/demos/button-popover.gif)

![两侧都有三张卡片出现。左侧同时滑入，右侧主卡片先出现，其余随后跟上。](./assets/demos/staggered-reveal.gif)

*这三段演示是为说明概念而手工制作的，并非模型输出的录屏。*

## 安装

```bash
npx skills add dylantarre/animation-principles/v2                      # 全部六个
npx skills add dylantarre/animation-principles/v2 --skill web-motion   # 只装一个
npx skills add dylantarre/animation-principles/v2 --agent codex        # 指定智能体
```

作为 Claude Code 插件安装：

```
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

其他智能体请直接读取 [AGENTS.md](./AGENTS.md)。

## 已经在用 v1？

**对你来说一切不变。** 144 个原始技能都还在，内容未改，路径相同。安装、更新和链接都照常可用：

```bash
npx skills add dylantarre/animation-principles                          # 原始合集
npx skills add dylantarre/animation-principles --skill framer-motion    # 单个原始技能
```

六个新技能使用全新的名称，不会替换你已安装的任何技能。可以在 [v1 索引](./docs/index.md)中浏览原始技能，或查看[新旧技能对照](./CHANGELOG.md#where-v1-topics-live-now)。

## 测试范围

CSS、React、Tailwind、Motion、GSAP、Remotion 和 SwiftUI 示例都由[测试套件](./evals/test-examples.mjs)编译或运行，组件示例还会在真实浏览器中播放并测量。Blender 示例在 4.3 上运行过。Jetpack Compose、Godot 和 Unity 示例依据官方文档编写，尚未编译。

## Star 增长

<a href="https://star-history.com/#dylantarre/animation-principles&amp;Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=dark">
    <img src="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=light" width="680" alt="dylantarre/animation-principles 的 GitHub star 增长曲线">
  </picture>
</a>

## 参与贡献与致谢

参见 [CONTRIBUTING.md](./CONTRIBUTING.md)。内容基于 Ollie Johnston 与 Frank Thomas 在 *The Illusion of Life: Disney Animation*（1981）中总结的 12 条原则。采用 [MIT 许可证](./LICENSE)发布。
