/* Design your own: a full screen builder. Drag parts from the tray onto the uprights; they snap to the slots.
   Needs wall.js (Wall, Kit) and shapes.json. The markup and CSS are in builder.html.
   Builder.open({layout, hour, onclose}) opens it: layout is a name from LAYOUTS, or nothing for the empty wall with the ways to start in the middle. Builder.close() closes it.

   How a design is kept (mm, x along the wall, z up, 0 is 120 cm from the floor):
   design.bays   {id, x: middle, z: middle, h: 48 24 16, w: 32 24 16, parts}
     part        {id, kind, j: slot, side: for a part on one upright, turned, open: [0 or 1], fixed: what always comes with it, things}
     thing       {id, x, name, bits: [mesh, dx, y, dz, turn, dark], lo, hi, front}
   design.rails  {id, x, z, hooks: [{id, x, name, bits, lo, hi}]}
   What moves on screen is kept beside it, in `live`, so undo and dragging only ever change the design. */
{
const K = Kit, { P, C, LIFT, HW, clamp, lerp, ease, app, mul } = K
const FLOOR = -1219.2, FRONT = -C - 109, UP = C + LIFT, OPEN = 165
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const $ = i => document.getElementById('b-' + i)
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], MIR = [-1, 0, 0, 0, 1, 0, 0, 0, 1]
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c] }
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1] }
let uid = 1; const id = () => uid++

/* ---------- the parts ---------- */
/* s: shape. n: name. flat: height of the surface things stand on, deep: how far out they may reach. low: stays below 120 cm. only: widths, if not all.
   min: lowest slot on a 122, 61 and 40 cm upright (from chk: hooks must land on the rail, clear of its screws) */
const KINDS = {
  twoway: { n: 'Two-way shelf', t: 'Tap to turn it over.', flat: 30.78, deep: 212, min: [-18, -6, -2] },
  slim: { n: 'Slim shelf', flat: 30.68, deep: 112, min: [-19, -7, -3] },
  record: { n: 'Record shelf', only: [32, 24], flat: 30.68, deep: 322, min: [-11, 1, 4] },
  lightshelf: { n: 'Lit shelf', t: 'Tap to switch it on or off.', flat: 30.68, deep: 212, min: [-19, -7, -3] },
  hookshelf: { n: 'Shelf with a rail', flat: 30.68, deep: 212, min: [-19, -7, -3] },
  ash: { n: 'Ash shelf', d: 1, flat: -104.8, deep: 210, min: [-19, -7, -3] },
  tilted: { n: 'Tilted shelf', min: [-15, -3, 1] },
  display: { n: 'Display shelf', min: [-19, -7, -3] },
  ridge: { n: 'Ridge shelf', min: [-21, -9, -5] },
  across: { n: 'Wine shelf', min: [-20, -8, -4] },
  stem: { n: 'Glass shelf', min: [-19, -7, -3] },
  step: { n: 'Step shelf', min: [-19, -7, -3] },
  pots: { n: 'Pot shelf', min: [-19, -7, -3] },
  tongues: { n: 'Bookend shelf', only: [32, 24], min: [-19, -7, -3] },
  deck: { n: 'Turntable shelf', only: [24], flat: 30.68, deep: 388, min: [-11, 1, 99] },
  drawers1: { n: 'One drawer', t: 'Tap to slide it.', only: [32, 24], low: 1, flat: 30.68, deep: 212, min: [-18, -6, -2] },
  drawers2: { n: 'Two drawers', t: 'Tap one to slide it.', only: [24], low: 1, flat: 30.68, deep: 212, min: [-11, 1, 4] },
  drawers3: { n: 'Three drawers', t: 'Tap one to slide it.', only: [24], low: 1, flat: 30.68, deep: 212, min: [-6, 6, 99] },
  crate: { n: 'Crate on slides', s: 'cratearms', t: 'Tap to slide it.', only: [16], low: 1, min: [-15, -3, 1] },
  cabdoors: { n: 'Cabinet, two doors', s: 'shell', t: 'Tap a door.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  cabslide: { n: 'Cabinet, sliding', s: 'shell', t: 'Tap a door.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  cabdrop: { n: 'Cabinet, drop front', s: 'shell', t: 'Tap the front.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  cabbins: { n: 'Cabinet, tip-out bins', s: 'shell', t: 'Tap a bin.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  cabflap: { n: 'Cabinet, lift-up flap', s: 'shell', t: 'Tap the flap.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  cabglass: { n: 'Cabinet, reeded glass', s: 'shell', t: 'Tap a pane.', d: 1, only: [24], flat: 30.68, deep: 212, min: [-11, 1, 4] },
  deskends: { n: 'Desk', only: [32, 24], flat: 30.68, deep: 412, min: [-10, 2, 99] },
  monplate: { n: 'Screen bar', only: [32], min: [-18, -6, -2] },
  tvplate: { n: 'TV mount', d: 1, only: [32], min: [-11, 1, 99] },
  lamparm: { n: 'Lamp arm', side: 1, min: [-19, -7, -3] },
  longarms: { n: 'Long arms', only: [32], min: [-15, -3, 1] },
  longbar: { n: 'Long bar', min: [-19, -7, -3] },
  slotbar: { n: 'Slot bar', min: [-22, -10, -6] },
  crossrail: { n: 'Cross rail', min: [-22, -10, -6] },
  magnet: { n: 'Magnet board', min: [-15, -3, 1] },
  wash: { n: 'Wall washer', t: 'Tap to switch it on or off.', ok: (h, j) => TURNED[h](j) },
  lampshelf: { n: 'Lamp shelf', t: 'Tap to switch it on or off.', only: [24, 16], flat: 30.78, deep: 212, min: [-18, -6, -2] },
  reading: { n: 'Reading light', t: 'Tap to switch it on or off.', side: 1, min: [-20, -8, -4] },
  linelight: { n: 'Line light', t: 'Tap to switch it on or off.', side: 1, s: 'linearm', ok: (h, j) => h == 48 && j >= -22 && j <= -3 && !SCREWS[48].includes(j) && !SCREWS[48].includes(j + 25) },
}
const TOPJ = { 48: 22, 24: 10, 16: 6 }, SCREWS = { 48: [-16, -12, -8, -4, 0, 4, 8, 12, 16], 24: [-4, 0, 4], 16: [0] }
/* the two-way shelf turned over hangs by its other hooks, two slots up */
const TURNED = { 48: j => j >= -23 && j <= 17 && ![-21, -17, -13, -9, -5, -1, 3, 7, 11].includes(j), 24: j => j >= -11 && j <= 5 && ![-9, -5, -1].includes(j), 16: j => j >= -7 && j <= 1 && j != -5 }
const usable = (kind, h, j, turned) => {
  if (turned) return TURNED[h](j + 2)
  if (KINDS[kind].ok) return KINDS[kind].ok(h, j)
  return j >= KINDS[kind].min[{ 48: 0, 24: 1, 16: 2 }[h]] && j <= TOPJ[h] && !SCREWS[h].includes(j)
}
const TABS = [
  ['Shelves', ['twoway', 'slim', 'record', 'ash', 'hookshelf', 'tilted', 'display', 'ridge', 'across', 'stem', 'step', 'pots', 'tongues', 'deck']],
  ['Storage', ['drawers1', 'drawers2', 'drawers3', 'crate', 'cabdoors', 'cabslide', 'cabdrop', 'cabflap', 'cabbins']],
  ['Lights', ['lightshelf', 'wash', 'lampshelf', 'reading', 'linelight']],
  ['Desk and screens', ['deskends', 'monplate', 'tvplate', 'lamparm', 'longarms', 'longbar', 'slotbar', 'crossrail', 'magnet']],
  ['Things', []], ['Books', []], ['Records', []], ['Hooks', []],
  ['Uprights', [['bay', 32, 48], ['bay', 24, 48], ['bay', 16, 48], ['bay', 32, 24], ['bay', 24, 24], ['bay', 24, 16], ['rail']]],
]
/* name, where it is in shapes.json (a number: walls, a name: more, 'hung': the level rail), how far to move it up or down so it stands at a real height */
const CM = n => ({ 16: 40, 24: 60, 32: 80, 48: 120 })[n] ?? Math.round(n * 2.54)   // inches kept inside the design, shown in centimeters
const LAYOUTS = [['Desk', 'Desk', -304.8], ['Two-way shelf', 0], ['Kitchen', 'Kitchen'], ['Wine and glasses', 3], ['Books', 'Books'], ['Drawers', 5], ['Listening', 'Listening'], ['Display and ridge', 2], ['Entry', 'Entry'], ['Ash shelf', 1],
  ['Media', 'Media'], ['Step and pots', 4], ['Storage', 'Storage'], ['Bookends', 6], ['Workshop', 'Workshop'], ['Level rail', 'hung'], ['Bedside', 'Bedside', -558.8]]

let S, D, opt = { cap: 2.5 }, design = { bays: [], rails: [] }, past = [], live = new Map, falling = [], drag = null, hover = null, picked = null
let W = 0, H = 0, tab = 0, hour = 10.5, photo = null, dark = false, night = 0, running = false, last = 0, dirty = true, opened = false, onclose = null
/* drawn again for version 1.1 but not released yet */
for (const k of 'ash cabdoors cabslide cabdrop cabbins cabflap cabglass'.split(' ')) if (KINDS[k]) KINDS[k].d = 1
const size3 = w => w == 32 ? '' : String(w), has = m => !!D.shapes[m]
const widths = kind => KINDS[kind].only ?? [32, 24, 16]
const spanOf = bay => [bay.x - bay.w * 12.7, bay.x + bay.w * 12.7]

/* ---------- shapes: corners, surface points and the cells they fill ---------- */
const geo = new Map
function solid(m) {
  let g = geo.get(m); if (g) return g
  const o = D.shapes[m], raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer
  const q = new Uint16Array(raw(o.p)), v = Float32Array.from(q, (x, i) => o.lo[i % 3] + x / 65535 * (o.hi[i % 3] - o.lo[i % 3]))
  geo.set(m, g = { v, i: new Uint16Array(raw(o.i)), lo: o.lo, hi: o.hi, at: new Map }); return g
}
/* points every few mm over a shape's surface, turned by R */
function skin(m, R) {
  const g = solid(m), key = R ? R.join() : ''; if (g.at.has(key)) return g.at.get(key)
  const out = [], { v, i } = g
  for (let t = 0; t < i.length; t += 3) {
    const a = i[t] * 3, b = i[t + 1] * 3, c = i[t + 2] * 3, d = (p, q) => Math.hypot(v[p] - v[q], v[p + 1] - v[q + 1], v[p + 2] - v[q + 2])
    const n = Math.max(1, Math.ceil(Math.max(d(a, b), d(b, c), d(c, a)) / 6)), seen = n > 40 ? 1 : 1
    for (let p = 0; p <= n; p += seen) for (let q = 0; q <= n - p; q += seen) {
      const e = p / n, f = q / n, r = [0, 1, 2].map(k => v[a + k] + (v[b + k] - v[a + k]) * e + (v[c + k] - v[a + k]) * f), s = R ? app(R, r) : r
      out.push(s[0], s[1], s[2])
    }
  }
  const s = Float32Array.from(out); g.at.set(key, s); return s
}
const CX = 10, CY = 10, CZ = P / 4, cell = (x, y, z) => (Math.floor(x / CX) + 1024) * 2097152 + (Math.floor(-y / CY) + 64) * 4096 + Math.floor(z / CZ) + 2048
const cellCache = new Map
/* bits: [mesh, x, y, z, R]. Gives the cells they fill and the box round them */
function cellsOf(bits) {
  const key = JSON.stringify(bits.map(b => b.slice(0, 5))); let r = cellCache.get(key); if (r) return r
  const set = new Set, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const [m, x, y, z, R] of bits) {
    const s = skin(m, R)
    for (let i = 0; i < s.length; i += 3) {
      const X = s[i] + x, Y = s[i + 1] + y, Z = s[i + 2] + z; set.add(cell(X, Y, Z))
      if (X < lo[0]) lo[0] = X; if (X > hi[0]) hi[0] = X; if (Y < lo[1]) lo[1] = Y; if (Y > hi[1]) hi[1] = Y; if (Z < lo[2]) lo[2] = Z; if (Z > hi[2]) hi[2] = Z
    }
  }
  if (cellCache.size > 400) cellCache.clear()
  cellCache.set(key, r = { set, lo, hi }); return r
}
/* do two bodies meet, each with its own place on the wall? */
function meet(a, ax, az, b, bx, bz) {
  if (a.lo[0] + ax > b.hi[0] + bx - .5 || b.lo[0] + bx > a.hi[0] + ax - .5 || a.lo[1] > b.hi[1] - .5 || b.lo[1] > a.hi[1] - .5 || a.lo[2] + az > b.hi[2] + bz - .5 || b.lo[2] + bz > a.hi[2] + az - .5) return false
  if (a.set.size > b.set.size) return meet(b, bx, bz, a, ax, az)
  const d = Math.round((ax - bx) / CX) * 2097152 + Math.round((az - bz) / CZ)
  for (const c of a.set) if (b.set.has(c + d)) return true
  return false
}

/* ---------- what a part is made of ---------- */
const cabX = 290.03, cabY = -217.85, cabF = -269.2
/* bits that slide or swing carry a 7th value: [which one, how, how far] */
function drawerBits(n, w) {
  const o = [], X = 290.11 + (w == 32 ? 101.6 : 0)
  for (let i = 0; i < n; i++) {
    const z = -139.7 - 152.4 * (n - 1) + 6 + 152.4 * i
    o.push(['drawer' + (w == 32 ? 32 : ''), 0, -224.2, z, null, 0, [i, 'pull', 1]])
    for (const [x, R] of [[-X, null], [X, MIR]]) for (const [m, f] of [['dr_outer', 0], ['dr_middle', .5], ['dr_inner', 1]]) o.push([m, x, -221.4, z + 28, R, 0, [i, 'pull', f]])
  }
  return o
}
/* real things from website/fill (see README.md): FILL says what each of their shapes is, REAL is the things themselves, MOVE how they move when tapped */
const FILL = {}, REAL = [], MOVE = {}, going = new Map
function addFill({ shapes, cols, objs, place }, info, moves) {
  const at = {}
  for (const [i, x, y, z, c, k, o] of place) { if (o < 0) continue; const [key, part = ''] = objs[o].split('~'); (at[key] ??= []).push([i, x, y, z, cols[c], k % 6, part]) }
  for (const key in at) {
    if (!info[key] || !moves?.[key] || !/^\w+$/.test(key) || REAL.some(t => t.key == key)) continue
    const L = at[key], [, x0] = L[0], low = Math.min(...L.map(q => q[3] + shapes[q[0]].lo[2])), lo = Math.min(...L.map(q => q[1] + shapes[q[0]].lo[0])), hi = Math.max(...L.map(q => q[1] + shapes[q[0]].hi[0])), mid = (lo + hi) / 2, back = Math.max(...L.map(q => q[2] + shapes[q[0]].hi[1])), push = Math.min(0, -12 - back)
    const bits = L.map(([i, x, y, z, c, k, part]) => { const m = `f_${key}_${i}`; D.shapes[m] = shapes[i]; FILL[m] = { at: [x, y, z], col: rgb(c), part, only: k == 5 }; return [m, x - mid, y + push, z - low + .4, null, k == 3 || k == 4 ? 1 : 0] })
    const b = boxOf(bits); REAL.push({ id: id(), key, x: 0, name: info[key].name, line: info[key].line, bits, lo: b.lo[0], hi: b.hi[0], front: -b.lo[1], tall: b.hi[2] })
    MOVE[key] = moves[key]
  }
}
/* a few boxes [x, y, z, X, Y, Z] as one shape, packed like the rest */
function boxes(list) {
  const lo = [0, 1, 2].map(a => Math.min(...list.map(b => b[a]))), hi = [0, 1, 2].map(a => Math.max(...list.map(b => b[a + 3]))), p = [], ix = []
  for (const b of list) { const n = p.length / 3; for (let q = 0; q < 8; q++) for (let a = 0; a < 3; a++) p.push(Math.round((b[q >> a & 1 ? a + 3 : a] - lo[a]) / (hi[a] - lo[a] || 1) * 65535)); for (const i of [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5]) ix.push(n + i) }
  const pack = a => btoa(String.fromCharCode(...new Uint8Array(Uint16Array.from(a).buffer))); return { c: .9, lo, hi, p: pack(p), i: pack(ix), l: '' }
}
const rgb = c => [1, 3, 5].map(n => parseInt(c.slice(n, n + 2), 16) / 255)
/* the named books and records of the big wall (books.json; their sizes from hero.json), spines out. Without a publisher it is a record */
const READ = []
function addBooks(sizes, named) {
  for (const n in named) {
    const b = named[n], q = sizes[n]; if (!q || !b.name) continue
    const [w, y, z] = [2, 5, 8].map(a => Math.hypot(q[a], q[a + 1], q[a + 2])).sort((a, b) => a - b), rec = !b.publisher, d = rec ? Math.max(y, z) : y, h = rec ? d : z, key = 'b' + n, m = `f_${key}_`
    const t = Math.min(rec ? w / 2 : 2.4, w / 4), x = w / 2, k = rec ? 0 : 3
    D.shapes[m + 0] = boxes(rec ? [[-x, -d, 0, x, 0, h]] : [[-x, -d, 0, x, -d + t, h], [-x, -d + t, 0, -x + t, 0, h], [x - t, -d + t, 0, x, 0, h]]); FILL[m + 0] = { at: [0, 0, 0], col: rgb(b.color ?? '#8a8378') }
    const bits = [[m + 0, 0, -6, .4, null, 0]]; if (!rec) { D.shapes[m + 1] = boxes([[-x + t + .05, -d + t + .05, k, x - t - .05, -k, h - k]]); FILL[m + 1] = { at: [0, 0, 0], col: [.9, .87, .8] }; bits.push([m + 1, 0, -6, .4, null, 0]) }
    READ.push({ id: id(), key, x: 0, name: b.name, line: [[b.maker, b.year].filter(Boolean).join(', '), b.line].filter(Boolean).join('. '), bits, lo: -x, hi: x, front: d + 6, tall: h + .4, rec, book: { title: b.name, author: b.maker, year: b.year, publisher: b.publisher, color: b.color, shape: b.shape, set: b.set } })
    /* out of the row, then round to show its front */
    MOVE[key] = (o, e, T, put) => { const c = clamp(e, 0, 1.05), a = -1.15 * ease(clamp((c - .55) / .45, 0, 1)), C = Math.cos(a), S = Math.sin(a); put(o.items, 0, -(d + 25) * Math.min(1, c / .6) - 90 * Math.max(0, c - .55), 4 * c, [C, -S, 0, S, C, 0, 0, 0, 1]) }
  }
}
/* a book goes beside the last book on the shelf */
const rowEnd = (q, o) => { const l = o.book && seat(q.p, q.b.w).filter(s => s[1] != null && s[0].book).sort((a, b) => b[1] - a[1])[0]; return l ? l[1] + l[0].hi - o.lo + .4 : null }
/* a tapped thing's parts, e of the way through its move, ms after it began. They turn round the point it was made around, as on the big wall */
function pose(t, list, e, ms) {
  const o = { items: [], parts: {}, t: 0, lo: [0, 0, 0], hi: [400, 0, 400] }; for (const i of list) { const { part: n, at: [x, y, z0] } = FILL[i.m]; (n ? (o.parts[n] ??= { items: [] }) : o).items.push({ it: i, x, y, z0 }) }   // no key: these are kept where they were made around, not by their feet as on the page. lo and hi: big enough that small things keep their true size
  MOVE[t.key](o, e, ms, (L, x, y, z, R, k = 1) => { for (const { it: i } of L) { i.p = [i.p[0] + x, i.p[1] + y, i.p[2] + z]; i.R = R; i.sc = k } })
}
const OFF = 3
function act(t, list) {
  const g = going.get(t.id); if (!g || !MOVE[t.key]) return; const e = Math.max(0, g.e)
  if (g.out) { pose(t, list, Math.max(0, e * 2 - 1), performance.now() - g.t); for (const i of list) i.p[1] -= g.out * Math.min(1, e * 2) } else pose(t, list, e, performance.now() - g.t)
  for (const i of list) i.p[2] += OFF * Math.min(1, e * 5)   // just off the shelf, so a turn never scrapes it
}
/* how far a thing comes straight out before it moves, so that it touches nothing. null: no room at all */
function wayOut(t, p, b) {
  const [, x] = seat(p, b.w).find(s => s[0] == t), Z = b.z + p.j * P, f = KINDS[p.kind].flat, others = [...bodies(new Set([p.id])), { c: cellsOf(partBits({ ...p, things: [] }, b.w)), x: b.x, z: Z }, ...seat(p, b.w).filter(s => s[0] != t && s[1] != null).map(([o, X]) => ({ c: cellsOf(o.bits.map(q => [q[0], q[1] + X, q[2], q[3] + f, q[4]])), x: b.x, z: Z }))]
  const free = (e, ms, out) => {
    const L = t.bits.map(q => ({ m: q[0], p: [q[1] + x, q[2] - out, q[3] + f + OFF + 1], R: q[4], sc: 1 })); if (e) pose(t, L, e, ms)
    const c = cellsOf(L.map(i => [i.m, ...i.p.map(v => Math.round(v)), (i.R ?? [1, 0, 0, 0, 1, 0, 0, 0, 1]).map(v => Math.round(v * i.sc * 50) / 50)])); return !others.some(q => meet(c, b.x, Z, q.c, q.x, q.z))
  }
  const all = out => { for (const e of [1.05, .75, .5, .25]) for (let ms = 0; ms < 6000; ms += ms < 3000 ? 300 : 700) if (!free(e, ms, out)) return false; return true }
  try { if (all(0)) return 0; for (const out of [120, 190, 260]) if (free(0, 0, out / 3) && free(0, 0, out * 2 / 3) && free(0, 0, out) && all(out)) return out; return null } finally { for (const q of t.bits) { solid(q[0]).at.clear() } }
}
/* a saved wall may hold shapes that are gone */
const sane = d => { const ok = o => o.bits.every(b => has(b[0])), now = o => { const n = o.key && [...REAL, ...READ].find(t => t.key == o.key); return n ? { ...n, id: o.id, x: o.x } : o }; for (const b of d.bays) { b.parts = b.parts.filter(p => KINDS[p.kind] && widths(p.kind).includes(b.w) && p.fixed.every(q => has(q[0]))); for (const p of b.parts) p.things = p.things.map(now).filter(ok) } for (const r of d.rails) r.hooks = r.hooks.map(h => { const n = hookLibrary.find(q => q.name == h.name); return n ? { ...n, id: h.id, x: h.x, off: h.off } : h }).filter(ok); return d }
/* what sits on a light's steel: the lamp. In the steel's own frame, so y is -C */
const LAMPS = { wash: [['washbar', 0]], reading: [['readbody', 0], ['readlens', 0]], linelight: [['linearm', 25 * P], ['linebody', 0], ['linecover', 0]] }
/* name, what leads, and the bits of a light that hangs on the level rail */
/* two ledges carry a frame between them */
const LEDGES = [['ledge', -101.6, -C, -6.15], ['ledge', 101.6, -C, -6.15]]
const RZ = -6.15, RAIL_LIGHTS = [
  ['Picture light', 'piclight', [['piclight', 0, -C, RZ], ['picbar', 0, -C, RZ], ['pichook', -4 * P, -C, RZ], ['pichook', 4 * P, -C, RZ], ['photo', 0, -9.25, -7.95], ['photosea', 0, -9.25, -7.95, 1]]],
  ['Globe', 'globeshelf', [['globeshelf', 0, -C, RZ], ['globesocket', 0, -C, RZ], ['globebulb', 0, -C, RZ]]],
  ['Key shelf with a light', 'keylight', [['keyshelf', 0, -C, RZ], ['puck', 0, -C, RZ]]]]
/* where the light comes from, in the shape's own frame: lines from a to b, and which way: 0 down and back to the wall, 1 up and back, 2 all round */
const GLOW = { akari: [[[0, 0, 180], [1, 0, 180], 2]], lamp: [[[-60, 75, 170], [60, 75, 170], 0]], washbar: [[[-320, -94, -6], [320, -94, -6], 1]], washbar24: [[[-218, -94, -6], [218, -94, -6], 1]], washbar16: [[[-118, -94, -6], [118, -94, -6], 1]], picbar: [[[-222, -119, 13.7], [222, -119, 13.7], 0]], globebulb: [[[0, -94, 133.7], [1, -94, 133.7], 2]], puck: [[[-10, -51, 15.7], [10, -51, 15.7], 0]], readlens: [[[20, -266, 118], [32, -266, 118], 0]], minilamp: [[[0, 0, 45], [1, 0, 45], 2]], linecover: [[[10, -70, -105], [10, -70, 688], 2]] }
/* the drawing styles a tap on the cup of pencils goes through, as on the site */
const STYLES = ['main', 'day', 'ink', 'color', 'color2'], STYLE = { main: 'Blue.', day: 'Blue at night, in color by day.', ink: 'Blue night.', color: 'Color 1.', color2: 'Color 2.' }
const isLight = o => o.kind == 'lightshelf' || o.kind in LAMPS || !!o.bits?.some(b => GLOW[b[0]])
/* light an item up, or put it out */
const shine = (i, off) => { const f = FILL[i.m]; if (f) i.col = f.col; if (GLOW[i.m]) { i.glow = off ? [] : GLOW[i.m]; i.lamp = off || i.m == 'lamp' ? 0 : 1 } else if (off) i.glow = []; return i }
const CABS = {
  cabdoors: () => [['cabfloorf', 0, 0, 0], ['cabdoorl', 0, 0, 0, null, 0, [0, 'left', 1]], ['cabdoorr', 0, 0, 0, null, 0, [1, 'right', 1]]],
  cabslide: () => [['cabfloorf', 0, 0, 0], ['cabslidea', 0, 0, 0, null, 0, [0, 'along', 277]], ['cabslideb', 0, 0, 0, null, 0, [1, 'along', -277]]],
  cabdrop: () => [['cabfloor', 0, 0, 0], ['cabdrop', 0, 0, 0, null, 0, [0, 'drop', 1]]],
  cabflap: () => [['cabfloor2', 0, 0, 0], ['cabflap', 0, 0, 0, null, 0, [0, 'lift', 1]]],
  cabglass: () => [['cabfloor2f', 0, 0, 0], ['cabtrack', 0, 0, 0], ['cabglassa', 0, 0, 0, null, 0, [0, 'along', -233]], ['cabglassb', 0, 0, 0, null, 0, [1, 'along', 269]]],
  cabbins: () => [['cabfloorf', 0, 0, 0], ...[-1, 1].flatMap((s, n) => ['cabbin', 'cabtray'].map(m => [m, s * cabX / 2, cabY + 2, cabF + 3, null, 0, [n, 'tip', 1]]))],
}
/* what always comes with a part, by width, from the same layouts as the rest of the site */
const samples = {}
function fixedFor(kind, w) {
  if (/^drawers/.test(kind)) return drawerBits(+kind.at(-1), w)
  if (CABS[kind]) return CABS[kind]()
  if (LAMPS[kind]) return LAMPS[kind].map(([m, z]) => [m + (m == 'washbar' ? size3(w) : ''), 0, -C, z])
  if (kind == 'crate') return [['crate', 0, -265.35, -159.5, null, 0, [0, 'pull', 1.3]], ...[['cr_outer', 0], ['cr_middle', .65], ['cr_inner', 1.3]].map(([m, f]) => [m, 0, -C, 0, null, 0, [0, 'pull', f]])]
  if (kind == 'deskends') return [['desktop' + size3(w), 0, -C, 0]]
  const own = samples[kind]; if (!own) return []
  const half = w * 12.7 - 14, n = { 32: 7, 24: 5, 16: 3 }[w], copy = (b, x) => [b[0], x, ...b.slice(2)]
  if (kind == 'across') return own.slice(0, n).map((b, i) => copy(b, (i - (n - 1) / 2) * 106.5))
  if (kind == 'stem') return own.slice(0, n * 2).map((b, i) => copy(b, (Math.floor(i / 2) - (n - 1) / 2) * 108))
  if (kind == 'pots') return w == 32 ? own : w == 24 ? [copy(own[0], -140), copy(own[2], 140)] : [copy(own[0], -15)]
  if (kind == 'display') return w == 32 ? own : [copy(own[0], w == 24 ? -100 : 0)]
  if (kind == 'ridge') return w == 32 ? own : w == 24 ? [copy(own[0], -250), copy(own[2], 40)] : [copy(own[0], -107)]
  if (kind == 'step') return w == 32 ? own : own.filter(b => b[0] != 'can2' || w == 24).filter(b => b[0] != 'dish' || w == 24).map(b => b[0] == 'bottle' ? copy(b, w == 24 ? -200 : -110) : b)
  if (kind == 'tilted') return w == 16 ? [copy(own[0], -82), copy(own[2], 100)] : own
  if (kind == 'longbar') return own.map(b => copy(b, w == 16 ? 0 : b[1]))
  if (kind == 'tongues') return w == 32 ? own : []
  if (kind == 'longarms' || kind == 'monplate' || kind == 'tvplate' || kind == 'lamparm') return own
  return own.filter(b => { const s = solid(b[0]); return b[1] + s.lo[0] > -half && b[1] + s.hi[0] < half })
}
const bodyOf = (kind, w) => (kind == 'ash' ? ['board', 'sideL', 'sideR'] : [KINDS[kind].s ?? kind]).map(m => [KINDS[kind].side ? m : m + size3(w), 0, -C, 0])
const inner = w => w * 12.7 - 22

/* things: bits that stand together, so books in a row move as one */
/* the level rail's pieces with nothing on them, whether or not a layout uses them */
const LONE = ['coathook', 'longhook', 'smallhook', 'pichook', 'keyshelf', 'fork', 'shortbar', 'bighook', 'cordcleat', 'cupring', 'binstrip']
let fill = null, library = [], hookLibrary = []
const boxOf = bits => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const [m, x, y, z, R] of bits) { const s = solid(m); for (let q = 0; q < 8; q++) { const c = [0, 1, 2].map(a => (q >> a & 1 ? s.hi : s.lo)[a]), r = R ? app(R, c) : c; [x, y, z].forEach((o, a) => { lo[a] = Math.min(lo[a], r[a] + o); hi[a] = Math.max(hi[a], r[a] + o) }) } } return { lo, hi } }
const NAMES = { bk: 'Books', superlocal: 'Tape dispenser', machlett: 'Glass tube', klt: 'Bin', launch: 'Little car', kettle: 'Kettle', bowls: 'Bowls', bowl: 'Bowl', catlamp: 'Cat lamp', ficord: 'Tape recorder', people: 'Bottle', globe: 'Globe', putrella: 'Tray', bell: 'Bell', plant: 'Plant', plant2: 'Tall plant', stabile: 'Mobile', camera: 'Camera', bicho: 'Folded sculpture', akari: 'Paper lamp', clock: 'Clock', box: 'Box', box2: 'Small box', vase: 'Vase', suitcase: 'Suitcase', speaker: 'Speaker', sleevesa: 'Records', sleevesb: 'Records', sleevesc: 'Records', sleevesd: 'Records', sleevese: 'Records', turntable: 'Turntable', plant2_: 'Plant', jug: 'Jug', jar: 'Jar', teapot: 'Teapot', mug: 'Mug', basket: 'Basket', paintcan: 'Paint can', receiver: 'Receiver', lamp: 'Lamp', delos: 'Dish', laptop: 'Laptop', flat0: 'Big books', flat2: 'Big book', radio: 'Radio' }
const nameOf = m => NAMES[/^bk\d/.test(m) ? 'bk' : m.replace(/_d$/, '')] ?? 'Object'
/* tuples as they are in shapes.json, on a surface at height `flat`, into things */
function group(tuples, flat) {
  const G = []
  for (const t of tuples) {
    const b = boxOf([t]), book = /^bk\d/.test(t[0]), base = t[0].replace(/_d$/, ''), g = G.at(-1)
    if (g && (g.base == base && Math.abs(g.x0 - t[1]) < 1 || book && g.book && b.lo[0] < g.hi + 14 && b.lo[0] > g.hi - 16 || !book && !g.book && b.lo[0] < g.hi - 8 && b.hi[0] > g.lo + 8)) { g.t.push(t); g.lo = Math.min(g.lo, b.lo[0]); g.hi = Math.max(g.hi, b.hi[0]) }
    else G.push({ base, book, x0: t[1], lo: b.lo[0], hi: b.hi[0], t: [t] })
  }
  return G.map(g => {
    const x = (g.lo + g.hi) / 2, bits = g.t.map(t => [t[0], +(t[1] - x).toFixed(2), t[2], +(t[3] - flat).toFixed(2), t[4] ?? null, t[5] ? 1 : 0]), b = boxOf(bits)
    return { id: id(), x, name: nameOf(g.t[0][0]), bits, lo: b.lo[0], hi: b.hi[0], front: -b.lo[1], tall: b.hi[2] }
  })
}
const copyOf = t => ({ ...structuredClone(t), id: id() })

/* ---------- layouts from shapes.json ---------- */
const LOOSE = (t, flat) => t[3] > flat - 2 && !/^desktop/.test(t[0])
function kindOf(g) { if (g.s == 'cratearms') return 'crate'; if (g.s != 'shell') return g.s == 'twowayup' ? 'twoway' : g.s; const m = g.t.map(t => t[0]).join(); return /cabdoor/.test(m) ? 'cabdoors' : /cabslide/.test(m) ? 'cabslide' : /cabdrop/.test(m) ? 'cabdrop' : /cabflap/.test(m) ? 'cabflap' : /cabglass/.test(m) ? 'cabglass' : 'cabbins' }
function hooksFrom(list, x, z) {
  const H = []
  for (const t of list) {
    const lead = /hook|^pegkey|^keyshelf|^fork|^cordcleat|^cupring|^binstrip|^(short)?bar/.test(t[0]), g = H.at(-1)
    if (lead && !(t[0] == 'pichook' && g?.lead == 'pichook' && g.t.length == 1)) H.push({ lead: t[0], t: [t] }); else g?.t.push(t)
  }
  return H.map(({ lead, t }) => {
    const x0 = t[0][1], bits = t.map(q => [q[0], q[1] - x0, q[2], q[3] - z, q[4] ?? null, q[5] ? 1 : 0]), b = boxOf(bits), all = t.map(q => q[0]).join()
    return { id: id(), x: x0 - x, bits, lo: b.lo[0], hi: b.hi[0], name: /tote/.test(all) ? 'Hook with a tote' : /umbrella/.test(all) ? 'Hook with an umbrella' : /bag/.test(all) ? 'Hook with a bag' : /phones/.test(all) ? 'Headphones' : /dish/.test(all) ? 'Key shelf with a dish' : lead == 'pichook' && !/photo/.test(all) ? 'Picture hook' : { coathook: 'Coat hook', longhook: 'Long hook', smallhook: 'Small hook', pegkey: 'Peg', pichook: 'Picture', keyshelf: 'Key shelf', fork: 'Fork', shortbar: 'Short bar', bighook: 'Big hook', cordcleat: 'Cord cleat', cupring: 'Cup ring', binstrip: 'Bin strip' }[lead] ?? 'Hook', kind: /photo/.test(all) ? 'picture' : lead }
  })
}
function layoutFrom(name) {
  const [, src, dz = 0] = LAYOUTS.find(l => l[0] == name) ?? LAYOUTS[0], out = { bays: [], rails: [] }, snap = z => Math.round(z / CZ) * CZ
  if (src === 'hung') { out.rails.push({ id: id(), x: 0, z: snap(330), hooks: hooksFrom(D.hung, 0, 0) }); return out }
  const m = typeof src == 'number' ? null : D.more.find(q => q.n == src), G = m ? m.g : D.walls[src]
  const U = m ? m.u : [...new Set(G.map(g => (g.x ?? 0) + '/' + (g.w ?? 32)))].flatMap(k => { const [x, w] = k.split('/').map(Number); return [[x - HW(w), 0, 48], [x + HW(w), 0, 48]] })
  for (let i = 0; i < U.length; i += 2) { const [a, z, h] = U[i], b = U[i + 1][0], w = Math.round((b - a + 2 * K.SIDE) / P); out.bays.push({ id: id(), x: (a + b) / 2, z: snap(z + dz), z0: z, h, w, parts: [] }) }
  for (const g of G) {
    const kind = kindOf(g), K_ = KINDS[kind]; if (!K_) continue
    const x = g.x ?? 0, z = g.z ?? 0, side = K_.side, bay = out.bays.filter(b => Math.abs(b.z0 - z) < 1).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).find(b => !side || Math.abs(Math.abs(b.x - x) - HW(b.w)) < 2)
    if (!bay) continue
    const flat = K_.flat ?? 1e9, loose = g.t.filter(t => LOOSE(t, flat)), made = /^(drawers|crate|cab|deskends)/.test(kind), slides = g.t.filter(t => /^(drawer|crate)$/.test(t[0]))
    bay.parts.push({ id: id(), kind, j: g.j, side: side ? Math.sign(x - bay.x) : 0, turned: 0, open: slides.map(t => t[6] > .5 ? 1 : 0), things: group(loose, flat),
      fixed: made ? [...fixedFor(kind, bay.w), ...(K_.s == 'shell' ? g.t.filter(t => /^bk/.test(t[0]) && !LOOSE(t, flat)) : [])] : g.t.filter(t => !LOOSE(t, flat)) })
    if (kind == 'cabdoors') bay.parts.at(-1).open = [0, 1]; if (kind == 'cabbins') bay.parts.at(-1).open = [1, 0]
  }
  for (const b of out.bays) delete b.z0
  if (m?.r) out.rails.push({ id: id(), x: m.r[0], z: snap(m.r[1]), hooks: hooksFrom(m.h, m.r[0], m.r[1]) })
  return out
}
function learn() {
  const every = [...D.walls.flat(), ...D.more.flatMap(m => m.g)]
  for (const g of every) { const k = kindOf(g); if (KINDS[k] && g.t.length && (!samples[k] || k != 'tilted' && g.t.length > samples[k].length)) samples[k] = g.t.filter(t => !LOOSE(t, KINDS[k].flat ?? 1e9)) }
  const seen = new Set, runs = []
  for (const g of every) { const k = KINDS[kindOf(g)]; if (!k?.flat) continue; for (const t of group(g.t.filter(t => LOOSE(t, k.flat)), k.flat)) { if (t.name == 'Books') { if (t.hi - t.lo < 260 && t.bits.length > 3) runs.push(t); continue } const key = t.name == 'Records' ? t.name : t.bits.map(b => b[0]).join(); if (!seen.has(key)) { seen.add(key); library.push(t) } } }
  library.unshift({ ...runs[0], runs }); hookLibrary = []
  const hs = [...hooksFrom(D.hung, 0, 0), ...D.more.filter(m => m.r).flatMap(m => hooksFrom(m.h, m.r[0], m.r[1]))], had = new Set
  for (const m of LONE) if (has(m)) hs.push(...hooksFrom([[m, P / 2, -C, -6.15]], 0, 0))
  for (const h of hs) { const key = h.bits.map(b => b[0]).join(); if (!had.has(key)) { had.add(key); hookLibrary.push(h) } }
  if (has('ledge')) { const bits = LEDGES.map(b => [...b, null, 0]), b = boxOf(bits); hookLibrary.push({ id: id(), x: P / 2, bits, lo: b.lo[0], hi: b.hi[0], name: 'Ledges, a pair', kind: 'ledge' }) }
  for (const [n, k, bits] of RAIL_LIGHTS) if (bits.every(b => has(b[0]))) { const b = boxOf(bits); hookLibrary.push({ id: id(), x: P / 2, bits: bits.map(b => [b[0], b[1], b[2], b[3], null, b[4] ?? 0]), lo: b.lo[0], hi: b.hi[0], name: n, kind: k, light: 1 }) }
  if (has('minilamp')) { const bits = [['minilamp', 0, -120.85, .4, null, 0]], b = boxOf(bits); library.push({ id: id(), x: 0, name: 'Table lamp', bits, lo: b.lo[0], hi: b.hi[0], front: -b.lo[1], tall: b.hi[2] }) }
  if (has('pencils')) { const bits = [['pencils', 0, -120, .4, null, 0]], b = boxOf(bits); library.splice(1, 0, { id: id(), x: 0, name: 'Cup of pencils', bits, lo: b.lo[0], hi: b.hi[0], front: -b.lo[1], tall: b.hi[2] }) }
  if (fill) { addFill(...fill); if (fill[4]) addBooks(fill[0].books, fill[4]) } library.splice(2, 0, ...REAL); library.push(...READ)
  const tab = n => TABS.find(t => t[0] == n)[1], rail = hookLibrary.map((h, i) => [h.light, ['hook', i]])
  TABS.find(t => t[0] == 'Things')[1] = library.flatMap((t, i) => t.book ? [] : [['thing', i]]); for (const n of ['Books', 'Records']) { tab(n).push(...library.flatMap((t, i) => t.book && !t.rec == (n == 'Books') ? [['thing', i]] : [])); if (!tab(n).length) TABS.splice(TABS.findIndex(t => t[0] == n), 1) } TABS.find(t => t[0] == 'Hooks')[1] = [...rail.filter(q => !q[0]).map(q => q[1]), ['rail']]
  tab('Lights').splice(2, 0, ...rail.filter(q => q[0]).map(q => q[1]))
  for (const t of TABS) t[1] = t[1].filter(k => typeof k != 'string' || k == 'ash' || widths(k).some(w => [...bodyOf(k, w), ...(CABS[k]?.() ?? LAMPS[k] ?? [])].every(b => has(b[0]))))
}
const newPart = (kind, w) => ({ id: id(), kind, j: 0, side: KINDS[kind].side ? 1 : 0, turned: 0, open: [], things: kind == 'lampshelf' ? library.filter(t => t.bits[0][0] == 'minilamp').map(copyOf) : [], fixed: fixedFor(kind, w) })

/* ---------- what fits where ---------- */
const partBits = (p, w) => { const off = p.side ? p.side * HW(w) : 0, f = KINDS[p.kind].flat ?? 0; return [...(p.turned ? [['twowayup' + size3(w), 0, -C, 2 * P]] : bodyOf(p.kind, w)), ...(p.w && p.w != w ? fixedFor(p.kind, w) : p.fixed), ...seat(p, w).flatMap(([t, x]) => x == null ? [] : t.bits.map(b => [b[0], b[1] + x, b[2], b[3] + f, b[4]]))].map(b => off ? [b[0], b[1] + off, ...b.slice(2)] : b) }
/* where the things on a shelf stand when it is w wide: moved along just enough, or null if there is no room */
function seat(p, w) {
  const h = inner(w), out = [], taken = []
  for (const t of p.things) { const x = room(taken, t, t.x, h); out.push([t, x]); if (x != null) taken.push([x + t.lo, x + t.hi]) }
  return out
}
/* how far the steel of a hook that goes into the rail reaches: all of it has to land on slots, and the rail has none near its ends */
function teeth(h) { let a = 1e9, b = -1e9; for (const [m, x, y, z, R] of h.bits) if (HOOKY.test(m)) { const s = skin(m, R); for (let i = 0; i < s.length; i += 3) if (s[i + 1] + y > -C - 1) { a = Math.min(a, s[i] + x); b = Math.max(b, s[i] + x) } } return a > b ? [0, 0] : [a, b] }
const HOOKY = /hook|^pegkey|^key(shelf|light)|^fork|bar|^ledge|^cordcleat|^cupring|^binstrip|^piclight|^globeshelf/, onRail = (h, x) => { const [a, b] = h.teeth ??= teeth(h); return x + a > -23 * P && x + b < 23 * P }
/* the nearest free place along a shelf for a thing wanted at x */
function room(taken, t, x, h) {
  const lo = -h - t.lo, hi = h - t.hi; if (lo > hi) return null
  const free = v => taken.every(([a, b]) => v + t.hi <= a + .3 || v + t.lo >= b - .3), at = [clamp(x, lo, hi), ...taken.flatMap(([a, b]) => [a - t.hi - .4, b - t.lo + .4])].filter(v => v >= lo - .01 && v <= hi + .01 && free(v))
  return at.length ? at.sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] : null
}
/* everything on the wall as bodies: cells, and where they are. skip: ids left out */
function bodies(skip = new Set) {
  const B = []
  for (const b of design.bays) for (const p of b.parts) if (!skip.has(p.id)) B.push({ p, b, c: cellsOf(partBits(p, b.w)), x: b.x, z: b.z + p.j * P })
  for (const r of design.rails) { if (!skip.has(r.id)) B.push({ r, c: cellsOf([['levelfront', 0, -C, 0]]), x: r.x, z: r.z - UP }); for (const h of r.hooks) if (!skip.has(h.id)) B.push({ h, r, c: cellsOf(h.bits), x: r.x + h.x, z: r.z - UP }) }
  return B
}
const lowEnough = (kind, bay, j) => !KINDS[kind].low || bay.z + j * P <= -P + 1
/* can part p hang at slot j of a bay? B: the other bodies */
function fits(p, bay, j, B, c) {
  if (!usable(p.kind, bay.h, j, p.turned) || !lowEnough(p.kind, bay, j)) return false
  const z = bay.z + j * P; if (c.lo[2] + z + UP < FLOOR + 5) return false
  return !B.some(o => meet(c, bay.x, z, o.c, o.x, o.z))
}
function slots(p, bay, B) { const c = cellsOf(partBits(p, bay.w)), out = []; for (let j = -24; j <= 22; j++) if (fits(p, bay, j, B, c)) out.push(j); return out }
/* a wall saved when the rails had their screws elsewhere: a part whose height is gone moves to the nearest free one, a hook along its rail */
function refit(d) {
  const keep = design; design = d
  try {
    let left = d.bays.flatMap(b => b.parts.filter(p => !usable(p.kind, b.h, p.j, p.turned)).map(p => [p, b]))
    for (let n = 0; n < 3 && left.length; n++) left = left.filter(([p, b]) => { const j = nearest(slots(p, b, bodies(new Set([p.id]))), p.j); if (j == null) return true; p.j = j })
    for (const [p, b] of left) take(b.parts, p)
    for (const r of d.rails) for (const h of [...r.hooks]) if (!onRail(h, h.x)) { const c = cellsOf(h.bits), B = bodies(new Set([r.id, h.id])), L = []; for (let n = -48; n <= 48; n++) { const x = h.x + n * P; if (onRail(h, x) && !B.some(q => meet(c, r.x + x, r.z - UP, q.c, q.x, q.z))) L.push(x) } const x = nearest(L, h.x); if (x == null) take(r.hooks, h); else h.x = x }
  } finally { design = keep }
  return d
}
const nearest = (L, v) => L.length ? L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a) : null
const rect = o => o.hooks ? [o.x - 609.6, o.x + 609.6, o.z - 18, o.z + 18] : [...spanOf(o), o.z - o.h * 12.7, o.z + o.h * 12.7]
const apart = (a, b) => a[1] <= b[0] + 1 || b[1] <= a[0] + 1 || a[3] <= b[2] + 1 || b[3] <= a[2] + 1
/* where a bay, or a level rail, can go near x, z: where it is held, or up against another one */
function berth(o, x, z) {
  const others = [...design.bays, ...design.rails].filter(q => q != o), wide = o.hooks ? 609.6 : o.w * 12.7, half = o.hooks ? 18 : o.h * 12.7, tries = [], S_ = v => Math.round(v / CZ) * CZ
  const under = o.hooks ? Math.max(half, ...o.hooks.map(h => UP - cellsOf(h.bits).lo[2])) : half   // what hangs from a rail stays off the floor too
  z = clamp(z, FLOOR + under + 30, 1500 - half); let zs = [z]
  if (!o.hooks) for (const q of design.bays) if (q != o) for (const v of [q.z, q.z - q.h * 12.7 + half, q.z + q.h * 12.7 - half]) if (Math.abs(v - z) < 90) zs.unshift(v)
  if (!o.hooks && o.h == 48 && Math.abs(z) < 90) zs.push(0)
  for (const v of zs) { tries.push([x, v, zs.length > 1 && v == z ? 60 : 0]); for (const q of design.bays) if (q != o && !o.hooks) for (const s of [-1, 1]) { const e = q.x + s * (q.w * 12.7 + wide); tries.push([e, v, Math.abs(e - x) < (o.temp ? 440 : 130) ? -900 : 0]) } }
  const good = tries.filter(([a, b]) => { const r = [a - wide, a + wide, S_(b) - half, S_(b) + half]; return others.every(q => apart(r, rect(q))) })
  good.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) + a[2] - Math.hypot(b[0] - x, b[1] - z) - b[2])
  const g = good[0]; return g && Math.hypot(g[0] - x, g[1] - z) < 1500 ? [g[0], S_(g[1])] : null
}

/* ---------- what is on screen: springs that chase the design ---------- */
const spring = (o, k, to, dt, stiff = 260, damp = 24) => { const v = o['v' + k] ?? 0, a = (to - o[k]) * stiff - v * damp; o['v' + k] = v + a * dt; o[k] += o['v' + k] * dt; if (Math.abs(to - o[k]) < .02 && Math.abs(o['v' + k]) < .5) { o[k] = to; o['v' + k] = 0; return false } return true }
const show = (k, at) => { let l = live.get(k); if (!l) live.set(k, l = { ...at, rx: 0, rz: 0, grow: 0, dx: 0, dy: 0, dz: 0, hop: 0, turn: 0, open: [] }); return l }
const placeOf = (p, b) => ({ x: b.x, y: 0, z: b.z + p.j * P })
let items = [], owner = new Map
const own = (i, o) => { owner.set(i, o); return i }
/* one bit, opened by x from 0 to 1, as an item in the part's frame */
function bit(b, x) {
  let [m, px, py, pz, R, dark, mv] = b
  if (mv && x) {
    const [, how, f] = mv
    const hinge = (hx, hy, hz, T) => { const o = app(T, [px - hx, py - hy, pz - hz]); px = hx + o[0]; py = hy + o[1]; pz = hz + o[2]; R = R ? mul(T, R) : T }
    if (how == 'pull') py -= OPEN * f * x
    if (how == 'along') px += f * x
    if (how == 'left') hinge(-cabX + 17, cabY + 10, 0, rz(-1.5 * x)); if (how == 'right') hinge(cabX - 17, cabY + 10, 0, rz(1.5 * x))
    if (how == 'drop') hinge(0, cabY + 10, cabF - 15.5, rx(1.5 * x)); if (how == 'tip') R = rx(.42 * x); if (how == 'lift') hinge(0, -201.6, 13.7, rx(-1.25 * x))
  }
  return { m, p: [px, py + C, pz], R, dark: dark ? 1 : 0 }
}
const MID = [0, -109, 27.3]
function partItems(p, w, out, l) {
  const off = p.side ? p.side * HW(w) : 0, lead = l.turn, tilt = l.rx || l.rz ? mul(K.ry(l.rz), rx(l.rx)) : null
  /* turning a shelf over: it comes out, goes round and goes back, while its things wait in the air */
  const t = p.kind == 'twoway' ? lead : 0, away = t > 0 && t < 1 ? Math.min(1, Math.sin(Math.PI * t) * 1.6) * 430 : 0
  const q0 = t ? K.ry(Math.PI * ease(t)) : null, q = tilt ? (q0 ? mul(tilt, q0) : tilt) : q0, r = q ? app(q, MID) : MID
  const at = [l.x + off + l.dx, -C + l.y, l.z + UP], g = { q, o: [at[0] + MID[0] - r[0], at[1] + MID[1] - r[1] - away, at[2] + MID[2] - r[2]] }
  const s = Math.min(1, l.grow), add = (i, o) => { i.g = g; i.size = s; out.push(own(i, o)) }
  for (const b of bodyOf(p.kind, w)) add(shine(bit(b, 0), p.off), { p })
  const F = p.w && p.w != w ? fixedFor(p.kind, w) : p.fixed
  F.forEach(b => { const i = bit(b, b[6] ? l.open[b[6][0]] ?? 0 : 0); i.thing = /^cab(flap|glass|track)/.test(b[0]) ? 0 : 1; add(shine(i, p.off), { p, door: b[6]?.[0] }) })
  const rt = tilt ? app(tilt, MID) : MID, gt = { q: tilt, o: [at[0] + MID[0] - rt[0], at[1] + MID[1] - rt[1], at[2] + MID[2] - rt[2]] }, flat = KINDS[p.kind].flat ?? 0
  for (const [th, x] of seat(p, w)) { const v = show(th.id, {}); if (x == null) { v.seen = 0; continue } const X = v.x ?? x; const from = out.length; for (const b of th.bits) if (!FILL[b[0]]?.only || /color|room|main/.test(K.look) || K.look == 'day' && K.daylight(photo ? 11.5 : dark ? 21 : hour) > .5) out.push(shine(own({ m: b[0], p: [X + b[1] + v.dx, b[2] + C + v.dy, b[3] + flat + v.dz], R: b[4], dark: b[5], thing: 1, g: gt, size: Math.min(s, v.grow) }, { p, t: th }), th.off)); if (going.has(th.id)) act(th, out.slice(from)) }
}
function build() {
  items = []; owner = new Map
  if (!photo) items.push({ m: 'b_floor', p: [0, 0, FLOOR], dark: 2, thing: 1, pale: 1 })
  for (const [L, b] of K.uprights(design.bays.flatMap(b => { const l = show(b.id, { x: b.x, z: b.z, y: 0 }); return [-1, 1].map(s => [l.x + s * HW(b.w), l.z, b.h, b]) }), design.doubles)) { const l = live.get(b.id); for (const i of L) { i.size = Math.min(1, l.grow); i.y = 0; i.p[1] += l.y; items.push(own(i, { b })) } }
  for (const b of design.bays) for (const p of b.parts) partItems(p, live.get(p.id)?.w ?? b.w, items, show(p.id, placeOf(p, b)))
  for (const r of design.rails) {
    const l = show(r.id, { x: r.x, z: r.z, y: 0 }); for (const i of K.level(l.x, l.z)) { i.size = Math.min(1, l.grow); i.p[1] += l.y; items.push(own(i, { r })) }
    for (const h of r.hooks) hookItems(h, show(h.id, { x: r.x + h.x, z: r.z, y: 0 }), { r, h })
  }
  if (drag?.free) drag.free(items)
  for (const f of falling) for (const i of f.items) items.push(i)
}
function hookItems(h, l, o) { const q = l.rz ? K.ry(l.rz) : null, g = { q, o: [l.x, l.y, l.z] }; for (const b of h.bits) items.push(shine(own({ m: b[0], p: [b[1], b[2], b[3]], R: b[4], dark: b[5], thing: /hook|peg|key(shelf|light)|fork|bar|piclight|globes|puck/.test(b[0]) ? 0 : 1, g, size: Math.min(1, l.grow) }, o), h.off)) }

/* let go: what was drawn keeps its place, and drops */
function fall(list, push = [0, 0]) {
  const by = new Map; for (const i of list) { const o = owner.get(i) ?? {}, k = o.t?.id ?? o.p?.id ?? o.h?.id ?? (i.p[0] < (o.b ? live.get(o.b.id)?.x ?? o.b.x : 1e9) ? -1 : -2); if (!by.has(k)) by.set(k, []); by.get(k).push(i) }
  for (const L of by.values()) {
    const g = L[0].g ?? { q: null, o: [0, 0, 0] }, q = g.q ?? ID, c = [0, 0, 0], W_ = L.map(i => { const p = app(q, i.p), w = p.map((v, a) => v + g.o[a]); w.forEach((v, a) => c[a] += v / L.length); return w })
    falling.push({ items: L.map((i, n) => ({ ...i, g: { q: null, o: c.slice() }, p: W_[n].map((v, a) => v - c[a]), R: g.q ? mul(g.q, i.R ?? ID) : i.R, size: 1 })), v: [push[0] + (Math.random() - .5) * 260, -500 - Math.random() * 500, push[1] + 250 + Math.random() * 250], w: [(Math.random() - .5) * 5, (Math.random() - .5) * 5], a: [0, 0], c, age: 0 })
  }
}

/* ---------- each frame ---------- */
let cam = null, eye = { yaw: .5, pitch: .24, zoom: 1, px: 0, pz: 0 }, aim = null
const wake = () => { dirty = true; if (!running && opened && S) { running = true; last = performance.now(); requestAnimationFrame(frame) } }
const trayTop = () => H
/* the camera that holds the whole design, with the floor in view */
function goal() {
  if (photo) { const k = photo.k; return { c: [-photo.x / k, -100, photo.y / k], k, yaw: 0, pitch: .13 } }
  let a = 1e9, b = -1e9, top = 640; for (const o of [...design.bays, ...design.rails]) { const r = rect(o); a = Math.min(a, r[0]); b = Math.max(b, r[1]); top = Math.max(top, r[3] + 40) } if (a > b) { a = -700; b = 700 }
  for (const o of design.bays) for (const p of o.parts) top = Math.max(top, o.z + p.j * P + 60 + (p.turned ? 120 : 0) + Math.max(0, ...p.things.map(t => t.tall ?? 0)))
  const t = W < 700 ? 118 : 76, B = trayTop(), h = B - t - 14, w = W - (W < 700 ? 28 : 120), lo = FLOOR, wide = Math.max(b - a, 900), cy = Math.cos(eye.yaw), sy = Math.abs(Math.sin(eye.yaw)), cp = Math.cos(eye.pitch), sp = Math.sin(eye.pitch)
  const k = Math.min(w / (wide * cy + 420 * sy), h / ((top - lo) * cp + 380 * sp + wide * sy * sp), .62) * eye.zoom, V = K.view(eye.yaw, eye.pitch)
  /* put the middle of the design in the middle of the free part of the screen */
  const mid = [(a + b) / 2 + eye.px, -100, (top + lo) / 2 + eye.pz], down = (H / 2 - (t + h / 2)) / k + 60 * sp
  return { c: [mid[0], -100, mid[2] + down / V[5] * 1], k, yaw: eye.yaw, pitch: eye.pitch }
}
function look(dt) {
  if (!drag || drag.type == 'look' || photo) aim = goal(); if (!cam || photo) { cam = structuredClone(aim); return false }
  const q = calm ? 1 : 1 - Math.exp(-dt * (drag?.type == 'look' ? 22 : 7)); let d = 0; const go = (x, y, s) => { d = Math.max(d, Math.abs(y - x) / s); return lerp(x, y, q) }
  cam.c = cam.c.map((v, i) => go(v, aim.c[i], 1)); cam.k = go(cam.k, aim.k, .001); cam.yaw = go(cam.yaw, aim.yaw, .002); cam.pitch = go(cam.pitch, aim.pitch, .002); if (d < .3) { cam = structuredClone(aim); return false } return true
}
function step(dt) {
  let on = false; const n = Math.max(1, Math.ceil(dt / .009)), h = dt / n, is = (a, b) => { if (a) on = true; return a }
  const chase = (l, at, held) => { for (let q = 0; q < n; q++) { is(spring(l, 'x', at.x, h, 300, 25)); is(spring(l, 'z', at.z, h, 300, 25)); is(spring(l, 'y', at.y, h, 340, held ? 30 : 26)); is(spring(l, 'rz', clamp((l.vx ?? 0) * -.00016, -.2, .2) * (held ? 1 : .3), h, 220, 16)); is(spring(l, 'rx', clamp((l.vz ?? 0) * .0001, -.14, .14) * (held ? 1 : 0), h, 220, 16)) } if (Math.abs(l.rz) + Math.abs(l.rx) < 4e-4 && !held) l.rz = l.rx = 0; if (l.grow < 1) { l.grow = Math.min(1, l.grow + dt * (l.fast ?? 4)); on = true } }
  const wait = l => { if (l.wait > 0) { l.wait -= dt; on = true; return true } if (l.wait != null) { l.wait = null; l.land = 1 } return false }
  for (const b of design.bays) {
    const l = show(b.id, { x: b.x, z: b.z, y: 0 }), held = drag?.o == b; if (!wait(l)) chase(l, held && drag.at ? drag.at : { x: b.x, y: held ? -60 : 0, z: b.z }, held)
    for (const p of b.parts) {
      const v = show(p.id, placeOf(p, b)), mine = drag?.o == p; if (wait(v)) continue
      if (held) { v.x = l.x; v.z = l.z + p.j * P; v.y = l.y; v.vx = v.vz = 0; v.rz = 0; v.grow = Math.min(1, v.grow + dt * 4) }
      else { const e = placeOf(p, b); if (!mine && v.y < -4) e.z += 9; if (mine) { e.y = -75; e.z += 9 } const y0 = v.y; chase(v, mine && drag.at ? drag.at : e, mine); if (v.land && !mine && y0 < -2.5 && v.y >= -2.5) { v.land = 0; landed(p) } }
      const turnTo = p.turned ? 1 : 0; if (v.turn != turnTo) { v.turn = calm ? turnTo : clamp(v.turn + Math.sign(turnTo - v.turn) * dt / .75); on = true; if (v.turn == turnTo) landed(p) }
      for (let q = 0; q < Math.max(p.open.length, v.open.length); q++) { const to = p.open[q] ?? 0, now = v.open[q] ?? 0; if (Math.abs(to - now) > .001) { v.open[q] = calm ? to : now + (to - now) * (1 - Math.exp(-dt * 9)); on = true } else v.open[q] = to }
      const lift = v.turn > 0 && v.turn < 1 ? 34 : 0, T = seat(p, b.w)
      for (const [t, x] of T) { if (x == null) continue; const u = show(t.id, {}); u.x ??= x; for (let q = 0; q < n; q++) { is(spring(u, 'x', x, h, 320, 26)); is(spring(u, 'dx', 0, h, 300, 26)); is(spring(u, 'dy', 0, h, 300, 28)) } if (u.wait > 0) { u.wait -= dt; on = true; continue }
        if (lift) { u.dz += (lift - u.dz) * Math.min(1, dt * 12); u.hop = 0; on = true } else if (u.dz > 0 || u.hop > 0) { u.hop -= 5200 * dt; u.dz += u.hop * dt; if (u.dz <= 0) { u.dz = 0; if (u.hop < -260) { u.hop *= -.28 } else u.hop = 0; if (u.land) { u.land = 0; tock(.5) } } on = true } else u.dz = 0
        if (u.grow < 1) { u.grow = Math.min(1, u.grow + dt * 6); on = true } }
    }
  }
  for (const r of design.rails) { const l = show(r.id, { x: r.x, z: r.z, y: 0 }), held = drag?.o == r; if (!wait(l)) chase(l, held && drag.at ? drag.at : { x: r.x, y: held ? -60 : 0, z: r.z }, held); for (const k of r.hooks) { const v = show(k.id, { x: r.x + k.x, z: r.z, y: 0 }), mine = drag?.o == k; if (wait(v)) continue; if (held) { v.x = l.x + k.x; v.z = l.z; v.y = l.y; v.rz = 0; v.grow = 1 } else { chase(v, mine && drag.at ? drag.at : { x: r.x + k.x, y: mine ? -60 : 0, z: r.z + (mine ? 8 : 0) }, mine); if (v.land && !mine && v.y > -2.5) { v.land = 0; clunk(.5) } } } }
  if (drag?.l && drag.at) chase(drag.l, drag.at, true)
  for (const [k, g] of going) { if (drag) g.stay = 0; const back = performance.now() - g.t > g.stay; g.v += ((back ? 0 : 1) - g.e) * 150 * dt - g.v * 15 * dt; g.e += g.v * dt; if (back && Math.abs(g.e) < .002 && Math.abs(g.v) < .02) going.delete(k); on = true }
  if (night != +dark) { night = calm ? +dark : dark ? Math.min(1, night + dt / 1.4) : Math.max(0, night - dt / 1.4); on = true }
  falling = falling.filter(f => { f.age += dt; f.v[2] -= 7200 * dt; f.c = f.c.map((v, a) => v + f.v[a] * dt); f.a = f.a.map((v, a) => v + f.w[a] * dt); const q = mul(K.ry(f.a[0]), rx(f.a[1])), s = clamp((1.05 - f.age) / .3); for (const i of f.items) { i.g = { q, o: f.c }; i.size = s } on = true; return f.age < 1.05 })
  return on
}
function frame(now) {
  if (!opened) return void (running = false)
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now
  const a = step(dt), b = look(dt), go = a || b || dirty || drag; dirty = false
  if (go) paint()
  if (go) requestAnimationFrame(frame); else running = false
}
function paint() {
  build(); const o = hover; K.hot = !drag && o && !going.has(o.t?.id) ? new Set(items.filter(i => { const q = owner.get(i); return q && (o.t ? q.t == o.t : o.h ? q.h == o.h : o.p ? q.p == o.p && !q.t && (o.door == null || q.door == o.door) : o.b ? q.b == o.b : q.r == o.r && !q.h) })) : null
  opt.clear = !!photo; S.draw(items, { ...cam, deep: 700, shade: .3, drop: 4000 }, photo ? 11.5 : night ? lerp(hour, 21, ease(night)) : hour, [W, H])
  const f = $('floor'); if (photo) f.style.top = toScreen([0, 0, FLOOR])[1] + 'px'
  tag()
}
const toScreen = p => { const V = K.view(cam.yaw, cam.pitch), r = app(V, p.map((v, a) => v - cam.c[a])); return [W / 2 + r[0] * cam.k, H / 2 + r[1] * cam.k] }
/* the place on a plane y out from the wall that is under a point on the screen */
function under(sx, sy, y = FRONT) { const V = K.view(cam.yaw, cam.pitch), r = (sx - W / 2) / cam.k, d = (sy - H / 2) / cam.k, Y = y - cam.c[1], x = (r - V[1] * Y) / V[0], z = (d - V[3] * x - V[4] * Y) / V[5]; return [x + cam.c[0], z + cam.c[2]] }

/* ---------- what is under the pointer ---------- */
function pick(sx, sy) {
  const V = K.view(cam.yaw, cam.pitch), a = (sx - W / 2) / cam.k, b = (sy - H / 2) / cam.k, o = [0, 1, 2].map(i => cam.c[i] + V[i] * a + V[3 + i] * b), d = V.slice(6), back = (M, v) => M ? [0, 1, 2].map(i => M[i] * v[0] + M[3 + i] * v[1] + M[6 + i] * v[2]) : v
  let best = null, near = 1e9, rough = null, far = 1e9
  for (const i of items) {
    const w = owner.get(i); if (!w || /screw/.test(i.m)) continue
    const s = D.shapes[i.m]; let O = o, E = d; if (i.g) { O = back(i.g.q, O.map((v, n) => v - i.g.o[n])); E = back(i.g.q, E) } O = back(i.R, O.map((v, n) => v - i.p[n])); E = back(i.R, E)
    const hit = (lo, hi, pad) => { let t0 = -1e9, t1 = 1e9; for (let n = 0; n < 3; n++) { if (Math.abs(E[n]) < 1e-9) { if (O[n] < lo[n] - pad || O[n] > hi[n] + pad) return null; continue } const p = (lo[n] - pad - O[n]) / E[n], q = (hi[n] + pad - O[n]) / E[n]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)) } return t0 <= t1 ? t0 : null }
    const hollow = !w.t && !w.h && w.p && w.door == null && s.hi[2] - s.lo[2] > 90 && !/^desktop/.test(i.m) && !(i.thing)
    const t = hit(hollow ? [s.lo[0], s.lo[1], s.hi[2] - 24] : s.lo, s.hi, (hollow ? 7 : w.b || w.r ? 6 : 2) / cam.k); if (t != null && t < near) { near = t; best = w }
    if (hollow) { const t = hit(s.lo, s.hi, 0); if (t != null && t < far) { far = t; rough = w } }
  }
  return best ?? rough
}

/* ---------- sound: made on the spot, a tick for each slot and a clunk for steel on steel ---------- */
let ac = null, quiet = false; try { quiet = localStorage.getItem('groma-quiet') == '1' } catch { }   // one mute with the rest of the page (sound.js)
const ping = (f, g, len, type = 'sine') => { if (quiet || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(1e-4, t + len); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len) }
const tick = () => { ping(2400, .018, .025, 'triangle'); navigator.vibrate?.(4) }, tock = (g = 1) => ping(210 + Math.random() * 60, .07 * g, .07)
const clunk = (g = 1) => { const f = .96 + Math.random() * .08; for (const [a, b, c] of [[150, .16, .09], [523 * f, .035, .22], [1187 * f, .022, .3], [2130 * f, .012, .16]]) ping(a, b * g, c) }
const wakeSound = () => { try { ac ??= new AudioContext; ac.resume() } catch { } }
/* a part has come home: steel sounds, and what stands on it hops */
function landed(p) { clunk(p.kind == 'twoway' ? 1 : .8); if (calm) return; for (const t of p.things) { const u = show(t.id, {}); u.hop = 130 + Math.random() * 120; u.dz = .1 } }

/* ---------- the drag ---------- */
const save = () => JSON.stringify(design), HAND = 84
const remember = s => { past.push(s); if (past.length > 80) past.shift(); $('undo').disabled = false }
let kept = 0; const keep = () => { clearTimeout(kept); kept = setTimeout(() => { try { localStorage.setItem('groma-design', aside && !filled() ? JSON.stringify(aside.d) : save()) } catch { } }, 400) }
const bayOf = p => design.bays.find(b => b.parts.includes(p)), take = (L, o) => { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1) }
const describe = (p, b) => { const z = (b.z + p.j * P + UP + (KINDS[p.kind].flat ?? 0) - FLOOR) / P; return `${Math.round(z * 2.54)} cm from the floor` }
/* type: part, thing, bay, rail or hook. o: what is dragged. from: where it came from. grip: from the pointer to its own middle */
function begin(type, o, sx, sy, isNew) {
  const before = save(); drag = { type, o, before, isNew, x: sx, y: sy, to: null }; hover = null; picked = null
  const l = drag.view = live.get(o.id); const w = under(sx, sy)
  if (type == 'part') { const b = bayOf(o); drag.from = b ? { b, j: o.j, side: o.side } : null; drag.grip = b ? [l.x - w[0], l.z - w[1]] : [0, -40]; drag.w = b?.w; if (b) { o.w = b.w; l.w = b.w } }
  if (type == 'thing') { const p = design.bays.flatMap(b => b.parts).find(p => p.things.includes(o)); if (p) { const b = bayOf(p), v = live.get(p.id); drag.from = { p, x: o.x }; drag.grip = [v.x + (l.x ?? o.x) - w[0], v.z + UP + KINDS[p.kind].flat - w[1]]; take(p.things, o); drag.l = { x: v.x + (l.x ?? o.x), y: 0, z: v.z + UP + KINDS[p.kind].flat, rx: 0, rz: 0, grow: 1 } } else drag.grip = [0, -o.tall / 2] }
  if (type == 'bay' || type == 'rail') drag.grip = design.bays.includes(o) || design.rails.includes(o) ? [o.x - w[0], o.z - w[1]] : [0, 0]
  if (type == 'hook') { const r = design.rails.find(r => r.hooks.includes(o)); drag.from = r ? { r, x: o.x } : null; drag.grip = r ? [l.x - w[0], l.z - w[1]] : [0, 60] }
  drag.B = null; document.body.classList.add('b-hold'); $('builder').classList.add('holding'); wake()
}
/* a held thing with no place yet is drawn by the drag itself */
function loose() {
  const d = drag, o = d.o, at = d.at; d.l ??= { x: at.x, y: at.y, z: at.z, rx: 0, rz: 0, grow: d.isNew ? .3 : 1, turn: o.turned ? 1 : 0, dx: 0, open: d.view?.open ?? [], fast: 7 }
  d.free = out => {
    const l = d.l
    if (d.type == 'part') partItems(o, d.w ?? widths(o.kind)[0], out, l)
    if (d.type == 'thing') { const q = l.rz ? K.ry(l.rz) : null; for (const b of o.bits) out.push(shine(own({ m: b[0], p: [b[1], b[2], b[3]], R: b[4], dark: b[5], thing: 1, g: { q, o: [l.x, l.y, l.z] }, size: l.grow }, { t: o }), o.off)) }
    if (d.type == 'hook') hookItems(o, l, { h: o })
    if (d.type == 'bay') { for (const s of [-1, 1]) for (const i of K.upright(l.x + s * HW(o.w), l.z, 0, o.h)) { i.size = Math.min(1, l.grow); i.p[1] += l.y; out.push(own(i, { b: o })) } for (const p of o.parts) partItems(p, o.w, out, { ...show(p.id, {}), x: l.x, y: l.y, z: l.z + p.j * P, rx: 0, rz: 0 }) }
    if (d.type == 'rail') { for (const i of K.level(l.x, l.z)) { i.size = Math.min(1, l.grow); i.p[1] += l.y; out.push(own(i, { r: o })) } for (const h of o.hooks) hookItems(h, { ...show(h.id, {}), x: l.x + h.x, y: l.y, z: l.z, grow: 1, rz: 0 }, { r: o, h }) }
  }
}
/* the dragged thing goes from the hand to a place on the wall and back without a jump */
function settle() { const d = drag; if (d.l && d.type != 'thing') { const v = show(d.o.id, {}); Object.assign(v, d.l, { fast: 7, turn: d.o.turned ? 1 : 0 }); v.land = 1; d.view = v } d.l = null; d.free = null }
function lift() { const d = drag; if (d.l || d.type == 'thing') return; const v = live.get(d.o.id); d.l = v ? { ...v } : null; if (v) live.delete(d.o.id) }
const clearTemp = (keepBay) => { for (const b of design.bays.slice()) if (b.temp && b != keepBay && !b.parts.length) { take(design.bays, b); live.delete(b.id) } for (const r of design.rails.slice()) if (r.temp && r != keepBay && !r.hooks.length) { take(design.rails, r); live.delete(r.id) } }
/* put a part that was in the way back where it hangs */
function unswap() { const s = drag.swap; if (!s) return; for (const b of design.bays) take(b.parts, s.p); s.b.parts.push(s.p); s.p.j = s.j; if (s.p.w && s.p.w != s.b.w) { s.p.fixed = fixedFor(s.p.kind, s.b.w); s.p.w = s.b.w } const v = live.get(s.p.id); if (v) { v.w = undefined; v.land = 1 } drag.swap = null }
const beyond = (b, z) => Math.max(0, Math.abs(z - b.z) - b.h * 12.7)   // how far above or below a bay
function movePart(X, Z, off) {
  const d = drag, p = d.o, was = bayOf(p), wasJ = p.j; let to = null
  if (was) take(was.parts, p); unswap()
  const all = design.bays.filter(b => !b.temp), W_ = widths(p.kind)
  if (!off) {
    const near = all.filter(b => Math.abs(X - b.x) < b.w * 12.7 + (p.side !== 0 ? 60 : 24) ).sort((a, b) => beyond(a, Z) - beyond(b, Z) || Math.abs(a.x - X) - Math.abs(b.x - X)), b = near.find(b => W_.includes(b.w))
    d.why = ''
    if (b) {
      if (KINDS[p.kind].side) p.side = X < b.x ? -1 : 1
      p.w ??= b.w; if (p.w != b.w && !p.keep) { p.fixed = fixedFor(p.kind, b.w); p.w = b.w }
      const want = (Z - b.z) / P, B = bodies(), L = slots(p, b, B), j = nearest(L, want)
      if (j != null && Math.abs(j - want) <= 3.2) to = { b, j }
      else {
        /* something hangs here: change places with it */
        const h = B.filter(o => o.b == b && Z >= o.z + o.c.lo[2] - 30 && Z <= o.z + o.c.hi[2] + 60).sort((a, c) => Math.abs(a.z - Z) - Math.abs(c.z - Z))[0]
        if (h) { const L2 = slots(p, b, B.filter(o => o != h)), j2 = nearest(L2, h.p.j); if (j2 != null && Math.abs(j2 - h.p.j) <= 5) { d.swap = { p: h.p, b, j: h.p.j }; to = { b, j: j2 } } }
        if (!to && j != null) to = { b, j }
        if (KINDS[p.kind].low && b.z + want * P > 2 * P && !d.swap) d.why = 'Drawers and crates stay below 120 cm, so you can see in.'
        else if (!to) d.why = 'No room for it here.'
      }
    } else if (near.length) d.why = `This one needs a ${W_.map(CM).join(' or ')} cm bay.`
    if (!to && !near.some(b => W_.includes(b.w)) && !(near.length && Math.abs(X - near[0].x) < near[0].w * 12.7 - 60)) {
      /* open wall: it brings its own uprights */
      const old = design.bays.find(b => b.temp), w = d.w && W_.includes(d.w) ? d.w : W_[0], b = old ?? { id: id(), x: 0, z: 0, h: 48, w, parts: [], temp: 1 }, at = berth(b, X, all.length ? nearest(all.map(b => b.z), 0) : 0)
      if (at && Math.abs(at[0] - X) < 460) { b.x = at[0]; b.z = at[1]; p.w ??= w; if (KINDS[p.kind].side) p.side = 1; if (!old) design.bays.push(b); const L = slots(p, b, bodies()), j = nearest(L, (Z - b.z) / P); if (j != null) to = { b, j } }
    }
  }
  if (to) {
    p.j = to.j; to.b.parts.push(p); if (was != to.b || wasJ != to.j) tick()
    if (d.l) settle(); const v = show(p.id, { x: X, y: -HAND, z: Z }); v.w = undefined; v.land = 1; d.at = null; d.w = to.b.w
    if (d.swap) { /* where the other one goes: back to where this came from, or off the wall */
      const s = d.swap; take(s.b.parts, s.p); const f = d.from; if (f && widths(s.p.kind).includes(f.b.w) && s.p.w != null | f.b.w == s.b.w) { const j = nearest(slots(s.p, f.b, bodies()), f.j); if (j != null && Math.abs(j - f.j) < 8) { f.b.parts.push(s.p); s.p.j = j; if (f.b.w != s.b.w) { s.p.fixed = fixedFor(s.p.kind, f.b.w); s.p.w = f.b.w } live.get(s.p.id).land = 1; s.kept = 1 } }
      if (!s.kept) { const j = nearest(slots(s.p, s.b, bodies()), s.j); if (j != null) { s.b.parts.push(s.p); s.p.j = j; live.get(s.p.id).land = 1; s.kept = 1 } }
      if (!s.kept) d.why = `The ${KINDS[s.p.kind].n.toLowerCase()} comes off.`
    }
  } else { lift(); d.at = { x: X, y: -HAND - 40, z: Z }; if (was) tick(); d.free ?? loose() }
  clearTemp(to?.b); d.to = to
}
function moveThing(X, Z, off) {
  const d = drag, t = d.o, was = d.to; if (was) take(was.p.things, t); let to = null
  if (!off) {
    const L = design.bays.flatMap(b => b.parts.map(p => ({ b, p, f: KINDS[p.kind].flat }))).filter(o => o.f != null && t.front <= KINDS[o.p.kind].deep + 8 && Math.abs(X - o.b.x) < o.b.w * 12.7 + 120).map(o => ({ ...o, z: o.b.z + o.p.j * P + UP + o.f })).filter(o => Z > o.z - 130 && Z < o.z + 330).sort((a, b) => Math.abs(a.z - Z) - Math.abs(b.z - Z))
    for (const o of L) {
      const taken = seat(o.p, o.b.w).filter(q => q[1] != null).map(([q, x]) => [x + q.lo, x + q.hi]), x = room(taken, t, X - o.b.x, inner(o.b.w)); if (x == null || Math.abs(x - (X - o.b.x)) > 330) continue
      const c = cellsOf(t.bits.map(b => [b[0], b[1] + x, b[2], b[3] + o.f, b[4]])), skip = new Set([o.p.id]); if (bodies(skip).some(q => meet(c, o.b.x, o.b.z + o.p.j * P, q.c, q.x, q.z))) continue
      to = { ...o, x }; break
    }
  }
  if (to) { if (was?.p != to.p) tick(); t.x = to.x; to.p.things.push(t); const v = show(t.id, {}); if (!was) { const l = d.l ?? { x: X, z: Z, grow: .3 }; v.x = to.x; v.dx = l.x - to.b.x - to.x; v.dz = Math.max(30, l.z - to.z); v.grow = l.grow } else if (was.p != to.p) { v.dx += was.b.x - to.b.x; v.dz = Math.max(30, v.dz + was.z - to.z) } v.hop = 0; v.held = 1; d.l = null; d.free = null; d.at = null }
  else { if (was) { const v = show(t.id, {}); d.l = { x: was.b.x + v.x + v.dx, y: 0, z: was.z + v.dz, rx: 0, rz: 0, grow: 1 } } d.at = { x: X, y: -40, z: Z }; d.free ?? loose() }
  d.to = to
}
function moveBay(X, Z, off) {
  const d = drag, o = d.o, L = d.type == 'rail' ? design.rails : design.bays, was = L.includes(o); take(L, o); let at = null
  if (!off) { at = berth(o, X, d.isNew && !o.hooks && !o.moved ? lerp(o.z, Z, Math.abs(Z - o.z) > 260 ? 1 : 0) : Z) }
  if (at && !o.hooks && o.parts.length) { const [x, z] = [o.x, o.z], B = bodies(); [o.x, o.z] = at; if (o.parts.some(p => { const c = cellsOf(partBits(p, o.w)), v = o.z + p.j * P; return !lowEnough(p.kind, o, p.j) || c.lo[2] + v + UP < FLOOR + 5 || B.some(q => meet(c, o.x, v, q.c, q.x, q.z)) })) { at = null; [o.x, o.z] = [x, z]; d.why = 'What hangs on it has no room here.' } }
  if (at) { if (!was || o.x != at[0] && Math.abs(o.x - at[0]) > 40) tick(); [o.x, o.z] = at; L.push(o); if (d.l) settle(); show(o.id, { x: X, y: -60, z: Z }).land = 1; d.at = null } else { lift(); d.at = { x: X, y: -90, z: Z }; d.free ?? loose() }
  d.to = at
}
function moveHook(X, Z, off) {
  const d = drag, h = d.o, was = design.rails.find(r => r.hooks.includes(h)); if (was) take(was.hooks, h); let to = null; const x0 = h.x
  if (!off) {
    let r = design.rails.filter(r => !r.temp && Math.abs(X - r.x) < 700 && Math.abs(Z - r.z) < 260).sort((a, b) => Math.abs(a.z - Z) - Math.abs(b.z - Z))[0]
    if (!r) { const old = design.rails.find(r => r.temp), q = old ?? { id: id(), x: 0, z: 0, hooks: [], temp: 1 }, at = berth(q, X, Z); if (at && Math.abs(at[0] - X) < 500 && Math.abs(at[1] - Z) < 200) { [q.x, q.z] = at; if (!old) design.rails.push(q); r = q } }
    if (r) { const B = bodies(new Set([r.id])), c = cellsOf(h.bits), f = ((h.x % P) + P) % P, want = Math.round((X - r.x - f) / P), L = []; for (let n = -24; n < 24; n++) { const x = n * P + f; if (!onRail(h, x) || r.z + c.lo[2] < FLOOR) continue; if (!B.some(q => meet(c, r.x + x, r.z - UP, q.c, q.x, q.z))) L.push(n) } const n = nearest(L, want); if (n != null && Math.abs(n - want) < 12) to = { r, x: n * P + f } }
  }
  if (to) { h.x = to.x; to.r.hooks.push(h); if (!was || x0 != h.x) tick(); if (d.l) settle(); show(h.id, { x: X, y: -60, z: Z }).land = 1; d.at = null } else { lift(); d.at = { x: X, y: -HAND, z: Z }; d.free ?? loose() }
  clearTemp(to?.r); d.to = to
}
function move(sx, sy) {
  const d = drag, w = under(sx, sy), X = w[0] + d.grip[0], Z = w[1] + d.grip[1], off = sy > trayTop() - 6; d.why = ''
  d.type == 'part' ? movePart(X, Z, off) : d.type == 'thing' ? moveThing(X, Z, off) : d.type == 'hook' ? moveHook(X, Z, off) : moveBay(X, Z, off)
  $('empty').hidden = true; $('builder').classList.toggle('bin', off); const n = d.type == 'part' ? KINDS[d.o.kind].n : d.type == 'bay' ? `${CM(d.o.w)} cm bay` : d.type == 'rail' ? 'Level rail' : d.o.name
  say(n, off ? 'Let go to take it off the wall.' : d.why || (d.to ? d.type == 'part' ? describe(d.o, d.to.b) + '.' : d.type == 'bay' ? 'Everything on it comes along.' : ' ' : d.isNew ? 'Bring it to the wall.' : 'Let go to drop it.')); wake()
}
function drop() {
  const d = drag; if (!d) return
  if (!d.to || d.swap && !d.swap.kept) { build() }
  if (!d.to) { const mine = items.filter(i => { const o = owner.get(i); return o && (d.type == 'part' ? o.p == d.o : d.type == 'thing' ? o.t == d.o : d.type == 'hook' ? o.h == d.o : d.type == 'bay' ? o.b == d.o || d.o.parts.includes(o.p) : o.r == d.o) }); fall(mine, [clamp(d.l?.vx ?? 0, -1500, 1500) * .5, clamp(d.l?.vz ?? 0, -800, 1200) * .5]); if (!d.isNew) clunk(.4) }
  if (d.swap && !d.swap.kept) { const p = d.swap.p; const l = show(p.id, {}); const L = []; partItems(p, d.swap.b.w, L, l); fall(L); live.delete(p.id) }
  if (d.type == 'part' && d.to) { const b = d.to.b, p = d.o; if (b.temp) b.auto = 1; delete b.temp; if (p.w && p.w != b.w) p.fixed = fixedFor(p.kind, b.w); p.w = b.w; delete p.keep; const S_ = seat(p, b.w), lost = S_.filter(s => s[1] == null); for (const [t, x] of S_) if (x != null) t.x = x; if (lost.length) p.things = p.things.filter(t => !lost.some(s => s[0] == t)); live.get(p.id).land = 1 }
  if (d.type == 'thing' && d.to) { const v = show(d.o.id, {}); v.held = 0; v.hop = 0; v.dz = Math.max(v.dz, 20); v.land = 1 }
  if (d.type == 'hook' && d.to && d.to.r.temp) { d.to.r.auto = 1; delete d.to.r.temp }
  for (const b of design.bays.slice()) if (b.auto && !b.parts.length) { build(); fall(items.filter(i => owner.get(i)?.b == b)); take(design.bays, b) }
  for (const r of design.rails.slice()) if (r.auto && !r.hooks.length) { build(); fall(items.filter(i => owner.get(i)?.r == r)); take(design.rails, r) }   // uprights that came with a part leave with it
  drag = null; clearTemp(); if (save() != d.before) { remember(d.before); keep() } document.body.classList.remove('b-hold'); $('builder').classList.remove('holding', 'bin'); rest(); wake()
}
/* anything new, from the tray */
function make(k) {
  if (typeof k == 'string') { const w = nearest(widths(k), design.bays[0]?.w ?? 32); return ['part', newPart(k, w)] }
  if (k[0] == 'thing') { const t = library[k[1]]; if (t.runs) return ['thing', copyOf(t.runs[t.at = ((t.at ?? -1) + 1) % t.runs.length])]; return ['thing', copyOf(t)] }
  if (k[0] == 'hook') return ['hook', copyOf(hookLibrary[k[1]])]
  if (k[0] == 'rail') return ['rail', { id: id(), x: 0, z: 330.2, hooks: [] }]
  const h = k[2]; return ['bay', { id: id(), x: 0, z: h == 48 ? design.bays.find(b => b.h == 48)?.z ?? 0 : -558.8, h, w: k[1], parts: [] }]
}
/* a tap on the tray hangs it in the first good place */
function place(k) {
  const [type, o] = make(k), before = save(); let ok = false
  if (type == 'part') {
    const eye_ = KINDS[o.kind].low ? -8 : 4, C_ = []; for (const b of design.bays) if (widths(o.kind).includes(b.w)) { o.fixed = fixedFor(o.kind, b.w); o.w = b.w; const j = nearest(slots(o, b, bodies()), eye_); if (j != null) C_.push([Math.abs(j - eye_) + b.parts.length * 3, b, j]) }
    C_.sort((a, b) => a[0] - b[0]); let [, b, j] = C_[0] ?? []
    if (!b) { const w = widths(o.kind)[0], right = Math.max(-w * 12.7, ...design.bays.map(b => spanOf(b)[1]), ...(design.bays.length ? design.rails.map(r => r.x + 620) : [])); b = { id: id(), x: 0, z: 0, h: 48, w, parts: [], auto: 1 }; const at = berth(b, design.bays.length ? right + w * 12.7 : 0, design.bays.length ? design.bays.at(-1).z : 0); if (at) { [b.x, b.z] = at; o.fixed = fixedFor(o.kind, w); o.w = w; design.bays.push(b); j = nearest(slots(o, b, bodies()), eye_); if (j == null) { take(design.bays, b); b = null } } else b = null }
    if (b) { o.j = j; b.parts.push(o); ok = true; const v = show(o.id, { x: b.x, y: -420, z: b.z + j * P }); v.land = 1; say(KINDS[o.kind].n, describe(o, b) + '. ' + (KINDS[o.kind].t ?? '')) } else say(KINDS[o.kind].n, 'No room for it yet. Drag it onto the open wall.')
  } else if (type == 'thing') {
    const L = design.bays.flatMap(b => b.parts.map(p => ({ b, p, f: KINDS[p.kind].flat }))).filter(q => q.f != null && o.front <= KINDS[q.p.kind].deep + 8).sort((a, b) => a.p.things.length - b.p.things.length || b.p.j - a.p.j)
    for (const q of L) { const taken = seat(q.p, q.b.w).filter(s => s[1] != null).map(([t, x]) => [x + t.lo, x + t.hi]), x = room(taken, o, rowEnd(q, o) ?? (taken.length ? 0 : -120), inner(q.b.w)); if (x == null) continue; const c = cellsOf(o.bits.map(b => [b[0], b[1] + x, b[2], b[3] + q.f, b[4]])); if (bodies(new Set([q.p.id])).some(s => meet(c, q.b.x, q.b.z + q.p.j * P, s.c, s.x, s.z))) continue; o.x = x; q.p.things.push(o); const v = show(o.id, {}); v.x = x; v.dy = -160; v.dz = 60; v.land = 1; ok = true; say(o.name, ' '); break }
    if (!ok) say(o.name, o.rec ? 'It needs a record shelf with 33 cm free above it.' : o.front > 225 ? 'It needs a deeper shelf with room on it.' : 'It needs a shelf with room on it.')
  } else if (type == 'hook') {
    for (const r of design.rails) { const B = bodies(new Set([r.id])), c = cellsOf(o.bits), f = ((o.x % P) + P) % P; const free = x => !B.some(q => meet(c, r.x + x, r.z - UP, q.c, q.x, q.z)); for (const gap of [2, 0]) for (let n = -23; n < 23 && !ok; n++) { const x = n * P + f; if (!onRail(o, x) || r.z - UP + c.lo[2] < FLOOR) continue; if (free(x) && free(x - gap * P) && free(x + gap * P)) { o.x = x; r.hooks.push(o); show(o.id, { x: r.x + x, y: -260, z: r.z }).land = 1; ok = true } } if (ok) break }
    if (ok) say(o.name, ' '); else say(o.name, 'Drag it to a level rail, or onto the open wall.')
  } else { const right = Math.max(0, ...design.bays.map(b => spanOf(b)[1])), wide = type == 'rail' ? 609.6 : o.w * 12.7, at = berth(o, design.bays.length ? right + wide + (type == 'rail' ? 60 : 0) : 0, o.z); if (at) { [o.x, o.z] = at; (type == 'rail' ? design.rails : design.bays).push(o); show(o.id, { x: o.x, y: -200, z: o.z }).land = 1; ok = true; say(type == 'rail' ? 'Level rail' : `${CM(o.w)} cm bay`, `${CM(type == 'rail' ? 48 : o.h)} cm uprights.`.replace(/^120 cm uprights\.$/, type == 'rail' ? 'For hooks.' : '120 cm uprights.')) } }
  if (ok) { ways(); remember(before); keep() } wake()
}
/* a tap: doors open, drawers slide, the two-way shelf turns over, the rest gives a hop */
function tap(o) {
  if (!o) { picked = null; rest(); return }
  picked = o; const { p, t } = o, b = p && bayOf(p), light = t ? isLight(t) && t : p ? isLight(p) && p : o.h && isLight(o.h) && o.h
  if (light) { const before = save(); light.off = light.off ? 0 : 1; remember(before); keep(); tock(1.6); say(light.name ?? KINDS[p.kind].n, (light.off ? 'Off. ' : 'On. ') + 'Tap to switch it.'); return wake() }
  if (t?.bits[0][0] == 'pencils') { K.look = STYLES[(STYLES.indexOf(K.look) + 1) % STYLES.length]; const u = show(t.id, {}); u.dz = .1; u.hop = 480; u.land = 1; say(t.name, STYLE[K.look] + ' Tap again for the next one.') }
  else if (MOVE[t?.key] && !calm) { const g = going.get(t.id); if (g) g.stay = 0; else { const out = p && wayOut(t, p, b); if (out != null) { for (const q of going.values()) q.stay = 0; going.set(t.id, { e: 0, v: 0, t: performance.now(), stay: 6000, out }) } } say(t.name, t.line, t.book) }
  else if (t) { const u = show(t.id, {}); u.dz = .1; u.hop = 620; u.land = 1; say(t.name, t.line ?? 'Drag it to another shelf.') }
  else if (p) {
    const k = KINDS[p.kind], line = describe(p, b) + '. ' + (k.t ?? '') + (k.d ? ' Draft.' : '')
    if (o.door != null || /^(drawers1|crate|cabdrop|cabflap)$/.test(p.kind)) { const n = o.door ?? 0, before = save(); p.open[n] = p.open[n] ? 0 : 1; if (/^cab(slide|glass)$/.test(p.kind) && p.open[n]) p.open[1 - n] = 0; for (let i = 0; i <= n; i++) p.open[i] ??= 0; remember(before); keep(); tock(1); say(k.n, line) }
    else if (p.kind == 'twoway') {
      const before = save(); take(b.parts, p); p.turned = p.turned ? 0 : 1; const c = cellsOf(partBits(p, b.w)), ok = fits(p, b, p.j, bodies(), c), j = ok ? p.j : nearest(slots(p, b, bodies()), p.j); b.parts.push(p)
      if (j != null && Math.abs(j - p.j) <= 6) { p.j = j; remember(before); keep(); say(k.n, p.turned ? 'Ends up. ' + line : line) } else { p.turned = p.turned ? 0 : 1; nudge(p); say(k.n, 'No room to turn it over here.') }
    } else { nudge(p); say(k.n, line) }
  } else if (o.h) { say(o.h.name, 'Drag it along the rail.'); show(o.h.id, {}).vx = 900 }
  else if (o.b) say(`${CM(o.b.w)} cm bay`, `${CM(o.b.h)} cm uprights. Drag to move it with everything on it.`)
  else if (o.r) say('Level rail', 'Drag to move it.')
  wake()
}
const nudge = p => { const v = live.get(p.id); if (!v || calm) return; v.vy = -620; v.land = 1 }
function undo() { const s = past.pop(); if (!s) return; set(JSON.parse(s)); $('undo').disabled = !past.length; keep(); rest(); tock(.8) }
/* change to another design; what is in both keeps moving from where it is */
function set(d, fresh) {
  const ids = new Set; uid = Math.max(uid, ...JSON.stringify(d).match(/"id":\d+/g)?.map(s => +s.slice(5)) ?? [0]) + 1
  design = d; for (const b of d.bays) { ids.add(b.id); for (const p of b.parts) { ids.add(p.id); for (const t of p.things) ids.add(t.id) } } for (const r of d.rails) { ids.add(r.id); for (const h of r.hooks) ids.add(h.id) }
  for (const k of [...live.keys()]) if (fresh || !ids.has(k)) live.delete(k)
  for (const b of d.bays) for (const p of b.parts) if (live.has(p.id)) live.get(p.id).land = 1
  if (fresh && !calm) { let n = 0; for (const b of d.bays) show(b.id, { x: b.x, y: 0, z: b.z }).wait = .05 + n++ * .07
    const all = d.bays.flatMap(b => b.parts.map(p => [p, b])).sort((a, b) => a[1].x - b[1].x || a[0].j - b[0].j); n = 0
    for (const [p, b] of all) { const v = show(p.id, { x: b.x, y: -520, z: b.z + p.j * P + 60 }); v.wait = .35 + n * .07; p.things.forEach((t, i) => { const u = show(t.id, {}); u.dz = 90; u.wait = .62 + n * .07 + i * .05; u.land = i == 0 ? 1 : 0 }); n++ }
    for (const r of d.rails) { show(r.id, { x: r.x, y: 0, z: r.z }).wait = .2; r.hooks.forEach((h, i) => { show(h.id, { x: r.x + h.x, y: -300, z: r.z }).wait = .5 + i * .08 }) } }
  falling = []; drag = null; wake()
}

/* ---------- words ---------- */
function say(n, l, book) { const c = $('cover'); c.hidden = !(book && fill?.[5]); if (!c.hidden) fill[5](c, book, innerWidth < 700 ? 96 : 132); $('name').textContent = n; $('line').textContent = l; clearTimeout(say.t); say.t = setTimeout(rest, 5200) }
/* the ways to start stand in the middle for as long as nothing hangs. aside is the wall that Carry on brings back */
let aside = null
const filled = () => design.bays.length + design.rails.length > 0
function ways() { const on = filled(); $('empty').hidden = on; $('again').hidden = !aside; $('over').disabled = !on && !photo; $('guide').hidden = !on }
/* with nothing in hand: how big it is */
function rest() {
  if (drag) return; clearTimeout(say.t); $('cover').hidden = true; const B = design.bays, n = B.length, parts = B.reduce((a, b) => a + b.parts.length, 0); ways()
  if (!n) { $('name').textContent = design.rails.length ? 'Level rail' : ''; $('line').textContent = ''; return }
  const a = Math.min(...B.map(b => spanOf(b)[0])), b = Math.max(...B.map(b => spanOf(b)[1])), w = Math.round((b - a) / 10)
  $('name').textContent = `${w} cm wide`; $('line').textContent = `${n} ${n == 1 ? 'bay' : 'bays'}, ${parts} ${parts == 1 ? 'part' : 'parts'}`
}
/* the height of what is in hand, beside it */
function tag() { const e = $('tag'), d = drag; if (!d?.to || d.type != 'part') return void (e.hidden = true); const l = live.get(d.o.id), b = d.to.b, p = toScreen([l.x + b.w * 12.7 + 10, 0, l.z + UP + 20]); e.hidden = false; e.textContent = describe(d.o, b).replace(' from the floor', ''); e.style.transform = `translate(${Math.min(p[0], W - 70)}px,${p[1]}px) translateY(-50%)` }

/* ---------- small pictures for the tray and the start page ---------- */
function picture(canvas, list, w, h, yaw = .62, pitch = .42) {
  const V = K.view(yaw, pitch), lo = [1e9, 1e9], hi = [-1e9, -1e9]
  for (const i of list) { if (/screw/.test(i.m)) continue; const s = D.shapes[i.m]; for (let q = 0; q < 8; q++) { let c = [0, 1, 2].map(a => (q >> a & 1 ? s.hi : s.lo)[a]); if (i.R) c = app(i.R, c); c = c.map((v, a) => v + i.p[a]); if (i.g) { if (i.g.q) c = app(i.g.q, c); c = c.map((v, a) => v + i.g.o[a]) } const r = app(V, c); for (const a of [0, 1]) { lo[a] = Math.min(lo[a], r[a]); hi[a] = Math.max(hi[a], r[a]) } } }
  const k = Math.min(w * .9 / (hi[0] - lo[0]), h * .88 / (hi[1] - lo[1])), m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], c = [0, 1, 2].map(a => V[a] * m[0] + V[3 + a] * m[1]), hot = K.hot; K.hot = null; opt.clear = true
  S.draw(list, { c, k, yaw, pitch, shade: .13 }, 10.5, [w, h]); K.hot = hot
  const g = $('live'); canvas.width = g.width; canvas.height = g.height; canvas.getContext('2d').drawImage(g, 0, 0)
}
const still = { rx: 0, rz: 0, grow: 1, turn: 0, dx: 0, x: 0, y: 0, z: 0 }
function itemsOf(k) {
  const out = []; if (typeof k == 'string') { const w = widths(k).includes(24) ? 24 : widths(k)[0]; partItems({ id: -1, kind: k, side: 0, things: [], open: [], fixed: fixedFor(k, w) }, w, out, { ...still, open: k == 'crate' ? [.8] : /^drawers/.test(k) ? [0, 0, 0].map((_, i) => i == +k.at(-1) - 1 ? .8 : 0) : /^cab/.test(k) ? [k == 'cabdoors' ? 0 : .8, k == 'cabdoors' ? .8 : 0] : [] }) }
  else if (k[0] == 'thing' || k[0] == 'hook') for (const b of (k[0] == 'thing' ? library : hookLibrary)[k[1]].bits) out.push({ m: b[0], p: [b[1], b[2], b[3]], R: b[4], dark: b[5], thing: 1 })
  else if (k[0] == 'rail') out.push(...K.level(0, 0)); else for (const s of [-1, 1]) out.push(...K.upright(s * HW(k[1]), 0, 0, k[2]))
  if (typeof k == 'string' || k[0] == 'thing' || k[0] == 'hook') for (const i of out) i.part = 0
  return out
}
const labelOf = k => typeof k == 'string' ? KINDS[k].n : k[0] == 'thing' ? library[k[1]].book ? library[k[1]].name.split(/: |; /)[0] : library[k[1]].name : k[0] == 'hook' ? hookLibrary[k[1]].name : k[0] == 'rail' ? 'Level rail' : `${CM(k[1])} cm bay${k[2] == 48 ? '' : `, ${CM(k[2])} cm tall`}`
/* drawn a few at a time so nothing stutters; what was asked for last comes first */
let queue = [], drawing = false
function pictures(list) {
  queue.unshift(...list); if (drawing || !queue.length || !S) return; drawing = true
  const go = () => {
    if (!opened) return void (drawing = false); if (drag) return void setTimeout(go, 200)
    const t = performance.now(); while (queue.length && performance.now() - t < 14) { const [c, f, w, h, a, b] = queue.shift(); picture(c, f(), w, h, a, b) }
    if (cam && $('start').hidden) paint(); if (queue.length) requestAnimationFrame(go); else drawing = false
  }; go()
}
const shots = new Map
/* ---------- the parts and order guide (order.js, order.json): what a design takes, and where to get it. Loads when first asked for ---------- */
let guiding = null
const piece = (key, w) => {
  if (key == 'stack' || key == 'aligner') return [{ m: key == 'stack' ? 'key' : key, p: [0, 0, 0] }]; if (key == 'level') return K.level(0, 0); if (/^up\d/.test(key)) return K.upright(0, 0, 0, +key.slice(2)); if (/^dup\d/.test(key)) return K.upright(0, 0, 0, +key.slice(3), 'd')
  if (key.startsWith('hook:')) { const m = key.slice(5), l = RAIL_LIGHTS.find(l => l[1] == m); return (l ? l[2].filter(b => !/hook|photo/.test(b[0])) : [[m, 0, -C, RZ]]).map(b => ({ m: b[0], p: [b[1], b[2], b[3]] })) }
  const out = [], made = /^(drawers|crate|cab|deskends)/.test(key) || LAMPS[key]; partItems({ id: -1, kind: key, side: 0, things: [], open: [], fixed: made ? fixedFor(key, w) : [] }, w, out, { ...still, open: [] }); return out
}
const nameOfPiece = key => KINDS[key]?.n ?? ({ stack: 'Joining key', aligner: 'Aligner', level: 'Level rail', 'hook:pichook': 'Picture hook' })[key] ?? (/^up\d/.test(key) ? `Upright, ${CM(key.slice(2))} cm` : /^dup\d/.test(key) ? `Double upright, ${CM(key.slice(3))} cm` : hookLibrary.find(h => h.bits[0][0] == key.slice(5))?.name ?? 'Hook')
/* on paper it is always the day's drawing, whatever the wall is drawn in */
const plainly = (c, f, w, h, a, b) => pictures([[c, () => { const l = K.look; K.look = 'day'; queueMicrotask(() => K.look = l); return f() }, w, h, a, b]])
const summary = () => { const B = design.bays; if (!B.length) return null; const a = Math.min(...B.map(b => spanOf(b)[0])), z = Math.max(...B.map(b => spanOf(b)[1])); return { w: Math.round((z - a) / 10), n: B.length, parts: B.reduce((s, b) => s + b.parts.length, 0) } }
async function shopList() {
  const b = $('guide'); if (b.disabled) return; b.disabled = true
  try {
    await (guiding ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'order.js'; s.onload = ok; s.onerror = () => { guiding = null; no(Error('order.js')) }; document.head.append(s) }))
    if (!opened) return; rest(); await Order.list({ design, names: nameOfPiece, summary: summary(), back: () => { wake(); b.focus({ preventScroll: true }) } })
  } catch (e) { console.error(e); say('The list could not load', 'Try again in a moment.') } finally { b.disabled = false }
}
async function guide() {
  const b = $('guide'); if (b.disabled) return; b.disabled = true
  try {
    await (guiding ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'order.js'; s.onload = ok; s.onerror = () => { guiding = null; no(Error('order.js')) }; document.head.append(s) }))
    if (!opened) return; rest(); await Order.open({ design, names: nameOfPiece, size: `${$('name').textContent}. ${$('line').textContent}.`, draw: (c, k, w, x, y) => plainly(c, () => piece(k, w), x, y), wall: (c, x, y) => plainly(c, () => pictureOf(design), x, y, .5, .3), drawn: () => !queue.length && !drawing, back: () => { wake(); b.focus({ preventScroll: true }) } })
  } catch (e) { console.error(e); say('The guide could not load', 'Try again in a moment.') } finally { b.disabled = false }
}
/* a book's tile is its cover */
function front(c, book) { const t = document.createElement('canvas'), h = 70, w = Math.min(96, h / Math.max(.7, book.shape || 1.4)), d = Math.min(3, devicePixelRatio || 1); fill[5](t, book, 150, 2); c.width = 104 * d; c.height = 76 * d; const g = c.getContext('2d'), W = w * d, H = W * t.height / t.width; g.imageSmoothingQuality = 'high'; g.drawImage(t, (c.width - W) / 2, c.height - H, W, H); g.strokeStyle = '#0003'; g.strokeRect((c.width - W) / 2, c.height - H, W, H - .5) }
function tray(n) {
  tab = n; $('tabs').innerHTML = TABS.map((t, i) => `<button type="button" role="tab" aria-selected="${i == n}" data-n="${i}">${t[0]}</button>`).join(''); const todo = []
  $('tiles').replaceChildren(...TABS[n][1].map(k => { const b = document.createElement('button'), key = JSON.stringify(k); b.type = 'button'; b.k = k; let c = shots.get(key); if (!c) { c = document.createElement('canvas'); shots.set(key, c); const t = k[0] == 'thing' && library[k[1]].book; if (t && fill[5]) front(c, t); else todo.push([c, () => itemsOf(k), 104, 76]) } const s = document.createElement('span'); s.textContent = labelOf(k); b.append(c, s); if (KINDS[k]?.d) { const e = document.createElement('small'); e.textContent = ' draft'; s.append(e) } return b })); $('tiles').scrollLeft = 0; pictures(todo)
}
/* an empty wall. What hung there is set aside, photo and all, until something else is chosen */
function fresh() {
  if (filled()) { dropAside(); aside = { d: design, photo, past, eye }; photo = null }
  clearPhoto(); onto({ bays: [], rails: [] }, [], undefined, 0)
}
function resume() { const a = aside; if (!a) return; aside = null; clearPhoto(); if (a.photo) showPhoto(a.photo); onto(a.d, a.past, a.eye, tab); keep() }
function dropAside() { if (aside?.photo) URL.revokeObjectURL(aside.photo.url); aside = null }
function saved() { try { const d = JSON.parse(localStorage.getItem('groma-design')); return d?.bays?.length || d?.rails?.length ? d : null } catch { return null } }
/* on opening: the wall from last time is only offered */
function first() { if (!filled() && !aside) try { const d = saved(); if (d) { refit(sane(d)); if (d.bays.length + d.rails.length) aside = { d, photo: null, past: [] } } } catch { } fresh() }
let layoutsDone = 0
function layouts() {
  $('start').hidden = false; $('builder').classList.add('choosing'); $('back').focus({ preventScroll: true })
  if (layoutsDone) return; layoutsDone = 1; const todo = []
  $('layouts').replaceChildren(...LAYOUTS.map(([n]) => { const b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span'); b.type = 'button'; s.textContent = n; b.append(c, s); b.onclick = () => { begin_(layoutFrom(n)); $('live').focus({ preventScroll: true }) }; todo.push([c, () => pictureOf(layoutFrom(n)), 236, 176, .5, .3]); return b })); pictures(todo)
}
function pictureOf(d) { const keepD = design, keepL = live, keepI = items, keepO = owner, keepP = photo, keepG = drag; design = d; live = new Map; drag = null; photo = 1; const f = falling; falling = []; for (const b of d.bays) { show(b.id, { x: b.x, y: 0, z: b.z }).grow = 1; for (const p of b.parts) { const v = show(p.id, placeOf(p, b)); v.grow = 1; v.open = p.open.slice(); for (const t of p.things) show(t.id, {}).grow = 1 } } for (const r of d.rails) { show(r.id, { x: r.x, y: 0, z: r.z }).grow = 1; for (const h of r.hooks) show(h.id, { x: r.x + h.x, y: 0, z: r.z }).grow = 1 } build(); const out = items; design = keepD; live = keepL; items = keepI; owner = keepO; photo = keepP; drag = keepG; falling = f; return out }
const shut = () => { $('start').hidden = true; $('builder').classList.remove('choosing'); wake() }, back = () => { shut(); $('pick').focus({ preventScroll: true }) }
function begin_(d, isPhoto) { dropAside(); if (!isPhoto) clearPhoto(); onto(structuredClone(d), [], undefined, tab); keep() }
function onto(d, steps, look = { yaw: .5, pitch: .24, zoom: 1, px: 0, pz: 0 }, n) { past = steps; $('undo').disabled = !past.length; eye = look; cam = null; shut(); size(); set(d, true); tray(n); rest() }

/* ---------- a photo of your own wall ---------- */
function clearPhoto() { if (photo?.url) URL.revokeObjectURL(photo.url); photo = null; $('photo').removeAttribute('src'); $('builder').classList.remove('has-photo') }
function showPhoto(p) { photo = p; $('photo').src = p.url; $('builder').classList.add('has-photo') }
function fitPhoto() { if (!photo) return; const a = photo.w / photo.h, shown = a > W / H ? H * a : W; photo.k = shown / (photo.feet * 304.8); $('feet').value = photo.feet; $('feetout').textContent = `${Math.round(photo.feet * 30.48)} cm` }
function usePhoto(file) {
  if (!file) return; const url = URL.createObjectURL(file), m = new Image
  m.onload = () => { const d = filled() ? design : aside?.d ?? photoStart(); clearPhoto(); showPhoto({ url, w: m.naturalWidth, h: m.naturalHeight, feet: 12, x: 0, y: 0, k: .3 }); begin_(d, true); const s = design.bays.map(spanOf), wide = s.length ? Math.max(...s.map(q => q[1])) - Math.min(...s.map(q => q[0])) : 1300, a = photo.w / photo.h, part = Math.min(1, W / H / a); photo.feet = clamp(Math.ceil(wide / 304.8 / part / .82), 12, 30); photo.off = s.length ? (Math.max(...s.map(q => q[1])) + Math.min(...s.map(q => q[0]))) / 2 : 0; fitPhoto(); photo.x = -photo.off * photo.k; say('Your wall', 'Drag the wall to move the shelves. Your photo stays on this device.') }
  m.onerror = () => { URL.revokeObjectURL(url); say('That photo could not be opened', 'Try a JPEG or PNG.') }; m.src = url
}
const photoStart = () => { const d = layoutFrom('Two-way shelf'); return d }

/* ---------- hands ---------- */
const spots = new Map; let pinch = null, down = null
const at = e => { const b = $('live').getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
const objectOf = o => o.t ? ['thing', o.t] : o.p ? ['part', o.p] : o.h ? ['hook', o.h] : o.b ? ['bay', o.b] : ['rail', o.r]
function press(e) {
  if (e.button > 0 || e.ctrlKey && e.pointerType == 'mouse') return; $('builder').classList.remove('keys'); wakeSound(); const c = $('live'); c.focus({ preventScroll: true }); spots.set(e.pointerId, at(e)); try { c.setPointerCapture(e.pointerId) } catch { }
  if (spots.size == 2) { if (drag && drag.type != 'look') return; const [a, b] = [...spots.values()]; drag = null; down = null; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom: eye.zoom, feet: photo?.feet, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return }
  const [x, y] = at(e); down = { x, y, id: e.pointerId, o: pick(x, y), yaw: eye.yaw, pitch: eye.pitch, px: photo?.x, py: photo?.y }; hover = down.o; wake()
}
function slide(e) {
  const [x, y] = at(e); if (spots.has(e.pointerId)) spots.set(e.pointerId, [x, y])
  if (pinch && spots.size == 2) { const [a, b] = [...spots.values()], r = Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; if (photo) { photo.feet = clamp(Math.round(pinch.feet / r * 4) / 4, 4, 30); fitPhoto() } else eye.zoom = clamp(pinch.zoom * r, .5, 4); return wake() }
  if (down && e.pointerType == 'mouse' && !(e.buttons & 1)) letGo()   // the button came up where the page couldn't see it
  if (!down) { if (e.pointerType == 'mouse' && !drag) { if (!over) requestAnimationFrame(point); over = [x, y] } return }
  if (e.pointerId != down.id) return
  if (!drag && Math.hypot(x - down.x, y - down.y) > (e.pointerType == 'mouse' ? 5 : 9)) { if (down.o) { const [t, o] = objectOf(down.o); begin(t, o, down.x, down.y); if (t == 'part') o.keep = 1 } else drag = { type: 'look' } }
  if (!drag) return
  if (drag.type == 'look') { if (photo) { photo.x = down.px + x - down.x; photo.y = down.py + y - down.y } else { eye.yaw = clamp(down.yaw - (x - down.x) * .004, -1.05, 1.05); eye.pitch = clamp(down.pitch + (y - down.y) * .003, 0, .8) } wake() } else { drag.p = [x, y]; if (!drag.busy) { drag.busy = 1; requestAnimationFrame(() => { if (drag?.p) { drag.busy = 0; move(...drag.p) } }) } }
}
/* what the mouse is on, looked up once a frame however often it reports. The cursor is a hand everywhere on the wall, since empty wall turns the view: a cursor that changes at every edge flickers */
let over = null
function point() {
  const q = over; over = null; if (!q || !opened || down || drag || !cam) return
  const o = pick(...q), same = (a, b) => a == b || a && b && ['p', 't', 'b', 'r', 'h', 'door'].every(k => a[k] == b[k]); if (!same(o, hover)) { hover = o; wake() }
}
/* a press whose end never arrived: another window came to the front, or a menu opened */
function letGo() {
  spots.clear(); pinch = null; down = null; over = null; hover = null
  if (drag?.type == 'look') drag = null; else if (drag) drop(); wake()
}
function release(e) {
  spots.delete(e.pointerId); if (pinch) { if (!spots.size) pinch = null; down = null; return }
  if (!down || e.pointerId != down.id) return; const o = down.o; down = null
  if (!drag) { if (e.type == 'pointerup') tap(o); if (e.pointerType != 'mouse') hover = null; return wake() }
  if (drag.type == 'look') { drag = null; return wake() }
  if (e.type == 'pointercancel') { const s = drag.before; drag = null; $('builder').classList.remove('holding', 'bin'); document.body.classList.remove('b-hold'); set(JSON.parse(s)); return rest() }
  if (drag.p) move(...at(e)); drop(); hover = null
}
/* from the tray: up and out picks a part up, along it scrolls, and a tap hangs it */
function trayPress(e) {
  const b = e.target.closest('button'); if (!b || e.button > 0) return; wakeSound(); const x = e.clientX, y = e.clientY, touch = e.pointerType != 'mouse'; let on = false, last_ = [x, y]
  const mv = q => { if (q.pointerId != e.pointerId) return; if (!touch && !(q.buttons & 1)) return up(q); last_ = [q.clientX, q.clientY]; const dx = q.clientX - x, dy = q.clientY - y; if (!on) { if (Math.hypot(dx, dy) < 7) return; if (touch && Math.abs(dx) > Math.abs(dy) * 1.2) return; on = true; b.skip = 1; const [t, o] = make(b.k); begin(t, o, ...at(q), true); drag.at = null } drag.p = at(q); if (!drag.busy) { drag.busy = 1; requestAnimationFrame(() => { if (drag?.p) { drag.busy = 0; move(...drag.p) } }) } q.preventDefault() }
  const up = q => { if (q.pointerId != e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('blur', lost); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (on && drag) { move(...at(q)); drop() } setTimeout(() => b.skip = 0, 50) }
  const lost = () => up({ pointerId: e.pointerId, clientX: last_[0], clientY: last_[1] }); addEventListener('blur', lost); addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up)
}
function keys(e) {
  if (window.Order?.on) { if (e.key == 'Escape') Order.close(); return }
  if (opened) $('builder').classList.add('keys')
  if (!opened || !$('start').hidden) { if (opened && e.key == 'Escape') back(); return }
  if ((e.metaKey || e.ctrlKey) && e.key == 'z') { e.preventDefault(); return undo() }
  if (e.key == 'Escape') { if (drag) { const s = drag.before; drag = null; down = null; spots.clear(); if (s) set(JSON.parse(s)); document.body.classList.remove('b-hold'); $('builder').classList.remove('holding', 'bin'); return rest() } return Builder.close() }
  if (document.activeElement != $('live')) return
  const all = design.bays.flatMap(b => b.parts.slice().sort((a, c) => c.j - a.j).map(p => ({ p }))), n = all.findIndex(o => o.p == picked?.p), p = picked?.p, b = p && bayOf(p)
  if (/^Arrow(Left|Right)$/.test(e.key) && all.length) { picked = hover = all[(n + (e.key == 'ArrowRight' ? 1 : all.length - 1) + (n < 0 ? 1 : 0)) % all.length]; say(KINDS[picked.p.kind].n, describe(picked.p, bayOf(picked.p)) + '.') }
  else if (/^Arrow(Up|Down)$/.test(e.key) && b) { const before = save(), L = slots(p, b, bodies(new Set([p.id]))).filter(j => e.key == 'ArrowUp' ? j > p.j : j < p.j); if (L.length) { p.j = nearest(L, p.j); remember(before); keep(); tick(); say(KINDS[p.kind].n, describe(p, b) + '.') } }
  else if (e.key == 'Enter' && picked) tap(picked)
  else if (/^(Delete|Backspace)$/.test(e.key) && picked) { const before = save(), o = picked; build(); const L = items.filter(i => { const q = owner.get(i); return q && (o.t ? q.t == o.t : o.p ? q.p == o.p : o.h ? q.h == o.h : o.b ? q.b == o.b || o.b.parts.includes(q.p) : q.r == o.r) }); fall(L); if (o.t) for (const b of design.bays) for (const p of b.parts) take(p.things, o.t); else if (o.p) take(bayOf(o.p).parts, o.p); else if (o.h) for (const r of design.rails) take(r.hooks, o.h); else if (o.b) take(design.bays, o.b); else take(design.rails, o.r); picked = hover = null; remember(before); keep(); rest() }
  else return
  e.preventDefault(); wake()
}
function size() { const b = $('live').parentNode; W = b.clientWidth; H = b.clientHeight; fitPhoto(); if (opened && S) wake() }

/* ---------- open and close ---------- */
let was = null, ready = null
function floorShape() {   // black planks, 46 cm wide, laid along the wall
  const v = [], ix = []; let r = 11; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647
  for (let n = 0; n < 18; n++) for (let x = -9000 - rnd() * 3000; x < 9000;) { const e = x + 3000 + rnd() * 2000, a = v.length / 3, y0 = -n * 457.2, y1 = y0 - 454; for (let q = 0; q < 8; q++) v.push(q & 1 ? e - 3 : x, q & 2 ? y0 : y1, q & 4 ? 0 : -18); for (const i of [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5]) ix.push(a + i); x = e }
  return { c: .9, lo: [-12000, -8230, -18], hi: [14000, 0, 0], v: Float32Array.from(v), ix, l: '' }
}
async function start() {
  /* the ways to start show before the wall has loaded, so a press waits for it */
  const soon = f => e => ready.then(() => opened && f(e), () => { })
  $('pick').onclick = soon(layouts); $('again').onclick = soon(resume); $('file').onchange = soon(e => { usePhoto(e.target.files[0]); e.target.value = '' })
  fill = await Promise.resolve(fill).catch(e => { console.error(e); return null }); S = await Wall($('live'), opt); D = S.D; for (const m in fill?.[3]) D.shapes[m] ??= fill[3][m]; D.shapes.b_floor ??= floorShape(); learn()
  const c = $('live'); c.addEventListener('pointerdown', press); c.addEventListener('pointermove', slide); c.addEventListener('pointerup', release); c.addEventListener('pointercancel', release); c.addEventListener('pointerleave', () => { over = null; if (!down && hover) { hover = null; wake() } }); addEventListener('blur', () => { if (opened && down) letGo() })
  c.addEventListener('wheel', e => { e.preventDefault(); if (photo) { photo.feet = clamp(photo.feet * Math.exp(e.deltaY * .0008), 4, 30); photo.feet = Math.round(photo.feet * 4) / 4; fitPhoto() } else eye.zoom = clamp(eye.zoom * Math.exp(-e.deltaY * .0012), .5, 4); wake() }, { passive: false })
  $('tiles').addEventListener('pointerdown', trayPress); $('tiles').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.skip) place(b.k) }); $('tiles').addEventListener('dragstart', e => e.preventDefault())
  $('tiles').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('tiles').scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false })
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tray(+b.dataset.n); $('tabs').children[tab].scrollIntoView({ inline: 'center', block: 'nearest' }) } }
  $('undo').onclick = undo; $('over').onclick = fresh; $('shut').onclick = () => Builder.close(); $('back').onclick = back; $('guide').onclick = shopList
  $('feet').oninput = e => { photo.feet = +e.target.value; fitPhoto(); wake() }
  $('night').onclick = () => { nightly(!dark); wake() }
  const hush = q => { quiet = q; $('sound').setAttribute('aria-pressed', !q); $('sound').title = $('sound').ariaLabel = q ? 'Sound is off' : 'Sound is on' }; hush(quiet); addEventListener('groma-quiet', e => hush(e.detail))
  $('sound').onclick = () => { const q = !quiet; try { localStorage.setItem('groma-quiet', q ? '1' : '0') } catch { } dispatchEvent(new CustomEvent('groma-quiet', { detail: q })); wakeSound() }
  new ResizeObserver(size).observe(c.parentNode); addEventListener('keydown', keys)
  $('builder').addEventListener('drop', e => { e.preventDefault(); usePhoto([...e.dataTransfer.files].find(f => /^image\//.test(f.type))) }); $('builder').addEventListener('dragover', e => e.preventDefault())
}
function nightly(on) { dark = on; $('night').setAttribute('aria-pressed', on); $('builder').classList.toggle('night', on); $('night').title = $('night').ariaLabel = on ? 'Make it day' : 'Make it night' }
window.Builder = {
  async open(o = {}) {
    if (opened) return; opened = true; was = { look: K.look, hot: K.hot, focus: document.activeElement }; onclose = o.onclose; hour = o.hour ?? 10.5; if (hour >= 20 || hour < 6) { hour = 10.5; nightly(true); night = 1 } else { nightly(false); night = 0 }   /* opened at night: the moon is already on, and pressing it makes it day */
    K.look = STYLES.includes(o.look) ? o.look : 'day'
    $('builder').hidden = false; document.documentElement.classList.add('b-open')
    pictures([]); if (!S && !o.layout) { $('empty').hidden = false; $('again').hidden = !saved() }
    try { await (ready ??= start()) } catch (e) { console.error(e); $('ways').hidden = true; $('hint').hidden = true; $('note').textContent = 'The builder could not start in this browser.'; return }
    if (!opened) return
    size(); o.layout && LAYOUTS.some(l => l[0] == o.layout) ? begin_(layoutFrom(o.layout)) : first()
  },
  close() { if (!opened) return; window.Order?.close(); opened = false; $('builder').hidden = true; document.documentElement.classList.remove('b-open'); K.look = was.look; K.hot = was.hot; was.focus?.focus?.(); onclose?.() },
  layouts: LAYOUTS.map(l => l[0]),
  /* for tests */
  /* real things for the tray: hero.json (or objects-fill.json), what is known of each by key, MOVES, shapes the page's shapes.json lacks, and for the Books tab books.json and cover() from books.js. All in a list, or the promise of one. Call it before the first open */
  fill(list) { fill = list },
  _: { fixedFor, get design() { return design }, get cam() { return cam }, get items() { return items }, ownerOf: i => owner.get(i), get busy() { return running }, get drag() { return drag }, toScreen, bodies, fits, slots, cellsOf, partBits, layoutFrom, meet, bayOf, set, usable, KINDS, usePhoto, rect, apart, wayOut, going, tap, step, build, get real() { return REAL.map(t => t.name) }, get hooks() { return hookLibrary }, onRail, refit },
}
}
