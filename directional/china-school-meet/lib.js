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

// School gate scene: a retractable diamond-lattice gate runs across the
// foreground between two gate pillars; the six meeting points are small
// scenes inside the yard behind it, and the light beam crosses the gate to
// the chosen one (v1.1.0). Mechanism, content, storage key, error codes
// unchanged from v1.0.0.
var NAMES = ['东门柱', '西门椅', '传达室', '花坛边', '操场牌', '幼儿园'];
var FULL = ['东门集合柱', '西门长椅', '南门传达室旁', '北门花坛边', '操场入口集合牌', '幼儿园门口长椅'];
var SX = [52, 124, 196, 268, 340, 408];
function building(ctx) {
  var i, j;
  // teaching building behind the yard: long block, roof slab, window grid
  fillPoly(ctx, [[26, 96], [26, 44], [426, 44], [426, 96]], C_FILL);
  poly(ctx, [[16, 44], [436, 44]], 3, 'rgba(64,255,94,0.55)');
  poly(ctx, [[26, 96], [26, 44], [426, 44], [426, 96]], 1.8, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 11; i++) for (j = 0; j < 2; j++) {
    var x = 44 + i * 36, y = 54 + j * 22;
    poly(ctx, [[x, y], [x + 20, y], [x + 20, y + 13], [x, y + 13]], 1, (i + j) % 3 ? C_FAINT : 'rgba(64,255,94,0.35)', true);
  }
  // flag pole on the roof centre, flag flying
  line(ctx, 226, 44, 226, 12, 2.2, C_MD);
  fillPoly(ctx, [[226, 12], [248, 17], [226, 23]], 'rgba(125,255,158,0.75)');
  // yard ground line and tree crowns at both ends
  line(ctx, 0, 164, 452, 164, 1.6, 'rgba(64,255,94,0.4)');
  ring(ctx, 18, 118, 17, 1.8, 'rgba(64,255,94,0.45)'); line(ctx, 18, 135, 18, 164, 2.4, 'rgba(64,255,94,0.5)');
  ring(ctx, 436, 114, 15, 1.8, 'rgba(64,255,94,0.45)'); line(ctx, 436, 129, 436, 164, 2.4, 'rgba(64,255,94,0.5)');
}
function scene(ctx, i, x, base, c, hot) {
  var w = hot ? 2.8 : 2;
  if (i === 0) { // meeting pillar with round sign
    line(ctx, x, base, x, base - 46, 4, c);
    ring(ctx, x, base - 54, 11, w, c); disc(ctx, x, base - 54, 3.4, c);
    line(ctx, x - 9, base - 30, x + 9, base - 30, 2, c); line(ctx, x - 9, base - 20, x + 9, base - 20, 2, c);
    poly(ctx, [[x - 12, base], [x + 12, base], [x + 8, base - 6], [x - 8, base - 6]], w, c, true);
  } else if (i === 1) { // bench
    line(ctx, x - 24, base - 26, x + 24, base - 26, w, c);
    line(ctx, x - 24, base - 18, x + 24, base - 18, w, c);
    line(ctx, x - 26, base - 10, x + 26, base - 10, 3.2, c);
    line(ctx, x - 20, base - 10, x - 20, base, w, c); line(ctx, x + 20, base - 10, x + 20, base, w, c);
    line(ctx, x - 22, base - 26, x - 22, base - 10, w, c); line(ctx, x + 22, base - 26, x + 22, base - 10, w, c);
  } else if (i === 2) { // gatehouse hut
    poly(ctx, [[x - 26, base - 34], [x, base - 52], [x + 26, base - 34]], w, c);
    poly(ctx, [[x - 20, base], [x - 20, base - 34], [x + 20, base - 34], [x + 20, base]], w, c);
    poly(ctx, [[x - 14, base - 28], [x - 2, base - 28], [x - 2, base - 16], [x - 14, base - 16]], 1.6, c, true);
    poly(ctx, [[x + 5, base], [x + 5, base - 24], [x + 15, base - 24], [x + 15, base]], 1.6, c);
    disc(ctx, x + 12, base - 12, 1.8, c);
  } else if (i === 3) { // flower bed
    poly(ctx, [[x - 28, base], [x + 28, base], [x + 20, base - 14], [x - 20, base - 14]], w, c, true);
    for (var k = -2; k <= 2; k++) {
      var fx = x + k * 10, fy = base - 30 - (Math.abs(k) % 2) * 7;
      line(ctx, fx, base - 13, fx, fy + 4, 1.6, c);
      disc(ctx, fx, fy, 4, c); disc(ctx, fx, fy, 1.6, '#000000');
    }
  } else if (i === 4) { // playground sign board
    line(ctx, x - 16, base, x - 16, base - 34, w, c); line(ctx, x + 16, base, x + 16, base - 34, w, c);
    poly(ctx, [[x - 26, base - 58], [x + 26, base - 58], [x + 26, base - 32], [x - 26, base - 32]], w, c, true);
    line(ctx, x - 18, base - 50, x + 18, base - 50, 1.8, c);
    line(ctx, x - 12, base - 41, x + 12, base - 41, 1.8, c);
  } else { // kindergarten slide
    line(ctx, x - 22, base, x - 22, base - 44, w, c);
    for (var s = 0; s < 4; s++) line(ctx, x - 29, base - 8 - s * 10, x - 15, base - 8 - s * 10, 1.8, c);
    poly(ctx, [[x - 22, base - 44], [x + 4, base - 44], [x + 28, base - 8], [x + 28, base - 2]], 3, c);
    line(ctx, x + 4, base - 44, x + 4, base - 20, w, c);
    ring(ctx, x - 22, base - 52, 6, 1.8, c);
  }
}
function gate(ctx, top) {
  var i;
  var bot = top + 44;
  // retractable gate: diamond lattice between two rails, wheels below
  line(ctx, 30, top, 422, top, 3, C_MD);
  line(ctx, 30, bot, 422, bot, 3, C_MD);
  for (i = 0; i < 14; i++) {
    var x = 30 + i * 28;
    line(ctx, x, top, x + 28, bot, 1.7, 'rgba(64,255,94,0.55)');
    line(ctx, x, bot, x + 28, top, 1.7, 'rgba(64,255,94,0.55)');
    if (i % 2 === 0) { ring(ctx, x + 14, bot + 7, 5, 1.8, C_DIM); }
  }
  // gate pillars with caps and vertical school plaque
  [8, 424].forEach(function (px) {
    fillPoly(ctx, [[px, top - 26], [px + 20, top - 26], [px + 20, bot + 10], [px, bot + 10]], C_FILL2);
    poly(ctx, [[px, top - 26], [px + 20, top - 26], [px + 20, bot + 10], [px, bot + 10]], 2, C_MD, true);
    poly(ctx, [[px - 3, top - 26], [px + 10, top - 38], [px + 23, top - 26]], 2.2, C_HI, true);
    textC(ctx, '校', px + 10, top - 4, 'bold 13px sans-serif', C_HI);
    textC(ctx, '门', px + 10, top + 14, 'bold 13px sans-serif', C_HI);
    disc(ctx, px + 10, top - 42, 3.4, C_HI);
  });
}
function scenesRow(ctx, hotIdx, regName) {
  for (var i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    scene(ctx, i, SX[i], 164, hot ? C_HI : C_DIM, hot);
    if (hot) ring(ctx, SX[i], 128, 34, 1.5, 'rgba(125,255,158,0.5)');
    if (regName && FULL[i] === regName) { disc(ctx, SX[i] + 24, 104, 5, C_HI); textC(ctx, '已登记', SX[i], 100, '10px sans-serif', C_HI); }
    textC(ctx, NAMES[i], SX[i], 180, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    building(ctx);
    scenesRow(ctx, page._idx || 0, st && st.point ? st.point.name : '');
    gate(ctx, 188);
    // beam from the waiting grandparent outside the gate, over the lattice
    beam(ctx, 226, 224, SX[page._idx || 0], 118);
    person(ctx, 226, 226, 10, C_MD);
    textC(ctx, FULL[page._idx || 0], 226, 30, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'guide') {
    building(ctx);
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    scenesRow(ctx, sel, st && st.point ? st.point.name : '');
    gate(ctx, 196);
    person(ctx, 44, 224, 12, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 44 + Math.cos(ang) * 330, ey = 206 + Math.sin(ang) * 120;
        if (ex > 440) ex = 440; if (ey < 30) ey = 30; if (ey > 220) ey = 220;
        beam(ctx, 44, 206, ex, ey);
        // distance ticks along the beam
        for (i = 1; i <= 5; i++) {
          var tx = 44 + (ex - 44) * i / 6, ty = 206 + (ey - 206) * i / 6;
          line(ctx, tx, ty - 6, tx, ty + 6, 1.8, C_HI);
        }
        disc(ctx, ex, ey, 6, C_HI); ring(ctx, ex, ey, 12, 1.6, 'rgba(125,255,158,0.6)');
        textC(ctx, ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][page._bearing] + ' · 约' + page._dist + '米', 252, 30, 'bold 19px sans-serif', C_HI);
      } else {
        beam(ctx, 44, 206, SX[sel], 118);
        textC(ctx, '已登记 · 测当前位置看方位', 252, 30, '13px sans-serif', C_MD);
      }
    } else {
      textC(ctx, '未登记 · 先在首页登记集合点', 252, 30, '13px sans-serif', C_MD);
    }
  } else {
    building(ctx);
    scenesRow(ctx, -1, st && st.point ? st.point.name : '');
    var recs = recordsOf(page);
    textC(ctx, '到校记录 ' + recs.length + ' 次', 226, 30, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有到校记录', 226, 54, '13px sans-serif', C_DIM);
    // a row of schoolbags, one per arrival, lined up outside the gate
    var n = Math.min(recs.length, 8);
    for (i = 0; i < n; i++) {
      var bx = 226 - (n - 1) * 26 + i * 52, by = 214;
      rr(ctx, bx - 17, by - 34, 34, 36, 9); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
      arc(ctx, bx, by - 34, 9, Math.PI, Math.PI * 2, 2.2, C_MD); // handle
      poly(ctx, [[bx - 17, by - 18], [bx + 17, by - 18], [bx + 12, by - 6], [bx - 12, by - 6]], 1.8, C_HI, true); // flap pocket
      line(ctx, bx - 10, by - 34, bx - 10, by - 18, 1.6, C_DIM);
      line(ctx, bx + 10, by - 34, bx + 10, by - 18, 1.6, C_DIM);
      disc(ctx, bx, by - 12, 2.6, C_HI);
    }
    if (recs.length) textC(ctx, String(recs[recs.length - 1].item || ''), 226, 222, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
