import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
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


// Banff switchback trail: a contour mountain slope crossed by a zigzag trail,
// pine silhouettes on the slope, and the six trailheads as flags planted on
// the switchbacks; the chosen flag takes a beam (v1.1.0). Mechanism, content,
// storage key and error codes unchanged from v1.0.0.
var NAMES = ['Lake Louise', 'Johnston', 'Moraine', 'Hot Springs', 'Sunshine', 'Tunnel Mtn'];
var CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// switchback corners, climbing left to right in zigzags
var FLAGS = [[64, 202], [196, 178], [96, 148], [262, 120], [150, 90], [336, 62]];
var PINES = [[34, 128, 15], [300, 176, 18], [386, 128, 20], [420, 196, 16], [250, 206, 13], [52, 84, 12], [392, 66, 14], [196, 44, 11]];
function pine(ctx, x, y, s, color) {
  line(ctx, x, y, x, y - s * 0.35, 2.2, color);
  for (var i = 0; i < 3; i++) {
    var w = s * (0.85 - i * 0.22), by = y - s * (0.3 + i * 0.42);
    fillPoly(ctx, [[x - w, by], [x + w, by], [x, by - s * 0.62]], i === 1 ? C_FILL2 : C_FILL);
    poly(ctx, [[x - w, by], [x, by - s * 0.62], [x + w, by]], 1.4, color);
  }
}
function slope(ctx) {
  var i;
  // mountain slope rising to the right, snow cap on the summit
  fillPoly(ctx, [[0, 226], [0, 196], [150, 128], [300, 66], [392, 30], [452, 52], [452, 226]], C_FILL);
  poly(ctx, [[0, 196], [150, 128], [300, 66], [392, 30], [452, 52]], 2.2, 'rgba(64,255,94,0.55)');
  poly(ctx, [[356, 44], [392, 30], [424, 42], [404, 52], [388, 44], [372, 54]], 1.6, 'rgba(125,255,158,0.75)');
  // contour lines following the slope down
  for (i = 1; i <= 4; i++) {
    var dy = i * 26;
    ctx.strokeStyle = i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 196 + dy * 0.55);
    ctx.quadraticCurveTo(150, 128 + dy * 0.8, 300, 66 + dy);
    ctx.quadraticCurveTo(380, 34 + dy, 452, 52 + dy); ctx.stroke();
  }
  // rock cracks
  for (i = 0; i < 6; i++) {
    var x = 70 + i * 62;
    poly(ctx, [[x, 226], [x + 10, 196 - i * 7], [x - 2, 172 - i * 8]], 1.1, 'rgba(64,255,94,0.28)');
  }
  for (i = 0; i < PINES.length; i++) pine(ctx, PINES[i][0], PINES[i][1], PINES[i][2], 'rgba(64,255,94,0.6)');
}
function trail(ctx) {
  // the switchback trail itself, dashed tread along the zigzag
  poly(ctx, FLAGS, 3, 'rgba(125,255,158,0.5)');
  var i, k;
  for (i = 0; i < FLAGS.length - 1; i++) {
    for (k = 1; k <= 4; k++) {
      var t = k / 5;
      disc(ctx, FLAGS[i][0] + (FLAGS[i + 1][0] - FLAGS[i][0]) * t,
           FLAGS[i][1] + (FLAGS[i + 1][1] - FLAGS[i][1]) * t, 1.8, C_HI);
    }
  }
}
function flag(ctx, x, y, s, color, filled) {
  line(ctx, x, y, x, y - s * 1.7, 2.2, color);
  if (filled) fillPoly(ctx, [[x, y - s * 1.7], [x + s * 1.25, y - s * 1.38], [x, y - s * 1.05]], color);
  else poly(ctx, [[x, y - s * 1.7], [x + s * 1.25, y - s * 1.38], [x, y - s * 1.05]], 1.8, color, true);
  disc(ctx, x, y, 2.4, color);
}
function flags(ctx, hotIdx, regIdx) {
  for (var i = 0; i < 6; i++) {
    var x = FLAGS[i][0], y = FLAGS[i][1], hot = i === hotIdx;
    if (hot) ring(ctx, x + 6, y - 18, 21, 1.5, 'rgba(125,255,158,0.55)');
    flag(ctx, x, y, hot ? 15 : 11, hot ? C_HI : C_DIM, i === regIdx || hot);
    textC(ctx, NAMES[i], x + 6, y + 17, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
function compass(ctx, bearing) {
  var cx = 414, cy = 96, r = 26, i;
  ring(ctx, cx, cy, r, 1.4, 'rgba(64,255,94,0.5)');
  for (i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 - Math.PI / 2;
    var hot = i === bearing;
    line(ctx, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6),
         cx + Math.cos(a) * r, cy + Math.sin(a) * r, hot ? 3 : 1.4, hot ? C_HI : C_DIM);
  }
  textC(ctx, 'N', cx, cy - r - 5, 'bold 11px sans-serif', C_MD);
  if (bearing !== null && bearing !== undefined) {
    var b = bearing * Math.PI / 4 - Math.PI / 2;
    line(ctx, cx, cy, cx + Math.cos(b) * (r - 3), cy + Math.sin(b) * (r - 3), 2.6, C_HI);
    disc(ctx, cx, cy, 2.6, C_HI);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var regIdx = (st && st.point && typeof st.selected === 'number') ? st.selected : -1;
  if (kind === 'index') {
    slope(ctx); trail(ctx);
    var idx = page._idx || 0;
    beam(ctx, 30, 196, FLAGS[idx][0] + 4, FLAGS[idx][1] - 20);
    flags(ctx, idx, regIdx);
    person(ctx, 30, 222, 12, C_MD);
    text(ctx, 'Banff switchbacks', 8, 24, '12px sans-serif', C_DIM);
    textC(ctx, NAMES[idx], 226, 24, 'bold 16px sans-serif', C_HI);
    if (st && st.point) text(ctx, 'flag planted: registered', 8, 42, '11px sans-serif', C_MD);
  } else if (kind === 'guide') {
    slope(ctx); trail(ctx);
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    flags(ctx, sel, regIdx);
    person(ctx, 30, 222, 13, C_MD);
    compass(ctx, page._bearing);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 30 + Math.cos(ang) * 210, ey = 196 + Math.sin(ang) * 110;
        beam(ctx, 30, 196, ex, ey);
        flag(ctx, ex, ey + 18, 13, C_HI, true);
        textC(ctx, CARD[page._bearing] + '  about ' + page._dist + ' m', 206, 34, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 30, 196, FLAGS[sel][0] + 4, FLAGS[sel][1] - 20);
        textC(ctx, 'Registered - check position', 206, 34, 'bold 15px sans-serif', C_HI);
      }
    } else {
      textC(ctx, 'Not registered', 206, 34, 'bold 16px sans-serif', C_HI);
      textC(ctx, 'register at the trailhead first', 206, 54, '12px sans-serif', C_DIM);
    }
  } else {
    slope(ctx); trail(ctx); flags(ctx, -1, regIdx);
    var recs = recordsOf(page);
    textC(ctx, 'Arrivals back: ' + recs.length, 226, 32, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrivals recorded yet', 226, 56, '13px sans-serif', C_DIM);
    // one planted flag per arrival along the lower ridge
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var fx = 44 + i * 52, fy = 216 - (i % 2) * 8;
      flag(ctx, fx, fy, 12, C_MD, true);
      ring(ctx, fx + 7, fy - 16, 15, 1.1, 'rgba(125,255,158,0.35)');
    }
    if (recs.length) textC(ctx, 'latest: ' + String(recs[recs.length - 1].item || ''), 226, 56, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
