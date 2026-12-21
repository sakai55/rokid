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
// GlobalHook is the host prefix before every action key: ignored, never ledgered.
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


// Seoul subway map: two curved lines cross through eight transfer nodes.
// Index hangs the two mode signs under the map; transfer enlarges one node
// with a platform-direction arrow and a lock stamp; lasttrain draws the
// train on its track beside the countdown gauge (v1.1.0).
// Mechanism, content, storage key unchanged from v1.0.0.
var NAMES = ['서울역', '시청', '종로3가', '동대문', '강남', '잠실', '홍대입구', '고속터미널'];
var NODES = [[40, 128], [98, 104], [156, 124], [214, 96], [272, 118], [330, 92], [388, 112], [428, 88]];
function routeLines(ctx, hotIdx) {
  var i;
  // second line: a deeper curve weaving under and over the first
  ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 168);
  ctx.bezierCurveTo(120, 60, 210, 196, 300, 84);
  ctx.bezierCurveTo(360, 24, 420, 130, 448, 150); ctx.stroke();
  // first line through the nodes, segment by segment
  for (i = 0; i < 7; i++) {
    var hot = (i === hotIdx || i + 1 === hotIdx);
    ctx.strokeStyle = hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.65)';
    ctx.lineWidth = hot ? 4.5 : 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(NODES[i][0], NODES[i][1]);
    ctx.quadraticCurveTo((NODES[i][0] + NODES[i + 1][0]) / 2,
      (NODES[i][1] + NODES[i + 1][1]) / 2 - 14, NODES[i + 1][0], NODES[i + 1][1]);
    ctx.stroke();
  }
  // transfer nodes: double ring with a vertical connector tick
  for (i = 0; i < 8; i++) {
    var x = NODES[i][0], y = NODES[i][1], on = i === hotIdx;
    line(ctx, x, y - 16, x, y + 16, 1.6, on ? C_HI : 'rgba(64,255,94,0.5)');
    disc(ctx, x, y, on ? 10 : 8, '#000000');
    ring(ctx, x, y, on ? 10 : 8, on ? 3 : 2.2, on ? C_HI : C_MD);
    ring(ctx, x, y, 3.4, 1.6, on ? C_HI : C_DIM);
    if (on) ring(ctx, x, y, 17, 1.4, 'rgba(125,255,158,0.55)');
    textC(ctx, NAMES[i], x, (i % 2) ? y - 24 : y + 34, (on ? 'bold 12px' : '11px') + ' sans-serif', on ? C_HI : C_MD);
  }
}
function hangingSign(ctx, cx, y, label, hot) {
  line(ctx, cx - 34, y - 26, cx - 34, y, 1.6, C_DIM);
  line(ctx, cx + 34, y - 26, cx + 34, y, 1.6, C_DIM);
  rr(ctx, cx - 58, y, 116, 30, 6);
  ctx.fillStyle = hot ? C_FILL2 : '#000000'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.4; ctx.stroke();
  textC(ctx, label, cx, y + 21, (hot ? 'bold 15px' : '14px') + ' sans-serif', hot ? C_HI : C_DIM);
  if (hot) { // platform arrow dropping from the map to the chosen sign
    poly(ctx, [[cx, y - 34], [cx - 8, y - 46], [cx + 8, y - 46]], 2, C_HI, true);
  }
}
function trainSide(ctx, x, y, s, lit) {
  // side view: rounded body, window band, doors, wheels on the rail
  rr(ctx, x, y, 190 * s, 52 * s, 12 * s);
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = lit ? C_HI : C_MD; ctx.lineWidth = 2.2; ctx.stroke();
  for (var i = 0; i < 5; i++) {
    rr(ctx, x + (14 + i * 36) * s, y + 10 * s, 24 * s, 18 * s, 3 * s);
    ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  line(ctx, x + 96 * s, y + 6 * s, x + 96 * s, y + 46 * s, 1.4, C_DIM);
  disc(ctx, x + 34 * s, y + 58 * s, 7 * s, C_MD);
  disc(ctx, x + 156 * s, y + 58 * s, 7 * s, C_MD);
  line(ctx, x - 16 * s, y + 66 * s, x + 206 * s, y + 66 * s, 2.4, C_MD);
  for (var k = 0; k < 9; k++) line(ctx, x + (k * 24) * s, y + 66 * s, x + (k * 24 - 6) * s, y + 76 * s, 1.6, C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var transfers = (st && st.transfers) || [];
  if (kind === 'index') {
    routeLines(ctx, -1);
    text(ctx, '환승역 8곳', 8, 24, '12px sans-serif', C_DIM);
    textC(ctx, '확인한 환승 ' + transfers.length + '건 · 막차 지킨 횟수 ' + ((st && st.lastTrainDone) || 0) + '번', 300, 24, '12px sans-serif', C_MD);
    hangingSign(ctx, 128, 184, '환승 확인하기', (page._sel || 0) === 0);
    hangingSign(ctx, 324, 184, '막차 지키기', (page._sel || 0) === 1);
  } else if (kind === 'transfer') {
    var idx = page._idx || 0;
    // mini map arc of all eight nodes across the top
    for (i = 0; i < 8; i++) {
      var mx = 46 + i * 51, my = 34 - Math.sin(i / 7 * Math.PI) * 12;
      if (i < 7) line(ctx, mx, my, mx + 51, 34 - Math.sin((i + 1) / 7 * Math.PI) * 12, 1.6, C_DIM);
      disc(ctx, mx, my, i === idx ? 6 : 4, i === idx ? C_HI : C_MD);
    }
    // enlarged node: two lines crossing, platform edges either side
    ctx.strokeStyle = 'rgba(64,255,94,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(20, 138); ctx.quadraticCurveTo(150, 104, 280, 132); ctx.stroke();
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(70, 66); ctx.bezierCurveTo(140, 150, 180, 96, 262, 196); ctx.stroke();
    line(ctx, 20, 168, 280, 168, 2, C_DIM); // platform edge
    for (i = 0; i < 9; i++) line(ctx, 34 + i * 30, 168, 26 + i * 30, 178, 1.4, C_FAINT);
    disc(ctx, 150, 122, 26, '#000000');
    ring(ctx, 150, 122, 26, 3.4, C_HI);
    ring(ctx, 150, 122, 10, 2, C_MD);
    textC(ctx, NAMES[idx], 150, 128, 'bold 15px sans-serif', C_HI);
    textC(ctx, (idx + 1) + ' / 8', 150, 86, '12px sans-serif', C_DIM);
    // head-yaw direction arrow: left / centre / right zone
    var zone = page._zone || 'C';
    var ax = zone === 'L' ? 62 : (zone === 'R' ? 238 : 150);
    var ay = zone === 'C' ? 196 : 122;
    beam(ctx, 150, 122, ax, ay);
    poly(ctx, zone === 'L' ? [[48, 122], [70, 110], [70, 134]]
      : zone === 'R' ? [[252, 122], [230, 110], [230, 134]]
      : [[150, 210], [138, 188], [162, 188]], 2.2, C_HI, true);
    person(ctx, 368, 150, 17, C_MD);
    arc(ctx, 368, 118, 34, Math.PI * 0.85, Math.PI * 2.15, 1.6, C_DIM);
    disc(ctx, 368 + (zone === 'L' ? -32 : zone === 'R' ? 32 : 0), zone === 'C' ? 84 : 104, 5, C_HI);
    textC(ctx, page._sensorOk ? '머리 방향 감지 중' : '감지기 없음', 368, 176, '11px sans-serif', page._sensorOk ? C_MD : C_DIM);
    if (page._locked) {
      ring(ctx, 368, 66, 24, 2.6, C_HI);
      ring(ctx, 368, 66, 19, 1.2, C_MD);
      textC(ctx, '잠금', 368, 72, 'bold 14px sans-serif', C_HI);
    }
    textC(ctx, '확인한 환승 ' + transfers.length + '건', 150, 218, '12px sans-serif', C_DIM);
  } else {
    // lasttrain: gauge ring of remaining time beside the waiting train
    var mins = [5, 10, 15, 20, 30];
    var total = mins[page._mi || 0] * 60;
    var frac = page._running ? Math.max(0, (page._left || 0) / total) : 1;
    ring(ctx, 104, 108, 66, 3, 'rgba(64,255,94,0.3)');
    arc(ctx, 104, 108, 66, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 6, C_HI);
    for (i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      line(ctx, 104 + Math.cos(a) * 54, 108 + Math.sin(a) * 54, 104 + Math.cos(a) * 60, 108 + Math.sin(a) * 60, 1.6, C_DIM);
    }
    textC(ctx, (page.data && page.data.clock) || '', 104, 118, 'bold 30px monospace', C_HI);
    textC(ctx, page._running ? '막차까지' : '대기 중', 104, 142, '12px sans-serif', C_MD);
    trainSide(ctx, 218, 84, 1, !!page._running);
    textC(ctx, '막차 열차', 313, 70, '12px sans-serif', C_DIM);
    // minute choices as station dots under the gauge
    for (i = 0; i < 5; i++) {
      var dx = 44 + i * 32, on = i === (page._mi || 0);
      if (i < 4) line(ctx, dx, 200, dx + 32, 200, 1.6, C_DIM);
      disc(ctx, dx, 200, on ? 7 : 5, on ? C_HI : C_MD);
      textC(ctx, mins[i] + '분', dx, 220, (on ? 'bold 12px' : '11px') + ' sans-serif', on ? C_HI : C_DIM);
    }
    var last = transfers.length ? transfers[transfers.length - 1] : null;
    text(ctx, '확인한 환승 ' + transfers.length + '건' + (last ? ' · 최근 ' + last.station + ' ' + last.side : ''), 218, 196, '12px sans-serif', C_MD);
    text(ctx, '막차 지킨 횟수 ' + ((st && st.lastTrainDone) || 0) + '번', 218, 218, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
