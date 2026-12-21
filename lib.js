import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix on every temple action, so it is
// explicitly ignored and never recorded; keydown records, paired keyup always
// swallowed however long held, orphan keyup executes; auto-repeat keydown does
// not re-execute; ledger is module-level so it is shared across pages.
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

// Australian surf coast headland profile: a curved bay shoreline sweeps up to
// a rocky headland with a lighthouse; the six meeting points are beach
// landmarks along the sand arc (patrol flags, pier, rockpool, surf club,
// palm, lookout) and the lighthouse beam swings to the chosen one (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['Twelve Apostles', 'Bells Beach', 'Cape Otway Lighthouse', 'Wineglass Bay Lookout', 'Whitehaven Beach', 'Cable Beach'];
var SHORT = ['Apostles', 'Bells', 'Otway', 'Wineglass', 'Whitehaven', 'Cable'];
var SPOT = [[46, 170], [112, 188], [178, 196], [244, 192], [306, 176], [362, 152]];
var CARD8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function seaAndSand(ctx) {
  var i;
  // sea: layered surf lines in the upper left, foam curling toward the sand
  for (i = 0; i < 4; i++) wave(ctx, 34 + i * 22, 0, 300 - i * 46, i % 2 ? 'rgba(64,255,94,0.28)' : 'rgba(64,255,94,0.42)', 1.8, 5);
  // a breaking wave crest with foam dots
  ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 128); ctx.quadraticCurveTo(90, 104, 170, 128); ctx.quadraticCurveTo(240, 148, 316, 128); ctx.stroke();
  for (i = 0; i < 9; i++) disc(ctx, 22 + i * 36, 122 + (i % 3) * 7, 2, 'rgba(125,255,158,0.55)');
  // sand arc: the curved bay shoreline, filled band sweeping up to the headland
  fillPoly(ctx, [[0, 226], [0, 196], [70, 206], [150, 214], [232, 210], [306, 192], [368, 164], [416, 128], [452, 118], [452, 226]], C_FILL);
  ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 196);
  ctx.quadraticCurveTo(90, 212, 178, 212); ctx.quadraticCurveTo(272, 208, 344, 176);
  ctx.quadraticCurveTo(396, 152, 452, 118); ctx.stroke();
  // wet-sand second line just inside the waterline
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, 206);
  ctx.quadraticCurveTo(96, 220, 182, 220); ctx.quadraticCurveTo(276, 216, 348, 186);
  ctx.quadraticCurveTo(400, 162, 452, 130); ctx.stroke();
  // footprints wandering along the sand
  for (i = 0; i < 10; i++) {
    var fx = 30 + i * 38, fy = 214 - Math.max(0, i - 5) * 9 + (i % 2) * 4;
    disc(ctx, fx, fy, 1.8, 'rgba(64,255,94,0.4)');
  }
}
function headland(ctx) {
  var i;
  // rocky headland rising at the right, strata cracks down its face
  fillPoly(ctx, [[452, 226], [452, 96], [428, 108], [404, 132], [384, 162], [372, 196], [378, 226]], C_FILL2);
  poly(ctx, [[452, 96], [428, 108], [404, 132], [384, 162], [372, 196]], 2.2, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 4; i++) {
    var x = 392 + i * 16;
    poly(ctx, [[x, 226], [x + 6, 188 - i * 12], [x - 3, 156 - i * 14]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.32)');
  }
  // scrub tufts on the headland top
  for (i = 0; i < 5; i++) {
    var gx = 398 + i * 12, gy = 128 - i * 7;
    line(ctx, gx, gy, gx - 4, gy - 8, 1.4, 'rgba(64,255,94,0.5)');
    line(ctx, gx, gy, gx + 1, gy - 10, 1.4, 'rgba(64,255,94,0.5)');
    line(ctx, gx, gy, gx + 5, gy - 7, 1.4, 'rgba(64,255,94,0.5)');
  }
}
function lighthouse(ctx, lit) {
  // tapered tower on the headland crest, gallery, lamp room, keeper's hut
  var bx = 424, by = 104;
  fillPoly(ctx, [[bx - 9, by], [bx - 6, by - 44], [bx + 6, by - 44], [bx + 9, by]], C_FILL2);
  poly(ctx, [[bx - 9, by], [bx - 6, by - 44], [bx + 6, by - 44], [bx + 9, by]], 2, lit ? C_HI : C_MD, true);
  line(ctx, bx - 8, by - 15, bx + 8, by - 15, 3, lit ? C_HI : 'rgba(64,255,94,0.55)');
  line(ctx, bx - 7, by - 30, bx + 7, by - 30, 3, lit ? C_HI : 'rgba(64,255,94,0.55)');
  line(ctx, bx - 11, by - 44, bx + 11, by - 44, 2.4, C_MD); // gallery rail
  line(ctx, bx - 11, by - 49, bx + 11, by - 49, 1.4, 'rgba(64,255,94,0.6)');
  for (var i = -2; i <= 2; i++) line(ctx, bx + i * 5, by - 44, bx + i * 5, by - 49, 1.2, 'rgba(64,255,94,0.6)');
  rr(ctx, bx - 6, by - 62, 12, 13, 2); ctx.fillStyle = lit ? C_HI : C_FILL2; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
  poly(ctx, [[bx - 8, by - 62], [bx, by - 72], [bx + 8, by - 62]], 2, C_MD);
  disc(ctx, bx, by - 55, lit ? 3.4 : 2.2, lit ? '#000000' : C_MD);
  if (lit) ring(ctx, bx, by - 55, 11, 1.4, 'rgba(125,255,158,0.55)');
  // keeper's hut at the tower foot
  rr(ctx, bx - 30, by - 12, 18, 12, 2); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  poly(ctx, [[bx - 32, by - 12], [bx - 21, by - 20], [bx - 10, by - 12]], 1.8, 'rgba(64,255,94,0.55)');
  disc(ctx, bx - 21, by - 6, 1.8, C_MD);
  return [bx, by - 55];
}
function landmark(ctx, i, x, y, hot) {
  var c = hot ? C_HI : C_DIM, w = hot ? 2.6 : 2;
  if (i === 0) { // patrol flags: two poles, pennants, a rescue board between
    line(ctx, x - 14, y, x - 14, y - 30, w, c); line(ctx, x + 14, y, x + 14, y - 30, w, c);
    fillPoly(ctx, [[x - 14, y - 30], [x - 2, y - 26], [x - 14, y - 21]], hot ? C_HI : 'rgba(64,255,94,0.5)');
    fillPoly(ctx, [[x + 14, y - 30], [x + 2, y - 26], [x + 14, y - 21]], hot ? C_HI : 'rgba(64,255,94,0.5)');
    ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x - 13, y - 1); ctx.quadraticCurveTo(x, y - 10, x + 13, y - 7);
    ctx.quadraticCurveTo(x, y + 2, x - 13, y - 1); ctx.stroke();
  } else if (i === 1) { // pier: deck on piles reaching into the surf
    line(ctx, x - 26, y - 18, x + 24, y - 24, w + 0.6, c);
    line(ctx, x - 26, y - 24, x + 24, y - 30, 1.4, c);
    for (var k = 0; k < 4; k++) {
      var px = x - 20 + k * 14;
      line(ctx, px, y - 19 - k * 1.6, px, y + 2, w, c);
      line(ctx, px, y - 25 - k * 1.6, px, y - 19 - k * 1.6, 1.3, c);
    }
    disc(ctx, x + 20, y - 34, 2.4, c);
  } else if (i === 2) { // rockpool: rock ring, still water, starfish
    poly(ctx, [[x - 22, y], [x - 14, y - 10], [x - 2, y - 13], [x + 12, y - 11], [x + 22, y]], w, c);
    ctx.strokeStyle = c; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - 15, y - 3); ctx.quadraticCurveTo(x, y - 11, x + 15, y - 3);
    ctx.quadraticCurveTo(x, y + 5, x - 15, y - 3); ctx.stroke();
    wave(ctx, y - 3, x - 12, x + 12, hot ? C_HI : 'rgba(64,255,94,0.5)', 1.4, 2);
    for (var s = 0; s < 5; s++) {
      var a = -Math.PI / 2 + s * Math.PI * 2 / 5;
      line(ctx, x + 8, y - 14, x + 8 + Math.cos(a) * 5, y - 14 + Math.sin(a) * 5, 1.8, c);
    }
  } else if (i === 3) { // surf club: clubhouse, roof sign, boards racked outside
    rr(ctx, x - 18, y - 20, 36, 20, 2); ctx.fillStyle = C_FILL2; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    poly(ctx, [[x - 22, y - 20], [x, y - 32], [x + 22, y - 20]], w, c);
    rr(ctx, x - 4, y - 13, 8, 13, 1); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    disc(ctx, x - 11, y - 12, 2.6, c); disc(ctx, x + 11, y - 12, 2.6, c); // life rings
    ctx.strokeStyle = c; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 26, y - 21); ctx.quadraticCurveTo(x + 30, y - 10, x + 22, y + 1);
    ctx.quadraticCurveTo(x + 19, y - 10, x + 26, y - 21); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 26, y - 21); ctx.quadraticCurveTo(x - 30, y - 10, x - 22, y + 1);
    ctx.quadraticCurveTo(x - 19, y - 10, x - 26, y - 21); ctx.stroke();
  } else if (i === 4) { // palm: leaning trunk, fronds, coconuts, fallen frond
    ctx.strokeStyle = c; ctx.lineWidth = w + 0.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x - 2, y - 20, x + 6, y - 34); ctx.stroke();
    for (var f = 0; f < 6; f++) {
      var fa = Math.PI * (0.08 + f * 0.17);
      ctx.strokeStyle = c; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x + 6, y - 34);
      ctx.quadraticCurveTo(x + 6 + Math.cos(fa) * 14, y - 34 - Math.sin(fa) * 12 - 4, x + 6 + Math.cos(fa) * 24, y - 30 - Math.sin(fa) * 8);
      ctx.stroke();
    }
    disc(ctx, x + 3, y - 31, 2.6, c); disc(ctx, x + 9, y - 30, 2.6, c);
    line(ctx, x - 16, y + 1, x - 4, y - 3, 1.6, c);
  } else { // lookout: railed platform on posts, telescope, steps up the dune
    line(ctx, x - 16, y - 22, x + 16, y - 22, w + 0.6, c);
    line(ctx, x - 16, y - 32, x + 16, y - 32, 1.6, c);
    for (var r = 0; r < 5; r++) line(ctx, x - 16 + r * 8, y - 32, x - 16 + r * 8, y - 22, 1.3, c);
    line(ctx, x - 12, y - 22, x - 14, y, w, c); line(ctx, x + 12, y - 22, x + 14, y, w, c);
    line(ctx, x - 14, y - 8, x + 14, y - 16, 1.4, c);
    line(ctx, x + 2, y - 22, x + 2, y - 30, 2, c);
    line(ctx, x - 4, y - 34, x + 10, y - 38, 3.2, c); // telescope tube
    for (var st = 0; st < 3; st++) line(ctx, x - 26 + st * 5, y - st * 6, x - 16 + st * 5, y - st * 6, 1.8, c);
  }
  if (hot) ring(ctx, x, y - 16, 30, 1.5, 'rgba(125,255,158,0.5)');
}
function landmarks(ctx, hotIdx) {
  for (var i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    landmark(ctx, i, SPOT[i][0], SPOT[i][1], hot);
    textC(ctx, SHORT[i], SPOT[i][0], SPOT[i][1] + 16, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
  }
}
function towel(ctx, x, y, w, h, hot, seed) {
  // a beach towel laid on the sand: striped bands, fringe, a bag at its head
  rr(ctx, x, y, w, h, 3); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.2 : 1.6; ctx.stroke();
  for (var i = 1; i < 4; i++) {
    var tx = x + (w / 4) * i;
    line(ctx, tx, y + 3, tx, y + h - 3, (i + seed) % 2 ? 3 : 1.4, hot ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.4)');
  }
  for (var f = 0; f < 6; f++) line(ctx, x + 4 + f * (w - 8) / 5, y + h, x + 4 + f * (w - 8) / 5, y + h + 4, 1.2, hot ? C_MD : C_DIM);
  rr(ctx, x + w / 2 - 7, y - 9, 14, 9, 2); ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
  arc(ctx, x + w / 2, y - 9, 5, Math.PI, Math.PI * 2, 1.6, hot ? C_HI : C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    seaAndSand(ctx); headland(ctx);
    var idx = page._idx || 0;
    var lamp = lighthouse(ctx, true);
    beam(ctx, lamp[0], lamp[1], SPOT[idx][0], SPOT[idx][1] - 18);
    landmarks(ctx, idx);
    person(ctx, 20, 196, 11, C_MD);
    textC(ctx, NAMES[idx], 196, 24, 'bold 16px sans-serif', C_HI);
    textC(ctx, 'meeting point ' + (idx + 1) + ' of 6 - beam on the landmark', 196, 42, '11px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    seaAndSand(ctx); headland(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var lamp2 = lighthouse(ctx, !!(st && st.point));
    landmarks(ctx, sel);
    // walker standing on the sand at the left of the bay
    person(ctx, 36, 208, 13, C_HI);
    ring(ctx, 36, 208, 12, 1.3, 'rgba(125,255,158,0.45)');
    if (st && st.point && page._bearing !== null && page._bearing !== undefined) {
      // bearing beam from the walker, distance ticks across it
      var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
      var len = Math.max(90, Math.min(300, 90 + page._dist / 4));
      var ex = 36 + Math.cos(ang) * len, ey = 190 + Math.sin(ang) * len * 0.62;
      ex = Math.max(24, Math.min(428, ex)); ey = Math.max(30, Math.min(214, ey));
      beam(ctx, 36, 190, ex, ey);
      var dx = ex - 36, dy = ey - 190, dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / dl, ny = dx / dl;
      var ticks = Math.max(2, Math.min(10, Math.round(page._dist / 50)));
      for (i = 1; i <= ticks; i++) {
        var t = i / (ticks + 0.5), tx = 36 + dx * t, ty = 190 + dy * t, tl = (i % 2) ? 7 : 11;
        line(ctx, tx - nx * tl, ty - ny * tl, tx + nx * tl, ty + ny * tl, 1.8, 'rgba(125,255,158,0.85)');
      }
      disc(ctx, ex, ey, 5, C_HI); ring(ctx, ex, ey, 11, 1.5, 'rgba(125,255,158,0.6)');
      textC(ctx, CARD8[page._bearing] + '  -  ' + page._dist + ' m', 196, 30, 'bold 21px sans-serif', C_HI);
      textC(ctx, 'ticks every ~50 m - walk the beam to ' + st.point.name, 196, 50, '11px sans-serif', C_DIM);
    } else if (st && st.point) {
      beam(ctx, lamp2[0], lamp2[1], SPOT[sel][0], SPOT[sel][1] - 18);
      textC(ctx, 'Registered: ' + st.point.name, 196, 30, 'bold 14px sans-serif', C_HI);
      textC(ctx, 'Measure to lay the bearing beam along the shore', 196, 50, '11px sans-serif', C_DIM);
    } else {
      textC(ctx, 'Not registered yet: ' + NAMES[sel], 196, 30, 'bold 14px sans-serif', C_HI);
      textC(ctx, 'Stand at the landmark and register - no beam before that', 196, 50, '11px sans-serif', C_DIM);
    }
  } else {
    // record: gathered beach towels on the sand, one per arrival logged
    seaAndSand(ctx); headland(ctx);
    lighthouse(ctx, false);
    var recs = recordsOf(page);
    textC(ctx, 'Back at the meeting point: ' + recs.length, 196, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      textC(ctx, 'No towels gathered yet - no arrivals logged', 196, 56, '12px sans-serif', C_DIM);
      towel(ctx, 176, 150, 100, 52, false, 0);
      textC(ctx, 'the empty spot waits on the sand', 226, 222, '11px sans-serif', C_DIM);
    } else {
      var shown = Math.min(recs.length, 8);
      for (i = 0; i < shown; i++) {
        var col = i % 4, row = Math.floor(i / 4);
        var tx2 = 26 + col * 104, ty2 = 84 + row * 72;
        towel(ctx, tx2, ty2, 88, 46, i === shown - 1, i);
        var item = String(recs[recs.length - shown + i].item || '');
        textC(ctx, item.split(' ')[0], tx2 + 44, ty2 + 62, '10px sans-serif', i === shown - 1 ? C_HI : C_DIM);
      }
      if (recs.length > 8) textC(ctx, '+ ' + (recs.length - 8) + ' more towels off the sand', 226, 222, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
