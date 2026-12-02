// Mở tệp .pptx do PowerPoint (hoặc phần mềm khác) tạo: lấy chữ, định dạng chữ, gạch đầu dòng,
// ảnh, hình, bảng, vị trí, góc xoay, nhóm, màu nền, hiệu ứng chuyển trang.
// Không lấy: biểu đồ, SmartArt, âm thanh/video, hiệu ứng đối tượng, ảnh nền.
import JSZip from 'jszip'
import { W, H, uid, emptyDoc } from './model.js'

const EMU_PX = 9525
const xml = (t) => new DOMParser().parseFromString(t, 'application/xml')
const kids = (el, name) => (el ? [...el.children].filter((c) => c.localName === name) : [])
const kid = (el, name) => kids(el, name)[0] || null
const find = (el, name) => (el ? el.getElementsByTagNameNS('*', name)[0] || null : null)
const findAll = (el, name) => (el ? [...el.getElementsByTagNameNS('*', name)] : [])
const attr = (el, n) => el?.getAttribute(n) ?? null
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

function resolvePath(base, target) {
  if (target.startsWith('/')) return target.slice(1)
  const parts = base.split('/').slice(0, -1)
  for (const seg of target.split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.') parts.push(seg)
  }
  return parts.join('/')
}
async function readRels(zip, path) {
  const relPath = path.replace(/([^/]+)$/, '_rels/$1.rels')
  const f = zip.file(relPath)
  const out = {}
  if (!f) return out
  const doc = xml(await f.async('string'))
  for (const r of findAll(doc, 'Relationship')) out[attr(r, 'Id')] = { target: resolvePath(path, attr(r, 'Target')), type: attr(r, 'Type') || '', external: attr(r, 'TargetMode') === 'External', raw: attr(r, 'Target') }
  return out
}

const SHAPE_MAP = { chevron: 'chevron', homePlate: 'homePlate', rect: 'rect', roundRect: 'roundRect', ellipse: 'ellipse', triangle: 'triangle', rightArrow: 'rightArrow', star5: 'star5', flowChartProcess: 'rect', snip1Rect: 'rect', round2SameRect: 'roundRect', flowChartAlternateProcess: 'roundRect', star4: 'star5', star6: 'star5', star7: 'star5', star8: 'star5', isoscelesTriangle: 'triangle' }
const TRANS = { fade: 'fade', push: 'push', wipe: 'wipe', split: 'split', cover: 'cover', pull: 'cover', zoom: 'zoom', dissolve: 'dissolve', random: 'random', randomBar: 'wipe', blinds: 'wipe', checker: 'dissolve', circle: 'zoom', diamond: 'zoom', plus: 'zoom', wedge: 'zoom', wheel: 'zoom', strips: 'wipe', comb: 'split', newsflash: 'zoom', cut: 'fade' }

export async function importForeignPptx(buf) {
  const zip = await JSZip.loadAsync(buf)
  const presPath = 'ppt/presentation.xml'
  const pres = xml(await zip.file(presPath).async('string'))
  const presRels = await readRels(zip, presPath)
  const sz = find(pres, 'sldSz')
  const cx = +attr(sz, 'cx') || 12192000
  const cy = +attr(sz, 'cy') || 6858000
  const k = Math.min(W / (cx / EMU_PX), H / (cy / EMU_PX))
  const ox = (W - (cx / EMU_PX) * k) / 2
  const oy = (H - (cy / EMU_PX) * k) / 2
  const px = (emu) => (+emu / EMU_PX) * k

  // bảng màu & phông của theme
  const themeRel = Object.values(presRels).find((r) => r.type.endsWith('/theme'))
  const scheme = {}
  const fonts = { major: 'Calibri Light', minor: 'Calibri' }
  const themeFile = themeRel && zip.file(themeRel.target)
  if (themeFile) {
    const th = xml(await themeFile.async('string'))
    const cs = find(th, 'clrScheme')
    for (const c of cs ? [...cs.children] : []) {
      const v = kid(c, 'srgbClr') ? attr(kid(c, 'srgbClr'), 'val') : attr(kid(c, 'sysClr'), 'lastClr')
      if (v) scheme[c.localName] = `#${v}`
    }
    fonts.major = attr(find(find(th, 'majorFont'), 'latin'), 'typeface') || fonts.major
    fonts.minor = attr(find(find(th, 'minorFont'), 'latin'), 'typeface') || fonts.minor
  }
  const ALIAS = { tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' }
  function color(fillParent) {
    // fillParent: phần tử chứa a:srgbClr / a:schemeClr (vd a:solidFill)
    if (!fillParent) return null
    if (fillParent.localName === 'gradFill') return color(find(fillParent, 'gs'))
    const srgb = kid(fillParent, 'srgbClr')
    const sc = kid(fillParent, 'schemeClr')
    // màu gần như trong suốt: bỏ qua (phần mềm chưa vẽ được độ trong suốt)
    const alpha = attr(kid(srgb || sc, 'alpha'), 'val')
    if (alpha != null && +alpha < 45000) return null
    if (srgb) return `#${attr(srgb, 'val')}`
    if (sc) { const n = attr(sc, 'val'); return scheme[ALIAS[n] || n] || null }
    const sys = kid(fillParent, 'sysClr')
    if (sys) return `#${attr(sys, 'lastClr') || '000000'}`
    return null
  }
  const fontName = (tf) => (!tf ? null : tf === '+mj-lt' ? fonts.major : tf === '+mn-lt' ? fonts.minor : tf.startsWith('+') ? null : tf)

  // ---- chữ: txBody → tài liệu TipTap ----
  // định dạng kế thừa theo cấp (lvl1pPr…lvl9pPr) từ danh sách lstStyle (gần → xa)
  function inheritFrom(styles) {
    return (lvl) => {
      const out = {}
      for (const st of styles) {
        const pp = kid(st, `lvl${lvl + 1}pPr`)
        if (!pp) continue
        if (out.algn == null && attr(pp, 'algn')) out.algn = attr(pp, 'algn')
        if (out.buNone == null && kid(pp, 'buNone')) out.buNone = true
        const d = kid(pp, 'defRPr')
        if (!d) continue
        if (out.sz == null && attr(d, 'sz')) out.sz = attr(d, 'sz')
        if (out.b == null && attr(d, 'b') != null) out.b = attr(d, 'b')
        if (out.i == null && attr(d, 'i') != null) out.i = attr(d, 'i')
        if (out.color == null) { const c = color(kid(d, 'solidFill')); if (c) out.color = c }
        if (out.font == null) { const f = fontName(attr(kid(d, 'latin'), 'typeface')); if (f) out.font = f }
      }
      return out
    }
  }
  const noInherit = () => ({})
  function textDoc(txBody, { body = false, inherit = noInherit } = {}) {
    const paras = []
    for (const p of kids(txBody, 'p')) {
      const pPr = kid(p, 'pPr')
      const lvl = +attr(pPr, 'lvl') || 0
      const inh = inherit(lvl)
      const algn = { ctr: 'center', r: 'right', just: 'justify', l: 'left' }[attr(pPr, 'algn') || inh.algn] || null
      let bullet = null
      if (kid(pPr, 'buNone')) bullet = null
      else if (kid(pPr, 'buAutoNum')) bullet = 'number'
      else if (kid(pPr, 'buChar') || (body && !inh.buNone)) bullet = 'bullet'
      const content = []
      for (const r of [...p.children]) {
        if (r.localName === 'br') { content.push({ type: 'hardBreak' }); continue }
        if (r.localName !== 'r' && r.localName !== 'fld') continue
        const t = kid(r, 't')?.textContent || ''
        if (!t) continue
        const rPr = kid(r, 'rPr')
        const marks = []
        if ((attr(rPr, 'b') ?? inh.b) === '1') marks.push({ type: 'bold' })
        if ((attr(rPr, 'i') ?? inh.i) === '1') marks.push({ type: 'italic' })
        if (attr(rPr, 'u') && attr(rPr, 'u') !== 'none') marks.push({ type: 'underline' })
        if (attr(rPr, 'strike') && attr(rPr, 'strike') !== 'noStrike') marks.push({ type: 'strike' })
        const ts = {}
        const szv = attr(rPr, 'sz') || inh.sz
        if (szv) ts.fontSize = `${+szv / 100}pt`
        const f = fontName(attr(kid(rPr, 'latin'), 'typeface')) || inh.font
        if (f) ts.fontFamily = f
        const c = color(kid(rPr, 'solidFill') || kid(rPr, 'gradFill')) || inh.color
        if (c) ts.color = c
        if (Object.keys(ts).length) marks.push({ type: 'textStyle', attrs: ts })
        const hl = kid(rPr, 'hlinkClick')
        if (hl && hl.getAttributeNS(R_NS, 'id')) marks.push({ type: 'link', attrs: { href: hl.getAttributeNS(R_NS, 'id') } })
        content.push({ type: 'text', text: t, ...(marks.length ? { marks } : {}) })
      }
      // đoạn trống trong khung nội dung: không gạch đầu dòng
      if (!content.length && body) bullet = null
      paras.push({ lvl, algn, bullet, content })
    }
    const pnode = (p) => ({ type: 'paragraph', attrs: p.algn ? { textAlign: p.algn } : {}, content: p.content })
    function listFrom(items, level) {
      const out = []
      let list = null
      let i = 0
      while (i < items.length) {
        const it = items[i]
        if (it.lvl <= level || !list) {
          const type = it.bullet === 'number' ? 'orderedList' : 'bulletList'
          if (!list || list.type !== type) { list = { type, content: [] }; out.push(list) }
          list.content.push({ type: 'listItem', content: [pnode(it)] })
          i++
        } else {
          const deeper = []
          while (i < items.length && items[i].lvl > level) deeper.push(items[i++])
          list.content.at(-1).content.push(...listFrom(deeper, level + 1))
        }
      }
      return out
    }
    const content = []
    let i = 0
    while (i < paras.length) {
      if (!paras[i].bullet) { content.push(pnode(paras[i++])); continue }
      const items = []
      while (i < paras.length && paras[i].bullet) items.push(paras[i++])
      const base = Math.min(...items.map((x) => x.lvl))
      content.push(...listFrom(items.map((x) => ({ ...x, lvl: x.lvl - base })), 0))
    }
    // gỡ phần tử trống ở cuối
    while (content.length > 1 && content.at(-1).type === 'paragraph' && !content.at(-1).content.length) content.pop()
    return content.length ? { type: 'doc', content } : emptyDoc(false)
  }
  const fixLinks = (doc, rels, slideIds) => {
    const walk = (n) => {
      for (const m of n.marks || []) {
        if (m.type !== 'link') continue
        const r = rels[m.attrs.href]
        if (!r) { m.attrs.href = '#'; continue }
        if (r.external) m.attrs.href = r.raw
        else if (slideIds[r.target]) m.attrs.href = `#slide=${slideIds[r.target]}`
        else m.attrs.href = '#'
      }
      ;(n.content || []).forEach(walk)
    }
    walk(doc)
    return doc
  }

  // ---- ô giữ chỗ: lấy vị trí từ bố cục / trang cái khi trang không ghi ----
  const layoutCache = {}
  async function loadPart(path) {
    if (!layoutCache[path]) {
      const f = zip.file(path)
      layoutCache[path] = f ? { doc: xml(await f.async('string')), rels: await readRels(zip, path) } : null
    }
    return layoutCache[path]
  }
  function phOf(sp) {
    const ph = find(kid(sp, 'nvSpPr') || kid(sp, 'nvPicPr') || sp, 'ph')
    return ph ? { type: attr(ph, 'type') || 'body', idx: attr(ph, 'idx') } : null
  }
  function findPh(doc, ph, needXfrm = true) {
    if (!doc) return null
    for (const sp of findAll(doc, 'sp')) {
      const q = phOf(sp)
      if (!q) continue
      if ((ph.idx && q.idx === ph.idx) || (q.type === ph.type) || (['title', 'ctrTitle'].includes(ph.type) && ['title', 'ctrTitle'].includes(q.type))) {
        if (!needXfrm || find(kid(sp, 'spPr'), 'xfrm')) return sp
      }
    }
    return null
  }

  const media = {}
  async function mediaUrl(path) {
    if (path in media) return media[path]
    const img = zip.file(path)
    const ext2 = path.split('.').pop().toLowerCase()
    const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml', webp: 'image/webp' }[ext2]
    media[path] = img && mime ? `data:${mime};base64,${await img.async('base64')}` : null
    return media[path]
  }
  const sldIds = findAll(pres, 'sldId').map((el) => presRels[el.getAttributeNS(R_NS, 'id')]?.target).filter(Boolean)
  const slideIds = Object.fromEntries(sldIds.map((p, i) => [p, i + 1]))
  const slides = []
  for (const path of sldIds) {
    const f = zip.file(path)
    if (!f) continue
    const doc = xml(await f.async('string'))
    const rels = await readRels(zip, path)
    const layoutPath = Object.values(rels).find((r) => r.type.endsWith('/slideLayout'))?.target
    const layout = layoutPath ? await loadPart(layoutPath) : null
    const masterPath = layout ? Object.values(layout.rels).find((r) => r.type.endsWith('/slideMaster'))?.target : null
    const master = masterPath ? await loadPart(masterPath) : null
    const slide = { id: uid('s'), layout: 'blank', bg: null, transition: null, hf: null, objs: [] }
    // màu nền / ảnh nền (trang → bố cục → trang cái)
    let bgImage = null
    for (const [d, rr] of [[doc, rels], [layout?.doc, layout?.rels], [master?.doc, master?.rels]]) {
      const bg = find(d, 'bgPr')
      if (!bg) continue
      const c = color(kid(bg, 'solidFill') || kid(bg, 'gradFill'))
      if (c) { slide.bg = c; break }
      const blip = find(kid(bg, 'blipFill'), 'blip')
      const id = blip?.getAttributeNS(R_NS, 'embed')
      if (id && rr?.[id]) { bgImage = await mediaUrl(rr[id].target); if (bgImage) break }
    }
    // hiệu ứng chuyển trang (kể cả bản trong mc:Fallback)
    const tr = find(doc, 'transition')
    if (tr) {
      const eff = [...tr.children].find((c) => TRANS[c.localName])
      const dur = { slow: 2, med: 1, fast: 0.5 }[attr(tr, 'spd')] || (attr(tr, 'dur') ? +attr(tr, 'dur') / 1000 : 1)
      const adv = attr(tr, 'advTm') ? +attr(tr, 'advTm') / 1000 : undefined
      const dirRaw = attr(eff, 'dir')
      const dir = { u: 'u', d: 'd', l: 'l', r: 'r' }[dirRaw] || 'u'
      if (eff || adv) slide.transition = { type: eff ? TRANS[eff.localName] : 'none', dir, dur, ...(adv ? { adv } : {}) }
    }
    const roles = []
    let ctxRels = rels
    let decor = false
    async function walk(container, xf, groupId, gFill = null) {
      for (const el of [...container.children]) {
        const name = el.localName
        if (name === 'grpSp') {
          const gx = find(kid(el, 'grpSpPr'), 'xfrm')
          const off = find(gx, 'off')
          const ext = find(gx, 'ext')
          const chOff = find(gx, 'chOff')
          const chExt = find(gx, 'chExt')
          const sx = +attr(ext, 'cx') / (+attr(chExt, 'cx') || +attr(ext, 'cx') || 1)
          const sy = +attr(ext, 'cy') / (+attr(chExt, 'cy') || +attr(ext, 'cy') || 1)
          const inner = (x, y, w, h) => xf(+attr(off, 'x') + (x - +attr(chOff, 'x')) * sx, +attr(off, 'y') + (y - +attr(chOff, 'y')) * sy, w * sx, h * sy)
          const gf = color(kid(kid(el, 'grpSpPr'), 'solidFill') || kid(kid(el, 'grpSpPr'), 'gradFill')) || gFill
          await walk(el, inner, groupId || uid('g'), gf)
          continue
        }
        if (!['sp', 'pic', 'graphicFrame', 'cxnSp'].includes(name)) continue
        const ph = phOf(el)
        if (decor && ph) continue // ô giữ chỗ của bố cục / trang cái: không phải hình trang trí
        let xfrm = name === 'graphicFrame' ? kid(el, 'xfrm') : find(kid(el, 'spPr'), 'xfrm')
        if (!find(xfrm, 'off') && ph) {
          const src = findPh(layout?.doc, ph) || findPh(master?.doc, ph)
          xfrm = src ? find(kid(src, 'spPr'), 'xfrm') : null
        }
        const off = find(xfrm, 'off')
        const ext = find(xfrm, 'ext')
        if (!off || !ext) continue
        const box = xf(+attr(off, 'x'), +attr(off, 'y'), +attr(ext, 'cx'), +attr(ext, 'cy'))
        const base = { id: uid(), x: Math.round(ox + px(box.x)), y: Math.round(oy + px(box.y)), w: Math.max(4, Math.round(px(box.w))), h: Math.max(4, Math.round(px(box.h))) }
        const rot = attr(xfrm, 'rot') ? Math.round(+attr(xfrm, 'rot') / 60000) % 360 : 0
        if (rot) base.rot = rot
        if (groupId) base.group = groupId
        if (name === 'pic') {
          const id = find(el, 'blip')?.getAttributeNS(R_NS, 'embed')
          const r = id && ctxRels[id]
          const src = r && (await mediaUrl(r.target))
          if (!src) continue
          const o = { ...base, kind: 'image', src }
          const ln = kid(kid(el, 'spPr'), 'ln')
          const lc = ln && color(kid(ln, 'solidFill'))
          if (lc) o.border = { color: lc, w: Math.max(0.75, (+attr(ln, 'w') || 12700) / 12700) }
          slide.objs.push(o)
          continue
        }
        if (name === 'graphicFrame') {
          const tbl = find(el, 'tbl')
          if (!tbl) continue
          const cells = kids(tbl, 'tr').map((trEl) => kids(trEl, 'tc').map((tc) => fixLinks(textDoc(kid(tc, 'txBody')), rels, slideIds)))
          if (!cells.length || !cells[0].length) continue
          const tp = find(tbl, 'tblPr')
          const colW = findAll(find(tbl, 'tblGrid'), 'gridCol').map((g) => +attr(g, 'w') || 1)
          const width = Math.max(...cells.map((r) => r.length))
          for (const r of cells) while (r.length < width) r.push(emptyDoc(false))
          slide.objs.push({ ...base, kind: 'table', cells, colW: colW.length === width ? colW : undefined, header: attr(tp, 'firstRow') === '1', band: attr(tp, 'bandRow') === '1' })
          continue
        }
        // hình tô bằng ảnh: lấy thành ảnh
        const spPr = kid(el, 'spPr')
        const blipFill = kid(spPr, 'blipFill')
        if (blipFill) {
          const id = find(blipFill, 'blip')?.getAttributeNS(R_NS, 'embed')
          const src = id && ctxRels[id] && (await mediaUrl(ctxRels[id].target))
          if (src) slide.objs.push({ ...base, kind: 'image', src })
          if (!kid(el, 'txBody')?.textContent.trim()) continue
        }
        // hình / khung chữ
        const prst = attr(find(spPr, 'prstGeom'), 'prst') || 'rect'
        // hình vẽ tự do (custGeom) chưa vẽ được: bỏ qua nếu không có chữ
        if (kid(spPr, 'custGeom') && !kid(el, 'txBody')?.textContent.trim()) continue
        const fill = kid(spPr, 'grpFill') ? gFill : color(kid(spPr, 'solidFill') || kid(spPr, 'gradFill'))
        const ln = kid(spPr, 'ln')
        const line = ln && !kid(ln, 'noFill') ? color(kid(ln, 'solidFill')) : null
        const txBody = kid(el, 'txBody')
        const role = ph ? ({ title: 'title', ctrTitle: 'title', subTitle: 'subtitle' }[ph.type] || (['body', 'obj'].includes(ph.type) ? 'body' : null)) : null
        const isBodyPh = role === 'body'
        // định dạng kế thừa: ô giữ chỗ của bố cục → của trang cái → kiểu chữ chung của trang cái
        const styles = [kid(txBody, 'lstStyle')]
        if (ph) {
          const lsp = findPh(layout?.doc, ph, false)
          const msp = findPh(master?.doc, ph, false)
          styles.push(find(lsp, 'lstStyle'), find(msp, 'lstStyle'))
          const txs = find(master?.doc, 'txStyles')
          styles.push(kid(txs, ['title', 'ctrTitle'].includes(ph.type) ? 'titleStyle' : ['body', 'subTitle', 'obj'].includes(ph.type) ? 'bodyStyle' : 'otherStyle'))
        }
        const inherit = inheritFrom(styles.filter(Boolean))
        let doc2 = txBody ? fixLinks(textDoc(txBody, { body: isBodyPh, inherit }), rels, slideIds) : emptyDoc(false)
        const anchor = attr(find(txBody, 'bodyPr'), 'anchor')
        const valign = anchor === 'ctr' ? 'middle' : anchor === 'b' ? 'bottom' : role === 'title' ? 'middle' : 'top'
        const shaped = name === 'cxnSp' || prst !== 'rect' || fill || line
        const o = { ...base, kind: shaped && !role ? 'shape' : 'text', valign, doc: doc2 }
        if (o.kind === 'shape') o.shape = SHAPE_MAP[prst] || 'rect'
        if (fill) o.fill = fill
        if (line) o.line = { color: line, w: Math.max(0.75, (+attr(ln, 'w') || 12700) / 12700) }
        if (role) {
          const ph2 = role === 'body' && roles.includes('body') ? 'body2' : role
          if (!roles.includes(ph2)) { o.ph = ph2; roles.push(ph2) }
        }
        if (!o.ph && o.kind === 'text' && !txBody?.textContent.trim()) continue
        if (o.kind === 'text' && !o.ph) o.autoH = false
        // chữ trong ô giữ chỗ tiêu đề/phụ đề của trang tiêu đề được căn giữa sẵn
        if (o.ph === 'title' && ph.type === 'ctrTitle') o.align = 'center'
        if (o.ph === 'subtitle') o.align = 'center'
        slide.objs.push(o)
      }
    }
    const ident = (x, y, w, h) => ({ x, y, w, h })
    // ảnh nền phủ kín trang, nằm dưới cùng
    if (bgImage) slide.objs.push({ id: uid(), kind: 'image', src: bgImage, x: Math.round(ox), y: Math.round(oy), w: Math.round(W - 2 * ox), h: Math.round(H - 2 * oy) })
    // hình trang trí của trang cái và bố cục (trừ khi trang tắt “hiện hình nền”)
    const showMaster = (d) => attr(d?.documentElement, 'showMasterSp') !== '0'
    if (showMaster(doc)) {
      decor = true
      if (showMaster(layout?.doc) && master) { ctxRels = master.rels; await walk(find(master.doc, 'spTree'), ident) }
      if (layout) { ctxRels = layout.rels; await walk(find(layout.doc, 'spTree'), ident) }
      decor = false
      ctxRels = rels
    }
    const spTree = find(doc, 'spTree')
    await walk(spTree, ident)
    // bố cục gần đúng theo các ô giữ chỗ
    const hasTitle = roles.includes('title')
    slide.layout = find(doc, 'ph') && [...findAll(doc, 'ph')].some((p) => attr(p, 'type') === 'ctrTitle') ? 'title'
      : hasTitle && roles.includes('body2') ? 'twoContent'
        : hasTitle && roles.includes('body') ? 'titleContent'
          : hasTitle ? 'titleOnly' : 'blank'
    slides.push(slide)
  }
  if (!slides.length) return null
  return { v: 1, theme: 'office', slides }
}
