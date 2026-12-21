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
// GlobalHook is the host prefix before every action key: ignored, never ledgered.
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


// Irish coast cliff profile: layered strata cliffs fall to a swell-lined
// sea, a lighthouse stands on the headland, and the six meeting points are
// landmarks along the cliff path. Guide throws the bearing beam over the
// sea; record plants a flag per arrival along the path (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['Cliffs', 'Harbour', 'Lighthouse', 'Beach', 'Village', 'Path start'];
var SPOTS = [[66, 128], [132, 104], [202, 76], [272, 96], [342, 82], [408, 104]];
function coast(ctx) {
  var i;
  // sea: swell lines rolling in from the left and along the foot
  for (i = 0; i < 5; i++) wave(ctx, 168 + i * 13, 0, 300 - i * 26, 'rgba(64,255,94,' + (0.5 - i * 0.07) + ')', 1.8, 4);
  wave(ctx, 60, 0, 120, 'rgba(64,255,94,0.3)', 1.5, 3);
  wave(ctx, 88, 0, 84, 'rgba(64,255,94,0.25)', 1.5, 3);
  // cliff mass: strata bands stepping down to the shore
  fillPoly(ctx, [[36, 226], [52, 150], [120, 118], [196, 88], [268, 108], [340, 94], [452, 118], [452, 226]], C_FILL);
  poly(ctx, [[52, 150], [120, 118], [196, 88], [268, 108], [340, 94], [452, 118]], 2.4, 'rgba(64,255,94,0.65)');
  for (i = 0; i < 4; i++) {
    var dy = 26 + i * 24;
    poly(ctx, [[70 + i * 8, 150 + dy * 0.6], [150, 122 + dy * 0.55], [230, 104 + dy * 0.5], [320, 112 + dy * 0.45], [452, 132 + dy * 0.4]],
      1.3, i % 2 ? C_FAINT : 'rgba(64,255,94,0.32)');
  }
  // rock cracks and shore rocks in the surf
  for (i = 0; i < 7; i++) {
    var x = 96 + i * 48;
    poly(ctx, [[x, 226], [x + 9, 182 - (i % 3) * 9], [x - 5, 146 - (i % 2) * 12]], 1.2, 'rgba(64,255,94,0.3)');
  }
  poly(ctx, [[8, 226], [30, 206], [54, 220], [72, 226]], 1.8, C_DIM, true);
  poly(ctx, [[120, 226], [140, 210], [164, 222], [178, 226]], 1.6, C_DIM, true);
  // cliff path: dashed line joining the landmarks
  ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(SPOTS[0][0], SPOTS[0][1] + 8);
  for (i = 1; i < 6; i++) ctx.lineTo(SPOTS[i][0], SPOTS[i][1] + 8);
  ctx.stroke();
}
function landmark(ctx, i, hot) {
  var x = SPOTS[i][0], y = SPOTS[i][1], c = hot ? C_HI : C_MD;
  if (i === 0) { // cliffs flag on a cairn
    poly(ctx, [[x - 12, y + 8], [x, y - 4], [x + 12, y + 8]], 2, c, true);
    line(ctx, x, y - 4, x, y - 26, 2.2, c);
    fillPoly(ctx, [[x, y - 26], [x + 16, y - 20], [x, y - 14]], c);
  } else if (i === 1) { // harbour steps down to a boat
    for (var s = 0; s < 4; s++) line(ctx, x - 14 + s * 7, y - 16 + s * 7, x - 2 + s * 7, y - 16 + s * 7, 2.4, c);
    poly(ctx, [[x - 16, y + 16], [x + 18, y + 16], [x + 10, y + 24], [x - 8, y + 24]], 2, c, true);
    line(ctx, x + 2, y + 16, x + 2, y - 2, 2, c);
    poly(ctx, [[x + 2, y - 2], [x + 14, y + 12], [x + 2, y + 12]], 1.6, c, true);
  } else if (i === 2) { // lighthouse with striped tower and lamp
    poly(ctx, [[x - 9, y + 8], [x - 6, y - 34], [x + 6, y - 34], [x + 9, y + 8]], 2.2, c, true);
    line(ctx, x - 7.6, y - 12, x + 7.6, y - 12, 2, c);
    line(ctx, x - 6.8, y - 24, x + 6.8, y - 24, 2, c);
    rr(ctx, x - 7, y - 46, 14, 12, 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, x, y - 40, 3.6, hot ? C_HI : C_MD);
    poly(ctx, [[x - 9, y - 46], [x, y - 56], [x + 9, y - 46]], 2, c, true);
    if (hot) beam(ctx, x - 8, y - 40, x - 96, y - 18);
  } else if (i === 3) { // beach car park: a small car
    poly(ctx, [[x - 18, y + 6], [x - 14, y - 4], [x - 6, y - 12], [x + 8, y - 12], [x + 16, y - 3], [x + 18, y + 6]], 2.2, c, true);
    line(ctx, x - 1, y - 12, x - 1, y - 3, 1.6, c);
    disc(ctx, x - 10, y + 8, 4.4, c); disc(ctx, x + 11, y + 8, 4.4, c);
  } else if (i === 4) { // village green: two cottages
    poly(ctx, [[x - 20, y + 8], [x - 20, y - 6], [x - 9, y - 16], [x + 2, y - 6], [x + 2, y + 8]], 2, c, true);
    poly(ctx, [[x + 4, y + 8], [x + 4, y - 2], [x + 13, y - 10], [x + 22, y - 2], [x + 22, y + 8]], 2, c, true);
    rr(ctx, x - 13, y - 2, 7, 10, 1); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke();
    disc(ctx, x + 13, y + 1, 2.6, c);
  } else { // coast path start: finger signpost
    line(ctx, x, y + 10, x, y - 28, 2.6, c);
    poly(ctx, [[x, y - 28], [x + 22, y - 24], [x, y - 18]], 2, c, true);
    poly(ctx, [[x, y - 16], [x - 20, y - 12], [x, y - 6]], 2, c, true);
  }
  if (hot) ring(ctx, x, y - 8, 30, 1.5, 'rgba(125,255,158,0.55)');
  textC(ctx, NAMES[i], x, y + 30, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    coast(ctx);
    for (i = 0; i < 6; i++) landmark(ctx, i, i === (page._idx || 0));
    person(ctx, 24, 196, 12, C_MD);
    beam(ctx, 24, 172, SPOTS[page._idx || 0][0], SPOTS[page._idx || 0][1] - 10);
    text(ctx, 'Irish coast path', 8, 24, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    coast(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    for (i = 0; i < 6; i++) landmark(ctx, i, i === sel);
    person(ctx, 40, 200, 13, C_MD);
    // distance rings over the sea
    for (i = 1; i <= 3; i++) arc(ctx, 40, 176, i * 42, -Math.PI * 0.55, Math.PI * 0.25, 1.2, C_FAINT);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 40 + Math.cos(ang) * 200, ey = 176 + Math.sin(ang) * 110;
        beam(ctx, 40, 176, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][page._bearing] + '  ' + page._dist + ' m', 250, 34, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 40, 176, SPOTS[sel][0], SPOTS[sel][1] - 10);
        textC(ctx, 'Registered - measure for direction', 250, 34, '13px sans-serif', C_MD);
      }
    } else {
      textC(ctx, 'Not registered - stand at the point first', 250, 34, '13px sans-serif', C_MD);
    }
  } else {
    coast(ctx);
    for (i = 0; i < 6; i++) landmark(ctx, i, false);
    var recs = recordsOf(page);
    textC(ctx, 'Back at the meeting point ' + recs.length + (recs.length === 1 ? ' time' : ' times'), 226, 34, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No arrivals yet', 226, 60, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var fx = 52 + i * 50, fy = 196 - (i % 2) * 12;
      line(ctx, fx, fy, fx, fy - 34, 2.2, C_MD);
      fillPoly(ctx, [[fx, fy - 34], [fx + 18, fy - 27], [fx, fy - 20]], C_MD);
      disc(ctx, fx, fy + 2, 3, C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
