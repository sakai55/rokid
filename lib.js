import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown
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


// School-route plan map (v1.1.0): the eight checkpoints are small scenes
// along one bending road - bench, crossing, slide, level crossing, store,
// torii, school gate, flag. Arrived points light up on the road itself.
// Mechanism, content, storage key unchanged from v1.0.0 (no error codes
// were wired in v1.0.0 and none are added here).
var NAMES = ['集合場所', '横断歩道', '公園前', '踏切', 'コンビニ前', '神社前', '学校門', '下校集合場所'];
var SHORT = ['集合', '横断', '公園', '踏切', 'コンビニ', '神社', '学校門', '下校'];
var POS = [[44, 184], [104, 124], [162, 178], [220, 106], [278, 162], [332, 92], [388, 140], [426, 58]];
function todayOf(page) {
  var st = { days: {} };
  try { st = page._load() || st; } catch (e) {}
  var date = new Date().toISOString().slice(0, 10);
  var day = (st.days && st.days[date]) || { to: [null, null, null, null, null, null, null, null], from: [null, null, null, null, null, null, null, null] };
  return { st: st, date: date, day: day };
}
function road(ctx) {
  var i;
  poly(ctx, POS, 30, 'rgba(64,255,94,0.14)');
  poly(ctx, POS, 2, 'rgba(64,255,94,0.5)');
  // centre dashes along each bend
  for (i = 0; i < POS.length - 1; i++) {
    var a = POS[i], b = POS[i + 1];
    for (var k = 1; k <= 3; k++) {
      var t = k / 4, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      var dx = (b[0] - a[0]) * 0.06, dy = (b[1] - a[1]) * 0.06;
      line(ctx, x - dx, y - dy, x + dx, y + dy, 2.4, 'rgba(125,255,158,0.55)');
    }
  }
  // houses and trees scattered off the road
  var deco = [[30, 70], [140, 52], [262, 48], [368, 196], [70, 216], [300, 210]];
  for (i = 0; i < deco.length; i++) {
    var hx = deco[i][0], hy = deco[i][1];
    if (i % 2) { ring(ctx, hx, hy - 8, 9, 1.6, C_FAINT); line(ctx, hx, hy + 1, hx, hy + 12, 2, C_FAINT); }
    else { poly(ctx, [[hx - 13, hy], [hx, hy - 12], [hx + 13, hy]], 1.6, C_FAINT); poly(ctx, [[hx - 10, hy], [hx - 10, hy + 11], [hx + 10, hy + 11], [hx + 10, hy]], 1.6, C_FAINT); }
  }
}
function spot(ctx, i, x, y, s, hot, done) {
  var c = hot ? C_HI : (done ? C_MD : C_DIM), w = hot ? 3 : 2.2;
  if (done) disc(ctx, x, y, s * 1.25, 'rgba(64,255,94,0.22)');
  if (hot) ring(ctx, x, y, s * 1.5, 1.6, 'rgba(125,255,158,0.6)');
  if (i === 0) { // meeting bench under a tree
    ring(ctx, x, y - s * 0.95, s * 0.55, w, c); line(ctx, x, y - s * 0.45, x, y - s * 0.1, w, c);
    line(ctx, x - s * 0.8, y + s * 0.25, x + s * 0.8, y + s * 0.25, w, c);
    line(ctx, x - s * 0.8, y + s * 0.55, x + s * 0.8, y + s * 0.55, w, c);
    line(ctx, x - s * 0.6, y + s * 0.55, x - s * 0.6, y + s * 0.9, w, c);
    line(ctx, x + s * 0.6, y + s * 0.55, x + s * 0.6, y + s * 0.9, w, c);
  } else if (i === 1) { // zebra crossing + signal
    for (var k = -2; k <= 2; k++) line(ctx, x + k * s * 0.34, y - s * 0.55, x + k * s * 0.34 - s * 0.18, y + s * 0.75, w + 1, c);
    line(ctx, x + s * 0.85, y + s * 0.8, x + s * 0.85, y - s * 1.0, w, c);
    rr(ctx, x + s * 0.62, y - s * 1.35, s * 0.46, s * 0.62, 3); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    disc(ctx, x + s * 0.85, y - s * 1.18, s * 0.11, c); disc(ctx, x + s * 0.85, y - s * 0.9, s * 0.11, done || hot ? C_HI : C_DIM);
  } else if (i === 2) { // park slide
    line(ctx, x - s * 0.7, y + s * 0.8, x - s * 0.7, y - s * 0.7, w, c);
    line(ctx, x - s * 0.25, y + s * 0.8, x - s * 0.25, y - s * 0.7, w, c);
    for (var r = 0; r < 3; r++) line(ctx, x - s * 0.7, y - s * 0.3 + r * s * 0.4, x - s * 0.25, y - s * 0.3 + r * s * 0.4, 1.8, c);
    poly(ctx, [[x - s * 0.25, y - s * 0.7], [x + s * 0.55, y + s * 0.45], [x + s * 0.9, y + s * 0.45]], w + 0.6, c);
    ring(ctx, x + s * 0.75, y - s * 0.85, s * 0.3, 1.8, c);
  } else if (i === 3) { // level crossing: X sign, barrier, rails
    line(ctx, x, y + s * 0.9, x, y - s * 0.5, w, c);
    line(ctx, x - s * 0.5, y - s * 1.15, x + s * 0.5, y - s * 0.45, w + 0.6, c);
    line(ctx, x + s * 0.5, y - s * 1.15, x - s * 0.5, y - s * 0.45, w + 0.6, c);
    disc(ctx, x - s * 0.42, y - s * 0.05, s * 0.14, hot || done ? C_HI : c);
    disc(ctx, x + s * 0.42, y - s * 0.05, s * 0.14, c);
    line(ctx, x - s * 0.95, y + s * 0.62, x + s * 0.95, y + s * 0.62, w, c);
    line(ctx, x - s * 0.95, y + s * 0.88, x + s * 0.95, y + s * 0.88, w, c);
    for (var t2 = -3; t2 <= 3; t2++) line(ctx, x + t2 * s * 0.28, y + s * 0.52, x + t2 * s * 0.28, y + s * 0.98, 1.6, c);
  } else if (i === 4) { // convenience store with awning
    poly(ctx, [[x - s * 0.85, y + s * 0.85], [x - s * 0.85, y - s * 0.35], [x + s * 0.85, y - s * 0.35], [x + s * 0.85, y + s * 0.85]], w, c, true);
    for (var a2 = 0; a2 < 4; a2++) arc(ctx, x - s * 0.64 + a2 * s * 0.43, y - s * 0.35, s * 0.21, 0, Math.PI, w, c);
    poly(ctx, [[x - s * 0.85, y - s * 0.75], [x + s * 0.85, y - s * 0.75], [x + s * 0.85, y - s * 0.35], [x - s * 0.85, y - s * 0.35]], 1.8, c, true);
    line(ctx, x - s * 0.3, y + s * 0.85, x - s * 0.3, y + s * 0.15, 1.8, c);
    line(ctx, x + s * 0.3, y + s * 0.85, x + s * 0.3, y + s * 0.15, 1.8, c);
    if (hot || done) disc(ctx, x, y - s * 0.55, s * 0.13, C_HI);
  } else if (i === 5) { // torii gate
    line(ctx, x - s * 0.95, y - s * 1.05, x + s * 0.95, y - s * 1.05, w + 1.4, c);
    line(ctx, x - s * 0.8, y - s * 0.55, x + s * 0.8, y - s * 0.55, w, c);
    line(ctx, x - s * 0.58, y - s * 1.05, x - s * 0.66, y + s * 0.9, w + 0.8, c);
    line(ctx, x + s * 0.58, y - s * 1.05, x + s * 0.66, y + s * 0.9, w + 0.8, c);
    line(ctx, x, y - s * 1.05, x, y - s * 0.55, w, c);
    poly(ctx, [[x - s * 0.4, y + s * 0.9], [x - s * 0.25, y + s * 0.62], [x + s * 0.25, y + s * 0.62], [x + s * 0.4, y + s * 0.9]], 1.6, c);
  } else if (i === 6) { // school gate with clock
    line(ctx, x - s * 0.75, y + s * 0.9, x - s * 0.75, y - s * 0.8, w + 1, c);
    line(ctx, x + s * 0.75, y + s * 0.9, x + s * 0.75, y - s * 0.8, w + 1, c);
    line(ctx, x - s * 0.95, y - s * 0.8, x + s * 0.95, y - s * 0.8, w + 0.6, c);
    ring(ctx, x, y - s * 0.8, s * 0.34, w, c);
    line(ctx, x, y - s * 0.8, x, y - s * 1.02, 1.8, c);
    line(ctx, x, y - s * 0.8, x + s * 0.2, y - s * 0.72, 1.8, c);
    for (var g = -2; g <= 2; g++) line(ctx, x + g * s * 0.3, y + s * 0.9, x + g * s * 0.3, y + s * 0.05, 1.5, 'rgba(64,255,94,0.5)');
    line(ctx, x - s * 0.75, y + s * 0.05, x + s * 0.75, y + s * 0.05, 1.8, c);
  } else { // after-school flag
    line(ctx, x - s * 0.3, y + s * 0.9, x - s * 0.3, y - s * 1.1, w + 0.4, c);
    fillPoly(ctx, [[x - s * 0.3, y - s * 1.1], [x + s * 0.85, y - s * 0.82], [x - s * 0.3, y - s * 0.5]], hot || done ? 'rgba(125,255,158,0.5)' : 'rgba(64,255,94,0.18)');
    poly(ctx, [[x - s * 0.3, y - s * 1.1], [x + s * 0.85, y - s * 0.82], [x - s * 0.3, y - s * 0.5]], w, c, true);
    person(ctx, x + s * 0.45, y + s * 0.9, s * 0.55, c);
    person(ctx, x - s * 0.75, y + s * 0.9, s * 0.5, c);
  }
}
function mapSpots(ctx, list, hotIdx, nameDy) {
  for (var i = 0; i < 8; i++) {
    spot(ctx, i, POS[i][0], POS[i][1], 15, i === hotIdx, !!list[i]);
    textC(ctx, SHORT[i], POS[i][0], POS[i][1] + nameDy, (i === hotIdx ? 'bold 12px' : '11px') + ' sans-serif', i === hotIdx ? C_HI : (list[i] ? C_MD : C_DIM));
    if (list[i]) textC(ctx, String(list[i]), POS[i][0], POS[i][1] + nameDy + 13, '9px monospace', C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var t = todayOf(page), i;
  var toDone = t.day.to.filter(Boolean).length, fromDone = t.day.from.filter(Boolean).length;
  if (kind === 'index') {
    road(ctx);
    mapSpots(ctx, t.day.to, -1, 34);
    var next = t.day.to.indexOf(null);
    person(ctx, next < 0 ? POS[7][0] - 26 : POS[next][0] - 26, next < 0 ? POS[7][1] + 16 : POS[next][1] + 16, 11, C_HI);
    text(ctx, '登校 ' + toDone + ' / 8', 10, 24, 'bold 15px sans-serif', C_HI);
    text(ctx, '下校 ' + fromDone + ' / 8', 356, 24, 'bold 15px sans-serif', C_MD);
    textC(ctx, next < 0 ? '登校は全部そろいました' : 'つぎは ' + NAMES[next], 226, 24, '13px sans-serif', C_MD);
  } else if (kind === 'check') {
    var idx = page._idx || 0, mode = page._mode === 'from' ? 'from' : 'to';
    var arr = mode === 'to' ? t.day.to : t.day.from;
    var done = arr.filter(Boolean).length;
    // enlarged scene left, clock right, road strip along the bottom
    spot(ctx, idx, 118, 104, 52, true, !!arr[idx]);
    textC(ctx, (idx + 1) + ' ' + NAMES[idx], 118, 196, 'bold 19px sans-serif', C_HI);
    textC(ctx, arr[idx] ? '到着 ' + arr[idx] : 'まだチェック前', 118, 218, '13px sans-serif', arr[idx] ? C_MD : C_DIM);
    var cx = 340, cy = 96, r = 62;
    ring(ctx, cx, cy, r, 2.6, C_MD);
    for (i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      line(ctx, cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, C_DIM);
    }
    var now = new Date(), hh = now.getHours() % 12, mm = now.getMinutes();
    if (arr[idx]) { var p = String(arr[idx]).split(':'); hh = (+p[0]) % 12; mm = +p[1]; }
    var ha = (hh + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mm / 60 * Math.PI * 2 - Math.PI / 2;
    line(ctx, cx, cy, cx + Math.cos(ha) * 32, cy + Math.sin(ha) * 32, 4, C_HI);
    line(ctx, cx, cy, cx + Math.cos(ma) * 48, cy + Math.sin(ma) * 48, 2.6, C_HI);
    disc(ctx, cx, cy, 4, C_HI);
    // eight progress arcs around the clock
    for (i = 0; i < 8; i++) {
      var a0 = -Math.PI / 2 + i / 8 * Math.PI * 2 + 0.06, a1 = -Math.PI / 2 + (i + 1) / 8 * Math.PI * 2 - 0.06;
      arc(ctx, cx, cy, r + 13, a0, a1, i === idx ? 6 : 4, arr[i] ? C_HI : (i === idx ? C_MD : C_FAINT));
    }
    textC(ctx, (mode === 'to' ? '登校' : '下校') + ' ' + done + ' / 8 地点', cx, cy + r + 38, 'bold 15px sans-serif', C_HI);
    text(ctx, mode === 'to' ? '朝の道 →' : '← 帰りの道', 10, 24, '13px sans-serif', C_DIM);
  } else {
    road(ctx);
    var sel = page._sel || 0;
    mapSpots(ctx, sel === 0 ? t.day.to : t.day.from, -1, 34);
    // the other direction as small lamps offset above each scene
    var other = sel === 0 ? t.day.from : t.day.to;
    for (i = 0; i < 8; i++) {
      if (other[i]) disc(ctx, POS[i][0] + 20, POS[i][1] - 24, 4, C_MD);
      else ring(ctx, POS[i][0] + 20, POS[i][1] - 24, 4, 1.6, C_DIM);
    }
    text(ctx, '登校 ' + toDone + ' / 8', 10, 24, (sel === 0 ? 'bold ' : '') + '15px sans-serif', sel === 0 ? C_HI : C_DIM);
    text(ctx, '下校 ' + fromDone + ' / 8', 356, 24, (sel === 1 ? 'bold ' : '') + '15px sans-serif', sel === 1 ? C_HI : C_DIM);
    var miss = (sel === 0 ? t.day.to : t.day.from).filter(function (v) { return !v; }).length;
    textC(ctx, miss ? '未到達 ' + miss + ' 地点' : '全部そろいました', 226, 24, '13px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
