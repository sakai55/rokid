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

// Taiji diagram as the stage: the eight moves stand at the two fish eyes and
// the six outer positions, the cloud-hands arc leaves a trail between the
// chosen move and the target (v1.1.0). Mechanism, content, storage key,
// error codes unchanged from v1.0.0.
var MOVES = ['起势', '野马分鬃', '白鹤亮翅', '搂膝拗步', '手挥琵琶', '倒卷肱', '云手', '金鸡独立'];
var SEQ = [3, 0, 6, 2, 7, 4, 1, 5, 3, 0];
var CX = 196, CY = 114, R = 86;
function spot(i) {
  if (i === 0) return [CX, CY - R / 2];       // upper fish eye
  if (i === 6) return [CX, CY + R / 2];       // lower fish eye (cloud hands)
  var order = [1, 2, 3, 4, 5, 7];
  var a = -Math.PI / 2 + (order.indexOf(i) + 1) * Math.PI / 3.5;
  return [CX + Math.cos(a) * (R + 34), CY + Math.sin(a) * (R + 30) * 0.82];
}
function taiji(ctx) {
  var i;
  // outer bagua ticks
  for (i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 + Math.PI / 8;
    var x = CX + Math.cos(a) * (R + 12), y = CY + Math.sin(a) * (R + 12);
    for (var k = 0; k < 3; k++) {
      var rr2 = R + 8 + k * 5;
      if ((i + k) % 3 === 0) continue;
      arc(ctx, CX, CY, rr2, a - 0.16, a + 0.16, 2.4, 'rgba(64,255,94,0.5)');
    }
  }
  // yin-yang: dark half, light half, S curve from two semicircles
  ctx.beginPath(); ctx.arc(CX, CY, R, Math.PI / 2, Math.PI * 1.5);
  ctx.arc(CX, CY - R / 2, R / 2, Math.PI * 1.5, Math.PI / 2);
  ctx.arc(CX, CY + R / 2, R / 2, Math.PI * 1.5, Math.PI / 2, true);
  ctx.closePath(); ctx.fillStyle = 'rgba(125,255,158,0.30)'; ctx.fill();
  ctx.beginPath(); ctx.arc(CX, CY, R, -Math.PI / 2, Math.PI / 2);
  ctx.arc(CX, CY + R / 2, R / 2, Math.PI / 2, Math.PI * 1.5);
  ctx.arc(CX, CY - R / 2, R / 2, Math.PI / 2, Math.PI * 1.5, true);
  ctx.closePath(); ctx.fillStyle = C_FILL2; ctx.fill();
  ring(ctx, CX, CY, R, 2.6, C_MD);
  disc(ctx, CX, CY - R / 2, 9, C_FILL); ring(ctx, CX, CY - R / 2, 9, 2, C_HI);
  disc(ctx, CX, CY + R / 2, 9, 'rgba(125,255,158,0.85)'); ring(ctx, CX, CY + R / 2, 9, 2, C_HI);
}
function moves(ctx, sel, target) {
  for (var i = 0; i < 8; i++) {
    var p = spot(i), hot = i === sel, tgt = i === target;
    if (tgt && !hot) ring(ctx, p[0], p[1], 17, 2.2, C_HI);
    if (hot) { disc(ctx, p[0], p[1], 7, C_HI); ring(ctx, p[0], p[1], 13, 1.6, 'rgba(125,255,158,0.65)'); }
    else if (!tgt) disc(ctx, p[0], p[1], 4, C_DIM);
    var lx = Math.max(34, Math.min(418, p[0]));
    var ly = p[1] + (p[1] < CY ? -22 : 30);
    if (i === 0) { lx = CX - 52; ly = CY - R / 2 + 5; }
    if (i === 6) { lx = CX + 52; ly = CY + R / 2 + 5; }
    textC(ctx, MOVES[i], lx, ly, (hot || tgt ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : (tgt ? C_MD : C_DIM));
  }
}
function trail(ctx, from, to) {
  // cloud-hands arc trail between chosen and target, fading echoes
  var a = spot(from), b = spot(to);
  for (var k = 0; k < 3; k++) {
    ctx.strokeStyle = 'rgba(125,255,158,' + (0.75 - k * 0.22) + ')';
    ctx.lineWidth = 2.6 - k * 0.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(CX + (k - 1) * 26, CY - 30 - k * 14, b[0], b[1]);
    ctx.stroke();
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    taiji(ctx);
    moves(ctx, page._idx || 0, -1);
    textC(ctx, MOVES[page._idx || 0], CX, 222, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'play') {
    taiji(ctx);
    var round = Math.min(page._round || 0, 9);
    var target = SEQ[round], sel = page._sel || 0;
    if (!page._done && sel !== target) trail(ctx, sel, target);
    moves(ctx, sel, page._done ? -1 : target);
    // round stones along the bottom, hits filled
    for (i = 0; i < 10; i++) {
      var x = 116 + i * 24;
      if (i < (page._round || 0)) disc(ctx, x, 218, 6, C_MD);
      else ring(ctx, x, 218, 6, 1.6, i === round && !page._done ? C_HI : C_DIM);
    }
    textC(ctx, page._done ? ('已结算 ' + (page._hits || 0) + ' / 10') : ('目标 ' + MOVES[target]), CX, 24, 'bold 15px sans-serif', C_HI);
    text(ctx, '命中 ' + (page._hits || 0), 8, 24, '12px sans-serif', C_MD);
    text(ctx, '失手 ' + (page._miss || 0), 8, 44, '12px sans-serif', C_DIM);
  } else {
    taiji(ctx);
    var recs = recordsOf(page);
    moves(ctx, -1, -1);
    textC(ctx, '打完 ' + recs.length + ' 局', CX, 24, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有打完的对局', CX, 222, '12px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var a = i * Math.PI / 3;
      disc(ctx, CX + Math.cos(a) * R * 0.62, CY + Math.sin(a) * R * 0.62, 6, C_HI);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
