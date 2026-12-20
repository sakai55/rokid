import wx from 'wx';
// The statue in the middle; six areas are lights around crown and pedestal, each checked point lights up (v1.1.0). Mechanism, content, storage key, error codes unchanged from v1.0.0.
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

// The statue stands in the middle; the six areas are lights around her crown
// and pedestal, and each photo point lights up as it is checked.
var AREAS = ['Pedestal', 'Crown', 'Fort Wood', 'Museum', 'Garden', 'Promenade'];
var SPOT = [[226, 178], [226, 46], [96, 196], [356, 150], [110, 140], [348, 202]];
function statue(ctx, cx, baseY, s, lit) {
  var c = lit ? C_HI : C_MD, dim = 'rgba(64,255,94,0.55)';
  // torch arm raised right + flame
  line(ctx, cx + s * 0.28, baseY - s * 2.5, cx + s * 0.85, baseY - s * 3.35, 4, c);
  line(ctx, cx + s * 0.85, baseY - s * 3.35, cx + s * 0.85, baseY - s * 3.62, 3, c);
  poly(ctx, [[cx + s * 0.68, baseY - s * 3.62], [cx + s * 0.85, baseY - s * 4.05], [cx + s * 1.02, baseY - s * 3.62]], 2.4, C_HI);
  disc(ctx, cx + s * 0.85, baseY - s * 3.8, s * 0.13, C_HI);
  ring(ctx, cx + s * 0.85, baseY - s * 3.8, s * 0.3, 1.4, 'rgba(125,255,158,0.5)');
  // crown: seven spikes
  var i;
  for (i = -3; i <= 3; i++) {
    var a = -Math.PI / 2 + i * 0.34;
    line(ctx, cx + Math.cos(a) * s * 0.3, baseY - s * 3.28 + Math.sin(a) * s * 0.3,
      cx + Math.cos(a) * s * 0.62, baseY - s * 3.28 + Math.sin(a) * s * 0.62, 2.6, c);
  }
  ring(ctx, cx, baseY - s * 3.22, s * 0.3, 3, c); // head
  // robe: flowing gown with fold lines, tablet in left arm
  fillPoly(ctx, [[cx - s * 0.34, baseY - s * 2.95], [cx + s * 0.34, baseY - s * 2.95],
    [cx + s * 0.72, baseY - s * 0.55], [cx - s * 0.78, baseY - s * 0.55]], C_FILL2);
  poly(ctx, [[cx - s * 0.34, baseY - s * 2.95], [cx + s * 0.34, baseY - s * 2.95],
    [cx + s * 0.72, baseY - s * 0.55], [cx - s * 0.78, baseY - s * 0.55]], 2.6, c);
  for (i = -2; i <= 2; i++) line(ctx, cx + i * s * 0.16, baseY - s * 2.8, cx + i * s * 0.3, baseY - s * 0.62, 1.4, dim);
  line(ctx, cx - s * 0.3, baseY - s * 2.6, cx - s * 0.78, baseY - s * 2.15, 3.4, c);
  rr(ctx, cx - s * 1.05, baseY - s * 2.45, s * 0.5, s * 0.62, 3);
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  // pedestal + star fort base
  fillPoly(ctx, [[cx - s * 0.62, baseY - s * 0.55], [cx + s * 0.62, baseY - s * 0.55],
    [cx + s * 0.78, baseY], [cx - s * 0.78, baseY]], C_FILL);
  poly(ctx, [[cx - s * 0.62, baseY - s * 0.55], [cx + s * 0.62, baseY - s * 0.55],
    [cx + s * 0.78, baseY], [cx - s * 0.78, baseY]], 2.2, dim);
  line(ctx, cx - s * 1.25, baseY, cx + s * 1.25, baseY, 2.6, dim);
}
function harbour(ctx) {
  wave(ctx, 216, 0, 452, 'rgba(64,255,94,0.35)', 1.6, 4);
  // Manhattan skyline far right, low
  var hs = [26, 40, 32, 48, 36, 28], i;
  for (i = 0; i < hs.length; i++) {
    var x = 372 + i * 13;
    poly(ctx, [[x, 214], [x, 214 - hs[i]], [x + 10, 214 - hs[i]], [x + 10, 214]], 1.2, 'rgba(64,255,94,0.35)');
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    harbour(ctx);
    statue(ctx, 226, 212, 42, true);
    beam(ctx, 30, 222, SPOT[page._idx][0], SPOT[page._idx][1]);
    person(ctx, 30, 224, 10, C_MD);
    for (i = 0; i < 6; i++) {
      var hot = i === page._idx, x = SPOT[i][0], y = SPOT[i][1];
      if (hot) { ring(ctx, x, y, 12, 1.6, 'rgba(125,255,158,0.65)'); ring(ctx, x, y, 18, 1.1, 'rgba(125,255,158,0.3)'); }
      disc(ctx, x, y, hot ? 5.5 : 3.6, hot ? C_HI : C_DIM);
      var lx = Math.max(56, Math.min(396, x + (x < 226 ? -34 : x > 226 ? 34 : 58)));
      textC(ctx, AREAS[i], lx, y + 4, (hot ? 'bold 14px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  } else if (kind === 'photo') {
    harbour(ctx);
    statue(ctx, 150, 212, 44, true);
    // viewfinder corners = the photo that must exist
    var fc = page._photo ? C_HI : C_DIM;
    poly(ctx, [[16, 44], [16, 16], [44, 16]], 2.6, fc);
    poly(ctx, [[408, 16], [436, 16], [436, 44]], 2.6, fc);
    poly(ctx, [[436, 180], [436, 208], [408, 208]], 2.6, fc);
    poly(ctx, [[44, 208], [16, 208], [16, 180]], 2.6, fc);
    if (page._photo) textC(ctx, 'PHOTO TAKEN', 226, 30, 'bold 13px sans-serif', C_HI);
    else textC(ctx, 'NO PHOTO YET', 226, 30, 'bold 13px sans-serif', C_DIM);
    // 12 points: two lights per area around crown and pedestal
    var pts = [[150, 196], [118, 168], [150, 40], [196, 52], [52, 202], [84, 214],
      [330, 118], [362, 142], [66, 118], [44, 150], [330, 204], [388, 196]];
    for (i = 0; i < 12; i++) {
      var done = page._marks && page._marks[i];
      var cur = Math.floor(i / 2) === page._spot && i % 2 === page._sub;
      if (cur) ring(ctx, pts[i][0], pts[i][1], 12, 1.8, C_HI);
      if (done) { disc(ctx, pts[i][0], pts[i][1], 6, C_HI); ring(ctx, pts[i][0], pts[i][1], 10, 1.2, 'rgba(125,255,158,0.55)'); }
      else disc(ctx, pts[i][0], pts[i][1], 3.6, C_DIM);
    }
    var doneN = 0; for (i = 0; i < 12; i++) if (page._marks && page._marks[i]) doneN++;
    textC(ctx, AREAS[page._spot] + '  ' + doneN + '/12 lit', 330, 66, 'bold 15px sans-serif', C_HI);
    textC(ctx, 'one light per point checked', 330, 84, '11px sans-serif', C_DIM);
  } else {
    harbour(ctx);
    statue(ctx, 90, 212, 40, false);
    var recs = recordsOf(page);
    textC(ctx, 'Finished visits: ' + recs.length, 300, 44, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No finished visit yet', 300, 96, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var fx = 196 + i * 42;
      line(ctx, fx, 196, fx, 150, 2.4, C_MD);
      poly(ctx, [[fx - 9, 150], [fx, 122], [fx + 9, 150]], 2.2, C_HI);
      disc(ctx, fx, 138, 4.5, C_HI);
      ring(ctx, fx, 138, 11, 1.2, 'rgba(125,255,158,0.5)');
    }
    line(ctx, 170, 196, 442, 196, 2.2, C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
