import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; GlobalHook
// (host prefix before every simulator action) is ignored and never recorded;
// ledger is module-level so it is shared across pages.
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

// Market basket seen from above: a woven basket whose six compartments hold
// the twelve items as small drawings; what is in the basket is filled bright,
// what is missing stays outline only (v1.1.0). Mechanism, content, storage
// key unchanged.
var STALLS = ['채소가게', '생선가게', '과일가게', '반찬가게', '잡화가게', '떡집'];
var ITEMS = ['시금치', '대파', '고등어', '오징어', '사과', '배',
             '김치', '멸치볶음', '고무장갑', '수세미', '인절미', '송편'];
var HIGH = ['사과', '수세미', '멸치볶음', '송편'];
function itemIcon(ctx, idx, x, y, s, color, filled) {
  var i;
  ctx.lineWidth = 2;
  if (idx === 0) { // spinach: leaf bunch
    for (i = -2; i <= 2; i++) {
      poly(ctx, [[x, y + s * 0.7], [x + i * s * 0.34, y - s * 0.55], [x + i * s * 0.16, y + s * 0.35]], 1.8, color, filled);
    }
    line(ctx, x - s * 0.2, y + s * 0.85, x + s * 0.2, y + s * 0.85, 2.4, color);
  } else if (idx === 1) { // green onions: long stalks with roots
    for (i = -1; i <= 1; i++) {
      line(ctx, x + i * s * 0.3, y + s * 0.6, x + i * s * 0.42, y - s * 0.8, 2.2, color);
      line(ctx, x + i * s * 0.3, y + s * 0.6, x + i * s * 0.3 - 3, y + s * 0.9, 1.2, color);
      line(ctx, x + i * s * 0.3, y + s * 0.6, x + i * s * 0.3 + 3, y + s * 0.9, 1.2, color);
    }
    line(ctx, x - s * 0.55, y + s * 0.1, x + s * 0.55, y + s * 0.1, 2, color);
  } else if (idx === 2) { // mackerel: striped fish
    poly(ctx, [[x - s * 0.85, y], [x - s * 0.1, y - s * 0.45], [x + s * 0.55, y - s * 0.2],
               [x + s * 0.9, y - s * 0.55], [x + s * 0.8, y], [x + s * 0.9, y + s * 0.55],
               [x + s * 0.55, y + s * 0.2], [x - s * 0.1, y + s * 0.45]], 2, color, true);
    if (filled) fillPoly(ctx, [[x - s * 0.85, y], [x - s * 0.1, y - s * 0.45], [x + s * 0.55, y - s * 0.2], [x + s * 0.55, y + s * 0.2], [x - s * 0.1, y + s * 0.45]], C_FILL2);
    disc(ctx, x - s * 0.55, y - s * 0.1, 2.4, color);
    for (i = 0; i < 3; i++) arc(ctx, x - s * 0.2 + i * s * 0.3, y - s * 0.28, s * 0.2, 0.2, Math.PI - 0.2, 1.4, color);
  } else if (idx === 3) { // squid: mantle and tentacles
    poly(ctx, [[x, y - s * 0.9], [x + s * 0.42, y - s * 0.1], [x + s * 0.3, y + s * 0.25],
               [x - s * 0.3, y + s * 0.25], [x - s * 0.42, y - s * 0.1]], 2, color, true);
    if (filled) fillPoly(ctx, [[x, y - s * 0.9], [x + s * 0.42, y - s * 0.1], [x - s * 0.42, y - s * 0.1]], C_FILL2);
    disc(ctx, x - s * 0.14, y + s * 0.05, 2.2, color); disc(ctx, x + s * 0.14, y + s * 0.05, 2.2, color);
    for (i = -2; i <= 2; i++) {
      ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.beginPath();
      ctx.moveTo(x + i * s * 0.14, y + s * 0.25);
      ctx.quadraticCurveTo(x + i * s * 0.3, y + s * 0.6, x + i * s * 0.2, y + s * 0.92); ctx.stroke();
    }
  } else if (idx === 4) { // apple
    ctx.beginPath(); ctx.arc(x, y + s * 0.12, s * 0.62, 0, Math.PI * 2);
    if (filled) { ctx.fillStyle = C_FILL2; ctx.fill(); }
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x, y - s * 0.45, x + s * 0.12, y - s * 0.85, 2.2, color);
    poly(ctx, [[x + s * 0.12, y - s * 0.8], [x + s * 0.62, y - s * 0.95], [x + s * 0.4, y - s * 0.5]], 1.8, color, true);
  } else if (idx === 5) { // pear
    poly(ctx, [[x, y - s * 0.55], [x + s * 0.4, y - s * 0.1], [x + s * 0.62, y + s * 0.4],
               [x + s * 0.3, y + s * 0.8], [x - s * 0.3, y + s * 0.8], [x - s * 0.62, y + s * 0.4],
               [x - s * 0.4, y - s * 0.1]], 2.2, color, true);
    if (filled) disc(ctx, x, y + s * 0.35, s * 0.4, C_FILL2);
    line(ctx, x, y - s * 0.55, x + s * 0.1, y - s * 0.9, 2.2, color);
    disc(ctx, x - s * 0.2, y + s * 0.3, 1.8, color); disc(ctx, x + s * 0.22, y + s * 0.5, 1.8, color);
  } else if (idx === 6) { // kimchi jar with cabbage leaves
    poly(ctx, [[x - s * 0.45, y - s * 0.25], [x + s * 0.45, y - s * 0.25], [x + s * 0.6, y + s * 0.35],
               [x + s * 0.35, y + s * 0.85], [x - s * 0.35, y + s * 0.85], [x - s * 0.6, y + s * 0.35]], 2.2, color, true);
    if (filled) fillPoly(ctx, [[x - s * 0.45, y - s * 0.25], [x + s * 0.45, y - s * 0.25], [x + s * 0.6, y + s * 0.35], [x - s * 0.6, y + s * 0.35]], C_FILL2);
    line(ctx, x - s * 0.5, y - s * 0.42, x + s * 0.5, y - s * 0.42, 3, color);
    for (i = -1; i <= 1; i++) arc(ctx, x + i * s * 0.3, y - s * 0.55, s * 0.22, Math.PI, Math.PI * 2, 1.8, color);
  } else if (idx === 7) { // stir-fried anchovies: small fish pile
    for (i = 0; i < 3; i++) {
      var fy = y - s * 0.35 + i * s * 0.38, fx = x + (i % 2 ? s * 0.12 : -s * 0.12);
      poly(ctx, [[fx - s * 0.7, fy], [fx + s * 0.3, fy - s * 0.16], [fx + s * 0.75, fy - s * 0.3],
                 [fx + s * 0.62, fy], [fx + s * 0.75, fy + s * 0.3], [fx + s * 0.3, fy + s * 0.16]], 1.8, color, true);
      disc(ctx, fx - s * 0.45, fy, 1.8, color);
    }
  } else if (idx === 8) { // rubber glove
    poly(ctx, [[x - s * 0.35, y + s * 0.9], [x - s * 0.35, y - s * 0.1], [x - s * 0.55, y - s * 0.45],
               [x - s * 0.3, y - s * 0.62], [x - s * 0.18, y - s * 0.3], [x - s * 0.14, y - s * 0.85],
               [x + s * 0.06, y - s * 0.85], [x + s * 0.1, y - s * 0.35], [x + s * 0.16, y - s * 0.8],
               [x + s * 0.36, y - s * 0.78], [x + s * 0.38, y - s * 0.3], [x + s * 0.44, y - s * 0.62],
               [x + s * 0.62, y - s * 0.55], [x + s * 0.5, y + s * 0.9]], 2, color, true);
    if (filled) fillPoly(ctx, [[x - s * 0.35, y + s * 0.9], [x - s * 0.35, y], [x + s * 0.5, y], [x + s * 0.5, y + s * 0.9]], C_FILL2);
    line(ctx, x - s * 0.35, y + s * 0.62, x + s * 0.5, y + s * 0.62, 2, color);
  } else if (idx === 9) { // scrub sponge: porous block
    rr(ctx, x - s * 0.75, y - s * 0.45, s * 1.5, s * 0.95, s * 0.2);
    if (filled) { ctx.fillStyle = C_FILL2; ctx.fill(); }
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
    var holes = [[-0.45, -0.15], [-0.05, -0.25], [0.4, -0.1], [-0.3, 0.22], [0.15, 0.18], [0.52, 0.28]];
    for (i = 0; i < holes.length; i++) ring(ctx, x + holes[i][0] * s, y + holes[i][1] * s, s * 0.11, 1.4, color);
  } else if (idx === 10) { // injeolmi: dusted rice-cake cubes
    var cubes = [[-0.42, 0.18], [0.08, 0.18], [-0.17, -0.32]];
    for (i = 0; i < 3; i++) {
      rr(ctx, x + cubes[i][0] * s, y + cubes[i][1] * s, s * 0.62, s * 0.52, 4);
      if (filled) { ctx.fillStyle = C_FILL2; ctx.fill(); }
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    }
    for (i = 0; i < 8; i++) disc(ctx, x - s * 0.5 + (i * 37 % 100) / 100 * s, y - s * 0.45 + (i * 53 % 100) / 100 * s * 0.9, 1.5, color);
  } else { // songpyeon: half-moon rice cakes
    for (i = 0; i < 2; i++) {
      var sy = y - s * 0.3 + i * s * 0.62, sx = x + (i ? s * 0.18 : -s * 0.18);
      ctx.beginPath();
      ctx.moveTo(sx - s * 0.68, sy);
      ctx.quadraticCurveTo(sx, sy - s * 0.72, sx + s * 0.68, sy);
      ctx.quadraticCurveTo(sx, sy + s * 0.3, sx - s * 0.68, sy);
      ctx.closePath();
      if (filled) { ctx.fillStyle = C_FILL2; ctx.fill(); }
      ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
      for (var k = -2; k <= 2; k++) disc(ctx, sx + k * s * 0.24, sy - s * 0.12 - (2 - Math.abs(k)) * 2, 1.7, color);
    }
  }
}
function basketWeave(ctx, x, y, w, h) {
  var i;
  rr(ctx, x, y, w, h, 26); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 3.4; ctx.stroke();
  rr(ctx, x + 9, y + 9, w - 18, h - 18, 20);
  ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
  // woven lattice clipped by hand to the inner field
  for (i = 1; i < 12; i++) {
    var gx = x + 14 + i * (w - 28) / 12;
    line(ctx, gx, y + 14, gx, y + h - 14, 1, i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)');
  }
  for (i = 1; i < 6; i++) {
    var gy = y + 14 + i * (h - 28) / 6;
    line(ctx, x + 14, gy, x + w - 14, gy, 1, i % 2 ? 'rgba(64,255,94,0.3)' : C_FAINT);
  }
  // handles arcing off both sides
  arc(ctx, x + 4, y + h / 2, 26, Math.PI * 0.55, Math.PI * 1.45, 3, C_MD);
  arc(ctx, x + w - 4, y + h / 2, 26, -Math.PI * 0.45, Math.PI * 0.45, 3, C_MD);
}
function compartments(ctx, x, y, w, h, chk, hotStall) {
  var i, j;
  var cw = (w - 36) / 3, ch = (h - 32) / 2;
  for (i = 0; i < 6; i++) {
    var cx = x + 18 + (i % 3) * cw, cy = y + 16 + Math.floor(i / 3) * ch;
    var hot = i === hotStall;
    if (hot) {
      rr(ctx, cx + 3, cy + 3, cw - 6, ch - 6, 10);
      ctx.fillStyle = 'rgba(10,47,22,0.75)'; ctx.fill();
      ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    }
    textC(ctx, STALLS[i], cx + cw / 2, cy + 17, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
    for (j = 0; j < 2; j++) {
      var idx = i * 2 + j, ix = cx + cw * (j ? 0.72 : 0.28), iy = cy + ch * 0.58;
      var got = !!chk[idx];
      itemIcon(ctx, idx, ix, iy, 17, got ? C_HI : 'rgba(64,255,94,0.5)', got);
      textC(ctx, ITEMS[idx], ix, cy + ch - 5, '10px sans-serif', got ? C_HI : C_DIM);
      if (got) {
        disc(ctx, ix + 17, iy - 17, 7, C_FILL2);
        poly(ctx, [[ix + 13, iy - 17], [ix + 16, iy - 13], [ix + 22, iy - 21]], 2.2, C_HI);
      }
    }
  }
}
function progressArc(ctx, cx, cy, r, done) {
  disc(ctx, cx, cy, r + 3, '#000000');
  ring(ctx, cx, cy, r, 3, C_FAINT);
  if (done > 0) arc(ctx, cx, cy, r, -Math.PI / 2, -Math.PI / 2 + done / 12 * Math.PI * 2, 5, C_HI);
  textC(ctx, done + ' / 12', cx, cy + 6, 'bold 17px sans-serif', C_HI);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var chk = (st && st.checked) || [];
  var done = chk.filter(Boolean).length;
  var i;
  if (kind === 'index') {
    textC(ctx, '위에서 본 장바구니', 226, 24, 'bold 15px sans-serif', C_HI);
    basketWeave(ctx, 46, 34, 340, 172);
    compartments(ctx, 46, 34, 340, 172, chk, -1);
    progressArc(ctx, 420, 62, 24, done);
    textC(ctx, '도움 완료 ' + ((st && st.askDone) || []).length + '건 · 장보기 완료 ' + ((st && st.trips) || 0) + '회', 216, 222, '12px sans-serif', C_MD);
  } else if (kind === 'ask') {
    var hi = page._hi || 0;
    // high shelf across the top, four high items on it, chosen one enlarged
    for (i = 0; i < 3; i++) line(ctx, 238, 52 + i * 34, 444, 52 + i * 34, 3, 'rgba(64,255,94,0.6)');
    line(ctx, 244, 20, 244, 128, 3, 'rgba(64,255,94,0.6)');
    line(ctx, 438, 20, 438, 128, 3, 'rgba(64,255,94,0.6)');
    for (i = 0; i < 5; i++) { // jars and boxes on the lower shelves
      rr(ctx, 258 + i * 38, 62, 24, 24, 4); ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      rr(ctx, 266 + i * 36, 98, 20, 22, 3); ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.stroke();
    }
    var highIdx = [4, 9, 7, 11];
    for (i = 0; i < 4; i++) {
      var hx = 272 + i * 52, hot = i === hi;
      itemIcon(ctx, highIdx[i], hx, hot ? 30 : 34, hot ? 21 : 15, hot ? C_HI : C_DIM, hot);
      if (hot) ring(ctx, hx, 30, 27, 1.6, 'rgba(125,255,158,0.55)');
      textC(ctx, HIGH[i], hx, 142, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    // reaching arm from lower left toward the shelf
    poly(ctx, [[8, 226], [130, 166], [214, 132], [226, 148], [146, 182], [56, 226]], 2.4, C_MD, true);
    fillPoly(ctx, [[8, 226], [130, 166], [146, 182], [56, 226]], C_FILL2);
    ring(ctx, 228, 136, 11, 2.4, C_HI);
    for (i = 0; i < 4; i++) line(ctx, 234 + i * 3, 128 - i * 4, 248 + i * 4, 110 - i * 5, 2.4, C_HI);
    text(ctx, '손이 닿지 않는 높이', 14, 196, '12px sans-serif', C_DIM);
    // big speech bubble with the phrase, wrapped by hand
    var phrase = '';
    try { phrase = page._phrase(); } catch (e) { phrase = (page.data && page.data.card) || ''; }
    rr(ctx, 18, 14, 206, 108, 16); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    poly(ctx, [[196, 108], [222, 126], [178, 122]], 2.2, C_HI, true);
    var chars = String(phrase).split(''), lines = [], cur = '';
    for (i = 0; i < chars.length; i++) {
      cur += chars[i];
      if (textW(cur, 15) > 182 && chars[i] !== ' ') { lines.push(cur); cur = ''; }
    }
    if (cur) lines.push(cur);
    for (i = 0; i < Math.min(lines.length, 4); i++) {
      text(ctx, lines[i], 30, 44 + i * 23, 'bold 15px sans-serif', C_HI);
    }
    textC(ctx, String((page.data && page.data.where) || ''), 341, 166, '13px sans-serif', C_MD);
    var asked = ((st && st.askDone) || []).indexOf(HIGH[hi]) >= 0;
    if (asked) {
      ring(ctx, 396, 186, 26, 2.6, C_HI);
      textC(ctx, '완료', 396, 192, 'bold 15px sans-serif', C_HI);
    } else {
      textC(ctx, '문장 ' + ((page._ph || 0) + 1) + ' / 4', 396, 192, '13px sans-serif', C_DIM);
    }
    textC(ctx, '고개를 끄덕이면 완료로 기록', 226, 222, '12px sans-serif', C_MD);
  } else {
    var stall = page._stall || 0;
    basketWeave(ctx, 30, 30, 318, 184);
    compartments(ctx, 30, 30, 318, 184, chk, stall);
    // checkout lock on the right: shut while anything is missing
    var full = done >= 12;
    rr(ctx, 382, 96, 56, 48, 8); ctx.fillStyle = full ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = full ? C_HI : C_MD; ctx.lineWidth = 2.6; ctx.stroke();
    if (full) arc(ctx, 410, 96, 17, Math.PI * 1.05, Math.PI * 1.95, 4, C_HI);
    else arc(ctx, 410, 96, 17, Math.PI, Math.PI * 2, 4, C_MD);
    disc(ctx, 410, 116, 6, full ? C_HI : C_MD);
    line(ctx, 410, 120, 410, 134, 4, full ? C_HI : C_MD);
    textC(ctx, full ? '계산 가능' : '빠진 물건 ' + (12 - done) + '개', 410, 168, 'bold 13px sans-serif', full ? C_HI : C_MD);
    progressArc(ctx, 410, 52, 26, done);
    textC(ctx, '지금 가게', 410, 196, '11px sans-serif', C_DIM);
    textC(ctx, STALLS[stall], 410, 216, 'bold 15px sans-serif', C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
