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
  if (key === 'GlobalHook') return false; // host prefix: ignore, never ledger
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

// London Thames bend: the river curves across the frame, the six meeting
// points are bus-stop roundels along the north bank, and a double-decker
// bus stands lit at the chosen stop (v1.1.0). Mechanism, content, storage
// key and error codes unchanged from v1.0.0.
var NAMES = ['Victoria', 'Waterloo', "King's Cross", 'Oxford Circus', 'London Bridge', 'Piccadilly'];
var SHORT = ['Victoria', 'Waterloo', "King's X", 'Oxford C.', 'Lon. Bridge', 'Piccadilly'];
var CARD = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
// stop positions along the bend (x, bank y)
var STOP = [[46, 150], [120, 134], [196, 128], [272, 130], [348, 138], [416, 154]];
function skyline(ctx) {
  var i;
  // rooftops row
  var roofs = [[0, 88, 34], [38, 76, 26], [96, 82, 30], [150, 72, 24], [238, 80, 30], [300, 70, 22], [356, 82, 28], [420, 74, 32]];
  for (i = 0; i < roofs.length; i++) {
    var r = roofs[i];
    fillPoly(ctx, [[r[0], 122], [r[0], r[1]], [r[0] + r[2] / 2, r[1] - 10], [r[0] + r[2], r[1]], [r[0] + r[2], 122]], C_FILL);
    poly(ctx, [[r[0], 122], [r[0], r[1]], [r[0] + r[2] / 2, r[1] - 10], [r[0] + r[2], r[1]], [r[0] + r[2], 122]], 1.4, 'rgba(64,255,94,0.4)');
    for (var wy = 0; wy < 2; wy++) for (var wx2 = 0; wx2 < 2; wx2++)
      if ((i + wy + wx2) % 3 === 0) disc(ctx, r[0] + 8 + wx2 * (r[2] - 16), r[1] + 10 + wy * 12, 1.8, 'rgba(125,255,158,0.55)');
  }
  // clock tower with spire
  fillPoly(ctx, [[168, 122], [168, 52], [186, 52], [186, 122]], C_FILL2);
  poly(ctx, [[168, 122], [168, 52], [186, 52], [186, 122]], 1.8, 'rgba(64,255,94,0.65)');
  poly(ctx, [[165, 52], [177, 30], [189, 52]], 2, C_MD);
  ring(ctx, 177, 64, 7, 1.8, C_HI);
  line(ctx, 177, 64, 177, 58, 1.8, C_HI); line(ctx, 177, 64, 181, 66, 1.8, C_HI);
  // dome
  arc(ctx, 322, 96, 22, Math.PI, 0, 2, 'rgba(64,255,94,0.65)');
  line(ctx, 322, 74, 322, 62, 2, C_MD); disc(ctx, 322, 60, 2.6, C_HI);
  line(ctx, 300, 96, 344, 96, 2, 'rgba(64,255,94,0.65)');
  // big wheel on the far bank, left
  ring(ctx, 62, 56, 24, 1.8, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 8; i++) {
    var a = i * Math.PI / 4;
    line(ctx, 62, 56, 62 + Math.cos(a) * 24, 56 + Math.sin(a) * 24, 1.1, 'rgba(64,255,94,0.4)');
    disc(ctx, 62 + Math.cos(a) * 24, 56 + Math.sin(a) * 24, 2.4, 'rgba(125,255,158,0.6)');
  }
  line(ctx, 62, 56, 46, 118, 2, 'rgba(64,255,94,0.5)');
  line(ctx, 62, 56, 78, 118, 2, 'rgba(64,255,94,0.5)');
}
function river(ctx) {
  // Thames bend: a broad curved band sweeping down across the frame
  ctx.beginPath();
  ctx.moveTo(-6, 186);
  ctx.bezierCurveTo(120, 140, 300, 134, 458, 190);
  ctx.lineTo(458, 228);
  ctx.bezierCurveTo(310, 182, 130, 186, -6, 228);
  ctx.closePath(); ctx.fillStyle = C_FILL; ctx.fill();
  // north embankment edge
  ctx.strokeStyle = 'rgba(64,255,94,0.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 186); ctx.bezierCurveTo(120, 140, 300, 134, 458, 190); ctx.stroke();
  // current streaks following the bend
  var rows = [0, 1, 2];
  for (var i = 0; i < rows.length; i++) {
    var dy = 12 + i * 13;
    ctx.strokeStyle = 'rgba(64,255,94,' + (0.42 - i * 0.1) + ')'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, 186 + dy);
    ctx.bezierCurveTo(120, 140 + dy, 300, 134 + dy, 458, 190 + dy); ctx.stroke();
  }
  // bridge arc with piers, right of centre
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(286, 172); ctx.quadraticCurveTo(348, 142, 410, 178); ctx.stroke();
  line(ctx, 316, 160, 316, 196, 2, 'rgba(64,255,94,0.6)');
  line(ctx, 380, 162, 380, 200, 2, 'rgba(64,255,94,0.6)');
  for (var b = 0; b < 6; b++) line(ctx, 296 + b * 20, 168 - Math.sin(b / 5 * Math.PI) * 14, 296 + b * 20, 178 - Math.sin(b / 5 * Math.PI) * 14, 1.2, C_DIM);
}
function roundel(ctx, x, y, hot) {
  var c = hot ? C_HI : C_MD;
  line(ctx, x, y, x, y - 34, 2.6, c); // pole
  ring(ctx, x, y - 46, 13, hot ? 3.4 : 2.4, c); // roundel ring
  rr(ctx, x - 17, y - 51, 34, 10, 3); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.2 : 1.6; ctx.stroke();
  textC(ctx, 'BUS', x, y - 43, 'bold 7px sans-serif', c);
  disc(ctx, x, y, 3, c);
}
function bus(ctx, cx, baseY) {
  // double-decker silhouette, lit windows, standing at the chosen stop
  var x = Math.max(4, Math.min(cx - 58, 332)), y = baseY - 74, w = 116, h = 70;
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
  line(ctx, x + 4, y + 30, x + w - 4, y + 30, 2, C_MD); // deck split
  var i;
  for (i = 0; i < 5; i++) { // upper windows lit
    rr(ctx, x + 8 + i * 19, y + 7, 14, 16, 3);
    ctx.fillStyle = i % 2 ? 'rgba(125,255,158,0.75)' : 'rgba(125,255,158,0.4)'; ctx.fill();
  }
  for (i = 0; i < 4; i++) { // lower windows
    rr(ctx, x + 8 + i * 19, y + 36, 14, 15, 3);
    ctx.fillStyle = 'rgba(125,255,158,0.55)'; ctx.fill();
  }
  rr(ctx, x + w - 20, y + 36, 14, 24, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.6; ctx.stroke(); // door
  rr(ctx, x + w - 30, y + 8, 22, 11, 2); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 1.4; ctx.stroke();
  textC(ctx, '24', x + w - 19, y + 17, 'bold 9px monospace', C_HI); // route box
  disc(ctx, x + w - 6, y + 54, 3.4, C_HI); // headlamp
  beam(ctx, x + w - 4, y + 54, Math.min(x + w + 34, 450), y + 62);
  ring(ctx, x + 22, y + h, 9, 3, C_HI); disc(ctx, x + 22, y + h, 3, C_MD);
  ring(ctx, x + w - 24, y + h, 9, 3, C_HI); disc(ctx, x + w - 24, y + h, 3, C_MD);
}
function stops(ctx, hotIdx) {
  for (var i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    roundel(ctx, STOP[i][0], STOP[i][1], hot);
    textC(ctx, SHORT[i], STOP[i][0], STOP[i][1] + 15, (hot ? 'bold 12px' : '10px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    skyline(ctx); river(ctx);
    var idx = page._idx || 0;
    bus(ctx, STOP[idx][0], 222);
    stops(ctx, idx);
    textC(ctx, NAMES[idx], 226, 24, 'bold 17px sans-serif', C_HI);
    var st = null; try { st = page._load(); } catch (e) {}
    if (st && st.point) textC(ctx, 'Registered: ' + st.point.name, 226, 42, '11px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    skyline(ctx); river(ctx);
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    var sel = (st2 && typeof st2.selected === 'number') ? st2.selected : 0;
    stops(ctx, sel);
    person(ctx, 34, 214, 14, C_MD);
    if (st2 && st2.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 34 + Math.cos(ang) * 300, ey = 190 + Math.sin(ang) * 100;
        ex = Math.max(30, Math.min(ex, 424)); ey = Math.max(26, Math.min(ey, 214));
        beam(ctx, 34, 190, ex, ey);
        roundel(ctx, ex, ey + 34, true);
        textC(ctx, CARD[page._bearing] + ' - about ' + page._dist + 'm', 240, 30, 'bold 19px sans-serif', C_HI);
        textC(ctx, 'to ' + st2.point.name, 240, 50, '12px sans-serif', C_MD);
      } else {
        // beam follows the river bend toward the registered stop
        ctx.strokeStyle = 'rgba(125,255,158,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(34, 196);
        ctx.bezierCurveTo(140, 158, 260, 150, STOP[sel][0], STOP[sel][1] - 40); ctx.stroke();
        disc(ctx, STOP[sel][0], STOP[sel][1] - 46, 5, C_HI);
        textC(ctx, 'Registered - measure for direction', 240, 30, 'bold 14px sans-serif', C_HI);
        textC(ctx, st2.point.name, 240, 50, '12px sans-serif', C_MD);
      }
    } else {
      textC(ctx, 'Not registered yet', 240, 30, 'bold 15px sans-serif', C_HI);
      textC(ctx, 'Register a stop on the first page', 240, 50, '12px sans-serif', C_DIM);
    }
  } else {
    // record: meeting flags tied along a string from the stop pole
    river(ctx);
    roundel(ctx, 60, 196, true);
    line(ctx, 60, 150, 60, 196, 3, C_MD);
    var recs = recordsOf(page);
    textC(ctx, recs.length ? ('Arrived ' + recs.length + (recs.length === 1 ? ' time' : ' times')) : 'No arrivals yet', 250, 34, 'bold 16px sans-serif', C_HI);
    // sagging string across the frame
    ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 1.8;
    line(ctx, 60, 70, 60, 196, 2.4, C_DIM);
    ctx.beginPath(); ctx.moveTo(60, 70); ctx.quadraticCurveTo(250, 116, 440, 62); ctx.stroke();
    line(ctx, 440, 62, 440, 196, 2.4, C_DIM);
    roundel(ctx, 440, 196, false);
    if (!recs.length) textC(ctx, 'Flags appear here as you arrive', 250, 76, '12px sans-serif', C_DIM);
    var last = recs.slice(-6);
    for (i = 0; i < last.length; i++) {
      var t = (i + 0.7) / 6.4;
      var fx = 60 + (440 - 60) * t;
      var fy = 70 + (62 - 70) * t + Math.sin(t * Math.PI) * 34;
      // pennant flag
      fillPoly(ctx, [[fx, fy], [fx + 42, fy + 13], [fx, fy + 27]], i === last.length - 1 ? C_MD : C_FILL2);
      poly(ctx, [[fx, fy], [fx + 42, fy + 13], [fx, fy + 27]], 1.8, C_HI, true);
      var nm = String(last[i].item || '');
      if (nm.length > 12) nm = nm.slice(0, 12);
      textC(ctx, nm, fx + 18, fy + 46, '10px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
