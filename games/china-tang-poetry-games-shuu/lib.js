import wx from 'wx';
// ---- keyup pairing ledger (Simulator: swipe sends keyup only; device sends down+up) ----
// keydown executes and is booked; the paired keyup is always swallowed, however long
// the press lasted (no time window). An orphan keyup (simulator swipe) executes.
// Auto-repeat keydowns do not re-execute. Ledger is module-level, shared across pages,
// so a keyup landing on the next page after Enter navigation is swallowed too.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  var k = (key === 'GlobalHook') ? 'Enter' : key;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[k];
    _keyDownAt[k] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[k]) { delete _keyDownAt[k]; return false; }
  return true;
}
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.55)';
export var C_FAINT = 'rgba(64,255,94,0.26)';
export var C_FILL = '#071f0d';
export var C_FILL2 = '#0d3317';
export var C_BG = '#020d05';
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function circ(ctx, x, y, r, fill, stroke, w) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.6; ctx.stroke(); }
}
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y);
}
export function textC(ctx, s, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(String(s), cx, y); ctx.textAlign = 'left';
}
export function textR(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'right';
  ctx.fillText(String(s), x, y); ctx.textAlign = 'left';
}
export function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n) : s; }
export function bg(ctx) { ctx.fillStyle = C_BG; ctx.fillRect(0, 0, 480, 352); }
export function head(ctx, title, sub, page) {
  text(ctx, title, 16, 28, 'bold 19px sans-serif', C_HI);
  if (sub) text(ctx, clip(sub, 34), 16, 46, '11px sans-serif', C_DIM);
  if (page && page._err) textR(ctx, page._err, 464, 28, 'bold 13px monospace', C_HI);
}
export function info(ctx, d) {
  if (!d) return;
  if (d.detail) textC(ctx, clip(d.detail, 40), 240, 284, '12px sans-serif', C_MD);
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 300, '11px sans-serif', C_DIM);
}
export function focusMark(ctx, page, n) {
  var f = (typeof page._focus === 'number') ? page._focus : 0;
  var seg = 452 / n, cx = 14 + seg * f + seg / 2;
  ctx.beginPath(); ctx.moveTo(cx - 7, 303); ctx.lineTo(cx + 7, 303); ctx.lineTo(cx, 310); ctx.closePath();
  ctx.fillStyle = C_HI; ctx.fill();
}
export function stamp(ctx, x, y, s, hot) {
  rr(ctx, x - 13, y - 13, 26, 26, 4);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.2 : 1.3; ctx.stroke();
  textC(ctx, s, x, y + 5, 'bold 13px sans-serif', hot ? C_HI : C_DIM);
}


// 唐诗游戏集 v1.1.0 公用绘制。
// 界面是一幅竖排诗卷作棋盘：卷轴两端木轴，二十个游戏是卷上的
// 字格与印章，选中的一枚印放大到卷心，诗题竖排在旁。
// 每个游戏页的画法随机制变：数数是字珠逐颗点亮，方向是三向
// 扇面，问答是三枚选项印，步骤是诗句石阶，算数是算珠，
// 记录是卷尾的印章账。每首诗另有自己的意象小图。
export var VERSION = '1.1.0';
var NAMES = ['静夜思数数', '春晓方向', '登鹳雀楼问答', '悯农步骤', '咏鹅数数', '江雪问答', '望庐山瀑布方向', '早发白帝城步骤', '枫桥夜泊数数', '绝句问答', '春夜喜雨步骤', '山居秋暝方向', '相思数数', '鹿柴问答', '送元二使安西步骤', '黄鹤楼送孟浩然之广陵算数', '赠汪伦方向', '望天门山算数', '凉州词算数', '出塞记录'];
var TARGETS = { 0: 20, 4: 18, 8: 28, 12: 20 };

function scroll(ctx) {
  rr(ctx, 30, 56, 420, 238, 4);
  ctx.fillStyle = 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  // 卷轴木轴
  line(ctx, 22, 56, 458, 56, 5, C_DIM);
  line(ctx, 22, 294, 458, 294, 5, C_DIM);
  circ(ctx, 22, 56, 6, C_FILL2, C_DIM, 1.6); circ(ctx, 458, 56, 6, C_FILL2, C_DIM, 1.6);
  circ(ctx, 22, 294, 6, C_FILL2, C_DIM, 1.6); circ(ctx, 458, 294, 6, C_FILL2, C_DIM, 1.6);
  // 竖排格线
  for (var i = 0; i < 7; i++) line(ctx, 84 + i * 52, 66, 84 + i * 52, 284, 1, 'rgba(64,255,94,0.10)');
}
function vtext(ctx, s, x, y, size, color, bold) {
  for (var i = 0; i < s.length; i++) textC(ctx, s[i], x, y + i * (size + 5), (bold ? 'bold ' : '') + size + 'px sans-serif', color);
}
function poemGlyph(ctx, gi, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  function moon(x, y, r) {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.42, y, r * 0.82, Math.PI * 0.42, Math.PI * 1.58);
    ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
  }
  function bird(x, y, k) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.4 * k, y);
    ctx.quadraticCurveTo(x - s * 0.12 * k, y - s * 0.3 * k, x, y - s * 0.05 * k);
    ctx.quadraticCurveTo(x + s * 0.14 * k, y - s * 0.32 * k, x + s * 0.42 * k, y - s * 0.08 * k);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
  }
  function boat(x, y, k) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.62 * k, y);
    ctx.quadraticCurveTo(x, y + s * 0.34 * k, x + s * 0.62 * k, y);
    ctx.lineTo(x + s * 0.44 * k, y - s * 0.14 * k); ctx.lineTo(x - s * 0.44 * k, y - s * 0.14 * k);
    ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x, y - s * 0.14 * k, x, y - s * 0.72 * k, 2, col);
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.72 * k); ctx.lineTo(x + s * 0.4 * k, y - s * 0.2 * k); ctx.lineTo(x, y - s * 0.2 * k);
    ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
  }
  function tower(x, y, k) {
    for (var i = 0; i < 3; i++) {
      var w = s * (0.86 - i * 0.2) * k, ty = y + s * 0.6 * k - i * s * 0.44 * k;
      ctx.beginPath(); ctx.moveTo(x - w / 2, ty); ctx.lineTo(x, ty - s * 0.3 * k); ctx.lineTo(x + w / 2, ty);
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      line(ctx, x - w * 0.34, ty, x - w * 0.34, ty + s * 0.3 * k, 1.8, md);
      line(ctx, x + w * 0.34, ty, x + w * 0.34, ty + s * 0.3 * k, 1.8, md);
    }
  }
  function willow(x, y, k) {
    line(ctx, x, y + s * 0.7 * k, x, y - s * 0.3 * k, 2.6, col);
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.3 * k);
      ctx.quadraticCurveTo(x + i * s * 0.22 * k, y - s * 0.66 * k, x + i * s * 0.3 * k, y + s * 0.24 * k);
      ctx.strokeStyle = i % 2 ? md : col; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
  if (gi === 0) { moon(s * 0.24, -s * 0.42, s * 0.42); line(ctx, -s * 0.7, s * 0.62, s * 0.7, s * 0.62, 2, md); line(ctx, -s * 0.5, s * 0.4, s * 0.1, s * 0.4, 1.6, md); }
  else if (gi === 1) { bird(-s * 0.3, -s * 0.3, 1); bird(s * 0.36, s * 0.06, 0.75); for (var f = 0; f < 4; f++) circ(ctx, -s * 0.5 + f * s * 0.34, s * 0.58 - (f % 2) * s * 0.16, s * 0.1, null, md, 1.6); }
  else if (gi === 2) { tower(0, -s * 0.1, 1); circ(ctx, s * 0.52, -s * 0.66, s * 0.17, null, col, 2); }
  else if (gi === 3) { // 锄与田
    line(ctx, -s * 0.5, s * 0.66, s * 0.34, -s * 0.5, 3, col);
    ctx.beginPath(); ctx.moveTo(s * 0.34, -s * 0.5); ctx.lineTo(s * 0.72, -s * 0.34); ctx.lineTo(s * 0.5, -s * 0.06);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    for (var r = 0; r < 3; r++) line(ctx, -s * 0.72, s * (0.36 + r * 0.2), s * 0.72, s * (0.36 + r * 0.2), 1.4, md);
    circ(ctx, -s * 0.52, -s * 0.58, s * 0.2, null, col, 2);
  }
  else if (gi === 4) { // 鹅
    ctx.beginPath(); ctx.arc(-s * 0.1, s * 0.3, s * 0.52, Math.PI * 0.05, Math.PI * 0.95);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.22);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.3, s * 0.44, -s * 0.66);
    ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();
    circ(ctx, s * 0.46, -s * 0.7, s * 0.15, null, col, 2.2);
    line(ctx, s * 0.58, -s * 0.7, s * 0.84, -s * 0.62, 2.4, col);
    for (var w2 = 0; w2 < 3; w2++) { ctx.beginPath(); ctx.arc(-s * 0.3 + w2 * s * 0.3, s * 0.66, s * 0.16, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = md; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  else if (gi === 5) { boat(0, s * 0.34, 0.9); for (var sn = 0; sn < 9; sn++) circ(ctx, (rnd(sn * 3) - 0.5) * s * 1.5, -s * 0.7 + rnd(sn * 7) * s * 0.9, 2, md, null); }
  else if (gi === 6) { // 瀑布
    ctx.beginPath(); ctx.moveTo(-s * 0.78, -s * 0.6); ctx.lineTo(-s * 0.2, -s * 0.78); ctx.lineTo(s * 0.3, -s * 0.6); ctx.lineTo(s * 0.78, -s * 0.72);
    ctx.strokeStyle = md; ctx.lineWidth = 2; ctx.stroke();
    for (var fall = -2; fall <= 2; fall++) {
      ctx.beginPath(); ctx.moveTo(fall * s * 0.17, -s * 0.62);
      ctx.quadraticCurveTo(fall * s * 0.2, 0, fall * s * 0.26, s * 0.52);
      ctx.strokeStyle = fall === 0 ? col : md; ctx.lineWidth = fall === 0 ? 2.6 : 1.7; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, s * 0.62, s * 0.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  }
  else if (gi === 7) { boat(-s * 0.08, s * 0.4, 0.85); ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.1); ctx.lineTo(-s * 0.44, -s * 0.62); ctx.lineTo(-s * 0.1, s * 0.1); ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.1); ctx.lineTo(s * 0.58, -s * 0.44); ctx.lineTo(s * 0.84, s * 0.1); ctx.stroke(); }
  else if (gi === 8) { // 枫桥钟
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.52); ctx.quadraticCurveTo(0, -s * 0.06, s * 0.8, s * 0.52);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    for (var bp = -2; bp <= 2; bp++) line(ctx, bp * s * 0.3, s * 0.3 - Math.abs(bp) * -s * 0.05, bp * s * 0.3, s * 0.52, 1.5, md);
    ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.66);
    ctx.quadraticCurveTo(s * 0.74, -s * 0.4, s * 0.68, -s * 0.02);
    ctx.lineTo(s * 0.16, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.4, s * 0.42, -s * 0.66);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    circ(ctx, s * 0.42, s * 0.08, s * 0.07, col, null);
    moon(-s * 0.52, -s * 0.52, s * 0.26);
  }
  else if (gi === 9) { bird(-s * 0.26, -s * 0.42, 0.9); willow(s * 0.44, s * 0.08, 0.8); line(ctx, -s * 0.72, s * 0.66, s * 0.72, s * 0.66, 1.6, md); }
  else if (gi === 10) { // 夜雨
    moon(s * 0.46, -s * 0.56, s * 0.28);
    for (var rain = 0; rain < 10; rain++) {
      var rx = -s * 0.7 + (rain % 5) * s * 0.32, ry = -s * 0.3 + Math.floor(rain / 5) * s * 0.5;
      line(ctx, rx, ry, rx - s * 0.08, ry + s * 0.26, 1.8, md);
    }
    for (var sp = 0; sp < 4; sp++) { ctx.beginPath(); ctx.moveTo(-s * 0.54 + sp * s * 0.36, s * 0.68); ctx.lineTo(-s * 0.46 + sp * s * 0.36, s * 0.42); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke(); }
  }
  else if (gi === 11) { // 松间月
    moon(s * 0.4, -s * 0.5, s * 0.34);
    line(ctx, -s * 0.44, s * 0.72, -s * 0.3, -s * 0.2, 3, col);
    for (var pn = 0; pn < 4; pn++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2 + pn * s * 0.16);
      ctx.quadraticCurveTo(-s * 0.72, -s * 0.34 + pn * s * 0.16, -s * 0.78, -s * 0.02 + pn * s * 0.16);
      ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2 + pn * s * 0.16);
      ctx.quadraticCurveTo(s * 0.06, -s * 0.36 + pn * s * 0.16, s * 0.14, -s * 0.04 + pn * s * 0.16);
      ctx.stroke();
    }
  }
  else if (gi === 12) { // 红豆枝
    ctx.beginPath(); ctx.moveTo(-s * 0.66, s * 0.72);
    ctx.quadraticCurveTo(-s * 0.1, 0, s * 0.56, -s * 0.66);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    var beans = [[-0.34, 0.34], [0.02, -0.02], [0.36, -0.4], [-0.06, 0.4], [0.3, 0.02]];
    for (var bn = 0; bn < beans.length; bn++) circ(ctx, beans[bn][0] * s, beans[bn][1] * s, s * 0.14, 'rgba(64,255,94,0.3)', col, 1.8);
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.2); ctx.quadraticCurveTo(s * 0.62, -s * 0.34, s * 0.72, s * 0.06); ctx.quadraticCurveTo(s * 0.3, s * 0.1, s * 0.1, -s * 0.2);
    ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
  }
  else if (gi === 13) { // 鹿
    ctx.beginPath(); ctx.ellipse(-s * 0.08, s * 0.18, s * 0.52, s * 0.32, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, s * 0.36, s * 0.02, s * 0.58, -s * 0.44, 2.6, col);
    circ(ctx, s * 0.64, -s * 0.52, s * 0.16, null, col, 2.2);
    line(ctx, s * 0.58, -s * 0.66, s * 0.4, -s * 0.92, 2, col);
    line(ctx, s * 0.48, -s * 0.8, s * 0.3, -s * 0.84, 1.7, md);
    line(ctx, s * 0.66, -s * 0.66, s * 0.8, -s * 0.9, 2, col);
    line(ctx, -s * 0.4, s * 0.44, -s * 0.44, s * 0.8, 2.4, col);
    line(ctx, s * 0.28, s * 0.44, s * 0.32, s * 0.8, 2.4, col);
    for (var tr = 0; tr < 3; tr++) line(ctx, -s * 0.72 + tr * s * 0.16, s * 0.8, -s * 0.72 + tr * s * 0.16, -s * 0.5, 1.4, md);
  }
  else if (gi === 14) { // 酒杯与柳
    ctx.beginPath(); ctx.moveTo(-s * 0.44, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.24, 0, s * 0.28);
    ctx.quadraticCurveTo(s * 0.4, s * 0.24, s * 0.44, -s * 0.3);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, -s * 0.46, -s * 0.3, s * 0.46, -s * 0.3, 2.2, col);
    line(ctx, 0, s * 0.28, 0, s * 0.58, 2.4, col);
    line(ctx, -s * 0.3, s * 0.66, s * 0.3, s * 0.66, 2.4, col);
    willow(s * 0.62, -s * 0.04, 0.62);
  }
  else if (gi === 15) { tower(-s * 0.3, s * 0.02, 0.92); bird(s * 0.44, -s * 0.44, 0.95); boat(s * 0.36, s * 0.52, 0.62); }
  else if (gi === 16) { boat(-s * 0.16, s * 0.36, 0.9); for (var wave = 0; wave < 3; wave++) { ctx.beginPath(); ctx.arc(-s * 0.44 + wave * s * 0.44, s * 0.72, s * 0.2, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke(); } circ(ctx, s * 0.56, -s * 0.5, s * 0.18, null, col, 2); }
  else if (gi === 17) { // 天门山
    ctx.beginPath(); ctx.moveTo(-s * 0.84, s * 0.66); ctx.lineTo(-s * 0.3, -s * 0.66); ctx.lineTo(-s * 0.08, s * 0.66);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.84, s * 0.66); ctx.lineTo(s * 0.3, -s * 0.66); ctx.lineTo(s * 0.08, s * 0.66);
    ctx.stroke();
    boat(0, s * 0.42, 0.55);
    circ(ctx, 0, -s * 0.52, s * 0.15, null, md, 1.8);
  }
  else if (gi === 18) { // 玉门关
    rr(ctx, -s * 0.66, -s * 0.1, s * 1.32, s * 0.8, 3);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    for (var cren = 0; cren < 5; cren++) line(ctx, -s * 0.66 + cren * s * 0.33, -s * 0.1, -s * 0.66 + cren * s * 0.33, -s * 0.34, 2.2, col);
    line(ctx, -s * 0.72, -s * 0.34, s * 0.72, -s * 0.34, 2.2, col);
    ctx.beginPath(); ctx.arc(0, s * 0.7, s * 0.26, Math.PI, 0);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.26, s * 0.7, -s * 0.26, s * 0.42, 2, col);
    line(ctx, s * 0.26, s * 0.7, s * 0.26, s * 0.42, 2, col);
    moon(s * 0.56, -s * 0.62, s * 0.22);
  }
  else { moon(0, -s * 0.34, s * 0.4); line(ctx, -s * 0.76, s * 0.56, s * 0.76, s * 0.56, 2, md); line(ctx, -s * 0.56, s * 0.34, s * 0.56, s * 0.34, 1.5, md); }
  ctx.restore();
}
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '唐诗游戏集', d.status, page);
  scroll(ctx);
  vtext(ctx, '唐诗游戏集', 58, 84, 17, C_MD, true);
  // 二十枚字格印：右四列
  var i;
  for (i = 0; i < 20; i++) {
    var colI = Math.floor(i / 5), rowI = i % 5;
    var x = 432 - colI * 44, y = 92 + rowI * 44;
    var has = st.best && st.best[String(i)];
    stamp(ctx, x, y, NAMES[i][0], i === idx);
    if (has) circ(ctx, x + 13, y - 13, 3.4, C_HI, null);
  }
  // 卷心：选中的诗
  poemGlyph(ctx, idx, 168, 158, 52, true);
  vtext(ctx, NAMES[idx], 246, 88, 19, C_HI, true);
  textC(ctx, d.detail || '', 168, 250, '12px sans-serif', C_MD);
  textC(ctx, '滑动选印 · 点头开卷', 168, 272, '11px sans-serif', C_DIM);
}
function mechOf(gi) {
  if (gi === 19) return 'record';
  if ([0, 4, 8, 12].indexOf(gi) >= 0) return 'count';
  if ([1, 6, 11, 16].indexOf(gi) >= 0) return 'direction';
  if ([3, 7, 10, 14].indexOf(gi) >= 0) return 'steps';
  return 'quiz';
}
function drawCount(ctx, page, gi, d) {
  var target = TARGETS[gi] || 20, count = page._count || 0;
  poemGlyph(ctx, gi, 104, 150, 44, true);
  textC(ctx, count + ' / ' + target, 104, 232, 'bold 24px sans-serif', C_HI);
  textC(ctx, clip(d.r0 || '', 18), 104, 256, '11px sans-serif', C_DIM);
  // 字珠：目标字数逐颗点亮
  var cols = 7;
  for (var i = 0; i < target; i++) {
    var x = 196 + (i % cols) * 36, y = 104 + Math.floor(i / cols) * 40;
    var lit = i < count;
    circ(ctx, x, y, lit ? 13 : 11, lit ? 'rgba(125,255,158,0.32)' : 'rgba(64,255,94,0.05)', lit ? C_HI : C_DIM, lit ? 2.2 : 1.4);
    textC(ctx, String(i + 1), x, y + 4, '10px sans-serif', lit ? C_HI : C_DIM);
  }
  textC(ctx, page._done ? ('已结算 ' + count + ' / ' + target) : '点头数一颗字珠', 320, 268, '13px sans-serif', C_MD);
}
function drawDirection(ctx, page, gi, d) {
  poemGlyph(ctx, gi, 240, 116, 36, true);
  var zones = ['左', '中', '右'], zone = page._zone || 0;
  var target = (d.big && d.big.length === 1) ? d.big : '';
  // 三向扇面
  for (var i = 0; i < 3; i++) {
    var a0 = Math.PI * (0.78 + i * 0.24), a1 = Math.PI * (1.0 + i * 0.24);
    // 扇面朝下展开：左中右
    var cx = 240, cy = 128, r = 118;
    var start = Math.PI * (0.64 - i * 0.24), end = start + Math.PI * 0.22;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end); ctx.closePath();
    ctx.fillStyle = i === zone ? 'rgba(64,255,94,0.24)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = i === zone ? C_HI : C_DIM; ctx.lineWidth = i === zone ? 2.4 : 1.5; ctx.stroke();
    var mid = (start + end) / 2;
    var lx = cx + Math.cos(mid) * r * 0.78, ly = cy + Math.sin(mid) * r * 0.78;
    textC(ctx, zones[i], lx, ly + 8, 'bold 24px sans-serif', i === zone ? C_HI : C_DIM);
    if (zones[i] === target) stamp(ctx, cx + Math.cos(mid) * r * 1.08, cy + Math.sin(mid) * r * 1.08, '靶', true);
  }
  circ(ctx, 240, 128, 9, C_HI, null);
  textC(ctx, clip((d.r0 || '') + ' · ' + (d.r3 || ''), 26), 240, 282, '13px sans-serif', C_MD);
}
function drawQuiz(ctx, page, gi, d) {
  poemGlyph(ctx, gi, 92, 140, 42, true);
  text(ctx, clip(d.r0 || '', 24), 150, 102, 'bold 16px sans-serif', C_HI);
  var opt = page._opt || 0;
  for (var i = 0; i < 3; i++) {
    var x = 196 + i * 104, y = 196, hot = i === opt;
    var label = (d['r' + (i + 1)] || '').replace(/^[>-] /, '');
    rr(ctx, x - 46, y - 40, 92, 80, 6);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.20)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.6 : 1.6; ctx.stroke();
    stamp(ctx, x, y - 16, ['甲', '乙', '丙'][i], hot);
    textC(ctx, clip(label, 6), x, y + 26, (hot ? 'bold 16px' : '14px') + ' sans-serif', hot ? C_HI : C_DIM);
  }
  textC(ctx, page._done ? ('得分 ' + (page._score || 0)) : '滑动换印 · 点头定答', 300, 268, '13px sans-serif', C_MD);
  textC(ctx, clip(d.r5 || '', 16), 92, 232, '12px sans-serif', C_DIM);
}
function drawSteps(ctx, page, gi, d) {
  poemGlyph(ctx, gi, 416, 108, 34, true);
  var step = page._step || 0;
  for (var i = 0; i < 5; i++) {
    var x = 66 + i * 76, y = 252 - i * 34;
    var state = page._done ? 2 : (i < step ? 2 : (i === step ? 1 : 0));
    // 石阶
    rr(ctx, x - 34, y, 68, 16, 3);
    ctx.fillStyle = state === 2 ? 'rgba(64,255,94,0.26)' : (state === 1 ? 'rgba(64,255,94,0.15)' : 'rgba(64,255,94,0.05)');
    ctx.fill();
    ctx.strokeStyle = state ? C_HI : C_DIM; ctx.lineWidth = state === 1 ? 2.4 : 1.5; ctx.stroke();
    if (i < 4) line(ctx, x + 34, y, x + 42, y - 34 + 16, 1.4, C_FAINT);
    var label = (d['r' + i] || '').replace(/^(已做 |> |- )/, '');
    vtext(ctx, clip(label, 5), x, y - 66, 13, state ? C_HI : C_DIM, state === 1);
    if (state === 2) stamp(ctx, x + 26, y - 12, '讫', true);
  }
  textC(ctx, page._done ? '整首做完了' : ('当前：' + clip((d.big || ''), 14)), 240, 292, '13px sans-serif', C_MD);
}
function drawRecord(ctx, page, d) {
  var st = page._load(), recs = st.records || [];
  poemGlyph(ctx, 19, 92, 140, 44, true);
  textC(ctx, '记录 ' + recs.length + ' 局', 92, 224, 'bold 17px sans-serif', C_HI);
  for (var i = 0; i < 6; i++) {
    var x = 196 + (i % 3) * 96, y = 116 + Math.floor(i / 3) * 104;
    var r = recs[recs.length - 1 - i];
    if (r) {
      stamp(ctx, x, y, String(r.kind || '诗')[0], true);
      textC(ctx, clip(r.kind || '', 8), x, y + 34, '11px sans-serif', C_HI);
      textC(ctx, clip(r.item || '', 8), x, y + 52, '11px sans-serif', C_MD);
    } else {
      stamp(ctx, x, y, '空', false);
      textC(ctx, '未结算', x, y + 34, '11px sans-serif', C_FAINT);
    }
  }
  textC(ctx, '只有结算过的对局才记', 300, 282, '12px sans-serif', C_DIM);
}
export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    var d = page._d || {};
    if (kind === 'index') { drawIndex(ctx, page); if (ctx.flush) ctx.flush(); return; }
    var gi = parseInt(kind.slice(1), 10) - 1;
    head(ctx, NAMES[gi], d.status, page);
    scroll(ctx);
    var mech = mechOf(gi);
    if (mech === 'count') drawCount(ctx, page, gi, d);
    else if (mech === 'direction') drawDirection(ctx, page, gi, d);
    else if (mech === 'quiz') drawQuiz(ctx, page, gi, d);
    else if (mech === 'steps') drawSteps(ctx, page, gi, d);
    else drawRecord(ctx, page, d);
    if (mech === 'count' || mech === 'steps') focusMark(ctx, page, 4);
    if (mech === 'record') focusMark(ctx, page, 2);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
