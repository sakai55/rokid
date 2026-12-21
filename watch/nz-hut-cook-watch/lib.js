import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix and is ignored outright (never
// recorded, never executed); keydown records, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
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


// Tramping hut interior: a timber wall fills the scene, bunk beds stand at
// the left, billy pots hang from a rail, and the six cookers are six pots
// along the top of the wood stove -- the chosen pot steams (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var SHORT = ['Soup Pot', 'Rice Pot', 'Kettle', 'Pasta Pot', 'Stew', 'Porridge'];
var MINS = [30, 25, 5, 12, 40, 20];
function shortName(name) {
  var s = String(name || '');
  var i = s.indexOf(' - ');
  return i >= 0 ? s.slice(i + 3) : s;
}
function timberWall(ctx) {
  var i, y;
  // horizontal weatherboard planks with shadow gaps and knots
  for (y = 14; y < 228; y += 24) {
    line(ctx, 0, y, 452, y, 1.4, 'rgba(64,255,94,0.22)');
    line(ctx, 0, y + 3, 452, y + 3, 1, C_FAINT);
  }
  // vertical studs
  for (i = 0; i < 7; i++) line(ctx, 34 + i * 66, 0, 34 + i * 66, 228, 1, 'rgba(64,255,94,0.12)');
  // plank knots
  var knots = [[70, 38], [196, 62], [330, 38], [128, 110], [414, 86], [250, 134], [58, 182]];
  for (i = 0; i < knots.length; i++) {
    ring(ctx, knots[i][0], knots[i][1], 3.4, 1.1, 'rgba(64,255,94,0.3)');
    disc(ctx, knots[i][0], knots[i][1], 1.1, 'rgba(64,255,94,0.35)');
  }
  // floor boards at the foot of the wall
  fillPoly(ctx, [[0, 228], [452, 228], [452, 214], [0, 214]], C_FILL);
  line(ctx, 0, 214, 452, 214, 1.6, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 9; i++) line(ctx, 20 + i * 52, 228, 8 + i * 52, 214, 1, C_FAINT);
}
function bunkBeds(ctx, x, y, w) {
  var lvl, i;
  // two stacked bunks: posts, mattresses, pillows, striped blankets, ladder
  for (lvl = 0; lvl < 2; lvl++) {
    var by = y + lvl * 74;
    line(ctx, x, by - 34, x, by + 16, 3, 'rgba(64,255,94,0.65)');
    line(ctx, x + w, by - 34, x + w, by + 16, 3, 'rgba(64,255,94,0.65)');
    disc(ctx, x, by - 37, 3, C_DIM); disc(ctx, x + w, by - 37, 3, C_DIM);
    // mattress and base slats
    rr(ctx, x - 2, by, w + 4, 11, 3); ctx.fillStyle = C_FILL2; ctx.fill();
    ctx.strokeStyle = 'rgba(64,255,94,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    for (i = 1; i < 5; i++) line(ctx, x + i * w / 5, by + 13, x + i * w / 5, by + 17, 1.6, C_DIM);
    line(ctx, x - 2, by + 17, x + w + 2, by + 17, 2, 'rgba(64,255,94,0.55)');
    // pillow at the head end, blanket folded over the rest
    rr(ctx, x + 3, by - 9, 22, 10, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    poly(ctx, [[x + 30, by], [x + 34, by - 8], [x + w - 3, by - 8], [x + w - 1, by]], 1.8, 'rgba(64,255,94,0.75)');
    for (i = 0; i < 3; i++) line(ctx, x + 40 + i * 14, by - 8, x + 38 + i * 14, by, 1.2, C_FAINT);
  }
  // legs under the lower bunk, down to the floor boards
  line(ctx, x, y + 91, x, y + 136, 3, 'rgba(64,255,94,0.65)');
  line(ctx, x + w, y + 91, x + w, y + 136, 3, 'rgba(64,255,94,0.65)');
  // ladder up the right post
  line(ctx, x + w + 9, y - 30, x + w + 9, y + 136, 2.2, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 7; i++) line(ctx, x + w, y - 18 + i * 22, x + w + 9, y - 18 + i * 22, 2, 'rgba(64,255,94,0.6)');
}
function hangingBillies(ctx, x0, y) {
  var i;
  // rail with hooks; three billy pots hang by their wire handles
  line(ctx, x0 - 8, y, x0 + 118, y, 2.6, 'rgba(64,255,94,0.65)');
  for (i = 0; i < 3; i++) {
    var cx = x0 + 16 + i * 44, top = y + 20 + (i % 2) * 7;
    line(ctx, cx, y, cx, y + 6, 1.8, C_DIM);
    arc(ctx, cx, top + 2, 11, Math.PI, Math.PI * 2, 1.6, 'rgba(64,255,94,0.6)'); // wire handle
    rr(ctx, cx - 13, top, 26, 24, 3); ctx.fillStyle = C_FILL; ctx.fill();
    ctx.strokeStyle = 'rgba(64,255,94,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, cx - 13, top + 7, cx + 13, top + 7, 1.2, C_FAINT); // lid seam
    disc(ctx, cx, top - 2, 2.2, C_DIM); // lid knob
  }
}
function hutWindow(ctx, x, y) {
  // small hut window: night ridge and stars outside, cross frame inside
  rr(ctx, x, y, 74, 56, 3); ctx.fillStyle = '#03170a'; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
  poly(ctx, [[x + 2, y + 44], [x + 24, y + 20], [x + 40, y + 36], [x + 56, y + 16], [x + 72, y + 40]], 1.6, 'rgba(64,255,94,0.55)');
  ring(ctx, x + 60, y + 12, 5, 1.6, C_MD);
  disc(ctx, x + 14, y + 12, 1.4, C_MD); disc(ctx, x + 32, y + 9, 1.2, C_DIM); disc(ctx, x + 46, y + 26, 1.2, C_DIM);
  line(ctx, x + 37, y, x + 37, y + 56, 2, 'rgba(64,255,94,0.6)');
  line(ctx, x, y + 28, x + 74, y + 28, 2, 'rgba(64,255,94,0.6)');
}
function woodStove(ctx, x, topY, w) {
  var i;
  // flue pipe rising from the back right of the stove top
  line(ctx, x + w - 26, topY, x + w - 26, 6, 3, 'rgba(64,255,94,0.55)');
  line(ctx, x + w - 12, topY, x + w - 12, 6, 3, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 4; i++) line(ctx, x + w - 26, 26 + i * 34, x + w - 12, 26 + i * 34, 1.4, C_FAINT);
  // stove body, top plate and legs
  rr(ctx, x, topY, w, 58, 4); ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, x - 4, topY, x + w + 4, topY, 4, C_MD);
  line(ctx, x + 14, topY + 58, x + 10, topY + 72, 3, 'rgba(64,255,94,0.65)');
  line(ctx, x + w - 14, topY + 58, x + w - 10, topY + 72, 3, 'rgba(64,255,94,0.65)');
  // rivets along the top edge
  for (i = 0; i < 8; i++) disc(ctx, x + 16 + i * (w - 32) / 7, topY + 8, 1.6, C_DIM);
  // firebox door with flames and a latch, ash lip below
  var fx = x + w / 2 - 34, fy = topY + 22;
  rr(ctx, fx, fy, 68, 30, 5); ctx.fillStyle = '#03170a'; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  for (i = 0; i < 4; i++) {
    var bx = fx + 12 + i * 15;
    poly(ctx, [[bx - 5, fy + 26], [bx, fy + 9 + (i % 2) * 5], [bx + 5, fy + 26]], 1.8, i % 2 ? C_MD : C_HI);
  }
  line(ctx, fx + 8, fy + 27, fx + 60, fy + 27, 3, 'rgba(64,255,94,0.6)'); // burning log
  ring(ctx, fx + 76, fy + 15, 5, 2, C_DIM); // door latch ring
  // split firewood stacked beside the stove
  for (i = 0; i < 3; i++) {
    var lx = x + 12 + (i % 2) * 8, ly = topY + 44 - Math.floor(i / 2) * 11;
    rr(ctx, lx, ly, 42, 9, 4); ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    ring(ctx, lx + 38, ly + 4.5, 3, 1.1, C_FAINT);
  }
}
function pot(ctx, cx, baseY, w, h, kind, hot) {
  var c = hot ? C_HI : 'rgba(64,255,94,0.8)';
  var top = baseY - h, i;
  if (kind === 2) {
    // kettle: squat body, spout, arched handle
    poly(ctx, [[cx - w / 2, baseY], [cx - w / 2 + 3, top + 8], [cx + w / 2 - 3, top + 8], [cx + w / 2, baseY]], 2.2, c, true);
    poly(ctx, [[cx + w / 2 - 4, top + 14], [cx + w / 2 + 11, top + 2], [cx + w / 2 + 3, top + 20]], 2, c);
    arc(ctx, cx, top + 10, w / 2 - 2, Math.PI, Math.PI * 2, 2, c);
    disc(ctx, cx, top + 2, 2.6, c);
  } else if (kind === 4) {
    // stew cauldron: round belly on three short legs, bail handle
    ctx.beginPath(); ctx.arc(cx, top + h * 0.42, w / 2, Math.PI * 0.08, Math.PI * 0.92);
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, cx - w / 2, top + h * 0.42, cx + w / 2, top + h * 0.42, 2.2, c);
    arc(ctx, cx, top + h * 0.42, w / 2 + 3, Math.PI, Math.PI * 2, 1.7, c);
    line(ctx, cx - w / 3, baseY - 6, cx - w / 3 - 3, baseY, 2.2, c);
    line(ctx, cx + w / 3, baseY - 6, cx + w / 3 + 3, baseY, 2.2, c);
    line(ctx, cx, baseY - 4, cx, baseY, 2.2, c);
  } else if (kind === 5) {
    // porridge pan: shallow, long handle to the right
    poly(ctx, [[cx - w / 2, top + 6], [cx - w / 2 + 5, baseY], [cx + w / 2 - 5, baseY], [cx + w / 2, top + 6]], 2.2, c, true);
    line(ctx, cx + w / 2, top + 8, cx + w / 2 + 16, top + 3, 2.6, c);
    disc(ctx, cx + w / 2 + 18, top + 3, 2.4, c);
    wave(ctx, top + 10, cx - w / 2 + 5, cx + w / 2 - 5, hot ? C_MD : C_DIM, 1.4, 2);
  } else {
    // billy pot (soup / rice / pasta): straight sides, lid, wire handle
    var inset = kind === 3 ? 5 : 2;
    poly(ctx, [[cx - w / 2 + inset, baseY], [cx - w / 2, top + 6], [cx + w / 2, top + 6], [cx + w / 2 - inset, baseY]], 2.2, c, true);
    line(ctx, cx - w / 2 - 2, top + 6, cx + w / 2 + 2, top + 6, 2.4, c); // lid rim
    arc(ctx, cx, top + 6, w / 2 - 4, Math.PI, Math.PI * 2, 1.5, hot ? C_MD : C_DIM); // wire handle
    disc(ctx, cx, top + 1, 2.4, c); // lid knob
    for (i = 1; i <= 2; i++) line(ctx, cx - w / 2 + 3, top + 6 + i * h / 3, cx + w / 2 - 3, top + 6 + i * h / 3, 1, C_FAINT);
  }
  if (hot) ring(ctx, cx, baseY - h / 2, Math.max(w, h) * 0.72, 1.5, 'rgba(125,255,158,0.55)');
}
function steamPlume(ctx, cx, y, height, dense) {
  var n = dense ? 5 : 3, i;
  for (i = 0; i < n; i++) {
    var off = (i - (n - 1) / 2) * 11;
    steam(ctx, cx + off, y, height * (1 - Math.abs(i - (n - 1) / 2) * 0.16), i % 2 ? 'rgba(125,255,158,0.75)' : C_MD, 2.2);
  }
}
function mug(ctx, cx, baseY, hot) {
  var c = hot ? C_HI : 'rgba(64,255,94,0.85)';
  // enamel mug: tapered body, rim, handle, saucer, steam
  poly(ctx, [[cx - 17, baseY - 34], [cx - 14, baseY - 4], [cx + 14, baseY - 4], [cx + 17, baseY - 34]], 2.2, c, true);
  line(ctx, cx - 18, baseY - 34, cx + 18, baseY - 34, 2.6, c);
  arc(ctx, cx + 20, baseY - 19, 9, -Math.PI / 2, Math.PI / 2, 2.2, c);
  line(ctx, cx - 22, baseY, cx + 22, baseY, 2.2, c); // saucer
  wave(ctx, baseY - 38, cx - 12, cx + 12, hot ? C_MD : C_DIM, 1.4, 2);
  steam(ctx, cx - 6, baseY - 40, 20, 'rgba(125,255,158,0.7)', 1.8);
  steam(ctx, cx + 6, baseY - 40, 26, C_MD, 1.8);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    timberWall(ctx);
    bunkBeds(ctx, 10, 78, 84);
    hutWindow(ctx, 122, 18);
    hangingBillies(ctx, 316, 22);
    var idx = page._idx || 0;
    // chosen cooker named in the gap between window and hanging billies,
    // clear of the steam plume rising off its pot
    textC(ctx, SHORT[idx] + ' - ' + MINS[idx] + 'm', 256, 34, 'bold 14px sans-serif', C_HI);
    textC(ctx, 'on the hut stove', 256, 52, '11px sans-serif', C_DIM);
    woodStove(ctx, 118, 152, 322);
    // six cookers as six pots along the stove top; the chosen one steams
    for (i = 0; i < 6; i++) {
      var cx = 148 + i * 52, hot = i === idx;
      var h = [40, 34, 34, 44, 38, 26][i];
      if (hot) steamPlume(ctx, cx, 152 - h - 4, 34, true);
      pot(ctx, cx, 152, 38, h, i, hot);
      textC(ctx, MINS[i] + 'm', cx, 170, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  } else if (kind === 'watch') {
    timberWall(ctx);
    bunkBeds(ctx, 4, 84, 62);
    hangingBillies(ctx, 330, 12);
    var st = null; try { st = page._load(); } catch (e) {}
    var timers = (st && st.timers) || [null, null, null];
    var slot = (typeof page._slot === 'number') ? page._slot : 1;
    var sel = (typeof page._sel === 'number') ? page._sel : 0;
    text(ctx, page._sensorOk ? 'HEAD SLOT ON' : 'HEAD SENSOR OFF', 84, 24, '11px sans-serif', page._sensorOk ? C_MD : C_DIM);
    if (page._sensorOk) disc(ctx, 76, 20, 3.4, C_HI);
    woodStove(ctx, 84, 168, 356);
    // three timer slots are three big pots on the stove; steam height is
    // the remaining fraction, a done pot boils over with a dense plume
    for (i = 0; i < 3; i++) {
      var px = 150 + i * 118, t = timers[i], hot = i === slot;
      var kindI = t ? SHORT.indexOf(shortName(t.name)) : sel;
      if (kindI < 0) kindI = 0;
      var rem = t ? page._remain(t) : null;
      if (t && rem > 0) {
        var frac = Math.max(0.06, Math.min(1, rem / t.mins));
        steamPlume(ctx, px, 116, 18 + frac * 52, false);
        arc(ctx, px, 140, 40, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 3, hot ? C_HI : C_MD);
      } else if (t) {
        steamPlume(ctx, px, 112, 62, true);
        ring(ctx, px, 140, 42, 2.4, C_HI);
      }
      pot(ctx, px, 168, 62, 52, kindI, hot);
      // slot marker: triangle of light over the head-chosen pot
      if (hot) fillPoly(ctx, [[px - 8, 66], [px + 8, 66], [px, 78]], C_HI);
      ctx.fillStyle = C_FILL; ctx.fillRect(px - 34, 176, 68, 34);
      textC(ctx, 'SLOT ' + (i + 1), px, 188, (hot ? 'bold 11px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (!t) {
        textC(ctx, 'empty', px, 104, '12px sans-serif', C_DIM);
        if (hot) textC(ctx, SHORT[sel] + ' ' + MINS[sel] + 'm', px, 88, 'bold 12px sans-serif', C_HI);
      } else if (rem <= 0) {
        textC(ctx, 'DONE!', px, 92, 'bold 16px sans-serif', C_HI);
        textC(ctx, shortName(t.name), px, 204, '11px sans-serif', C_MD);
      } else {
        textC(ctx, rem + ' min left', px, 92, 'bold 14px sans-serif', hot ? C_HI : C_MD);
        textC(ctx, shortName(t.name), px, 204, '11px sans-serif', C_MD);
      }
    }
  } else {
    // record: finished dishes served as a row of steaming mugs on the
    // hut table, hanging billies and the stove behind
    timberWall(ctx);
    bunkBeds(ctx, 8, 80, 76);
    hangingBillies(ctx, 322, 20);
    hutWindow(ctx, 108, 16);
    var recs = recordsOf(page);
    textC(ctx, recs.length + (recs.length === 1 ? ' dish served' : ' dishes served'), 292, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No finished cooking yet', 292, 58, '13px sans-serif', C_DIM);
    // hut table: thick top, legs, bench in front
    line(ctx, 104, 172, 444, 172, 5, C_MD);
    line(ctx, 118, 175, 112, 214, 3, 'rgba(64,255,94,0.65)');
    line(ctx, 430, 175, 436, 214, 3, 'rgba(64,255,94,0.65)');
    line(ctx, 104, 202, 444, 202, 3, 'rgba(64,255,94,0.45)');
    line(ctx, 130, 202, 126, 216, 2.4, C_DIM);
    line(ctx, 418, 202, 422, 216, 2.4, C_DIM);
    var last = recs.slice(-6).reverse();
    for (i = 0; i < last.length; i++) {
      var mx = 138 + i * 56;
      mug(ctx, mx, 170, i === 0);
      var nm = shortName(last[i].item).split(' ');
      textC(ctx, nm[0] || '', mx, 190, (i === 0 ? 'bold 10px' : '10px') + ' sans-serif', i === 0 ? C_HI : C_MD);
      if (nm[1]) textC(ctx, nm[1], mx, 201, '10px sans-serif', C_DIM);
    }
    if (!last.length) mug(ctx, 274, 170, false);
    if (recs.length > 6) textC(ctx, '+ ' + (recs.length - 6) + ' earlier', 274, 100, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
