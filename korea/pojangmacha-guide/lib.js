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

// KR31 pojangmacha-guide v1.1.0: night stall tent. A striped canopy
// stretches over a long counter, six steaming plates are the six corners,
// round stools wait in front, and the chosen seat lights its tent lamp;
// the detail page enlarges the plate and stamps each check, the record
// page fills the counter seat by seat. Mechanism, content, key, codes
// unchanged.
var STALL_NAMES = ['어묵 코너', '떡볶이 코너', '순대 코너', '김밥 코너', '튀김 코너', '안주 코너'];
var STALL_SHORT = ['어묵', '떡볶이', '순대', '김밥', '튀김', '안주'];

// One food glyph per corner on its plate, centred (x,y), scale s.
function food(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // eomuk skewers standing in broth
    for (k = -1; k <= 1; k++) {
      line(ctx, x + k * s * 0.45, y + s * 0.55, x + k * s * 0.6, y - s * 0.95, 1.8, c);
      for (var j = 0; j < 3; j++) {
        var fy = y - s * 0.75 + j * s * 0.5, fx = x + k * s * (0.57 - j * 0.05);
        poly(ctx, [[fx - s * 0.3, fy], [fx + s * 0.3, fy - s * 0.12], [fx + s * 0.3, fy + s * 0.24], [fx - s * 0.3, fy + s * 0.36]], 1.6, c, true);
      }
    }
  } else if (i === 1) { // tteokbokki rice cakes in sauce
    for (k = 0; k < 5; k++) {
      var tx = x - s * 0.7 + (k % 3) * s * 0.65, ty = y - s * 0.35 + Math.floor(k / 3) * s * 0.62;
      rr(ctx, tx, ty, s * 0.58, s * 0.3, s * 0.15); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    }
    arc(ctx, x, y + s * 0.15, s * 0.95, Math.PI * 0.15, Math.PI * 0.85, 1.4, c);
  } else if (i === 2) { // sundae slices, dark rings
    for (k = 0; k < 4; k++) {
      var sx = x - s * 0.62 + k * s * 0.42, sy = y + ((k % 2) ? -s * 0.28 : s * 0.18);
      ring(ctx, sx, sy, s * 0.3, 2.2, c);
      disc(ctx, sx - s * 0.08, sy - s * 0.05, s * 0.06, c);
      disc(ctx, sx + s * 0.1, sy + s * 0.09, s * 0.06, c);
    }
  } else if (i === 3) { // gimbap roll cross-sections
    for (k = 0; k < 3; k++) {
      var gx = x - s * 0.55 + k * s * 0.55, gy = y + ((k === 1) ? -s * 0.3 : s * 0.22);
      ring(ctx, gx, gy, s * 0.34, 2.4, c);
      ring(ctx, gx, gy, s * 0.2, 1.2, c);
      disc(ctx, gx, gy, s * 0.08, c);
    }
  } else if (i === 4) { // fried shrimp, curled tails
    for (k = 0; k < 3; k++) {
      var ex = x - s * 0.55 + k * s * 0.55, ey = y + ((k === 1) ? -s * 0.25 : s * 0.2);
      arc(ctx, ex, ey, s * 0.34, Math.PI * 0.9, Math.PI * 2.5, 2.4, c);
      arc(ctx, ex, ey, s * 0.2, Math.PI * 0.9, Math.PI * 2.5, 1.4, c);
      poly(ctx, [[ex - s * 0.34, ey - s * 0.1], [ex - s * 0.62, ey - s * 0.42], [ex - s * 0.18, ey - s * 0.4]], 1.6, c, true);
    }
  } else { // anju: grilled skewer with onion rings
    line(ctx, x - s * 0.95, y + s * 0.6, x + s * 0.95, y - s * 0.6, 1.8, c);
    for (k = 0; k < 4; k++) {
      var ax = x - s * 0.6 + k * s * 0.4, ay = y + s * 0.38 - k * s * 0.25;
      rr(ctx, ax - s * 0.18, ay - s * 0.18, s * 0.36, s * 0.36, 3);
      ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ring(ctx, x - s * 0.55, y - s * 0.55, s * 0.24, 1.6, c);
    ring(ctx, x + s * 0.45, y + s * 0.55, s * 0.24, 1.6, c);
  }
}

// Plate: rim ellipse, inner ring, steam when hot.
function plate(ctx, x, y, r, hot) {
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 2.6 : 2;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.72, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
  if (hot) {
    steam(ctx, x - r * 0.35, y - r * 0.4, r * 0.9, 'rgba(125,255,158,0.7)', 2);
    steam(ctx, x + r * 0.3, y - r * 0.45, r * 1.1, C_DIM, 2);
  }
}

// Tent canopy, poles, bulb string; litIdx seat lamp glows.
function tent(ctx, litIdx) {
  var i;
  // striped sloped canopy with scalloped front edge
  fillPoly(ctx, [[6, 66], [226, 18], [446, 66], [446, 82], [6, 82]], C_FILL);
  poly(ctx, [[6, 66], [226, 18], [446, 66]], 2.6, C_HI);
  for (i = 0; i < 9; i++) {
    var x = 30 + i * 49;
    var topY = 18 + Math.abs(x - 226) * 48 / 220; // along the slope
    line(ctx, x, topY + 3, x - 8, 80, 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.32)');
  }
  for (i = 0; i < 12; i++) arc(ctx, 24 + i * 37, 82, 18, 0, Math.PI, 1.8, C_MD);
  line(ctx, 6, 82, 446, 82, 2, C_MD);
  // side poles and hanging flap edges
  line(ctx, 16, 82, 16, 218, 2.6, C_MD); line(ctx, 436, 82, 436, 218, 2.6, C_MD);
  for (i = 0; i < 5; i++) {
    line(ctx, 16, 96 + i * 26, 34, 108 + i * 26, 1.2, C_FAINT);
    line(ctx, 436, 96 + i * 26, 418, 108 + i * 26, 1.2, C_FAINT);
  }
  // bulb string sagging under the canopy, one lamp per seat
  for (i = 0; i < 6; i++) {
    var bx = 52 + i * 70, by = 104 + Math.sin(i / 5 * Math.PI) * 8;
    if (i < 5) {
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.beginPath();
      ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 35, by + 16, bx + 70, 104 + Math.sin((i + 1) / 5 * Math.PI) * 8); ctx.stroke();
    }
    line(ctx, bx, by - 8, bx, by, 1.6, C_DIM);
    if (i === litIdx) {
      ring(ctx, bx, by + 7, 13, 1.6, 'rgba(125,255,158,0.6)');
      disc(ctx, bx, by + 7, 6, C_HI);
      beam(ctx, bx, by + 14, bx, 152);
    } else {
      ring(ctx, bx, by + 6, 5, 1.8, C_MD);
    }
  }
}

// Long counter with front panel slats and round stools.
function counter(ctx) {
  var i;
  fillPoly(ctx, [[28, 160], [424, 160], [424, 196], [28, 196]], C_FILL);
  line(ctx, 22, 158, 430, 158, 3.4, C_HI);
  line(ctx, 28, 196, 424, 196, 2.2, C_MD);
  for (i = 0; i < 13; i++) line(ctx, 48 + i * 30, 164, 48 + i * 30, 192, 1.2, C_FAINT);
  for (i = 0; i < 6; i++) {
    var sx = 52 + i * 70;
    ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.ellipse(sx, 208, 17, 6, 0, 0, Math.PI * 2); ctx.stroke();
    line(ctx, sx, 214, sx, 222, 2.4, C_MD);
    line(ctx, sx - 10, 222, sx + 10, 222, 2, C_MD);
  }
}

export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, recs;
  if (kind === 'index') {
    var idx = page._idx || 0;
    tent(ctx, idx);
    counter(ctx);
    for (i = 0; i < 6; i++) {
      var x = 52 + i * 70, hot = i === idx;
      food(ctx, i, x, 140, hot ? 21 : 16, hot ? C_HI : C_MD);
      plate(ctx, x, 156, hot ? 30 : 25, hot);
      textC(ctx, STALL_SHORT[i], x, 186, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, STALL_NAMES[idx], 226, 44, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'detail') {
    var sel = 0; try { var st0 = page._load(); if (typeof st0.selected === 'number') sel = st0.selected; } catch (e) {}
    var n = page._n || 0;
    tent(ctx, sel);
    // enlarged plate on the counter, checks stamped around its rim
    line(ctx, 92, 214, 360, 214, 3.2, C_HI);
    for (i = 0; i < 7; i++) line(ctx, 116 + i * 36, 218, 116 + i * 36, 226, 1.2, C_FAINT);
    food(ctx, sel, 226, 156, 56, C_HI);
    plate(ctx, 226, 188, 80, true);
    textC(ctx, STALL_NAMES[sel] + '  ' + n + ' / 4', 226, 44, 'bold 16px sans-serif', C_HI);
    var stampAt = [[84, 138], [84, 196], [368, 138], [368, 196]];
    for (i = 0; i < 4; i++) {
      var sx2 = stampAt[i][0], sy2 = stampAt[i][1];
      if (i < n) {
        ring(ctx, sx2, sy2, 17, 2.4, C_HI);
        poly(ctx, [[sx2 - 8, sy2], [sx2 - 2, sy2 + 7], [sx2 + 9, sy2 - 8]], 2.8, C_HI);
      } else {
        ctx.setLineDash([4, 4]); ring(ctx, sx2, sy2, 17, 1.6, C_DIM); ctx.setLineDash([]);
        textC(ctx, String(i + 1), sx2, sy2 + 5, '13px sans-serif', C_DIM);
      }
    }
    if (n >= 4) textC(ctx, '모두 확인했다', 226, 128, 'bold 15px sans-serif', C_HI);
  } else {
    recs = recordsOf(page);
    var filled = Math.min(recs.length, 6);
    tent(ctx, filled > 0 ? filled - 1 : -1);
    counter(ctx);
    for (i = 0; i < 6; i++) {
      var x2 = 52 + i * 70, on = i < filled;
      if (on) {
        food(ctx, i, x2, 140, 17, C_MD);
        plate(ctx, x2, 156, 26, true);
        var r = recs[recs.length - filled + i];
        textC(ctx, String((r && r.item) || '').replace(' 코너', ''), x2, 186, '11px sans-serif', C_MD);
      } else {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.beginPath();
        ctx.ellipse(x2, 156, 25, 9, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    textC(ctx, '마친 코너 ' + recs.length + '곳', 226, 44, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '아직 기록이 없다', 226, 132, '13px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
