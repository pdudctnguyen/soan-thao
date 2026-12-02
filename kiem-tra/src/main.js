import '../../src/style.css'
import './kt.css'
import { EXAM, DE, scoreQuiz, roundTT27, fmtDiem, wordLesson, paintLesson } from '../../src/exams/ktck1-tin5.js'
import { loadSubmitConfig, saveSubmitConfig, submit } from '../../src/submit.js'
import { setUser, endSession } from '../../src/session.js'

// Phòng thi: một đường link cho cả bài kiểm tra.
// Phần I trắc nghiệm ngay trên trang; Phần II mở phần mềm Soạn thảo (câu 11) và Vẽ (câu 12) trong khung.
// Trạng thái lưu trên máy (localStorage) để tải lại trang không mất bài.
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const LS = 'kt:state'
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* đầy */ } },
  del(k) { try { localStorage.removeItem(k) } catch { /* bỏ qua */ } },
}
const q = new URLSearchParams(location.search)
let cfg = loadSubmitConfig()
if (q.get('de')) ls.set('kt:de', +q.get('de') === 2 ? 2 : 1)
if (location.search) history.replaceState(null, '', location.pathname)
const deChon = () => ls.get('kt:de') || 1
let st = ls.get(LS)
const save = () => ls.set(LS, st)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
let toastTimer
function toast(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3500)
}
function confirmBox(title, text) {
  const d = $('#confirmDialog')
  $('#cfTitle').textContent = title
  $('#cfText').textContent = text
  d.showModal()
  return new Promise((res) => { d.onclose = () => res(d.returnValue === 'ok') })
}
const fmtClock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
function show(id) {
  $$('.kt-screen').forEach((x) => x.classList.toggle('hidden', x.id !== id))
}
function renderWho() {
  $('#ktTitle').textContent = `${EXAM.title} · Đề ${st?.de || deChon()}`
  $('#ktWho').innerHTML = st?.hoTen ? `👤 <b>${esc(st.hoTen)}</b> · Lớp ${esc(st.lop)}${st.soMay ? ` · Máy ${esc(st.soMay)}` : ''}` : ''
}

// ================= Đồng hồ =================
let tick = null
function runClock(label, endAt, onEnd) {
  clearInterval(tick)
  $('#ktClockBox').classList.remove('hidden')
  $('#ktPart').textContent = label
  let fired = false
  const f = () => {
    const left = endAt - Date.now()
    $('#ktClock').textContent = fmtClock(left)
    $('#ktClockBox').classList.toggle('warn', left < 3 * 60000)
    if (left <= 0 && !fired) { fired = true; clearInterval(tick); onEnd() }
  }
  f()
  tick = setInterval(f, 1000)
}

// ================= Bắt đầu =================
function renderStart() {
  show('scrStart')
  $('#ktClockBox').classList.add('hidden')
  $('#startTitle').textContent = EXAM.title
  $('#startSub').textContent = `Năm học ${EXAM.namHoc} · Đề số ${deChon()}`
  $('#startNote').innerHTML = `Bài gồm <b>Phần I – Trắc nghiệm</b> (${EXAM.phutLT} phút) và <b>Phần II – Thực hành</b> (${EXAM.phutTH} phút). Nhập đúng họ tên, lớp rồi bấm Bắt đầu.`
  $('#noSubmit').classList.toggle('hidden', !!cfg?.url)
}
$('#startForm').addEventListener('submit', (e) => {
  e.preventDefault()
  const f = e.target
  const hoTen = f.hoTen.value.trim().replace(/\s+/g, ' ')
  const lop = f.lop.value.trim().toUpperCase().replace(/\s+/g, '')
  if (hoTen.length < 2 || !lop) return toast('Em nhập đủ họ tên và lớp nhé.')
  st = { de: deChon(), hoTen, lop, soMay: f.soMay.value.trim(), stage: 'tn', tnStart: Date.now(), tnAns: {}, sent: {} }
  save()
  setUser({ hoTen, lop })
  startTN()
})

// ================= Phần I =================
function renderQuiz() {
  const de = DE[st.de]
  $('#tnList').innerHTML = de.tn.map((qq) => {
    const [kind, so, hoi] = qq
    const a = st.tnAns[so]
    if (kind === 'tn') {
      return `<div class="kt-q" data-so="${so}"><div class="kt-qh"><b>Câu ${so}.</b> ${esc(hoi)} <i>(0,5 điểm)</i></div>
        ${qq[3].map((o, i) => { const L = 'ABCD'[i]; return `<label class="kt-opt${a === L ? ' on' : ''}"><input type="radio" name="q${so}" value="${L}"${a === L ? ' checked' : ''}><b>${L}.</b> ${esc(o)}</label>` }).join('')}</div>`
    }
    if (kind === 'dk') {
      return `<div class="kt-q" data-so="${so}"><div class="kt-qh"><b>Câu ${so}.</b> ${esc(hoi)} <i>(0,5 điểm)</i></div>
        <p class="kt-fill">${esc(qq[3]).replace(/\.{5,}/, '<input class="kt-blank" data-dk="' + so + '" autocomplete="off" spellcheck="false" value="' + esc(a || '') + '">')}</p></div>`
    }
    return `<div class="kt-q" data-so="${so}"><div class="kt-qh"><b>Câu ${so}.</b> ${esc(hoi)} <i>(0,5 điểm)</i></div>
      ${qq[3].map(([t], i) => `<div class="kt-ds"><span>${'ab'[i]})</span> <span class="kt-ds-t">${esc(t)}</span>
        <span class="kt-ds-c">${['Đ', 'S'].map((v) => `<label class="kt-pill${(a || [])[i] === v ? ' on' : ''}"><input type="radio" name="ds${so}_${i}" value="${v}"${(a || [])[i] === v ? ' checked' : ''}>${v}</label>`).join('')}</span></div>`).join('')}</div>`
  }).join('')
}
$('#tnList').addEventListener('change', (e) => {
  const t = e.target
  const box = t.closest('.kt-q')
  if (!box || st.stage !== 'tn') return
  const so = +box.dataset.so
  if (t.name?.startsWith('ds')) {
    const i = +t.name.split('_')[1]
    const arr = st.tnAns[so] || []
    arr[i] = t.value
    st.tnAns[so] = arr
  } else if (t.type === 'radio') st.tnAns[so] = t.value
  $$('label', box).forEach((l) => l.classList.toggle('on', !!$('input', l)?.checked))
  save()
})
$('#tnList').addEventListener('input', (e) => {
  const t = e.target
  if (t.dataset.dk && st.stage === 'tn') { st.tnAns[t.dataset.dk] = t.value; save() }
})
function startTN() {
  renderWho()
  show('scrTN')
  renderQuiz()
  runClock('Phần I còn', st.tnStart + EXAM.phutLT * 60000, () => { toast('Hết giờ phần trắc nghiệm, máy đã tự nộp.'); finishTN(true) })
}
$('#tnSubmit').addEventListener('click', async () => {
  const de = DE[st.de]
  const blank = de.tn.filter((qq) => { const a = st.tnAns[qq[1]]; return qq[0] === 'ds' ? !(a && a[0] && a[1]) : !a }).map((qq) => qq[1])
  const msg = blank.length ? `Em còn bỏ trống câu ${blank.join(', ')}. Vẫn nộp phần trắc nghiệm?` : 'Nộp phần trắc nghiệm? Sau khi nộp em không sửa được nữa.'
  if (await confirmBox('Nộp phần trắc nghiệm', msg)) finishTN(false)
})
function finishTN() {
  if (st.stage !== 'tn') return
  const r = scoreQuiz(st.de, st.tnAns)
  st.tn = { diem: r.diem, chiTiet: r.chiTiet }
  st.stage = 'th'
  st.thStart = Date.now()
  save()
  sendTN()
  startTH()
}

// ================= Phần II =================
const lessons = () => ({ c11: wordLesson(st.de), c12: paintLesson(st.de) })
function startTH() {
  renderWho()
  show('scrTH')
  const ls2 = lessons()
  const base = location.pathname.replace(/kiem-tra\/?(index\.html)?$/, '')
  if (!$('#frC11').src) $('#frC11').src = `${base}?pt=${ls2.c11.id}`
  if (!$('#frC12').src) $('#frC12').src = `${base}ve/?pt=${ls2.c12.id}`
  runClock('Phần II còn', st.thStart + EXAM.phutTH * 60000, () => { toast('Hết giờ! Máy đang tự nộp bài…'); finishTH(true) })
}
$$('.kt-tab').forEach((b) => b.addEventListener('click', () => {
  $$('.kt-tab').forEach((x) => x.classList.toggle('active', x === b))
  $('#frC11').classList.toggle('hidden', b.dataset.q !== 'c11')
  $('#frC12').classList.toggle('hidden', b.dataset.q !== 'c12')
}))
$('#thSubmit').addEventListener('click', async () => {
  if (await confirmBox('Nộp bài', 'Em đã làm xong và đã Lưu cả hai câu thực hành chưa? Nộp bài thì không sửa được nữa.')) finishTH(false)
})
// lấy kết quả từ phần mềm trong khung (chờ khung tải xong)
async function collect(fr) {
  for (let i = 0; i < 60; i++) {
    const api = fr.contentWindow?.ptApi
    if (api) return api.collect()
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('Phần mềm chưa mở xong')
}
let finishing = false
async function finishTH(auto) {
  if (finishing || st.stage === 'done') return
  finishing = true
  clearInterval(tick)
  $('#thSubmit').disabled = true
  toast('Đang thu bài…')
  st.stage = 'done'
  st.doneAt = Date.now()
  save()
  try { $('#frC11').contentWindow?.ptApi?.lock?.() } catch { /* bỏ qua */ }
  try { $('#frC12').contentWindow?.ptApi?.lock?.() } catch { /* bỏ qua */ }
  await sendTH()
  finishing = false
  renderDone()
  void auto
}

// ================= Gửi kết quả =================
const ID = () => `${EXAM.id}-de${st.de}`
const student = () => ({ hoTen: st.hoTen, lop: st.lop })
async function sendTN() {
  if (!cfg?.url || st.sent.tn) return
  const r = await submit(cfg, student(), {
    lesson: null, results: null, docxBlob: null, fileName: '', ext: 'docx',
    extra: { kieu: 'kiemtra', maKT: ID(), de: st.de, soMay: st.soMay, phan: 'tn', diemPhan: st.tn.diem, maBai: `${ID()}:tn`, tenBai: `Lớp 5 · Kiểm tra cuối HK I · Đề ${st.de} · Phần I trắc nghiệm`, dat: st.tn.diem, tong: 5, chiTiet: st.tn.chiTiet },
  })
  st.sent.tn = !!r.ok
  save()
}
async function sendPart(key, fr, title) {
  if (st.sent[key]) return true
  let res
  try {
    res = await collect(fr)
  } catch (err) {
    console.error(err)
    return false
  }
  st.th = st.th || {}
  st.th[key] = res.points
  save()
  if (!cfg?.url) return false
  const max = key === 'c11' ? 2.5 : 2.5
  const diem = Object.values(res.points).reduce((a, b) => a + b, 0)
  const l = lessons()[key]
  const chiTiet = l.steps.map((s, i) => `${s.key}: ${fmtDiem(s.diem * (res.results[i].ok ? 1 : res.results[i].part || 0))}/${fmtDiem(s.diem)} ${res.results[i].ok ? '✓' : '✗ ' + (res.results[i].hint || '')}`).join('\n')
  const r = await submit(cfg, student(), {
    lesson: null, results: null, docxBlob: res.blob, fileName: res.fileName, ext: res.ext,
    extra: { kieu: 'kiemtra', maKT: ID(), de: st.de, soMay: st.soMay, phan: key, diemY: res.points, maBai: `${ID()}:${key}`, tenBai: `Lớp 5 · Kiểm tra cuối HK I · Đề ${st.de} · ${title}`, dat: Math.round(diem * 100) / 100, tong: max, chiTiet },
  })
  st.sent[key] = !!r.ok
  save()
  return r.ok
}
async function sendTH() {
  if (!st.sent.tn && st.tn) await sendTN()
  await sendPart('c11', $('#frC11'), 'Câu 11 Soạn thảo')
  await sendPart('c12', $('#frC12'), 'Câu 12 Vẽ')
}
function renderDone() {
  clearInterval(tick)
  $('#ktClockBox').classList.add('hidden')
  renderWho()
  show('scrDone')
  const t = new Date(st.doneAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  $('#doneText').textContent = `Em đã nộp bài lúc ${t}. Chờ thầy cô hướng dẫn nhé.`
  const miss = ['tn', 'c11', 'c12'].filter((k) => !st.sent[k])
  $('#doneWarn').classList.toggle('hidden', !miss.length)
  $('#resend').classList.toggle('hidden', !miss.length)
  if (miss.length) $('#doneWarn').textContent = cfg?.url ? 'Chưa gửi được bài lên máy chủ (có thể do mạng). Bấm “Gửi lại bài”, hoặc báo thầy cô.' : 'Máy chưa có địa chỉ nộp bài: bài đã lưu trên máy, thầy cô xem ở khu vực Giáo viên.'
}
$('#resend').addEventListener('click', async () => {
  $('#resend').disabled = true
  // khung phần mềm có thể đã đóng do tải lại trang: mở lại để thu bài
  const ls2 = lessons()
  const base = location.pathname.replace(/kiem-tra\/?(index\.html)?$/, '')
  if (!$('#frC11').src) $('#frC11').src = `${base}?pt=${ls2.c11.id}`
  if (!$('#frC12').src) $('#frC12').src = `${base}ve/?pt=${ls2.c12.id}`
  await sendTH()
  $('#resend').disabled = false
  renderDone()
  toast(['tn', 'c11', 'c12'].every((k) => st.sent[k]) ? 'Đã gửi bài thành công.' : 'Vẫn chưa gửi được, thử lại sau nhé.')
})

// ================= Giáo viên =================
$('#gvLink').addEventListener('click', () => {
  const d = $('#pinDialog')
  $('form', d).pin.value = ''
  d.showModal()
  d.onclose = () => { if (d.returnValue === 'ok' && $('form', d).pin.value.trim() === EXAM.pin) openGV(); else if (d.returnValue === 'ok') toast('Sai mã PIN.') }
})
function openGV() {
  const d = $('#gvDialog')
  const tn = st?.tn?.diem
  const th = st?.th ? Object.values(st.th).flatMap((x) => Object.values(x)).reduce((a, b) => a + b, 0) : null
  const pts = { ...(st?.th?.c11 || {}), ...(st?.th?.c12 || {}) }
  const link = (de) => {
    const u = new URL(location.href)
    u.search = ''
    if (cfg?.url) u.searchParams.set('nop', cfg.url)
    if (cfg?.khoa) u.searchParams.set('khoa', cfg.khoa)
    u.searchParams.set('de', de)
    return u.toString()
  }
  $('#gvBody').innerHTML = `
    <h4>Bài trên máy này</h4>
    ${st?.hoTen ? `<p><b>${esc(st.hoTen)}</b> · Lớp ${esc(st.lop)} · Máy ${esc(st.soMay || '–')} · Đề ${st.de} · ${st.stage === 'tn' ? 'đang làm Phần I' : st.stage === 'th' ? 'đang làm Phần II' : 'đã nộp'}</p>
    <table class="kt-gvt"><tr><th>Trắc nghiệm</th><td>${tn != null ? fmtDiem(tn) : '–'} / 5</td></tr>
      ${['11a', '11b', '11c', '11d', '12a', '12b', '12c'].map((k) => `<tr><th>${k}</th><td>${pts[k] != null ? fmtDiem(pts[k]) : '–'}</td></tr>`).join('')}
      <tr><th>Thực hành</th><td>${th != null ? fmtDiem(th) : '–'} / 5</td></tr>
      <tr><th>Tổng</th><td><b>${tn != null ? `${fmtDiem(tn + (th || 0))} → ${roundTT27(tn + (th || 0))}` : '–'}</b></td></tr>
      <tr><th>Đã gửi lên Sheet</th><td>${['tn', 'c11', 'c12'].map((k) => `${k.toUpperCase()} ${st.sent?.[k] ? '✓' : '✗'}`).join(' · ')}</td></tr></table>
    ${st.tn ? `<details><summary>Chi tiết trắc nghiệm</summary><pre>${esc(st.tn.chiTiet)}</pre></details>` : ''}
    <div class="dlg-row">${st.stage !== 'done' ? '<button id="gvFinish">Thu bài ngay</button>' : '<button id="gvResend">Gửi lại lên Sheet</button>'}<button id="gvReset" class="danger">Xoá, cho học sinh mới làm</button></div>`
    : '<p class="muted">Chưa có học sinh làm bài trên máy này.</p>'}
    <h4>Đề và đường link</h4>
    <div class="dlg-row">Đề đang dùng trên máy: <select id="gvDe"><option value="1">Đề số 1</option><option value="2">Đề số 2</option></select></div>
    <div class="dlg-row"><input id="gvLinkOut" readonly><button id="gvCopy">Sao chép</button></div>
    <p class="dlg-note">${cfg?.url ? 'Link đã kèm địa chỉ nộp bài. Mở link này một lần trên mỗi máy (hoặc gửi cho học sinh).' : '⚠ Máy chưa có địa chỉ nộp bài: hãy dán địa chỉ Apps Script bên dưới.'}</p>
    <div class="dlg-row"><input id="gvUrl" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg?.url || '')}"><input id="gvKhoa" placeholder="Mã bảo vệ" value="${esc(cfg?.khoa || '')}" style="max-width:120px"><button id="gvSaveCfg">Lưu</button></div>`
  $('#gvDe', d).value = String(st?.de || deChon())
  const upd = () => ($('#gvLinkOut', d).value = link($('#gvDe', d).value))
  upd()
  $('#gvDe', d).onchange = () => { ls.set('kt:de', +$('#gvDe', d).value); upd(); if (!st) renderStart() }
  $('#gvCopy', d).onclick = async () => { try { await navigator.clipboard.writeText($('#gvLinkOut', d).value); toast('Đã sao chép link.') } catch { $('#gvLinkOut', d).select() } }
  $('#gvSaveCfg', d).onclick = () => { cfg = $('#gvUrl', d).value.trim() ? { url: $('#gvUrl', d).value.trim(), khoa: $('#gvKhoa', d).value.trim() } : null; saveSubmitConfig(cfg); upd(); toast('Đã lưu địa chỉ nộp bài.'); renderStart() }
  if ($('#gvFinish', d)) $('#gvFinish', d).onclick = async () => { d.close(); if (st.stage === 'tn') finishTN(); else finishTH(true) }
  if ($('#gvResend', d)) $('#gvResend', d).onclick = () => { d.close(); $('#resend').click() }
  if ($('#gvReset', d)) $('#gvReset', d).onclick = async () => {
    if (!(await confirmBox('Xoá bài trên máy', `Xoá bài của ${st.hoTen} trên máy này để học sinh khác làm? (Bài đã gửi lên Sheet vẫn còn.)`))) return
    resetMachine()
  }
  $('#gvClose').onclick = () => d.close()
  d.showModal()
}
function resetMachine() {
  // xoá bài thực hành của học sinh trong hai phần mềm
  try {
    for (const k of Object.keys(localStorage)) if (k.includes(`:ex:${EXAM.id}`)) localStorage.removeItem(k)
  } catch { /* bỏ qua */ }
  ls.del(LS)
  endSession()
  location.reload()
}

// ================= Khởi động =================
renderWho()
if (!st) renderStart()
else {
  setUser({ hoTen: st.hoTen, lop: st.lop })
  if (st.stage === 'tn') {
    if (Date.now() > st.tnStart + EXAM.phutLT * 60000) finishTN()
    else startTN()
  } else if (st.stage === 'th') startTH()
  else renderDone()
}
