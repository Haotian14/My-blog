function createMarkdown() {
  const covers = { grid: '网页布局', keys: '快捷键', walk: '散步', notes: '笔记本', night: '月夜', coffee: '咖啡' }
  const escape = text => String(text).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c])

  function tags(text) {
    return [...new Set(text.split(/[,，、]/).map(tag => tag.trim()).filter(Boolean))]
  }

  function parse(source) {
    const fields = {}
    let body = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
    const header = body.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
    if (header) {
      for (const line of header[1].split('\n')) {
        const pair = line.match(/^([a-z]+):\s*(.*)$/)
        if (pair) fields[pair[1]] = pair[2].trim()
      }
      body = body.slice(header[0].length)
    }
    if (!fields.title) {
      body = body.trimStart().replace(/^#\s+(.+)(?:\n|$)/, (_, title) => {
        fields.title = title.trim()
        return ''
      })
    }
    return {
      title: fields.title || '',
      date: fields.date || '',
      category: fields.category || '随笔',
      tags: tags(fields.tags || ''),
      cover: Object.hasOwn(covers, fields.cover) ? fields.cover : 'notes',
      summary: fields.summary || '',
      body: body.trim()
    }
  }

  function excerpt(post) {
    if (post.summary) return post.summary
    return post.body.replace(/```[\s\S]*?```/g, '').replace(/^#{1,6} .*$/gm, '')
      .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1').replace(/[`*>~|]/g, '')
      .replace(/\s+/g, ' ').trim().slice(0, 110)
  }

  // 每个 token 都从原文生成，避免把用户输入或生成过的标签再当作 HTML 解析。
  function inline(text) {
    const pattern = /`([^`\n]+)`|(!?)\[([^\]\n]*)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|~~([^~\n]+)~~|\*([^*\n]+)\*/g
    let html = ''
    let start = 0
    for (const match of text.matchAll(pattern)) {
      html += escape(text.slice(start, match.index))
      const [raw, code, image, alt, url, bold, deleted, em] = match
      if (code) html += `<code>${escape(code)}</code>`
      else if (url) {
        const protocol = url.replace(/[\u0000-\u0020]/g, '').match(/^([a-z][\w+.-]*):/i)?.[1].toLowerCase()
        if (protocol && !['http', 'https'].includes(protocol) && !(protocol === 'mailto' && !image)) {
          html += escape(raw)
        } else if (image) {
          html += `<img loading="lazy" src="${escape(url)}" alt="${escape(alt)}">`
        } else {
          html += `<a href="${escape(url)}" rel="noopener noreferrer">${escape(alt)}</a>`
        }
      } else if (bold) html += `<strong>${escape(bold)}</strong>`
      else if (deleted) html += `<del>${escape(deleted)}</del>`
      else html += `<em>${escape(em)}</em>`
      start = match.index + raw.length
    }
    return html + escape(text.slice(start))
  }

  function render(source) {
    const lines = source.replace(/\r\n?/g, '\n').split('\n')
    const html = []
    const headings = []
    const isTable = i => lines[i].includes('|') && /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim())
    const row = (line, tag) => `<tr>${cells(line).map(cell => `<${tag}>${inline(cell)}</${tag}>`).join('')}</tr>`
    const item = /^\s*(\d+\.|[-*+])\s+(.+)/
    const block = /^(?:#{1,6}\s|```|>|---\s*$|\*\*\*\s*$)/
    let i = 0
    while (i < lines.length) {
      const line = lines[i].trim()
      if (!line) { i++; continue }
      const heading = line.match(/^(#{1,6})\s+(.+)$/)
      if (line.startsWith('```')) {
        const code = []
        const language = line.slice(3).trim()
        i++
        while (i < lines.length && lines[i].trim() !== '```') code.push(lines[i++])
        i++
        html.push(`<div class="code-block"><div class="code-title"><span>${escape(language || 'code')}</span><button type="button" data-copy>复制代码</button></div><pre><code>${escape(code.join('\n'))}</code></pre></div>`)
      } else if (heading) {
        const level = Math.max(2, heading[1].length)
        const title = heading[2].replace(/[`*~]/g, '')
        const id = `section-${headings.length + 1}`
        headings.push({ id, level, title })
        html.push(`<h${level} id="${id}">${inline(heading[2])}</h${level}>`)
        i++
      } else if (/^(---|\*\*\*)$/.test(line)) {
        html.push('<hr>')
        i++
      } else if (line.startsWith('>')) {
        const quote = []
        while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(inline(lines[i++].replace(/^\s*>\s?/, '')))
        html.push(`<blockquote>${quote.join('<br>')}</blockquote>`)
      } else if (item.test(line)) {
        const ordered = /^\d/.test(line)
        const tag = ordered ? 'ol' : 'ul'
        const items = []
        while (i < lines.length) {
          const match = lines[i].match(item)
          if (!match || ordered !== match[1].endsWith('.')) break
          const task = match[2].match(/^\[([ xX])\]\s+(.*)$/)
          const content = task
            ? `<input type="checkbox" disabled ${task[1] === ' ' ? '' : 'checked'}> ${inline(task[2])}`
            : inline(match[2])
          items.push(`<li>${content}</li>`)
          i++
        }
        html.push(`<${tag}>${items.join('')}</${tag}>`)
      } else if (isTable(i)) {
        const head = row(lines[i], 'th')
        const rows = []
        i += 2
        while (i < lines.length && lines[i].includes('|')) rows.push(row(lines[i++], 'td'))
        html.push(`<div class="table-scroll"><table><thead>${head}</thead><tbody>${rows.join('')}</tbody></table></div>`)
      } else {
        const paragraph = [inline(line)]
        i++
        while (i < lines.length && lines[i].trim() && !block.test(lines[i].trim()) && !item.test(lines[i]) && !isTable(i)) {
          paragraph.push(inline(lines[i++].trim()))
        }
        html.push(`<p>${paragraph.join('<br>')}</p>`)
      }
    }
    return { html: html.join('\n'), headings }
  }

  return { covers, escape, parse, excerpt, render }
}

const Markdown = createMarkdown()
if (typeof module !== 'undefined') module.exports = Markdown
