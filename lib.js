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
// GlobalHook is the host prefix sent before every Simulator action: it is
// explicitly ignored here and never ledgered, so a swipe cannot execute.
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


// Kite and reel: the chosen kite flies large in the sky with the other five
// small around it, string running down to the reel; on the play page three
// clouds are the direction seats, the target cloud is ringed, the kite
// leans to the cloud your head points at and every hit ties a ribbon bow
// on its tail; records hang as small diamond kites under a tail whose
// ribbon count is the best score (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['蝴蝶风筝', '老鹰风筝', '龙风筝', '金鱼风筝', '燕子风筝', '蜈蚣风筝'];
var TARGETS = ['左', '右', '中', '左', '中', '右', '右', '左', '中', '右'];
var DIRS = ['左', '中', '右'];
function cloud(ctx, x, y, s, c, fill) {
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.32);
  ctx.quadraticCurveTo(x - s * 1.05, y - s * 0.28, x - s * 0.55, y - s * 0.3);
  ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.85, x, y - s * 0.82);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.9, x + s * 0.58, y - s * 0.32);
  ctx.quadraticCurveTo(x + s * 1.05, y - s * 0.24, x + s, y + s * 0.32);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.05);
  ctx.quadraticCurveTo(x, y - s * 0.22, x + s * 0.52, y + s * 0.05);
  ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
}
function bow(ctx, x, y, s, c) {
  fillPoly(ctx, [[x, y], [x - s, y - s * 0.62], [x - s, y + s * 0.62]], C_FILL2);
  poly(ctx, [[x, y], [x - s, y - s * 0.62], [x - s, y + s * 0.62]], 1.6, c, true);
  fillPoly(ctx, [[x, y], [x + s, y - s * 0.62], [x + s, y + s * 0.62]], C_FILL2);
  poly(ctx, [[x, y], [x + s, y - s * 0.62], [x + s, y + s * 0.62]], 1.6, c, true);
  disc(ctx, x, y, s * 0.24, c);
  line(ctx, x, y + s * 0.2, x - s * 0.5, y + s * 1.05, 1.5, c);
  line(ctx, x, y + s * 0.2, x + s * 0.5, y + s * 1.05, 1.5, c);
}
function kite(ctx, x, y, s, kind, c) {
  var i;
  if (kind === 0) { // butterfly: two wing pairs, body, antennae
    var wings = [[-0.95, -0.55, 0.62, 0.42, -0.6], [0.95, -0.55, 0.62, 0.42, 0.6], [-0.8, 0.5, 0.5, 0.36, 0.5], [0.8, 0.5, 0.5, 0.36, -0.5]];
    for (i = 0; i < wings.length; i++) {
      ctx.beginPath();
      ctx.ellipse(x + wings[i][0] * s, y + wings[i][1] * s, wings[i][2] * s, wings[i][3] * s, wings[i][4], 0, Math.PI * 2);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      ring(ctx, x + wings[i][0] * s, y + wings[i][1] * s, s * 0.16, 1.4, c);
    }
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.17, s * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    ring(ctx, x, y - s * 0.95, s * 0.2, 2, c);
    ctx.strokeStyle = c; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - s * 0.08, y - s * 1.1);
    ctx.quadraticCurveTo(x - s * 0.5, y - s * 1.5, x - s * 0.72, y - s * 1.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.08, y - s * 1.1);
    ctx.quadraticCurveTo(x + s * 0.5, y - s * 1.5, x + s * 0.72, y - s * 1.42); ctx.stroke();
    disc(ctx, x - s * 0.74, y - s * 1.42, 2.6, c); disc(ctx, x + s * 0.74, y - s * 1.42, 2.6, c);
  } else if (kind === 1) { // eagle: swept wings, hooked beak, fan tail
    fillPoly(ctx, [[x, y - s * 0.5], [x - s * 1.7, y - s * 1.05], [x - s * 1.35, y - s * 0.35], [x - s * 1.55, y + s * 0.05], [x - s * 0.95, y + s * 0.1], [x - s * 0.4, y + s * 0.55], [x + s * 0.4, y + s * 0.55], [x + s * 0.95, y + s * 0.1], [x + s * 1.55, y + s * 0.05], [x + s * 1.35, y - s * 0.35], [x + s * 1.7, y - s * 1.05]], C_FILL2);
    poly(ctx, [[x, y - s * 0.5], [x - s * 1.7, y - s * 1.05], [x - s * 1.35, y - s * 0.35], [x - s * 1.55, y + s * 0.05], [x - s * 0.95, y + s * 0.1], [x - s * 0.4, y + s * 0.55], [x + s * 0.4, y + s * 0.55], [x + s * 0.95, y + s * 0.1], [x + s * 1.55, y + s * 0.05], [x + s * 1.35, y - s * 0.35], [x + s * 1.7, y - s * 1.05]], 2.2, c, true);
    for (i = -2; i <= 2; i++) line(ctx, x + i * s * 0.16, y + s * 0.5, x + i * s * 0.34, y + s * 1.05, 2, c);
    arc(ctx, x, y + s * 1.02, s * 0.72, 0.25, Math.PI - 0.25, 2, c);
    ring(ctx, x, y - s * 0.62, s * 0.3, 2.2, c);
    poly(ctx, [[x + s * 0.24, y - s * 0.66], [x + s * 0.58, y - s * 0.5], [x + s * 0.26, y - s * 0.4]], 2, c, true);
    disc(ctx, x + s * 0.08, y - s * 0.68, 2.6, c);
    arc(ctx, x - s * 0.85, y - s * 0.42, s * 0.5, 3.6, 5.9, 1.5, c);
    arc(ctx, x + s * 0.85, y - s * 0.42, s * 0.5, 3.5, 5.8, 1.5, c);
  } else if (kind === 2) { // dragon: serpentine body, horned head, fins
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.34; ctx.beginPath();
    ctx.moveTo(x - s * 1.35, y + s * 0.75);
    ctx.bezierCurveTo(x - s * 0.7, y - s * 0.55, x + s * 0.1, y + s * 0.85, x + s * 0.75, y - s * 0.35);
    ctx.strokeStyle = C_FILL2; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = c; ctx.beginPath();
    ctx.moveTo(x - s * 1.35, y + s * 0.58);
    ctx.bezierCurveTo(x - s * 0.7, y - s * 0.72, x + s * 0.1, y + s * 0.68, x + s * 0.75, y - s * 0.52);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 1.35, y + s * 0.92);
    ctx.bezierCurveTo(x - s * 0.7, y - s * 0.38, x + s * 0.1, y + s * 1.02, x + s * 0.75, y - s * 0.18);
    ctx.stroke();
    for (i = 0; i < 5; i++) { // dorsal fins along the spine
      var fx = x - s * 1.05 + i * s * 0.44, fy = y + Math.sin(i * 1.7) * s * 0.42 - s * 0.18;
      poly(ctx, [[fx, fy], [fx + s * 0.16, fy - s * 0.34], [fx + s * 0.34, fy + s * 0.05]], 1.7, c, true);
    }
    // head with horns, whiskers, jaw
    ring(ctx, x + s * 0.98, y - s * 0.48, s * 0.34, 2.4, c);
    poly(ctx, [[x + s * 0.82, y - s * 0.76], [x + s * 0.6, y - s * 1.18], [x + s * 1.02, y - s * 0.88]], 2, c, true);
    poly(ctx, [[x + s * 1.14, y - s * 0.78], [x + s * 1.18, y - s * 1.22], [x + s * 1.32, y - s * 0.8]], 2, c, true);
    disc(ctx, x + s * 1.06, y - s * 0.56, 3, c);
    poly(ctx, [[x + s * 1.24, y - s * 0.42], [x + s * 1.62, y - s * 0.3], [x + s * 1.24, y - s * 0.18]], 2, c, true);
    ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x + s * 1.3, y - s * 0.24);
    ctx.quadraticCurveTo(x + s * 1.7, y - s * 0.05, x + s * 1.78, y + s * 0.3); ctx.stroke();
    poly(ctx, [[x - s * 1.35, y + s * 0.75], [x - s * 1.75, y + s * 0.45], [x - s * 1.62, y + s * 1.05]], 2, c, true);
  } else if (kind === 3) { // goldfish: round body, flowing tail fins, bubble
    fillPoly(ctx, [[x - s * 0.3, y], [x - s * 1.55, y - s * 0.95], [x - s * 1.25, y], [x - s * 1.55, y + s * 0.95]], C_FILL2);
    poly(ctx, [[x - s * 0.3, y], [x - s * 1.55, y - s * 0.95], [x - s * 1.25, y], [x - s * 1.55, y + s * 0.95]], 2.2, c, true);
    line(ctx, x - s * 0.35, y, x - s * 1.3, y - s * 0.55, 1.4, c);
    line(ctx, x - s * 0.35, y, x - s * 1.3, y + s * 0.55, 1.4, c);
    ctx.beginPath(); ctx.ellipse(x + s * 0.25, y, s * 0.85, s * 0.68, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    arc(ctx, x + s * 0.55, y, s * 0.5, -1.2, 1.2, 1.8, c);
    for (i = 0; i < 3; i++) arc(ctx, x - s * 0.15 + i * s * 0.34, y - s * 0.28, s * 0.2, 0.3, 2.8, 1.4, c);
    for (i = 0; i < 3; i++) arc(ctx, x - s * 0.15 + i * s * 0.34, y + s * 0.3, s * 0.2, 0.3, 2.8, 1.4, c);
    poly(ctx, [[x - s * 0.1, y - s * 0.62], [x + s * 0.35, y - s * 1.15], [x + s * 0.62, y - s * 0.55]], 2, c, true);
    poly(ctx, [[x + s * 0.1, y + s * 0.6], [x + s * 0.5, y + s * 1.05], [x + s * 0.7, y + s * 0.45]], 2, c, true);
    ring(ctx, x + s * 0.78, y - s * 0.22, s * 0.17, 2, c);
    disc(ctx, x + s * 0.78, y - s * 0.22, 2.8, c);
    ring(ctx, x + s * 1.35, y - s * 0.62, s * 0.14, 1.6, c);
    ring(ctx, x + s * 1.58, y - s * 0.95, s * 0.1, 1.4, c);
  } else if (kind === 4) { // swallow: forked tail, swept wings, belly arc
    fillPoly(ctx, [[x, y - s * 0.55], [x - s * 1.65, y - s * 0.95], [x - s * 1.15, y - s * 0.1], [x - s * 0.35, y + s * 0.35], [x - s * 0.55, y + s * 1.25], [x - s * 0.08, y + s * 0.62], [x + s * 0.55, y + s * 1.25], [x + s * 0.35, y + s * 0.35], [x + s * 1.15, y - s * 0.1], [x + s * 1.65, y - s * 0.95]], C_FILL2);
    poly(ctx, [[x, y - s * 0.55], [x - s * 1.65, y - s * 0.95], [x - s * 1.15, y - s * 0.1], [x - s * 0.35, y + s * 0.35], [x - s * 0.55, y + s * 1.25], [x - s * 0.08, y + s * 0.62], [x + s * 0.55, y + s * 1.25], [x + s * 0.35, y + s * 0.35], [x + s * 1.15, y - s * 0.1], [x + s * 1.65, y - s * 0.95]], 2.2, c, true);
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.05, s * 0.34, s * 0.62, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    arc(ctx, x, y + s * 0.28, s * 0.3, 0.2, Math.PI - 0.2, 1.7, c);
    ring(ctx, x, y - s * 0.68, s * 0.28, 2.2, c);
    poly(ctx, [[x - s * 0.1, y - s * 0.88], [x + s * 0.12, y - s * 1.22], [x + s * 0.2, y - s * 0.82]], 2, c, true);
    disc(ctx, x - s * 0.08, y - s * 0.72, 2.6, c); disc(ctx, x + s * 0.12, y - s * 0.72, 2.6, c);
    arc(ctx, x - s * 0.95, y - s * 0.45, s * 0.45, 3.7, 5.8, 1.5, c);
    arc(ctx, x + s * 0.95, y - s * 0.45, s * 0.45, 3.6, 5.7, 1.5, c);
  } else { // centipede: segmented chain with legs, head on top
    for (i = 6; i >= 0; i--) {
      var sy = y - s * 0.95 + i * s * 0.34, sx = x + Math.sin(i * 0.9) * s * 0.22;
      var sr = s * (0.34 - Math.abs(i - 2) * 0.028);
      disc(ctx, sx, sy, sr, C_FILL2); ring(ctx, sx, sy, sr, 2, c);
      if (i > 0) {
        line(ctx, sx - sr * 0.8, sy, sx - sr * 1.7, sy + s * 0.22, 1.8, c);
        line(ctx, sx + sr * 0.8, sy, sx + sr * 1.7, sy + s * 0.22, 1.8, c);
        line(ctx, sx - sr * 0.8, sy + s * 0.12, sx - sr * 1.55, sy + s * 0.38, 1.5, c);
        line(ctx, sx + sr * 0.8, sy + s * 0.12, sx + sr * 1.55, sy + s * 0.38, 1.5, c);
      }
    }
    var hx = x + Math.sin(0) * s * 0.22, hy = y - s * 0.95;
    disc(ctx, hx - s * 0.12, hy - s * 0.08, 2.8, c); disc(ctx, hx + s * 0.12, hy - s * 0.08, 2.8, c);
    ctx.strokeStyle = c; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(hx - s * 0.14, hy - s * 0.28);
    ctx.quadraticCurveTo(hx - s * 0.6, hy - s * 0.72, hx - s * 0.88, hy - s * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + s * 0.14, hy - s * 0.28);
    ctx.quadraticCurveTo(hx + s * 0.6, hy - s * 0.72, hx + s * 0.88, hy - s * 0.6); ctx.stroke();
  }
}
function reel(ctx, x, y, s, c) {
  // spool seen from the side: two flanges, wound string, crank handle
  line(ctx, x - s * 1.25, y + s * 0.95, x + s * 1.25, y + s * 0.95, 2.4, c);
  ctx.beginPath(); ctx.ellipse(x - s * 0.62, y, s * 0.3, s * 0.85, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + s * 0.62, y, s * 0.3, s * 0.85, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, x - s * 0.62, y - s * 0.62, x + s * 0.62, y - s * 0.62, 2, c);
  line(ctx, x - s * 0.62, y + s * 0.62, x + s * 0.62, y + s * 0.62, 2, c);
  for (var i = 0; i < 6; i++) {
    var wx2 = x - s * 0.42 + i * s * 0.17;
    line(ctx, wx2, y - s * 0.6, wx2 + s * 0.08, y + s * 0.6, 1.3, 'rgba(125,255,158,0.6)');
  }
  disc(ctx, x - s * 0.62, y, 3, c); disc(ctx, x + s * 0.62, y, 3, c);
  line(ctx, x + s * 0.78, y, x + s * 1.18, y - s * 0.42, 2.6, c);
  disc(ctx, x + s * 1.24, y - s * 0.5, s * 0.17, c);
}
function stringTo(ctx, x1, y1, x2, y2, sag) {
  ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 1.6; ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 + sag, (y1 + y2) / 2, x2, y2);
  ctx.stroke();
}
function tailWithBows(ctx, x, y, n, len, c) {
  // tail string curving down-left, one ribbon bow per hit / best point
  var pts = [];
  for (var i = 0; i <= 20; i++) {
    var t = i / 20;
    pts.push([x - t * len * 0.55 + Math.sin(t * 5.2) * 13, y + t * len]);
  }
  poly(ctx, pts, 1.7, 'rgba(125,255,158,0.7)');
  for (var b = 0; b < Math.min(n, 10); b++) {
    var bt = (b + 1) / 11, bi = Math.round(bt * 20);
    bow(ctx, pts[bi][0], pts[bi][1], 8, c);
  }
}
export function draw(page, kind, list) {
  if (page._drawing) return;
  page._drawing = true;
  try {
    var ctx = canvas(page, 'cv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
    var i;
    // faint wind streaks
    for (i = 0; i < 5; i++) {
      var wy = 26 + i * 42, wx3 = (i % 2) * 190 + 24;
      wave(ctx, wy, wx3, wx3 + 86, 'rgba(64,255,94,0.22)', 1.5, 3);
    }
    if (kind === 'index') {
      var idx = page._idx || 0;
      cloud(ctx, 66, 44, 34, C_DIM, C_FILL);
      cloud(ctx, 392, 38, 28, C_DIM, C_FILL);
      cloud(ctx, 404, 150, 24, 'rgba(64,255,94,0.5)', C_FILL);
      cloud(ctx, 52, 158, 22, 'rgba(64,255,94,0.5)', C_FILL);
      // the other five kites small in the sky around the chosen one
      var spots = [[66, 104], [118, 52], [338, 54], [392, 104], [112, 168], [344, 168]];
      var si = 0;
      for (i = 0; i < 6; i++) {
        if (i === idx) continue;
        kite(ctx, spots[si][0], spots[si][1], 15, i, 'rgba(64,255,94,0.55)');
        si++;
      }
      kite(ctx, 226, 88, 44, idx, C_HI);
      tailWithBows(ctx, 226, 128, 3, 52, C_MD);
      stringTo(ctx, 226, 118, 226, 196, 26);
      reel(ctx, 226, 204, 24, C_MD);
      textC(ctx, NAMES[idx], 226, 30, 'bold 19px sans-serif', C_HI);
    } else if (kind === 'play') {
      var st = null; try { st = page._load(); } catch (e) {}
      var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
      var round = page._round || 0, hits = page._hits || 0;
      var zone = (page._zone === undefined ? 1 : page._zone), done = !!page._done;
      var target = done ? -1 : DIRS.indexOf(TARGETS[Math.min(round, 9)]);
      var cloudX = [78, 226, 374];
      for (i = 0; i < 3; i++) {
        var isT = i === target, isZ = i === zone;
        cloud(ctx, cloudX[i], 52, 42, isT ? C_HI : (isZ ? C_MD : C_DIM), isT ? C_FILL2 : C_FILL);
        if (isT) {
          ring(ctx, cloudX[i], 46, 52, 2, 'rgba(125,255,158,0.65)');
          for (var r2 = 0; r2 < 8; r2++) {
            var ra = r2 / 8 * Math.PI * 2 + 0.4;
            line(ctx, cloudX[i] + Math.cos(ra) * 56, 46 + Math.sin(ra) * 56, cloudX[i] + Math.cos(ra) * 64, 46 + Math.sin(ra) * 64, 2.2, C_HI);
          }
          textC(ctx, '目标 ' + DIRS[i], cloudX[i], 112, 'bold 14px sans-serif', C_HI);
        } else {
          textC(ctx, DIRS[i], cloudX[i], 112, '12px sans-serif', isZ ? C_MD : C_DIM);
        }
      }
      var kx = done ? 226 : cloudX[zone], ky = done ? 96 : 140;
      stringTo(ctx, kx, ky + 26, 226, 196, zone === 0 ? -22 : (zone === 2 ? 22 : 14));
      kite(ctx, kx, ky, 34, sel, C_HI);
      tailWithBows(ctx, kx, ky + 34, hits, 44, C_HI);
      reel(ctx, 226, 204, 24, C_MD);
      // round progress as an arc wound on the reel
      arc(ctx, 226, 204, 34, -Math.PI / 2, -Math.PI / 2 + Math.min(round, 10) / 10 * Math.PI * 2, 3.4, C_HI);
      if (done) {
        textC(ctx, hits + ' / 10', 226, 160, 'bold 26px sans-serif', C_HI);
        textC(ctx, NAMES[sel] + ' 放完了', 226, 182, '13px sans-serif', C_MD);
      } else {
        text(ctx, '第 ' + Math.min(round + 1, 10) + ' / 10 轮', 14, 196, '13px sans-serif', C_MD);
        text(ctx, '命中 ' + hits, 14, 218, 'bold 15px sans-serif', C_HI);
        text(ctx, NAMES[sel], 452 - textW(NAMES[sel], 13) - 14, 196, '13px sans-serif', C_MD);
        text(ctx, '朝向 ' + DIRS[zone], 452 - textW('朝向 ' + DIRS[zone], 13) - 14, 218, '13px sans-serif', zone === target ? C_HI : C_DIM);
      }
    } else {
      var st2 = null; try { st2 = page._load(); } catch (e) {}
      var recs = (st2 && st2.records) || [];
      var best = (st2 && st2.best && st2.best.kite) ? st2.best.kite : 0;
      var sel2 = (st2 && typeof st2.selected === 'number') ? st2.selected : 0;
      cloud(ctx, 404, 42, 28, C_DIM, C_FILL);
      kite(ctx, 330, 72, 38, sel2, C_HI);
      stringTo(ctx, 330, 104, 404, 196, 30);
      reel(ctx, 404, 204, 20, C_MD);
      // the tail carries one ribbon per best point, sweeping across the sky
      var pts = [];
      for (i = 0; i <= 30; i++) {
        var t = i / 30;
        pts.push([330 - t * 268, 108 + Math.sin(t * 6.4) * 20 + t * 44]);
      }
      poly(ctx, pts, 1.8, 'rgba(125,255,158,0.75)');
      for (i = 0; i < Math.min(best, 10); i++) {
        var bi2 = Math.round((i + 1) / 11 * 30);
        bow(ctx, pts[bi2][0], pts[bi2][1], 9, C_HI);
      }
      text(ctx, '放线记录 ' + recs.length + ' 局', 16, 36, 'bold 17px sans-serif', C_HI);
      text(ctx, '最佳 ' + best + ' / 10 · 尾巴上 ' + Math.min(best, 10) + ' 个飘带', 16, 60, '13px sans-serif', C_MD);
      // recent games as small diamond kites strung along the bottom
      var last = recs.slice(-6).reverse();
      if (!last.length) text(ctx, '打完 10 轮才记一局', 16, 96, '13px sans-serif', C_DIM);
      for (i = 0; i < last.length; i++) {
        var dx = 52 + i * 62, dy = 188 + (i % 2) * 14;
        fillPoly(ctx, [[dx, dy - 24], [dx + 20, dy], [dx, dy + 24], [dx - 20, dy]], i === 0 ? C_FILL2 : C_FILL);
        poly(ctx, [[dx, dy - 24], [dx + 20, dy], [dx, dy + 24], [dx - 20, dy]], 2, i === 0 ? C_HI : C_MD, true);
        line(ctx, dx - 20, dy, dx + 20, dy, 1.3, 'rgba(64,255,94,0.6)');
        line(ctx, dx, dy - 24, dx, dy + 24, 1.3, 'rgba(64,255,94,0.6)');
        textC(ctx, String(last[i].item || ''), dx, dy + 4, 'bold 11px sans-serif', i === 0 ? C_HI : C_MD);
        stringTo(ctx, dx, dy + 24, dx - 8, dy + 38, 4);
        bow(ctx, dx - 9, dy + 40, 6, i === 0 ? C_HI : C_MD);
      }
    }
    errStamp(ctx, page);
    labels(ctx, page, list);
    if (ctx.flush) ctx.flush();
  } finally { page._drawing = false; }
}
