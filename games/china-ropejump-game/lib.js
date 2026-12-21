import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup pairing ledger: GlobalHook host prefix is ignored outright (never booked,
// never executes); keydown records and executes, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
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


// Rope-jump arc: the long rope swings as one great ellipse over the yard,
// handles at both ends, beat footprints on the ground; the eight moves are
// foot-position vignettes riding the arc, the chosen one lit. Play page turns
// the rope through its phases round by round; record page coils the rope into
// knots, one per finished game. Mechanism/content/keys/codes unchanged.
var MOVES = ['单摇跳', '双摇跳', '交叉跳', '单脚跳', '跑步跳', '开合跳', '后摇跳', '并脚跳'];
function ground(ctx) {
  var i;
  fillPoly(ctx, [[0, 226], [0, 196], [452, 196], [452, 226]], C_FILL);
  line(ctx, 0, 196, 452, 196, 2, 'rgba(64,255,94,0.5)');
  for (i = 0; i < 9; i++) { // beat footprints along the ground
    var x = 36 + i * 48, y = 210 + (i % 2) * 8;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4; ctx.stroke();
    disc(ctx, x, y - 9, 2.4, C_FAINT);
  }
  for (i = 0; i < 14; i++) disc(ctx, 18 + (i * 83) % 420, 204 + (i * 29) % 18, 1.5, 'rgba(64,255,94,0.3)');
}
function handle(ctx, x, y, ang, c) {
  var dx = Math.cos(ang), dy = Math.sin(ang);
  line(ctx, x, y, x + dx * 26, y + dy * 26, 6, c);
  ring(ctx, x + dx * 30, y + dy * 30, 5, 2.2, c);
  for (var i = 1; i <= 3; i++) line(ctx, x + dx * i * 7 - dy * 4, y + dy * i * 7 + dx * 4, x + dx * i * 7 + dy * 4, y + dy * i * 7 - dx * 4, 1.6, '#000000');
}
function ropeArc(ctx, phase, c, w) {
  // phase 0 overhead, 1 front, 2 under feet, 3 behind: ellipse squash + offset
  var squash = [1, 0.72, 0.3, 0.72][phase % 4];
  var cy = [108, 118, 168, 118][phase % 4];
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i <= 48; i++) {
    var a = i / 48 * Math.PI * 2;
    var x = 226 + Math.cos(a) * 196, y = cy + Math.sin(a) * 88 * squash;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // rope texture ticks
  for (var k = 0; k < 24; k++) {
    var a2 = k / 24 * Math.PI * 2;
    disc(ctx, 226 + Math.cos(a2) * 196, cy + Math.sin(a2) * 88 * squash, 1.7, 'rgba(125,255,158,0.55)');
  }
  handle(ctx, 30, cy, Math.PI * 0.92, c);
  handle(ctx, 422, cy, Math.PI * 0.08, c);
  return cy;
}
function feet(ctx, move, x, y, s, c) {
  // foot-position vignette per move: pairs of shoe shapes, varied stance
  function shoe(sx, sy, flip) {
    fillPoly(ctx, [[sx - s * 0.5, sy], [sx + s * 0.55 * flip, sy], [sx + s * 0.55 * flip, sy - s * 0.34], [sx - s * 0.1, sy - s * 0.5], [sx - s * 0.5, sy - s * 0.42]], c);
  }
  if (move === 2) { shoe(x - s * 0.2, y, 1); shoe(x + s * 0.2, y - s * 0.62, -1); line(ctx, x - s, y - s * 1.5, x + s, y - s * 0.9, 2.4, c); line(ctx, x + s, y - s * 1.5, x - s, y - s * 0.9, 2.4, c); }
  else if (move === 3) { shoe(x, y, 1); shoe(x + s * 1.15, y - s * 1.15, 1); arc(ctx, x + s * 0.6, y - s * 0.6, s * 0.8, Math.PI * 1.1, Math.PI * 1.9, 1.4, C_DIM); }
  else if (move === 4) { shoe(x - s * 0.95, y, 1); shoe(x + s * 0.85, y - s * 0.95, 1); line(ctx, x - s * 0.4, y - s * 0.75, x + s * 0.4, y - s * 1.35, 2, C_DIM); }
  else if (move === 5) { shoe(x - s * 1.05, y, -1); shoe(x + s * 1.05, y, 1); arc(ctx, x, y - s * 0.4, s * 1.25, Math.PI * 1.15, Math.PI * 1.85, 1.4, C_DIM); }
  else if (move === 7) { shoe(x - s * 0.42, y, 1); shoe(x + s * 0.42, y, 1); }
  else if (move === 1) { shoe(x - s * 0.55, y - s * 0.5, 1); shoe(x + s * 0.55, y - s * 0.5, 1); arc(ctx, x, y - s * 0.9, s * 1.15, Math.PI, Math.PI * 2, 1.8, c); arc(ctx, x, y - s * 0.9, s * 0.8, Math.PI, Math.PI * 2, 1.4, C_DIM); }
  else if (move === 6) { shoe(x - s * 0.55, y, 1); shoe(x + s * 0.55, y, 1); arc(ctx, x, y - s * 0.2, s * 1.2, Math.PI * 0.1, Math.PI * 0.9, 1.8, c); }
  else { shoe(x - s * 0.55, y - s * 0.35, 1); shoe(x + s * 0.55, y - s * 0.35, 1); arc(ctx, x, y - s * 0.7, s * 1.1, Math.PI, Math.PI * 2, 1.8, c); }
}
function jumper(ctx, move, x, y, s, c) {
  ring(ctx, x, y - s * 2.6, s * 0.42, 2.6, c);
  line(ctx, x, y - s * 2.15, x, y - s * 1.15, 3, c);
  line(ctx, x, y - s * 1.85, x - s * 1.25, y - s * 1.35, 2.6, c);
  line(ctx, x, y - s * 1.85, x + s * 1.25, y - s * 1.35, 2.6, c);
  if (move === 3) { line(ctx, x, y - s * 1.15, x - s * 0.3, y, 2.6, c); line(ctx, x, y - s * 1.15, x + s * 0.95, y - s * 0.75, 2.6, c); }
  else if (move === 4) { line(ctx, x, y - s * 1.15, x - s * 0.85, y - s * 0.1, 2.6, c); line(ctx, x, y - s * 1.15, x + s * 0.8, y - s * 0.85, 2.6, c); }
  else if (move === 5) { line(ctx, x, y - s * 1.15, x - s * 0.95, y, 2.6, c); line(ctx, x, y - s * 1.15, x + s * 0.95, y, 2.6, c); }
  else if (move === 2) { line(ctx, x, y - s * 1.15, x + s * 0.55, y, 2.6, c); line(ctx, x, y - s * 1.15, x - s * 0.55, y, 2.6, c); }
  else { line(ctx, x, y - s * 1.15, x - s * 0.45, y, 2.6, c); line(ctx, x, y - s * 1.15, x + s * 0.45, y, 2.6, c); }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [];
  ground(ctx);
  if (kind === 'index') {
    ropeArc(ctx, 0, 'rgba(64,255,94,0.55)', 2.6);
    var sel = page._idx || 0;
    for (i = 0; i < 8; i++) {
      var x = 54 + i * 49, y = 128 - Math.sin(Math.PI * (i + 0.5) / 8) * 44;
      var hot = i === sel;
      if (hot) ring(ctx, x, y - 8, 27, 2, C_HI);
      feet(ctx, i, x, y + 8, hot ? 13 : 9, hot ? C_HI : C_DIM);
      textC(ctx, MOVES[i], x, y + 26, (hot ? 'bold 12px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    jumper(ctx, sel, 226, 192, 17, C_MD);
    textC(ctx, MOVES[sel], 226, 30, 'bold 20px sans-serif', C_HI);
    var best = st && st.best;
    textC(ctx, '最佳 ' + ((best === null || best === undefined) ? '暂无' : best + '/10'), 226, 50, '13px sans-serif', C_MD);
  } else if (kind === 'play') {
    var round = page._round || 0, sel2 = page._sel || 0;
    ropeArc(ctx, round % 4, page._done ? C_DIM : C_MD, 3);
    jumper(ctx, sel2, 226, 192, 24, C_HI);
    // target vignette top-left, current move top-right
    var targetName = ((page.data && page.data.r1) || '').replace('目标花样：', '');
    text(ctx, '目标', 14, 26, '12px sans-serif', C_DIM);
    text(ctx, targetName, 14, 50, 'bold 19px sans-serif', C_HI);
    text(ctx, '你的', 452 - textW('你的', 12) - 14, 26, '12px sans-serif', C_DIM);
    text(ctx, MOVES[sel2], 452 - textW(MOVES[sel2], 19) - 14, 50, 'bold 19px sans-serif', targetName === MOVES[sel2] ? C_HI : C_MD);
    if (targetName === MOVES[sel2] && !page._done) ring(ctx, 226, 118, 52, 1.6, 'rgba(125,255,158,0.55)');
    for (i = 0; i < 10; i++) {
      var px = 226 + (i - 4.5) * 26;
      if (i < round) disc(ctx, px, 216, 7, C_MD); else ring(ctx, px, 216, 7, 1.6, C_DIM);
    }
    textC(ctx, page._done ? ('已结算 ' + (page._hits || 0) + '/10') : ('第 ' + (round + 1) + ' 轮 · 命中 ' + (page._hits || 0) + ' · 失手 ' + (page._miss || 0)), 226, 26, 'bold 14px sans-serif', C_HI);
    var zone = (page._zone === undefined || page._zone === null) ? 1 : page._zone;
    textC(ctx, ['◀ 左', '中', '右 ▶'][zone], 226, 66, '13px sans-serif', C_MD);
  } else {
    // record: coiled rope spiral and a knot per finished game
    for (i = 0; i < 5; i++) arc(ctx, 118, 116, 18 + i * 15, Math.PI * 0.1, Math.PI * 1.95, 2.6, i % 2 ? C_DIM : C_MD);
    handle(ctx, 196, 176, Math.PI * 0.25, C_MD);
    textC(ctx, '跳绳记录 ' + recs.length + ' 局', 320, 52, 'bold 19px sans-serif', C_HI);
    var best2 = st && st.best;
    textC(ctx, '最高连跳 ' + ((best2 === null || best2 === undefined) ? '暂无' : best2 + '/10'), 320, 80, '14px sans-serif', C_MD);
    if (!recs.length) textC(ctx, '还没有打完的对局', 320, 116, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var kx = 238 + (i % 4) * 54, ky = 124 + Math.floor(i / 4) * 52;
      ring(ctx, kx - 8, ky - 4, 9, 2.4, C_MD);
      ring(ctx, kx + 8, ky - 4, 9, 2.4, C_MD);
      disc(ctx, kx, ky + 2, 4, C_HI);
      line(ctx, kx, ky + 13, kx - 7, ky + 30, 2, C_DIM);
      line(ctx, kx, ky + 13, kx + 7, ky + 30, 2, C_DIM);
      textC(ctx, String(recs[recs.length - 1 - i].item || ''), kx, ky - 20, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
