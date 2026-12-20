import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: ignored, never ledgered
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

// Tangram board: the current picture is drawn as a silhouette built from
// angular tangram-like facets, the seven pieces sit in a tray along the
// bottom, and the piece in hand lifts and brightens. On the play page the
// silhouette is a dashed target and the piece in hand hovers over the
// candidate slot the head is pointing at; the answer slot is never shown.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['天鹅', '帆船', '房子', '猫', '狗', '兔子', '山', '桥', '人跑步', '蝴蝶', '鱼', '宝塔'];
// seven pieces in tray-local coordinates (two large triangles, one medium,
// two small, square, parallelogram), each [points, width]
var PIECES = [
  [[0, 26], [52, 26], [26, 0]],
  [[0, 26], [52, 26], [26, 0]],
  [[0, 26], [38, 26], [19, 7]],
  [[0, 26], [26, 26], [13, 13]],
  [[0, 26], [26, 26], [13, 13]],
  [[6, 26], [32, 26], [32, 0], [6, 0]],
  [[10, 26], [42, 26], [32, 6], [0, 6]]
];
function pieceAt(ctx, i, x, y, s, hot, filled) {
  var pts = PIECES[i].map(function (p) { return [x + p[0] * s, y + (p[1] - 26) * s]; });
  if (filled || hot) fillPoly(ctx, pts, hot ? 'rgba(125,255,158,0.4)' : C_FILL2);
  poly(ctx, pts, hot ? 2.6 : 1.6, hot ? C_HI : C_DIM, true);
}
function tray(ctx, hotIdx, lift) {
  var x = 40, i;
  line(ctx, 14, 212, 438, 212, 1.6, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 7; i++) {
    var w = (i < 2 ? 52 : (i === 2 ? 38 : (i < 5 ? 26 : (i === 5 ? 38 : 42))));
    var hot = i === hotIdx;
    pieceAt(ctx, i, x, 208 - (hot ? lift : 0), 0.92, hot, false);
    if (hot) line(ctx, x + 4, 210, x + w * 0.92 - 4, 210, 2, 'rgba(125,255,158,0.6)');
    x += w * 0.92 + 24;
  }
}
function dashed(ctx, pts, color) {
  for (var i = 0; i < pts.length; i++) {
    var a = pts[i], b = pts[(i + 1) % pts.length];
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    for (var t = 0; t < len; t += 12) {
      var t2 = Math.min(t + 7, len);
      line(ctx, a[0] + dx * t / len, a[1] + dy * t / len, a[0] + dx * t2 / len, a[1] + dy * t2 / len, 2, color);
    }
  }
}
// silhouette of picture i inside box (cx,cy,half-width w, half-height h).
// mode: 'solid' filled facets, 'dash' dashed target outline.
function silhouette(ctx, i, cx, cy, w, h, mode) {
  var c = mode === 'dash' ? 'rgba(125,255,158,0.75)' : C_MD;
  var f = mode === 'dash' ? null : 'rgba(64,255,94,0.16)';
  function P(pts, close) {
    var q = pts.map(function (p) { return [cx + p[0] * w, cy + p[1] * h]; });
    if (mode === 'dash') { if (close) dashed(ctx, q, c); else poly(ctx, q, 2, c, false); }
    else { if (f && close) fillPoly(ctx, q, f); poly(ctx, q, 2.2, c, !!close); }
  }
  function LN(x1, y1, x2, y2) { line(ctx, cx + x1 * w, cy + y1 * h, cx + x2 * w, cy + y2 * h, 2.2, c); }
  function CR(x, y, r) { ring(ctx, cx + x * w, cy + y * h, r * w, 2.2, c); }
  function AR(x, y, r, a0, a1) { arc(ctx, cx + x * w, cy + y * h, r * w, a0, a1, 2.2, c); }
  if (i === 0) { // swan: body, S neck, beak, wing facet
    P([[-0.9, 0.45], [-0.35, 0.05], [0.55, 0.1], [0.95, 0.5], [0.5, 0.8], [-0.55, 0.8]], true);
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(cx + 0.55 * w, cy + 0.25 * h);
    ctx.bezierCurveTo(cx + 0.95 * w, cy - 0.1 * h, cx + 0.35 * w, cy - 0.35 * h, cx + 0.62 * w, cy - 0.72 * h);
    ctx.stroke();
    CR(0.68, -0.78, 0.13); P([[0.8, -0.82], [1.05, -0.72], [0.79, -0.66]], true);
    P([[-0.5, 0.55], [0.05, 0.18], [0.45, 0.55]], true);
    LN(-0.95, 0.95, 0.95, 0.95);
  } else if (i === 1) { // sailboat: hull, mast, two sails
    P([[-0.95, 0.45], [0.95, 0.45], [0.6, 0.85], [-0.55, 0.85]], true);
    LN(0, 0.45, 0, -0.9);
    P([[0.06, -0.88], [0.06, 0.3], [0.78, 0.3]], true);
    P([[-0.06, -0.7], [-0.06, 0.3], [-0.62, 0.3]], true);
    P([[0, -0.9], [0.34, -0.8], [0, -0.7]], true);
    wave(ctx, cy + 1.0 * h, cx - w, cx + w, 'rgba(64,255,94,0.5)', 1.8, 3);
  } else if (i === 2) { // house: roof, walls, door, window
    P([[-1, -0.15], [0, -0.9], [1, -0.15]], true);
    P([[-0.72, -0.15], [0.72, -0.15], [0.72, 0.85], [-0.72, 0.85]], true);
    P([[-0.18, 0.85], [-0.18, 0.25], [0.22, 0.25], [0.22, 0.85]], true);
    P([[-0.58, 0.05], [-0.34, 0.05], [-0.34, 0.3], [-0.58, 0.3]], true);
    LN(0.45, -0.55, 0.45, -0.15);
  } else if (i === 3) { // cat: head, ears, whiskers, tail
    CR(0, 0.05, 0.62);
    P([[-0.55, -0.35], [-0.62, -0.9], [-0.12, -0.55]], true);
    P([[0.55, -0.35], [0.62, -0.9], [0.12, -0.55]], true);
    disc(ctx, cx - 0.22 * w, cy - 0.05 * h, 3, c); disc(ctx, cx + 0.22 * w, cy - 0.05 * h, 3, c);
    LN(-0.95, 0.18, -0.35, 0.28); LN(-0.95, 0.42, -0.35, 0.36);
    LN(0.95, 0.18, 0.35, 0.28); LN(0.95, 0.42, 0.35, 0.36);
    ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath();
    ctx.moveTo(cx + 0.55 * w, cy + 0.55 * h);
    ctx.quadraticCurveTo(cx + 1.05 * w, cy + 0.5 * h, cx + 0.95 * w, cy - 0.05 * h); ctx.stroke();
  } else if (i === 4) { // dog: head, floppy ear, snout
    CR(-0.1, -0.1, 0.58);
    P([[-0.62, -0.55], [-0.95, 0.25], [-0.45, 0.35]], true);
    P([[0.32, -0.05], [0.95, 0.12], [0.9, 0.45], [0.3, 0.42]], true);
    disc(ctx, cx + 0.88 * w, cy + 0.2 * h, 4, c);
    disc(ctx, cx + 0.05 * w, cy - 0.28 * h, 3, c);
    P([[-0.45, 0.75], [0.55, 0.75], [0.75, 0.95], [-0.65, 0.95]], true);
  } else if (i === 5) { // rabbit: long ears, head, eye
    ctx.strokeStyle = c; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx - 0.28 * w, cy - 0.55 * h, 0.16 * w, 0.45 * h, -0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 0.22 * w, cy - 0.58 * h, 0.16 * w, 0.45 * h, 0.18, 0, Math.PI * 2); ctx.stroke();
    CR(0, 0.35, 0.55);
    disc(ctx, cx + 0.2 * w, cy + 0.25 * h, 3, c);
    P([[0.42, 0.48], [0.62, 0.55], [0.42, 0.62]], true);
    LN(-0.5, 0.92, 0.55, 0.92);
  } else if (i === 6) { // mountain: two peaks, snow caps, sun
    P([[-1, 0.85], [-0.35, -0.55], [0.15, 0.25], [0.55, -0.85], [1, 0.85]], true);
    P([[-0.52, -0.22], [-0.35, -0.55], [-0.18, -0.22], [-0.35, -0.34]], true);
    P([[0.38, -0.5], [0.55, -0.85], [0.72, -0.5], [0.55, -0.62]], true);
    CR(-0.72, -0.68, 0.16);
  } else if (i === 7) { // bridge: arched deck, pillars, arch hole
    ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath();
    ctx.moveTo(cx - w, cy + 0.25 * h);
    ctx.quadraticCurveTo(cx, cy - 0.55 * h, cx + w, cy + 0.25 * h); ctx.stroke();
    LN(-1, 0.25, -1, 0.8); LN(1, 0.25, 1, 0.8); LN(-1, 0.8, 1, 0.8);
    AR(0, 0.8, 0.42, Math.PI, Math.PI * 2);
    LN(-0.62, -0.02, -0.62, 0.8); LN(0.62, -0.02, 0.62, 0.8);
    for (var k = -2; k <= 2; k++) LN(k * 0.36, -0.28 - (2 - Math.abs(k)) * 0.05, k * 0.36, -0.05);
    wave(ctx, cy + 0.95 * h, cx - w, cx + w, 'rgba(64,255,94,0.5)', 1.8, 3);
  } else if (i === 8) { // runner: head, leaning torso, bent limbs
    CR(0.42, -0.72, 0.17);
    LN(0.34, -0.55, -0.05, 0.05);
    LN(0.2, -0.35, 0.72, -0.12); LN(0.72, -0.12, 0.55, 0.22);
    LN(0.2, -0.35, -0.38, -0.5); LN(-0.38, -0.5, -0.62, -0.12);
    LN(-0.05, 0.05, 0.55, 0.38); LN(0.55, 0.38, 0.42, 0.88);
    LN(-0.05, 0.05, -0.55, 0.42); LN(-0.55, 0.42, -0.95, 0.3);
    LN(-1, 0.95, 1, 0.95);
  } else if (i === 9) { // butterfly: four wings, body, antennae
    ctx.strokeStyle = c; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx - 0.52 * w, cy - 0.38 * h, 0.48 * w, 0.34 * h, -0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 0.52 * w, cy - 0.38 * h, 0.48 * w, 0.34 * h, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 0.45 * w, cy + 0.42 * h, 0.4 * w, 0.3 * h, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 0.45 * w, cy + 0.42 * h, 0.4 * w, 0.3 * h, -0.5, 0, Math.PI * 2); ctx.stroke();
    LN(0, -0.55, 0, 0.75); CR(0, -0.68, 0.13);
    ctx.beginPath(); ctx.moveTo(cx, cy - 0.78 * h);
    ctx.quadraticCurveTo(cx - 0.35 * w, cy - 1.05 * h, cx - 0.55 * w, cy - 0.92 * h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 0.78 * h);
    ctx.quadraticCurveTo(cx + 0.35 * w, cy - 1.05 * h, cx + 0.55 * w, cy - 0.92 * h); ctx.stroke();
    disc(ctx, cx - 0.55 * w, cy - 0.38 * h, 3.5, c); disc(ctx, cx + 0.55 * w, cy - 0.38 * h, 3.5, c);
  } else if (i === 10) { // fish: lens body, tail, fin, eye
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.moveTo(cx - 0.95 * w, cy);
    ctx.quadraticCurveTo(cx - 0.1 * w, cy - 0.75 * h, cx + 0.55 * w, cy);
    ctx.quadraticCurveTo(cx - 0.1 * w, cy + 0.75 * h, cx - 0.95 * w, cy); ctx.stroke();
    P([[0.55, 0], [1, -0.55], [1, 0.55]], true);
    P([[-0.15, -0.32], [0.15, -0.72], [0.3, -0.25]], true);
    disc(ctx, cx - 0.62 * w, cy - 0.12 * h, 3.5, c);
    AR(-0.35, 0, 0.3, -1.1, 1.1);
    wave(ctx, cy + 0.9 * h, cx - w, cx + w, 'rgba(64,255,94,0.5)', 1.8, 3);
  } else { // pagoda: stacked eaves, finial, door
    LN(0, -0.95, 0, -0.72); disc(ctx, cx, cy - 0.98 * h, 3.5, c);
    var tiers = [[0.42, -0.72], [0.62, -0.3], [0.82, 0.14], [1, 0.58]];
    for (var t = 0; t < 4; t++) {
      var tw = tiers[t][0], ty = tiers[t][1];
      P([[-tw, ty + 0.16], [-tw * 0.72, ty], [tw * 0.72, ty], [tw, ty + 0.16], [tw * 0.8, ty + 0.24], [-tw * 0.8, ty + 0.24]], true);
      LN(-tw * 0.62, ty + 0.24, -tw * 0.62, ty + 0.42);
      LN(tw * 0.62, ty + 0.24, tw * 0.62, ty + 0.42);
    }
    P([[-0.14, 0.95], [-0.14, 0.68], [0.14, 0.68], [0.14, 0.95]], true);
  }
}
var SLOT_POS = [[226, 30], [392, 96], [226, 168], [60, 96]];
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    silhouette(ctx, idx, 168, 92, 104, 74, 'solid');
    textC(ctx, NAMES[idx], 168, 34, 'bold 22px sans-serif', C_HI);
    text(ctx, '第 ' + (idx + 1) + ' / 12 幅', 330, 52, '13px sans-serif', C_MD);
    text(ctx, '最佳 ' + ((st && st.best) || 0) + ' 分', 330, 76, '13px sans-serif', C_MD);
    text(ctx, '记录 ' + ((st && st.records) ? st.records.length : 0) + ' 局', 330, 100, '13px sans-serif', C_MD);
    // twelve picture ticks: current one bright
    for (i = 0; i < 12; i++) {
      var tx = 322 + (i % 6) * 20, ty = 122 + Math.floor(i / 6) * 22;
      fillPoly(ctx, [[tx, ty + 12], [tx + 14, ty + 12], [tx + 7, ty]], i === idx ? C_HI : 'rgba(64,255,94,0.3)');
    }
    tray(ctx, idx % 7, 9);
  } else if (kind === 'play') {
    var qi = Math.min(page._qi || 0, 11), sel = page._sel || 0;
    if (page._done) {
      silhouette(ctx, 11, 150, 92, 92, 76, 'solid');
      textC(ctx, '结算 ' + (page._score || 0) + ' / 12', 330, 78, 'bold 24px sans-serif', C_HI);
      textC(ctx, '拼对 ' + (page._score || 0) + ' 幅', 330, 108, '14px sans-serif', C_MD);
      tray(ctx, (page._score || 0) % 7, 9);
    } else {
      silhouette(ctx, qi, 226, 96, 104, 68, 'dash');
      textC(ctx, NAMES[qi], 92, 28, 'bold 18px sans-serif', C_HI);
      // candidate slots around the target; piece in hand hovers at chosen slot
      for (i = 0; i < 4; i++) {
        var sp = SLOT_POS[i], hot = i === sel;
        ring(ctx, sp[0], sp[1], hot ? 17 : 12, hot ? 2.4 : 1.4, hot ? C_HI : C_DIM);
        textC(ctx, String(i + 1), sp[0], sp[1] + 5, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
      }
      pieceAt(ctx, qi % 7, SLOT_POS[sel][0] - 20, SLOT_POS[sel][1] + 34, 0.8, true, true);
      tray(ctx, qi % 7, 0);
      // progress: twelve small triangles, finished ones filled
      for (i = 0; i < 12; i++) {
        var py = 44 + i * 13;
        fillPoly(ctx, [[16, py + 10], [30, py + 10], [23, py]], i < qi ? C_MD : (i === qi ? C_HI : 'rgba(64,255,94,0.25)'));
      }
      text(ctx, '已对 ' + (page._score || 0), 386, 196, '12px sans-serif', C_MD);
    }
  } else {
    var recs = recordsOf(page);
    textC(ctx, '拼成的图形 ' + recs.length + ' 局', 226, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      silhouette(ctx, 2, 226, 110, 96, 68, 'dash');
      textC(ctx, '还没有记录 · 先拼完 12 幅', 226, 196, '13px sans-serif', C_DIM);
    } else {
      var last = recs.slice(-6);
      for (i = 0; i < last.length; i++) {
        var gx = 62 + (i % 3) * 164, gy = 78 + Math.floor(i / 3) * 80;
        silhouette(ctx, (i * 2 + 1) % 12, gx, gy, 52, 38, 'solid');
        var sc = (typeof last[i].score === 'number') ? last[i].score : 0;
        textC(ctx, sc + ' / 12', gx, gy + 56, 'bold 13px sans-serif', C_HI);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
