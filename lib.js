import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored outright; auto-repeat keydown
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


// Station coin-locker bank drawn front-on: six real locker doors of mixed
// sizes with seams, vents, coin slots, keyholes and number plates; the
// chosen door swings open on its bag. Confirm page enlarges one door with
// its key and PIN note; record page pins sticky notes on the doors (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var STATIONS = ['新宿駅', '渋谷駅', '上野駅', '東京駅', '品川駅', '池袋駅'];
var STEPS = ['荷物', '扉', '鍵', '暗証番号'];
// mixed-size bank: three columns, tall doors beside stacked small ones
var DOORS = [
  [30, 34, 118, 82], [156, 34, 140, 176], [304, 34, 118, 82],
  [30, 124, 118, 86], [304, 124, 118, 86], [156, 34, 0, 0]
];
// six doors: index 5 is the wide low door under the tall middle column split
DOORS = [
  [30, 32, 118, 84], [156, 32, 140, 118], [304, 32, 118, 84],
  [30, 124, 118, 86], [304, 124, 118, 86], [156, 158, 140, 52]
];
function rect(ctx, x, y, w, h, lw, color, fill) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h);
}
function bag(ctx, cx, cy, s, color) {
  // duffel bag: rounded body, handle arc, strap and zipper line
  rr(ctx, cx - s, cy - s * 0.55, s * 2, s * 1.1, s * 0.42);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
  arc(ctx, cx, cy - s * 0.5, s * 0.52, Math.PI, Math.PI * 2, 2.4, color);
  line(ctx, cx - s * 0.85, cy - s * 0.18, cx + s * 0.85, cy - s * 0.18, 1.6, color);
  line(ctx, cx - s * 0.4, cy - s * 0.55, cx - s * 0.4, cy + s * 0.55, 1.4, 'rgba(64,255,94,0.5)');
  line(ctx, cx + s * 0.4, cy - s * 0.55, cx + s * 0.4, cy + s * 0.55, 1.4, 'rgba(64,255,94,0.5)');
  disc(ctx, cx, cy + s * 0.22, 3, color);
}
function doorFittings(ctx, x, y, w, h, num, color, dim) {
  var i;
  // vent slits near the top
  for (i = 0; i < 3; i++) line(ctx, x + 12, y + 12 + i * 6, x + Math.min(w - 44, 62), y + 12 + i * 6, 2, dim);
  // number plate top right
  rect(ctx, x + w - 38, y + 8, 30, 17, 1.4, color, C_FILL);
  textC(ctx, String(num), x + w - 23, y + 21, 'bold 11px monospace', color);
  // coin slot plate and keyhole on the right edge
  var cy = y + h / 2;
  rect(ctx, x + w - 30, cy - 20, 20, 40, 1.4, color, C_FILL);
  line(ctx, x + w - 20, cy - 14, x + w - 20, cy - 4, 2.6, color);
  ring(ctx, x + w - 20, cy + 6, 4.5, 1.8, color);
  line(ctx, x + w - 20, cy + 9, x + w - 20, cy + 15, 2.2, color);
  // recessed handle line left of the plate
  line(ctx, x + w - 42, cy - 12, x + w - 42, cy + 12, 2, dim);
}
function closedDoor(ctx, d, i, checks, hideName) {
  var x = d[0], y = d[1], w = d[2], h = d[3];
  rect(ctx, x, y, w, h, 2, 'rgba(64,255,94,0.65)', C_FILL);
  rect(ctx, x + 5, y + 5, w - 10, h - 10, 1.1, C_FAINT, null);
  doorFittings(ctx, x, y, w, h, 101 + i, C_MD, 'rgba(64,255,94,0.4)');
  if (!hideName) textC(ctx, STATIONS[i], x + (w - 34) / 2, y + h - 12, '13px sans-serif', C_MD);
  // four check rivets under the vents, lit per stored progress
  var done = checks[String(i)] || 0;
  for (var k = 0; k < 4; k++) {
    var rx = x + 16 + k * 13, ry = y + 38;
    if (k < done) disc(ctx, rx, ry, 3.4, C_HI); else ring(ctx, rx, ry, 3.2, 1.2, C_DIM);
  }
}
function openDoor(ctx, d, i, checks) {
  var x = d[0], y = d[1], w = d[2], h = d[3];
  // dark interior with shelf line and the bag inside
  rect(ctx, x, y, w, h, 2.4, C_HI, '#021207');
  line(ctx, x + 6, y + h - 26, x + w - 6, y + h - 26, 1.6, 'rgba(64,255,94,0.55)');
  var bs = Math.min(w, h) * 0.3; bag(ctx, x + w / 2, y + h - 26 - bs * 0.55, bs, C_HI);
  // swung-open door panel as a parallelogram hinged on the left seam
  var lean = 26;
  fillPoly(ctx, [[x, y + 4], [x - lean, y + 16], [x - lean, y + h - 8], [x, y + h - 4]], C_FILL2);
  poly(ctx, [[x, y + 4], [x - lean, y + 16], [x - lean, y + h - 8], [x, y + h - 4]], 2.2, C_HI, true);
  line(ctx, x - lean + 6, y + 30, x - 6, y + 24, 1.6, C_MD);
  line(ctx, x - lean + 6, y + 38, x - 6, y + 32, 1.6, C_MD);
  ring(ctx, x - lean + 9, y + h / 2, 4, 1.8, C_HI);
  // number plate stays on the frame top right
  rect(ctx, x + w - 38, y + 8, 30, 17, 1.6, C_HI, C_FILL);
  textC(ctx, String(101 + i), x + w - 23, y + 21, 'bold 11px monospace', C_HI);
  textC(ctx, STATIONS[i], x + w / 2, y + 20, 'bold 15px sans-serif', C_HI);
  var done = checks[String(i)] || 0;
  for (var k = 0; k < 4; k++) {
    var rx = x + 16 + k * 13, ry = y + h - 14;
    if (k < done) disc(ctx, rx, ry, 3.4, C_HI); else ring(ctx, rx, ry, 3.2, 1.2, C_DIM);
  }
}
function bankFrame(ctx) {
  rect(ctx, 22, 24, 408, 194, 2.6, 'rgba(64,255,94,0.75)', null);
  // plinth and top rail of the cabinet
  line(ctx, 22, 218, 430, 218, 3, 'rgba(64,255,94,0.6)');
  for (var i = 0; i < 12; i++) disc(ctx, 40 + i * 34, 218, 2, 'rgba(64,255,94,0.5)');
}
function keyBig(ctx, cx, cy, angle, color) {
  // enlarged locker key: bow ring, shaft, two teeth, turned by angle
  var dx = Math.cos(angle), dy = Math.sin(angle), px = -dy, py = dx;
  ring(ctx, cx, cy, 17, 3.4, color);
  ring(ctx, cx, cy, 9, 1.6, color);
  line(ctx, cx + dx * 16, cy + dy * 16, cx + dx * 74, cy + dy * 74, 5, color);
  line(ctx, cx + dx * 58, cy + dy * 58, cx + dx * 58 + px * 14, cy + dy * 58 + py * 14, 4.4, color);
  line(ctx, cx + dx * 72, cy + dy * 72, cx + dx * 72 + px * 11, cy + dy * 72 + py * 11, 4.4, color);
  disc(ctx, cx, cy, 3.4, color);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {};
  if (kind === 'index') {
    var idx = page._idx || 0;
    bankFrame(ctx);
    for (i = 0; i < 6; i++) if (i !== idx) closedDoor(ctx, DOORS[i], i, checks);
    openDoor(ctx, DOORS[idx], idx, checks);
    // head-turn arrows at the cabinet sides
    poly(ctx, [[14, 116], [6, 124], [14, 132]], 2.4, page._sensorOk ? C_HI : C_DIM);
    poly(ctx, [[438, 116], [446, 124], [438, 132]], 2.4, page._sensorOk ? C_HI : C_DIM);
    text(ctx, page._sensorOk ? '頭を向けて駅をえらぶ' : 'センサーなし・ラベルでえらぶ', 30, 16, '12px sans-serif', C_DIM);
  } else if (kind === 'confirm') {
    var n = page._n || 0;
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    // one enlarged locker door, left; its state follows the four checks
    var x = 46, y = 30, w = 196, h = 158;
    rect(ctx, x - 8, y - 8, w + 16, h + 16, 2.6, 'rgba(64,255,94,0.75)', null);
    if (n >= 2) {
      // door closed and locked
      rect(ctx, x, y, w, h, 2.6, C_HI, C_FILL);
      rect(ctx, x + 7, y + 7, w - 14, h - 14, 1.2, C_FAINT, null);
      doorFittings(ctx, x, y, w, h, 101 + sel, C_HI, 'rgba(64,255,94,0.45)');
      for (i = 0; i < 4; i++) line(ctx, x + 22, y + 52 + i * 11, x + w - 64, y + 52 + i * 11, 2.6, 'rgba(64,255,94,0.4)');
      line(ctx, x + 14, y + h - 30, x + w - 14, y + h - 30, 1.6, 'rgba(64,255,94,0.45)');
      // luggage tag hanging from the key plate
      line(ctx, x + w - 20, y + h / 2 + 20, x + w - 34, y + h / 2 + 40, 1.6, C_MD);
      poly(ctx, [[x + w - 52, y + h / 2 + 40], [x + w - 16, y + h / 2 + 40], [x + w - 16, y + h / 2 + 66], [x + w - 52, y + h / 2 + 66]], 1.8, C_MD, true);
      disc(ctx, x + w - 34, y + h / 2 + 46, 2.6, C_MD);
      if (n >= 3) disc(ctx, x + w - 20, y + h / 2 + 6, 3.2, C_HI);
    } else {
      rect(ctx, x, y, w, h, 2.6, C_HI, '#021207');
      line(ctx, x + 8, y + h - 34, x + w - 8, y + h - 34, 1.8, 'rgba(64,255,94,0.55)');
      if (n >= 1) bag(ctx, x + w / 2, y + h / 2 + 12, 52, C_HI);
      else { bag(ctx, x + w / 2, y + h - 20, 36, C_DIM); }
      // door panel swung wide
      fillPoly(ctx, [[x, y + 6], [x - 34, y + 24], [x - 34, y + h - 12], [x, y + h - 6]], C_FILL2);
      poly(ctx, [[x, y + 6], [x - 34, y + 24], [x - 34, y + h - 12], [x, y + h - 6]], 2.4, C_HI, true);
      for (i = 0; i < 3; i++) line(ctx, x - 28, y + 44 + i * 9, x - 6, y + 36 + i * 9, 2, C_MD);
      ring(ctx, x - 24, y + h / 2, 5, 2, C_HI);
    }
    rect(ctx, x + w - 52, y + 10, 42, 22, 1.8, C_HI, C_FILL);
    textC(ctx, String(101 + sel), x + w - 31, y + 26, 'bold 14px monospace', C_HI);
    textC(ctx, STATIONS[sel], x + w / 2 - 16, y + 28, 'bold 17px sans-serif', C_HI);
    // enlarged key right, turning as checks advance; PIN note appears last
    keyBig(ctx, 318, 74, -0.5 + n * 0.34, n >= 3 ? C_HI : C_MD);
    textC(ctx, '鍵', 318, 118, '13px sans-serif', C_MD);
    var nx = 300, ny = 130;
    poly(ctx, [[nx, ny], [nx + 92, ny + 6], [nx + 88, ny + 62], [nx - 4, ny + 56]], 2, n >= 4 ? C_HI : C_DIM, true);
    if (n >= 4) {
      fillPoly(ctx, [[nx, ny], [nx + 92, ny + 6], [nx + 88, ny + 62], [nx - 4, ny + 56]], 'rgba(64,255,94,0.14)');
      textC(ctx, '暗証番号', nx + 44, ny + 26, 'bold 13px sans-serif', C_HI);
      for (i = 0; i < 4; i++) disc(ctx, nx + 20 + i * 17, ny + 44, 4, C_HI);
    } else {
      textC(ctx, '暗証番号メモ', nx + 44, ny + 34, '12px sans-serif', C_DIM);
    }
    // four step rivets with labels under the door
    for (i = 0; i < 4; i++) {
      var sx = 78 + i * 86, sy = 208;
      if (i < n) { disc(ctx, sx, sy, 8, C_HI); poly(ctx, [[sx - 4, sy], [sx - 1, sy + 3.4], [sx + 4.6, sy - 3.6]], 2.2, '#021207'); }
      else if (i === n) ring(ctx, sx, sy, 8.5, 2.4, C_HI);
      else ring(ctx, sx, sy, 7, 1.6, C_DIM);
      text(ctx, STEPS[i], sx + 13, sy + 5, (i === n ? 'bold 13px' : '12px') + ' sans-serif', i <= n ? C_HI : C_DIM);
    }
    textC(ctx, n + ' / 4', 396, 34, 'bold 18px monospace', C_HI);
  } else {
    // record: sticky notes pinned across the locker doors
    var recs = recordsOf(page);
    var last = recs.slice(-6).reverse();
    bankFrame(ctx);
    for (i = 0; i < 6; i++) closedDoor(ctx, DOORS[i], i, checks, true);
    textC(ctx, '預け記録 ' + recs.length + ' 件', 226, 17, 'bold 14px sans-serif', C_HI);
    if (!last.length) textC(ctx, 'まだ預け記録がありません', 226, 124, '14px sans-serif', C_DIM);
    for (i = 0; i < last.length; i++) {
      var d = DOORS[i], tilt = (i % 2 ? 7 : -7);
      var px2 = d[0] + 16, py2 = d[1] + 14, pw = Math.min(d[2] - 56, 76), ph = Math.min(44, d[3] - 22);
      fillPoly(ctx, [[px2, py2], [px2 + pw, py2 + tilt], [px2 + pw - 4, py2 + ph + tilt], [px2 - 4, py2 + ph]], 'rgba(125,255,158,0.2)');
      poly(ctx, [[px2, py2], [px2 + pw, py2 + tilt], [px2 + pw - 4, py2 + ph + tilt], [px2 - 4, py2 + ph]], 2, C_HI, true);
      // tape strip and pin
      line(ctx, px2 + pw / 2 - 13, py2 + tilt / 2 - 3, px2 + pw / 2 + 13, py2 + tilt / 2 + 3, 5, 'rgba(125,255,158,0.55)');
      disc(ctx, px2 + pw / 2, py2 + tilt / 2, 3.4, C_HI);
      textC(ctx, String(last[i].item || ''), px2 + pw / 2, py2 + 24, 'bold 12px sans-serif', C_HI);
      line(ctx, px2 + 10, py2 + 33, px2 + pw - 14, py2 + 33 + tilt / 2, 1.4, 'rgba(64,255,94,0.6)');
      if (ph >= 40) textC(ctx, '預けずみ', px2 + pw / 2, py2 + 43, '10px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
