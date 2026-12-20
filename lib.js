import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix is ignored and never recorded;
// auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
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


// DI57 drawn hawker centre (v1.1.0): a pitched roof with a ceiling fan
// over six stalls, each stall drawn as its dish on the counter. Guide
// page puts the confirmed steps as stamps on the tray in the foreground;
// record page stamps finished visits onto the tray. Mechanism, content,
// storage key and error codes unchanged from v1.0.0.
var NAMES = ['Chicken Rice', 'Laksa', 'Char Kway Teow', 'Hainanese Curry', 'Satay', 'Sugar Cane Juice'];
var SHORT = ['Chicken', 'Laksa', 'Kway Teow', 'Curry', 'Satay', 'Cane Juice'];
function roofFan(ctx, fanAng) {
  var i;
  // pitched roof: ridge, two slopes, tile ribs, eaves beam
  fillPoly(ctx, [[226, 8], [446, 58], [446, 70], [226, 22], [6, 70], [6, 58]], C_FILL);
  poly(ctx, [[6, 58], [226, 8], [446, 58]], 2.6, C_MD);
  line(ctx, 6, 70, 446, 70, 2.2, 'rgba(64,255,94,0.6)');
  for (i = 1; i < 8; i++) {
    line(ctx, 226 - i * 27, 8 + i * 6.4, 226 - i * 27, 22 + i * 6.4, 1.1, C_FAINT);
    line(ctx, 226 + i * 27, 8 + i * 6.4, 226 + i * 27, 22 + i * 6.4, 1.1, C_FAINT);
  }
  // ceiling fan hanging from the ridge, blades turned by fanAng
  line(ctx, 226, 22, 226, 40, 2.4, C_MD);
  for (i = 0; i < 3; i++) {
    var a = fanAng + i * Math.PI * 2 / 3;
    var bx = 226 + Math.cos(a) * 52, by = 44 + Math.sin(a) * 13;
    fillPoly(ctx, [[226, 44], [bx - Math.sin(a) * 7, by + Math.cos(a) * 3], [bx + Math.cos(a) * 14, by + Math.sin(a) * 4], [bx + Math.sin(a) * 7, by - Math.cos(a) * 3]], 'rgba(64,255,94,0.3)');
    line(ctx, 226, 44, bx, by, 1.8, 'rgba(125,255,158,0.7)');
  }
  disc(ctx, 226, 44, 6, C_HI);
  ring(ctx, 226, 44, 9.5, 1.6, C_MD);
}
function dish(ctx, idx, x, y, s, hot) {
  // each stall drawn as its dish, centred at x,y (counter top), scale s
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM, i;
  if (idx === 0) {
    // chicken rice: oval plate, rice mound, sliced chicken, cucumber
    ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x - 13 * s, y - 6 * s, 12 * s, 8 * s, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,255,158,0.35)'; ctx.fill(); ctx.strokeStyle = c; ctx.stroke();
    for (i = 0; i < 4; i++) {
      var sx = x + (2 + i * 7) * s;
      poly(ctx, [[sx, y - 3 * s], [sx + 3 * s, y - 13 * s], [sx + 7 * s, y - 12 * s], [sx + 5 * s, y - 2 * s]], 1.8, c, true);
    }
    for (i = 0; i < 3; i++) ring(ctx, x - 24 * s + i * 7 * s, y - 2 * s, 3 * s, 1.4, dim);
    steam(ctx, x - 10 * s, y - 16 * s, 16 * s, dim, 1.6);
    steam(ctx, x + 12 * s, y - 16 * s, 13 * s, dim, 1.6);
  } else if (idx === 1) {
    // laksa: deep bowl of broth, noodle swirls, prawn, steam
    poly(ctx, [[x - 27 * s, y - 20 * s], [x + 27 * s, y - 20 * s], [x + 17 * s, y], [x - 17 * s, y]], 2.4, c, true);
    fillPoly(ctx, [[x - 27 * s, y - 20 * s], [x + 27 * s, y - 20 * s], [x + 17 * s, y], [x - 17 * s, y]], C_FILL2);
    ctx.beginPath(); ctx.ellipse(x, y - 20 * s, 27 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,255,158,0.3)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    wave(ctx, y - 20 * s, x - 20 * s, x + 20 * s, c, 1.8, 2.6 * s);
    wave(ctx, y - 16 * s, x - 15 * s, x + 15 * s, dim, 1.4, 2.2 * s);
    arc(ctx, x + 15 * s, y - 26 * s, 8 * s, Math.PI * 0.9, Math.PI * 2.1, 2.6, c);
    line(ctx, x + 21 * s, y - 31 * s, x + 28 * s, y - 37 * s, 1.6, c);
    steam(ctx, x - 12 * s, y - 30 * s, 18 * s, dim, 1.6);
    steam(ctx, x + 2 * s, y - 30 * s, 21 * s, dim, 1.6);
  } else if (idx === 2) {
    // char kway teow: wok over flame, flat noodle ribbons, spatula
    arc(ctx, x, y - 24 * s, 29 * s, Math.PI * 0.12, Math.PI * 0.88, 3, c);
    line(ctx, x - 29 * s, y - 15 * s, x - 40 * s, y - 19 * s, 3, c);
    line(ctx, x + 24 * s, y - 18 * s, x + 40 * s, y - 34 * s, 2.4, dim);
    poly(ctx, [[x + 36 * s, y - 38 * s], [x + 44 * s, y - 30 * s], [x + 38 * s, y - 26 * s], [x + 31 * s, y - 33 * s]], 1.8, dim, true);
    for (i = 0; i < 3; i++) wave(ctx, y - (18 + i * 4) * s, x - (18 - i * 3) * s, x + (18 - i * 3) * s, i ? dim : c, 2, 3 * s);
    for (i = 0; i < 5; i++) disc(ctx, x - 16 * s + i * 8 * s, y - 22 * s + (i % 2) * 4 * s, 2 * s, c);
    for (i = -1; i <= 1; i++) poly(ctx, [[x + i * 13 * s - 4 * s, y], [x + i * 13 * s, y - 9 * s], [x + i * 13 * s + 4 * s, y]], 1.8, dim);
    steam(ctx, x - 6 * s, y - 30 * s, 15 * s, dim, 1.6);
  } else if (idx === 3) {
    // Hainanese curry: plate with curry pool, potato chunks, drumstick
    ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 3 * s, 20 * s, 6.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,255,158,0.38)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    var chunks = [[-18, -6], [-8, -9], [2, -5], [-13, -2]];
    for (i = 0; i < chunks.length; i++) {
      var px = x + chunks[i][0] * s, py = y + chunks[i][1] * s;
      poly(ctx, [[px - 4 * s, py], [px, py - 4 * s], [px + 4 * s, py], [px, py + 3 * s]], 1.6, c, true);
    }
    ctx.beginPath(); ctx.ellipse(x + 17 * s, y - 8 * s, 8 * s, 6 * s, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.3)'; ctx.fill(); ctx.strokeStyle = c; ctx.stroke();
    line(ctx, x + 22 * s, y - 13 * s, x + 29 * s, y - 20 * s, 2.4, c);
    disc(ctx, x + 30 * s, y - 21 * s, 3 * s, c);
    steam(ctx, x - 8 * s, y - 14 * s, 15 * s, dim, 1.6);
  } else if (idx === 4) {
    // satay: three skewers fanned over a peanut sauce bowl
    ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,255,158,0.3)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[x - 17 * s, y], [x + 17 * s, y], [x + 11 * s, y + 6 * s], [x - 11 * s, y + 6 * s]], 1.8, c, true);
    var angs = [-0.85, -1.25, -1.65];
    for (i = 0; i < 3; i++) {
      var a = angs[i], ex = x + Math.cos(a) * 42 * s, ey = y - 4 * s + Math.sin(a) * 42 * s;
      line(ctx, x, y - 4 * s, ex, ey, 1.8, dim);
      for (var k = 1; k <= 3; k++) {
        var t = 0.38 + k * 0.19, mx = x + Math.cos(a) * 42 * s * t, my = y - 4 * s + Math.sin(a) * 42 * s * t;
        ctx.beginPath(); ctx.ellipse(mx, my, 6 * s, 4.6 * s, a, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(64,255,94,0.35)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke();
      }
    }
    steam(ctx, x + 14 * s, y - 14 * s, 12 * s, dim, 1.5);
  } else {
    // sugar cane juice: tall glass, straw, cane stalk segments beside it
    poly(ctx, [[x - 13 * s, y - 38 * s], [x + 13 * s, y - 38 * s], [x + 10 * s, y], [x - 10 * s, y]], 2.4, c, true);
    fillPoly(ctx, [[x - 12 * s, y - 30 * s], [x + 12 * s, y - 30 * s], [x + 10 * s, y], [x - 10 * s, y]], 'rgba(125,255,158,0.28)');
    line(ctx, x - 12 * s, y - 30 * s, x + 12 * s, y - 30 * s, 1.8, c);
    line(ctx, x + 4 * s, y - 30 * s, x + 16 * s, y - 50 * s, 3, c);
    for (i = 0; i < 6; i++) ring(ctx, x - 6 * s + (i % 3) * 6 * s, y - 8 * s - Math.floor(i / 3) * 10 * s, 1.9 * s, 1.2, dim);
    // cane stalk leaning on the glass, jointed segments with leaf
    line(ctx, x - 24 * s, y, x - 17 * s, y - 44 * s, 4.4, dim);
    for (i = 1; i <= 3; i++) {
      var jx = x - 24 * s + i * 1.75 * s, jy = y - i * 11 * s;
      line(ctx, jx - 3.4 * s, jy, jx + 3.4 * s, jy, 1.6, c);
    }
    poly(ctx, [[x - 17 * s, y - 44 * s], [x - 30 * s, y - 54 * s], [x - 14 * s, y - 50 * s]], 1.8, dim);
  }
}
function stallUnit(ctx, idx, cx, counterY, s, hot, done) {
  var i;
  // awning with scalloped edge over the stall
  var aw = 40 * s;
  poly(ctx, [[cx - aw, counterY - 62 * s], [cx + aw, counterY - 62 * s]], 2.4, hot ? C_HI : C_DIM);
  for (i = 0; i < 5; i++) arc(ctx, cx - aw + (i + 0.5) * aw * 2 / 5, counterY - 62 * s, aw / 5, 0, Math.PI, 1.8, hot ? C_HI : C_DIM);
  line(ctx, cx - aw, counterY - 62 * s, cx - aw, counterY, 1.6, C_FAINT);
  line(ctx, cx + aw, counterY - 62 * s, cx + aw, counterY, 1.6, C_FAINT);
  if (hot) ring(ctx, cx, counterY - 24 * s, 40 * s, 1.6, 'rgba(125,255,158,0.5)');
  dish(ctx, idx, cx, counterY - (hot ? 6 : 0), s * (hot ? 1.12 : 0.92), hot);
  // steps done as four small lamps under the awning
  for (i = 0; i < 4; i++) {
    var lx = cx - 18 * s + i * 12 * s;
    if (i < done) disc(ctx, lx, counterY - 52 * s, 3.2 * s, C_HI);
    else ring(ctx, lx, counterY - 52 * s, 3.2 * s, 1.3, C_DIM);
  }
}
function counter(ctx, y) {
  fillPoly(ctx, [[0, y], [452, y], [452, 226], [0, 226]], C_FILL);
  line(ctx, 0, y, 452, y, 2.6, C_MD);
  for (var i = 0; i < 6; i++) {
    var x = 8 + i * 74;
    rr(ctx, x, y + 8, 62, 226 - y - 16, 5);
    ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
}
function tray(ctx, cx, cy, w, h) {
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 12);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, cx - w / 2 + 9, cy - h / 2 + 8, w - 18, h - 16, 9);
  ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function loadSt(page) {
  try { return page._load(); } catch (e) { return { selected: 0, group: 0, checks: {}, records: [] }; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = loadSt(page), checks = st.checks || {}, i;
  if (kind === 'index') {
    roofFan(ctx, (page._idx || 0) * 0.7);
    counter(ctx, 186);
    for (i = 0; i < 6; i++) {
      var cx = 42 + i * 74, hot = i === (page._idx || 0);
      stallUnit(ctx, i, cx, 186, 0.82, hot, checks[String(i)] || 0);
      textC(ctx, SHORT[i], cx, 206, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
      textC(ctx, (checks[String(i)] || 0) + '/4', cx, 219, '10px sans-serif', hot ? C_MD : C_DIM);
    }
    textC(ctx, NAMES[page._idx || 0], 226, 92, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'guide') {
    var group = page._group || 0, zone = (typeof page._zone === 'number') ? page._zone : 1;
    var si = group * 3 + zone, done = checks[String(si)] || 0;
    roofFan(ctx, si * 0.7);
    counter(ctx, 158);
    for (i = 0; i < 3; i++) {
      var gi = group * 3 + i, gcx = 84 + i * 142, ghot = i === zone;
      stallUnit(ctx, gi, gcx, 158, 1.18, ghot, checks[String(gi)] || 0);
      textC(ctx, SHORT[gi], gcx, 176, (ghot ? 'bold 12px' : '11px') + ' sans-serif', ghot ? C_HI : C_DIM);
    }
    // head-direction beam from the tray up to the looked-at stall
    beam(ctx, 226, 214, 84 + zone * 142, 128);
    // tray in both hands: four step stamps fill as steps confirm
    tray(ctx, 226, 206, 250, 40);
    var stepNames = ['Queue', 'Order', 'Collect', 'Return'];
    for (i = 0; i < 4; i++) {
      var tx = 140 + i * 58, filled = i < done;
      ring(ctx, tx, 202, 15, filled ? 2.6 : 1.6, filled ? C_HI : C_DIM);
      if (filled) {
        poly(ctx, [[tx - 7, 202], [tx - 2, 208], [tx + 8, 195]], 2.6, C_HI);
        disc(ctx, tx, 202, 12, 'rgba(125,255,158,0.16)');
      } else {
        textC(ctx, String(i + 1), tx, 207, 'bold 12px sans-serif', C_DIM);
      }
      textC(ctx, stepNames[i], tx, 224, '9px sans-serif', filled ? C_HI : C_DIM);
    }
    textC(ctx, NAMES[si] + '  ' + done + '/4' + (page._sensorOk ? '' : '  (sensor off)'), 226, 92, 'bold 15px sans-serif', C_HI);
    text(ctx, 'Group ' + (group + 1) + '/2', 10, 92, '11px sans-serif', C_DIM);
  } else {
    var recs = st.records || [], last = recs.slice(-6);
    roofFan(ctx, 1.4);
    tray(ctx, 226, 152, 392, 128);
    textC(ctx, recs.length ? 'Finished visits: ' + recs.length : 'No visits stamped yet', 226, 96, 'bold 15px sans-serif', C_HI);
    if (!last.length) {
      dish(ctx, 0, 226, 168, 1.15, false);
      textC(ctx, 'Confirm all 4 steps to earn a stamp', 226, 196, '12px sans-serif', C_DIM);
    }
    for (i = 0; i < last.length; i++) {
      var sx2 = 82 + (i % 3) * 144, sy2 = 138 + Math.floor(i / 3) * 58;
      var di = NAMES.indexOf(last[i].item);
      ring(ctx, sx2, sy2, 27, 2.2, C_MD);
      ring(ctx, sx2, sy2, 22, 1.1, 'rgba(64,255,94,0.45)');
      if (di >= 0) dish(ctx, di, sx2, sy2 + 13, 0.52, true);
      textC(ctx, di >= 0 ? SHORT[di] : String(last[i].item || ''), sx2, sy2 + 40, '10px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
