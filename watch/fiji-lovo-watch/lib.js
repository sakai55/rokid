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


// Fiji lovo earth oven in cross-section: a pit dug into the ground, hot
// stones at the bottom, banana-leaf parcels buried in layers above them,
// and the earth mound heaped over the top. The six dishes are the parcels
// at different depths; the chosen one glows up through the mound (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['Palusami', 'Kokoda', 'Lovo pork', 'Lovo chicken', 'Taro', 'Cassava'];
var SECS = [3600, 1800, 5400, 4800, 3600, 3000];
var SHORT = ['Palusami', 'Kokoda', 'Pork', 'Chicken', 'Taro', 'Cassava'];
var PARCEL = [[118, 128], [196, 112], [282, 126], [152, 172], [232, 182], [316, 168]];
function leaf(ctx, x, y, len, ang, c, w) {
  var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  var mx = x + Math.cos(ang) * len * 0.5, my = y + Math.sin(ang) * len * 0.5;
  var nx = -Math.sin(ang) * len * 0.16, ny = Math.cos(ang) * len * 0.16;
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
  ctx.moveTo(x, y); ctx.quadraticCurveTo(mx + nx, my + ny, ex, ey);
  ctx.quadraticCurveTo(mx - nx, my - ny, x, y); ctx.stroke();
  line(ctx, x, y, ex, ey, 1, c);
}
function pit(ctx) {
  var i;
  // ground surface with grass tufts and banana fronds at both edges
  fillPoly(ctx, [[0, 84], [120, 78], [332, 78], [452, 84], [452, 226], [0, 226]], C_FILL);
  poly(ctx, [[0, 84], [120, 78], [332, 78], [452, 84]], 2.2, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 9; i++) {
    var gx = 14 + i * 16;
    if (gx > 96 && gx < 356) continue;
    line(ctx, gx, 84, gx - 3, 72, 1.4, C_DIM); line(ctx, gx, 84, gx + 3, 70, 1.4, C_DIM);
  }
  leaf(ctx, 8, 86, 62, -0.9, 'rgba(64,255,94,0.55)', 1.8);
  leaf(ctx, 8, 86, 54, -0.35, 'rgba(64,255,94,0.45)', 1.8);
  leaf(ctx, 444, 86, 62, Math.PI + 0.9, 'rgba(64,255,94,0.55)', 1.8);
  leaf(ctx, 444, 86, 54, Math.PI + 0.35, 'rgba(64,255,94,0.45)', 1.8);
  // earth mound heaped over the pit, layered with leaves
  fillPoly(ctx, [[104, 80], [150, 48], [226, 36], [304, 48], [350, 80]], C_FILL2);
  ctx.strokeStyle = 'rgba(125,255,158,0.65)'; ctx.lineWidth = 2.4; ctx.beginPath();
  ctx.moveTo(104, 80); ctx.quadraticCurveTo(150, 44, 226, 36);
  ctx.quadraticCurveTo(304, 44, 350, 80); ctx.stroke();
  ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(128, 80); ctx.quadraticCurveTo(168, 56, 226, 50);
  ctx.quadraticCurveTo(286, 56, 326, 80); ctx.stroke();
  leaf(ctx, 168, 62, 34, -0.25, 'rgba(64,255,94,0.5)', 1.4);
  leaf(ctx, 252, 58, 36, 0.2, 'rgba(64,255,94,0.5)', 1.4);
  leaf(ctx, 210, 48, 30, -0.1, 'rgba(64,255,94,0.4)', 1.3);
  // pit walls cut into the earth, soil strata either side
  poly(ctx, [[104, 80], [84, 150], [96, 214], [358, 214], [370, 150], [350, 80]], 2.2, 'rgba(125,255,158,0.55)');
  for (i = 0; i < 4; i++) {
    wave(ctx, 112 + i * 30, 4, 78, 'rgba(64,255,94,0.22)', 1.3, 2.5);
    wave(ctx, 112 + i * 30, 378, 448, 'rgba(64,255,94,0.22)', 1.3, 2.5);
  }
  // hot stones along the pit floor, heat shimmer above them
  for (i = 0; i < 9; i++) {
    var sx = 116 + i * 28, sy = 204 - (i % 2) * 5;
    ctx.beginPath(); ctx.ellipse(sx, sy, 13, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
    disc(ctx, sx - 3, sy - 2, 2, 'rgba(125,255,158,0.55)');
  }
  // banana-leaf lining between stones and parcels
  leaf(ctx, 104, 196, 66, -0.12, 'rgba(64,255,94,0.5)', 1.6);
  leaf(ctx, 196, 192, 70, 0.05, 'rgba(64,255,94,0.5)', 1.6);
  leaf(ctx, 288, 196, 62, -0.05, 'rgba(64,255,94,0.5)', 1.6);
}
function parcel(ctx, i, hot, ready) {
  var x = PARCEL[i][0], y = PARCEL[i][1];
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM;
  var w = i === 3 ? 34 : 29, h = 17;
  if (hot) {
    // glow rising through the mound to the surface
    fillPoly(ctx, [[x - 16, y - 8], [x, 40], [x + 16, y - 8]], 'rgba(125,255,158,0.12)');
    ring(ctx, x, y, 34, 1.5, 'rgba(125,255,158,0.55)');
  }
  // leaf-wrapped bundle: plump body, folded leaf tips, tie cords
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
  leaf(ctx, x - w + 4, y - 4, 22, Math.PI + 0.5, dim, 1.5);
  leaf(ctx, x + w - 4, y - 4, 22, -0.5, dim, 1.5);
  arc(ctx, x, y, w * 0.62, Math.PI * 0.12, Math.PI * 0.88, 1.4, dim);
  arc(ctx, x, y, w * 0.62, Math.PI * 1.12, Math.PI * 1.88, 1.4, dim);
  line(ctx, x - 9, y - h + 2, x - 9, y + h - 2, 1.5, c);
  line(ctx, x + 9, y - h + 2, x + 9, y + h - 2, 1.5, c);
  line(ctx, x - w + 6, y, x + w - 6, y, 1.2, dim);
  if (ready) { disc(ctx, x, y - h - 9, 4, C_HI); ring(ctx, x, y - h - 9, 8, 1.4, C_HI); }
  textC(ctx, SHORT[i], x, y + 4, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_MD);
}
function timersOf(page) {
  try { var st = page._load(); return (st && st.timers) || {}; } catch (e) { return {}; }
}
function stateOf(page, i) {
  var t = timersOf(page)[String(i)];
  if (!t) return { kind: 'idle', frac: 0, left: 0 };
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  if (el >= t.secs) return { kind: 'ready', frac: 1, left: 0 };
  return { kind: 'running', frac: el / t.secs, left: t.secs - el };
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    pit(ctx);
    var sel = page._idx || 0;
    for (i = 0; i < 6; i++) parcel(ctx, i, i === sel, stateOf(page, i).kind === 'ready');
    steam(ctx, 196, 44, 26, 'rgba(125,255,158,0.5)', 2);
    steam(ctx, 252, 42, 30, 'rgba(125,255,158,0.4)', 2);
    textC(ctx, NAMES[sel] + '  ' + SECS[sel] + ' sec', 226, 24, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'watch') {
    pit(ctx);
    var sel2 = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var s = stateOf(page, i);
      parcel(ctx, i, i === sel2, s.kind === 'ready');
      if (s.kind === 'running') {
        // steam wisps through the leaves: taller and denser as time runs out
        var n = 1 + Math.round(s.frac * 3);
        for (var k = 0; k < n; k++) {
          steam(ctx, PARCEL[i][0] - 12 + k * 9, 52, 16 + s.frac * 22, 'rgba(125,255,158,0.55)', 1.8);
        }
      } else if (s.kind === 'ready') {
        steam(ctx, PARCEL[i][0] - 8, 50, 34, C_HI, 2.2);
        steam(ctx, PARCEL[i][0] + 8, 50, 38, C_HI, 2.2);
      }
    }
    var label = page._timerState ? page._timerState(sel2) : '';
    textC(ctx, NAMES[sel2] + ' - ' + label, 226, 24, 'bold 16px sans-serif', C_HI);
  } else {
    // record: the uncovered feast mat, one leaf plate per dish out
    var recs = recordsOf(page);
    textC(ctx, 'Out of the pit: ' + recs.length, 226, 30, 'bold 16px sans-serif', C_HI);
    // woven mat in perspective
    fillPoly(ctx, [[52, 78], [400, 78], [432, 214], [20, 214]], C_FILL);
    poly(ctx, [[52, 78], [400, 78], [432, 214], [20, 214]], 2.4, 'rgba(125,255,158,0.6)', true);
    for (i = 0; i < 7; i++) line(ctx, 52 + i * 58 - i * 2, 78, 20 + i * 69, 214, 1.1, C_FAINT);
    for (i = 0; i < 5; i++) {
      var my = 78 + i * 34;
      line(ctx, 52 - i * 8, my, 400 + i * 8, my, 1.1, C_FAINT);
    }
    leaf(ctx, 30, 70, 58, -0.7, 'rgba(64,255,94,0.5)', 1.8);
    leaf(ctx, 422, 70, 58, Math.PI + 0.7, 'rgba(64,255,94,0.5)', 1.8);
    if (!recs.length) textC(ctx, 'No dish out yet', 226, 150, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var px = 92 + (i % 4) * 90, py = 116 + Math.floor(i / 4) * 62;
      leaf(ctx, px - 30, py + 10, 60, -0.08, 'rgba(64,255,94,0.55)', 1.6);
      ctx.beginPath(); ctx.ellipse(px, py, 27, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
      line(ctx, px - 8, py - 13, px - 8, py + 13, 1.4, C_MD);
      line(ctx, px + 8, py - 13, px + 8, py + 13, 1.4, C_MD);
      steam(ctx, px, py - 18, 18, 'rgba(125,255,158,0.5)', 1.6);
      textC(ctx, String(recs[i].item || ''), px, py + 32, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
