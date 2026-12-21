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


// DI54 china-market-photo v1.1.0: woven market basket seen from above.
// The basket weave fills the frame; the twelve goods are little line-drawn
// vegetables in the weave cells, a ticked cell lights up, the check page
// puts viewfinder corners on the current item, and the record page shows
// how full the basket stands. Mechanism, content, key, codes unchanged.
var STALLS = ['蔬菜摊', '水果摊', '肉禽摊', '豆制品摊', '水产摊', '干货调料摊'];
var ITEMS = ['青菜', '番茄', '鸡蛋', '豆腐', '猪肉', '鲫鱼', '苹果', '香蕉', '土豆', '大葱', '生姜', '大蒜'];
function weave(ctx, x, y, w, h, cell) {
  var i, j;
  for (j = 0; j * cell < h; j++) for (i = 0; i * cell < w; i++) {
    ctx.fillStyle = ((i + j) % 2) ? 'rgba(64,255,94,0.07)' : 'rgba(64,255,94,0.13)';
    ctx.fillRect(x + i * cell, y + j * cell, Math.min(cell, w - i * cell), Math.min(cell, h - j * cell));
  }
  for (i = 0; i * cell <= w; i++) line(ctx, x + i * cell, y, x + i * cell, y + h, 1, 'rgba(64,255,94,0.22)');
  for (j = 0; j * cell <= h; j++) line(ctx, x, y + j * cell, x + w, y + j * cell, 1, 'rgba(64,255,94,0.22)');
}
function itemIcon(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // leafy greens: three leaves with veins
    for (k = -1; k <= 1; k++) {
      poly(ctx, [[x, y + s * 0.7], [x + k * s * 0.55, y - s * 0.1], [x + k * s * 0.35, y - s * 0.85], [x + k * s * 0.1, y - s * 0.2]], 1.8, c);
      line(ctx, x, y + s * 0.7, x + k * s * 0.33, y - s * 0.8, 1.2, c);
    }
  } else if (i === 1) { // tomato with calyx
    ring(ctx, x, y + s * 0.15, s * 0.62, 2, c);
    for (k = 0; k < 5; k++) { var a = -Math.PI / 2 + (k - 2) * 0.55; line(ctx, x, y - s * 0.42, x + Math.cos(a) * s * 0.55, y - s * 0.42 + Math.sin(a) * s * 0.4, 1.8, c); }
    line(ctx, x, y - s * 0.42, x + s * 0.15, y - s * 0.85, 2, c);
  } else if (i === 2) { // eggs in a nest of straw
    arc(ctx, x, y + s * 0.25, s * 0.75, 0.15 * Math.PI, 0.85 * Math.PI, 2, c);
    for (k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(x + k * s * 0.42, y + s * 0.05 - (k === 0 ? s * 0.22 : 0), s * 0.3, s * 0.42, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke(); }
    line(ctx, x - s * 0.8, y + s * 0.72, x + s * 0.8, y + s * 0.55, 1.2, c);
  } else if (i === 3) { // tofu cubes
    poly(ctx, [[x - s * 0.6, y - s * 0.1], [x - s * 0.25, y - s * 0.5], [x + s * 0.35, y - s * 0.5], [x, y - s * 0.1]], 1.8, c, true);
    poly(ctx, [[x - s * 0.6, y - s * 0.1], [x, y - s * 0.1], [x, y + s * 0.55], [x - s * 0.6, y + s * 0.55]], 1.8, c, true);
    poly(ctx, [[x, y - s * 0.1], [x + s * 0.35, y - s * 0.5], [x + s * 0.35, y + s * 0.15], [x, y + s * 0.55]], 1.8, c, true);
    line(ctx, x - s * 0.6, y + s * 0.22, x, y + s * 0.22, 1, c);
  } else if (i === 4) { // pork slab with fat stripe
    poly(ctx, [[x - s * 0.75, y - s * 0.35], [x + s * 0.55, y - s * 0.55], [x + s * 0.8, y + s * 0.1], [x + s * 0.3, y + s * 0.6], [x - s * 0.6, y + s * 0.5]], 2, c, true);
    wave(ctx, y - s * 0.05, x - s * 0.6, x + s * 0.65, c, 1.6, 3);
    wave(ctx, y + s * 0.3, x - s * 0.5, x + s * 0.45, c, 1.2, 3);
  } else if (i === 5) { // crucian carp
    poly(ctx, [[x - s * 0.85, y], [x - s * 0.2, y - s * 0.5], [x + s * 0.45, y - s * 0.28], [x + s * 0.85, y - s * 0.6], [x + s * 0.7, y], [x + s * 0.85, y + s * 0.6], [x + s * 0.45, y + s * 0.28], [x - s * 0.2, y + s * 0.5]], 2, c, true);
    disc(ctx, x - s * 0.55, y - s * 0.12, 2.2, c);
    arc(ctx, x - s * 0.3, y, s * 0.35, -1.1, 1.1, 1.6, c);
    for (k = 0; k < 3; k++) arc(ctx, x + k * s * 0.3, y, s * 0.22, -1, 1, 1, c);
  } else if (i === 6) { // apple with leaf
    arc(ctx, x - s * 0.3, y + s * 0.12, s * 0.45, Math.PI * 0.9, Math.PI * 2.15, 2, c);
    arc(ctx, x + s * 0.3, y + s * 0.12, s * 0.45, Math.PI * 0.85, Math.PI * 2.1, 2, c);
    arc(ctx, x, y + s * 0.35, s * 0.62, 0.1 * Math.PI, 0.9 * Math.PI, 2, c);
    line(ctx, x, y - s * 0.3, x + s * 0.12, y - s * 0.75, 2, c);
    poly(ctx, [[x + s * 0.12, y - s * 0.7], [x + s * 0.65, y - s * 0.85], [x + s * 0.55, y - s * 0.4]], 1.6, c, true);
  } else if (i === 7) { // banana bunch
    for (k = 0; k < 3; k++) {
      arc(ctx, x + (k - 1) * s * 0.28, y - s * 0.55, s * (0.95 - k * 0.16), Math.PI * 0.18, Math.PI * 0.82, 2, c);
      arc(ctx, x + (k - 1) * s * 0.28, y - s * 0.55, s * (0.72 - k * 0.16), Math.PI * 0.2, Math.PI * 0.8, 1.4, c);
    }
    line(ctx, x - s * 0.1, y - s * 0.6, x, y - s * 0.9, 2.4, c);
  } else if (i === 8) { // potatoes with eyes
    ctx.beginPath(); ctx.ellipse(x - s * 0.25, y + s * 0.1, s * 0.55, s * 0.42, -0.4, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + s * 0.45, y - s * 0.25, s * 0.4, s * 0.3, 0.5, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, x - s * 0.4, y, 1.8, c); disc(ctx, x - s * 0.1, y + s * 0.25, 1.8, c); disc(ctx, x + s * 0.45, y - s * 0.25, 1.8, c);
  } else if (i === 9) { // spring onions
    for (k = -1; k <= 1; k++) {
      line(ctx, x + k * s * 0.3, y + s * 0.55, x + k * s * 0.55, y - s * 0.85, 2, c);
      line(ctx, x + k * s * 0.3, y + s * 0.55, x + k * s * 0.18, y - s * 0.7, 1.4, c);
      for (var r = 0; r < 3; r++) line(ctx, x + k * s * 0.3, y + s * 0.6, x + k * s * 0.3 + (r - 1) * 4, y + s * 0.85, 1.2, c);
    }
  } else if (i === 10) { // ginger knobs
    ring(ctx, x - s * 0.4, y + s * 0.25, s * 0.38, 2, c);
    ring(ctx, x + s * 0.15, y - s * 0.05, s * 0.45, 2, c);
    ring(ctx, x + s * 0.55, y + s * 0.4, s * 0.3, 2, c);
    ring(ctx, x - s * 0.05, y - s * 0.55, s * 0.26, 1.8, c);
    arc(ctx, x + s * 0.15, y - s * 0.05, s * 0.25, 0.4, 2.4, 1.2, c);
  } else { // garlic bulb with cloves
    poly(ctx, [[x, y - s * 0.9], [x + s * 0.55, y - s * 0.1], [x + s * 0.45, y + s * 0.6], [x - s * 0.45, y + s * 0.6], [x - s * 0.55, y - s * 0.1]], 2, c, true);
    for (k = -1; k <= 1; k++) poly(ctx, [[x + k * s * 0.28, y - s * 0.55], [x + k * s * 0.38, y + s * 0.1], [x + k * s * 0.3, y + s * 0.58]], 1.3, c);
    line(ctx, x - s * 0.45, y + s * 0.6, x + s * 0.45, y + s * 0.6, 2.4, c);
  }
}
function basketRim(ctx, cx, cy, rx, ry, hot) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx - 9, ry - 7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  var i;
  for (i = 0; i < 28; i++) { // rim binding wraps
    var a = i / 28 * Math.PI * 2;
    line(ctx, cx + Math.cos(a) * (rx - 5), cy + Math.sin(a) * (ry - 4), cx + Math.cos(a + 0.1) * (rx + 2), cy + Math.sin(a + 0.1) * (ry + 2), 1.4, 'rgba(125,255,158,0.5)');
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var idx = page._idx || 0;
    weave(ctx, 26, 30, 400, 182, 25);
    basketRim(ctx, 226, 121, 202, 93, false);
    // handle arc over the basket
    arc(ctx, 226, 121, 150, Math.PI * 1.08, Math.PI * 1.92, 2.6, 'rgba(64,255,94,0.6)');
    arc(ctx, 226, 121, 140, Math.PI * 1.1, Math.PI * 1.9, 1.4, 'rgba(64,255,94,0.4)');
    // six stall compartments woven into the basket, two rows of three
    for (i = 0; i < 6; i++) {
      var cx = 96 + (i % 3) * 130, cy = 82 + Math.floor(i / 3) * 80, hot = i === idx;
      if (hot) { rr(ctx, cx - 58, cy - 34, 116, 68, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke(); }
      itemIcon(ctx, [0, 6, 4, 3, 5, 10][i], cx, cy - 8, 17, hot ? C_HI : C_DIM);
      textC(ctx, STALLS[i], cx, cy + 28, (hot ? 'bold 15px' : '13px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    textC(ctx, '选摊位 · 篮子共 12 件', 226, 22, '13px sans-serif', C_DIM);
  } else if (kind === 'check') {
    var marks = page._marks || [], done = 0;
    for (i = 0; i < 12; i++) if (marks[i]) done++;
    weave(ctx, 16, 34, 420, 184, 26);
    basketRim(ctx, 226, 126, 214, 96, !!page._photoDone);
    for (i = 0; i < 12; i++) {
      var gx = 62 + (i % 4) * 110, gy = 72 + Math.floor(i / 4) * 58;
      var cur = i === (page._idx || 0), got = !!marks[i];
      if (got) { rr(ctx, gx - 48, gy - 26, 96, 52, 8); ctx.fillStyle = 'rgba(64,255,94,0.16)'; ctx.fill(); }
      itemIcon(ctx, i, gx - 22, gy - 2, 15, cur ? C_HI : (got ? C_MD : C_DIM));
      text(ctx, ITEMS[i], gx + 2, gy + 5, (cur ? 'bold 15px' : '13px') + ' sans-serif', cur ? C_HI : (got ? C_MD : C_DIM));
      if (got) poly(ctx, [[gx + 30, gy - 16], [gx + 37, gy - 8], [gx + 48, gy - 22]], 2.6, C_HI);
      if (cur) { // viewfinder corners locked on the current item
        var vx = gx - 52, vy = gy - 30, vw = 104, vh = 60, cl = 14;
        poly(ctx, [[vx, vy + cl], [vx, vy], [vx + cl, vy]], 2.6, C_HI);
        poly(ctx, [[vx + vw - cl, vy], [vx + vw, vy], [vx + vw, vy + cl]], 2.6, C_HI);
        poly(ctx, [[vx, vy + vh - cl], [vx, vy + vh], [vx + cl, vy + vh]], 2.6, C_HI);
        poly(ctx, [[vx + vw - cl, vy + vh], [vx + vw, vy + vh], [vx + vw, vy + vh - cl]], 2.6, C_HI);
      }
    }
    text(ctx, STALLS[page._sel || 0], 10, 22, 'bold 14px sans-serif', C_HI);
    textC(ctx, (page._photoDone ? '已拍照' : '未拍照 · 点头拍篮子') + ' · 核对 ' + done + '/12', 286, 22, 'bold 14px sans-serif', page._photoDone ? C_HI : C_MD);
    // fullness strip: twelve weave cells fill as items are ticked
    for (i = 0; i < 12; i++) {
      ctx.fillStyle = marks[i] ? C_MD : 'rgba(64,255,94,0.18)';
      ctx.fillRect(106 + i * 20, 219, 16, 6);
    }
  } else {
    var recs = (st && st.records) || [];
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var saved = (st && st.checks && st.checks[String(sel)]) || [], checked = 0;
    for (i = 0; i < saved.length; i++) if (saved[i]) checked++;
    // side view: trapezoid basket, weave rows, goods mound rises with checks
    var topY = 96, botY = 214;
    fillPoly(ctx, [[96, topY], [356, topY], [322, botY], [130, botY]], C_FILL);
    weave(ctx, 110, topY + 6, 232, botY - topY - 12, 24);
    poly(ctx, [[96, topY], [356, topY], [322, botY], [130, botY]], 3, C_MD, true);
    line(ctx, 88, topY, 364, topY, 5, C_HI);
    arc(ctx, 226, topY, 118, Math.PI * 1.05, Math.PI * 1.95, 2.6, 'rgba(64,255,94,0.65)');
    var mound = checked / 12;
    for (i = 0; i < 12; i++) {
      var mx = 122 + (i % 6) * 42, my = topY - 8 - Math.floor(i / 6) * 30 - mound * 14;
      itemIcon(ctx, i, mx, my, 15, i < checked ? C_HI : 'rgba(64,255,94,0.35)');
    }
    textC(ctx, '结账确认 ' + recs.length + ' 次 · 本摊已核对 ' + checked + '/12', 226, 30, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有结账记录 · 篮子等着装满', 226, 52, '13px sans-serif', C_DIM);
    var last = recs.slice(-4).reverse();
    for (i = 0; i < last.length; i++) {
      var tx = 76 + i * 100;
      line(ctx, tx, botY - 4, tx, botY + 8, 1.6, C_DIM);
      textC(ctx, String(last[i].item || ''), tx, botY + 22, '11px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
