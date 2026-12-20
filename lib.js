import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook host prefix ignored outright; keydown records,
// paired keyup always swallowed however long held, orphan keyup executes;
// auto-repeat keydown does not re-execute; ledger shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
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


// Aussie market crates seen from above (v1.1.0): six stall crates in a grid,
// each holding its two goods as line icons; camera viewfinder corners frame
// the chosen crate, ticked goods fill in. Check page enlarges the current
// crate inside the photo frame; record page is a row of stamped crates.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var STALL_SHORT = ['Bread', 'Greens', 'Cheese', 'Seafood', 'Flowers', 'Honey'];
var GOOD_SHORT = ['Sourdough', 'Fruit buns', 'Tomatoes', 'Avocados', 'Cheddar', 'Goat cheese', 'Prawns', 'Salmon', 'Native bunch', 'Roses', 'Honey jar', 'Honeycomb'];
function icon(ctx, k, x, y, s, c, filled) {
  var i;
  if (filled) { disc(ctx, x, y, s * 1.15, C_FILL2); }
  if (k === 0) { // sourdough loaf with score marks
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.15, s, s * 0.62, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    for (i = -1; i <= 1; i++) line(ctx, x + i * s * 0.45 - 3, y - s * 0.25, x + i * s * 0.45 + 3, y + s * 0.05, 1.6, c);
  } else if (k === 1) { // fruit buns cluster
    ring(ctx, x - s * 0.45, y + s * 0.25, s * 0.48, 2, c); ring(ctx, x + s * 0.45, y + s * 0.25, s * 0.48, 2, c); ring(ctx, x, y - s * 0.4, s * 0.48, 2, c);
    disc(ctx, x, y - s * 0.4, 2, c); disc(ctx, x - s * 0.45, y + s * 0.25, 2, c); disc(ctx, x + s * 0.45, y + s * 0.25, 2, c);
  } else if (k === 2) { // tomato with calyx
    ring(ctx, x, y + s * 0.15, s * 0.72, 2.2, c);
    poly(ctx, [[x - s * 0.5, y - s * 0.45], [x, y - s * 0.2], [x + s * 0.5, y - s * 0.45], [x + s * 0.15, y - s * 0.75], [x, y - s * 0.95], [x - s * 0.15, y - s * 0.75]], 1.8, c, true);
  } else if (k === 3) { // avocado half with stone
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.62, s * 0.9, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.08, s * 0.42, s * 0.66, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
    disc(ctx, x, y + s * 0.38, s * 0.26, c);
  } else if (k === 4) { // cheddar wedge with holes
    poly(ctx, [[x - s, y + s * 0.6], [x + s, y + s * 0.6], [x + s, y - s * 0.6]], 2.2, c, true);
    ring(ctx, x + s * 0.45, y + s * 0.25, s * 0.18, 1.6, c); ring(ctx, x - s * 0.25, y + s * 0.42, s * 0.13, 1.6, c); ring(ctx, x + s * 0.7, y - s * 0.15, s * 0.12, 1.6, c);
  } else if (k === 5) { // cheese tub
    poly(ctx, [[x - s * 0.8, y - s * 0.35], [x + s * 0.8, y - s * 0.35], [x + s * 0.6, y + s * 0.7], [x - s * 0.6, y + s * 0.7]], 2.2, c, true);
    line(ctx, x - s * 0.92, y - s * 0.55, x + s * 0.92, y - s * 0.55, 3, c);
    line(ctx, x - s * 0.7, y + s * 0.1, x + s * 0.7, y + s * 0.1, 1.4, c);
  } else if (k === 6) { // prawn curve with segments and tail fan
    arc(ctx, x, y, s * 0.72, Math.PI * 0.85, Math.PI * 2.15, 2.6, c);
    for (i = 0; i < 4; i++) { var a = Math.PI * (1.05 + i * 0.32); line(ctx, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92, 1.5, c); }
    poly(ctx, [[x - s * 0.72, y + s * 0.35], [x - s * 1.15, y + s * 0.75], [x - s * 0.45, y + s * 0.8]], 1.8, c, true);
    line(ctx, x + s * 0.55, y - s * 0.6, x + s * 1.05, y - s * 1.0, 1.4, c);
  } else if (k === 7) { // salmon fillet with flake lines
    poly(ctx, [[x - s, y], [x - s * 0.2, y - s * 0.62], [x + s * 0.85, y - s * 0.35], [x + s, y + s * 0.3], [x, y + s * 0.65], [x - s * 0.8, y + s * 0.45]], 2.2, c, true);
    for (i = 0; i < 3; i++) line(ctx, x - s * 0.55 + i * s * 0.5, y - s * 0.32, x - s * 0.3 + i * s * 0.5, y + s * 0.35, 1.5, c);
  } else if (k === 8) { // native bouquet: spiky blooms on stems
    for (i = -1; i <= 1; i++) {
      var bx = x + i * s * 0.55, by = y - s * (i === 0 ? 0.75 : 0.45);
      line(ctx, x, y + s * 0.95, bx, by + s * 0.25, 1.8, c);
      for (var j = 0; j < 6; j++) { var t = j * Math.PI / 3; line(ctx, bx, by, bx + Math.cos(t) * s * 0.34, by + Math.sin(t) * s * 0.34, 1.6, c); }
      disc(ctx, bx, by, 2.4, c);
    }
    line(ctx, x - s * 0.3, y + s * 0.55, x + s * 0.3, y + s * 0.55, 2.4, c);
  } else if (k === 9) { // rose spiral with leaves
    ring(ctx, x, y - s * 0.35, s * 0.5, 2.2, c); arc(ctx, x, y - s * 0.35, s * 0.3, 0.4, 4.6, 1.8, c); arc(ctx, x, y - s * 0.35, s * 0.14, 2.2, 7.4, 1.6, c);
    line(ctx, x, y + s * 0.15, x, y + s * 0.95, 2, c);
    poly(ctx, [[x, y + s * 0.55], [x - s * 0.7, y + s * 0.3], [x - s * 0.15, y + s * 0.8]], 1.7, c, true);
    poly(ctx, [[x, y + s * 0.7], [x + s * 0.7, y + s * 0.45], [x + s * 0.15, y + s * 0.95]], 1.7, c, true);
  } else if (k === 10) { // honey jar with dipper
    rr(ctx, x - s * 0.62, y - s * 0.35, s * 1.24, s * 1.25, 5); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x - s * 0.72, y - s * 0.55, x + s * 0.72, y - s * 0.55, 3.4, c);
    wave(ctx, y + s * 0.15, x - s * 0.5, x + s * 0.5, c, 1.6, 3);
    line(ctx, x + s * 0.3, y - s * 0.55, x + s * 0.85, y - s * 1.05, 2, c);
    ring(ctx, x + s * 0.92, y - s * 1.12, s * 0.2, 2, c);
  } else { // honeycomb hexagons
    var hex = function (hx, hy, r) { var pts = []; for (var j = 0; j < 6; j++) { var t = j * Math.PI / 3 + Math.PI / 6; pts.push([hx + Math.cos(t) * r, hy + Math.sin(t) * r]); } poly(ctx, pts, 1.9, c, true); };
    hex(x, y - s * 0.35, s * 0.52); hex(x - s * 0.62, y + s * 0.35, s * 0.52); hex(x + s * 0.62, y + s * 0.35, s * 0.52);
  }
}
function crate(ctx, x, y, w, h, c, hot) {
  rr(ctx, x, y, w, h, 5); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
  // slats
  line(ctx, x + 4, y + h * 0.34, x + w - 4, y + h * 0.34, 1.1, 'rgba(64,255,94,0.28)');
  line(ctx, x + 4, y + h * 0.67, x + w - 4, y + h * 0.67, 1.1, 'rgba(64,255,94,0.28)');
  line(ctx, x + 7, y + 3, x + 7, y + h - 3, 1.1, 'rgba(64,255,94,0.22)');
  line(ctx, x + w - 7, y + 3, x + w - 7, y + h - 3, 1.1, 'rgba(64,255,94,0.22)');
}
function viewfinder(ctx, x, y, w, h, c) {
  var L = 18, i, pts = [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]];
  for (i = 0; i < 4; i++) {
    line(ctx, pts[i][0], pts[i][1], pts[i][0] + pts[i][2] * L, pts[i][1], 3.2, c);
    line(ctx, pts[i][0], pts[i][1], pts[i][0], pts[i][1] + pts[i][3] * L, 3.2, c);
  }
}
function tickMark(ctx, x, y, s, c) { poly(ctx, [[x - s, y], [x - s * 0.3, y + s * 0.75], [x + s, y - s * 0.8]], 3, c); }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var sel = page._idx || 0, checks = (st && st.checks) || {};
    text(ctx, 'MARKET CRATES FROM ABOVE', 10, 20, '11px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var cx = 14 + (i % 3) * 148, cy = 30 + Math.floor(i / 3) * 94, hot = i === sel;
      crate(ctx, cx, cy, 132, 80, hot ? C_HI : C_DIM, hot);
      icon(ctx, i * 2, cx + 38, cy + 36, 17, hot ? C_HI : C_MD, !!checks[String(i * 2)]);
      icon(ctx, i * 2 + 1, cx + 94, cy + 36, 17, hot ? C_HI : C_MD, !!checks[String(i * 2 + 1)]);
      if (checks[String(i * 2)]) tickMark(ctx, cx + 38, cy + 62, 7, C_HI);
      if (checks[String(i * 2 + 1)]) tickMark(ctx, cx + 94, cy + 62, 7, C_HI);
      textC(ctx, STALL_SHORT[i], cx + 66, cy + 74, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
      if (hot) viewfinder(ctx, cx - 7, cy - 7, 146, 94, C_HI);
    }
  } else if (kind === 'check') {
    var marks = page._marks || [], idx = page._idx || 0, done = 0;
    for (i = 0; i < marks.length; i++) if (marks[i]) done++;
    // enlarged current crate inside the photo frame, left
    crate(ctx, 22, 34, 168, 158, C_HI, true);
    icon(ctx, idx, 106, 104, 44, C_HI, !!marks[idx]);
    if (marks[idx]) tickMark(ctx, 158, 62, 13, C_HI);
    textC(ctx, GOOD_SHORT[idx], 106, 178, 'bold 15px sans-serif', C_HI);
    viewfinder(ctx, 12, 24, 188, 178, page._photo ? C_HI : C_MD);
    if (page._photo) { textC(ctx, 'PHOTO KEPT', 106, 16, 'bold 12px sans-serif', C_HI); disc(ctx, 188, 36, 5, C_HI); }
    else textC(ctx, 'NO PHOTO YET', 106, 16, '12px sans-serif', C_DIM);
    // twelve mini crates, ticked ones fill
    for (i = 0; i < 12; i++) {
      var mx = 222 + (i % 3) * 76, my = 26 + Math.floor(i / 3) * 46, cur = i === idx;
      crate(ctx, mx, my, 66, 38, cur ? C_HI : C_DIM, cur || !!marks[i]);
      icon(ctx, i, mx + 20, my + 19, 11, cur ? C_HI : (marks[i] ? C_MD : C_DIM), !!marks[i]);
      if (marks[i]) tickMark(ctx, mx + 48, my + 19, 8, C_HI);
      if (cur) viewfinder(ctx, mx - 4, my - 4, 74, 46, C_HI);
    }
    textC(ctx, done + ' / 12 ticked', 332, 220, 'bold 14px sans-serif', done === 12 ? C_HI : C_MD);
  } else {
    var recs = recordsOf(page);
    textC(ctx, recs.length ? ('Total ' + recs.length + ' checks done') : 'No checks yet', 226, 34, 'bold 16px sans-serif', C_HI);
    // a row of crates, one stamped per checkout (latest six shown)
    var last = recs.slice(-6);
    for (i = 0; i < 6; i++) {
      var rx = 16 + i * 72, filled = i < last.length;
      crate(ctx, rx, 78, 62, 84, filled ? C_MD : C_DIM, filled);
      if (filled) {
        icon(ctx, (i * 2) % 12, rx + 31, 112, 16, C_MD, true);
        ring(ctx, rx + 31, 140, 13, 2.2, C_HI);
        tickMark(ctx, rx + 31, 140, 7, C_HI);
      } else {
        line(ctx, rx + 12, 104, rx + 50, 104, 1.4, C_FAINT);
        line(ctx, rx + 12, 124, rx + 50, 124, 1.4, C_FAINT);
      }
    }
    if (!recs.length) textC(ctx, 'A crate is stamped only after photo + all 12 ticks', 226, 196, '12px sans-serif', C_DIM);
    else textC(ctx, String(last[last.length - 1].item || ''), 226, 196, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
