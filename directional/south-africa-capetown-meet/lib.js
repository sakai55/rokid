import wx from 'wx';
// Table Mountain flat top as horizon; meeting points along cableway and contours, beam to the pick (v1.1.0). Mechanism, content, storage key, error codes unchanged from v1.0.0.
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
  var k = (key === 'GlobalHook') ? 'Enter' : key;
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

// Table Mountain's flat top is the horizon; six meeting points sit along the
// cableway line and the contour lines under it, the beam points at the pick.
var NAMES = ['Waterfront', 'Cableway', 'Kirstenbosch', 'Camps Bay', 'Bo-Kaap', 'Greenmarket'];
var SPOT = [[64, 190], [150, 92], [268, 168], [338, 196], [222, 132], [110, 168]];
function mountain(ctx) {
  // sea + harbour foreground
  wave(ctx, 214, 0, 452, 'rgba(64,255,94,0.35)', 1.6, 4);
  wave(ctx, 222, 20, 452, 'rgba(64,255,94,0.22)', 1.4, 3);
  // flat-topped Table Mountain massif
  fillPoly(ctx, [[30, 206], [86, 108], [118, 84], [330, 84], [372, 116], [424, 206]], C_FILL);
  poly(ctx, [[30, 206], [86, 108], [118, 84], [330, 84], [372, 116], [424, 206]], 2.4, C_MD);
  line(ctx, 118, 84, 330, 84, 3.2, C_HI); // the table top
  // cliff strata + contour lines
  var i;
  for (i = 0; i < 4; i++) {
    var y = 104 + i * 24;
    poly(ctx, [[96 - i * 12, y], [150, y - 6], [230, y + 2], [310, y - 5], [356 + i * 10, y + 4]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)');
  }
  // Lion's Head cone left, Devil's Peak right
  poly(ctx, [[0, 206], [34, 132], [62, 206]], 1.8, 'rgba(64,255,94,0.5)');
  poly(ctx, [[392, 206], [428, 140], [452, 206]], 1.8, 'rgba(64,255,94,0.5)');
  // cableway: twin cables from lower station to the top, rotating car
  line(ctx, 150, 196, 196, 84, 1.4, C_DIM);
  line(ctx, 162, 196, 208, 84, 1.4, C_DIM);
  rr(ctx, 168, 128, 26, 18, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, 181, 128, 190, 112, 2, C_MD);
  line(ctx, 174, 137, 188, 137, 1.4, C_DIM);
  // city lights at the foot
  for (i = 0; i < 14; i++) disc(ctx, 60 + i * 26 + (i % 3) * 5, 202 - (i % 4) * 3, 1.6, 'rgba(125,255,158,0.55)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    mountain(ctx);
    var sx = SPOT[page._idx][0], sy = SPOT[page._idx][1];
    beam(ctx, 24, 220, sx, sy);
    person(ctx, 24, 222, 11, C_MD);
    for (i = 0; i < 6; i++) {
      var hot = i === page._idx, x = SPOT[i][0], y = SPOT[i][1];
      if (hot) { ring(ctx, x, y, 13, 1.6, 'rgba(125,255,158,0.6)'); ring(ctx, x, y, 19, 1.1, 'rgba(125,255,158,0.3)'); }
      disc(ctx, x, y, hot ? 6 : 4, hot ? C_HI : C_DIM);
      line(ctx, x, y, x, y + 12, 1.6, hot ? C_HI : C_DIM);
      var lx = Math.max(38, Math.min(414, x));
      textC(ctx, NAMES[i], lx, y - 16, (hot ? 'bold 14px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, 'Table Mountain', 308, 66, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    mountain(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var tx = SPOT[sel][0], ty = SPOT[sel][1];
    person(ctx, 40, 222, 13, C_MD);
    if (st && st.point) {
      disc(ctx, tx, ty, 6, C_HI); ring(ctx, tx, ty, 13, 1.6, 'rgba(125,255,158,0.6)');
      textC(ctx, NAMES[sel], tx, ty - 18, 'bold 14px sans-serif', C_HI);
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 40 + Math.cos(ang) * 150, ey = 200 + Math.sin(ang) * 110;
        beam(ctx, 40, 200, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][page._bearing] + '  ' + page._dist + ' m', 226, 40, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 40, 200, tx, ty);
        textC(ctx, 'Registered - measure for direction', 226, 40, '13px sans-serif', C_MD);
      }
    } else {
      ring(ctx, tx, ty, 12, 1.6, C_DIM);
      textC(ctx, NAMES[sel], tx, ty - 18, 'bold 14px sans-serif', C_MD);
      textC(ctx, 'Not registered yet - stand there, register', 226, 40, '13px sans-serif', C_MD);
    }
  } else {
    // record: harbour quay, one flag per arrival along the waterfront edge
    wave(ctx, 196, 0, 452, 'rgba(64,255,94,0.4)', 1.8, 5);
    wave(ctx, 210, 0, 452, 'rgba(64,255,94,0.28)', 1.6, 4);
    wave(ctx, 222, 0, 452, 'rgba(64,255,94,0.2)', 1.4, 3);
    fillPoly(ctx, [[0, 188], [452, 188], [452, 200], [0, 200]], C_FILL2);
    line(ctx, 0, 188, 452, 188, 2.4, C_MD);
    // moored boats
    for (i = 0; i < 3; i++) {
      var bx = 70 + i * 150;
      poly(ctx, [[bx - 34, 206], [bx + 34, 206], [bx + 22, 218], [bx - 22, 218]], 2, 'rgba(64,255,94,0.55)', true);
      line(ctx, bx, 206, bx, 172, 2, 'rgba(64,255,94,0.55)');
      poly(ctx, [[bx, 172], [bx, 202], [bx + 24, 202]], 1.6, 'rgba(64,255,94,0.45)', true);
    }
    var recs = recordsOf(page);
    textC(ctx, 'Arrivals back at the meeting point: ' + recs.length, 226, 36, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrival logged yet', 226, 92, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var fx = 44 + i * 52;
      line(ctx, fx, 188, fx, 138, 2.2, C_MD);
      fillPoly(ctx, [[fx, 138], [fx + 26, 146], [fx, 154]], 'rgba(125,255,158,0.75)');
      textC(ctx, String(recs[i].item || '').split(' ')[0], fx + 6, 128, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
