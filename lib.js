import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix and is ignored outright, never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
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

// Festival stall: a big taiko drum on the left and proverb fuda tags hanging
// on the right; the two games are the drum face and the tag bundle, and the
// chosen one lights up (v1.1.0). Mechanism, content set and storage key are
// unchanged from v1.0.0; this agent wires no bare error codes (stock gap).
function lantern(ctx, x, y, ch, hot) {
  var c = hot ? C_HI : C_DIM;
  line(ctx, x, y - 26, x, y - 14, 1.6, c);
  ctx.beginPath(); ctx.ellipse(x, y, 15, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  arc(ctx, x, y, 15, -0.9, 0.9, 1.1, 'rgba(64,255,94,0.4)');
  arc(ctx, x, y, 15, Math.PI - 0.9, Math.PI + 0.9, 1.1, 'rgba(64,255,94,0.4)');
  line(ctx, x - 6, y - 17, x + 6, y - 17, 2.4, c);
  line(ctx, x - 6, y + 17, x + 6, y + 17, 2.4, c);
  textC(ctx, ch, x, y + 5, (hot ? 'bold ' : '') + '13px sans-serif', c);
  if (hot) ring(ctx, x, y, 24, 1.4, 'rgba(125,255,158,0.55)');
}
function stall(ctx) {
  var i;
  // roof beam and posts of the festival stall
  line(ctx, 6, 14, 446, 14, 4, 'rgba(64,255,94,0.65)');
  line(ctx, 14, 14, 14, 224, 3.4, 'rgba(64,255,94,0.5)');
  line(ctx, 438, 14, 438, 224, 3.4, 'rgba(64,255,94,0.5)');
  // noren curtain scallops under the beam
  for (i = 0; i < 8; i++) {
    var x = 42 + i * 52;
    arc(ctx, x, 16, 24, 0, Math.PI, 1.6, 'rgba(64,255,94,0.4)');
    line(ctx, x - 24, 16, x - 24, 30, 1.4, 'rgba(64,255,94,0.35)');
  }
  // counter boards along the bottom
  fillPoly(ctx, [[0, 224], [452, 224], [452, 212], [0, 212]], C_FILL);
  line(ctx, 0, 212, 452, 212, 2.2, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 9; i++) line(ctx, 28 + i * 50, 212, 28 + i * 50, 224, 1.2, C_FAINT);
}
function rays(ctx, cx, cy, r) {
  for (var i = 0; i < 12; i++) {
    var a = i * Math.PI / 6 + 0.26;
    line(ctx, cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6),
      cx + Math.cos(a) * (r + 17), cy + Math.sin(a) * (r + 17), 2.2, 'rgba(125,255,158,0.75)');
  }
}
function taikoDrum(ctx, cx, cy, r, hot) {
  var i, c = hot ? C_HI : C_MD;
  // drum body depth: a second rim offset behind, joined top and bottom
  ring(ctx, cx + 16, cy, r, 2, 'rgba(64,255,94,0.4)');
  line(ctx, cx, cy - r, cx + 16, cy - r, 2, 'rgba(64,255,94,0.4)');
  line(ctx, cx, cy + r, cx + 16, cy + r, 2, 'rgba(64,255,94,0.4)');
  // rope lacing zigzag on the body side
  for (i = 0; i < 5; i++) {
    var y0 = cy - r + 12 + i * ((2 * r - 24) / 4);
    line(ctx, cx + r - 4, y0, cx + 16 + r - 12, y0 + (2 * r - 24) / 8, 1.3, 'rgba(64,255,94,0.45)');
  }
  // stand: crossed legs under the drum
  line(ctx, cx - r * 0.55, cy + r * 0.82, cx + r * 0.45, 212, 3, 'rgba(64,255,94,0.6)');
  line(ctx, cx + r * 0.55, cy + r * 0.82, cx - r * 0.45, 212, 3, 'rgba(64,255,94,0.6)');
  // face with rim rings and tack studs
  disc(ctx, cx, cy, r, hot ? C_FILL2 : C_FILL);
  ring(ctx, cx, cy, r, hot ? 3.6 : 2.6, c);
  ring(ctx, cx, cy, r - 9, 1.6, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 16; i++) {
    var a = i * Math.PI / 8;
    disc(ctx, cx + Math.cos(a) * (r - 4.5), cy + Math.sin(a) * (r - 4.5), 2.1, c);
  }
  // bachi sticks resting crossed above the face
  line(ctx, cx - r * 0.72, cy - r - 12, cx - 6, cy - r * 0.34, 3.4, c);
  disc(ctx, cx - r * 0.72, cy - r - 12, 4, c);
  line(ctx, cx + r * 0.72, cy - r - 12, cx + 6, cy - r * 0.34, 3.4, c);
  disc(ctx, cx + r * 0.72, cy - r - 12, 4, c);
  if (hot) rays(ctx, cx, cy, r + 4);
}
function fuda(ctx, x, y, w, h, hot, sway) {
  var c = hot ? C_HI : C_MD, dx = sway || 0;
  // hanging string and hole ring
  line(ctx, x + w / 2, y - 30, x + w / 2 + dx, y + 8, 1.6, 'rgba(64,255,94,0.6)');
  ring(ctx, x + w / 2 + dx, y + 11, 4.5, 1.8, c);
  // tag body, slightly sheared when swaying
  fillPoly(ctx, [[x + dx, y], [x + w + dx, y], [x + w, y + h], [x, y + h]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[x + dx, y], [x + w + dx, y], [x + w, y + h], [x, y + h]], hot ? 3 : 2.2, c, true);
  line(ctx, x + dx + 7, y + 20, x + w + dx - 7, y + 20, 1.2, 'rgba(64,255,94,0.45)');
  if (hot) rays(ctx, x + w / 2, y + h / 2, Math.max(w, h) / 2 + 2);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, focus = page._focus || 0;
  if (kind === 'index') {
    stall(ctx);
    var st = { taikoBest: 0, quizBest: 0, quizStage: 0, plays: 0 };
    try { st = page._load() || st; } catch (e) {}
    lantern(ctx, 34, 62, '消', focus === 2);
    lantern(ctx, 418, 62, '声', focus === 3);
    // left game: the drum face
    taikoDrum(ctx, 118, 122, 56, focus === 0);
    textC(ctx, '太', 118, 136, 'bold 40px sans-serif', focus === 0 ? C_HI : C_MD);
    textC(ctx, '祭り太鼓・3曲', 118, 198, 'bold 14px sans-serif', focus === 0 ? C_HI : C_DIM);
    textC(ctx, 'BEST ' + (st.taikoBest || 0), 118, 214, '11px monospace', C_DIM);
    // right game: a bundle of proverb tags, front tag lit when chosen
    fuda(ctx, 300, 58, 104, 126, false, 10);
    textC(ctx, '犬', 362, 104, '16px sans-serif', 'rgba(64,255,94,0.5)');
    fuda(ctx, 282, 66, 104, 126, false, -8);
    textC(ctx, '猿', 320, 112, '16px sans-serif', 'rgba(64,255,94,0.6)');
    fuda(ctx, 292, 74, 104, 126, focus === 1, 0);
    textC(ctx, 'ことわざ', 344, 128, 'bold 19px sans-serif', focus === 1 ? C_HI : C_MD);
    textC(ctx, '12問・3級', 344, 152, '13px sans-serif', focus === 1 ? C_HI : C_DIM);
    textC(ctx, 'BEST ' + (st.quizBest || 0) + (st.quizStage ? '・第' + st.quizStage + '級' : ''), 344, 214, '11px monospace', C_DIM);
    // play count as festival tally marks at the counter centre
    textC(ctx, 'プレイ ' + (st.plays || 0) + ' 回', 226, 214, '11px sans-serif', C_DIM);
    for (i = 0; i < Math.min(st.plays || 0, 10); i++) line(ctx, 206 + i * 5, 196, 206 + i * 5, 204, 1.8, C_MD);
  } else if (kind === 'taiko') {
    stall(ctx);
    lantern(ctx, 34, 62, '祭', false);
    var dots = String((page.data && page.data.dots) || '');
    var n = dots.length, beat = (typeof page._beat === 'number') ? page._beat : -1;
    taikoDrum(ctx, 140, 120, 66, !!page._playing);
    // beat ring: one bead per beat around the face, past filled, now ringed
    for (i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / n;
      var bx = 140 + Math.cos(a) * 84, by = 120 + Math.sin(a) * 84;
      if (i < beat) disc(ctx, bx, by, 5, C_MD);
      else if (i === beat && page._playing) { disc(ctx, bx, by, 5, C_HI); ring(ctx, bx, by, 10, 2, C_HI); }
      else ring(ctx, bx, by, 5, 1.6, C_DIM);
    }
    // current action written on the face, with its head-direction arrow
    var big = String((page.data && page.data.big) || '');
    var word = big.indexOf('ドン') >= 0 ? 'ドン' : (big.indexOf('カッ') >= 0 ? 'カッ' : '');
    if (word) {
      textC(ctx, word, 140, 132, 'bold 38px sans-serif', C_HI);
      if (big.indexOf('左') >= 0) poly(ctx, [[176, 92], [140, 92], [152, 82], [140, 92], [152, 102]], 3, C_HI);
      else if (big.indexOf('右') >= 0) poly(ctx, [[104, 92], [140, 92], [128, 82], [140, 92], [128, 102]], 3, C_HI);
      else poly(ctx, [[122, 84], [140, 98], [158, 84]], 3.4, C_HI);
      textC(ctx, big, 140, 158, '12px sans-serif', C_DIM);
    } else {
      textC(ctx, '太', 140, 124, 'bold 34px sans-serif', C_MD);
      textC(ctx, big, 140, 152, '13px sans-serif', C_DIM);
    }
    // right side: song board, score and combo tally
    var songParts = String((page.data && page.data.song) || '').split(' ・ ');
    rr(ctx, 252, 44, 184, 64, 8); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
    textC(ctx, songParts[0] || '', 344, 72, 'bold 19px sans-serif', C_HI);
    textC(ctx, songParts.slice(1).join(' ・ '), 344, 94, '12px monospace', C_DIM);
    textC(ctx, 'SCORE ' + (page._score || 0), 344, 140, 'bold 22px monospace', C_HI);
    textC(ctx, 'COMBO ' + (page._combo || 0), 344, 166, 'bold 16px monospace', C_MD);
    for (i = 0; i < Math.min(page._combo || 0, 12); i++) disc(ctx, 282 + i * 12, 184, 4, C_MD);
    textC(ctx, page._sensorOk ? '頭センサー使用中' : 'センサーなし', 344, 208, '12px sans-serif', page._sensorOk ? C_DIM : C_HI);
  } else {
    // quiz: a wooden plaque for the question, two hanging answer tags,
    // and the grade band with twelve progress beads across the top
    stall(ctx);
    var done = !!page._done, idx = page._idx || 0;
    var stage = Math.min(3, Math.floor(idx / 4) + 1);
    // grade band: three segments, filled up to the current grade
    for (i = 0; i < 3; i++) {
      var gx = 128 + i * 68;
      fillPoly(ctx, [[gx, 22], [gx + 60, 22], [gx + 54, 40], [gx + 6, 40]], i < stage ? C_FILL2 : C_FILL);
      poly(ctx, [[gx, 22], [gx + 60, 22], [gx + 54, 40], [gx + 6, 40]], i + 1 === stage ? 2.6 : 1.6, i < stage ? C_MD : C_DIM, true);
      textC(ctx, '第' + (i + 1) + '級', gx + 30, 36, (i + 1 === stage ? 'bold ' : '') + '12px sans-serif', i + 1 === stage ? C_HI : C_DIM);
    }
    textC(ctx, 'SCORE ' + (page._score || 0), 392, 36, 'bold 13px monospace', C_HI);
    textC(ctx, (Math.min(idx + 1, 12)) + ' / 12', 60, 36, 'bold 13px monospace', C_MD);
    // ema plaque carrying the question
    fillPoly(ctx, [[96, 78], [96, 58], [226, 44], [356, 58], [356, 78], [344, 94], [108, 94]], C_FILL);
    poly(ctx, [[96, 78], [96, 58], [226, 44], [356, 58], [356, 78], [344, 94], [108, 94]], 2.4, C_MD, true);
    ring(ctx, 226, 54, 4, 1.8, C_MD);
    textC(ctx, String((page.data && page.data.question) || ''), 226, 84, 'bold 21px sans-serif', C_HI);
    // twelve progress beads on a string under the plaque
    line(ctx, 76, 104, 376, 104, 1.2, 'rgba(64,255,94,0.4)');
    for (i = 0; i < 12; i++) {
      var px = 76 + i * (300 / 11);
      if (i < idx) disc(ctx, px, 104, 4.4, C_MD);
      else if (i === idx && !done) { disc(ctx, px, 104, 4.4, C_HI); ring(ctx, px, 104, 8, 1.8, C_HI); }
      else ring(ctx, px, 104, 4.4, 1.4, C_DIM);
    }
    // the two answer tags
    var cardA = String((page.data && page.data.cardA) || '').replace(/^A: /, '');
    var cardB = String((page.data && page.data.cardB) || '').replace(/^B: /, '');
    fuda(ctx, 40, 118, 168, 88, focus === 0 && !done, -5);
    fuda(ctx, 244, 118, 168, 88, focus === 1 && !done, 5);
    disc(ctx, 62, 140, 13, focus === 0 && !done ? C_FILL2 : C_FILL);
    ring(ctx, 62, 140, 13, 2, focus === 0 && !done ? C_HI : C_DIM);
    textC(ctx, 'A', 62, 146, 'bold 15px sans-serif', focus === 0 && !done ? C_HI : C_MD);
    disc(ctx, 390, 140, 13, focus === 1 && !done ? C_FILL2 : C_FILL);
    ring(ctx, 390, 140, 13, 2, focus === 1 && !done ? C_HI : C_DIM);
    textC(ctx, 'B', 390, 146, 'bold 15px sans-serif', focus === 1 && !done ? C_HI : C_MD);
    textC(ctx, cardA, 124, 172, 'bold 20px sans-serif', focus === 0 && !done ? C_HI : C_MD);
    textC(ctx, cardB, 328, 172, 'bold 20px sans-serif', focus === 1 && !done ? C_HI : C_MD);
    textC(ctx, done ? 'Enter でもう一度' : '左を向く=A ・ 右を向く=B', 226, 222, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
