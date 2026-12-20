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
// GlobalHook is the host prefix sent before every Temple Controls action: it is
// explicitly ignored and never recorded, so a swipe can never execute.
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


// Diabolo close-up (v1.1.0): two shaking sticks pull the rope into a V, the
// eight moves are eight trajectory arcs above the rope, each arc drawn in the
// shape of its move; the chosen arc lights and the double-wheel diabolo rises
// to it. Play page: the target arc blinks (clock phase, redrawn by sensor
// ticks), hit arcs leave a solid trace in the ten-arc score row. Record page:
// past games hang as arcs of different heights on a trajectory wall.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var MOVES = ['单抖', '双抖', '抛接', '绕线', '金鸡上架', '蜻蜓点水', '海底捞月', '大鹏展翅'];
var SEQ = [1, 4, 0, 6, 2, 7, 3, 5, 1, 4];
// arc slot centres, half-width and apex height per move (index page scale)
var SLOT_X = [34, 90, 146, 202, 258, 314, 370, 420];
var ARC_HW = [22, 22, 17, 20, 20, 24, 20, 26];
var ARC_H = [40, 44, 62, 48, 54, 18, 34, 50];

function arcPath(ctx, cx, baseY, hw, h, dip) {
  ctx.beginPath();
  ctx.moveTo(cx - hw, baseY);
  ctx.quadraticCurveTo(cx, baseY + (dip ? h * 2 : -h * 2), cx + hw, baseY);
  ctx.stroke();
}
// One move arc, shaped after the move itself. s = scale, state: 0 idle,
// 1 chosen (bright), 2 target (blinking handled by caller via bright flag).
function moveArc(ctx, i, cx, baseY, s, color, w) {
  var hw = ARC_HW[i] * s, h = ARC_H[i] * s;
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  if (i === 6) { // 海底捞月: the arc dips under, crescent moon at its bottom
    arcPath(ctx, cx, baseY - 26 * s, hw, h, true);
    arc(ctx, cx, baseY - 2 * s, 7 * s, Math.PI * 0.35, Math.PI * 1.55, w, color);
    arc(ctx, cx + 4 * s, baseY - 4 * s, 5.5 * s, Math.PI * 0.4, Math.PI * 1.5, Math.max(1, w - 0.6), color);
    return;
  }
  if (i === 7) { // 大鹏展翅: two swept wings rising from the centre
    ctx.beginPath(); ctx.moveTo(cx, baseY - 6 * s);
    ctx.quadraticCurveTo(cx - hw * 0.7, baseY - h * 1.15, cx - hw, baseY - h * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, baseY - 6 * s);
    ctx.quadraticCurveTo(cx + hw * 0.7, baseY - h * 1.15, cx + hw, baseY - h * 0.55); ctx.stroke();
    line(ctx, cx, baseY - 6 * s, cx, baseY + 4 * s, w, color);
    return;
  }
  arcPath(ctx, cx, baseY, hw, h, false);
  if (i === 1) { // 双抖: a second nested arc
    ctx.lineWidth = Math.max(1, w - 0.7);
    arcPath(ctx, cx, baseY, hw * 0.72, h * 0.72, false);
  } else if (i === 2) { // 抛接: dotted drop lines from the apex
    for (var k = 1; k <= 3; k++) {
      disc(ctx, cx - hw - 3 * s, baseY - h + k * 12 * s, 1.6, color);
      disc(ctx, cx + hw + 3 * s, baseY - h + k * 12 * s, 1.6, color);
    }
  } else if (i === 3) { // 绕线: a loop wound at the apex
    ring(ctx, cx, baseY - h - 4 * s, 6 * s, Math.max(1, w - 0.5), color);
    ring(ctx, cx, baseY - h - 4 * s, 3 * s, 1, color);
  } else if (i === 4) { // 金鸡上架: perch bar and one leg standing on it
    line(ctx, cx - 11 * s, baseY - h - 2 * s, cx + 11 * s, baseY - h - 2 * s, w, color);
    line(ctx, cx, baseY - h - 2 * s, cx, baseY - h - 13 * s, w, color);
    line(ctx, cx, baseY - h - 13 * s, cx - 7 * s, baseY - h - 19 * s, Math.max(1, w - 0.5), color);
    disc(ctx, cx + 3 * s, baseY - h - 16 * s, 2.6 * s, color);
  } else if (i === 5) { // 蜻蜓点水: ripple rings where the arc touches water
    ring(ctx, cx - hw, baseY + 3 * s, 6 * s, 1.1, color);
    ring(ctx, cx + hw, baseY + 3 * s, 6 * s, 1.1, color);
    line(ctx, cx - hw - 8 * s, baseY + 3 * s, cx + hw + 8 * s, baseY + 3 * s, 1, 'rgba(64,255,94,0.35)');
  }
}
function apexOf(i, cx, baseY, s) {
  if (i === 6) return [cx, baseY - 40 * s + ARC_H[i] * s];
  if (i === 7) return [cx, baseY - ARC_H[i] * s * 0.92];
  return [cx, baseY - ARC_H[i] * s];
}
// Double-wheel diabolo close-up: two spoked wheels on one axle, rope wrap in
// the middle groove, motion-blur arcs trailing the rims.
function diabolo(ctx, cx, cy, r, bright) {
  var c = bright ? C_HI : C_MD, i, a;
  // blur trails
  arc(ctx, cx - r * 1.05, cy, r * 1.18, Math.PI * 0.75, Math.PI * 1.5, 1.6, 'rgba(125,255,158,0.4)');
  arc(ctx, cx + r * 1.05, cy, r * 1.18, -Math.PI * 0.5, Math.PI * 0.25, 1.6, 'rgba(125,255,158,0.4)');
  // axle
  line(ctx, cx - r * 1.9, cy, cx + r * 1.9, cy, Math.max(2, r * 0.22), c);
  var sides = [-1, 1];
  for (var sIdx = 0; sIdx < 2; sIdx++) {
    var wx2 = cx + sides[sIdx] * r * 1.05;
    disc(ctx, wx2, cy, r, C_FILL2);
    ring(ctx, wx2, cy, r, 2.6, c);
    ring(ctx, wx2, cy, r * 0.78, 1.3, 'rgba(125,255,158,0.55)');
    for (i = 0; i < 6; i++) { // spokes
      a = i * Math.PI / 3 + 0.4;
      line(ctx, wx2, cy, wx2 + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, 1.5, 'rgba(125,255,158,0.7)');
    }
    disc(ctx, wx2, cy, r * 0.2, c);
  }
  // rope wraps in the centre groove
  for (i = -1; i <= 1; i++) line(ctx, cx + i * r * 0.22, cy - r * 0.3, cx + i * r * 0.22, cy + r * 0.3, 1.6, c);
}
// Two shaking sticks with wrapped grips and hand rings, rope pulled into a V
// whose vertex is where the diabolo rests between moves.
function sticksAndRope(ctx, tipL, tipR, gripL, gripR, vertex) {
  var i;
  // rope V with a slight sag, double strand near the vertex wrap
  ctx.strokeStyle = 'rgba(125,255,158,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tipL[0], tipL[1]);
  ctx.quadraticCurveTo((tipL[0] + vertex[0]) / 2, (tipL[1] + vertex[1]) / 2 + 7, vertex[0], vertex[1]); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tipR[0], tipR[1]);
  ctx.quadraticCurveTo((tipR[0] + vertex[0]) / 2, (tipR[1] + vertex[1]) / 2 + 7, vertex[0], vertex[1]); ctx.stroke();
  ring(ctx, vertex[0], vertex[1], 5, 1.8, C_HI);
  var sticks = [[gripL, tipL], [gripR, tipR]];
  for (var sIdx = 0; sIdx < 2; sIdx++) {
    var g = sticks[sIdx][0], t = sticks[sIdx][1];
    line(ctx, g[0], g[1], t[0], t[1], 4, 'rgba(64,255,94,0.75)');
    line(ctx, g[0], g[1], t[0], t[1], 1.6, C_HI);
    disc(ctx, t[0], t[1], 3.4, C_HI); // tip knob the rope ties to
    // grip wraps: short cross ticks along the lower third
    var dx = t[0] - g[0], dy = t[1] - g[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len * 5, ny = dx / len * 5;
    for (i = 0; i < 4; i++) {
      var f = 0.06 + i * 0.09, px = g[0] + dx * f, py = g[1] + dy * f;
      line(ctx, px - nx, py - ny, px + nx, py + ny, 1.6, C_MD);
    }
    ring(ctx, g[0], g[1], 7, 2, C_MD); // hand ring at the grip
  }
}
function ascentTrail(ctx, from, to) {
  var i;
  for (i = 1; i <= 5; i++) {
    var t = i / 6;
    var x = from[0] + (to[0] - from[0]) * t + Math.sin(t * Math.PI) * 10;
    var y = from[1] + (to[1] - from[1]) * t;
    disc(ctx, x, y, 1.8, 'rgba(125,255,158,' + (0.25 + t * 0.5).toFixed(2) + ')');
  }
}
function arcRow(ctx, baseY, s, chosen, target, blinkOn, nameY, nameSize) {
  for (var i = 0; i < 8; i++) {
    var cx = SLOT_X[i];
    var isChosen = i === chosen, isTarget = i === target;
    var color = C_DIM, w = 1.8;
    if (isTarget && blinkOn) { color = C_HI; w = 3.4; }
    else if (isTarget) { color = 'rgba(125,255,158,0.35)'; w = 2; }
    if (isChosen && !isTarget) { color = C_HI; w = 3.2; }
    if (isChosen && isTarget && blinkOn) { color = C_HI; w = 3.8; }
    moveArc(ctx, i, cx, baseY, s, color, w);
    if (isTarget && blinkOn) { // halo ring at the target apex while lit
      var ap = apexOf(i, cx, baseY, s);
      ring(ctx, ap[0], ap[1], 15 * s + 4, 1.4, 'rgba(125,255,158,0.55)');
    }
    var hot = isChosen || isTarget;
    textC(ctx, MOVES[i], cx, nameY, (hot ? 'bold ' : '') + nameSize + 'px sans-serif', hot ? C_HI : C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    text(ctx, '八道花样弧', 8, 20, '12px sans-serif', C_DIM);
    var best = (st && st.best !== null && st.best !== undefined) ? ('最佳 ' + st.best + '/10') : '最佳 暂无';
    text(ctx, best, 452 - textW(best, 12) - 8, 20, '12px sans-serif', C_MD);
    arcRow(ctx, 104, 1, idx, -1, false, 124, 11);
    var vertex = [226, 186];
    sticksAndRope(ctx, [104, 148], [348, 148], [38, 220], [414, 220], vertex);
    var ap = apexOf(idx, SLOT_X[idx], 104, 1);
    ascentTrail(ctx, vertex, [ap[0], ap[1] + 14]);
    diabolo(ctx, ap[0], ap[1] - 2, 13, true); // risen to the chosen arc
    textC(ctx, MOVES[idx], 226, 218, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'play') {
    var round = page._round || 0, sel = page._sel || 0;
    var done = !!page._done;
    var target = done ? -1 : SEQ[Math.min(round, 9)];
    var blinkOn = (Math.floor(Date.now() / 450) % 2) === 0;
    text(ctx, done ? '10 轮已打完' : ('第 ' + (round + 1) + ' 轮 / 10'), 8, 18, 'bold 12px sans-serif', C_HI);
    var score = '命中 ' + (page._hits || 0) + ' · 失手 ' + (page._miss || 0);
    text(ctx, score, 452 - textW(score, 12) - 8, 18, 'bold 12px sans-serif', C_HI);
    arcRow(ctx, 82, 0.78, sel, target, blinkOn, 100, 10);
    var vertex2 = [226, 168];
    sticksAndRope(ctx, [100, 132], [352, 132], [34, 216], [418, 216], vertex2);
    if (done) {
      diabolo(ctx, 226, 122, 17, true);
      textC(ctx, '已结算 ' + (page._hits || 0) + '/10', 226, 196, 'bold 16px sans-serif', C_HI);
    } else {
      var ap2 = apexOf(sel, SLOT_X[sel], 82, 0.78);
      ascentTrail(ctx, vertex2, [ap2[0], ap2[1] + 12]);
      diabolo(ctx, ap2[0], ap2[1] - 2, 11, sel === target);
      // head-direction ticks under the vertex: left / centre / right
      var zones = ['左', '中', '右'];
      for (i = 0; i < 3; i++) {
        var zx = 196 + i * 30, on = (page._zone === i);
        if (on) { rr(ctx, zx - 11, 176, 22, 18, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.4; ctx.stroke(); }
        textC(ctx, zones[i], zx, 190, (on ? 'bold ' : '') + '11px sans-serif', on ? C_HI : C_DIM);
      }
      if (page._sensorOk === false) textC(ctx, '无传感器 · 标签切花样', 226, 206, '10px sans-serif', C_DIM);
      else textC(ctx, page._armed ? '回中已武装 · 转头换花样' : '回中后才能再换', 226, 206, '10px sans-serif', C_DIM);
    }
    // ten-arc score trace: hit arcs stay solid, misses break, current ringed
    var marks = page._marks || [];
    for (i = 0; i < 10; i++) {
      var mx = 116 + i * 24.5, mBase = 225;
      if (i < marks.length) {
        if (marks[i]) {
          ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          arcPath(ctx, mx, mBase, 9, 11, false);
          disc(ctx, mx, mBase - 11, 2.2, C_HI);
        } else {
          ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          arcPath(ctx, mx - 3, mBase, 6, 8, false);
          line(ctx, mx + 3, mBase - 9, mx + 9, mBase - 2, 1.6, 'rgba(64,255,94,0.3)');
        }
      } else {
        ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        arcPath(ctx, mx, mBase, 9, 11, false);
        if (i === round && !done) ring(ctx, mx, mBase - 6, 12, 1.3, 'rgba(125,255,158,0.6)');
      }
    }
  } else {
    // record: trajectory-arc wall, each finished game one arc whose height
    // is its hit count; the resting diabolo and leaning sticks below.
    var recs = recordsOf(page);
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    var best2 = (st2 && st2.best !== null && st2.best !== undefined) ? ('最佳 ' + st2.best + '/10') : '最佳 暂无';
    textC(ctx, '轨迹弧墙 · 记录 ' + recs.length + ' 局 · ' + best2, 226, 22, 'bold 14px sans-serif', C_HI);
    // wall panel with brick courses
    rr(ctx, 30, 32, 392, 150, 8); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
    for (i = 1; i < 5; i++) line(ctx, 34, 32 + i * 30, 418, 32 + i * 30, 1, C_FAINT);
    for (i = 0; i < 6; i++) line(ctx, 30 + 56 + i * 56, 36, 30 + 56 + i * 56, 178, 1, 'rgba(64,255,94,0.1)');
    if (!recs.length) {
      for (i = 0; i < 8; i++) {
        ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        arcPath(ctx, 74 + (i % 4) * 102, 92 + Math.floor(i / 4) * 66, 30, 26, false);
      }
      textC(ctx, '还没有记录 · 打完 10 轮记一条', 226, 112, '13px sans-serif', C_DIM);
    } else {
      var shown = recs.slice(-8);
      for (i = 0; i < shown.length; i++) {
        var r = shown[i];
        var m = String(r.item || '').match(/(\d+)\s*\/\s*10/);
        var hits = m ? parseInt(m[1], 10) : 0;
        var cx2 = 74 + (i % 4) * 102, base2 = 96 + Math.floor(i / 4) * 66;
        var hgt = 10 + hits * 3.4;
        ctx.strokeStyle = hits >= 7 ? C_HI : C_MD; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        arcPath(ctx, cx2, base2, 30, hgt, false);
        diabolo(ctx, cx2, base2 - hgt - 2, 6, hits >= 7);
        textC(ctx, String(r.item || ''), cx2, base2 + 16, '11px sans-serif', C_MD);
      }
    }
    // leaning sticks and the resting diabolo under the wall
    line(ctx, 52, 222, 96, 190, 3.4, 'rgba(64,255,94,0.7)');
    line(ctx, 400, 222, 356, 190, 3.4, 'rgba(64,255,94,0.7)');
    disc(ctx, 96, 190, 3, C_MD); disc(ctx, 356, 190, 3, C_MD);
    ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(96, 190);
    ctx.quadraticCurveTo(226, 226, 356, 190); ctx.stroke();
    diabolo(ctx, 226, 208, 11, false);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
