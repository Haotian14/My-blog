# Hart's Blog

[开始阅读](https://haotian14.github.io/My-blog/) · [文章归档](https://haotian14.github.io/My-blog/#/archive)

每天读一个关于 AI、工程或日常观察的问题。首页展示最新一篇，往期日更按年份归档，无日期的文章收在精选阅读里。文章由 Codex 选题与撰写，页面只提供阅读、检索和主题切换。

## 每日写作

日更入口是 [WRITING.md](WRITING.md)。本机 Codex 每天北京时间 08:00 读取这份流程，先核对当天状态，再按需执行下面四个项目技能。想调整选题方向、比例或审稿标准，可以直接修改流程和对应技能。

| 技能 | 负责内容 |
| --- | --- |
| [hart-blog-topic](.agents/skills/hart-blog-topic/SKILL.md) | 采集五路公开线索，结合往期选题，追溯原始资料并对比替代方案 |
| [hart-blog-write](.agents/skills/hart-blog-write/SKILL.md) | 将研究材料写成一篇有案例、有判断的中文稿 |
| [hart-blog-review](.agents/skills/hart-blog-review/SKILL.md) | 运行中文检查、独立审稿，复核事实与隐私 |
| [hart-blog-publish](.agents/skills/hart-blog-publish/SKILL.md) | 查重、生成索引、测试并在获授权后发布，核对 GitHub Pages |

项目使用了数字生命卡兹克公开的 AIHOT、hv-analysis、khazix-writer 和 human-writing 材料，见[固定版本和许可证](vendor/README.md)。可单独运行 `node scripts/collect-news.mjs` 读取资讯线索。脚本不写文章、不推送。独立评审复用本机的 agent-cast。仅克隆仓库不会启动定时任务。

## 本地阅读与检查

直接打开 `index.html` 即可阅读。站点只用浏览器原生 HTML、CSS 和 JavaScript。索引和测试脚本使用 Node.js 内置模块，无需安装 npm 依赖。

```sh
node scripts/build-posts.mjs --status
node scripts/build-posts.mjs
node --test tests/*.test.*
```

日更文件名为 `content/YYYY-MM-DD.md`。日期按北京时间计算，与文件名一致。文件头按以下示例填写。

```markdown
---
title: 婚礼办到一半，AI 又去写代码了
date: 2026-12-31
category: AI 应用
tags: OpenAI, EIM-1, 多智能体, 人机协作
cover: night
summary: 17 个 AI 接到一份芯片软件优化的活儿，后来给人类发了张请柬。
---

正文从这里开始。

## 小标题
```

可用封面为 `grid`、`keys`、`walk`、`notes`、`night` 和 `coffee`。[查看插画提示词](assets/images/prompts.md)。正文支持常用 Markdown 标题、链接、图片、代码块、简单列表和表格。

日更时运行 `node scripts/build-posts.mjs --publish`，该命令要求存在当天的文章，只生成本地索引。测试通过后将当日文件和 `assets/posts.js` 一起推送到 main。运行 `node scripts/check-live.mjs` 可核对线上首页及文章索引。仓库及站点均公开，请勿保存私密资料。
