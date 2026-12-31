import { execFile } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const feeds = [
  ['AIHOT', 'https://aihot.news/api/v1/agent/latest', parseAIHOT],
  ['GitHub Trending', 'https://github.com/trending', parseTrending],
  ['Hacker News', 'https://news.ycombinator.com/rss', parseRss],
  ['OpenAI', 'https://openai.com/news/rss.xml', parseRss],
  ['Google AI', 'https://blog.google/innovation-and-ai/technology/ai/rss/', parseRss]
]

function decode(text) {
  const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#x27;': "'", '&#39;': "'" }
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&[\w#]+;/g, token => entities[token] ?? token)
    .replace(/\s+/g, ' ').trim()
}

export function parseRss(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(([, item]) => {
    const title = decode(item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
    const url = decode(item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '')
    const date = Date.parse(item.match(/<pubDate>(.*?)<\/pubDate>/i)?.[1])
    return { title, url, feedTime: Number.isFinite(date) ? new Date(date).toISOString() : null }
  })
}

export function parseTrending(html) {
  const projects = []
  for (const [, row] of html.matchAll(/<article\b[^>]*class="Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/gi)) {
    const heading = row.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)?.[1]
    const repo = heading?.match(/href="\/([\w.-]+\/[\w.-]+)"/)?.[1]
    if (repo) projects.push({ title: repo, url: `https://github.com/${repo}` })
  }
  return projects
}

export function parseAIHOT(markdown) {
  const items = []
  for (const entry of markdown.split(/^\d+\. /m).slice(1)) {
    const heading = entry.match(/^\[(.+)\]\((https:\/\/aihot\.news\/items\/\S+)\)/)
    const url = entry.match(/^\s*原文[：:]\s*(https?:\/\/\S+)/m)?.[1]
    const meta = entry.match(/^\s*(.+?) · 发布于\s+(\d\d-\d\d \d\d:\d\d)/m)
    if (heading && url) items.push({
      title: heading[1], url, canonical: heading[2], publisher: meta?.[1] ?? null, timeBeijing: meta?.[2] ?? null
    })
  }
  return items
}

async function collect([source, url, parse]) {
  // 外部标题和链接仅作选题线索，不把返回的内容拼进命令或自动跟进其中的链接。
  try {
    const agent = source === 'AIHOT' ? 'aihot-skill/2.0.0 (+https://aihot.news/aihot-skill/)' : 'HartBlogReader/1.0'
    const { stdout } = await run('curl', [
      '--disable', '--fail', '--silent', '--show-error', '--compressed', '--proto', '=https',
      ...(source === 'AIHOT' ? [] : ['--location', '--max-redirs', '3']),
      '--max-time', '20', '--user-agent', agent, url
    ], { maxBuffer: 8 * 1024 * 1024 })
    const items = parse(stdout).filter(item => item.title && /^https?:\/\/\S+$/.test(item.url)).slice(0, 10)
    if (!items.length) return { source, url, error: '未识别到内容，请核对原站' }
    return { source, url, items }
  } catch (error) {
    return { source, url, error: error.stderr?.trim().slice(0, 160) || error.message }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const results = await Promise.all(feeds.map(collect))
  console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), results }, null, 2))
  if (results.every(result => result.error)) process.exitCode = 1
}
