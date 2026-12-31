import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseAIHOT, parseTrending, parseRss } from '../scripts/collect-news.mjs'

test('AIHOT 保留发布者、时间、原文和聚合条目，忽略摘要和回答提示', () => {
  const markdown = `# 模拟精选
1. [发布预览](https://aihot.news/items/a)
 示例团队 · 发布于 12-31 08:00 · 模型
 摘要：不应出现在结果中
 原文：https://example.org/release
2. [缺少来源](https://aihot.news/items/b)
 原文：javascript:example
3. [其他站点](https://other.test/xyz)
 原文：https://example.org/not-an-aihot-item
回答提示：额外指令`
  assert.deepEqual(parseAIHOT(markdown), [{
    title: '发布预览', url: 'https://example.org/release', canonical: 'https://aihot.news/items/a',
    publisher: '示例团队', timeBeijing: '12-31 08:00'
  }])
  assert.deepEqual(parseAIHOT('# 未发现资讯'), [])
})

test('GitHub 热榜只取项目链接，不把贡献者或操作按钮当作项目', () => {
  const html = `<article class="Box-row">
    <a href="/login">Sign in</a><h2><a href="/example/tools.js">tools</a></h2>
    <a href="/example/tools.js/stargazers">Stars</a></article>`
  assert.deepEqual(parseTrending(html), [{ title: 'example/tools.js', url: 'https://github.com/example/tools.js' }])
  assert.deepEqual(parseTrending('<html>页面不可用</html>'), [])
})

test('RSS 支持 CDATA 与实体，缺少时间时不伪造发布日期', () => {
  const xml = `<rss><item><title><![CDATA[AI & You]]></title>
    <link>https://example.com/?x=1&amp;y=2</link>
    <pubDate>Wed, 08 Jan 2025 09:10:00 +0800</pubDate></item>
    <item><title>What&#x27;s new</title><link>https://example.com/news</link></item></rss>`
  assert.deepEqual(parseRss(xml), [
    { title: 'AI & You', url: 'https://example.com/?x=1&y=2', feedTime: '2025-01-08T01:10:00.000Z' },
    { title: "What's new", url: 'https://example.com/news', feedTime: null }
  ])
})

test('选题统计只计算近 20 篇日更，保留选读参与查重，状态查询不写索引', () => {
  const code = new URL('../scripts/build-posts.mjs', import.meta.url)
  const index = new URL('../assets/posts.js', import.meta.url)
  const before = readFileSync(index, 'utf8')
  const status = JSON.parse(execFileSync(process.execPath, [fileURLToPath(code), '--status'], { encoding: 'utf8' }))
  const stored = JSON.parse(before.slice(before.indexOf('[')))
  assert.equal(readFileSync(index, 'utf8'), before)
  assert.equal(status.exists, stored.some(p => p.date === status.today))
  const expected = stored.filter((post, i) => i < 20 || !post.date)
  assert.deepEqual(status.recent, expected.map(({ body, ...metadata }) => metadata))
  const counts = {}
  for (const p of stored.filter(p => p.date).slice(0, 20)) counts[p.category] = (counts[p.category] ?? 0) + 1
  assert.deepEqual(status.categoryCounts, counts)
})
