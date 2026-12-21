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

// First sentence drawn as stepping stones across a river (v1.1.0): the six
// scenes wait on the far bank as six small places (restaurant, name badge,
// phone booth, road sign, interview desk, apology bow), and the chosen
// first sentence is a line of stones over rippling water, one word per
// stone. The stone you stand on rises and its word is written large; stones
// already crossed keep their ripple rings. The record page is the trail of
// footprints left on the near bank. Mechanism, content set, storage key
// and error codes unchanged from v1.0.0.
var SCENES = [
  { name: '点餐', words: ['您好，', '我要', '一碗', '牛肉面，', '谢谢。'] },
  { name: '自我介绍', words: ['您好，', '我叫', '小林，', '很高兴', '认识您。'] },
  { name: '打电话', words: ['您好，', '我是', '小林，', '想问', '一件事。'] },
  { name: '问路', words: ['请问，', '地铁站', '怎么走？', '谢谢您。'] },
  { name: '面试开场', words: ['您好，', '我是', '今天的', '应聘者，', '请多指教。'] },
  { name: '道歉', words: ['对不起，', '是我', '来晚了，', '请原谅。'] }
];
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
function river(ctx, topY, botY) {
  var i;
  // water body
  ctx.fillStyle = 'rgba(64,255,94,0.06)'; ctx.fillRect(0, topY, 452, botY - topY);
  // far bank and near bank edges with grass tufts
  line(ctx, 0, topY, 452, topY, 2.2, 'rgba(64,255,94,0.6)');
  line(ctx, 0, botY, 452, botY, 2.2, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 14; i++) {
    var x = 14 + i * 33;
    poly(ctx, [[x, topY], [x + 4, topY - 9], [x + 8, topY]], 1.3, 'rgba(64,255,94,0.45)');
    poly(ctx, [[x + 12, botY + 8], [x + 16, botY - 1], [x + 20, botY + 8]], 1.3, 'rgba(64,255,94,0.4)');
  }
  // current: staggered ripple strokes flowing right
  for (i = 0; i < 4; i++) {
    var y = topY + 16 + i * ((botY - topY - 28) / 3);
    wave(ctx, y, (i % 2) * 46 - 20, 452, i % 2 ? 'rgba(64,255,94,0.22)' : 'rgba(64,255,94,0.34)', 1.5, 3.5);
  }
}
function stone(ctx, x, y, rx, ry, state) {
  // state: 0 ahead (dim), 1 crossed (ripple rings), 2 standing on it (risen)
  if (state === 1) {
    ell(ctx, x, y + 3, rx + 9, ry + 6, 1.3, 'rgba(125,255,158,0.5)', null);
    ell(ctx, x, y + 3, rx + 18, ry + 11, 1.1, 'rgba(125,255,158,0.28)', null);
  }
  if (state === 2) ell(ctx, x + 3, y + 9, rx, ry, 0, null, 'rgba(64,255,94,0.16)');
  ell(ctx, x, y, rx, ry, state === 2 ? 2.8 : 1.8,
    state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM),
    state === 2 ? C_FILL2 : (state === 1 ? 'rgba(64,255,94,0.2)' : C_FILL));
  // worn top surface and cracks
  ell(ctx, x, y - ry * 0.18, rx * 0.72, ry * 0.55, 1.1, state === 2 ? 'rgba(125,255,158,0.55)' : C_FAINT, null);
  poly(ctx, [[x - rx * 0.5, y + ry * 0.4], [x - rx * 0.15, y + ry * 0.15], [x + rx * 0.2, y + ry * 0.45]], 1.1, C_FAINT);
}
// the six far-bank places, one vignette per scene; s scales the drawing
function place(ctx, i, x, y, s, c) {
  if (i === 0) { // restaurant: awning over a table with a bowl
    poly(ctx, [[x - 30 * s, y - 26 * s], [x + 30 * s, y - 26 * s], [x + 24 * s, y - 12 * s], [x - 24 * s, y - 12 * s]], 2, c, true);
    for (var k = -2; k <= 2; k++) line(ctx, x + k * 11 * s, y - 26 * s, x + k * 9.5 * s, y - 12 * s, 1.2, c);
    line(ctx, x - 26 * s, y - 12 * s, x - 26 * s, y + 26 * s, 2, c);
    line(ctx, x + 26 * s, y - 12 * s, x + 26 * s, y + 26 * s, 2, c);
    line(ctx, x - 20 * s, y + 14 * s, x + 20 * s, y + 14 * s, 2.2, c);
    arc(ctx, x, y + 6 * s, 13 * s, 0.05 * Math.PI, 0.95 * Math.PI, 2, c);
    steam(ctx, x - 5 * s, y - 2 * s, 10 * s, c, 1.4); steam(ctx, x + 5 * s, y - 2 * s, 10 * s, c, 1.4);
  } else if (i === 1) { // self introduction: person with a name badge
    person(ctx, x, y + 28 * s, 26 * s, c);
    rr(ctx, x + 6 * s, y - 2 * s, 22 * s, 15 * s, 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, x + 10 * s, y + 3 * s, x + 24 * s, y + 3 * s, 1.6, c);
    line(ctx, x + 10 * s, y + 8 * s, x + 20 * s, y + 8 * s, 1.6, c);
  } else if (i === 2) { // phone booth
    rr(ctx, x - 20 * s, y - 34 * s, 40 * s, 62 * s, 3);
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, [[x - 24 * s, y - 34 * s], [x, y - 46 * s], [x + 24 * s, y - 34 * s]], 2, c);
    rr(ctx, x - 13 * s, y - 26 * s, 26 * s, 30 * s, 2);
    ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
    arc(ctx, x, y - 8 * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85, 3, c);
    disc(ctx, x - 9 * s, y - 4 * s, 3.4 * s, c); disc(ctx, x + 9 * s, y - 4 * s, 3.4 * s, c);
    line(ctx, x - 20 * s, y + 12 * s, x + 20 * s, y + 12 * s, 1.6, c);
  } else if (i === 3) { // road sign at a crossing
    line(ctx, x, y + 28 * s, x, y - 34 * s, 2.6, c);
    poly(ctx, [[x - 4 * s, y - 34 * s], [x + 30 * s, y - 34 * s], [x + 38 * s, y - 25 * s], [x + 30 * s, y - 16 * s], [x - 4 * s, y - 16 * s]], 2, c, true);
    poly(ctx, [[x + 4 * s, y - 12 * s], [x - 30 * s, y - 12 * s], [x - 38 * s, y - 3 * s], [x - 30 * s, y + 6 * s], [x + 4 * s, y + 6 * s]], 2, c, true);
    textC(ctx, '站', x + 14 * s, y - 19 * s, 'bold ' + Math.round(13 * s) + 'px sans-serif', c);
    line(ctx, x - 26 * s, y + 28 * s, x + 26 * s, y + 28 * s, 2, c);
  } else if (i === 4) { // interview desk: two chairs and a folder
    line(ctx, x - 32 * s, y + 8 * s, x + 32 * s, y + 8 * s, 2.6, c);
    line(ctx, x - 26 * s, y + 8 * s, x - 26 * s, y + 28 * s, 2, c);
    line(ctx, x + 26 * s, y + 8 * s, x + 26 * s, y + 28 * s, 2, c);
    rr(ctx, x - 14 * s, y - 6 * s, 28 * s, 13 * s, 2);
    ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, x - 14 * s, y - 1 * s, x + 14 * s, y - 1 * s, 1.2, c);
    person(ctx, x - 24 * s, y + 2 * s, 15 * s, c);
    person(ctx, x + 24 * s, y + 2 * s, 15 * s, c);
  } else { // apology: a bowed figure with a flower
    ring(ctx, x - 14 * s, y - 20 * s, 8 * s, 2.2, c);
    poly(ctx, [[x - 8 * s, y - 14 * s], [x + 16 * s, y + 2 * s], [x + 18 * s, y + 28 * s]], 2.6, c);
    line(ctx, x + 16 * s, y + 2 * s, x + 2 * s, y + 28 * s, 2.4, c);
    line(ctx, x - 2 * s, y - 4 * s, x - 24 * s, y + 10 * s, 2.2, c);
    for (var f = 0; f < 5; f++) {
      var a = f / 5 * Math.PI * 2;
      ell(ctx, x - 28 * s + Math.cos(a) * 6 * s, y + 14 * s + Math.sin(a) * 6 * s, 4.6 * s, 3 * s, 1.5, c, null);
    }
    disc(ctx, x - 28 * s, y + 14 * s, 2.6 * s, c);
  }
}
function drawIndex(ctx, page) {
  var idx = page._idx || 0, i;
  river(ctx, 104, 208);
  // six places along the far bank; the chosen one is lit and larger
  for (i = 0; i < 6; i++) {
    if (i === idx) continue;
    var x = 44 + i * 73;
    place(ctx, i, x, 58, 0.72, C_DIM);
    textC(ctx, SCENES[i].name, x, 98, '11px sans-serif', C_DIM);
  }
  var hx = 44 + idx * 73;
  disc(ctx, hx, 52, 40, 'rgba(125,255,158,0.08)');
  place(ctx, idx, hx, 56, 0.95, C_HI);
  textC(ctx, SCENES[idx].name, hx, 100, 'bold 13px sans-serif', C_HI);
  // the chosen sentence as stones leading from the near bank to that place
  var words = SCENES[idx].words, n = words.length;
  for (i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1);
    var sx = 226 + (hx - 226) * t * 0.82 + Math.sin(t * Math.PI) * 26;
    var sy = 196 - t * 78;
    stone(ctx, sx, sy, 34 - t * 8, 13 - t * 3, i === 0 ? 2 : 0);
    textC(ctx, words[i], sx, sy + 4, (i === 0 ? 'bold 13px' : '11px') + ' sans-serif', i === 0 ? C_HI : C_MD);
  }
  person(ctx, 168, 208, 12, C_HI);
  var st = null; try { st = page._load(); } catch (e) {}
  textC(ctx, '第一句 ' + n + ' 个词 · 已说完 ' + ((st && st.records) ? st.records.length : 0) + ' 次', 226, 222, '12px sans-serif', C_MD);
}
function drawWords(ctx, page) {
  var sel = (typeof page._sel === 'number') ? page._sel : 0;
  var words = page._words || SCENES[sel].words;
  var idx = Math.min(page._idx || 0, words.length - 1), i;
  river(ctx, 92, 210);
  // destination place on the far bank, centred
  disc(ctx, 226, 44, 34, 'rgba(125,255,158,0.08)');
  place(ctx, sel, 226, 46, 0.8, C_HI);
  textC(ctx, SCENES[sel].name, 226, 88, 'bold 13px sans-serif', C_HI);
  // stones in an arc; current stone risen with its word written large
  var n = words.length;
  var pos = [];
  for (i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1);
    pos.push([58 + t * 336, 176 - Math.sin(t * Math.PI) * 30]);
  }
  for (i = 0; i < n; i++) {
    if (i === idx) continue;
    stone(ctx, pos[i][0], pos[i][1], 33, 14, i < idx ? 1 : 0);
    textC(ctx, words[i], pos[i][0], pos[i][1] + 5, '13px sans-serif', i < idx ? C_MD : C_DIM);
    if (i < idx) textC(ctx, '✓', pos[i][0], pos[i][1] - 22, 'bold 13px sans-serif', C_MD);
  }
  var cx = Math.max(66, Math.min(386, pos[idx][0])), cy = pos[idx][1] - 18;
  stone(ctx, cx, cy, 60, 25, 2);
  var word = words[idx];
  var size = word.length >= 5 ? 26 : (word.length >= 4 ? 32 : 40);
  textC(ctx, word, cx, cy + size * 0.36, 'bold ' + size + 'px sans-serif', C_HI);
  person(ctx, Math.max(18, cx - 74), cy + 14, 11, C_HI);
  // progress: word pips as small stones under the arc
  for (i = 0; i < n; i++) {
    var px = 226 + (i - (n - 1) / 2) * 26;
    if (i < idx) disc(ctx, px, 218, 5, C_MD);
    else if (i === idx) { ring(ctx, px, 218, 7, 2, C_HI); disc(ctx, px, 218, 2.6, C_HI); }
    else ring(ctx, px, 218, 5, 1.5, C_DIM);
  }
  if (idx >= n - 1) textC(ctx, '最后一个词 · 说完按完成', 226, 118, '12px sans-serif', C_MD);
}
function footprint(ctx, x, y, s, c, flip) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(flip ? 0.35 : -0.35);
  ell(ctx, 0, 0, 7 * s, 12 * s, 1.8, c, 'rgba(64,255,94,0.18)');
  ell(ctx, 0, 15 * s, 5.4 * s, 5 * s, 1.6, c, 'rgba(64,255,94,0.18)');
  for (var i = -1; i <= 1; i++) disc(ctx, i * 6 * s, -14 * s - (i === 0 ? 2.4 * s : 0), 2.2 * s, c);
  ctx.restore();
}
function drawRecord(ctx, page) {
  var recs = recordsOf(page), i;
  river(ctx, 58, 132);
  // a few stones left in the water behind
  stone(ctx, 90, 96, 34, 13, 1); stone(ctx, 200, 84, 30, 12, 1);
  stone(ctx, 310, 100, 34, 13, 1); stone(ctx, 404, 86, 28, 11, 0);
  textC(ctx, '说完第一句 ' + recs.length + ' 次', 226, 34, 'bold 20px sans-serif', C_HI);
  if (!recs.length) {
    textC(ctx, '还没有脚印 · 说完第一句，这里多一串', 226, 168, '13px sans-serif', C_DIM);
    footprint(ctx, 200, 196, 1, 'rgba(64,255,94,0.3)', false);
    footprint(ctx, 240, 188, 1, 'rgba(64,255,94,0.3)', true);
    return;
  }
  // footprint trail on the near bank, newest first, scene named by each pair
  var show = Math.min(recs.length, 6);
  for (i = 0; i < show; i++) {
    var r = recs[recs.length - 1 - i];
    var x = 52 + i * 68, y = 158 + (i % 2) * 14;
    footprint(ctx, x - 11, y, 0.92, i === 0 ? C_HI : C_MD, false);
    footprint(ctx, x + 13, y - 12, 0.92, i === 0 ? C_HI : C_MD, true);
    textC(ctx, String(r.item || r.kind || ''), x, y + 40, (i === 0 ? 'bold 12px' : '11px') + ' sans-serif', i === 0 ? C_HI : C_DIM);
  }
  if (recs.length > show) textC(ctx, '更早的还有 ' + (recs.length - show) + ' 次', 226, 222, '11px sans-serif', C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  if (kind === 'index') drawIndex(ctx, page);
  else if (kind === 'words') drawWords(ctx, page);
  else drawRecord(ctx, page);
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
