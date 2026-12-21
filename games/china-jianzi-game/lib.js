import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored, never ledgered; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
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



// Jianzi close-up: copper-coin base with square hole, four-feather bundle,
// shoe instep below; the eight kick styles are arc trajectories around the
// shuttlecock, the chosen arc lit (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var KICKS = ['正踢', '侧踢', '后踢', '盘踢', '拐踢', '抹踢', '绷踢', '跳踢'];
var SEQ = [0, 4, 1, 7, 3, 5, 2, 6, 4, 1];
// arc end points around the centre, one per kick style
var ARC_END = [[0, -78], [72, -52], [88, 6], [58, 52], [0, 66], [-58, 52], [-88, 6], [-72, -52]];
function feather(ctx, x, y, ang, len, c, w) {
  var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  var mx = x + Math.cos(ang) * len * 0.55, my = y + Math.sin(ang) * len * 0.55;
  var nx = -Math.sin(ang), ny = Math.cos(ang);
  // vane: two curved edges from base to tip
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx + nx * len * 0.16, my + ny * len * 0.16, ex, ey); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx - nx * len * 0.16, my - ny * len * 0.16, ex, ey); ctx.stroke();
  line(ctx, x, y, ex, ey, w * 0.8, c); // shaft
  for (var i = 1; i <= 3; i++) { // barbs
    var t = i / 4, bx = x + Math.cos(ang) * len * t, by = y + Math.sin(ang) * len * t;
    line(ctx, bx, by, bx + nx * len * 0.1 + Math.cos(ang) * len * 0.08, by + ny * len * 0.1 + Math.sin(ang) * len * 0.08, 1, C_DIM);
    line(ctx, bx, by, bx - nx * len * 0.1 + Math.cos(ang) * len * 0.08, by - ny * len * 0.1 + Math.sin(ang) * len * 0.08, 1, C_DIM);
  }
}
function jianzi(ctx, x, y, s, c) {
  // feather bundle fanning up from the coin
  var angs = [-Math.PI / 2 - 0.62, -Math.PI / 2 - 0.21, -Math.PI / 2 + 0.21, -Math.PI / 2 + 0.62];
  for (var i = 0; i < 4; i++) feather(ctx, x, y - 6 * s, angs[i], 62 * s, c, 2);
  // binding wraps
  line(ctx, x - 7 * s, y - 10 * s, x + 7 * s, y - 10 * s, 2.4, c);
  line(ctx, x - 7 * s, y - 5 * s, x + 7 * s, y - 5 * s, 2.4, c);
  // copper coin base: disc with square hole, stacked coins
  disc(ctx, x, y + 6 * s, 17 * s, C_FILL2);
  ring(ctx, x, y + 6 * s, 17 * s, 2.6, c);
  ring(ctx, x, y + 6 * s, 12.5 * s, 1.4, C_DIM);
  rr(ctx, x - 5 * s, y + 1 * s, 10 * s, 10 * s, 1); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
  arc(ctx, x, y + 12 * s, 15 * s, Math.PI * 0.1, Math.PI * 0.9, 2, C_DIM);
}
function shoe(ctx, x, y, s, c) {
  // shoe instep seen from the side, toe up ready to kick
  fillPoly(ctx, [[x - 52 * s, y + 16 * s], [x - 46 * s, y - 6 * s], [x - 18 * s, y - 14 * s], [x + 16 * s, y - 8 * s], [x + 44 * s, y + 2 * s], [x + 52 * s, y + 16 * s]], C_FILL);
  poly(ctx, [[x - 52 * s, y + 16 * s], [x - 46 * s, y - 6 * s], [x - 18 * s, y - 14 * s], [x + 16 * s, y - 8 * s], [x + 44 * s, y + 2 * s], [x + 52 * s, y + 16 * s]], 2.2, c, true);
  line(ctx, x - 52 * s, y + 16 * s, x + 52 * s, y + 16 * s, 3, c); // sole
  for (var i = 0; i < 3; i++) line(ctx, x - 24 * s + i * 13 * s, y - 12 * s + i * 2 * s, x - 16 * s + i * 13 * s, y - 4 * s + i * 2 * s, 1.6, C_DIM); // laces
  poly(ctx, [[x - 46 * s, y - 6 * s], [x - 34 * s, y - 20 * s], [x - 22 * s, y - 14 * s]], 2, c); // ankle collar
}
function kickArc(ctx, cx, cy, i, hot, target) {
  var e = ARC_END[i], ex = cx + e[0] * 1.55, ey = cy + e[1] * 0.92;
  var mx = cx + e[0] * 0.8, my = cy + e[1] * 1.25 - 26;
  ctx.strokeStyle = hot ? C_HI : (target ? 'rgba(125,255,158,0.75)' : C_FAINT);
  ctx.lineWidth = hot ? 3 : 1.8; ctx.lineCap = 'round';
  if (target && !hot && ctx.setLineDash) ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(cx, cy + 18);
  ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
  if (ctx.setLineDash) ctx.setLineDash([]);
  disc(ctx, ex, ey, hot ? 5 : 3, hot ? C_HI : (target ? C_MD : C_DIM));
  textC(ctx, KICKS[i], ex, ey - 12, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : (target ? C_MD : C_DIM));
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    for (i = 0; i < 8; i++) kickArc(ctx, 226, 122, i, i === idx, false);
    jianzi(ctx, 226, 116, 1.05, C_HI);
    shoe(ctx, 226, 196, 1.0, C_MD);
    text(ctx, KICKS[idx], 14, 32, 'bold 22px sans-serif', C_HI);
    var bestTxt = '最佳 ' + ((st && st.best !== null && st.best !== undefined) ? st.best + '/10' : '暂无');
    text(ctx, bestTxt, 452 - textW(bestTxt, 13) - 14, 30, '13px sans-serif', C_MD);
    textC(ctx, '8 种踢法 · 10 轮固定序列', 226, 222, '12px sans-serif', C_DIM);
  } else if (kind === 'play') {
    var round = Math.min(page._round || 0, 9), sel = page._sel || 0;
    var target = SEQ[round], done = !!page._done;
    for (i = 0; i < 8; i++) kickArc(ctx, 226, 126, i, i === sel, !done && i === target);
    // shuttlecock rides the selected arc end
    var e = ARC_END[sel];
    jianzi(ctx, 226 + e[0] * 1.55, 126 + e[1] * 0.92 + 8, 0.5, C_HI);
    shoe(ctx, 226, 192, 0.95, C_MD);
    // head zone indicator: left / centre / right
    var zone = page._zone === undefined ? 1 : page._zone;
    for (i = 0; i < 3; i++) {
      var zx = 196 + i * 30;
      if (i === zone) disc(ctx, zx, 20, 5, C_HI); else ring(ctx, zx, 20, 4, 1.6, C_DIM);
    }
    text(ctx, done ? ('结算 ' + (page._hits || 0) + '/10') : ('目标 ' + KICKS[target] + ' · 你选 ' + KICKS[sel]), 14, 28, 'bold 16px sans-serif', C_HI);
    var cntTxt = '踢中 ' + (page._hits || 0) + ' · 踢空 ' + (page._miss || 0);
    text(ctx, cntTxt, 452 - textW(cntTxt, 13) - 14, 28, '13px sans-serif', C_MD);
    // ten feather marks: rounds played stand tall, remaining short
    for (i = 0; i < 10; i++) {
      var fx = 96 + i * 29, fy = 216, played = i < (page._round || 0);
      feather(ctx, fx, fy + 8, -Math.PI / 2, played ? 19 : 12, played ? C_MD : C_FAINT, 1.6);
      if (played) disc(ctx, fx, fy + 8, 2.6, C_HI);
    }
    text(ctx, '第 ' + Math.min((page._round || 0) + 1, 10) + '/10 轮', 14, 222, '11px sans-serif', C_DIM);
  } else {
    var recs = recordsOf(page);
    var st2 = null; try { st2 = page._load(); } catch (e2) {}
    textC(ctx, '记录 ' + recs.length + ' 局 · 最佳 ' + ((st2 && st2.best !== null && st2.best !== undefined) ? st2.best + '/10' : '暂无'), 226, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      jianzi(ctx, 226, 128, 1.0, C_DIM);
      shoe(ctx, 226, 196, 0.95, C_DIM);
      textC(ctx, '还没有踢完的局', 226, 66, '13px sans-serif', C_DIM);
    }
    var show = Math.min(recs.length, 6);
    for (i = 0; i < show; i++) {
      var r = recs[recs.length - 1 - i];
      var x = 52 + i * 70;
      jianzi(ctx, x, 128, 0.72, i === 0 ? C_HI : C_MD);
      shoe(ctx, x, 178, 0.55, C_DIM);
      textC(ctx, String(r.item || ''), x, 212, '11px sans-serif', i === 0 ? C_HI : C_MD);
    }
    line(ctx, 20, 196, 432, 196, 1.4, C_FAINT);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
