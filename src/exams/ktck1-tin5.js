// Đề kiểm tra định kì cuối HK I – Tin học 5 – năm học 2026–2027 (KNTT, Bài 1 → Bài 8A).
// Chuyển từ _build/k5_data.py của giáo viên. Trắc nghiệm 5 điểm (15 phút) + thực hành 5 điểm (20 phút).
// Câu 11 làm trong phần mềm Soạn thảo, câu 12 làm trong phần mềm Vẽ; máy chấm theo Hướng dẫn chấm.
import sachVo from './assets/SachVo.png'
import cayXanh from './assets/CayXanh.png'

export const EXAM = {
  id: 'ktck1-tin5-2627',
  title: 'Kiểm tra định kì cuối học kì I – Tin học 5',
  namHoc: '2026 - 2027',
  phutLT: 15,
  phutTH: 20,
  pin: '2026',
}
export const NGUON_ANH = 'Nguồn ảnh: Tranh vẽ minh hoạ do giáo viên Tin học Trường TH và THCS Đức Trí thực hiện, dùng cho bài kiểm tra cuối học kì I, năm học 2026 - 2027.'

export const DE = {
  1: {
    word: {
      file: 'NgayHoiDocSach.odt', base: 'NgayHoiDocSach', anh: 'SachVo.png', anhSrc: sachVo,
      font: 'Arial', mau: 'đỏ', mauTen: 'màu đỏ', kieu: 'move',
      tieuDe: 'NGÀY HỘI ĐỌC SÁCH CỦA LỚP EM',
      doan: [
        'Sáng thứ Sáu vừa qua, lớp em tổ chức Ngày hội đọc sách tại thư viện trường. Mỗi bạn mang đến một cuốn sách yêu thích để giới thiệu và trao đổi với các bạn trong lớp.',
        'Các bạn được chia thành bốn nhóm. Mỗi nhóm chọn một cuốn sách hay, cùng đọc rồi kể lại nội dung chính bằng lời văn của mình. Nhóm em giới thiệu cuốn truyện về những người bạn nhỏ yêu thiên nhiên.',
        'Cuối buổi, cô giáo trao giấy khen cho nhóm kể chuyện hấp dẫn nhất. Em thấy đọc sách giúp em biết thêm nhiều điều bổ ích và thêm yêu quý những người bạn của mình.',
      ],
      cauNoi: 'Mỗi ngày đọc một trang sách, mỗi ngày thêm một điều hay.',
      yeuCau: [
        ['a', 0.5, 'Tìm và mở tệp NgayHoiDocSach có sẵn trên máy.'],
        ['b', 0.75, 'Định dạng dòng tiêu đề: phông chữ Arial, cỡ chữ 16, chữ đậm, màu đỏ. Các đoạn còn lại: cỡ chữ 14.'],
        ['c', 0.5, 'Di chuyển dòng câu nói ở cuối văn bản lên ngay dưới dòng tiêu đề.'],
        ['d', 0.75, 'Chèn ảnh SachVo có sẵn trên máy vào văn bản, cho chữ bao quanh ảnh. Ở cuối văn bản, ghi nguồn ảnh theo tệp NguonAnh. Lưu văn bản với tên NgayHoiDocSach_TenEm (ví dụ NgayHoiDocSach_An).'],
      ],
    },
    paint: {
      ten: 'Xóm nhỏ của em', base: 'XomNho', chu: 'Xóm nhỏ của em', vat: 'nhà', soBan: 2,
      hinh: [['rect', 'roundRect'], ['triangle', 'rightTriangle']],
      yeuCau: [
        ['a', 0.75, 'Vẽ một ngôi nhà gồm thân nhà hình chữ nhật và mái nhà hình tam giác.'],
        ['b', 0.5, 'Tô màu thân nhà và mái nhà khác màu nhau; vẽ thêm ông mặt trời hình tròn màu vàng.'],
        ['c', 1.25, 'Dùng công cụ chọn sao chép ngôi nhà thành hai ngôi nhà, sắp xếp cân đối, không chồng lên nhau; viết dòng chữ "Xóm nhỏ của em". Lưu tranh với tên XomNho_TenEm.'],
      ],
    },
    tn: [
      ['tn', 1, 'Việc nào sau đây máy tính có trí tuệ nhân tạo (AI) làm được để giúp con người?', ['Ăn sáng thay em.', 'Nhận ra khuôn mặt để mở khoá điện thoại.', 'Ngủ trưa thay em.', 'Chơi nhảy dây cùng các bạn.'], 'B'],
      ['tn', 2, 'Khi xem một website, em dùng công cụ nào để tìm nhanh thông tin cần thiết trên website đó?', ['Ô tìm kiếm có biểu tượng kính lúp.', 'Thanh cuộn ở bên phải màn hình.', 'Nút đóng cửa sổ.', 'Biểu tượng loa ở góc màn hình.'], 'A'],
      ['tn', 3, 'Lớp em chuẩn bị đi tham quan Bảo tàng Điêu khắc Chăm Đà Nẵng. Thông tin nào sau đây KHÔNG cần tìm kiếm?', ['Giờ mở cửa của bảo tàng.', 'Đường đi từ trường đến bảo tàng.', 'Dự báo thời tiết ngày đi tham quan.', 'Giá vé xem phim ở rạp gần nhà em.'], 'D'],
      ['dk', 4, 'Điền từ thích hợp vào chỗ chấm:', 'Muốn AI nhận biết được con mèo, người ta cho AI học từ thật nhiều ......................... về con mèo.', ['hình ảnh', 'ví dụ', 'dữ liệu', 'ảnh']],
      ['tn', 5, 'Thư mục nằm bên trong một thư mục khác được gọi là gì?', ['Tệp.', 'Ổ đĩa.', 'Thư mục con.', 'Biểu tượng.'], 'C'],
      ['ds', 6, 'Ghi Đ vào ô trống trước việc làm đúng, ghi S vào ô trống trước việc làm sai:', [['Mở xem tin nhắn trong điện thoại của bạn khi bạn chưa cho phép.', false], ['Dùng ảnh bạn chụp sau khi đã xin phép bạn và ghi rõ nguồn.', true]]],
      ['tn', 7, 'Muốn di chuyển một đoạn văn bản đến vị trí khác, sau khi chọn đoạn văn bản em thực hiện:', ['Nhấn Ctrl+C, đặt con trỏ ở vị trí mới, nhấn Ctrl+V.', 'Nhấn Ctrl+X, đặt con trỏ ở vị trí mới, nhấn Ctrl+V.', 'Nhấn phím Delete.', 'Nhấn Ctrl+A.'], 'B'],
      ['tn', 8, 'Trong phần mềm soạn thảo, nút lệnh B (Ctrl+B) dùng để làm gì?', ['Làm cho chữ đậm.', 'Làm cho chữ nghiêng.', 'Gạch chân chữ.', 'Đổi màu chữ.'], 'A'],
      ['tn', 9, 'Trong phần mềm vẽ, công cụ Tẩy dùng để làm gì?', ['Tô màu cho một vùng.', 'Viết chữ lên tranh.', 'Lưu tranh vào máy tính.', 'Xoá một phần hình vẽ.'], 'D'],
      ['tn', 10, 'Bạn Nam tìm được một bức ảnh rất đẹp về cầu Rồng trên một website và muốn đưa vào bài trình chiếu giới thiệu Đà Nẵng của nhóm. Nam nên làm gì?', ['Tải ảnh về dùng ngay vì ảnh đã có trên Internet.', 'Dùng ảnh và ghi tên mình là người chụp ảnh.', 'Xin phép tác giả, khi được dùng thì ghi rõ nguồn ảnh.', 'Cắt bỏ phần chữ kí của tác giả trên ảnh rồi dùng.'], 'C'],
    ],
  },
  2: {
    word: {
      file: 'TrongCayXanh.odt', base: 'TrongCayXanh', anh: 'CayXanh.png', anhSrc: cayXanh,
      font: 'Tahoma', mau: 'xanh lá', mauTen: 'màu xanh lá', kieu: 'copy',
      tieuDe: 'TRỒNG CÂY XANH Ở TRƯỜNG EM',
      doan: [
        'Hưởng ứng phong trào "Trường học xanh, sạch, đẹp", sáng Chủ nhật vừa qua, các bạn học sinh khối 5 cùng thầy cô trồng thêm cây xanh trong sân trường.',
        'Mỗi lớp nhận chăm sóc một bồn cây. Các bạn chia nhau xới đất, tưới nước và làm biển tên cho từng cây. Lớp em trồng hai cây bằng lăng ở góc sân gần thư viện.',
        'Từ nay, mỗi tuần lớp em phân công các tổ thay nhau tưới cây và nhặt lá rụng. Em mong những hàng cây sẽ lớn nhanh, cho bóng mát để chúng em vui chơi.',
      ],
      cauNoi: 'Mỗi cây xanh là một mầm sống, hãy cùng nhau chăm sóc.',
      yeuCau: [
        ['a', 0.5, 'Tìm và mở tệp TrongCayXanh có sẵn trên máy.'],
        ['b', 0.75, 'Định dạng dòng tiêu đề: phông chữ Tahoma, cỡ chữ 16, chữ đậm, màu xanh lá. Các đoạn còn lại: cỡ chữ 14.'],
        ['c', 0.5, 'Sao chép dòng khẩu hiệu ở cuối văn bản, đặt thêm vào ngay dưới dòng tiêu đề (dòng ở cuối vẫn giữ nguyên).'],
        ['d', 0.75, 'Chèn ảnh CayXanh có sẵn trên máy vào văn bản, cho chữ bao quanh ảnh. Ở cuối văn bản, ghi nguồn ảnh theo tệp NguonAnh. Lưu văn bản với tên TrongCayXanh_TenEm (ví dụ TrongCayXanh_Binh).'],
      ],
    },
    paint: {
      ten: 'Hàng cây xanh', base: 'HangCay', chu: 'Hàng cây xanh', vat: 'cây', soBan: 3,
      hinh: [['rect', 'roundRect'], ['ellipse']],
      yeuCau: [
        ['a', 0.75, 'Vẽ một cái cây gồm thân cây hình chữ nhật và tán cây hình tròn.'],
        ['b', 0.5, 'Tô thân cây màu nâu, tán cây màu xanh lá; vẽ thêm một đám mây hình tròn màu xanh da trời.'],
        ['c', 1.25, 'Dùng công cụ chọn sao chép cái cây thành ba cây xếp thành hàng, không chồng lên nhau; viết dòng chữ "Hàng cây xanh". Lưu tranh với tên HangCay_TenEm.'],
      ],
    },
    tn: [
      ['tn', 1, 'Công cụ nào sau đây có sử dụng trí tuệ nhân tạo (AI) để giúp con người?', ['Thước kẻ để đo độ dài.', 'Ứng dụng dịch câu nói tiếng Việt sang tiếng Anh trên điện thoại.', 'Đồng hồ cát.', 'Quyển từ điển in trên giấy.'], 'B'],
      ['tn', 2, 'Địa chỉ của website em đang xem (ví dụ nchmf.gov.vn) được hiển thị ở đâu trên cửa sổ trình duyệt?', ['Thanh địa chỉ.', 'Thanh tác vụ ở cuối màn hình.', 'Hộp màu.', 'Thùng rác.'], 'A'],
      ['tn', 3, 'Em muốn dùng máy tìm kiếm để tìm các điểm tham quan ở Hội An. Từ khoá nào sau đây phù hợp nhất?', ['Tham quan.', 'Hội An.', 'Du lịch.', 'Các điểm tham quan ở Hội An.'], 'D'],
      ['dk', 4, 'Điền từ thích hợp vào chỗ chấm:', 'AI học từ dữ liệu nên AI cũng có thể trả lời ......................... . Vì vậy, em cần kiểm tra lại câu trả lời của AI.', ['sai', 'nhầm', 'chưa đúng', 'không đúng']],
      ['tn', 5, 'Muốn tạo một thư mục mới trong thư mục Tài liệu, em mở thư mục Tài liệu, nháy nút phải chuột vào vùng trống rồi chọn lệnh nào?', ['Xoá (Delete).', 'Đổi tên (Rename).', 'Tạo thư mục mới (New Folder).', 'Sao chép (Copy).'], 'C'],
      ['ds', 6, 'Ghi Đ vào ô trống trước việc làm đúng, ghi S vào ô trống trước việc làm sai:', [['Sao chép tệp bài làm của bạn để nộp khi bạn chưa đồng ý.', false], ['Ghi rõ tên tác giả bài thơ khi chép bài thơ đó lên báo tường của lớp.', true]]],
      ['tn', 7, 'Muốn sao chép một dòng chữ đến vị trí khác, sau khi chọn dòng chữ em thực hiện:', ['Nhấn Ctrl+X, đặt con trỏ ở vị trí mới, nhấn Ctrl+V.', 'Nhấn phím Backspace.', 'Nhấn Ctrl+C, đặt con trỏ ở vị trí mới, nhấn Ctrl+V.', 'Nhấn Ctrl+S.'], 'C'],
      ['tn', 8, 'Muốn làm cho chữ đã chọn trở thành chữ nghiêng, em nhấn tổ hợp phím nào?', ['Ctrl+B.', 'Ctrl+I.', 'Ctrl+U.', 'Ctrl+S.'], 'B'],
      ['tn', 9, 'Trong phần mềm vẽ, muốn tô màu cho tán cây đã vẽ (vùng khép kín), em dùng công cụ nào?', ['Công cụ tô màu (thùng sơn).', 'Công cụ tẩy.', 'Công cụ viết chữ.', 'Công cụ chọn.'], 'A'],
      ['tn', 10, 'Giờ ra chơi, bạn Lan quên đăng xuất tài khoản thư điện tử trên máy tính ở phòng Tin học. Bạn Minh ngồi cạnh nên làm gì?', ['Mở xem thư và các tệp của Lan cho vui.', 'Dùng tài khoản của Lan gửi thư trêu các bạn.', 'Đổi mật khẩu tài khoản của Lan.', 'Không xem thư, báo cho Lan biết để Lan đăng xuất tài khoản.'], 'D'],
    ],
  },
}

// ---------------- tiện ích ----------------
export const plain = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()
export const ascii = (s) => plain(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',')
export const fmtDiem = fmt
// Làm tròn điểm toàn bài theo TT27: từ 0,5 làm tròn lên; không cho điểm 0
export const roundTT27 = (x) => Math.min(10, Math.max(1, Math.floor(x + 0.5 + 1e-9)))
// tên lưu đúng dạng Goc_TenEm
export function savedNameOk(name, base) {
  const n = ascii(name).replace(/\.(odt|docx|png|jpg)$/, '').replace(/\s+/g, '')
  return new RegExp(`^${ascii(base)}_[a-z0-9]+$`).test(n)
}

// ---------------- Phần I: chấm trắc nghiệm ----------------
export function scoreQuiz(de, ans) {
  const out = []
  let diem = 0
  for (const q of DE[de].tn) {
    const [kind, so] = q
    const a = ans[so]
    let d = 0
    let ghi = ''
    if (kind === 'tn') {
      d = a === q[4] ? 0.5 : 0
      ghi = `${a || '–'}${d ? ' ✓' : ` ✗ (đ/a ${q[4]})`}`
    } else if (kind === 'dk') {
      const t = ascii(a || '')
      d = t && q[4].some((w) => t.includes(ascii(w))) ? 0.5 : 0
      ghi = `"${a || ''}"${d ? ' ✓' : ' ✗ (GV xem lại)'}`
    } else if (kind === 'ds') {
      q[3].forEach(([, dung], i) => { if ((a || [])[i] === (dung ? 'Đ' : 'S')) d += 0.25 })
      ghi = `${(a || []).map((x) => x || '–').join(',')} → ${fmt(d)}`
    }
    diem += d
    out.push({ so, d, ghi })
  }
  return { diem, chiTiet: out.map((x) => `Câu ${x.so}: ${x.ghi}`).join('\n'), cau: out }
}

// ---------------- Câu 11: đề bài cho phần mềm Soạn thảo ----------------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
export function wordStartHtml(w) {
  // giống tệp .odt gốc: phông Calibri, cỡ 13, tiêu đề chưa định dạng
  const p = (t) => `<p><span style="font-family: Calibri; font-size: 13pt">${esc(t)}</span></p>`
  return [w.tieuDe, ...w.doan, w.cauNoi].map(p).join('')
}
const realBlocks = (info) => info.blocks.filter((b) => !b.inTable && b.text.replace(/[￼]/g, '').trim())
const sizeOf = (m) => parseFloat(m.fontSize) || 14
export function wordLesson(de) {
  const w = DE[de].word
  const pre = (t) => plain(t).slice(0, 24)
  const isTitle = (b) => plain(b.text).includes(plain(w.tieuDe))
  const step = (key, diem, text, fn) => ({ key: `11${key}`, diem, text: `<b>${key})</b> ${text} <i>(${fmt(diem)} điểm)</i>`, check: { type: 'custom', fn } })
  return {
    id: `${EXAM.id}-de${de}-c11`, lop: 5, bai: `Kiểm tra cuối HK I · Đề ${de}`, title: 'Câu 11. Soạn thảo văn bản (2,5 điểm)',
    intro: 'Làm các yêu cầu dưới đây. Mở tệp có sẵn: <b>Tệp → Mở tệp có sẵn</b>. Lưu bài: <b>Tệp → Lưu</b> (hoặc Ctrl+S).',
    pt: {
      files: [
        { name: w.file, kind: 'doc', html: wordStartHtml(w) },
        { name: w.anh, kind: 'image', src: w.anhSrc },
        { name: 'NguonAnh.txt', kind: 'text', text: NGUON_ANH },
        { name: 'GioiThieuTruong.odt', kind: 'doc', html: '<p>Giới thiệu về trường em.</p>' },
        { name: 'ThoiKhoaBieu.odt', kind: 'doc', html: '<p>Thời khoá biểu lớp 5.</p>' },
      ],
      saveBase: w.base,
    },
    steps: [
      step('a', 0.5, w.yeuCau[0][2], (info, x) => {
        const ok = plain(x.pt?.opened || '') === plain(w.file) && info.blocks.some(isTitle)
        return { ok, hint: 'Chưa mở đúng tệp.' }
      }),
      step('b', 0.5, `Tiêu đề: phông ${w.font}, cỡ 16, đậm, ${w.mauTen}.`, (info) => {
        const t = info.blocks.find(isTitle)
        const ch = (t?.chars || []).filter((c) => c.c.trim())
        if (!ch.length) return { ok: false, hint: 'Không thấy dòng tiêu đề.' }
        let n = 0
        if (ch.every((c) => String(c.marks.fontFamily || '').replace(/["']/g, '').toLowerCase().startsWith(w.font.toLowerCase()))) n++
        if (ch.every((c) => Math.abs(sizeOf(c.marks) - 16) < 0.5)) n++
        if (ch.every((c) => c.marks.bold)) n++
        if (ch.every((c) => x2family(c.marks.color) === w.mau)) n++
        return { ok: n === 4, part: n >= 2 ? 0.5 : 0, hint: `Tiêu đề đúng ${n}/4 yêu cầu.` }
      }),
      step('b', 0.25, 'Các đoạn còn lại cỡ chữ 14.', (info) => {
        const keys = [...w.doan, w.cauNoi].map(pre)
        const bs = info.blocks.filter((b) => keys.some((k) => plain(b.text).startsWith(k)))
        const ok = bs.length >= keys.length && bs.every((b) => b.chars.filter((c) => c.c.trim()).every((c) => Math.abs(sizeOf(c.marks) - 14) < 0.5))
        return { ok, hint: 'Các đoạn còn lại chưa đúng cỡ 14.' }
      }),
      step('c', 0.5, w.yeuCau[2][2], (info) => {
        const bs = realBlocks(info)
        const ti = bs.findIndex(isTitle)
        const has = (b) => b && plain(b.text).includes(plain(w.cauNoi))
        const under = ti >= 0 && has(bs[ti + 1])
        const n = bs.filter(has).length
        if (w.kieu === 'move') return { ok: under && n === 1, part: under && n >= 2 ? 0.5 : 0, hint: under ? 'Câu nói vẫn còn ở cuối (đã sao chép thay vì di chuyển).' : 'Câu nói chưa nằm ngay dưới tiêu đề.' }
        return { ok: under && n >= 2, part: under && n === 1 ? 0.5 : 0, hint: under ? 'Khẩu hiệu ở cuối đã mất (di chuyển thay vì sao chép).' : 'Khẩu hiệu chưa có ngay dưới tiêu đề.' }
      }),
      step('d', 0.25, 'Có ảnh trong văn bản và chữ bao quanh ảnh.', (info) => ({ ok: info.imageList.some((a) => ['left', 'right'].includes(a.wrap)), hint: info.images ? 'Ảnh chưa đặt kiểu chữ bao quanh.' : 'Chưa chèn ảnh.' })),
      step('d', 0.25, 'Có dòng ghi nguồn ảnh ở cuối văn bản.', (info) => {
        const bs = realBlocks(info).slice(-2)
        const ok = bs.some((b) => { const t = ascii(b.text); return t.includes('nguon') && (t.includes('duc tri') || t.includes('minh hoa')) })
        return { ok, hint: 'Chưa có dòng nguồn ảnh ở cuối văn bản.' }
      }),
      step('d', 0.25, `Lưu đúng tên ${w.base}_TenEm.`, (info, x) => ({ ok: savedNameOk(x.pt?.savedName || '', w.base), hint: `Tên đã lưu: “${x.pt?.savedName || '(chưa lưu)'}”.` })),
    ],
  }
}
// nhóm màu (dùng cho chấm chữ trong Soạn thảo)
function x2family(css) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(css || '').trim())
  let r, g, b
  if (m) { const n = parseInt(m[1], 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255 } else {
    const mm = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(css || ''))
    if (!mm) return css ? null : 'đen'
    ;[r, g, b] = mm.slice(1).map(Number)
  }
  return pixelFamily(r, g, b)
}
export function pixelFamily(r, g, b) {
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  const d = max - min
  if (d < 0.12) return l < 0.25 ? 'đen' : l > 0.85 ? 'trắng' : 'xám'
  const s = d / (1 - Math.abs(2 * l - 1))
  let h
  if (max === R) h = ((G - B) / d) % 6
  else if (max === G) h = (B - R) / d + 2
  else h = (R - G) / d + 4
  h = (h * 60 + 360) % 360
  if (h < 15 || h >= 335) return l > 0.72 ? 'hồng' : 'đỏ'
  if (h < 45) return l < 0.35 || s < 0.6 ? 'nâu' : 'cam'
  if (h < 70) return 'vàng'
  if (h < 165) return 'xanh lá'
  if (h < 255) return 'xanh dương'
  if (h < 290) return 'tím'
  return 'hồng'
}

// ---------------- Câu 12: đề bài cho phần mềm Vẽ ----------------
const area = (b) => Math.max(0, b.w) * Math.max(0, b.h)
const inter = (a, b) => area({ w: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) })
const union = (list) => { const x = Math.min(...list.map((o) => o.x)); const y = Math.min(...list.map((o) => o.y)); return { x, y, w: Math.max(...list.map((o) => o.x + o.w)) - x, h: Math.max(...list.map((o) => o.y + o.h)) - y } }
function famAt(pic, x, y) {
  const r = 3
  const d = pic.ctx.getImageData(Math.max(0, Math.round(x - r)), Math.max(0, Math.round(y - r)), r * 2, r * 2).data
  const cnt = {}
  for (let i = 0; i < d.length; i += 4) { const f = pixelFamily(d[i], d[i + 1], d[i + 2]); cnt[f] = (cnt[f] || 0) + 1 }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0]
}
export function paintLesson(de) {
  const p = DE[de].paint
  const shapes = (pic, kinds) => pic.log.filter((o) => o.t === 'shape' && kinds.includes(o.s))
  const step = (key, diem, text, fn) => ({ key: `12${key}`, diem, text: `<b>${key})</b> ${text} <i>(${fmt(diem)} điểm)</i>`, check: { type: 'custom', fn } })
  // vật mẫu (ngôi nhà / cái cây) = hình đầu tiên của mỗi loại
  const model = (pic) => {
    const a = shapes(pic, p.hinh[0])[0]
    const b = shapes(pic, p.hinh[1]).find((o) => !a || inter(o, { x: a.x - a.w, y: a.y - a.h * 2, w: a.w * 3, h: a.h * 3 }) > 0) || shapes(pic, p.hinh[1])[0]
    return { a, b, box: a && b ? union([a, b]) : a || b }
  }
  const copies = (pic, m) => pic.log.filter((o) => o.t === 'move' && o.pasted && m.box && area(o) >= area(m.box) * 0.5)
  return {
    id: `${EXAM.id}-de${de}-c12`, lop: 5, bai: `Kiểm tra cuối HK I · Đề ${de}`, title: `Câu 12. Vẽ tranh “${p.ten}” (2,5 điểm)`,
    intro: 'Làm các yêu cầu dưới đây. Lưu tranh: <b>Tệp → Lưu</b> (hoặc Ctrl+S) rồi gõ tên tệp.',
    pt: { saveBase: p.base },
    steps: [
      step('a', 0.75, p.yeuCau[0][2], (pic) => {
        const m = model(pic)
        const n = (m.a ? 1 : 0) + (m.b ? 1 : 0)
        return { ok: n === 2, part: n === 1 ? 1 / 3 : 0, hint: n ? 'Mới vẽ được một hình.' : 'Chưa vẽ hình.' }
      }),
      step('b', 0.25, de === 1 ? 'Thân nhà và mái nhà tô hai màu khác nhau.' : 'Thân cây màu nâu, tán cây màu xanh lá.', (pic) => {
        const m = model(pic)
        if (!m.a || !m.b) return { ok: false, hint: 'Chưa đủ hai phần để tô màu.' }
        const fa = famAt(pic, m.a.x + m.a.w / 2, m.a.y + m.a.h / 2)
        const fb = de === 1 ? famAt(pic, m.b.x + m.b.w / 2, m.b.y + m.b.h * 0.7) : famAt(pic, m.b.x + m.b.w / 2, m.b.y + m.b.h / 2)
        if (de === 1) return { ok: fa !== fb && fa !== 'trắng' && fb !== 'trắng', hint: `Màu thân: ${fa}, mái: ${fb}.` }
        return { ok: fa === 'nâu' && fb === 'xanh lá', hint: `Màu thân: ${fa}, tán: ${fb}.` }
      }),
      step('b', 0.25, de === 1 ? 'Có ông mặt trời hình tròn màu vàng.' : 'Có đám mây hình tròn màu xanh da trời.', (pic) => {
        const want = de === 1 ? 'vàng' : 'xanh dương'
        const m = model(pic)
        const ok = shapes(pic, ['ellipse']).some((o) => o !== m.b && famAt(pic, o.x + o.w / 2, o.y + o.h / 2) === want)
        return { ok, hint: `Chưa có hình tròn màu ${de === 1 ? 'vàng' : 'xanh da trời'}.` }
      }),
      step('c', 0.5, `Có ${p.soBan === 2 ? 'hai ngôi nhà' : 'ba cây'} giống nhau tạo bằng sao chép.`, (pic) => {
        const n = copies(pic, model(pic)).length
        return { ok: n >= p.soBan - 1, part: n >= 1 ? 0.5 : 0, hint: n ? `Mới sao chép thêm ${n} ${p.vat}.` : 'Chưa dùng công cụ Chọn để sao chép (Ctrl+C, Ctrl+V rồi kéo sang chỗ khác).' }
      }),
      step('c', 0.25, 'Sắp xếp cân đối, không chồng lên nhau.', (pic) => {
        const m = model(pic)
        const cs = copies(pic, m)
        if (cs.length < p.soBan - 1) return { ok: false, hint: `Chưa đủ ${p.soBan} ${p.vat}.` }
        const boxes = [m.box, ...cs]
        let ok = true
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (inter(boxes[i], boxes[j]) > area(boxes[i]) * 0.05) ok = false
        return { ok, hint: `Các ${p.vat} còn chồng lên nhau.` }
      }),
      step('c', 0.25, `Có dòng chữ “${p.chu}”.`, (pic) => ({ ok: pic.log.some((o) => o.t === 'text' && plain(o.text).includes(plain(p.chu))), hint: `Chưa có dòng chữ “${p.chu}”.` })),
      step('c', 0.25, `Lưu đúng tên ${p.base}_TenEm.`, (pic) => ({ ok: savedNameOk(pic.savedName || '', p.base), hint: `Tên đã lưu: “${pic.savedName || '(chưa lưu)'}”.` })),
    ],
  }
}
export const examLessons = () => [1, 2].flatMap((d) => [wordLesson(d), paintLesson(d)])
// điểm theo từng ý (11a, 11b…) từ kết quả chấm
export function pointsByKey(lesson, results) {
  const out = {}
  lesson.steps.forEach((s, i) => {
    const r = results[i] || {}
    const v = s.diem * (r.ok ? 1 : r.part || 0)
    out[s.key] = Math.round(((out[s.key] || 0) + v) * 100) / 100
  })
  return out
}
