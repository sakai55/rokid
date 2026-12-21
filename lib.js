import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup pairing ledger: GlobalHook host prefix is ignored outright (never booked,
// never executes); keydown records and executes, paired keyup always swallowed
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


// Depachika showcase row: six glass cases stand side by side, each holding its
// own food vignette; the chosen case lights and its lid opens. Detail page
// enlarges one case and stamps the four confirmations as objects (price tag,
// expiry calendar, ice pack, bag). Record page fills a shopping bag.
// Mechanism/content/keys/codes unchanged.
var STALLS = ['惣菜コーナー', '鮮魚コーナー', '精肉コーナー', 'パン売り場', '和菓子コーナー', '洋菓子コーナー'];
var SHORT = ['惣菜', '鮮魚', '精肉', 'パン', '和菓子', '洋菓子'];
function food(ctx, idx, x, y, s, c) {
  var i;
  if (idx === 0) { // souzai: bento box with croquettes
    rr(ctx, x - s * 1.15, y - s * 0.55, s * 2.3, s * 1.15, 4); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, x, y - s * 0.55, x, y + s * 0.6, 1.6, C_DIM);
    for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - s * 0.58, y - s * 0.25 + i * s * 0.38, s * 0.3, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
    for (i = 0; i < 4; i++) disc(ctx, x + s * 0.35 + (i % 2) * s * 0.45, y - s * 0.2 + Math.floor(i / 2) * s * 0.5, s * 0.17, C_DIM);
  } else if (idx === 1) { // fish on ice
    fillPoly(ctx, [[x - s * 1.25, y], [x - s * 0.2, y - s * 0.62], [x + s * 0.85, y - s * 0.3], [x + s * 0.85, y + s * 0.3], [x - s * 0.2, y + s * 0.62]], c);
    poly(ctx, [[x + s * 0.85, y], [x + s * 1.4, y - s * 0.62], [x + s * 1.4, y + s * 0.62]], 2, c, true);
    disc(ctx, x - s * 0.75, y - s * 0.14, s * 0.13, '#000000');
    arc(ctx, x - s * 0.25, y, s * 0.42, Math.PI * 1.35, Math.PI * 0.65, 1.6, '#000000');
    for (i = 0; i < 4; i++) poly(ctx, [[x - s + i * s * 0.62, y + s * 0.85], [x - s * 0.72 + i * s * 0.62, y + s * 0.55], [x - s * 0.45 + i * s * 0.62, y + s * 0.85]], 1.4, C_DIM);
  } else if (idx === 2) { // meat slices fanned on a tray
    arc(ctx, x, y + s * 0.35, s * 1.3, Math.PI * 0.05, Math.PI * 0.95, 2.2, c);
    for (i = 0; i < 4; i++) {
      var mx = x - s * 0.85 + i * s * 0.55;
      ctx.beginPath(); ctx.arc(mx, y - s * 0.05, s * 0.42, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      arc(ctx, mx, y - s * 0.05, s * 0.2, 0, Math.PI * 1.6, 1.5, C_DIM);
    }
  } else if (idx === 3) { // bread loaves with score marks
    for (i = 0; i < 2; i++) {
      var bx = x - s * 0.62 + i * s * 1.2, by = y + s * 0.25 - i * s * 0.55;
      ctx.beginPath(); ctx.arc(bx, by, s * 0.62, Math.PI, Math.PI * 2); ctx.lineTo(bx + s * 0.62, by + s * 0.3); ctx.lineTo(bx - s * 0.62, by + s * 0.3); ctx.closePath();
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      for (var k = 0; k < 3; k++) line(ctx, bx - s * 0.35 + k * s * 0.35, by - s * 0.42, bx - s * 0.2 + k * s * 0.35, by - s * 0.12, 1.6, C_DIM);
    }
  } else if (idx === 4) { // dango skewers and mochi
    for (i = 0; i < 2; i++) {
      var dx = x - s * 0.55 + i * s * 1.05;
      line(ctx, dx, y + s * 0.85, dx, y - s * 0.95, 2, C_DIM);
      for (var j = 0; j < 3; j++) ring(ctx, dx, y - s * 0.62 + j * s * 0.52, s * 0.3, 2, c);
    }
    ctx.beginPath(); ctx.arc(x + s * 0.95, y + s * 0.55, s * 0.42, Math.PI, Math.PI * 2); ctx.closePath(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
  } else { // cake with strawberry and layers
    rr(ctx, x - s * 1.05, y - s * 0.35, s * 2.1, s * 1.0, 4); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, x - s * 1.05, y + s * 0.02, x + s * 1.05, y + s * 0.02, 1.6, C_DIM);
    line(ctx, x - s * 1.05, y + s * 0.34, x + s * 1.05, y + s * 0.34, 1.6, C_DIM);
    for (i = 0; i < 4; i++) arc(ctx, x - s * 0.78 + i * s * 0.52, y - s * 0.35, s * 0.26, Math.PI, Math.PI * 2, 1.8, c);
    fillPoly(ctx, [[x, y - s * 1.15], [x + s * 0.3, y - s * 0.72], [x - s * 0.3, y - s * 0.72]], c);
    line(ctx, x, y - s * 1.15, x + s * 0.16, y - s * 1.38, 1.8, c);
  }
}
function caseBox(ctx, idx, x, y, w, h, hot, checks) {
  var c = hot ? C_HI : C_DIM;
  if (hot) { rr(ctx, x - 3, y - 3, w + 6, h + 6, 8); ctx.fillStyle = 'rgba(125,255,158,0.10)'; ctx.fill(); }
  // glass case: slanted top, shelf lines, base counter
  poly(ctx, [[x, y + 18], [x + 10, y], [x + w - 10, y], [x + w, y + 18], [x + w, y + h], [x, y + h]], hot ? 2.6 : 1.8, c, true);
  line(ctx, x + 14, y + 8, x + 30, y + h - 14, 1.2, 'rgba(125,255,158,0.35)'); // glass glint
  line(ctx, x, y + h - 22, x + w, y + h - 22, 1.6, C_DIM);
  fillPoly(ctx, [[x, y + h], [x + w, y + h], [x + w, y + h + 8], [x, y + h + 8]], hot ? C_FILL2 : C_FILL);
  food(ctx, idx, x + w / 2, y + h - 58, w / 5.2, hot ? C_HI : C_MD);
  textC(ctx, SHORT[idx], x + w / 2, y + h - 6, (hot ? 'bold 13px' : '12px') + ' sans-serif', c);
  for (var i = 0; i < 4; i++) {
    var dx = x + w / 2 + (i - 1.5) * 14;
    if (i < checks) disc(ctx, dx, y + h + 20, 4.5, C_MD); else ring(ctx, dx, y + h + 20, 4.5, 1.3, C_DIM);
  }
  if (hot) { // lid opened, light spilling up
    line(ctx, x + 10, y, x - 14, y - 24, 2.4, C_HI);
    line(ctx, x + w - 10, y, x + w - 34, y - 24, 2.4, C_HI);
    line(ctx, x - 14, y - 24, x + w - 34, y - 24, 2.4, C_HI);
    for (var r = -1; r <= 1; r++) line(ctx, x + w / 2 + r * 16, y - 18, x + w / 2 + r * 22, y + 26, 1.2, 'rgba(125,255,158,0.4)');
  }
}
function confirmObj(ctx, i, x, y, s, c) {
  if (i === 0) { // price tag
    poly(ctx, [[x - s, y - s * 0.6], [x + s * 0.4, y - s * 0.6], [x + s * 1.1, y], [x + s * 0.4, y + s * 0.6], [x - s, y + s * 0.6]], 2.2, c, true);
    ring(ctx, x + s * 0.55, y, s * 0.2, 1.8, c);
    textC(ctx, '¥', x - s * 0.35, y + s * 0.32, 'bold ' + Math.round(s * 0.95) + 'px sans-serif', c);
  } else if (i === 1) { // expiry calendar
    rr(ctx, x - s * 0.85, y - s * 0.75, s * 1.7, s * 1.55, 4); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, x - s * 0.85, y - s * 0.3, x + s * 0.85, y - s * 0.3, 1.8, c);
    for (var k = 0; k < 6; k++) disc(ctx, x - s * 0.5 + (k % 3) * s * 0.5, y + s * 0.08 + Math.floor(k / 3) * s * 0.42, s * 0.11, k === 4 ? c : C_DIM);
    line(ctx, x - s * 0.45, y - s * 0.95, x - s * 0.45, y - s * 0.55, 2.4, c);
    line(ctx, x + s * 0.45, y - s * 0.95, x + s * 0.45, y - s * 0.55, 2.4, c);
  } else if (i === 2) { // ice pack with snowflake
    rr(ctx, x - s * 0.8, y - s * 0.95, s * 1.6, s * 1.9, 7); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    for (var a = 0; a < 3; a++) {
      var ang = a * Math.PI / 3;
      line(ctx, x - Math.cos(ang) * s * 0.55, y - Math.sin(ang) * s * 0.55, x + Math.cos(ang) * s * 0.55, y + Math.sin(ang) * s * 0.55, 2, c);
    }
  } else { // shopping bag
    poly(ctx, [[x - s * 0.85, y - s * 0.35], [x + s * 0.85, y - s * 0.35], [x + s * 0.65, y + s * 0.95], [x - s * 0.65, y + s * 0.95]], 2.2, c, true);
    arc(ctx, x, y - s * 0.35, s * 0.48, Math.PI, Math.PI * 2, 2.2, c);
  }
}
var CONFIRMS = ['値段', '賞味期限', '保冷剤', '袋'];
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {}, recs = (st && st.records) || [];
  // floor tiles and hanging sign band
  for (i = 0; i < 8; i++) line(ctx, i * 64, 226, i * 64 - 26, 252, 1, C_FAINT);
  line(ctx, 0, 226, 452, 226, 1.6, 'rgba(64,255,94,0.4)');
  if (kind === 'index') {
    var sel = page._idx || 0, done = 0;
    for (i = 0; i < 6; i++) if (checks[String(i)] === 4) done++;
    textC(ctx, STALLS[sel], 226, 30, 'bold 19px sans-serif', C_HI);
    textC(ctx, 'できあがり ' + done + ' / 6売り場', 226, 52, '12px sans-serif', C_MD);
    for (i = 0; i < 6; i++) caseBox(ctx, i, 8 + i * 74, 84, 66, 104, i === sel, checks[String(i)] || 0);
  } else if (kind === 'detail') {
    var sidx = (st && typeof st.selected === 'number') ? st.selected : 0;
    var n = page._n || 0;
    textC(ctx, STALLS[sidx] + ' ' + n + ' / 4', 226, 30, 'bold 19px sans-serif', C_HI);
    caseBox(ctx, sidx, 26, 62, 150, 128, true, n);
    for (i = 0; i < 4; i++) {
      var ox = 228 + i * 56, oy = 118, on = i < n, cur = i === n;
      if (cur) ring(ctx, ox, oy, 27, 2.2, C_HI);
      confirmObj(ctx, i, ox, oy, 17, on ? C_MD : (cur ? C_HI : C_DIM));
      textC(ctx, CONFIRMS[i], ox, oy + 46, (cur ? 'bold 12px' : '11px') + ' sans-serif', cur ? C_HI : C_DIM);
      if (on) { // confirmation stamp
        ring(ctx, ox + 18, oy - 24, 11, 2, C_HI);
        textC(ctx, '済', ox + 18, oy - 19, 'bold 12px sans-serif', C_HI);
      }
    }
    textC(ctx, n >= 4 ? '4つとも確認ずみ' : ('次：' + ((page.data && page.data.r5) || '').replace('次：', '')), 330, 206, 'bold 14px sans-serif', C_MD);
  } else {
    // record: big shopping bag, bought items peeking out, stall stamps
    var done2 = 0;
    for (i = 0; i < 6; i++) if (checks[String(i)] === 4) done2++;
    textC(ctx, '買い物記録 ' + recs.length + ' 件', 226, 30, 'bold 19px sans-serif', C_HI);
    poly(ctx, [[156, 88], [296, 88], [284, 188], [168, 188]], 2.6, C_MD, true);
    arc(ctx, 196, 88, 24, Math.PI, Math.PI * 2, 2.6, C_MD);
    arc(ctx, 256, 88, 24, Math.PI, Math.PI * 2, 2.6, C_MD);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var item = String(recs[recs.length - 1 - i].item || '');
      var fi = STALLS.indexOf(item);
      food(ctx, fi >= 0 ? fi : i, 182 + (i % 3) * 44, 80 - Math.floor(i / 3) * 6, 13, C_HI);
    }
    if (!recs.length) textC(ctx, 'まだ記録がありません', 226, 140, '13px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var sx = 36 + i * 76, has = checks[String(i)] === 4;
      ring(ctx, sx, 210, 16, has ? 2.4 : 1.4, has ? C_HI : C_DIM);
      textC(ctx, SHORT[i], sx, 215, (has ? 'bold 11px' : '10px') + ' sans-serif', has ? C_HI : C_DIM);
    }
    textC(ctx, '売り場の完成 ' + done2 + ' / 6', 226, 58, '13px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
