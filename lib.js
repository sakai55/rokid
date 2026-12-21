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
  if (key === 'GlobalHook') return false; // host prefix: ignore, no ledger entry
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

// Noryangjin fish-market tanks in section: the six stalls are glass tanks
// in a row, each holding its own creature drawn in line; the chosen tank
// ripples. Detail page enlarges the creature beside four confirm stamps;
// record page shows tank completion and purchase stamps (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['활어', '조개', '새우', '게', '건어물', '회'];
var FULL = ['활어 코너', '조개 코너', '새우 코너', '게 코너', '건어물 코너', '회 코너'];
var STAMPS = ['가격', '신선도', '무게', '포장'];
function creature(ctx, kind, x, y, s, c) {
  var i;
  if (kind === 0) { // live fish: body, tail, fin, eye, gill
    poly(ctx, [[x - s, y], [x - s * 0.4, y - s * 0.55], [x + s * 0.5, y - s * 0.5], [x + s, y], [x + s * 0.5, y + s * 0.5], [x - s * 0.4, y + s * 0.55], [x - s, y]], 2.2, c, true);
    poly(ctx, [[x - s, y], [x - s * 1.45, y - s * 0.55], [x - s * 1.3, y], [x - s * 1.45, y + s * 0.55], [x - s, y]], 2, c, true);
    poly(ctx, [[x - s * 0.1, y - s * 0.5], [x + s * 0.15, y - s * 0.95], [x + s * 0.4, y - s * 0.45]], 1.8, c);
    arc(ctx, x + s * 0.45, y, s * 0.42, -1.1, 1.1, 1.8, c);
    disc(ctx, x + s * 0.68, y - s * 0.12, Math.max(2, s * 0.09), c);
    for (i = 0; i < 3; i++) arc(ctx, x - s * 0.35 + i * s * 0.3, y, s * 0.34, -0.9, 0.9, 1.2, 'rgba(64,255,94,0.5)');
  } else if (kind === 1) { // clam: fan shell with ribs and hinge
    for (i = 0; i <= 4; i++) {
      var a = Math.PI * (0.08 + i * 0.21);
      line(ctx, x, y + s * 0.55, x + Math.cos(a) * s * 1.15, y + s * 0.55 - Math.sin(a) * s * 1.15, 1.8, c);
    }
    arc(ctx, x, y + s * 0.55, s * 1.15, Math.PI * 1.05, Math.PI * 1.95, 2.2, c);
    arc(ctx, x, y + s * 0.55, s * 0.78, Math.PI * 1.08, Math.PI * 1.92, 1.4, 'rgba(64,255,94,0.55)');
    arc(ctx, x, y + s * 0.55, s * 0.45, Math.PI * 1.1, Math.PI * 1.9, 1.4, 'rgba(64,255,94,0.55)');
    disc(ctx, x, y + s * 0.55, Math.max(2.4, s * 0.12), c);
  } else if (kind === 2) { // shrimp: curled segmented body, antennae, legs
    for (i = 0; i < 5; i++) {
      var t = i / 4, ang = -0.4 + t * 2.5;
      var sx = x + Math.cos(ang) * s * 0.85, sy = y + Math.sin(ang) * s * 0.8;
      arc(ctx, sx, sy, s * (0.42 - t * 0.16), ang + 0.6, ang + 2.6, 2, c);
    }
    poly(ctx, [[x + s * 0.95, y - s * 0.35], [x + s * 1.5, y - s * 0.9], [x + s * 1.65, y - s * 0.2]], 1.6, c);
    poly(ctx, [[x + s * 0.95, y - s * 0.2], [x + s * 1.6, y - s * 0.45], [x + s * 1.7, y + s * 0.25]], 1.6, c);
    disc(ctx, x + s * 0.85, y - s * 0.42, Math.max(2, s * 0.09), c);
    for (i = 0; i < 3; i++) line(ctx, x - s * 0.2 + i * s * 0.4, y + s * 0.75, x - s * 0.35 + i * s * 0.4, y + s * 1.05, 1.6, c);
  } else if (kind === 3) { // crab: shell, eye stalks, claws, walking legs
    poly(ctx, [[x - s, y + s * 0.25], [x - s * 0.7, y - s * 0.45], [x + s * 0.7, y - s * 0.45], [x + s, y + s * 0.25], [x + s * 0.6, y + s * 0.6], [x - s * 0.6, y + s * 0.6], [x - s, y + s * 0.25]], 2.2, c, true);
    line(ctx, x - s * 0.3, y - s * 0.45, x - s * 0.35, y - s * 0.8, 1.8, c);
    line(ctx, x + s * 0.3, y - s * 0.45, x + s * 0.35, y - s * 0.8, 1.8, c);
    disc(ctx, x - s * 0.35, y - s * 0.85, Math.max(2.2, s * 0.11), c);
    disc(ctx, x + s * 0.35, y - s * 0.85, Math.max(2.2, s * 0.11), c);
    arc(ctx, x - s * 1.25, y - s * 0.35, s * 0.42, 0.5, 5.4, 2.2, c);
    arc(ctx, x + s * 1.25, y - s * 0.35, s * 0.42, -2.3, 2.6, 2.2, c);
    for (i = 0; i < 3; i++) {
      line(ctx, x - s * 0.85, y + s * (0.1 + i * 0.22), x - s * 1.4, y + s * (0.45 + i * 0.3), 1.8, c);
      line(ctx, x + s * 0.85, y + s * (0.1 + i * 0.22), x + s * 1.4, y + s * (0.45 + i * 0.3), 1.8, c);
    }
  } else if (kind === 4) { // dried fish hanging on a string
    line(ctx, x - s * 1.2, y - s * 1.05, x + s * 1.2, y - s * 1.05, 1.8, 'rgba(64,255,94,0.6)');
    for (i = -1; i <= 1; i++) {
      var hx = x + i * s * 0.75;
      line(ctx, hx, y - s * 1.05, hx, y - s * 0.55, 1.4, c);
      poly(ctx, [[hx, y - s * 0.55], [hx + s * 0.24, y], [hx, y + s * 0.95], [hx - s * 0.24, y], [hx, y - s * 0.55]], 2, c, true);
      line(ctx, hx, y - s * 0.4, hx, y + s * 0.8, 1.2, 'rgba(64,255,94,0.55)');
      disc(ctx, hx, y - s * 0.28, Math.max(1.8, s * 0.07), c);
    }
  } else { // sashimi slices fanned on a plate
    arc(ctx, x, y + s * 0.35, s * 1.3, 0.15, Math.PI - 0.15, 2.2, c);
    line(ctx, x - s * 1.28, y + s * 0.72, x + s * 1.28, y + s * 0.72, 2.2, c);
    for (i = 0; i < 4; i++) {
      var px = x - s * 0.85 + i * s * 0.55;
      poly(ctx, [[px, y + s * 0.55], [px + s * 0.18, y - s * 0.45], [px + s * 0.52, y - s * 0.35], [px + s * 0.38, y + s * 0.6], [px, y + s * 0.55]], 2, c, true);
      line(ctx, px + s * 0.14, y + s * 0.3, px + s * 0.42, y + s * 0.22, 1.2, 'rgba(64,255,94,0.55)');
    }
    poly(ctx, [[x + s * 0.75, y + s * 0.6], [x + s * 1.0, y + s * 0.1], [x + s * 1.2, y + s * 0.6]], 1.8, c);
  }
}
function tank(ctx, i, x, y, w, h, hot, doneN) {
  var c = hot ? C_HI : C_DIM;
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.6; ctx.strokeRect(x, y, w, h);
  wave(ctx, y + 14, x + 3, x + w - 3, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.45)', 1.8, 3);
  if (hot) { // ripples spreading in the chosen tank
    wave(ctx, y + 26, x + 6, x + w - 6, 'rgba(125,255,158,0.55)', 1.6, 4);
    wave(ctx, y + h - 16, x + 6, x + w - 6, 'rgba(125,255,158,0.4)', 1.6, 4);
  }
  // bubbles rising, gravel along the bottom
  var b;
  for (b = 0; b < 4; b++) ring(ctx, x + 10 + ((i * 17 + b * 23) % (w - 18)), y + 26 + ((i * 29 + b * 31) % (h - 52)), 2.4, 1.1, 'rgba(125,255,158,0.5)');
  for (b = 0; b < 6; b++) disc(ctx, x + 7 + b * (w - 14) / 5, y + h - 5 - (b % 2) * 3, 2, 'rgba(64,255,94,0.45)');
  creature(ctx, i, x + w / 2, y + h / 2 + 4, Math.min(w, h) * 0.27, hot ? C_HI : C_MD);
  textC(ctx, NAMES[i], x + w / 2, y + h + 18, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  for (b = 0; b < 4; b++) { // confirm pips under the tank
    var px = x + w / 2 - 18 + b * 12;
    if (b < doneN) disc(ctx, px, y + h + 30, 3.4, C_HI);
    else ring(ctx, px, y + h + 30, 3.4, 1.3, C_DIM);
  }
}
function stateOf(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  return st || { selected: 0, checks: {}, records: [] };
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = stateOf(page), checks = st.checks || {}, recs = st.records || [];
  var done = 0; for (i = 0; i < 6; i++) if (checks[String(i)] === 4) done++;
  if (kind === 'index') {
    var idx = page._idx || 0;
    textC(ctx, FULL[idx], 226, 30, 'bold 19px sans-serif', C_HI);
    textC(ctx, '확인 완료 ' + done + ' / 6곳' + (page._sensorOk ? ' · 센서 연결됨' : ' · 센서 없음'), 226, 50, '12px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) tank(ctx, i, 6 + i * 74, 62, 68, 112, i === idx, checks[String(i)] || 0);
    beam(ctx, 226, 54, 6 + idx * 74 + 34, 62);
  } else if (kind === 'detail') {
    var sel = (typeof st.selected === 'number') ? st.selected : 0, n = page._n || 0;
    textC(ctx, FULL[sel] + '  ' + n + ' / 4', 170, 32, 'bold 18px sans-serif', C_HI);
    // one big tank, creature enlarged
    ctx.fillStyle = C_FILL2; ctx.fillRect(24, 46, 292, 158);
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.strokeRect(24, 46, 292, 158);
    wave(ctx, 64, 28, 312, 'rgba(125,255,158,0.9)', 2, 4);
    wave(ctx, 188, 30, 310, 'rgba(125,255,158,0.4)', 1.8, 4);
    for (i = 0; i < 7; i++) ring(ctx, 52 + ((i * 41) % 240), 84 + ((i * 53) % 96), 3, 1.2, 'rgba(125,255,158,0.5)');
    creature(ctx, sel, 170, 128, 62, C_HI);
    textC(ctx, n >= 4 ? '4가지 모두 확인함' : '다음: ' + STAMPS[n] + ' 확인', 170, 222, 'bold 13px sans-serif', C_MD);
    // four confirm stamps down the right side
    for (i = 0; i < 4; i++) {
      var sy = 66 + i * 46, isDone = i < n, isNow = i === n;
      ring(ctx, 366, sy, 19, isNow ? 3 : 2, isDone || isNow ? C_HI : C_DIM);
      ring(ctx, 366, sy, 14.5, 1.2, isDone || isNow ? 'rgba(125,255,158,0.6)' : C_FAINT);
      if (isDone) poly(ctx, [[356, sy], [363, sy + 7], [377, sy - 8]], 3, C_HI);
      else textC(ctx, String(i + 1), 366, sy + 5, 'bold 13px sans-serif', isNow ? C_HI : C_DIM);
      textC(ctx, STAMPS[i], 366, sy + 33, (isNow ? 'bold 12px' : '11px') + ' sans-serif', isDone || isNow ? C_HI : C_DIM);
    }
  } else {
    textC(ctx, recs.length ? '구매 기록 ' + recs.length + ' 건 · 수조 완성 ' + done + ' / 6' : '아직 구매 기록이 없습니다', 226, 30, 'bold 16px sans-serif', C_HI);
    for (i = 0; i < 6; i++) tank(ctx, i, 6 + i * 74, 48, 68, 96, checks[String(i)] === 4, checks[String(i)] || 0);
    if (!recs.length) textC(ctx, '4가지를 모두 확인하면 여기에 도장이 찍힙니다', 226, 206, '12px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i], sx = 44 + i * 73;
      ring(ctx, sx, 196, 15, 2.2, C_MD);
      poly(ctx, [[sx - 7, 196], [sx - 2, 202], [sx + 8, 189]], 2.6, C_HI);
      textC(ctx, String(r.item || '').replace(' 코너', ''), sx, 222, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
