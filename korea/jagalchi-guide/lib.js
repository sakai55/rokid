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
// GlobalHook is the host prefix sent before every Temple Controls action:
// explicitly ignored, never recorded, never executed.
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


// Jagalchi live-fish tanks in section: six glass tanks, a fish silhouette
// in each, the chosen tank's fish leaps out of the water; detail is the
// weighing scale with the fish on its pan and confirmation stamps; record
// is one long tank whose water level and stamps grow with finished corners
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['활어회', '건어물', '젓갈', '조개구이', '포장마차', '기념품'];
function fish(ctx, x, y, s, c, flip) {
  var d = flip ? -1 : 1;
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - d * s, y);
  ctx.quadraticCurveTo(x - d * s * 0.2, y - s * 0.62, x + d * s * 0.55, y - s * 0.28);
  ctx.quadraticCurveTo(x + d * s * 0.2, y + s * 0.35, x - d * s, y);
  ctx.stroke();
  poly(ctx, [[x + d * s * 0.55, y - s * 0.28], [x + d * s * 1.05, y - s * 0.72], [x + d * s * 0.98, y + s * 0.18], [x + d * s * 0.42, y + s * 0.12]], 1.8, c, true);
  // gill arc, fin, eye
  arc(ctx, x - d * s * 0.55, y - s * 0.05, s * 0.34, d > 0 ? -1.1 : Math.PI - 1.1, d > 0 ? 1.1 : Math.PI + 1.1, 1.5, c);
  poly(ctx, [[x - d * s * 0.05, y - s * 0.42], [x + d * s * 0.22, y - s * 0.78], [x + d * s * 0.34, y - s * 0.34]], 1.5, c, true);
  disc(ctx, x - d * s * 0.72, y - s * 0.14, 2.2, c);
  // scale arcs along the flank
  for (var k = 0; k < 3; k++) {
    arc(ctx, x - d * s * (0.25 - k * 0.3), y + s * 0.02, s * 0.2, d > 0 ? -1.2 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + 1.2, 1.1, c);
  }
}
function bubbles(ctx, x, y, c) {
  ring(ctx, x, y, 3, 1.2, c);
  ring(ctx, x + 9, y - 12, 2.2, 1.1, c);
  ring(ctx, x - 6, y - 22, 1.8, 1, c);
}
function tank(ctx, x, y, w, h, hot) {
  var c = hot ? C_HI : C_DIM;
  // glass box, rim, water surface wave, gravel bed
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  line(ctx, x - 3, y, x + w + 3, y, hot ? 3.4 : 2.2, c);
  wave(ctx, y + 14, x + 4, x + w - 4, hot ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.4)', 1.6, 3);
  for (var i = 0; i < 7; i++) disc(ctx, x + 12 + i * (w - 24) / 6, y + h - 6 - (i % 2) * 3, 2.4, 'rgba(64,255,94,0.4)');
  // glass glare diagonal
  line(ctx, x + w * 0.18, y + h - 8, x + w * 0.42, y + 8, 3, 'rgba(125,255,158,0.12)');
}
function stamp(ctx, x, y, r, done, cur) {
  var c = cur ? C_HI : (done ? C_MD : C_DIM);
  ring(ctx, x, y, r, cur ? 2.6 : 2, c);
  ring(ctx, x, y, r - 5, 1.2, c);
  if (done) poly(ctx, [[x - r * 0.45, y], [x - r * 0.1, y + r * 0.4], [x + r * 0.5, y - r * 0.42]], 2.6, C_HI);
  else if (cur) disc(ctx, x, y, 3.4, C_HI);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var hot = page._idx || 0;
    text(ctx, '자갈치 여섯 코너 · 고개로 고르기', 8, 22, '12px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var x = 14 + col * 148, y = 34 + row * 96, isHot = i === hot;
      tank(ctx, x, y, 136, 82, isHot);
      var fx = x + 68, fy = y + 46;
      if (isHot) {
        // chosen fish leaps out of the tank, splash arcs and droplets
        arc(ctx, fx, y + 16, 34, Math.PI * 1.08, Math.PI * 1.92, 1.6, 'rgba(125,255,158,0.55)');
        fish(ctx, fx, y - 2, 30, C_HI, false);
        disc(ctx, fx - 38, y + 8, 2.4, C_HI);
        disc(ctx, fx + 40, y + 4, 2, C_HI);
        disc(ctx, fx + 28, y + 14, 1.8, C_MD);
        fish(ctx, fx - 30, fy + 14, 16, C_DIM, true);
      } else {
        fish(ctx, fx + (i % 2 ? 8 : -8), fy, 26, C_DIM, i % 2 === 1);
        bubbles(ctx, fx - 34, fy + 16, 'rgba(64,255,94,0.45)');
      }
      textC(ctx, NAMES[i], fx, y + 76, (isHot ? 'bold 13px' : '12px') + ' sans-serif', isHot ? C_HI : C_MD);
    }
  } else if (kind === 'detail') {
    var stl = page._stall ? page._stall() : [NAMES[0], []];
    var n = page._n || 0;
    textC(ctx, stl[0] + '  ' + n + ' / 4', 150, 30, 'bold 17px sans-serif', C_HI);
    // weighing scale: post, beam, dial, pan with the fish on it
    line(ctx, 150, 196, 150, 62, 4, C_DIM);
    poly(ctx, [[104, 208], [196, 208], [182, 194], [118, 194]], 2.2, C_DIM, true);
    line(ctx, 62, 62, 238, 62, 3, C_MD);
    disc(ctx, 150, 62, 5, C_HI);
    ring(ctx, 150, 104, 30, 2.4, C_MD);
    for (i = 0; i <= 8; i++) {
      var a = Math.PI * 0.75 + i * Math.PI * 1.5 / 8;
      line(ctx, 150 + Math.cos(a) * 24, 104 + Math.sin(a) * 24, 150 + Math.cos(a) * 29, 104 + Math.sin(a) * 29, 1.6, C_DIM);
    }
    var na = Math.PI * 0.75 + n * Math.PI * 1.5 / 4;
    line(ctx, 150, 104, 150 + Math.cos(na) * 23, 104 + Math.sin(na) * 23, 3, C_HI);
    disc(ctx, 150, 104, 3.6, C_HI);
    // left pan hangs with the fish, right pan holds counterweights
    line(ctx, 66, 62, 40, 116, 1.6, C_DIM);
    line(ctx, 66, 62, 92, 116, 1.6, C_DIM);
    arc(ctx, 66, 104, 30, 0.12 * Math.PI, 0.88 * Math.PI, 2.4, C_MD);
    fish(ctx, 66, 108, 24, C_HI, false);
    line(ctx, 234, 62, 210, 116, 1.6, C_DIM);
    line(ctx, 234, 62, 258, 116, 1.6, C_DIM);
    arc(ctx, 234, 104, 30, 0.12 * Math.PI, 0.88 * Math.PI, 2.4, C_MD);
    for (i = 0; i < n; i++) {
      poly(ctx, [[218 + i * 11, 118], [228 + i * 11, 118], [226 + i * 11, 104], [220 + i * 11, 104]], 1.8, C_MD, true);
    }
    // four confirmation stamps down the right side, staggered
    for (i = 0; i < 4; i++) {
      var sy = 52 + i * 46, done = i < n, cur = i === n;
      stamp(ctx, 306 + (i % 2) * 10, sy, 16, done, cur);
      text(ctx, stl[1][i] || '', 332 + (i % 2) * 10, sy + 4, (cur ? 'bold 11px' : '10px') + ' sans-serif', done || cur ? C_HI : C_DIM);
    }
  } else {
    // record: one long tank, water level rises with finished corners,
    // a stamp per record along the top, fish inside for each
    var recs = recordsOf(page);
    textC(ctx, '마친 코너 ' + recs.length, 226, 28, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '아직 기록이 없다', 226, 58, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var sx = 44 + i * 52;
      stamp(ctx, sx, 66, 17, true, false);
      textC(ctx, String(recs[recs.length - 1 - i].item || '').replace(' 코너', ''), sx, 98, '10px sans-serif', C_DIM);
    }
    tank(ctx, 26, 116, 400, 96, false);
    var level = 116 + 96 - 12 - Math.min(recs.length, 8) * 8;
    wave(ctx, level, 32, 420, 'rgba(125,255,158,0.75)', 2, 3.5);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      fish(ctx, 76 + i * 62, level + 34 + (i % 2) * 22, 22, i === 0 ? C_HI : C_MD, i % 2 === 1);
    }
    bubbles(ctx, 396, 196, 'rgba(64,255,94,0.5)');
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
