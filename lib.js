import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix, explicitly ignored and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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


// Night-market light strings and stall sections (v1.1.0): diagonal strings
// of bulbs sag over six stall awnings; the chosen stall lights up, the
// detail page enlarges it with four confirmation seals, and the record
// page lights the string bulb by bulb. Mechanism unchanged from v1.0.0.
var NAMES = ['烧烤摊', '糖水摊', '炸串摊', '水果摊', '臭豆腐摊', '凉粉摊'];
var ITEMS = [
  ['看今日烤串', '点十串羊肉串', '确认是否烤熟', '付钱记一笔'],
  ['看今日糖水', '点一碗绿豆沙', '确认是否放凉', '付钱记一笔'],
  ['看今日炸串', '点一份炸鸡柳', '确认是否沥干油', '付钱记一笔'],
  ['看今日水果', '挑一盒草莓', '确认是否称准', '付钱记一笔'],
  ['看今日臭豆腐', '点一份臭豆腐', '确认是否加辣', '付钱记一笔'],
  ['看今日凉粉', '点一碗凉粉', '确认是否加醋', '付钱记一笔']
];
function bulbString(ctx, x0, y0, x1, y1, sag, n, litUpTo, hotAt) {
  var i, pts = [];
  ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1); ctx.stroke();
  for (i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1);
    var bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
    var by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag * 2) + t * t * y1;
    pts.push([bx, by]);
    var lit = i < litUpTo, hot = i === hotAt;
    line(ctx, bx, by, bx, by + 5, 1.2, C_DIM);
    if (lit || hot) { disc(ctx, bx, by + 10, hot ? 6 : 5, 'rgba(125,255,158,0.35)'); }
    ring(ctx, bx, by + 10, hot ? 5 : 4, hot ? 2.2 : 1.5, (lit || hot) ? C_HI : C_DIM);
    if (hot) disc(ctx, bx, by + 10, 2.2, C_HI);
  }
  return pts;
}
function vignette(ctx, cx, cy, s, type, c) {
  var i;
  if (type === 0) { // skewer grill with smoke
    poly(ctx, [[cx - 20 * s, cy + 8 * s], [cx + 20 * s, cy + 8 * s], [cx + 15 * s, cy + 18 * s], [cx - 15 * s, cy + 18 * s]], 2, c, true);
    for (i = -2; i <= 2; i++) {
      line(ctx, cx + i * 8 * s, cy + 10 * s, cx + i * 10 * s, cy - 16 * s, 1.6, c);
      disc(ctx, cx + i * 9.4 * s, cy - 8 * s, 3.2 * s, c);
      disc(ctx, cx + i * 9.8 * s, cy - 14 * s, 2.8 * s, c);
    }
    steam(ctx, cx - 10 * s, cy - 18 * s, 14 * s, C_DIM, 1.6);
    steam(ctx, cx + 10 * s, cy - 18 * s, 14 * s, C_DIM, 1.6);
  } else if (type === 1) { // sweet-soup bowl and spoon
    arc(ctx, cx, cy - 2 * s, 19 * s, 0.1, Math.PI - 0.1, 2.2, c);
    line(ctx, cx - 19 * s, cy - 2 * s, cx + 19 * s, cy - 2 * s, 2, c);
    wave(ctx, cy - 6 * s, cx - 15 * s, cx + 15 * s, C_MD, 1.6, 2.4 * s);
    line(ctx, cx + 8 * s, cy - 4 * s, cx + 22 * s, cy - 20 * s, 2, c);
    ring(ctx, cx + 24 * s, cy - 22 * s, 4 * s, 1.8, c);
    line(ctx, cx - 8 * s, cy + 16 * s, cx + 8 * s, cy + 16 * s, 2.4, c);
    steam(ctx, cx - 8 * s, cy - 10 * s, 13 * s, C_DIM, 1.6);
    steam(ctx, cx + 2 * s, cy - 10 * s, 13 * s, C_DIM, 1.6);
  } else if (type === 2) { // fryer pot, bubbles, skewers
    poly(ctx, [[cx - 18 * s, cy - 6 * s], [cx + 18 * s, cy - 6 * s], [cx + 14 * s, cy + 17 * s], [cx - 14 * s, cy + 17 * s]], 2.2, c, true);
    line(ctx, cx - 18 * s, cy - 6 * s, cx + 18 * s, cy - 6 * s, 2.6, c);
    for (i = 0; i < 5; i++) ring(ctx, cx - 12 * s + i * 6 * s, cy - 10 * s - (i % 2) * 4 * s, 2.6 * s, 1.4, C_MD);
    for (i = -1; i <= 1; i++) {
      line(ctx, cx + i * 9 * s, cy - 6 * s, cx + i * 13 * s, cy - 24 * s, 1.6, c);
      disc(ctx, cx + i * 12 * s, cy - 19 * s, 3.4 * s, c);
    }
  } else if (type === 3) { // fruit crates piled with round fruit
    poly(ctx, [[cx - 21 * s, cy + 2 * s], [cx + 21 * s, cy + 2 * s], [cx + 18 * s, cy + 18 * s], [cx - 18 * s, cy + 18 * s]], 2.2, c, true);
    line(ctx, cx - 20 * s, cy + 10 * s, cx + 20 * s, cy + 10 * s, 1.4, C_DIM);
    var fr = [[-13, -4], [-4, -8], [5, -8], [14, -4], [0, -15]];
    for (i = 0; i < fr.length; i++) {
      ring(ctx, cx + fr[i][0] * s, cy + fr[i][1] * s, 5 * s, 1.8, c);
      line(ctx, cx + fr[i][0] * s, cy + (fr[i][1] - 5) * s, cx + (fr[i][0] + 3) * s, cy + (fr[i][1] - 9) * s, 1.4, C_MD);
    }
  } else if (type === 4) { // stinky-tofu pan of square blocks
    arc(ctx, cx, cy + 2 * s, 20 * s, 0.15, Math.PI - 0.15, 2.4, c);
    line(ctx, cx - 20 * s, cy + 2 * s, cx + 20 * s, cy + 2 * s, 2, c);
    line(ctx, cx + 20 * s, cy + 4 * s, cx + 30 * s, cy - 2 * s, 2.6, c);
    for (i = 0; i < 4; i++) {
      var bx = cx - 14 * s + (i % 2) * 15 * s, by = cy - 14 * s + Math.floor(i / 2) * 11 * s;
      poly(ctx, [[bx, by], [bx + 11 * s, by - 3 * s], [bx + 11 * s, by + 6 * s], [bx, by + 9 * s]], 1.8, c, true);
    }
    steam(ctx, cx - 6 * s, cy - 18 * s, 12 * s, C_DIM, 1.6);
    steam(ctx, cx + 8 * s, cy - 18 * s, 12 * s, C_DIM, 1.6);
  } else { // cold-jelly bowl, noodle strands, chopsticks
    arc(ctx, cx, cy - 2 * s, 19 * s, 0.1, Math.PI - 0.1, 2.2, c);
    line(ctx, cx - 19 * s, cy - 2 * s, cx + 19 * s, cy - 2 * s, 2, c);
    for (i = 0; i < 4; i++) wave(ctx, cy - 8 * s - i * 3.4 * s, cx - 13 * s, cx + 10 * s, i % 2 ? C_MD : c, 1.6, 2.6 * s);
    line(ctx, cx + 4 * s, cy - 12 * s, cx + 24 * s, cy - 26 * s, 2, c);
    line(ctx, cx + 9 * s, cy - 10 * s, cx + 27 * s, cy - 20 * s, 2, c);
    line(ctx, cx - 8 * s, cy + 16 * s, cx + 8 * s, cy + 16 * s, 2.4, c);
  }
}
function stall(ctx, cx, baseY, s, type, hot) {
  var c = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT, i;
  // striped awning
  fillPoly(ctx, [[cx - 34 * s, baseY - 62 * s], [cx + 34 * s, baseY - 62 * s], [cx + 27 * s, baseY - 82 * s], [cx - 27 * s, baseY - 82 * s]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[cx - 34 * s, baseY - 62 * s], [cx + 34 * s, baseY - 62 * s], [cx + 27 * s, baseY - 82 * s], [cx - 27 * s, baseY - 82 * s]], hot ? 2.6 : 1.8, c, true);
  for (i = -2; i <= 2; i++) line(ctx, cx + i * 12 * s, baseY - 81 * s, cx + i * 14.5 * s, baseY - 63 * s, 1.3, md);
  for (i = 0; i < 6; i++) arc(ctx, cx - 28 * s + i * 11.2 * s, baseY - 62 * s, 5.6 * s, 0, Math.PI, 1.5, c);
  // poles and counter
  line(ctx, cx - 29 * s, baseY - 62 * s, cx - 29 * s, baseY, 2.2, c);
  line(ctx, cx + 29 * s, baseY - 62 * s, cx + 29 * s, baseY, 2.2, c);
  fillPoly(ctx, [[cx - 31 * s, baseY - 22 * s], [cx + 31 * s, baseY - 22 * s], [cx + 31 * s, baseY], [cx - 31 * s, baseY]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[cx - 31 * s, baseY - 22 * s], [cx + 31 * s, baseY - 22 * s], [cx + 31 * s, baseY], [cx - 31 * s, baseY]], hot ? 2.4 : 1.7, c, true);
  line(ctx, cx - 31 * s, baseY - 22 * s, cx + 31 * s, baseY - 22 * s, 3, c);
  vignette(ctx, cx, baseY - 40 * s, s * 0.92, type, hot ? C_HI : C_MD);
  if (hot) {
    ring(ctx, cx, baseY - 72 * s, 10 * s, 1.6, 'rgba(125,255,158,0.6)');
    disc(ctx, cx, baseY - 72 * s, 3 * s, C_HI);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    bulbString(ctx, -6, 6, 458, 34, 16, 13, 0, -1);
    bulbString(ctx, -6, 44, 458, 14, 13, 11, 0, -1);
    for (i = 0; i < 6; i++) {
      var cx = 42 + i * 73.6;
      stall(ctx, cx, 196, 0.98, i, i === idx);
      textC(ctx, NAMES[i], cx, 214, (i === idx ? 'bold 14px' : '12px') + ' sans-serif', i === idx ? C_HI : C_MD);
    }
    text(ctx, '转头选摊', 8, 66, '12px sans-serif', C_DIM);
    textC(ctx, NAMES[idx], 226, 24, 'bold 17px sans-serif', C_HI);
    if (page._sensorOk === false) text(ctx, '无传感器·用标签选', 330, 24, '11px sans-serif', C_DIM);
  } else if (kind === 'detail') {
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var n = page._n || 0;
    bulbString(ctx, -6, 8, 300, 30, 12, 8, n * 2, -1);
    stall(ctx, 118, 208, 1.72, sel, true);
    textC(ctx, NAMES[sel] + '  ' + n + ' / 4', 118, 224, 'bold 15px sans-serif', C_HI);
    // four confirmation seals hanging at the right
    line(ctx, 292, 26, 292, 214, 1.4, C_FAINT);
    for (i = 0; i < 4; i++) {
      var y = 52 + i * 46, done = i < n, cur = i === n;
      line(ctx, 292, y - 22, 292, y - 13, 1.4, C_DIM);
      if (done || cur) disc(ctx, 292, y, 14, 'rgba(125,255,158,0.22)');
      ring(ctx, 292, y, 13, cur ? 2.6 : 1.8, done || cur ? C_HI : C_DIM);
      if (done) poly(ctx, [[285, y], [290, y + 6], [300, y - 7]], 2.6, C_HI);
      else textC(ctx, String(i + 1), 292, y + 5, (cur ? 'bold 14px' : '12px') + ' sans-serif', cur ? C_HI : C_DIM);
      text(ctx, ITEMS[sel][i], 314, y + 5, (cur ? 'bold 13px' : '12px') + ' sans-serif', done ? C_MD : (cur ? C_HI : C_DIM));
    }
    arc(ctx, 118, 84, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / 4, 3, C_HI);
  } else {
    var recs = recordsOf(page);
    textC(ctx, '买完记录 ' + recs.length + ' 次', 226, 30, 'bold 16px sans-serif', C_HI);
    bulbString(ctx, 16, 52, 436, 52, 20, 12, Math.min(recs.length, 12), -1);
    bulbString(ctx, 16, 104, 436, 84, 16, 12, Math.max(0, Math.min(recs.length - 12, 12)), -1);
    if (!recs.length) {
      stall(ctx, 226, 208, 1.05, 0, false);
      textC(ctx, '还没有买完记录', 226, 224, '13px sans-serif', C_DIM);
    } else {
      var show = Math.min(recs.length, 6);
      for (i = 0; i < show; i++) {
        var r = recs[recs.length - show + i];
        var sx = 52 + i * 70;
        stall(ctx, sx, 202, 0.72, Math.max(0, NAMES.indexOf(r.item)), i === show - 1);
        textC(ctx, String(r.item || ''), sx, 218, '11px sans-serif', i === show - 1 ? C_HI : C_MD);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
