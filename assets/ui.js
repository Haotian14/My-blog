function createUI() {
  const icons = {
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10q0 1 1 1h12q1 0 1-1V9M10 13h4"/>',
    book: '<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14"/>',
    sunrise: '<path d="M2 17h20M5 21h14M12 2v3M3 6l2.5 2.5M21 6l-2.5 2.5M2 12l1 .5m19-.5-1 .5"/><path d="M6 17a6 6 0 0 1 12 0Z" fill="#ffd24f"/>',
    search: '<circle cx="10.6" cy="10.6" r="7.4"/><path d="m16 16 5 5"/>',
    moon: '<path d="M20.8 14A9 9 0 1 1 10 3.2a7.4 7.4 0 0 0 10.8 10.8Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    close: '<path d="M6 6l12 12M6 18 18 6"/>',
  }

  function icon(name) {
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
  }

  let timer
  function notify(message) {
    const toast = document.querySelector('#toast')
    toast.textContent = message
    clearTimeout(timer)
    timer = setTimeout(() => { toast.textContent = '' }, 3200)
  }

  return { icon, notify }
}

const UI = createUI()
