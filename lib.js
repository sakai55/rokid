import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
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


// Fukuwarai face outline: one big blank face, the six parts scattered around
// it; the chosen part floats up enlarged. On the play page placed parts sit
// on the face and the part in hand hovers offset by the head zone (v1.1.0).
// Mechanism, content, storage key and error codes unchanged from v1.0.0.
var NAMES = ['左目', '右目', '鼻', '口', '左眉', '右眉'];
var ZONES = ['左', '中央', '右'];
// anatomical spots on the face (centre 226,112)
var SPOT = [[186, 94], [266, 94], [226, 124], [226, 160], [186, 72], [266, 72]];
// scattered spots around the face on the index page
var AROUND = [[58, 62], [394, 62], [226, 34], [226, 206], [48, 150], [404, 150]];
function oval(ctx, cx, cy, rx, ry, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.bezierCurveTo(cx - rx, cy - ry * 0.85, cx - rx * 0.45, cy - ry, cx, cy - ry);
  ctx.bezierCurveTo(cx + rx * 0.45, cy - ry, cx + rx, cy - ry * 0.85, cx + rx, cy);
  ctx.bezierCurveTo(cx + rx, cy + ry * 0.72, cx + rx * 0.5, cy + ry, cx, cy + ry);
  ctx.bezierCurveTo(cx - rx * 0.5, cy + ry, cx - rx, cy + ry * 0.72, cx - rx, cy);
  ctx.stroke();
}
function face(ctx, cx, cy, rx, ry, color) {
  oval(ctx, cx, cy, rx, ry, 2.6, color);
  // ears
  arc(ctx, cx - rx - 2, cy + 2, ry * 0.16, Math.PI * 0.55, Math.PI * 1.45, 2, color);
  arc(ctx, cx + rx + 2, cy + 2, ry * 0.16, -Math.PI * 0.45, Math.PI * 0.45, 2, color);
  // hair sweep across the top and a topknot
  ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - rx * 0.82, cy - ry * 0.52);
  ctx.quadraticCurveTo(cx, cy - ry * 1.02, cx + rx * 0.82, cy - ry * 0.52); ctx.stroke();
  ring(ctx, cx, cy - ry - 4, ry * 0.1, 2, color);
  // cheek blush arcs
  arc(ctx, cx - rx * 0.62, cy + ry * 0.34, rx * 0.16, Math.PI * 0.15, Math.PI * 0.85, 1.4, 'rgba(64,255,94,0.4)');
  arc(ctx, cx + rx * 0.62, cy + ry * 0.34, rx * 0.16, Math.PI * 0.15, Math.PI * 0.85, 1.4, 'rgba(64,255,94,0.4)');
}
// one face part, s = half-width scale
function part(ctx, i, x, y, s, color) {
  var w = Math.max(2, s * 0.16);
  if (i === 0 || i === 1) { // eye: almond outline, pupil, lashes
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x, y - s * 0.85, x + s, y);
    ctx.quadraticCurveTo(x, y + s * 0.7, x - s, y); ctx.stroke();
    disc(ctx, x, y - s * 0.05, s * 0.3, color);
    var d = (i === 0) ? -1 : 1;
    line(ctx, x + d * s * 0.8, y - s * 0.4, x + d * s * 1.15, y - s * 0.75, w * 0.8, color);
    line(ctx, x + d * s * 0.35, y - s * 0.62, x + d * s * 0.5, y - s * 1.0, w * 0.8, color);
  } else if (i === 2) { // nose: bridge down to a rounded tip with nostrils
    poly(ctx, [[x - s * 0.25, y - s * 1.1], [x + s * 0.45, y + s * 0.55], [x - s * 0.55, y + s * 0.75]], w, color);
    disc(ctx, x - s * 0.28, y + s * 0.62, s * 0.13, color);
    disc(ctx, x + s * 0.3, y + s * 0.6, s * 0.13, color);
  } else if (i === 3) { // mouth: smiling lips
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s * 1.25, y - s * 0.25);
    ctx.quadraticCurveTo(x, y + s * 1.05, x + s * 1.25, y - s * 0.25);
    ctx.quadraticCurveTo(x, y + s * 0.28, x - s * 1.25, y - s * 0.25); ctx.stroke();
    line(ctx, x - s * 1.25, y - s * 0.25, x + s * 1.25, y - s * 0.25, w * 0.7, color);
  } else { // brow: thick tapered arc, inner end lower
    var d2 = (i === 4) ? 1 : -1;
    ctx.strokeStyle = color; ctx.lineWidth = w * 1.7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - d2 * s * 1.15, y + s * 0.18);
    ctx.quadraticCurveTo(x, y - s * 0.55, x + d2 * s * 1.05, y + s * 0.42); ctx.stroke();
    line(ctx, x - d2 * s * 0.7, y - s * 0.12, x - d2 * s * 0.55, y + s * 0.3, w * 0.6, color);
    line(ctx, x + d2 * s * 0.45, y - s * 0.05, x + d2 * s * 0.6, y + s * 0.34, w * 0.6, color);
  }
}
function guideDots(ctx) {
  for (var i = 0; i < 6; i++) ring(ctx, SPOT[i][0], SPOT[i][1], 5, 1.1, 'rgba(64,255,94,0.35)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    face(ctx, 226, 114, 92, 88, 'rgba(125,255,158,0.8)');
    guideDots(ctx);
    var idx = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var hot = i === idx, x = AROUND[i][0], y = AROUND[i][1];
      if (hot) {
        beam(ctx, x, y, SPOT[i][0], SPOT[i][1]);
        ring(ctx, x, y, 34, 1.6, 'rgba(125,255,158,0.6)');
        ring(ctx, x, y, 40, 1, 'rgba(125,255,158,0.3)');
      }
      part(ctx, i, x, y, hot ? 24 : 16, hot ? C_HI : C_DIM);
      textC(ctx, NAMES[i], x, y + (hot ? 52 : 38), (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    textC(ctx, NAMES[idx], 226, 26, 'bold 17px sans-serif', C_HI);
  } else if (kind === 'play') {
    var round = page._round || 0, zone = (page._zone === undefined) ? 1 : page._zone;
    face(ctx, 226, 114, 92, 88, 'rgba(125,255,158,0.8)');
    for (i = 0; i < 6; i++) {
      if (i < round) part(ctx, i, SPOT[i][0], SPOT[i][1], 17, C_MD);
      else if (i > round) ring(ctx, SPOT[i][0], SPOT[i][1], 5, 1.1, 'rgba(64,255,94,0.35)');
    }
    if (!page._done && round < 6) {
      // part in hand hovers offset from its spot by the head zone
      var hx = SPOT[round][0] + (zone - 1) * 52, hy = SPOT[round][1] - 6;
      beam(ctx, hx, hy, SPOT[round][0], SPOT[round][1]);
      ring(ctx, hx, hy, 30, 1.6, 'rgba(125,255,158,0.65)');
      part(ctx, round, hx, hy, 22, C_HI);
      textC(ctx, NAMES[round] + 'を置く', 226, 26, 'bold 16px sans-serif', C_HI);
      // remaining parts waiting at the sides
      var side = 0;
      for (i = round + 1; i < 6; i++) {
        var sx = (side % 2 === 0) ? 52 : 400, sy = 66 + Math.floor(side / 2) * 58;
        part(ctx, i, sx, sy, 14, C_DIM);
        textC(ctx, NAMES[i], sx, sy + 32, '11px sans-serif', C_DIM);
        side++;
      }
    } else {
      textC(ctx, '完成！', 226, 26, 'bold 18px sans-serif', C_HI);
    }
    // zone markers under the chin, current head zone lit
    for (i = 0; i < 3; i++) {
      var zx = 126 + i * 100, hot2 = i === zone && !page._done;
      if (hot2) { arc(ctx, zx, 208, 20, Math.PI, Math.PI * 2, 2.4, C_HI); disc(ctx, zx, 196, 3.4, C_HI); }
      textC(ctx, ZONES[i], zx, 222, (hot2 ? 'bold 14px' : '12px') + ' sans-serif', hot2 ? C_HI : C_DIM);
    }
    text(ctx, round + ' / 6', 10, 26, 'bold 14px sans-serif', C_MD);
    text(ctx, '当たり ' + (page._hits || 0), 10, 46, '12px sans-serif', C_DIM);
  } else {
    var recs = recordsOf(page);
    textC(ctx, '完成した顔 合計 ' + recs.length + ' 件', 226, 32, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      face(ctx, 226, 128, 70, 66, 'rgba(125,255,158,0.45)');
      guideDots(ctx);
      textC(ctx, '記録はまだありません', 226, 216, '13px sans-serif', C_DIM);
    } else {
      var n = Math.min(recs.length, 4);
      for (i = 0; i < n; i++) {
        var cx = 226 + (i - (n - 1) / 2) * 112, cy = 128;
        face(ctx, cx, cy, 46, 52, i === n - 1 ? C_HI : 'rgba(125,255,158,0.65)');
        // mini parts scaled onto the small face
        part(ctx, 0, cx - 20, cy - 10, 9, C_MD); part(ctx, 1, cx + 20, cy - 10, 9, C_MD);
        part(ctx, 2, cx, cy + 7, 8, C_MD); part(ctx, 3, cx, cy + 27, 9, C_MD);
        part(ctx, 4, cx - 20, cy - 23, 9, C_MD); part(ctx, 5, cx + 20, cy - 23, 9, C_MD);
        textC(ctx, String(recs[recs.length - n + i].item || ''), cx, cy + 74, '11px sans-serif', C_DIM);
      }
      if (recs.length > 4) textC(ctx, '直近 4 件を表示', 226, 216, '12px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
