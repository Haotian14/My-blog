import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const site = 'https://haotian14.github.io/My-blog/'
const files = ['index.html', 'assets/posts.js']
const local = await Promise.all(files.map(file => readFile(new URL('../' + file, import.meta.url), 'utf8')))
const [lead] = JSON.parse(local[1].slice(local[1].indexOf('[')))
const deadline = Date.now() + 180000

async function check(file, i) {
  const url = new URL(file, site)
  url.searchParams.set('v', Date.now())
  const res = await fetch(url, { signal: AbortSignal.timeout(12000) })
  if (!res.ok) throw new Error(file + ' 返回 HTTP ' + res.status)
  if ((await res.text()).trim() !== local[i].trim()) throw new Error(file + ' 仍为旧版本')
}

while (true) {
  try {
    await Promise.all(files.map(check))
    console.log(lead.title, site + '#/post/' + encodeURIComponent(lead.id))
    break
  } catch (err) {
    if (err.cause?.code === 'ENOTFOUND' || Date.now() + 15000 >= deadline) throw err
    console.log(err.message + '，等待 Pages 更新')
    await wait(15000)
  }
}
