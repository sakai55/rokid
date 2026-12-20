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


// 单手开物 v1.1.0 公用绘制。
// 界面是桌沿剖面：一条桌沿横贯画面，六件东西坐在桌沿上，
// 单手杠杆的弧线从桌沿支点出发——固定点在桌沿、膝盖、墙角，
// 力只从一只手来。步骤页是选中物件的剖面放大，盖子随勾选
// 一步步被杠杆弧线撬开；记录页是开好的盖子一排。
export var VERSION = '1.1.0';
var ITEMS = ['瓶盖', '零食包装', '快递箱', '罐头', '药瓶', '饮料拉环'];

function tableEdge(ctx, y) {
  line(ctx, 8, y, 472, y, 3, C_DIM);
  line(ctx, 8, y + 7, 472, y + 7, 1.4, C_FAINT);
  for (var i = 0; i < 16; i++) line(ctx, 20 + i * 29, y + 7, 12 + i * 29, y + 20, 1.1, 'rgba(64,255,94,0.18)');
  // 支点三角（桌沿卡住物件的地方）
  ctx.beginPath(); ctx.moveTo(226, y + 22); ctx.lineTo(240, y + 2); ctx.lineTo(254, y + 22); ctx.closePath();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
}
function leverArc(ctx, cx, cy, r, open, hot) {
  var col = hot ? C_HI : C_DIM;
  ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.95);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.setLineDash([]);
  var a = Math.PI * (1.05 + 0.9 * open);
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.05, a);
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
  var tx = cx + Math.cos(a) * r, ty = cy + Math.sin(a) * r;
  circ(ctx, tx, ty, 5, col, null);
  // 箭头
  var ta = a + Math.PI / 2;
  line(ctx, tx, ty, tx - Math.cos(ta - 0.5) * 14, ty - Math.sin(ta - 0.5) * 14, 2.6, col);
  line(ctx, tx, ty, tx - Math.cos(ta + 0.5) * 14, ty - Math.sin(ta + 0.5) * 14, 2.6, col);
}
function objectGlyph(ctx, idx, cx, cy, s, hot, open) {
  // cy = 桌沿面，物件坐在桌沿上；open 0..1 盖子开启程度
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  open = open || 0;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { // 瓶盖：瓶身+盖
    rr(ctx, -s * 0.44, -s * 1.15, s * 0.88, s * 1.15, 5);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.44, -s * 0.62, s * 0.44, -s * 0.62, 1.5, md);
    ctx.save(); ctx.translate(-s * 0.3, -s * 1.18); ctx.rotate(-open * 0.9);
    rr(ctx, -s * 0.06, -s * 0.24, s * 0.72, s * 0.24, 3);
    ctx.fillStyle = 'rgba(64,255,94,0.24)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    for (var i = 0; i < 5; i++) line(ctx, s * 0.04 + i * s * 0.13, -s * 0.24, s * 0.04 + i * s * 0.13, 0, 1.3, md);
    ctx.restore();
  } else if (idx === 1) { // 零食包装：袋口撕开
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, 0); ctx.lineTo(-s * 0.56, -s * 1.1);
    ctx.lineTo(-s * 0.1, -s * (1.1 + open * 0.28));
    ctx.lineTo(s * 0.2, -s * 0.92);
    ctx.lineTo(s * 0.56, -s * (1.02 + open * 0.2));
    ctx.lineTo(s * 0.62, 0); ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.56, -s * 0.86, s * 0.56, -s * 0.8, 1.5, md);
    circ(ctx, 0, -s * 0.42, s * 0.24, null, md, 1.7);
    if (open > 0.3) for (var c = 0; c < 4; c++) circ(ctx, -s * 0.2 + c * s * 0.14, -s * 1.02 - rnd(c * 3) * s * 0.2, 2.6, col, null);
  } else if (idx === 2) { // 快递箱：箱盖翻开
    rr(ctx, -s * 0.72, -s * 0.86, s * 1.44, s * 0.86, 3);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.11)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, 0, -s * 0.86, 0, 0, 1.6, md);
    line(ctx, -s * 0.72, -s * 0.44, s * 0.72, -s * 0.44, 1.3, md);
    ctx.save(); ctx.translate(-s * 0.72, -s * 0.86); ctx.rotate(-open * 1.9);
    rr(ctx, 0, -s * 0.1, s * 0.72, s * 0.1, 2);
    ctx.fillStyle = 'rgba(64,255,94,0.22)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(s * 0.72, -s * 0.86); ctx.rotate(open * 1.9);
    rr(ctx, -s * 0.72, -s * 0.1, s * 0.72, s * 0.1, 2);
    ctx.fillStyle = 'rgba(64,255,94,0.22)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  } else if (idx === 3) { // 罐头：盖卷起
    rr(ctx, -s * 0.56, -s * 1.0, s * 1.12, s * 1.0, 4);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.56, -s * 0.72, s * 0.56, -s * 0.72, 1.5, md);
    line(ctx, -s * 0.56, -s * 0.3, s * 0.56, -s * 0.3, 1.5, md);
    ctx.save(); ctx.translate(-s * 0.56, -s * 1.0); ctx.rotate(-open * 2.2);
    ctx.beginPath(); ctx.ellipse(s * 0.56, 0, s * 0.56, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.24)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    circ(ctx, s * 0.34, -s * 1.08 - open * s * 0.3, s * 0.13, null, col, 2);
  } else if (idx === 4) { // 药瓶：下压盖
    rr(ctx, -s * 0.42, -s * 1.02, s * 0.84, s * 1.02, 6);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, -s * 0.3, -s * 0.66, s * 0.6, s * 0.44, 3);
    ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke();
    line(ctx, 0, -s * 0.58, 0, -s * 0.3, 2.4, col);
    line(ctx, -s * 0.14, -s * 0.44, s * 0.14, -s * 0.44, 2.4, col);
    ctx.save(); ctx.translate(s * 0.42, -s * 1.04); ctx.rotate(open * 1.1);
    rr(ctx, -s * 0.84, -s * 0.26, s * 0.84, s * 0.26, 3);
    ctx.fillStyle = 'rgba(64,255,94,0.24)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
    if (open > 0.5) for (var p = 0; p < 3; p++) circ(ctx, -s * 0.16 + p * s * 0.17, -s * 1.14 - rnd(p * 7) * s * 0.14, 3, col, null);
  } else { // 饮料拉环：易拉罐
    rr(ctx, -s * 0.42, -s * 1.24, s * 0.84, s * 1.24, 7);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -s * 1.24, s * 0.42, s * 0.1, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.translate(0, -s * 1.26); ctx.rotate(-open * 1.5);
    circ(ctx, s * 0.2, -s * 0.12, s * 0.15, null, col, 2.4);
    ctx.restore();
    line(ctx, -s * 0.42, -s * 0.8, s * 0.42, -s * 0.8, 1.5, md);
    if (open > 0.4) for (var b = 0; b < 4; b++) circ(ctx, (rnd(b * 5) - 0.5) * s * 0.7, -s * 1.44 - rnd(b * 9) * s * 0.3, 2.4 + rnd(b) * 2, md, null);
  }
  ctx.restore();
}
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0;
  head(ctx, '单手开物', d.status, page);
  tableEdge(ctx, 238);
  var i;
  for (i = 0; i < 6; i++) {
    var x = 52 + i * 66;
    if (i === idx) continue;
    objectGlyph(ctx, i, x, 238, 30, false, 0);
    textC(ctx, ITEMS[i], x, 268, '11px sans-serif', C_DIM);
  }
  // 记录：开好的盖子
  circ(ctx, 448, 216, 17, idx === 6 ? 'rgba(64,255,94,0.2)' : null, idx === 6 ? C_HI : C_DIM, 2);
  circ(ctx, 448, 216, 8, null, idx === 6 ? C_HI : C_DIM, 1.6);
  textC(ctx, '记录', 448, 268, '11px sans-serif', idx === 6 ? C_HI : C_DIM);
  if (idx === 6) {
    var st = page._load();
    circ(ctx, 240, 158, 52, 'rgba(64,255,94,0.14)', C_HI, 2.6);
    circ(ctx, 240, 158, 30, null, C_MD, 2);
    textC(ctx, '完成记录', 240, 238, 'bold 23px sans-serif', C_HI);
    textC(ctx, '已完成 ' + ((st.logs || []).length) + ' 次 · 点头进入记录', 240, 264, '12px sans-serif', C_MD);
  } else {
    leverArc(ctx, 240, 238, 104, 0.35, true);
    objectGlyph(ctx, idx, 240, 238, 74, true, 0.3);
    textC(ctx, ITEMS[idx], 240, 276, 'bold 22px sans-serif', C_HI);
  }
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 298, '11px sans-serif', C_DIM);
}
function drawCheck(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, step = page._step || 0;
  var done = page._done || [], count = 0, i;
  for (i = 0; i < 5; i++) if (done[i]) count++;
  head(ctx, ITEMS[idx] + ' · 单手步骤', d.status, page);
  tableEdge(ctx, 252);
  leverArc(ctx, 168, 252, 118, count / 5, true);
  objectGlyph(ctx, idx, 168, 252, 86, true, count / 5);
  textC(ctx, count + ' / 5 步', 168, 282, 'bold 15px sans-serif', C_HI);
  // 五步沿杠杆弧排布，另加完成与记录两个落点
  var labels = [];
  for (i = 0; i < 5; i++) labels.push((d['r' + i] || '').replace(/^[▶·] [✓○] /, ''));
  for (i = 0; i < 7; i++) {
    var y = 78 + i * 28, hot = i === step;
    var name = i < 5 ? labels[i] : (i === 5 ? '全部完成' : '完成记录');
    var isDone = i < 5 && done[i];
    circ(ctx, 306, y - 5, hot ? 9 : 7, isDone ? 'rgba(64,255,94,0.35)' : (hot ? 'rgba(64,255,94,0.18)' : null), hot || isDone ? C_HI : C_DIM, hot ? 2.4 : 1.6);
    if (isDone) textC(ctx, '✓', 306, y - 1, 'bold 10px sans-serif', C_HI);
    else textC(ctx, i < 5 ? String(i + 1) : (i === 5 ? '完' : '记'), 306, y - 1, '10px sans-serif', hot ? C_HI : C_DIM);
    if (i < 6) line(ctx, 306, y + 4, 306, y + 22, 1.4, C_FAINT);
    text(ctx, clip(name, 13), 324, y, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : (isDone ? C_MD : C_DIM));
  }
  if (d.detail) textC(ctx, clip(d.detail, 42), 240, 300, '11px sans-serif', C_DIM);
}
function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), logs = st.logs || [];
  head(ctx, '完成记录', d.status, page);
  tableEdge(ctx, 226);
  var last = logs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 56 + i * 74, has = i < last.length;
    if (has) {
      var gi = ITEMS.indexOf(last[i].item);
      if (gi >= 0) objectGlyph(ctx, gi, x, 226, 38, true, 1);
      textC(ctx, clip(last[i].item, 5), x, 254, '11px sans-serif', C_HI);
      textC(ctx, clip(String(last[i].at || '').slice(5, 10), 6), x, 270, '10px sans-serif', C_DIM);
    } else {
      circ(ctx, x, 206, 15, null, C_FAINT, 1.5);
      textC(ctx, '未开', x, 254, '11px sans-serif', C_FAINT);
    }
  }
  textC(ctx, '共完成 ' + logs.length + ' 次', 240, 292, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 2);
}
export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'check') drawCheck(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
