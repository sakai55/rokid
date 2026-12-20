import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook (host prefix) is ignored outright and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup (Simulator swipe sends keyup only) executes; auto-repeat keydown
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

// Swan Lake shore (v1.1.0): the six meeting points are landmarks on the
// shore path around the lake curve - Tanglin gate, the swans, orchid arch,
// ginger leaves, eco-garden tree, Botany Centre dome. The chosen landmark
// beams across the water; the guide page swings that beam to the measured
// cardinal; the record page plants a flag per arrival. Mechanism, content,
// storage key, error codes unchanged from v1.0.0.
var POINTS = ['Tanglin Gate', 'Swan Lake', 'National Orchid Garden', 'Ginger Garden', 'Eco Garden', 'Botany Centre'];
var SHORT = ['Tanglin', 'Swan Lake', 'Orchid', 'Ginger', 'Eco', 'Botany'];
var CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
var SPOT = [[64, 188], [156, 200], [400, 100], [316, 80], [216, 88], [100, 84]];
function lake(ctx) {
  var i;
  // lake body: broad curve filling the middle, shore path along its rim
  ctx.beginPath();
  ctx.moveTo(18, 196);
  ctx.bezierCurveTo(60, 120, 150, 84, 238, 82);
  ctx.bezierCurveTo(330, 80, 414, 108, 436, 156);
  ctx.bezierCurveTo(448, 196, 400, 222, 320, 226);
  ctx.bezierCurveTo(210, 232, 60, 230, 18, 196);
  ctx.closePath();
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // shore path echoing the rim
  ctx.beginPath();
  ctx.moveTo(10, 202);
  ctx.bezierCurveTo(52, 112, 148, 72, 238, 70);
  ctx.bezierCurveTo(336, 68, 424, 100, 444, 154);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 5; ctx.stroke();
  // ripples
  wave(ctx, 140, 120, 330, 'rgba(64,255,94,0.30)', 1.5, 3.5);
  wave(ctx, 172, 80, 300, 'rgba(64,255,94,0.24)', 1.5, 3.5);
  wave(ctx, 202, 180, 390, 'rgba(64,255,94,0.20)', 1.5, 3);
  // reed tufts along the far shore
  for (i = 0; i < 8; i++) {
    var x = 52 + i * 52;
    line(ctx, x, 84, x - 4, 66, 1.4, 'rgba(64,255,94,0.35)');
    line(ctx, x + 5, 84, x + 8, 64, 1.4, 'rgba(64,255,94,0.35)');
    disc(ctx, x + 8, 62, 2, 'rgba(64,255,94,0.4)');
  }
}
function swan(ctx, x, y, s, color, flip) {
  var f = flip ? -1 : 1;
  // body hull, folded wing arcs, S-neck, beak, wake
  ctx.beginPath();
  ctx.moveTo(x - f * s * 1.15, y - s * 0.28);
  ctx.quadraticCurveTo(x - f * s * 0.4, y + s * 0.42, x + f * s * 0.55, y + s * 0.30);
  ctx.quadraticCurveTo(x + f * s * 1.0, y + s * 0.18, x + f * s * 0.92, y - s * 0.22);
  ctx.quadraticCurveTo(x + f * s * 0.2, y - s * 0.52, x - f * s * 0.75, y - s * 0.44);
  ctx.closePath();
  ctx.fillStyle = 'rgba(125,255,158,0.16)'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  arc(ctx, x - f * s * 0.15, y - s * 0.05, s * 0.52, Math.PI * 1.05, Math.PI * 1.95, 1.4, color);
  arc(ctx, x - f * s * 0.15, y - s * 0.05, s * 0.34, Math.PI * 1.05, Math.PI * 1.95, 1.2, color);
  ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + f * s * 0.82, y - s * 0.18);
  ctx.bezierCurveTo(x + f * s * 1.28, y - s * 0.62, x + f * s * 0.72, y - s * 1.05, x + f * s * 1.06, y - s * 1.42);
  ctx.stroke();
  disc(ctx, x + f * s * 1.10, y - s * 1.46, s * 0.17, color);
  poly(ctx, [[x + f * s * 1.24, y - s * 1.52], [x + f * s * 1.58, y - s * 1.40], [x + f * s * 1.22, y - s * 1.32]], 1.6, color, true);
  wave(ctx, y + s * 0.52, x - f * s * 1.5, x + f * s * 0.4, 'rgba(64,255,94,0.4)', 1.3, 2.5);
}
function landmark(ctx, i, hot) {
  var x = SPOT[i][0], y = SPOT[i][1], c = hot ? C_HI : C_MD;
  if (hot) ring(ctx, x, y - 16, 30, 1.6, 'rgba(125,255,158,0.55)');
  if (i === 0) {
    // Tanglin gate: twin pillars, lintel, finials
    line(ctx, x - 16, y, x - 16, y - 44, 4, c); line(ctx, x + 16, y, x + 16, y - 44, 4, c);
    line(ctx, x - 24, y - 44, x + 24, y - 44, 4, c);
    line(ctx, x - 19, y - 34, x + 19, y - 34, 2.4, c);
    disc(ctx, x - 16, y - 50, 3.4, c); disc(ctx, x + 16, y - 50, 3.4, c);
    ring(ctx, x, y - 39, 4.5, 1.6, c);
  } else if (i === 1) {
    swan(ctx, x, y - 6, 17, c, false);
    swan(ctx, x + 52, y - 26, 11, hot ? C_MD : C_DIM, true);
  } else if (i === 2) {
    // orchid arch with flower sprays
    arc(ctx, x, y, 26, Math.PI, Math.PI * 2, hot ? 3.4 : 2.6, c);
    arc(ctx, x, y, 19, Math.PI, Math.PI * 2, 1.6, c);
    line(ctx, x - 26, y, x - 26, y + 6, 3, c); line(ctx, x + 26, y, x + 26, y + 6, 3, c);
    for (var k = 0; k < 7; k++) {
      var a = Math.PI + k * Math.PI / 6;
      var fx = x + Math.cos(a) * 26, fy = y + Math.sin(a) * 26;
      for (var p = 0; p < 5; p++) {
        var pa = p * Math.PI * 2 / 5;
        ring(ctx, fx + Math.cos(pa) * 3.4, fy + Math.sin(pa) * 3.4, 2.6, 1.1, c);
      }
      disc(ctx, fx, fy, 1.6, c);
    }
  } else if (i === 3) {
    // ginger clump: tall arching leaves and a cone flower
    for (var j = -3; j <= 3; j++) {
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + j * 7, y - 30, x + j * 13, y - 44 + Math.abs(j) * 5);
      ctx.stroke();
    }
    poly(ctx, [[x - 6, y - 26], [x, y - 44], [x + 6, y - 26], [x, y - 18]], 1.8, c, true);
    line(ctx, x - 5, y - 32, x + 5, y - 32, 1.2, c);
    line(ctx, x - 4, y - 38, x + 4, y - 38, 1.2, c);
  } else if (i === 4) {
    // eco garden tree: branching trunk, layered canopy
    line(ctx, x, y, x, y - 26, 4, c);
    line(ctx, x, y - 20, x - 16, y - 38, 2.6, c);
    line(ctx, x, y - 22, x + 15, y - 40, 2.6, c);
    ring(ctx, x, y - 42, 16, hot ? 2.6 : 2, c);
    ring(ctx, x - 16, y - 34, 11, 1.7, c);
    ring(ctx, x + 16, y - 36, 12, 1.7, c);
    disc(ctx, x - 7, y - 46, 2, c); disc(ctx, x + 8, y - 40, 2, c); disc(ctx, x + 2, y - 52, 2, c);
  } else {
    // Botany Centre: domed building with columns
    arc(ctx, x, y - 26, 22, Math.PI, Math.PI * 2, hot ? 3 : 2.4, c);
    line(ctx, x, y - 48, x, y - 56, 2.4, c); disc(ctx, x, y - 58, 2.6, c);
    line(ctx, x - 26, y - 26, x + 26, y - 26, 3, c);
    for (var m = -2; m <= 2; m++) line(ctx, x + m * 11, y - 26, x + m * 11, y, 2.4, c);
    line(ctx, x - 28, y, x + 28, y, 3, c);
    arc(ctx, x, y - 12, 7, Math.PI, Math.PI * 2, 1.6, c);
  }
  textC(ctx, SHORT[i], x, y + 20, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
}
function shore(ctx, hotIdx) {
  lake(ctx);
  for (var i = 0; i < 6; i++) landmark(ctx, i, i === hotIdx);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    shore(ctx, idx);
    person(ctx, 30, 222, 12, C_MD);
    beam(ctx, 40, 196, SPOT[idx][0], SPOT[idx][1] - 22);
    textC(ctx, POINTS[idx], 226, 26, 'bold 18px sans-serif', C_HI);
  } else if (kind === 'guide') {
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    shore(ctx, sel);
    person(ctx, 30, 222, 13, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 40 + Math.cos(ang) * 300, ey = 198 + Math.sin(ang) * 150;
        ex = Math.max(24, Math.min(428, ex)); ey = Math.max(30, Math.min(216, ey));
        beam(ctx, 40, 198, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        ring(ctx, ex, ey, 11, 1.6, 'rgba(125,255,158,0.7)');
        textC(ctx, CARD[page._bearing] + '  ' + page._dist + ' m', 226, 30, 'bold 22px sans-serif', C_HI);
        textC(ctx, st.point.name, 286, 218, '13px sans-serif', C_MD);
      } else {
        beam(ctx, 40, 198, SPOT[sel][0], SPOT[sel][1] - 22);
        textC(ctx, 'Registered - tap Measure', 226, 28, 'bold 15px sans-serif', C_HI);
        textC(ctx, st.point.name, 286, 218, '13px sans-serif', C_MD);
      }
    } else {
      // dotted sight line: no beam until a point is registered by GPS
      var tx = SPOT[sel][0], ty = SPOT[sel][1] - 22;
      for (i = 1; i <= 10; i++) disc(ctx, 40 + (tx - 40) * i / 11, 198 + (ty - 198) * i / 11, 2, C_DIM);
      textC(ctx, 'Not registered yet', 226, 28, 'bold 15px sans-serif', C_HI);
      textC(ctx, POINTS[sel] + ' - stand there, tap Register', 226, 64, '12px sans-serif', C_MD);
    }
  } else {
    shore(ctx, -1);
    var recs = recordsOf(page);
    textC(ctx, 'Back at the point: ' + recs.length, 226, 28, 'bold 17px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrivals logged yet', 226, 50, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var fx = 70 + i * 46, fy = 150 + Math.sin(i * 1.1) * 16;
      line(ctx, fx, fy, fx, fy - 34, 2.4, C_MD);
      fillPoly(ctx, [[fx, fy - 34], [fx + 22, fy - 27], [fx, fy - 20]], 'rgba(125,255,158,0.35)');
      poly(ctx, [[fx, fy - 34], [fx + 22, fy - 27], [fx, fy - 20]], 1.6, C_HI, true);
      disc(ctx, fx, fy, 3, C_MD);
    }
    if (recs.length) textC(ctx, 'Latest: ' + String(recs[recs.length - 1].item || ''), 286, 218, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
