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
// GlobalHook is the host prefix sent before every action key: explicitly
// ignored and never booked, so a swipe can never execute the main action.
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

// Ireland Games Shuu v1.1.0: a woven Celtic knot ring is the hub - the 20
// games are the 20 knots where the band crosses itself, the chosen knot
// swells and glows, knots with a kept best carry a lit core. Each game page
// draws its own totem (hurley, cliffs, harp, stew pot...) in line work with
// the progress woven around it. Mechanism, content, storage key and error
// codes unchanged from v1.0.0.
var GAMES = [
  { name: 'Hurling Count', kind: 'count', target: 15 },
  { name: 'Gaelic Football Direction', kind: 'dir', targets: ['Left', 'Right', 'Centre', 'Left', 'Right', 'Centre'] },
  { name: 'Cliffs of Moher Quiz', kind: 'quiz', q: 'Which county are the Cliffs of Moher in?', opts: ['County Clare', 'County Cork', 'County Kerry'] },
  { name: 'Celtic Knot Steps', kind: 'step', steps: ['Draw the first loop', 'Weave the strand over', 'Weave the strand under', 'Close the knot ring', 'Trace the whole knot'] },
  { name: 'Clover Math', kind: 'quiz', q: '3 + 4 = ?', opts: ['7', '6', '8'] },
  { name: 'Camogie Count', kind: 'count', target: 15 },
  { name: 'Tin Whistle Direction', kind: 'dir', targets: ['Right', 'Centre', 'Left', 'Right', 'Centre', 'Left'] },
  { name: 'Aran Sweater Quiz', kind: 'quiz', q: 'Where do Aran sweaters come from?', opts: ['The Aran Islands', 'The Isle of Man', 'The Orkney Islands'] },
  { name: 'Irish Dancing Steps', kind: 'step', steps: ['Stand tall, arms down', 'Step, hop, step', 'Kick and point the toe', 'Turn on the spot', 'Finish with a bow'] },
  { name: 'Claddagh Math', kind: 'quiz', q: '2 + 5 = ?', opts: ['7', '6', '8'] },
  { name: 'Claddagh Count', kind: 'count', target: 3 },
  { name: 'Uilleann Pipes Direction', kind: 'dir', targets: ['Centre', 'Left', 'Right', 'Centre', 'Left', 'Right'] },
  { name: 'Irish Stew Quiz', kind: 'quiz', q: 'What meat is in a traditional Irish stew?', opts: ['Lamb', 'Beef', 'Pork'] },
  { name: 'Bodhran Steps', kind: 'step', steps: ['Hold the bodhran frame', 'Grip the tipper', 'Tap the skin softly', 'Tap a steady beat', 'Finish with a flourish'] },
  { name: 'Blarney Math', kind: 'quiz', q: '9 - 4 = ?', opts: ['5', '4', '6'] },
  { name: 'Blarney Count', kind: 'count', target: 7 },
  { name: 'Newgrange Direction', kind: 'dir', targets: ['Left', 'Centre', 'Right', 'Left', 'Centre', 'Right'] },
  { name: 'Blarney Stone Quiz', kind: 'quiz', q: 'What gift does kissing the Blarney Stone give?', opts: ['The gift of eloquence', 'Good luck in love', 'A sweet singing voice'] },
  { name: 'Harp Steps', kind: 'step', steps: ['Hold the harp upright', 'Pluck the low strings', 'Pluck the high strings', 'Play the tune through', 'Let the last note ring'] },
  { name: 'Ireland Record', kind: 'count', target: 6 }
];
function ell(ctx, cx, cy, rx, ry, w, color, fill) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (color) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
}
function diamond(ctx, cx, cy, r, w, color, fill) {
  var pts = [[cx, cy - r], [cx + r * 0.78, cy], [cx, cy + r], [cx - r * 0.78, cy]];
  if (fill) fillPoly(ctx, pts, fill);
  poly(ctx, pts, w, color, true);
}
function knotNode(ctx, cx, cy, r, hot, lit) {
  if (hot) ring(ctx, cx, cy, r + 7, 1.6, 'rgba(125,255,158,0.55)');
  diamond(ctx, cx, cy, r, hot ? 2.8 : 1.8, hot ? C_HI : (lit ? C_MD : C_DIM),
    hot ? 'rgba(125,255,158,0.30)' : (lit ? 'rgba(64,255,94,0.16)' : C_FILL));
  diamond(ctx, cx, cy, r * 0.52, 1.2, hot ? C_HI : C_FAINT, null);
  if (lit || hot) disc(ctx, cx, cy, hot ? 3.4 : 2.4, C_HI);
}
// The woven band: two offset ellipses with alternating over/under breaks at
// each of the 20 crossings, a knot diamond sitting on every crossing.
function knotRing(ctx, cx, cy, rx, ry, hotIdx, best) {
  var i, a, x, y;
  // woven band: alternating arc segments ride in and out at each crossing
  for (i = 0; i < 20; i++) {
    var a0 = i / 20 * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / 20 * Math.PI * 2 - Math.PI / 2;
    var off = (i % 2 === 0) ? 4 : -4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + off, ry + off * 0.7, 0, a0, a1);
    ctx.strokeStyle = (i % 2 === 0) ? 'rgba(125,255,158,0.55)' : 'rgba(64,255,94,0.30)';
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  ell(ctx, cx, cy, rx - 9, ry - 7, 2, 'rgba(64,255,94,0.45)');
  ell(ctx, cx, cy, rx + 9, ry + 7, 2, 'rgba(64,255,94,0.45)');
  for (i = 0; i < 20; i++) {
    a = i / 20 * Math.PI * 2 - Math.PI / 2;
    x = cx + Math.cos(a) * rx; y = cy + Math.sin(a) * ry;
    // weave tick across the band, alternating slant = over, then under
    var tx = -Math.sin(a), ty = Math.cos(a) * (ry / rx);
    var sgn = (i % 2 === 0) ? 1 : -1;
    line(ctx, x - tx * 10 * sgn, y - ty * 10 * sgn, x + tx * 10 * sgn, y + ty * 10 * sgn,
      2, 'rgba(125,255,158,0.5)');
  }
  for (i = 0; i < 20; i++) {
    a = i / 20 * Math.PI * 2 - Math.PI / 2;
    x = cx + Math.cos(a) * rx; y = cy + Math.sin(a) * ry;
    knotNode(ctx, x, y, i === hotIdx ? 15 : 9, i === hotIdx, !!(best && best[String(i)]));
  }
}
function harp(ctx, cx, cy, s, color) {
  // pillar, curved neck, soundboard, strings
  poly(ctx, [[cx - s * 0.55, cy + s], [cx - s * 0.62, cy - s * 0.7], [cx - s * 0.4, cy - s]], 3.4, color);
  ctx.strokeStyle = color; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.4, cy - s);
  ctx.quadraticCurveTo(cx + s * 0.75, cy - s * 1.05, cx + s * 0.62, cy + s * 0.55); ctx.stroke();
  line(ctx, cx + s * 0.62, cy + s * 0.55, cx - s * 0.55, cy + s, 3.4, color);
  for (var i = 0; i < 7; i++) {
    var t = i / 6;
    line(ctx, cx - s * 0.34 + t * s * 0.95, cy - s * 0.95 + t * t * s * 1.45,
      cx - s * 0.5 + t * s * 1.05, cy + s * 0.97 - t * s * 0.42, 1.2, 'rgba(125,255,158,0.65)');
  }
  disc(ctx, cx - s * 0.5, cy - s * 0.92, 3, color);
}
function hurley(ctx, cx, cy, s, color, ribbon) {
  // shaft running down to the flat curved bas, sliotar resting on it
  line(ctx, cx - s * 0.75, cy - s, cx + s * 0.25, cy + s * 0.72, 4.5, color);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + s * 0.25, cy + s * 0.72);
  ctx.quadraticCurveTo(cx + s * 0.9, cy + s * 0.98, cx + s * 1.08, cy + s * 0.52); ctx.stroke();
  line(ctx, cx - s * 0.62, cy - s * 0.78, cx - s * 0.48, cy - s * 0.6, 2, C_DIM);
  ring(ctx, cx + s * 0.62, cy + s * 0.42, s * 0.3, 2.4, C_HI);
  arc(ctx, cx + s * 0.62, cy + s * 0.42, s * 0.3, -0.9, 0.9, 1.6, C_MD);
  arc(ctx, cx + s * 0.62, cy + s * 0.42, s * 0.3, Math.PI - 0.9, Math.PI + 0.9, 1.6, C_MD);
  if (ribbon) { // camogie ribbon bow on the grip
    poly(ctx, [[cx - s * 0.7, cy - s * 0.85], [cx - s * 1.05, cy - s * 1.1], [cx - s * 1.0, cy - s * 0.55]], 2, C_HI, true);
    poly(ctx, [[cx - s * 0.7, cy - s * 0.85], [cx - s * 0.35, cy - s * 1.15], [cx - s * 0.3, cy - s * 0.6]], 2, C_HI, true);
  }
}
function clover(ctx, cx, cy, s, color) {
  for (var i = 0; i < 3; i++) {
    var a = -Math.PI / 2 + i * Math.PI * 2 / 3;
    var lx = cx + Math.cos(a) * s * 0.52, ly = cy + Math.sin(a) * s * 0.52;
    ring(ctx, lx, ly, s * 0.46, 2.4, color);
    line(ctx, cx, cy, lx, ly, 1.6, C_DIM);
  }
  ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.3);
  ctx.quadraticCurveTo(cx + s * 0.25, cy + s * 0.85, cx + s * 0.05, cy + s * 1.15); ctx.stroke();
}
function claddagh(ctx, cx, cy, s, color, ringBand) {
  if (ringBand) { ring(ctx, cx, cy + s * 0.15, s * 0.95, 3, color); ring(ctx, cx, cy + s * 0.15, s * 0.8, 1.4, C_DIM); }
  // heart
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.72);
  ctx.bezierCurveTo(cx - s * 1.05, cy + s * 0.05, cx - s * 0.55, cy - s * 0.72, cx, cy - s * 0.18);
  ctx.bezierCurveTo(cx + s * 0.55, cy - s * 0.72, cx + s * 1.05, cy + s * 0.05, cx, cy + s * 0.72);
  ctx.stroke();
  // crown above the heart
  poly(ctx, [[cx - s * 0.42, cy - s * 0.62], [cx - s * 0.42, cy - s * 1.0], [cx - s * 0.14, cy - s * 0.78],
    [cx, cy - s * 1.08], [cx + s * 0.14, cy - s * 0.78], [cx + s * 0.42, cy - s * 1.0], [cx + s * 0.42, cy - s * 0.62]], 2.4, color, true);
  // hands holding from both sides
  arc(ctx, cx - s * 0.78, cy + s * 0.28, s * 0.34, -1.2, 1.5, 2.4, color);
  arc(ctx, cx + s * 0.78, cy + s * 0.28, s * 0.34, Math.PI - 1.5, Math.PI + 1.2, 2.4, color);
}
function castle(ctx, cx, cy, s, color, flag) {
  // keep with battlements, lit stone near the top, door and slit windows
  poly(ctx, [[cx - s * 0.7, cy + s], [cx - s * 0.7, cy - s * 0.55], [cx + s * 0.7, cy - s * 0.55], [cx + s * 0.7, cy + s]], 2.8, color, true);
  for (var i = 0; i < 4; i++) {
    var x = cx - s * 0.7 + i * s * 0.42;
    poly(ctx, [[x, cy - s * 0.55], [x, cy - s * 0.85], [x + s * 0.26, cy - s * 0.85], [x + s * 0.26, cy - s * 0.55]], 2.2, color);
  }
  for (var r = 0; r < 3; r++) line(ctx, cx - s * 0.7, cy - s * 0.1 + r * s * 0.42, cx + s * 0.7, cy - s * 0.1 + r * s * 0.42, 1.2, C_FAINT);
  rr(ctx, cx - s * 0.55, cy - s * 0.48, s * 0.5, s * 0.3, 3);
  ctx.fillStyle = 'rgba(125,255,158,0.35)'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
  arc(ctx, cx + s * 0.1, cy + s * 0.62, s * 0.3, Math.PI, 0, 2.4, color);
  line(ctx, cx - s * 0.2, cy + s * 0.62, cx - s * 0.2, cy + s, 2.4, color);
  line(ctx, cx + s * 0.4, cy + s * 0.62, cx + s * 0.4, cy + s, 2.4, color);
  line(ctx, cx + s * 0.45, cy - s * 0.3, cx + s * 0.45, cy - s * 0.02, 2.6, C_MD);
  if (flag) {
    line(ctx, cx, cy - s * 0.85, cx, cy - s * 1.35, 2.4, color);
    fillPoly(ctx, [[cx, cy - s * 1.35], [cx + s * 0.55, cy - s * 1.2], [cx, cy - s * 1.02]], 'rgba(125,255,158,0.5)');
  }
}
function totem(ctx, gi, cx, cy, s) {
  var c = C_MD, i;
  if (gi === 0) hurley(ctx, cx, cy, s, c, false);
  else if (gi === 5) hurley(ctx, cx, cy, s, c, true);
  else if (gi === 1) { // gaelic football before the H posts
    line(ctx, cx - s * 0.8, cy + s, cx - s * 0.8, cy - s, 3.4, c);
    line(ctx, cx + s * 0.8, cy + s, cx + s * 0.8, cy - s, 3.4, c);
    line(ctx, cx - s * 0.8, cy + s * 0.25, cx + s * 0.8, cy + s * 0.25, 3, c);
    ell(ctx, cx, cy + s * 0.62, s * 0.52, s * 0.4, 2.6, C_HI, 'rgba(64,255,94,0.14)');
    arc(ctx, cx, cy + s * 0.62, s * 0.4, -1.1, 1.1, 1.6, C_MD);
    arc(ctx, cx, cy + s * 0.62, s * 0.4, Math.PI - 1.1, Math.PI + 1.1, 1.6, C_MD);
    for (i = -1; i <= 1; i++) line(ctx, cx + i * s * 0.16, cy + s * 0.5, cx + i * s * 0.16, cy + s * 0.74, 1.6, C_HI);
  } else if (gi === 2) { // cliffs: strata ledges over the sea, watch tower on top
    poly(ctx, [[cx - s, cy - s * 0.75], [cx + s * 0.15, cy - s * 0.75], [cx + s * 0.3, cy - s * 0.2],
      [cx + s * 0.05, cy + s * 0.35], [cx + s * 0.28, cy + s * 0.8], [cx - s, cy + s * 0.8]], 2.8, c, true);
    for (i = 0; i < 4; i++) line(ctx, cx - s, cy - s * 0.35 + i * s * 0.36, cx + s * 0.22 - (i % 2) * s * 0.18, cy - s * 0.35 + i * s * 0.36, 1.4, C_DIM);
    poly(ctx, [[cx - s * 0.75, cy - s * 0.75], [cx - s * 0.75, cy - s * 1.15], [cx - s * 0.38, cy - s * 1.15], [cx - s * 0.38, cy - s * 0.75]], 2.2, C_HI, true);
    wave(ctx, cy + s * 0.55, cx + s * 0.35, cx + s * 1.15, C_MD, 2, 4);
    wave(ctx, cy + s * 0.85, cx + s * 0.3, cx + s * 1.15, C_DIM, 2, 4);
  } else if (gi === 3) { // triquetra knot
    for (i = 0; i < 3; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 3;
      ring(ctx, cx + Math.cos(a) * s * 0.45, cy + Math.sin(a) * s * 0.45, s * 0.62, 2.6, i === 0 ? C_HI : c);
    }
    ring(ctx, cx, cy, s * 1.02, 1.6, C_DIM);
  } else if (gi === 4) clover(ctx, cx, cy, s, c);
  else if (gi === 6) { // tin whistle: tube, fipple, six holes
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.5);
    rr(ctx, -s * 0.22, -s * 1.05, s * 0.44, s * 2.1, s * 0.18);
    ctx.fillStyle = 'rgba(64,255,94,0.12)'; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, -s * 0.22, -s * 0.72, s * 0.22, -s * 0.72, 2.2, C_HI);
    rr(ctx, -s * 0.13, -s * 0.62, s * 0.26, s * 0.2, 3); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
    for (i = 0; i < 6; i++) ring(ctx, 0, -s * 0.25 + i * s * 0.26, s * 0.1, 2, i % 2 ? C_MD : C_HI);
    ctx.restore();
    for (i = 0; i < 3; i++) arc(ctx, cx + s * 0.75, cy - s * 0.85, 8 + i * 9, -0.7, 0.7, 2, C_DIM);
  } else if (gi === 7) { // aran sweater with cable knit
    poly(ctx, [[cx - s * 0.42, cy - s * 0.85], [cx + s * 0.42, cy - s * 0.85], [cx + s * 0.95, cy - s * 0.25],
      [cx + s * 0.68, cy + s * 0.05], [cx + s * 0.55, cy + s * 0.95], [cx - s * 0.55, cy + s * 0.95],
      [cx - s * 0.68, cy + s * 0.05], [cx - s * 0.95, cy - s * 0.25]], 2.8, c, true);
    arc(ctx, cx, cy - s * 0.85, s * 0.3, 0, Math.PI, 2.4, C_HI);
    for (i = 0; i < 5; i++) {
      var y = cy - s * 0.45 + i * s * 0.3;
      poly(ctx, [[cx - s * 0.3, y], [cx, y + s * 0.15], [cx + s * 0.3, y]], 2, C_MD);
      poly(ctx, [[cx - s * 0.3, y + s * 0.15], [cx, y], [cx + s * 0.3, y + s * 0.15]], 1.4, C_DIM);
    }
    line(ctx, cx - s * 0.55, cy + s * 0.78, cx + s * 0.55, cy + s * 0.78, 2.4, C_HI);
  } else if (gi === 8) { // dance shoes, crossed laces, pointed toes
    for (i = 0; i < 2; i++) {
      var dx = (i === 0 ? -1 : 1) * s * 0.42, dy = (i === 0 ? -0.15 : 0.3) * s;
      poly(ctx, [[cx + dx - s * 0.3, cy + dy - s * 0.55], [cx + dx + s * 0.18, cy + dy - s * 0.55],
        [cx + dx + s * 0.3, cy + dy + s * 0.35], [cx + dx + s * 0.62, cy + dy + s * 0.72],
        [cx + dx - s * 0.3, cy + dy + s * 0.72]], 2.6, i === 0 ? C_HI : c, true);
      for (var k = 0; k < 3; k++) {
        line(ctx, cx + dx - s * 0.22, cy + dy - s * 0.35 + k * s * 0.26, cx + dx + s * 0.2, cy + dy - s * 0.15 + k * s * 0.26, 1.6, C_MD);
        line(ctx, cx + dx + s * 0.2, cy + dy - s * 0.35 + k * s * 0.26, cx + dx - s * 0.22, cy + dy - s * 0.15 + k * s * 0.26, 1.6, C_DIM);
      }
    }
  } else if (gi === 9) claddagh(ctx, cx, cy, s, c, false);
  else if (gi === 10) claddagh(ctx, cx, cy, s * 0.82, c, true);
  else if (gi === 11) { // uilleann pipes: bag, chanter, three drones
    ell(ctx, cx - s * 0.35, cy + s * 0.25, s * 0.62, s * 0.78, 2.8, c, 'rgba(64,255,94,0.12)');
    line(ctx, cx - s * 0.1, cy + s * 0.75, cx + s * 0.55, cy + s * 1.05, 4, C_HI);
    for (i = 0; i < 4; i++) disc(ctx, cx + s * (0.02 + i * 0.14), cy + s * (0.82 + i * 0.06), 2.2, C_MD);
    for (i = 0; i < 3; i++) {
      var px = cx - s * 0.55 + i * s * 0.34;
      line(ctx, px, cy - s * 0.35, px - s * 0.2, cy - s * 1.3, 3.4, i === 1 ? C_HI : c);
      ring(ctx, px - s * 0.2, cy - s * 1.34, s * 0.13, 2.2, c);
    }
    arc(ctx, cx - s * 0.35, cy + s * 0.25, s * 0.42, 0.4, 2.6, 1.8, C_DIM);
  } else if (gi === 12) { // stew pot with steam
    poly(ctx, [[cx - s * 0.85, cy - s * 0.35], [cx + s * 0.85, cy - s * 0.35], [cx + s * 0.68, cy + s * 0.85], [cx - s * 0.68, cy + s * 0.85]], 2.8, c, true);
    ell(ctx, cx, cy - s * 0.35, s * 0.85, s * 0.2, 2.6, C_HI, 'rgba(64,255,94,0.18)');
    arc(ctx, cx - s * 0.95, cy + s * 0.1, s * 0.2, Math.PI * 0.5, Math.PI * 1.5, 2.4, c);
    arc(ctx, cx + s * 0.95, cy + s * 0.1, s * 0.2, -Math.PI * 0.5, Math.PI * 0.5, 2.4, c);
    disc(ctx, cx - s * 0.35, cy - s * 0.38, s * 0.13, C_MD);
    disc(ctx, cx + s * 0.1, cy - s * 0.3, s * 0.11, C_HI);
    disc(ctx, cx + s * 0.45, cy - s * 0.4, s * 0.12, C_MD);
    steam(ctx, cx - s * 0.4, cy - s * 0.62, s * 0.55, C_DIM, 2.2);
    steam(ctx, cx, cy - s * 0.66, s * 0.65, C_MD, 2.2);
    steam(ctx, cx + s * 0.4, cy - s * 0.62, s * 0.55, C_DIM, 2.2);
    line(ctx, cx - s * 0.5, cy + s * 1.02, cx + s * 0.5, cy + s * 1.02, 2.6, C_DIM);
  } else if (gi === 13) { // bodhran: skin, cross bars, tipper
    ring(ctx, cx, cy, s * 0.92, 3.2, c);
    ring(ctx, cx, cy, s * 0.78, 1.6, C_DIM);
    line(ctx, cx - s * 0.78, cy, cx + s * 0.78, cy, 2.6, C_MD);
    line(ctx, cx, cy - s * 0.78, cx, cy + s * 0.78, 2.6, C_MD);
    for (i = 0; i < 8; i++) {
      var aa = i / 8 * Math.PI * 2;
      disc(ctx, cx + Math.cos(aa) * s * 0.85, cy + Math.sin(aa) * s * 0.85, 2.4, C_HI);
    }
    line(ctx, cx + s * 0.45, cy - s * 0.95, cx + s * 0.95, cy - s * 0.35, 3.4, C_HI);
    disc(ctx, cx + s * 0.42, cy - s * 0.98, s * 0.14, C_HI);
    disc(ctx, cx + s * 0.98, cy - s * 0.32, s * 0.14, C_HI);
  } else if (gi === 14) castle(ctx, cx, cy, s, c, false);
  else if (gi === 15) castle(ctx, cx, cy, s, c, true);
  else if (gi === 16) { // Newgrange mound, spiral stone, light shaft
    ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 1.1, cy + s * 0.85);
    ctx.quadraticCurveTo(cx, cy - s * 1.25, cx + s * 1.1, cy + s * 0.85); ctx.stroke();
    line(ctx, cx - s * 1.1, cy + s * 0.85, cx + s * 1.1, cy + s * 0.85, 2.6, c);
    for (i = 0; i < 5; i++) line(ctx, cx - s * 0.95 + i * s * 0.48, cy + s * 0.85, cx - s * 0.95 + i * s * 0.48, cy + s * 0.55, 1.6, C_DIM);
    arc(ctx, cx - s * 0.45, cy + s * 0.55, s * 0.3, 0, Math.PI * 1.6, 2.2, C_HI);
    arc(ctx, cx - s * 0.45, cy + s * 0.55, s * 0.18, Math.PI, Math.PI * 2.6, 2, C_MD);
    beam(ctx, cx + s * 1.15, cy - s * 0.95, cx + s * 0.12, cy + s * 0.45);
    poly(ctx, [[cx + s * 0.02, cy + s * 0.85], [cx + s * 0.02, cy + s * 0.35], [cx + s * 0.34, cy + s * 0.35], [cx + s * 0.34, cy + s * 0.85]], 2.4, C_HI, true);
  } else if (gi === 17) { // the Blarney Stone set in the castle wall
    for (var r2 = 0; r2 < 4; r2++) {
      line(ctx, cx - s * 1.05, cy - s * 0.75 + r2 * s * 0.5, cx + s * 1.05, cy - s * 0.75 + r2 * s * 0.5, 1.6, C_DIM);
      for (i = 0; i < 3; i++) {
        var bx = cx - s * 0.7 + i * s * 0.7 + (r2 % 2) * s * 0.35;
        line(ctx, bx, cy - s * 0.75 + r2 * s * 0.5, bx, cy - s * 0.25 + r2 * s * 0.5, 1.6, C_DIM);
      }
    }
    rr(ctx, cx - s * 0.52, cy - s * 0.28, s * 1.04, s * 0.52, 6);
    ctx.fillStyle = 'rgba(125,255,158,0.30)'; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.8; ctx.stroke();
    arc(ctx, cx, cy - s * 0.02, s * 0.3, 0.25, Math.PI - 0.25, 2.4, C_HI);
    arc(ctx, cx, cy - s * 0.14, s * 0.3, Math.PI + 0.25, Math.PI * 2 - 0.25, 2, C_MD);
  } else if (gi === 18) harp(ctx, cx, cy, s, c);
  else { // g20 record: mini knot ring
    knotRing(ctx, cx, cy, s * 1.15, s * 0.95, -1, null);
    harp(ctx, cx, cy + 2, s * 0.42, C_MD);
  }
}
function progressArc(ctx, cx, cy, r, frac) {
  ring(ctx, cx, cy, r, 2, C_FAINT);
  if (frac > 0) arc(ctx, cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.min(1, frac) * Math.PI * 2, 3.4, C_HI);
}
function bestOf(page, gi) {
  try { var st = page._load(); return (st && st.best && st.best[String(gi)]) || 0; } catch (e) { return 0; }
}
function drawIndex(ctx, page) {
  var idx = page._idx || 0, st = null;
  try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {}, recs = (st && st.records) || [];
  knotRing(ctx, 226, 104, 172, 72, idx, best);
  var a = idx / 20 * Math.PI * 2 - Math.PI / 2;
  beam(ctx, 226, 92, 226 + Math.cos(a) * 172, 104 + Math.sin(a) * 72);
  harp(ctx, 226, 92, 26, C_MD);
  var nm = GAMES[idx].name;
  textC(ctx, nm, 226, 144, 'bold ' + (nm.length > 22 ? 14 : 17) + 'px sans-serif', C_HI);
  textC(ctx, 'Best: ' + (best[String(idx)] ? best[String(idx)] : 'none yet') +
    '   Settled: ' + recs.length, 226, 162, '12px sans-serif', C_MD);
}
function drawCount(ctx, page, gi, g) {
  var count = page._count || 0, done = page._done;
  totem(ctx, gi, 118, 104, 52);
  progressArc(ctx, 118, 104, 78, count / g.target);
  // target pips as small knots, filled as counted
  var cols = g.target > 8 ? 5 : (g.target > 4 ? 4 : g.target);
  var rows = Math.ceil(g.target / cols), x0 = 330 - (cols - 1) * 19, y0 = 94 - (rows - 1) * 21;
  for (var i = 0; i < g.target; i++) {
    var x = x0 + (i % cols) * 38, y = y0 + Math.floor(i / cols) * 42;
    knotNode(ctx, x, y, 11, i === count && !done, i < count);
  }
  textC(ctx, done ? ('Settled ' + count + ' / ' + g.target) : (count + ' / ' + g.target),
    330, 196, 'bold 26px sans-serif', C_HI);
  textC(ctx, 'Best: ' + bestOf(page, gi) + '   nod to count', 330, 216, '11px sans-serif', C_DIM);
}
function wrapOpt(ctx, s, cx, y, hot) {
  var words = s.split(' '), lines = [''], i;
  for (i = 0; i < words.length; i++) {
    var t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + words[i] : words[i];
    if (textW(t, 12) > 104 && lines[lines.length - 1]) lines.push(words[i]);
    else lines[lines.length - 1] = t;
  }
  var y0 = y - (lines.length - 1) * 8;
  for (i = 0; i < lines.length; i++)
    textC(ctx, lines[i], cx, y0 + i * 16, (hot ? 'bold ' : '') + '12px sans-serif', hot ? C_HI : C_MD);
}
function drawQuiz(ctx, page, gi, g) {
  var opt = page._opt || 0, done = page._done;
  totem(ctx, gi, 52, 54, 28);
  var q = g.q;
  textC(ctx, q, 262, 40, 'bold ' + (q.length > 38 ? 13 : 16) + 'px sans-serif', C_HI);
  textC(ctx, done ? ('Score: ' + (page._score || 0) + ' / 10') : 'pick a standing stone, nod to answer',
    262, 62, '11px sans-serif', C_DIM);
  // three standing stones carry the options
  for (var i = 0; i < 3; i++) {
    var cx = 86 + i * 140, hot = i === opt;
    var pts = [[cx - 58, 208], [cx - 52, 104 + (i % 2) * 8], [cx - 18, 88], [cx + 34, 94],
      [cx + 56, 118], [cx + 58, 208]];
    fillPoly(ctx, pts, hot ? 'rgba(64,255,94,0.20)' : C_FILL);
    poly(ctx, pts, hot ? 3 : 2, hot ? C_HI : C_DIM, true);
    line(ctx, cx - 44, 196, cx + 44, 196, 1.4, C_FAINT);
    arc(ctx, cx - 34, 150, 10, 0, Math.PI * 1.7, 1.6, C_FAINT);
    arc(ctx, cx - 34, 150, 5.5, Math.PI, Math.PI * 2.7, 1.4, C_FAINT);
    for (var gt = 0; gt < 5; gt++)
      line(ctx, cx - 50 + gt * 24, 208, cx - 54 + gt * 24, 196, 1.6, C_DIM);
    knotNode(ctx, cx, 116, hot ? 12 : 9, hot, done && i === 0);
    wrapOpt(ctx, g.opts[i], cx, 168, hot);
    if (done && i === 0) {
      ring(ctx, cx + 42, 100, 13, 2.2, C_HI);
      poly(ctx, [[cx + 36, 100], [cx + 41, 106], [cx + 49, 93]], 2.6, C_HI);
    }
  }
  textC(ctx, 'Best: ' + bestOf(page, gi), 262, 222, '11px sans-serif', C_DIM);
}
function drawStep(ctx, page, gi, g) {
  var step = page._step || 0, done = page._done;
  totem(ctx, gi, 70, 66, 38);
  // five stepping stones along a woven path
  ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.moveTo(150, 188);
  ctx.bezierCurveTo(220, 96, 300, 196, 420, 104); ctx.stroke(); ctx.setLineDash([]);
  var pts = [[158, 182], [222, 128], [286, 168], [350, 116], [414, 140]];
  for (var i = 0; i < 5; i++) {
    var state = (done || i < step) ? 2 : (i === step ? 1 : 0);
    var rw = state === 1 ? 36 : 29, rh = state === 1 ? 16 : 12;
    var rock = [[pts[i][0] - rw, pts[i][1] + rh * 0.5], [pts[i][0] - rw * 0.7, pts[i][1] - rh],
      [pts[i][0] - rw * 0.15, pts[i][1] - rh * 1.25], [pts[i][0] + rw * 0.55, pts[i][1] - rh * 0.9],
      [pts[i][0] + rw, pts[i][1] + rh * 0.35], [pts[i][0] + rw * 0.6, pts[i][1] + rh],
      [pts[i][0] - rw * 0.5, pts[i][1] + rh]];
    fillPoly(ctx, rock, state === 2 ? 'rgba(64,255,94,0.22)' : (state === 1 ? 'rgba(125,255,158,0.16)' : C_FILL));
    poly(ctx, rock, state ? 2.8 : 1.8, state === 1 ? C_HI : (state === 2 ? C_MD : C_DIM), true);
    line(ctx, pts[i][0] - rw * 0.6, pts[i][1] + rh * 0.55, pts[i][0] + rw * 0.65, pts[i][1] + rh * 0.55, 1.3, C_FAINT);
    knotNode(ctx, pts[i][0], pts[i][1] - 2, state === 1 ? 11 : 8, state === 1, state === 2);
    textC(ctx, String(i + 1), pts[i][0], pts[i][1] + 34, 'bold 12px sans-serif',
      state ? C_HI : C_DIM);
  }
  textC(ctx, done ? 'Done - all 5 steps' : g.steps[Math.min(step, 4)], 280, 52,
    'bold 16px sans-serif', C_HI);
  textC(ctx, 'step ' + Math.min(step + 1, 5) + ' / 5   Best: ' + bestOf(page, gi),
    280, 74, '11px sans-serif', C_DIM);
}
function drawDir(ctx, page, gi, g) {
  var round = Math.min(page._round || 0, 5), zone = (typeof page._zone === 'number') ? page._zone : 1;
  var done = page._done, target = g.targets[round], zones = ['Left', 'Centre', 'Right'];
  totem(ctx, gi, 52, 52, 30);
  textC(ctx, done ? ('Settled ' + (page._hits || 0) + ' / 6')
    : ('Turn to ' + target + '   hits ' + (page._hits || 0)), 262, 34, 'bold 16px sans-serif', C_HI);
  for (var r = 0; r < 6; r++)
    knotNode(ctx, 172 + r * 36, 56, 9, r === (page._round || 0) && !done, r < (page._round || 0));
  // three goal mouths; the target flag flies over one, you stand in another
  for (var i = 0; i < 3; i++) {
    var cx = 86 + i * 140, isZone = zone === i, isTarget = zones[i] === target && !done;
    line(ctx, cx - 44, 196, cx - 44, 96, isZone ? 4 : 2.6, isZone ? C_HI : C_DIM);
    line(ctx, cx + 44, 196, cx + 44, 96, isZone ? 4 : 2.6, isZone ? C_HI : C_DIM);
    line(ctx, cx - 44, 152, cx + 44, 152, 2.6, isZone ? C_MD : C_FAINT);
    ell(ctx, cx, 200, 52, 9, 1.6, C_FAINT);
    if (isTarget) {
      line(ctx, cx, 96, cx, 74, 2.4, C_HI);
      fillPoly(ctx, [[cx, 74], [cx + 30, 82], [cx, 90]], 'rgba(125,255,158,0.55)');
    }
    if (isZone) person(ctx, cx, 196, 26, C_HI);
    textC(ctx, zones[i], cx, 222, (isZone ? 'bold ' : '') + '13px sans-serif', isZone ? C_HI : C_DIM);
  }
}
function drawRecord(ctx, page, gi, g) {
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {}, recs = (st && st.records) || [];
  var filled = 0, i;
  for (i = 0; i < 20; i++) if (best[String(i)]) filled++;
  knotRing(ctx, 176, 112, 128, 80, 19, best);
  harp(ctx, 176, 104, 26, C_MD);
  textC(ctx, filled + ' / 20 knots lit', 176, 214, 'bold 14px sans-serif', C_HI);
  textC(ctx, 'Settled records: ' + recs.length, 372, 66, 'bold 13px sans-serif', C_HI);
  var last = recs.slice(-4).reverse();
  if (!last.length) textC(ctx, 'no record yet', 366, 94, '12px sans-serif', C_DIM);
  for (i = 0; i < last.length; i++) {
    knotNode(ctx, 322, 96 + i * 30, 9, false, true);
    text(ctx, String(last[i].kind || '').slice(0, 16), 340, 100 + i * 30, '11px sans-serif', C_MD);
    text(ctx, String(last[i].item || ''), 340, 113 + i * 30, '10px sans-serif', C_DIM);
  }
  textC(ctx, 'this page: count ' + (page._count || 0) + ' / ' + g.target,
    366, 222, '11px sans-serif', C_DIM);
}
export function draw(page, kind, list) {
  if (page._drawing) return;
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  page._drawing = true;
  try {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
    if (kind === 'index') drawIndex(ctx, page);
    else {
      var gi = parseInt(kind.slice(1), 10) - 1, g = GAMES[gi];
      if (gi === 19) drawRecord(ctx, page, gi, g);
      else if (g.kind === 'count') drawCount(ctx, page, gi, g);
      else if (g.kind === 'quiz') drawQuiz(ctx, page, gi, g);
      else if (g.kind === 'step') drawStep(ctx, page, gi, g);
      else drawDir(ctx, page, gi, g);
    }
    errStamp(ctx, page);
    labels(ctx, page, list);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
  page._drawing = false;
}
