// Chấm bài vẽ: dựa trên các thao tác em đã làm (log) và màu thật trên tranh (điểm ảnh).
const norm = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

// nhóm màu của một điểm ảnh (giống bộ chấm của Soạn thảo)
function family(r, g, b) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  const l = (max + min) / 2
  const d = max - min
  if (d < 0.12) return l < 0.25 ? 'đen' : l > 0.85 ? 'trắng' : 'xám'
  let h
  const R = r / 255
  const G = g / 255
  const B = b / 255
  if (max === R) h = ((G - B) / d) % 6
  else if (max === G) h = (B - R) / d + 2
  else h = (R - G) / d + 4
  h = (h * 60 + 360) % 360
  if (h < 15 || h >= 335) return l > 0.72 ? 'hồng' : 'đỏ'
  if (h < 40) return l < 0.35 ? 'nâu' : 'cam'
  if (h < 70) return 'vàng'
  if (h < 165) return 'xanh lá'
  if (h < 255) return 'xanh dương'
  if (h < 290) return 'tím'
  return 'hồng'
}
const hexFamily = (hex) => {
  const n = parseInt(String(hex).slice(1), 16)
  return family(n >> 16, (n >> 8) & 255, n & 255)
}
// đếm số điểm ảnh theo nhóm màu (lấy mẫu cách 2 điểm)
function colorCounts(ctx, w, h, box = null) {
  const x0 = box ? Math.max(0, Math.floor(box.x)) : 0
  const y0 = box ? Math.max(0, Math.floor(box.y)) : 0
  const x1 = box ? Math.min(w, Math.ceil(box.x + box.w)) : w
  const y1 = box ? Math.min(h, Math.ceil(box.y + box.h)) : h
  if (x1 <= x0 || y1 <= y0) return {}
  const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data
  const out = {}
  const ww = x1 - x0
  for (let y = 0; y < y1 - y0; y += 2) {
    for (let x = 0; x < ww; x += 2) {
      const i = (y * ww + x) * 4
      const f = family(d[i], d[i + 1], d[i + 2])
      out[f] = (out[f] || 0) + 4
    }
  }
  return out
}
const COLORFUL = (f) => !['trắng', 'đen', 'xám'].includes(f)
const SHAPE_NAME = { rect: 'hình chữ nhật', roundRect: 'chữ nhật bo góc', ellipse: 'hình tròn / elip', triangle: 'tam giác', rightTriangle: 'tam giác vuông', star5: 'ngôi sao 5 cánh', heart: 'trái tim', diamond: 'hình thoi', callout: 'khung lời thoại' }
const filledShape = (o, log) => !!o.fill || log.some((f) => f.t === 'fill' && f.x >= o.x && f.x <= o.x + o.w && f.y >= o.y && f.y <= o.y + o.h && log.indexOf(f) > log.indexOf(o))

function checkStep(c, pic) {
  const { log } = pic
  switch (c.type) {
    case 'shape': {
      const kinds = [].concat(c.shapes || [])
      const list = log.filter((o) => o.t === 'shape' && (!kinds.length || kinds.includes(o.s)))
      const good = list.filter((o) => (!c.fill || filledShape(o, log)) && (!c.minW || o.w >= c.minW) && (!c.colors || c.colors.includes(hexFamily(o.fill || '#ffffff'))))
      const name = kinds.length ? kinds.map((k) => SHAPE_NAME[k] || k).join(' / ') : 'hình'
      if (list.length < (c.min || 1)) return { ok: false, hint: `Cần vẽ ít nhất ${c.min || 1} ${name} (Trang chủ → Hình dạng).` }
      if (good.length < (c.min || 1)) return { ok: false, hint: c.fill ? `Hãy tô màu cho ${name} (chọn Tô → Tô màu trước khi vẽ, hoặc dùng công cụ Đổ màu 🪣 bấm vào trong hình).` : `${name[0].toUpperCase() + name.slice(1)} chưa đúng yêu cầu.` }
      return { ok: true }
    }
    case 'line': {
      const n = log.filter((o) => o.t === 'line' || o.t === 'curve').length
      return { ok: n >= (c.min || 1), hint: `Cần vẽ ít nhất ${c.min || 1} đường thẳng / đường cong (Hình dạng → Đường thẳng).` }
    }
    case 'fill': {
      const n = log.filter((o) => o.t === 'fill').length + (c.countShapeFill ? log.filter((o) => o.t === 'shape' && o.fill).length : 0)
      return { ok: n >= (c.min || 1), hint: `Dùng công cụ Đổ màu 🪣 tô ít nhất ${c.min || 1} vùng (đang có ${n}).` }
    }
    case 'text': {
      const texts = log.filter((o) => o.t === 'text')
      if (!texts.length) return { ok: false, hint: 'Hãy viết chữ lên tranh bằng công cụ Chữ (A).' }
      if (c.contains && !texts.some((o) => norm(o.text).includes(norm(c.contains)))) return { ok: false, hint: `Chữ trên tranh cần có “${c.contains}”.` }
      if (c.sizeMin && !texts.some((o) => o.size >= c.sizeMin)) return { ok: false, hint: `Hãy chọn cỡ chữ từ ${c.sizeMin} trở lên cho dòng chữ.` }
      return { ok: true }
    }
    case 'brush': {
      const used = log.some((o) => o.t === 'pencil' || o.t.startsWith('brush'))
      return { ok: used, hint: 'Hãy dùng Bút chì hoặc Cọ để vẽ thêm chi tiết.' }
    }
    case 'tools': {
      const cats = new Set(log.map((o) => (o.t.startsWith('brush') ? 'brush' : o.t === 'curve' ? 'line' : o.t)).filter((t) => ['pencil', 'brush', 'fill', 'text', 'shape', 'line', 'eraser'].includes(t)))
      return { ok: cats.size >= c.min, hint: `Hãy dùng ít nhất ${c.min} loại công cụ khác nhau (bút chì, cọ, hình, đường thẳng, đổ màu, chữ… — em đang dùng ${cats.size}).` }
    }
    case 'colors': {
      // số nhóm màu khác nhau thật sự có trên tranh
      const cnt = colorCounts(pic.ctx, pic.w, pic.h)
      const fams = Object.entries(cnt).filter(([f, n]) => COLORFUL(f) && n >= (c.minPx || 300)).map(([f]) => f)
      return { ok: fams.length >= c.min, hint: `Tranh cần ít nhất ${c.min} màu khác nhau (đang có ${fams.length}${fams.length ? `: ${fams.join(', ')}` : ''}).` }
    }
    case 'hasColors': {
      const cnt = colorCounts(pic.ctx, pic.w, pic.h)
      const miss = c.families.filter((f) => (cnt[f] || 0) < (c.minPx || 300))
      return { ok: !miss.length, hint: `Trên tranh chưa có (hoặc còn quá ít) màu: ${miss.join(', ')}.` }
    }
    case 'filledShapes': {
      // các hình (vd 3 hình tròn) được tô các màu yêu cầu
      const shapes = log.filter((o) => o.t === 'shape' && c.shapes.includes(o.s))
      const fams = new Set()
      for (const o of shapes) {
        const inner = { x: o.x + o.w * 0.3, y: o.y + o.h * 0.3, w: o.w * 0.4, h: o.h * 0.4 }
        const cnt = colorCounts(pic.ctx, pic.w, pic.h, inner)
        const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]
        if (top) fams.add(top[0])
      }
      const miss = c.families.filter((f) => !fams.has(f))
      return { ok: !miss.length, hint: shapes.length < c.families.length ? `Cần vẽ ${c.families.length} ${SHAPE_NAME[c.shapes[0]] || 'hình'}.` : `Hãy tô các hình bằng màu: ${miss.join(', ')}.` }
    }
    case 'custom':
      return c.fn(pic)
    case 'any': {
      // đạt một trong các cách
      const rs = c.of.map((x) => checkStep(x, pic))
      return { ok: rs.some((r) => r.ok), hint: c.hint || rs[0].hint }
    }
    default:
      return { ok: false, hint: 'Yêu cầu chưa được hỗ trợ.' }
  }
}

export function checkExercise(ex, pic) {
  return ex.steps.map((s) => {
    try {
      const r = checkStep(s.check, pic)
      return { ok: !!r.ok, part: r.part || 0, hint: r.ok ? '' : r.hint }
    } catch (err) {
      console.error(err)
      return { ok: false, hint: 'Không kiểm tra được yêu cầu này.' }
    }
  })
}
