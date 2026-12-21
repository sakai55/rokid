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


// Nihon tabi hub drawn as the archipelago itself (v1.1.0): Hokkaido, Honshu,
// Shikoku and Kyushu are green polygons, the twenty travel tools are paper
// lantern pins planted along the islands, and the chosen lantern lights up.
// Each tool page keeps a small archipelago in the corner with its own pin lit
// and draws that place's vignette (shinkansen nose, castle keep, aquarium
// tank...) with the live progress woven in. Mechanism, content set, storage
// key and error codes unchanged from v1.0.0.
var TOOLS = ['新幹線乗換', '在来線乗換', 'バス路線', '宿泊チェック', 'お土産リスト', 'お城見学', '庭園散策', '博物館', '水族館', '市場食べ歩き', 'カフェ注文', '両替計算', '天気服装', '写真スポット', '忘れ物チェック', '緊急電話', '駅弁選び', '乗換時間', '荷物預かり', '旅行記録'];
var TOTALS = [5, 5, 4, 5, 6, 4, 5, 4, 3, 4, 4, 3, 3, 4, 6, 4, 3, 4, 4, 6];
var PINS = [[330, 122], [302, 138], [270, 130], [240, 148], [212, 160], [178, 152], [152, 176], [356, 100], [398, 44], [372, 32], [324, 106], [288, 118], [254, 126], [224, 140], [194, 166], [166, 198], [140, 184], [108, 172], [98, 198], [64, 218]];
var HOKKAIDO = [[356, 34], [386, 14], [420, 20], [436, 44], [418, 66], [390, 62], [364, 54]];
var HONSHU = [[398, 78], [372, 92], [348, 104], [330, 124], [306, 116], [284, 132], [258, 122], [236, 140], [212, 132], [190, 150], [168, 144], [148, 164], [132, 186], [146, 198], [168, 186], [192, 192], [214, 172], [240, 176], [264, 156], [290, 160], [312, 142], [338, 146], [356, 126], [380, 112], [402, 96]];
var SHIKOKU = [[138, 196], [168, 190], [182, 202], [158, 214], [134, 210]];
var KYUSHU = [[88, 164], [116, 158], [128, 182], [114, 212], [88, 210], [76, 186]];
function scaled(pts, ox, oy, sc) { var out = []; for (var i = 0; i < pts.length; i++) out.push([ox + pts[i][0] * sc, oy + pts[i][1] * sc]); return out; }
function islands(ctx, ox, oy, sc, fillA) {
  var all = [HOKKAIDO, HONSHU, SHIKOKU, KYUSHU], i;
  for (i = 0; i < all.length; i++) {
    fillPoly(ctx, scaled(all[i], ox, oy, sc), fillA || C_FILL);
    poly(ctx, scaled(all[i], ox, oy, sc), Math.max(1.2, 2.2 * sc), 'rgba(64,255,94,0.6)', true);
  }
  // Okinawa stepping dots trailing south-west
  disc(ctx, ox + 58 * sc, oy + 224 * sc, Math.max(1.6, 3 * sc), C_DIM);
  disc(ctx, ox + 42 * sc, oy + 216 * sc, Math.max(1.4, 2.4 * sc), C_DIM);
  // sea waves around the coasts
  wave(ctx, oy + 150 * sc, ox + 330 * sc, ox + 446 * sc, 'rgba(64,255,94,0.25)', 1.4, 3);
  wave(ctx, oy + 96 * sc, ox + 16 * sc, ox + 150 * sc, 'rgba(64,255,94,0.22)', 1.4, 3);
}
function lanternPin(ctx, x, y, state, big) {
  // state: 0 untouched, 1 partial, 2 complete; big = chosen
  var r = big ? 10 : 6.5;
  line(ctx, x, y + r, x, y + r + 9, 1.8, big ? C_HI : C_DIM);
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = big ? 'rgba(125,255,158,0.5)' : (state === 2 ? 'rgba(64,255,94,0.55)' : (state === 1 ? 'rgba(64,255,94,0.28)' : 'rgba(64,255,94,0.07)'));
  ctx.fill();
  ctx.strokeStyle = big ? C_HI : (state > 0 ? C_MD : C_DIM); ctx.lineWidth = big ? 2.4 : 1.5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r * 0.34, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.1; ctx.stroke();
  line(ctx, x - r * 0.4, y - r - 3, x + r * 0.4, y - r - 3, 2, big ? C_HI : C_DIM);
  if (big) {
    for (var k = 0; k < 8; k++) {
      var a = k / 8 * Math.PI * 2 + 0.4;
      line(ctx, x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75, 2, C_HI);
    }
  }
}
function toolState(page, i) {
  try {
    var st = page._load(); var ent = st && st.tools && st.tools['t' + ('0' + (i + 1)).slice(-2)];
    if (!ent || !ent.done) return 0;
    return ent.done >= TOTALS[i] ? 2 : 1;
  } catch (e) { return 0; }
}
function wrapText(ctx, s, cx, y, size, color, maxW, lh, bold) {
  s = String(s || '');
  var per = Math.max(4, Math.floor(maxW / size)), lines = [], i;
  for (i = 0; i < s.length; i += per) lines.push(s.slice(i, i + per));
  if (!lines.length) lines = [''];
  for (i = 0; i < lines.length; i++) textC(ctx, lines[i], cx, y + i * (lh || size + 5), (bold ? 'bold ' : '') + size + 'px sans-serif', color);
  return lines.length;
}
function clean(s) { return String(s || '').replace(/^[▶·]\s*/, '').replace(/^[☑☐]\s*/, ''); }
function stones(ctx, n, doneFlags, cur, y) {
  var w = Math.min(44, 400 / Math.max(n, 1)), x0 = 226 - w * (n - 1) / 2, i;
  poly(ctx, [[x0 - 26, y + 8], [226, y + 14], [x0 + w * (n - 1) + 26, y + 8]], 1.4, C_FAINT);
  for (i = 0; i < n; i++) {
    var x = x0 + w * i, hot = i === cur, done = doneFlags && doneFlags[i];
    ctx.beginPath(); ctx.ellipse(x, y, hot ? 15 : 12, hot ? 9 : 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = done ? 'rgba(64,255,94,0.5)' : (hot ? C_FILL2 : 'rgba(64,255,94,0.08)'); ctx.fill();
    ctx.strokeStyle = hot ? C_HI : (done ? C_MD : C_DIM); ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
    if (done) poly(ctx, [[x - 5, y], [x - 1, y + 4], [x + 6, y - 5]], 2.2, C_HI);
    else textC(ctx, String(i + 1), x, y + 4, '10px sans-serif', hot ? C_HI : C_DIM);
  }
}
// --- place vignettes, one per tool, drawn around (cx, cy) ---
function motif(ctx, kind, cx, cy) {
  var i;
  if (kind === 't01') { // shinkansen nose on rails
    line(ctx, cx - 120, cy + 52, cx + 120, cy + 52, 2.4, C_MD); line(ctx, cx - 120, cy + 62, cx + 120, cy + 62, 2, C_DIM);
    for (i = 0; i < 9; i++) line(ctx, cx - 110 + i * 27, cy + 48, cx - 104 + i * 27, cy + 66, 2, C_FAINT);
    fillPoly(ctx, [[cx - 96, cy + 50], [cx - 96, cy - 26], [cx + 30, cy - 26], [cx + 104, cy + 34], [cx + 104, cy + 50]], C_FILL2);
    poly(ctx, [[cx - 96, cy + 50], [cx - 96, cy - 26], [cx + 30, cy - 26], [cx + 104, cy + 34], [cx + 104, cy + 50]], 2.4, C_HI, true);
    for (i = 0; i < 4; i++) { rr(ctx, cx - 84 + i * 30, cy - 16, 20, 14, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    poly(ctx, [[cx + 44, cy - 12], [cx + 88, cy + 26], [cx + 44, cy + 26]], 2, C_MD, true);
    line(ctx, cx - 96, cy + 18, cx + 100, cy + 18, 2.6, C_MD);
    ring(ctx, cx - 60, cy + 56, 7, 2.2, C_MD); ring(ctx, cx + 60, cy + 56, 7, 2.2, C_MD);
  } else if (kind === 't02') { // local train + signal
    rr(ctx, cx - 100, cy - 34, 150, 76, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = 0; i < 3; i++) { rr(ctx, cx - 88 + i * 42, cy - 22, 30, 26, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    line(ctx, cx - 100, cy + 16, cx + 50, cy + 16, 2.4, C_MD);
    ring(ctx, cx - 66, cy + 52, 8, 2.2, C_MD); ring(ctx, cx + 16, cy + 52, 8, 2.2, C_MD);
    line(ctx, cx + 86, cy + 62, cx + 86, cy - 44, 3, C_DIM);
    rr(ctx, cx + 72, cy - 52, 28, 40, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, cx + 86, cy - 40, 5, C_DIM); disc(ctx, cx + 86, cy - 24, 5.5, C_HI);
    line(ctx, cx - 120, cy + 62, cx + 120, cy + 62, 2, C_DIM);
  } else if (kind === 't03') { // bus at a stop sign
    rr(ctx, cx - 110, cy - 36, 170, 80, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = 0; i < 4; i++) { rr(ctx, cx - 98 + i * 38, cy - 24, 28, 24, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    rr(ctx, cx + 34, cy - 2, 18, 44, 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ring(ctx, cx - 72, cy + 52, 10, 2.4, C_MD); ring(ctx, cx + 28, cy + 52, 10, 2.4, C_MD);
    line(ctx, cx + 96, cy + 62, cx + 96, cy - 48, 3, C_DIM);
    rr(ctx, cx + 76, cy - 62, 42, 26, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
    textC(ctx, '停留所', cx + 97, cy - 44, 'bold 12px sans-serif', C_HI);
    line(ctx, cx - 124, cy + 64, cx + 124, cy + 64, 2, C_DIM);
  } else if (kind === 't04') { // inn with noren and lantern
    fillPoly(ctx, [[cx - 104, cy - 30], [cx, cy - 66], [cx + 104, cy - 30]], C_FILL2);
    poly(ctx, [[cx - 104, cy - 30], [cx, cy - 66], [cx + 104, cy - 30]], 2.6, C_HI, true);
    rr(ctx, cx - 84, cy - 30, 168, 88, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 3; i++) { rr(ctx, cx - 72 + i * 52, cy - 16, 38, 30, 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke(); line(ctx, cx - 53 + i * 52, cy - 16, cx - 53 + i * 52, cy + 14, 1.4, C_FAINT); }
    for (i = 0; i < 4; i++) { rr(ctx, cx - 36 + i * 19, cy + 22, 16, 34, 2); ctx.fillStyle = i % 2 ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.5; ctx.stroke(); }
    lanternPin(ctx, cx + 66, cy + 30, 2, true);
    line(ctx, cx - 116, cy + 60, cx + 116, cy + 60, 2, C_DIM);
  } else if (kind === 't05') { // souvenir bag and boxes
    fillPoly(ctx, [[cx - 66, cy - 22], [cx + 30, cy - 22], [cx + 42, cy + 58], [cx - 54, cy + 58]], C_FILL2);
    poly(ctx, [[cx - 66, cy - 22], [cx + 30, cy - 22], [cx + 42, cy + 58], [cx - 54, cy + 58]], 2.4, C_HI, true);
    arc(ctx, cx - 18, cy - 22, 26, Math.PI, Math.PI * 2, 2.4, C_MD);
    ring(ctx, cx - 18, cy + 16, 17, 2, C_MD); textC(ctx, '土産', cx - 18, cy + 21, 'bold 13px sans-serif', C_HI);
    rr(ctx, cx + 52, cy + 6, 56, 52, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, cx + 80, cy + 6, cx + 80, cy + 58, 1.8, C_DIM); line(ctx, cx + 52, cy + 32, cx + 108, cy + 32, 1.8, C_DIM);
    poly(ctx, [[cx + 80, cy + 6], [cx + 62, cy - 12], [cx + 80, cy - 4], [cx + 98, cy - 12]], 2, C_MD);
    line(ctx, cx - 116, cy + 60, cx + 116, cy + 60, 2, C_DIM);
  } else if (kind === 't06') { // castle keep on stone base
    fillPoly(ctx, [[cx - 78, cy + 58], [cx - 58, cy + 8], [cx + 58, cy + 8], [cx + 78, cy + 58]], C_FILL);
    poly(ctx, [[cx - 78, cy + 58], [cx - 58, cy + 8], [cx + 58, cy + 8], [cx + 78, cy + 58]], 2.2, C_DIM, true);
    for (i = 0; i < 5; i++) line(ctx, cx - 62 + i * 8, cy + 20 + i * 9, cx + 62 - i * 8, cy + 20 + i * 9, 1.2, C_FAINT);
    rr(ctx, cx - 44, cy - 26, 88, 36, 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    fillPoly(ctx, [[cx - 58, cy - 26], [cx, cy - 50], [cx + 58, cy - 26]], C_FILL2);
    poly(ctx, [[cx - 58, cy - 26], [cx, cy - 50], [cx + 58, cy - 26]], 2.4, C_HI, true);
    rr(ctx, cx - 28, cy - 60, 56, 20, 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[cx - 40, cy - 60], [cx - 26, cy - 74], [cx, cy - 67], [cx + 26, cy - 74], [cx + 40, cy - 60]], 2.4, C_HI);
    disc(ctx, cx, cy - 76, 3, C_HI);
    rr(ctx, cx - 7, cy - 16, 14, 18, 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
  } else if (kind === 't07') { // garden: pine, pond, stepping stones
    ctx.beginPath(); ctx.ellipse(cx + 30, cy + 38, 92, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.1)'; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    wave(ctx, cy + 38, cx - 40, cx + 96, C_DIM, 1.6, 3);
    poly(ctx, [[cx - 84, cy + 52], [cx - 76, cy + 4], [cx - 88, cy - 30]], 4, C_MD);
    var blobs = [[-88, -44, 34], [-52, -58, 28], [-112, -24, 24]];
    for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx + blobs[i][0], cy + blobs[i][1], blobs[i][2], blobs[i][2] * 0.42, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke(); }
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx - 30 + i * 34, cy + 40 + (i % 2) * 8, 13, 6, 0, 0, Math.PI * 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.8; ctx.stroke(); }
    lanternPin(ctx, cx + 104, cy - 6, 1, false);
  } else if (kind === 't08') { // museum columns and pediment
    fillPoly(ctx, [[cx - 108, cy - 38], [cx, cy - 70], [cx + 108, cy - 38]], C_FILL2);
    poly(ctx, [[cx - 108, cy - 38], [cx, cy - 70], [cx + 108, cy - 38]], 2.4, C_HI, true);
    ring(ctx, cx, cy - 50, 8, 2, C_MD);
    line(ctx, cx - 108, cy - 30, cx + 108, cy - 30, 3, C_MD);
    for (i = 0; i < 5; i++) { var x = cx - 84 + i * 42; rr(ctx, x - 8, cy - 24, 16, 66, 2); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); line(ctx, x, cy - 18, x, cy + 36, 1.2, C_FAINT); }
    line(ctx, cx - 112, cy + 48, cx + 112, cy + 48, 3, C_MD);
    line(ctx, cx - 122, cy + 60, cx + 122, cy + 60, 2.4, C_DIM);
  } else if (kind === 't09') { // aquarium tank with fish and jellyfish
    rr(ctx, cx - 116, cy - 56, 232, 116, 10); ctx.fillStyle = 'rgba(64,255,94,0.06)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    wave(ctx, cy - 38, cx - 108, cx + 108, C_DIM, 1.6, 3);
    var fish = [[-62, -6, 1], [6, 18, -1], [58, -18, 1]];
    for (i = 0; i < 3; i++) {
      var fx = cx + fish[i][0], fy = cy + fish[i][1], dir = fish[i][2];
      ctx.beginPath(); ctx.ellipse(fx, fy, 26, 11, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
      fillPoly(ctx, [[fx - dir * 24, fy], [fx - dir * 40, fy - 11], [fx - dir * 40, fy + 11]], C_FILL2);
      poly(ctx, [[fx - dir * 24, fy], [fx - dir * 40, fy - 11], [fx - dir * 40, fy + 11]], 2, C_MD, true);
      disc(ctx, fx + dir * 15, fy - 3, 2.4, C_HI);
    }
    arc(ctx, cx + 84, cy + 22, 14, Math.PI, Math.PI * 2, 2.2, C_MD);
    for (i = -1; i <= 1; i++) steam(ctx, cx + 84 + i * 9, cy + 38, 20, C_DIM, 1.6);
    for (i = 0; i < 6; i++) ring(ctx, cx - 92 + i * 16, cy + 44 - (i % 3) * 12, 3, 1.2, C_DIM);
  } else if (kind === 't10') { // market stall awning and crates
    for (i = 0; i < 6; i++) { var ax = cx - 108 + i * 36; fillPoly(ctx, [[ax, cy - 58], [ax + 36, cy - 58], [ax + 30, cy - 30], [ax + 6, cy - 30]], i % 2 ? C_FILL : C_FILL2); poly(ctx, [[ax, cy - 58], [ax + 36, cy - 58], [ax + 30, cy - 30], [ax + 6, cy - 30]], 1.6, C_MD, true); }
    line(ctx, cx - 96, cy - 30, cx - 96, cy + 58, 3, C_DIM); line(ctx, cx + 96, cy - 30, cx + 96, cy + 58, 3, C_DIM);
    rr(ctx, cx - 96, cy + 14, 192, 44, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 8; i++) { ring(ctx, cx - 76 + i * 22, cy + 2 - (i % 2) * 6, 9, 2, i % 2 ? C_MD : C_HI); line(ctx, cx - 76 + i * 22, cy - 8 - (i % 2) * 6, cx - 72 + i * 22, cy - 15 - (i % 2) * 6, 1.6, C_DIM); }
    lanternPin(ctx, cx, cy - 74, 2, false);
  } else if (kind === 't11') { // cafe cup with steam and saucer
    fillPoly(ctx, [[cx - 56, cy - 18], [cx + 56, cy - 18], [cx + 42, cy + 44], [cx - 42, cy + 44]], C_FILL2);
    poly(ctx, [[cx - 56, cy - 18], [cx + 56, cy - 18], [cx + 42, cy + 44], [cx - 42, cy + 44]], 2.6, C_HI, true);
    ctx.beginPath(); ctx.ellipse(cx, cy - 18, 56, 10, 0, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    arc(ctx, cx + 66, cy + 12, 22, -Math.PI / 2, Math.PI / 2, 3, C_MD);
    ctx.beginPath(); ctx.ellipse(cx, cy + 56, 78, 11, 0, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    steam(ctx, cx - 24, cy - 34, 34, C_DIM, 2.2); steam(ctx, cx + 2, cy - 36, 40, C_MD, 2.2); steam(ctx, cx + 28, cy - 34, 34, C_DIM, 2.2);
    ring(ctx, cx, cy + 14, 13, 2, C_MD); textC(ctx, '珈琲', cx, cy + 19, 'bold 12px sans-serif', C_HI);
  } else if (kind === 't12') { // coins and banknote
    rr(ctx, cx - 108, cy - 40, 150, 76, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    ring(ctx, cx - 33, cy - 2, 24, 2.2, C_HI); textC(ctx, '円', cx - 33, cy + 6, 'bold 20px sans-serif', C_HI);
    ring(ctx, cx - 92, cy - 24, 9, 1.6, C_DIM); ring(ctx, cx + 26, cy + 20, 9, 1.6, C_DIM);
    var coins = [[66, 26, 26], [96, -8, 20], [52, -34, 16]];
    for (i = 0; i < 3; i++) { ring(ctx, cx + coins[i][0], cy + coins[i][1], coins[i][2], 2.4, C_HI); ring(ctx, cx + coins[i][0], cy + coins[i][1], coins[i][2] * 0.68, 1.4, C_DIM); }
    textC(ctx, '500', cx + 66, cy + 32, 'bold 15px sans-serif', C_HI);
  } else if (kind === 't13') { // sun, cloud and shirt
    ring(ctx, cx - 72, cy - 34, 22, 2.6, C_HI);
    for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; line(ctx, cx - 72 + Math.cos(a) * 29, cy - 34 + Math.sin(a) * 29, cx - 72 + Math.cos(a) * 38, cy - 34 + Math.sin(a) * 38, 2.4, C_MD); }
    arc(ctx, cx + 6, cy - 28, 24, Math.PI * 0.9, Math.PI * 1.95, 2.4, C_MD);
    arc(ctx, cx + 40, cy - 34, 18, Math.PI * 1.05, Math.PI * 2.05, 2.4, C_MD);
    line(ctx, cx - 16, cy - 12, cx + 58, cy - 12, 2.4, C_MD);
    poly(ctx, [[cx + 66, cy + 2], [cx + 92, cy - 18], [cx + 112, cy + 6], [cx + 94, cy + 16], [cx + 94, cy + 56], [cx + 60, cy + 56], [cx + 60, cy + 16], [cx + 44, cy + 6]], 2.4, C_HI, true);
    arc(ctx, cx + 77, cy - 8, 11, 0, Math.PI, 2, C_MD);
    line(ctx, cx - 104, cy + 46, cx - 40, cy + 46, 2, C_DIM);
    for (i = 0; i < 4; i++) line(ctx, cx - 96 + i * 18, cy + 54, cx - 102 + i * 18, cy + 68, 1.8, C_DIM);
  } else if (kind === 't14') { // camera with viewfinder corners
    rr(ctx, cx - 84, cy - 36, 168, 88, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    rr(ctx, cx - 26, cy - 52, 52, 18, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    ring(ctx, cx, cy + 8, 32, 3, C_HI); ring(ctx, cx, cy + 8, 20, 2.2, C_MD); disc(ctx, cx + 8, cy, 5, 'rgba(125,255,158,0.6)');
    disc(ctx, cx + 64, cy - 20, 5, C_MD); rr(ctx, cx - 72, cy - 24, 26, 12, 3); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
    var cs = [[-116, -62, 1, 1], [116, -62, -1, 1], [-116, 70, 1, -1], [116, 70, -1, -1]];
    for (i = 0; i < 4; i++) { line(ctx, cx + cs[i][0], cy + cs[i][1], cx + cs[i][0] + cs[i][2] * 26, cy + cs[i][1], 3, C_MD); line(ctx, cx + cs[i][0], cy + cs[i][1], cx + cs[i][0], cy + cs[i][1] + cs[i][3] * 26, 3, C_MD); }
  } else if (kind === 't15') { // bag with key, wallet, umbrella
    fillPoly(ctx, [[cx - 88, cy - 8], [cx - 6, cy - 8], [cx + 4, cy + 58], [cx - 78, cy + 58]], C_FILL2);
    poly(ctx, [[cx - 88, cy - 8], [cx - 6, cy - 8], [cx + 4, cy + 58], [cx - 78, cy + 58]], 2.4, C_HI, true);
    arc(ctx, cx - 47, cy - 8, 24, Math.PI, Math.PI * 2, 2.6, C_MD);
    rr(ctx, cx - 70, cy + 16, 46, 30, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    ring(ctx, cx + 48, cy - 26, 15, 2.6, C_HI);
    line(ctx, cx + 58, cy - 15, cx + 88, cy + 20, 3.4, C_HI);
    line(ctx, cx + 78, cy + 8, cx + 92, cy + 2, 3, C_MD); line(ctx, cx + 86, cy + 17, cx + 100, cy + 11, 3, C_MD);
    arc(ctx, cx + 62, cy + 58, 40, Math.PI, Math.PI * 2, 2.4, C_MD);
    for (i = 0; i < 4; i++) line(ctx, cx + 62, cy + 58, cx + 30 + i * 22, cy + 26 + Math.abs(i - 1.5) * 7, 1.4, C_DIM);
    line(ctx, cx + 62, cy + 58, cx + 62, cy + 74, 2.6, C_MD);
  } else if (kind === 't16') { // phone handset with signal arcs
    ctx.save(); ctx.translate(cx - 10, cy + 2); ctx.rotate(-0.85);
    rr(ctx, -58, -20, 116, 40, 18); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    rr(ctx, -58, -26, 30, 52, 8); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, 28, -26, 30, 52, 8); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
    for (i = 0; i < 3; i++) arc(ctx, cx + 52, cy - 34, 18 + i * 16, -Math.PI * 0.45, Math.PI * 0.25, 2.6, i === 2 ? C_DIM : C_HI);
    disc(ctx, cx + 52, cy - 34, 4, C_HI);
    textC(ctx, '緊急', cx - 72, cy + 56, 'bold 16px sans-serif', C_MD);
  } else if (kind === 't17') { // ekiben box with compartments and chopsticks
    rr(ctx, cx - 96, cy - 34, 176, 92, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, cx - 30, cy - 34, cx - 30, cy + 58, 2, C_MD); line(ctx, cx + 34, cy - 34, cx + 34, cy + 58, 2, C_MD);
    line(ctx, cx - 96, cy + 12, cx + 80, cy + 12, 2, C_MD);
    ring(ctx, cx - 63, cy - 11, 15, 2.2, C_MD); disc(ctx, cx - 63, cy - 11, 4, C_HI);
    for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx + 2, cy - 22 + i * 14, 22, 6, 0.3, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    ring(ctx, cx + 57, cy - 11, 13, 2.2, C_MD); ring(ctx, cx + 57, cy - 11, 7, 1.6, C_DIM);
    for (i = 0; i < 4; i++) disc(ctx, cx - 76 + i * 18, cy + 36, 6, 'rgba(64,255,94,0.4)');
    line(ctx, cx + 52, cy + 66, cx + 118, cy - 30, 3, C_MD); line(ctx, cx + 66, cy + 68, cx + 128, cy - 18, 3, C_MD);
  } else if (kind === 't18') { // station clock and platform sign
    ring(ctx, cx - 44, cy - 4, 52, 3, C_HI); ring(ctx, cx - 44, cy - 4, 44, 1.4, C_DIM);
    for (i = 0; i < 12; i++) { var a2 = i / 12 * Math.PI * 2; line(ctx, cx - 44 + Math.cos(a2) * 38, cy - 4 + Math.sin(a2) * 38, cx - 44 + Math.cos(a2) * 44, cy - 4 + Math.sin(a2) * 44, 2, C_MD); }
    line(ctx, cx - 44, cy - 4, cx - 44, cy - 38, 4, C_HI); line(ctx, cx - 44, cy - 4, cx - 16, cy + 10, 3.4, C_MD);
    disc(ctx, cx - 44, cy - 4, 4.5, C_HI);
    rr(ctx, cx + 34, cy - 44, 84, 40, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    textC(ctx, 'のりば', cx + 76, cy - 18, 'bold 17px sans-serif', C_HI);
    line(ctx, cx + 76, cy - 4, cx + 76, cy + 58, 3, C_DIM);
    line(ctx, cx - 116, cy + 62, cx + 124, cy + 62, 2, C_DIM);
  } else if (kind === 't19') { // coin locker bank
    rr(ctx, cx - 104, cy - 56, 208, 116, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 4; i++) {
      var lx = cx - 104 + i * 52;
      line(ctx, lx + 52, cy - 56, lx + 52, cy + 60, 2, C_MD);
      rr(ctx, lx + 8, cy - 44, 36, 14, 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
      ring(ctx, lx + 26, cy + 6, 8, 2.2, i === 1 ? C_HI : C_MD);
      disc(ctx, lx + 26, cy + 6, 2.6, i === 1 ? C_HI : C_DIM);
      if (i === 1) { rr(ctx, lx + 4, cy - 52, 44, 108, 4); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke(); }
    }
    line(ctx, cx - 104, cy + 24, cx + 104, cy + 24, 1.6, C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, d = page.data || {};
  if (kind === 'index') {
    islands(ctx, 0, 0, 1);
    var idx = page._idx || 0;
    for (i = 0; i < 20; i++) if (i !== idx) lanternPin(ctx, PINS[i][0], PINS[i][1], toolState(page, i), false);
    beam(ctx, 24, 184, PINS[idx][0], PINS[idx][1]);
    person(ctx, 24, 214, 13, C_MD);
    lanternPin(ctx, PINS[idx][0], PINS[idx][1], toolState(page, idx), true);
    rr(ctx, 10, 8, 168, 46, 8); ctx.fillStyle = 'rgba(6,34,15,0.88)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, TOOLS[idx], 22, 34, 'bold 19px sans-serif', C_HI);
    var st0 = null; try { st0 = page._load(); } catch (e) {}
    var ent = st0 && st0.tools && st0.tools['t' + ('0' + (idx + 1)).slice(-2)];
    text(ctx, '済み ' + (ent ? ent.done : 0) + ' / ' + TOTALS[idx], 22, 50, '12px sans-serif', C_MD);
    var sum = 0; for (i = 0; i < 19; i++) { var e2 = st0 && st0.tools && st0.tools['t' + ('0' + (i + 1)).slice(-2)]; if (e2) sum += e2.done; }
    line(ctx, 120, 216, 428, 216, 2.2, C_DIM);
    for (i = 0; i < 13; i++) line(ctx, 128 + i * 24, 211, 128 + i * 24, 221, 1.6, C_FAINT);
    var tx = 120 + 308 * Math.min(1, sum / 80);
    fillPoly(ctx, [[tx - 16, 208], [tx + 8, 216], [tx - 16, 224]], C_HI);
    text(ctx, '進み具合 ' + sum + '/80', 316, 204, '12px sans-serif', C_MD);
  } else if (kind === 't20') {
    islands(ctx, 18, 2, 0.9);
    for (i = 0; i < 20; i++) lanternPin(ctx, 18 + PINS[i][0] * 0.9, 2 + PINS[i][1] * 0.9, toolState(page, i), i === 19);
    var recs = recordsOf(page);
    rr(ctx, 10, 8, 196, 44, 8); ctx.fillStyle = 'rgba(6,34,15,0.88)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, '旅行記録 ' + recs.length + '件', 22, 36, 'bold 18px sans-serif', C_HI);
    var lit = 0; for (i = 0; i < 20; i++) if (toolState(page, i) === 2) lit++;
    text(ctx, '灯った提灯 ' + lit + ' / 20', 22, 50, '12px sans-serif', C_MD);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i], sx = 270 - (Math.min(recs.length, 6) - 1) * 30 + i * 60;
      ring(ctx, sx, 202, 17, 2.2, C_MD); ring(ctx, sx, 202, 12.5, 1.2, C_DIM);
      textC(ctx, String(r.kind || '').slice(0, 4), sx, 206, '10px sans-serif', C_HI);
    }
    if (!recs.length) textC(ctx, '記録はまだありません', 226, 206, '13px sans-serif', C_DIM);
  } else {
    var ti = parseInt(kind.slice(1), 10) - 1;
    islands(ctx, 0, 34, 0.36);
    lanternPin(ctx, PINS[ti][0] * 0.36, 34 + PINS[ti][1] * 0.36, toolState(page, ti), true);
    textC(ctx, TOOLS[ti], 82, 26, 'bold 14px sans-serif', C_HI);
    motif(ctx, kind, 306, (['t09', 't12', 't13', 't17'].indexOf(kind) >= 0) ? 70 : 78);
    var checkKinds = ['t01', 't02', 't03', 't04', 't05', 't06', 't08', 't10', 't14', 't15', 't19'];
    if (checkKinds.indexOf(kind) >= 0) {
      var items = page._items || [], marks = page._marks || [];
      wrapText(ctx, items[page._idx || 0] || d.big, 306, 160, 16, C_HI, 300, 21, true);
      stones(ctx, items.length, marks, page._idx || 0, 206);
    } else if (kind === 't07' || kind === 't18') {
      var target = kind === 't07' ? 5 : 4, count = page._count || 0;
      textC(ctx, d.big || (count + ' / ' + target), 306, 172, 'bold 30px sans-serif', C_HI);
      var flags = []; for (i = 0; i < target; i++) flags.push(i < count);
      stones(ctx, target, flags, Math.min(count, target - 1), 206);
    } else if (kind === 't11' || kind === 't16') {
      rr(ctx, 176, 140, 260, 44, 14); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
      fillPoly(ctx, [[216, 184], [200, 202], [240, 184]], C_FILL2);
      poly(ctx, [[216, 184], [200, 202], [240, 184]], 2, C_HI);
      wrapText(ctx, d.big, 306, 168, 16, C_HI, 244, 20, true);
      var spoken = 0; try { var st1 = page._load(); spoken = ((st1.spoken && st1.spoken[kind]) || []).length; } catch (e) {}
      for (i = 0; i < 4; i++) lanternPin(ctx, 250 + i * 38, 210, i < spoken ? 2 : 0, i === (page._idx || 0));
    } else { // quiz t09 t12 t13 t17
      wrapText(ctx, d.big, 306, 144, 15, C_HI, 292, 20, true);
      if (page._done) {
        wrapText(ctx, d.detail, 306, 196, 12, C_MD, 300, 16, false);
      } else {
        for (i = 0; i < 3; i++) {
          var ox = 206 + i * 100, hot = i === (page._oi || 0);
          lanternPin(ctx, ox, 188, hot ? 2 : 0, hot);
          wrapText(ctx, clean(d['r' + i]), ox, 214, 11, hot ? C_HI : C_DIM, 96, 13, hot);
        }
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
