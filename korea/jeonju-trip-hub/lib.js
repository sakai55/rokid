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

// Jeonju hanok village from above: curved tile roofs fill the frame, the
// twenty tools are lane junctions between the roofs, and the chosen lane
// mouth lights its lantern; each tool page carries its own totem (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['한옥마을 산책', '경기전', '오목대', '전주향교', '한지박물관', '비빔밥 주문', '한옥스테이 체크', '남부시장', '전주천 산책', '덕진공원', '국립무형유산원', '풍남문', '전동성당', '막걸리 체험', '전주 기념품 목록', '전주 사진 명소', '전주화폐 계산', '전주 날씨 옷차림', '전주 분실물 체크', '전주 여행 기록'];
function node(i) {
  var col = i % 5, row = Math.floor(i / 5);
  return [58 + col * 84 + (row % 2) * 18, 44 + row * 46];
}
function roofs(ctx) {
  var i, r, c;
  // tile roofs in plan: curved eave arcs with ridge lines, lanes between
  for (r = 0; r < 4; r++) {
    for (c = 0; c < 5; c++) {
      var x = 30 + c * 86 + (r % 2) * 18, y = 22 + r * 48, w = 66, h = 34;
      fillPoly(ctx, [[x, y + h], [x, y + 8], [x + w / 2, y - 4], [x + w, y + 8], [x + w, y + h]], (r + c) % 2 ? C_FILL : 'rgba(64,255,94,0.07)');
      ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 4, y + 12);
      ctx.quadraticCurveTo(x + w / 2, y - 12, x + w + 4, y + 12); ctx.stroke();
      line(ctx, x + 8, y + 6, x + w - 8, y + 6, 2, 'rgba(64,255,94,0.55)'); // ridge
      for (i = 1; i < 5; i++) line(ctx, x + i * w / 5, y + 8, x + i * w / 5, y + h - 4, 1, 'rgba(64,255,94,0.22)');
      line(ctx, x, y + h, x + w, y + h, 1.6, 'rgba(64,255,94,0.4)');
    }
  }
  // lane stones winding between the roofs
  for (i = 0; i < 22; i++) {
    var lx = 20 + i * 20, ly = 66 + Math.sin(i * 1.1) * 52 + i * 4.6;
    if (ly < 222) disc(ctx, lx, ly, 2, 'rgba(125,255,158,0.35)');
  }
}
function lantern(ctx, x, y, hot) {
  line(ctx, x, y - 26, x, y - 12, 2, hot ? C_HI : C_DIM);
  ctx.beginPath(); ctx.ellipse(x, y, hot ? 11 : 8, hot ? 13 : 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(125,255,158,0.4)' : 'rgba(64,255,94,0.10)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  line(ctx, x - (hot ? 11 : 8), y, x + (hot ? 11 : 8), y, 1.2, hot ? C_HI : C_DIM);
  if (hot) { ring(ctx, x, y, 20, 1.4, 'rgba(125,255,158,0.55)'); disc(ctx, x, y, 4, C_HI); }
  line(ctx, x, y + (hot ? 13 : 10), x, y + (hot ? 22 : 17), 2, hot ? C_HI : C_DIM);
}
function totem(ctx, gi, cx, cy, s, c) {
  var i;
  if (gi === 0) { // hanok roof
    ctx.beginPath(); ctx.moveTo(cx - s, cy); ctx.quadraticCurveTo(cx, cy - s * 1.1, cx + s, cy); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, cx - s * 0.6, cy - s * 0.28, cx + s * 0.6, cy - s * 0.28, 2.4, c);
    line(ctx, cx - s * 0.7, cy, cx - s * 0.7, cy + s * 0.8, 2.4, c); line(ctx, cx + s * 0.7, cy, cx + s * 0.7, cy + s * 0.8, 2.4, c);
    line(ctx, cx - s * 0.85, cy + s * 0.8, cx + s * 0.85, cy + s * 0.8, 2.4, c);
  } else if (gi === 1) { // shrine gate
    line(ctx, cx - s * 0.8, cy + s, cx - s * 0.8, cy - s * 0.6, 3.4, c); line(ctx, cx + s * 0.8, cy + s, cx + s * 0.8, cy - s * 0.6, 3.4, c);
    poly(ctx, [[cx - s * 1.1, cy - s * 0.6], [cx, cy - s * 1.05], [cx + s * 1.1, cy - s * 0.6]], 3, c);
    line(ctx, cx - s * 0.8, cy - s * 0.15, cx + s * 0.8, cy - s * 0.15, 2.4, c);
    disc(ctx, cx, cy + s * 0.35, s * 0.22, c);
  } else if (gi === 2) { // pavilion on a hill
    poly(ctx, [[cx - s * 1.2, cy + s], [cx, cy + s * 0.2], [cx + s * 1.2, cy + s]], 2.4, c);
    poly(ctx, [[cx - s * 0.75, cy - s * 0.35], [cx, cy - s * 0.95], [cx + s * 0.75, cy - s * 0.35]], 3, c);
    line(ctx, cx - s * 0.45, cy - s * 0.35, cx - s * 0.45, cy + s * 0.35, 2.4, c); line(ctx, cx + s * 0.45, cy - s * 0.35, cx + s * 0.45, cy + s * 0.35, 2.4, c);
    line(ctx, cx - s * 0.6, cy + s * 0.35, cx + s * 0.6, cy + s * 0.35, 2.4, c);
  } else if (gi === 3) { // school gate with book
    rr(ctx, cx - s * 0.75, cy - s * 0.55, s * 1.5, s * 1.35, 4); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, cx, cy - s * 0.55, cx, cy + s * 0.8, 2, c);
    for (i = 0; i < 3; i++) { line(ctx, cx - s * 0.55, cy - s * 0.2 + i * s * 0.35, cx - s * 0.15, cy - s * 0.2 + i * s * 0.35, 2, c); line(ctx, cx + s * 0.15, cy - s * 0.2 + i * s * 0.35, cx + s * 0.55, cy - s * 0.2 + i * s * 0.35, 2, c); }
  } else if (gi === 4) { // hanji paper sheet
    poly(ctx, [[cx - s * 0.7, cy - s], [cx + s * 0.45, cy - s], [cx + s * 0.75, cy - s * 0.7], [cx + s * 0.75, cy + s], [cx - s * 0.7, cy + s]], 2.6, c, true);
    poly(ctx, [[cx + s * 0.45, cy - s], [cx + s * 0.45, cy - s * 0.7], [cx + s * 0.75, cy - s * 0.7]], 2, c);
    for (i = 0; i < 4; i++) wave(ctx, cy - s * 0.35 + i * s * 0.38, cx - s * 0.45, cx + s * 0.5, c, 1.8, 3);
  } else if (gi === 5) { // bibimbap bowl
    ctx.beginPath(); ctx.arc(cx, cy - s * 0.1, s * 0.95, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.1, s * 0.95, s * 0.3, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    disc(ctx, cx, cy - s * 0.18, s * 0.24, c);
    for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; line(ctx, cx + Math.cos(a) * s * 0.35, cy - s * 0.1 + Math.sin(a) * s * 0.14, cx + Math.cos(a) * s * 0.8, cy - s * 0.1 + Math.sin(a) * s * 0.26, 2.2, c); }
    line(ctx, cx - s * 0.4, cy + s * 0.85, cx + s * 0.4, cy + s * 0.85, 2.6, c);
  } else if (gi === 6) { // hanok stay door
    rr(ctx, cx - s * 0.65, cy - s, s * 1.3, s * 2, 3); ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.stroke();
    line(ctx, cx, cy - s, cx, cy + s, 2, c);
    for (i = 0; i < 4; i++) line(ctx, cx - s * 0.65, cy - s * 0.5 + i * s * 0.5, cx + s * 0.65, cy - s * 0.5 + i * s * 0.5, 1.6, c);
    ring(ctx, cx - s * 0.18, cy + s * 0.1, s * 0.13, 2.2, c); ring(ctx, cx + s * 0.18, cy + s * 0.1, s * 0.13, 2.2, c);
  } else if (gi === 7) { // market stall awning
    for (i = 0; i < 5; i++) arc(ctx, cx - s + i * s * 0.5, cy - s * 0.55, s * 0.27, Math.PI, Math.PI * 2, 2.6, c);
    line(ctx, cx - s * 1.1, cy - s * 0.55, cx + s * 1.1, cy - s * 0.55, 2.6, c);
    line(ctx, cx - s * 0.85, cy - s * 0.55, cx - s * 0.85, cy + s, 2.6, c); line(ctx, cx + s * 0.85, cy - s * 0.55, cx + s * 0.85, cy + s, 2.6, c);
    line(ctx, cx - s, cy + s * 0.45, cx + s, cy + s * 0.45, 2.4, c);
    for (i = 0; i < 4; i++) disc(ctx, cx - s * 0.6 + i * s * 0.4, cy + s * 0.22, s * 0.15, c);
  } else if (gi === 8) { // stream
    for (i = 0; i < 4; i++) wave(ctx, cy - s * 0.6 + i * s * 0.42, cx - s * 1.15, cx + s * 1.15, c, 2.4, 6);
    poly(ctx, [[cx - s * 0.5, cy + s * 0.75], [cx - s * 0.2, cy + s * 0.35], [cx + s * 0.3, cy + s * 0.4], [cx + s * 0.55, cy + s * 0.75]], 2.2, c, true);
  } else if (gi === 9) { // lotus pond
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.45, s * 1.15, s * 0.42, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * s * 0.45, cy + s * 0.3);
      ctx.quadraticCurveTo(cx + i * s * 0.7, cy - s * 0.55, cx + i * s * 0.45, cy - s * 0.95);
      ctx.quadraticCurveTo(cx + i * s * 0.2, cy - s * 0.5, cx + i * s * 0.45, cy + s * 0.3);
      ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    }
    disc(ctx, cx - s * 0.8, cy + s * 0.5, s * 0.16, c); disc(ctx, cx + s * 0.85, cy + s * 0.42, s * 0.13, c);
  } else if (gi === 10) { // heritage knot
    ring(ctx, cx, cy - s * 0.45, s * 0.34, 2.8, c);
    poly(ctx, [[cx - s * 0.5, cy - s * 0.1], [cx + s * 0.5, cy - s * 0.1], [cx, cy + s * 0.55]], 2.6, c, true);
    line(ctx, cx, cy + s * 0.55, cx - s * 0.35, cy + s * 1.05, 2.4, c);
    line(ctx, cx, cy + s * 0.55, cx + s * 0.35, cy + s * 1.05, 2.4, c);
    disc(ctx, cx, cy + s * 0.08, s * 0.14, c);
  } else if (gi === 11) { // fortress gate
    poly(ctx, [[cx - s * 1.1, cy + s], [cx - s * 1.1, cy - s * 0.1], [cx + s * 1.1, cy - s * 0.1], [cx + s * 1.1, cy + s]], 2.8, c);
    arc(ctx, cx, cy + s, s * 0.42, Math.PI, Math.PI * 2, 2.8, c);
    poly(ctx, [[cx - s * 0.8, cy - s * 0.1], [cx - s * 0.8, cy - s * 0.55], [cx + s * 0.8, cy - s * 0.55], [cx + s * 0.8, cy - s * 0.1]], 2.4, c);
    poly(ctx, [[cx - s, cy - s * 0.55], [cx, cy - s * 1.05], [cx + s, cy - s * 0.55]], 2.8, c);
  } else if (gi === 12) { // cathedral spire
    poly(ctx, [[cx - s * 0.55, cy + s], [cx - s * 0.55, cy - s * 0.25], [cx, cy - s * 1.15], [cx + s * 0.55, cy - s * 0.25], [cx + s * 0.55, cy + s]], 2.8, c, true);
    line(ctx, cx, cy - s * 1.15, cx, cy - s * 1.45, 2.6, c);
    line(ctx, cx - s * 0.18, cy - s * 1.32, cx + s * 0.18, cy - s * 1.32, 2.6, c);
    ring(ctx, cx, cy - s * 0.05, s * 0.24, 2.4, c);
    arc(ctx, cx, cy + s, s * 0.26, Math.PI, Math.PI * 2, 2.4, c);
  } else if (gi === 13) { // makgeolli kettle and cup
    ctx.beginPath(); ctx.ellipse(cx - s * 0.25, cy + s * 0.25, s * 0.72, s * 0.62, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.stroke();
    poly(ctx, [[cx + s * 0.35, cy - s * 0.05], [cx + s * 0.95, cy - s * 0.5], [cx + s * 0.8, cy - s * 0.05]], 2.4, c);
    arc(ctx, cx - s * 0.25, cy - s * 0.3, s * 0.45, Math.PI, Math.PI * 2, 2.4, c);
    poly(ctx, [[cx + s * 0.55, cy + s * 0.55], [cx + s * 1.05, cy + s * 0.55], [cx + s * 0.95, cy + s * 0.95], [cx + s * 0.65, cy + s * 0.95]], 2.4, c, true);
    steam(ctx, cx - s * 0.25, cy - s * 0.75, s * 0.55, c, 2.2);
  } else if (gi === 14) { // souvenir fan
    for (i = 0; i < 7; i++) {
      var a = Math.PI * (1.12 + i * 0.13);
      line(ctx, cx, cy + s * 0.75, cx + Math.cos(a) * s * 1.25, cy + s * 0.75 + Math.sin(a) * s * 1.25, 2.2, c);
    }
    arc(ctx, cx, cy + s * 0.75, s * 1.25, Math.PI * 1.1, Math.PI * 1.9, 2.8, c);
    arc(ctx, cx, cy + s * 0.75, s * 0.85, Math.PI * 1.15, Math.PI * 1.85, 2, c);
    disc(ctx, cx, cy + s * 0.75, s * 0.13, c);
  } else if (gi === 15) { // photo frame
    rr(ctx, cx - s * 1.05, cy - s * 0.75, s * 2.1, s * 1.5, 6); ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.stroke();
    ring(ctx, cx, cy, s * 0.42, 2.6, c); disc(ctx, cx, cy, s * 0.16, c);
    poly(ctx, [[cx - s * 0.35, cy - s * 0.75], [cx - s * 0.2, cy - s * 1.0], [cx + s * 0.2, cy - s * 1.0], [cx + s * 0.35, cy - s * 0.75]], 2.4, c);
    disc(ctx, cx + s * 0.8, cy - s * 0.5, s * 0.09, c);
  } else if (gi === 16) { // coin
    ring(ctx, cx, cy, s * 0.95, 3, c);
    ring(ctx, cx, cy, s * 0.72, 2, c);
    rr(ctx, cx - s * 0.24, cy - s * 0.24, s * 0.48, s * 0.48, 2); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 12; i++) { var a2 = i * Math.PI / 6; disc(ctx, cx + Math.cos(a2) * s * 0.84, cy + Math.sin(a2) * s * 0.84, 2.2, c); }
  } else if (gi === 17) { // weather: sun and cloud
    ring(ctx, cx - s * 0.45, cy - s * 0.4, s * 0.42, 2.8, c);
    for (i = 0; i < 8; i++) { var a3 = i * Math.PI / 4; line(ctx, cx - s * 0.45 + Math.cos(a3) * s * 0.55, cy - s * 0.4 + Math.sin(a3) * s * 0.55, cx - s * 0.45 + Math.cos(a3) * s * 0.78, cy - s * 0.4 + Math.sin(a3) * s * 0.78, 2.4, c); }
    arc(ctx, cx + s * 0.25, cy + s * 0.45, s * 0.5, Math.PI, Math.PI * 2, 2.8, c);
    arc(ctx, cx + s * 0.72, cy + s * 0.45, s * 0.36, Math.PI, Math.PI * 2, 2.8, c);
    line(ctx, cx - s * 0.25, cy + s * 0.45, cx + s * 1.08, cy + s * 0.45, 2.8, c);
  } else if (gi === 18) { // lost umbrella
    arc(ctx, cx, cy - s * 0.1, s * 1.05, Math.PI, Math.PI * 2, 3, c);
    for (i = 0; i < 4; i++) arc(ctx, cx - s * 0.79 + i * s * 0.53, cy - s * 0.1, s * 0.27, 0, Math.PI, 2.2, c);
    line(ctx, cx, cy - s * 1.15, cx, cy + s * 0.75, 2.8, c);
    arc(ctx, cx + s * 0.22, cy + s * 0.75, s * 0.22, 0, Math.PI, 2.8, c);
    textC(ctx, '?', cx + s * 0.85, cy - s * 0.75, 'bold 22px sans-serif', c);
  } else { // travel record book
    rr(ctx, cx - s * 0.7, cy - s * 0.95, s * 1.4, s * 1.9, 5); ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.stroke();
    line(ctx, cx - s * 0.45, cy - s * 0.95, cx - s * 0.45, cy + s * 0.95, 2, c);
    for (i = 0; i < 4; i++) line(ctx, cx - s * 0.2, cy - s * 0.5 + i * s * 0.38, cx + s * 0.45, cy - s * 0.5 + i * s * 0.38, 2, c);
    disc(ctx, cx + s * 0.12, cy - s * 0.68, s * 0.13, c);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    roofs(ctx);
    var idx = page._idx || 0;
    for (i = 0; i < 20; i++) {
      var p = node(i);
      if (i === idx) lantern(ctx, p[0], p[1] + 14, true);
      else disc(ctx, p[0], p[1] + 14, 3.5, 'rgba(125,255,158,0.55)');
    }
    var hp = node(idx);
    textC(ctx, NAMES[idx], Math.max(80, Math.min(372, hp[0])), 222, 'bold 16px sans-serif', C_HI);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    roofs(ctx);
    // dim the roofs behind the totem with a dark clearing
    ctx.beginPath(); ctx.ellipse(150, 112, 104, 92, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fill();
    ring(ctx, 150, 112, 92, 1.4, C_FAINT);
    totem(ctx, gi, 150, 112, 46, page._done ? C_HI : C_MD);
    textC(ctx, NAMES[gi], 150, 222, 'bold 15px sans-serif', C_HI);
    // progress stones at the right: step or round count when present
    var total = 0, doneN = 0;
    if (typeof page._step === 'number') { total = 5; doneN = page._step; }
    else if (typeof page._round === 'number') { total = 6; doneN = page._round; }
    if (page._done) doneN = total || 1;
    if (total) {
      for (i = 0; i < total; i++) {
        var sx = 322, sy = 52 + i * 30;
        if (i < doneN) disc(ctx, sx, sy, 8, C_HI);
        else ring(ctx, sx, sy, 8, 1.8, i === doneN ? C_HI : C_DIM);
      }
    }
    var big = (page.data && page.data.big) || '';
    if (big) { var bs = textW(big, 14) > 170 ? 10 : (textW(big, 14) > 140 ? 12 : 14); textC(ctx, big, 352, 34, 'bold ' + bs + 'px sans-serif', C_HI); }
    var r0 = (page.data && page.data.r0) || '';
    if (r0 && total === 0) { var rs = textW(r0, 13) > 170 ? 10 : 13; textC(ctx, r0, 352, 120, rs + 'px sans-serif', C_MD); }
    if (page._done) textC(ctx, '끝', 352, 160, 'bold 20px sans-serif', C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
