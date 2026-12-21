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
  if (key === 'GlobalHook') return false; // host prefix: ignored, never booked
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

// Spring Festival games drawn as the New Year's Eve round table (v1.1.0):
// top view of a big round table, its lazy-Susan turntable carries twenty
// dishes and each dish is one game; the chosen dish lifts off the table and
// grows, chopsticks reach for it, played dishes sit filled. Each game page
// enlarges its own dish into that game's scene (door with a Fu diamond,
// riddle lanterns, dumpling tray, lion head and drum, firecracker string,
// couplet scrolls, paper-cut sheet, fish course, red envelopes, new-year
// visit path, lantern, melon plate, door gods, couplet pair, tangyuan
// bowls, dragon lantern, ring toss, window flower, gala stage) with the
// live option / count / step / score woven in. Mechanism, content set,
// storage key, sensor wiring and error codes unchanged from v1.0.0.
var GAMES = ['贴福字方向', '猜灯谜', '包饺子计数', '舞狮节奏', '放鞭炮计时', '写春联选字', '剪纸选样', '年夜饭菜名问答', '压岁钱计算', '拜年顺序', '灯笼颜色', '鞭炮数', '糖瓜计数', '门神选', '对联配对', '元宵口味', '龙灯方向', '庙会套圈计数', '剪窗花步骤', '春晚节目问答'];
var QTOTAL = { g01: 1, g02: 4, g06: 4, g07: 1, g08: 4, g09: 4, g11: 1, g14: 1, g15: 4, g16: 4, g17: 1, g20: 4 };
var TARGET = { g03: 10, g12: 12, g13: 8, g18: 6 };
function clean(s) { return String(s || '').replace(/^[▶·]\s*/, ''); }
function ell(ctx, cx, cy, rx, ry, w, color, fill) {
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var a = i / 40 * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
}
function wrapC(ctx, s, cx, y, size, color, maxCh, lh, bold) {
  s = String(s || ''); var lines = [], i;
  while (s.length > maxCh) { lines.push(s.slice(0, maxCh)); s = s.slice(maxCh); }
  if (s || !lines.length) lines.push(s);
  for (i = 0; i < lines.length; i++) textC(ctx, lines[i], cx, y + i * (lh || size + 5), (bold ? 'bold ' : '') + size + 'px sans-serif', color);
  return lines.length;
}
function playedSet(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  var out = [], i, recs = (st && st.records) || [];
  for (i = 0; i < 20; i++) {
    var hit = !!(st && st.best && st.best[String(i)] !== undefined && st.best[String(i)] !== null);
    for (var j = 0; j < recs.length; j++) if (recs[j].kind === GAMES[i]) hit = true;
    out.push(hit);
  }
  return out;
}
// one dish motif per game, drawn inside its plate; s ~ plate radius
function motif(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // Fu diamond
    poly(ctx, [[x, y - s], [x + s, y], [x, y + s], [x - s, y]], 1.8, c, true);
    textC(ctx, '福', x, y + s * 0.42, 'bold ' + Math.round(s * 1.15) + 'px sans-serif', c);
  } else if (i === 1 || i === 10) { // lantern (riddle / colour)
    ell(ctx, x, y, s * 0.82, s * (i === 1 ? 0.95 : 0.72), 1.8, c, null);
    ell(ctx, x, y, s * 0.38, s * (i === 1 ? 0.95 : 0.72), 1.1, c, null);
    line(ctx, x - s * 0.4, y - s * (i === 1 ? 1.05 : 0.85), x + s * 0.4, y - s * (i === 1 ? 1.05 : 0.85), 2.2, c);
    line(ctx, x, y + s * (i === 1 ? 0.95 : 0.72), x, y + s * 1.3, 1.4, c);
    if (i === 1) textC(ctx, '谜', x, y + s * 0.35, 'bold ' + Math.round(s) + 'px sans-serif', c);
  } else if (i === 2) { // dumpling
    arc(ctx, x, y + s * 0.35, s * 0.95, Math.PI, Math.PI * 2, 2, c);
    line(ctx, x - s * 0.95, y + s * 0.35, x + s * 0.95, y + s * 0.35, 2, c);
    for (k = -2; k <= 2; k++) line(ctx, x + k * s * 0.36, y - s * 0.45, x + k * s * 0.36 + s * 0.14, y + s * 0.3, 1.2, c);
  } else if (i === 3) { // lion head
    ring(ctx, x, y, s * 0.72, 2, c);
    for (k = 0; k < 8; k++) { var a = k / 8 * Math.PI * 2; disc(ctx, x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.95, s * 0.16, c); }
    ring(ctx, x - s * 0.62, y - s * 0.72, s * 0.24, 1.8, c); ring(ctx, x + s * 0.62, y - s * 0.72, s * 0.24, 1.8, c);
    disc(ctx, x, y - s * 0.78, s * 0.17, c);
    arc(ctx, x - s * 0.3, y - s * 0.34, s * 0.2, Math.PI * 1.1, Math.PI * 1.9, 1.8, c);
    arc(ctx, x + s * 0.3, y - s * 0.34, s * 0.2, Math.PI * 1.1, Math.PI * 1.9, 1.8, c);
    disc(ctx, x - s * 0.3, y - s * 0.18, s * 0.13, c); disc(ctx, x + s * 0.3, y - s * 0.18, s * 0.13, c);
    disc(ctx, x, y + s * 0.08, s * 0.14, c);
    arc(ctx, x, y + s * 0.15, s * 0.38, 0.15 * Math.PI, 0.85 * Math.PI, 1.8, c);
  } else if (i === 4 || i === 11) { // firecrackers (timing / counting)
    line(ctx, x, y - s * 1.25, x, y + s * 1.1, 1.4, c);
    for (k = 0; k < (i === 4 ? 4 : 5); k++) {
      var yy = y - s * 0.85 + k * s * 0.48, dir = k % 2 ? 1 : -1;
      rr(ctx, x + dir * s * 0.12 - s * 0.2, yy - s * 0.2, s * 0.42, s * 0.4, 2);
      ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    }
    if (i === 4) { line(ctx, x, y - s * 1.25, x + s * 0.5, y - s * 1.55, 1.4, c); disc(ctx, x + s * 0.55, y - s * 1.58, s * 0.14, c); }
  } else if (i === 5 || i === 14) { // couplet scrolls
    for (k = -1; k <= 1; k += 2) {
      rr(ctx, x + k * s * 0.55 - s * 0.3, y - s * 1.05, s * 0.6, s * 2.1, 2);
      ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke();
      textC(ctx, k < 0 ? '春' : '福', x + k * s * 0.55, y - s * 0.25, 'bold ' + Math.round(s * 0.85) + 'px sans-serif', c);
      textC(ctx, k < 0 ? '风' : '到', x + k * s * 0.55, y + s * 0.65, 'bold ' + Math.round(s * 0.85) + 'px sans-serif', c);
    }
    if (i === 14) line(ctx, x - s * 0.25, y, x + s * 0.25, y, 1.4, c);
  } else if (i === 6 || i === 18) { // paper-cut flower / window flower
    for (k = 0; k < (i === 6 ? 6 : 8); k++) {
      var a2 = k / (i === 6 ? 6 : 8) * Math.PI * 2;
      ell(ctx, x + Math.cos(a2) * s * 0.55, y + Math.sin(a2) * s * 0.55, s * 0.34, s * 0.2, 1.5, c, null);
    }
    disc(ctx, x, y, s * 0.2, c);
    if (i === 18) poly(ctx, [[x, y - s * 1.2], [x + s * 1.2, y], [x, y + s * 1.2], [x - s * 1.2, y]], 1.4, c, true);
  } else if (i === 7) { // fish course
    poly(ctx, [[x - s * 1.05, y], [x - s * 0.2, y - s * 0.6], [x + s * 0.55, y - s * 0.35], [x + s * 1.05, y - s * 0.8], [x + s * 0.9, y], [x + s * 1.05, y + s * 0.8], [x + s * 0.55, y + s * 0.35], [x - s * 0.2, y + s * 0.6]], 1.9, c, true);
    disc(ctx, x - s * 0.65, y - s * 0.12, s * 0.13, c);
    arc(ctx, x - s * 0.35, y, s * 0.35, -1.1, 1.1, 1.4, c);
  } else if (i === 8) { // red envelope
    rr(ctx, x - s * 0.62, y - s * 1.05, s * 1.24, s * 2.1, 3);
    ctx.strokeStyle = c; ctx.lineWidth = 1.9; ctx.stroke();
    poly(ctx, [[x - s * 0.62, y - s * 1.05], [x, y - s * 0.35], [x + s * 0.62, y - s * 1.05]], 1.4, c);
    textC(ctx, '福', x, y + s * 0.55, 'bold ' + Math.round(s * 1.05) + 'px sans-serif', c);
  } else if (i === 9) { // new-year visit: teacup offered
    poly(ctx, [[x - s * 0.8, y - s * 0.5], [x + s * 0.8, y - s * 0.5], [x + s * 0.55, y + s * 0.55], [x - s * 0.55, y + s * 0.55]], 1.9, c, true);
    line(ctx, x - s * 0.8, y + s * 0.85, x + s * 0.8, y + s * 0.85, 1.8, c);
    steam(ctx, x - s * 0.3, y - s * 0.65, s * 0.7, c, 1.4); steam(ctx, x + s * 0.3, y - s * 0.65, s * 0.7, c, 1.4);
  } else if (i === 12) { // tang-gua melon
    ell(ctx, x, y, s * 0.72, s * 0.95, 1.9, c, null);
    ell(ctx, x, y, s * 0.34, s * 0.95, 1.1, c, null);
    line(ctx, x, y - s * 0.95, x + s * 0.25, y - s * 1.3, 1.8, c);
  } else if (i === 13) { // door god pair
    for (k = -1; k <= 1; k += 2) {
      rr(ctx, x + k * s * 0.52 - s * 0.4, y - s * 1.05, s * 0.8, s * 2.1, 3);
      ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke();
      ring(ctx, x + k * s * 0.52, y - s * 0.45, s * 0.3, 1.7, c);
      poly(ctx, [[x + k * s * 0.52 - s * 0.28, y + s * 0.85], [x + k * s * 0.52, y - s * 0.05], [x + k * s * 0.52 + s * 0.28, y + s * 0.85]], 1.5, c);
    }
  } else if (i === 15) { // tangyuan bowl
    arc(ctx, x, y - s * 0.15, s * 0.95, 0.05 * Math.PI, 0.95 * Math.PI, 2, c);
    line(ctx, x - s * 0.95, y - s * 0.15, x + s * 0.95, y - s * 0.15, 1.6, c);
    ring(ctx, x - s * 0.42, y - s * 0.42, s * 0.3, 1.7, c);
    ring(ctx, x + s * 0.35, y - s * 0.48, s * 0.34, 1.7, c);
    line(ctx, x - s * 0.4, y + s * 0.85, x + s * 0.4, y + s * 0.85, 1.8, c);
  } else if (i === 16) { // dragon lantern head
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s * 1.1, y + s * 0.7);
    ctx.bezierCurveTo(x - s * 0.2, y - s * 0.9, x + s * 0.3, y + s * 0.8, x + s * 0.75, y - s * 0.35); ctx.stroke();
    ring(ctx, x + s * 0.85, y - s * 0.5, s * 0.42, 2, c);
    disc(ctx, x + s * 0.95, y - s * 0.62, s * 0.11, c);
    poly(ctx, [[x + s * 0.6, y - s * 0.85], [x + s * 0.45, y - s * 1.3], [x + s * 0.85, y - s * 0.95]], 1.5, c);
    line(ctx, x + s * 1.2, y - s * 0.35, x + s * 1.45, y - s * 0.2, 1.5, c);
  } else if (i === 17) { // ring toss
    ring(ctx, x - s * 0.35, y - s * 0.4, s * 0.55, 2, c);
    ring(ctx, x + s * 0.45, y + s * 0.35, s * 0.5, 2, c);
    poly(ctx, [[x + s * 0.3, y + s * 1.0], [x + s * 0.45, y - s * 0.1], [x + s * 0.62, y + s * 1.0]], 1.7, c, true);
  } else { // g20 gala stage / TV
    rr(ctx, x - s * 1.05, y - s * 0.75, s * 2.1, s * 1.5, 4);
    ctx.strokeStyle = c; ctx.lineWidth = 1.9; ctx.stroke();
    line(ctx, x - s * 0.5, y - s * 0.75, x - s * 0.95, y - s * 1.35, 1.5, c);
    line(ctx, x + s * 0.5, y - s * 0.75, x + s * 0.95, y - s * 1.35, 1.5, c);
    poly(ctx, [[x - s * 0.35, y - s * 0.4], [x + s * 0.5, y], [x - s * 0.35, y + s * 0.4]], 1.8, c, true);
    line(ctx, x - s * 0.5, y + s * 1.0, x + s * 0.5, y + s * 1.0, 1.8, c);
  }
}
function plate(ctx, i, x, y, r, state) {
  // state 0 plain, 1 played (filled), 2 chosen (lifted, bright)
  if (state === 2) ell(ctx, x + 4, y + 7, r, r * 0.82, 0, null, 'rgba(64,255,94,0.16)');
  ell(ctx, x, y, r, r * 0.84, state === 2 ? 2.6 : 1.6, state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM),
    state === 2 ? C_FILL2 : (state === 1 ? 'rgba(64,255,94,0.22)' : C_FILL));
  ell(ctx, x, y, r * 0.78, r * 0.64, 1, state === 2 ? 'rgba(125,255,158,0.6)' : C_FAINT, null);
  motif(ctx, i, x, y, r * 0.42, state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM));
}
function tableBase(ctx, cx, cy, rx, ry) {
  ell(ctx, cx, cy + 6, rx, ry, 0, null, 'rgba(64,255,94,0.07)');
  ell(ctx, cx, cy, rx, ry, 2.4, 'rgba(64,255,94,0.65)', C_FILL);
  ell(ctx, cx, cy, rx * 0.93, ry * 0.9, 1.2, C_FAINT, null);
  ell(ctx, cx, cy, rx * 0.66, ry * 0.62, 1.8, 'rgba(64,255,94,0.5)', 'rgba(64,255,94,0.05)'); // turntable
  ell(ctx, cx, cy, rx * 0.6, ry * 0.55, 1, C_FAINT, null);
}
function drawIndex(ctx, page) {
  var idx = page._idx || 0, played = playedSet(page), i;
  var cx = 226, cy = 116, rx = 196, ry = 92;
  // hanging lanterns in the corners of the room
  motif(ctx, 10, 26, 30, 13, C_DIM); motif(ctx, 10, 426, 30, 13, C_DIM);
  line(ctx, 26, 0, 26, 12, 1.4, C_DIM); line(ctx, 426, 0, 426, 12, 1.4, C_DIM);
  tableBase(ctx, cx, cy, rx, ry);
  // turntable tick pointing at the chosen dish
  var a0 = -Math.PI / 2 + idx / 20 * Math.PI * 2;
  line(ctx, cx + Math.cos(a0) * rx * 0.3, cy + Math.sin(a0) * ry * 0.3,
       cx + Math.cos(a0) * rx * 0.62, cy + Math.sin(a0) * ry * 0.58, 2.4, C_HI);
  // twenty dishes around the turntable; chosen one lifts outward and grows
  for (i = 0; i < 20; i++) {
    if (i === idx) continue;
    var a = -Math.PI / 2 + i / 20 * Math.PI * 2;
    plate(ctx, i, cx + Math.cos(a) * rx * 0.8, cy + Math.sin(a) * ry * 0.78, 16, played[i] ? 1 : 0);
  }
  var px = cx + Math.cos(a0) * rx * 0.86, py = cy + Math.sin(a0) * ry * 0.84 - 6;
  plate(ctx, idx, px, py, 25, 2);
  // chopsticks reaching from the near edge to the chosen dish
  line(ctx, 196, 226, px - 6, py + 10, 2.2, C_HI);
  line(ctx, 214, 226, px + 4, py + 14, 2.2, C_MD);
  // centre of the table: chosen game name, best and record count
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best && st.best[String(idx)]) ? st.best[String(idx)] : '暂无';
  var nPlayed = 0; for (i = 0; i < 20; i++) if (played[i]) nPlayed++;
  textC(ctx, GAMES[idx], cx, cy - 8, 'bold 21px sans-serif', C_HI);
  textC(ctx, '最佳 ' + best + ' · 已上桌 ' + nPlayed + '/20 道', cx, cy + 16, '12px sans-serif', C_MD);
  textC(ctx, '记录 ' + ((st && st.records) ? st.records.length : 0) + ' 条', cx, cy + 34, '11px sans-serif', C_DIM);
  steam(ctx, cx - 58, cy - 26, 26, 'rgba(125,255,158,0.5)', 1.6);
  steam(ctx, cx + 58, cy - 26, 26, 'rgba(125,255,158,0.5)', 1.6);
}
function miniTable(ctx, page, gi) {
  // small round table top-left, this game's dish lit on it: table completeness
  var played = playedSet(page), i, cx = 52, cy = 52;
  tableBase(ctx, cx, cy, 46, 40);
  for (i = 0; i < 20; i++) {
    var a = -Math.PI / 2 + i / 20 * Math.PI * 2;
    var x = cx + Math.cos(a) * 36, y = cy + Math.sin(a) * 31;
    if (i === gi) { disc(ctx, x, y, 5.5, C_HI); ring(ctx, x, y, 8.5, 1.4, C_HI); }
    else disc(ctx, x, y, 3.4, played[i] ? C_MD : 'rgba(64,255,94,0.3)');
  }
  var n = 0; for (i = 0; i < 20; i++) if (played[i]) n++;
  textC(ctx, '上桌 ' + n + '/20', cx, cy + 56, '10px sans-serif', C_DIM);
}
function pips(ctx, x, y, total, doneN, score) {
  for (var i = 0; i < total; i++) {
    var px = x + i * 20;
    if (i < doneN) disc(ctx, px, y, 6, C_MD); else ring(ctx, px, y, 6, 1.5, C_DIM);
    if (i < score) disc(ctx, px, y, 2.6, '#000000');
  }
}
function optsOf(page) {
  var out = [];
  for (var i = 0; i < 4; i++) out.push(clean(page.data['r' + i]));
  return out;
}
// four answer carriers in an arc; each game dresses them differently
function optionArc(ctx, page, kind) {
  var opts = optsOf(page), sel = page._opt || 0, i;
  var pos = [[86, 164], [176, 180], [276, 180], [366, 164]];
  for (i = 0; i < 4; i++) {
    var x = pos[i][0], y = pos[i][1] - (i === sel ? 12 : 0), hot = i === sel;
    var c = hot ? C_HI : C_DIM;
    if (kind === 'g02' || kind === 'g11') { // hanging lanterns
      line(ctx, x, 108, x, y - 26, 1.3, c);
      ell(ctx, x, y, hot ? 27 : 22, hot ? 23 : 19, hot ? 2.4 : 1.6, c, hot ? C_FILL2 : C_FILL);
      ell(ctx, x, y, (hot ? 27 : 22) * 0.45, hot ? 23 : 19, 1, c, null);
      line(ctx, x, y + (hot ? 23 : 19), x, y + (hot ? 36 : 30), 1.4, c);
    } else if (kind === 'g06' || kind === 'g15') { // couplet scroll strips
      rr(ctx, x - (hot ? 30 : 25), y - 34, hot ? 60 : 50, 62, 3);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
      disc(ctx, x, y - 40, 3.4, c);
    } else if (kind === 'g07') { // paper-cut sheets on the window
      poly(ctx, [[x, y - 34], [x + 30, y], [x, y + 30], [x - 30, y]], hot ? 2.4 : 1.6, c, true);
      motif(ctx, 6, x, y - 2, hot ? 13 : 10, c);
    } else if (kind === 'g08') { // dishes on the table edge
      plate(ctx, 7, x, y - 4, hot ? 30 : 24, hot ? 2 : 0);
    } else if (kind === 'g09') { // fanned red envelopes
      ctx.save(); ctx.translate(x, y); ctx.rotate((i - 1.5) * 0.16);
      rr(ctx, -(hot ? 24 : 20), -(hot ? 36 : 30), hot ? 48 : 40, hot ? 66 : 56, 3);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
      textC(ctx, '福', 0, 8, 'bold 20px sans-serif', c);
      ctx.restore();
    } else if (kind === 'g14') { // door panels with a god each
      rr(ctx, x - 27, y - 40, 54, 72, 3);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
      ring(ctx, x, y - 20, 10, 1.8, c);
      poly(ctx, [[x - 12, y + 24], [x, y - 6], [x + 12, y + 24]], 1.7, c);
      line(ctx, x - 16, y - 30, x + 16, y - 30, 1.4, c);
    } else if (kind === 'g16') { // tangyuan bowls
      arc(ctx, x, y - 8, hot ? 32 : 26, 0.05 * Math.PI, 0.95 * Math.PI, hot ? 2.6 : 1.8, c);
      line(ctx, x - (hot ? 32 : 26), y - 8, x + (hot ? 32 : 26), y - 8, 1.6, c);
      ring(ctx, x - 11, y - 16, 9, 1.7, c); ring(ctx, x + 10, y - 18, 10, 1.7, c);
      steam(ctx, x, y - 30, 16, c, 1.4);
    } else { // g20 gala screens
      rr(ctx, x - 34, y - 30, 68, 48, 5);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
      line(ctx, x - 14, y - 30, x - 26, y - 46, 1.4, c);
      line(ctx, x + 14, y - 30, x + 26, y - 46, 1.4, c);
    }
    var label = opts[i];
    var size = label.length > 6 ? 11 : (label.length > 4 ? 12 : 14);
    if (kind === 'g06' || kind === 'g15') wrapC(ctx, label, x, y - 8, size, hot ? C_HI : C_MD, 3, size + 4, hot);
    else textC(ctx, label, x, y + 42, (hot ? 'bold ' : '') + size + 'px sans-serif', hot ? C_HI : C_MD);
    if (hot) fillPoly(ctx, [[x - 7, y - 52], [x + 7, y - 52], [x, y - 43]], C_HI);
  }
}
function quizHead(ctx, page, kind, gi) {
  miniTable(ctx, page, gi);
  var total = QTOTAL[kind] || 1;
  if (page._done) {
    textC(ctx, '完成 ' + (page._score || 0) + '/' + total, 276, 52, 'bold 30px sans-serif', C_HI);
    textC(ctx, '已记入记录 · 最佳纪录已保存', 276, 78, '13px sans-serif', C_MD);
    motif(ctx, gi, 276, 128, 30, C_HI);
    pips(ctx, 276 - (total - 1) * 10, 196, total, total, page._score || 0);
    return true;
  }
  wrapC(ctx, clean(page.data.big), 282, 40, 17, C_HI, 16, 22, true);
  pips(ctx, 282 - (total - 1) * 10, 96, total, page._qi || 0, page._score || 0);
  if (page.data.detail) wrapC(ctx, page.data.detail, 282, 118, 11, C_DIM, 30, 15, false);
  return false;
}
function drawQuiz(ctx, page, kind, gi) {
  if (quizHead(ctx, page, kind, gi)) return;
  // scene dressing behind the carriers
  if (kind === 'g02') { line(ctx, 30, 108, 440, 108, 1.6, C_DIM); }
  if (kind === 'g11') { motif(ctx, 10, 226, 126, 13, C_MD); }
  if (kind === 'g08') { ell(ctx, 226, 204, 210, 22, 1.6, 'rgba(64,255,94,0.4)', C_FILL); }
  if (kind === 'g20') { // stage curtains
    poly(ctx, [[8, 96], [58, 96], [34, 190], [8, 226]], 1.6, C_DIM, true);
    poly(ctx, [[444, 96], [394, 96], [418, 190], [444, 226]], 1.6, C_DIM, true);
    for (var i = 0; i < 7; i++) disc(ctx, 70 + i * 52, 104, 3, i % 2 ? C_MD : C_DIM);
  }
  if (kind === 'g07') { rr(ctx, 40, 116, 372, 104, 4); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, 226, 116, 226, 220, 1.2, C_FAINT); line(ctx, 40, 168, 412, 168, 1.2, C_FAINT); }
  optionArc(ctx, page, kind);
}
function drawDirection(ctx, page, kind, gi) {
  miniTable(ctx, page, gi);
  var opts = optsOf(page), sel = page._opt || 0;
  wrapC(ctx, clean(page.data.big), 282, 36, 17, C_HI, 16, 22, true);
  if (kind === 'g01') {
    // door with the Fu diamond in the chosen orientation
    rr(ctx, 182, 60, 138, 134, 4); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, 251, 60, 251, 194, 1.6, C_DIM);
    disc(ctx, 238, 136, 4, C_MD); disc(ctx, 264, 136, 4, C_MD);
    var cx = 251, cy = 120, s = 40, rot = [0, Math.PI, 0.5, Math.PI / 2][sel] || 0;
    var pts = [];
    for (var i = 0; i < 4; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 2 + rot;
      pts.push([cx + Math.cos(a) * s, cy + Math.sin(a) * s]);
    }
    fillPoly(ctx, pts, page._done ? 'rgba(125,255,158,0.4)' : C_FILL2);
    poly(ctx, pts, 2.4, C_HI, true);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    textC(ctx, '福', 0, 15, 'bold 40px sans-serif', C_HI); ctx.restore();
    motif(ctx, 10, 140, 96, 16, C_DIM); motif(ctx, 10, 362, 96, 16, C_DIM);
  } else {
    // dragon lantern body, head swung to the chosen compass point
    var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]], d = dirs[sel] || dirs[0];
    ctx.strokeStyle = C_MD; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(150, 196);
    ctx.bezierCurveTo(200, 120, 280, 210, 320, 140); ctx.stroke();
    for (var k = 0; k < 6; k++) disc(ctx, 168 + k * 30, 178 - Math.sin(k / 5 * Math.PI) * 34, 7, 'rgba(64,255,94,0.35)');
    var hx = 336 + d[0] * 34, hy = 128 + d[1] * 34;
    line(ctx, 320, 140, hx, hy, 4, C_MD);
    ring(ctx, hx, hy, 24, 2.6, C_HI);
    disc(ctx, hx + d[0] * 8 - d[1] * 8, hy + d[1] * 8 + d[0] * 8, 3.4, C_HI);
    poly(ctx, [[hx - d[1] * 14, hy + d[0] * 14], [hx - d[0] * 22 - d[1] * 20, hy - d[1] * 22 + d[0] * 20], [hx + d[1] * 6, hy - d[0] * 6]], 2, C_HI);
    line(ctx, hx + d[0] * 22, hy + d[1] * 22, hx + d[0] * 40, hy + d[1] * 40, 2, C_HI);
    textC(ctx, '东', 428, 140, '13px sans-serif', sel === 0 ? C_HI : C_DIM);
    textC(ctx, '南', 336, 196, '13px sans-serif', sel === 1 ? C_HI : C_DIM);
    textC(ctx, '西', 128, 140, '13px sans-serif', sel === 2 ? C_HI : C_DIM);
    textC(ctx, '北', 336, 82, '13px sans-serif', sel === 3 ? C_HI : C_DIM);
  }
  if (page._done) textC(ctx, '方向选对了 · 已记入记录', 282, 218, 'bold 14px sans-serif', C_HI);
  else {
    for (var j = 0; j < 4; j++) {
      var x = 150 + j * 88;
      if (j === sel) { rr(ctx, x - 36, 200, 72, 23, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke(); }
      textC(ctx, opts[j], x, 216, (j === sel ? 'bold 14px' : '13px') + ' sans-serif', j === sel ? C_HI : C_DIM);
    }
  }
}
function drawCount(ctx, page, kind, gi) {
  miniTable(ctx, page, gi);
  var target = TARGET[kind], cnt = page._cnt || 0, i;
  textC(ctx, page._done ? '数满了！' : ('已数 ' + cnt + ' / ' + target), 282, 44, 'bold 26px sans-serif', C_HI);
  textC(ctx, page._done ? '已记入记录' : ('还差 ' + (target - cnt)), 282, 68, '13px sans-serif', C_MD);
  if (kind === 'g03') { // dumpling tray, rows fill up
    ell(ctx, 282, 150, 150, 62, 2.2, 'rgba(64,255,94,0.6)', C_FILL);
    ell(ctx, 282, 150, 136, 52, 1.2, C_FAINT, null);
    for (i = 0; i < target; i++) {
      var x = 190 + (i % 5) * 46, y = 130 + Math.floor(i / 5) * 44;
      motif(ctx, 2, x, y, 15, i < cnt ? C_HI : 'rgba(64,255,94,0.28)');
    }
  } else if (kind === 'g12') { // firecracker string burning down
    line(ctx, 282, 76, 282, 216, 1.6, C_DIM);
    for (i = 0; i < target; i++) {
      var yy = 86 + i * 11, dir = i % 2 ? 1 : -1, lit = i < cnt;
      rr(ctx, 282 + dir * 8 - 13, yy - 6, 26, 12, 2);
      ctx.fillStyle = lit ? 'rgba(125,255,158,0.45)' : C_FILL; ctx.fill();
      ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
      if (lit) { line(ctx, 282 + dir * 30, yy - 8, 282 + dir * 40, yy - 14, 1.6, C_HI); line(ctx, 282 + dir * 30, yy + 6, 282 + dir * 42, yy + 10, 1.6, C_HI); }
    }
    motif(ctx, 10, 150, 130, 18, C_DIM); motif(ctx, 10, 414, 130, 18, C_DIM);
  } else if (kind === 'g13') { // tang-gua plate
    ell(ctx, 282, 152, 140, 58, 2.2, 'rgba(64,255,94,0.6)', C_FILL);
    for (i = 0; i < target; i++) {
      var x2 = 196 + (i % 4) * 58, y2 = 130 + Math.floor(i / 4) * 44;
      motif(ctx, 12, x2, y2, 15, i < cnt ? C_HI : 'rgba(64,255,94,0.28)');
    }
  } else { // g18 ring toss: pegs, rings land one by one
    line(ctx, 140, 208, 424, 208, 2.2, C_DIM);
    for (i = 0; i < target; i++) {
      var x3 = 168 + i * 46;
      poly(ctx, [[x3 - 13, 208], [x3, 158], [x3 + 13, 208]], 1.8, i < cnt ? C_MD : C_DIM, true);
      textC(ctx, '福', x3, 198, '11px sans-serif', C_DIM);
      if (i < cnt) ell(ctx, x3, 178, 19, 8, 2.6, C_HI, null);
      else ell(ctx, x3, 132, 17, 7, 1.4, 'rgba(64,255,94,0.3)', null);
    }
    arc(ctx, 140, 150, 46, -1.2, 0.6, 1.4, 'rgba(125,255,158,0.4)');
  }
}
function drawLion(ctx, page) {
  miniTable(ctx, page, 3);
  var cnt = page._cnt || 0, i;
  textC(ctx, page._done ? '敲满 6 拍！' : ('已敲 ' + cnt + ' / 6 拍'), 282, 40, 'bold 24px sans-serif', C_HI);
  // lion head left, drum right; beats are studs on the drum rim
  motif(ctx, 3, 196, 128, 52, C_HI);
  arc(ctx, 196, 140, 30, 0.1 * Math.PI, 0.9 * Math.PI, 3, C_MD);
  poly(ctx, [[160, 178], [232, 178], [248, 220], [144, 220]], 2, C_DIM, true);
  for (i = 0; i < 5; i++) arc(ctx, 162 + i * 17, 196, 10, 0, Math.PI, 1.6, C_DIM);
  ring(ctx, 368, 140, 52, 2.6, C_MD);
  ring(ctx, 368, 140, 40, 1.4, C_FAINT);
  for (i = 0; i < 6; i++) {
    var a = -Math.PI / 2 + i / 6 * Math.PI * 2;
    var x = 368 + Math.cos(a) * 46, y = 140 + Math.sin(a) * 46;
    if (i < cnt) disc(ctx, x, y, 7, C_HI); else ring(ctx, x, y, 6, 1.8, C_DIM);
  }
  textC(ctx, '咚', 368, 150, 'bold 26px sans-serif', cnt ? C_HI : C_DIM);
  line(ctx, 404, 84, 376, 124, 3, C_MD); disc(ctx, 406, 82, 5, C_MD);
  line(ctx, 332, 84, 360, 124, 3, C_DIM); disc(ctx, 330, 82, 5, C_DIM);
  if (page._done) textC(ctx, '已记入记录', 282, 222, '13px sans-serif', C_MD);
}
function drawTimer(ctx, page) {
  miniTable(ctx, page, 4);
  var started = !!page._started, done = !!page._done;
  textC(ctx, done ? ('用时 ' + page._elapsed + ' 秒') : (started ? '计时中…' : '未开始'), 282, 44, 'bold 28px sans-serif', C_HI);
  // long firecracker string; fuse spark travels while timing
  line(ctx, 180, 76, 180, 216, 1.6, C_DIM);
  for (var i = 0; i < 9; i++) {
    var y = 88 + i * 15, dir = i % 2 ? 1 : -1;
    rr(ctx, 180 + dir * 10 - 16, y - 7, 32, 14, 2);
    ctx.fillStyle = (done || started) ? 'rgba(64,255,94,0.3)' : C_FILL; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.7; ctx.stroke();
  }
  if (started && !done) {
    disc(ctx, 180, 70, 6, C_HI);
    for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; line(ctx, 180 + Math.cos(a) * 9, 70 + Math.sin(a) * 9, 180 + Math.cos(a) * 17, 70 + Math.sin(a) * 17, 1.8, C_HI); }
  }
  // stopwatch dial
  ring(ctx, 340, 142, 56, 2.6, C_MD);
  ring(ctx, 340, 142, 46, 1.2, C_FAINT);
  for (var t = 0; t < 12; t++) {
    var ta = t / 12 * Math.PI * 2;
    line(ctx, 340 + Math.cos(ta) * 48, 142 + Math.sin(ta) * 48, 340 + Math.cos(ta) * 54, 142 + Math.sin(ta) * 54, 2, C_DIM);
  }
  var frac = done ? Math.min(1, (page._elapsed || 0) / 60) : (started ? 0.25 : 0);
  var ha = -Math.PI / 2 + frac * Math.PI * 2;
  line(ctx, 340, 142, 340 + Math.cos(ha) * 42, 142 + Math.sin(ha) * 42, 3, C_HI);
  disc(ctx, 340, 142, 4, C_HI);
  rr(ctx, 326, 72, 28, 12, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  textC(ctx, done ? '已记入记录' : (started ? '再点头停表' : '点头开始计时'), 282, 222, '13px sans-serif', C_MD);
}
function drawSteps(ctx, page, kind, gi) {
  miniTable(ctx, page, gi);
  var steps = kind === 'g10' ? ['向长辈问好', '说吉祥话', '鞠躬行礼', '接压岁钱', '道谢告辞']
                             : ['折纸对齐', '画样描线', '沿线剪开', '展开检查', '贴窗完成'];
  var idx = Math.min(page._idx || 0, 4), i;
  textC(ctx, page._done ? '走完了！' : steps[idx], 282, 40, 'bold 24px sans-serif', C_HI);
  textC(ctx, page._done ? '已记入记录' : ('第 ' + (idx + 1) + ' 步 / 共 5 步'), 282, 64, '13px sans-serif', C_MD);
  if (kind === 'g10') {
    // path of footprints to the elder's door; done steps leave prints
    rr(ctx, 372, 84, 62, 128, 4); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, [[372, 84], [403, 58], [434, 84]], 2.2, C_MD);
    person(ctx, 403, 176, 22, C_HI);
    motif(ctx, 0, 403, 104, 13, C_MD);
    for (i = 0; i < 5; i++) {
      var x = 140 + i * 48, y = 196 - i * 14, hot = i === idx && !page._done;
      ell(ctx, x, y, hot ? 17 : 13, hot ? 11 : 8, hot ? 2.4 : 1.6, hot ? C_HI : (i < idx || page._done ? C_MD : C_DIM),
        (i < idx || page._done) ? 'rgba(64,255,94,0.35)' : C_FILL);
      textC(ctx, String(i + 1), x, y + 4, 'bold 11px sans-serif', hot ? C_HI : C_DIM);
      if (i < 4) arc(ctx, x + 26, y - 16, 26, 0.15 * Math.PI, 0.85 * Math.PI, 1.3, C_FAINT);
    }
    person(ctx, 122 + idx * 48, 182 - idx * 14, 13, C_HI);
  } else {
    // paper sheet transforming through the five stages
    for (i = 0; i < 5; i++) {
      var x2 = 152 + i * 66, y2 = 140, hot2 = i === idx && !page._done;
      var c = hot2 ? C_HI : (i < idx || page._done ? C_MD : C_DIM);
      var s = hot2 ? 30 : 24;
      if (i === 0) { poly(ctx, [[x2 - s, y2 - s], [x2, y2 - s], [x2, y2 + s], [x2 - s, y2 + s]], 2, c, true);
        line(ctx, x2, y2 - s, x2, y2 + s, 1.4, c); }
      else if (i === 1) { poly(ctx, [[x2 - s, y2 - s], [x2, y2 - s], [x2, y2 + s], [x2 - s, y2 + s]], 2, c, true);
        arc(ctx, x2 - s * 0.4, y2, s * 0.55, -1.2, 1.2, 1.6, c); }
      else if (i === 2) { poly(ctx, [[x2 - s, y2 - s], [x2, y2 - s], [x2, y2 + s], [x2 - s, y2 + s]], 2, c, true);
        line(ctx, x2 - s * 0.8, y2 + s * 0.8, x2 - s * 0.1, y2 - s * 0.7, 1.8, c);
        ring(ctx, x2 - s * 0.85, y2 + s * 0.95, 6, 1.8, c); ring(ctx, x2 - s * 0.45, y2 + s * 1.05, 6, 1.8, c); }
      else if (i === 3) { motif(ctx, 18, x2, y2, s * 0.62, c); }
      else { rr(ctx, x2 - s, y2 - s, s * 2, s * 2, 3); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
        line(ctx, x2, y2 - s, x2, y2 + s, 1.2, c); line(ctx, x2 - s, y2, x2 + s, y2, 1.2, c);
        motif(ctx, 18, x2, y2, s * 0.5, c); }
      textC(ctx, steps[i], x2, y2 + 52, (hot2 ? 'bold 12px' : '11px') + ' sans-serif', hot2 ? C_HI : C_DIM);
      if (i < 4) line(ctx, x2 + s + 4, y2, x2 + 66 - s - 4, y2, 1.6, C_FAINT);
    }
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') drawIndex(ctx, page);
  else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    if (kind === 'g01' || kind === 'g17') drawDirection(ctx, page, kind, gi);
    else if (TARGET[kind]) drawCount(ctx, page, kind, gi);
    else if (kind === 'g04') drawLion(ctx, page);
    else if (kind === 'g05') drawTimer(ctx, page);
    else if (kind === 'g10' || kind === 'g19') drawSteps(ctx, page, kind, gi);
    else drawQuiz(ctx, page, kind, gi);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
