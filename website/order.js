/* Parts and order guide for a wall made in Design your own. Opened by builder.js: Order.open({design, names, draw, wall, back}).
   order.json (from order.py) says which files make each part, how many, in what steel, and what to buy with it. Nothing here names a part or a product.
   names(kind): its name. draw(canvas, what, w, h): a small picture. wall(canvas, w, h): the whole design. back(): called on closing. */
{
const $ = i => document.getElementById('o-' + i), GIT = 'https://github.com/detroit6/_obiekt'
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const plural = (n, a, b = a + 's') => `${n} ${n == 1 ? a : b}`
/* the shop behind each link, since one shop is one order */
const SHOPS = { 'tractorsupply.com': 'Tractor Supply', 'mcmaster.com': 'McMaster-Carr', 'accu-components.com': 'Accu', 'dkhardware.com': 'DK Hardware', 'ikea.com': 'IKEA', 'sugatsune.com': 'Sugatsune', 'lightingdesign.com': 'LightingDesign.com', 'colorcord.com': 'Color Cord Company', 'bulbrite.com': 'Bulbrite', 'henkel-adhesives.com': 'Loctite', 'ergodirect.com': 'ErgoDirect', 'sidiocrate.com': 'Sidio', 'lowes.com': 'Lowe’s', 'kjmagnetics.com': 'K&J Magnetics', 'flos.com': 'Flos', 'zoro.com': 'Zoro' }
const shopOf = n => { if (!n.link) return 'Not chosen yet'; const h = new URL(n.link).hostname, k = Object.keys(SHOPS).find(k => h == k || h.endsWith('.' + k)); return k ? SHOPS[k] : n.maker ?? h.replace(/^www\./, '') }
const bayCm = w => ({ 16: 40, 24: 60, 32: 80 })[w] ?? cmOf(w)
const cmOf = v => { const c = v * 2.54; return String(c >= 20 ? Math.round(c) : c >= 1 ? +c.toFixed(1) : +c.toFixed(2)) }

/* ---------- counting: a design in, everything it takes out. O: order.json. pick: the answers {wall, screen, tv, aligner} ---------- */
function tally(design, O, pick, names) {
  const parts = new Map, files = new Map, buy = new Map, asks = {}, gaps = new Set
  /* key: a kind, or 'hook:' and a mesh. w: width of the bay */
  const add = (key, w, n = 1, lit) => {
    const hook = key.startsWith('hook:') && O.hooks[key.slice(5)], id = hook ? hook[0] : O.kinds[key]
    /* a part, or something inside it, that has no file at this width: said on the page, and the rest still counts */
    const made = i => O.parts[i] && (O.parts[i].files[w] ?? O.parts[i].files.any) && Object.keys(O.with[i] ?? {}).every(made)
    if (!id) { if (!hook && !key.startsWith('hook:')) gaps.add(names(key)); return } if (!made(id)) { gaps.add(names(key) + (w ? `, ${bayCm(w)} cm` : '')); return }
    const P = O.parts[id], at = key + '/' + (P.files.any ? '' : w), own = P.files[w] ?? P.files.any, e = parts.get(at)
    if (e) e.n += n; else parts.set(at, { key, w: P.files.any ? null : w, n, name: names(key), draft: !!P.draft, files: own.filter(f => !hook?.[1] || f[0] == hook[1]).map(([f, q]) => [f, q]), bay: w })
    make(id, w, n, hook?.[1], P.draft); needs(id, w, n, lit)
  }
  const make = (id, w, n, only, draft) => {
    const P = O.parts[id]; for (const [f, q] of P.files[w] ?? P.files.any) { if (only && f != only) continue
      const cut = f == 'desktop' && w != 32 ? w : 0, k = f + (cut ? '/' + cut : ''), e = files.get(k); if (e) e.n += n * q; else files.set(k, { f, cut, n: n * q, draft: !!draft, ...O.files[f] }) }
    for (const other in O.with[id] ?? {}) make(other, w, n * O.with[id][other], null, O.parts[other].draft)
  }
  const needs = (id, w, n, lit, inside) => {
    for (const q of O.needs[id]) {
      if (q.either) { (asks[q.either] ??= new Set).add(q.choice); if (q.choice != pick[q.either]) continue }
      if (inside && /slides/.test(q.what)) continue   // the pair is on the unit's own list
      if (id == 'key-shelf' && !lit) continue
      const v = f => q[f] && typeof q[f] == 'object' ? q[f][w] : q[f], part = v('part'), link = v('link'), k = part ?? q.what, extra = !!q.optional && !(id == 'key-shelf' && !/dimmer/.test(q.what))
      const e = buy.get(k) ?? { what: q.what, maker: q.maker, part, link, n: 0, uses: new Set, notes: new Set, sure: true, optional: true, once: /one roll|one small bottle|^Glue/.test(q.what), half: /makes two/.test(q.note ?? '') }
      e.n += v('qty') * n; e.uses.add(q.for.replace('those screws', 'the screws')); if (q.note) e.notes.add(q.note); e.sure &&= q.sure; e.optional &&= extra; e.half &&= /makes two/.test(q.note ?? ''); buy.set(k, e)
    }
    for (const other in O.with[id] ?? {}) needs(other, w, n * O.with[id][other], lit, true)
  }
  /* where two bays meet, their two uprights can be one double upright instead */
  const ups = design.bays.flatMap(b => [-1, 1].map(s => ({ b, x: b.x + s * b.w * 12.7 }))), near = (a, b) => a.b != b.b && Math.abs(a.x - b.x) < 40, used = new Set; let shared = 0
  for (const a of ups) if (!used.has(a)) {
    const q = ups.find(q => !used.has(q) && q != a && near(a, q) && a.b.h == q.b.h && Math.abs(a.b.z - q.b.z) < 2); used.add(a)
    if (q) (asks.meet ??= new Set(['Two single uprights', 'One double upright']))
    if (q && pick.meet == 'One double upright') { used.add(q); add('dup' + a.b.h, a.b.w) } else { add('up' + a.b.h, a.b.w); shared ||= ups.some(q => near(a, q) && Math.abs(a.b.z - q.b.z) < (a.b.h + q.b.h) * 12.7 - 2) }
  }
  /* two bays one above the other share a wall line: a joining key holds each pair of uprights end to end */
  for (const a of design.bays) for (const b of design.bays) if (a.w == b.w && Math.abs(a.x - b.x) < 2 && Math.abs(a.z + a.h * 12.7 - (b.z - b.h * 12.7)) < 2) add('stack', a.w, 2)
  for (const r of design.rails) add('level', null)
  for (const b of design.bays) for (const p of b.parts) add(p.kind, b.w)
  for (const r of design.rails) for (const h of r.hooks) { const lit = h.bits.some(q => q[0] == 'puck'); for (const q of h.bits) add('hook:' + q[0], null, 1, lit) }
  if (pick.aligner && design.bays.length + design.rails.length) add('aligner', null)
  for (const e of buy.values()) { if (e.once) e.n = 1; if (e.half) e.n = Math.ceil(e.n / 2) }
  return { parts: [...parts.values()], files: [...files.values()].sort((a, b) => a.g - b.g || a.name.localeCompare(b.name, 'en', { numeric: true })), buy: [...buy.values()], gaps: [...gaps], asks: Object.fromEntries(Object.entries(asks).map(([k, v]) => [k, [...v]])), wide: design.bays.some(b => b.w > 24), shared }
}

/* ---------- a zip of zips' insides: each STEP file is copied over as it is, still packed ---------- */
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n }), crc = d => { let c = -1; for (const b of d) c = TABLE[(c ^ b) & 255] ^ c >>> 8; return ~c >>> 0 }
/* one file out of a zip, by the list at its end */
function entry(buf, name) {
  const v = new DataView(buf), td = new TextDecoder; let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) != 0x06054b50) e--
  if (e < 0) throw Error('not a zip'); let at = v.getUint32(e + 16, true)
  for (let n = v.getUint16(e + 10, true); n--;) {
    const len = v.getUint16(at + 28, true), own = td.decode(new Uint8Array(buf, at + 46, len)), size = v.getUint32(at + 20, true)
    if (own == name) { const h = v.getUint32(at + 42, true), from = h + 30 + v.getUint16(h + 26, true) + v.getUint16(h + 28, true); return { how: v.getUint16(at + 10, true), crc: v.getUint32(at + 16, true), size, full: v.getUint32(at + 24, true), data: new Uint8Array(buf, from, size) } }
    at += 46 + len + v.getUint16(at + 30, true) + v.getUint16(at + 32, true)
  }
  throw Error(name + ' is not in its zip')
}
function pack(L) {
  const te = new TextEncoder, body = [], end = []; let at = 0
  const now = new Date, day = (now.getFullYear() - 1980) << 9 | now.getMonth() + 1 << 5 | now.getDate(), time = now.getHours() << 11 | now.getMinutes() << 5
  for (const o of L) {
    const d = o.data, name = te.encode(o.name), h = new DataView(new ArrayBuffer(26)); [[0, 20, 2], [2, 0x800, 2], [4, o.how, 2], [6, time, 2], [8, day, 2], [10, o.crc, 4], [14, d.length, 4], [18, o.full, 4], [22, name.length, 2], [24, 0, 2]].forEach(([p, x, n]) => n == 4 ? h.setUint32(p, x, true) : h.setUint16(p, x, true))
    const c = new DataView(new ArrayBuffer(16)); c.setUint32(12, at, true); body.push(Uint8Array.of(80, 75, 3, 4), h.buffer, name, d); end.push(Uint8Array.of(80, 75, 1, 2, 20, 0), h.buffer, c.buffer.slice(2), name); at += 30 + name.length + d.length
  }
  const e = new DataView(new ArrayBuffer(22)), size = end.reduce((a, b) => a + b.byteLength, 0); e.setUint32(0, 0x06054b50, true); e.setUint16(8, L.length, true); e.setUint16(10, L.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true)
  return new Blob([...body, ...end, e.buffer], { type: 'application/zip' })
}
const plain = (name, text) => { const data = new TextEncoder().encode(text); return { name, how: 0, crc: crc(data), full: data.length, data } }

/* ---------- saving: inside Claude a page may only save through this, and not for everyone ---------- */
let saver = null, cannot = false; const asked = window.claude?.use?.('downloads').then(d => { saver = d; cannot = !d }, () => { cannot = true })
async function save(name, blob) { await asked; if (cannot) throw Error('no saving here'); if (saver) return saver.save({ filename: name, data: blob }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3) }
const got = new Map, zipAt = p => { if (!got.has(p)) got.set(p, fetch(p).then(r => { if (!r.ok) throw Error(p + ' ' + r.status); return r.arrayBuffer() }).catch(e => { got.delete(p); throw e })); return got.get(p) }
const flash = (b, t) => { const was = b.dataset.t ??= b.textContent; b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => b.textContent = was, 2400) }
const busy = async (b, f) => { if (b.busy) return; b.busy = true; b.dataset.t ??= b.textContent; clearTimeout(b.t); b.textContent = 'Preparing'; try { await f(); flash(b, 'Saved') } catch (e) { console.error(e); flash(b, e?.code == 'declined' ? 'Not saved' : 'Download failed') } b.busy = false }
const fileName = f => `groma-${slug(f.name)}${own(f) && f.plain ? '-plain' : ''}${f.draft ? '-draft' : ''}_qty-${f.n}.step`

/* ---------- the page ---------- */
const CSS = `
#b-order{position:absolute;inset:0;z-index:4;grid-area:1/1/3/2;background:#fafafa;overflow:auto;padding:16px 20px 80px;user-select:text;-webkit-user-select:text;overscroll-behavior:contain}
#b-order .in{max-width:1080px;margin:0 auto}#b-order :is(h2,h3,p,ul,ol,dl,table){margin:0;padding:0}
#b-order .bar{display:flex;gap:8px;justify-content:space-between;position:sticky;top:0;z-index:1;pointer-events:none}#b-order .bar>*{pointer-events:auto}#b-order .bar div{display:flex;gap:8px}
#b-builder #b-order .dark{background:#121212!important;color:#fafafa!important}
#b-order .top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:center;margin:20px 0 0}#b-order .top canvas,#b-order .top img{width:100%;display:block}
#b-order h2{font-size:32px;line-height:1.1;font-weight:600;letter-spacing:-.02em;margin:0 0 12px}#b-order section{margin-top:64px}#b-order section>p,#b-order .top p{max-width:60ch;margin-bottom:8px;text-wrap:pretty}
#b-order h3{font-size:15px;font-weight:600;margin:28px 0 0;padding-bottom:6px;border-bottom:1.5px solid #121212;display:flex;justify-content:space-between;gap:16px}#b-order h3 span{font-weight:500}
#b-order .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(184px,1fr));gap:28px 16px;list-style:none;margin-top:20px}#b-order .tiles :is(canvas,img){width:100%;aspect-ratio:200/150;display:block}#b-order .tiles b{font-weight:600;display:block}#b-order .tiles span{display:block}
#b-order table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#b-order :is(td,th){text-align:left;vertical-align:top;padding:9px 16px 9px 0;border-bottom:1px solid #12121226;font-weight:500}#b-order th{font-size:13px;padding:6px 16px 6px 0}#b-order :is(td,th):first-child{width:52px}#b-order :is(td,th):last-child{padding-right:0}#b-order .files :is(td,th):nth-child(2){width:36%}#b-order .files :is(td,th):nth-child(3){width:22%}#b-order .buy :is(td,th):nth-child(2){width:44%}
#b-order small{font-size:13px;display:block;line-height:1.35}#b-order a{color:inherit;text-underline-offset:3px}#b-order .tag{font-size:13px;border:1px solid currentColor;border-radius:99px;padding:0 7px;margin-left:6px;white-space:nowrap;display:inline-block!important;font-weight:500}
#b-order ol{padding-left:20px;max-width:64ch}#b-order li+li{margin-top:6px}#b-order .tiles li{margin:0}
#b-order .get{text-decoration:underline!important;text-underline-offset:3px;padding:6px 0!important;color:inherit}
#b-order .ask{display:flex;flex-wrap:wrap;gap:0 28px;align-items:center}#b-order .ask b{font-weight:600;width:60px}#b-order .ask label{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer}#b-order .ways{align-items:flex-start;gap:4px 28px}#b-order .ways>b{padding-top:12px}#b-order .ways label{flex:1 1 280px;max-width:400px;align-items:flex-start;padding:12px 0}#b-order .ways label b{width:auto}#b-order .ask input{flex:none;accent-color:#121212;width:18px;height:18px;margin:0}
#o-byhand{margin-top:24px}#o-cart p{max-width:60ch;margin-bottom:8px}#o-cart a.pill{display:inline-flex;align-items:center;text-decoration:none;margin-top:4px}#o-cart button:disabled{opacity:1;cursor:default}
@media(max-width:700px){#b-order{padding:10px 14px 60px}#b-order .top{grid-template-columns:minmax(0,1fr);gap:8px}#b-order h2{font-size:28px}#b-order .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}#b-order .ask b{width:100%}#b-order .ask+.ask{margin-top:8px}#b-order .files tr{display:grid;grid-template-columns:40px minmax(0,1fr);border-bottom:1px solid #12121226;padding:8px 0}#b-order .files thead{display:none}#b-order .files td{border:0;padding:0;width:auto!important}#b-order .files td:nth-child(n+3){grid-column:2}#b-order .buy :is(td,th):first-child{width:40px}#b-order .buy :is(td,th):nth-child(2){width:auto}#b-order .buy :is(td,th):nth-child(3){width:38%;overflow-wrap:anywhere}#b-order :is(td,th){padding-right:10px}}
@media print{html.o-on,html.o-on body{overflow:visible!important;height:auto!important;background:#fff!important}html.o-on body>:not(#b-builder),html.o-on #b-builder>:not(#b-order){display:none!important}html.o-on #b-builder{position:static!important;display:block!important;background:#fff!important}#b-order{position:static!important;overflow:visible!important;padding:0!important;background:#fff!important;font-size:12px}#b-order :is(.bar,.get,#o-cart,.ask input,.ask label:not(:has(:checked))){display:none!important}#b-order section{margin-top:32px}#b-order :is(tr,.tiles li,ol li){break-inside:avoid}#b-order :is(h2,h3){break-after:avoid}#b-order .tiles{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px 12px}#b-order h2{font-size:22px}#b-order small{font-size:10.5px}#b-order .top{grid-template-columns:1fr 1fr!important}}
@page{margin:14mm}`
let O = null, api = null, T = null; const pick = { wall: 'Wood studs', screen: 'Screen on the bar', tv: 'TV with M6 holes', aligner: true, meet: 'Two single uprights', finish: 'shop' }
let again = null; const ASK = { wall: 'Wall', meet: 'Joints', screen: 'Screen', tv: 'TV' }
/* plain: every hole left plain by the shop, for its slow service. A press-in nut can't be set at home, so those parts are ordered apart, and so are the ones the slow service won't take */
const home = () => pick.finish == 'home', apart = f => O.groups[f.g][2] == 'shop' && !f.draft && !f.slow, holesOf = L => ({ tap: L.reduce((a, f) => a + (f.tap ?? 0) * f.n, 0), csk: L.reduce((a, f) => a + (f.csk ?? 0) * f.n, 0) })
const own = f => home() && !apart(f), from = f => own(f) && f.plain || f.at, byHand = f => f.cone[0] == 82 ? ['10.8', '2.8'] : [f.cone[1], ((f.cone[1] - 4.4) / 2).toFixed(1)] /* one 90 degree bit does both kinds at home */
const round = v => { const s = v < 300 ? 10 : 50; return '$' + (Math.round(v / s) * s).toLocaleString('en-US') }, cost = way => T.files.reduce((a, f) => a + (f.draft ? 0 : (way == 'home' && f.slow || f.usd || 0) * f.n), 0)
const tag = d => d ? '<span class="tag">Draft</span>' : ''
const link = n => { const t = [n.maker, n.part].filter(Boolean).join(' ') || n.what; return /^https:\/\//.test(n.link ?? '') ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(t)}</a>` : n.part ? esc(t) : 'Not chosen yet' }
const label = f => f.name + (f.cut ? `, cut for a ${bayCm(f.cut)} cm bay` : '')
/* what the shop has to be told, or what to look for on its page */
function todo(f) {
  const L = [], me = own(f); if (me && (f.tap || f.csk)) L.push('Leave every hole plain'); if (f.tap) L.push(`${me ? 'At home: tap' : 'Tap'} ${plural(f.tap, 'hole')} M4 x 0.7`); if (f.nut) L.push(`Press in ${plural(f.nut, 'nut')}, M4`); if (f.csk) L.push(`${me ? 'At home: ' : ''}${plural(f.csk, 'countersink')}, ${me ? 90 : f.cone[0]} degrees, ${me ? byHand(f)[0] : f.cone[1]} mm wide${me ? `, ${byHand(f)[1]} mm deep` : ''}`); if (home() && apart(f)) L.push('Order this one apart'); if (f.small) L.push('Comes with sharp edges. Soften them by hand')
  if (f.draft && /^shell/.test(f.f)) L.push('Its other tapped holes and countersinks are not settled')
  if (f.f == 'desktop') L.push(`${f.cut ? `Cut to ${cmOf(f.cut - 32 + f.s[0])} cm long. ` : ''}Drill three holes in each end for the inserts, 6.75 mm wide and 12 mm deep. The file has none`); if (O.groups[f.g][2] == 'bar') L.push('Drill both ends 3.3 mm, 14 mm deep, and tap them M4, at least 8 mm of thread')
  return L
}
const size = f => { const s = [...f.s]; if (f.cut) s[0] += f.cut - 32; return s.map(cmOf).join(' x ') + ' cm' }
function fileTable(L) { return `<table class="files"><thead><tr><th>Need</th><th>Part</th><th>Size</th><th>Work on it</th></tr></thead><tbody>${L.map(f => `<tr><td>${f.n}</td><td>${esc(label(f))}${tag(f.draft)}</td><td>${size(f)}</td><td>${todo(f).map(esc).join('. ')}</td></tr>`).join('')}</tbody></table>` }
const tools = (bars, hang) => (O.tools ?? []).filter(t => t.when == 'home' ? home() && !hang : t.when == 'shop' ? !home() && !hang : t.when == 'bar' ? bars : (t.when == 'wall' || t.when == 'studs' && pick.wall == 'Wood studs') == !!hang).map(t => ({ ...t, n: 1, uses: [t.for], notes: t.note ? [t.note] : [], sure: true }))
function buyTable(L) { return `<table class="buy"><tbody>${L.map(n => `<tr><td>${n.n}</td><td>${esc(n.what)}<small>${esc([[...n.uses].join('. ') + '.', ...n.notes].join(' '))}</small></td><td>${link(n)}${n.sure || !n.part ? '' : '<small>Not confirmed</small>'}</td></tr>`).join('')}</tbody></table>` }
/* where a page may not save, the approved files come from the public repo, as on the rest of the site */
const away = p => p.draft ? '' : [...new Set(filesOf(p).map(f => from(f)[0]))].filter(z => z.startsWith('models/')).map((z, i, L) => `<a class="get" style="display:inline-block;margin-right:12px" href="${GIT}/raw/main/downloads/${z.slice(7)}" target="_blank" rel="noopener">Download STEP${L.length > 1 ? ' ' + (i + 1) : ''}</a>`).join('')
function fill() {
  T = tally(api.design, O, pick, api.names); const by = i => T.files.filter(f => f.g == i), kinds = k => O.groups.map((g, i) => [g, by(i)]).filter(([g, L]) => g[2] == k && L.length)
  const shop = kinds('shop'), wood = kinds('wood'), rest = [...kinds('bar'), ...kinds('glass')], drafts = T.parts.filter(p => p.draft).map(p => p.name), /* the steel shop puts these in, so they aren't bought */ nuts = T.buy.filter(n => /^Press-in nut/.test(n.what)), must = T.buy.filter(n => !n.optional && !nuts.includes(n)), extra = T.buy.filter(n => n.optional && !nuts.includes(n))
  const shops = L => { const M = new Map; for (const n of L) { const s = shopOf(n); M.set(s, [...M.get(s) ?? [], n]) } return [...M].sort((a, b) => (a[0] == 'Not chosen yet') - (b[0] == 'Not chosen yet') || b[1].length - a[1].length) }
  const all = T.files.reduce((a, f) => a + f.n, 0)
  /* each piece at the price the shop asked for one. Rounded, because the shop's price moves with the order */
  const usd = cost(pick.finish), about = round(usd)
  $('sum').innerHTML = `<h2>Parts and order guide</h2><p>${esc(api.size)}</p><p>${plural(all, 'piece')} to have made, from ${plural(new Set(T.files.map(f => f.f)).size, 'file')}. ${plural(must.length, 'thing')} to buy, from ${plural(shops(must).filter(s => s[0] != 'Not chosen yet').length, 'shop')}.</p>${usd ? `<p><b>About ${about}</b> to have the metal parts made at OSH Cut, going by its prices in December 2026${home() ? ', with every hole left plain and its slow service, Standby' : ''}. Screws, plating, shipping${wood.length ? ', wood' : ''}${rest.some(r => r[0][2] == 'bar') ? ', round bars' : ''}${rest.some(r => r[0][2] == 'glass') ? ', glass' : ''} and everything else to buy are extra.${drafts.length ? ' So are the draft parts.' : ''} A small order can cost up to 30% more.</p>` : ''}<p>None of these parts have been fabricated or load tested yet, so there is no weight rating. Make one pair of uprights and one shelf first, and try them.</p>${drafts.length ? `<p>Still drafts, not ready to order: ${esc([...new Set(drafts)].map(d => d.replace(',', ' with').replace('with sliding', 'with sliding doors').toLowerCase().replace(/\btv\b/, 'TV')).join(', '))}. Sizes may change, and the picture can differ from the files.</p>` : ''}`
  if (T.gaps.length) $('sum').insertAdjacentHTML('beforeend', `<p><b>Missing from these lists:</b> ${esc(T.gaps.join('; '))}. ${T.gaps.length == 1 ? 'It has' : 'They have'} no part file yet.</p>`)
  $('parts').replaceChildren(...T.parts.map((p, i) => { const li = document.createElement('li'), c = document.createElement('canvas'), d = document.createElement('div'); c.width = 400; c.height = 300; d.innerHTML = `<b>${esc(p.name)}${p.w ? `, ${bayCm(p.w)} cm` : ''}${tag(p.draft)}</b><span>${p.n} needed</span>${cannot ? away(p) : `<button type="button" class="get" data-p="${i}">Download STEP</button>`}`; li.append(c, d); api.draw(c, p.key, p.bay, 200, 150); return li }))
  $('steel').innerHTML = shop.map(([g, L]) => `<h3>${esc(g[0])}<span>${esc(g[1])}</span></h3>${fileTable(L)}`).join('')
  $('finish').textContent = `The steel arrives bare, and bare steel rusts. The look in the pictures is a light blast, then thin zinc plating from a local plating shop.${T.parts.some(p => p.key == 'stack') ? ' Keep plating off the joining keys: they fit too closely.' : ''}`
  $('woods').hidden = !wood.length && !rest.length; $('wood').innerHTML = [...wood, ...rest].map(([g, L]) => `<h3>${esc(g[0])}<span>${esc(g[1])}</span></h3>${fileTable(L)}`).join('')
  $('woodhead').textContent = !wood.length ? 'Have the rest made' : rest.length ? 'Find the wood and the rest' : 'Find the wood'
  $('woodsay').textContent = [wood.length && 'The ash pieces aren’t something to order online yet. Buy ash from a lumber yard and cut it, or ask a woodworker or CNC shop to make them. No shop has checked these files.', rest.some(r => r[0][2] == 'bar') && 'The bars are cut from the stock on the list below.'].filter(Boolean).join(' ')
  const byShop = L => shops(L).map(([s, L]) => `<h3>${esc(s)}</h3>${buyTable(L)}`).join('')
  $('buy').innerHTML = byShop(must) + (nuts.length ? `<h3>Only if the steel shop doesn’t supply them<span>OSH Cut does, once press-in nuts are set.</span></h3>${buyTable(nuts)}` : '') + (extra.length ? `<h3>Optional</h3>${buyTable(extra)}` : '')
  const holes = T.files.reduce((a, f) => a + (f.tap ?? 0) * f.n, 0), sunk = T.files.reduce((a, f) => a + (f.csk ?? 0) * f.n, 0), ends = rest.filter(r => r[0][2] == 'bar').reduce((a, [, L]) => a + L.reduce((b, f) => b + 2 * f.n, 0), 0)
  $('toolsay').textContent = [holes && `This design has ${plural(holes, 'threaded hole')} in the steel, all M4 x 0.7. OSH Cut can cut the threads. If the shop leaves the holes plain, cut them with the tap and a drill.`, ends && `The ${plural(ends, 'bar end')} ${ends == 1 ? 'is' : 'are'} drilled and threaded at home either way. The tap is shorter than the hole is deep: stop before the hex touches the bar.`, sunk && `It also has ${plural(sunk, 'countersink')} for flat screws. OSH Cut can cut them. SendCutSend can’t in steel, so there they are cut by hand: 90 degrees for the M4 screws, 82 for the wall screws. The steel lists give the width for each part.`, 'Before plating, go over any edge that is still sharp with the deburring tool. Small parts come sharp from the shop.'].filter(Boolean).join('\n')
  $('tools').innerHTML = byShop(tools(ends))
  $('hang').innerHTML = byShop(tools(0, true)); $('hangsay').textContent = { 'Wood studs': 'Also a drill, a tape measure, a pencil and a wire detector.', 'Hollow wall': 'Also a drill with a 1.3 cm bit for the toggles, a tape measure, a pencil and a wire detector.', 'Concrete or brick': 'Also a hammer drill with a 6 mm masonry bit for the plugs, a tape measure, a pencil and a wire detector.' }[pick.wall] + (T.shared && pick.wall == 'Wood studs' ? ' Where two bays meet, two uprights share one stud and their screws land 0.64 cm from its edges. Find the middle of the stud to about 0.32 cm, and drill pilot holes.' : '')
  const H = holesOf(T.files.filter(f => !f.draft && !apart(f))), late = T.files.filter(f => home() && apart(f)); $('plainsay').hidden = !home()
  $('plainsay').innerHTML = `Set no threads and no countersinks on the shop’s page. The slow service, Standby, takes about 11 working days, and one thread or countersink takes the whole order off it.${late.length ? ` <b>Order apart, on the normal service:</b> ${esc(late.map(f => label(f)).join('; '))}.` : ''}`; for (const i of ['tapsay', 'sinksay']) $(i).hidden = home()
  $('homework').hidden = !home() || !H.tap && !H.csk; if (home()) $('homesay').textContent = `${[H.csk && plural(H.csk, 'countersink'), H.tap && plural(H.tap, 'thread')].filter(Boolean).join(' and ')} to cut with a cordless drill. Start with one plate.`
  if (home()) $('toolsay').textContent = [ends && `The ${plural(ends, 'bar end')} ${ends == 1 ? 'is' : 'are'} drilled and threaded at home. The tap is shorter than the hole is deep: stop before the hex touches the bar.`, 'Before plating, go over any edge that is still sharp with the deburring tool. Small parts come sharp from the shop.'].filter(Boolean).join('\n')
  const on = T.wide && pick.wall == 'Hollow wall'; $('wide').hidden = !on; cartWays()
}
function asks() {
  const L = T.files.filter(f => !f.draft && !apart(f)), H = holesOf(L), way = (k, name, say) => `<label><input type="radio" name="o-finish" value="${k}"${pick.finish == k ? ' checked' : ''}><span><b>${name}</b><small>${say}</small></span></label>`
  $('asks').innerHTML = (H.tap || H.csk ? `<div class="ask ways" role="radiogroup" aria-label="Holes"><b>Holes</b>${way('shop', `Finished by the shop, about ${round(cost('shop'))}`, 'The shop cuts the countersinks and threads. About 3 working days, before shipping.')}${way('home', `Finished at home, about ${round(cost('home'))}`, `The holes come plain. ${[H.csk && plural(H.csk, 'countersink'), H.tap && plural(H.tap, 'thread')].filter(Boolean).join(' and ')} to cut with a cordless drill and about $60 of tools. About 11 working days, before shipping.`)}</div>` : '') + Object.keys(ASK).filter(k => T.asks[k]).map(k => `<div class="ask" role="radiogroup" aria-label="${ASK[k]}"><b>${ASK[k]}</b>${T.asks[k].map(c => `<label><input type="radio" name="o-${k}" value="${esc(c)}"${pick[k] == c ? ' checked' : ''}>${esc(c)}</label>`).join('')}</div>`).join('') + `<div class="ask"><b>Tool</b><label><input type="checkbox" name="o-aligner"${pick.aligner ? ' checked' : ''}>Aligner, sets the uprights level and in line</label></div>`
}
/* the guide as one file that opens anywhere, with its pictures inside */
function alone() {
  const e = $('page').cloneNode(true), from = $('page').querySelectorAll('canvas'); e.querySelectorAll('canvas').forEach((c, i) => { const m = document.createElement('img'), f = document.createElement('canvas'); f.width = from[i].width; f.height = from[i].height; const g = f.getContext('2d'); g.fillStyle = '#fafafa'; g.fillRect(0, 0, f.width, f.height); g.drawImage(from[i], 0, 0); m.src = f.toDataURL('image/jpeg', .86); m.alt = ''; c.replaceWith(m) })
  e.querySelectorAll('button,.bar,#o-cart,[hidden]').forEach(b => b.remove()); e.querySelectorAll('.ask').forEach(f => { f.querySelectorAll('label').forEach(l => { const i = l.querySelector('input'), n = $('page').querySelector(`input[name="${i.name}"]${i.type == 'radio' ? `[value="${i.value}"]` : ''}`); n.checked ? i.remove() : l.remove() }); if (!f.querySelector('label')) f.remove() })
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>_obiekt parts and order guide</title><style>body{margin:0;background:#fafafa;color:#121212;font:500 15px/1.4 Inter,Helvetica,Arial,sans-serif}*{box-sizing:border-box}${CSS}#b-order{position:static;overflow:visible}</style></head><body><div id="b-order">${e.innerHTML}</div></body></html>`
}
const cell = s => { s = String(s ?? ''); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
function csv() { return '\ufeff' + [['Shop', 'Need', 'Item', 'Maker', 'Part number', 'Link', 'Optional', 'Notes'], ...[...T.buy, ...tools(T.files.some(f => O.groups[f.g][2] == 'bar')), ...tools(0, true)].map(n => [shopOf(n), n.n, n.what, n.maker, n.part, n.link, n.optional || /^Press-in nut/.test(n.what) ? 'yes' : '', [...n.notes].join(' ')])].map(r => r.map(cell).join(',')).join('\r\n') }
async function bundle(L) { return Promise.all(L.map(async f => ({ ...entry(await zipAt(from(f)[0]), from(f)[1]), name: (f.draft ? 'drafts/' : slug(O.groups[f.g][0]) + '/') + fileName(f) }))) }
/* two bays may want the desk top at two lengths from the same file */
const once = L => { const M = new Map; for (const f of L) { const e = M.get(f.f); e ? e.n += f.n : M.set(f.f, { ...f }) } return [...M.values()] }
/* the pictures are drawn a few at a time, and the guide in the zip needs them all */
const drawn = async () => { for (let n = 0; n < 150 && !api.drawn(); n++) await new Promise(r => setTimeout(r, 100)) }
const everything = async () => { await drawn(); return save('groma-order.zip', pack([plain('order-guide.html', alone()), plain('to-buy.csv', csv()), ...await bundle(once(T.files))])) }
/* every file a part takes, the drawers in a drawer unit too */
const filesOf = p => { const L = p.files.flatMap(([f, q]) => [{ f, ...O.files[f], n: q * p.n, draft: p.draft }]), extra = Object.entries(O.with[O.kinds[p.key]] ?? {}).flatMap(([id, q]) => (O.parts[id].files[p.bay] ?? O.parts[id].files.any ?? Object.values(O.parts[id].files)[0]).map(([f, m]) => ({ f, ...O.files[f], n: m * q * p.n, draft: !!O.parts[id].draft }))); return [...L, ...extra] }
async function one(p) { const all = filesOf(p), B = await bundle(all)
  if (all.length > 1) return save(`groma-${slug(p.name + (p.w ? ` ${bayCm(p.w)} cm` : ''))}.zip`, pack(B.map(b => ({ ...b, name: b.name.split('/').pop() })))); const b = B[0]
  return save(fileName(all[0]), b.how ? await new Response(new Blob([b.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob() : new Blob([b.data])) }

/* ---------- a cart at OSH Cut: the page asks a small Google script (website/order/cart), a few files at a time, because the shop answers no browser but its own ---------- */
const CART = 'https://script.google.com/macros/s/AKfycbxbH7DzQ7QJmkIqRpW2tsm4_ZEan2vCgluND449VFWBavv4hJhJ36JrFQdBpm22IS-h/exec' /* the script's address. Empty: no button */
const CART_OPEN = false /* while false, only a visitor whose address has ?cart in it sees the button */
const cartSeen = () => CART && (CART_OPEN || new URLSearchParams(location.search).has('cart'))
const AT_ONCE = 3, cart = { key: '', on: null }
const steel = () => once(T.files.filter(f => O.groups[f.g][2] == 'shop' && !f.draft)), keyOf = L => L.map(f => f.f + f.n).sort().join()
const dollars = v => '$' + Math.round(v).toLocaleString('en-US'), dayOf = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
/* plain text on purpose: Google's scripts can't answer the check a browser makes before sending JSON */
async function askShop(o) {
  for (let go = 0; ; go++) {
    const stop = new AbortController, t = setTimeout(() => stop.abort(), 150000)
    try { const r = await fetch(CART, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), signal: stop.signal }).then(r => r.json()); if (r.ok) return r; throw Error(r.why) }
    /* only the price is asked for twice: a second add could put the same parts in twice */
    catch (e) { if (!o.price || go) throw e } finally { clearTimeout(t) }
  }
}
function cartWays() {
  const L = steel(), box = $('cart'); box.hidden = home() || !cartSeen() || window.top != window || !L.length; if (box.hidden) return
  if (cart.key == keyOf(L)) return
  cart.key = keyOf(L); cart.on = null
  $('cartsay').textContent = `Puts all ${plural(L.reduce((a, f) => a + f.n, 0), 'metal piece')} in a cart at OSH Cut, with the material, deburring, threads and press-in nuts set.${T.files.some(f => f.draft && O.groups[f.g][2] == 'shop') ? ' Draft parts are left out.' : ''} Nothing is ordered until you check out there.`
  $('cartgo').hidden = false; $('cartgo').disabled = false; $('cartgo').textContent = 'Make a cart'; $('cartout').replaceChildren()
}
async function makeCart() {
  const L = steel(), me = cart.on = {}, mine = () => cart.on == me, b = $('cartgo'), out = $('cartout'), check = []; let c = null, link = null
  b.disabled = true; out.textContent = ''
  try {
    for (let i = 0; i < L.length; i += AT_ONCE) {
      b.textContent = `Adding ${Math.min(i + AT_ONCE, L.length)} of ${L.length} files`
      const r = await askShop({ add: L.slice(i, i + AT_ONCE).map(f => [f.f, f.n]), ...(c && { cart: c }) }); if (!mine()) return
      c = r.cart; link ??= r.link; check.push(...r.check)
    }
    b.textContent = 'Getting the price'; const P = await askShop({ price: c }).then(r => r.prices.sort((a, b) => a.usd - b.usd), () => null); if (!mine()) return
    b.hidden = true; const [low, ...fast] = P ?? []
    if (!/^https:\/\/app\.oshcut\.com\/cart\//.test(link)) throw Error('link')
    out.innerHTML = `${low ? `<p><b>${dollars(low.usd)}</b>, ready to ship ${dayOf(low.ships)}. Before shipping and tax.</p>${fast.length ? `<p>Faster: ${fast.map(o => `${dollars(o.usd)} to ship ${dayOf(o.ships)}`).join(', ')}.</p>` : ''}` : '<p>The cart is ready. Its price is on the shop’s page.</p>'}<p><a class="pill dark" href="${esc(link)}" target="_blank" rel="noopener">Open the cart</a></p>${check.length ? `<p>Check these there before ordering: ${esc([...new Set(check)].map(f => O.files[f].name).join(', '))}.</p>` : ''}<p><small>Anyone with this link can change the cart until you sign in there and it becomes yours.</small></p>`
  } catch (e) {
    if (!mine()) return; console.error(e); b.hidden = false; b.disabled = false; b.textContent = 'Try again'; out.innerHTML = '<p>The cart could not be made. The steps below do the same by hand.</p>'
  }
}

function build() {
  const s = document.createElement('style'); s.textContent = CSS; document.head.append(s)
  const e = document.createElement('div'); e.id = 'b-order'; e.hidden = true
  e.innerHTML = `<div class="in" id="o-page">
    <div class="bar"><button type="button" class="pill" id="o-back">Back</button><div><button type="button" class="pill" id="o-print">Print</button><button type="button" class="pill dark" id="o-all">Download everything</button></div></div>
    <div class="top"><div id="o-sum"></div><canvas id="o-wall" width="1040" height="760" aria-hidden="true"></canvas></div>
    <section><h2>Parts</h2><ul class="tiles" id="o-parts"></ul></section>
    <section><h2>Build options</h2><div id="o-asks"></div><p id="o-wide" hidden>Hollow wall fixings are only for bays 60 cm wide or less, and not for books. The 80 cm bays need studs or a solid wall.</p></section>
    <section><h2>Have the steel made</h2><div id="o-cart" hidden><p id="o-cartsay"></p><button type="button" class="pill dark" id="o-cartgo">Make a cart</button><div id="o-cartout" aria-live="polite"></div><p id="o-byhand">Or do it by hand:</p></div><ol>
      <li id="o-first">Download everything. Each file name ends with how many to order.</li>
      <li>Upload the steel files to an on-demand shop. The checker at <a href="https://www.oshcut.com" target="_blank" rel="noopener">OSH Cut</a> accepted every steel part here that isn’t marked draft, in December 2026. <a href="https://sendcutsend.com" target="_blank" rel="noopener">SendCutSend</a> doesn’t countersink steel and bends smaller parts, so it will refuse some.</li>
      <li>Pick the material above each list, set the quantity, and ask for deburred edges.</li>
      <li id="o-plainsay" hidden></li>
      <li id="o-tapsay">Tapped holes and press-in nuts aren’t in the files. Set them on the shop’s page, or cut the threads by hand with the tools at the end.</li>
      <li id="o-sinksay">Countersinks are in the files. Check that the shop’s page finds the same number. If the shop doesn’t cut them, cut them by hand with the bits at the end.</li></ol>
      <div id="o-steel"></div><h3>Finish</h3><p id="o-finish" style="padding-top:9px"></p></section>
    <section id="o-woods"><h2 id="o-woodhead"></h2><p id="o-woodsay"></p><div id="o-wood"></div></section>
    <section><h2>Buy</h2><p>Numbers are pieces, not packs. Books and objects from the drawing aren’t on the list.</p><div id="o-buy"></div></section>
    <section id="o-homework" hidden><h2>Finish the holes</h2><p id="o-homesay"></p><ol>
      <li>Clamp the plate to a board. Drill mode, slow, a firm steady push, and a drop of cutting fluid at every hole.</li>
      <li>Start with the back plates, because the front plates hide them. Countersink the 5.2 mm holes on the face that meets the front plate, 2.8 mm deep. Try a wall screw and cut a little more until its head sits just below the face. Stop at 3.1 mm: deeper weakens the plate.</li>
      <li>Leave the 3.3 mm holes without a countersink. Only cut the M4 threads: straight, slow, then reverse the tap out.</li>
      <li>Front plates last, because they show. Go down in small steps and try an M4 screw each time, until its head is flush.</li></ol></section>
    <section><h2>Tools to finish the steel</h2><p id="o-toolsay" style="white-space:pre-line"></p><div id="o-tools"></div></section>
    <section><h2>Tools to hang it</h2><p id="o-hangsay"></p><div id="o-hang"></div></section></div>`
  document.getElementById('b-builder').append(e)
  $('back').onclick = close; $('print').onclick = () => drawn().then(() => print()); $('print').hidden = window.top != window; $('all').onclick = () => busy($('all'), everything); $('cartgo').onclick = makeCart
  $('parts').onclick = q => { const b = q.target.closest('.get'); if (b) busy(b, () => one(T.parts[b.dataset.p])) }
  $('asks').onchange = q => { const i = q.target, k = i.name.slice(2); pick[k] = i.type == 'checkbox' ? i.checked : i.value; if (k == 'aligner' || k == 'meet') again = k; if (k == 'meet') { api.design.doubles = pick.meet == 'One double upright'; api.wall($('wall'), 520, 380) } fill(); if (again) { asks(); document.querySelector(`#o-asks input[name="o-${again}"]${again == 'meet' ? ':checked' : ''}`)?.focus(); again = null } }
  asked?.then(() => { if (cannot) { $('all').hidden = true; $('first').textContent = 'Download the parts above. Their quantities are in the lists below.'; if (Order.on) fill() } })
}
const box = () => document.getElementById('b-order')
function close() { if (!box() || box().hidden) return; box().hidden = true; document.documentElement.classList.remove('o-on'); api.back() }
async function open(a) {
  O ??= await fetch('order.json').then(r => { if (!r.ok) throw Error('order.json ' + r.status); return r.json() }); api = a; if (!box()) build()
  box().hidden = false; box().scrollTop = 0; document.documentElement.classList.add('o-on'); pick.meet = a.design.doubles ? 'One double upright' : 'Two single uprights'; fill(); asks(); a.wall($('wall'), 520, 380); $('back').focus({ preventScroll: true })
}
/* ---------- the shopping list: what was chosen in the builder, laid out as a page of its own ---------- */
const lbox = () => document.getElementById('b-list')
let lapi = null
const L = s => window.L10N?.tr ? window.L10N.tr(s) : s
function lines(design, names) {
  const t = tally(design, O, pick, names)
  return t.parts.map(p => ({ n: p.n, name: p.name, size: p.w && !/cm/.test(p.name) ? bayCm(p.w) : '' })).sort((a, b) => L(a.name).localeCompare(L(b.name), 'pl', { numeric: true }) || parseFloat(a.size) - parseFloat(b.size))
}
const stamp = () => { const pl = window.L10N?.lang?.() != 'en'; return new Date().toLocaleDateString(pl ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }
function paintList() {
  const rows = lines(lapi.design, lapi.names), total = rows.reduce((s, r) => s + r.n, 0), sum = lapi.summary
  document.getElementById('l-rows').innerHTML = rows.length
    ? rows.map((r, i) => `<tr><td class="no">${i + 1}</td><td>${esc(r.name)}</td><td class="sz">${r.size ? r.size + ' cm' : '—'}</td><td class="qt">${r.n}</td></tr>`).join('')
    : '<tr><td colspan="4">Nothing chosen yet.</td></tr>'
  document.getElementById('l-total').innerHTML = rows.length ? `<td colspan="3">Total</td><td class="qt">${total}</td>` : ''
  document.getElementById('l-date').textContent = stamp()
  document.getElementById('l-sum').innerHTML = sum ? `<span>${sum.w} cm wide</span> · <span>${sum.n} ${sum.n == 1 ? 'bay' : 'bays'}, ${sum.parts} ${sum.parts == 1 ? 'part' : 'parts'}</span>` : ''
  const sep = ';', q = s => `"${String(s).replace(/"/g, '""')}"`
  lbox().dataset.text = rows.map(r => `${r.n} × ${L(r.name)}${r.size ? ', ' + r.size + ' cm' : ''}`).join('\n')
  lbox().dataset.csv = '\ufeff' + [[L('Item no.'), L('Item'), L('Dimension, cm'), L('Pieces')], ...rows.map((r, i) => [i + 1, L(r.name), r.size, r.n]), ['', L('Total'), '', total]].map(r => r.map(q).join(sep)).join('\r\n')
}
async function list(a) {
  O ??= await fetch('order.json').then(r => { if (!r.ok) throw Error('order.json ' + r.status); return r.json() }); lapi = a
  pick.meet = a.design.doubles ? 'One double upright' : 'Two single uprights'
  if (!lbox()) {
    const s = document.createElement('style'); s.textContent = `#b-list{position:absolute;inset:0;z-index:4;grid-area:1/1/3/2;background:#e9e9e6;color:#121212;overflow:auto;padding:16px 20px 80px;user-select:text;-webkit-user-select:text}
#b-list .bar{display:flex;gap:8px;justify-content:space-between;max-width:794px;margin:0 auto 16px}
#b-list .paper{max-width:794px;margin:0 auto;background:#fff;padding:48px 56px 40px;box-shadow:0 1px 3px #0003,0 12px 40px #0002;min-height:520px}
#b-list .head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #121212;padding-bottom:10px;font-size:14px}
#b-list .logo{font:400 22px/1 "American Typewriter","Courier Prime","Courier New",Courier,monospace;letter-spacing:-.02em}
#b-list h2{font-size:30px;line-height:1.1;font-weight:600;letter-spacing:-.02em;margin:28px 0 6px}
#b-list .meta{margin:0 0 26px;font-size:15px;opacity:.75}#b-list .meta::first-letter{text-transform:uppercase}
#b-list table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:15px}
#b-list th{text-align:left;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:8px 10px;border-bottom:1.5px solid #121212}
#b-list td{padding:10px;border-bottom:1px solid #12121226;font-weight:500}
#b-list .no{width:44px;opacity:.55}#b-list .sz{width:120px;text-align:right}#b-list .qt{width:84px;text-align:right;font-weight:600}#b-list th:nth-child(n+3){text-align:right}
#b-list tfoot td{border-top:2px solid #121212;border-bottom:0;font-weight:600;font-size:16px;padding-top:12px}#b-list tfoot td:first-child{text-align:right}
#b-list .foot{margin-top:40px;font-size:12px;opacity:.55}
@media(max-width:700px){#b-list{padding:10px 0 60px}#b-list .bar{padding:0 10px}#b-list .paper{padding:24px 16px}#b-list .sz{width:76px}#b-list .qt{width:52px}}
@media print{html.l-on body>:not(#b-builder),html.l-on #b-builder>:not(#b-list){display:none!important}#b-list{position:static!important;overflow:visible!important;background:#fff!important;padding:0!important}#b-list .bar{display:none}#b-list .paper{box-shadow:none;padding:0;max-width:none;min-height:0}}`; document.head.append(s)
    const e = document.createElement('div'); e.id = 'b-list'; e.hidden = true
    e.innerHTML = `<div class="bar"><button type="button" class="pill" id="l-back">Back</button><div style="display:flex;gap:8px"><button type="button" class="pill" id="l-copy">Copy list</button><button type="button" class="pill" id="l-csv">Download .csv</button><button type="button" class="pill" id="l-print">Print</button></div></div>
<article class="paper"><div class="head"><span class="logo">_obiekt</span><span id="l-date"></span></div>
<h2>Shopping list</h2><p class="meta" id="l-sum"></p>
<table><thead><tr><th>Item no.</th><th>Item</th><th>Dimension, cm</th><th>Pieces</th></tr></thead><tbody id="l-rows"></tbody><tfoot><tr id="l-total"></tr></tfoot></table>
<p class="foot">Made in _obiekt, an open modular shelving system.</p></article>`
    document.getElementById('b-builder').append(e)
    document.getElementById('l-back').onclick = closeList
    document.getElementById('l-print').onclick = () => print()
    document.getElementById('l-csv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lbox().dataset.csv], { type: 'text/csv;charset=utf-8' })); a.download = 'obiekt-lista-zakupow.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
    document.getElementById('l-copy').onclick = async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(lbox().dataset.text) } catch { const t = document.createElement('textarea'); t.value = lbox().dataset.text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove() } b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy list', 1600) }
  }
  paintList(); lbox().hidden = false; lbox().scrollTop = 0; document.documentElement.classList.add('l-on'); document.getElementById('l-back').focus({ preventScroll: true })
}
function closeList() { if (!lbox() || lbox().hidden) return; lbox().hidden = true; document.documentElement.classList.remove('l-on'); lapi.back?.() }
window.Order = { open, close: () => { closeList(); close() }, list, tally, get on() { return !!box() && !box().hidden || !!lbox() && !lbox().hidden }, _: { entry, pack, plain, csv, alone, everything, get T() { return T }, pick, set O(v) { O = v } } }
}
