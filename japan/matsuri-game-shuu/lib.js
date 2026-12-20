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


// Festival stall street from above (v1.1.0): the mikoshi stands in the
// middle of the street and the twenty games are the twenty stalls lining
// both sides, each noren curtain painted with its own goods. The chosen
// stall's lantern lights. Each game page is that stall seen from the
// front, its goods drawn large, progress filling in on the counter.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var GAMES = [
  ['太鼓リズム', 'count', 8], ['金魚すくい数え', 'count', 5], ['輪投げクイズ', 'quiz', 3],
  ['射的方向', 'dir', 3], ['ヨーヨー釣り数え', 'count', 6], ['かき氷色当て', 'quiz', 3],
  ['盆踊りステップ', 'quiz', 3], ['すいか割り方向', 'dir', 3], ['くじ引き', 'quiz', 3],
  ['お面当て', 'quiz', 3], ['たこ焼き数え', 'count', 10], ['りんご飴色当て', 'quiz', 3],
  ['花火色順', 'quiz', 3], ['うちわ扇ぎ数え', 'count', 20], ['提灯数え', 'count', 12],
  ['綿あめ量選び', 'quiz', 3], ['スーパーボールすくい数え', 'count', 7],
  ['盆踊り音当て', 'quiz', 3], ['神輿掛け声数え', 'count', 16], ['夜店買い物計算', 'quiz', 3]
];
function motif(ctx, gi, x, y, s, c) {
  var w = Math.max(1.6, s * 0.07);
  if (gi === 0) { // taiko drum on a stand, two bachi
    ring(ctx, x, y, s * 0.62, w + 1, c); ring(ctx, x, y, s * 0.34, w, c);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; disc(ctx, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.05, c); }
    line(ctx, x - s * 0.85, y - s * 0.95, x - s * 0.25, y - s * 0.3, w + 1, c);
    line(ctx, x + s * 0.85, y - s * 0.95, x + s * 0.25, y - s * 0.3, w + 1, c);
    poly(ctx, [[x - s * 0.55, y + s * 0.95], [x, y + s * 0.45], [x + s * 0.55, y + s * 0.95]], w, c);
  } else if (gi === 1) { // goldfish
    ctx.beginPath(); ctx.ellipse(x - s * 0.1, y, s * 0.55, s * 0.38, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    fillPoly(ctx, [[x + s * 0.42, y], [x + s * 0.95, y - s * 0.5], [x + s * 0.8, y], [x + s * 0.95, y + s * 0.5]], 'rgba(64,255,94,0.25)');
    poly(ctx, [[x + s * 0.42, y], [x + s * 0.95, y - s * 0.5], [x + s * 0.8, y], [x + s * 0.95, y + s * 0.5]], w, c, true);
    disc(ctx, x - s * 0.38, y - s * 0.1, s * 0.07, c);
    arc(ctx, x - s * 0.05, y, s * 0.3, -1.1, 1.1, w, c);
    wave(ctx, y + s * 0.75, x - s * 0.9, x + s * 0.9, c, w, s * 0.12);
  } else if (gi === 2) { // ring toss: pegs and a flying ring
    for (var p = -1; p <= 1; p++) { line(ctx, x + p * s * 0.55, y + s * 0.7, x + p * s * 0.55, y + s * 0.05, w + 1, c); ctx.beginPath(); ctx.ellipse(x + p * s * 0.55, y + s * 0.72, s * 0.22, s * 0.09, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(x - s * 0.35, y - s * 0.55, s * 0.42, s * 0.2, -0.4, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    arc(ctx, x + s * 0.3, y - s * 0.2, s * 0.75, Math.PI * 1.15, Math.PI * 1.75, 1.6, C_DIM);
  } else if (gi === 3) { // shooting gallery target
    ring(ctx, x, y, s * 0.7, w, c); ring(ctx, x, y, s * 0.45, w, c); disc(ctx, x, y, s * 0.16, c);
    line(ctx, x - s, y, x - s * 0.78, y, w, c); line(ctx, x + s * 0.78, y, x + s, y, w, c);
    line(ctx, x, y - s, x, y - s * 0.78, w, c); line(ctx, x, y + s * 0.78, x, y + s, w, c);
  } else if (gi === 4) { // yo-yo on a string
    line(ctx, x - s * 0.7, y - s, x, y - s * 0.25, 1.6, C_DIM);
    ring(ctx, x, y + s * 0.15, s * 0.5, w + 1, c);
    arc(ctx, x, y + s * 0.15, s * 0.32, 0.4, 2.6, w, c);
    arc(ctx, x, y + s * 0.15, s * 0.18, 2.8, 5.6, w, c);
    disc(ctx, x, y + s * 0.15, s * 0.07, c);
    wave(ctx, y + s * 0.92, x - s * 0.9, x + s * 0.9, c, w, s * 0.12);
  } else if (gi === 5) { // shaved ice mound in a cup
    poly(ctx, [[x - s * 0.8, y + s * 0.05], [x - s * 0.45, y - s * 0.75], [x, y - s * 0.95], [x + s * 0.45, y - s * 0.75], [x + s * 0.8, y + s * 0.05]], w, c);
    arc(ctx, x, y - s * 0.1, s * 0.5, Math.PI * 1.05, Math.PI * 1.95, 1.6, C_DIM);
    poly(ctx, [[x - s * 0.8, y + s * 0.05], [x - s * 0.55, y + s * 0.85], [x + s * 0.55, y + s * 0.85], [x + s * 0.8, y + s * 0.05]], w, c, true);
    line(ctx, x + s * 0.25, y - s * 0.8, x + s * 0.75, y - s * 1.15, w + 1, c);
    disc(ctx, x - s * 0.2, y - s * 0.45, s * 0.06, c); disc(ctx, x + s * 0.3, y - s * 0.3, s * 0.06, c);
  } else if (gi === 6) { // bon dancer with raised arms
    person(ctx, x, y + s * 0.95, s * 0.95, c);
    line(ctx, x - s * 0.55, y - s * 0.35, x - s * 0.9, y - s * 0.95, w, c);
    line(ctx, x + s * 0.55, y - s * 0.35, x + s * 0.9, y - s * 0.95, w, c);
    arc(ctx, x, y + s * 0.35, s * 0.55, 0.15, Math.PI - 0.15, w, c); // yukata hem swing
    ring(ctx, x, y + s * 0.95, s * 0.85, 1.4, C_FAINT);
  } else if (gi === 7) { // watermelon, half cut
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.1, s * 0.85, s * 0.68, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    for (var st2 = -2; st2 <= 2; st2++) arc(ctx, x + st2 * s * 0.3, y + s * 0.1, s * 0.62, -1.2, 1.2, 1.6, C_DIM);
    line(ctx, x, y - s * 0.58, x + s * 0.15, y - s * 0.9, w, c);
    poly(ctx, [[x - s * 0.5, y + s * 0.95], [x + s * 0.1, y + s * 0.35], [x + s * 0.7, y + s * 0.95]], w, c, true);
    disc(ctx, x + s * 0.1, y + s * 0.72, s * 0.05, c);
  } else if (gi === 8) { // lottery box with a drawn ticket
    poly(ctx, [[x - s * 0.75, y - s * 0.1], [x + s * 0.75, y - s * 0.1], [x + s * 0.6, y + s * 0.85], [x - s * 0.6, y + s * 0.85]], w, c, true);
    line(ctx, x - s * 0.3, y - s * 0.1, x + s * 0.3, y - s * 0.1, w + 2, c);
    poly(ctx, [[x - s * 0.18, y - s * 0.95], [x + s * 0.3, y - s * 0.8], [x + s * 0.18, y - s * 0.1], [x - s * 0.3, y - s * 0.25]], w, c, true);
    ring(ctx, x, y + s * 0.4, s * 0.26, w, c);
  } else if (gi === 9) { // festival mask
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.62, s * 0.85, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    arc(ctx, x - s * 0.28, y - s * 0.25, s * 0.16, Math.PI * 1.05, Math.PI * 1.95, w, c);
    arc(ctx, x + s * 0.28, y - s * 0.25, s * 0.16, Math.PI * 1.05, Math.PI * 1.95, w, c);
    disc(ctx, x - s * 0.28, y - s * 0.18, s * 0.05, c); disc(ctx, x + s * 0.28, y - s * 0.18, s * 0.05, c);
    arc(ctx, x, y + s * 0.28, s * 0.3, 0.25, Math.PI - 0.25, w, c);
    disc(ctx, x - s * 0.42, y + s * 0.18, s * 0.09, 'rgba(64,255,94,0.4)');
    disc(ctx, x + s * 0.42, y + s * 0.18, s * 0.09, 'rgba(64,255,94,0.4)');
    line(ctx, x - s * 0.62, y - s * 0.4, x - s * 0.95, y - s * 0.7, 1.6, C_DIM);
    line(ctx, x + s * 0.62, y - s * 0.4, x + s * 0.95, y - s * 0.7, 1.6, C_DIM);
  } else if (gi === 10) { // takoyaki pan with balls
    rr(ctx, x - s * 0.95, y - s * 0.55, s * 1.9, s * 1.15, s * 0.18); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    for (var r2 = 0; r2 < 2; r2++) for (var c2 = 0; c2 < 4; c2++) {
      var bx = x - s * 0.68 + c2 * s * 0.45, by = y - s * 0.26 + r2 * s * 0.55;
      ring(ctx, bx, by, s * 0.19, w, c); disc(ctx, bx - s * 0.05, by - s * 0.05, s * 0.04, c);
    }
    steam(ctx, x - s * 0.4, y - s * 0.65, s * 0.4, C_DIM, 2);
    steam(ctx, x + s * 0.35, y - s * 0.65, s * 0.5, C_DIM, 2);
  } else if (gi === 11) { // candy apple
    ring(ctx, x, y + s * 0.2, s * 0.58, w + 1, c);
    arc(ctx, x, y + s * 0.2, s * 0.42, -2.4, -0.6, 2.2, 'rgba(125,255,158,0.7)');
    line(ctx, x, y - s * 0.35, x + s * 0.12, y - s * 1.05, w + 1, c);
    poly(ctx, [[x + s * 0.12, y - s * 0.8], [x + s * 0.62, y - s * 0.95], [x + s * 0.3, y - s * 0.55]], w, c, true);
    disc(ctx, x - s * 0.22, y - s * 0.05, s * 0.07, c);
  } else if (gi === 12) { // fireworks burst
    for (var f = 0; f < 12; f++) {
      var fa = f / 12 * Math.PI * 2, fl = (f % 2 ? 0.62 : 0.95) * s;
      line(ctx, x + Math.cos(fa) * s * 0.18, y + Math.sin(fa) * s * 0.18, x + Math.cos(fa) * fl, y + Math.sin(fa) * fl, w, c);
      disc(ctx, x + Math.cos(fa) * fl, y + Math.sin(fa) * fl, s * 0.055, c);
    }
    ring(ctx, x, y, s * 0.3, 1.6, C_DIM);
    line(ctx, x, y + s * 0.55, x - s * 0.12, y + s * 1.05, 1.8, C_DIM);
  } else if (gi === 13) { // uchiwa fan
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.25, s * 0.68, s * 0.72, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    for (var rib = -2; rib <= 2; rib++) line(ctx, x, y + s * 0.42, x + rib * s * 0.3, y - s * 0.85 + Math.abs(rib) * s * 0.16, 1.5, C_DIM);
    line(ctx, x, y + s * 0.42, x, y + s * 1.05, w + 1.4, c);
    ring(ctx, x, y - s * 0.3, s * 0.24, w, c);
  } else if (gi === 14) { // paper lantern
    line(ctx, x, y - s * 1.05, x, y - s * 0.72, 1.8, C_DIM);
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.6, s * 0.75, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,255,158,0.22)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w + 1; ctx.stroke();
    for (var lr = -2; lr <= 2; lr++) { ctx.beginPath(); ctx.ellipse(x, y + lr * s * 0.3, s * 0.6 * Math.sqrt(Math.max(0.05, 1 - (lr * 0.4) * (lr * 0.4))), s * 0.13, 0, 0, Math.PI * 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke(); }
    rr(ctx, x - s * 0.22, y - s * 0.85, s * 0.44, s * 0.16, 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    rr(ctx, x - s * 0.22, y + s * 0.7, s * 0.44, s * 0.16, 2); ctx.stroke();
    disc(ctx, x, y, s * 0.14, C_HI);
  } else if (gi === 15) { // cotton candy cloud on a stick
    ring(ctx, x - s * 0.4, y - s * 0.25, s * 0.42, w, c);
    ring(ctx, x + s * 0.38, y - s * 0.3, s * 0.46, w, c);
    ring(ctx, x, y - s * 0.62, s * 0.44, w, c);
    ring(ctx, x, y + s * 0.05, s * 0.4, w, c);
    arc(ctx, x, y - s * 0.3, s * 0.55, 0.6, 2.4, 1.6, C_DIM);
    line(ctx, x, y + s * 0.35, x, y + s * 1.05, w + 1, c);
  } else if (gi === 16) { // super balls bouncing over a basin
    poly(ctx, [[x - s * 0.95, y + s * 0.35], [x + s * 0.95, y + s * 0.35], [x + s * 0.7, y + s * 0.9], [x - s * 0.7, y + s * 0.9]], w, c, true);
    wave(ctx, y + s * 0.35, x - s * 0.95, x + s * 0.95, c, w, s * 0.1);
    ring(ctx, x - s * 0.45, y - s * 0.25, s * 0.3, w, c);
    ring(ctx, x + s * 0.35, y - s * 0.55, s * 0.24, w, c);
    ring(ctx, x + s * 0.05, y + s * 0.02, s * 0.2, w, c);
    arc(ctx, x - s * 0.1, y - s * 0.5, s * 0.7, Math.PI * 1.1, Math.PI * 1.8, 1.5, C_DIM);
  } else if (gi === 17) { // festival music: notes over a flute
    line(ctx, x - s * 0.9, y + s * 0.55, x + s * 0.9, y + s * 0.2, w + 2, c);
    for (var hole = 0; hole < 5; hole++) disc(ctx, x - s * 0.55 + hole * s * 0.3, y + s * 0.47 - hole * s * 0.06, s * 0.05, c);
    ctx.beginPath(); ctx.ellipse(x - s * 0.35, y - s * 0.15, s * 0.2, s * 0.14, -0.4, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    line(ctx, x - s * 0.16, y - s * 0.2, x - s * 0.16, y - s * 0.85, w, c);
    ctx.beginPath(); ctx.ellipse(x + s * 0.4, y - s * 0.35, s * 0.2, s * 0.14, -0.4, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    line(ctx, x + s * 0.59, y - s * 0.4, x + s * 0.59, y - s * 1.0, w, c);
    poly(ctx, [[x - s * 0.16, y - s * 0.85], [x + s * 0.59, y - s * 1.0], [x + s * 0.59, y - s * 0.8], [x - s * 0.16, y - s * 0.65]], w, c, true);
  } else if (gi === 18) { // mikoshi portable shrine
    poly(ctx, [[x - s * 0.95, y - s * 0.35], [x, y - s * 0.95], [x + s * 0.95, y - s * 0.35]], w + 1, c);
    line(ctx, x - s * 0.8, y - s * 0.2, x + s * 0.8, y - s * 0.2, w, c);
    poly(ctx, [[x - s * 0.55, y - s * 0.2], [x - s * 0.55, y + s * 0.45], [x + s * 0.55, y + s * 0.45], [x + s * 0.55, y - s * 0.2]], w, c, true);
    ring(ctx, x, y + s * 0.12, s * 0.24, w, c);
    disc(ctx, x, y - s * 1.02, s * 0.09, c);
    line(ctx, x - s, y + s * 0.62, x + s, y + s * 0.62, w + 1.6, c);
    line(ctx, x - s, y + s * 0.85, x + s, y + s * 0.85, w + 1.6, c);
    person(ctx, x - s * 0.75, y + s * 1.05, s * 0.42, c);
    person(ctx, x + s * 0.75, y + s * 1.05, s * 0.42, c);
  } else { // night-market coins and purse
    ring(ctx, x - s * 0.42, y - s * 0.3, s * 0.42, w + 1, c);
    textC(ctx, '500', x - s * 0.42, y - s * 0.18, 'bold ' + Math.round(s * 0.42) + 'px sans-serif', c);
    ring(ctx, x + s * 0.45, y + s * 0.05, s * 0.34, w, c);
    textC(ctx, '100', x + s * 0.45, y + s * 0.16, 'bold ' + Math.round(s * 0.34) + 'px sans-serif', c);
    poly(ctx, [[x - s * 0.55, y + s * 0.95], [x - s * 0.35, y + s * 0.4], [x + s * 0.05, y + s * 0.55], [x + s * 0.3, y + s * 0.95]], w, c, true);
    arc(ctx, x - s * 0.15, y + s * 0.42, s * 0.2, Math.PI, Math.PI * 2, w, c);
  }
}
function mikoshi(ctx, x, y, s) {
  motif(ctx, 18, x, y, s, C_MD);
  // lantern strings from the mikoshi to both stall rows
  for (var side = -1; side <= 1; side += 2) {
    ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.9);
    ctx.quadraticCurveTo(x + side * 90, y - s * 0.2, x + side * 168, y - s * 1.15); ctx.stroke();
    for (var i = 1; i <= 4; i++) {
      var t = i / 5, lx = x + side * 168 * t, ly = (y - s * 0.9) + (-s * 0.25) * t + Math.sin(t * Math.PI) * 16;
      disc(ctx, lx, ly + 6, 3.4, 'rgba(125,255,158,0.65)');
    }
  }
}
function stallFront(ctx, gi, name) {
  // awning roof and noren curtain with the game name
  poly(ctx, [[36, 52], [86, 20], [366, 20], [416, 52]], 2.6, C_MD, true);
  for (var i = 0; i < 9; i++) line(ctx, 86 + i * 35, 20, 52 + i * 44, 52, 1.3, C_FAINT);
  for (var n = 0; n < 5; n++) {
    var nx = 66 + n * 66;
    rr(ctx, nx, 52, 58, 34, 3); ctx.fillStyle = n % 2 ? C_FILL : C_FILL2; ctx.fill();
    ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  motif(ctx, gi, 95, 69, 13, C_MD); motif(ctx, gi, 357, 69, 13, C_MD);
  textC(ctx, name, 226, 76, 'bold 17px sans-serif', C_HI);
  line(ctx, 52, 52, 52, 214, 3.4, C_MD); line(ctx, 400, 52, 400, 214, 3.4, C_MD);
  line(ctx, 40, 214, 412, 214, 3, C_MD); // counter
  for (var pl = 0; pl < 8; pl++) line(ctx, 70 + pl * 44, 214, 58 + pl * 44, 226, 1.4, C_FAINT);
}
function wrapText(ctx, s, cx, y, size, color, per) {
  s = String(s || '');
  var lines = [];
  while (s.length > per) { lines.push(s.slice(0, per)); s = s.slice(per); }
  if (s) lines.push(s);
  for (var i = 0; i < lines.length; i++) textC(ctx, lines[i], cx, y + i * (size + 5), size + 'px sans-serif', color);
  return lines.length;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var sel = page._idx || 0;
    // street in perspective, stalls both sides, mikoshi centre
    poly(ctx, [[150, 226], [196, 30], [256, 30], [302, 226]], 1.8, C_FAINT, true);
    for (i = 0; i < 6; i++) line(ctx, 226, 44 + i * 32, 226, 58 + i * 32, 2.4, 'rgba(64,255,94,0.4)');
    mikoshi(ctx, 226, 128, 44);
    for (i = 0; i < 20; i++) {
      var side = i < 10 ? 0 : 1, row = i % 10;
      var sx = side ? 372 : 80, sy = 34 + row * 19, hot = i === sel;
      rr(ctx, sx - 40, sy - 8, 80, 17, 3);
      ctx.fillStyle = hot ? 'rgba(64,255,94,0.3)' : C_FILL; ctx.fill();
      ctx.strokeStyle = hot ? C_HI : 'rgba(64,255,94,0.55)'; ctx.lineWidth = hot ? 2.6 : 1.6; ctx.stroke();
      for (var n2 = 1; n2 < 4; n2++) line(ctx, sx - 40 + n2 * 20, sy - 8, sx - 40 + n2 * 20, sy + 9, 1.1, C_FAINT);
      motif(ctx, i, sx - 26, sy, 7, hot ? C_HI : C_DIM);
      text(ctx, String(i + 1), sx - 12, sy + 4, (hot ? 'bold ' : '') + '10px monospace', hot ? C_HI : C_DIM);
      if (hot) { // lit lantern over the chosen stall
        var lx2 = side ? sx - 52 : sx + 52;
        ctx.beginPath(); ctx.ellipse(lx2, sy, 8, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(125,255,158,0.55)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
        beam(ctx, lx2, sy, 226, 104);
      }
    }
    textC(ctx, GAMES[sel][0], 226, 24, 'bold 17px sans-serif', C_HI);
    var recs = recordsOf(page);
    textC(ctx, '遊んだ記録 ' + recs.length + '件', 226, 222, '12px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    var g = GAMES[gi], d = page.data || {};
    stallFront(ctx, gi, g[0]);
    if (g[1] === 'count') {
      var target = g[2], count = page._count || 0;
      motif(ctx, gi, 150, 132, 38, count >= target ? C_HI : C_MD);
      textC(ctx, String(d.big || ''), 316, 130, 'bold 30px sans-serif', C_HI);
      textC(ctx, count >= target ? '目標達成' : 'あと ' + (target - count), 316, 158, '14px sans-serif', C_MD);
      // progress goods lined on the counter
      var per = target > 12 ? 10 : target, rows = Math.ceil(target / per);
      for (i = 0; i < target; i++) {
        var px = 226 - (per - 1) * 19 + (i % per) * 38, py = 196 - (rows - 1 - Math.floor(i / per)) * 22;
        if (i < count) disc(ctx, px, py, 7, 'rgba(125,255,158,0.75)');
        else ring(ctx, px, py, 7, 1.8, C_DIM);
      }
    } else if (g[1] === 'dir') {
      var oi = page._oi || 0;
      motif(ctx, gi, 226, 122, 34, C_MD);
      textC(ctx, String(d.big || ''), 226, 178, 'bold 20px sans-serif', C_HI);
      // left / right targets
      for (i = 0; i < 2; i++) {
        var tx = i === 0 ? 104 : 348, hot2 = oi === i;
        ring(ctx, tx, 128, 34, hot2 ? 3.4 : 2, hot2 ? C_HI : C_DIM);
        ring(ctx, tx, 128, 20, 1.8, hot2 ? C_MD : C_FAINT);
        if (hot2) disc(ctx, tx, 128, 7, C_HI);
        textC(ctx, i === 0 ? '左' : '右', tx, 186, (hot2 ? 'bold 18px' : '15px') + ' sans-serif', hot2 ? C_HI : C_DIM);
        poly(ctx, i === 0 ? [[tx - 52, 128], [tx - 38, 118], [tx - 38, 138]] : [[tx + 52, 128], [tx + 38, 118], [tx + 38, 138]], 2.4, hot2 ? C_HI : C_DIM, true);
      }
      textC(ctx, ((page._idx || 0) + 1) + ' / 3 的', 226, 202, '13px sans-serif', C_DIM);
      if (!page._sensorOk) textC(ctx, 'センサーなし・キーで選べます', 226, 220, '10px sans-serif', C_DIM);
    } else {
      var used = wrapText(ctx, d.big, 226, 106, 15, C_HI, 24);
      motif(ctx, gi, 226, 104 + used * 20 + 10, 13, C_MD);
      for (i = 0; i < 3; i++) {
        var ox = 106 + i * 120, hot3 = (page._oi || 0) === i;
        var opt = String(d['r' + i] || '').replace(/^[▶·] /, '');
        ctx.beginPath(); ctx.ellipse(ox, 188, 34, 22, 0, 0, Math.PI * 2);
        ctx.fillStyle = hot3 ? 'rgba(125,255,158,0.32)' : 'rgba(64,255,94,0.07)'; ctx.fill();
        ctx.strokeStyle = hot3 ? C_HI : C_DIM; ctx.lineWidth = hot3 ? 3 : 1.9; ctx.stroke();
        line(ctx, ox, 166, ox, 152, 1.6, C_DIM);
        textC(ctx, opt, ox, 194, (hot3 ? 'bold ' : '') + (opt.length > 5 ? '11px' : '14px') + ' sans-serif', hot3 ? C_HI : C_MD);
      }
      textC(ctx, ((page._qi || 0) + 1) + ' / 3 問・' + (page._score || 0) + ' 点' + (page._done ? '・答え表示中' : ''), 226, 224, '12px sans-serif', C_DIM);
      if (gi === 19) textC(ctx, '遊んだ記録 ' + recordsOf(page).length + '件', 380, 100, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
