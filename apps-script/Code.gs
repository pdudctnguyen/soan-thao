/**
 * NHẬN BÀI NỘP — dán toàn bộ file này vào Tiện ích mở rộng → Apps Script của một Google Sheet.
 * Hướng dẫn cài đặt: xem HUONG-DAN-GIAO-VIEN.md
 *
 * Mỗi lần học sinh bấm "Nộp bài":
 *   - thêm một dòng vào trang tính "Kết quả"
 *   - lưu tệp .docx / .xlsx / .pptx / .png vào thư mục Drive "Bài nộp Soạn thảo/<Lớp>/"
 * Trang tính "Bảng điểm" tự tổng hợp điểm cao nhất của mỗi học sinh theo từng bài.
 */

// Mã bảo vệ (tuỳ chọn). Nếu đặt, đường link cho học sinh phải có cùng mã (&khoa=...).
const KHOA = ''

const TEN_THU_MUC = 'Bài nộp Soạn thảo'
const TIEU_DE = ['Thời gian', 'Lớp', 'Họ và tên', 'Mã bài', 'Tên bài', 'Đạt', 'Tổng', 'Điểm (%)', 'Chi tiết', 'Tệp bài làm']

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const d = JSON.parse(e.postData.contents)
    if (KHOA && d.khoa !== KHOA) return traLoi({ ok: false, loi: 'Sai mã bảo vệ.' })
    if (!d.hoTen || !d.lop) return traLoi({ ok: false, loi: 'Thiếu họ tên hoặc lớp.' })

    // chống ghi trùng khi trình duyệt gửi lại
    const cache = CacheService.getScriptCache()
    if (d.maNop && cache.get(d.maNop)) return traLoi({ ok: true, trung: true })

    let link = ''
    if (d.tep) {
      const thuMuc = layThuMuc(sachTen(d.lop))
      const MIME = {
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        png: 'image/png',
        jpg: 'image/jpeg',
      }
      const duoi = MIME[d.duoiTep] ? d.duoiTep : 'docx'
      const mime = MIME[duoi]
      const ten = `${sachTen(d.lop)} - ${sachTen(d.hoTen)} - ${sachTen(d.tenTep || d.maBai)} - ${Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd-MM HH.mm')}.${duoi}`
      const blob = Utilities.newBlob(Utilities.base64Decode(d.tep), mime, ten)
      link = thuMuc.createFile(blob).getUrl()
    }

    const sheet = layTrang('Kết quả')
    const diem = d.tong ? Math.round((d.dat / d.tong) * 100) : ''
    sheet.appendRow([new Date(), d.lop.trim(), chuanTen(d.hoTen), d.maBai, d.tenBai, d.dat ?? '', d.tong ?? '', diem, d.chiTiet || '', link])
    if (d.kieu === 'kiemtra') ghiKiemTra(d, link)
    if (d.maNop) cache.put(d.maNop, '1', 21600)
    return traLoi({ ok: true })
  } catch (err) {
    return traLoi({ ok: false, loi: String(err) })
  } finally {
    lock.releaseLock()
  }
}

function doGet() {
  return traLoi({ ok: true, thongBao: 'Địa chỉ nộp bài đang hoạt động.' })
}

// Chạy hàm này MỘT LẦN trong trình soạn Apps Script để tạo trang tính và cấp quyền.
function caiDat() {
  layTrang('Kết quả')
  let bd = SpreadsheetApp.getActive().getSheetByName('Bảng điểm')
  if (!bd) bd = SpreadsheetApp.getActive().insertSheet('Bảng điểm')
  bd.clear()
  // setFormula luôn dùng dấu phẩy kiểu tiếng Anh, bất kể ngôn ngữ của trang tính
  bd.getRange('A1').setFormula(
    "=IFERROR(QUERY('Kết quả'!A:H, \"select B, C, max(H) where B is not null and H is not null group by B, C pivot E label B 'Lớp', C 'Họ và tên'\", 1), \"Chưa có bài nộp\")",
  )
  bd.getRange('1:1').setWrap(true).setFontWeight('bold')
  bd.setFrozenRows(1)
  bd.setFrozenColumns(2)
  layThuMuc('_kiem-tra-quyen').setTrashed(true)
}

function layTrang(ten) {
  const ss = SpreadsheetApp.getActive()
  let sh = ss.getSheetByName(ten)
  if (!sh) {
    sh = ss.insertSheet(ten, 0)
    sh.appendRow(TIEU_DE)
    sh.getRange(1, 1, 1, TIEU_DE.length).setFontWeight('bold').setBackground('#dce6f4')
    sh.setFrozenRows(1)
    sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm')
    sh.setColumnWidth(3, 180)
    sh.setColumnWidth(5, 320)
    sh.setColumnWidth(9, 320)
  }
  return sh
}

function layThuMuc(con) {
  const goc = timHoacTao(DriveApp.getRootFolder(), TEN_THU_MUC)
  return timHoacTao(goc, con)
}
function timHoacTao(cha, ten) {
  const it = cha.getFoldersByName(ten)
  return it.hasNext() ? it.next() : cha.createFolder(ten)
}

function sachTen(s) {
  return String(s || '').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 60) || 'khong-ten'
}
// ---------- Bài kiểm tra (trắc nghiệm + thực hành): mỗi học sinh một dòng ở trang “Kiểm tra” ----------
const KT_COT = ['Cập nhật', 'Mã kiểm tra', 'Đề', 'Lớp', 'Họ và tên', 'Số máy', 'TN (5đ)', '11a', '11b', '11c', '11d', '12a', '12b', '12c',
  'TH (5đ)', 'Tổng', 'Điểm (làm tròn)', 'GV sửa điểm', 'Điểm chính thức', 'Chi tiết trắc nghiệm', 'Bài câu 11', 'Bài câu 12', 'Chi tiết thực hành']
const KT_Y = { '11a': 7, '11b': 8, '11c': 9, '11d': 10, '12a': 11, '12b': 12, '12c': 13 }
function ghiKiemTra(d, link) {
  const ss = SpreadsheetApp.getActive()
  let sh = ss.getSheetByName('Kiểm tra')
  if (!sh) {
    sh = ss.insertSheet('Kiểm tra', 0)
    sh.appendRow(KT_COT)
    sh.getRange(1, 1, 1, KT_COT.length).setFontWeight('bold').setBackground('#fde9d9').setWrap(true)
    sh.setFrozenRows(1)
    sh.setFrozenColumns(5)
    sh.getRange('R:R').setBackground('#fff8dc')
  }
  const lop = String(d.lop).trim().toUpperCase()
  const ten = chuanTen(d.hoTen)
  const key = [d.maKT, lop, ten.toLowerCase()].join('|')
  const data = sh.getDataRange().getValues()
  let row = 0
  for (let i = 1; i < data.length; i++) if ([data[i][1], String(data[i][3]).toUpperCase(), String(data[i][4]).toLowerCase()].join('|') === key) row = i + 1
  if (!row) {
    sh.appendRow([new Date(), d.maKT, d.de, lop, ten])
    row = sh.getLastRow()
  }
  const r = sh.getRange(row, 1, 1, KT_COT.length).getValues()[0]
  r[0] = new Date()
  r[2] = d.de
  if (d.soMay) r[5] = d.soMay
  if (d.phan === 'tn') { r[6] = d.diemPhan; r[19] = d.chiTiet || '' }
  for (const k in (d.diemY || {})) if (k in KT_Y) r[KT_Y[k]] = d.diemY[k]
  if (d.phan === 'c11') { r[20] = link; r[22] = [String(r[22] || '').split('\n').filter((x) => x && !x.startsWith('11')).join('\n'), d.chiTiet].filter(String).join('\n') }
  if (d.phan === 'c12') { r[21] = link; r[22] = [String(r[22] || '').split('\n').filter((x) => x && !x.startsWith('12')).join('\n'), d.chiTiet].filter(String).join('\n') }
  let th = 0
  for (const k in KT_Y) th += Number(r[KT_Y[k]]) || 0
  r[14] = Math.round(th * 100) / 100
  const tong = (Number(r[6]) || 0) + th
  r[15] = Math.round(tong * 100) / 100
  r[16] = Math.min(10, Math.max(1, Math.floor(tong + 0.5 + 1e-9))) // làm tròn theo TT27, không cho điểm 0
  sh.getRange(row, 1, 1, KT_COT.length).setValues([r])
  sh.getRange(row, 19).setFormula('=IF(R' + row + '<>"",R' + row + ',Q' + row + ')')
}

function chuanTen(s) {
  return String(s).trim().replace(/\s+/g, ' ')
}
function traLoi(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
