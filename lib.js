import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored, never recorded; auto-repeat keydown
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


// Samgyeopsal grill in section: a round iron pan seen from above-front,
// six cuts are meat strips sizzling on it, fat runs to the rim groove and
// the drain hole, the chosen strip is flipped by tongs to its seared face
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['삼겹살', '목살', '소고기', '새우', '버섯', '김치'];
var SECS = [600, 540, 420, 300, 240, 180];
// strip centres on the pan: two columns of three, slight fan angles
var POS = [[130, 106, -0.08], [130, 148, 0.05], [130, 190, -0.04],
           [322, 106, 0.06], [322, 148, -0.05], [322, 190, 0.08]];
function ellipse(ctx, cx, cy, rx, ry, w, color, fill) {
  var pts = [], i;
  for (i = 0; i <= 40; i++) { var a = i / 40 * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  if (fill) fillPoly(ctx, pts, fill);
  poly(ctx, pts, w, color, true);
}
function strip(ctx, i, hot, prog) {
  var cx = POS[i][0], cy = POS[i][1] - (hot ? 7 : 0), ang = POS[i][2] + (hot ? -0.16 : 0);
  var L2 = 57, W2 = 12, ca = Math.cos(ang), sa = Math.sin(ang);
  function pt(u, v) { return [cx + u * ca - v * sa, cy + u * sa + v * ca]; }
  var corners = [pt(-L2, -W2), pt(L2, -W2), pt(L2, W2), pt(-L2, W2)];
  // shrimp and mushroom and kimchi get their own silhouettes
  if (i === 3) { // shrimp curl
    arc(ctx, cx, cy, 16, 0.4, 5.4, hot ? 8 : 6, hot ? C_HI : C_MD);
    arc(ctx, cx, cy, 16, 0.4, 5.4, 2, 'rgba(0,0,0,0.55)');
    for (var k = 0; k < 5; k++) { var a = 0.8 + k * 0.95; line(ctx, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 1.6, 'rgba(0,0,0,0.5)'); }
    poly(ctx, [[cx + 14, cy - 11], [cx + 28, cy - 20], [cx + 20, cy - 2]], 2, hot ? C_HI : C_MD);
  } else if (i === 4) { // mushroom cap and stem
    arc(ctx, cx, cy + 4, 24, Math.PI, Math.PI * 2, hot ? 7 : 5, hot ? C_HI : C_MD);
    line(ctx, cx - 24, cy + 4, cx + 24, cy + 4, 2.4, hot ? C_HI : C_MD);
    for (var g = -2; g <= 2; g++) line(ctx, cx + g * 11, cy + 4, cx + g * 8, cy - 12, 1.2, C_DIM);
    fillPoly(ctx, [[cx - 8, cy + 4], [cx + 8, cy + 4], [cx + 12, cy + 20], [cx - 12, cy + 20]], hot ? C_FILL2 : C_FILL);
    poly(ctx, [[cx - 8, cy + 4], [cx + 8, cy + 4], [cx + 12, cy + 20], [cx - 12, cy + 20]], 1.8, hot ? C_HI : C_MD, true);
  } else if (i === 5) { // kimchi leaf folds
    for (var f = 0; f < 4; f++) {
      var y0 = cy - 13 + f * 9;
      wave(ctx, y0, cx - 50, cx + 50, f % 2 ? (hot ? C_HI : C_MD) : C_DIM, hot ? 3.4 : 2.6, 4);
    }
    line(ctx, cx - 50, cy - 16, cx - 50, cy + 16, 2, hot ? C_HI : C_MD);
  } else { // meat strip: fat stripes, or seared face with grill marks when flipped
    fillPoly(ctx, corners, hot ? C_FILL2 : C_FILL);
    poly(ctx, corners, hot ? 2.6 : 1.8, hot ? C_HI : C_MD, true);
    var u;
    if (hot) {
      for (u = -46; u <= 46; u += 14) { var p1 = pt(u, -W2 + 2), p2 = pt(u + 10, W2 - 2); line(ctx, p1[0], p1[1], p2[0], p2[1], 3.2, 'rgba(125,255,158,0.75)'); }
      for (u = -50; u <= 50; u += 18) { var q = pt(u, 0); disc(ctx, q[0], q[1], 2.2, C_HI); }
    } else {
      for (u = -48; u <= 48; u += 16) { var a1 = pt(u, -W2 + 2), a2 = pt(u + 6, W2 - 2); line(ctx, a1[0], a1[1], a2[0], a2[1], u % 40 === 0 ? 4.5 : 2, 'rgba(125,255,158,0.5)'); }
    }
  }
  if (hot) { // tongs gripping the flipped strip from top right
    line(ctx, cx + 52, cy - 10, cx + 104, cy - 54, 3, C_HI);
    line(ctx, cx + 50, cy + 3, cx + 98, cy - 38, 3, C_MD);
    ring(ctx, cx + 108, cy - 58, 6, 2, C_DIM);
  }
  // sizzle bubbles along the strip
  for (var b = 0; b < 4; b++) ring(ctx, cx - 42 + b * 28 + (i * 7) % 9, cy + 17, 2.4, 1.1, 'rgba(125,255,158,0.55)');
}
function stripLabel(ctx, i, hot, prog) {
  var cx = POS[i][0], cy = POS[i][1] - (hot ? 7 : 0);
  textC(ctx, NAMES[i], cx - 36, cy - 19, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  textC(ctx, SECS[i] + '초', hot ? cx - 36 : cx + 40, hot ? cy - 36 : cy - 19, '11px sans-serif', hot ? C_HI : C_DIM);
  if (prog !== null && prog !== undefined) {
    line(ctx, cx - 52, cy + 24, cx + 52, cy + 24, 2.4, C_FAINT);
    line(ctx, cx - 52, cy + 24, cx - 52 + 104 * Math.min(1, Math.max(0, prog)), cy + 24, 3, prog >= 1 ? C_HI : C_MD);
  }
}
function pan(ctx) {
  var i;
  // burner flames under the pan rim
  for (i = 0; i < 9; i++) {
    var x = 78 + i * 37, h = 12 + (i % 3) * 5;
    poly(ctx, [[x - 8, 222], [x, 222 - h], [x + 8, 222]], 2, i % 2 ? C_MD : C_DIM);
  }
  line(ctx, 52, 224, 400, 224, 3, C_DIM); // stove ring
  ellipse(ctx, 226, 150, 204, 66, 3, C_MD, C_FILL);       // pan body
  ellipse(ctx, 226, 148, 188, 57, 1.6, 'rgba(64,255,94,0.55)'); // grease groove
  ellipse(ctx, 226, 148, 172, 50, 1.2, C_FAINT);          // cooking surface
  // fat running along the groove to the drain hole at lower right
  for (i = 0; i < 7; i++) { var a = 0.35 + i * 0.32; disc(ctx, 226 + Math.cos(a) * 180, 148 + Math.sin(a) * 54, 2.6, 'rgba(125,255,158,0.8)'); }
  ring(ctx, 398, 186, 7, 2.4, C_HI); disc(ctx, 398, 186, 2.6, C_HI); // drain
  line(ctx, 402, 192, 420, 212, 2, C_DIM); disc(ctx, 422, 216, 3, C_MD); // drip
  // pan handles
  arc(ctx, 20, 150, 13, Math.PI * 0.5, Math.PI * 1.5, 3, C_MD);
  arc(ctx, 432, 150, 13, -Math.PI * 0.5, Math.PI * 0.5, 3, C_MD);
}
function timersOf(page) {
  try { var st = page._load(); return (st && st.timers) || {}; } catch (e) { return {}; }
}
function progOf(timers, i) {
  var t = timers[String(i)]; if (!t) return null;
  return (Date.now() - t.startAt) / (t.secs * 1000);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, idx = page._idx || 0;
  if (kind === 'index') {
    textC(ctx, NAMES[idx] + ' · ' + SECS[idx] + '초', 226, 30, 'bold 20px sans-serif', C_HI);
    text(ctx, '← 고개', 10, 30, '12px sans-serif', C_DIM);
    text(ctx, '고개 →', 398, 30, '12px sans-serif', C_DIM);
    pan(ctx);
    for (i = 0; i < 6; i++) strip(ctx, i, i === idx, null);
    for (i = 0; i < 6; i++) stripLabel(ctx, i, i === idx, null);
    steam(ctx, POS[idx][0] - 30, POS[idx][1] - 34, 34, 'rgba(125,255,158,0.65)', 2.2);
    steam(ctx, POS[idx][0] + 26, POS[idx][1] - 34, 42, 'rgba(125,255,158,0.45)', 2);
  } else if (kind === 'watch') {
    var timers = timersOf(page), prog = progOf(timers, idx);
    var head;
    if (prog === null) head = NAMES[idx] + ' · 아직 시작 안 함';
    else if (prog >= 1) head = NAMES[idx] + ' · 다 구웠어요';
    else head = NAMES[idx] + ' · 남은 ' + Math.max(0, SECS[idx] - Math.floor(prog * SECS[idx])) + '초';
    textC(ctx, head, 226, 30, 'bold 19px sans-serif', C_HI);
    pan(ctx);
    for (i = 0; i < 6; i++) strip(ctx, i, i === idx, progOf(timers, i));
    for (i = 0; i < 6; i++) stripLabel(ctx, i, i === idx, progOf(timers, i));
    // smoke grows with doneness of the chosen strip
    var smoke = prog === null ? 1 : (prog >= 1 ? 4 : 2 + Math.floor(prog * 2));
    for (i = 0; i < smoke; i++) steam(ctx, POS[idx][0] - 44 + i * 28, POS[idx][1] - 36, 30 + i * 7, 'rgba(125,255,158,' + (0.35 + i * 0.13) + ')', 2.2);
    if (prog !== null && prog >= 1) ring(ctx, POS[idx][0], POS[idx][1] - 7, 52, 2, 'rgba(125,255,158,0.7)');
  } else {
    // record: a row of ssam plates, one wrap per finished cut
    var recs = recordsOf(page);
    textC(ctx, recs.length ? ('굽기 기록 ' + recs.length + ' 건') : '아직 굽기 기록이 없습니다', 226, 32, 'bold 17px sans-serif', C_HI);
    var last = recs.slice(-6);
    for (i = 0; i < 6; i++) {
      var cx = 48 + i * 72, cy = 128, filled = i < last.length;
      ellipse(ctx, cx, cy + 34, 33, 11, 2, filled ? C_MD : C_FAINT, filled ? C_FILL : null); // plate
      // lettuce leaf: wavy cup
      var pts = [], k;
      for (k = 0; k <= 16; k++) { var a = Math.PI + k / 16 * Math.PI; pts.push([cx + Math.cos(a) * (27 + (k % 2) * 4), cy + 30 + Math.sin(a) * 26]); }
      poly(ctx, pts, 2.2, filled ? C_HI : C_DIM);
      if (filled) {
        fillPoly(ctx, [[cx - 16, cy + 22], [cx + 16, cy + 18], [cx + 13, cy + 32], [cx - 13, cy + 34]], C_FILL2);
        poly(ctx, [[cx - 16, cy + 22], [cx + 16, cy + 18], [cx + 13, cy + 32], [cx - 13, cy + 34]], 2, C_HI, true);
        line(ctx, cx - 10, cy + 21, cx - 4, cy + 33, 2.4, 'rgba(125,255,158,0.8)');
        line(ctx, cx + 4, cy + 20, cx + 9, cy + 32, 2.4, 'rgba(125,255,158,0.8)');
        disc(ctx, cx, cy + 12, 4.5, C_HI); // garlic
        steam(ctx, cx, cy - 2, 24, 'rgba(125,255,158,0.5)', 1.8);
        textC(ctx, String(last[i].item || ''), cx, cy + 66, '12px sans-serif', C_MD);
      } else {
        textC(ctx, '빈 접시', cx, cy + 66, '11px sans-serif', C_DIM);
      }
    }
    textC(ctx, '최근 6건을 보여줍니다', 226, 216, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
