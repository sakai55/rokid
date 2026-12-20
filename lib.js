import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup (Simulator swipe sends keyup only) executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: ignored, never booked
  var k = key;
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
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function poly(ctx, pts, w, color, close) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}
export function fillPoly(ctx, pts, color) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
export function text(ctx, s, x, y, font, color) { ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y); }
export function textW(s, size) {
  s = String(s); var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  return w;
}
export function textC(ctx, s, cx, y, font, color) {
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  text(ctx, s, cx - textW(s, size) / 2, y, font, color);
}
export function disc(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
export function ring(ctx, x, y, r, w, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
export function arc(ctx, x, y, r, a0, a1, w, color) { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
export function wave(ctx, y, x0, x1, color, w, amp) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); var x = x0, up = true; ctx.moveTo(x, y);
  while (x < x1) { var nx = Math.min(x + 30, x1); ctx.quadraticCurveTo(x + 15, y + (up ? -amp : amp), nx, y); x = nx; up = !up; }
  ctx.stroke();
}
export function steam(ctx, x, y, h, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 7, y - h * 0.33, x + 7, y - h * 0.66, x, y - h);
  ctx.stroke();
}
export function beam(ctx, x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / len * 9, ny = dx / len * 9;
  fillPoly(ctx, [[x1 + nx, y1 + ny], [x2, y2], [x1 - nx, y1 - ny]], 'rgba(125,255,158,0.13)');
  line(ctx, x1, y1, x2, y2, 2, 'rgba(125,255,158,0.7)');
}
export function person(ctx, x, y, s, color) {
  ring(ctx, x, y - s * 1.55, s * 0.34, 2.4, color);
  line(ctx, x, y - s * 1.2, x, y - s * 0.45, 2.6, color);
  line(ctx, x, y - s * 0.45, x - s * 0.45, y, 2.4, color);
  line(ctx, x, y - s * 0.45, x + s * 0.45, y, 2.4, color);
  line(ctx, x - s * 0.6, y - s * 0.85, x + s * 0.6, y - s * 0.85, 2.2, color);
}
export function labels(ctx, page, list) {
  line(ctx, 0, 228, 452, 228, 1.2, C_FAINT);
  var n = list.length, w = 452 / n;
  for (var i = 0; i < n; i++) {
    var hot = (page._focus || 0) === i, cx = w * i + w / 2;
    if (hot) { rr(ctx, w * i + 4, 232, w - 8, 18, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6; ctx.stroke(); }
    var size = textW(list[i], 12) > w - 14 ? 10 : 12;
    textC(ctx, list[i], cx, 245, (hot ? 'bold ' : '') + size + 'px sans-serif', hot ? C_HI : C_DIM);
  }
}
export function errStamp(ctx, page) {
  var evt = (page.data && page.data.evt) || '';
  var m = String(evt).match(/^E\d{4}/);
  if (!m) return;
  text(ctx, m[0], 452 - textW(m[0], 15) - 8, 22, 'bold 15px monospace', C_HI);
  line(ctx, 452 - textW(m[0], 15) - 10, 27, 444, 27, 1.6, C_MD);
}
export function recordsOf(page) {
  try { var st = page._load(); return (st && st.records) || []; } catch (e) { return []; }
}

// Checkout counter from above (v1.1.0): the six goods sit as objects on
// the counter; on the check page due / paid / change are three coin
// stacks whose heights are the amounts, with a ghost stack for the
// change that should come back, compared side by side. Only the one
// conclusion sentence is shown, never the working. Mechanism, content,
// storage key and error codes unchanged.
var NAMES = ['矿泉水', '面包', '牛奶', '鸡蛋', '青菜', '纸巾'];
var DUES = [3, 8, 12, 15, 6, 10];
function counter(ctx) {
  fillPoly(ctx, [[18, 34], [434, 34], [452, 222], [0, 222]], C_FILL);
  poly(ctx, [[18, 34], [434, 34], [452, 222], [0, 222]], 2.2, 'rgba(64,255,94,0.5)', true);
  line(ctx, 10, 128, 442, 128, 1.4, C_FAINT); // counter seam
  // till at the back right: body, display, keys
  rr(ctx, 356, 44, 76, 52, 7); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, 366, 52, 56, 16, 3); ctx.strokeStyle = C_MD; ctx.stroke();
  for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) disc(ctx, 372 + c * 15, 78 + r * 11, 3, 'rgba(64,255,94,0.55)');
  textC(ctx, '收银台', 62, 58, '13px sans-serif', C_DIM);
}
function goods(ctx, i, cx, cy, s, hot) {
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM, k;
  if (i === 0) { // water bottle
    poly(ctx, [[cx - s * 0.28, cy + s * 0.75], [cx - s * 0.28, cy - s * 0.25], [cx - s * 0.12, cy - s * 0.55], [cx - s * 0.12, cy - s * 0.8], [cx + s * 0.12, cy - s * 0.8], [cx + s * 0.12, cy - s * 0.55], [cx + s * 0.28, cy - s * 0.25], [cx + s * 0.28, cy + s * 0.75]], 2.4, c, true);
    line(ctx, cx - s * 0.28, cy + s * 0.05, cx + s * 0.28, cy + s * 0.05, 1.8, dim);
    line(ctx, cx - s * 0.28, cy + s * 0.4, cx + s * 0.28, cy + s * 0.4, 1.8, dim);
    wave(ctx, cy + s * 0.22, cx - s * 0.24, cx + s * 0.24, dim, 1.6, 3);
  } else if (i === 1) { // bread loaf with slashes
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.25, s * 0.75, s * 0.5, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + s * 0.75, cy + s * 0.72); ctx.lineTo(cx - s * 0.75, cy + s * 0.72); ctx.closePath();
    ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    for (k = -1; k <= 1; k++) line(ctx, cx + k * s * 0.38 - s * 0.12, cy - s * 0.05, cx + k * s * 0.38 + s * 0.12, cy + s * 0.22, 2.2, dim);
  } else if (i === 2) { // milk carton, gable top
    poly(ctx, [[cx - s * 0.42, cy + s * 0.75], [cx - s * 0.42, cy - s * 0.35], [cx, cy - s * 0.8], [cx + s * 0.42, cy - s * 0.35], [cx + s * 0.42, cy + s * 0.75]], 2.4, c, true);
    line(ctx, cx - s * 0.42, cy - s * 0.35, cx + s * 0.42, cy - s * 0.35, 1.8, dim);
    line(ctx, cx, cy - s * 0.8, cx, cy - s * 0.35, 1.6, dim);
    disc(ctx, cx, cy + s * 0.22, s * 0.2, dim);
  } else if (i === 3) { // eggs in a tray
    poly(ctx, [[cx - s * 0.8, cy + s * 0.45], [cx + s * 0.8, cy + s * 0.45], [cx + s * 0.62, cy + s * 0.78], [cx - s * 0.62, cy + s * 0.78]], 2.2, c, true);
    for (k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.ellipse(cx - s * 0.45 + k * s * 0.45, cy + s * 0.18, s * 0.2, s * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    }
  } else if (i === 4) { // leafy greens bunch
    for (k = -2; k <= 2; k++) {
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.75);
      ctx.quadraticCurveTo(cx + k * s * 0.42, cy + s * 0.1, cx + k * s * 0.3, cy - s * 0.72 + Math.abs(k) * s * 0.16);
      ctx.quadraticCurveTo(cx + k * s * 0.1, cy + s * 0.05, cx, cy + s * 0.75);
      ctx.strokeStyle = k === 0 ? c : dim; ctx.lineWidth = 2; ctx.stroke();
    }
    line(ctx, cx - s * 0.22, cy + s * 0.55, cx + s * 0.22, cy + s * 0.55, 3, c); // tie
  } else { // tissue box, sheet pulled up
    poly(ctx, [[cx - s * 0.8, cy + s * 0.15], [cx - s * 0.55, cy - s * 0.25], [cx + s * 0.8, cy - s * 0.25], [cx + s * 0.8, cy + s * 0.72], [cx - s * 0.8, cy + s * 0.72]], 2.4, c, true);
    line(ctx, cx - s * 0.8, cy + s * 0.15, cx + s * 0.8, cy + s * 0.15, 1.8, dim);
    ctx.beginPath(); ctx.moveTo(cx - s * 0.15, cy - s * 0.25);
    ctx.bezierCurveTo(cx - s * 0.3, cy - s * 0.85, cx + s * 0.35, cy - s * 0.95, cx + s * 0.22, cy - s * 0.25);
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  }
}
function stackH(amt) { return amt <= 0 ? 0 : Math.min(118, 16 + 34 * Math.log(1 + amt) / Math.log(10) * 1.9); }
function coinStack(ctx, cx, baseY, amt, label, hot, ghost) {
  var h = stackH(amt), c = ghost ? 'rgba(125,255,158,0.5)' : (hot ? C_HI : C_MD);
  line(ctx, cx - 34, baseY, cx + 34, baseY, 2.4, C_DIM);
  if (amt <= 0) { ring(ctx, cx, baseY - 8, 15, 1.8, C_FAINT); }
  var n = Math.max(1, Math.round(h / 9));
  for (var i = 0; i < n && amt > 0; i++) {
    var y = baseY - 6 - i * 9;
    ctx.beginPath(); ctx.ellipse(cx, y, 27, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = ghost ? 'rgba(64,255,94,0.05)' : (i === n - 1 ? C_FILL2 : C_FILL); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = i === n - 1 ? 2.4 : 1.7; ctx.stroke();
  }
  if (amt > 0) textC(ctx, '¥', cx, baseY - 6 - (n - 1) * 9 + 5, 'bold 13px sans-serif', c);
  textC(ctx, label, cx, baseY + 22, (hot ? 'bold 15px' : '14px') + ' sans-serif', hot ? C_HI : C_MD);
  textC(ctx, amt + '元', cx, baseY - h - 16, 'bold 16px sans-serif', c);
}
function banknote(ctx, cx, cy, amt) {
  rr(ctx, cx - 58, cy - 26, 116, 52, 6); ctx.fillStyle = 'rgba(64,255,94,0.10)'; ctx.fill();
  ctx.strokeStyle = 'rgba(125,255,158,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ring(ctx, cx, cy, 17, 1.8, 'rgba(125,255,158,0.6)');
  textC(ctx, String(amt), cx, cy + 6, 'bold 15px sans-serif', 'rgba(125,255,158,0.85)');
  disc(ctx, cx - 46, cy - 15, 4, 'rgba(125,255,158,0.5)'); disc(ctx, cx + 46, cy + 15, 4, 'rgba(125,255,158,0.5)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var logs = (st && st.logs) || [];
  if (kind === 'index') {
    counter(ctx);
    var idx = page._idx || 0;
    for (var i = 0; i < 6; i++) {
      var cx = 82 + (i % 3) * 118, cy = i < 3 ? 92 : 172, hot = i === idx;
      if (hot) { ring(ctx, cx, cy, 46, 2.4, C_HI); arc(ctx, cx, cy, 53, -0.6, 1.2, 3, C_MD); }
      goods(ctx, i, cx, cy, 38, hot);
      textC(ctx, NAMES[i] + ' ' + DUES[i] + '元', cx, cy + 52, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, '核对记录 ' + logs.length + ' 条', 394, 130, '12px sans-serif', C_DIM);
  } else if (kind === 'check') {
    counter(ctx);
    var idx2 = page._idx || 0, due = DUES[idx2], paid = page._paid || 0, back = page._back_amt || 0;
    var should = Math.max(paid - due, 0);
    goods(ctx, idx2, 52, 74, 30, true);
    textC(ctx, NAMES[idx2], 52, 122, 'bold 14px sans-serif', C_HI);
    if (paid >= 100) banknote(ctx, 196, 66, paid);
    coinStack(ctx, 128, 196, due, '应付', false, false);
    coinStack(ctx, 224, 196, paid, '实付', false, false);
    coinStack(ctx, 316, 196, back, '找回', true, false);
    coinStack(ctx, 402, 196, should, '应找', false, true);
    // compare line between the change stack and the should-be stack tops
    var yBack = 196 - stackH(back) - 34, yShould = 196 - stackH(should) - 34;
    line(ctx, 316, yBack, 402, yShould, 1.8, page._result ? C_HI : C_FAINT);
    textC(ctx, page._result ? page._result : '调好实付和找回，按结论', 226, 30, 'bold 21px sans-serif', C_HI);
  } else { // record: recent checks as little coin-stack pairs
    counter(ctx);
    textC(ctx, '核对 ' + logs.length + ' 次', 226, 30, 'bold 18px sans-serif', C_HI);
    var recent = logs.slice(-6);
    if (!recent.length) textC(ctx, '还没有核对记录', 226, 120, '15px sans-serif', C_DIM);
    for (var j = 0; j < recent.length; j++) {
      var r = recent[j], x = 52 + j * 70;
      coinStack(ctx, x, 168, r.back || 0, '', false, false);
      textC(ctx, String(r.item || ''), x, 196, '12px sans-serif', C_MD);
      textC(ctx, String(r.result || ''), x, 214, 'bold 12px sans-serif', r.result === '对的' ? C_HI : C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
