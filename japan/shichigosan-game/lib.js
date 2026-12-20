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
  if (key === 'GlobalHook') return false; // host prefix: ignore, never ledger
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

// Chitose-ame bag and haregi (v1.1.0): the eight Shichi-go-san things are
// line-drawn motifs printed on a tall candy bag standing beside a child in
// formal dress; the chosen motif lights up on the bag. Play page enlarges
// the chosen motif against the target inside a shrine frame, ringed by the
// ten rounds. Record page fills the bag's motifs as finished games pile up.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['千歳飴', 'おみくじ', '晴れ着', '髪置き', '袴着', '帯解き', '七五三詣で', '神社参拝'];
var SEQ = [3, 0, 6, 1, 7, 2, 5, 4, 3, 0];
function motif(ctx, i, x, y, s, c) {
  var w = Math.max(1.6, s * 0.09);
  if (i === 0) { // chitose-ame stick
    rr(ctx, x - s * 0.32, y - s, s * 0.64, s * 2, s * 0.3); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x - s * 0.32, y - s * 0.45, x + s * 0.32, y - s * 0.75, w, c);
    line(ctx, x - s * 0.32, y + s * 0.1, x + s * 0.32, y - s * 0.2, w, c);
    line(ctx, x - s * 0.32, y + s * 0.65, x + s * 0.32, y + s * 0.35, w, c);
    disc(ctx, x, y - s * 0.12, s * 0.14, c);
  } else if (i === 1) { // omikuji fortune slip, folded and knotted
    poly(ctx, [[x - s * 0.55, y - s], [x + s * 0.55, y - s], [x + s * 0.4, y + s * 0.55], [x, y + s], [x - s * 0.4, y + s * 0.55]], w, c, true);
    line(ctx, x - s * 0.55, y - s * 0.45, x + s * 0.55, y - s * 0.45, w, c);
    line(ctx, x, y - s * 0.45, x, y + s * 0.55, w, c);
    ring(ctx, x, y - s * 0.72, s * 0.2, w, c);
  } else if (i === 2) { // haregi kimono: crossed collar and sleeves
    poly(ctx, [[x - s * 0.95, y - s * 0.55], [x - s * 0.35, y - s], [x + s * 0.35, y - s], [x + s * 0.95, y - s * 0.55], [x + s * 0.95, y + s * 0.35], [x + s * 0.4, y + s * 0.35], [x + s * 0.45, y + s], [x - s * 0.45, y + s], [x - s * 0.4, y + s * 0.35], [x - s * 0.95, y + s * 0.35]], w, c, true);
    line(ctx, x - s * 0.35, y - s, x, y - s * 0.25, w, c);
    line(ctx, x + s * 0.35, y - s, x, y - s * 0.25, w, c);
    line(ctx, x - s * 0.42, y + s * 0.3, x + s * 0.42, y + s * 0.3, w * 1.6, c);
  } else if (i === 3) { // kamioki: hair left to grow, comb on top
    arc(ctx, x, y - s * 0.1, s * 0.72, Math.PI, Math.PI * 2, w, c);
    line(ctx, x - s * 0.72, y - s * 0.1, x - s * 0.85, y + s, w, c);
    line(ctx, x + s * 0.72, y - s * 0.1, x + s * 0.85, y + s, w, c);
    line(ctx, x - s * 0.4, y - s * 0.62, x - s * 0.5, y + s * 0.9, w, c);
    line(ctx, x + s * 0.4, y - s * 0.62, x + s * 0.5, y + s * 0.9, w, c);
    arc(ctx, x, y - s * 0.78, s * 0.42, Math.PI * 1.08, Math.PI * 1.92, w * 1.8, c);
    for (var k = -2; k <= 2; k++) line(ctx, x + k * s * 0.18, y - s * 1.12, x + k * s * 0.18, y - s * 0.92, w, c);
  } else if (i === 4) { // hakama: pleated trapezoid
    poly(ctx, [[x - s * 0.45, y - s], [x + s * 0.45, y - s], [x + s * 0.85, y + s], [x + s * 0.18, y + s], [x, y + s * 0.25], [x - s * 0.18, y + s], [x - s * 0.85, y + s]], w, c, true);
    line(ctx, x - s * 0.45, y - s * 0.72, x + s * 0.45, y - s * 0.72, w * 1.6, c);
    line(ctx, x - s * 0.2, y - s * 0.72, x - s * 0.42, y + s, w, c);
    line(ctx, x + s * 0.2, y - s * 0.72, x + s * 0.42, y + s, w, c);
  } else if (i === 5) { // obitoke: wide obi with bow
    rr(ctx, x - s * 0.85, y - s * 0.42, s * 1.7, s * 0.84, s * 0.14); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x - s * 0.85, y, x + s * 0.85, y, w, c);
    poly(ctx, [[x, y - s * 0.42], [x - s * 0.62, y - s], [x - s * 0.18, y - s * 0.42]], w, c, true);
    poly(ctx, [[x, y - s * 0.42], [x + s * 0.62, y - s], [x + s * 0.18, y - s * 0.42]], w, c, true);
    line(ctx, x - s * 0.3, y + s * 0.42, x - s * 0.45, y + s, w, c);
    line(ctx, x + s * 0.3, y + s * 0.42, x + s * 0.45, y + s, w, c);
  } else if (i === 6) { // shrine visit: torii gate
    line(ctx, x - s, y - s * 0.95, x + s, y - s * 0.95, w * 2.2, c);
    line(ctx, x - s * 0.8, y - s * 0.55, x + s * 0.8, y - s * 0.55, w * 1.6, c);
    line(ctx, x - s * 0.62, y - s * 0.95, x - s * 0.55, y + s, w * 2, c);
    line(ctx, x + s * 0.62, y - s * 0.95, x + s * 0.55, y + s, w * 2, c);
    line(ctx, x, y - s * 0.95, x, y - s * 0.55, w * 1.6, c);
  } else { // shrine hall: roof, pillars, bell rope
    poly(ctx, [[x - s, y - s * 0.35], [x, y - s], [x + s, y - s * 0.35]], w * 1.8, c);
    line(ctx, x - s * 0.85, y - s * 0.18, x + s * 0.85, y - s * 0.18, w, c);
    line(ctx, x - s * 0.6, y - s * 0.18, x - s * 0.6, y + s, w * 1.6, c);
    line(ctx, x + s * 0.6, y - s * 0.18, x + s * 0.6, y + s, w * 1.6, c);
    line(ctx, x, y - s * 0.18, x, y + s * 0.45, w * 1.8, c);
    ring(ctx, x, y + s * 0.62, s * 0.2, w, c);
    line(ctx, x - s * 0.85, y + s, x + s * 0.85, y + s, w, c);
  }
}
function bag(ctx, cx, top, litCount, hotIdx) {
  var w = 138, bot = top + 196, i;
  // cord and tassel above the folded mouth
  arc(ctx, cx, top + 6, 26, Math.PI, Math.PI * 2, 2, C_DIM);
  line(ctx, cx, top - 20, cx, top - 8, 2, C_DIM);
  disc(ctx, cx, top - 22, 3.5, C_MD);
  // tall bag body with vertical stripes
  rr(ctx, cx - w / 2, top, w, 196, 10); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, cx - w / 2, top + 26, cx + w / 2, top + 26, 2, C_DIM);
  line(ctx, cx - w / 2 + 12, top + 26, cx - w / 2 + 12, bot - 8, 1.2, C_FAINT);
  line(ctx, cx + w / 2 - 12, top + 26, cx + w / 2 - 12, bot - 8, 1.2, C_FAINT);
  // crane and turtle on the flap
  poly(ctx, [[cx - 44, top + 18], [cx - 30, top + 6], [cx - 18, top + 16], [cx - 30, top + 20]], 1.6, C_MD, true);
  line(ctx, cx - 18, top + 16, cx - 8, top + 10, 1.6, C_MD);
  arc(ctx, cx + 32, top + 18, 13, Math.PI, Math.PI * 2, 1.8, C_MD);
  line(ctx, cx + 19, top + 18, cx + 45, top + 18, 1.8, C_MD);
  disc(ctx, cx + 47, top + 14, 3, C_MD);
  // eight motifs, two columns
  for (i = 0; i < 8; i++) {
    var mx = cx + (i % 2 ? 34 : -34), my = top + 52 + Math.floor(i / 2) * 40;
    var hot = i === hotIdx, lit = i < litCount;
    var c = hot ? C_HI : (lit ? C_MD : 'rgba(64,255,94,0.5)');
    if (hot) {
      ring(ctx, mx, my, 23, 1.8, 'rgba(125,255,158,0.8)');
      for (var k = 0; k < 8; k++) {
        var a = k * Math.PI / 4;
        line(ctx, mx + Math.cos(a) * 26, my + Math.sin(a) * 26, mx + Math.cos(a) * 31, my + Math.sin(a) * 31, 1.8, C_HI);
      }
    }
    motif(ctx, i, mx, my, 13, c);
    textC(ctx, NAMES[i], mx, my + 21, (hot ? 'bold ' : '') + '9px sans-serif', hot ? C_HI : C_DIM);
  }
}
function child(ctx, cx, ground) {
  var c = C_MD;
  // pine branch and shrine steps behind
  poly(ctx, [[452, 8], [404, 30], [420, 44], [386, 40]], 1.6, 'rgba(64,255,94,0.4)');
  line(ctx, 240, ground, 452, ground, 2, C_DIM);
  line(ctx, 262, ground + 10, 452, ground + 10, 1.4, C_FAINT);
  // head with hair ornament
  ring(ctx, cx, ground - 148, 17, 2.4, C_HI);
  arc(ctx, cx, ground - 152, 18, Math.PI * 1.02, Math.PI * 1.98, 3, c);
  disc(ctx, cx + 16, ground - 164, 4, C_HI);
  line(ctx, cx + 16, ground - 164, cx + 24, ground - 150, 1.6, C_HI);
  // kimono body, sleeves, obi
  poly(ctx, [[cx - 52, ground - 96], [cx - 24, ground - 130], [cx + 24, ground - 130], [cx + 52, ground - 96], [cx + 52, ground - 62], [cx + 26, ground - 62], [cx + 30, ground - 8], [cx - 30, ground - 8], [cx - 26, ground - 62], [cx - 52, ground - 62]], 2.2, c, true);
  line(ctx, cx - 24, ground - 130, cx, ground - 104, 2, C_HI);
  line(ctx, cx + 24, ground - 130, cx, ground - 104, 2, C_HI);
  rr(ctx, cx - 27, ground - 86, 54, 18, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
  // hakama pleats below the obi
  line(ctx, cx - 14, ground - 68, cx - 20, ground - 8, 1.6, C_DIM);
  line(ctx, cx + 14, ground - 68, cx + 20, ground - 8, 1.6, C_DIM);
  line(ctx, cx, ground - 68, cx, ground - 30, 1.6, C_DIM);
  // hand reaching toward the bag, zori sandals
  line(ctx, cx - 52, ground - 80, cx - 76, ground - 66, 2.2, c);
  disc(ctx, cx - 78, ground - 65, 4, C_HI);
  line(ctx, cx - 22, ground - 2, cx - 6, ground - 2, 3, C_HI);
  line(ctx, cx + 8, ground - 2, cx + 24, ground - 2, 3, C_HI);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    bag(ctx, 104, 24, 8, idx);
    child(ctx, 336, 208);
    beam(ctx, 258, 143, 176, 76 + Math.floor(idx / 2) * 40);
    textC(ctx, NAMES[idx], 336, 34, 'bold 21px sans-serif', C_HI);
    var st = null; try { st = page._load(); } catch (e) {}
    var best = (st && st.best !== null && st.best !== undefined) ? ('ベスト ' + st.best + '/10') : 'ベスト まだなし';
    textC(ctx, best, 336, 224, '12px sans-serif', C_MD);
  } else if (kind === 'play') {
    var round = Math.min(page._round || 0, 9), sel = page._sel || 0, zone = page._zone || 0;
    // target inside a torii frame, left
    motif(ctx, 6, 66, 66, 46, 'rgba(64,255,94,0.45)');
    motif(ctx, SEQ[round], 66, 112, 30, C_MD);
    textC(ctx, '目標', 66, 16, '12px sans-serif', C_DIM);
    textC(ctx, NAMES[SEQ[round]], 66, 164, 'bold 14px sans-serif', C_MD);
    textC(ctx, '第 ' + (round + 1) + ' / 10', 66, 190, '13px sans-serif', C_DIM);
    // chosen motif large, ringed by the ten rounds
    var cx = 262, cy = 116;
    for (i = 0; i < 10; i++) {
      var a0 = -Math.PI / 2 + i * Math.PI / 5 + 0.05, a1 = -Math.PI / 2 + (i + 1) * Math.PI / 5 - 0.05;
      var done = i < (page._round || 0), cur = i === (page._round || 0);
      arc(ctx, cx, cy, 74, a0, a1, cur ? 6 : 4, done ? C_HI : (cur ? C_MD : C_FAINT));
    }
    ring(ctx, cx, cy, 58, 1.6, C_DIM);
    motif(ctx, sel, cx, cy, 42, page._done ? C_MD : C_HI);
    textC(ctx, page._done ? ('おわり ' + (page._hits || 0) + '/10') : NAMES[sel], cx, 214, 'bold 17px sans-serif', C_HI);
    // head zone ticks: left / centre / right
    var zones = ['左', '中', '右'];
    for (i = 0; i < 3; i++) {
      var zx = 196 + i * 66;
      textC(ctx, zones[i], zx, 26, (i === zone ? 'bold 15px' : '12px') + ' sans-serif', i === zone ? C_HI : C_DIM);
      if (i === zone) poly(ctx, [[zx - 7, 32], [zx + 7, 32], [zx, 42]], 2, C_HI, true);
    }
    textC(ctx, 'あたり ' + (page._hits || 0) + '・はずれ ' + (page._miss || 0), 392, 120, '13px sans-serif', C_MD);
    textC(ctx, page._done ? '記録へ' : 'うなずいて決める', 392, 146, '12px sans-serif', C_DIM);
  } else {
    var recs = recordsOf(page);
    bag(ctx, 104, 24, Math.min(recs.length, 8), -1);
    textC(ctx, '記録 ' + recs.length + ' 件', 322, 36, 'bold 17px sans-serif', C_HI);
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    if (st2 && st2.best !== null && st2.best !== undefined) textC(ctx, 'ベスト ' + st2.best + '/10', 322, 60, '13px sans-serif', C_MD);
    if (!recs.length) textC(ctx, 'まだ記録なし', 322, 120, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i];
      var sx = 238 + (i % 3) * 84, sy = 104 + Math.floor(i / 3) * 72;
      ring(ctx, sx, sy, 30, 2.2, C_MD);
      ring(ctx, sx, sy, 24, 1.2, C_DIM);
      motif(ctx, i % 8, sx, sy - 6, 12, C_MD);
      textC(ctx, String(r.item || ''), sx, sy + 20, '10px sans-serif', C_HI);
    }
    textC(ctx, '飴袋の模様は記録の数だけ光る', 322, 222, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
