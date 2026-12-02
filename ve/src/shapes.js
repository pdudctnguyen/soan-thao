// Các hình có sẵn (giống nhóm Shapes của Paint). Trả về chuỗi path SVG trong khung 0..w × 0..h,
// dùng chung để vẽ lên canvas (Path2D) và làm biểu tượng nút.
const star = (n, inner, w, h) => {
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n
    const r = i % 2 ? inner : 0.5
    pts.push(`${w / 2 + Math.cos(a) * r * w},${h / 2 + Math.sin(a) * r * h}`)
  }
  return `M${pts.join(' L')} Z`
}
const poly = (n, w, h) => {
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    pts.push(`${w / 2 + Math.cos(a) * w / 2},${h / 2 + Math.sin(a) * h / 2}`)
  }
  return `M${pts.join(' L')} Z`
}

export const SHAPES = {
  rect: { name: 'Hình chữ nhật', d: (w, h) => `M0,0 H${w} V${h} H0 Z` },
  roundRect: {
    name: 'Chữ nhật bo góc',
    d: (w, h) => {
      const r = Math.min(w, h) * 0.18
      return `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`
    },
  },
  ellipse: { name: 'Hình tròn / elip', d: (w, h) => `M0,${h / 2} A${w / 2},${h / 2} 0 1,0 ${w},${h / 2} A${w / 2},${h / 2} 0 1,0 0,${h / 2} Z` },
  triangle: { name: 'Tam giác', d: (w, h) => `M${w / 2},0 L${w},${h} L0,${h} Z` },
  rightTriangle: { name: 'Tam giác vuông', d: (w, h) => `M0,0 L${w},${h} L0,${h} Z` },
  diamond: { name: 'Hình thoi', d: (w, h) => `M${w / 2},0 L${w},${h / 2} L${w / 2},${h} L0,${h / 2} Z` },
  pentagon: { name: 'Ngũ giác', d: (w, h) => poly(5, w, h) },
  hexagon: { name: 'Lục giác', d: (w, h) => `M${w * 0.25},0 H${w * 0.75} L${w},${h / 2} L${w * 0.75},${h} H${w * 0.25} L0,${h / 2} Z` },
  rightArrow: { name: 'Mũi tên phải', d: (w, h) => { const x = w - Math.min(w, h / 2 + w * 0.2); return `M0,${h * 0.28} H${x} V0 L${w},${h / 2} L${x},${h} V${h * 0.72} H0 Z` } },
  leftArrow: { name: 'Mũi tên trái', d: (w, h) => { const x = Math.min(w, h / 2 + w * 0.2); return `M${w},${h * 0.28} H${x} V0 L0,${h / 2} L${x},${h} V${h * 0.72} H${w} Z` } },
  upArrow: { name: 'Mũi tên lên', d: (w, h) => { const y = Math.min(h, w / 2 + h * 0.2); return `M${w * 0.28},${h} V${y} H0 L${w / 2},0 L${w},${y} H${w * 0.72} V${h} Z` } },
  downArrow: { name: 'Mũi tên xuống', d: (w, h) => { const y = h - Math.min(h, w / 2 + h * 0.2); return `M${w * 0.28},0 V${y} H0 L${w / 2},${h} L${w},${y} H${w * 0.72} V0 Z` } },
  star4: { name: 'Sao 4 cánh', d: (w, h) => star(4, 0.18, w, h) },
  star5: { name: 'Sao 5 cánh', d: (w, h) => star(5, 0.2, w, h) },
  star6: { name: 'Sao 6 cánh', d: (w, h) => star(6, 0.28, w, h) },
  heart: {
    name: 'Trái tim',
    d: (w, h) => `M${w / 2},${h * 0.28} C${w * 0.5},${h * 0.05} ${w * 0.05},${h * 0.0} ${w * 0.02},${h * 0.3} C0,${h * 0.55} ${w * 0.3},${h * 0.72} ${w / 2},${h} C${w * 0.7},${h * 0.72} ${w},${h * 0.55} ${w * 0.98},${h * 0.3} C${w * 0.95},0 ${w * 0.5},${h * 0.05} ${w / 2},${h * 0.28} Z`,
  },
  lightning: { name: 'Tia chớp', d: (w, h) => `M${w * 0.4},0 L${w * 0.75},${h * 0.38} L${w * 0.58},${h * 0.45} L${w},${h} L${w * 0.3},${h * 0.55} L${w * 0.48},${h * 0.48} L0,${h * 0.15} Z` },
  callout: {
    name: 'Khung lời thoại',
    d: (w, h) => {
      const b = h * 0.75
      const r = Math.min(w, b) * 0.15
      return `M${r},0 H${w - r} Q${w},0 ${w},${r} V${b - r} Q${w},${b} ${w - r},${b} H${w * 0.45} L${w * 0.2},${h} L${w * 0.28},${b} H${r} Q0,${b} 0,${b - r} V${r} Q0,0 ${r},0 Z`
    },
  },
}

export function iconSvg(key, size = 22) {
  const p = 2
  const s = size - p * 2
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path transform="translate(${p} ${p})" d="${SHAPES[key].d(s, s)}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`
}
