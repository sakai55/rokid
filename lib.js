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


// KR17 drawn board (v1.1.0): the twenty cells form a circular orbit with
// shortcut chords across the middle, four yut sticks lie thrown in the
// centre, and the two pieces glow on the orbit. Mechanism, content,
// storage key unchanged from v1.0.0; this agent has no error-code wiring.
var RESULT_NAMES = ['도', '개', '걸', '윷', '모'];
var RESULT_STEPS = [1, 2, 3, 4, 5];
function cellPos(cx, cy, rx, ry, pos) {
  var a = Math.PI / 2 - (pos % 20) / 20 * Math.PI * 2;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
}
function stick(ctx, x, y, len, ang, flat, hot) {
  // one yut stick: a tapered half-round bar; flat side carries dot marks,
  // round side is an outline with a centre ridge
  var dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, w = len * 0.16;
  var tip = [x + dx * len / 2, y + dy * len / 2], tail = [x - dx * len / 2, y - dy * len / 2];
  var pts = [
    [tail[0] + nx * w * 0.6, tail[1] + ny * w * 0.6],
    [x + nx * w, y + ny * w],
    [tip[0] + nx * w * 0.35, tip[1] + ny * w * 0.35],
    [tip[0] - nx * w * 0.35, tip[1] - ny * w * 0.35],
    [x - nx * w, y - ny * w],
    [tail[0] - nx * w * 0.6, tail[1] - ny * w * 0.6]
  ];
  fillPoly(ctx, pts, flat ? (hot ? 'rgba(125,255,158,0.5)' : 'rgba(64,255,94,0.34)') : C_FILL2);
  poly(ctx, pts, hot ? 2.6 : 2, hot ? C_HI : C_MD, true);
  if (flat) {
    for (var i = -1; i <= 1; i++) disc(ctx, x + dx * i * len * 0.26, y + dy * i * len * 0.26, len * 0.045, hot ? C_HI : C_MD);
  } else {
    line(ctx, tail[0], tail[1], tip[0], tip[1], 1.6, 'rgba(125,255,158,0.65)');
  }
}
function thrownSticks(ctx, cx, cy, scale, pattern, hot) {
  // four sticks scattered as thrown, each at its own angle
  var offs = [[-46, -16, -0.5], [-14, 14, 0.35], [20, -20, 0.9], [50, 10, -0.15]];
  for (var i = 0; i < 4; i++) {
    var flat = pattern ? pattern[i] : (i % 2 === 0);
    stick(ctx, cx + offs[i][0] * scale, cy + offs[i][1] * scale, 74 * scale, offs[i][2], flat, hot);
  }
}
function board(ctx, cx, cy, rx, ry, st, glowTurn) {
  var i, p;
  // shortcut chords across the orbit (the diagonal roads of the board)
  var diag = [[0, 10], [5, 15], [0, 5], [5, 10], [10, 15], [15, 0]];
  for (i = 0; i < diag.length; i++) {
    var a = cellPos(cx, cy, rx, ry, diag[i][0]), b = cellPos(cx, cy, rx, ry, diag[i][1]);
    line(ctx, a[0], a[1], b[0], b[1], 1.1, 'rgba(64,255,94,0.22)');
  }
  // orbit track: two elliptical rails with the twenty cells between them
  ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 13, ry + 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx - 13, 4), Math.max(ry - 13, 4), 0, 0, Math.PI * 2); ctx.stroke();
  for (i = 0; i < 20; i++) {
    p = cellPos(cx, cy, rx, ry, i);
    var corner = (i % 5 === 0);
    ring(ctx, p[0], p[1], corner ? 10 : 7.5, corner ? 2.4 : 1.6, corner ? C_MD : C_DIM);
    if (corner) disc(ctx, p[0], p[1], 2.4, C_MD);
    if (i % 5 === 0) textC(ctx, String(i === 0 ? 20 : i), p[0], p[1] - 15, '10px sans-serif', C_DIM);
  }
  // goal flag at cell 20 (bottom of the orbit)
  var g = cellPos(cx, cy, rx, ry, 0);
  line(ctx, g[0], g[1] - 8, g[0], g[1] - 34, 2.2, C_HI);
  fillPoly(ctx, [[g[0], g[1] - 34], [g[0] + 20, g[1] - 28], [g[0], g[1] - 21]], 'rgba(125,255,158,0.75)');
  // pieces on the orbit: mine a filled disc, family a ringed disc
  if (st && st.pos) {
    var mine = cellPos(cx, cy, rx, ry, st.pos[0]);
    var fam = cellPos(cx, cy, rx, ry, st.pos[1]);
    if (st.pos[0] === st.pos[1]) { mine = [mine[0] - 9, mine[1]]; fam = [fam[0] + 9, fam[1]]; }
    if (glowTurn === 0) ring(ctx, mine[0], mine[1], 16, 2, 'rgba(125,255,158,0.8)');
    if (glowTurn === 1) ring(ctx, fam[0], fam[1], 16, 2, 'rgba(125,255,158,0.8)');
    disc(ctx, mine[0], mine[1], 8.5, C_HI);
    textC(ctx, '나', mine[0], mine[1] + 4, 'bold 10px sans-serif', '#06220f');
    disc(ctx, fam[0], fam[1], 8.5, C_FILL2);
    ring(ctx, fam[0], fam[1], 8.5, 2.2, C_HI);
    textC(ctx, '가', fam[0], fam[1] + 4, 'bold 10px sans-serif', C_HI);
  }
}
function loadSt(page) {
  try { return page._load(); } catch (e) { return { pos: [0, 0], turn: 0, gameThrows: 0, wins: [0, 0], totalThrows: 0, best: 0 }; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = loadSt(page);
  if (kind === 'index') {
    board(ctx, 226, 112, 168, 80, st, st.turn);
    thrownSticks(ctx, 226, 104, 0.92, null, false);
    textC(ctx, '윷판 20칸 · 차례 ' + (st.turn === 0 ? '나' : '가족'), 226, 22, 'bold 14px sans-serif', C_HI);
    text(ctx, '나 ' + st.pos[0] + '칸 · ' + st.wins[0] + '승', 10, 44, '12px sans-serif', C_MD);
    var right = '가족 ' + st.pos[1] + '칸 · ' + st.wins[1] + '승';
    text(ctx, right, 442 - textW(right, 12), 44, '12px sans-serif', C_MD);
    // destination sign under the board: the chosen door glows
    var dests = ['윷 던지기', '기록 보기'];
    for (var i = 0; i < 2; i++) {
      var cx = 140 + i * 172, hot = (page._sel || 0) === i;
      if (hot) { rr(ctx, cx - 62, 196, 124, 24, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke(); }
      textC(ctx, (hot ? '▶ ' : '') + dests[i], cx, 213, (hot ? 'bold 14px' : '13px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  } else if (kind === 'throw') {
    // sticks in the air over a smaller orbit; result cell glows
    var res = (page.data && page.data.result) || '';
    var sticksTxt = (page.data && page.data.sticks) || '';
    var pattern = null, rIdx = -1;
    if (sticksTxt) {
      pattern = [];
      for (var s = 0; s < sticksTxt.length; s++) {
        if (sticksTxt[s] === '●') pattern.push(true);
        else if (sticksTxt[s] === '○') pattern.push(false);
      }
      if (pattern.length !== 4) pattern = null;
    }
    if (res) rIdx = RESULT_NAMES.indexOf(res.charAt(0));
    // motion arcs above the thrown sticks
    for (var m = 0; m < 3; m++) arc(ctx, 120 + m * 106, 96, 44 - m * 6, Math.PI * 1.08, Math.PI * 1.72, 1.6, 'rgba(64,255,94,0.4)');
    thrownSticks(ctx, 226, 82, 1.25, pattern, rIdx >= 0);
    board(ctx, 226, 186, 150, 34, st, st.turn);
    if (rIdx >= 0) {
      textC(ctx, RESULT_NAMES[rIdx] + ' · ' + RESULT_STEPS[rIdx] + '칸', 226, 152, 'bold 24px sans-serif', C_HI);
    } else {
      textC(ctx, '끄덕이면 윷이 날아갑니다', 226, 152, '13px sans-serif', C_MD);
    }
    var ref = (page.data && page.data.ref) || '';
    if (ref) textC(ctx, ref, 226, 22, '12px sans-serif', C_DIM);
    else textC(ctx, '차례 ' + (st.turn === 0 ? '나' : '가족') + ' · 이번 판 ' + st.gameThrows + '번 던짐', 226, 22, 'bold 13px sans-serif', C_HI);
  } else {
    // record: finished orbit trail with four record medallions around it
    board(ctx, 226, 116, 118, 66, st, -1);
    ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(226, 116, 132, 80, 0, Math.PI * 0.5, Math.PI * 0.5 - Math.PI * 1.7, true); ctx.stroke();
    thrownSticks(ctx, 226, 110, 0.8, [true, true, false, false], false);
    var items = [
      ['나 승리', st.wins[0] + '승', 62, 52],
      ['가족 승리', st.wins[1] + '승', 390, 52],
      ['전체 던짐', st.totalThrows + '번', 62, 186],
      ['최소 기록', st.best ? st.best + '번' : '아직 없음', 390, 186]
    ];
    for (var k = 0; k < 4; k++) {
      var hot2 = (page._idx || 0) === k;
      ring(ctx, items[k][2], items[k][3], hot2 ? 34 : 30, hot2 ? 2.6 : 1.6, hot2 ? C_HI : C_DIM);
      if (hot2) disc(ctx, items[k][2], items[k][3] - 34, 3.4, C_HI);
      textC(ctx, items[k][0], items[k][2], items[k][3] - 4, '11px sans-serif', hot2 ? C_HI : C_DIM);
      textC(ctx, items[k][1], items[k][2], items[k][3] + 15, 'bold 15px sans-serif', hot2 ? C_HI : C_MD);
    }
    textC(ctx, '완주 궤적 · 끝난 판 ' + (st.wins[0] + st.wins[1]) + '판', 226, 22, 'bold 14px sans-serif', C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
