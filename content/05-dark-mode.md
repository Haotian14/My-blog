---
title: 给阅读页留一盏夜灯
category: 前端开发
tags: CSS, 深色模式, JavaScript
cover: night
summary: 用一组 CSS 变量打理两套配色，顺手解决刷新页面时短暂的亮色闪烁。
---

深夜打开一篇长文，最刺眼的时刻常常是刷新后的那一瞬间。上次已经切到深色，页面却先亮了一下。要解决它，可以先理一理主题切换的顺序。

## 用途相同的颜色放在一起

把颜色按用途命名，先挑出背景、正文和辅助文字。文章段落、页头、目录都复用这组变量，主题切换时只要改根节点。

```css
:root {
  --paper: #fff;
  --text: #242830;
  --muted: #68717e;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --paper: #14161c;
  --text: #e6e9ef;
  --muted: #a0a9b8;
}

body {
  color: var(--text);
  background: var(--paper);
}
```

## 先恢复偏好，再显示内容

如果把恢复偏好的逻辑留在页面底部，浏览器有机会先按默认主题画出页面。可以在文档头部、样式表之前，放一小段读取偏好的脚本。

```js
try {
  const theme = JSON.parse(localStorage.getItem('hart.theme'))
  if (theme === 'dark') {
    document.documentElement.dataset.theme = 'dark'
  }
} catch {
  // 存储被禁用时，继续使用默认主题
}
```

点击切换时，先改变当前页面，再尝试保存。这样即使存储不可用，这次阅读也能用上喜欢的颜色。

## 再看一眼细节

- 日期和目录这些小字，在两套主题下能否看清？
- 输入框、滚动条和弹窗会不会露出一块过亮的底色？
- 键盘聚焦时，轮廓线在当前背景下还明显吗？

用同一篇长文来回切换，比单独看几块色卡更容易发现问题。
