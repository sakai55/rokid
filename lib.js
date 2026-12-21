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

// Jeju trip hub drawn as the island itself (v1.1.0): Hallasan cone and crater
// at the centre, a coastal ellipse around it, and the twenty travel tools
// standing on the coast as alternating dolhareubang statues and lighthouse
// pins; the chosen pin lights up and a beam runs to it from the crater.
// Each tool page keeps a small island in the corner with its own pin lit and
// draws that place's vignette (plane, rental car, market stall, tangerine
// tree...) with the live progress woven in. Mechanism, content set, storage
// key and error codes unchanged from v1.0.0.
var TOOLS = ['공항 도착', '렌터카', '버스 노선', '한라산 등산', '해변 산책', '시장', '카페 주문', '박물관', '감귤 따기', '숙박 체크', '사진 명소', '기념품 목록', '환전 계산', '날씨 옷차림', '분실물 체크', '긴급 전화', '한국어 인사', '음식 주문', '환승 시간', '여행 기록'];
var TOTALS = [4, 5, 4, 5, 5, 4, 4, 4, 10, 5, 4, 6, 3, 3, 5, 4, 4, 4, 4, 6];
function loadSt(page) { try { return page._load() || {}; } catch (e) { return {}; } }
function doneOf(st, i) {
  if (i === 19) return Math.min((st.records || []).length, 6);
  var ent = st.tools && st.tools['t' + ('0' + (i + 1)).slice(-2)];
  return ent ? (ent.done || 0) : 0;
}
function toolState(st, i) { var d = doneOf(st, i); if (!d) return 0; return d >= TOTALS[i] ? 2 : 1; }
function overall(st) { var s = 0, i; for (i = 0; i < 20; i++) s += doneOf(st, i); return s; }
function pinPos(i, cx, cy, rx, ry) {
  var a = -Math.PI / 2 + (i + 0.5) / 20 * Math.PI * 2;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
}
function ellipse(ctx, x, y, rx, ry, fill, stroke, w) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 2; ctx.stroke(); }
}
function island(ctx, cx, cy, rx, ry) {
  var i;
  // sea waves lapping outside the coast
  wave(ctx, cy - ry - 10, cx - rx * 0.7, cx + rx * 0.2, 'rgba(64,255,94,0.22)', 1.4, 3);
  wave(ctx, cy + ry + 12, cx - rx * 0.3, cx + rx * 0.75, 'rgba(64,255,94,0.22)', 1.4, 3);
  ellipse(ctx, cx, cy, rx, ry, C_FILL, 'rgba(64,255,94,0.65)', 2.2);
  ellipse(ctx, cx, cy, rx * 0.93, ry * 0.88, null, C_FAINT, 1.2);
  // oreum side cones left and right of Hallasan
  var oreum = [[-0.68, 0.28, 0.16], [0.66, 0.3, 0.14], [-0.55, -0.34, 0.11], [0.58, -0.36, 0.1]];
  for (i = 0; i < oreum.length; i++) {
    var ox = cx + oreum[i][0] * rx, oy = cy + oreum[i][1] * ry, ow = oreum[i][2] * rx;
    fillPoly(ctx, [[ox - ow, oy + ow * 0.34], [ox - ow * 0.3, oy - ow * 0.42], [ox + ow * 0.3, oy - ow * 0.42], [ox + ow, oy + ow * 0.34]], 'rgba(64,255,94,0.1)');
    poly(ctx, [[ox - ow, oy + ow * 0.34], [ox - ow * 0.3, oy - ow * 0.42], [ox + ow * 0.3, oy - ow * 0.42], [ox + ow, oy + ow * 0.34]], 1.4, C_DIM);
    ellipse(ctx, ox, oy - ow * 0.42, ow * 0.3, ow * 0.12, null, C_DIM, 1.2);
  }
  // Hallasan cone with crater at the centre
  var bw = rx * 0.4, topY = cy - ry * 0.92, baseY = cy + ry * 0.44;
  fillPoly(ctx, [[cx - bw, baseY], [cx - rx * 0.13, topY], [cx + rx * 0.13, topY], [cx + bw, baseY]], C_FILL2);
  poly(ctx, [[cx - bw, baseY], [cx - rx * 0.13, topY], [cx + rx * 0.13, topY], [cx + bw, baseY]], 2.2, 'rgba(125,255,158,0.75)');
  ellipse(ctx, cx, topY, rx * 0.13, ry * 0.14, 'rgba(64,255,94,0.16)', C_HI, 2);
  ellipse(ctx, cx, topY, rx * 0.075, ry * 0.07, 'rgba(125,255,158,0.5)', null);
  // slope contours and gullies running down from the crater
  for (i = 1; i <= 3; i++) {
    var t = i / 4, yy = topY + (baseY - topY) * t, hw = rx * 0.13 + (bw - rx * 0.13) * t;
    ctx.beginPath(); ctx.ellipse(cx, yy, hw, ry * 0.1, 0, Math.PI * 0.08, Math.PI * 0.92);
    ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  for (i = -2; i <= 2; i++) {
    if (!i) continue;
    poly(ctx, [[cx + i * rx * 0.05, topY + ry * 0.08], [cx + i * rx * 0.13, cy], [cx + i * rx * 0.2, baseY - ry * 0.06]], 1.1, C_FAINT);
  }
  // basalt columns along the south coast
  for (i = 0; i < 9; i++) {
    var bx = cx - rx * 0.62 + i * rx * 0.155, by = cy + ry * (0.72 + Math.sin(i / 8 * Math.PI) * 0.14);
    line(ctx, bx, by, bx, by + ry * 0.16, 2.4, 'rgba(64,255,94,0.4)');
  }
  // pine dots on the lower slopes
  for (i = 0; i < 8; i++) {
    var px = cx - rx * 0.42 + i * rx * 0.12, py = baseY - ry * 0.05 - (i % 2) * ry * 0.09;
    poly(ctx, [[px - 4, py], [px, py - 9], [px + 4, py]], 1.4, C_DIM);
  }
}
function pin(ctx, x, y, i, state, big) {
  var s = big ? 1.45 : 1, c = big ? C_HI : (state > 0 ? C_MD : C_DIM);
  var fill = big ? 'rgba(125,255,158,0.42)' : (state === 2 ? 'rgba(64,255,94,0.5)' : (state === 1 ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.07)'));
  if (big) {
    ring(ctx, x, y, 21, 1.6, 'rgba(125,255,158,0.6)');
    for (var k = 0; k < 8; k++) {
      var a = k / 8 * Math.PI * 2 + 0.4;
      line(ctx, x + Math.cos(a) * 25, y + Math.sin(a) * 25, x + Math.cos(a) * 31, y + Math.sin(a) * 31, 2, C_HI);
    }
  }
  if (i % 2 === 0) { // dolhareubang statue
    fillPoly(ctx, [[x - 8 * s, y + 15 * s], [x - 6 * s, y + 2 * s], [x + 6 * s, y + 2 * s], [x + 8 * s, y + 15 * s]], fill);
    poly(ctx, [[x - 8 * s, y + 15 * s], [x - 6 * s, y + 2 * s], [x + 6 * s, y + 2 * s], [x + 8 * s, y + 15 * s]], big ? 2.4 : 1.7, c, true);
    ellipse(ctx, x, y + 9 * s, 4.6 * s, 5.4 * s, null, c, 1.3); // belly
    disc(ctx, x - 5.4 * s, y + 8 * s, 1.7 * s, c); disc(ctx, x + 5.4 * s, y + 8 * s, 1.7 * s, c); // hands
    ctx.beginPath(); ctx.arc(x, y - 4 * s, 7 * s, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = big ? 2.4 : 1.7; ctx.stroke();
    ellipse(ctx, x, y - 11 * s, 9.5 * s, 4.2 * s, fill, c, big ? 2.4 : 1.7); // mushroom hat
    disc(ctx, x - 2.8 * s, y - 5 * s, 1.5 * s, big || state === 2 ? C_HI : c); // bulging eyes
    disc(ctx, x + 2.8 * s, y - 5 * s, 1.5 * s, big || state === 2 ? C_HI : c);
    line(ctx, x, y - 4 * s, x, y - 0.5 * s, 1.8 * s, c); // nose
    arc(ctx, x, y + 0.5 * s, 3 * s, Math.PI * 0.15, Math.PI * 0.85, 1.4, c); // mouth
  } else { // lighthouse
    if (big || state === 2) { // lamp beam
      fillPoly(ctx, [[x, y - 15 * s], [x + 34 * s, y - 24 * s], [x + 34 * s, y - 6 * s]], 'rgba(125,255,158,0.14)');
      fillPoly(ctx, [[x, y - 15 * s], [x - 34 * s, y - 24 * s], [x - 34 * s, y - 6 * s]], 'rgba(125,255,158,0.14)');
    }
    fillPoly(ctx, [[x - 6 * s, y + 15 * s], [x - 3.6 * s, y - 10 * s], [x + 3.6 * s, y - 10 * s], [x + 6 * s, y + 15 * s]], fill);
    poly(ctx, [[x - 6 * s, y + 15 * s], [x - 3.6 * s, y - 10 * s], [x + 3.6 * s, y - 10 * s], [x + 6 * s, y + 15 * s]], big ? 2.4 : 1.7, c, true);
    line(ctx, x - 5.2 * s, y + 6 * s, x + 5.2 * s, y + 6 * s, 2.4 * s, c); // stripes
    line(ctx, x - 4.4 * s, y - 2 * s, x + 4.4 * s, y - 2 * s, 2.4 * s, c);
    rr(ctx, x - 4.6 * s, y - 18 * s, 9.2 * s, 8 * s, 1.5); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = big ? 2.2 : 1.6; ctx.stroke(); // lamp room
    disc(ctx, x, y - 14 * s, 2.6 * s, big || state === 2 ? C_HI : c);
    poly(ctx, [[x - 6 * s, y - 18 * s], [x, y - 24 * s], [x + 6 * s, y - 18 * s]], big ? 2.4 : 1.7, c); // roof
    poly(ctx, [[x - 10 * s, y + 17 * s], [x - 4 * s, y + 13 * s], [x + 3 * s, y + 16 * s], [x + 10 * s, y + 17 * s]], 1.6, C_DIM); // rocks
  }
}
function wrapText(ctx, s, cx, y, size, color, maxW, lh, bold) {
  s = String(s || '');
  var words = s.split(' '), lines = [], cur = '', i;
  for (i = 0; i < words.length; i++) {
    var trial = cur ? cur + ' ' + words[i] : words[i];
    if (textW(trial, size) > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = trial;
    while (textW(cur, size) > maxW) {
      var cut = Math.max(2, Math.floor(maxW / size));
      lines.push(cur.slice(0, cut)); cur = cur.slice(cut);
    }
  }
  if (cur || !lines.length) lines.push(cur);
  for (i = 0; i < lines.length; i++) textC(ctx, lines[i], cx, y + i * (lh || size + 5), (bold ? 'bold ' : '') + size + 'px sans-serif', color);
  return lines.length;
}
function clean(s) { return String(s || '').replace(/^[▶·]\s*/, '').replace(/^[☑☐]\s*/, ''); }
function basaltStones(ctx, n, flags, cur, y) {
  var w = Math.min(46, 300 / Math.max(n, 1)), x0 = 306 - w * (n - 1) / 2, i;
  poly(ctx, [[x0 - 30, y + 12], [306, y + 18], [x0 + w * (n - 1) + 30, y + 12]], 1.4, C_FAINT);
  for (i = 0; i < n; i++) {
    var x = x0 + w * i, hot = i === cur, done = flags && flags[i], r = hot ? 16 : 13;
    var pts = [[x - r, y - 4], [x - r * 0.45, y - r * 0.72], [x + r * 0.45, y - r * 0.72], [x + r, y - 4], [x + r * 0.6, y + 10], [x - r * 0.6, y + 10]];
    fillPoly(ctx, pts, done ? 'rgba(64,255,94,0.5)' : (hot ? C_FILL2 : 'rgba(64,255,94,0.08)'));
    poly(ctx, pts, hot ? 2.4 : 1.6, hot ? C_HI : (done ? C_MD : C_DIM), true);
    line(ctx, x - r * 0.45, y - r * 0.72, x - r * 0.45, y + 8, 1.1, C_FAINT);
    line(ctx, x + r * 0.45, y - r * 0.72, x + r * 0.45, y + 8, 1.1, C_FAINT);
    if (done) poly(ctx, [[x - 5, y], [x - 1, y + 4], [x + 6, y - 5]], 2.2, C_HI);
    else textC(ctx, String(i + 1), x, y + 4, '10px sans-serif', hot ? C_HI : C_DIM);
  }
}
// --- place vignettes, one per tool, drawn around (cx, cy) ---
function motif(ctx, kind, cx, cy, page) {
  var i;
  if (kind === 't01') { // plane coming in over the coast, runway below
    arc(ctx, cx - 92, cy - 44, 20, Math.PI, Math.PI * 2, 2, C_DIM);
    arc(ctx, cx + 78, cy - 52, 16, Math.PI, Math.PI * 2, 2, C_DIM);
    fillPoly(ctx, [[cx - 104, cy + 6], [cx - 88, cy - 34], [cx - 64, cy - 30], [cx - 72, cy + 2]], C_FILL2); // tail fin
    poly(ctx, [[cx - 104, cy + 6], [cx - 88, cy - 34], [cx - 64, cy - 30], [cx - 72, cy + 2]], 2.2, C_HI, true);
    fillPoly(ctx, [[cx - 108, cy + 16], [cx - 96, cy - 4], [cx + 52, cy - 14], [cx + 104, cy + 4], [cx + 96, cy + 18], [cx - 60, cy + 24]], C_FILL2); // fuselage
    poly(ctx, [[cx - 108, cy + 16], [cx - 96, cy - 4], [cx + 52, cy - 14], [cx + 104, cy + 4], [cx + 96, cy + 18], [cx - 60, cy + 24]], 2.4, C_HI, true);
    poly(ctx, [[cx + 62, cy - 10], [cx + 88, cy + 2], [cx + 60, cy + 4]], 2, C_MD, true); // cockpit
    for (i = 0; i < 6; i++) disc(ctx, cx - 58 + i * 20, cy + 2, 3.2, C_MD); // windows
    fillPoly(ctx, [[cx - 6, cy + 18], [cx + 30, cy + 18], [cx + 2, cy + 48], [cx - 26, cy + 44]], C_FILL); // wing
    poly(ctx, [[cx - 6, cy + 18], [cx + 30, cy + 18], [cx + 2, cy + 48], [cx - 26, cy + 44]], 2.2, C_MD, true);
    ring(ctx, cx - 44, cy + 34, 6, 2, C_DIM); ring(ctx, cx + 52, cy + 32, 6, 2, C_DIM); // gear
    line(ctx, cx - 124, cy + 58, cx + 124, cy + 58, 2.6, C_MD); // runway
    for (i = 0; i < 7; i++) line(ctx, cx - 108 + i * 34, cy + 58, cx - 92 + i * 34, cy + 58, 3.4, C_HI);
    rr(ctx, cx + 84, cy + 26, 30, 32, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke(); // suitcase
    arc(ctx, cx + 99, cy + 26, 9, Math.PI, Math.PI * 2, 2.2, C_MD);
    line(ctx, cx + 84, cy + 42, cx + 114, cy + 42, 1.6, C_DIM);
  } else if (kind === 't02') { // rental car, key fob and fuel gauge
    fillPoly(ctx, [[cx - 108, cy + 34], [cx - 102, cy + 2], [cx - 52, cy - 4], [cx - 30, cy - 34], [cx + 42, cy - 34], [cx + 72, cy - 2], [cx + 106, cy + 6], [cx + 108, cy + 34]], C_FILL2);
    poly(ctx, [[cx - 108, cy + 34], [cx - 102, cy + 2], [cx - 52, cy - 4], [cx - 30, cy - 34], [cx + 42, cy - 34], [cx + 72, cy - 2], [cx + 106, cy + 6], [cx + 108, cy + 34]], 2.4, C_HI, true);
    poly(ctx, [[cx - 24, cy - 28], [cx + 2, cy - 28], [cx + 2, cy - 6], [cx - 42, cy - 6]], 2, C_MD, true); // windows
    poly(ctx, [[cx + 10, cy - 28], [cx + 38, cy - 28], [cx + 60, cy - 6], [cx + 10, cy - 6]], 2, C_MD, true);
    line(ctx, cx + 4, cy - 4, cx + 4, cy + 30, 1.8, C_DIM); // door seam
    line(ctx, cx + 14, cy + 6, cx + 30, cy + 6, 3, C_MD); // handle
    disc(ctx, cx + 100, cy + 16, 4.5, C_HI); // headlamp
    ring(ctx, cx - 64, cy + 38, 15, 3, C_MD); ring(ctx, cx - 64, cy + 38, 6, 2, C_DIM);
    ring(ctx, cx + 66, cy + 38, 15, 3, C_MD); ring(ctx, cx + 66, cy + 38, 6, 2, C_DIM);
    line(ctx, cx - 124, cy + 56, cx + 124, cy + 56, 2.4, C_DIM); // road
    for (i = 0; i < 6; i++) line(ctx, cx - 112 + i * 42, cy + 56, cx - 88 + i * 42, cy + 56, 3, C_MD);
    ring(ctx, cx + 88, cy - 46, 11, 2.4, C_HI); // key fob ring
    rr(ctx, cx + 76, cy - 38, 24, 34, 7); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
    disc(ctx, cx + 88, cy - 26, 4, C_MD); disc(ctx, cx + 88, cy - 13, 4, C_DIM);
    arc(ctx, cx - 86, cy - 34, 20, Math.PI, Math.PI * 2, 2.4, C_MD); // fuel gauge
    line(ctx, cx - 86, cy - 34, cx - 72, cy - 46, 2.6, C_HI);
    textC(ctx, '연료', cx - 86, cy - 8, '11px sans-serif', C_DIM);
  } else if (kind === 't03') { // bus at its stop, route dots overhead
    for (i = 0; i < 5; i++) { var rx0 = cx - 104 + i * 46; disc(ctx, rx0, cy - 56 + (i % 2) * 8, i === 2 ? 5 : 3.4, i === 2 ? C_HI : C_DIM); if (i < 4) line(ctx, rx0 + 6, cy - 56 + (i % 2) * 8, rx0 + 40, cy - 56 + ((i + 1) % 2) * 8, 1.6, C_FAINT); }
    rr(ctx, cx - 112, cy - 34, 172, 80, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = 0; i < 4; i++) { rr(ctx, cx - 100 + i * 38, cy - 22, 28, 24, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    rr(ctx, cx + 30, cy - 2, 20, 46, 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); // door
    line(ctx, cx + 40, cy - 2, cx + 40, cy + 44, 1.4, C_DIM);
    line(ctx, cx - 112, cy + 16, cx + 60, cy + 16, 2.4, C_MD);
    disc(ctx, cx - 96, cy + 32, 4, C_HI);
    ring(ctx, cx - 74, cy + 52, 11, 2.6, C_MD); ring(ctx, cx + 22, cy + 52, 11, 2.6, C_MD);
    line(ctx, cx + 94, cy + 62, cx + 94, cy - 40, 3, C_DIM); // stop pole
    rr(ctx, cx + 72, cy - 62, 46, 28, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
    textC(ctx, '정류장', cx + 95, cy - 43, 'bold 13px sans-serif', C_HI);
    line(ctx, cx - 124, cy + 64, cx + 124, cy + 64, 2, C_DIM);
  } else if (kind === 't04') { // Hallasan cone, switchback trail to the crater flag
    fillPoly(ctx, [[cx - 118, cy + 58], [cx - 26, cy - 52], [cx + 26, cy - 52], [cx + 118, cy + 58]], C_FILL2);
    poly(ctx, [[cx - 118, cy + 58], [cx - 26, cy - 52], [cx + 26, cy - 52], [cx + 118, cy + 58]], 2.6, C_HI, true);
    ellipse(ctx, cx, cy - 52, 27, 9, 'rgba(64,255,94,0.18)', C_HI, 2.2); // crater
    ellipse(ctx, cx, cy - 52, 13, 4.5, 'rgba(125,255,158,0.55)', null);
    poly(ctx, [[cx - 84, cy + 52], [cx - 34, cy + 40], [cx - 66, cy + 26], [cx - 18, cy + 14], [cx - 44, cy + 0], [cx + 2, cy - 12], [cx - 20, cy - 26], [cx + 8, cy - 40], [cx, cy - 50]], 2.6, C_HI); // trail
    var trail = [[-84, 52], [-34, 40], [-66, 26], [-18, 14], [-44, 0], [2, -12], [-20, -26], [8, -40]];
    for (i = 0; i < trail.length; i++) disc(ctx, cx + trail[i][0], cy + trail[i][1], 3, C_MD);
    line(ctx, cx + 30, cy - 52, cx + 30, cy - 78, 2.6, C_MD); // summit flag
    fillPoly(ctx, [[cx + 30, cy - 78], [cx + 52, cy - 71], [cx + 30, cy - 64]], 'rgba(125,255,158,0.6)');
    for (i = 0; i < 5; i++) { var px = cx + 52 + i * 15, py = cy + 54 - i * 13; poly(ctx, [[px - 7, py], [px, py - 18], [px + 7, py]], 2, C_MD); line(ctx, px, py, px, py + 6, 2.2, C_DIM); }
    rr(ctx, cx - 112, cy + 18, 26, 36, 8); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke(); // backpack
    arc(ctx, cx - 99, cy + 18, 9, Math.PI, Math.PI * 2, 2.2, C_MD);
    rr(ctx, cx - 106, cy + 34, 14, 14, 3); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (kind === 't05') { // beach: umbrella, shoreline, footprints = count
    ring(ctx, cx + 88, cy - 42, 17, 2.6, C_HI);
    for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; line(ctx, cx + 88 + Math.cos(a) * 23, cy - 42 + Math.sin(a) * 23, cx + 88 + Math.cos(a) * 31, cy - 42 + Math.sin(a) * 31, 2.4, C_MD); }
    arc(ctx, cx - 62, cy - 6, 52, Math.PI, Math.PI * 2, 3, C_HI); // umbrella canopy
    for (i = -2; i <= 2; i++) line(ctx, cx - 62, cy - 56, cx - 62 + i * 25, cy - 8 - (2 - Math.abs(i)) * 11, 1.6, C_DIM);
    line(ctx, cx - 62, cy - 56, cx - 54, cy + 42, 3, C_MD); // pole
    poly(ctx, [[cx - 104, cy + 44], [cx - 20, cy + 44], [cx - 12, cy + 58], [cx - 96, cy + 58]], 2, C_DIM, true); // towel
    wave(ctx, cy + 30, cx + 8, cx + 122, C_MD, 2.2, 4); // shoreline
    wave(ctx, cy + 46, cx + 22, cx + 122, C_DIM, 2, 4);
    wave(ctx, cy + 14, cx + 42, cx + 122, 'rgba(64,255,94,0.35)', 1.8, 3);
    var count = page._count || 0;
    for (i = 0; i < 5; i++) { // footprints along the sand, filled as counted
      var fx = cx - 30 + i * 30, fy = cy + 52 - (i % 2) * 12;
      ellipse(ctx, fx, fy, 6, 10, i < count ? 'rgba(125,255,158,0.65)' : 'rgba(64,255,94,0.08)', i < count ? C_HI : C_DIM, 1.8);
      disc(ctx, fx - 4, fy - 12, 2, i < count ? C_HI : C_DIM); disc(ctx, fx + 3, fy - 13, 2, i < count ? C_HI : C_DIM);
    }
  } else if (kind === 't06') { // market stall: awning, crates of fish and tangerines, scale
    for (i = 0; i < 6; i++) { var ax = cx - 108 + i * 36; fillPoly(ctx, [[ax, cy - 58], [ax + 36, cy - 58], [ax + 30, cy - 30], [ax + 6, cy - 30]], i % 2 ? C_FILL : C_FILL2); poly(ctx, [[ax, cy - 58], [ax + 36, cy - 58], [ax + 30, cy - 30], [ax + 6, cy - 30]], 1.6, C_MD, true); arc(ctx, ax + 18, cy - 30, 12, 0, Math.PI, 1.6, C_MD); }
    line(ctx, cx - 96, cy - 30, cx - 96, cy + 58, 3, C_DIM); line(ctx, cx + 96, cy - 30, cx + 96, cy + 58, 3, C_DIM);
    rr(ctx, cx - 96, cy + 16, 192, 42, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 3; i++) { // fish on the counter
      var fx2 = cx - 68 + i * 44, fy2 = cy + 2;
      ellipse(ctx, fx2, fy2, 19, 7, C_FILL2, C_MD, 2);
      fillPoly(ctx, [[fx2 - 18, fy2], [fx2 - 30, fy2 - 8], [fx2 - 30, fy2 + 8]], C_FILL2);
      poly(ctx, [[fx2 - 18, fy2], [fx2 - 30, fy2 - 8], [fx2 - 30, fy2 + 8]], 1.8, C_MD, true);
      disc(ctx, fx2 + 11, fy2 - 2, 2.2, C_HI);
    }
    for (i = 0; i < 4; i++) { ring(ctx, cx + 58 + (i % 2) * 22, cy + 6 - Math.floor(i / 2) * 15, 10, 2.2, C_HI); line(ctx, cx + 58 + (i % 2) * 22, cy - 4 - Math.floor(i / 2) * 15, cx + 63 + (i % 2) * 22, cy - 11 - Math.floor(i / 2) * 15, 1.8, C_MD); } // tangerines
    line(ctx, cx - 96, cy + 37, cx + 96, cy + 37, 1.4, C_FAINT);
    for (i = 0; i < 5; i++) line(ctx, cx - 64 + i * 32, cy + 20, cx - 64 + i * 32, cy + 54, 1.4, C_FAINT); // crate slats
    line(ctx, cx, cy - 30, cx, cy - 14, 2, C_DIM); // hanging scale
    arc(ctx, cx, cy - 6, 17, 0, Math.PI, 2.2, C_HI);
    line(ctx, cx - 17, cy - 6, cx, cy - 14, 1.4, C_DIM); line(ctx, cx + 17, cy - 6, cx, cy - 14, 1.4, C_DIM);
  } else if (kind === 't07') { // cafe cup with tangerine juice beside
    fillPoly(ctx, [[cx - 78, cy - 14], [cx + 8, cy - 14], [cx - 4, cy + 44], [cx - 66, cy + 44]], C_FILL2);
    poly(ctx, [[cx - 78, cy - 14], [cx + 8, cy - 14], [cx - 4, cy + 44], [cx - 66, cy + 44]], 2.6, C_HI, true);
    ellipse(ctx, cx - 35, cy - 14, 43, 8, null, C_MD, 2.2);
    arc(ctx, cx + 20, cy + 14, 19, -Math.PI / 2, Math.PI / 2, 3, C_MD); // handle
    ellipse(ctx, cx - 35, cy + 56, 62, 10, null, C_MD, 2.2); // saucer
    steam(ctx, cx - 56, cy - 28, 32, C_DIM, 2.2); steam(ctx, cx - 35, cy - 30, 38, C_MD, 2.2); steam(ctx, cx - 14, cy - 28, 32, C_DIM, 2.2);
    ring(ctx, cx - 35, cy + 15, 12, 2, C_MD); textC(ctx, '제주', cx - 35, cy + 20, 'bold 12px sans-serif', C_HI);
    fillPoly(ctx, [[cx + 62, cy - 26], [cx + 98, cy - 26], [cx + 92, cy + 44], [cx + 68, cy + 44]], 'rgba(64,255,94,0.14)'); // juice glass
    poly(ctx, [[cx + 62, cy - 26], [cx + 98, cy - 26], [cx + 92, cy + 44], [cx + 68, cy + 44]], 2.2, C_MD, true);
    line(ctx, cx + 64, cy - 8, cx + 96, cy - 8, 2.4, C_HI); // juice line
    line(ctx, cx + 86, cy - 8, cx + 100, cy - 48, 3, C_MD); // straw
    ring(ctx, cx + 60, cy - 34, 13, 2.4, C_HI); // tangerine slice on rim
    for (i = 0; i < 4; i++) line(ctx, cx + 60, cy - 34, cx + 60 + Math.cos(i * 1.57) * 11, cy - 34 + Math.sin(i * 1.57) * 11, 1.4, C_DIM);
  } else if (kind === 't08') { // museum: tiled roof, pillars, dolhareubang exhibit
    poly(ctx, [[cx - 116, cy - 34], [cx - 88, cy - 52], [cx + 88, cy - 52], [cx + 116, cy - 34]], 4, C_HI); // giwa roof
    poly(ctx, [[cx - 104, cy - 40], [cx + 104, cy - 40]], 2, C_MD);
    for (i = 0; i < 9; i++) line(ctx, cx - 88 + i * 22, cy - 52, cx - 96 + i * 24, cy - 38, 1.4, C_DIM); // tile ribs
    line(ctx, cx - 96, cy - 28, cx + 96, cy - 28, 3, C_MD);
    for (i = 0; i < 5; i++) { var px2 = cx - 84 + i * 42; if (i === 2) continue; rr(ctx, px2 - 7, cy - 22, 14, 64, 2); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke(); }
    arc(ctx, cx, cy + 2, 30, Math.PI, Math.PI * 2, 2.4, C_HI); // arched doorway
    line(ctx, cx - 30, cy + 2, cx - 30, cy + 42, 2.4, C_HI); line(ctx, cx + 30, cy + 2, cx + 30, cy + 42, 2.4, C_HI);
    pin(ctx, cx, cy + 14, 0, 2, true); // statue exhibit
    line(ctx, cx - 112, cy + 48, cx + 112, cy + 48, 3, C_MD); // steps
    line(ctx, cx - 122, cy + 60, cx + 122, cy + 60, 2.4, C_DIM);
    poly(ctx, [[cx - 108, cy + 42], [cx - 100, cy + 22], [cx - 92, cy + 42]], 2, C_DIM, true); // side vases
    poly(ctx, [[cx + 92, cy + 42], [cx + 100, cy + 22], [cx + 108, cy + 42]], 2, C_DIM, true);
  } else if (kind === 't09') { // tangerine tree, picked fruit fills bright, basket below
    poly(ctx, [[cx - 8, cy + 58], [cx - 4, cy + 6], [cx - 44, cy - 26]], 5, C_MD); // trunk and branches
    poly(ctx, [[cx + 6, cy + 58], [cx + 4, cy + 2], [cx + 48, cy - 30]], 5, C_MD);
    poly(ctx, [[cx, cy + 20], [cx, cy - 40]], 4, C_MD);
    var blobs = [[-56, -34, 42], [0, -52, 48], [58, -32, 42], [-26, -14, 36], [30, -12, 36]];
    for (i = 0; i < blobs.length; i++) ellipse(ctx, cx + blobs[i][0], cy + blobs[i][1], blobs[i][2], blobs[i][2] * 0.62, 'rgba(64,255,94,0.07)', C_MD, 2);
    var fruits = [[-78, -30], [-44, -52], [-8, -66], [30, -58], [68, -38], [-58, -6], [-16, -26], [22, -18], [58, -4], [0, 2]];
    var picked = page._count || 0;
    for (i = 0; i < fruits.length; i++) {
      var fx3 = cx + fruits[i][0], fy3 = cy + fruits[i][1];
      ring(ctx, fx3, fy3, 10, 2.2, i < picked ? C_HI : C_DIM);
      if (i < picked) disc(ctx, fx3, fy3, 6.5, 'rgba(125,255,158,0.6)');
      line(ctx, fx3, fy3 - 10, fx3 + 5, fy3 - 16, 1.8, C_MD);
    }
    fillPoly(ctx, [[cx - 44, cy + 34], [cx + 44, cy + 34], [cx + 34, cy + 62], [cx - 34, cy + 62]], C_FILL2); // basket
    poly(ctx, [[cx - 44, cy + 34], [cx + 44, cy + 34], [cx + 34, cy + 62], [cx - 34, cy + 62]], 2.4, C_HI, true);
    for (i = 0; i < 4; i++) line(ctx, cx - 30 + i * 20, cy + 36, cx - 24 + i * 17, cy + 60, 1.4, C_DIM);
    arc(ctx, cx, cy + 34, 30, Math.PI, Math.PI * 2, 2.2, C_MD); // basket handle
    line(ctx, cx + 92, cy + 62, cx + 76, cy - 18, 3, C_DIM); // ladder
    line(ctx, cx + 112, cy + 62, cx + 96, cy - 18, 3, C_DIM);
    for (i = 0; i < 4; i++) line(ctx, cx + 88 - i * 4, cy + 42 - i * 18, cx + 108 - i * 4, cy + 42 - i * 18, 2.2, C_MD);
  } else if (kind === 't10') { // lodging house under the moon, big room key
    arc(ctx, cx + 92, cy - 42, 17, Math.PI * 0.35, Math.PI * 1.65, 3, C_HI); // crescent moon
    arc(ctx, cx + 100, cy - 42, 14, Math.PI * 0.45, Math.PI * 1.55, 2.4, C_MD);
    disc(ctx, cx - 96, cy - 50, 2.4, C_HI); disc(ctx, cx - 60, cy - 60, 2, C_MD); disc(ctx, cx + 40, cy - 58, 2.2, C_HI);
    poly(ctx, [[cx - 104, cy - 18], [cx - 70, cy - 48], [cx + 30, cy - 48], [cx + 62, cy - 18]], 3.4, C_HI); // roof
    rr(ctx, cx - 88, cy - 18, 134, 76, 3); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, cx - 72, cy - 2, 30, 26, 3); ctx.fillStyle = 'rgba(125,255,158,0.4)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke(); // lit window
    line(ctx, cx - 57, cy - 2, cx - 57, cy + 24, 1.6, C_MD); line(ctx, cx - 72, cy + 11, cx - 42, cy + 11, 1.6, C_MD);
    rr(ctx, cx - 18, cy + 2, 34, 56, 3); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke(); // door
    disc(ctx, cx + 8, cy + 30, 3.4, C_HI);
    rr(ctx, cx + 24, cy - 2, 16, 26, 3); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, cx - 104, cy + 60, cx + 62, cy + 60, 2.4, C_DIM);
    ring(ctx, cx + 88, cy + 2, 15, 3, C_HI); // room key
    line(ctx, cx + 88, cy + 17, cx + 88, cy + 58, 4.4, C_HI);
    line(ctx, cx + 88, cy + 44, cx + 102, cy + 44, 4, C_MD);
    line(ctx, cx + 88, cy + 58, cx + 104, cy + 58, 4, C_MD);
    textC(ctx, '숙박', cx - 21, cy - 30, 'bold 14px sans-serif', C_HI);
  }
 else if (kind === 't11') { // viewfinder framing Seongsan cone and sunrise
    var cs = [[-118, -60, 1, 1], [118, -60, -1, 1], [-118, 62, 1, -1], [118, 62, -1, -1]];
    for (i = 0; i < 4; i++) { line(ctx, cx + cs[i][0], cy + cs[i][1], cx + cs[i][0] + cs[i][2] * 30, cy + cs[i][1], 3.4, C_HI); line(ctx, cx + cs[i][0], cy + cs[i][1], cx + cs[i][0], cy + cs[i][1] + cs[i][3] * 30, 3.4, C_HI); }
    arc(ctx, cx + 56, cy + 18, 30, Math.PI, Math.PI * 2, 3, C_HI); // rising sun
    for (i = 0; i < 5; i++) { var sa = Math.PI + i / 4 * Math.PI; line(ctx, cx + 56 + Math.cos(sa) * 37, cy + 18 + Math.sin(sa) * 37, cx + 56 + Math.cos(sa) * 46, cy + 18 + Math.sin(sa) * 46, 2.4, C_MD); }
    fillPoly(ctx, [[cx - 96, cy + 34], [cx - 62, cy - 34], [cx - 6, cy - 34], [cx + 26, cy + 34]], C_FILL2); // Seongsan cone
    poly(ctx, [[cx - 96, cy + 34], [cx - 62, cy - 34], [cx - 6, cy - 34], [cx + 26, cy + 34]], 2.6, C_HI, true);
    ellipse(ctx, cx - 34, cy - 34, 28, 8, 'rgba(64,255,94,0.18)', C_MD, 2); // crater rim
    for (i = 0; i < 5; i++) line(ctx, cx - 78 + i * 8, cy + 30, cx - 56 + i * 6, cy - 26, 1.2, C_FAINT); // cliff ribs
    wave(ctx, cy + 44, cx - 110, cx + 112, C_MD, 2.2, 4); // sea
    wave(ctx, cy + 56, cx - 88, cx + 112, C_DIM, 2, 4);
    ring(ctx, cx, cy - 2, 13, 2, C_DIM); // focus ring
    disc(ctx, cx, cy - 2, 2.6, C_HI);
    rr(ctx, cx - 30, cy + 30, 60, 30, 7); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke(); // camera
    ring(ctx, cx, cy + 45, 10, 2.6, C_HI); ring(ctx, cx, cy + 45, 5, 1.8, C_MD);
    disc(ctx, cx + 21, cy + 37, 3, C_MD);
  } else if (kind === 't12') { // souvenir bag, postcard, keyring, chocolate
    fillPoly(ctx, [[cx - 52, cy - 20], [cx + 34, cy - 20], [cx + 46, cy + 58], [cx - 40, cy + 58]], C_FILL2); // gift bag
    poly(ctx, [[cx - 52, cy - 20], [cx + 34, cy - 20], [cx + 46, cy + 58], [cx - 40, cy + 58]], 2.4, C_HI, true);
    arc(ctx, cx - 9, cy - 20, 24, Math.PI, Math.PI * 2, 2.6, C_MD);
    pin(ctx, cx - 9, cy + 18, 0, 2, false); // miniature statue printed on bag
    ctx.save(); ctx.translate(cx + 78, cy + 6); ctx.rotate(0.16); // postcard
    rr(ctx, -34, -44, 68, 88, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, 12, -38, 16, 20, 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke(); // stamp
    poly(ctx, [[-26, 8], [-8, -16], [6, 2], [16, -10], [26, 8]], 2, C_MD); // Hallasan sketch
    for (i = 0; i < 3; i++) line(ctx, -24, 22 + i * 9, 18, 22 + i * 9, 1.6, C_DIM);
    ctx.restore();
    ring(ctx, cx - 88, cy - 38, 14, 2.6, C_HI); // keyring
    line(ctx, cx - 80, cy - 27, cx - 62, cy + 4, 3.4, C_HI);
    line(ctx, cx - 68, cy - 6, cx - 54, cy - 12, 3, C_MD); line(ctx, cx - 62, cy + 4, cx - 48, cy - 2, 3, C_MD);
    rr(ctx, cx - 104, cy + 26, 52, 34, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); // chocolate bar
    for (i = 1; i < 3; i++) line(ctx, cx - 104 + i * 17, cy + 26, cx - 104 + i * 17, cy + 60, 1.6, C_DIM);
    line(ctx, cx - 104, cy + 43, cx - 52, cy + 43, 1.6, C_DIM);
    textC(ctx, '감귤', cx - 78, cy + 20, '11px sans-serif', C_DIM);
  } else if (kind === 't13') { // banknote and coin stacks for change
    rr(ctx, cx - 112, cy - 42, 148, 78, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    ring(ctx, cx - 38, cy - 3, 25, 2.4, C_HI);
    textC(ctx, '원', cx - 38, cy + 6, 'bold 22px sans-serif', C_HI);
    ring(ctx, cx - 94, cy - 24, 10, 1.6, C_DIM); ring(ctx, cx + 18, cy + 18, 10, 1.6, C_DIM);
    textC(ctx, '50000', cx - 38, cy + 52, 'bold 14px monospace', C_MD);
    var stacks = [[64, 40, 4], [98, 40, 3], [80, 40, 6]];
    for (i = 0; i < stacks.length; i++) {
      for (var j = 0; j < stacks[i][2]; j++) ellipse(ctx, cx + stacks[i][0], cy + stacks[i][1] - j * 9, 17, 6, j === stacks[i][2] - 1 ? C_FILL2 : null, C_HI, 2);
    }
    ring(ctx, cx + 62, cy - 40, 17, 2.4, C_HI); ring(ctx, cx + 62, cy - 40, 11, 1.4, C_DIM);
    textC(ctx, '500', cx + 62, cy - 35, 'bold 12px sans-serif', C_HI);
    arc(ctx, cx + 6, cy - 52, 34, Math.PI * 1.15, Math.PI * 1.8, 2.4, C_MD); // exchange arrow
    poly(ctx, [[cx - 28, cy - 44], [cx - 16, cy - 50], [cx - 24, cy - 34]], 2.4, C_MD);
  } else if (kind === 't14') { // Jeju wind bending a palm, windbreaker and umbrella
    for (i = 0; i < 3; i++) { // wind swirls
      arc(ctx, cx - 84 + i * 8, cy - 44 + i * 20, 20 - i * 3, Math.PI * 0.9, Math.PI * 2.25, 2.6, i === 1 ? C_HI : C_MD);
      line(ctx, cx - 64 + i * 8, cy - 44 + i * 20, cx - 22, cy - 44 + i * 20, 2.2, C_DIM);
    }
    poly(ctx, [[cx + 96, cy + 58], [cx + 88, cy + 6], [cx + 96, cy - 34]], 4.4, C_MD); // palm trunk
    for (i = 0; i < 5; i++) { var pa = -0.4 - i * 0.55; ctx.beginPath(); ctx.moveTo(cx + 96, cy - 34); ctx.quadraticCurveTo(cx + 96 + Math.cos(pa) * 34, cy - 34 + Math.sin(pa) * 30 - 8, cx + 96 + Math.cos(pa) * 52, cy - 34 + Math.sin(pa) * 44 + 12); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke(); }
    fillPoly(ctx, [[cx - 34, cy - 30], [cx + 26, cy - 30], [cx + 52, cy + 2], [cx + 34, cy + 14], [cx + 34, cy + 56], [cx - 42, cy + 56], [cx - 42, cy + 14], [cx - 60, cy + 2]], C_FILL2); // windbreaker
    poly(ctx, [[cx - 34, cy - 30], [cx + 26, cy - 30], [cx + 52, cy + 2], [cx + 34, cy + 14], [cx + 34, cy + 56], [cx - 42, cy + 56], [cx - 42, cy + 14], [cx - 60, cy + 2]], 2.6, C_HI, true);
    arc(ctx, cx - 4, cy - 30, 15, 0, Math.PI, 2.4, C_MD); // hood
    line(ctx, cx - 4, cy - 16, cx - 4, cy + 56, 2.4, C_MD); // zipper
    for (i = 0; i < 5; i++) line(ctx, cx - 8, cy - 4 + i * 13, cx, cy - 4 + i * 13, 1.6, C_DIM);
    line(ctx, cx - 42, cy + 42, cx + 34, cy + 42, 2, C_DIM);
    arc(ctx, cx - 88, cy + 34, 34, Math.PI, Math.PI * 2, 2.8, C_HI); // umbrella
    for (i = -1; i <= 1; i++) line(ctx, cx - 88, cy + 2, cx - 88 + i * 30, cy + 34, 1.5, C_DIM);
    line(ctx, cx - 88, cy + 34, cx - 88, cy + 60, 2.8, C_MD);
    arc(ctx, cx - 81, cy + 60, 7, 0, Math.PI, 2.4, C_MD);
    for (i = 0; i < 4; i++) line(ctx, cx - 116 + i * 18, cy + 44, cx - 121 + i * 18, cy + 58, 1.8, C_DIM); // rain
  } else if (kind === 't15') { // backpack under a magnifier, wallet phone key around
    rr(ctx, cx - 56, cy - 44, 96, 104, 20); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke(); // backpack
    arc(ctx, cx - 8, cy - 44, 22, Math.PI, Math.PI * 2, 2.8, C_MD); // top handle
    rr(ctx, cx - 40, cy + 6, 64, 44, 10); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); // front pocket
    for (i = 0; i < 8; i++) line(ctx, cx - 48 + i * 12, cy - 18, cx - 48 + i * 12, cy - 11, 2.2, C_DIM); // zipper teeth
    line(ctx, cx - 52, cy - 14, cx + 36, cy - 14, 2, C_MD);
    disc(ctx, cx + 30, cy - 14, 4, C_HI); // zipper pull
    rr(ctx, cx - 108, cy + 22, 44, 32, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); // wallet
    arc(ctx, cx - 86, cy + 38, 10, -Math.PI / 2, Math.PI / 2, 2, C_DIM);
    disc(ctx, cx - 80, cy + 38, 3, C_HI);
    rr(ctx, cx - 104, cy - 52, 28, 50, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); // phone
    line(ctx, cx - 98, cy - 8, cx - 82, cy - 8, 2.4, C_DIM);
    ring(ctx, cx + 74, cy - 34, 30, 3.4, C_HI); // magnifier
    ring(ctx, cx + 74, cy - 34, 23, 1.4, 'rgba(125,255,158,0.4)');
    line(ctx, cx + 96, cy - 12, cx + 120, cy + 14, 6, C_HI);
    ring(ctx, cx + 74, cy - 40, 9, 2.6, C_MD); // key seen through lens
    line(ctx, cx + 80, cy - 33, cx + 90, cy - 18, 3.2, C_MD);
    line(ctx, cx + 86, cy - 24, cx + 96, cy - 28, 2.8, C_MD);
    textC(ctx, '찾는 중', cx + 74, cy + 42, 'bold 13px sans-serif', C_MD);
  } else if (kind === 't16') { // emergency handset, siren and cross
    ring(ctx, cx - 88, cy - 30, 26, 2.8, C_HI); // cross badge
    line(ctx, cx - 88, cy - 44, cx - 88, cy - 16, 7, C_HI);
    line(ctx, cx - 102, cy - 30, cx - 74, cy - 30, 7, C_HI);
    ctx.save(); ctx.translate(cx - 16, cy + 8); ctx.rotate(-0.8); // handset
    rr(ctx, -62, -20, 124, 40, 18); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.8; ctx.stroke();
    rr(ctx, -62, -27, 32, 54, 9); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, 30, -27, 32, 54, 9); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = 0; i < 4; i++) disc(ctx, -46 + i * 5, 0, 1.8, C_DIM);
    ctx.restore();
    for (i = 0; i < 3; i++) arc(ctx, cx + 54, cy - 30, 17 + i * 16, -Math.PI * 0.5, Math.PI * 0.2, 2.8, i === 2 ? C_DIM : C_HI); // signal
    disc(ctx, cx + 54, cy - 30, 4.4, C_HI);
    arc(ctx, cx + 78, cy + 44, 26, Math.PI, Math.PI * 2, 3, C_HI); // siren dome
    line(ctx, cx + 48, cy + 44, cx + 108, cy + 44, 3.4, C_MD);
    rr(ctx, cx + 56, cy + 44, 44, 12, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 5; i++) { var la = Math.PI + i / 4 * Math.PI; line(ctx, cx + 78 + Math.cos(la) * 33, cy + 44 + Math.sin(la) * 33, cx + 78 + Math.cos(la) * 42, cy + 44 + Math.sin(la) * 42, 2.6, C_HI); }
    textC(ctx, '긴급', cx - 82, cy + 34, 'bold 17px sans-serif', C_MD);
  } else if (kind === 't17') { // two people bowing in greeting, statue between
    var bow = function (x, dir) {
      ring(ctx, x + dir * 16, cy - 34, 11, 2.8, C_HI); // head bowed forward
      poly(ctx, [[x - dir * 8, cy + 12], [x + dir * 6, cy - 24]], 4, C_MD); // slanted torso
      line(ctx, x - dir * 8, cy + 12, x - dir * 16, cy + 56, 3.4, C_MD); // legs
      line(ctx, x - dir * 8, cy + 12, x + dir * 4, cy + 56, 3.4, C_MD);
      line(ctx, x + dir * 2, cy - 14, x + dir * 24, cy + 10, 3, C_MD); // arm
      line(ctx, x - dir * 16, cy + 56, x - dir * 4, cy + 56, 3, C_DIM);
      line(ctx, x + dir * 4, cy + 56, x + dir * 16, cy + 56, 3, C_DIM);
    };
    bow(cx - 78, 1); bow(cx + 78, -1);
    pin(ctx, cx, cy + 26, 0, 2, true); // dolhareubang between them
    arc(ctx, cx - 34, cy - 44, 18, Math.PI * 1.05, Math.PI * 1.85, 2.6, C_MD); // greeting arcs
    arc(ctx, cx + 34, cy - 44, 18, Math.PI * 1.15, Math.PI * 1.95, 2.6, C_MD);
    textC(ctx, '안녕하세요', cx, cy - 58, 'bold 16px sans-serif', C_HI);
    line(ctx, cx - 118, cy + 58, cx + 118, cy + 58, 2.2, C_DIM);
    for (i = 0; i < 6; i++) { var gx = cx - 100 + i * 40; poly(ctx, [[gx - 6, cy + 58], [gx, cy + 44], [gx + 6, cy + 58]], 1.6, C_FAINT); } // grass tufts
  } else if (kind === 't18') { // black pork grill pan with tongs and side bowls
    ellipse(ctx, cx - 10, cy + 18, 96, 44, C_FILL2, C_HI, 3); // grill pan
    ellipse(ctx, cx - 10, cy + 18, 80, 34, null, C_DIM, 1.6);
    for (i = 0; i < 5; i++) line(ctx, cx - 82 + i * 36, cy - 8, cx - 82 + i * 36, cy + 44, 1.4, C_FAINT); // grill bars
    var meat = [[-62, 2, 0.3], [-18, -8, -0.2], [28, 0, 0.25], [-40, 28, -0.3], [8, 30, 0.15], [48, 26, -0.25]];
    for (i = 0; i < meat.length; i++) {
      ctx.save(); ctx.translate(cx + meat[i][0], cy + meat[i][1]); ctx.rotate(meat[i][2]);
      rr(ctx, -19, -10, 38, 20, 8); ctx.fillStyle = 'rgba(64,255,94,0.3)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
      line(ctx, -12, 0, 12, 0, 2.4, C_MD); disc(ctx, -6, -4, 2.4, C_HI); disc(ctx, 7, 4, 2.4, C_HI);
      ctx.restore();
    }
    steam(ctx, cx - 52, cy - 22, 34, C_DIM, 2.2); steam(ctx, cx - 8, cy - 26, 40, C_MD, 2.2); steam(ctx, cx + 36, cy - 22, 34, C_DIM, 2.2);
    line(ctx, cx + 58, cy - 52, cx + 22, cy + 2, 3.4, C_MD); // tongs
    line(ctx, cx + 74, cy - 44, cx + 34, cy + 8, 3.4, C_MD);
    arc(ctx, cx + 66, cy - 50, 10, Math.PI * 0.8, Math.PI * 1.9, 2.6, C_HI);
    ellipse(ctx, cx + 92, cy + 40, 26, 13, C_FILL, C_MD, 2.2); // side bowl
    arc(ctx, cx + 92, cy + 40, 26, 0, Math.PI, 2.2, C_MD);
    for (i = 0; i < 3; i++) ring(ctx, cx + 80 + i * 12, cy + 34, 5, 1.8, C_HI);
    ellipse(ctx, cx - 104, cy + 46, 20, 10, C_FILL, C_DIM, 2); // small dish
    line(ctx, cx + 66, cy + 62, cx + 118, cy + 18, 3, C_MD); // chopsticks
    line(ctx, cx + 78, cy + 64, cx + 124, cy + 28, 3, C_MD);
  } else if (kind === 't19') { // transfer clock between two signs
    ring(ctx, cx - 64, cy - 6, 50, 3.2, C_HI); ring(ctx, cx - 64, cy - 6, 42, 1.4, C_DIM); // clock
    for (i = 0; i < 12; i++) { var ca = i / 12 * Math.PI * 2; line(ctx, cx - 64 + Math.cos(ca) * 36, cy - 6 + Math.sin(ca) * 36, cx - 64 + Math.cos(ca) * 42, cy - 6 + Math.sin(ca) * 42, 2.2, C_MD); }
    line(ctx, cx - 64, cy - 6, cx - 64, cy - 40, 4.4, C_HI);
    line(ctx, cx - 64, cy - 6, cx - 38, cy + 8, 3.6, C_MD);
    disc(ctx, cx - 64, cy - 6, 4.6, C_HI);
    rr(ctx, cx + 14, cy - 56, 88, 38, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke(); // departure sign
    textC(ctx, '버스', cx + 58, cy - 31, 'bold 19px sans-serif', C_HI);
    rr(ctx, cx + 14, cy + 8, 88, 38, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke(); // arrival sign
    textC(ctx, '공항', cx + 58, cy + 33, 'bold 19px sans-serif', C_HI);
    line(ctx, cx + 58, cy - 18, cx + 58, cy + 8, 3, C_DIM);
    poly(ctx, [[cx + 48, cy + 0], [cx + 58, cy + 8], [cx + 68, cy + 0]], 3, C_HI); // transfer arrow
    arc(ctx, cx - 2, cy - 6, 34, -Math.PI * 0.55, Math.PI * 0.55, 2.6, C_MD);
    poly(ctx, [[cx + 16, cy + 16], [cx + 26, cy + 24], [cx + 12, cy + 28]], 2.6, C_MD);
    rr(ctx, cx - 104, cy + 34, 40, 30, 5); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke(); // suitcase
    arc(ctx, cx - 84, cy + 34, 11, Math.PI, Math.PI * 2, 2.4, C_MD);
    line(ctx, cx - 104, cy + 49, cx - 64, cy + 49, 1.6, C_DIM);
    line(ctx, cx - 118, cy + 64, cx + 118, cy + 64, 2, C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, d = page.data || {}, st = loadSt(page);
  if (kind === 'index') {
    island(ctx, 226, 108, 196, 74);
    var idx = page._idx || 0;
    for (i = 0; i < 20; i++) if (i !== idx) { var pp = pinPos(i, 226, 108, 196, 74); pin(ctx, pp[0], pp[1], i, toolState(st, i), false); }
    var sel = pinPos(idx, 226, 108, 196, 74);
    beam(ctx, 226, 40, sel[0], sel[1]); // light from the crater to the chosen pin
    pin(ctx, sel[0], sel[1], idx, toolState(st, idx), true);
    rr(ctx, 8, 6, 158, 46, 8); ctx.fillStyle = 'rgba(6,34,15,0.9)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, TOOLS[idx], 20, 32, 'bold 19px sans-serif', C_HI);
    text(ctx, '완료 ' + doneOf(st, idx) + ' / ' + TOTALS[idx], 20, 49, '12px sans-serif', C_MD);
    var sum = overall(st);
    line(ctx, 76, 214, 376, 214, 2.2, C_DIM); // coastal road progress
    for (i = 0; i < 13; i++) line(ctx, 84 + i * 24, 209, 84 + i * 24, 219, 1.6, C_FAINT);
    var tx = 76 + 300 * Math.min(1, sum / 93);
    fillPoly(ctx, [[tx - 7, 204], [tx + 9, 214], [tx - 7, 224]], C_HI);
    text(ctx, '전체 진행 ' + sum + ' / 93', 330, 204, '12px sans-serif', C_MD);
    text(ctx, '기록 ' + ((st.records || []).length) + '건', 76, 204, '12px sans-serif', C_MD);
  } else if (kind === 't20') {
    island(ctx, 226, 100, 188, 70);
    for (i = 0; i < 20; i++) { var pp2 = pinPos(i, 226, 100, 188, 70); pin(ctx, pp2[0], pp2[1], i, toolState(st, i), i === 19); }
    var recs = recordsOf(page);
    var lit = 0; for (i = 0; i < 20; i++) if (toolState(st, i) === 2) lit++;
    rr(ctx, 8, 6, 196, 46, 8); ctx.fillStyle = 'rgba(6,34,15,0.9)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, '여행 기록 ' + recs.length + '건', 20, 32, 'bold 18px sans-serif', C_HI);
    text(ctx, '섬 완성도 ' + lit + ' / 20 · 전체 ' + overall(st) + ' / 93', 20, 49, '12px sans-serif', C_MD);
    var recent = recs.slice(Math.max(0, recs.length - 6));
    if (!recent.length) {
      textC(ctx, '기록이 아직 없습니다', 226, 208, '14px sans-serif', C_DIM);
    } else {
      for (i = 0; i < recent.length; i++) {
        var sx = 226 - (recent.length - 1) * 36 + i * 72, hot = i === (page._idx || 0);
        var pts = [[sx - 30, 196], [sx - 16, 184], [sx + 16, 184], [sx + 30, 196], [sx + 20, 214], [sx - 20, 214]];
        fillPoly(ctx, pts, hot ? 'rgba(125,255,158,0.4)' : 'rgba(64,255,94,0.18)');
        poly(ctx, pts, hot ? 2.6 : 1.8, hot ? C_HI : C_MD, true);
        if (hot) ring(ctx, sx, 199, 34, 1.4, 'rgba(125,255,158,0.55)');
        var label = String(recent[i].kind || '').replace(/ 완료$/, '').replace(/ 목표 달성$/, '').replace(/ 퀴즈$/, '');
        wrapText(ctx, label, sx, 196, 10, hot ? C_HI : C_MD, 52, 12, hot);
      }
    }
  } else {
    var ti = parseInt(kind.slice(1), 10) - 1;
    island(ctx, 82, 64, 72, 36);
    var own = pinPos(ti, 82, 64, 72, 36);
    pin(ctx, own[0], own[1], ti, toolState(st, ti), true);
    textC(ctx, '완료 ' + doneOf(st, ti) + ' / ' + TOTALS[ti], 82, 118, '12px sans-serif', C_MD);
    motif(ctx, kind, 306, 72, page);
    var checkKinds = ['t01', 't02', 't03', 't04', 't06', 't08', 't10', 't11', 't12', 't15'];
    var phraseKinds = ['t07', 't16', 't17', 't18'];
    if (checkKinds.indexOf(kind) >= 0) {
      var items = page._items || [], marks = page._marks || [];
      wrapText(ctx, items[page._idx || 0] || d.big, 306, 160, 17, C_HI, 300, 22, true);
      basaltStones(ctx, items.length, marks, page._idx || 0, 206);
    } else if (kind === 't05' || kind === 't09' || kind === 't19') {
      var target = kind === 't05' ? 5 : (kind === 't09' ? 10 : 4), count = page._count || 0;
      textC(ctx, d.big || (count + ' / ' + target), 306, 174, 'bold 32px sans-serif', C_HI);
      var flags = []; for (i = 0; i < target; i++) flags.push(i < count);
      basaltStones(ctx, target, flags, Math.min(count, target - 1), 208);
    } else if (phraseKinds.indexOf(kind) >= 0) {
      var phrase = clean(d['r' + (page._idx || 0)]);
      rr(ctx, 176, 138, 260, 44, 14); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
      fillPoly(ctx, [[224, 182], [208, 198], [248, 182]], C_FILL2);
      poly(ctx, [[224, 182], [208, 198], [248, 182]], 2, C_HI);
      wrapText(ctx, phrase, 306, textW(phrase, 16) > 240 ? 156 : 166, 16, C_HI, 244, 20, true);
      var spoken = ((st.spoken && st.spoken[kind]) || []).length;
      for (i = 0; i < 4; i++) pin(ctx, 249 + i * 38, 205, i, i < spoken ? 2 : 0, i === (page._idx || 0));
    } else { // quiz t13 t14
      wrapText(ctx, d.big, 306, 146, 15, C_HI, 300, 20, true);
      if (page._done) {
        wrapText(ctx, d.detail, 306, 192, 12, C_MD, 300, 16, false);
      } else {
        for (i = 0; i < 3; i++) {
          var ox = 206 + i * 100, hot2 = i === (page._oi || 0);
          ring(ctx, ox, 188, hot2 ? 17 : 14, hot2 ? 2.8 : 2, hot2 ? C_HI : C_DIM);
          ring(ctx, ox, 188, hot2 ? 11 : 9, 1.4, hot2 ? C_MD : C_FAINT);
          textC(ctx, String(i + 1), ox, 193, 'bold 13px sans-serif', hot2 ? C_HI : C_DIM);
          wrapText(ctx, clean(d['r' + i]), ox, 216, 11, hot2 ? C_HI : C_DIM, 96, 13, hot2);
        }
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
