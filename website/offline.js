/* Lets the page run from a folder, by double-clicking index.html. Browsers refuse fetch() on file:// pages, so there the data files
   (.json, builder.html, the part downloads) are read from _off/<name>.js, made by offline.py, and handed back as if they were fetched.
   On a server (http, https) this file does nothing. */
(() => {
  if (location.protocol !== 'file:') return
  const real = window.fetch, got = new Map(), waiting = new Map()
  window.__off = (path, kind, data) => waiting.get(path)?.(kind, data)
  const load = path => got.get(path) ?? (got.set(path, new Promise((ok, no) => {
    waiting.set(path, (kind, data) => ok([kind, data]))
    const s = document.createElement('script'); s.src = '_off/' + path + '.js'; s.onerror = () => { got.delete(path); no(new Error('missing ' + path)) }; document.head.append(s)
  })), got.get(path))
  window.fetch = (url, opt) => {
    const p = String(url).replace(/^\.\//, '').split(/[?#]/)[0]
    if (/^[a-z][a-z0-9+.-]*:/i.test(p) || opt?.method === 'POST') return real(url, opt)
    return load(p).then(([kind, data]) => new Response(kind == 'b64' ? Uint8Array.from(atob(data), c => c.charCodeAt(0)) : data, { status: 200 }), () => new Response('', { status: 404 }))
  }
})()
