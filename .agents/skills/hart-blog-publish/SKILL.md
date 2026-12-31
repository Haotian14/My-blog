---
name: hart-blog-publish
description: 核验 Hart 的只读博客每日稿件，生成文章索引，并在已获发布授权的任务中同步 Haotian14/My-blog 的 GitHub Pages。
---

# 发布每日一读

只有在用户请求发布或执行其已授权的日更任务时，才提交和推送。目标是 `https://github.com/Haotian14/My-blog.git` 的 `main` 分支，Pages 从仓库根目录发布。不要变更仓库设置。

1. 从 My-blog 根目录检查 `git status --short --branch`、分支及推送地址。运行 `git fetch origin main`。若工作区干净、仅落后，可执行 `git merge --ff-only origin/main`。有分叉、他人改动影响文章或索引、待提交的其他更改、非本次未推送提交时，保护原状并说明原因。不要强推、重置或带上其他文件。
2. 运行 `node scripts/build-posts.mjs --status`。上海日期当天至多一篇。远端已有当日文章，检查已上线内容即可。已有本次日更的文件或提交，接着核对，不另建一篇。如果只有选题请求，不要自动发布。
3. 校对标题、摘要、封面、事实、来源与隐私。只对本次稿件修正。运行 `node scripts/build-posts.mjs --publish` 和 `node --test tests/blog.test.cjs`。检查差异只包含本日文章及匹配的索引变化，没有让其他未发布文件进入索引。
4. 指定两个路径 `content/YYYY-MM-DD.md` 和 `assets/posts.js` 暂存、检查并提交，提交身份使用 `Haotian14 <104250153+Haotian14@users.noreply.github.com>` 的 GitHub 隐私地址，使用 git -c 参数即可。只向 `git push origin HEAD:main` 推送。超时先核实远端 SHA 和文章，勿重复提交。
5. 检查远端 main、Pages 构建及 `https://haotian14.github.io/My-blog/assets/posts.js` 最新一项与本次文章一致。优先用 `node scripts/check-live.mjs`，发布尚在构建时最多等待约三分钟。不给未验证的上线结果报成功。返回标题、阅读链接和实际发布状态，若受阻，保留稿件及已完成步骤。
