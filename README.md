# Hart's Blog

[开始阅读](https://haotian14.github.io/My-blog/) · [文章归档](https://haotian14.github.io/My-blog/#/archive)

每天读一个关于 AI、工程或日常观察的问题。首页展示最新一篇，往期文章按年份归档。六篇无日期的选读包含技术笔记和虚构短篇。文章由 Codex 选题与撰写，页面只提供阅读、检索和主题切换。

## 每日写作

仓库内的三个 Codex 技能共同维护文章。

| 技能 | 负责内容 |
| --- | --- |
| [hart-blog-topic](.agents/skills/hart-blog-topic/SKILL.md) | 查看近期题材，从不同角度寻找值得讲清的问题 |
| [hart-blog-write](.agents/skills/hart-blog-write/SKILL.md) | 查证来源，撰写原创中文稿，检查叙事和事实 |
| [hart-blog-publish](.agents/skills/hart-blog-publish/SKILL.md) | 去重、生成索引、测试并在获授权后发布到 GitHub Pages |

写作方法参考了数字生命卡兹克的 [khazix-writer](https://github.com/KKKKhazix/khazix-skills/tree/main/khazix-writer)。本文库使用独立编写的规则。调度由本机 Codex 负责，GitHub Pages 负责静态托管。仅克隆仓库不会启动定时任务。

## 本地阅读与检查

直接打开 `index.html` 即可阅读。站点只用浏览器原生 HTML、CSS 和 JavaScript。索引和测试脚本使用 Node.js 内置模块，无需安装 npm 依赖。

```sh
node scripts/build-posts.mjs --status
node scripts/build-posts.mjs
node --test tests/blog.test.cjs
```

日更文件名为 `content/YYYY-MM-DD.md`。日期按北京时间计算，与文件名一致。文件头示例如下。

```markdown
---
title: AI 视频生成到一半，刷新页面会怎样？
date: 2026-12-31
category: AI 应用
tags: 异步任务, 产品设计
cover: night
summary: 一次点击为什么可能创建两个任务？
---

正文从这里开始。

## 小标题
```

可用封面为 `grid`、`keys`、`walk`、`notes`、`night` 和 `coffee`。[查看插画提示词](assets/images/prompts.md)。正文支持常用 Markdown 标题、链接、图片、代码块、简单列表和表格。

日更时运行 `node scripts/build-posts.mjs --publish`，该命令要求存在当天的文章，只生成本地索引。测试通过后将当日文件和 `assets/posts.js` 一起推送到 main。运行 `node scripts/check-live.mjs` 可核对线上首页及文章索引。仓库及站点均公开，请勿保存私密资料。
