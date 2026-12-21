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
// GlobalHook is the host prefix before every action key: ignored, never ledgered.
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


// Ceilidh dance floor from above: worn floor boards, four step footprints
// in a cross (toe and heel marks), a fiddle resting in the corner. Play
// lights the target footprint against your chosen one with a round arc;
// record trails the danced footprints across the boards (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var STEPS = ['Sidestep Left', 'Sidestep Right', 'Forward Step', 'Turn Step'];
var SHORT = ['Left', 'Right', 'Forward', 'Turn'];
// footprint cross: left, right, forward (top), turn (centre, angled)
var FEET = [[104, 128, -0.5], [348, 128, 0.5], [226, 62, 0], [226, 152, 2.4]];
function floor(ctx) {
  var i;
  fillPoly(ctx, [[0, 0], [452, 0], [452, 226], [0, 226]], C_FILL);
  for (i = 0; i <= 6; i++) line(ctx, 0, i * 38, 452, i * 38, 1.6, 'rgba(64,255,94,0.35)');
  for (i = 0; i < 6; i++) { // board joints and grain
    var jx = 70 + ((i * 137) % 330);
    line(ctx, jx, i * 38, jx, i * 38 + 38, 1.4, 'rgba(64,255,94,0.3)');
    wave(ctx, i * 38 + 20, 10 + (i % 3) * 40, 200 + (i % 4) * 60, 'rgba(64,255,94,0.16)', 1.1, 2);
  }
  // chalk cross at the centre of the set
  line(ctx, 226, 30, 226, 196, 1.2, C_FAINT);
  line(ctx, 60, 128, 392, 128, 1.2, C_FAINT);
  ring(ctx, 226, 128, 46, 1.2, C_FAINT);
}
function foot(ctx, x, y, ang, s, color, filled) {
  // one dance shoe print: sole, toe cap marks and heel, rotated by ang
  var ca = Math.cos(ang), sa = Math.sin(ang);
  function pt(dx, dy) { return [x + (dx * ca - dy * sa) * s, y + (dx * sa + dy * ca) * s]; }
  var sole = [pt(-7, -20), pt(7, -20), pt(9, -4), pt(6, 10), pt(-6, 10), pt(-9, -4)];
  if (filled) fillPoly(ctx, sole, 'rgba(125,255,158,0.28)');
  poly(ctx, sole, 2.2, color, true);
  var heel = [pt(-6, 14), pt(6, 14), pt(5, 22), pt(-5, 22)];
  if (filled) fillPoly(ctx, heel, 'rgba(125,255,158,0.28)');
  poly(ctx, heel, 2, color, true);
  for (var i = -1; i <= 1; i++) { // toe taps
    var t = pt(i * 5, -25);
    disc(ctx, t[0], t[1], 2.2 * s, color);
  }
  var arch = pt(0, -2);
  arc(ctx, arch[0], arch[1], 5 * s, 0, Math.PI, 1.4, color);
}
function fiddle(ctx, x, y, s, color) {
  // fiddle silhouette: waisted body, neck, scroll and strings
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 26 * s);
  ctx.bezierCurveTo(x + 24 * s, y - 30 * s, x + 26 * s, y - 8 * s, x + 14 * s, y);
  ctx.bezierCurveTo(x + 28 * s, y + 10 * s, x + 24 * s, y + 34 * s, x, y + 36 * s);
  ctx.bezierCurveTo(x - 24 * s, y + 34 * s, x - 28 * s, y + 10 * s, x - 14 * s, y);
  ctx.bezierCurveTo(x - 26 * s, y - 8 * s, x - 24 * s, y - 30 * s, x, y - 26 * s);
  ctx.stroke();
  line(ctx, x, y - 26 * s, x + 16 * s, y - 62 * s, 3, color);
  ring(ctx, x + 19 * s, y - 66 * s, 5 * s, 2, color);
  line(ctx, x - 3 * s, y + 30 * s, x + 13 * s, y - 58 * s, 1, 'rgba(125,255,158,0.6)');
  line(ctx, x + 3 * s, y + 30 * s, x + 18 * s, y - 56 * s, 1, 'rgba(125,255,158,0.6)');
  arc(ctx, x - 11 * s, y + 4 * s, 7 * s, -0.6, 1.8, 1.6, color); // f-hole
  arc(ctx, x + 11 * s, y + 4 * s, 7 * s, 1.3, 3.7, 1.6, color);
  line(ctx, x - 8 * s, y - 2 * s, x + 8 * s, y - 2 * s, 1.6, color); // bridge
}
function crossFeet(ctx, hotIdx, targetIdx) {
  for (var i = 0; i < 4; i++) {
    var f = FEET[i], hot = i === hotIdx, tgt = i === targetIdx;
    if (tgt && !hot) ring(ctx, f[0], f[1], 38, 2, 'rgba(125,255,158,0.8)');
    if (hot) ring(ctx, f[0], f[1], 38, 1.5, 'rgba(125,255,158,0.55)');
    foot(ctx, f[0], f[1], f[2], 1.15, hot ? C_HI : (tgt ? C_HI : C_DIM), hot);
    foot(ctx, f[0] + (i === 0 ? -26 : i === 1 ? 26 : 22), f[1] + 16, f[2], 0.8, hot ? C_MD : 'rgba(64,255,94,0.35)', false);
    textC(ctx, SHORT[i], f[0], f[1] + 52, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || 0;
  if (kind === 'index') {
    floor(ctx);
    crossFeet(ctx, page._idx || 0, -1);
    fiddle(ctx, 416, 196, 0.62, C_MD);
    text(ctx, 'Ceilidh floor', 8, 22, '12px sans-serif', C_DIM);
    textC(ctx, STEPS[page._idx || 0], 226, 22, 'bold 15px sans-serif', C_HI);
    text(ctx, 'Best ' + best + '/10', 8, 218, '12px sans-serif', C_MD);
  } else if (kind === 'play') {
    floor(ctx);
    var target = -1;
    if (!page._done && page.data) target = STEPS.indexOf(page.data.big);
    crossFeet(ctx, page._sel || 0, target);
    fiddle(ctx, 40, 196, 0.55, 'rgba(64,255,94,0.6)');
    // round arc and ten round notes across the top
    var round = Math.min(page._round || 0, 10);
    arc(ctx, 226, 128, 92, -Math.PI / 2, -Math.PI / 2 + round / 10 * Math.PI * 2, 3.4, 'rgba(125,255,158,0.75)');
    for (i = 0; i < 10; i++) {
      var nx = 116 + i * 24, done = i < round;
      disc(ctx, nx, 20, done ? 5 : 3.4, done ? C_HI : C_DIM);
      line(ctx, nx + (done ? 5 : 3.4), 20, nx + (done ? 5 : 3.4), 8, 1.4, done ? C_HI : C_DIM);
    }
    if (page._done) {
      textC(ctx, 'Settled: ' + (page._hits || 0) + '/10', 226, 46, 'bold 19px sans-serif', C_HI);
      textC(ctx, 'Best ' + best + '/10', 226, 218, '13px sans-serif', C_MD);
    } else {
      textC(ctx, 'Round ' + (round + 1) + '/10 · hits ' + (page._hits || 0), 226, 46, 'bold 14px sans-serif', C_HI);
      textC(ctx, page._sensorOk ? 'Head direction connected' : 'Sensor off - labels change the step', 226, 218, '11px sans-serif', C_DIM);
    }
  } else {
    floor(ctx);
    var recs = recordsOf(page);
    textC(ctx, 'Settled games ' + recs.length + ' · best ' + best + '/10', 226, 30, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No games settled yet', 226, 58, '13px sans-serif', C_DIM);
    // danced footprint trail winding across the boards, one pair per game
    var last = recs.slice(-6);
    for (i = 0; i < last.length; i++) {
      var tx = 58 + i * 68, ty = 150 - Math.sin(i / 5 * Math.PI) * 56;
      foot(ctx, tx, ty, (i % 2 ? 0.45 : -0.45), 1, C_MD, i === last.length - 1);
      foot(ctx, tx + 24, ty + 18, (i % 2 ? 0.45 : -0.45), 0.8, 'rgba(64,255,94,0.55)', false);
      textC(ctx, String(last[i].item || ''), tx + 10, ty + 52, '11px sans-serif', C_MD);
    }
    fiddle(ctx, 416, 70, 0.62, C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
