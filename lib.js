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

// Sakura branch: one thick branch runs diagonally, the twelve photo points
// are blossom clusters on its twigs; a checked point opens into five-petal
// flowers, an unchecked one stays a bud, petals drift from open clusters.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var SPOTS = ['上野', '千鳥ヶ淵', '目黒川', '新宿御苑', '隅田', '井の頭'];
// cluster centres: pairs along the branch, alternating above/below twigs
var CL = [[52, 150], [86, 108], [124, 140], [158, 96], [196, 128], [230, 84],
          [268, 116], [302, 72], [340, 104], [374, 60], [408, 92], [434, 52]];
function petal(ctx, x, y, r, a, color, fill) {
  var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + Math.cos(a - 0.55) * r * 1.15, y + Math.sin(a - 0.55) * r * 1.15, px, py);
  ctx.quadraticCurveTo(x + Math.cos(a + 0.55) * r * 1.15, y + Math.sin(a + 0.55) * r * 1.15, x, y);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  // notch at the petal tip, the sakura signature
  line(ctx, px, py, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, 1.1, color);
}
function flower(ctx, x, y, r, rot, color, fill) {
  for (var i = 0; i < 5; i++) petal(ctx, x, y, r, rot + i * Math.PI * 2 / 5, color, fill);
  disc(ctx, x, y, Math.max(1.6, r * 0.16), color);
  for (var k = 0; k < 5; k++) {
    var a = rot + 0.6 + k * Math.PI * 2 / 5;
    line(ctx, x, y, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, 1, color);
    disc(ctx, x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, 1.2, color);
  }
}
function bud(ctx, x, y, r, color) {
  poly(ctx, [[x, y - r], [x + r * 0.62, y - r * 0.2], [x + r * 0.4, y + r * 0.7], [x - r * 0.4, y + r * 0.7], [x - r * 0.62, y - r * 0.2]], 1.5, color, true);
  line(ctx, x, y - r, x, y + r * 0.7, 1, color);
  poly(ctx, [[x - r * 0.4, y + r * 0.7], [x, y + r * 1.15], [x + r * 0.4, y + r * 0.7]], 1.3, color, false);
}
function branch(ctx) {
  var i;
  // thick main branch, tapering, with bark strokes
  poly(ctx, [[-6, 208], [90, 158], [200, 118], [320, 76], [458, 26]], 13, 'rgba(64,255,94,0.5)');
  poly(ctx, [[-6, 204], [90, 154], [200, 114], [320, 72], [458, 22]], 3, C_DIM);
  for (i = 0; i < 10; i++) {
    var bx = 18 + i * 46, by = 196 - i * 18;
    line(ctx, bx, by, bx + 22, by - 9, 1.2, 'rgba(0,0,0,0.55)');
  }
  // twigs out to each cluster
  for (i = 0; i < 12; i++) {
    var t = i / 11, gx = -6 + t * 464, gy = 208 - t * 182;
    ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo((gx + CL[i][0]) / 2 + 6, (gy + CL[i][1]) / 2, CL[i][0], CL[i][1] + 8);
    ctx.stroke();
  }
  // ground shadow of fallen petals
  wave(ctx, 220, 0, 452, 'rgba(64,255,94,0.22)', 1.4, 3);
}
function cluster(ctx, i, open, hot, scale) {
  var x = CL[i][0], y = CL[i][1], s = scale || 1;
  if (open) {
    flower(ctx, x - 9 * s, y + 4 * s, 11 * s, i * 0.7, hot ? C_HI : C_MD, hot ? C_FILL2 : C_FILL);
    flower(ctx, x + 9 * s, y - 5 * s, 9 * s, i * 1.1 + 0.4, hot ? C_HI : C_MD, C_FILL);
    flower(ctx, x + 1 * s, y + 11 * s, 7.5 * s, i * 0.4 + 0.9, hot ? C_HI : C_DIM, null);
    // drifting petals below an open cluster
    petal(ctx, x - 14 * s, y + 26 * s, 5 * s, 2.4, 'rgba(125,255,158,0.55)', null);
    petal(ctx, x + 12 * s, y + 34 * s, 4 * s, 1.2, 'rgba(125,255,158,0.4)', null);
  } else {
    bud(ctx, x - 7 * s, y + 2 * s, 8 * s, hot ? C_HI : C_DIM);
    bud(ctx, x + 7 * s, y - 4 * s, 6.5 * s, hot ? C_HI : 'rgba(64,255,94,0.35)');
    bud(ctx, x + 1 * s, y + 10 * s, 5.5 * s, 'rgba(64,255,94,0.3)');
  }
  if (hot) ring(ctx, x, y + 2, 24 * s, 1.6, 'rgba(125,255,158,0.65)');
}
function checksOf(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  return (st && st.checks) || {};
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, done = 0;
  if (kind === 'index') {
    var checks = checksOf(page), idx = page._idx || 0;
    branch(ctx);
    for (i = 0; i < 12; i++) {
      var open = !!checks[String(i)]; if (open) done++;
      cluster(ctx, i, open, Math.floor(i / 2) === idx, 1);
    }
    for (i = 0; i < 6; i++) {
      var cx = (CL[i * 2][0] + CL[i * 2 + 1][0]) / 2;
      textC(ctx, SPOTS[i], cx, 216, (i === idx ? 'bold 13px' : '11px') + ' sans-serif', i === idx ? C_HI : C_DIM);
    }
    text(ctx, '開花 ' + done + '/12', 8, 24, 'bold 14px sans-serif', C_HI);
  } else if (kind === 'photo') {
    var marks = page._marks || [], spot = page._spot || 0, sub = page._sub || 0;
    var cur = spot * 2 + sub;
    for (i = 0; i < 12; i++) if (marks[i]) done++;
    branch(ctx);
    for (i = 0; i < 12; i++) cluster(ctx, i, !!marks[i], i === cur, 0.72);
    // viewfinder frame around the current cluster, corner brackets
    var fx = CL[cur][0], fy = CL[cur][1] + 2, hw = 44, hh = 40;
    var corners = [[fx - hw, fy - hh, 1, 1], [fx + hw, fy - hh, -1, 1], [fx - hw, fy + hh, 1, -1], [fx + hw, fy + hh, -1, -1]];
    for (i = 0; i < 4; i++) {
      var c = corners[i];
      line(ctx, c[0], c[1], c[0] + c[2] * 18, c[1], 3, C_HI);
      line(ctx, c[0], c[1], c[0], c[1] + c[3] * 18, 3, C_HI);
    }
    ring(ctx, fx, fy, 5, 1.6, C_HI);
    // shutter state: filled disc once a photo is saved
    ring(ctx, 424, 200, 13, 2.2, page._photo ? C_HI : C_DIM);
    if (page._photo) disc(ctx, 424, 200, 8, C_MD);
    textC(ctx, page._photo ? '撮影ずみ' : '未撮影', 424, 226, '11px sans-serif', page._photo ? C_HI : C_DIM);
    text(ctx, SPOTS[spot] + ' ' + (sub + 1) + '/2 · 開花 ' + done + '/12', 8, 24, 'bold 14px sans-serif', C_HI);
  } else {
    var ck = checksOf(page);
    for (i = 0; i < 12; i++) if (ck[String(i)]) done++;
    branch(ctx);
    for (i = 0; i < 12; i++) cluster(ctx, i, !!ck[String(i)], false, 1.08);
    var recs = recordsOf(page);
    var pct = Math.round(done / 12 * 100);
    textC(ctx, '満開度 ' + pct + '% · 記録 ' + recs.length + ' 件', 226, 30, 'bold 16px sans-serif', C_HI);
    // bloom gauge: petal ticks along the bottom, filled to the done count
    for (i = 0; i < 12; i++) {
      var gx2 = 66 + i * 29;
      if (i < done) flower(ctx, gx2, 206, 8, i * 0.8, C_MD, C_FILL2);
      else bud(ctx, gx2, 206, 6, 'rgba(64,255,94,0.35)');
    }
    if (recs.length) textC(ctx, String(recs[recs.length - 1].item || ''), 226, 52, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
