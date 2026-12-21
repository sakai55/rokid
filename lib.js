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

// Sunday roast carving board from above: the joint sits on a grooved board
// with the carving knife across it, six portions (slices, potatoes,
// Yorkshire rings, vegetables) ring the board, gravy boat in the corner.
// The watch page is the oven-door window, its glow the remaining time.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['Beef', 'Lamb', 'Pork', 'Chicken', 'Potatoes', 'Veg'];
var MINS = [60, 45, 50, 40, 30, 20];
var POS = [[96, 62], [196, 44], [300, 50], [384, 78], [392, 168], [92, 176]];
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
function joint(ctx, x, y, s, color) {
  // roast joint: domed oval, scored fat lines, bone knob at one end
  ctx.beginPath(); ctx.ellipse(x, y, 74 * s, 44 * s, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 8 * s, 52 * s, 28 * s, -0.18, Math.PI * 1.05, Math.PI * 1.95);
  ctx.strokeStyle = 'rgba(125,255,158,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  for (var i = 0; i < 5; i++) {
    var lx = x - 44 * s + i * 22 * s;
    ctx.beginPath(); ctx.moveTo(lx, y - 34 * s + Math.abs(i - 2) * 5 * s);
    ctx.quadraticCurveTo(lx + 8 * s, y, lx + 2 * s, y + 34 * s - Math.abs(i - 2) * 5 * s);
    ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.7; ctx.stroke();
  }
  ring(ctx, x + 76 * s, y + 16 * s, 9 * s, 2.4, color);
  disc(ctx, x + 76 * s, y + 16 * s, 3 * s, color);
  steam(ctx, x - 26 * s, y - 48 * s, 26 * s, 'rgba(125,255,158,0.65)', 2.2);
  steam(ctx, x + 18 * s, y - 52 * s, 32 * s, 'rgba(125,255,158,0.5)', 2);
}
function portion(ctx, i, x, y, hot) {
  var c = hot ? C_HI : C_MD, k;
  if (hot) ring(ctx, x, y, 30, 1.6, 'rgba(125,255,158,0.55)');
  if (i <= 3) { // carved slices fanned
    for (k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.ellipse(x - 14 + k * 14, y + (k % 2) * 5 - 2, 13, 19, 0.35, 0, Math.PI * 2);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - 14 + k * 14, y + (k % 2) * 5 - 2, 6, 10, 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.3; ctx.stroke();
    }
    if (i === 3) { line(ctx, x + 16, y + 12, x + 26, y + 22, 3, c); disc(ctx, x + 28, y + 24, 4, c); }
  } else if (i === 4) { // roast potatoes: crisp ovals with facet lines
    var pp = [[-16, -6], [2, -14], [18, -2], [-6, 12], [14, 14]];
    for (k = 0; k < pp.length; k++) {
      ctx.beginPath(); ctx.ellipse(x + pp[k][0], y + pp[k][1], 11, 8.5, k * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      line(ctx, x + pp[k][0] - 6, y + pp[k][1] - 3, x + pp[k][0] + 5, y + pp[k][1] + 3, 1.2, 'rgba(64,255,94,0.55)');
    }
  } else { // vegetables: carrot batons and peas
    for (k = 0; k < 4; k++) {
      poly(ctx, [[x - 22 + k * 6, y + 14 - k * 3], [x + 8 + k * 5, y - 16 + k * 2], [x + 14 + k * 5, y - 12 + k * 2], [x - 14 + k * 6, y + 17 - k * 3]], 1.8, c, true);
    }
    for (k = 0; k < 6; k++) disc(ctx, x - 18 + (k * 11) % 38, y + 16 - (k % 2) * 7, 3.4, c);
  }
}
function board(ctx) {
  rr(ctx, 26, 22, 400, 196, 26); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2.6; ctx.stroke();
  rr(ctx, 42, 36, 368, 168, 20); ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
  // juice groove and wood grain
  for (var i = 0; i < 5; i++) wave(ctx, 58 + i * 36, 48, 404, 'rgba(64,255,94,0.14)', 1.2, 2.5);
  ring(ctx, 52, 48, 7, 2, C_DIM); // hanging hole
}
function gravyBoat(ctx, x, y) {
  poly(ctx, [[x - 34, y], [x - 18, y + 16], [x + 20, y + 16], [x + 38, y - 6], [x + 20, y - 2], [x - 20, y - 2]], 2.2, C_MD, true);
  ctx.beginPath(); ctx.ellipse(x, y - 2, 24, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
  arc(ctx, x - 36, y + 4, 9, Math.PI * 0.5, Math.PI * 1.6, 2.2, C_MD);
  line(ctx, x - 16, y + 20, x + 22, y + 20, 2.4, C_DIM);
  steam(ctx, x, y - 12, 20, 'rgba(125,255,158,0.6)', 2);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, timers = timersOf(page), idx = page._idx || 0;
  if (kind === 'index') {
    board(ctx);
    joint(ctx, 222, 122, 0.92, C_MD);
    // carving knife resting diagonally across the board
    poly(ctx, [[128, 196], [252, 108], [268, 100], [150, 206]], 2.2, C_HI, true);
    line(ctx, 140, 200, 258, 106, 1.2, 'rgba(125,255,158,0.6)');
    rr(ctx, 262, 84, 52, 13, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
    disc(ctx, 276, 90, 2.4, C_HI); disc(ctx, 298, 90, 2.4, C_HI);
    // Yorkshire pudding rings beside the joint
    ring(ctx, 330, 150, 17, 3, C_MD); ring(ctx, 330, 150, 9, 2, 'rgba(64,255,94,0.55)');
    ring(ctx, 118, 122, 14, 3, C_MD); ring(ctx, 118, 122, 7, 2, 'rgba(64,255,94,0.55)');
    for (i = 0; i < 6; i++) {
      var hot = i === idx;
      portion(ctx, i, POS[i][0], POS[i][1], hot);
      textC(ctx, NAMES[i] + ' ' + MINS[i] + 'm', POS[i][0], POS[i][1] + 40, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (fracLeft(timers, i) > 0) steam(ctx, POS[i][0], POS[i][1] - 30, 22, C_HI, 2.2);
    }
    gravyBoat(ctx, 398, 206);
  } else if (kind === 'watch') {
    // oven door: handle, window glow shrinking with the remaining time
    rr(ctx, 66, 14, 320, 204, 18); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2.8; ctx.stroke();
    line(ctx, 96, 34, 356, 34, 7, C_MD);
    disc(ctx, 96, 34, 6, C_MD); disc(ctx, 356, 34, 6, C_MD);
    for (i = 0; i < 4; i++) ring(ctx, 116 + i * 30, 56, 7, 2, i === idx % 4 ? C_HI : C_DIM);
    var f = fracLeft(timers, idx);
    rr(ctx, 96, 74, 260, 116, 14); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.save(); rr(ctx, 96, 74, 260, 116, 14); ctx.clip();
    var glow = f < 0 ? 0.25 : (f === 0 ? 1 : 0.25 + (1 - f) * 0.75);
    ctx.fillStyle = 'rgba(64,255,94,' + (0.08 + glow * 0.22) + ')';
    ctx.fillRect(96, 74 + (1 - glow) * 116, 260, glow * 116);
    for (i = 0; i < 3; i++) line(ctx, 100, 104 + i * 34, 352, 104 + i * 34, 2, 'rgba(64,255,94,0.45)');
    portion(ctx, idx, 226, 138, true);
    if (f > 0 || f === 0) { steam(ctx, 196, 104, 24, C_HI, 2.2); steam(ctx, 256, 104, 30, 'rgba(125,255,158,0.7)', 2); }
    ctx.restore();
    var state = '';
    try { state = page._timerState ? page._timerState(idx) : ''; } catch (e) { state = ''; }
    textC(ctx, NAMES[idx] + ' - ' + state, 226, 210, 'bold 15px sans-serif', C_HI);
    // the other trays as small windows along the bottom edge
    for (i = 0; i < 6; i++) {
      var tx = 52 + i * 62, tf = fracLeft(timers, i);
      rr(ctx, tx, 222, 48, 4, 2); ctx.fillStyle = 'rgba(64,255,94,0.25)'; ctx.fill();
      if (tf >= 0) { rr(ctx, tx, 222, 48 * (1 - tf), 4, 2); ctx.fillStyle = C_HI; ctx.fill(); }
      if (i === idx) ring(ctx, tx + 24, 224, 5, 1.6, C_HI);
    }
  } else {
    var recs = recordsOf(page);
    textC(ctx, 'Served plates: ' + recs.length, 226, 32, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No roast out yet', 226, 66, '13px sans-serif', C_DIM);
    var show = Math.min(recs.length, 6);
    for (i = 0; i < show; i++) {
      var x = 62 + i * 66, y = 128;
      ring(ctx, x, y, 30, 2.4, C_MD); ring(ctx, x, y, 21, 1.5, 'rgba(64,255,94,0.4)');
      portion(ctx, i % 6, x, y - 2, i === show - 1);
      textC(ctx, String(recs[recs.length - show + i].item || '').replace('Roast ', ''), x, y + 48, '10px sans-serif', C_DIM);
    }
    gravyBoat(ctx, 226, 202);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
