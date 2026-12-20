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


// Morning-market awnings seen from above: six striped canopies in a row,
// the chosen one lifts a corner to show the goods under it and its hanging
// lamp lights; detail is the stall front with price tags stamped one by
// one; record hangs a shopping bag under the awning rail per finished stall
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['蔬菜摊', '水果摊', '早点摊', '肉铺摊', '水产摊', '杂货摊'];
var CX = [44, 119, 194, 269, 344, 414];
function goods(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // leafy greens: leaf fans in a crate
    poly(ctx, [[x - s, y], [x + s, y], [x + s * 0.8, y + s * 0.7], [x - s * 0.8, y + s * 0.7]], 1.8, c, true);
    for (k = -2; k <= 2; k++) {
      ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.beginPath();
      ctx.moveTo(x + k * s * 0.32, y);
      ctx.quadraticCurveTo(x + k * s * 0.5, y - s * 0.75, x + k * s * 0.28, y - s * 1.05);
      ctx.stroke();
    }
  } else if (i === 1) { // apples piled
    var ap = [[-0.55, 0.25], [0, 0.3], [0.55, 0.25], [-0.28, -0.28], [0.28, -0.28], [0, -0.8]];
    for (k = 0; k < ap.length; k++) {
      ring(ctx, x + ap[k][0] * s, y + ap[k][1] * s, s * 0.34, 1.8, c);
      line(ctx, x + ap[k][0] * s, y + ap[k][1] * s - s * 0.34, x + ap[k][0] * s + 3, y + ap[k][1] * s - s * 0.55, 1.5, c);
    }
  } else if (i === 2) { // breakfast bowl with steam
    arc(ctx, x, y - s * 0.2, s * 0.85, 0.15 * Math.PI, 0.85 * Math.PI, 2.2, c);
    line(ctx, x - s * 0.85, y - s * 0.2, x + s * 0.85, y - s * 0.2, 2, c);
    line(ctx, x - s * 0.4, y + s * 0.62, x + s * 0.4, y + s * 0.62, 2, c);
    steam(ctx, x - s * 0.35, y - s * 0.45, s * 0.9, c, 1.8);
    steam(ctx, x + s * 0.3, y - s * 0.45, s * 1.1, c, 1.8);
  } else if (i === 3) { // pork slab on the board, fat stripes
    poly(ctx, [[x - s, y + s * 0.45], [x - s * 0.7, y - s * 0.55], [x + s * 0.75, y - s * 0.7], [x + s, y + s * 0.3]], 2, c, true);
    for (k = 0; k < 3; k++) {
      ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.beginPath();
      ctx.moveTo(x - s * 0.75 + k * s * 0.55, y + s * 0.35);
      ctx.quadraticCurveTo(x - s * 0.45 + k * s * 0.55, y - s * 0.1, x - s * 0.5 + k * s * 0.55, y - s * 0.55);
      ctx.stroke();
    }
    line(ctx, x - s * 1.15, y + s * 0.62, x + s * 1.15, y + s * 0.62, 2.2, c);
  } else if (i === 4) { // live fish in a basin
    arc(ctx, x, y - s * 0.1, s * 1.05, 0.1 * Math.PI, 0.9 * Math.PI, 2, c);
    wave(ctx, y - s * 0.12, x - s, x + s, c, 1.4, 2.5);
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x - s * 0.62, y - s * 0.42);
    ctx.quadraticCurveTo(x, y - s * 1.0, x + s * 0.55, y - s * 0.45);
    ctx.quadraticCurveTo(x, y - s * 0.12, x - s * 0.62, y - s * 0.42); ctx.stroke();
    poly(ctx, [[x + s * 0.55, y - s * 0.45], [x + s * 0.95, y - s * 0.8], [x + s * 0.9, y - s * 0.15]], 1.8, c, true);
    disc(ctx, x - s * 0.4, y - s * 0.48, 2, c);
  } else { // sacks of dry goods, tied necks
    for (k = -1; k <= 1; k++) {
      var sx = x + k * s * 0.72;
      poly(ctx, [[sx - s * 0.34, y + s * 0.6], [sx - s * 0.3, y - s * 0.25], [sx, y - s * 0.62], [sx + s * 0.3, y - s * 0.25], [sx + s * 0.34, y + s * 0.6]], 1.8, c, true);
      line(ctx, sx - s * 0.2, y - s * 0.38, sx + s * 0.2, y - s * 0.38, 1.6, c);
    }
  }
}
function awning(ctx, cx, top, w, h, hot, lifted) {
  var x0 = cx - w / 2, x1 = cx + w / 2, i;
  var c = hot ? C_HI : C_DIM;
  // striped canopy: alternating filled bands, ridge across the middle
  for (i = 0; i < 6; i++) {
    var bx = x0 + (w / 6) * i;
    if (i % 2 === 0) {
      fillPoly(ctx, [[bx, top + 8], [bx + w / 6, top + 8], [bx + w / 6 - 3, top + h], [bx - 3, top + h]], hot ? C_FILL2 : C_FILL);
    }
    line(ctx, bx, top + 8, bx - 3, top + h, 1.2, hot ? 'rgba(125,255,158,0.65)' : C_FAINT);
  }
  poly(ctx, [[x0, top + 8], [cx, top], [x1, top + 8], [x1 - 3, top + h], [x0 - 3, top + h]], hot ? 2.6 : 1.8, c, true);
  line(ctx, x0 + 2, top + 8, x1 - 2, top + 8, 1.4, hot ? 'rgba(125,255,158,0.6)' : C_FAINT);
  // scalloped front edge
  for (i = 0; i < 5; i++) {
    arc(ctx, x0 + 6 + i * (w - 12) / 4, top + h, (w - 12) / 8, 0, Math.PI, 1.6, c);
  }
  if (lifted) {
    // near corner folded up: bright triangle flap, goods show beneath
    fillPoly(ctx, [[x1 - 3, top + h], [x1 - w * 0.52, top + h], [x1 - 3, top + h - h * 0.62]], 'rgba(125,255,158,0.28)');
    poly(ctx, [[x1 - 3, top + h], [x1 - w * 0.52, top + h], [x1 - 3, top + h - h * 0.62]], 2, C_HI, true);
    line(ctx, x1 - w * 0.52, top + h, x1 - 3, top + h - h * 0.62, 1.4, C_MD);
  }
}
function lamp(ctx, x, y) {
  line(ctx, x, y - 14, x, y - 4, 1.6, C_MD);
  disc(ctx, x, y, 5, C_HI);
  ring(ctx, x, y, 10, 1.4, 'rgba(125,255,158,0.55)');
  ring(ctx, x, y, 16, 1, 'rgba(125,255,158,0.25)');
  fillPoly(ctx, [[x - 4, y + 4], [x + 4, y + 4], [x + 26, y + 44], [x - 26, y + 44]], 'rgba(125,255,158,0.10)');
}
function bag(ctx, x, y, s, c, name) {
  arc(ctx, x, y, s * 0.42, Math.PI, 0, 1.8, c);
  poly(ctx, [[x - s * 0.62, y], [x + s * 0.62, y], [x + s * 0.5, y + s * 1.15], [x - s * 0.5, y + s * 1.15]], 2, c, true);
  line(ctx, x - s * 0.62, y + s * 0.18, x + s * 0.62, y + s * 0.18, 1.2, c);
  if (name) textC(ctx, name, x, y + s * 0.78, '11px sans-serif', c);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var hot = page._idx || 0;
    text(ctx, '早市六摊 · 转头选摊', 8, 24, '12px sans-serif', C_DIM);
    // street the shopper stands in, dashed centre line under the stalls
    for (i = 0; i < 9; i++) line(ctx, 12 + i * 50, 206, 36 + i * 50, 206, 2, C_FAINT);
    for (i = 0; i < 6; i++) {
      var cx = CX[i], isHot = i === hot;
      // counter under each canopy, goods on it
      poly(ctx, [[cx - 32, 150], [cx + 32, 150], [cx + 28, 168], [cx - 28, 168]], 1.6, isHot ? C_MD : C_FAINT, true);
      goods(ctx, i, cx, 138, isHot ? 17 : 13, isHot ? C_HI : C_DIM);
      awning(ctx, cx, isHot ? 40 : 50, 70, 52, isHot, isHot);
      if (isHot) lamp(ctx, cx - 24, 118);
      textC(ctx, NAMES[i], cx, 190, (isHot ? 'bold 14px' : '12px') + ' sans-serif', isHot ? C_HI : C_MD);
    }
    // shopper with a bag in each hand, sight arc to the chosen canopy
    person(ctx, 226, 224, 11, C_MD);
    bag(ctx, 206, 206, 11, C_MD, '');
    bag(ctx, 246, 206, 11, C_MD, '');
    ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(226, 200);
    ctx.quadraticCurveTo((226 + CX[hot]) / 2, 150, CX[hot], 104); ctx.stroke();
    ctx.setLineDash([]);
  } else if (kind === 'detail') {
    var stl = page._stall ? page._stall() : [NAMES[0], []];
    var sel = 0; try { var st = page._load(); sel = (typeof st.selected === 'number') ? st.selected : 0; } catch (e) {}
    var n = page._n || 0;
    // stall front: one wide striped awning on two poles
    awning(ctx, 226, 14, 400, 56, true, false);
    line(ctx, 34, 70, 34, 196, 3, C_DIM);
    line(ctx, 418, 70, 418, 196, 3, C_DIM);
    lamp(ctx, 58, 92);
    textC(ctx, stl[0] + '  ' + n + ' / 4', 226, 96, 'bold 17px sans-serif', C_HI);
    // four price tags hanging from the awning edge, stamped as confirmed
    for (i = 0; i < 4; i++) {
      var tx = 76 + i * 100, done = i < n, cur = i === n;
      line(ctx, tx, 70, tx, 104, 1.4, cur ? C_HI : C_DIM);
      rr(ctx, tx - 44, 104, 88, 40, 5);
      ctx.fillStyle = cur ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = cur ? C_HI : (done ? C_MD : C_DIM); ctx.lineWidth = cur ? 2.2 : 1.5; ctx.stroke();
      disc(ctx, tx, 110, 2.4, cur ? C_HI : C_DIM);
      textC(ctx, stl[1][i] || '', tx, 128, (cur ? 'bold 12px' : '11px') + ' sans-serif', done || cur ? C_HI : C_DIM);
      if (done) {
        ring(ctx, tx + 30, 134, 9, 2, C_MD);
        poly(ctx, [[tx + 25, 134], [tx + 29, 138], [tx + 36, 129]], 2.2, C_HI);
      }
    }
    // counter with this stall's goods, big
    poly(ctx, [[70, 196], [382, 196], [368, 216], [84, 216]], 2, C_DIM, true);
    goods(ctx, sel, 226, 182, 26, C_MD);
    goods(ctx, sel, 130, 188, 15, C_DIM);
    goods(ctx, sel, 322, 188, 15, C_DIM);
  } else {
    // record: finished stalls hang as shopping bags from the awning rail
    var recs = recordsOf(page);
    textC(ctx, '买完 ' + recs.length + ' 摊', 226, 30, 'bold 15px sans-serif', C_HI);
    for (i = 0; i < 6; i++) awning(ctx, CX[i], 44, 66, 40, false, false);
    line(ctx, 16, 96, 436, 96, 2, C_DIM);
    if (!recs.length) textC(ctx, '还没有买完记录', 226, 140, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var bx = 48 + i * 52;
      line(ctx, bx, 96, bx, 112, 1.4, C_MD);
      bag(ctx, bx, 124, 26, C_MD, String(recs[recs.length - 1 - i].item || ''));
    }
    for (i = 0; i < 9; i++) line(ctx, 12 + i * 50, 196, 36 + i * 50, 196, 2, C_FAINT);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
