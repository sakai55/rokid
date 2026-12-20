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

// Forbidden City central axis from above: six halls stand along the axis in
// plan, each roof carries two ridge-beast lights (the twelve photo checks),
// and a checked item lights its beast (v1.1.0). Mechanism, content, storage
// key, error codes unchanged from v1.0.0.
var SPOTS = ['午门', '太和殿', '中和殿', '保和殿', '乾清宫', '御花园'];
var HALL = [[226, 196], [226, 158], [226, 124], [226, 92], [226, 60], [226, 30]];
function plan(ctx, marks, spot, sub, big) {
  var i;
  // palace walls + moat corners, axis vertical
  rr(ctx, 96, 8, 260, 212, 6); ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, 108, 18, 236, 192, 4); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4; ctx.stroke();
  line(ctx, 226, 8, 226, 220, 2, 'rgba(125,255,158,0.55)'); // central axis
  for (i = 0; i < 12; i++) disc(ctx, 226, 16 + i * 18, 1.8, 'rgba(125,255,158,0.5)');
  // side courtyards: small roof rectangles east and west
  for (i = 0; i < 5; i++) {
    var y = 40 + i * 40;
    rr(ctx, 300, y, 40, 22, 3); ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    line(ctx, 300, y + 11, 340, y + 11, 1.2, 'rgba(64,255,94,0.3)');
  }
  // six halls on the axis: roof plan, ridge line, two ridge beasts
  for (i = 0; i < 6; i++) {
    var hx = HALL[i][0], hy = HALL[i][1], hot = i === spot;
    var w = big ? 104 : 92, h = 24;
    fillPoly(ctx, [[hx - w / 2, hy - h / 2], [hx + w / 2, hy - h / 2], [hx + w / 2, hy + h / 2], [hx - w / 2, hy + h / 2]], hot ? 'rgba(125,255,158,0.20)' : C_FILL);
    rr(ctx, hx - w / 2, hy - h / 2, w, h, 3); ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
    line(ctx, hx - w / 2 + 8, hy, hx + w / 2 - 8, hy, hot ? 2.6 : 1.8, hot ? C_HI : C_MD); // ridge
    // roof tile ribs
    for (var k = -3; k <= 3; k++) line(ctx, hx + k * 13, hy - h / 2 + 3, hx + k * 13, hy + h / 2 - 3, 1, 'rgba(64,255,94,0.28)');
    // two ridge beasts = the two checks of this hall
    for (var b = 0; b < 2; b++) {
      var bx = hx + (b === 0 ? -w / 2 + 12 : w / 2 - 12), done = marks && marks[i * 2 + b];
      var cur = hot && sub === b;
      if (done) { disc(ctx, bx, hy, 6, C_HI); ring(ctx, bx, hy, 10, 1.4, 'rgba(125,255,158,0.6)'); }
      else ring(ctx, bx, hy, 5.5, 1.8, cur ? C_HI : C_DIM);
      if (cur) ring(ctx, bx, hy, 13, 1.6, 'rgba(125,255,158,0.75)');
      // beast silhouette tick
      line(ctx, bx, hy - 5, bx + 3, hy - 10, 1.8, done ? C_HI : C_DIM);
    }
    text(ctx, SPOTS[i], hx - w / 2 - 52, hy + 5, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
  }
  text(ctx, '中轴线', 104, 26, '11px sans-serif', C_DIM);
  text(ctx, '北', 218, 20, '11px sans-serif', C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, marks = [], done = 0;
  if (kind === 'index') {
    var st = null; try { st = page._load(); } catch (e) {}
    var checks = (st && st.checks) || {};
    for (i = 0; i < 12; i++) { marks[i] = !!checks[String(i)]; if (marks[i]) done++; }
    plan(ctx, marks, page._idx || 0, -1, false);
    textC(ctx, done + '/12 脊兽亮', 48, 44, 'bold 13px sans-serif', C_HI);
  } else if (kind === 'photo') {
    marks = page._marks || [];
    for (i = 0; i < marks.length; i++) if (marks[i]) done++;
    plan(ctx, marks, page._spot || 0, page._sub || 0, true);
    // camera shutter disc at lower left: filled once a photo is saved
    ring(ctx, 48, 186, 24, 2.4, page._photo ? C_HI : C_DIM);
    ring(ctx, 48, 186, 15, 1.6, page._photo ? C_MD : C_FAINT);
    if (page._photo) disc(ctx, 48, 186, 8, C_HI);
    textC(ctx, page._photo ? '已拍照' : '未拍照', 48, 226, '11px sans-serif', page._photo ? C_HI : C_DIM);
    textC(ctx, done + ' / 12', 404, 88, 'bold 16px sans-serif', C_HI);
    textC(ctx, SPOTS[page._spot || 0], 404, 64, '12px sans-serif', C_MD);
  } else {
    var recs = recordsOf(page);
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    var checks2 = (st2 && st2.checks) || {};
    for (i = 0; i < 12; i++) marks[i] = !!checks2[String(i)];
    plan(ctx, marks, -1, -1, false);
    textC(ctx, '走完 ' + recs.length + ' 次', 48, 44, 'bold 13px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '十二脊全亮才记', 48, 66, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
