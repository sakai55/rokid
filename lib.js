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

// Backyard barbecue side profile: a big shade umbrella over a hooded grill
// on legs, an esky beside it, six foods on the grill plate with flame
// tongues underneath; the watch page reads the hood thermometer arc and
// smoke for remaining time, records arrive on a served platter row
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var FOODS = ['Sausages', 'Steak', 'Prawns', 'Corn', 'Skewers', 'Lamb'];
var MINS = [12, 8, 4, 10, 8, 10];
var FLIP = [6, 4, 2, 5, 4, 5];
var FX = [150, 198, 246, 294, 342, 390];
function ell(ctx, x, y, rx, ry, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i <= 28; i++) {
    var a = i / 28 * Math.PI * 2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
}
function backyard(ctx) {
  var i;
  // paling fence across the back, ground line below
  for (i = 0; i < 15; i++) {
    var x = 8 + i * 31;
    poly(ctx, [[x, 150], [x, 62], [x + 12, 50], [x + 24, 62], [x + 24, 150]], 1.2, 'rgba(64,255,94,0.22)');
  }
  line(ctx, 0, 92, 452, 92, 1.4, 'rgba(64,255,94,0.25)');
  line(ctx, 0, 214, 452, 214, 2, 'rgba(64,255,94,0.5)');
  for (i = 0; i < 12; i++) line(ctx, 14 + i * 38, 220, 30 + i * 38, 220, 1.4, C_FAINT);
  // summer sun, top left
  ring(ctx, 34, 30, 13, 2, 'rgba(125,255,158,0.7)');
  for (i = 0; i < 8; i++) {
    var a = i * Math.PI / 4;
    line(ctx, 34 + Math.cos(a) * 18, 30 + Math.sin(a) * 18, 34 + Math.cos(a) * 24, 30 + Math.sin(a) * 24, 1.8, 'rgba(125,255,158,0.55)');
  }
}
function umbrella(ctx) {
  // shade umbrella: scalloped canopy on a leaning pole, ribs to the rim
  var cx = 272, cy = 78, i;
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 168, cy);
  for (i = 0; i < 6; i++) {
    var x0 = cx - 168 + i * 56;
    ctx.quadraticCurveTo(x0 + 28, cy - 58 - Math.sin((i + 0.5) / 6 * Math.PI) * 26, x0 + 56, cy - Math.sin((i + 1) / 6 * Math.PI) * 8);
  }
  ctx.stroke();
  for (i = 0; i <= 6; i++) {
    var rx = cx - 168 + i * 56, ry = cy - Math.sin(i / 6 * Math.PI) * 8;
    line(ctx, cx, cy - 62, rx, ry, 1.3, 'rgba(64,255,94,0.45)');
    if (i > 0 && i < 6) arc(ctx, rx - 28, cy - 2, 28, 0, Math.PI, 1.6, 'rgba(64,255,94,0.5)');
  }
  line(ctx, cx, cy - 62, cx, cy - 76, 2.4, C_HI); disc(ctx, cx, cy - 79, 3.4, C_HI);
  line(ctx, cx, cy - 60, cx - 26, 214, 3, C_MD); // pole leans to its base
  poly(ctx, [[cx - 44, 214], [cx - 8, 214], [cx - 16, 202], [cx - 36, 202]], 2, C_DIM, true);
}
function esky(ctx, x, base) {
  // esky box with lid, handle and ice dots
  fillPoly(ctx, [[x - 34, base], [x - 30, base - 44], [x + 30, base - 44], [x + 34, base]], C_FILL2);
  poly(ctx, [[x - 34, base], [x - 30, base - 44], [x + 30, base - 44], [x + 34, base]], 2.2, C_MD, true);
  poly(ctx, [[x - 36, base - 44], [x + 36, base - 44], [x + 33, base - 56], [x - 33, base - 56]], 2.2, C_HI, true);
  arc(ctx, x, base - 56, 13, Math.PI, Math.PI * 2, 2.2, C_MD);
  disc(ctx, x - 16, base - 24, 3, C_DIM); disc(ctx, x + 2, base - 16, 3, C_DIM); disc(ctx, x + 17, base - 27, 3, C_DIM);
  textC(ctx, 'ESKY', x, base - 33, 'bold 9px sans-serif', C_DIM);
}
function food(ctx, i, x, y, s, c) {
  var w = 2.2 * s;
  if (i === 0) { // sausages: two curved links
    arc(ctx, x, y - 6 * s, 15 * s, Math.PI * 0.08, Math.PI * 0.92, 4.4 * s, c);
    arc(ctx, x, y - 13 * s, 13 * s, Math.PI * 0.1, Math.PI * 0.9, 4 * s, c);
  } else if (i === 1) { // steak slab with marbling
    ell(ctx, x, y - 8 * s, 19 * s, 9 * s, w, c);
    ell(ctx, x - 4 * s, y - 8 * s, 8 * s, 4 * s, 1.5 * s, c);
    disc(ctx, x + 9 * s, y - 9 * s, 2 * s, c);
  } else if (i === 2) { // prawns: curled segmented arcs
    arc(ctx, x - 6 * s, y - 9 * s, 10 * s, Math.PI * 0.7, Math.PI * 2.15, 3.6 * s, c);
    arc(ctx, x + 9 * s, y - 8 * s, 8 * s, Math.PI * 0.8, Math.PI * 2.2, 3.2 * s, c);
    line(ctx, x - 15 * s, y - 16 * s, x - 21 * s, y - 24 * s, 1.6 * s, c);
    line(ctx, x + 16 * s, y - 14 * s, x + 22 * s, y - 21 * s, 1.6 * s, c);
  } else if (i === 3) { // corn cob with kernel dots and husk
    ell(ctx, x, y - 8 * s, 19 * s, 7.5 * s, w, c);
    for (var k = -2; k <= 2; k++) { disc(ctx, x + k * 7 * s, y - 10 * s, 1.5 * s, c); disc(ctx, x + k * 7 * s, y - 5 * s, 1.5 * s, c); }
    poly(ctx, [[x - 18 * s, y - 8 * s], [x - 27 * s, y - 16 * s], [x - 24 * s, y - 2 * s]], 1.7 * s, c);
  } else if (i === 4) { // veg skewer
    line(ctx, x - 22 * s, y - 3 * s, x + 23 * s, y - 15 * s, 1.8 * s, c);
    for (var q = 0; q < 3; q++) {
      var qx = x - 12 * s + q * 12 * s, qy = y - 6 * s - q * 3.2 * s;
      poly(ctx, [[qx - 5 * s, qy - 5 * s], [qx + 5 * s, qy - 5 * s], [qx + 5 * s, qy + 5 * s], [qx - 5 * s, qy + 5 * s]], w, c, true);
    }
  } else { // lamb chop with bone
    ell(ctx, x - 4 * s, y - 9 * s, 14 * s, 9 * s, w, c);
    line(ctx, x + 8 * s, y - 9 * s, x + 20 * s, y - 15 * s, 3 * s, c);
    ring(ctx, x + 22 * s, y - 17 * s, 3.6 * s, 1.8 * s, c);
  }
}
function flames(ctx, x0, x1, y, tall) {
  for (var x = x0; x <= x1; x += 18) {
    var h = tall * (0.75 + ((x / 18) % 3) * 0.18);
    poly(ctx, [[x - 6, y], [x - 2, y - h * 0.55], [x, y - h], [x + 3, y - h * 0.5], [x + 6, y]], 1.7, 'rgba(125,255,158,0.8)');
  }
}
function grill(ctx, plateY, hotFood) {
  var i;
  // hooded grill: raised lid arc behind, body, legs and wheels
  arc(ctx, 270, plateY - 6, 148, Math.PI * 1.04, Math.PI * 1.96, 3, 'rgba(64,255,94,0.6)');
  arc(ctx, 270, plateY - 6, 136, Math.PI * 1.06, Math.PI * 1.94, 1.6, 'rgba(64,255,94,0.35)');
  line(ctx, 270, plateY - 152, 270, plateY - 140, 3, C_MD); // lid handle
  poly(ctx, [[122, plateY], [418, plateY], [404, plateY + 30], [136, plateY + 30]], 2.6, C_MD, true);
  fillPoly(ctx, [[122, plateY], [418, plateY], [404, plateY + 30], [136, plateY + 30]], C_FILL);
  for (i = 0; i < 12; i++) line(ctx, 140 + i * 24, plateY + 2, 140 + i * 24, plateY + 10, 1.6, C_DIM); // plate bars
  flames(ctx, 152, 392, plateY + 28, 20);
  line(ctx, 160, plateY + 30, 146, 214, 3, C_MD); line(ctx, 380, plateY + 30, 394, 214, 3, C_MD);
  line(ctx, 152, 196, 388, 196, 1.8, C_DIM);
  ring(ctx, 146, 208, 8, 2.2, C_MD); ring(ctx, 394, 208, 8, 2.2, C_MD);
  if (hotFood >= 0) {
    for (i = 0; i < 6; i++) {
      var hot = i === hotFood;
      food(ctx, i, FX[i], plateY - 2, hot ? 1.18 : 0.9, hot ? C_HI : C_DIM);
      if (hot) {
        ring(ctx, FX[i], plateY - 14, 27, 1.5, 'rgba(125,255,158,0.55)');
        steam(ctx, FX[i] - 8, plateY - 34, 30, 'rgba(125,255,158,0.75)', 2.2);
        steam(ctx, FX[i] + 9, plateY - 34, 38, 'rgba(125,255,158,0.55)', 2);
      }
      textC(ctx, FOODS[i], FX[i], plateY + 46, (hot ? 'bold 11px' : '9px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  }
}
function remainOf(t) {
  if (!t) return null;
  return Math.max(0, Math.ceil((t.mins * 60000 - (Date.now() - t.startedAt)) / 60000));
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    backyard(ctx); umbrella(ctx);
    esky(ctx, 58, 214);
    grill(ctx, 148, page._idx || 0);
    var sel = page._idx || 0;
    fillPoly(ctx, [[18, 12], [282, 12], [282, 38], [18, 38]], '#000000');
    textC(ctx, FOODS[sel] + ' - ' + MINS[sel] + ' min, flip at ' + FLIP[sel], 150, 30, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'watch') {
    backyard(ctx); umbrella(ctx);
    esky(ctx, 58, 214);
    grill(ctx, 148, -1);
    var timers = (st && st.timers) || [null, null, null];
    var slot = (typeof page._slot === 'number') ? page._slot : 1;
    var slotX = [196, 270, 344];
    for (i = 0; i < 3; i++) {
      var t = timers[i], r = remainOf(t), hot = i === slot;
      line(ctx, slotX[i] - 36, 118, slotX[i] - 36, 148, 1.4, C_FAINT);
      if (t) {
        var fi = FOODS.indexOf(t.name === 'Veg Skewers' ? 'Skewers' : (t.name === 'Lamb Chops' ? 'Lamb' : t.name));
        food(ctx, fi < 0 ? 0 : fi, slotX[i], 146, 1.05, hot ? C_HI : C_MD);
        // smoke height carries the remaining minutes
        var sh = r > 0 ? 14 + Math.min(44, r * 4) : 10;
        steam(ctx, slotX[i] - 7, 116, sh, r > 0 ? 'rgba(125,255,158,0.8)' : C_HI, 2.4);
        steam(ctx, slotX[i] + 8, 116, sh * 0.8, 'rgba(125,255,158,0.5)', 2);
        textC(ctx, r > 0 ? (r + ' min') : 'DONE', slotX[i], 108, 'bold 13px sans-serif', r > 0 ? C_MD : C_HI);
      } else {
        ell(ctx, slotX[i], 140, 24, 6, 1.6, C_FAINT);
        textC(ctx, 'empty', slotX[i], 112, '10px sans-serif', C_DIM);
      }
      if (hot) ring(ctx, slotX[i], 132, 40, 1.6, 'rgba(125,255,158,0.6)');
      textC(ctx, 'Slot ' + (i + 1), slotX[i], 196, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    // hood thermometer: arc gauge, needle = fraction of the slot timer left
    var cur = timers[slot], cr = remainOf(cur);
    var gx = 416, gy = 66;
    arc(ctx, gx, gy, 24, Math.PI * 0.85, Math.PI * 2.15, 2.6, C_MD);
    for (i = 0; i <= 6; i++) {
      var a = Math.PI * (0.85 + i * 1.3 / 6);
      line(ctx, gx + Math.cos(a) * 19, gy + Math.sin(a) * 19, gx + Math.cos(a) * 24, gy + Math.sin(a) * 24, 1.6, C_DIM);
    }
    var frac = cur ? (cr / cur.mins) : 0;
    var na = Math.PI * (0.85 + (1 - frac) * 1.3);
    line(ctx, gx, gy, gx + Math.cos(na) * 18, gy + Math.sin(na) * 18, 2.6, C_HI);
    disc(ctx, gx, gy, 3.4, C_HI);
    textC(ctx, cur ? (cr > 0 ? cr + ' min left' : 'done!') : 'no timer', gx, gy + 40, '10px sans-serif', C_MD);
    var selName = FOODS[(typeof page._sel === 'number') ? page._sel : 0];
    textC(ctx, 'To time: ' + selName, 150, 34, 'bold 14px sans-serif', C_HI);
  } else {
    backyard(ctx); umbrella(ctx);
    var recs = recordsOf(page);
    textC(ctx, 'Served: ' + recs.length, 150, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'Nothing served yet - finish a timer', 272, 96, '12px sans-serif', C_DIM);
    // long serving table with a platter per finished item
    line(ctx, 40, 176, 432, 176, 3, C_MD);
    line(ctx, 64, 176, 56, 214, 2.6, C_DIM); line(ctx, 408, 176, 416, 214, 2.6, C_DIM);
    esky(ctx, 58, 214);
    var last = recs.slice(-6);
    for (i = 0; i < last.length; i++) {
      var px = 116 + i * 56;
      ell(ctx, px, 170, 26, 7, 2.2, C_MD);
      ell(ctx, px, 168, 18, 4.5, 1.4, C_DIM);
      var nm = String(last[i].item || '');
      var fi2 = FOODS.indexOf(nm === 'Veg Skewers' ? 'Skewers' : (nm === 'Lamb Chops' ? 'Lamb' : nm));
      food(ctx, fi2 < 0 ? 0 : fi2, px, 166, 0.8, C_HI);
      steam(ctx, px, 138, 20, 'rgba(125,255,158,0.5)', 1.8);
      textC(ctx, nm, px, 196, '9px sans-serif', C_DIM);
    }
    if (recs.length > 6) textC(ctx, 'latest 6 of ' + recs.length, 272, 216, '10px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
