import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix, explicitly ignored and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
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
  try { var st = page._load(); return (st && st.records) || []; } catch (e) { return []; }
}


// Seoul alley of hanok roofs seen from above (v1.1.0): tiled roofs crowd
// a winding alley, the twenty tools are shop signboards along it, and the
// chosen sign lights up. Each tool page draws its own shop vignette.
// Mechanism, content, storage key and error codes unchanged from v1.0.0.
var TOOLS = ['지하철 환승', '버스 번호', '시장 장보기', '약국', '날씨 옷차림', '편의점', '카페 주문', '환전 계산', '관광지', '박물관', '공원 산책', '한강 피크닉', '도서관', '우체국', '은행 자동화기기', '휴대폰 충전', '우산', '분실물', '긴급 전화', '한국어 인사'];
var KINDS = ['check', 'quiz', 'check', 'phrase', 'quiz', 'check', 'phrase', 'quiz', 'check', 'check', 'count', 'check', 'check', 'check', 'check', 'check', 'check', 'check', 'phrase', 'phrase'];
function roof(ctx, x, y, w, h, hot) {
  var c = hot ? C_HI : 'rgba(64,255,94,0.4)', i;
  fillPoly(ctx, [[x + 7, y], [x + w - 7, y], [x + w, y + h], [x, y + h]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[x + 7, y], [x + w - 7, y], [x + w, y + h], [x, y + h]], hot ? 2.2 : 1.4, c, true);
  line(ctx, x + 3, y + h * 0.26, x + w - 3, y + h * 0.26, 1.1, C_FAINT);
  line(ctx, x + 1, y + h * 0.76, x + w - 1, y + h * 0.76, 1.1, C_FAINT);
  line(ctx, x + 4, y + h / 2, x + w - 4, y + h / 2, 2.2, c); // ridge
  for (i = 1; i < 6; i++) {
    var tx = x + w * i / 6;
    line(ctx, tx, y + 2, tx - 2, y + h / 2 - 2, 1.1, C_FAINT);
    line(ctx, tx - 2, y + h / 2 + 2, tx - 4, y + h - 2, 1.1, C_FAINT);
  }
  arc(ctx, x + 3, y + h - 2, 7, Math.PI * 0.4, Math.PI, 1.8, c); // upturned eave tips
  arc(ctx, x + w - 3, y + h - 2, 7, 0, Math.PI * 0.6, 1.8, c);
}
function icon(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // subway train front
    rr(ctx, x - 8 * s, y - 9 * s, 16 * s, 15 * s, 4 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, x - 8 * s, y - 2 * s, x + 8 * s, y - 2 * s, 1.4, c);
    disc(ctx, x - 4 * s, y + 3 * s, 1.8 * s, c); disc(ctx, x + 4 * s, y + 3 * s, 1.8 * s, c);
    line(ctx, x - 5 * s, y + 6 * s, x - 8 * s, y + 11 * s, 1.6, c); line(ctx, x + 5 * s, y + 6 * s, x + 8 * s, y + 11 * s, 1.6, c);
  } else if (i === 1) { // bus
    rr(ctx, x - 10 * s, y - 7 * s, 20 * s, 12 * s, 3 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    for (k = -1; k <= 1; k++) line(ctx, x + k * 6 * s, y - 7 * s, x + k * 6 * s, y - 1 * s, 1.2, c);
    ring(ctx, x - 6 * s, y + 7 * s, 2.6 * s, 1.6, c); ring(ctx, x + 6 * s, y + 7 * s, 2.6 * s, 1.6, c);
  } else if (i === 2) { // market basket
    poly(ctx, [[x - 9 * s, y - 2 * s], [x + 9 * s, y - 2 * s], [x + 6 * s, y + 9 * s], [x - 6 * s, y + 9 * s]], 1.8, c, true);
    arc(ctx, x, y - 2 * s, 7 * s, Math.PI, Math.PI * 2, 1.8, c);
    disc(ctx, x - 4 * s, y - 5 * s, 2.6 * s, c); disc(ctx, x + 3 * s, y - 6 * s, 2.6 * s, c);
  } else if (i === 3) { // pharmacy cross
    poly(ctx, [[x - 3 * s, y - 10 * s], [x + 3 * s, y - 10 * s], [x + 3 * s, y - 3 * s], [x + 10 * s, y - 3 * s], [x + 10 * s, y + 3 * s], [x + 3 * s, y + 3 * s], [x + 3 * s, y + 10 * s], [x - 3 * s, y + 10 * s], [x - 3 * s, y + 3 * s], [x - 10 * s, y + 3 * s], [x - 10 * s, y - 3 * s], [x - 3 * s, y - 3 * s]], 1.8, c, true);
  } else if (i === 4) { // sun behind cloud
    ring(ctx, x - 4 * s, y - 4 * s, 5 * s, 1.8, c);
    for (k = 0; k < 5; k++) { var a = Math.PI * (0.7 + k * 0.35); line(ctx, x - 4 * s + Math.cos(a) * 7 * s, y - 4 * s + Math.sin(a) * 7 * s, x - 4 * s + Math.cos(a) * 10 * s, y - 4 * s + Math.sin(a) * 10 * s, 1.6, c); }
    arc(ctx, x + 2 * s, y + 5 * s, 7 * s, Math.PI, Math.PI * 2, 1.8, c);
    line(ctx, x - 5 * s, y + 5 * s, x + 10 * s, y + 5 * s, 1.8, c);
  } else if (i === 5) { // convenience store awning
    poly(ctx, [[x - 11 * s, y - 4 * s], [x + 11 * s, y - 4 * s], [x + 8 * s, y - 10 * s], [x - 8 * s, y - 10 * s]], 1.8, c, true);
    line(ctx, x - 8 * s, y - 4 * s, x - 8 * s, y + 9 * s, 1.8, c); line(ctx, x + 8 * s, y - 4 * s, x + 8 * s, y + 9 * s, 1.8, c);
    line(ctx, x - 8 * s, y + 9 * s, x + 8 * s, y + 9 * s, 1.8, c);
    line(ctx, x, y - 4 * s, x, y + 9 * s, 1.3, c);
  } else if (i === 6) { // cafe cup
    poly(ctx, [[x - 8 * s, y - 4 * s], [x + 7 * s, y - 4 * s], [x + 5 * s, y + 8 * s], [x - 6 * s, y + 8 * s]], 1.8, c, true);
    arc(ctx, x + 8 * s, y + 1 * s, 4 * s, -Math.PI / 2, Math.PI / 2, 1.8, c);
    steam(ctx, x - 3 * s, y - 7 * s, 7 * s, c, 1.5); steam(ctx, x + 3 * s, y - 7 * s, 7 * s, c, 1.5);
  } else if (i === 7) { // exchange coins
    ring(ctx, x - 4 * s, y - 3 * s, 6.5 * s, 1.8, c); ring(ctx, x + 5 * s, y + 4 * s, 6.5 * s, 1.8, c);
    textC(ctx, '₩', x - 4 * s, y + 1 * s, 'bold ' + Math.round(9 * s) + 'px sans-serif', c);
  } else if (i === 8) { // palace gate roof
    poly(ctx, [[x - 12 * s, y - 3 * s], [x, y - 11 * s], [x + 12 * s, y - 3 * s], [x + 8 * s, y - 1 * s], [x - 8 * s, y - 1 * s]], 1.8, c, true);
    line(ctx, x - 7 * s, y - 1 * s, x - 7 * s, y + 9 * s, 1.8, c); line(ctx, x + 7 * s, y - 1 * s, x + 7 * s, y + 9 * s, 1.8, c);
    line(ctx, x - 9 * s, y + 9 * s, x + 9 * s, y + 9 * s, 1.8, c);
  } else if (i === 9) { // museum columns
    poly(ctx, [[x - 11 * s, y - 5 * s], [x, y - 11 * s], [x + 11 * s, y - 5 * s]], 1.8, c, true);
    for (k = -1; k <= 1; k++) line(ctx, x + k * 7 * s, y - 3 * s, x + k * 7 * s, y + 7 * s, 2, c);
    line(ctx, x - 11 * s, y + 9 * s, x + 11 * s, y + 9 * s, 2, c);
  } else if (i === 10) { // park tree
    ring(ctx, x, y - 4 * s, 7 * s, 1.8, c); ring(ctx, x - 6 * s, y, 5 * s, 1.5, c); ring(ctx, x + 6 * s, y, 5 * s, 1.5, c);
    line(ctx, x, y + 2 * s, x, y + 11 * s, 2.2, c);
  } else if (i === 11) { // picnic mat
    poly(ctx, [[x - 11 * s, y + 6 * s], [x - 4 * s, y - 6 * s], [x + 11 * s, y - 6 * s], [x + 4 * s, y + 6 * s]], 1.8, c, true);
    line(ctx, x - 7 * s, y, x + 8 * s, y, 1.2, c); line(ctx, x - 1 * s, y - 6 * s, x - 4 * s, y + 6 * s, 1.2, c);
    ring(ctx, x + 3 * s, y - 1 * s, 3 * s, 1.5, c);
  } else if (i === 12) { // library book
    poly(ctx, [[x, y - 8 * s], [x - 9 * s, y - 11 * s], [x - 9 * s, y + 8 * s], [x, y + 5 * s]], 1.8, c, true);
    poly(ctx, [[x, y - 8 * s], [x + 9 * s, y - 11 * s], [x + 9 * s, y + 8 * s], [x, y + 5 * s]], 1.8, c, true);
    line(ctx, x, y - 8 * s, x, y + 5 * s, 1.6, c);
  } else if (i === 13) { // post envelope
    rr(ctx, x - 11 * s, y - 7 * s, 22 * s, 14 * s, 2 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    poly(ctx, [[x - 11 * s, y - 7 * s], [x, y + 2 * s], [x + 11 * s, y - 7 * s]], 1.6, c);
  } else if (i === 14) { // ATM card
    rr(ctx, x - 11 * s, y - 7 * s, 22 * s, 14 * s, 2 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, x - 11 * s, y - 2 * s, x + 11 * s, y - 2 * s, 2.4, c);
    line(ctx, x - 7 * s, y + 4 * s, x + 2 * s, y + 4 * s, 1.6, c);
  } else if (i === 15) { // charging bolt
    poly(ctx, [[x + 3 * s, y - 11 * s], [x - 6 * s, y + 1 * s], [x - 1 * s, y + 1 * s], [x - 3 * s, y + 11 * s], [x + 6 * s, y - 1 * s], [x + 1 * s, y - 1 * s]], 1.8, c, true);
  } else if (i === 16) { // umbrella
    arc(ctx, x, y + 1 * s, 11 * s, Math.PI, Math.PI * 2, 2, c);
    for (k = -1; k <= 1; k++) arc(ctx, x + k * 7.3 * s, y + 1 * s, 3.7 * s, 0, Math.PI, 1.4, c);
    line(ctx, x, y - 10 * s, x, y + 8 * s, 1.8, c);
    arc(ctx, x + 3 * s, y + 8 * s, 3 * s, 0, Math.PI, 1.8, c);
  } else if (i === 17) { // lost bag
    rr(ctx, x - 8 * s, y - 4 * s, 16 * s, 13 * s, 3 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    arc(ctx, x, y - 4 * s, 5 * s, Math.PI, Math.PI * 2, 1.8, c);
    textC(ctx, '?', x, y + 5 * s, 'bold ' + Math.round(11 * s) + 'px sans-serif', c);
  } else if (i === 18) { // emergency phone
    rr(ctx, x - 6 * s, y - 11 * s, 12 * s, 22 * s, 3 * s); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, x - 3 * s, y + 7 * s, x + 3 * s, y + 7 * s, 1.8, c);
    poly(ctx, [[x, y - 7 * s], [x - 4 * s, y + 1 * s], [x + 4 * s, y + 1 * s]], 1.6, c, true);
    disc(ctx, x, y - 2 * s, 1.4 * s, c);
  } else { // greeting bow
    person(ctx, x, y + 11 * s, 11 * s, c);
    arc(ctx, x, y - 8 * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85, 1.6, c);
  }
}
function sign(ctx, x, y, i, hot, done) {
  var w = hot ? 44 : 30, h = hot ? 34 : 24;
  line(ctx, x, y - h / 2 - 7, x, y - h / 2, 1.6, C_DIM);
  rr(ctx, x - w / 2, y - h / 2, w, h, 5);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : (done ? C_MD : C_DIM); ctx.lineWidth = hot ? 2.6 : 1.6; ctx.stroke();
  icon(ctx, i, x, y, hot ? 1.15 : 0.78, hot ? C_HI : (done ? C_MD : C_DIM));
  if (hot) ring(ctx, x, y, 30, 1.5, 'rgba(125,255,158,0.55)');
}
function alleyY(t) { return 116 + Math.sin(t * Math.PI * 2.15) * 58; }
function strip(s) { return String(s || '').replace(/^[▶·☑☐]\s*/, ''); }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var idx = page._idx || 0;
    // hanok roofs crowding both sides of the alley
    var roofs = [[6, 8, 92, 44], [118, 4, 84, 40], [224, 10, 96, 42], [340, 4, 100, 44],
                 [2, 176, 96, 46], [116, 184, 88, 42], [222, 178, 94, 46], [336, 184, 104, 42],
                 [60, 96, 70, 36], [322, 92, 72, 36]];
    for (i = 0; i < roofs.length; i++) roof(ctx, roofs[i][0], roofs[i][1], roofs[i][2], roofs[i][3], false);
    // winding alley
    ctx.strokeStyle = 'rgba(64,255,94,0.16)'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath();
    for (i = 0; i <= 40; i++) { var t = i / 40, ax = 24 + t * 404, ay = alleyY(t); if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (i = 0; i <= 40; i++) { var t2 = i / 40, bx = 24 + t2 * 404, by = alleyY(t2); if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by); }
    ctx.stroke();
    for (i = 0; i < 20; i++) {
      var tt = i / 19, sx = 24 + tt * 404, sy = alleyY(tt) + (i % 2 ? 17 : -17);
      var done = !!(st && st.checked && st.checked[String(i)] && st.checked[String(i)].some(function (v) { return v; }));
      if (i === idx) beam(ctx, sx, sy - 34, sx, sy - 12);
      sign(ctx, sx, sy, i, i === idx, done);
    }
    textC(ctx, TOOLS[idx], 226, 222, 'bold 16px sans-serif', C_HI);
    text(ctx, '기록 ' + ((st && st.records) ? st.records.length : 0) + '건', 8, 20, '11px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1, gkind = KINDS[gi], d = page.data || {};
    // shop front: hanok eave and lit signboard
    roof(ctx, 126, 6, 200, 36, true);
    sign(ctx, 226, 66, gi, true, false);
    textC(ctx, TOOLS[gi], 226, 102, 'bold 15px sans-serif', C_HI);
    if (gkind === 'check') {
      var items = page._items || [strip(d.r0), strip(d.r1), strip(d.r2), strip(d.r3)];
      var marks = page._marks || [], cur = page._idx || 0, doneN = 0;
      for (i = 0; i < 4; i++) if (marks[i]) doneN++;
      line(ctx, 36, 118, 416, 118, 2, C_DIM);
      for (i = 0; i < 4; i++) {
        var tx = 68 + i * 106, isCur = i === cur, isDone = !!marks[i];
        // hanging shop tag
        line(ctx, tx, 118, tx, 130, 1.6, C_DIM);
        fillPoly(ctx, [[tx - 48, 130], [tx + 48, 130], [tx + 48, 182], [tx, 196], [tx - 48, 182]], isCur ? C_FILL2 : C_FILL);
        poly(ctx, [[tx - 48, 130], [tx + 48, 130], [tx + 48, 182], [tx, 196], [tx - 48, 182]], isCur ? 2.6 : 1.7, isCur ? C_HI : (isDone ? C_MD : C_DIM), true);
        ring(ctx, tx, 137, 3, 1.4, C_DIM);
        if (isDone) {
          ring(ctx, tx, 152, 13, 2.2, C_HI);
          poly(ctx, [[tx - 7, 152], [tx - 2, 158], [tx + 8, 145]], 2.6, C_HI);
        } else {
          textC(ctx, String(i + 1), tx, 158, (isCur ? 'bold 17px' : '14px') + ' sans-serif', isCur ? C_HI : C_DIM);
        }
        var label = String(items[i] || '');
        textC(ctx, label, tx, 184, (label.length > 7 ? '10px' : '11px') + ' sans-serif', isCur ? C_HI : C_MD);
      }
      textC(ctx, doneN + ' / 4 확인', 226, 216, 'bold 14px sans-serif', C_HI);
    } else if (gkind === 'quiz') {
      var oi = page._oi || 0, qdone = page._done;
      textC(ctx, String(d.big || ''), 226, 124, 'bold 13px sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var qx = 84 + i * 142, hot = i === oi;
        line(ctx, qx - 40, 128, qx - 52, 140, 1.3, C_DIM); line(ctx, qx + 40, 128, qx + 52, 140, 1.3, C_DIM);
        fillPoly(ctx, [[qx - 62, 140], [qx + 62, 140], [qx + 62, 184], [qx, 196], [qx - 62, 184]], hot ? C_FILL2 : C_FILL);
        poly(ctx, [[qx - 62, 140], [qx + 62, 140], [qx + 62, 184], [qx, 196], [qx - 62, 184]], hot ? 2.6 : 1.7, hot ? C_HI : C_DIM, true);
        icon(ctx, gi, qx, 154, 0.8, hot ? C_HI : C_DIM);
        textC(ctx, strip(d['r' + i]), qx, 182, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
        if (qdone && i === 0) {
          ring(ctx, qx + 52, 140, 11, 2.2, C_HI);
          poly(ctx, [[qx + 47, 140], [qx + 51, 145], [qx + 58, 134]], 2.4, C_HI);
        }
      }
      textC(ctx, ((page._qi || 0) + 1) + ' / 3 문제 · ' + (page._score || 0) + '점', 226, 214, 'bold 13px sans-serif', C_MD);
    } else if (gkind === 'phrase') {
      var pidx = page._idx || 0;
      person(ctx, 66, 196, 26, C_MD);
      for (i = 0; i < 3; i++) arc(ctx, 92, 158, 12 + i * 11, -0.7, 0.7, 2, i === pidx % 3 ? C_HI : C_DIM);
      for (i = 0; i < 4; i++) {
        var py = 122 + i * 26, hot2 = i === pidx;
        if (hot2) { rr(ctx, 128, py - 15, 312, 22, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke(); poly(ctx, [[128, py - 8], [104, py - 2], [128, py + 4]], 2, C_HI, true); }
        disc(ctx, 142, py - 4, hot2 ? 4 : 2.6, hot2 ? C_HI : C_DIM);
        text(ctx, strip(d['r' + i]), 154, py, (hot2 ? 'bold 14px' : '12px') + ' sans-serif', hot2 ? C_HI : C_MD);
      }
      if (gi === 19) {
        var recs = recordsOf(page);
        for (i = 0; i < 20; i++) {
          var lx = 36 + i * 20;
          disc(ctx, lx, 222, 3.4, i < Math.min(recs.length, 20) ? C_HI : C_FAINT);
        }
        text(ctx, '기록 ' + recs.length + '건', 372, 20, '11px sans-serif', C_DIM);
      }
    } else { // count: park stepping stones
      var count = page._count || 0;
      wave(ctx, 206, 30, 422, 'rgba(64,255,94,0.35)', 2, 5);
      for (i = 0; i < 5; i++) {
        var cx2 = 76 + i * 76, cy2 = 178 - Math.sin(i / 4 * Math.PI) * 30;
        ctx.beginPath(); ctx.ellipse(cx2, cy2, 27, 15, -0.15, 0, Math.PI * 2);
        ctx.fillStyle = i < count ? 'rgba(125,255,158,0.3)' : C_FILL; ctx.fill();
        ctx.strokeStyle = i < count ? C_HI : C_DIM; ctx.lineWidth = i === count ? 2.6 : 1.8; ctx.stroke();
        textC(ctx, String(i + 1), cx2, cy2 + 5, 'bold 13px sans-serif', i < count ? C_HI : C_DIM);
        icon(ctx, 10, cx2 + 24, cy2 - 30, 0.9, i < count ? C_MD : C_DIM);
      }
      person(ctx, 76 + Math.min(count, 4) * 76, 150 - Math.sin(Math.min(count, 4) / 4 * Math.PI) * 30, 11, C_HI);
      textC(ctx, count + ' / 5곳', 226, 222, 'bold 16px sans-serif', C_HI);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
