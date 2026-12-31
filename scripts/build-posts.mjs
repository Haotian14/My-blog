import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Markdown from '../assets/markdown.js'

const mode = process.argv[2]
if (![undefined, '--status', '--publish'].includes(mode)) throw new Error('未知参数')
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date())
const content = fileURLToPath(new URL('../content/', import.meta.url))
const files = (await readdir(content)).filter(file => /\.md$/i.test(file) && !file.startsWith('_')).sort()
const posts = []
const dates = new Set()
const titles = new Set()

for (const file of files) {
  const id = file.replace(/\.md$/i, '').normalize('NFC')
  const source = await readFile(join(content, file), 'utf8')
  const post = Markdown.parse(source)
  const { title, date, body } = post
  if (!id || posts.some(p => p.id === id)) throw new Error(file + ' 文件名冲突')
  if (!title || !body || !Markdown.render(body).html) throw new Error(file + ' 缺少标题或正文')
  if (titles.has(title)) throw new Error(file + ' 重复标题')
  titles.add(title)
  // 首发选读用普通文件名，不给它们编造历史发布日期。
  if (date || /^\d{4}-/.test(id)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))
        || new Date(date).toISOString().slice(0, 10) !== date || date !== id) {
      throw new Error(file + ' 文件名和有效日期必须一致，格式为 YYYY-MM-DD.md')
    }
    if (dates.has(date)) throw new Error(file + ' 当天已有文章')
    if (date > today) throw new Error(file + ' 暂未到发布时间')
    if (!post.summary || !post.tags.length || !/^category: +\S/m.test(source) ||
        !Object.hasOwn(Markdown.covers, source.match(/^cover: +(.+)$/m)?.[1].trim())) {
      throw new Error(file + ' 请检查摘要、分类、标签和封面')
    }
    dates.add(date)
  }
  posts.push({ id, ...post })
}

posts.sort((a, b) => b.date.localeCompare(a.date))
if (mode === '--status') {
  const daily = posts.filter(post => post.date).slice(0, 20)
  // 首发选读始终参与查重，不占用日更的 20 个统计名额。
  const recent = daily.concat(posts.filter(post => !post.date))
  const categoryCounts = Object.create(null)
  for (const { category } of daily) {
    categoryCounts[category] = (categoryCounts[category] ?? 0) + 1
  }
  console.log(JSON.stringify({
    today, exists: dates.has(today), categoryCounts,
    recent: recent.map(({ id, date, title, category, tags, summary, cover }) =>
      ({ id, date, title, category, tags, summary, cover }))
  }, null, 2))
} else {
  if (mode === '--publish' && !dates.has(today)) throw new Error('缺少今日稿件 content/' + today + '.md')
  const output = '// 由 scripts/build-posts.mjs 生成。请修改 content/ 中的 Markdown 源文件。\n' +
    'window.BLOG_POSTS = ' + JSON.stringify(posts, null, 2) + '\n'
  await writeFile(new URL('../assets/posts.js', import.meta.url), output)
  console.log('已更新 ' + posts.length + ' 篇文章')
}
