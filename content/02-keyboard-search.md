---
title: 给博客加上 ⌘ K 快捷搜索
category: 效率工具
tags: 快捷键, JavaScript, 搜索
cover: keys
summary: 手不用离开键盘，也能从一句模糊的印象，回到某一篇写过的笔记。
---

有时我只记得自己写过 `minmax`，早忘了标题。最顺手的查找方式是按下快捷键，敲几个字，按回车，直接跳到文章里。

## 给搜索留一个入口

在页头放一个能点击的搜索按钮，旁边标上键盘提示。即使没有实体键盘，读者也能从同一个位置打开搜索框。

用 `dialog` 元素装搜索框，输入框加上 `autofocus`。调用 `showModal()` 后，输入焦点会落进弹窗里，按 Esc 也可以关闭它。

## 处理组合键

在 Mac 上用 Command，其他键盘上用 Ctrl。还要留意中文输入法的组词过程，候选词没选完时，不要让快捷键提前接管。

```js
document.addEventListener('keydown', event => {
  if (event.isComposing || event.repeat) return
  const modifier = event.metaKey || event.ctrlKey
  if (modifier && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (!dialog.open) dialog.showModal()
  }
})
```

## 把一条查询拆开

输入「CSS 布局」时，两个词不一定连在一起。把查询按空白拆成词，让每个词都能在标题、标签或正文里找到，就可以缩小结果范围。

```js
const words = query.trim().toLowerCase().split(/\s+/)
const matches = posts.filter(post => {
  const text = [post.title, ...post.tags, post.body]
    .join(' ').toLowerCase()
  return words.every(word => text.includes(word))
})
```

## 离开搜索框

最后跟着手指的动作走一遍。用上下方向键选中结果时，要把当前项滚动到视野里。按回车打开文章，按 Esc 关闭搜索。如果没有匹配的文章，就留在输入框，方便再删两个字。
