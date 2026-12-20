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


// 潘家园选摊指南 v1.1.0 公用绘制。
// 界面是旧货摊桌面俯视：一块摊布铺满画面，瓷瓶、玉璧、卷轴、铜钱、
// 木雕、旧书散在布上，物件本身就是摊位。选中的物件被放大镜圈住、
// 挪到布中央放大；核对项是系在物件上的四张纸签，确认一张盖一枚印。
// 记录页是包好的纸包一排。与济州的横向石墙、广藏的拱廊巷子都不同：
// 这里没有纵深、没有墙，只有桌面。
export var VERSION = '1.1.0';
var STALLS = ['瓷器摊', '玉器摊', '字画摊', '铜器摊', '木雕摊', '旧书摊'];
var CHECKS = ['问过价了', '看过成色了', '讲过价了', '装好袋了'];
var SPOTS = [[86, 128], [196, 104], [318, 118], [404, 156], [120, 232], [392, 238]];

function objectGlyph(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { // 瓷瓶
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.92); ctx.lineTo(s * 0.22, -s * 0.92);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.55, s * 0.52, -s * 0.3);
    ctx.quadraticCurveTo(s * 0.78, s * 0.25, s * 0.44, s * 0.8);
    ctx.lineTo(-s * 0.44, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.78, s * 0.25, -s * 0.52, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.55, -s * 0.22, -s * 0.92);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.15)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.3, -s * 0.92, s * 0.3, -s * 0.92, 2.6, col);
    ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.3, 0, Math.PI * 2);
    ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.18);
    ctx.quadraticCurveTo(0, -s * 0.12, s * 0.3, s * 0.18);
    ctx.quadraticCurveTo(0, s * 0.48, -s * 0.3, s * 0.18);
    ctx.strokeStyle = md; ctx.stroke();
    line(ctx, -s * 0.46, s * 0.8, s * 0.46, s * 0.8, 2.4, col);
  } else if (idx === 1) { // 玉璧
    circ(ctx, 0, 0, s * 0.82, hot ? 'rgba(64,255,94,0.14)' : 'rgba(64,255,94,0.05)', col, 2.4);
    circ(ctx, 0, 0, s * 0.34, C_BG, col, 2.2);
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      circ(ctx, Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58, s * 0.055, md, null);
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.7, -0.6, 0.9);
    ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (idx === 2) { // 卷轴
    rr(ctx, -s * 0.52, -s * 0.78, s * 1.04, s * 1.56, 3);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.66, -s * 0.78, s * 0.66, -s * 0.78, 3.4, col);
    line(ctx, -s * 0.66, s * 0.78, s * 0.66, s * 0.78, 3.4, col);
    // 山水几笔
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.42);
    ctx.lineTo(-s * 0.12, -s * 0.34); ctx.lineTo(s * 0.08, s * 0.05);
    ctx.lineTo(s * 0.26, -s * 0.2); ctx.lineTo(s * 0.42, s * 0.42);
    ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
    circ(ctx, s * 0.28, -s * 0.5, s * 0.11, null, md, 1.6);
    line(ctx, -s * 0.4, s * 0.58, s * 0.4, s * 0.58, 1.5, md);
  } else if (idx === 3) { // 铜钱串
    var pts = [[-0.42, -0.4], [0.3, -0.52], [-0.08, 0.08], [0.52, 0.3], [-0.5, 0.48]];
    ctx.beginPath(); ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0] * s, pts[j][1] * s);
    ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke();
    for (var k = 0; k < pts.length; k++) {
      circ(ctx, pts[k][0] * s, pts[k][1] * s, s * 0.34, hot ? 'rgba(64,255,94,0.16)' : C_FILL, col, 2);
      rr(ctx, pts[k][0] * s - s * 0.12, pts[k][1] * s - s * 0.12, s * 0.24, s * 0.24, 1);
      ctx.fillStyle = C_BG; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
    }
  } else if (idx === 4) { // 木雕人像
    circ(ctx, 0, -s * 0.62, s * 0.26, hot ? 'rgba(64,255,94,0.16)' : null, col, 2.2);
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, -s * 0.38);
    ctx.quadraticCurveTo(-s * 0.62, -s * 0.05, -s * 0.5, s * 0.52);
    ctx.lineTo(-s * 0.56, s * 0.82); ctx.lineTo(s * 0.56, s * 0.82);
    ctx.lineTo(s * 0.5, s * 0.52);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.05, s * 0.14, -s * 0.38);
    ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    for (var w = 0; w < 3; w++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.42 + w * s * 0.1, s * 0.6);
      ctx.quadraticCurveTo(0, s * 0.34 + w * s * 0.12, s * 0.42 - w * s * 0.1, s * 0.6);
      ctx.strokeStyle = md; ctx.lineWidth = 1.4; ctx.stroke();
    }
    circ(ctx, -s * 0.09, -s * 0.66, s * 0.04, col, null);
    circ(ctx, s * 0.09, -s * 0.66, s * 0.04, col, null);
  } else { // 旧书一摞
    for (var b = 0; b < 3; b++) {
      var y = s * 0.52 - b * s * 0.42, off = (b - 1) * s * 0.1;
      rr(ctx, -s * 0.66 + off, y - s * 0.2, s * 1.32, s * 0.4, 2);
      ctx.fillStyle = hot ? 'rgba(64,255,94,0.13)' : 'rgba(64,255,94,0.05)'; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
      line(ctx, -s * 0.44 + off, y - s * 0.2, -s * 0.44 + off, y + s * 0.2, 1.6, md);
      line(ctx, -s * 0.2 + off, y, s * 0.42 + off, y, 1.5, md);
    }
    line(ctx, s * 0.3, -s * 0.72, s * 0.3, -s * 0.34, 2, col);
  }
  ctx.restore();
}
function cloth(ctx) {
  rr(ctx, 14, 58, 452, 224, 6);
  ctx.fillStyle = 'rgba(64,255,94,0.045)'; ctx.fill();
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  rr(ctx, 24, 68, 432, 204, 4);
  ctx.strokeStyle = 'rgba(64,255,94,0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
  for (var i = 0; i < 24; i++) {
    var x = 22 + i * 19;
    line(ctx, x, 282, x - 3, 294, 1.2, C_FAINT);
  }
  for (var s = 0; s < 40; s++) circ(ctx, 30 + rnd(s * 3) * 420, 74 + rnd(s * 7 + 1) * 196, 1.3, 'rgba(64,255,94,0.14)', null);
}
function magnifier(ctx, cx, cy, r) {
  circ(ctx, cx, cy, r, null, C_HI, 2.6);
  circ(ctx, cx, cy, r - 5, null, C_FAINT, 1.2);
  line(ctx, cx + r * 0.72, cy + r * 0.72, cx + r * 1.28, cy + r * 1.28, 5, C_HI);
}
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0;
  head(ctx, '潘家园选摊', d.status, page);
  cloth(ctx);
  var i;
  for (i = 0; i < 6; i++) {
    if (i === idx) continue;
    objectGlyph(ctx, i, SPOTS[i][0], SPOTS[i][1], 30, false);
    textC(ctx, STALLS[i], SPOTS[i][0], SPOTS[i][1] + 44, '11px sans-serif', C_DIM);
  }
  // 记录纸包在布角
  parcel(ctx, 442, 86, 34, idx === 6);
  textC(ctx, '记录', 442, 122, '11px sans-serif', idx === 6 ? C_HI : C_DIM);
  if (idx === 6) {
    parcel(ctx, 240, 158, 104, true);
    textC(ctx, '买完记录', 240, 240, 'bold 24px sans-serif', C_HI);
    var st = page._load();
    textC(ctx, '已记录 ' + ((st.records || []).length) + ' 次 · 点头进入记录页', 240, 264, '12px sans-serif', C_MD);
  } else {
    objectGlyph(ctx, idx, 240, 156, 58, true);
    magnifier(ctx, 240, 156, 74);
    textC(ctx, STALLS[idx], 240, 262, 'bold 24px sans-serif', C_HI);
  }
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 302, '11px sans-serif', C_DIM);
}
function parcel(ctx, cx, cy, w, hot) {
  var h = w * 0.72;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 3);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.15)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  line(ctx, cx, cy - h / 2, cx, cy + h / 2, 1.6, hot ? C_MD : C_FAINT);
  line(ctx, cx - w / 2, cy, cx + w / 2, cy, 1.6, hot ? C_MD : C_FAINT);
  ctx.beginPath(); ctx.moveTo(cx, cy - h / 2);
  ctx.quadraticCurveTo(cx - w * 0.3, cy - h * 0.86, cx - w * 0.08, cy - h * 0.58);
  ctx.quadraticCurveTo(cx + w * 0.16, cy - h * 0.9, cx + w * 0.26, cy - h * 0.56);
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
}
function tag(ctx, x, y, label, state) {
  // state 0 未到 1 当前 2 已盖印
  rr(ctx, x - 44, y - 17, 88, 34, 3);
  ctx.fillStyle = state === 2 ? 'rgba(64,255,94,0.20)' : (state === 1 ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)');
  ctx.fill();
  ctx.strokeStyle = state ? C_HI : C_DIM; ctx.lineWidth = state === 1 ? 2.4 : 1.5; ctx.stroke();
  circ(ctx, x - 36, y, 3.4, null, state ? C_HI : C_DIM, 1.5);
  textC(ctx, label, x + 4, y + 5, (state === 1 ? 'bold ' : '') + '13px sans-serif', state ? C_HI : C_DIM);
  if (state === 2) stamp(ctx, x + 34, y - 12, '讫', true);
}
function drawDetail(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STALLS[sel], d.status, page);
  cloth(ctx);
  objectGlyph(ctx, sel, 150, 168, 62, true);
  magnifier(ctx, 150, 168, 80);
  textC(ctx, STALLS[sel] + ' ' + n + ' / 4', 150, 272, 'bold 16px sans-serif', C_HI);
  var pos = [[356, 96], [356, 146], [356, 196], [356, 246]];
  for (var i = 0; i < 4; i++) {
    var state = i < n ? 2 : (i === n ? 1 : 0);
    ctx.setLineDash(state === 1 ? [] : [3, 5]);
    line(ctx, 196, 150 + i * 12, pos[i][0] - 46, pos[i][1], 1.3, state ? C_MD : C_FAINT);
    ctx.setLineDash([]);
    tag(ctx, pos[i][0], pos[i][1], CHECKS[i], state);
  }
  info(ctx, d);
  focusMark(ctx, page, 4);
}
function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '买完记录', d.status, page);
  cloth(ctx);
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 62 + (i % 3) * 150, y = 118 + Math.floor(i / 3) * 96;
    var has = i < last.length;
    parcel(ctx, x + 40, y, has ? 92 : 76, has);
    if (has) {
      var gi = STALLS.indexOf(last[i].item);
      if (gi >= 0) objectGlyph(ctx, gi, x + 40, y - 2, 20, true);
      textC(ctx, clip(last[i].item, 6), x + 40, y + 52, '12px sans-serif', C_HI);
    } else textC(ctx, '空包', x + 40, y + 48, '11px sans-serif', C_FAINT);
  }
  textC(ctx, '共 ' + recs.length + ' 次', 240, 290, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 2);
}
export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'detail') drawDetail(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
