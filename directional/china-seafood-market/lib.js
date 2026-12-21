import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored, never ledgered; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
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



// Crushed-ice stall section: a long ice table, the six stalls are seafood
// vignettes lying on the ice, the chosen one is lifted onto the scale pan
// at the table end and weighed (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var STALLS = ['活鱼摊', '虾蟹摊', '贝类摊', '干货摊', '冰鲜摊', '调料摊'];
function fish(ctx, x, y, s, c) {
  // fish body: two arcs meeting at tail, gill curve, eye, fins, scales
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 30 * s, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 16 * s, x + 22 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 28 * s, y, x + 22 * s, y + 4 * s);
  ctx.quadraticCurveTo(x - 6 * s, y + 16 * s, x - 30 * s, y); ctx.stroke();
  poly(ctx, [[x - 30 * s, y], [x - 44 * s, y - 13 * s], [x - 40 * s, y], [x - 44 * s, y + 13 * s]], 2, c, true); // tail
  arc(ctx, x + 12 * s, y, 10 * s, -1.1, 1.1, 1.8, C_DIM); // gill
  disc(ctx, x + 18 * s, y - 3 * s, 2.2 * s, c); // eye
  poly(ctx, [[x - 4 * s, y - 12 * s], [x + 4 * s, y - 20 * s], [x + 8 * s, y - 10 * s]], 1.8, c, true); // dorsal fin
  for (var i = 0; i < 3; i++) arc(ctx, x - 14 * s + i * 9 * s, y + 2 * s, 5 * s, -1.2, 1.2, 1.1, C_FAINT); // scales
}
function shrimp(ctx, x, y, s, c) {
  // curled shrimp: segmented arc body, tail fan, antennae, legs
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, 16 * s, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 10 * s, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  for (var i = 0; i < 4; i++) {
    var a = Math.PI * (1.05 + i * 0.3);
    line(ctx, x + Math.cos(a) * 10 * s, y + Math.sin(a) * 10 * s, x + Math.cos(a) * 16 * s, y + Math.sin(a) * 16 * s, 1.6, C_DIM);
  }
  poly(ctx, [[x - 16 * s, y - 4 * s], [x - 28 * s, y - 14 * s], [x - 24 * s, y - 2 * s], [x - 28 * s, y + 8 * s]], 1.8, c, true); // tail fan
  ctx.beginPath(); ctx.moveTo(x + 14 * s, y - 8 * s);
  ctx.quadraticCurveTo(x + 30 * s, y - 22 * s, x + 38 * s, y - 18 * s); ctx.stroke(); // antenna
  ctx.beginPath(); ctx.moveTo(x + 15 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 32 * s, y - 12 * s, x + 38 * s, y - 6 * s); ctx.stroke();
  disc(ctx, x + 13 * s, y - 9 * s, 2 * s, c);
  for (i = 0; i < 3; i++) line(ctx, x + (2 + i * 5) * s, y + 12 * s, x + (-2 + i * 5) * s, y + 20 * s, 1.4, C_DIM); // legs
}
function crab(ctx, x, y, s, c) {
  disc(ctx, x, y, 3, C_FILL2);
  ctx.beginPath(); ctx.ellipse ? ctx.ellipse(x, y, 18 * s, 12 * s, 0, 0, Math.PI * 2) : ctx.arc(x, y, 15 * s, 0, Math.PI * 2);
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  line(ctx, x - 14 * s, y - 4 * s, x + 14 * s, y - 4 * s, 1.2, C_DIM);
  // claws
  ring(ctx, x - 26 * s, y - 14 * s, 8 * s, 2, c);
  poly(ctx, [[x - 26 * s, y - 22 * s], [x - 18 * s, y - 26 * s], [x - 22 * s, y - 16 * s]], 1.8, c, true);
  ring(ctx, x + 26 * s, y - 14 * s, 8 * s, 2, c);
  poly(ctx, [[x + 26 * s, y - 22 * s], [x + 18 * s, y - 26 * s], [x + 22 * s, y - 16 * s]], 1.8, c, true);
  line(ctx, x - 16 * s, y - 6 * s, x - 24 * s, y - 10 * s, 2, c);
  line(ctx, x + 16 * s, y - 6 * s, x + 24 * s, y - 10 * s, 2, c);
  for (var i = 0; i < 3; i++) { // walking legs
    poly(ctx, [[x - 16 * s, y + i * 5 * s], [x - 28 * s, y + (2 + i * 5) * s], [x - 34 * s, y + (10 + i * 4) * s]], 1.8, c);
    poly(ctx, [[x + 16 * s, y + i * 5 * s], [x + 28 * s, y + (2 + i * 5) * s], [x + 34 * s, y + (10 + i * 4) * s]], 1.8, c);
  }
  disc(ctx, x - 5 * s, y - 9 * s, 2 * s, c); disc(ctx, x + 5 * s, y - 9 * s, 2 * s, c);
}
function shells(ctx, x, y, s, c) {
  // clam pile: fan shells with radial ribs
  var pos = [[-16, 6, 0.85], [14, 8, 0.8], [0, -6, 1.0]];
  for (var k = 0; k < 3; k++) {
    var cx = x + pos[k][0] * s, cy = y + pos[k][1] * s, r = 17 * s * pos[k][2];
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI * 2); ctx.stroke();
    line(ctx, cx - r, cy, cx + r, cy, 1.8, c);
    for (var i = 0; i <= 4; i++) {
      var a = Math.PI + i / 4 * Math.PI;
      line(ctx, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.1, C_DIM);
    }
    arc(ctx, cx, cy, r * 0.62, Math.PI, Math.PI * 2, 1.1, C_FAINT);
  }
}
function driedSquid(ctx, x, y, s, c) {
  // dried squid: flat triangle mantle, fin ears, tentacle strands, hanging string
  line(ctx, x, y - 30 * s, x, y - 18 * s, 1.4, C_DIM);
  poly(ctx, [[x, y - 20 * s], [x + 20 * s, y + 8 * s], [x - 20 * s, y + 8 * s]], 2.2, c, true);
  poly(ctx, [[x, y - 20 * s], [x - 24 * s, y - 12 * s], [x - 14 * s, y - 2 * s]], 1.8, c, true);
  poly(ctx, [[x, y - 20 * s], [x + 24 * s, y - 12 * s], [x + 14 * s, y - 2 * s]], 1.8, c, true);
  line(ctx, x, y - 18 * s, x, y + 8 * s, 1.2, C_DIM);
  for (var i = -2; i <= 2; i++) {
    ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + i * 6 * s, y + 8 * s);
    ctx.quadraticCurveTo(x + i * 8 * s, y + 18 * s, x + i * 5 * s, y + 26 * s); ctx.stroke();
  }
}
function beltFish(ctx, x, y, s, c) {
  // ribbon fish lying straight, pointed head, dorsal strip
  poly(ctx, [[x - 42 * s, y + 4 * s], [x + 26 * s, y - 6 * s], [x + 44 * s, y - 2 * s], [x + 26 * s, y + 6 * s], [x - 42 * s, y + 10 * s]], 2.2, c, true);
  line(ctx, x - 38 * s, y + 1 * s, x + 24 * s, y - 3 * s, 1.4, C_DIM);
  for (var i = 0; i < 6; i++) line(ctx, x - 32 * s + i * 10 * s, y - 1 * s, x - 28 * s + i * 10 * s, y + 7 * s, 1.1, C_FAINT);
  disc(ctx, x + 32 * s, y - 2 * s, 2 * s, c);
  poly(ctx, [[x + 40 * s, y - 2 * s], [x + 48 * s, y + 2 * s], [x + 38 * s, y + 4 * s]], 1.6, c, true);
}
function seasoning(ctx, x, y, s, c) {
  // seasoning packet with crimped edges and a shrimp mark
  rr(ctx, x - 20 * s, y - 24 * s, 40 * s, 48 * s, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  for (var i = 0; i < 5; i++) {
    line(ctx, x - 18 * s + i * 9 * s, y - 24 * s, x - 14 * s + i * 9 * s, y - 18 * s, 1.3, C_DIM);
    line(ctx, x - 18 * s + i * 9 * s, y + 24 * s, x - 14 * s + i * 9 * s, y + 18 * s, 1.3, C_DIM);
  }
  shrimp(ctx, x, y + 2 * s, 0.55 * s, c);
}
function stallItem(ctx, i, x, y, s, c) {
  if (i === 0) fish(ctx, x, y, s, c);
  else if (i === 1) { shrimp(ctx, x - 14 * s, y - 4 * s, 0.8 * s, c); crab(ctx, x + 20 * s, y + 8 * s, 0.62 * s, c); }
  else if (i === 2) shells(ctx, x, y, s, c);
  else if (i === 3) driedSquid(ctx, x, y, s, c);
  else if (i === 4) beltFish(ctx, x, y, s, c);
  else seasoning(ctx, x, y, s, c);
}
function iceTable(ctx, x0, x1, yTop, yBot) {
  // table body in section, crushed-ice texture on top
  fillPoly(ctx, [[x0, yTop], [x1, yTop], [x1 - 8, yBot], [x0 + 8, yBot]], C_FILL);
  poly(ctx, [[x0, yTop], [x1, yTop], [x1 - 8, yBot], [x0 + 8, yBot]], 2.2, 'rgba(64,255,94,0.6)', true);
  var i, j;
  for (i = 0; i < 26; i++) { // ice chunks: small triangles, deterministic scatter
    var x = x0 + 12 + (i * 53) % (x1 - x0 - 24);
    var y = yTop + 6 + (i * 29) % Math.max(10, (yBot - yTop - 16));
    var r = 3 + (i % 3) * 2;
    poly(ctx, [[x - r, y + r * 0.6], [x, y - r], [x + r, y + r * 0.6]], 1.1, i % 2 ? C_FAINT : 'rgba(64,255,94,0.32)', true);
  }
  for (j = 0; j < 4; j++) line(ctx, x0 + 16, yTop + 18 + j * 14, x1 - 16, yTop + 14 + j * 14, 1, 'rgba(64,255,94,0.14)');
}
function scalePan(ctx, x, y, s, c, needle) {
  // hanging scale: hook, chains, pan arc, dial with needle
  line(ctx, x, y - 58 * s, x, y - 34 * s, 2.2, c);
  ring(ctx, x, y - 62 * s, 5 * s, 2, c);
  ring(ctx, x, y - 26 * s, 13 * s, 2.2, c); // dial
  var a = -Math.PI / 2 + needle * 1.9;
  line(ctx, x, y - 26 * s, x + Math.cos(a) * 10 * s, y - 26 * s + Math.sin(a) * 10 * s, 2.4, C_HI);
  disc(ctx, x, y - 26 * s, 2.4 * s, c);
  for (var i = 0; i <= 4; i++) {
    var ta = -Math.PI / 2 - 0.95 + i * 0.475;
    line(ctx, x + Math.cos(ta) * 10 * s, y - 26 * s + Math.sin(ta) * 10 * s, x + Math.cos(ta) * 13 * s, y - 26 * s + Math.sin(ta) * 13 * s, 1.4, C_DIM);
  }
  line(ctx, x - 6 * s, y - 14 * s, x - 34 * s, y + 16 * s, 1.8, c); // chains
  line(ctx, x + 6 * s, y - 14 * s, x + 34 * s, y + 16 * s, 1.8, c);
  line(ctx, x, y - 13 * s, x, y + 18 * s, 1.4, C_DIM);
  arc(ctx, x, y + 2 * s, 36 * s, Math.PI * 0.08, Math.PI * 0.92, 3, c); // pan
  line(ctx, x - 35 * s, y + 11 * s, x + 35 * s, y + 11 * s, 1.6, C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    // awning stripes + hanging lamps
    for (i = 0; i < 9; i++) {
      var ax = 8 + i * 50;
      poly(ctx, [[ax, 10], [ax + 50, 10], [ax + 42, 30], [ax + 8, 30]], 1.6, i % 2 ? C_FAINT : 'rgba(64,255,94,0.35)', true);
    }
    for (i = 0; i < 3; i++) {
      var lx = 76 + i * 150;
      line(ctx, lx, 30, lx, 44, 1.6, C_DIM);
      poly(ctx, [[lx - 10, 56], [lx, 42], [lx + 10, 56]], 1.8, C_MD, true);
      disc(ctx, lx, 58, 3, C_HI);
    }
    iceTable(ctx, 10, 348, 150, 212);
    // six stalls on the ice, two rows of three
    for (i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var x = 66 + col * 112, y = row === 0 ? 96 : 172;
      var hot = i === idx;
      if (row === 0) { // back row stands on a raised ice shelf
        line(ctx, x - 48, 122, x + 48, 122, 2, 'rgba(64,255,94,0.5)');
        line(ctx, x - 42, 122, x - 42, 150, 1.6, 'rgba(64,255,94,0.4)');
        line(ctx, x + 42, 122, x + 42, 150, 1.6, 'rgba(64,255,94,0.4)');
        for (var k = 0; k < 5; k++) poly(ctx, [[x - 40 + k * 20, 122], [x - 34 + k * 20, 114], [x - 28 + k * 20, 122]], 1.1, C_FAINT, true);
      }
      if (hot) ring(ctx, x, y, 42, 1.6, 'rgba(125,255,158,0.55)');
      stallItem(ctx, i, x, y, hot ? 0.95 : 0.8, hot ? C_HI : C_MD);
      textC(ctx, STALLS[i], x, y + 44, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    // chosen piece lifted to the scale at the table end
    scalePan(ctx, 402, 128, 1.0, C_MD, 0.55);
    stallItem(ctx, idx, 402, 128, 0.62, C_HI);
    textC(ctx, STALLS[idx], 402, 196, 'bold 14px sans-serif', C_HI);
    textC(ctx, '转头选摊 · 点头确认', 402, 216, '11px sans-serif', C_DIM);
  } else if (kind === 'detail') {
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var n = page._n || 0;
    iceTable(ctx, 16, 436, 186, 224);
    // big scale pan centre with the chosen piece enlarged
    scalePan(ctx, 226, 128, 1.35, C_MD, n / 4);
    stallItem(ctx, sel, 226, 134, 1.05, C_HI);
    textC(ctx, STALLS[sel] + ' ' + n + ' / 4', 226, 30, 'bold 18px sans-serif', C_HI);
    // four check tags hanging under the pan rim
    var stepNames = ['看今日', '挑', '确认新鲜', '付钱记一笔'];
    for (i = 0; i < 4; i++) {
      var tx = 86 + i * 94, doneTag = i < n, cur = i === n;
      line(ctx, tx, 176, tx, 190, 1.4, C_DIM);
      rr(ctx, tx - 40, 190, 80, 24, 4);
      ctx.fillStyle = cur ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = cur ? C_HI : (doneTag ? C_MD : C_DIM); ctx.lineWidth = cur ? 2.2 : 1.6; ctx.stroke();
      textC(ctx, (doneTag ? '✓ ' : '') + stepNames[i], tx, 206, (cur ? 'bold ' : '') + '12px sans-serif', cur ? C_HI : (doneTag ? C_MD : C_DIM));
    }
    if (n >= 4) { // confirmation stamp over the pan
      ring(ctx, 336, 92, 26, 2.6, C_HI);
      ring(ctx, 336, 92, 21, 1.4, C_HI);
      textC(ctx, '买完', 336, 98, 'bold 16px sans-serif', C_HI);
    }
    // current step text from page data rows
    var curText = '';
    if (page.data && n < 4) curText = String(page.data['r' + n] || '').replace(/^> /, '');
    if (curText) text(ctx, curText, 16, 54, 'bold 15px sans-serif', C_MD);
  } else {
    var recs = recordsOf(page);
    textC(ctx, '买完记录 ' + recs.length + ' 次', 226, 34, 'bold 16px sans-serif', C_HI);
    iceTable(ctx, 16, 436, 120, 212);
    if (!recs.length) textC(ctx, '冰台还空着 · 买完一摊记一件', 226, 92, '13px sans-serif', C_DIM);
    var show = Math.min(recs.length, 12);
    for (i = 0; i < show; i++) {
      var r = recs[recs.length - 1 - i];
      var si = STALLS.indexOf(r.item); if (si < 0) si = i % 6;
      var col2 = i % 6, row2 = Math.floor(i / 6);
      var x2 = 56 + col2 * 68, y2 = row2 === 0 ? 160 : 196;
      stallItem(ctx, si, x2, y2, 0.7, i === 0 ? C_HI : C_MD);
      if (row2 === 0) textC(ctx, STALLS[si], x2, y2 - 36, '10px sans-serif', C_DIM);
    }
    // fill gauge: how full the ice table is (12 pieces = full)
    rr(ctx, 126, 220, 200, 8, 4); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke();
    var fillW = Math.min(1, recs.length / 12) * 196;
    if (fillW > 2) { rr(ctx, 128, 222, fillW, 4, 2); ctx.fillStyle = C_MD; ctx.fill(); }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
