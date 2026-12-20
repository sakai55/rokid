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

// Crop Over carnival (v1.1.0): sugar-cane stalks frame the scene and the
// eight festival events are feathered costume headdresses strung along a
// parade route; the chosen headdress flares. Play page enlarges the chosen
// headdress against the target, ringed by the ten rounds. Record page
// parades the headdresses past as finished games pile up.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['Kadooment Day parade', 'Foreday Morning', 'Calypso tent', 'Soca competition', 'Craft market', 'Food fair', 'Grand Kadooment costumes', 'Pic-O-De-Crop finals'];
var SHORT = ['Kadooment', 'Foreday', 'Calypso', 'Soca', 'Craft', 'Food fair', 'Costumes', 'Pic-O-De'];
var SEQ = [5, 2, 7, 0, 4, 1, 6, 3, 5, 2];
function cane(ctx, x, top, bot, lean) {
  var c = 'rgba(64,255,94,0.55)';
  line(ctx, x, bot, x + lean, top, 5, c);
  line(ctx, x + 7, bot, x + 7 + lean, top + 26, 3.4, 'rgba(64,255,94,0.35)');
  for (var y = bot - 34; y > top + 16; y -= 34) {
    var t = (bot - y) / (bot - top);
    line(ctx, x + lean * t - 4, y, x + lean * t + 11, y, 2, C_DIM);
  }
  // long leaves arching from the top
  for (var k = -2; k <= 2; k++) {
    ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + lean, top);
    ctx.quadraticCurveTo(x + lean + k * 22, top - 26, x + lean + k * 34, top + 14 + Math.abs(k) * 9);
    ctx.stroke();
  }
}
function headdress(ctx, i, x, y, s, c, flare) {
  var k, n = 5 + (i % 4); // feather count varies by event
  if (flare) {
    for (k = 0; k < 12; k++) {
      var ra = k * Math.PI / 6;
      line(ctx, x + Math.cos(ra) * s * 1.55, y - s * 0.4 + Math.sin(ra) * s * 1.55,
              x + Math.cos(ra) * s * 1.85, y - s * 0.4 + Math.sin(ra) * s * 1.85, 2, 'rgba(125,255,158,0.75)');
    }
    ring(ctx, x, y - s * 0.4, s * 1.42, 1.6, 'rgba(125,255,158,0.5)');
  }
  // feather fan: each feather a shaft with a leaf tip; even events peak in
  // the middle, odd events twin-peak
  for (k = 0; k < n; k++) {
    var t = n === 1 ? 0 : (k / (n - 1)) * 2 - 1; // -1..1
    var ang = -Math.PI / 2 + t * 1.15;
    var len = s * (i % 2 ? (1.55 - Math.abs(Math.abs(t) - 0.55) * 0.9) : (1.75 - Math.abs(t) * 0.75));
    var bx = x + t * s * 0.42, by = y - s * 0.42;
    var tx = bx + Math.cos(ang) * len, ty = by + Math.sin(ang) * len;
    line(ctx, bx, by, tx, ty, Math.max(1.6, s * 0.07), c);
    var px = -Math.sin(ang), py = Math.cos(ang), lw2 = s * 0.2;
    poly(ctx, [[tx, ty], [tx - Math.cos(ang) * s * 0.42 + px * lw2, ty - Math.sin(ang) * s * 0.42 + py * lw2],
               [tx - Math.cos(ang) * s * 0.62, ty - Math.sin(ang) * s * 0.62],
               [tx - Math.cos(ang) * s * 0.42 - px * lw2, ty - Math.sin(ang) * s * 0.42 - py * lw2]], Math.max(1.4, s * 0.06), c, true);
  }
  // beaded band and face
  arc(ctx, x, y - s * 0.28, s * 0.52, Math.PI * 1.05, Math.PI * 1.95, Math.max(2.4, s * 0.14), c);
  for (k = -2; k <= 2; k++) disc(ctx, x + k * s * 0.24, y - s * (0.78 - Math.abs(k) * 0.09), Math.max(1.8, s * 0.08), c);
  ring(ctx, x, y + s * 0.08, s * 0.42, Math.max(1.8, s * 0.08), c);
  disc(ctx, x - s * 0.15, y, Math.max(1.6, s * 0.06), c);
  disc(ctx, x + s * 0.15, y, Math.max(1.6, s * 0.06), c);
  arc(ctx, x, y + s * 0.14, s * 0.2, 0.15 * Math.PI, 0.85 * Math.PI, Math.max(1.6, s * 0.06), c);
  // costume collar feathers below the chin
  for (k = -2; k <= 2; k++) line(ctx, x + k * s * 0.2, y + s * 0.52, x + k * s * 0.34, y + s * 0.92, Math.max(1.6, s * 0.07), c);
}
function route(ctx) {
  ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 196);
  ctx.bezierCurveTo(130, 150, 180, 210, 300, 168);
  ctx.bezierCurveTo(380, 140, 420, 178, 448, 158);
  ctx.stroke();
  for (var i = 0; i < 14; i++) disc(ctx, 24 + i * 32, 190 - Math.sin(i * 0.9) * 14, 2, C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  var i;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') {
    var idx = page._idx || 0;
    cane(ctx, 14, 44, 226, 12); cane(ctx, 424, 40, 226, -14);
    route(ctx);
    for (i = 0; i < 8; i++) {
      var hx = 58 + i * 48, hy = 118 - Math.sin(i * 0.85) * 26;
      var hot = i === idx;
      headdress(ctx, i, hx, hy, hot ? 27 : 21, hot ? C_HI : C_MD, hot);
      textC(ctx, SHORT[i], hx, hy + 44, (hot ? 'bold ' : '') + '9px sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, NAMES[idx], 226, 216, 'bold 16px sans-serif', C_HI);
    var st = null; try { st = page._load(); } catch (e) {}
    var best = (st && st.best !== null && st.best !== undefined) ? ('Best ' + st.best + '/10') : 'Best none yet';
    text(ctx, best, 34, 26, '12px sans-serif', C_MD);
    text(ctx, 'Crop Over', 452 - textW('Crop Over', 12) - 34, 26, '12px sans-serif', C_DIM);
  } else if (kind === 'play') {
    var round = Math.min(page._round || 0, 9), sel = page._sel || 0, zone = page._zone || 0;
    cane(ctx, 428, 48, 226, -12);
    // target headdress small at left, chosen one large in the round ring
    ring(ctx, 66, 104, 52, 1.6, C_DIM);
    headdress(ctx, SEQ[round], 66, 112, 30, C_MD, false);
    textC(ctx, 'Target', 66, 34, '12px sans-serif', C_DIM);
    textC(ctx, SHORT[SEQ[round]], 66, 178, 'bold 13px sans-serif', C_MD);
    textC(ctx, 'Round ' + (round + 1) + ' / 10', 66, 200, '12px sans-serif', C_DIM);
    var cx = 256, cy = 118;
    for (i = 0; i < 10; i++) {
      var a0 = -Math.PI / 2 + i * Math.PI / 5 + 0.05, a1 = -Math.PI / 2 + (i + 1) * Math.PI / 5 - 0.05;
      var done = i < (page._round || 0), cur = i === (page._round || 0);
      arc(ctx, cx, cy, 76, a0, a1, cur ? 6 : 4, done ? C_HI : (cur ? C_MD : C_FAINT));
    }
    headdress(ctx, sel, cx, cy + 16, 44, page._done ? C_MD : C_HI, !page._done);
    textC(ctx, page._done ? ('Settled ' + (page._hits || 0) + '/10') : NAMES[sel], cx, 216, 'bold 15px sans-serif', C_HI);
    var zones = ['Left', 'Centre', 'Right'];
    for (i = 0; i < 3; i++) {
      var zx = 190 + i * 66;
      textC(ctx, zones[i], zx, 26, (i === zone ? 'bold 14px' : '12px') + ' sans-serif', i === zone ? C_HI : C_DIM);
      if (i === zone) poly(ctx, [[zx - 7, 32], [zx + 7, 32], [zx, 42]], 2, C_HI, true);
    }
    textC(ctx, 'Hits ' + (page._hits || 0), 392, 108, '13px sans-serif', C_MD);
    textC(ctx, 'Misses ' + (page._miss || 0), 392, 130, '13px sans-serif', C_MD);
    textC(ctx, page._done ? 'To records' : 'Nod to join in', 392, 156, '11px sans-serif', C_DIM);
  } else {
    var recs = recordsOf(page);
    cane(ctx, 14, 52, 226, 10); cane(ctx, 424, 48, 226, -12);
    route(ctx);
    textC(ctx, 'Crop Over records ' + recs.length, 226, 34, 'bold 16px sans-serif', C_HI);
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    if (st2 && st2.best !== null && st2.best !== undefined) textC(ctx, 'Best ' + st2.best + '/10', 226, 58, '13px sans-serif', C_MD);
    if (!recs.length) {
      headdress(ctx, 0, 226, 130, 34, C_DIM, false);
      textC(ctx, 'No records yet', 226, 200, '12px sans-serif', C_DIM);
    }
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i];
      var hx2 = 74 + i * 62, hy2 = 122 - Math.sin(i * 1.1) * 16;
      headdress(ctx, i % 8, hx2, hy2, 26, i === 0 ? C_HI : C_MD, i === 0);
      // score banner under each headdress
      rr(ctx, hx2 - 28, hy2 + 34, 56, 17, 4); ctx.fillStyle = C_FILL2; ctx.fill();
      ctx.strokeStyle = i === 0 ? C_HI : C_DIM; ctx.lineWidth = 1.4; ctx.stroke();
      textC(ctx, String(r.item || ''), hx2, hy2 + 46, '10px sans-serif', i === 0 ? C_HI : C_MD);
    }
    if (recs.length) textC(ctx, 'One record per finished 10-round game', 226, 218, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
