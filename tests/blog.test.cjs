const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const md = require('../assets/markdown.js')
const root = path.join(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

test('解析中文文档、Windows 换行、标签和缩进代码', () => {
  const source = '\uFEFF---\r\ndate: 2026-02-04\r\ntags: 体验， 设计, 体验\r\ncover: walk\r\n---\r\n# 标题\r\n\r\n## 小节\r\n\r\n```js\r\n  f()\r\n```'
  const post = md.parse(source)
  assert.deepEqual(post.tags, ['体验', '设计'])
  assert.equal(post.title, '标题')
  assert.equal(post.cover, 'walk')
  assert.equal(post.date, '2026-02-04')
  assert.match(post.body, /\n  f\(\)\n/)
})

test('没有文件头时保留正文、自动生成摘要并提供默认封面', () => {
  const post = md.parse('## 目录项\n\n**重点**和[归档](#/archive)，还有 `code`。')
  assert.equal(post.cover, 'notes')
  assert.match(post.body, /^## 目录项/)
  assert.equal(md.excerpt(post), '重点和归档，还有 code。')
  assert.equal(md.excerpt({ ...post, summary: '指定' }), '指定')
})

test('目录跳过代码中的标题，重名小节仍能独立跳转', () => {
  const { html, headings } = md.render('## 使用\n```html\n## 不入目录\n<p>\n```\n### 使用')
  assert.deepEqual(headings.map(h => h.title), ['使用', '使用'])
  assert.notEqual(headings[0].id, headings[1].id)
  for (const h of headings) assert.ok(html.includes(`id="${h.id}"`))
  assert.ok(html.includes('## 不入目录\n&lt;p&gt;'))
})

test('表格、清单、引用、站内链接与本地配图', () => {
  const { html } = md.render('| 格式 | 内容 |\n| --- | --- |\n| **甲** | `乙` |\n\n- [x] 做完\n- [ ] 待办\n> 引用\n\n[首页](#/)\n![说明](assets/images/walk.webp)')
  for (const part of ['<table>', '<strong>甲</strong>', '<code>乙</code>', 'checked', '<blockquote>引用</blockquote>', 'href="#/"', 'src="assets/images/walk.webp"']) {
    assert.ok(html.includes(part), part)
  }
})

test('原始 HTML、脚本链接和属性中的特殊字符按文本处理', () => {
  const { html } = md.render('## <b>标题</b>\n[链接](JAVASCRIPT:alert)\n![x](data:text/html,hello)\n!["><svg>](a.png)\n\n```"><img>\n<script>\n```')
  assert.doesNotMatch(html, /<b>|<svg>|<script>|href="JAVASCRIPT:|src="data:|<img>/i)
  assert.match(html, /alt="&quot;&gt;&lt;svg&gt;"/)
})

test('按年归档和无日期选读合在一页时，每篇文章只出现一次', () => {
  const posts = [
    { id: 'today', date: '2026-12-31', title: '主文' },
    { id: 'first', date: '', title: '选读甲' },
    { id: 'second', date: '', title: '选读乙' }
  ]
  const page = {}
  const stub = { querySelector: () => stub, setAttribute() {}, focus() {} }
  const document = {
    querySelector: selector => selector === '#page' ? page : stub,
    querySelectorAll: () => [], getElementById: () => stub, addEventListener() {},
    documentElement: { dataset: {} }
  }
  vm.runInNewContext(read('assets/app.js'), {
    Markdown: md, UI: {}, location: { hash: '#/archive' }, navigator: { platform: '' },
    document, window: { BLOG_POSTS: posts, addEventListener() {}, scrollTo() {} }
  })
  const links = [...page.innerHTML.matchAll(/href="#\/post\/([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(links, posts.map(post => post.id))
})

test('文章索引与源文件一致，所有封面和首页资源都存在', () => {
  const window = {}
  vm.runInNewContext(read('assets/posts.js'), { window })
  const posts = window.BLOG_POSTS
  const sources = fs.readdirSync(path.join(root, 'content')).filter(file => !file.startsWith('_') && /\.md$/i.test(file))
  assert.equal(posts.length, sources.length)
  assert.equal(new Set(posts.map(p => p.id)).size, sources.length)
  for (const file of sources) {
    const id = file.replace(/\.md$/i, '').normalize('NFC')
    const post = posts.find(p => p.id === id)
    assert.ok(post, file)
    assert.deepEqual(JSON.parse(JSON.stringify(post)), { id, ...md.parse(read(`content/${file}`)) })
    assert.ok(md.render(post.body).html.length > 0)
  }
  for (const key of Object.keys(md.covers)) {
    const file = `assets/images/${key}.webp`
    assert.ok(fs.statSync(path.join(root, file)).size > 0, file)
  }
  for (const [, asset] of read('index.html').matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, asset)), asset)
  }
})
