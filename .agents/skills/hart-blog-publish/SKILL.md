---
name: hart-blog-publish
description: 核验 Hart 只读博客的日更状态，在已授权的发布任务中生成索引、提交、推送并验证 GitHub Pages。负责当日去重及中断后续发。
---

# 准备与发布

先读[写作流程](../../../WRITING.md)。仅在用户明确请求发布或执行已获授权的日更时操作远端。单项写作与演练不进入发布流程。只发布文章，禁止改站点、Skill、任务或仓库设置。

## 开始时先核对

1. 在 My-blog 根目录检查 `git status --short --branch`、当前分支及 `git remote get-url --push origin`。发布目标只限 `https://github.com/Haotian14/My-blog.git` 的 main。运行 `git fetch origin main`，核对 HEAD 与 origin/main。干净且仅落后时可用 `git merge --ff-only origin/main`。分叉、存有无关待提交或未推送的变更、文章或索引有不明改动时保留原状并报告。
2. 运行 `node scripts/build-posts.mjs --status` 取上海日期，下文的 `D` 用该日期替换。对照远端 `content/D.md`。已发布就验证线上结果后结束，不再写第二篇。若远端已有稿件但线上未更新，只查部署。若已有本次的未推送提交，先核对其差异，后续从推送恢复。仅当能确认遗留稿件来自本次日更时才接着审稿。归属不明时停止，不覆盖。
3. 缺稿时按流程依次执行选题调研、写作、独立审稿。完成后返回下节。遇到时间跨日重新核对状态，不将旧稿换日期补发。

## 只提交本次定稿

1. 复查日期、远端、文件状态和审稿结果。新稿以独占方式从临时目录复制到 `content/D.md`（如 Node 的 `copyFileSync` 配合 `constants.COPYFILE_EXCL`）。文件已存在时先确认归属。若是本次日更留下的文件且与审定稿逐字一致，跳过复制，接续生成索引。否则保留两个版本并报告差异，不覆盖原稿。
2. 执行 `node scripts/build-posts.mjs --publish` 和 `node --test tests/*.test.*`。检查索引只新增本次文章。校验失败保留文件并报告，不推送。
3. 用 `git add -- content/D.md assets/posts.js` 暂存两个实际路径，核查 `git diff --cached --name-only`、`git diff --cached --check` 及完整暂存差异。仅这两个文件且无私密内容才可提交。使用 `git -c user.name=Haotian14 -c user.email=104250153+Haotian14@users.noreply.github.com commit` 配合标题，保持用户全局配置不变。
4. 只用 `git push origin HEAD:main`，禁止强推或重置。超时先比对远端 SHA 和文章，避免重复提交。推送被拒绝时保留现场，报告分歧。

## 验收

核对远端 main 与本次提交，运行 `node scripts/check-live.mjs`。它对照公开站点的首页及文章索引，最多等待约三分钟。内容一致才返回已上线及直达链接。未通过时检查 Pages 构建状态，明确区分本地成稿、已提交、已推送和线上已验证。
