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

// Eomuk skewer pot in cross-section: six long skewers stand in the broth,
// folded fish-cake ribbons sway on each stick; the chosen skewer's steam
// is its remaining time, bubbles rise while a timer runs.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['꼬치', '매운', '치즈', '야채', '김말이', '새우'];
var SECS = [180, 240, 300, 210, 270, 150];
var SX = [56, 124, 192, 260, 328, 396];
function timersOf(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  return (st && st.timers) || {};
}
function fracLeft(timers, i) {
  var t = timers[String(i)]; if (!t) return -1;
  var el = (Date.now() - t.startAt) / 1000;
  if (el >= t.secs) return 0;
  return 1 - el / t.secs;
}
function pot(ctx, topY) {
  // broth body and pot walls in section, burner flames below
  fillPoly(ctx, [[24, topY], [428, topY], [404, 210], [48, 210]], C_FILL);
  wave(ctx, topY, 24, 428, C_MD, 2.2, 4);
  wave(ctx, topY + 16, 40, 412, 'rgba(64,255,94,0.3)', 1.5, 3);
  poly(ctx, [[16, topY - 8], [436, topY - 8], [408, 216], [44, 216]], 3, C_DIM, false);
  line(ctx, 44, 216, 408, 216, 3.4, C_DIM);
  line(ctx, 16, topY - 8, 2, topY + 12, 3, C_DIM);
  line(ctx, 436, topY - 8, 450, topY + 12, 3, C_DIM);
  for (var i = 0; i < 7; i++) {
    var fx = 86 + i * 47;
    poly(ctx, [[fx - 9, 226], [fx, 216], [fx + 9, 226]], 2, 'rgba(64,255,94,0.55)', false);
    poly(ctx, [[fx - 4, 226], [fx, 219], [fx + 4, 226]], 1.5, C_MD, false);
  }
}
function skewer(ctx, x, topY, sway, hot, scale, variant) {
  var s = scale || 1, i;
  // bamboo stick leaning with the sway, pointed tip in the broth
  var tipX = x + sway * 6, headX = x - sway * 10;
  line(ctx, headX, topY - 86 * s, tipX, topY + 74 * s, 3 * s, hot ? C_HI : C_DIM);
  disc(ctx, headX, topY - 88 * s, 3.2 * s, hot ? C_HI : C_MD);
  // folded eomuk ribbon: zigzag sheet threaded on the stick, half submerged
  var pts = [];
  for (i = 0; i <= 6; i++) {
    var yy = topY - 62 * s + i * 17 * s;
    var xx = headX + (tipX - headX) * (i / 6) + ((i % 2) ? 15 : -15) * s + sway * i * 1.6;
    pts.push([xx, yy]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = 9 * s; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.4;
  for (i = 1; i < pts.length - 1; i++) { ctx.beginPath(); ctx.moveTo(pts[i][0] - 6 * s, pts[i][1]); ctx.lineTo(pts[i][0] + 6 * s, pts[i][1]); ctx.stroke(); }
  if (variant === 1) { // spicy: pepper flecks
    for (i = 0; i < 5; i++) disc(ctx, pts[i + 1][0] + (i % 2 ? 4 : -4), pts[i + 1][1] - 4, 1.7, C_HI);
  } else if (variant === 2) { // cheese: melt drips
    for (i = 0; i < 3; i++) line(ctx, pts[i * 2 + 1][0], pts[i * 2 + 1][1] + 4, pts[i * 2 + 1][0], pts[i * 2 + 1][1] + 13, 2.4, C_HI);
  } else if (variant === 4) { // seaweed roll: dark bands
    for (i = 0; i < 3; i++) line(ctx, pts[i * 2 + 1][0] - 9, pts[i * 2 + 1][1], pts[i * 2 + 1][0] + 9, pts[i * 2 + 1][1], 4, 'rgba(0,0,0,0.65)');
  } else if (variant === 5) { // shrimp: curled tail at the top fold
    arc(ctx, pts[0][0] + 10, pts[0][1] - 6, 7, -0.4, 3.6, 2.4, C_HI);
  }
}
function bubbles(ctx, x, topY, n, hot) {
  for (var i = 0; i < n; i++) {
    var bx = x - 18 + (i * 13) % 37, by = topY + 12 + (i * 23) % 62;
    ring(ctx, bx, by, 2.4 + (i % 3), 1.3, hot ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.45)');
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, timers = timersOf(page), idx = page._idx || 0;
  if (kind === 'index' || kind === 'watch') {
    var topY = 128;
    pot(ctx, topY);
    for (i = 0; i < 6; i++) {
      var f = fracLeft(timers, i), hot = i === idx;
      var sway = Math.sin(i * 1.7 + (f >= 0 ? 1 : 0)) * (hot ? 1 : 0.55);
      skewer(ctx, SX[i], topY, sway, hot, hot && kind === 'watch' ? 1.12 : 0.94, i);
      if (f > 0) bubbles(ctx, SX[i], topY, 6, hot);
      if (f === 0) bubbles(ctx, SX[i], topY, 9, true);
      // steam height is the remaining fraction; full steam before start
      var sh = f < 0 ? 26 : 8 + f * 44;
      steam(ctx, SX[i] - 8, topY - 92, sh, hot ? C_HI : 'rgba(64,255,94,0.5)', hot ? 2.6 : 1.8);
      if (hot) steam(ctx, SX[i] + 9, topY - 92, sh * 0.8, 'rgba(125,255,158,0.7)', 2);
      textC(ctx, NAMES[i], SX[i], 222, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (hot) ring(ctx, SX[i], topY - 30, 34, 1.5, 'rgba(125,255,158,0.5)');
    }
    var state = '';
    try { state = page._timerState ? page._timerState(idx) : (SECS[idx] + '초'); } catch (e) { state = SECS[idx] + '초'; }
    text(ctx, NAMES[idx] + ' 어묵 · ' + state, 8, 24, 'bold 15px sans-serif', C_HI);
  } else {
    // record: skewers already taken out, laid on a tray
    var recs = recordsOf(page);
    textC(ctx, '꺼낸 꼬치 ' + recs.length + ' 개', 226, 32, 'bold 16px sans-serif', C_HI);
    rr(ctx, 36, 150, 380, 62, 14); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, 52, 162, 348, 38, 10); ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    if (!recs.length) textC(ctx, '아직 꺼낸 꼬치가 없습니다', 226, 104, '13px sans-serif', C_DIM);
    var show = Math.min(recs.length, 8);
    for (i = 0; i < show; i++) {
      var x = 78 + i * 43;
      skewer(ctx, x, 150, (i % 2 ? 0.5 : -0.5), i === show - 1, 0.78, i % 6);
      textC(ctx, String(recs[recs.length - show + i].item || '').replace(' 어묵', ''), x, 228, '10px sans-serif', C_DIM);
    }
    steam(ctx, 120, 66, 30, 'rgba(64,255,94,0.45)', 2);
    steam(ctx, 330, 66, 36, 'rgba(64,255,94,0.45)', 2);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
