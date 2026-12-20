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
  if (key === 'GlobalHook') return false; // host prefix, explicitly ignored, never ledgered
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


// Edinburgh in section: Castle Rock crag and castle high at the left, the
// Royal Mile sloping down past tenement fronts to Holyroodhouse low at the
// right, Calton Hill and Arthur's Seat behind. The six meeting points sit
// along the slope; the chosen one lights its lamp and a beam runs along the
// slope to it. After a GPS measure the beam leaves at the true cardinal.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var POINTS = ["Edinburgh Castle Esplanade", "Princes Street Gardens", "Royal Mile", "Calton Hill", "Palace of Holyroodhouse", "Arthur's Seat"];
var SHORT = ['Castle', 'Gardens', 'Royal Mile', 'Calton Hill', 'Holyrood', "Arthur's Seat"];
var CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// lamp positions along the slope, castle high left to Arthur's Seat low right
var POS = [[64, 78], [128, 158], [196, 118], [262, 96], [336, 150], [412, 128]];
function castle(ctx, hot) {
  var c = hot ? C_HI : C_MD;
  // crag: sheer rock under the castle, strata cracks
  fillPoly(ctx, [[8, 226], [22, 128], [48, 96], [96, 92], [118, 140], [128, 226]], C_FILL);
  poly(ctx, [[22, 128], [48, 96], [96, 92], [118, 140]], 2.2, 'rgba(64,255,94,0.6)');
  for (var i = 0; i < 4; i++) {
    var x = 38 + i * 22;
    poly(ctx, [[x, 226], [x + 6, 168], [x - 3, 122]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)');
  }
  // curtain wall with battlements, two towers, flag
  poly(ctx, [[34, 92], [34, 66], [102, 66], [102, 92]], 2.2, c, true);
  for (i = 0; i < 6; i++) line(ctx, 38 + i * 12, 66, 38 + i * 12, 58, 3, c);
  poly(ctx, [[44, 66], [44, 40], [62, 40], [62, 66]], 2.2, c, true);
  poly(ctx, [[76, 66], [76, 48], [92, 48], [92, 66]], 2.2, c, true);
  line(ctx, 53, 40, 53, 24, 1.8, c);
  fillPoly(ctx, [[53, 24], [70, 28], [53, 33]], hot ? C_HI : C_DIM);
  disc(ctx, 53, 54, 2.6, hot ? C_HI : C_DIM);
  disc(ctx, 84, 57, 2.6, hot ? C_HI : C_DIM);
}
function slope(ctx) {
  var i;
  // Arthur's Seat: broad lion-back hill far right, behind everything
  fillPoly(ctx, [[352, 226], [392, 108], [424, 84], [452, 118], [452, 226]], 'rgba(64,255,94,0.07)');
  poly(ctx, [[352, 226], [392, 108], [424, 84], [452, 118]], 1.8, 'rgba(64,255,94,0.4)');
  // Calton Hill with its columned monument
  poly(ctx, [[224, 150], [252, 108], [300, 104], [322, 150]], 1.8, 'rgba(64,255,94,0.45)');
  for (i = 0; i < 5; i++) line(ctx, 258 + i * 8, 104, 258 + i * 8, 84, 2.2, 'rgba(125,255,158,0.55)');
  line(ctx, 252, 82, 296, 82, 2.6, 'rgba(125,255,158,0.55)');
  line(ctx, 252, 106, 296, 106, 2.2, 'rgba(64,255,94,0.45)');
  // the sloping street itself, castle esplanade down to Holyrood
  fillPoly(ctx, [[96, 118], [452, 196], [452, 226], [110, 226]], C_FILL);
  line(ctx, 96, 118, 452, 196, 2.4, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 10; i++) {
    var t = i / 10, x = 120 + t * 320, y = 128 + t * 70;
    line(ctx, x, y, x + 16, y + 3.5, 1.8, 'rgba(125,255,158,0.35)');
  }
  // tenement fronts stepping down the slope: pitched roofs, chimneys, windows
  var fronts = [[140, 108, 34, 52], [182, 122, 30, 46], [218, 134, 34, 44], [288, 146, 30, 40]];
  for (i = 0; i < fronts.length; i++) {
    var fx = fronts[i][0], fy = fronts[i][1], fw = fronts[i][2], fh = fronts[i][3];
    poly(ctx, [[fx, fy + fh], [fx, fy], [fx + fw, fy + 8], [fx + fw, fy + fh + 8]], 1.8, 'rgba(64,255,94,0.55)', true);
    poly(ctx, [[fx - 3, fy], [fx + fw / 2, fy - 14], [fx + fw + 3, fy + 8]], 1.8, 'rgba(64,255,94,0.55)');
    line(ctx, fx + fw - 8, fy - 6, fx + fw - 8, fy - 16, 3, 'rgba(64,255,94,0.5)');
    for (var wy = 0; wy < 3; wy++) for (var wx2 = 0; wx2 < 2; wx2++) {
      var lit = (i + wy + wx2) % 3 === 0;
      disc(ctx, fx + 9 + wx2 * 15, fy + 14 + wy * 14 + wx2 * 3, 2, lit ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.3)');
    }
  }
  // Princes Street Gardens: trees in the dip below the crag
  for (i = 0; i < 4; i++) {
    var tx = 104 + i * 26, ty = 196 - (i % 2) * 8;
    line(ctx, tx, ty + 18, tx, ty, 2.2, 'rgba(64,255,94,0.55)');
    ring(ctx, tx, ty - 8, 9 - (i % 2) * 2, 1.8, 'rgba(64,255,94,0.55)');
    ring(ctx, tx + 6, ty - 2, 6, 1.4, 'rgba(64,255,94,0.4)');
  }
  // Holyroodhouse: symmetrical palace front low at the right, twin towers
  var px = 322, py = 158;
  poly(ctx, [[px, py + 46], [px, py + 14], [px + 64, py + 14], [px + 64, py + 46]], 2, 'rgba(125,255,158,0.65)', true);
  poly(ctx, [[px - 4, py + 14], [px + 32, py], [px + 68, py + 14]], 2, 'rgba(125,255,158,0.65)');
  poly(ctx, [[px - 10, py + 46], [px - 10, py + 6], [px + 2, py + 6], [px + 2, py + 46]], 2, 'rgba(64,255,94,0.6)', true);
  poly(ctx, [[px + 62, py + 46], [px + 62, py + 6], [px + 74, py + 6], [px + 74, py + 46]], 2, 'rgba(64,255,94,0.6)', true);
  for (i = 0; i < 5; i++) disc(ctx, px + 10 + i * 12, py + 30, 2.2, 'rgba(125,255,158,0.7)');
}
function lamp(ctx, x, y, hot) {
  line(ctx, x, y + 18, x, y - 6, 2.2, hot ? C_MD : C_DIM);
  if (hot) { ring(ctx, x, y - 12, 13, 1.6, 'rgba(125,255,158,0.55)'); disc(ctx, x, y - 12, 5, C_HI); }
  else disc(ctx, x, y - 12, 3.4, C_DIM);
  poly(ctx, [[x - 6, y - 18], [x, y - 24], [x + 6, y - 18]], 1.6, hot ? C_HI : C_DIM);
}
function points(ctx, hotIdx) {
  for (var i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    lamp(ctx, POS[i][0], POS[i][1], hot);
    var ly = POS[i][1] + 34;
    if (i === 0) ly = 118;
    if (i === 3) ly = 72;
    if (i === 5) ly = 112;
    textC(ctx, SHORT[i], POS[i][0], ly, (hot ? 'bold 12px' : '10px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    slope(ctx);
    var idx = page._idx || 0;
    castle(ctx, idx === 0);
    beam(ctx, 30, 196, POS[idx][0], POS[idx][1] - 12);
    points(ctx, idx);
    person(ctx, 30, 224, 12, C_MD);
    textC(ctx, POINTS[idx], 250, 24, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'guide') {
    slope(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    castle(ctx, sel === 0);
    points(ctx, st && st.point ? sel : -1);
    person(ctx, 30, 224, 13, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 30 + Math.cos(ang) * 300, ey = 196 + Math.sin(ang) * 150;
        ex = Math.max(24, Math.min(428, ex)); ey = Math.max(30, Math.min(214, ey));
        beam(ctx, 30, 196, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, CARD[page._bearing] + '  ' + page._dist + ' m', 250, 30, 'bold 22px sans-serif', C_HI);
        textC(ctx, st.point.name, 250, 52, '12px sans-serif', C_MD);
      } else {
        beam(ctx, 30, 196, POS[sel][0], POS[sel][1] - 12);
        textC(ctx, 'Registered - measure for direction', 250, 28, '13px sans-serif', C_MD);
        textC(ctx, st.point.name, 250, 48, '12px sans-serif', C_DIM);
      }
    } else {
      textC(ctx, 'Not registered yet', 250, 28, 'bold 14px sans-serif', C_MD);
      textC(ctx, 'Stand at ' + SHORT[sel] + ' and register', 250, 48, '12px sans-serif', C_DIM);
    }
  } else {
    // record: a flag tied on the slope rail for every arrival back
    slope(ctx);
    castle(ctx, false);
    points(ctx, -1);
    var recs = recordsOf(page);
    textC(ctx, 'Back at the point: ' + recs.length, 250, 26, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrivals logged yet', 250, 50, '12px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var t = i / 7, fx = 120 + t * 300, fy = 132 + t * 66;
      line(ctx, fx, fy + 14, fx, fy - 16, 2, C_MD);
      fillPoly(ctx, [[fx, fy - 16], [fx + 22, fy - 11], [fx, fy - 5]], C_FILL2);
      poly(ctx, [[fx, fy - 16], [fx + 22, fy - 11], [fx, fy - 5]], 1.5, C_HI, true);
      var nm = String(recs[i].item || '');
      for (var k = 0; k < 6; k++) if (POINTS[k] === nm) nm = SHORT[k];
      textC(ctx, nm, fx + 10, fy + 28, '9px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
