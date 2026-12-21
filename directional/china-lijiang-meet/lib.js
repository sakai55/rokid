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


// Lijiang old town water lane: the great wooden waterwheel turns at the left,
// a stream runs across the frame, and the six meeting points are little
// scenes on its two banks (wheel, market stall, plaza pole, street gate,
// willow well, stone bridge). The beam runs along the water to the chosen
// scene (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['大水车', '忠义市场', '玉河广场', '五一街', '三眼井', '大石桥'];
var SPOT = [[64, 98], [154, 146], [218, 196], [284, 146], [346, 196], [412, 162]];
function stream(ctx) {
  var i;
  // distant tiled roofs and a hill shoulder behind the far bank
  poly(ctx, [[300, 74], [366, 30], [452, 62]], 1.5, 'rgba(64,255,94,0.3)');
  for (i = 0; i < 3; i++) {
    var x = 150 + i * 96;
    poly(ctx, [[x - 40, 84], [x, 60], [x + 40, 84]], 1.5, 'rgba(64,255,94,0.32)');
    line(ctx, x - 30, 84, x - 30, 104, 1.1, C_FAINT);
    line(ctx, x + 30, 84, x + 30, 104, 1.1, C_FAINT);
  }
  // the stream band across the frame, stone banks top and bottom
  fillPoly(ctx, [[0, 160], [452, 152], [452, 200], [0, 208]], C_FILL);
  poly(ctx, [[0, 160], [452, 152]], 2.2, 'rgba(64,255,94,0.6)');
  poly(ctx, [[0, 208], [452, 200]], 2.2, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 12; i++) line(ctx, 12 + i * 38, 158 - i * 0.6, 12 + i * 38, 166 - i * 0.6, 1.4, C_FAINT);
  wave(ctx, 178, 6, 446, 'rgba(125,255,158,0.4)', 1.6, 3.5);
  wave(ctx, 192, 30, 446, 'rgba(64,255,94,0.3)', 1.4, 3);
  for (i = 0; i < 4; i++) arc(ctx, 126 + i * 86, 188 - i * 2, 13, Math.PI, Math.PI * 2, 1.8, 'rgba(64,255,94,0.45)');
}
function wheel(ctx, hot) {
  var cx = 64, cy = 98, r = 56, i;
  var c = hot ? C_HI : C_MD;
  line(ctx, cx - 8, cy, 32, 176, 3, 'rgba(64,255,94,0.55)');
  line(ctx, cx + 8, cy, 98, 174, 3, 'rgba(64,255,94,0.55)');
  line(ctx, 42, 148, 88, 146, 2, C_DIM);
  ring(ctx, cx, cy, r, hot ? 3.4 : 2.6, c);
  ring(ctx, cx, cy, r - 14, 1.8, hot ? C_MD : C_DIM);
  for (i = 0; i < 12; i++) {
    var a = i * Math.PI / 6 + 0.26;
    var x1 = cx + Math.cos(a) * 10, y1 = cy + Math.sin(a) * 10;
    var x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r;
    line(ctx, x1, y1, x2, y2, 2, hot ? C_MD : C_DIM);
    var tx = -Math.sin(a) * 11, ty = Math.cos(a) * 11;
    line(ctx, x2 - tx, y2 - ty, x2 + tx, y2 + ty, 3, c);
  }
  disc(ctx, cx, cy, 7, c);
  ring(ctx, cx, cy, 11, 1.6, c);
  for (i = 0; i < 3; i++) line(ctx, cx + 36 + i * 8, cy + 32 + i * 6, cx + 36 + i * 8, cy + 44 + i * 6, 1.4, 'rgba(125,255,158,0.5)');
}
function lantern(ctx, x, y, s, c) {
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
  arc(ctx, x, y, s * 0.72, Math.PI * 0.15, Math.PI * 0.85, 1.1, c);
  arc(ctx, x, y, s * 0.72, Math.PI * 1.15, Math.PI * 1.85, 1.1, c);
  line(ctx, x - s * 0.4, y - s, x + s * 0.4, y - s, 2, c);
  line(ctx, x, y + s, x, y + s + 6, 1.4, c);
}
function scene(ctx, i, hot) {
  var x = SPOT[i][0], y = SPOT[i][1];
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM;
  if (i === 0) { wheel(ctx, hot); }
  else if (i === 1) {
    // market stall on the far bank: striped awning, counter, lanterns
    poly(ctx, [[x - 38, y - 34], [x, y - 54], [x + 38, y - 34]], hot ? 3.2 : 2.4, c);
    for (var k = -2; k <= 2; k++) line(ctx, x + k * 15, y - 34 - (2 - Math.abs(k)) * 6, x + k * 15, y - 26, 1.3, dim);
    line(ctx, x - 32, y - 32, x - 32, y + 12, 2.2, dim); line(ctx, x + 32, y - 32, x + 32, y + 12, 2.2, dim);
    line(ctx, x - 35, y + 2, x + 35, y + 2, 2.6, c); line(ctx, x - 35, y + 12, x + 35, y + 12, 2, dim);
    lantern(ctx, x - 19, y - 14, 8, c); lantern(ctx, x + 19, y - 14, 8, c);
    disc(ctx, x - 9, y - 4, 3.4, dim); disc(ctx, x + 1, y - 4, 3.4, dim); disc(ctx, x + 11, y - 4, 3.4, dim);
  } else if (i === 2) {
    // plaza gathering pole on the near bank, pennant and ring of stones
    line(ctx, x, y - 56, x, y + 14, hot ? 3.6 : 2.8, c);
    fillPoly(ctx, [[x, y - 56], [x + 30, y - 48], [x, y - 39]], hot ? 'rgba(125,255,158,0.5)' : 'rgba(64,255,94,0.3)');
    disc(ctx, x, y - 60, 3.6, c);
    arc(ctx, x, y + 14, 28, Math.PI * 1.05, Math.PI * 1.95, 1.7, dim);
    for (var k2 = 0; k2 < 5; k2++) disc(ctx, x - 24 + k2 * 12, y + 14 - Math.sin(k2 / 4 * Math.PI) * 8, 2.4, dim);
    lantern(ctx, x - 22, y - 30, 7, dim); lantern(ctx, x + 24, y - 22, 7, dim);
  } else if (i === 3) {
    // street gate (paifang): two posts, double eaves, plaque
    line(ctx, x - 26, y + 12, x - 26, y - 40, hot ? 3.4 : 2.6, c);
    line(ctx, x + 26, y + 12, x + 26, y - 40, hot ? 3.4 : 2.6, c);
    poly(ctx, [[x - 42, y - 40], [x, y - 58], [x + 42, y - 40]], hot ? 3.2 : 2.4, c);
    line(ctx, x - 34, y - 32, x + 34, y - 32, 2, dim);
    poly(ctx, [[x - 32, y - 16], [x, y - 28], [x + 32, y - 16]], 1.9, dim);
    rr(ctx, x - 13, y - 13, 26, 14, 2); ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke();
    line(ctx, x - 26, y + 12, x - 36, y + 12, 2.6, dim); line(ctx, x + 26, y + 12, x + 36, y + 12, 2.6, dim);
  } else if (i === 4) {
    // willow over the three-eye well on the near bank
    ctx.strokeStyle = dim; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(x - 6, y + 12); ctx.quadraticCurveTo(x + 2, y - 22, x + 14, y - 44); ctx.stroke();
    for (var k3 = 0; k3 < 7; k3++) {
      var sx = x - 28 + k3 * 10;
      ctx.strokeStyle = hot ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.55)';
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx + 16, y - 46 + Math.abs(k3 - 3) * 4);
      ctx.quadraticCurveTo(sx + 11, y - 14, sx + 18, y + 8 - Math.abs(k3 - 3) * 2); ctx.stroke();
    }
    for (var k4 = 0; k4 < 3; k4++) {
      ctx.beginPath(); ctx.ellipse(x - 21 + k4 * 21, y + 16, 9.5, 4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = c; ctx.lineWidth = 1.9; ctx.stroke();
    }
  } else {
    // stone bridge arching over the stream, balusters along the deck
    ctx.strokeStyle = c; ctx.lineWidth = hot ? 3.6 : 2.8; ctx.beginPath();
    ctx.moveTo(x - 42, y + 40); ctx.quadraticCurveTo(x, y - 30, x + 42, y + 36); ctx.stroke();
    ctx.strokeStyle = dim; ctx.lineWidth = 2.1; ctx.beginPath();
    ctx.moveTo(x - 42, y + 48); ctx.quadraticCurveTo(x, y - 2, x + 42, y + 44); ctx.stroke();
    arc(ctx, x, y + 46, 18, Math.PI, Math.PI * 2, 2.1, dim);
    for (var k5 = 0; k5 < 5; k5++) {
      var bx = x - 32 + k5 * 16, by = y + 26 - Math.sin(k5 / 4 * Math.PI) * 36;
      line(ctx, bx, by, bx, by - 10, 1.9, c); disc(ctx, bx, by - 12, 2.4, c);
    }
  }
  if (hot && i !== 0) ring(ctx, x, y - 16, 40, 1.4, 'rgba(125,255,158,0.5)');
  var ny = [30, 80, 124, 76, 138, 104][i];
  textC(ctx, NAMES[i], x, ny, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    stream(ctx);
    var sel = page._idx || 0;
    for (i = 0; i < 6; i++) scene(ctx, i, i === sel);
    // beam runs along the water surface from the near bank to the chosen scene
    beam(ctx, 16, 186, SPOT[sel][0], sel === 0 ? 158 : SPOT[sel][1] + (sel === 2 || sel === 4 ? -20 : 14));
    person(ctx, 16, 160, 11, C_MD);
    text(ctx, '玉河水巷', 388, 24, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    stream(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel2 = (st && typeof st.selected === 'number') ? st.selected : 0;
    for (i = 0; i < 6; i++) scene(ctx, i, i === sel2);
    person(ctx, 16, 160, 12, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 40 + Math.cos(ang) * 330, ey = 184 + Math.sin(ang) * 118;
        ex = Math.max(30, Math.min(430, ex)); ey = Math.max(26, Math.min(214, ey));
        beam(ctx, 40, 184, ex, ey);
        // distance ticks along the beam
        for (i = 1; i <= 6; i++) {
          var t = i / 7, tx = 40 + (ex - 40) * t, ty = 184 + (ey - 184) * t;
          var dx = ex - 40, dy = ey - 184, len = Math.sqrt(dx * dx + dy * dy) || 1;
          line(ctx, tx - dy / len * 6, ty + dx / len * 6, tx + dy / len * 6, ty - dx / len * 6, 1.8, C_HI);
        }
        disc(ctx, ex, ey, 5, C_HI); ring(ctx, ex, ey, 11, 1.6, C_HI);
        textC(ctx, ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][page._bearing] + '  ' + page._dist + ' 米', 252, 30, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 16, 186, SPOT[sel2][0], sel2 === 0 ? 158 : SPOT[sel2][1] + 8);
        textC(ctx, '已登记 · 测位置看方位', 268, 30, '13px sans-serif', C_MD);
      }
    } else {
      textC(ctx, '尚未登记 · 站到集合点再登记', 268, 30, '13px sans-serif', C_MD);
    }
  } else {
    // record: a row of lanterns strung over the lane, one lit per arrival
    stream(ctx);
    scene(ctx, 0, false); scene(ctx, 5, false);
    var recs = recordsOf(page);
    textC(ctx, '回到集合点 ' + recs.length + ' 次', 226, 30, 'bold 15px sans-serif', C_HI);
    ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.8; ctx.beginPath();
    ctx.moveTo(120, 48); ctx.quadraticCurveTo(226, 76, 332, 48); ctx.stroke();
    if (!recs.length) textC(ctx, '还没有到达记录', 226, 104, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var lx = 132 + i * 27, ly = 72 + Math.sin(i / 7 * Math.PI) * 12;
      line(ctx, lx, ly - 24, lx, ly - 13, 1.3, C_DIM);
      lantern(ctx, lx, ly, 11, C_HI);
      disc(ctx, lx, ly, 3, 'rgba(125,255,158,0.8)');
      if (i % 2 === 0) textC(ctx, String(recs[i].item || ''), lx, ly + 32, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
