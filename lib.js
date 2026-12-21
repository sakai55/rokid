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
  if (key === 'GlobalHook') return false; // host prefix: ignore, no ledger entry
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

// Surf beach patrol: a shoreline curve with breaking surf lines, a
// lifeguard tower and patrol flags; the six meeting points stand along
// the flagged swimming zone and the chosen one beams. Guide page throws
// the bearing beam over the surf; record page rows the patrol flags
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var SHORT = ['Bondi', 'Manly', 'Byron', 'Noosa', 'St Kilda', 'Cottesloe'];
var FULL = ['Bondi Beach South End', 'Manly Beach Surf Club', 'Byron Bay Lighthouse Track',
            'Noosa Main Beach', 'St Kilda Pier', 'Cottesloe Beach Groyne'];
var CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// meeting points along the flagged zone, on the sand side of the shore
var PTS = [[66, 168], [132, 152], [198, 142], [264, 136], [330, 134], [396, 138]];
function shoreY(x) { return 108 + 34 * Math.exp(-x / 190) - x * 0.045; }
function beach(ctx) {
  var i, x;
  // sea above the shoreline curve, sand below
  var sea = [[0, 0], [452, 0]];
  for (x = 452; x >= 0; x -= 28) sea.push([x, shoreY(x)]);
  fillPoly(ctx, sea, C_FILL);
  var shore = [];
  for (x = 0; x <= 452; x += 28) shore.push([x, shoreY(x)]);
  poly(ctx, shore, 2.4, 'rgba(125,255,158,0.75)');
  // breaking surf: foam lines parallel to the shore, crest ticks
  for (i = 1; i <= 3; i++) {
    var pts = [];
    for (x = 0; x <= 452; x += 28) pts.push([x, shoreY(x) - i * 17 + Math.sin(x / 46 + i) * 3]);
    poly(ctx, pts, i === 1 ? 2 : 1.5, 'rgba(64,255,94,' + (0.62 - i * 0.14) + ')');
    for (x = 18 + i * 12; x < 452; x += 56)
      arc(ctx, x, shoreY(x) - i * 17, 7, Math.PI * 1.05, Math.PI * 1.75, 1.4, 'rgba(125,255,158,0.45)');
  }
  // sand stipple and a few shells below the waterline
  for (i = 0; i < 46; i++) {
    var sx = (i * 97) % 448 + 2, sy = shoreY(sx) + 14 + ((i * 53) % 74);
    if (sy < 224) disc(ctx, sx, sy, 1.4, 'rgba(64,255,94,0.35)');
  }
  for (i = 0; i < 4; i++) {
    var hx = 70 + i * 108, hy = shoreY(hx) + 58;
    arc(ctx, hx, hy, 6, Math.PI, Math.PI * 2, 1.5, 'rgba(125,255,158,0.5)');
    line(ctx, hx - 6, hy, hx + 6, hy, 1.5, 'rgba(125,255,158,0.5)');
  }
}
function tower(ctx, x, y, s, c) {
  // lifeguard tower: splayed legs with cross braces, cabin, pitched roof
  line(ctx, x - s * 0.55, y, x - s * 0.34, y - s * 1.15, 2.4, c);
  line(ctx, x + s * 0.55, y, x + s * 0.34, y - s * 1.15, 2.4, c);
  line(ctx, x - s * 0.48, y - s * 0.38, x + s * 0.48, y - s * 0.78, 1.6, c);
  line(ctx, x + s * 0.48, y - s * 0.38, x - s * 0.48, y - s * 0.78, 1.6, c);
  line(ctx, x - s * 0.52, y - s * 0.58, x + s * 0.52, y - s * 0.58, 1.6, c);
  rr(ctx, x - s * 0.62, y - s * 1.78, s * 1.24, s * 0.66, 3);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  rr(ctx, x - s * 0.42, y - s * 1.64, s * 0.84, s * 0.36, 2);
  ctx.strokeStyle = 'rgba(125,255,158,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  poly(ctx, [[x - s * 0.78, y - s * 1.78], [x, y - s * 2.28], [x + s * 0.78, y - s * 1.78]], 2.4, c);
  line(ctx, x - s * 0.62, y - s * 1.12, x + s * 0.62, y - s * 1.12, 2, c);
  // rescue board leaning on a leg
  poly(ctx, [[x + s * 0.62, y], [x + s * 0.98, y - s * 1.05], [x + s * 1.14, y - s * 1.0], [x + s * 0.86, y]], 1.8, c, true);
}
function patrolFlag(ctx, x, y, h, c, hot) {
  line(ctx, x, y, x, y - h, hot ? 2.8 : 2.2, c);
  // quartered patrol flag, waving edge
  var w = h * 0.62, fy = y - h;
  poly(ctx, [[x, fy], [x + w, fy + 3], [x + w - 3, fy + h * 0.34], [x, fy + h * 0.3], [x, fy]], 2, c, true);
  line(ctx, x + w / 2, fy + 1.5, x + w / 2 - 1.5, fy + h * 0.32, 1.4, c);
  line(ctx, x, fy + h * 0.16, x + w - 1.5, fy + h * 0.18, 1.4, c);
  if (hot) fillPoly(ctx, [[x, fy], [x + w / 2, fy + 1.5], [x + w / 2 - 1.5, fy + h * 0.16], [x, fy + h * 0.16]], 'rgba(125,255,158,0.4)');
  disc(ctx, x, y, 2.6, c);
}
function pointsRow(ctx, hotIdx) {
  var i;
  // flagged swimming zone: rope of buoys between the two patrol flags
  for (i = 0; i < 12; i++) {
    var bx = 52 + i * 32;
    disc(ctx, bx, shoreY(bx) - 8 + Math.sin(i * 1.3) * 2, 2.6, 'rgba(125,255,158,0.55)');
  }
  patrolFlag(ctx, 40, shoreY(40) + 26, 52, C_MD, false);
  patrolFlag(ctx, 416, shoreY(416) + 26, 52, C_MD, false);
  for (i = 0; i < 6; i++) {
    var p = PTS[i], hot = i === hotIdx;
    patrolFlag(ctx, p[0], p[1] + 34, hot ? 58 : 42, hot ? C_HI : C_DIM, hot);
    if (hot) ring(ctx, p[0], p[1] + 6, 17, 1.6, 'rgba(125,255,158,0.6)');
    textC(ctx, SHORT[i], p[0] + 8, p[1] + 52, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [];
  if (kind === 'index') {
    var idx = page._idx || 0;
    beach(ctx);
    tower(ctx, 226, 216, 26, C_MD);
    pointsRow(ctx, idx);
    beam(ctx, 226, 158, PTS[idx][0], PTS[idx][1] - 18);
    textC(ctx, FULL[idx], 226, 28, 'bold 16px sans-serif', C_HI);
    textC(ctx, '6 meeting points between the patrol flags', 226, 48, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    beach(ctx);
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    tower(ctx, 84, 214, 30, C_MD);
    person(ctx, 150, 206, 15, C_MD);
    patrolFlag(ctx, PTS[sel][0], PTS[sel][1] + 34, 58, C_HI, true);
    textC(ctx, SHORT[sel], PTS[sel][0] + 8, PTS[sel][1] + 52, 'bold 13px sans-serif', C_HI);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 150 + Math.cos(ang) * 215, ey = 168 + Math.sin(ang) * 104;
        beam(ctx, 150, 168, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, CARD[page._bearing] + '  ' + page._dist + ' m', 276, 36, 'bold 22px sans-serif', C_HI);
        textC(ctx, 'to ' + st.point.name, 276, 58, '12px sans-serif', C_MD);
      } else {
        beam(ctx, 150, 168, PTS[sel][0], PTS[sel][1] - 18);
        textC(ctx, 'Registered - tap Measure for bearing', 276, 38, '13px sans-serif', C_MD);
        textC(ctx, st.point.name, 276, 60, '12px sans-serif', C_DIM);
      }
    } else {
      textC(ctx, 'Not registered yet', 276, 38, 'bold 15px sans-serif', C_MD);
      textC(ctx, 'Stand at ' + FULL[sel], 276, 60, '12px sans-serif', C_DIM);
      textC(ctx, 'and tap Register', 276, 78, '12px sans-serif', C_DIM);
    }
  } else {
    beach(ctx);
    tower(ctx, 226, 218, 24, C_MD);
    textC(ctx, 'Back at the meeting point: ' + recs.length, 226, 32, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrivals logged yet', 226, 58, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var fx = 56 + i * 68;
      patrolFlag(ctx, fx, 196, 64, C_MD, i === 0);
      textC(ctx, String(recs[recs.length - 1 - i].item || '').split(' ')[0], fx + 10, 216, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
