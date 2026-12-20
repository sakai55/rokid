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


// Nine-grid hotpot from above: the pot is the interface. Six ingredients
// bob in six cells of the nine-grid, the chosen one rises out of the broth
// enlarged; on the watch page one cell fills the view and bubble density
// is the remaining time; records are ladles lifted out in a row (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['毛肚', '羊肉卷', '虾滑', '豆腐', '金针菇', '菠菜'];
var SECS = [15, 30, 180, 120, 60, 30];
// food i sits in grid cell CELL[i]; cell 4 (centre) is the rolling boil
var CELL = [0, 1, 2, 3, 5, 6];
function timersOf(page) {
  try { var st = page._load(); return (st && st.timers) || {}; } catch (e) { return {}; }
}
function timerInfo(timers, i) {
  var t = timers[String(i)];
  if (!t) return { state: 'none', left: 0, frac: 0 };
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  if (el >= t.secs) return { state: 'done', left: 0, frac: 0 };
  return { state: 'run', left: t.secs - el, frac: (t.secs - el) / t.secs };
}
function stateText(info, i) {
  if (info.state === 'done') return '到时了';
  if (info.state === 'run') return '还剩 ' + info.left + ' 秒';
  return '建议 ' + SECS[i] + ' 秒';
}
// deterministic pseudo-random in [0,1) from a seed, so bubbles do not jump
function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function bubbles(ctx, x, y, w, h, n, seed) {
  for (var i = 0; i < n; i++) {
    var bx = x + 4 + rnd(seed + i * 3) * (w - 8);
    var by = y + 4 + rnd(seed + i * 3 + 1) * (h - 8);
    var r = 1.6 + rnd(seed + i * 3 + 2) * 3.4;
    ring(ctx, bx, by, r, 1.1, 'rgba(125,255,158,0.55)');
    disc(ctx, bx - r * 0.3, by - r * 0.3, 0.8, 'rgba(125,255,158,0.8)');
  }
}
function chiliOil(ctx, cx, cy, r, seed) {
  for (var i = 0; i < 26; i++) {
    var a = rnd(seed + i * 2) * Math.PI * 2, d = Math.sqrt(rnd(seed + i * 2 + 1)) * (r - 8);
    var x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    if (i % 3 === 0) { arc(ctx, x, y, 3.2, 0.4, 5.2, 1.4, 'rgba(125,255,158,0.5)'); }
    else disc(ctx, x, y, 1.3, 'rgba(64,255,94,0.5)');
  }
}
function food(ctx, x, y, s, kind, c, fill) {
  var i;
  if (kind === 0) { // tripe: frilly scalloped sheet with fold lines
    var pts = [];
    for (i = 0; i < 28; i++) {
      var a = i / 28 * Math.PI * 2, rr2 = s * (0.82 + 0.18 * Math.sin(a * 7));
      pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.78]);
    }
    fillPoly(ctx, pts, fill); poly(ctx, pts, 2, c, true);
    for (i = -2; i <= 2; i++) {
      ctx.strokeStyle = c; ctx.lineWidth = 1.3; ctx.beginPath();
      ctx.moveTo(x - s * 0.62, y + i * s * 0.24);
      ctx.quadraticCurveTo(x, y + i * s * 0.24 - s * 0.22, x + s * 0.62, y + i * s * 0.24);
      ctx.stroke();
    }
  } else if (kind === 1) { // lamb roll: concentric rolled slice
    for (i = 4; i >= 1; i--) {
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.24 * i, s * 0.19 * i, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? fill : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = i === 4 ? 2.2 : 1.3; ctx.stroke();
    }
    disc(ctx, x, y, s * 0.13, c);
    arc(ctx, x, y, s * 0.55, 2.6, 5.6, 1.6, c);
  } else if (kind === 2) { // shrimp paste: cluster of balls with speckles
    var balls = [[-0.42, 0.18, 0.42], [0.05, -0.3, 0.48], [0.48, 0.22, 0.4], [-0.02, 0.34, 0.44]];
    for (i = 0; i < balls.length; i++) {
      var bx = x + balls[i][0] * s, by = y + balls[i][1] * s, br = balls[i][2] * s;
      disc(ctx, bx, by, br, fill); ring(ctx, bx, by, br, 2, c);
      arc(ctx, bx, by, br * 0.62, 3.4, 5.6, 1.4, c);
      disc(ctx, bx - br * 0.3, by + br * 0.25, 1.4, c);
      disc(ctx, bx + br * 0.35, by - br * 0.1, 1.4, c);
    }
  } else if (kind === 3) { // tofu: isometric cubes
    var cubes = [[-0.45, 0.3], [0.42, 0.34], [0, -0.32]];
    for (i = 0; i < cubes.length; i++) {
      var cx = x + cubes[i][0] * s, cy = y + cubes[i][1] * s, u = s * 0.42;
      fillPoly(ctx, [[cx - u, cy - u * 0.5], [cx, cy - u], [cx + u, cy - u * 0.5], [cx, cy]], fill);
      poly(ctx, [[cx - u, cy - u * 0.5], [cx, cy - u], [cx + u, cy - u * 0.5], [cx, cy]], 1.8, c, true);
      poly(ctx, [[cx - u, cy - u * 0.5], [cx, cy], [cx, cy + u * 0.85], [cx - u, cy + u * 0.35]], 1.8, c, true);
      poly(ctx, [[cx + u, cy - u * 0.5], [cx, cy], [cx, cy + u * 0.85], [cx + u, cy + u * 0.35]], 1.8, c, true);
    }
  } else if (kind === 4) { // enoki: bundle of stems with caps, tied at the base
    for (i = -4; i <= 4; i++) {
      var tx = x + i * s * 0.19, ty = y - s * (0.72 - Math.abs(i) * 0.07);
      ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.beginPath();
      ctx.moveTo(x + i * s * 0.05, y + s * 0.72);
      ctx.quadraticCurveTo(x + i * s * 0.13, y, tx, ty); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(tx, ty - s * 0.06, s * 0.11, s * 0.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
    }
    line(ctx, x - s * 0.24, y + s * 0.52, x + s * 0.24, y + s * 0.52, 2.4, c);
    line(ctx, x - s * 0.2, y + s * 0.66, x + s * 0.2, y + s * 0.66, 2.4, c);
  } else { // spinach: leaves on stems
    var leaves = [[-0.55, -0.25, -0.7], [0, -0.62, 0], [0.55, -0.25, 0.7], [-0.3, 0.18, -0.35], [0.32, 0.2, 0.4]];
    for (i = 0; i < leaves.length; i++) {
      var lx = x + leaves[i][0] * s, ly = y + leaves[i][1] * s, rot = leaves[i][2];
      var tipx = lx + Math.sin(rot) * s * 0.62, tipy = ly - Math.cos(rot) * s * 0.62;
      var px = Math.cos(rot) * s * 0.3, py = Math.sin(rot) * s * 0.3;
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + px, ly + py - s * 0.3, tipx, tipy);
      ctx.quadraticCurveTo(lx - px, ly - py - s * 0.3, lx, ly);
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
      line(ctx, lx, ly, tipx, tipy, 1.2, c);
      line(ctx, lx, ly, x, y + s * 0.78, 1.5, c);
    }
  }
}
function potGrid(ctx, cx, cy, r, hotFood, timers, showNames) {
  var i;
  // handles and rim
  arc(ctx, cx - r - 4, cy, 13, Math.PI * 0.55, Math.PI * 1.45, 3, C_DIM);
  arc(ctx, cx + r + 4, cy, 13, -Math.PI * 0.45, Math.PI * 0.45, 3, C_DIM);
  disc(ctx, cx, cy, r, C_FILL);
  ring(ctx, cx, cy, r, 3.2, C_MD);
  ring(ctx, cx, cy, r - 7, 1.4, C_DIM);
  chiliOil(ctx, cx, cy, r - 10, 7);
  var g = (r - 16) * 0.94, cell = g * 2 / 3, x0 = cx - g, y0 = cy - g;
  // nine-grid dividers, clipped by the broth circle visually via chord ends
  for (i = 1; i <= 2; i++) {
    var off = -g + cell * i, half = Math.sqrt(Math.max(0, (r - 9) * (r - 9) - off * off));
    line(ctx, cx + off, cy - half, cx + off, cy + half, 2.2, 'rgba(64,255,94,0.65)');
    line(ctx, cx - half, cy + off, cx + half, cy + off, 2.2, 'rgba(64,255,94,0.65)');
  }
  // centre cell: the rolling boil
  bubbles(ctx, x0 + cell, y0 + cell, cell, cell, 16, 41);
  steam(ctx, cx - 10, cy + 12, 34, 'rgba(125,255,158,0.6)', 2);
  steam(ctx, cx + 12, cy + 14, 40, 'rgba(125,255,158,0.45)', 2);
  // broth-only cells 7 and 8
  bubbles(ctx, x0 + cell, y0 + cell * 2, cell, cell, 7, 53);
  bubbles(ctx, x0 + cell * 2, y0 + cell * 2, cell, cell, 7, 67);
  for (i = 0; i < 6; i++) {
    var col = CELL[i] % 3, row = Math.floor(CELL[i] / 3);
    var ccx = x0 + cell * (col + 0.5), ccy = y0 + cell * (row + 0.5);
    var hot = i === hotFood, info = timerInfo(timers, i);
    if (hot) {
      rr(ctx, x0 + cell * col + 3, y0 + cell * row + 3, cell - 6, cell - 6, 8);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
    }
    if (info.state === 'run') bubbles(ctx, x0 + cell * col, y0 + cell * row, cell, cell, 4 + Math.round(info.frac * 12), 100 + i * 17);
    if (info.state === 'done') ring(ctx, ccx, ccy, cell * 0.42, 2.4, C_HI);
    // chosen ingredient rises out of the broth, enlarged, steam above it
    var lift = hot ? cell * 0.14 : 0;
    food(ctx, ccx, ccy - lift - (showNames ? 5 : 0), cell * (hot ? 0.4 : 0.3), i, hot ? C_HI : C_MD, hot ? C_FILL2 : C_FILL);
    if (hot) {
      steam(ctx, ccx - 12, ccy - cell * 0.42, 26, 'rgba(125,255,158,0.75)', 2);
      steam(ctx, ccx + 12, ccy - cell * 0.42, 32, 'rgba(125,255,158,0.55)', 2);
      wave(ctx, ccy + cell * 0.34, ccx - cell * 0.36, ccx + cell * 0.36, 'rgba(125,255,158,0.7)', 1.8, 3);
    }
    if (showNames) textC(ctx, NAMES[i], ccx, y0 + cell * (row + 1) - 5, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    else if (info.state !== 'none') textC(ctx, info.state === 'done' ? '到时' : info.left + '秒', ccx, y0 + cell * (row + 1) - 4, '10px sans-serif', C_HI);
  }
}
function ladle(ctx, x, y, s, kind, c) {
  // mesh ladle: ring, crosshatch chords, handle up to the right, food mound
  line(ctx, x + s * 0.62, y - s * 0.62, x + s * 1.5, y - s * 1.55, 3.4, c);
  ring(ctx, x + s * 1.58, y - s * 1.64, s * 0.16, 2, c);
  disc(ctx, x, y, s, C_FILL);
  ring(ctx, x, y, s, 2.6, c);
  ring(ctx, x, y, s * 0.8, 1.2, 'rgba(64,255,94,0.5)');
  for (var i = -2; i <= 2; i++) {
    var off = i * s * 0.34, half = Math.sqrt(Math.max(0, s * s - off * off)) * 0.92;
    line(ctx, x - half, y + off, x + half, y + off, 1, 'rgba(64,255,94,0.45)');
    line(ctx, x + off, y - half, x + off, y + half, 1, 'rgba(64,255,94,0.45)');
  }
  if (kind >= 0) food(ctx, x, y - s * 0.18, s * 0.52, kind, c, C_FILL2);
}
export function draw(page, kind, list) {
  if (page._drawing) return;
  page._drawing = true;
  try {
    var ctx = canvas(page, 'cv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
    var i, timers = timersOf(page);
    if (kind === 'index') {
      var idx = page._idx || 0, info = timerInfo(timers, idx), n = 0, k;
      for (k in timers) n++;
      potGrid(ctx, 146, 116, 104, idx, timers, true);
      text(ctx, '九宫格', 300, 42, '12px sans-serif', C_DIM);
      text(ctx, NAMES[idx], 298, 82, 'bold 30px sans-serif', C_HI);
      text(ctx, stateText(info, idx), 300, 112, 'bold 16px sans-serif', C_MD);
      food(ctx, 356, 152, 30, idx, C_HI, C_FILL2);
      steam(ctx, 340, 118, 30, 'rgba(125,255,158,0.6)', 2);
      steam(ctx, 372, 118, 36, 'rgba(125,255,158,0.45)', 2);
      text(ctx, '已登记计时 ' + n + ' 锅', 300, 206, '13px sans-serif', C_MD);
    } else if (kind === 'watch') {
      var pot = page._pot || 0, zone = (page._zone === undefined ? 1 : page._zone);
      var winfo = timerInfo(timers, pot);
      // one cell enlarged: broth square with boiling surface
      var bx = 26, by = 34, bw = 236, bh = 178;
      rr(ctx, bx, by, bw, bh, 14); ctx.fillStyle = C_FILL; ctx.fill();
      ctx.strokeStyle = C_MD; ctx.lineWidth = 3; ctx.stroke();
      rr(ctx, bx + 8, by + 8, bw - 16, bh - 16, 10);
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke();
      chiliOil(ctx, bx + bw / 2, by + bh / 2, 86, 91);
      // bubble density is the remaining time
      var nb = winfo.state === 'run' ? 8 + Math.round(winfo.frac * 34) : (winfo.state === 'done' ? 5 : 10);
      bubbles(ctx, bx + 12, by + 12, bw - 24, bh - 24, nb, 200 + pot * 31);
      wave(ctx, by + bh - 26, bx + 16, bx + bw - 16, 'rgba(125,255,158,0.65)', 2, 4);
      wave(ctx, by + 30, bx + 16, bx + bw - 16, 'rgba(64,255,94,0.4)', 1.6, 4);
      food(ctx, bx + bw / 2, by + bh / 2 + 8, 58, pot, C_HI, C_FILL2);
      steam(ctx, bx + bw / 2 - 34, by + 58, 44, 'rgba(125,255,158,0.7)', 2.4);
      steam(ctx, bx + bw / 2 + 34, by + 58, 52, 'rgba(125,255,158,0.5)', 2.4);
      if (winfo.state === 'run') {
        // remaining arc around the ingredient
        arc(ctx, bx + bw / 2, by + bh / 2 + 8, 76, -Math.PI / 2, -Math.PI / 2 + winfo.frac * Math.PI * 2, 4, C_HI);
        textC(ctx, '还剩 ' + winfo.left + ' 秒', bx + bw / 2, by + 24, 'bold 17px sans-serif', C_HI);
      } else if (winfo.state === 'done') {
        ring(ctx, bx + bw / 2, by + bh / 2 + 8, 76, 3.4, C_HI);
        textC(ctx, '到时了 · 点头出锅', bx + bw / 2, by + 24, 'bold 17px sans-serif', C_HI);
      } else {
        textC(ctx, '点头登记计时', bx + bw / 2, by + 24, 'bold 16px sans-serif', C_HI);
      }
      textC(ctx, NAMES[pot] + ' · 建议 ' + SECS[pot] + ' 秒', bx + bw / 2, by + bh - 8, '13px sans-serif', C_MD);
      // head zone: three arcs over the mini pot, lit one is where you look
      var zones = ['左', '中', '右'];
      for (i = 0; i < 3; i++) {
        var zx = 316 + i * 44;
        arc(ctx, zx, 52, 17, Math.PI * 1.05, Math.PI * 1.95, i === zone ? 3.4 : 1.8, i === zone ? C_HI : C_DIM);
        textC(ctx, zones[i], zx, 46, (i === zone ? 'bold 14px' : '12px') + ' sans-serif', i === zone ? C_HI : C_DIM);
      }
      potGrid(ctx, 360, 146, 66, pot, timers, false);
    } else {
      var recs = recordsOf(page);
      var last = recs.slice(-6).reverse();
      textC(ctx, recs.length > 0 ? '共 ' + recs.length + ' 次出锅' : '尚未出锅记录', 226, 34, 'bold 17px sans-serif', C_HI);
      // pot rim the ladles were lifted from
      ctx.beginPath(); ctx.ellipse(226, 232, 216, 30, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 2.6; ctx.stroke();
      wave(ctx, 214, 40, 412, 'rgba(64,255,94,0.35)', 1.6, 4);
      if (!last.length) {
        ladle(ctx, 196, 128, 46, -1, C_DIM);
        textC(ctx, '到时确认出锅，漏勺里才有记录', 226, 204, '13px sans-serif', C_DIM);
      }
      for (i = 0; i < last.length; i++) {
        var lx = 52 + i * 70, ly = 118 + (i % 2) * 34;
        var kindIdx = NAMES.indexOf(last[i].item);
        ladle(ctx, lx, ly, 27, kindIdx, i === 0 ? C_HI : C_MD);
        steam(ctx, lx - 8, ly - 34, 22, 'rgba(125,255,158,0.5)', 1.8);
        textC(ctx, String(last[i].item || ''), lx, ly + 46, (i === 0 ? 'bold 12px' : '11px') + ' sans-serif', i === 0 ? C_HI : C_MD);
      }
      if (last.length) textC(ctx, '最近 ' + last.length + ' 勺', 226, 62, '12px sans-serif', C_DIM);
    }
    errStamp(ctx, page);
    labels(ctx, page, list);
    if (ctx.flush) ctx.flush();
  } finally { page._drawing = false; }
}
