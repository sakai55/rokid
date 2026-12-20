import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records and executes, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix before every action: ignore, never book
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


// Nakamise street and the Kaminarimon lantern (v1.1.0): the great lantern
// hangs over the gate, six stalls with noren curtains line both sides of
// the approach, each stall showing its goods - senbei, ningyo-yaki,
// kaminari-okoshi, tenugui, folding fan, souvenir bag. The chosen stall
// lights; detail enlarges its goods beside four confirmation stamps;
// record shows the street filling in. Mechanism, content, storage key and
// error codes unchanged from v1.0.0.
var STALLS = ['せんべい屋', '人形焼き屋', '雷おこし屋', '手ぬぐい屋', '扇子屋', '土産物屋'];
var CONFIRMS = ['値段を確認した', '色・柄を確認した', '個数を確認した', '袋に入れた'];
var STAMP = ['値', '色', '個', '袋'];
function ellipse(ctx, x, y, rx, ry, w, color, fill) {
  ctx.beginPath();
  for (var i = 0; i <= 24; i++) {
    var a = i / 24 * Math.PI * 2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
function lantern(ctx, x, y, rx, ry, hot) {
  var c = hot ? C_HI : C_MD, i;
  line(ctx, x, y - ry - 16, x, y - ry, 2.4, c);
  ellipse(ctx, x, y, rx, ry, hot ? 3 : 2.2, c, hot ? C_FILL2 : C_FILL);
  for (i = -2; i <= 2; i++) {
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + i * rx * 0.42, y - ry * 0.92);
    ctx.quadraticCurveTo(x + i * rx * 0.55, y, x + i * rx * 0.42, y + ry * 0.92); ctx.stroke();
  }
  line(ctx, x - rx * 0.45, y - ry, x + rx * 0.45, y - ry, 3.4, c);
  line(ctx, x - rx * 0.45, y + ry, x + rx * 0.45, y + ry, 3.4, c);
  textC(ctx, '雷', x, y - ry * 0.08, 'bold ' + Math.round(ry * 0.62) + 'px sans-serif', c);
  textC(ctx, '門', x, y + ry * 0.62, 'bold ' + Math.round(ry * 0.62) + 'px sans-serif', c);
}
function goods(ctx, idx, x, y, s, c) {
  var i;
  if (idx === 0) { // senbei: round cracker with nori square
    disc(ctx, x, y, s * 0.85, C_FILL2); ring(ctx, x, y, s * 0.85, 2.2, c);
    rr(ctx, x - s * 0.34, y - s * 0.34, s * 0.68, s * 0.68, 2); ctx.fillStyle = 'rgba(64,255,94,0.4)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
    for (i = 0; i < 6; i++) disc(ctx, x + Math.cos(i * 1.05) * s * 0.62, y + Math.sin(i * 1.05) * s * 0.62, 1.8, c);
  } else if (idx === 1) { // ningyo-yaki: doll-shaped cake
    ring(ctx, x, y - s * 0.55, s * 0.34, 2.2, c);
    fillPoly(ctx, [[x - s * 0.55, y + s * 0.9], [x - s * 0.3, y - s * 0.2], [x + s * 0.3, y - s * 0.2], [x + s * 0.55, y + s * 0.9]], C_FILL2);
    poly(ctx, [[x - s * 0.55, y + s * 0.9], [x - s * 0.3, y - s * 0.2], [x + s * 0.3, y - s * 0.2], [x + s * 0.55, y + s * 0.9]], 2.2, c, true);
    disc(ctx, x - s * 0.13, y - s * 0.58, 1.8, c); disc(ctx, x + s * 0.13, y - s * 0.58, 1.8, c);
    arc(ctx, x, y - s * 0.48, s * 0.16, 0.3, Math.PI - 0.3, 1.6, c);
  } else if (idx === 2) { // kaminari-okoshi: puffed-rice cubes
    for (i = 0; i < 4; i++) {
      var cx = x - s * 0.55 + (i % 2) * s * 0.62, cy = y - s * 0.55 + Math.floor(i / 2) * s * 0.62;
      rr(ctx, cx, cy, s * 0.55, s * 0.55, 3); ctx.fillStyle = i % 2 ? C_FILL : C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
      disc(ctx, cx + s * 0.16, cy + s * 0.18, 1.7, c); disc(ctx, cx + s * 0.38, cy + s * 0.36, 1.7, c);
    }
  } else if (idx === 3) { // tenugui cloth with wave pattern
    rr(ctx, x - s * 0.55, y - s * 0.9, s * 1.1, s * 1.8, 3); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    wave(ctx, y - s * 0.45, x - s * 0.45, x + s * 0.45, c, 1.6, 3);
    wave(ctx, y, x - s * 0.45, x + s * 0.45, c, 1.6, 3);
    wave(ctx, y + s * 0.45, x - s * 0.45, x + s * 0.45, c, 1.6, 3);
  } else if (idx === 4) { // folding fan
    for (i = 0; i <= 6; i++) {
      var a = Math.PI * (0.78 + i * 0.073);
      line(ctx, x, y + s * 0.75, x + Math.cos(a) * s * 1.35, y + s * 0.75 + Math.sin(a) * s * 1.35, 1.7, c);
    }
    arc(ctx, x, y + s * 0.75, s * 1.35, Math.PI * 0.78, Math.PI * 1.22, 2.4, c);
    arc(ctx, x, y + s * 0.75, s * 0.95, Math.PI * 0.78, Math.PI * 1.22, 1.4, 'rgba(64,255,94,0.5)');
    disc(ctx, x, y + s * 0.75, 3.4, c);
  } else { // souvenir bag
    fillPoly(ctx, [[x - s * 0.62, y - s * 0.35], [x + s * 0.62, y - s * 0.35], [x + s * 0.78, y + s * 0.9], [x - s * 0.78, y + s * 0.9]], C_FILL2);
    poly(ctx, [[x - s * 0.62, y - s * 0.35], [x + s * 0.62, y - s * 0.35], [x + s * 0.78, y + s * 0.9], [x - s * 0.78, y + s * 0.9]], 2.2, c, true);
    arc(ctx, x, y - s * 0.35, s * 0.34, Math.PI, Math.PI * 2, 2.2, c);
    textC(ctx, '浅草', x, y + s * 0.42, 'bold ' + Math.round(s * 0.52) + 'px sans-serif', c);
  }
}
function stall(ctx, idx, x, y, w, hot, done) {
  var c = hot ? C_HI : (done ? C_MD : C_DIM);
  // awning roof and noren curtain with slits
  fillPoly(ctx, [[x - w / 2 - 5, y - 20], [x + w / 2 + 5, y - 20], [x + w / 2 - 4, y - 31], [x - w / 2 + 4, y - 31]], hot ? 'rgba(64,255,94,0.4)' : 'rgba(64,255,94,0.16)');
  poly(ctx, [[x - w / 2 - 5, y - 20], [x + w / 2 + 5, y - 20], [x + w / 2 - 4, y - 31], [x - w / 2 + 4, y - 31]], hot ? 2.6 : 1.7, c, true);
  rr(ctx, x - w / 2, y - 20, w, 40, 3); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.7; ctx.stroke();
  for (var i = 1; i < 4; i++) line(ctx, x - w / 2 + i * w / 4, y - 20, x - w / 2 + i * w / 4, y - 6, 1.3, 'rgba(64,255,94,0.45)');
  goods(ctx, idx, x, y + 6, 12, c);
  if (done) { ring(ctx, x + w / 2 - 2, y - 28, 9, 2.2, C_HI); textC(ctx, '済', x + w / 2 - 2, y - 24, 'bold 10px sans-serif', C_HI); }
}
function street(ctx) {
  // gate roof and pillars behind the lantern
  poly(ctx, [[120, 26], [226, 6], [332, 26], [316, 34], [136, 34]], 2, 'rgba(64,255,94,0.55)');
  line(ctx, 140, 34, 140, 120, 5, 'rgba(64,255,94,0.4)');
  line(ctx, 312, 34, 312, 120, 5, 'rgba(64,255,94,0.4)');
  // approach paving converging to the gate
  poly(ctx, [[150, 226], [196, 118]], 1.6, 'rgba(64,255,94,0.4)');
  poly(ctx, [[302, 226], [256, 118]], 1.6, 'rgba(64,255,94,0.4)');
  for (var i = 0; i < 4; i++) line(ctx, 168 - i * 6, 140 + i * 24, 284 + i * 6, 140 + i * 24, 1, C_FAINT);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {};
  var recs = recordsOf(page);
  var i;
  if (kind === 'index') {
    street(ctx);
    lantern(ctx, 226, 66, 34, 44, true);
    var sel = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var left = i < 3, x = left ? 66 : 386, y = 56 + (i % 3) * 68;
      var hot = i === sel, done = checks[String(i)] === 4;
      stall(ctx, i, x, y, 104, hot, done);
      textC(ctx, STALLS[i], x - 12, y + 33, (hot ? 'bold 12px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
      for (var k = 0; k < 4; k++) {
        var dx = x + 26 + k * 11;
        if (k < (checks[String(i)] || 0)) disc(ctx, dx, y + 29, 3, C_MD); else ring(ctx, dx, y + 29, 3, 1.2, C_DIM);
      }
    }
    person(ctx, 226, 222, 13, C_MD);
    textC(ctx, STALLS[sel], 226, 158, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'detail') {
    var selD = (st && typeof st.selected === 'number') ? st.selected : 0;
    lantern(ctx, 52, 58, 22, 30, false);
    poly(ctx, [[24, 226], [84, 130]], 1.4, 'rgba(64,255,94,0.35)');
    poly(ctx, [[196, 226], [150, 130]], 1.4, 'rgba(64,255,94,0.35)');
    fillPoly(ctx, [[28, 104], [188, 104], [176, 88], [40, 88]], 'rgba(64,255,94,0.35)');
    poly(ctx, [[28, 104], [188, 104], [176, 88], [40, 88]], 2.4, C_HI, true);
    rr(ctx, 34, 104, 148, 92, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
    for (i = 1; i < 4; i++) line(ctx, 34 + i * 37, 104, 34 + i * 37, 128, 1.4, 'rgba(64,255,94,0.5)');
    goods(ctx, selD, 108, 156, 30, C_HI);
    textC(ctx, STALLS[selD], 108, 220, 'bold 16px sans-serif', C_HI);
    var n = page._n || 0;
    for (i = 0; i < 4; i++) {
      var sy = 52 + i * 46, doneS = i < n, cur = i === n;
      ring(ctx, 252, sy, 17, doneS || cur ? 2.6 : 1.6, doneS ? C_MD : (cur ? C_HI : C_DIM));
      if (doneS) disc(ctx, 252, sy, 15, 'rgba(64,255,94,0.3)');
      textC(ctx, STAMP[i], 252, sy + 6, 'bold 16px sans-serif', doneS ? C_HI : (cur ? C_HI : C_DIM));
      text(ctx, CONFIRMS[i], 280, sy + 5, (cur ? 'bold 15px' : '13px') + ' sans-serif', cur ? C_HI : (doneS ? C_MD : C_DIM));
    }
    textC(ctx, n + ' / 4', 340, 30, 'bold 18px sans-serif', C_HI);
  } else {
    street(ctx);
    lantern(ctx, 226, 62, 30, 40, recs.length > 0);
    for (i = 0; i < 6; i++) {
      var lx = i < 3 ? 66 : 386, ly = 56 + (i % 3) * 68, doneR = checks[String(i)] === 4;
      stall(ctx, i, lx, ly, 104, doneR, doneR);
      textC(ctx, STALLS[i], lx, ly + 33, '10px sans-serif', doneR ? C_MD : C_DIM);
    }
    textC(ctx, '買い物記録 ' + recs.length + ' 件', 226, 150, 'bold 17px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'まだ記録がありません', 226, 176, '13px sans-serif', C_DIM);
    var last = recs.slice(-3).reverse();
    for (i = 0; i < last.length; i++) {
      var bx = 166 + i * 60;
      goods(ctx, 5, bx, 190, 16, C_MD);
      textC(ctx, String(last[i].item || ''), bx, 218, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
