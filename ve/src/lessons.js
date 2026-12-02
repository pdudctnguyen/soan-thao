// Bài tập Vẽ — Tin học 5 Kết nối tri thức, Bài 8A “Làm quen với phần mềm đồ hoạ”
// (vẽ hình, tô màu, viết chữ; ví dụ thiệp sinh nhật, cột đèn giao thông) và bài luyện thêm.

// tranh nét có sẵn để tô màu
function houseOutline(ctx, W, H) {
  ctx.save()
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  const line = (pts, close = false) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); ctx.stroke() }
  line([[0, 470], [W, 470]]) // mặt đất
  line([[300, 260], [600, 260], [600, 470], [300, 470]], true) // thân nhà
  line([[270, 262], [450, 130], [630, 262]], true) // mái
  line([[420, 360], [480, 360], [480, 470], [420, 470]], true) // cửa
  line([[330, 300], [390, 300], [390, 350], [330, 350]], true) // cửa sổ trái
  line([[510, 300], [570, 300], [570, 350], [510, 350]], true) // cửa sổ phải
  ctx.beginPath(); ctx.arc(820, 110, 55, 0, Math.PI * 2); ctx.stroke() // mặt trời
  line([[745, 470], [745, 360], [775, 360], [775, 470]]) // thân cây
  ctx.beginPath(); ctx.arc(760, 320, 60, 0, Math.PI * 2); ctx.stroke() // tán cây
  ctx.restore()
}

export const LESSONS = [
  {
    id: 'l5-to-mau-nha', lop: 5, bai: 'Bài 8A. Làm quen với phần mềm đồ hoạ', title: 'Tô màu bức tranh ngôi nhà',
    file: 'To mau ngoi nha',
    intro: 'Tranh đã có sẵn nét vẽ. Em chọn màu ở bảng Màu, chọn công cụ <b>Đổ màu 🪣</b> rồi bấm vào bên trong từng vùng để tô.',
    start: houseOutline,
    steps: [
      { text: 'Dùng công cụ <b>Đổ màu</b> tô ít nhất <b>6 vùng</b> (mái nhà, thân nhà, cửa, cửa sổ, mặt trời, cây…).', check: { type: 'fill', min: 6 } },
      { text: 'Bức tranh có ít nhất <b>4 màu</b> khác nhau.', check: { type: 'colors', min: 4 } },
      { text: 'Mặt trời tô màu <b>vàng</b> hoặc <b>cam</b>, tán cây tô màu <b>xanh lá</b>.', check: { type: 'hasColors', families: ['xanh lá'], minPx: 1500 } },
    ],
  },
  {
    id: 'l5-ve-nha', lop: 5, bai: 'Bài 8A. Làm quen với phần mềm đồ hoạ', title: 'Vẽ ngôi nhà bằng các hình có sẵn',
    file: 'Ngoi nha',
    intro: 'Dùng nhóm <b>Hình dạng</b>: chọn hình rồi kéo chuột trên tranh để vẽ. Trước khi vẽ, chọn <b>Tô → Tô màu</b> để hình có màu bên trong (Màu 2).',
    steps: [
      { text: 'Vẽ thân nhà bằng <b>hình chữ nhật</b> có tô màu.', check: { type: 'shape', shapes: ['rect', 'roundRect'], fill: true } },
      { text: 'Vẽ mái nhà bằng <b>hình tam giác</b> có tô màu.', check: { type: 'shape', shapes: ['triangle'], fill: true } },
      { text: 'Vẽ thêm cửa đi và cửa sổ (ít nhất <b>3 hình</b> nữa).', check: { type: 'shape', min: 5 } },
      { text: 'Vẽ mặt đất bằng <b>đường thẳng</b>.', check: { type: 'line', min: 1 } },
      { text: 'Ngôi nhà có ít nhất <b>3 màu</b> khác nhau.', check: { type: 'colors', min: 3 } },
    ],
  },
  {
    id: 'l5-den-giao-thong', lop: 5, bai: 'Bài 8A. Làm quen với phần mềm đồ hoạ', title: 'Vẽ cột đèn giao thông',
    file: 'Cot den giao thong',
    intro: 'Vẽ cột đèn giao thông gồm hộp đèn, ba đèn tròn đỏ – vàng – xanh và cột đèn. Giữ phím <b>Shift</b> khi kéo để vẽ hình tròn đều.',
    steps: [
      { text: 'Vẽ hộp đèn bằng <b>hình chữ nhật</b> có tô màu (thường là màu tối).', check: { type: 'shape', shapes: ['rect', 'roundRect'], fill: true } },
      { text: 'Vẽ <b>3 hình tròn</b> trong hộp đèn.', check: { type: 'shape', shapes: ['ellipse'], min: 3 } },
      { text: 'Tô ba đèn lần lượt màu <b>đỏ</b>, <b>vàng</b>, <b>xanh lá</b>.', check: { type: 'filledShapes', shapes: ['ellipse'], families: ['đỏ', 'vàng', 'xanh lá'] } },
      { text: 'Vẽ <b>cột đèn</b> bằng đường thẳng hoặc một hình chữ nhật hẹp.', check: { type: 'any', hint: 'Hãy vẽ cột đèn bằng đường thẳng, hoặc thêm một hình chữ nhật hẹp làm cột.', of: [{ type: 'line', min: 1 }, { type: 'shape', shapes: ['rect', 'roundRect'], min: 2 }] } },
    ],
  },
  {
    id: 'l5-thiep-sinh-nhat', lop: 5, bai: 'Bài 8A. Làm quen với phần mềm đồ hoạ', title: 'Thiệp chúc mừng sinh nhật',
    file: 'Thiep sinh nhat',
    intro: 'Em làm tấm thiệp chúc mừng sinh nhật tặng bạn: có khung thiệp, lời chúc và hình trang trí.',
    steps: [
      { text: 'Vẽ khung thiệp bằng <b>hình chữ nhật</b> hoặc <b>chữ nhật bo góc</b>.', check: { type: 'shape', shapes: ['rect', 'roundRect'] } },
      { text: 'Viết lời chúc có chữ <b>Sinh nhật</b>, cỡ chữ từ <b>24</b> trở lên (công cụ Chữ A).', check: { type: 'text', contains: 'sinh nhật', sizeMin: 24 } },
      { text: 'Trang trí ít nhất <b>2 hình</b> có tô màu (trái tim, ngôi sao, hình tròn…).', check: { type: 'shape', shapes: ['heart', 'star4', 'star5', 'star6', 'ellipse', 'diamond', 'lightning'], min: 2, fill: true } },
      { text: 'Vẽ thêm chi tiết bằng <b>Bút chì</b> hoặc <b>Cọ</b>.', check: { type: 'brush' } },
      { text: 'Tấm thiệp có ít nhất <b>4 màu</b>.', check: { type: 'colors', min: 4 } },
    ],
  },
  {
    id: 'l5-vd-tranh', lop: 5, bai: 'Bài 8A. Vận dụng', title: 'Bức tranh em yêu thích', vanDung: true,
    file: 'Buc tranh cua em',
    intro: 'Em tự vẽ một bức tranh theo chủ đề em thích (quê hương, trường em, gia đình…) và đặt tên cho tranh.',
    steps: [
      { text: 'Dùng ít nhất <b>4 loại công cụ</b> (hình, đường thẳng, cọ/bút chì, đổ màu, chữ…).', check: { type: 'tools', min: 4 } },
      { text: 'Tranh có ít nhất <b>5 màu</b>.', check: { type: 'colors', min: 5 } },
      { text: 'Có tô màu (đổ màu hoặc hình có tô).', check: { type: 'fill', min: 1, countShapeFill: true } },
      { text: 'Viết <b>tên bức tranh</b> lên tranh.', check: { type: 'text' } },
    ],
  },
]
