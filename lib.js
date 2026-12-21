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



// House cross-section: three rooms side by side (genkan door for leave-home
// proof, laundry machine round window, origami crane); the focused room
// opens bright. Sub-pages enlarge their own vignette (v1.1.0).
// Mechanism, content, storage key unchanged from v1.0.0.
function door(ctx, x, y, s, open, c) {
  // genkan door with frame, mail slot, knob; open = door ajar wedge
  rr(ctx, x - 26 * s, y - 62 * s, 52 * s, 124 * s, 3); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  if (open) {
    fillPoly(ctx, [[x - 26 * s, y - 62 * s], [x + 6 * s, y - 50 * s], [x + 6 * s, y + 50 * s], [x - 26 * s, y + 62 * s]], C_FILL2);
    poly(ctx, [[x - 26 * s, y - 62 * s], [x + 6 * s, y - 50 * s], [x + 6 * s, y + 50 * s], [x - 26 * s, y + 62 * s]], 2, c, true);
    line(ctx, x - 14 * s, y - 30 * s, x - 14 * s, y + 30 * s, 1.4, C_DIM);
  } else {
    line(ctx, x - 16 * s, y - 48 * s, x + 16 * s, y - 48 * s, 1.4, C_DIM);
    line(ctx, x - 16 * s, y + 34 * s, x + 16 * s, y + 34 * s, 1.4, C_DIM);
    rr(ctx, x - 14 * s, y + 8 * s, 28 * s, 6 * s, 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke();
  }
  disc(ctx, x + (open ? -2 : 18) * s, y, 3.4 * s, c);
  // key hanging beside the door
  ring(ctx, x + 34 * s, y - 34 * s, 6 * s, 1.8, c);
  line(ctx, x + 34 * s, y - 28 * s, x + 34 * s, y - 12 * s, 2, c);
  line(ctx, x + 34 * s, y - 16 * s, x + 40 * s, y - 16 * s, 2, c);
  line(ctx, x + 34 * s, y - 11 * s, x + 39 * s, y - 11 * s, 2, c);
}
function flame(ctx, x, y, s, c) {
  poly(ctx, [[x, y - 16 * s], [x + 7 * s, y - 2 * s], [x + 3 * s, y + 6 * s], [x - 3 * s, y + 6 * s], [x - 7 * s, y - 2 * s]], 1.8, c, true);
  poly(ctx, [[x, y - 7 * s], [x + 3 * s, y + 1 * s], [x - 3 * s, y + 1 * s]], 1.2, c, true);
}
function machine(ctx, x, y, s, c, bubbles, spin) {
  // front-load machine: body, control strip, round window with water + bubbles
  rr(ctx, x - 34 * s, y - 52 * s, 68 * s, 104 * s, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
  line(ctx, x - 34 * s, y - 36 * s, x + 34 * s, y - 36 * s, 1.6, C_DIM);
  ring(ctx, x - 20 * s, y - 44 * s, 5 * s, 1.8, c);
  line(ctx, x - 20 * s, y - 44 * s, x - 16 * s, y - 48 * s, 1.8, c);
  disc(ctx, x + 12 * s, y - 44 * s, 2.4 * s, c); disc(ctx, x + 22 * s, y - 44 * s, 2.4 * s, C_DIM);
  ring(ctx, x, y + 4 * s, 26 * s, 2.6, c);
  ring(ctx, x, y + 4 * s, 21 * s, 1.4, C_DIM);
  // water chord + laundry lump
  arc(ctx, x, y + 4 * s, 19 * s, Math.PI * 0.15, Math.PI * 0.85, 2, 'rgba(125,255,158,0.65)');
  poly(ctx, [[x - 14 * s, y + 16 * s], [x - 4 * s, y + 6 * s], [x + 6 * s, y + 12 * s], [x + 14 * s, y + 16 * s]], 1.6, C_DIM);
  var i;
  for (i = 0; i < bubbles; i++) {
    var a = spin + i * 2.4, r = (7 + (i % 3) * 5) * s;
    ring(ctx, x + Math.cos(a) * r, y + 4 * s + Math.sin(a) * r * 0.8, (2 + (i % 3)) * s, 1.2, 'rgba(125,255,158,0.7)');
  }
  line(ctx, x - 26 * s, y + 52 * s, x - 26 * s, y + 58 * s, 2.4, c);
  line(ctx, x + 26 * s, y + 52 * s, x + 26 * s, y + 58 * s, 2.4, c);
}
function crane(ctx, x, y, s, c, fold) {
  // origami crane: body diamond, two wing triangles, neck + beak, tail
  fillPoly(ctx, [[x - 34 * s, y + 6 * s], [x, y - 10 * s], [x + 34 * s, y + 6 * s], [x, y + 14 * s]], C_FILL2);
  poly(ctx, [[x - 34 * s, y + 6 * s], [x, y - 10 * s], [x + 34 * s, y + 6 * s], [x, y + 14 * s]], 2, c, true);
  poly(ctx, [[x - 6 * s, y - 4 * s], [x - 30 * s, y - 34 * s], [x + 2 * s, y - 12 * s]], 2, c, true); // left wing
  poly(ctx, [[x + 6 * s, y - 4 * s], [x + 30 * s, y - 34 * s], [x - 2 * s, y - 12 * s]], 2, c, true); // right wing
  poly(ctx, [[x + 10 * s, y - 2 * s], [x + 26 * s, y - 30 * s], [x + 34 * s, y - 26 * s], [x + 18 * s, y + 2 * s]], 2, c, true); // neck
  poly(ctx, [[x + 30 * s, y - 30 * s], [x + 44 * s, y - 24 * s], [x + 31 * s, y - 22 * s]], 1.8, c, true); // beak
  poly(ctx, [[x - 12 * s, y + 2 * s], [x - 40 * s, y - 18 * s], [x - 18 * s, y + 8 * s]], 1.8, c, true); // tail
  if (fold) { // crease lines
    line(ctx, x, y - 10 * s, x, y + 14 * s, 1.1, C_DIM);
    line(ctx, x - 30 * s, y - 34 * s, x + 2 * s, y - 12 * s, 1.1, C_DIM);
    line(ctx, x + 30 * s, y - 34 * s, x - 2 * s, y - 12 * s, 1.1, C_DIM);
  }
}
function kabuto(ctx, x, y, s, c) {
  poly(ctx, [[x - 36 * s, y + 16 * s], [x - 22 * s, y - 14 * s], [x, y - 24 * s], [x + 22 * s, y - 14 * s], [x + 36 * s, y + 16 * s]], 2.2, c);
  poly(ctx, [[x - 36 * s, y + 16 * s], [x + 36 * s, y + 16 * s], [x + 28 * s, y + 26 * s], [x - 28 * s, y + 26 * s]], 2, c, true);
  line(ctx, x, y - 24 * s, x, y + 16 * s, 1.2, C_DIM);
  line(ctx, x - 20 * s, y - 12 * s, x - 16 * s, y + 16 * s, 1.2, C_DIM);
  line(ctx, x + 20 * s, y - 12 * s, x + 16 * s, y + 16 * s, 1.2, C_DIM);
}
function balloon(ctx, x, y, s, c) {
  poly(ctx, [[x, y - 34 * s], [x + 28 * s, y - 8 * s], [x + 20 * s, y + 22 * s], [x - 20 * s, y + 22 * s], [x - 28 * s, y - 8 * s]], 2.2, c, true);
  line(ctx, x, y - 34 * s, x, y + 22 * s, 1.2, C_DIM);
  line(ctx, x - 28 * s, y - 8 * s, x + 28 * s, y - 8 * s, 1.2, C_DIM);
  poly(ctx, [[x - 6 * s, y + 22 * s], [x + 6 * s, y + 22 * s], [x, y + 32 * s]], 1.8, c, true);
}
function stamp(ctx, x, y, r, label, c) {
  ring(ctx, x, y, r, 2, c);
  ring(ctx, x, y, r - 3.5, 1.1, c);
  textC(ctx, label, x, y + 4, 'bold 11px sans-serif', c);
}
function pointIcon(ctx, i, x, y, s, c) {
  if (i === 0) { // gas stove: burner ring + flame
    ring(ctx, x, y + 8 * s, 13 * s, 2, c); ring(ctx, x, y + 8 * s, 6 * s, 1.6, c);
    flame(ctx, x, y - 8 * s, s, c);
    line(ctx, x - 18 * s, y + 22 * s, x + 18 * s, y + 22 * s, 2, c);
  } else if (i === 1) { // door key
    ring(ctx, x - 6 * s, y - 8 * s, 9 * s, 2.2, c);
    line(ctx, x, y - 2 * s, x + 16 * s, y + 14 * s, 2.4, c);
    line(ctx, x + 10 * s, y + 8 * s, x + 16 * s, y + 2 * s, 2.2, c);
    line(ctx, x + 15 * s, y + 13 * s, x + 21 * s, y + 7 * s, 2.2, c);
  } else if (i === 2) { // window with latch
    rr(ctx, x - 17 * s, y - 20 * s, 34 * s, 40 * s, 2); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x, y - 20 * s, x, y + 20 * s, 1.6, C_DIM);
    line(ctx, x - 17 * s, y, x + 17 * s, y, 1.6, C_DIM);
    disc(ctx, x + 4 * s, y, 3 * s, c);
  } else if (i === 3) { // faucet + drop
    poly(ctx, [[x - 14 * s, y + 18 * s], [x - 14 * s, y - 12 * s], [x + 10 * s, y - 12 * s], [x + 10 * s, y - 2 * s]], 2.4, c);
    line(ctx, x - 20 * s, y + 18 * s, x - 8 * s, y + 18 * s, 2.4, c);
    poly(ctx, [[x + 10 * s, y + 4 * s], [x + 15 * s, y + 13 * s], [x + 10 * s, y + 19 * s], [x + 5 * s, y + 13 * s]], 1.8, c, true);
  } else { // air conditioner: box + louvers + cool air
    rr(ctx, x - 22 * s, y - 18 * s, 44 * s, 20 * s, 3); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x - 18 * s, y - 4 * s, x + 18 * s, y - 4 * s, 1.6, C_DIM);
    steam(ctx, x - 10 * s, y + 20 * s, 14 * s, C_DIM, 1.6);
    steam(ctx, x + 8 * s, y + 20 * s, 14 * s, C_DIM, 1.6);
  }
}
var POINT_NAMES = ['ガスコンロ', '玄関の鍵', '窓の鍵', '水道', 'エアコン'];
var MACHINE_NAMES = ['洗濯機 A', '洗濯機 B', '乾燥機'];
function remainMin(m) {
  if (!m || !m.endAt) return -1;
  return Math.round((m.endAt - Date.now()) / 60000);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    // house section: roof, three rooms, floor
    poly(ctx, [[16, 52], [226, 14], [436, 52]], 2.6, C_MD);
    line(ctx, 30, 52, 422, 52, 1.6, C_DIM);
    line(ctx, 30, 52, 30, 206, 2.2, C_DIM); line(ctx, 422, 52, 422, 206, 2.2, C_DIM);
    line(ctx, 161, 52, 161, 206, 1.8, C_FAINT); line(ctx, 291, 52, 291, 206, 1.8, C_FAINT);
    line(ctx, 16, 206, 436, 206, 2.6, C_MD);
    for (i = 0; i < 12; i++) line(ctx, 34 + i * 34, 206, 26 + i * 34, 216, 1.4, C_FAINT);
    var focus = page._focus || 0;
    var today = new Date().toISOString().slice(0, 10);
    var proofDone = !!(st && st.proof && st.proof.date === today);
    var running = 0;
    if (st && st.laundry) st.laundry.forEach(function (m) { if (m.endAt && m.endAt > Date.now()) running++; });
    var doneWorks = (st && st.origami && st.origami.done) ? st.origami.done.length : 0;
    // room 1: genkan
    if (focus === 0) { rr(ctx, 38, 60, 115, 140, 6); ctx.fillStyle = C_FILL2; ctx.fill(); }
    door(ctx, 88, 136, 0.92, focus === 0, focus === 0 ? C_HI : C_MD);
    flame(ctx, 132, 84, 0.8, C_DIM); // gas valve flame reminder
    if (proofDone) stamp(ctx, 128, 172, 15, '済', C_HI);
    textC(ctx, 'でかける前', 95, 74, (focus === 0 ? 'bold ' : '') + '13px sans-serif', focus === 0 ? C_HI : C_MD);
    textC(ctx, proofDone ? ('今日 完了 ' + st.proof.at) : '今日 まだ', 95, 222, '11px sans-serif', proofDone ? C_HI : C_DIM);
    // room 2: laundry
    if (focus === 1) { rr(ctx, 169, 60, 114, 140, 6); ctx.fillStyle = C_FILL2; ctx.fill(); }
    machine(ctx, 226, 136, 0.95, focus === 1 ? C_HI : C_MD, running ? 7 : 2, running ? 1.2 : 0);
    textC(ctx, 'ランドリー', 226, 74, (focus === 1 ? 'bold ' : '') + '13px sans-serif', focus === 1 ? C_HI : C_MD);
    textC(ctx, '稼働中 ' + running + ' 台', 226, 222, '11px sans-serif', running ? C_HI : C_DIM);
    // room 3: origami
    if (focus === 2) { rr(ctx, 299, 60, 115, 140, 6); ctx.fillStyle = C_FILL2; ctx.fill(); }
    crane(ctx, 356, 128, focus === 2 ? 1.15 : 1.0, focus === 2 ? C_HI : C_MD, true);
    // paper sheet under crane
    poly(ctx, [[322, 168], [356, 156], [390, 168], [356, 182]], 1.6, C_DIM, true);
    line(ctx, 322, 168, 390, 168, 1.1, C_FAINT);
    textC(ctx, 'おりがみ', 356, 74, (focus === 2 ? 'bold ' : '') + '13px sans-serif', focus === 2 ? C_HI : C_MD);
    textC(ctx, '完成 ' + doneWorks + ' / 3 作品', 356, 222, '11px sans-serif', doneWorks ? C_HI : C_DIM);
    if (focus === 3) { // speak: sound arcs from the roof
      arc(ctx, 226, 30, 12, -0.5, 0.5, 2.2, C_HI);
      arc(ctx, 226, 30, 20, -0.5, 0.5, 2, C_MD);
      arc(ctx, 226, 30, 28, -0.5, 0.5, 1.6, C_DIM);
    }
  } else if (kind === 'proof') {
    var idx = page._idx || 0, marks = page._marks || [];
    var done = marks.filter(Boolean).length;
    // big genkan door left, five point vignettes along the wall
    door(ctx, 66, 118, 1.25, done >= 5, C_MD);
    textC(ctx, '玄関', 66, 212, '12px sans-serif', C_DIM);
    if (done >= 5) stamp(ctx, 66, 96, 24, '完了', C_HI);
    for (i = 0; i < 5; i++) {
      var x = 168 + i * 62, hot = i === idx, m = marks[i];
      if (hot) { ring(ctx, x, 84, 30, 1.8, 'rgba(125,255,158,0.6)'); }
      pointIcon(ctx, i, x, 84, hot ? 1.15 : 0.95, hot ? C_HI : (m ? C_MD : C_DIM));
      textC(ctx, POINT_NAMES[i], x, 132, (hot ? 'bold ' : '') + '11px sans-serif', hot ? C_HI : C_MD);
      if (m) { stamp(ctx, x, 162, 15, m.mode, C_MD); textC(ctx, m.at, x, 192, '11px monospace', C_DIM); }
      else textC(ctx, '未', x, 166, '12px sans-serif', C_DIM);
    }
    textC(ctx, '出発前チェック ' + done + ' / 5', 282, 28, 'bold 16px sans-serif', C_HI);
    textC(ctx, done >= 5 ? '全部そろいました。出発できます' : ('今: ' + POINT_NAMES[idx] + ' ・ 写真か手動で確認'), 282, 216, '12px sans-serif', C_MD);
  } else if (kind === 'laundry') {
    var sel = page._sel || 0, preset = [30, 45, 60][page._preset || 0];
    var ms = (st && st.laundry) || [];
    textC(ctx, '時間設定 ' + preset + ' 分', 226, 24, 'bold 15px sans-serif', C_HI);
    // preset dial arc under the title
    arc(ctx, 226, 56, 20, Math.PI, Math.PI * 2, 2, C_FAINT);
    var pa = Math.PI + (page._preset || 0) / 2 * Math.PI;
    line(ctx, 226, 56, 226 + Math.cos(pa) * 18, 56 + Math.sin(pa) * 18, 2.6, C_HI);
    disc(ctx, 226, 56, 2.6, C_HI);
    textC(ctx, '30', 196, 58, '10px monospace', C_DIM);
    textC(ctx, '60', 256, 58, '10px monospace', C_DIM);
    for (i = 0; i < 3; i++) {
      var mx = 82 + i * 144, mhot = i === sel, mm = ms[i];
      var rem = remainMin(mm);
      if (mhot) { rr(ctx, mx - 58, 62, 116, 146, 8); ctx.fillStyle = C_FILL2; ctx.fill(); }
      machine(ctx, mx, 138, mhot ? 1.05 : 0.92, mhot ? C_HI : C_MD, rem > 0 ? 8 : 1, i * 1.7 + (rem > 0 ? 0.9 : 0));
      textC(ctx, MACHINE_NAMES[i], mx, 78, (mhot ? 'bold ' : '') + '13px sans-serif', mhot ? C_HI : C_MD);
      textC(ctx, rem < 0 ? '未開始' : (rem <= 0 ? '終了' : 'あと ' + rem + ' 分'), mx, 220, (rem > 0 ? 'bold ' : '') + '13px sans-serif', rem > 0 ? C_HI : C_DIM);
      if (rem > 0) { // remaining arc over the window
        arc(ctx, mx, 142, 34, -Math.PI / 2, -Math.PI / 2 + Math.min(1, rem / 60) * Math.PI * 2, 2.6, C_HI);
      }
    }
  } else if (kind === 'origami') {
    var work = page._work || 0, step = page._step || 0;
    var stepText = (page.data && page.data.stepText) || '';
    var workLine = (page.data && page.data.work) || '';
    var stepBig = (page.data && page.data.stepBig) || '';
    var total = 8; var tm = String(stepBig).match(/\/\s*(\d+)/); if (tm) total = parseInt(tm[1], 10);
    // paper sheet left with creases accumulating per step
    var px = 128, py = 118, ps = 74;
    rr(ctx, px - ps, py - ps, ps * 2, ps * 2, 3); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
    var creases = [
      [[px - ps, py - ps], [px + ps, py + ps]], [[px + ps, py - ps], [px - ps, py + ps]],
      [[px, py - ps], [px, py + ps]], [[px - ps, py], [px + ps, py]],
      [[px - ps, py - ps], [px + ps, py - ps]], [[px - ps, py + ps], [px + ps, py + ps]],
      [[px - ps, py - ps], [px - ps, py + ps]], [[px + ps, py - ps], [px + ps, py + ps]]
    ];
    for (i = 0; i < Math.min(step + 1, creases.length); i++) {
      line(ctx, creases[i][0][0], creases[i][0][1], creases[i][1][0], creases[i][1][1], i === step ? 2.2 : 1.2, i === step ? C_HI : C_DIM);
    }
    // folded corner grows with progress
    var f = 14 + step * 6;
    fillPoly(ctx, [[px + ps - f, py - ps], [px + ps, py - ps + f], [px + ps - f, py - ps + f]], C_FILL2);
    poly(ctx, [[px + ps - f, py - ps], [px + ps, py - ps + f], [px + ps - f, py - ps + f]], 1.8, C_HI, true);
    // finished silhouette right, rising with progress
    var lift = step * 4;
    if (work === 0) crane(ctx, 348, 118 - lift, 1.25, C_HI, true);
    else if (work === 1) kabuto(ctx, 348, 118 - lift, 1.25, C_HI);
    else balloon(ctx, 348, 118 - lift, 1.25, C_HI);
    textC(ctx, workLine, 348, 196, '13px sans-serif', C_MD);
    textC(ctx, stepBig, 128, 216, 'bold 14px sans-serif', C_HI);
    // step text big across the top
    textC(ctx, stepText, 226, 30, 'bold 19px sans-serif', C_HI);
    // progress fold ticks under paper
    for (i = 0; i < total; i++) {
      var tx = 226 - (total - 1) * 11 + i * 22;
      if (i < step) disc(ctx, tx, 222, 4, C_MD);
      else if (i === step) ring(ctx, tx, 222, 5.5, 2.2, C_HI);
      else ring(ctx, tx, 222, 4, 1.4, C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
