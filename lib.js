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


// Trinidad Carnival mas band: a feathered headdress arcs over the street
// parade route, and the eight carnival events are costume pieces set along
// the route (steelpan, guitar, whistle, limbo bar, paint mask, mas mask,
// fighting sticks, panorama flag). The chosen piece rises off the road
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['Steelpan', 'Calypso', 'Soca', 'Limbo', 'J\'ouvert', 'Masquerade', 'Stick Fighting', 'Panorama'];
var SHORT = ['Steelpan', 'Calypso', 'Soca', 'Limbo', 'J\'ouvert', 'Mas mask', 'Stick Fight', 'Panorama'];
var SEQ = [3, 0, 6, 1, 4, 7, 2, 5, 3, 0];
var SPOT = [[44, 176], [98, 192], [152, 178], [206, 194], [260, 178], [314, 194], [368, 178], [416, 192]];
function plume(ctx, cx, cy, lean, scale, hot) {
  // feather fan: long plumes radiating from the headband, each with barbs
  var i;
  for (i = 0; i < 9; i++) {
    var a = -Math.PI / 2 + (i - 4) * 0.27 + lean;
    var len = (96 - Math.abs(i - 4) * 10) * scale;
    var ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len;
    var c = (hot && i === 4) ? C_HI : (i % 2 ? 'rgba(125,255,158,0.75)' : 'rgba(64,255,94,0.55)');
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.55 - Math.sin(a) * 7,
      cy + Math.sin(a) * len * 0.55 + Math.cos(a) * 7, ex, ey);
    ctx.stroke();
    // feather eye near the tip and barbs along the shaft
    ctx.beginPath(); ctx.ellipse(ex - Math.cos(a) * 10, ey - Math.sin(a) * 10, 6 * scale, 10 * scale, a + Math.PI / 2, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
    disc(ctx, ex - Math.cos(a) * 10, ey - Math.sin(a) * 10, 2, c);
    for (var k = 1; k <= 3; k++) {
      var t = k / 4.5, bx = cx + Math.cos(a) * len * t, by = cy + Math.sin(a) * len * t;
      line(ctx, bx, by, bx - Math.sin(a) * 8 * scale + Math.cos(a) * 5, by + Math.cos(a) * 8 * scale + Math.sin(a) * 5, 1.1, c);
      line(ctx, bx, by, bx + Math.sin(a) * 8 * scale + Math.cos(a) * 5, by - Math.cos(a) * 8 * scale + Math.sin(a) * 5, 1.1, c);
    }
  }
  // beaded headband the plumes grow from
  arc(ctx, cx, cy + 4, 30 * scale, Math.PI * 1.08, Math.PI * 1.92, 3.4, C_HI);
  for (i = 0; i < 7; i++) {
    var ba = Math.PI * (1.14 + i * 0.12);
    disc(ctx, cx + Math.cos(ba) * 30 * scale, cy + 4 + Math.sin(ba) * 30 * scale, 2.4, C_MD);
  }
}
function route(ctx) {
  var i;
  // street parade route sweeping across the lower frame, kerb and dashes
  fillPoly(ctx, [[0, 168], [150, 196], [310, 168], [452, 196], [452, 226], [0, 226]], C_FILL);
  ctx.strokeStyle = 'rgba(125,255,158,0.55)'; ctx.lineWidth = 2.2; ctx.beginPath();
  ctx.moveTo(0, 168); ctx.quadraticCurveTo(150, 202, 226, 184);
  ctx.quadraticCurveTo(310, 166, 452, 196); ctx.stroke();
  for (i = 0; i < 8; i++) {
    var x = 26 + i * 56, y = 206 + Math.sin(i / 7 * Math.PI * 2) * 5;
    line(ctx, x, y, x + 24, y - 2, 2.4, 'rgba(64,255,94,0.4)');
  }
  // bunting strung over the street
  ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(0, 118); ctx.quadraticCurveTo(226, 152, 452, 118); ctx.stroke();
  for (i = 0; i < 11; i++) {
    var t = i / 10, bx = t * 452, by = 118 + Math.sin(t * Math.PI) * 17;
    fillPoly(ctx, [[bx - 7, by], [bx + 7, by], [bx, by + 13]], i % 2 ? 'rgba(125,255,158,0.4)' : 'rgba(64,255,94,0.25)');
  }
}
function piece(ctx, i, x, y, hot, target) {
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM;
  if (hot) ring(ctx, x, y - 14, 27, 1.5, 'rgba(125,255,158,0.55)');
  if (target) { ring(ctx, x, y - 14, 33, 1.8, C_HI); disc(ctx, x, y - 52, 3.4, C_HI); }
  if (i === 0) {
    // steelpan: dished drum on a stand, note dents inside
    ctx.beginPath(); ctx.ellipse(x, y - 18, 21, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 18, 12, 5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = dim; ctx.lineWidth = 1.4; ctx.stroke();
    disc(ctx, x - 14, y - 19, 2.2, dim); disc(ctx, x + 14, y - 19, 2.2, dim); disc(ctx, x, y - 18, 2.4, c);
    line(ctx, x - 16, y - 12, x - 20, y + 12, 2, dim); line(ctx, x + 16, y - 12, x + 20, y + 12, 2, dim);
    line(ctx, x - 22, y + 12, x + 22, y + 12, 2, dim);
    line(ctx, x - 26, y - 34, x - 12, y - 22, 2, c); disc(ctx, x - 27, y - 35, 2.6, c);
    line(ctx, x + 26, y - 34, x + 12, y - 22, 2, c); disc(ctx, x + 27, y - 35, 2.6, c);
  } else if (i === 1) {
    // calypso guitar leaning on the route
    ctx.beginPath(); ctx.ellipse(x - 4, y - 8, 14, 16, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
    ring(ctx, x - 6, y - 10, 5.5, 1.6, dim);
    line(ctx, x + 4, y - 20, x + 20, y - 42, 3.4, c);
    for (var k = 0; k < 3; k++) line(ctx, x + 12 + k * 4, y - 30 - k * 5, x + 16 + k * 4, y - 27 - k * 5, 1.3, dim);
    line(ctx, x - 12, y + 2, x + 10, y - 26, 1.1, dim);
  } else if (i === 2) {
    // soca whistle on a cord, sound arcs
    rr(ctx, x - 16, y - 24, 26, 13, 5); ctx.fillStyle = C_FILL2; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
    poly(ctx, [[x + 10, y - 24], [x + 24, y - 18], [x + 10, y - 11]], 2, c, true);
    ring(ctx, x - 6, y - 17, 4.5, 1.6, dim);
    arc(ctx, x + 28, y - 18, 9, -0.9, 0.9, 1.8, c);
    arc(ctx, x + 28, y - 18, 16, -0.9, 0.9, 1.5, dim);
    ctx.strokeStyle = dim; ctx.lineWidth = 1.4; ctx.beginPath();
    ctx.moveTo(x - 14, y - 22); ctx.quadraticCurveTo(x - 22, y - 2, x - 12, y + 10); ctx.stroke();
  } else if (i === 3) {
    // limbo bar between two posts, dancer bent under it
    line(ctx, x - 24, y + 12, x - 24, y - 34, 2.6, dim); line(ctx, x + 24, y + 12, x + 24, y - 34, 2.6, dim);
    line(ctx, x - 27, y - 26, x + 27, y - 26, hot ? 3.6 : 2.8, c);
    disc(ctx, x - 24, y - 36, 3, c); disc(ctx, x + 24, y - 36, 3, c);
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.moveTo(x - 14, y + 10); ctx.quadraticCurveTo(x, y - 16, x + 14, y + 2); ctx.stroke();
    ring(ctx, x + 17, y + 4, 4.5, 2, c);
    line(ctx, x - 14, y + 10, x - 18, y + 14, 2.2, c);
  } else if (i === 4 || i === 5) {
    // mask: jouvert paint splash or masquerade eye mask with beads
    ctx.beginPath(); ctx.ellipse(x, y - 16, 20, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x - 8, y - 19, 4.6, 3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 8, y - 19, 4.6, 3, 0, 0, Math.PI * 2); ctx.stroke();
    arc(ctx, x, y - 12, 8, Math.PI * 0.15, Math.PI * 0.85, 1.8, c);
    if (i === 4) {
      for (var k2 = 0; k2 < 7; k2++) {
        var a = k2 / 7 * Math.PI * 2;
        disc(ctx, x + Math.cos(a) * 24, y - 16 + Math.sin(a) * 19, 2.2, dim);
        line(ctx, x + Math.cos(a) * 19, y - 16 + Math.sin(a) * 14, x + Math.cos(a) * 23, y - 16 + Math.sin(a) * 18, 1.4, dim);
      }
    } else {
      for (var k3 = 0; k3 < 5; k3++) disc(ctx, x - 16 + k3 * 8, y - 32 - Math.sin(k3 / 4 * Math.PI) * 5, 2.6, c);
      line(ctx, x - 20, y - 18, x - 30, y - 8, 1.4, dim); line(ctx, x + 20, y - 18, x + 30, y - 8, 1.4, dim);
    }
  } else if (i === 6) {
    // stick fighting: crossed bois sticks with a guard ring
    line(ctx, x - 20, y + 10, x + 18, y - 40, hot ? 3.6 : 2.8, c);
    line(ctx, x + 20, y + 10, x - 18, y - 40, hot ? 3.6 : 2.8, c);
    disc(ctx, x + 19, y - 42, 3.2, c); disc(ctx, x - 19, y - 42, 3.2, c);
    ring(ctx, x, y - 16, 10, 1.8, dim);
    arc(ctx, x, y + 12, 24, Math.PI * 1.1, Math.PI * 1.9, 1.6, dim);
  } else {
    // panorama flag on its pole, waving over the band
    line(ctx, x - 14, y + 14, x - 14, y - 44, 2.8, c);
    disc(ctx, x - 14, y - 47, 3.2, c);
    ctx.fillStyle = hot ? 'rgba(125,255,158,0.4)' : 'rgba(64,255,94,0.25)';
    ctx.beginPath(); ctx.moveTo(x - 14, y - 44);
    ctx.quadraticCurveTo(x + 4, y - 52, x + 24, y - 42);
    ctx.quadraticCurveTo(x + 4, y - 34, x - 14, y - 26);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    ring(ctx, x + 4, y - 39, 5.5, 1.6, c);
  }
  textC(ctx, SHORT[i], x, y + 26, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_MD);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    plume(ctx, 226, 108, 0, 1, true);
    route(ctx);
    var sel = page._idx || 0;
    for (i = 0; i < 8; i++) piece(ctx, i, SPOT[i][0], SPOT[i][1] - (i === sel ? 16 : 0), i === sel, false);
    var best = null; try { best = page._load().best; } catch (e) {}
    textC(ctx, NAMES[sel] + (best === null || best === undefined ? '' : '  -  Best ' + best + '/10'), 226, 24, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'play') {
    var zone = (page._zone === undefined) ? 1 : page._zone;
    var lean = (zone - 1) * 0.22;
    plume(ctx, 226 + (zone - 1) * 26, 104, lean, 0.92, false);
    route(ctx);
    var round = Math.min(page._round || 0, 9);
    var target = SEQ[round], sel2 = page._sel || 0;
    for (i = 0; i < 8; i++) piece(ctx, i, SPOT[i][0], SPOT[i][1] - (i === sel2 ? 16 : 0), i === sel2, !page._done && i === target);
    // ten round pips strung under the headdress
    for (i = 0; i < 10; i++) {
      var px = 146 + i * 18;
      if (i < (page._round || 0)) disc(ctx, px, 132, 4.4, C_MD);
      else ring(ctx, px, 132, 4.4, 1.5, i === round && !page._done ? C_HI : C_DIM);
    }
    if (page._done) textC(ctx, 'Settled ' + (page._hits || 0) + '/10', 226, 24, 'bold 17px sans-serif', C_HI);
    else textC(ctx, 'Target: ' + NAMES[target] + '   Hits ' + (page._hits || 0) + ' - Miss ' + (page._miss || 0), 226, 24, 'bold 15px sans-serif', C_HI);
  } else {
    // record: costume rack, one hanging piece per settled game
    var recs = recordsOf(page);
    var best2 = null; try { best2 = page._load().best; } catch (e) {}
    textC(ctx, 'Carnival games: ' + recs.length + (best2 === null || best2 === undefined ? '' : '  -  Best ' + best2 + '/10'), 226, 30, 'bold 16px sans-serif', C_HI);
    line(ctx, 36, 62, 416, 62, 3.4, C_MD);
    line(ctx, 44, 62, 44, 216, 2.6, C_DIM); line(ctx, 408, 62, 408, 216, 2.6, C_DIM);
    line(ctx, 28, 216, 60, 216, 2.6, C_DIM); line(ctx, 392, 216, 424, 216, 2.6, C_DIM);
    plume(ctx, 226, 62, 0, 0.42, false);
    if (!recs.length) textC(ctx, 'No settled game yet', 226, 150, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var hx = 72 + i * 58;
      poly(ctx, [[hx, 62], [hx - 15, 84], [hx + 15, 84]], 1.8, C_DIM, true);
      piece(ctx, i % 8, hx, 128, false, false);
      textC(ctx, String(recs[i].item || '').replace('Hits ', ''), hx, 168, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
