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
  if (key === 'GlobalHook') return false; // host prefix: ignore, never ledger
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

// Egg cross-section and carton (v1.1.0): the six ways to boil an egg are six
// eggs in a carton; the chosen egg is lifted out and shown halved, its yolk
// ring filling as the timer runs. Watch page puts the chosen egg over a
// bubbling pot; record page lines the served halves on a plate.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['溏心蛋', '半熟蛋', '全熟蛋', '茶叶蛋', '卤蛋', '温泉蛋'];
var SECS = [360, 420, 600, 1800, 1500, 2700];
function eggShell(ctx, x, y, w, h, c, lw) {
  ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.bezierCurveTo(x + w * 0.42, y - h / 2, x + w / 2, y - h * 0.08, x + w / 2, y + h * 0.18);
  ctx.bezierCurveTo(x + w / 2, y + h * 0.42, x + w * 0.3, y + h / 2, x, y + h / 2);
  ctx.bezierCurveTo(x - w * 0.3, y + h / 2, x - w / 2, y + h * 0.42, x - w / 2, y + h * 0.18);
  ctx.bezierCurveTo(x - w / 2, y - h * 0.08, x - w * 0.42, y - h / 2, x, y - h / 2);
  ctx.stroke();
}
function halfEgg(ctx, x, y, r, frac, hot) {
  // shell rim, white, yolk; the set ring around the yolk fills with frac
  eggShell(ctx, x, y, r * 1.7, r * 2.15, hot ? C_HI : C_MD, hot ? 3 : 2.2);
  eggShell(ctx, x, y, r * 1.42, r * 1.86, 'rgba(64,255,94,0.5)', 1.6);
  disc(ctx, x, y + r * 0.14, r * 0.44, hot ? 'rgba(125,255,158,0.85)' : 'rgba(64,255,94,0.55)');
  ring(ctx, x, y + r * 0.14, r * 0.44, 1.8, hot ? C_HI : C_MD);
  ring(ctx, x, y + r * 0.14, r * 0.63, 2, C_FAINT);
  if (frac > 0) arc(ctx, x, y + r * 0.14, r * 0.63, -Math.PI / 2, -Math.PI / 2 + Math.min(frac, 1) * Math.PI * 2, 5, C_HI);
  // crack zigzag across the top of the shell
  poly(ctx, [[x - r * 0.55, y - r * 0.78], [x - r * 0.3, y - r * 0.6], [x - r * 0.08, y - r * 0.8], [x + r * 0.16, y - r * 0.6], [x + r * 0.4, y - r * 0.8], [x + r * 0.58, y - r * 0.62]], 1.8, hot ? C_HI : C_DIM);
}
function oval(ctx, x, y, rx, ry, fill, stroke, lw) {
  ctx.beginPath();
  ctx.moveTo(x - rx, y);
  ctx.bezierCurveTo(x - rx, y - ry, x + rx, y - ry, x + rx, y);
  ctx.bezierCurveTo(x + rx, y + ry, x - rx, y + ry, x - rx, y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function timersOf(page) {
  try { var st = page._load(); return (st && st.timers) || {}; } catch (e) { return {}; }
}
function stateOf(timers, i) {
  var t = timers[String(i)];
  if (!t) return { kind: 'none', frac: 0, left: 0 };
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  if (el >= t.secs) return { kind: 'done', frac: 1, left: 0 };
  return { kind: 'run', frac: el / t.secs, left: t.secs - el };
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  var i;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') {
    var idx = page._idx || 0;
    // carton: back rim, cups, scalloped front
    poly(ctx, [[18, 118], [298, 118], [282, 196], [34, 196]], 2, C_DIM, true);
    fillPoly(ctx, [[18, 118], [298, 118], [282, 196], [34, 196]], 'rgba(6,34,15,0.55)');
    for (i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var ex = 68 + col * 90, ey = (row ? 158 : 96) - (i === idx ? 16 : 0);
      var hot = i === idx;
      // cup under each egg
      arc(ctx, ex, (row ? 158 : 96) + 30, 30, 0.15 * Math.PI, 0.85 * Math.PI, 2, C_DIM);
      eggShell(ctx, ex, ey, 56, 72, hot ? C_HI : C_MD, hot ? 3 : 2.2);
      if (hot) {
        poly(ctx, [[ex - 20, ey - 26], [ex - 8, ey - 16], [ex + 2, ey - 28], [ex + 14, ey - 17], [ex + 22, ey - 26]], 2, C_HI);
        ring(ctx, ex, ey, 44, 1.5, 'rgba(125,255,158,0.55)');
      }
      textC(ctx, NAMES[i], ex, ey + 2, (hot ? 'bold ' : '') + '12px sans-serif', hot ? C_HI : C_MD);
      textC(ctx, SECS[i] + ' 秒', ex, ey + 18, '10px sans-serif', C_DIM);
    }
    line(ctx, 18, 196, 298, 196, 2.4, C_MD);
    for (i = 0; i < 7; i++) arc(ctx, 38 + i * 40, 196, 20, 0, Math.PI, 1.6, C_DIM);
    // chosen egg halved, enlarged at right; ring scaled by suggested time
    beam(ctx, 298, 100, 344, 92);
    halfEgg(ctx, 382, 96, 50, SECS[idx] / 2700, true);
    textC(ctx, NAMES[idx], 382, 172, 'bold 18px sans-serif', C_HI);
    textC(ctx, '建议 ' + SECS[idx] + ' 秒', 382, 194, '12px sans-serif', C_MD);
    textC(ctx, '蛋黄环按建议时长', 382, 214, '10px sans-serif', C_DIM);
  } else if (kind === 'watch') {
    var idx2 = page._idx || 0, timers = timersOf(page), st = stateOf(timers, idx2);
    // six mini eggs along the top carry every pot's state
    for (i = 0; i < 6; i++) {
      var mx = 44 + i * 73, s2 = stateOf(timers, i), hot2 = i === idx2;
      eggShell(ctx, mx, 26, 34, 44, hot2 ? C_HI : (s2.kind === 'none' ? C_DIM : C_MD), hot2 ? 2.6 : 1.8);
      if (s2.kind === 'run') arc(ctx, mx, 30, 11, -Math.PI / 2, -Math.PI / 2 + s2.frac * Math.PI * 2, 3.4, C_HI);
      if (s2.kind === 'done') disc(ctx, mx, 30, 8, C_HI);
      textC(ctx, NAMES[i], mx, 60, (hot2 ? 'bold ' : '') + '10px sans-serif', hot2 ? C_HI : C_DIM);
    }
    // pot with bubbling water; chosen egg halved above the rim
    steam(ctx, 116, 116, 30, 'rgba(125,255,158,0.5)', 2.2);
    steam(ctx, 262, 116, 34, 'rgba(125,255,158,0.4)', 2.2);
    halfEgg(ctx, 188, 100, 30, st.frac, true);
    poly(ctx, [[58, 132], [318, 132], [300, 214], [76, 214]], 2.6, C_MD, true);
    fillPoly(ctx, [[58, 132], [318, 132], [300, 214], [76, 214]], 'rgba(6,34,15,0.6)');
    arc(ctx, 188, 132, 130, 0, Math.PI, 2.4, C_HI);
    wave(ctx, 140, 70, 306, 'rgba(125,255,158,0.65)', 2, 3.5);
    line(ctx, 58, 146, 38, 156, 3, C_MD); line(ctx, 318, 146, 338, 156, 3, C_MD);
    // bubbles rise with progress; stove flames under the pot
    var nb = st.kind === 'none' ? 3 : 4 + Math.floor(st.frac * 8);
    for (i = 0; i < nb; i++) {
      var bx = 92 + (i * 53) % 196, by = 202 - ((i * 29 + Math.floor(st.frac * 60)) % 52);
      ring(ctx, bx, by, 3 + (i % 3) * 2, 1.6, 'rgba(125,255,158,0.7)');
    }
    for (i = 0; i < 5; i++) {
      var fx = 116 + i * 36;
      poly(ctx, [[fx - 9, 226], [fx, 214], [fx + 9, 226]], 2, i % 2 ? C_MD : C_HI);
    }
    // state readout at right
    textC(ctx, NAMES[idx2], 392, 116, 'bold 17px sans-serif', C_HI);
    if (st.kind === 'none') {
      textC(ctx, '未登记', 392, 146, '15px sans-serif', C_MD);
      textC(ctx, '点头登记计时', 392, 170, '11px sans-serif', C_DIM);
      textC(ctx, SECS[idx2] + ' 秒', 392, 192, '12px sans-serif', C_MD);
    } else if (st.kind === 'run') {
      textC(ctx, '还剩 ' + st.left + ' 秒', 392, 146, 'bold 16px sans-serif', C_HI);
      textC(ctx, '蛋黄环在凝固', 392, 170, '11px sans-serif', C_DIM);
    } else {
      textC(ctx, '到时了', 392, 146, 'bold 18px sans-serif', C_HI);
      textC(ctx, '点头确认出锅', 392, 170, '11px sans-serif', C_DIM);
    }
  } else {
    var recs = recordsOf(page);
    textC(ctx, '出锅记录 ' + recs.length + ' 条', 226, 34, 'bold 17px sans-serif', C_HI);
    // serving plate with halved eggs, steam still rising
    oval(ctx, 226, 158, 204, 44, C_FILL, C_MD, 2.4);
    oval(ctx, 226, 158, 168, 32, null, C_DIM, 1.4);
    if (!recs.length) {
      eggShell(ctx, 226, 128, 52, 68, C_DIM, 2.2);
      textC(ctx, '还没有出锅记录', 226, 216, '12px sans-serif', C_DIM);
    }
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i];
      var px = 62 + i * 66;
      steam(ctx, px, 92, 26, 'rgba(125,255,158,0.45)', 1.8);
      halfEgg(ctx, px, 132, 27, 1, i === 0);
      textC(ctx, String(r.item || ''), px, 188, '10px sans-serif', i === 0 ? C_HI : C_MD);
    }
    if (recs.length) textC(ctx, '只有到时后确认出锅才记一条', 226, 218, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
