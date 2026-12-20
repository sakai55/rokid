import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown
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


// Hanok courtyard plan (v1.1.0): a ㄷ-shaped house wraps the yard -
// sarangchae on the left wing, anchae across the top, daecheong deck in
// the middle, kitchen on the right wing, gate at the bottom, onggi jars
// on the jangdokdae. The chosen room glows under its eaves.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var ROOMS = ['사랑채', '안채', '대청마루', '부엌', '화장실', '마당'];
// room footprints on the plan: x, y, w, h
var PLAN = [[26, 66, 96, 118], [150, 30, 152, 62], [150, 104, 152, 52], [330, 66, 96, 118], [330, 196, 96, 34], [150, 168, 152, 62]];
function roof(ctx, x, y, w, hot, doneRatio) {
  var c = hot ? C_HI : C_MD;
  // curved tiled roof: two eave sweeps with tile ribs and upturned ends
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y + 6);
  ctx.quadraticCurveTo(x + w / 2, y - 16, x + w + 8, y + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4, y + 13);
  ctx.quadraticCurveTo(x + w / 2, y - 6, x + w + 4, y + 13); ctx.stroke();
  var ribs = Math.max(4, Math.floor(w / 16));
  for (var i = 0; i <= ribs; i++) {
    var rx = x + w * i / ribs, lift = Math.sin(i / ribs * Math.PI) * 9;
    line(ctx, rx, y + 12 - lift * 0.4, rx, y + 2 - lift, 1.3, 'rgba(64,255,94,0.5)');
  }
  disc(ctx, x + w / 2, y - 12, 3.4, c); // ridge ornament
  if (doneRatio > 0) arc(ctx, x + w / 2, y + 2, 10, -Math.PI / 2, -Math.PI / 2 + doneRatio * Math.PI * 2, 3, C_HI);
}
function roomBox(ctx, i, hot, ratio) {
  var p = PLAN[i], x = p[0], y = p[1], w = p[2], h = p[3];
  if (hot) { rr(ctx, x - 6, y - 22, w + 12, h + 30, 10); ctx.fillStyle = 'rgba(64,255,94,0.13)'; ctx.fill(); ctx.strokeStyle = 'rgba(125,255,158,0.65)'; ctx.lineWidth = 1.8; ctx.stroke(); }
  if (i === 5) { // yard: packed-earth ground, stepping stones, pine
    rr(ctx, x, y, w, h, 8); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
    for (var s2 = 0; s2 < 4; s2++) { ctx.beginPath(); ctx.ellipse(x + 24 + s2 * 34, y + h - 16 - (s2 % 2) * 10, 13, 6, 0, 0, Math.PI * 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke(); }
    line(ctx, x + w - 26, y + h - 12, x + w - 20, y + 22, 3, C_MD);
    ring(ctx, x + w - 30, y + 18, 15, 2, hot ? C_HI : C_MD);
    ring(ctx, x + w - 12, y + 26, 11, 2, C_DIM);
  } else {
    rr(ctx, x, y + 14, w, h - 14, 4); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = hot ? C_HI : 'rgba(64,255,94,0.65)'; ctx.lineWidth = hot ? 2.6 : 1.9; ctx.stroke();
    roof(ctx, x, y + 12, w, hot, ratio);
    // pillars and lattice doors
    var doors = w > 120 ? 4 : 2;
    for (var d = 0; d <= doors; d++) line(ctx, x + 6 + (w - 12) * d / doors, y + 18, x + 6 + (w - 12) * d / doors, y + h - 4, 2.2, 'rgba(64,255,94,0.55)');
    for (var d2 = 0; d2 < doors; d2++) {
      var dx = x + 10 + (w - 20) * d2 / doors, dw = (w - 20) / doors - 6;
      for (var lat = 1; lat <= 2; lat++) line(ctx, dx + dw * lat / 3, y + 24, dx + dw * lat / 3, y + h - 10, 1.1, C_FAINT);
      line(ctx, dx, y + (h + 14) / 2, dx + dw, y + (h + 14) / 2, 1.1, C_FAINT);
    }
    if (i === 2) for (var pl = 0; pl < 5; pl++) line(ctx, x + 8, y + 26 + pl * 7, x + w - 8, y + 26 + pl * 7, 1.2, 'rgba(64,255,94,0.35)'); // deck planks
    if (i === 3) { steam(ctx, x + w - 22, y + 34, 20, C_DIM, 2); steam(ctx, x + w - 34, y + 36, 15, C_FAINT, 1.8); } // kitchen steam
  }
  textC(ctx, ROOMS[i], x + w / 2, y + h / 2 + 18, (hot ? 'bold 15px' : '13px') + ' sans-serif', hot ? C_HI : C_MD);
}
function jars(ctx, x, y, litCount) {
  // jangdokdae: onggi jars on a stone terrace
  line(ctx, x - 6, y + 16, x + 92, y + 16, 3, C_DIM);
  for (var i = 0; i < 4; i++) {
    var jx = x + 10 + i * 24, jr = 10 - (i % 2) * 2, lit = i < litCount;
    ctx.beginPath(); ctx.ellipse(jx, y + 4, jr, jr * 1.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit ? 'rgba(125,255,158,0.3)' : C_FILL; ctx.fill();
    ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = lit ? 2.4 : 1.8; ctx.stroke();
    arc(ctx, jx, y - jr * 1.05, jr * 0.55, Math.PI, Math.PI * 2, 2, lit ? C_HI : C_DIM); // lid
    line(ctx, jx - jr * 0.7, y + 2, jx + jr * 0.7, y + 2, 1.2, C_FAINT);
  }
}
function planAll(ctx, page, hotIdx) {
  var st = null; try { st = page._load(); } catch (e) {}
  var checked = (st && st.checked) || {};
  // outer wall and gate at the bottom
  rr(ctx, 12, 8, 428, 218, 12); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, 196, 226, 196, 210, 3, C_MD); line(ctx, 256, 226, 256, 210, 3, C_MD);
  poly(ctx, [[184, 212], [226, 196], [268, 212]], 2.6, C_MD);
  textC(ctx, '대문', 226, 222, '11px sans-serif', C_DIM);
  for (var i = 0; i < 6; i++) {
    var arr = checked[String(i)] || [], done = 0;
    for (var k = 0; k < arr.length; k++) if (arr[k]) done++;
    roomBox(ctx, i, i === hotIdx, arr.length ? done / 4 : 0);
    if (i !== hotIdx && done) textC(ctx, done + '/4', PLAN[i][0] + PLAN[i][2] / 2, PLAN[i][1] + PLAN[i][3] - 4, '10px monospace', C_DIM);
  }
  jars(ctx, 30, 202, Math.min(4, ((st && st.records) || []).length));
  return st;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var st = planAll(ctx, page, page._idx || 0);
    text(ctx, '기록 ' + ((st && st.records) || []).length + '건', 18, 24, '12px sans-serif', C_DIM);
  } else if (kind === 'check') {
    var sel = page._sel || 0, marks = page._marks || [], items = page._items || [];
    var done = 0; for (i = 0; i < marks.length; i++) if (marks[i]) done++;
    // enlarged room: big curved roof over the whole scene
    roof(ctx, 46, 44, 360, true, items.length ? done / items.length : 0);
    line(ctx, 70, 58, 70, 196, 4, C_MD); line(ctx, 382, 58, 382, 196, 4, C_MD);
    line(ctx, 46, 196, 406, 196, 3.4, C_MD);
    for (i = 0; i < 7; i++) line(ctx, 60 + i * 56, 196, 84 + i * 56, 210, 1.6, C_FAINT); // floor boards in perspective
    line(ctx, 46, 210, 406, 210, 2, C_DIM);
    textC(ctx, ROOMS[sel], 226, 34, 'bold 18px sans-serif', C_HI);
    // four hanging lanterns, one per check item
    for (i = 0; i < items.length; i++) {
      var lx = 96 + i * 88, ly = 104, cur = i === (page._idx || 0), on = !!marks[i];
      line(ctx, lx, 56, lx, ly - 26, 1.8, C_DIM);
      ctx.beginPath(); ctx.ellipse(lx, ly, 24, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = on ? 'rgba(125,255,158,0.38)' : 'rgba(64,255,94,0.07)'; ctx.fill();
      ctx.strokeStyle = cur ? C_HI : (on ? C_MD : C_DIM); ctx.lineWidth = cur ? 3.2 : 2; ctx.stroke();
      for (var rib = -1; rib <= 1; rib++) { ctx.beginPath(); ctx.ellipse(lx, ly + rib * 13, 24 * Math.sqrt(1 - (rib * 0.46) * (rib * 0.46)), 6, 0, 0, Math.PI * 2); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.2; ctx.stroke(); }
      if (on) { line(ctx, lx - 9, ly + 1, lx - 2, ly + 9, 3.4, C_HI); line(ctx, lx - 2, ly + 9, lx + 11, ly - 9, 3.4, C_HI); }
      else textC(ctx, String(i + 1), lx, ly + 6, 'bold 15px sans-serif', cur ? C_HI : C_DIM);
      if (cur) ring(ctx, lx, ly, 38, 1.6, 'rgba(125,255,158,0.55)');
      textC(ctx, String(items[i]).slice(0, 6), lx, ly + 48, (cur ? 'bold ' : '') + '11px sans-serif', cur ? C_HI : C_DIM);
    }
    textC(ctx, done + ' / ' + items.length + ' 가지 확인', 226, 224, 'bold 14px sans-serif', C_HI);
  } else {
    var st2 = planAll(ctx, page, -1);
    var recs = (st2 && st2.records) || [];
    ctx.fillStyle = '#000000'; ctx.fillRect(150, 10, 152, 20);
    textC(ctx, '머무르기 기록 ' + recs.length + '건', 226, 24, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '아직 기록이 없습니다', 226, 44, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
