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
  if (key === 'GlobalHook') return false; // host prefix: ignore, no ledger entry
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

// Square-dance plaza tiles from above: a tiled ground, a speaker throwing
// fan-shaped sound arcs from the corner, and the eight steps as footprint
// arrows scattered on the tiles. Play page puts the target footprint in a
// beat ring with the round arc around it; record page traces the dance
// team's footprint trail (v1.1.0). Mechanism unchanged from v1.0.0.
var STEPS = ['十字步', '三步踩', '转圈步', '摆手步', '踢腿步', '小跑步', '扭腰步', '拍手步'];
var SEQ = [0, 3, 1, 6, 2, 7, 4, 5, 1, 3];
var ZONES = ['左', '中', '右'];
// footprint spots on the tiles: x, y, heading angle
var SPOTS = [[92, 78, -0.6], [196, 66, 0.5], [302, 80, 2.6], [398, 66, -1.2],
             [84, 158, 1.1], [192, 172, -2.4], [300, 156, 0.2], [398, 170, 1.9]];
function tiles(ctx) {
  var i;
  for (i = 0; i <= 8; i++) line(ctx, i * 56.5, 0, i * 56.5, 226, 1, 'rgba(64,255,94,0.14)');
  for (i = 0; i <= 4; i++) line(ctx, 0, i * 56.5, 452, i * 56.5, 1, 'rgba(64,255,94,0.14)');
  // worn centre circle where the team dances
  ring(ctx, 226, 118, 96, 1.4, 'rgba(64,255,94,0.22)');
  ring(ctx, 226, 118, 62, 1.1, 'rgba(64,255,94,0.15)');
}
function speaker(ctx, x, y) {
  // speaker box in the corner, sound fanning out over the tiles
  rr(ctx, x - 17, y - 21, 34, 42, 5); ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  ring(ctx, x, y - 9, 7, 1.8, C_HI); disc(ctx, x, y - 9, 2.4, C_HI);
  ring(ctx, x, y + 10, 10, 1.8, C_MD); disc(ctx, x, y + 10, 3.4, C_MD);
  var i;
  for (i = 0; i < 3; i++) arc(ctx, x + 14, y, 26 + i * 20, -0.85, 0.85, 2.2 - i * 0.4, 'rgba(125,255,158,' + (0.75 - i * 0.22) + ')');
}
function footprint(ctx, x, y, ang, s, c, filled) {
  // sole: tapered oval of points rotated to heading, toe dots ahead, arrow
  var pts = [], i;
  for (i = 0; i < 12; i++) {
    var t = i / 12 * Math.PI * 2;
    var lx = Math.cos(t) * s * 0.42, ly = Math.sin(t) * s * (Math.cos(t) > 0 ? 0.95 : 0.62);
    pts.push([x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)]);
  }
  if (filled) fillPoly(ctx, pts, 'rgba(125,255,158,0.35)');
  poly(ctx, pts, 2.2, c, true);
  for (i = -1; i <= 1; i++) {
    var tx = i * s * 0.34, ty = -s * 1.18;
    disc(ctx, x + tx * Math.cos(ang) - ty * Math.sin(ang), y + tx * Math.sin(ang) + ty * Math.cos(ang), Math.max(2, s * 0.13), c);
  }
  var ax = x + Math.sin(ang) * s * 1.7, ay = y - Math.cos(ang) * s * 1.7;
  line(ctx, x + Math.sin(ang) * s * 1.3, y - Math.cos(ang) * s * 1.3, ax, ay, 2, c);
  poly(ctx, [[ax, ay],
             [ax - Math.sin(ang + 2.6) * s * 0.45, ay + Math.cos(ang + 2.6) * s * 0.45],
             [ax - Math.sin(ang - 2.6) * s * 0.45, ay + Math.cos(ang - 2.6) * s * 0.45]], 2, c);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [];
  if (kind === 'index') {
    tiles(ctx); speaker(ctx, 30, 34);
    textC(ctx, '广场舞步 · 10 轮', 258, 30, 'bold 18px sans-serif', C_HI);
    textC(ctx, (st && st.best !== null && st.best !== undefined) ? '最佳：' + st.best + '/10' : '最佳：暂无', 258, 50, '12px sans-serif', C_DIM);
    for (i = 0; i < 8; i++) {
      var sp = SPOTS[i];
      footprint(ctx, sp[0], sp[1] + 26, sp[2], 17, C_MD, false);
      textC(ctx, STEPS[i], sp[0], sp[1] + 66, '12px sans-serif', C_MD);
    }
  } else if (kind === 'play') {
    tiles(ctx); speaker(ctx, 30, 34);
    var round = page._round || 0, sel = page._sel || 0, zone = page._zone;
    if (zone === undefined || zone === null) zone = 1;
    var target = SEQ[Math.min(round, 9)];
    // round arc around the beat ring: ten rounds of the dance
    ring(ctx, 176, 122, 74, 1.4, 'rgba(64,255,94,0.25)');
    arc(ctx, 176, 122, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(round, 10) / 10, 4, C_HI);
    for (i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 10;
      disc(ctx, 176 + Math.cos(a) * 74, 122 + Math.sin(a) * 74, i < round ? 3.6 : 2.2, i < round ? C_HI : C_DIM);
    }
    ring(ctx, 176, 122, 56, 2, page._done ? C_HI : C_MD);
    footprint(ctx, 176, 130, SPOTS[target][2], 30, C_HI, sel === target);
    textC(ctx, page._done ? '结算 ' + (page._hits || 0) + '/10' : '目标：' + STEPS[target], 176, 34, 'bold 17px sans-serif', C_HI);
    // chosen step footprint beside the ring, lit when it matches
    footprint(ctx, 356, 108, SPOTS[sel][2], 24, sel === target ? C_HI : C_MD, sel === target);
    textC(ctx, '你选的：' + STEPS[sel], 356, 160, 'bold 14px sans-serif', sel === target ? C_HI : C_MD);
    textC(ctx, sel === target ? '选对了，点头踩拍' : '转头换步', 356, 180, '12px sans-serif', C_DIM);
    // head-zone indicator: left / centre / right arcs over the chosen step
    for (i = 0; i < 3; i++) {
      var zx = 316 + i * 40;
      arc(ctx, zx, 52, 15, Math.PI * 1.08, Math.PI * 1.92, i === zone ? 3.4 : 1.6, i === zone ? C_HI : C_DIM);
      textC(ctx, ZONES[i], zx, 76, (i === zone ? 'bold 13px' : '12px') + ' sans-serif', i === zone ? C_HI : C_DIM);
    }
    // hits and misses as footprint pips along the bottom tiles
    text(ctx, '命中 ' + (page._hits || 0) + ' · 踩空 ' + (page._miss || 0) + ' · 第 ' + Math.min(round + 1, 10) + '/10 轮', 96, 218, 'bold 13px sans-serif', C_MD);
    for (i = 0; i < (page._hits || 0); i++) disc(ctx, 316 + i * 13, 214, 3.6, C_HI);
    for (i = 0; i < (page._miss || 0); i++) ring(ctx, 316 + i * 13, 224, 3.4, 1.4, C_DIM);
  } else {
    tiles(ctx); speaker(ctx, 30, 34);
    textC(ctx, recs.length ? '共 ' + recs.length + ' 局 · 最佳 ' + st.best + '/10' : '尚未打完一局', 258, 32, 'bold 16px sans-serif', C_HI);
    // the team's trail: alternating footprints winding across the tiles
    var trail = [[70, 196, 0.5], [128, 168, -0.4], [186, 190, 0.6], [244, 160, -0.5],
                 [302, 184, 0.4], [356, 154, -0.6], [404, 178, 0.3]];
    poly(ctx, trail.map(function (p) { return [p[0], p[1]]; }), 1.6, 'rgba(64,255,94,0.4)');
    for (i = 0; i < trail.length; i++)
      footprint(ctx, trail[i][0], trail[i][1], trail[i][2], 15, i % 2 ? C_MD : C_HI, i < Math.min(recs.length, 7));
    if (!recs.length) textC(ctx, '打完 10 轮，足迹轨迹就留在这里', 258, 84, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i];
      textC(ctx, String(r.item || ''), 52 + i * 72, 222, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
