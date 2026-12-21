import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix of every temple action and is
// ignored outright (never booked); keydown records, paired keyup always
// swallowed however long held, orphan keyup (Simulator swipe) executes;
// auto-repeat keydown does not re-execute; ledger is module-level so it is
// shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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

// Tanabata sasa branch (v1.1.0): one big bamboo branch crosses the screen and
// the twenty games hang from it as tanzaku strips, fukinagashi streamers and
// star ornaments; the chosen ornament sways and glows. Each game page is a
// close-up of its own ornament with the progress drawn into it, and t20 shows
// how complete the whole branch has become. Mechanism, content, storage key
// and error codes unchanged from v1.0.0.
var NAMES = ['星数え', '短冊数え', '七夕飾りステップ', '七夕クイズ', '織姫方向当て',
  '天の川星数え', '短冊願い順番', '短冊方向当て', '天の川渡り順番', '天の川色当て',
  '織姫色当て', '短冊色当て', '天の川方向当て', '短冊計算', '織姫ステップ',
  '星計算', '織姫星数え', '彦星方向当て', '七夕計算', '七夕記録'];
// ornament kind per game: 0 tanzaku, 1 fukinagashi, 2 star, 3 net, 4 crane
var KIND = [2, 0, 1, 0, 4, 2, 0, 0, 3, 2, 4, 0, 3, 0, 4, 2, 2, 4, 1, 3];
function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function sky(ctx, seed, river) {
  var i;
  if (river) { // milky way: a pale diagonal band of dense small stars
    for (i = 0; i < 90; i++) {
      var t = rnd(seed + i), off = (rnd(seed + 500 + i) - 0.5) * 64;
      var x = -20 + t * 492, y = 196 - t * 168 + off;
      disc(ctx, x, y, 0.8 + rnd(seed + 900 + i) * 1.3, 'rgba(125,255,158,' + (0.10 + rnd(seed + 1300 + i) * 0.22).toFixed(2) + ')');
    }
  }
  for (i = 0; i < 34; i++) {
    var sx = rnd(seed * 3 + i * 7) * 452, sy = rnd(seed * 5 + i * 11) * 214;
    disc(ctx, sx, sy, 0.9 + rnd(seed + i) * 1.1, 'rgba(125,255,158,0.35)');
  }
}
function leaf(ctx, x, y, len, ang, color) {
  var dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  var mx = x + dx * len * 0.5, my = y + dy * len * 0.5;
  fillPoly(ctx, [[x, y], [mx + nx * len * 0.13, my + ny * len * 0.13],
    [x + dx * len, y + dy * len + len * 0.10], [mx - nx * len * 0.13, my - ny * len * 0.13]], color);
  line(ctx, x, y, x + dx * len, y + dy * len + len * 0.10, 1, 'rgba(64,255,94,0.5)');
}
// A bamboo branch from (x0,y0) to (x1,y1) with nodes, side twigs and leaves.
function branch(ctx, x0, y0, x1, y1, seed, thick) {
  var i, dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy);
  var ux = dx / len, uy = dy / len;
  ctx.strokeStyle = 'rgba(64,255,94,0.75)'; ctx.lineWidth = thick || 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 10, x1, y1); ctx.stroke();
  for (i = 1; i < 7; i++) { // bamboo nodes
    var t = i / 7, nx = x0 + dx * t, ny = y0 + dy * t - Math.sin(t * Math.PI) * 10;
    line(ctx, nx - uy * 4, ny + ux * 4, nx + uy * 4, ny - ux * 4, 2, C_HI);
  }
  for (i = 0; i < 9; i++) { // twigs with leaf clusters, alternating sides
    var tt = 0.06 + i * 0.11, bx = x0 + dx * tt, by = y0 + dy * tt - Math.sin(tt * Math.PI) * 10;
    var side = i % 2 ? 1 : -1, ta = Math.atan2(uy, ux) + side * (0.7 + rnd(seed + i) * 0.4);
    var tx = bx + Math.cos(ta) * 34, ty = by + Math.sin(ta) * 34;
    line(ctx, bx, by, tx, ty, 1.8, 'rgba(64,255,94,0.6)');
    for (var j = 0; j < 4; j++) {
      leaf(ctx, bx + (tx - bx) * (0.35 + j * 0.2), by + (ty - by) * (0.35 + j * 0.2),
        26 + rnd(seed + i * 9 + j) * 16, ta + (j - 1.5) * 0.45,
        j % 2 ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.18)');
    }
  }
}
function starPts(cx, cy, r, rot) {
  var pts = [];
  for (var i = 0; i < 10; i++) {
    var a = (rot || -Math.PI / 2) + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r;
    pts.push([cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2]);
  }
  return pts;
}
function sparkle(ctx, x, y, r, color) {
  line(ctx, x - r, y, x + r, y, 1.6, color); line(ctx, x, y - r, x, y + r, 1.6, color);
  disc(ctx, x, y, 1.8, color);
}
// One hanging ornament. (x,y) is where its string ties to the branch; sway
// tilts the whole ornament sideways as if caught by a breeze.
function ornament(ctx, kind, x, y, s, hot, lit, sway, label) {
  var dx = sway || 0, c = hot ? C_HI : (lit ? C_MD : C_DIM);
  var fill = hot ? C_FILL2 : (lit ? '#0e4020' : C_FILL);
  line(ctx, x, y, x + dx, y + s * 0.55, 1.4, hot ? C_HI : 'rgba(64,255,94,0.55)');
  var cx = x + dx, top = y + s * 0.55;
  if (hot) { ring(ctx, cx, top + s * 0.85, s * 1.05, 1.6, 'rgba(125,255,158,0.55)');
    sparkle(ctx, cx - s * 0.95, top + s * 0.2, 6, C_HI); sparkle(ctx, cx + s * 0.95, top + s * 1.4, 5, C_HI); }
  if (kind === 0) { // tanzaku: paper strip with punched hole and wish strokes
    var w = s * 0.62, h = s * 1.7;
    rr(ctx, cx - w / 2, top, w, h, 3); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
    ring(ctx, cx, top + s * 0.16, s * 0.09, 1.4, c);
    if (label) { // vertical wish text down the strip
      var fs = Math.min(15, Math.max(10, s * 0.42));
      for (var i = 0; i < label.length && i < 5; i++)
        textC(ctx, label[i], cx, top + s * 0.55 + i * fs * 1.12, (hot ? 'bold ' : '') + fs + 'px sans-serif', c);
    } else {
      for (var k = 0; k < 3; k++) line(ctx, cx - w * 0.24, top + s * (0.55 + k * 0.38), cx + w * 0.24, top + s * (0.5 + k * 0.38), 1.6, c);
    }
  } else if (kind === 1) { // fukinagashi: ball with long streamers
    disc(ctx, cx, top + s * 0.34, s * 0.36, fill); ring(ctx, cx, top + s * 0.34, s * 0.36, hot ? 2.4 : 1.6, c);
    arc(ctx, cx, top + s * 0.34, s * 0.22, 0.3, Math.PI - 0.3, 1.4, c);
    for (var f = -2; f <= 2; f++) {
      ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.2 : 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + f * s * 0.14, top + s * 0.62);
      ctx.bezierCurveTo(cx + f * s * 0.3, top + s * 1.05, cx + f * s * 0.05 + dx * 0.4, top + s * 1.45,
        cx + f * s * 0.22 + dx * 0.7, top + s * 1.85);
      ctx.stroke();
    }
    if (label) textC(ctx, label, cx, top + s * 0.44, 'bold ' + Math.round(Math.min(17, Math.max(10, s * 0.4))) + 'px sans-serif', c);
  } else if (kind === 2) { // star ornament
    var pts = starPts(cx, top + s * 0.8, s * 0.78, -Math.PI / 2 + dx * 0.012);
    fillPoly(ctx, pts, fill); poly(ctx, pts, hot ? 2.4 : 1.6, c, true);
    disc(ctx, cx, top + s * 0.8, s * 0.13, c);
    if (label) textC(ctx, label, cx, top + s * 1.95, (hot ? 'bold ' : '') + Math.round(Math.max(11, s * 0.42)) + 'px sans-serif', c);
  } else if (kind === 3) { // toami net: ring with woven mesh and tassels
    var r = s * 0.62, cy = top + s * 0.72;
    ring(ctx, cx, cy, r, hot ? 2.4 : 1.6, c);
    for (var m = -2; m <= 2; m++) {
      var off = m * r * 0.38, half = Math.sqrt(Math.max(0, r * r - off * off));
      line(ctx, cx + off, cy - half, cx + off, cy + half, 1, 'rgba(64,255,94,0.45)');
      line(ctx, cx - half, cy + off, cx + half, cy + off, 1, 'rgba(64,255,94,0.45)');
    }
    for (var q = -1; q <= 1; q++) line(ctx, cx + q * r * 0.6, cy + r * 0.85, cx + q * r * 0.75 + dx * 0.4, cy + r * 1.55, 1.6, c);
    if (label) textC(ctx, label, cx, cy + r * 1.95, (hot ? 'bold ' : '') + Math.round(Math.max(11, s * 0.42)) + 'px sans-serif', c);
  } else { // origami crane: two raised wings, body diamond, neck and tail
    var b = top + s * 0.85;
    fillPoly(ctx, [[cx - s * 0.9, b - s * 0.62], [cx - s * 0.08, b - s * 0.1], [cx - s * 0.34, b + s * 0.22]], fill);
    fillPoly(ctx, [[cx + s * 0.9, b - s * 0.62], [cx + s * 0.08, b - s * 0.1], [cx + s * 0.34, b + s * 0.22]], fill);
    poly(ctx, [[cx - s * 0.9, b - s * 0.62], [cx - s * 0.08, b - s * 0.1], [cx - s * 0.34, b + s * 0.22]], hot ? 2.2 : 1.5, c, true);
    poly(ctx, [[cx + s * 0.9, b - s * 0.62], [cx + s * 0.08, b - s * 0.1], [cx + s * 0.34, b + s * 0.22]], hot ? 2.2 : 1.5, c, true);
    fillPoly(ctx, [[cx, b - s * 0.34], [cx + s * 0.2, b + s * 0.05], [cx, b + s * 0.34], [cx - s * 0.2, b + s * 0.05]], fill);
    poly(ctx, [[cx, b - s * 0.34], [cx + s * 0.2, b + s * 0.05], [cx, b + s * 0.34], [cx - s * 0.2, b + s * 0.05]], hot ? 2.2 : 1.5, c, true);
    poly(ctx, [[cx + s * 0.08, b - s * 0.2], [cx + s * 0.46, b - s * 0.52], [cx + s * 0.68, b - s * 0.46]], 2, c); // neck and beak
    disc(ctx, cx + s * 0.48, b - s * 0.53, s * 0.07, c);
    poly(ctx, [[cx - s * 0.08, b - s * 0.16], [cx - s * 0.56, b - s * 0.4]], 2, c); // tail
    line(ctx, cx, b + s * 0.1, cx, b + s * 0.55, 1.4, c);
    disc(ctx, cx, b + s * 0.68, s * 0.11, c);
    if (label) textC(ctx, label, cx, b + s * 1.15, (hot ? 'bold ' : '') + Math.round(Math.max(11, s * 0.42)) + 'px sans-serif', c);
  }
}
// Orihime / Hikoboshi figure in kimono silhouette.
function figure(ctx, x, y, s, color, hat) {
  ring(ctx, x, y - s * 1.62, s * 0.3, 2.2, color);
  disc(ctx, x, y - s * 1.95, s * 0.14, color); // hair bun
  if (hat) poly(ctx, [[x - s * 0.52, y - s * 1.78], [x, y - s * 2.14], [x + s * 0.52, y - s * 1.78]], 2.2, color, true);
  fillPoly(ctx, [[x - s * 0.16, y - s * 1.3], [x + s * 0.16, y - s * 1.3],
    [x + s * 0.62, y], [x - s * 0.62, y]], C_FILL);
  poly(ctx, [[x - s * 0.16, y - s * 1.3], [x + s * 0.16, y - s * 1.3],
    [x + s * 0.62, y], [x - s * 0.62, y]], 2.2, color, true);
  poly(ctx, [[x - s * 0.16, y - s * 1.3], [x, y - s * 0.92], [x + s * 0.16, y - s * 1.3]], 1.8, color); // collar
  line(ctx, x - s * 0.34, y - s * 0.62, x + s * 0.34, y - s * 0.62, 3, color); // obi
  poly(ctx, [[x - s * 0.2, y - s * 1.05], [x - s * 0.72, y - s * 0.55], [x - s * 0.4, y - s * 0.45]], 2, color); // sleeves
  poly(ctx, [[x + s * 0.2, y - s * 1.05], [x + s * 0.72, y - s * 0.55], [x + s * 0.4, y - s * 0.45]], 2, color);
}
function bestOf(page) {
  var d = page.data || {}, keys = ['r3', 'r5', 'r4'];
  for (var i = 0; i < keys.length; i++) {
    var m = String(d[keys[i]] || '').match(/ベスト：\s*(\d+)/);
    if (m) return m[1];
  }
  return '0';
}
function clean(s) { return String(s || '').replace(/^(済み |> |- )/, ''); }
function doneStamp(ctx, page, x, y) {
  if (!page._done) return;
  ring(ctx, x, y, 30, 2.4, C_HI); ring(ctx, x, y, 24, 1.2, 'rgba(125,255,158,0.6)');
  textC(ctx, '決まり', x, y + 6, 'bold 16px sans-serif', C_HI);
  sparkle(ctx, x - 44, y - 26, 7, C_HI); sparkle(ctx, x + 44, y + 20, 6, C_HI);
}
function headText(ctx, s, sub) {
  textC(ctx, s, 226, 26, 'bold 17px sans-serif', C_HI);
  if (sub) text(ctx, sub, 10, 220, '12px sans-serif', C_DIM);
}

// Index: two branches carry ten ornaments each; the chosen one sways, glows
// and is named large below, with a small lamp on games that already have a best.
function drawIndex(ctx, page) {
  sky(ctx, 7, true);
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {}, recs = (st && st.records) || [];
  var idx = page._idx || 0, i;
  branch(ctx, -6, 66, 458, 30, 11, 4.5);
  branch(ctx, -6, 158, 458, 122, 23, 4);
  for (i = 0; i < 20; i++) {
    var row = i < 10 ? 0 : 1, col = i % 10;
    var x = 30 + col * 43.5, y = (row ? 150 : 58) - col * 3.6;
    var hot = i === idx;
    ornament(ctx, KIND[i], x, y, hot ? 30 : 21, hot, !!best[String(i)], hot ? 7 : (i % 3 - 1) * 2);
    if (best[String(i)] && !hot) disc(ctx, x + 13, y + 34, 2.6, C_HI);
  }
  textC(ctx, NAMES[idx], 226, 214, 'bold 21px sans-serif', C_HI);
  text(ctx, '記録 ' + recs.length + ' 件', 10, 214, '12px sans-serif', C_DIM);
  text(ctx, (idx + 1) + ' / 20', 404, 214, '12px sans-serif', C_DIM);
}
// Count games: the target hangs as small ornaments/stars, counted ones light.
function drawCount(ctx, page, kind) {
  var target = { t01: 10, t02: 12, t06: 8, t17: 15 }[kind];
  var count = Math.min(page._count || 0, target), i;
  sky(ctx, kind === 't06' ? 31 : 13, kind === 't06' || kind === 't01');
  if (kind === 't17') { // Orihime beside her loom, stars gather around her
    figure(ctx, 92, 196, 52, C_MD, false);
    for (i = 0; i < 6; i++) line(ctx, 150 + i * 7, 92, 150 + i * 7, 196, 1, 'rgba(64,255,94,0.4)');
    line(ctx, 146, 92, 196, 92, 3, C_DIM); line(ctx, 146, 196, 196, 196, 3, C_DIM);
    line(ctx, 150, 150, 192, 150, 4, 'rgba(125,255,158,0.6)');
  }
  if (kind === 't02') branch(ctx, -6, 52, 458, 26, 17, 4.5);
  if (kind === 't01') { // constellation arc across the sky
    ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(46, 168); ctx.quadraticCurveTo(226, 30, 406, 168); ctx.stroke(); ctx.setLineDash([]);
  }
  for (i = 0; i < target; i++) {
    var x, y, lit = i < count, hot = i === count - 1;
    if (kind === 't02') { x = 42 + i * 33.5; y = 46 - i * 1.9; ornament(ctx, 0, x, y, 30, hot, lit, lit ? 4 : 0); }
    else if (kind === 't06') { var t = target === 1 ? 0.5 : i / (target - 1); x = 52 + t * 348; y = 182 - t * 128 + (i % 2 ? 20 : -14);
      var p = starPts(x, y, lit ? 17 : 13); fillPoly(ctx, p, lit ? C_FILL2 : C_FILL); poly(ctx, p, lit ? 2.4 : 1.4, lit ? C_HI : C_DIM, true); if (lit) disc(ctx, x, y, 3, C_HI); }
    else if (kind === 't17') { var a = -2.5 + i * (3.6 / (target - 1)); x = 316 + Math.cos(a) * 104; y = 122 + Math.sin(a) * 82;
      var p2 = starPts(x, y, lit ? 13 : 10); fillPoly(ctx, p2, lit ? C_FILL2 : C_FILL); poly(ctx, p2, lit ? 2.2 : 1.3, lit ? C_HI : C_DIM, true); }
    else { var tt = i / (target - 1); x = 46 + tt * 360; y = 168 - Math.sin(tt * Math.PI) * 104;
      var p3 = starPts(x, y, lit ? 18 : 13); fillPoly(ctx, p3, lit ? C_FILL2 : C_FILL); poly(ctx, p3, lit ? 2.4 : 1.4, lit ? C_HI : C_DIM, true); if (lit) disc(ctx, x, y, 3.2, C_HI); }
  }
  if (kind === 't02') { textC(ctx, (page.data && page.data.big) || '', 226, 208, 'bold 19px sans-serif', C_HI);
    textC(ctx, 'ベスト ' + bestOf(page), 226, 224, '11px sans-serif', C_DIM); }
  else headText(ctx, (page.data && page.data.big) || '', 'ベスト ' + bestOf(page));
  doneStamp(ctx, page, 392, 66);
}
// Step games: five stations, each with its own path shape.
function drawSteps(ctx, page, kind) {
  var step = page._step || 0, d = page.data || {}, i;
  sky(ctx, 41, kind === 't09');
  var names = [];
  for (i = 0; i < 5; i++) names.push(clean(d['r' + i]));
  var pos = [];
  if (kind === 't03') { // climbing the sasa stalk
    line(ctx, 40, 214, 412, 52, 5, 'rgba(64,255,94,0.7)');
    for (i = 0; i < 6; i++) { var bx = 40 + i * 74, by = 214 - i * 32; line(ctx, bx - 3, by + 3, bx + 3, by - 3, 2.4, C_HI); leaf(ctx, bx, by, 44, -0.5 - (i % 2) * 0.7, 'rgba(64,255,94,0.22)'); }
    for (i = 0; i < 5; i++) pos.push([80 + i * 76, 190 - i * 31]);
  } else if (kind === 't07') { // wish tanzaku growing toward a star
    branch(ctx, -6, 44, 458, 20, 29, 4);
    for (i = 0; i < 5; i++) pos.push([58 + i * 72, 40 - i * 3]);
    var sp = starPts(424, 74, 22); fillPoly(ctx, sp, C_FILL2); poly(ctx, sp, 2.2, C_HI, true);
  } else if (kind === 't09') { // stepping stars across the milky way
    figure(ctx, 44, 204, 34, C_MD, false); figure(ctx, 410, 204, 34, C_HI, false);
    for (i = 0; i < 5; i++) pos.push([104 + i * 62, 176 - Math.sin(i / 4 * Math.PI) * 78]);
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.moveTo(64, 190);
    for (i = 0; i < 5; i++) ctx.lineTo(pos[i][0], pos[i][1] + 16);
    ctx.lineTo(392, 190); ctx.stroke(); ctx.setLineDash([]);
  } else { // t15: the loom, warp threads and a shuttle that advances
    for (i = 0; i < 13; i++) line(ctx, 96 + i * 22, 58, 96 + i * 22, 198, 1.2, 'rgba(64,255,94,0.4)');
    line(ctx, 84, 58, 372, 58, 4, C_DIM); line(ctx, 84, 198, 372, 198, 4, C_DIM);
    line(ctx, 84, 58, 84, 198, 4, C_DIM); line(ctx, 372, 58, 372, 198, 4, C_DIM);
    for (i = 0; i < 5; i++) { var wy = 182 - i * 26;
      if (i < step || page._done) { ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fillRect(88, wy - 9, 280, 18); }
      line(ctx, 88, wy, 368, wy, i === step && !page._done ? 3 : 1.6, i < step || page._done ? C_MD : C_FAINT);
      pos.push([i % 2 ? 340 : 116, wy]);
    }
    var sh = pos[Math.min(step, 4)];
    fillPoly(ctx, [[sh[0] - 26, sh[1]], [sh[0], sh[1] - 8], [sh[0] + 26, sh[1]], [sh[0], sh[1] + 8]], C_FILL2);
    poly(ctx, [[sh[0] - 26, sh[1]], [sh[0], sh[1] - 8], [sh[0] + 26, sh[1]], [sh[0], sh[1] + 8]], 2.2, C_HI, true);
    disc(ctx, sh[0], sh[1], 3.4, C_HI);
  }
  for (i = 0; i < 5; i++) {
    var done = i < step || page._done, hot = i === step && !page._done;
    if (kind === 't07') ornament(ctx, 0, pos[i][0], pos[i][1], 34 + i * 7, hot, done, hot ? 6 : 0, done ? '願' : '');
    else if (kind === 't09') { var pp = starPts(pos[i][0], pos[i][1], hot ? 24 : 17);
      fillPoly(ctx, pp, done || hot ? C_FILL2 : C_FILL); poly(ctx, pp, hot ? 2.6 : 1.8, hot ? C_HI : (done ? C_MD : C_DIM), true);
      if (done) disc(ctx, pos[i][0], pos[i][1], 3.6, C_HI); }
    else if (kind === 't03') { ornament(ctx, KIND[i * 2], pos[i][0], pos[i][1] - 30, hot ? 32 : 25, hot, done, hot ? 6 : 0);
      disc(ctx, pos[i][0] - 24, pos[i][1] - 34, 9, done || hot ? C_FILL2 : C_FILL);
      ring(ctx, pos[i][0] - 24, pos[i][1] - 34, 9, 1.6, hot ? C_HI : (done ? C_MD : C_DIM));
      textC(ctx, String(i + 1), pos[i][0] - 24, pos[i][1] - 30, 'bold 11px sans-serif', hot ? C_HI : (done ? C_MD : C_DIM)); }
    if (kind === 't03') { /* current step name is in the head text */ }
    else if (kind !== 't15') textC(ctx, names[i], pos[i][0], kind === 't07' ? 196 : Math.min(204, pos[i][1] + 52),
      (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : (done ? C_MD : C_DIM));
    else textC(ctx, names[i], 228, pos[i][1] + 4, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : (done ? C_MD : 'rgba(64,255,94,0.65)'));
  }
  headText(ctx, page._done ? 'おわり' : names[step], (Math.min(step + 1, 5)) + ' / 5 ・ ベスト ' + bestOf(page));
  doneStamp(ctx, page, 398, 60);
}
// Quiz and math: three hanging ornaments carry the choices.
function drawQuiz(ctx, page, kind) {
  var d = page.data || {}, opt = page._opt || 0, i;
  sky(ctx, 53, kind === 't10' || kind === 't16');
  branch(ctx, -6, 58, 458, 34, 37, 4.5);
  headText(ctx, clean(d.r0), page._done ? '得点 ' + (page._score || 0) + ' ・ ベスト ' + bestOf(page) : 'ベスト ' + bestOf(page));
  var ornKind = { t04: -1, t10: 2, t11: -2, t12: 0, t14: 0, t16: 2, t19: 1 }[kind];
  for (i = 0; i < 3; i++) {
    var x = 96 + i * 130, y = 52 - i * 5, hot = i === opt, label = clean(d['r' + (i + 1)]);
    var c = hot ? C_HI : C_DIM;
    if (ornKind >= 0) {
      ornament(ctx, ornKind, x, y, hot ? 56 : 46, hot, false, hot ? 8 : (i - 1) * 3, label);
      if (kind === 't10' || kind === 't12') { // colour choices shown as pattern badges in monochrome
        var px = x + (hot ? 8 : 0) + 36, py = y + 44;
        ring(ctx, px, py, 11, 1.4, c);
        if (i === 0) disc(ctx, px, py, 6, c);
        else if (i === 1) { for (var h = -1; h <= 1; h++) line(ctx, px - 7, py + h * 5, px + 7, py + h * 5 - 3, 2, c); }
        else ring(ctx, px, py, 5.5, 2, c);
      }
    } else if (ornKind === -1) { // t04: tanzaku, ema plaque and omikuji fold, drawn as themselves
      line(ctx, x, y, x + (hot ? 8 : 0), y + 26, 1.4, c);
      var cx = x + (hot ? 8 : 0);
      if (hot) ring(ctx, cx, y + 78, 58, 1.6, 'rgba(125,255,158,0.55)');
      if (i === 0) ornament(ctx, 0, x, y, hot ? 56 : 46, hot, false, hot ? 8 : 0, '願');
      else if (i === 1) { var ep = [[cx - 34, y + 52], [cx, y + 26], [cx + 34, y + 52], [cx + 34, y + 112], [cx - 34, y + 112]];
        fillPoly(ctx, ep, hot ? C_FILL2 : C_FILL); poly(ctx, ep, hot ? 2.6 : 1.8, c, true);
        var hp = starPts(cx, y + 78, 15); poly(ctx, hp, 1.8, c, true); }
      else { var op = [[cx - 13, y + 26], [cx + 13, y + 26], [cx + 13, y + 104], [cx + 6, y + 114], [cx, y + 104], [cx - 6, y + 114], [cx - 13, y + 104]];
        fillPoly(ctx, op, hot ? C_FILL2 : C_FILL); poly(ctx, op, hot ? 2.6 : 1.8, c, true);
        line(ctx, cx - 13, y + 48, cx + 13, y + 48, 1.6, c); line(ctx, cx - 13, y + 70, cx + 13, y + 70, 1.6, c);
        textC(ctx, '吉', cx, y + 94, 'bold 15px sans-serif', c); }
      textC(ctx, label, cx, y + 142, (hot ? 'bold 16px' : '14px') + ' sans-serif', c);
    } else { // t11: three kimono silhouettes with different weave patterns
      line(ctx, x, y, x + (hot ? 8 : 0), y + 22, 1.4, c);
      var kx = x + (hot ? 8 : 0);
      if (hot) ring(ctx, kx, y + 82, 58, 1.6, 'rgba(125,255,158,0.55)');
      figure(ctx, kx, y + 132, hot ? 52 : 44, c, false);
      if (i === 0) disc(ctx, kx, y + 96, 6, c);
      else if (i === 1) { line(ctx, kx - 16, y + 84, kx + 16, y + 108, 2, c); line(ctx, kx + 16, y + 84, kx - 16, y + 108, 2, c); }
      else { ring(ctx, kx - 10, y + 96, 5, 1.8, c); ring(ctx, kx + 10, y + 96, 5, 1.8, c); }
      textC(ctx, label, kx, y + 156, (hot ? 'bold 16px' : '14px') + ' sans-serif', c);
    }
  }
  doneStamp(ctx, page, 398, 62);
}
// Direction games: three ornaments left/centre/right; the target wears a star
// halo, the ornament matching your head direction sways large.
function drawDirection(ctx, page, kind) {
  var d = page.data || {}, i;
  var zone = page._zone || 0, round = Math.min(page._round || 0, 5), hits = page._hits || 0;
  var targetName = clean(d.r2).replace('目標：', '');
  var target = ['左', '中', '右'].indexOf(targetName);
  sky(ctx, 67, kind === 't13');
  branch(ctx, -6, 52, 458, 28, 43, 4.5);
  if (kind === 't05') figure(ctx, 36, 224, 26, 'rgba(64,255,94,0.7)', false);
  if (kind === 't18') { figure(ctx, 96, 224, 26, 'rgba(64,255,94,0.7)', true);
    poly(ctx, [[18, 224], [18, 204], [42, 198], [60, 204], [60, 224]], 2, 'rgba(64,255,94,0.6)'); // the ox
    line(ctx, 24, 224, 24, 230, 2.4, C_DIM); line(ctx, 54, 224, 54, 230, 2.4, C_DIM);
    ring(ctx, 14, 200, 6, 2, 'rgba(64,255,94,0.6)'); }
  if (kind === 't13') { ctx.strokeStyle = 'rgba(125,255,158,0.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, 214); ctx.quadraticCurveTo(226, 96, 422, 214); ctx.stroke(); }
  var kinds = { t05: 4, t08: 0, t13: 2, t18: 1 };
  for (i = 0; i < 3; i++) {
    var x = 84 + i * 142, y = 46 - i * 4, mine = i === zone, isTarget = i === target && !page._done;
    ornament(ctx, kinds[kind], x, y, mine ? 54 : 42, mine, isTarget, mine ? (i - 1) * 12 : 0,
      kind === 't08' ? ['左', '中', '右'][i] : '');
    if (isTarget) { var tp = starPts(x + (mine ? (i - 1) * 12 : 0), y + 16, 13);
      fillPoly(ctx, tp, C_FILL2); poly(ctx, tp, 2.2, C_HI, true); }
    textC(ctx, ['左', '中', '右'][i], x, 196, (mine ? 'bold 17px' : '14px') + ' sans-serif', mine ? C_HI : C_DIM);
  }
  headText(ctx, page._done ? hits + ' / 6' : '目標 ' + targetName,
    '第 ' + (round + 1) + ' / 6 ・ あたり ' + hits + ' ・ ベスト ' + bestOf(page));
  for (i = 0; i < 6; i++) { // round pips as small stars
    var pp = starPts(322 + i * 20, 216, 7);
    if (i < round || page._done) { fillPoly(ctx, pp, C_FILL2); poly(ctx, pp, 1.6, C_MD, true); }
    else poly(ctx, pp, 1.2, C_FAINT, true);
  }
  doneStamp(ctx, page, 398, 62);
}
// t20: the whole branch again, lit where a best exists, with the completion
// share and this page's own count of six large stars.
function drawRecord(ctx, page) {
  sky(ctx, 71, true);
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {}, recs = (st && st.records) || [];
  var lit = 0, i;
  for (i = 0; i < 20; i++) if (best[String(i)]) lit++;
  branch(ctx, -6, 62, 458, 26, 11, 4.5);
  branch(ctx, -6, 142, 458, 106, 23, 4);
  for (i = 0; i < 20; i++) {
    var row = i < 10 ? 0 : 1, col = i % 10;
    var x = 30 + col * 43.5, y = (row ? 134 : 54) - col * 3.6, has = !!best[String(i)];
    ornament(ctx, KIND[i], x, y, has ? 26 : 20, false, has, has ? 4 : 0);
    if (has) disc(ctx, x + 13, y + 30, 2.6, C_HI);
  }
  var pct = Math.round(lit / 20 * 100);
  textC(ctx, '笹の完成度 ' + lit + ' / 20 ・ ' + pct + '%', 226, 194, 'bold 17px sans-serif', C_HI);
  text(ctx, '決まり記録 ' + recs.length + ' 件', 10, 214, '12px sans-serif', C_DIM);
  var count = Math.min(page._count || 0, 6);
  for (i = 0; i < 6; i++) { // this page's own six-count along the bottom edge
    var pp = starPts(176 + i * 20, 214, 7);
    if (i < count) { fillPoly(ctx, pp, C_FILL2); poly(ctx, pp, 1.8, C_HI, true); disc(ctx, 176 + i * 20, 214, 2, C_HI); }
    else poly(ctx, pp, 1.2, C_FAINT, true);
  }
  doneStamp(ctx, page, 398, 56);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') drawIndex(ctx, page);
  else if (kind === 't01' || kind === 't02' || kind === 't06' || kind === 't17') drawCount(ctx, page, kind);
  else if (kind === 't03' || kind === 't07' || kind === 't09' || kind === 't15') drawSteps(ctx, page, kind);
  else if (kind === 't05' || kind === 't08' || kind === 't13' || kind === 't18') drawDirection(ctx, page, kind);
  else if (kind === 't20') drawRecord(ctx, page);
  else drawQuiz(ctx, page, kind);
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
