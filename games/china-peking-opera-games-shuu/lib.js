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
  if (key === 'GlobalHook') return false; // host prefix: ignored, never booked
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

// Peking opera stage (v1.1.0): two water sleeves sweep in great arcs and
// meet as a ring; the 20 games are knots along the sleeve arcs and the
// sleeve tip points at the chosen knot. Sub-pages draw the game's own
// emblem (painted face / gong / role headdress / sleeve) with progress
// pips and an arc. Mechanism, content, storage key, codes unchanged.
var NAMES = ['脸谱数数','生角方向','京剧问答','画脸谱步骤','脸谱算数','锣鼓数数','旦角方向','脸谱问答','穿行头步骤','锣鼓算数','行当数数','净角方向','行当问答','开嗓步骤','行当算数','水袖数数','丑角方向','锣鼓问答','耍水袖步骤','京剧记录'];
var KIND = ['count','dir','quiz','step','quiz','count','dir','quiz','step','quiz','count','dir','quiz','step','quiz','count','dir','quiz','step','count'];
var DEN = [10,6,1,5,1,12,6,1,5,1,8,6,1,5,1,15,6,1,5,6];
var SYM = ['face','sheng','scroll','brush','abacus','gong','dan','face2','helm','gong2','roles','jing','roles2','voice','abacus2','sleeve','chou','gong3','sleeve2','knot'];
function nodePos(i) { var a = -Math.PI / 2 + i / 20 * Math.PI * 2; return [226 + Math.cos(a) * 178, 116 + Math.sin(a) * 80]; }
function sleeves(ctx, hotIdx, converge) {
  var i;
  // stage curtains: scalloped valance and side drapes
  for (i = 0; i < 9; i++) arc(ctx, 28 + i * 50, 2, 27, 0, Math.PI, 2, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 4; i++) {
    poly(ctx, [[6 + i * 7, 0], [10 + i * 7, 90], [4 + i * 7, 200]], 1.4, 'rgba(64,255,94,0.3)');
    poly(ctx, [[446 - i * 7, 0], [442 - i * 7, 90], [448 - i * 7, 200]], 1.4, 'rgba(64,255,94,0.3)');
  }
  line(ctx, 0, 210, 452, 210, 2.4, 'rgba(64,255,94,0.5)');
  for (i = 0; i < 8; i++) disc(ctx, 46 + i * 52, 218, 3, 'rgba(125,255,158,0.55)'); // footlights
  // two sleeve ribbons forming the ring: upper arc and lower arc, wide soft bands
  ctx.beginPath(); ctx.ellipse(226, 116, 178, 80, 0, Math.PI * 1.02, Math.PI * 1.98);
  ctx.strokeStyle = 'rgba(64,255,94,0.20)'; ctx.lineWidth = 17; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(226, 116, 178, 80, 0, Math.PI * 0.02, Math.PI * 0.98);
  ctx.strokeStyle = 'rgba(125,255,158,0.13)'; ctx.lineWidth = 17; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(226, 116, 186, 87, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(226, 116, 170, 73, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  // sleeve cuffs at left and right where the arcs begin
  rr(ctx, 26, 96, 30, 40, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, 396, 96, 30, 40, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, 33, 104, 49, 104, 1.6, C_DIM); line(ctx, 33, 128, 49, 128, 1.6, C_DIM);
  line(ctx, 403, 104, 419, 104, 1.6, C_DIM); line(ctx, 403, 128, 419, 128, 1.6, C_DIM);
  if (converge) { // both sleeve tips draw in and tie at the centre knot
    ctx.beginPath(); ctx.moveTo(56, 116); ctx.quadraticCurveTo(140, 60, 214, 108);
    ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(396, 116); ctx.quadraticCurveTo(312, 172, 238, 124);
    ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 9; ctx.stroke();
    ring(ctx, 226, 116, 13, 3, C_HI); ring(ctx, 226, 116, 6, 2.4, C_MD);
  }
  for (i = 0; i < 20; i++) {
    var p = nodePos(i), hot = i === hotIdx;
    disc(ctx, p[0], p[1], hot ? 8 : 4.6, hot ? C_HI : 'rgba(64,255,94,0.65)');
    if (hot) {
      ring(ctx, p[0], p[1], 14, 2, C_HI);
      // sleeve tip: a pointed ribbon tongue reaching to the chosen knot
      var dx = 226 - p[0], dy = 116 - p[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      fillPoly(ctx, [[p[0] + ux * 34 + nx * 8, p[1] + uy * 34 + ny * 8],
                     [p[0] + ux * 10, p[1] + uy * 10],
                     [p[0] + ux * 34 - nx * 8, p[1] + uy * 34 - ny * 8]], 'rgba(125,255,158,0.35)');
    }
  }
}
function face(ctx, cx, cy, s, variant) {
  ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.62, s * 0.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
  // brow wings and eye sockets, painted-face style
  arc(ctx, cx - s * 0.3, cy - s * 0.28, s * 0.24, Math.PI * 1.05, Math.PI * 1.95, 3, C_MD);
  arc(ctx, cx + s * 0.3, cy - s * 0.28, s * 0.24, Math.PI * 1.05, Math.PI * 1.95, 3, C_MD);
  disc(ctx, cx - s * 0.3, cy - s * 0.12, s * 0.07, C_HI); disc(ctx, cx + s * 0.3, cy - s * 0.12, s * 0.07, C_HI);
  poly(ctx, [[cx, cy - s * 0.05], [cx - s * 0.1, cy + s * 0.22], [cx + s * 0.1, cy + s * 0.22]], 2, C_MD);
  arc(ctx, cx, cy + s * 0.34, s * 0.26, Math.PI * 0.15, Math.PI * 0.85, 3, C_MD); // mouth
  if (variant === 1) { // forehead swirl (face2)
    arc(ctx, cx, cy - s * 0.52, s * 0.2, 0, Math.PI * 1.6, 2.4, C_HI);
    arc(ctx, cx, cy - s * 0.52, s * 0.1, Math.PI, Math.PI * 2.6, 2, C_MD);
  } else { // forehead flame mark
    poly(ctx, [[cx, cy - s * 0.72], [cx - s * 0.12, cy - s * 0.44], [cx, cy - s * 0.54], [cx + s * 0.12, cy - s * 0.44], [cx, cy - s * 0.72]], 2.2, C_HI);
  }
  // cheek strokes
  line(ctx, cx - s * 0.55, cy + s * 0.1, cx - s * 0.3, cy + s * 0.3, 2, C_DIM);
  line(ctx, cx + s * 0.55, cy + s * 0.1, cx + s * 0.3, cy + s * 0.3, 2, C_DIM);
}
function gong(ctx, cx, cy, s, variant) {
  line(ctx, cx - s * 0.85, cy - s * 0.95, cx + s * 0.85, cy - s * 0.95, 3, C_MD); // frame bar
  line(ctx, cx - s * 0.85, cy - s * 0.95, cx - s * 0.85, cy + s * 0.9, 2.4, C_DIM);
  line(ctx, cx + s * 0.85, cy - s * 0.95, cx + s * 0.85, cy + s * 0.9, 2.4, C_DIM);
  line(ctx, cx - s * 0.3, cy - s * 0.95, cx - s * 0.3, cy - s * 0.62, 1.6, C_DIM);
  line(ctx, cx + s * 0.3, cy - s * 0.95, cx + s * 0.3, cy - s * 0.62, 1.6, C_DIM);
  ring(ctx, cx, cy, s * 0.66, 3, C_HI); ring(ctx, cx, cy, s * 0.48, 1.8, C_MD);
  disc(ctx, cx, cy, s * 0.17, C_HI); // raised boss
  for (var i = 0; i < 3 + variant; i++) arc(ctx, cx, cy, s * (0.78 + i * 0.13), -0.7, 0.7, 1.8, 'rgba(125,255,158,0.55)');
  // drumsticks crossed below
  line(ctx, cx - s * 0.6, cy + s * 0.95, cx - s * 0.1, cy + s * 0.45, 3, C_MD);
  line(ctx, cx + s * 0.6, cy + s * 0.95, cx + s * 0.1, cy + s * 0.45, 3, C_MD);
  disc(ctx, cx - s * 0.08, cy + s * 0.42, s * 0.09, C_HI); disc(ctx, cx + s * 0.08, cy + s * 0.42, s * 0.09, C_HI);
}
function symbol(ctx, id, cx, cy, s) {
  var i;
  if (id === 'face' || id === 'face2') { face(ctx, cx, cy, s, id === 'face2' ? 1 : 0); return; }
  if (id.indexOf('gong') === 0) { gong(ctx, cx, cy, s, id === 'gong' ? 0 : (id === 'gong2' ? 1 : 2)); return; }
  if (id === 'sheng' || id === 'jing' || id === 'dan' || id === 'chou' || id === 'helm') {
    face(ctx, cx, cy + s * 0.18, s * 0.78, 0);
    if (id === 'sheng') { // scholar cap wings
      poly(ctx, [[cx - s * 0.4, cy - s * 0.42], [cx + s * 0.4, cy - s * 0.42], [cx + s * 0.3, cy - s * 0.72], [cx - s * 0.3, cy - s * 0.72]], 2.4, C_HI, true);
      line(ctx, cx - s * 0.4, cy - s * 0.5, cx - s * 0.95, cy - s * 0.85, 2.6, C_MD);
      line(ctx, cx + s * 0.4, cy - s * 0.5, cx + s * 0.95, cy - s * 0.85, 2.6, C_MD);
      disc(ctx, cx - s * 0.97, cy - s * 0.87, 4, C_HI); disc(ctx, cx + s * 0.97, cy - s * 0.87, 4, C_HI);
    } else if (id === 'jing') { // long beard strands
      for (i = -3; i <= 3; i++) poly(ctx, [[cx + i * s * 0.11, cy + s * 0.62], [cx + i * s * 0.16, cy + s * 1.05]], 2.2, i % 2 ? C_MD : C_DIM);
      arc(ctx, cx, cy - s * 0.5, s * 0.42, Math.PI, Math.PI * 2, 3, C_HI);
    } else if (id === 'dan') { // hair flower + phoenix pins
      for (i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; disc(ctx, cx + Math.cos(a) * s * 0.2, cy - s * 0.68 + Math.sin(a) * s * 0.2, s * 0.13, 'rgba(125,255,158,0.6)'); }
      disc(ctx, cx, cy - s * 0.68, s * 0.11, C_HI);
      line(ctx, cx - s * 0.2, cy - s * 0.6, cx - s * 0.85, cy - s * 0.95, 2.2, C_MD);
      line(ctx, cx + s * 0.2, cy - s * 0.6, cx + s * 0.85, cy - s * 0.95, 2.2, C_MD);
      disc(ctx, cx - s * 0.88, cy - s * 0.97, 4, C_HI); disc(ctx, cx + s * 0.88, cy - s * 0.97, 4, C_HI);
    } else if (id === 'chou') { // white nose patch
      rr(ctx, cx - s * 0.2, cy + s * 0.02, s * 0.4, s * 0.3, 8); ctx.fillStyle = 'rgba(125,255,158,0.75)'; ctx.fill();
      arc(ctx, cx, cy - s * 0.55, s * 0.35, Math.PI * 1.1, Math.PI * 1.9, 2.6, C_MD);
    } else { // helm: pheasant-tail feathers
      arc(ctx, cx, cy - s * 0.42, s * 0.45, Math.PI, Math.PI * 2, 3.4, C_HI);
      ctx.beginPath(); ctx.moveTo(cx - s * 0.3, cy - s * 0.8); ctx.quadraticCurveTo(cx - s * 1.15, cy - s * 1.25, cx - s * 1.2, cy - s * 0.2);
      ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.3, cy - s * 0.8); ctx.quadraticCurveTo(cx + s * 1.15, cy - s * 1.25, cx + s * 1.2, cy - s * 0.2);
      ctx.stroke();
      for (i = 1; i <= 3; i++) { disc(ctx, cx - s * (0.55 + i * 0.2), cy - s * (0.95 - i * 0.14), 3, C_DIM); disc(ctx, cx + s * (0.55 + i * 0.2), cy - s * (0.95 - i * 0.14), 3, C_DIM); }
    }
    return;
  }
  if (id === 'roles' || id === 'roles2') { // four role masks in a row
    var chars = ['生', '旦', '净', '丑'];
    for (i = 0; i < 4; i++) {
      var mx = cx - s * 1.05 + i * s * 0.7, hot = (id === 'roles' ? i === 0 : i === 1);
      ctx.beginPath(); ctx.ellipse(mx, cy, s * 0.3, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
      disc(ctx, mx - s * 0.12, cy - s * 0.08, 2.6, C_HI); disc(ctx, mx + s * 0.12, cy - s * 0.08, 2.6, C_HI);
      arc(ctx, mx, cy + s * 0.14, s * 0.14, Math.PI * 0.15, Math.PI * 0.85, 2.2, C_MD);
      textC(ctx, chars[i], mx, cy + s * 0.78, (hot ? 'bold ' : '') + '15px sans-serif', hot ? C_HI : C_DIM);
    }
    return;
  }
  if (id.indexOf('abacus') === 0) {
    rr(ctx, cx - s * 0.95, cy - s * 0.62, s * 1.9, s * 1.24, 8); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, cx - s * 0.95, cy - s * 0.18, cx + s * 0.95, cy - s * 0.18, 2.4, C_MD);
    for (i = 0; i < 7; i++) {
      var ax = cx - s * 0.78 + i * s * 0.26;
      line(ctx, ax, cy - s * 0.62, ax, cy + s * 0.62, 1.2, C_FAINT);
      disc(ctx, ax, cy - s * 0.4 + (i % 2) * s * 0.12, s * 0.1, C_MD);
      disc(ctx, ax, cy + s * 0.12 + (i % 3) * s * 0.16, s * 0.1, i === 3 ? C_HI : C_DIM);
      disc(ctx, ax, cy + s * 0.48, s * 0.1, C_DIM);
    }
    return;
  }
  if (id === 'scroll' || id === 'brush') {
    if (id === 'scroll') {
      rr(ctx, cx - s * 0.62, cy - s * 0.8, s * 1.24, s * 1.6, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
      line(ctx, cx - s * 0.75, cy - s * 0.8, cx + s * 0.75, cy - s * 0.8, 4, C_MD);
      line(ctx, cx - s * 0.75, cy + s * 0.8, cx + s * 0.75, cy + s * 0.8, 4, C_MD);
      textC(ctx, '？', cx, cy + s * 0.32, 'bold ' + Math.round(s * 0.95) + 'px sans-serif', C_HI);
    } else {
      face(ctx, cx - s * 0.35, cy, s * 0.72, 1);
      line(ctx, cx + s * 0.75, cy - s * 0.95, cx + s * 0.3, cy + s * 0.25, 5, C_MD); // brush handle
      poly(ctx, [[cx + s * 0.3, cy + s * 0.25], [cx + s * 0.14, cy + s * 0.62], [cx + s * 0.46, cy + s * 0.5]], 2.4, C_HI, true);
      ring(ctx, cx + s * 0.55, cy + s * 0.78, s * 0.22, 2.2, C_MD); disc(ctx, cx + s * 0.55, cy + s * 0.78, s * 0.1, C_DIM);
    }
    return;
  }
  if (id === 'voice') { // open mouth with sound arcs rising
    face(ctx, cx - s * 0.3, cy, s * 0.75, 0);
    ctx.beginPath(); ctx.ellipse(cx - s * 0.3, cy + s * 0.42, s * 0.16, s * 0.22, 0, 0, Math.PI * 2);
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 3; i++) arc(ctx, cx + s * 0.25, cy + s * 0.3, s * (0.3 + i * 0.26), -0.9, 0.9, 2.6 - i * 0.4, i === 0 ? C_HI : C_DIM);
    wave(ctx, cy - s * 0.95, cx - s * 0.9, cx + s * 0.9, 'rgba(125,255,158,0.5)', 2, 6);
    return;
  }
  // sleeve / sleeve2 / knot: flowing sleeve ribbons from a cuff
  rr(ctx, cx - s * 1.05, cy - s * 0.55, s * 0.42, s * 0.62, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - s * 0.63, cy - s * 0.45);
  ctx.bezierCurveTo(cx + s * 0.1, cy - s * 1.15, cx + s * 0.95, cy - s * 0.75, cx + s * 1.05, cy - s * 0.1);
  ctx.strokeStyle = 'rgba(125,255,158,0.8)'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - s * 0.63, cy + s * 0.0);
  ctx.bezierCurveTo(cx + s * 0.2, cy + s * 0.75, cx + s * 0.8, cy + s * 0.95, cx + s * 1.1, cy + s * 0.55);
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 11; ctx.stroke();
  if (id === 'knot') { ring(ctx, cx + s * 0.45, cy + s * 0.05, s * 0.3, 3, C_HI); ring(ctx, cx + s * 0.45, cy + s * 0.05, s * 0.15, 2.4, C_MD); }
}
function pips(ctx, cx, y, total, done, hot) {
  var gap = Math.min(26, 300 / Math.max(total, 1)), x0 = cx - gap * (total - 1) / 2;
  for (var i = 0; i < total; i++) {
    var x = x0 + i * gap;
    if (i < done) disc(ctx, x, y, 6, C_HI);
    else if (i === hot) ring(ctx, x, y, 7, 2.2, C_HI);
    else ring(ctx, x, y, 5, 1.6, C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var d = page.data || {}, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var idx = page._idx || 0;
    sleeves(ctx, idx, false);
    textC(ctx, NAMES[idx], 226, 112, 'bold 24px sans-serif', C_HI);
    var best = (st && st.best && st.best[String(idx)]) ? st.best[String(idx)] : null;
    textC(ctx, (best ? '最佳 ' + best + ' · ' : '') + '已结算 ' + ((st && st.records) ? st.records.length : 0) + ' 条', 226, 140, '13px sans-serif', C_MD);
    textC(ctx, '水袖环上 ' + (idx + 1) + ' / 20', 226, 162, '12px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    if (gi === 19) sleeves(ctx, -1, true);
    else { // side drapes + footlights, emblem centre-left
      for (var i = 0; i < 9; i++) arc(ctx, 28 + i * 50, 2, 27, 0, Math.PI, 2, 'rgba(64,255,94,0.35)');
      line(ctx, 0, 210, 452, 210, 2.2, 'rgba(64,255,94,0.45)');
      for (i = 0; i < 8; i++) disc(ctx, 46 + i * 52, 218, 3, 'rgba(125,255,158,0.5)');
    }
    var k = KIND[gi], den = DEN[gi], done = 0, hotPip = -1;
    if (k === 'count') { done = page._count || 0; hotPip = done; }
    else if (k === 'dir') { done = page._round || 0; hotPip = done; }
    else if (k === 'step') { done = page._step || 0; hotPip = done; }
    else { done = page._done ? 1 : 0; }
    if (gi !== 19) symbol(ctx, SYM[gi], 128, 108, 62);
    // progress arc around emblem (or centre knot for g20)
    var acx = gi === 19 ? 226 : 128, frac = den ? Math.min(done / den, 1) : 0;
    arc(ctx, acx, gi === 19 ? 116 : 108, gi === 19 ? 34 : 92, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 4, C_HI);
    arc(ctx, acx, gi === 19 ? 116 : 108, gi === 19 ? 34 : 92, -Math.PI / 2 + frac * Math.PI * 2, Math.PI * 1.5, 1.6, C_FAINT);
    textC(ctx, NAMES[gi], gi === 19 ? 226 : 336, 40, 'bold 19px sans-serif', C_HI);
    if (k === 'quiz') {
      textC(ctx, String(d.r0 || ''), 336, 66, '13px sans-serif', C_MD);
      for (var q = 0; q < 3; q++) {
        var ox = 262 + q * 74, oy = 118, sel = (page._opt || 0) === q;
        ctx.beginPath(); ctx.ellipse(ox, oy, 30, 38, 0, 0, Math.PI * 2);
        ctx.fillStyle = sel ? C_FILL2 : C_FILL; ctx.fill();
        ctx.strokeStyle = sel ? C_HI : C_DIM; ctx.lineWidth = sel ? 3 : 1.8; ctx.stroke();
        disc(ctx, ox - 11, oy - 14, 3, C_HI); disc(ctx, ox + 11, oy - 14, 3, C_HI);
        arc(ctx, ox, oy + 8, 13, Math.PI * 0.15, Math.PI * 0.85, 2.4, C_MD);
        textC(ctx, String(d['r' + (q + 1)] || '').replace(/^[>-] /, ''), ox, oy + 58, (sel ? 'bold 15px' : '13px') + ' sans-serif', sel ? C_HI : C_DIM);
      }
      textC(ctx, page._done ? String(d.big || '') : '下一个换选项 · 计数定答', 336, 200, '13px sans-serif', C_MD);
    } else if (k === 'dir') {
      var zones = ['左', '中', '右'];
      for (var z = 0; z < 3; z++) {
        var zx = 262 + z * 74, isZone = (page._zone || 1) === z;
        person(ctx, zx, 150, 30, isZone ? C_HI : C_DIM);
        if (isZone) ring(ctx, zx, 104, 24, 2.2, C_HI);
        textC(ctx, zones[z], zx, 178, (isZone ? 'bold 16px' : '14px') + ' sans-serif', isZone ? C_HI : C_DIM);
      }
      textC(ctx, page._done ? '已结算 ' + String(d.big || '') : '目标 ' + String(d.big || '') + ' · 命中 ' + (page._hits || 0), 336, 70, 'bold 16px sans-serif', C_MD);
      pips(ctx, 336, 200, den, done, hotPip);
    } else if (k === 'step') {
      for (var sp = 0; sp < 5; sp++) {
        var sx = 252 + sp * 42, sy = 118 - Math.sin(sp / 4 * Math.PI) * 34, cur = sp === (page._step || 0), fin = sp < (page._step || 0);
        if (sp < 4) line(ctx, sx, sy, sx + 42, 118 - Math.sin((sp + 1) / 4 * Math.PI) * 34, 2, C_FAINT);
        disc(ctx, sx, sy, cur ? 11 : 8, fin || cur ? C_HI : 'rgba(64,255,94,0.4)');
        if (cur) ring(ctx, sx, sy, 17, 2, C_HI);
        textC(ctx, String(sp + 1), sx, sy + 30, '12px sans-serif', cur ? C_HI : C_DIM);
      }
      textC(ctx, String(d.big || ''), 336, 76, 'bold 18px sans-serif', C_MD);
      pips(ctx, 336, 200, den, done, hotPip);
    } else { // count (incl. g20)
      textC(ctx, String(d.big || ''), gi === 19 ? 226 : 336, gi === 19 ? 176 : 96, 'bold 26px sans-serif', C_HI);
      if (gi === 19) textC(ctx, '双袖收束 · 已结算 ' + ((st && st.records) ? st.records.length : 0) + ' 条', 226, 200, '13px sans-serif', C_MD);
      else pips(ctx, 336, 150, den, done, hotPip);
      if (gi !== 19) textC(ctx, String(d.r3 || ''), 336, 190, '13px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
