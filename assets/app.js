function startBlog() {
  const { escape: esc, excerpt, covers } = Markdown
  const { notify, icon } = UI
  const page = document.querySelector('#page')
  const posts = window.BLOG_POSTS
  const theme = document.querySelector('#theme')
  const search = document.querySelector('.search-dialog')
  const results = search.querySelector('.results')
  const query = search.querySelector('#query')
  const hero = document.querySelector('.hero')
  let searchIndex = -1
  let cleanup

  function cover(post) {
    return `assets/images/${Object.hasOwn(covers, post.cover) ? post.cover : 'notes'}.webp`
  }

  function postLink(post) {
    return `#/post/${encodeURIComponent(post.id)}`
  }

  function minutes(post) {
    const text = post.body.replace(/\]\([^)]+\)/g, ']').replace(/\s/g, '')
    return `${Math.max(1, Math.ceil(text.length / 350))} 分钟阅读`
  }

  function meta(post) {
    const tone = { 效率工具: 'tools', 短篇故事: 'life', 生活随笔: 'life', 'AI 应用': 'ai' }[post.category] || ''
    return `<div class="meta">
      <span class="badge ${tone}">${esc(post.category)}</span>
      ${post.date ? `<time datetime="${esc(post.date)}">${esc(post.date.replaceAll('-', '.'))}</time>` : ''}
      <span class="duration">${minutes(post)}</span>
    </div>`
  }

  function card(post, index) {
    return `<a class="card" href="${postLink(post)}">
      <div class="cover"><img src="${cover(post)}" alt="" ${index > 2 ? 'loading="lazy"' : ''}></div>
      <div class="card-info">
        ${meta(post)}
        <h3 class="card-title">${esc(post.title)}</h3>
        <p class="card-summary">${esc(excerpt(post))}</p>
      </div>
    </a>`
  }

  function home() {
    const [latest, ...earlier] = posts
    if (!latest) {
      hero.hidden = true
      page.innerHTML = '<p class="empty">第一篇文章还在路上。</p>'
      return
    }
    const date = hero.querySelector('time')
    date.dateTime = latest.date
    date.textContent = latest.date.replaceAll('-', '.')
    const title = hero.querySelector('.lead-title')
    title.textContent = latest.title
    title.href = hero.querySelector('#read').href = postLink(latest)
    hero.querySelector('p').textContent = excerpt(latest)
    hero.querySelector('.read-time').textContent = minutes(latest)
    page.innerHTML = earlier.length ? `<section aria-labelledby="latest">
      <div class="collection-heading">
        <h2 id="latest">${earlier.some(p => p.date) ? '往期与选读' : '精选阅读'}</h2>
        <a href="#/archive">全部 ${posts.length} 篇</a>
      </div>
      <div class="posts">${earlier.slice(0, 6).map(card).join('')}</div>
    </section>` : ''
  }

  function archive(posts) {
    const years = [...new Set(posts.map(p => p.date.slice(0, 4)))]
    page.innerHTML = `<section class="inner narrow">
      <h1>文章归档</h1><p class="lede">共 ${posts.length} 篇文章</p>
      ${years.map(year => `<section class="archive-group"><h2>${esc(year || '精选阅读')}</h2>
        ${posts.filter(p => p.date.slice(0, 4) === year).map(p => `<a href="${postLink(p)}">
          ${p.date ? `<time>${esc(p.date.slice(5).replace('-', '.'))}</time>` : '<small>选读</small>'}<strong>${esc(p.title)}</strong>
          <span>${esc(p.category)}</span></a>`).join('')}
      </section>`).join('')}
    </section>`
  }

  function missing() {
    page.innerHTML = `<section class="inner narrow"><h1>没有找到这篇文章</h1>
      <p class="lede">请从归档中查看其他文章。</p><a class="button" href="#/">返回首页</a></section>`
  }

  function article(post) {
    const { headings, html } = Markdown.render(post.body)
    const toc = headings.filter(h => h.level <= 3)
    page.innerHTML = `<div class="inner reader ${toc.length ? '' : 'no-toc'}">
      <article>
        <a class="breadcrumb" href="#/">首页</a><span class="separator">/</span><a class="breadcrumb" href="#/archive">归档</a>
        <h1>${esc(post.title)}</h1>
        ${meta(post)}
        <img src="${cover(post)}" class="article-cover" alt="">
        <div class="prose">${html}</div>
        <a class="back-link" href="#/archive">${icon('archive')} 浏览全部文章</a>
      </article>
      ${toc.length ? `<aside class="toc"><details open><summary>文章目录</summary>
        ${toc.map(h => `<button data-heading="${h.id}" class="level-${h.level}">${esc(h.title)}</button>`).join('')}
      </details></aside>` : ''}
    </div>`

    if (!toc.length) return
    const buttons = [...page.querySelectorAll('[data-heading]')]
    const sections = buttons.map(button => document.getElementById(button.dataset.heading))
    const details = page.querySelector('.toc details')
    details.open = !matchMedia('(max-width: 840px)').matches
    buttons.forEach((button, i) => {
      button.onclick = () => {
        if (matchMedia('(max-width: 840px)').matches) details.open = false
        sections[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      }
    })
    let current = -1
    function sync() {
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 1
      const index = atBottom ? buttons.length - 1 : Math.max(0, sections.findLastIndex(el => el.getBoundingClientRect().top < 110))
      if (current === index) return
      buttons[current]?.removeAttribute('aria-current')
      buttons[index].setAttribute('aria-current', 'true')
      current = index
    }
    window.addEventListener('scroll', sync, { passive: true })
    sync()
    cleanup = () => window.removeEventListener('scroll', sync)
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      notify('已复制到剪贴板')
    } catch {
      notify('浏览器未允许复制，请手动选取内容')
    }
  }

  function showResults() {
    const words = query.value.trim().toLowerCase().split(/\s+/)
    const matches = posts.filter(post => {
      const text = [post.title, post.category, ...post.tags, post.summary, post.body].join(' ').toLowerCase()
      return words.every(word => text.includes(word))
    })
    search.querySelector('.search-count').textContent = query.value.trim() ? `找到 ${matches.length} 篇文章` : '最近文章'
    results.innerHTML = matches.map(post => `<a class="result" href="${postLink(post)}">
      <img src="${cover(post)}" alt=""><span><b>${esc(post.title)}</b><small>${esc(post.category)} · ${esc(post.date || '选读')}</small></span>
    </a>`).join('') || '<p class="empty">试试其他关键词，或搜索一个标签。</p>'
    results.scrollTop = 0
    searchIndex = -1
  }

  function openSearch() {
    query.value = ''
    showResults()
    search.showModal()
    query.focus()
  }

  query.oninput = showResults
  query.onkeydown = event => {
    const links = results.children
    if (event.isComposing || !results.querySelector('a')) return
    if (event.key === 'Enter') {
      event.preventDefault()
      links[Math.max(0, searchIndex)].click()
    }
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      links[searchIndex]?.classList.remove('active')
      if (searchIndex < 0) searchIndex = event.key === 'ArrowDown' ? 0 : links.length - 1
      else searchIndex = (searchIndex + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
      links[searchIndex].classList.add('active')
      links[searchIndex].scrollIntoView({ block: 'nearest' })
    }
  }
  search.onclick = event => {
    if (event.target === search || event.target.closest('button, a')) search.close()
  }

  function route() {
    cleanup?.()
    cleanup = null
    if (search.open) search.close()
    const [, path = '', slug = ''] = location.hash.split('/')
    const post = posts.find(p => encodeURIComponent(p.id) === slug)
    const title = path === 'archive' ? '文章归档' : post?.title
    document.title = (title ? `${title} · ` : '') + "Hart's Blog"
    hero.hidden = Boolean(path)
    window.scrollTo(0, 0)
    if (!path) home()
    else if (path === 'archive') archive(posts)
    else if (path === 'post' && post) article(post)
    else missing()
    document.getElementById('main').focus({ preventScroll: true })
  }

  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon) })
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('kbd').textContent = 'Ctrl K'
  document.querySelector('#search-trigger').onclick = openSearch
  document.querySelector('.skip-link').onclick = event => {
    event.preventDefault()
    document.getElementById('main').focus()
  }
  function updateThemeLabel() {
    theme.title = document.documentElement.dataset.theme === 'dark' ? '切换浅色模式' : '切换深色模式'
    theme.setAttribute('aria-label', theme.title)
  }
  theme.onclick = () => {
    const root = document.documentElement
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('hart.theme', JSON.stringify(root.dataset.theme))
    } catch {
      notify('主题仅在本次访问中生效')
    }
    updateThemeLabel()
  }
  updateThemeLabel()
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy]')
    if (button) copy(button.closest('.code-block').querySelector('code').textContent)
  })
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !event.isComposing) {
      event.preventDefault()
      if (!search.open) openSearch()
    }
  })
  window.addEventListener('hashchange', route)
  route()
}

startBlog()
