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


// 初詣の参拝手順 v1.1.0 公用描画。
// 画面は神社の参道の縦深そのもの：奥に鳥居と本殿、手前に向かって
// 石灯籠が左右に並び、六つの段階は六基の灯籠。選んだ灯籠に火が入り、
// 段階画面では一歩進むごとに灯籠の火が一つずつ増える。
// 記録は絵馬掛けに下がる絵馬の列。
export var VERSION = '1.1.0';
var STAGES = ['参道に入る', '手水舎', '参拝', '賽銭と鈴', 'お守りと絵馬', '帰りの確認'];

function torii(ctx, cx, cy, w, col, lw) {
  var h = w * 0.78;
  line(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, lw + 1.6, col);
  ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - h / 2);
  ctx.quadraticCurveTo(cx, cy - h / 2 - w * 0.07, cx + w / 2, cy - h / 2);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
  line(ctx, cx - w * 0.4, cy - h * 0.28, cx + w * 0.4, cy - h * 0.28, lw, col);
  line(ctx, cx - w * 0.34, cy - h / 2, cx - w * 0.38, cy + h / 2, lw + 1, col);
  line(ctx, cx + w * 0.34, cy - h / 2, cx + w * 0.38, cy + h / 2, lw + 1, col);
  line(ctx, cx, cy - h / 2, cx, cy - h * 0.28, lw, col);
}
function lantern(ctx, cx, cy, s, lit, hot) {
  var col = hot ? C_HI : (lit ? C_MD : C_DIM);
  // 笠
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.62, cy - s * 0.52);
  ctx.quadraticCurveTo(cx, cy - s * 1.02, cx + s * 0.62, cy - s * 0.52);
  ctx.lineTo(cx + s * 0.44, cy - s * 0.4); ctx.lineTo(cx - s * 0.44, cy - s * 0.4);
  ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.2 : 1.6; ctx.stroke();
  circ(ctx, cx, cy - s * 0.92, s * 0.11, col, null);
  // 火袋
  rr(ctx, cx - s * 0.34, cy - s * 0.38, s * 0.68, s * 0.62, 2);
  ctx.fillStyle = lit ? 'rgba(125,255,158,0.30)' : 'rgba(64,255,94,0.04)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.2 : 1.6; ctx.stroke();
  if (lit) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.3);
    ctx.quadraticCurveTo(cx + s * 0.17, cy - s * 0.02, cx, cy + s * 0.16);
    ctx.quadraticCurveTo(cx - s * 0.17, cy - s * 0.02, cx, cy - s * 0.3);
    ctx.fillStyle = C_HI; ctx.fill();
    circ(ctx, cx, cy - s * 0.06, s * 0.52, null, 'rgba(125,255,158,0.35)', 1.4);
  }
  // 竿と台
  line(ctx, cx, cy + s * 0.24, cx, cy + s * 0.78, s * 0.16, col);
  line(ctx, cx - s * 0.42, cy + s * 0.86, cx + s * 0.42, cy + s * 0.86, 2.4, col);
  line(ctx, cx - s * 0.3, cy + s * 0.72, cx + s * 0.3, cy + s * 0.72, 1.6, col);
}
function approach(ctx) {
  // 参道の石畳（縦深）
  ctx.beginPath();
  ctx.moveTo(196, 128); ctx.lineTo(284, 128); ctx.lineTo(392, 292); ctx.lineTo(88, 292);
  ctx.closePath();
  ctx.fillStyle = 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  var rows = [142, 162, 188, 220, 258];
  for (var i = 0; i < rows.length; i++) {
    var y = rows[i], t = (y - 128) / 164, half = 44 + t * 108;
    line(ctx, 240 - half, y, 240 + half, y, 1.2, 'rgba(64,255,94,0.18)');
    line(ctx, 240 - half * 0.4, y, 240 - half * 0.4 - t * 8, y + 14, 1, 'rgba(64,255,94,0.14)');
    line(ctx, 240 + half * 0.4, y, 240 + half * 0.4 + t * 8, y + 14, 1, 'rgba(64,255,94,0.14)');
  }
  // 杉の木立
  for (var k = 0; k < 5; k++) {
    var lx = 52 + k * 8, rx = 428 - k * 8, ty = 96 + k * 26, th = 64 + k * 22;
    line(ctx, lx, ty + th, lx, ty, 2, C_FAINT);
    ctx.beginPath(); ctx.moveTo(lx - 16 - k * 3, ty + th * 0.55); ctx.lineTo(lx, ty - 8); ctx.lineTo(lx + 16 + k * 3, ty + th * 0.55);
    ctx.strokeStyle = 'rgba(64,255,94,0.22)'; ctx.lineWidth = 1.4; ctx.stroke();
    line(ctx, rx, ty + th, rx, ty, 2, C_FAINT);
    ctx.beginPath(); ctx.moveTo(rx - 16 - k * 3, ty + th * 0.55); ctx.lineTo(rx, ty - 8); ctx.lineTo(rx + 16 + k * 3, ty + th * 0.55);
    ctx.stroke();
  }
  torii(ctx, 240, 104, 108, C_DIM, 2.2);
  // 本殿の屋根
  ctx.beginPath(); ctx.moveTo(206, 128); ctx.lineTo(240, 106); ctx.lineTo(274, 128);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.8; ctx.stroke();
}
function stageGlyph(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { torii(ctx, 0, 0, s * 1.7, col, 2.4); }
  else if (idx === 1) { // 手水舎：水盤とひしゃく
    rr(ctx, -s * 0.78, s * 0.1, s * 1.56, s * 0.62, 3);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.16, 0, s * 0.3);
    ctx.quadraticCurveTo(s * 0.3, s * 0.44, s * 0.6, s * 0.3);
    ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, -s * 0.1, -s * 0.06, s * 0.66, -s * 0.72, 2.6, col);
    circ(ctx, -s * 0.22, s * 0.02, s * 0.2, null, col, 2.2);
    for (var i = 0; i < 3; i++) circ(ctx, -s * 0.3 + i * s * 0.16, s * 0.34 + (i % 2) * s * 0.1, 1.8, md, null);
  } else if (idx === 2) { // 本殿
    ctx.beginPath(); ctx.moveTo(-s * 0.92, -s * 0.3); ctx.lineTo(0, -s * 0.86); ctx.lineTo(s * 0.92, -s * 0.3);
    ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, -s * 0.72, -s * 0.18, s * 0.72, -s * 0.18, 2, col);
    for (var p = -2; p <= 2; p++) line(ctx, p * s * 0.32, -s * 0.18, p * s * 0.32, s * 0.66, 2.2, col);
    line(ctx, -s * 0.8, s * 0.78, s * 0.8, s * 0.78, 2.6, col);
    circ(ctx, 0, -s * 0.94, s * 0.08, col, null);
  } else if (idx === 3) { // 鈴と緒
    circ(ctx, 0, -s * 0.52, s * 0.34, hot ? 'rgba(64,255,94,0.18)' : null, col, 2.4);
    line(ctx, -s * 0.34, -s * 0.4, s * 0.34, -s * 0.4, 1.8, md);
    for (var r = -1; r <= 1; r++) {
      ctx.beginPath(); ctx.moveTo(r * s * 0.16, -s * 0.2);
      ctx.quadraticCurveTo(r * s * 0.22, s * 0.3, r * s * 0.14, s * 0.82);
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    }
    circ(ctx, 0, s * 0.9, s * 0.09, col, null);
  } else if (idx === 4) { // お守りと絵馬
    rr(ctx, -s * 0.72, -s * 0.34, s * 0.62, s * 1.0, 6);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.14)' : null; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.72, -s * 0.1, -s * 0.1, -s * 0.1, 1.8, md);
    ctx.beginPath(); ctx.moveTo(-s * 0.41, -s * 0.34);
    ctx.quadraticCurveTo(-s * 0.7, -s * 0.8, -s * 0.2, -s * 0.62);
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.18, -s * 0.62); ctx.lineTo(s * 0.52, -s * 0.86); ctx.lineTo(s * 0.86, -s * 0.62);
    ctx.lineTo(s * 0.86, s * 0.6); ctx.lineTo(s * 0.18, s * 0.6); ctx.closePath();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    circ(ctx, s * 0.52, -s * 0.68, s * 0.06, col, null);
    line(ctx, s * 0.32, -s * 0.2, s * 0.72, -s * 0.2, 1.8, md);
    line(ctx, s * 0.32, s * 0.08, s * 0.62, s * 0.08, 1.8, md);
  } else { // 帰り：振り返る鳥居と足跡
    torii(ctx, -s * 0.3, -s * 0.1, s * 1.2, md, 2);
    for (var f = 0; f < 3; f++) {
      ctx.beginPath(); ctx.arc(s * 0.34 + (f % 2) * s * 0.3, s * 0.62 - f * s * 0.34, s * 0.13, 0, Math.PI * 2);
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    }
  }
  ctx.restore();
}
var LANTERN_POS = [[150, 140, 18], [330, 140, 18], [118, 182, 24], [362, 182, 24], [88, 230, 31], [392, 230, 31]];
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '初詣の参拝手順', d.status, page);
  approach(ctx);
  var i;
  for (i = 0; i < 6; i++) {
    var p = LANTERN_POS[i], done = st.checks && st.checks[String(i)] === 4;
    lantern(ctx, p[0], p[1], p[2], i === idx || done, i === idx);
    textC(ctx, STAGES[i], p[0], p[1] + p[2] + 24, (i === idx ? 'bold ' : '') + '11px sans-serif', i === idx ? C_HI : C_DIM);
  }
  // 絵馬掛け（記録の入口）
  ema(ctx, 442, 104, 30, idx === 6, '記録');
  if (idx === 6) {
    ema(ctx, 240, 196, 92, true, '参拝記録');
    textC(ctx, '記録 ' + ((st.records || []).length) + '件 · うなずくと記録を見ます', 240, 282, '12px sans-serif', C_MD);
  } else {
    stageGlyph(ctx, idx, 240, 196, 40, true);
    textC(ctx, STAGES[idx], 240, 264, 'bold 23px sans-serif', C_HI);
    var c = (st.checks && st.checks[String(idx)]) || 0;
    textC(ctx, 'この段階 ' + c + ' / 4歩 · うなずくと参拝へ', 240, 286, '12px sans-serif', C_MD);
  }
}
function ema(ctx, cx, cy, w, hot, label) {
  var h = w * 0.92;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h * 0.28); ctx.lineTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy - h * 0.28);
  ctx.lineTo(cx + w / 2, cy + h / 2); ctx.lineTo(cx - w / 2, cy + h / 2); ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  circ(ctx, cx, cy - h * 0.34, Math.max(2.4, w * 0.05), null, hot ? C_HI : C_DIM, 1.6);
  if (label) textC(ctx, label, cx, cy + h * 0.14, (w > 60 ? 'bold 17px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
}
function drawGuide(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STAGES[sel], d.status, page);
  approach(ctx);
  stageGlyph(ctx, sel, 240, 178, 46, true);
  // 四歩は参道脇の小灯籠、進むごとに点灯
  var pos = [[96, 246], [176, 260], [304, 260], [384, 246]];
  for (var i = 0; i < 4; i++) {
    lantern(ctx, pos[i][0], pos[i][1] - 18, 24, i < n, i === n);
    textC(ctx, String(i + 1), pos[i][0], pos[i][1] + 24, '11px sans-serif', i === n ? C_HI : C_DIM);
  }
  var cur = (d.r5 || '').replace(/^次: /, '').replace(/^次の歩: /, '');
  textC(ctx, clip(d.r5 || d.big || STAGES[sel], 26), 240, 244, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}
function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '参拝記録', d.status, page);
  // 絵馬掛けの横木
  line(ctx, 24, 92, 456, 92, 3, C_DIM);
  line(ctx, 24, 196, 456, 196, 3, C_DIM);
  line(ctx, 36, 92, 36, 268, 2.4, C_DIM);
  line(ctx, 444, 92, 444, 268, 2.4, C_DIM);
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 92 + (i % 3) * 148, y = 140 + Math.floor(i / 3) * 104;
    var has = i < last.length;
    line(ctx, x, y - 48, x, y - 34, 1.6, C_DIM);
    ema(ctx, x, y, 84, has, has ? clip(last[i].item, 6) : '空き');
  }
  textC(ctx, 'すべて ' + recs.length + '件', 240, 292, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}
export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'guide') drawGuide(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
