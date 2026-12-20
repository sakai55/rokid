import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix before every action key and is
// explicitly ignored, never booked, never executed. Otherwise keydown records,
// paired keyup always swallowed however long held, orphan keyup (Simulator
// swipe) executes; auto-repeat keydown does not re-execute. Module-level, so
// the ledger is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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
  try { var st = page._rawLoad(); return (st && st.records) || []; } catch (e) { return []; }
}

// Busan coastline (v1.1.0): the Gwangan suspension bridge crosses the bay and
// the coast arcs under it; the twenty trip tools are nodes on the bridge cables
// and along the shore, the lighthouse beam sweeps to the chosen node, and a
// node stays lit once that tool has a use record. Each tool page draws its own
// totem (train, bus, beach umbrella, hillside houses, fish, bowl, coins,
// weather clothes, hotel, camera, gallery hall, tower, park, temple, coastal road,
// souvenirs, lost bag, emergency phone, greeting, meeting coast).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['지하철 노선', '버스 노선', '해운대 해수욕장', '감천문화마을', '자갈치시장', '음식 주문 문구', '환전 계산', '날씨 복장', '숙박 체크', '사진 명소', '박물관', '부산타워', '용두산공원', '범어사', '영도 드라이브', '기념품 목록', '분실물 체크', '긴급 전화', '한국어 인사', '집합 장소 안내'];
var TOTALS = { t01: 6, t02: 5, t03: 6, t04: 6, t05: 8, t06: 6, t08: 4, t09: 5, t10: 6, t11: 5, t12: 4, t13: 5, t14: 4, t15: 5, t16: 8, t17: 6, t18: 5, t19: 6 };
function countsByKind(page) {
  var recs = recordsOf(page), c = {}, i;
  for (i = 0; i < recs.length; i++) c[recs[i].kind] = (c[recs[i].kind] || 0) + 1;
  return c;
}
function deckY(x) { return 138 - Math.sin(Math.PI * (x - 24) / 404) * 24; }
function coastY(x) { return 202 - Math.sin(Math.PI * (x - 16) / 420) * 20; }
function nodePos(i) {
  if (i < 10) { var x1 = 42 + i * 41; return [x1, deckY(x1) - 14]; }
  var x2 = 42 + (i - 10) * 41; return [x2, coastY(x2) - 6];
}
function lighthouse(ctx, x, y) {
  poly(ctx, [[x - 9, y], [x - 5, y - 42], [x + 5, y - 42], [x + 9, y]], 2.2, C_MD, true);
  line(ctx, x - 7, y - 14, x + 7, y - 14, 1.6, C_DIM);
  line(ctx, x - 6, y - 28, x + 6, y - 28, 1.6, C_DIM);
  rr(ctx, x - 7, y - 54, 14, 12, 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
  disc(ctx, x, y - 48, 3.4, C_HI);
  poly(ctx, [[x - 9, y - 54], [x, y - 64], [x + 9, y - 54]], 2, C_MD);
}
function coastScene(ctx, page, hotIdx) {
  var i, counts = countsByKind(page);
  // sea
  wave(ctx, 218, 0, 452, 'rgba(64,255,94,0.30)', 1.6, 4);
  wave(ctx, 160, 250, 452, 'rgba(64,255,94,0.20)', 1.4, 3);
  // coast arc with beach hatching
  ctx.strokeStyle = 'rgba(64,255,94,0.65)'; ctx.lineWidth = 2.4; ctx.beginPath();
  for (i = 0; i <= 24; i++) { var cx = 16 + i * 17.5; if (i === 0) ctx.moveTo(cx, coastY(cx)); else ctx.lineTo(cx, coastY(cx)); }
  ctx.stroke();
  for (i = 0; i < 14; i++) { var hx = 30 + i * 31; line(ctx, hx, coastY(hx) + 3, hx - 7, coastY(hx) + 13, 1.2, C_FAINT); }
  // suspension bridge: deck, two towers, main cables, hangers
  ctx.strokeStyle = C_MD; ctx.lineWidth = 3; ctx.beginPath();
  for (i = 0; i <= 24; i++) { var dx = 24 + i * 16.8; if (i === 0) ctx.moveTo(dx, deckY(dx)); else ctx.lineTo(dx, deckY(dx)); }
  ctx.stroke();
  var towers = [150, 306];
  for (i = 0; i < 2; i++) {
    var tx = towers[i];
    line(ctx, tx - 7, deckY(tx) + 26, tx - 7, 44, 3, C_MD);
    line(ctx, tx + 7, deckY(tx) + 26, tx + 7, 44, 3, C_MD);
    line(ctx, tx - 7, 62, tx + 7, 62, 2, C_DIM);
    line(ctx, tx - 7, 92, tx + 7, 92, 2, C_DIM);
    disc(ctx, tx, 40, 3, C_HI);
  }
  ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(24, deckY(24)); ctx.quadraticCurveTo(84, 96, 150, 44);
  ctx.quadraticCurveTo(228, 104, 306, 44); ctx.quadraticCurveTo(372, 96, 428, deckY(428)); ctx.stroke();
  for (i = 0; i < 13; i++) {
    var hx2 = 48 + i * 30;
    var top = hx2 < 150 ? 44 + (150 - hx2) * 0.62 : (hx2 > 306 ? 44 + (hx2 - 306) * 0.62 : 44 + Math.sin(Math.PI * (hx2 - 150) / 156) * 46);
    line(ctx, hx2, top, hx2, deckY(hx2), 1.1, 'rgba(64,255,94,0.40)');
  }
  lighthouse(ctx, 30, 196);
  // twenty tool nodes
  for (i = 0; i < 20; i++) {
    var p = nodePos(i), kind = 't' + (i + 1 < 10 ? '0' : '') + (i + 1);
    var used = (counts[kind] || 0) > 0, hot = i === hotIdx;
    if (hot) { ring(ctx, p[0], p[1], 13, 2, 'rgba(125,255,158,0.8)'); disc(ctx, p[0], p[1], 6, C_HI); }
    else if (used) disc(ctx, p[0], p[1], 5, C_MD);
    else ring(ctx, p[0], p[1], 5, 1.6, C_DIM);
  }
  return counts;
}
function bigText(ctx, page, y) {
  var s = String((page.data && page.data.big) || '');
  var size = textW(s, 18) > 420 ? 14 : 18;
  textC(ctx, s, 226, y || 26, 'bold ' + size + 'px sans-serif', C_HI);
}
function progress(ctx, page, kind) {
  var total = TOTALS[kind] || 0; if (!total) return;
  var done = [], i;
  for (i = 0; i < total; i++) {
    done[i] = !!((page._marks && page._marks[i]) || (page._spoken && page._spoken[i]) ||
      (page._done && page._done[i]) || (page._noted && page._noted[i]) ||
      (kind === 't08' && page._picked === i));
  }
  var gap = Math.min(44, 360 / total), x0 = 226 - gap * (total - 1) / 2;
  for (i = 0; i < total; i++) {
    var x = x0 + i * gap;
    if (i > 0) line(ctx, x - gap + 9, 208, x - 9, 208, 1.4, C_FAINT);
    if (done[i]) { disc(ctx, x, 208, 7, C_MD); poly(ctx, [[x - 3.4, 208], [x - 1, 211], [x + 3.6, 204.6]], 1.8, '#000000'); }
    else ring(ctx, x, 208, 7, 1.8, i === (page._idx || 0) ? C_HI : C_DIM);
    if (i === (page._idx || 0)) ring(ctx, x, 208, 11, 1.4, 'rgba(125,255,158,0.6)');
  }
}
function fish(ctx, x, y, s, color) {
  ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.45, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
  poly(ctx, [[x + s, y], [x + s * 1.55, y - s * 0.5], [x + s * 1.55, y + s * 0.5]], 2.2, color, true);
  disc(ctx, x - s * 0.55, y - s * 0.12, 2.4, color);
  arc(ctx, x - s * 0.25, y, s * 0.42, -1.1, 1.1, 1.6, color);
}
function house(ctx, x, y, w, h, hot) {
  var c = hot ? C_HI : C_MD;
  rr(ctx, x, y - h, w, h, 2); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.7; ctx.stroke();
  poly(ctx, [[x - 3, y - h], [x + w / 2, y - h - 11], [x + w + 3, y - h]], 2, c);
  rr(ctx, x + w * 0.32, y - h * 0.62, w * 0.36, h * 0.34, 1.5);
  ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke();
}
function totem(ctx, page, kind) {
  var i, idx = page._idx || 0;
  if (kind === 't01') { // subway train front over route line
    line(ctx, 40, 176, 412, 176, 2, C_DIM);
    for (i = 0; i < 6; i++) { var sx = 62 + i * 66; ring(ctx, sx, 176, i === idx ? 9 : 6, 2, i === idx ? C_HI : C_MD); if (page._marks && page._marks[i]) disc(ctx, sx, 176, 3.4, C_MD); }
    rr(ctx, 156, 52, 140, 104, 20); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    rr(ctx, 172, 68, 108, 42, 8); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, 226, 68, 226, 110, 1.6, C_DIM);
    disc(ctx, 186, 132, 8, C_HI); disc(ctx, 266, 132, 8, C_HI);
    line(ctx, 196, 156, 256, 156, 3, C_MD);
    poly(ctx, [[186, 156], [168, 176]], 2.4, C_DIM); poly(ctx, [[266, 156], [284, 176]], 2.4, C_DIM);
  } else if (kind === 't02') { // bus side on road with stops
    line(ctx, 30, 178, 422, 178, 2.4, C_DIM);
    for (i = 0; i < 10; i++) line(ctx, 44 + i * 40, 186, 64 + i * 40, 186, 2, C_FAINT);
    rr(ctx, 96, 66, 260, 88, 16); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 4; i++) { rr(ctx, 116 + i * 56, 82, 42, 34, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    line(ctx, 96, 128, 356, 128, 1.6, C_DIM);
    ring(ctx, 150, 158, 17, 3, C_MD); ring(ctx, 302, 158, 17, 3, C_MD);
    disc(ctx, 150, 158, 5, C_HI); disc(ctx, 302, 158, 5, C_HI);
    for (i = 0; i < 5; i++) { var bx = 76 + i * 76; line(ctx, bx, 178, bx, 150, 1.6, i === idx ? C_HI : C_DIM); disc(ctx, bx, 146, i === idx ? 6 : 4, i === idx ? C_HI : C_MD); }
  } else if (kind === 't03') { // beach umbrella, sun, waves
    disc(ctx, 384, 58, 17, C_HI);
    for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; line(ctx, 384 + Math.cos(a) * 23, 58 + Math.sin(a) * 23, 384 + Math.cos(a) * 31, 58 + Math.sin(a) * 31, 2, C_MD); }
    ctx.beginPath(); ctx.arc(200, 118, 104, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = -2; i <= 2; i++) poly(ctx, [[200, 118], [200 + i * 42, 118 - Math.sqrt(Math.max(0, 104 * 104 - i * i * 42 * 42)) * 0.98]], 1.6, C_DIM);
    line(ctx, 200, 118, 214, 182, 3.4, C_MD);
    poly(ctx, [[118, 186], [300, 186], [282, 172], [136, 172]], 2, C_MD, true);
    wave(ctx, 150, 320, 452, 'rgba(64,255,94,0.5)', 2, 5);
    wave(ctx, 172, 330, 452, 'rgba(64,255,94,0.35)', 2, 5);
    wave(ctx, 196, 0, 120, 'rgba(64,255,94,0.35)', 2, 5);
  } else if (kind === 't04') { // Gamcheon hillside houses and stairs
    poly(ctx, [[0, 196], [150, 120], [300, 84], [452, 60], [452, 196]], 2, C_FAINT);
    var hs = [[36, 196, 52, 44], [96, 178, 46, 58], [150, 162, 56, 40], [214, 146, 48, 62], [270, 130, 54, 44], [332, 114, 48, 58], [388, 100, 52, 42]];
    for (i = 0; i < hs.length; i++) house(ctx, hs[i][0], hs[i][1], hs[i][2], hs[i][3], i === idx);
    for (i = 0; i < 7; i++) line(ctx, 52 + i * 54, 196 - i * 13, 82 + i * 54, 196 - i * 13, 2.4, C_DIM);
  } else if (kind === 't05') { // fish market tank and scale
    rr(ctx, 66, 74, 250, 104, 8); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    wave(ctx, 96, 74, 308, 'rgba(64,255,94,0.55)', 2, 4);
    fish(ctx, 140, 128, 34, C_MD); fish(ctx, 238, 150, 26, C_DIM); fish(ctx, 252, 112, 20, C_HI);
    for (i = 0; i < 9; i++) disc(ctx, 92 + i * 24, 164 - (i % 3) * 9, 2.2, C_DIM);
    line(ctx, 372, 178, 372, 92, 3, C_MD); line(ctx, 336, 92, 408, 92, 3, C_MD);
    poly(ctx, [[352, 92], [336, 122], [368, 122]], 1.8, C_DIM, true);
    poly(ctx, [[392, 92], [376, 122], [408, 122]], 1.8, C_DIM, true);
    fish(ctx, 348, 114, 11, C_HI);
    line(ctx, 344, 178, 400, 178, 3, C_MD);
  } else if (kind === 't06') { // food bowl, chopsticks, speech bubble
    rr(ctx, 238, 48, 178, 56, 16); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    poly(ctx, [[262, 104], [248, 128], [292, 104]], 2.2, C_HI);
    for (i = 0; i < 3; i++) disc(ctx, 286 + i * 40, 76, 5, C_MD);
    ctx.beginPath(); ctx.arc(150, 122, 78, 0.12 * Math.PI, 0.88 * Math.PI); ctx.closePath();
    ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(150, 122, 78, 15, 0, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 5; i++) arc(ctx, 104 + i * 23, 120, 11, Math.PI, 0, 1.8, C_DIM);
    line(ctx, 196, 62, 150, 116, 3, C_MD); line(ctx, 222, 74, 162, 120, 3, C_MD);
    steam(ctx, 116, 104, 34, C_DIM, 2); steam(ctx, 152, 100, 40, C_DIM, 2);
    line(ctx, 116, 192, 184, 192, 3, C_MD);
  } else if (kind === 't07') { // coin stacks and exchange arrows
    var amt = page._amt || 0, rate = page._rate || 0;
    function stack(x, n, label, val) {
      for (var k = 0; k < n; k++) { ctx.beginPath(); ctx.ellipse(x, 176 - k * 13, 34, 10, 0, 0, Math.PI * 2); ctx.fillStyle = k === n - 1 ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke(); }
      textC(ctx, label, x, 200, '12px sans-serif', C_DIM);
      textC(ctx, String(val), x, 176 - n * 13 - 8, 'bold 17px sans-serif', C_HI);
    }
    stack(104, Math.max(1, Math.min(7, Math.round(amt / 20))), '외화 금액', amt);
    stack(348, Math.max(1, Math.min(7, Math.round(rate / 260))), '환율', rate + '원');
    arc(ctx, 226, 108, 42, -0.4, 2.4, 3, C_HI);
    poly(ctx, [[268, 92], [252, 88], [260, 104]], 2.6, C_HI);
    arc(ctx, 226, 108, 42, Math.PI - 0.4, Math.PI + 2.4, 3, C_MD);
    poly(ctx, [[184, 124], [200, 128], [192, 112]], 2.6, C_MD);
    textC(ctx, 'x', 226, 116, 'bold 20px sans-serif', C_HI);
  } else if (kind === 't08') { // four weather clothes
    var labels8 = ['맑음', '비', '바람', '추움'];
    for (i = 0; i < 4; i++) {
      var x = 72 + i * 104, hot = i === idx;
      if (hot) { rr(ctx, x - 44, 52, 88, 124, 14); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke(); }
      var c = hot ? C_HI : C_MD;
      if (i === 0) { disc(ctx, x, 92, 17, c); for (var k = 0; k < 8; k++) { var a2 = k / 8 * Math.PI * 2; line(ctx, x + Math.cos(a2) * 23, 92 + Math.sin(a2) * 23, x + Math.cos(a2) * 30, 92 + Math.sin(a2) * 30, 2.2, c); } poly(ctx, [[x - 20, 146], [x - 8, 132], [x + 8, 132], [x + 20, 146], [x + 12, 150], [x + 12, 166], [x - 12, 166], [x - 12, 150]], 2.2, c, true); }
      if (i === 1) { arc(ctx, x, 104, 26, Math.PI, 0, 3, c); line(ctx, x - 26, 104, x + 26, 104, 2.4, c); line(ctx, x, 104, x, 140, 2.6, c); arc(ctx, x + 8, 140, 8, 0, Math.PI, 2.4, c); for (var r2 = 0; r2 < 4; r2++) line(ctx, x - 30 + r2 * 18, 152, x - 36 + r2 * 18, 168, 2, C_DIM); }
      if (i === 2) { wave(ctx, 84, x - 32, x + 34, c, 2.6, 7); wave(ctx, 104, x - 26, x + 38, c, 2.6, 7); poly(ctx, [[x - 18, 150], [x - 6, 128], [x + 10, 128], [x + 22, 150], [x + 14, 168], [x - 10, 168]], 2.2, c, true); }
      if (i === 3) { for (var s2 = 0; s2 < 3; s2++) { var a3 = s2 * Math.PI / 3; line(ctx, x - Math.cos(a3) * 24, 92 - Math.sin(a3) * 24, x + Math.cos(a3) * 24, 92 + Math.sin(a3) * 24, 2.4, c); } poly(ctx, [[x - 20, 140], [x + 20, 140], [x + 16, 170], [x - 16, 170]], 2.4, c, true); line(ctx, x - 18, 154, x + 18, 154, 2, C_DIM); }
      textC(ctx, labels8[i], x, 192, (hot ? 'bold ' : '') + '13px sans-serif', hot ? C_HI : C_DIM);
      if (page._picked === i) { disc(ctx, x + 32, 62, 9, C_MD); poly(ctx, [[x + 28, 62], [x + 31, 65], [x + 37, 58]], 2, '#000000'); }
    }
  } else if (kind === 't09') { // hotel building and key
    rr(ctx, 130, 46, 170, 142, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 12; i++) { var wx2 = 150 + (i % 4) * 38, wy = 64 + Math.floor(i / 4) * 34; rr(ctx, wx2, wy, 24, 20, 3); ctx.fillStyle = i % 3 === idx % 3 ? 'rgba(125,255,158,0.4)' : C_FILL2; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke(); }
    rr(ctx, 196, 152, 38, 36, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    ring(ctx, 352, 92, 24, 4, C_HI); line(ctx, 368, 108, 404, 144, 5, C_HI);
    line(ctx, 392, 132, 406, 120, 4, C_MD); line(ctx, 402, 142, 416, 130, 4, C_MD);
    textC(ctx, '숙박', 215, 40, '13px sans-serif', C_DIM);
  } else if (kind === 't10') { // camera frame over landmarks
    poly(ctx, [[40, 188], [120, 104], [190, 150], [262, 84], [340, 140], [412, 188]], 2.4, C_MD);
    lighthouse(ctx, 356, 188);
    disc(ctx, 84, 64, 15, C_HI);
    wave(ctx, 196, 0, 452, 'rgba(64,255,94,0.4)', 2, 4);
    var corners = [[58, 52, 1, 1], [394, 52, -1, 1], [58, 188, 1, -1], [394, 188, -1, -1]];
    for (i = 0; i < 4; i++) { var cc = corners[i]; poly(ctx, [[cc[0] + cc[2] * 34, cc[1]], [cc[0], cc[1]], [cc[0], cc[1] + cc[3] * 34]], 3.4, C_HI); }
    ring(ctx, 226, 118, 30, 2, 'rgba(125,255,158,0.7)');
    disc(ctx, 226, 118, 3.4, C_HI);
  } else if (kind === 't11') { // gallery hall pediment and columns
    poly(ctx, [[76, 78], [226, 34], [376, 78]], 3, C_HI, true);
    disc(ctx, 226, 62, 9, C_MD);
    line(ctx, 76, 88, 376, 88, 3, C_MD);
    for (i = 0; i < 5; i++) { var cx2 = 104 + i * 61; line(ctx, cx2 - 9, 98, cx2 - 9, 168, 3, i === idx ? C_HI : C_MD); line(ctx, cx2 + 9, 98, cx2 + 9, 168, 3, i === idx ? C_HI : C_MD); line(ctx, cx2 - 13, 98, cx2 + 13, 98, 2.4, C_DIM); line(ctx, cx2 - 13, 168, cx2 + 13, 168, 2.4, C_DIM); }
    line(ctx, 64, 180, 388, 180, 3.4, C_MD); line(ctx, 48, 192, 404, 192, 3, C_DIM);
  } else if (kind === 't12') { // Busan tower with four steps
    poly(ctx, [[196, 196], [216, 92], [236, 92], [256, 196]], 2.6, C_MD, true);
    ctx.beginPath(); ctx.ellipse(226, 76, 44, 20, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.8; ctx.stroke();
    for (i = 0; i < 6; i++) line(ctx, 192 + i * 14, 64, 192 + i * 14, 88, 1.6, C_DIM);
    line(ctx, 226, 56, 226, 34, 2.6, C_MD); disc(ctx, 226, 30, 4, C_HI);
    for (i = 0; i < 4; i++) { var sy = 182 - i * 24, sx2 = 282 + i * 8; line(ctx, sx2, sy, sx2 + 54, sy, 3, i === idx ? C_HI : C_DIM); if (page._done && page._done[i]) disc(ctx, sx2 + 62, sy, 5, C_MD); else ring(ctx, sx2 + 62, sy, 5, 1.8, i === idx ? C_HI : C_DIM); }
    person(ctx, 140, 196, 15, C_MD);
    wave(ctx, 204, 0, 180, 'rgba(64,255,94,0.35)', 1.8, 4);
  } else if (kind === 't13') { // park tree, path, bench
    line(ctx, 150, 190, 150, 118, 6, C_MD);
    ring(ctx, 150, 84, 42, 2.6, C_HI); ring(ctx, 112, 104, 28, 2.2, C_MD); ring(ctx, 190, 104, 28, 2.2, C_MD);
    for (i = 0; i < 10; i++) disc(ctx, 118 + (i * 37) % 70, 58 + (i * 23) % 62, 3, i % 2 ? C_MD : C_DIM);
    poly(ctx, [[210, 196], [286, 140], [330, 140], [380, 196]], 2, C_DIM, true);
    line(ctx, 292, 196, 318, 142, 1.6, C_FAINT);
    line(ctx, 356, 168, 424, 168, 4, C_MD); line(ctx, 356, 152, 424, 152, 3, C_DIM);
    line(ctx, 364, 168, 364, 188, 3, C_MD); line(ctx, 416, 168, 416, 188, 3, C_MD);
    disc(ctx, 404, 66, 14, C_HI);
    for (i = 0; i < 5; i++) { var fx = 56 + i * 22; line(ctx, fx, 196, fx, 182, 1.8, C_MD); disc(ctx, fx, 178, 4.4, i === idx ? C_HI : C_MD); }
  } else if (kind === 't14') { // temple roof and lanterns
    poly(ctx, [[66, 92], [130, 58], [322, 58], [386, 92], [340, 92], [226, 72], [112, 92]], 3, C_HI, true);
    line(ctx, 104, 104, 348, 104, 3, C_MD);
    for (i = 0; i < 4; i++) { var px = 124 + i * 68; line(ctx, px, 104, px, 176, 4, i === idx ? C_HI : C_MD); }
    rr(ctx, 196, 122, 60, 54, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, 84, 188, 368, 188, 3.4, C_MD); line(ctx, 64, 198, 388, 198, 3, C_DIM);
    for (i = 0; i < 4; i++) { var lx = 96 + i * 86; line(ctx, lx, 92, lx, 112, 1.8, C_DIM); ctx.beginPath(); ctx.ellipse(lx, 126, 13, 16, 0, 0, Math.PI * 2); ctx.fillStyle = (page._done && page._done[i]) ? 'rgba(125,255,158,0.45)' : C_FILL; ctx.fill(); ctx.strokeStyle = i === idx ? C_HI : C_MD; ctx.lineWidth = 2.2; ctx.stroke(); }
  } else if (kind === 't15') { // coastal drive curve and car
    wave(ctx, 66, 240, 452, 'rgba(64,255,94,0.4)', 2, 5);
    wave(ctx, 92, 280, 452, 'rgba(64,255,94,0.3)', 2, 5);
    ctx.strokeStyle = C_MD; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, 196); ctx.bezierCurveTo(150, 196, 170, 92, 300, 96); ctx.bezierCurveTo(380, 98, 400, 140, 438, 138); ctx.stroke();
    for (i = 0; i < 12; i++) { var t0 = i / 12, t1 = t0 + 0.04;
      function roadPt(t) { var u = 1 - t; return [u*u*u*30 + 3*u*u*t*150 + 3*u*t*t*170 + t*t*t*300, u*u*u*196 + 3*u*u*t*196 + 3*u*t*t*92 + t*t*t*96]; }
      var pa = roadPt(t0), pb = roadPt(t1); line(ctx, pa[0], pa[1], pb[0], pb[1], 2.4, '#000000'); }
    var carAt = [[70, 190], [150, 158], [196, 108], [300, 92], [398, 132]][Math.min(idx, 4)];
    rr(ctx, carAt[0] - 30, carAt[1] - 18, 60, 22, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    poly(ctx, [[carAt[0] - 18, carAt[1] - 18], [carAt[0] - 8, carAt[1] - 32], [carAt[0] + 14, carAt[1] - 32], [carAt[0] + 24, carAt[1] - 18]], 2.4, C_HI, true);
    disc(ctx, carAt[0] - 17, carAt[1] + 5, 7, C_MD); disc(ctx, carAt[0] + 18, carAt[1] + 5, 7, C_MD);
    lighthouse(ctx, 62, 120);
  } else if (kind === 't16') { // souvenir shelf: boxes, postcard, keyring, cup
    line(ctx, 44, 178, 408, 178, 3.4, C_MD);
    for (i = 0; i < 4; i++) { var gx = 66 + i * 88, hot2 = i * 2 === idx || i * 2 + 1 === idx;
      rr(ctx, gx, 118, 56, 60, 4); ctx.fillStyle = hot2 ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = hot2 ? C_HI : C_MD; ctx.lineWidth = 2.4; ctx.stroke();
      line(ctx, gx + 28, 118, gx + 28, 178, 2, C_DIM); line(ctx, gx, 140, gx + 56, 140, 2, C_DIM);
      ring(ctx, gx + 18, 108, 9, 2.2, C_MD); ring(ctx, gx + 38, 108, 9, 2.2, C_MD); }
    rr(ctx, 96, 52, 74, 48, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, [[104, 92], [128, 66], [148, 84], [162, 92]], 1.8, C_DIM); disc(ctx, 154, 62, 6, C_HI);
    ring(ctx, 238, 66, 15, 3, C_HI); poly(ctx, [[248, 78], [262, 100], [244, 100]], 2.2, C_MD, true);
    ctx.beginPath(); ctx.arc(338, 84, 26, 0, Math.PI); ctx.closePath(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    arc(ctx, 366, 84, 11, -1.2, 1.2, 2.2, C_MD); steam(ctx, 330, 52, 22, C_DIM, 2);
  } else if (kind === 't17') { // lost-and-found bag with wallet, phone, passport
    poly(ctx, [[150, 92], [302, 92], [322, 190], [130, 190]], 3, C_HI, true);
    arc(ctx, 226, 92, 44, Math.PI, 0, 3, C_MD);
    line(ctx, 142, 132, 310, 132, 2, C_DIM);
    rr(ctx, 168, 142, 52, 34, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); disc(ctx, 208, 159, 4, C_HI);
    rr(ctx, 238, 140, 26, 42, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); line(ctx, 244, 150, 258, 150, 2, C_DIM);
    rr(ctx, 330, 84, 56, 76, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    ring(ctx, 358, 114, 15, 2.2, C_HI); line(ctx, 340, 142, 376, 142, 2, C_DIM);
    ring(ctx, 92, 108, 17, 3.4, C_MD); line(ctx, 104, 120, 132, 148, 4, C_MD);
    line(ctx, 122, 138, 136, 128, 3.4, C_DIM);
  } else if (kind === 't18') { // emergency phone handset
    ctx.beginPath(); ctx.arc(226, 128, 74, Math.PI * 0.78, Math.PI * 1.72); ctx.strokeStyle = C_HI; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
    rr(ctx, 140, 62, 40, 58, 12); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    rr(ctx, 272, 62, 40, 58, 12); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 3; i++) arc(ctx, 226, 150, 26 + i * 18, -0.7, 0.7, 2.4, i === 1 ? C_HI : C_DIM);
    disc(ctx, 226, 150, 5, C_HI);
  } else if (kind === 't19') { // greeting: bowing person and speech bubbles
    person(ctx, 140, 188, 30, C_MD);
    poly(ctx, [[140, 128], [196, 106]], 5, C_HI);
    ring(ctx, 212, 100, 13, 3, C_HI);
    rr(ctx, 246, 52, 168, 52, 16); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    poly(ctx, [[262, 104], [240, 126], [292, 104]], 2.2, C_HI);
    for (i = 0; i < 3; i++) disc(ctx, 292 + i * 40, 78, 5, C_MD);
    rr(ctx, 268, 128, 128, 40, 14); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2; ctx.stroke();
    for (i = 0; i < 3; i++) disc(ctx, 302 + i * 32, 148, 4, C_DIM);
    wave(ctx, 202, 40, 240, 'rgba(64,255,94,0.35)', 2, 4);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') {
    var idx = page._idx || 0;
    var counts = coastScene(ctx, page, idx);
    var p = nodePos(idx);
    beam(ctx, 30, 148, p[0], p[1]);
    textC(ctx, NAMES[idx], 226, 30, 'bold 19px sans-serif', C_HI);
    var c = counts['t' + (idx + 1 < 10 ? '0' : '') + (idx + 1)] || 0;
    textC(ctx, '이 도구 사용 ' + c + '건', 226, 52, '12px sans-serif', C_DIM);
  } else if (kind === 't20') {
    var counts2 = coastScene(ctx, page, -1);
    var usedKinds = 0, i;
    for (i = 1; i <= 20; i++) if ((counts2['t' + (i < 10 ? '0' : '') + i] || 0) > 0) usedKinds++;
    var st = null; try { st = page._rawLoad(); } catch (e) {}
    textC(ctx, '해안 도구 ' + usedKinds + ' / 20 사용', 226, 30, 'bold 16px sans-serif', C_HI);
    var cards = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
    var ci = cards.indexOf(page._card || '');
    if (ci >= 0) {
      var ang = ci * Math.PI / 4 - Math.PI / 2;
      var ex = 30 + Math.cos(ang) * 330, ey = 148 + Math.sin(ang) * 92;
      beam(ctx, 30, 148, Math.max(50, Math.min(430, ex)), Math.max(44, Math.min(214, ey)));
      disc(ctx, Math.max(50, Math.min(430, ex)), Math.max(44, Math.min(214, ey)), 6, C_HI);
      textC(ctx, page._card + ' · 약 ' + page._dist + '미터', 226, 52, 'bold 15px sans-serif', C_MD);
    } else {
      textC(ctx, st && st.spot ? '등록됨 · 길 안내로 방향 확인' : '미등록 · 장소 등록부터', 226, 52, '13px sans-serif', C_MD);
      if (st && st.spot) disc(ctx, 30, 148, 6, C_HI);
    }
  } else {
    totem(ctx, page, kind);
    bigText(ctx, page, 26);
    progress(ctx, page, kind);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
