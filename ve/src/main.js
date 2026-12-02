import '../../src/style.css'
import './paint.css'
import { SHAPES, iconSvg } from './shapes.js'
import { LESSONS } from './lessons.js'
import { checkExercise } from './checker.js'
import { loadSubmitConfig, saveSubmitConfig, studentLink, getStudent, submit } from '../../src/submit.js'
import { userKey, examFromUrl, examLink, examState, markExamSubmitted } from '../../src/session.js'
import { initSession, askName, renderUserChip, lockScreen, startCountdown } from '../../src/session-ui.js'
import { examLessons, pointsByKey } from '../../src/exams/ktck1-tin5.js'
const PT_ID = new URLSearchParams(location.search).get('pt')
const PT_LESSON = PT_ID ? examLessons().find((l) => l.id === PT_ID) : null
let savedName = null

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const storage = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } },
  del(k) { try { localStorage.removeItem(k) } catch { /* bỏ qua */ } },
}
// 20 màu chuẩn của Paint
const PALETTE = [
  ['#000000', 'Đen'], ['#7f7f7f', 'Xám đậm'], ['#880015', 'Đỏ đậm'], ['#ed1c24', 'Đỏ'], ['#ff7f27', 'Cam'], ['#fff200', 'Vàng'], ['#22b14c', 'Xanh lá'], ['#00a2e8', 'Xanh ngọc'], ['#3f48cc', 'Xanh chàm'], ['#a349a4', 'Tím'],
  ['#ffffff', 'Trắng'], ['#c3c3c3', 'Xám nhạt'], ['#b97a57', 'Nâu'], ['#ffaec9', 'Hồng'], ['#ffc90e', 'Vàng cam'], ['#efe4b0', 'Vàng nhạt'], ['#b5e61d', 'Xanh nõn chuối'], ['#99d9ea', 'Xanh da trời nhạt'], ['#7092be', 'Xanh xám'], ['#c8bfe7', 'Tím nhạt'],
]
const SIZES = [1, 3, 5, 8]
const DEF_W = 960
const DEF_H = 600
const FONTS = ['Arial', 'Times New Roman', 'Tahoma', 'Verdana', 'Comic Sans MS', 'Georgia', 'Calibri']
const TSIZES = [8, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72]

// ================= Trạng thái =================
const cv = $('#cv')
const ctx = cv.getContext('2d', { willReadFrequently: true })
const ov = $('#ov')
const octx = ov.getContext('2d')
const wrap = $('#wrap')
const stage = $('#stage')
let zoom = 1
let tool = 'pencil'
let brushType = 'round'
let shapeKey = null // hình đang chọn trong nhóm Hình dạng (hoặc 'line' / 'curve')
let outlineMode = 'solid'
let fillMode = 'none'
let c1 = '#000000'
let c2 = '#ffffff'
let slot = 1
let sizeIdx = 1
let log = [] // các thao tác đã làm — dùng để chấm bài
let pending = null // hình / đường thẳng vừa vẽ, còn chỉnh được
let sel = null // vùng chọn { x, y, w, h, img?, iw, ih }
let textBox = null // { x, y, w, h }
let undoStack = []
let redoStack = []
let currentLesson = null
const W = () => cv.width
const H = () => cv.height
window.paint = { log: () => log, canvas: cv }

// ================= Khổ tranh, thu phóng =================
function setCanvasSize(w, h, fill = true) {
  w = Math.max(1, Math.min(4000, Math.round(w)))
  h = Math.max(1, Math.min(4000, Math.round(h)))
  const old = document.createElement('canvas')
  old.width = cv.width
  old.height = cv.height
  old.getContext('2d').drawImage(cv, 0, 0)
  cv.width = ov.width = w
  cv.height = ov.height = h
  if (fill) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(old, 0, 0)
  }
  applyZoom()
}
function applyZoom() {
  const w = W() * zoom
  const h = H() * zoom
  for (const el of [cv, ov]) {
    el.style.width = `${w}px`
    el.style.height = `${h}px`
  }
  wrap.style.width = `${w}px`
  wrap.style.height = `${h}px`
  wrap.classList.toggle('pixelated', zoom >= 2)
  $('#zoomRange').value = Math.round(zoom * 100)
  $('#zoomVal').textContent = `${Math.round(zoom * 100)}%`
  $('#gridOv').style.backgroundSize = `${Math.max(4, zoom * (zoom >= 4 ? 1 : 10))}px ${Math.max(4, zoom * (zoom >= 4 ? 1 : 10))}px`
  $('#sizeInfo').textContent = `${W()} × ${H()} điểm ảnh`
  placeTextBox()
  drawOverlay()
}
function setZoom(z, keepCenter = true) {
  const old = zoom
  zoom = Math.max(0.12, Math.min(8, z))
  if (keepCenter && old !== zoom) {
    const cx = (stage.scrollLeft + stage.clientWidth / 2) / old
    const cy = (stage.scrollTop + stage.clientHeight / 2) / old
    applyZoom()
    stage.scrollLeft = cx * zoom - stage.clientWidth / 2
    stage.scrollTop = cy * zoom - stage.clientHeight / 2
  } else applyZoom()
}
// tự vừa màn hình cho tới khi em tự phóng to / thu nhỏ (khung đang ẩn thì chờ hiện ra mới tính)
let autoFit = true
function zoomFit() {
  autoFit = true
  if (!stage.clientWidth || !stage.clientHeight) return
  const z = Math.min((stage.clientWidth - 60) / W(), (stage.clientHeight - 60) / H(), 1)
  setZoom(z, false)
}
new ResizeObserver(() => { if (autoFit && stage.clientWidth) zoomFit() }).observe(stage)
$('#zoomRange').addEventListener('input', (e) => { autoFit = false; setZoom(+e.target.value / 100) })
const pt = (e) => {
  const r = cv.getBoundingClientRect()
  return { x: ((e.clientX - r.left) * W()) / r.width, y: ((e.clientY - r.top) * H()) / r.height }
}

// ================= Hoàn tác =================
function snapshot() {
  undoStack.push({ img: ctx.getImageData(0, 0, W(), H()), logLen: log.length })
  if (undoStack.length > 20) undoStack.shift()
  redoStack = []
  updateUndoButtons()
}
function restore(st) {
  if (cv.width !== st.img.width || cv.height !== st.img.height) {
    cv.width = ov.width = st.img.width
    cv.height = ov.height = st.img.height
    applyZoom()
  }
  ctx.putImageData(st.img, 0, 0)
  log.length = Math.min(log.length, st.logLen)
}
function undo() {
  if (pending || textBox) { pending = null; cancelText(); drawOverlay(); return }
  if (sel?.img) { dropSel(); }
  sel = null
  if (!undoStack.length) return drawOverlay()
  redoStack.push({ img: ctx.getImageData(0, 0, W(), H()), logLen: log.length, log: log.slice() })
  restore(undoStack.pop())
  drawOverlay()
  updateUndoButtons()
  scheduleSave()
}
function redo() {
  if (!redoStack.length) return
  finalize()
  undoStack.push({ img: ctx.getImageData(0, 0, W(), H()), logLen: log.length })
  const st = redoStack.pop()
  restore(st)
  if (st.log) log = st.log.slice()
  drawOverlay()
  updateUndoButtons()
  scheduleSave()
}
function updateUndoButtons() {
  $('[data-act="undo"]').disabled = !undoStack.length && !pending && !textBox
  $('[data-act="redo"]').disabled = !redoStack.length
}

// ================= Màu, cỡ =================
function setSlotColor(n, c) {
  if (n === 1) c1 = c
  else c2 = c
  $('#c1Box').style.background = c1
  $('#c2Box').style.background = c2
  if (textBox) styleTextBox()
  drawOverlay()
}
$('#palette').innerHTML = PALETTE.map(([c, n]) => `<button class="pal" data-c="${c}" title="${n}" style="background:${c}"></button>`).join('') + '<div class="custom-row" id="customRow"></div>'
$('#palette').addEventListener('mousedown', (e) => {
  const b = e.target.closest('[data-c]')
  if (!b) return
  e.preventDefault()
  // giống Paint: bấm chuột chọn cho ô màu đang chọn; chuột phải chọn Màu 2
  setSlotColor(e.button === 2 ? 2 : slot, b.dataset.c)
})
$('#palette').addEventListener('contextmenu', (e) => e.preventDefault())
for (const n of [1, 2]) {
  $(`#slot${n}`).addEventListener('click', () => {
    slot = n
    $('#slot1').classList.toggle('active', n === 1)
    $('#slot2').classList.toggle('active', n === 2)
  })
}
$('#customColor').addEventListener('change', (e) => {
  const c = e.target.value
  setSlotColor(slot, c)
  const row = $('#customRow')
  if (![...row.children].some((x) => x.dataset.c === c)) {
    row.insertAdjacentHTML('afterbegin', `<button class="pal" data-c="${c}" title="${c}" style="background:${c}"></button>`)
    while (row.children.length > 10) row.lastChild.remove()
  }
})
function sizePx(kind = tool) {
  if (kind === 'pencil') return [1, 2, 3, 4][sizeIdx]
  if (kind === 'eraser') return [4, 8, 14, 22][sizeIdx]
  if (kind === 'brush') return [3, 6, 10, 16][sizeIdx]
  return SIZES[sizeIdx]
}
function renderSizePop() {
  $('#sizePop').innerHTML = SIZES.map((_, i) => `<button data-size="${i}" class="${i === sizeIdx ? 'on' : ''}"><span class="size-line" style="height:${Math.max(1, sizePx() * 0.8)}px"></span><small>${sizePx() && [1, 2, 3, 4][i]} </small></button>`).join('')
  $$('#sizePop button').forEach((b, i) => { b.querySelector('.size-line').style.height = `${Math.max(1, Math.min(14, [1, 3, 6, 10][i]))}px`; b.querySelector('small').textContent = `${['Mảnh', 'Vừa', 'Dày', 'Rất dày'][i]}` })
}
$('#sizePop').addEventListener('click', (e) => {
  const b = e.target.closest('[data-size]')
  if (!b) return
  sizeIdx = +b.dataset.size
  closePops()
  renderSizePop()
  drawOverlay()
})

// ================= Chọn công cụ =================
function setTool(t, shape = null) {
  if (t !== 'text') commitText()
  // chọn công cụ / hình khác: chốt hình đang vẽ dở (giống Paint)
  if (pending && (t !== 'shape' || shape !== shapeKey)) commitPending()
  if (t !== 'select' && sel) dropSel(true)
  tool = t
  shapeKey = t === 'shape' ? shape : null
  $$('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === t))
  $$('#shapeGallery [data-shape]').forEach((b) => b.classList.toggle('on', t === 'shape' && b.dataset.shape === shape))
  $('#textGroup').classList.toggle('hidden', t !== 'text')
  wrap.dataset.tool = t
  drawOverlay()
}
$$('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)))
const LINE_ICONS = { line: '<svg width="22" height="22"><path d="M3 19 L19 3" stroke="currentColor" stroke-width="1.6"/></svg>', curve: '<svg width="22" height="22"><path d="M3 18 Q8 0 19 6" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>' }
$('#shapeGallery').innerHTML = [
  ...['line', 'curve'].map((k) => `<button data-shape="${k}" title="${k === 'line' ? 'Đường thẳng' : 'Đường cong'}">${LINE_ICONS[k]}</button>`),
  ...Object.keys(SHAPES).map((k) => `<button data-shape="${k}" title="${SHAPES[k].name}">${iconSvg(k)}</button>`),
].join('')
$('#shapeGallery').addEventListener('click', (e) => {
  const b = e.target.closest('[data-shape]')
  if (b) setTool('shape', b.dataset.shape)
})
$('#brushPop').addEventListener('click', (e) => {
  const b = e.target.closest('[data-brush]')
  if (!b) return
  brushType = b.dataset.brush
  $('#brushIc').textContent = { round: '🖌', calli: '✒', air: '💨', marker: '🖍', crayon: '🖍' }[brushType]
  closePops()
  setTool('brush')
})
$('#outlinePop').addEventListener('click', (e) => { const b = e.target.closest('[data-outline]'); if (b) { outlineMode = b.dataset.outline; if (outlineMode === 'none' && fillMode === 'none') fillMode = 'solid'; closePops(); drawOverlay() } })
$('#fillPop').addEventListener('click', (e) => { const b = e.target.closest('[data-fillmode]'); if (b) { fillMode = b.dataset.fillmode; if (outlineMode === 'none' && fillMode === 'none') outlineMode = 'solid'; closePops(); drawOverlay() } })

// ================= Vẽ hình =================
function normBox(a, b, square) {
  let w = b.x - a.x
  let h = b.y - a.y
  if (square) {
    const m = Math.max(Math.abs(w), Math.abs(h))
    w = Math.sign(w || 1) * m
    h = Math.sign(h || 1) * m
  }
  return { x: Math.min(a.x, a.x + w), y: Math.min(a.y, a.y + h), w: Math.abs(w), h: Math.abs(h) }
}
function paintPending(c, p) {
  const lw = SIZES[sizeIdx]
  const col1 = p.swap ? c2 : c1
  const col2 = p.swap ? c1 : c2
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.lineWidth = lw
  if (p.kind === 'line' || p.kind === 'curve') {
    c.strokeStyle = col1
    c.beginPath()
    c.moveTo(p.a.x, p.a.y)
    if (p.kind === 'curve' && p.cp) c.quadraticCurveTo(p.cp.x, p.cp.y, p.b.x, p.b.y)
    else c.lineTo(p.b.x, p.b.y)
    c.stroke()
  } else {
    const { x, y, w, h } = p.box
    if (w < 1 || h < 1) return c.restore()
    // vẽ viền nằm trọn trong khung
    const inset = outlineMode === 'solid' ? lw / 2 : 0
    const path = new Path2D(SHAPES[p.shape].d(Math.max(1, w - inset * 2), Math.max(1, h - inset * 2)))
    c.translate(x + inset, y + inset)
    if (fillMode === 'solid') { c.fillStyle = col2; c.fill(path) }
    if (outlineMode === 'solid') { c.strokeStyle = col1; c.stroke(path) }
  }
  c.restore()
}
function commitPending() {
  if (!pending) return
  const p = pending
  pending = null
  const ok = p.kind === 'shape' ? p.box.w >= 2 && p.box.h >= 2 : Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y) >= 2
  if (ok) {
    snapshot()
    paintPending(ctx, p)
    const col1 = p.swap ? c2 : c1
    const col2 = p.swap ? c1 : c2
    if (p.kind === 'shape') log.push({ t: 'shape', s: p.shape, x: Math.round(p.box.x), y: Math.round(p.box.y), w: Math.round(p.box.w), h: Math.round(p.box.h), fill: fillMode === 'solid' ? col2 : null, line: outlineMode === 'solid' ? col1 : null })
    else log.push({ t: p.kind, c: col1 })
    scheduleSave()
  }
  drawOverlay()
  updateUndoButtons()
}
const boxOf = (p) => (p.kind === 'shape' ? p.box : normBox(p.a, p.b))
function handles(b) {
  return {
    nw: [b.x, b.y], n: [b.x + b.w / 2, b.y], ne: [b.x + b.w, b.y], e: [b.x + b.w, b.y + b.h / 2],
    se: [b.x + b.w, b.y + b.h], s: [b.x + b.w / 2, b.y + b.h], sw: [b.x, b.y + b.h], w: [b.x, b.y + b.h / 2],
  }
}
function handleAt(b, p) {
  const tol = 7 / zoom
  for (const [k, [x, y]] of Object.entries(handles(b))) if (Math.abs(p.x - x) <= tol && Math.abs(p.y - y) <= tol) return k
  return null
}
const inBox = (b, p, pad = 0) => p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad
function resizeBox(b0, hd, dx, dy) {
  let { x, y, w, h } = b0
  if (hd.includes('e')) w += dx
  if (hd.includes('s')) h += dy
  if (hd.includes('w')) { x += dx; w -= dx }
  if (hd.includes('n')) { y += dy; h -= dy }
  if (w < 0) { x += w; w = -w }
  if (h < 0) { y += h; h = -h }
  return { x, y, w, h }
}

// ================= Lớp phủ (xem trước, khung chọn) =================
function drawOverlay() {
  octx.clearRect(0, 0, ov.width, ov.height)
  const hs = 4 / zoom
  const frame = (b, line = true) => {
    octx.save()
    octx.lineWidth = 1 / zoom
    octx.setLineDash([4 / zoom, 3 / zoom])
    octx.strokeStyle = '#1a73e8'
    octx.strokeRect(b.x, b.y, b.w, b.h)
    octx.setLineDash([])
    if (line) {
      for (const [x, y] of Object.values(handles(b))) {
        octx.fillStyle = '#fff'
        octx.fillRect(x - hs, y - hs, hs * 2, hs * 2)
        octx.strokeRect(x - hs, y - hs, hs * 2, hs * 2)
      }
    }
    octx.restore()
  }
  if (pending) {
    paintPending(octx, pending)
    if (pending.kind === 'shape') frame(pending.box)
    else {
      octx.save()
      octx.fillStyle = '#fff'
      octx.strokeStyle = '#1a73e8'
      octx.lineWidth = 1 / zoom
      for (const q of [pending.a, pending.b, ...(pending.cp ? [pending.cp] : [])]) { octx.fillRect(q.x - hs, q.y - hs, hs * 2, hs * 2); octx.strokeRect(q.x - hs, q.y - hs, hs * 2, hs * 2) }
      octx.restore()
    }
  }
  if (sel) {
    if (sel.img) drawSelImage(octx)
    frame(sel)
  }
  if (resizingCanvas) {
    octx.save()
    octx.setLineDash([5 / zoom, 4 / zoom])
    octx.lineWidth = 1 / zoom
    octx.strokeStyle = '#333'
    octx.restore()
  }
  $('#selInfo').textContent = sel ? `⬚ ${Math.round(sel.w)} × ${Math.round(sel.h)}` : pending?.kind === 'shape' ? `◻ ${Math.round(pending.box.w)} × ${Math.round(pending.box.h)}` : ''
  updateUndoButtons()
}
function drawSelImage(c) {
  if (!sel.transparent) return c.drawImage(sel.img, sel.x, sel.y, sel.w, sel.h)
  // nền trong suốt: bỏ các điểm có Màu 2
  const t = document.createElement('canvas')
  t.width = sel.img.width
  t.height = sel.img.height
  const tc = t.getContext('2d')
  tc.drawImage(sel.img, 0, 0)
  const d = tc.getImageData(0, 0, t.width, t.height)
  const [r, g, b] = hexRgb(c2)
  for (let i = 0; i < d.data.length; i += 4) if (Math.abs(d.data[i] - r) + Math.abs(d.data[i + 1] - g) + Math.abs(d.data[i + 2] - b) < 30) d.data[i + 3] = 0
  tc.putImageData(d, 0, 0)
  c.drawImage(t, sel.x, sel.y, sel.w, sel.h)
}
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }

// ================= Vùng chọn =================
function liftSel() {
  if (!sel || sel.img) return
  snapshot()
  const x = Math.round(sel.x)
  const y = Math.round(sel.y)
  const w = Math.max(1, Math.round(sel.w))
  const h = Math.max(1, Math.round(sel.h))
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  c.getContext('2d').drawImage(cv, x, y, w, h, 0, 0, w, h)
  ctx.fillStyle = c2
  ctx.fillRect(x, y, w, h)
  Object.assign(sel, { x, y, w, h, img: c })
}
function dropSel(clear = true) {
  if (!sel) return
  if (sel.img) {
    drawSelImage(ctx)
    log.push({ t: 'move', x: Math.round(sel.x), y: Math.round(sel.y), w: Math.round(sel.w), h: Math.round(sel.h), pasted: !!sel.pasted })
    scheduleSave()
  }
  if (clear) sel = null
  else sel.img = null
  drawOverlay()
}
function selectAll() {
  finalize()
  setTool('select')
  sel = { x: 0, y: 0, w: W(), h: H() }
  drawOverlay()
}
function deleteSel() {
  if (!sel) return
  if (!sel.img) { snapshot(); ctx.fillStyle = c2; ctx.fillRect(sel.x, sel.y, sel.w, sel.h) }
  sel = null
  scheduleSave()
  drawOverlay()
}
let clipImg = null
function selCanvas() {
  if (!sel) return null
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(sel.w))
  c.height = Math.max(1, Math.round(sel.h))
  const cc = c.getContext('2d')
  if (sel.img) cc.drawImage(sel.img, 0, 0, c.width, c.height)
  else cc.drawImage(cv, sel.x, sel.y, sel.w, sel.h, 0, 0, c.width, c.height)
  return c
}
function copySel(cut = false) {
  const c = selCanvas()
  if (!c) return toast('Hãy dùng công cụ Chọn để chọn một vùng trước.')
  clipImg = c
  log.push({ t: 'copy', x: Math.round(sel.x), y: Math.round(sel.y), w: Math.round(sel.w), h: Math.round(sel.h) })
  try { c.toBlob((b) => b && navigator.clipboard?.write?.([new ClipboardItem({ 'image/png': b })]).catch(() => {})) } catch { /* trình duyệt chặn */ }
  if (cut) deleteSel()
}
function pasteCanvas(img) {
  finalize()
  setTool('select')
  snapshot()
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  c.getContext('2d').drawImage(img, 0, 0)
  // ảnh dán to hơn tranh: nới khổ tranh như Paint
  if (c.width > W() || c.height > H()) setCanvasSize(Math.max(W(), c.width), Math.max(H(), c.height))
  const x = Math.max(0, Math.round(stage.scrollLeft / zoom))
  const y = Math.max(0, Math.round(stage.scrollTop / zoom))
  sel = { x, y, w: c.width, h: c.height, img: c, pasted: true }
  log.push({ t: 'paste' })
  drawOverlay()
}
async function pasteFromButton() {
  try {
    const items = await navigator.clipboard.read()
    for (const it of items) {
      const type = it.types.find((t) => t.startsWith('image/'))
      if (type) return pasteCanvas(await blobImage(await it.getType(type)))
    }
  } catch { /* trình duyệt chặn đọc bộ nhớ tạm */ }
  if (clipImg) return pasteCanvas(clipImg)
  toast('Chưa có gì để dán. Hãy dùng Ctrl+V.')
}
const blobImage = (blob) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(blob) })
$('#selectPop').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sel]')
  if (!b) return
  closePops()
  if (b.dataset.sel === 'all') selectAll()
  if (b.dataset.sel === 'invert') { dropSel(); drawOverlay() }
  if (b.dataset.sel === 'delete') deleteSel()
})
$('#selTransparent').addEventListener('change', (e) => { if (sel) { sel.transparent = e.target.checked; drawOverlay() } })

// ================= Chữ =================
$('#txtFont').innerHTML = FONTS.map((f) => `<option style="font-family:'${f}'">${f}</option>`).join('')
$('#txtSize').innerHTML = TSIZES.map((s) => `<option${s === 20 ? ' selected' : ''}>${s}</option>`).join('')
const tfmt = { b: false, i: false, u: false }
$$('[data-tfmt]').forEach((b) => b.addEventListener('click', () => { tfmt[b.dataset.tfmt] = !tfmt[b.dataset.tfmt]; b.classList.toggle('on', tfmt[b.dataset.tfmt]); styleTextBox(); $('#txtBox').focus() }))
for (const id of ['txtFont', 'txtSize', 'txtOpaque']) $(`#${id}`).addEventListener('change', () => { styleTextBox(); $('#txtBox').focus() })
const fontStr = (z = 1) => `${tfmt.i ? 'italic ' : ''}${tfmt.b ? 'bold ' : ''}${(+$('#txtSize').value * 96) / 72 * z}px '${$('#txtFont').value}'`
function styleTextBox() {
  const t = $('#txtBox')
  t.style.font = fontStr(zoom)
  t.style.lineHeight = '1.2'
  t.style.color = c1
  t.style.textDecoration = tfmt.u ? 'underline' : 'none'
  t.style.background = $('#txtOpaque').checked ? c2 : 'transparent'
}
function placeTextBox() {
  const t = $('#txtBox')
  if (!textBox) return t.classList.add('hidden')
  t.classList.remove('hidden')
  t.style.left = `${textBox.x * zoom}px`
  t.style.top = `${textBox.y * zoom}px`
  t.style.width = `${textBox.w * zoom}px`
  t.style.height = `${textBox.h * zoom}px`
  styleTextBox()
}
function startText(b) {
  textBox = { x: Math.round(b.x), y: Math.round(b.y), w: Math.max(80, Math.round(b.w)), h: Math.max(30, Math.round(b.h)) }
  const t = $('#txtBox')
  t.value = ''
  placeTextBox()
  setTimeout(() => t.focus(), 0)
  updateUndoButtons()
}
function cancelText() {
  textBox = null
  $('#txtBox').value = ''
  placeTextBox()
}
function commitText() {
  if (!textBox) return
  const text = $('#txtBox').value
  const b = textBox
  textBox = null
  placeTextBox()
  if (!text.trim()) return updateUndoButtons()
  snapshot()
  ctx.save()
  ctx.font = fontStr(1)
  const lh = ((+$('#txtSize').value * 96) / 72) * 1.2
  // xuống dòng theo bề rộng khung
  const lines = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/(\s+)/)) {
      const test = line + word
      if (ctx.measureText(test).width > b.w - 4 && line.trim()) { lines.push(line.trimEnd()); line = word.trimStart() }
      else line = test
    }
    lines.push(line)
  }
  const hNeed = lines.length * lh + 4
  if ($('#txtOpaque').checked) { ctx.fillStyle = c2; ctx.fillRect(b.x, b.y, b.w, Math.max(b.h, hNeed)) }
  ctx.fillStyle = c1
  ctx.textBaseline = 'top'
  lines.forEach((ln, i) => {
    const y = b.y + 2 + i * lh + (lh - (lh / 1.2)) / 2
    ctx.fillText(ln, b.x + 2, y)
    if (tfmt.u) ctx.fillRect(b.x + 2, y + lh / 1.2 * 0.95, ctx.measureText(ln).width, Math.max(1, lh / 18))
  })
  ctx.restore()
  log.push({ t: 'text', text, c: c1, font: $('#txtFont').value, size: +$('#txtSize').value })
  scheduleSave()
  updateUndoButtons()
}
$('#txtBox').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); commitText() }
  e.stopPropagation()
})

// ================= Đổ màu (flood fill) =================
function floodFill(x0, y0, color) {
  x0 = Math.floor(x0)
  y0 = Math.floor(y0)
  const w = W()
  const h = H()
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return false
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const i0 = (y0 * w + x0) * 4
  const [tr, tg, tb, ta] = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]]
  const [nr, ng, nb] = hexRgb(color)
  if (Math.abs(tr - nr) + Math.abs(tg - ng) + Math.abs(tb - nb) < 3 && ta === 255) return false
  const tol = 48 // cho phép lệch màu một chút (mép nét vẽ khử răng cưa)
  const match = (i) => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) + Math.abs(d[i + 3] - ta) <= tol
  const seen = new Uint8Array(w * h)
  const stack = [x0, y0]
  while (stack.length) {
    const y = stack.pop()
    let x = stack.pop()
    while (x >= 0 && !seen[y * w + x] && match((y * w + x) * 4)) x--
    x++
    let up = false
    let down = false
    while (x < w && !seen[y * w + x] && match((y * w + x) * 4)) {
      const p = y * w + x
      const i = p * 4
      d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; d[i + 3] = 255
      seen[p] = 1
      if (y > 0) { const q = p - w; if (!seen[q] && match(q * 4)) { if (!up) { stack.push(x, y - 1); up = true } } else up = false }
      if (y < h - 1) { const q = p + w; if (!seen[q] && match(q * 4)) { if (!down) { stack.push(x, y + 1); down = true } } else down = false }
      x++
    }
  }
  ctx.putImageData(img, 0, 0)
  return true
}

// ================= Nét vẽ tự do =================
let stroke = null
function strokeSeg(a, b) {
  const col = stroke.color
  ctx.save()
  if (stroke.kind === 'pencil') {
    ctx.strokeStyle = col
    ctx.lineWidth = sizePx('pencil')
    ctx.lineCap = 'square'
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  } else if (stroke.kind === 'eraser') {
    const s = sizePx('eraser')
    ctx.fillStyle = col
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2))
    for (let i = 0; i <= n; i++) ctx.fillRect(a.x + ((b.x - a.x) * i) / n - s / 2, a.y + ((b.y - a.y) * i) / n - s / 2, s, s)
  } else if (brushType === 'round') {
    ctx.strokeStyle = col
    ctx.lineWidth = sizePx('brush')
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  } else if (brushType === 'calli') {
    const r = sizePx('brush') * 0.8
    const v = { x: r * Math.SQRT1_2, y: -r * Math.SQRT1_2 }
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.moveTo(a.x + v.x, a.y + v.y); ctx.lineTo(b.x + v.x, b.y + v.y); ctx.lineTo(b.x - v.x, b.y - v.y); ctx.lineTo(a.x - v.x, a.y - v.y)
    ctx.closePath(); ctx.fill()
  } else if (brushType === 'crayon') {
    const s = sizePx('brush')
    ctx.fillStyle = col
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)))
    for (let i = 0; i <= n; i++) {
      const cx = a.x + ((b.x - a.x) * i) / n
      const cy = a.y + ((b.y - a.y) * i) / n
      for (let k = 0; k < s * 1.5; k++) {
        ctx.globalAlpha = 0.25 + Math.random() * 0.5
        ctx.fillRect(cx + (Math.random() - 0.5) * s, cy + (Math.random() - 0.5) * s, 1.2, 1.2)
      }
    }
  }
  ctx.restore()
}
function spray(p) {
  const r = sizePx('brush') * 2.2
  ctx.fillStyle = stroke.color
  for (let k = 0; k < r * 1.2; k++) {
    const a = Math.random() * Math.PI * 2
    const d = Math.sqrt(Math.random()) * r
    ctx.fillRect(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 1, 1)
  }
}
// bút dạ trong mờ: vẽ cả nét một lần để không đậm dần chỗ chồng nhau
function markerPreview() {
  octx.clearRect(0, 0, ov.width, ov.height)
  octx.save()
  octx.globalAlpha = 0.4
  octx.strokeStyle = stroke.color
  octx.lineWidth = sizePx('brush') * 1.6
  octx.lineCap = 'square'
  octx.lineJoin = 'round'
  octx.beginPath()
  stroke.pts.forEach((p, i) => (i ? octx.lineTo(p.x, p.y) : octx.moveTo(p.x, p.y)))
  if (stroke.pts.length === 1) octx.lineTo(stroke.pts[0].x + 0.1, stroke.pts[0].y)
  octx.stroke()
  octx.restore()
}

// ================= Chuột trên tranh =================
let drag = null
let resizingCanvas = null
ov.addEventListener('contextmenu', (e) => e.preventDefault())
ov.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.button !== 2) return
  e.preventDefault()
  closePops()
  ov.setPointerCapture(e.pointerId)
  const p = pt(e)
  const right = e.button === 2
  const col = right ? c2 : c1
  if (tool !== 'text') commitText()
  switch (tool) {
    case 'pencil':
    case 'brush':
    case 'eraser': {
      finalize()
      snapshot()
      stroke = { kind: tool === 'brush' ? 'brush' : tool, color: tool === 'eraser' ? c2 : col, last: p, pts: [p] }
      if (tool === 'brush' && brushType === 'air') { spray(p); stroke.timer = setInterval(() => spray(stroke.last), 40) }
      else if (tool === 'brush' && brushType === 'marker') markerPreview()
      else strokeSeg(p, { x: p.x + 0.01, y: p.y })
      drag = { kind: 'stroke' }
      break
    }
    case 'fill': {
      finalize()
      snapshot()
      if (floodFill(p.x, p.y, col)) {
        log.push({ t: 'fill', c: col, x: Math.round(p.x), y: Math.round(p.y) })
        scheduleSave()
      } else undoStack.pop()
      updateUndoButtons()
      break
    }
    case 'picker': {
      const d = ctx.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data
      const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`
      setSlotColor(right ? 2 : 1, hex)
      setTool(prevTool || 'pencil')
      break
    }
    case 'zoom': {
      autoFit = false
      const z = right ? zoom / 2 : zoom * 2
      setZoom(z, false)
      const r = cv.getBoundingClientRect()
      stage.scrollLeft += r.left + p.x * zoom - (stage.getBoundingClientRect().left + stage.clientWidth / 2)
      stage.scrollTop += r.top + p.y * zoom - (stage.getBoundingClientRect().top + stage.clientHeight / 2)
      break
    }
    case 'text': {
      if (textBox && inBox(textBox, p)) return
      commitText()
      drag = { kind: 'textbox', a: p }
      break
    }
    case 'select': {
      const hd = sel && handleAt(sel, p)
      if (sel && (hd || inBox(sel, p))) {
        liftSel()
        drag = { kind: hd ? 'selResize' : 'selMove', hd, a: p, b0: { x: sel.x, y: sel.y, w: sel.w, h: sel.h } }
        break
      }
      dropSel()
      drag = { kind: 'selNew', a: p }
      sel = null
      break
    }
    case 'shape': {
      if (pending) {
        if (pending.kind === 'shape') {
          const hd = handleAt(pending.box, p)
          if (hd || inBox(pending.box, p)) { drag = { kind: hd ? 'penResize' : 'penMove', hd, a: p, b0: { ...pending.box } }; break }
        } else {
          const near = (q) => q && Math.hypot(q.x - p.x, q.y - p.y) <= 8 / zoom
          if (pending.kind === 'curve' && !pending.cp && !near(pending.a) && !near(pending.b)) {
            // đường cong: kéo lần hai để uốn
            pending.cp = p
            drag = { kind: 'bend' }
            drawOverlay()
            break
          }
          const end = near(pending.a) ? 'a' : near(pending.b) ? 'b' : near(pending.cp) ? 'cp' : null
          if (end) { drag = { kind: 'penEnd', end }; break }
        }
        commitPending()
      }
      const k = shapeKey
      pending = k === 'line' || k === 'curve' ? { kind: k, a: p, b: p, swap: right } : { kind: 'shape', shape: k, box: { x: p.x, y: p.y, w: 0, h: 0 }, a: p, swap: right }
      drag = { kind: 'penNew', a: p }
      break
    }
  }
})
let prevTool = null
$('[data-tool="picker"]').addEventListener('click', () => {}) // giữ công cụ trước để quay lại
ov.addEventListener('pointermove', (e) => {
  const p = pt(e)
  $('#posInfo').textContent = p.x >= 0 && p.y >= 0 && p.x < W() && p.y < H() ? `↖ ${Math.floor(p.x)}, ${Math.floor(p.y)}` : '↖ —'
  if (!drag) {
    // con trỏ đổi theo vị trí trên khung chọn / hình đang vẽ
    const b = tool === 'select' ? sel : tool === 'shape' && pending?.kind === 'shape' ? pending.box : null
    const hd = b && handleAt(b, p)
    ov.style.cursor = hd ? { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize' }[hd] : b && inBox(b, p) ? 'move' : ''
    return
  }
  const sh = e.shiftKey
  switch (drag.kind) {
    case 'stroke':
      if (stroke.kind === 'brush' && brushType === 'air') { stroke.last = p; spray(p) }
      else if (stroke.kind === 'brush' && brushType === 'marker') { stroke.pts.push(p); markerPreview() }
      else strokeSeg(stroke.last, p)
      stroke.last = p
      break
    case 'textbox': {
      const b = normBox(drag.a, p)
      drawOverlay()
      octx.save(); octx.setLineDash([4 / zoom, 3 / zoom]); octx.lineWidth = 1 / zoom; octx.strokeStyle = '#1a73e8'; octx.strokeRect(b.x, b.y, b.w, b.h); octx.restore()
      break
    }
    case 'selNew':
      sel = normBox(drag.a, p, sh)
      drawOverlay()
      break
    case 'selMove':
      sel.x = Math.round(drag.b0.x + p.x - drag.a.x)
      sel.y = Math.round(drag.b0.y + p.y - drag.a.y)
      drawOverlay()
      break
    case 'selResize':
      Object.assign(sel, resizeBox(drag.b0, drag.hd, p.x - drag.a.x, p.y - drag.a.y))
      drawOverlay()
      break
    case 'penNew':
      if (pending.kind === 'shape') pending.box = normBox(drag.a, p, sh)
      else {
        let b = p
        if (sh) {
          // Shift: đường thẳng theo góc 45°
          const dx = p.x - drag.a.x
          const dy = p.y - drag.a.y
          const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4)
          const len = Math.hypot(dx, dy)
          b = { x: drag.a.x + Math.cos(ang) * len, y: drag.a.y + Math.sin(ang) * len }
        }
        pending.b = b
      }
      drawOverlay()
      break
    case 'penMove':
      pending.box = { ...drag.b0, x: drag.b0.x + p.x - drag.a.x, y: drag.b0.y + p.y - drag.a.y }
      drawOverlay()
      break
    case 'penResize':
      pending.box = resizeBox(drag.b0, drag.hd, p.x - drag.a.x, p.y - drag.a.y)
      drawOverlay()
      break
    case 'penEnd':
    case 'bend':
      pending[drag.kind === 'bend' ? 'cp' : drag.end] = p
      drawOverlay()
      break
  }
})
ov.addEventListener('pointerup', (e) => {
  if (!drag) return
  const p = pt(e)
  const d = drag
  drag = null
  if (d.kind === 'stroke') {
    clearInterval(stroke.timer)
    if (stroke.kind === 'brush' && brushType === 'marker') {
      ctx.drawImage(ov, 0, 0)
      octx.clearRect(0, 0, ov.width, ov.height)
    }
    log.push({ t: stroke.kind === 'brush' ? `brush-${brushType}` : stroke.kind, c: stroke.color })
    stroke = null
    scheduleSave()
    updateUndoButtons()
  }
  if (d.kind === 'textbox') {
    const b = normBox(d.a, p)
    startText(b.w < 10 || b.h < 10 ? { x: d.a.x, y: d.a.y, w: 260, h: 60 } : b)
    drawOverlay()
  }
  if (d.kind === 'selNew') {
    if (!sel || sel.w < 2 || sel.h < 2) sel = null
    else {
      sel = { x: Math.max(0, Math.round(sel.x)), y: Math.max(0, Math.round(sel.y)), w: Math.round(sel.w), h: Math.round(sel.h) }
      sel.w = Math.min(sel.w, W() - sel.x)
      sel.h = Math.min(sel.h, H() - sel.y)
      sel.transparent = $('#selTransparent').checked
    }
    drawOverlay()
  }
  if (d.kind === 'penNew' && pending) {
    const tiny = pending.kind === 'shape' ? pending.box.w < 3 && pending.box.h < 3 : Math.hypot(pending.b.x - pending.a.x, pending.b.y - pending.a.y) < 3
    if (tiny) pending = null
    drawOverlay()
  }
  if (d.kind === 'bend') commitPending()
})

// ---- kéo đổi khổ tranh ----
$$('.cv-h').forEach((h) => h.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  e.stopPropagation()
  finalize()
  h.setPointerCapture(e.pointerId)
  const kind = h.dataset.ch
  const sx = e.clientX
  const sy = e.clientY
  const w0 = W()
  const h0 = H()
  const ghost = document.createElement('div')
  ghost.className = 'cv-ghost'
  wrap.appendChild(ghost)
  resizingCanvas = true
  let nw = w0
  let nh = h0
  const mm = (ev) => {
    nw = Math.max(1, Math.round(w0 + (kind.includes('e') ? (ev.clientX - sx) / zoom : 0)))
    nh = Math.max(1, Math.round(h0 + (kind.includes('s') ? (ev.clientY - sy) / zoom : 0)))
    ghost.style.width = `${nw * zoom}px`
    ghost.style.height = `${nh * zoom}px`
    $('#sizeInfo').textContent = `${nw} × ${nh} điểm ảnh`
  }
  const mu = () => {
    h.removeEventListener('pointermove', mm)
    h.removeEventListener('pointerup', mu)
    ghost.remove()
    resizingCanvas = null
    if (nw !== w0 || nh !== h0) {
      snapshot()
      setCanvasSize(nw, nh)
      log.push({ t: 'canvas' })
      scheduleSave()
    }
    applyZoom()
  }
  h.addEventListener('pointermove', mm)
  h.addEventListener('pointerup', mu)
}))

// hoàn tất mọi thứ đang dở (hình chưa chốt, chữ, vùng chọn đang nổi)
function finalize() {
  commitText()
  commitPending()
  if (sel?.img) dropSel(false)
}

// ================= Ảnh: cắt, đổi cỡ, xoay =================
function crop() {
  if (!sel) return toast('Dùng công cụ Chọn để khoanh vùng cần giữ lại, rồi bấm Cắt ảnh.')
  const c = selCanvas()
  snapshot()
  sel = null
  cv.width = ov.width = c.width
  cv.height = ov.height = c.height
  ctx.drawImage(c, 0, 0)
  log.push({ t: 'crop' })
  applyZoom()
  scheduleSave()
}
function transformCanvas(src, op) {
  const out = document.createElement('canvas')
  const sw = src.width
  const sh = src.height
  const r90 = op === 'r90' || op === 'l90'
  out.width = r90 ? sh : sw
  out.height = r90 ? sw : sh
  const c = out.getContext('2d')
  c.save()
  if (op === 'r90') { c.translate(sh, 0); c.rotate(Math.PI / 2) }
  if (op === 'l90') { c.translate(0, sw); c.rotate(-Math.PI / 2) }
  if (op === '180') { c.translate(sw, sh); c.rotate(Math.PI) }
  if (op === 'flipH') { c.translate(sw, 0); c.scale(-1, 1) }
  if (op === 'flipV') { c.translate(0, sh); c.scale(1, -1) }
  c.drawImage(src, 0, 0)
  c.restore()
  return out
}
function rotate(op) {
  commitText()
  commitPending()
  if (sel) {
    liftSel()
    const img = transformCanvas(sel.img, op)
    const cx = sel.x + sel.w / 2
    const cy = sel.y + sel.h / 2
    const sc = op === 'r90' || op === 'l90'
    const w = sc ? sel.h : sel.w
    const h = sc ? sel.w : sel.h
    Object.assign(sel, { img, w, h, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) })
  } else {
    snapshot()
    const src = document.createElement('canvas')
    src.width = W()
    src.height = H()
    src.getContext('2d').drawImage(cv, 0, 0)
    const out = transformCanvas(src, op)
    cv.width = ov.width = out.width
    cv.height = ov.height = out.height
    ctx.drawImage(out, 0, 0)
    applyZoom()
  }
  log.push({ t: 'rotate', op })
  scheduleSave()
  drawOverlay()
}
$('#rotatePop').addEventListener('click', (e) => { const b = e.target.closest('[data-rot]'); if (b) { closePops(); rotate(b.dataset.rot) } })
function openResize() {
  commitText()
  commitPending()
  const d = $('#resizeDialog')
  const f = $('form', d)
  const target = sel ? 'vùng chọn' : 'cả tranh'
  const bw = sel ? sel.w : W()
  const bh = sel ? sel.h : H()
  $('#resizeNote').textContent = `Đổi kích thước ${target} (hiện ${Math.round(bw)} × ${Math.round(bh)} điểm ảnh).`
  const fillVals = () => { if (f.unit.value === 'pct') { f.w.value = 100; f.h.value = 100 } else { f.w.value = Math.round(bw); f.h.value = Math.round(bh) } }
  fillVals()
  f.unit.forEach?.((r) => (r.onchange = fillVals))
  $$('input[name="unit"]', f).forEach((r) => (r.onchange = fillVals))
  f.w.oninput = () => { if (f.keep.checked) f.h.value = f.unit.value === 'pct' ? f.w.value : Math.round((+f.w.value * bh) / bw) }
  f.h.oninput = () => { if (f.keep.checked) f.w.value = f.unit.value === 'pct' ? f.h.value : Math.round((+f.h.value * bw) / bh) }
  d.showModal()
  d.onclose = () => {
    if (d.returnValue !== 'ok') return
    const nw = Math.max(1, Math.round(f.unit.value === 'pct' ? (bw * +f.w.value) / 100 : +f.w.value))
    const nh = Math.max(1, Math.round(f.unit.value === 'pct' ? (bh * +f.h.value) / 100 : +f.h.value))
    if (sel) {
      liftSel()
      sel.w = nw
      sel.h = nh
    } else {
      snapshot()
      const src = document.createElement('canvas')
      src.width = W()
      src.height = H()
      src.getContext('2d').drawImage(cv, 0, 0)
      cv.width = ov.width = nw
      cv.height = ov.height = nh
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(src, 0, 0, nw, nh)
      applyZoom()
    }
    log.push({ t: 'resize' })
    scheduleSave()
    drawOverlay()
  }
}

// ================= Tệp =================
function newCanvas(w = DEF_W, h = DEF_H) {
  cv.width = ov.width = w
  cv.height = ov.height = h
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  log = []
  sel = null
  pending = null
  cancelText()
  undoStack = []
  redoStack = []
  applyZoom()
}
function download(type) {
  finalize()
  const name = ($('#fileName').value.trim() || 'tranh').replace(/[\\/:*?"<>|]/g, '')
  cv.toBlob((b) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(b)
    a.download = `${name}.${type === 'image/jpeg' ? 'jpg' : 'png'}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    toast('Đã lưu tranh về máy (thư mục Tải xuống).')
  }, type, 0.92)
}
$('#openInput').addEventListener('change', async (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  try {
    const img = await blobImage(f)
    finalize()
    snapshot()
    cv.width = ov.width = img.naturalWidth
    cv.height = ov.height = img.naturalHeight
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W(), H())
    ctx.drawImage(img, 0, 0)
    log.push({ t: 'open' })
    $('#fileName').value = f.name.replace(/\.[^.]+$/, '')
    zoomFit()
    scheduleSave()
  } catch {
    toast('Không mở được tệp ảnh này.')
  }
})
function printPic() {
  finalize()
  $('#printArea').innerHTML = `<img src="${cv.toDataURL('image/png')}" alt="">`
  setTimeout(() => window.print(), 150)
}

// ================= Lệnh & bàn phím =================
const ACTIONS = {
  undo, redo,
  copy: () => copySel(false),
  cut: () => copySel(true),
  paste: pasteFromButton,
  crop,
  resize: openResize,
  new: async () => {
    if (!(await showAlert('Tranh mới', 'Bắt đầu một bức tranh mới? Tranh đang vẽ sẽ bị xoá (hãy Lưu về máy trước nếu cần).', true))) return
    newCanvas()
    $('#fileName').value = 'Bức tranh của em'
    scheduleSave()
  },
  open: () => $('#openInput').click(),
  savePng: () => download('image/png'),
  saveJpg: () => download('image/jpeg'),
  print: printPic,
  zoomIn: () => (autoFit = false) || setZoom(zoom * 1.25),
  zoomOut: () => (autoFit = false) || setZoom(zoom / 1.25),
  zoom100: () => (autoFit = false) || setZoom(1),
  zoomFit,
  submit: () => doSubmit(),
  student: async () => { if (await askName({ allowGuest: false, cancellable: true })) { saveNow(); renderStudentChip() } },
  submitSetup: () => openSetup(),
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b && ACTIONS[b.dataset.act] && !b.disabled) { closePops(); ACTIONS[b.dataset.act]() }
})
$$('[data-tool]').forEach((b) => b.addEventListener('mousedown', () => { if (b.dataset.tool === 'picker' && tool !== 'picker') prevTool = tool }))
$('#showGrid').addEventListener('change', (e) => $('#gridOv').classList.toggle('on', e.target.checked))
document.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return
  const mod = e.ctrlKey || e.metaKey
  const k = e.key.toLowerCase()
  if (mod && k === 'z') { e.preventDefault(); return undo() }
  if (mod && k === 'y') { e.preventDefault(); return redo() }
  if (mod && k === 'a') { e.preventDefault(); return selectAll() }
  if (mod && k === 'c') { e.preventDefault(); return copySel(false) }
  if (mod && k === 'x') { e.preventDefault(); return copySel(true) }
  if (mod && k === 's') { e.preventDefault(); return ACTIONS.savePng() }
  if (mod && k === 'o') { e.preventDefault(); return $('#openInput').click() }
  if (mod && k === 'p') { e.preventDefault(); return printPic() }
  if (mod && (k === '+' || k === '=')) { e.preventDefault(); return setZoom(zoom * 1.25) }
  if (mod && k === '-') { e.preventDefault(); return setZoom(zoom / 1.25) }
  if (e.key === 'Delete' || e.key === 'Backspace') { if (sel) { e.preventDefault(); deleteSel() } else if (pending) { pending = null; drawOverlay() } return }
  if (e.key === 'Escape') { if (pending) commitPending(); if (sel) dropSel(); return }
  if (e.key === 'Enter' && pending) return commitPending()
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
  if (arrows[e.key] && (sel || pending?.kind === 'shape')) {
    e.preventDefault()
    const [dx, dy] = arrows[e.key].map((v) => v * (e.shiftKey ? 10 : 1))
    if (sel) { liftSel(); sel.x += dx; sel.y += dy } else { pending.box.x += dx; pending.box.y += dy }
    drawOverlay()
  }
})
document.addEventListener('paste', async (e) => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return
  const file = [...(e.clipboardData?.files || [])].find((f) => f.type.startsWith('image/'))
  e.preventDefault()
  if (file) return pasteCanvas(await blobImage(file))
  if (clipImg) pasteCanvas(clipImg)
})

// ================= Popover, ribbon, hộp thoại =================
function closePops() { $$('.pop.open').forEach((p) => p.classList.remove('open')) }
document.addEventListener('mousedown', (e) => {
  const trigger = e.target.closest('[data-pop]')
  if (trigger) {
    e.preventDefault()
    const pop = document.getElementById(trigger.dataset.pop)
    if (pop.classList.contains('open')) return closePops()
    closePops()
    if (trigger.dataset.pop === 'sizePop') renderSizePop()
    pop.classList.add('open')
    const r = trigger.getBoundingClientRect()
    pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8))}px`
    pop.style.top = `${r.bottom + 4}px`
    return
  }
  if (!e.target.closest('.pop')) closePops()
})
function showTab(name) {
  $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === name))
  $$('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === name))
}
$$('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)))
$('.ribbon').addEventListener('mousedown', (e) => { if (e.target.closest('button') && textBox) e.preventDefault() })
function showAlert(title, text, withCancel) {
  const d = $('#alertDialog')
  $('#alertTitle').textContent = title
  $('#alertText').textContent = text
  $('#alertCancel').classList.toggle('hidden', !withCancel)
  $('#alertOk').textContent = withCancel ? 'Đồng ý' : 'Đóng'
  d.showModal()
  return new Promise((res) => { d.onclose = () => res(d.returnValue === 'ok') })
}
let toastTimer
function toast(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3500)
}

// ================= Lưu tạm =================
const docKey = () => userKey(currentLesson ? `ve:ex:${currentLesson.id}` : 've:free')
const FREE = () => userKey('ve:free')
const DONE = () => userKey('ve:done')
let saveTimer
let warned = false
function scheduleSave() {
  $('#saveState').textContent = 'Đang lưu…'
  clearTimeout(saveTimer)
  saveTimer = setTimeout(saveNow, 800)
}
function saveNow() {
  clearTimeout(saveTimer)
  const ok = storage.set(docKey(), { png: cv.toDataURL('image/png'), log, name: $('#fileName').value, savedName })
  $('#saveState').textContent = ok ? 'Đã lưu tạm' : 'Chưa lưu được!'
  if (!ok && !warned) { warned = true; toast('Bộ nhớ trình duyệt đã đầy. Hãy Lưu về máy (.png) để không mất tranh.') }
}
$('#fileName').addEventListener('input', scheduleSave)
async function loadPic(k, start, name) {
  const saved = storage.get(k)
  newCanvas()
  if (saved?.png) {
    try {
      const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = saved.png })
      cv.width = ov.width = img.naturalWidth
      cv.height = ov.height = img.naturalHeight
      ctx.drawImage(img, 0, 0)
      log = saved.log || []
      savedName = saved.savedName || null
      $('#fileName').value = saved.name || name
    } catch { /* tranh lưu bị hỏng: bắt đầu tranh mới */ }
  } else {
    if (start) start(ctx, W(), H())
    $('#fileName').value = name
  }
  applyZoom()
  zoomFit()
}

// ================= Bài tập =================
function renderLessonList() {
  const lv = +$('#level').value
  const groups = {}
  for (const l of LESSONS) {
    if (lv !== 99 && l.lop !== lv) continue
    ;(groups[`Lớp ${l.lop} — ${l.bai}`] ||= []).push(l)
  }
  const done = storage.get(DONE()) || {}
  $('#lessonList').innerHTML = Object.entries(groups).map(([g, ls]) => `<div class="lgroup"><div class="lgroup-title">${g}</div>${ls.map((l) => `<button class="lesson-item" data-id="${l.id}"><span>${l.vanDung ? '<span class="vd-tag">Vận dụng</span> ' : ''}${l.title}</span>${done[l.id] ? '<span class="done">✓</span>' : ''}</button>`).join('')}</div>`).join('')
}
$('#lessonList').addEventListener('click', (e) => { const b = e.target.closest('.lesson-item'); if (b) openLesson(LESSONS.find((l) => l.id === b.dataset.id)) })
$('#toggleLessons').addEventListener('click', () => { $('#lessons').classList.toggle('hidden'); if (!$('#lessons').classList.contains('hidden') && !currentLesson) renderLessonList() })
$('#closeLessons').addEventListener('click', () => $('#lessons').classList.add('hidden'))
$('#level').addEventListener('change', () => { if (!currentLesson) renderLessonList() })
async function openLesson(l) {
  finalize()
  saveNow()
  currentLesson = l
  await loadPic(docKey(), l.start, l.file || l.title)
  $('#lessonList').classList.add('hidden')
  const v = $('#lessonView')
  v.classList.remove('hidden')
  v.innerHTML = examMode
    ? `
    <div class="exam-head"><span>BÀI KIỂM TRA</span><span class="exam-clock" id="examClock">--:--</span></div>
    <div class="lesson-bai">Lớp ${l.lop} · ${l.bai}</div>
    <h3>${l.title}</h3>
    <p>${l.intro}</p>
    <ol class="steps exam">${l.steps.map((s, i) => `<li data-i="${i}"><span class="mark num">${i + 1}</span><div>${s.text}</div></li>`).join('')}</ol>
    <p class="dlg-note">Làm xong bấm <b>Nộp bài</b>. Chỉ được nộp một lần; hết giờ máy tự nộp.</p>
    <div class="lesson-actions submit-row"><span class="student-chip" id="studentChip"></span><button id="submitLesson" class="btn-primary submit-btn">Nộp bài</button></div>`
    : `
    <button class="back" id="backToList">‹ Danh sách bài</button>
    <div class="lesson-bai">Lớp ${l.lop} · ${l.bai}</div>
    <h3>${l.vanDung ? '<span class="vd-tag">Vận dụng</span> ' : ''}${l.title}</h3>
    <p>${l.intro}</p>
    ${l.vanDung ? '<p class="vd-note">Bài vận dụng: em tự chọn nội dung. Máy chỉ kiểm tra các kĩ năng bên dưới, thầy cô sẽ xem bài em nộp.</p>' : ''}
    <ol class="steps">${l.steps.map((s, i) => `<li data-i="${i}"><span class="mark"></span><div><div>${s.text}</div><div class="hint-text"></div></div></li>`).join('')}</ol>
    <div class="score" id="score"></div>
    <div class="lesson-actions"><button id="resetLesson">Làm lại từ đầu</button><button id="checkLesson" class="btn-primary">Kiểm tra</button></div>
    <div class="lesson-actions submit-row ${submitCfg ? '' : 'hidden'}"><span class="student-chip" id="studentChip"></span><button id="submitLesson" class="btn-primary submit-btn">Nộp bài</button></div>`
  renderStudentChip()
  $('#submitLesson').onclick = () => doSubmit()
  if (examMode) return
  $('#backToList').onclick = closeLesson
  $('#resetLesson').onclick = async () => {
    if (!(await showAlert('Làm lại', 'Xoá tranh đang vẽ và bắt đầu lại?', true))) return
    storage.del(docKey())
    await loadPic(docKey(), l.start, l.file || l.title)
    $$('.steps li').forEach((li) => li.classList.remove('ok', 'bad'))
    $$('.hint-text').forEach((x) => (x.textContent = ''))
    $('#score').textContent = ''
  }
  $('#checkLesson').onclick = runCheck
}
function runCheck() {
  finalize()
  const l = currentLesson
  const res = checkExercise(l, { ctx, w: W(), h: H(), log, savedName })
  if (examMode) return res
  res.forEach((r, i) => {
    const li = $(`.steps li[data-i="${i}"]`)
    li.classList.toggle('ok', r.ok)
    li.classList.toggle('bad', !r.ok)
    $('.hint-text', li).textContent = r.ok ? '' : r.hint
  })
  const n = res.filter((r) => r.ok).length
  const all = n === res.length
  $('#score').className = `score ${all ? 'win' : ''}`
  $('#score').textContent = all ? `Tuyệt vời! Em đã hoàn thành ${n}/${res.length} yêu cầu.` : `Đạt ${n}/${res.length} yêu cầu. Xem gợi ý màu đỏ để sửa nhé.`
  if (all) { const done = storage.get(DONE()) || {}; done[l.id] = true; storage.set(DONE(), done) }
  return res
}
async function closeLesson() {
  finalize()
  saveNow()
  currentLesson = null
  $('#lessonView').classList.add('hidden')
  $('#lessonList').classList.remove('hidden')
  renderLessonList()
  await loadPic(FREE(), null, 'Bức tranh của em')
}

// ================= Nộp bài =================
let submitCfg = loadSubmitConfig()
const examCfg = examFromUrl()
if (location.search) history.replaceState(null, '', location.pathname)
function renderStudentChip() {
  renderUserChip()
  const chip = $('#studentChip')
  if (!chip) return
  const st = getStudent()
  chip.innerHTML = st ? 'Em: <b></b> · <span></span>' : '<span class="muted">Chưa có tên (đang dùng thử)</span>'
  if (st) { $('b', chip).textContent = st.hoTen; $('span', chip).textContent = st.lop }
}
async function askStudent() {
  const u = await askName({ allowGuest: false, cancellable: true, title: 'Nộp bài', note: 'Nhập họ tên và lớp để thầy cô ghi điểm cho em.' })
  if (u) saveNow()
  renderStudentChip()
  return getStudent()
}
let sending = false
async function doSubmit({ auto = false } = {}) {
  if (sending) return
  if (!submitCfg?.url) return toast('Thầy cô chưa cài đặt nộp bài. Hãy mở bằng đường link thầy cô gửi.')
  let st = getStudent()
  if (!st) st = await askStudent()
  if (!st) return
  if (examMode?.submitted) return
  const what = currentLesson ? `bài “${currentLesson.title}”` : 'bức tranh này'
  if (!auto && !(await showAlert('Nộp bài', `${st.hoTen} (${st.lop}) nộp ${what} cho thầy cô?${examMode ? ' Bài kiểm tra chỉ được nộp một lần.' : ''}`, true))) return
  finalize()
  sending = true
  const btns = $$('[data-act="submit"], #submitLesson')
  btns.forEach((b) => (b.disabled = true))
  toast('Đang nộp bài…')
  try {
    saveNow()
    const results = currentLesson ? runCheck() : null
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'))
    const lesson = currentLesson ? { ...currentLesson, id: examMode ? `${currentLesson.id}:kt` : currentLesson.id, bai: `${examMode ? 'KIỂM TRA · ' : ''}Vẽ · ${currentLesson.bai}` } : null
    const r = await submit(submitCfg, st, { lesson, results, docxBlob: blob, fileName: $('#fileName').value.trim() || 'tranh', ext: 'png' })
    if (r.ok) {
      toast(r.confirmed ? 'Nộp bài thành công!' : 'Đã gửi bài. Nếu thầy cô chưa nhận được, em nộp lại nhé.')
      if (examMode) finishExam()
    } else toast(`Chưa nộp được: ${r.error}${examMode ? ' Bấm Nộp bài để thử lại.' : ''}`)
  } catch (err) {
    console.error(err)
    toast('Chưa nộp được bài, em thử lại nhé.')
  } finally {
    sending = false
    btns.forEach((b) => (b.disabled = false))
  }
}
function openSetup() {
  const d = $('#setupDialog')
  const f = $('form', d)
  f.url.value = submitCfg?.url || ''
  f.khoa.value = submitCfg?.khoa || ''
  $('#testResult').textContent = ''
  const showLink = () => {
    const url = f.url.value.trim()
    $('#linkBox').classList.toggle('hidden', !url)
    if (url) $('#studentLink').value = studentLink({ url, khoa: f.khoa.value.trim() })
    $('#examBox').classList.toggle('hidden', !url)
    if (url) $('#examLinkOut').value = examLink($('#studentLink').value, $('#examLesson').value, +$('#examMinutes').value || 30)
  }
  $('#examLesson').innerHTML = LESSONS.map((l) => `<option value="${l.id}">Lớp ${l.lop} · ${l.title}</option>`).join('')
  $('#examLesson').onchange = showLink
  $('#examMinutes').oninput = showLink
  $('#copyExam').onclick = async () => { try { await navigator.clipboard.writeText($('#examLinkOut').value); $('#copyExam').textContent = 'Đã chép ✓' } catch { $('#examLinkOut').select() } setTimeout(() => ($('#copyExam').textContent = 'Sao chép'), 1500) }
  f.url.oninput = showLink
  f.khoa.oninput = showLink
  showLink()
  $('#copyLink').onclick = async () => { try { await navigator.clipboard.writeText($('#studentLink').value); $('#copyLink').textContent = 'Đã chép ✓' } catch { $('#studentLink').select() } setTimeout(() => ($('#copyLink').textContent = 'Sao chép'), 1500) }
  $('#testSubmit').onclick = async () => {
    const url = f.url.value.trim()
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) return ($('#testResult').textContent = '✗ Địa chỉ phải bắt đầu bằng https://script.google.com/')
    $('#testResult').textContent = 'Đang thử…'
    try { const data = await (await fetch(url)).json(); $('#testResult').textContent = data.ok ? '✓ Kết nối được.' : '✗ Máy chủ trả lời lạ.' } catch { $('#testResult').textContent = '✗ Không kết nối được. Kiểm tra quyền “Bất kỳ ai” khi triển khai.' }
  }
  d.showModal()
  d.onclose = () => {
    if (d.returnValue !== 'ok') return
    const url = f.url.value.trim()
    submitCfg = url ? { url, khoa: f.khoa.value.trim() } : null
    saveSubmitConfig(submitCfg)
    $$('.submit-row').forEach((el) => el.classList.toggle('hidden', !submitCfg))
    toast(url ? 'Đã lưu cài đặt nộp bài.' : 'Đã tắt nộp bài.')
  }
}

// ================= Chế độ kiểm tra =================
let examMode = null
async function startExam(cfg) {
  const l = LESSONS.find((x) => x.id === cfg.lessonId)
  if (!l) return toast('Link kiểm tra không đúng (không tìm thấy bài).')
  if (!submitCfg?.url) toast('Chưa có địa chỉ nộp bài: hãy mở đúng link kiểm tra thầy cô gửi.')
  examMode = { lesson: l, minutes: cfg.minutes, submitted: false }
  document.body.classList.add('exam-mode')
  $('#lessons').classList.remove('hidden')
  await openLesson(l)
  const st = examState('paint', l.id)
  if (st.submittedAt) return finishExam(st.submittedAt)
  examMode.stop = startCountdown($('#examClock'), st.start + cfg.minutes * 60000, () => { toast('Hết giờ! Máy đang tự nộp bài…'); doSubmit({ auto: true }) })
}
function finishExam(at) {
  const st = at ? { submittedAt: at } : markExamSubmitted('paint', examMode.lesson.id)
  examMode.submitted = true
  examMode.stop?.()
  saveNow()
  const t = new Date(st.submittedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  lockScreen(`Em đã nộp bài lúc ${t}. Chờ thầy cô hướng dẫn nhé.`)
}


// ================= Phòng thi =================
function ptSaveDialog() {
  finalize()
  let d = $('#ptDialog')
  if (!d) { d = document.createElement('dialog'); d.id = 'ptDialog'; d.className = 'pt-dialog'; document.body.appendChild(d) }
  d.innerHTML = `<h3>Lưu tranh</h3><p class="dlg-note">Lưu vào thư mục Ảnh. Gõ tên tệp rồi bấm Lưu.</p>
    <div class="pt-search"><input id="ptName" autocomplete="off" spellcheck="false"></div>
    <div class="dlg-actions"><button id="ptCancel">Huỷ</button><button id="ptOk" class="btn-primary">Lưu</button></div>`
  const inp = $('#ptName', d)
  inp.value = savedName || $('#fileName').value
  const ok = () => {
    const name = inp.value.trim()
    if (!name) return
    savedName = name
    $('#fileName').value = name
    d.close()
    saveNow()
    toast(`Đã lưu “${name}.png”.`)
  }
  $('#ptOk', d).onclick = ok
  inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ok() } e.stopPropagation() }
  $('#ptCancel', d).onclick = () => d.close()
  d.showModal()
  setTimeout(() => { inp.focus(); inp.select() }, 30)
}
async function startPhongThi() {
  document.body.classList.add('pt-mode', 'exam-mode')
  currentLesson = PT_LESSON
  ACTIONS.savePng = ptSaveDialog
  $('[data-act="savePng"]').innerHTML = '<i class="ic">💾</i>Lưu'
  await loadPic(docKey(), null, 'Tranh mới')
  const l = PT_LESSON
  $('#lessons').classList.remove('hidden')
  $('#lessonList').classList.add('hidden')
  const v = $('#lessonView')
  v.classList.remove('hidden')
  v.innerHTML = `<div class="lesson-bai">${l.bai}</div><h3>${l.title}</h3><p>${l.intro}</p>
    <ol class="steps exam">${l.steps.map((s, i) => `<li data-i="${i}"><span class="mark num">${i + 1}</span><div>${s.text}</div></li>`).join('')}</ol>`
  window.ptApi = {
    async collect() {
      finalize()
      saveNow()
      const results = checkExercise(l, { ctx, w: W(), h: H(), log, savedName })
      const blob = await new Promise((res) => cv.toBlob(res, 'image/png'))
      return { results, points: pointsByKey(l, results), blob, fileName: savedName || $('#fileName').value.trim() || l.pt.saveBase, ext: 'png' }
    },
    lock() { lockScreen('Em đã nộp bài.') },
  }
}

// ================= Khởi động =================
setSlotColor(1, c1)
setSlotColor(2, c2)
setTool('pencil')
newCanvas()
window.addEventListener('beforeunload', () => { if (examMode?.submitted) return; finalize(); saveNow() })
window.addEventListener('resize', () => applyZoom())
if (PT_LESSON) startPhongThi()
else initSession({
  exam: examCfg,
  onEndRequest: async () => {
    finalize()
    saveNow()
    const u = getStudent()
    return showAlert('Đổi người dùng', u ? `Kết thúc buổi học của ${u.hoTen}? Tranh của em đã được lưu.` : 'Kết thúc phiên dùng thử? Tranh vẽ thử sẽ bị xoá.', true)
  },
  onChange: async () => {
    currentLesson = null
    $('#lessonView').classList.add('hidden')
    $('#lessonList').classList.remove('hidden')
    if (!$('#lessons').classList.contains('hidden')) renderLessonList()
    await loadPic(FREE(), null, 'Bức tranh của em')
  },
}).then(async () => {
  await loadPic(FREE(), null, 'Bức tranh của em')
  if (examCfg) await startExam(examCfg)
})
