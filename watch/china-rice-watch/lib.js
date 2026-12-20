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
  if (key === 'GlobalHook') return false; // host prefix, explicitly ignored, never ledgered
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


// Rice cooker inner pot from directly above: the six rices are six sectors
// of the pot, each with its own grain texture; the chosen sector lights.
// On the watch page the chosen rice fills the whole pot, the waterline arc
// and the steam stand for the time left. The record page is the row of
// served bowls. Mechanism, content, storage key, error codes unchanged.
var ITEMS = [['白米饭', 1500], ['糙米饭', 2400], ['八宝饭', 3600], ['糯米饭', 2100], ['杂粮饭', 2700], ['腊味饭', 2400]];
var CX = 226, CY = 116, R = 90;
// deterministic grain scatter inside a sector (seeded by sector index)
function grains(ctx, idx, a0, a1, rIn, rOut, color, n) {
  var seed = 1234 + idx * 777;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  for (var i = 0; i < n; i++) {
    var a = a0 + rnd() * (a1 - a0), r = rIn + rnd() * (rOut - rIn);
    var x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
    var ga = rnd() * Math.PI, gl = 4 + rnd() * 4;
    if (idx === 2 && i % 4 === 0) { disc(ctx, x, y, 2.6, color); continue; } // beans in babao rice
    if (idx === 5 && i % 5 === 0) { // cured-meat flecks: small filled lozenges
      fillPoly(ctx, [[x - 4, y], [x, y - 3], [x + 4, y], [x, y + 3]], color); continue;
    }
    line(ctx, x - Math.cos(ga) * gl, y - Math.sin(ga) * gl, x + Math.cos(ga) * gl, y + Math.sin(ga) * gl,
      idx === 1 ? 2.4 : 1.7, color);
  }
}
function sectorPath(ctx, a0, a1, r) {
  ctx.beginPath(); ctx.moveTo(CX, CY);
  for (var a = a0; a <= a1 + 0.001; a += 0.08) ctx.lineTo(CX + Math.cos(a) * r, CY + Math.sin(a) * r);
  ctx.closePath();
}
function potRim(ctx) {
  // cooker body: outer rim rings, side handles, lid knob shadow at centre
  ring(ctx, CX, CY, R + 12, 3, 'rgba(64,255,94,0.6)');
  ring(ctx, CX, CY, R + 5, 1.6, 'rgba(64,255,94,0.4)');
  arc(ctx, CX - R - 12, CY, 13, Math.PI * 0.55, Math.PI * 1.45, 3, 'rgba(64,255,94,0.6)');
  arc(ctx, CX + R + 12, CY, 13, -Math.PI * 0.45, Math.PI * 0.45, 3, 'rgba(64,255,94,0.6)');
  // water-level tick marks stamped on the inner wall
  for (var i = 0; i < 5; i++) {
    var a = -Math.PI * 0.72 + i * 0.16;
    line(ctx, CX + Math.cos(a) * (R - 8), CY + Math.sin(a) * (R - 8),
      CX + Math.cos(a) * (R - 1), CY + Math.sin(a) * (R - 1), 1.6, 'rgba(125,255,158,0.55)');
  }
}
function sectorPot(ctx, hotIdx, timers) {
  var i;
  for (i = 0; i < 6; i++) {
    var a0 = -Math.PI / 2 + i * Math.PI / 3, a1 = a0 + Math.PI / 3;
    var hot = i === hotIdx;
    sectorPath(ctx, a0 + 0.015, a1 - 0.015, R);
    ctx.fillStyle = hot ? C_FILL2 : (i % 2 ? 'rgba(64,255,94,0.05)' : C_FILL);
    ctx.fill();
    grains(ctx, i, a0 + 0.12, a1 - 0.12, 26, R - 14,
      hot ? 'rgba(125,255,158,0.85)' : 'rgba(64,255,94,0.45)', hot ? 46 : 30);
    line(ctx, CX, CY, CX + Math.cos(a0) * R, CY + Math.sin(a0) * R, 1.8, 'rgba(64,255,94,0.5)');
    var mid = (a0 + a1) / 2;
    var lx = CX + Math.cos(mid) * (R - 30), ly = CY + Math.sin(mid) * (R - 30);
    textC(ctx, ITEMS[i][0], lx, ly + 4, (hot ? 'bold 14px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
    if (timers && timers[String(i)]) {
      disc(ctx, CX + Math.cos(mid) * (R - 8), CY + Math.sin(mid) * (R - 8), 3.4, C_HI);
    }
  }
  ring(ctx, CX, CY, R, 2.4, 'rgba(64,255,94,0.7)');
  disc(ctx, CX, CY, 13, C_FILL2);
  ring(ctx, CX, CY, 13, 2, C_MD);
  disc(ctx, CX, CY, 4, C_MD);
  potRim(ctx);
}
function bowl(ctx, x, y, s, lit, name) {
  // served bowl: rice mound with grains, bowl wall, foot, steam
  ctx.beginPath(); ctx.arc(x, y - s * 0.32, s * 0.52, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = lit ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
  for (var i = 0; i < 7; i++) {
    var gx = x - s * 0.36 + i * s * 0.12, gy = y - s * 0.42 - ((i % 3) * s * 0.1);
    line(ctx, gx - 3, gy, gx + 3, gy - 2, 1.5, lit ? 'rgba(125,255,158,0.8)' : 'rgba(64,255,94,0.45)');
  }
  poly(ctx, [[x - s * 0.62, y - s * 0.3], [x - s * 0.34, y + s * 0.34], [x + s * 0.34, y + s * 0.34], [x + s * 0.62, y - s * 0.3]],
    2.2, lit ? C_MD : C_DIM);
  line(ctx, x - s * 0.24, y + s * 0.46, x + s * 0.24, y + s * 0.46, 2.4, lit ? C_MD : C_DIM);
  line(ctx, x - s * 0.2, y + s * 0.34, x - s * 0.2, y + s * 0.46, 2, lit ? C_MD : C_DIM);
  line(ctx, x + s * 0.2, y + s * 0.34, x + s * 0.2, y + s * 0.46, 2, lit ? C_MD : C_DIM);
  if (lit) steam(ctx, x, y - s * 0.95, 20, 'rgba(125,255,158,0.65)', 2);
  if (name) textC(ctx, name, x, y + s * 0.72, '10px sans-serif', lit ? C_MD : C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st0 = null; try { st0 = page._load(); } catch (e) {}
    sectorPot(ctx, idx, st0 && st0.timers);
    steam(ctx, CX - 30, 22, 16, 'rgba(125,255,158,0.5)', 2);
    steam(ctx, CX + 30, 22, 16, 'rgba(125,255,158,0.5)', 2);
    text(ctx, ITEMS[idx][0] + ' · ' + ITEMS[idx][1] + ' 秒', 10, 24, 'bold 14px sans-serif', C_HI);
    text(ctx, '六锅扇区', 392, 24, '11px sans-serif', C_DIM);
  } else if (kind === 'watch') {
    var widx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    var timers = (st && st.timers) || {};
    var t = timers[String(widx)];
    var frac = null, left = null;
    if (t) {
      left = t.secs - Math.floor((Date.now() - t.startAt) / 1000);
      frac = Math.max(0, Math.min(1, left / t.secs));
    }
    // whole pot of the chosen rice
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill();
    grains(ctx, widx, 0, Math.PI * 2, 18, R - 12, 'rgba(125,255,158,0.55)', 150);
    ring(ctx, CX, CY, R, 2.4, 'rgba(64,255,94,0.7)');
    potRim(ctx);
    // waterline arc = fraction of time left, drawn inside the rim
    if (frac !== null) {
      arc(ctx, CX, CY, R - 6, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 5, C_HI);
      var ea = -Math.PI / 2 + frac * Math.PI * 2;
      disc(ctx, CX + Math.cos(ea) * (R - 6), CY + Math.sin(ea) * (R - 6), 4.5, C_HI);
    }
    // steam: taller and denser while plenty of time remains
    var sh = frac === null ? 12 : 10 + frac * 26;
    steam(ctx, CX - 42, 20, sh, 'rgba(125,255,158,0.65)', 2.2);
    steam(ctx, CX, 16, sh + 6, 'rgba(125,255,158,0.8)', 2.4);
    steam(ctx, CX + 42, 20, sh, 'rgba(125,255,158,0.65)', 2.2);
    // centre readout disc
    disc(ctx, CX, CY, 40, '#000000');
    ring(ctx, CX, CY, 40, 2, C_MD);
    textC(ctx, ITEMS[widx][0], CX, CY - 12, 'bold 15px sans-serif', C_HI);
    if (!t) textC(ctx, '未登记', CX, CY + 12, '13px sans-serif', C_MD);
    else if (left <= 0) textC(ctx, '到时了', CX, CY + 12, 'bold 15px sans-serif', C_HI);
    else textC(ctx, '还剩 ' + left + ' 秒', CX, CY + 12, '13px sans-serif', C_MD);
    textC(ctx, '建议 ' + ITEMS[widx][1] + ' 秒', CX, CY + 30, '10px sans-serif', C_DIM);
    // other pots: six dots along the top, lit where a timer runs
    for (i = 0; i < 6; i++) {
      var dx = 356 + i * 16;
      if (timers[String(i)]) disc(ctx, dx, 18, 4, i === widx ? C_HI : C_MD);
      else ring(ctx, dx, 18, 4, 1.4, C_DIM);
    }
    text(ctx, '各锅计时', 356, 36, '10px sans-serif', C_DIM);
  } else {
    // record: bowls served, newest last, two rows of four
    var recs = recordsOf(page);
    textC(ctx, '出锅记录 ' + recs.length + ' 碗', 226, 26, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有出锅记录', 226, 56, '13px sans-serif', C_DIM);
    var show = recs.slice(-8);
    for (i = 0; i < show.length; i++) {
      var bx = 64 + (i % 4) * 108, by = 92 + Math.floor(i / 4) * 88;
      bowl(ctx, bx, by, 44, true, String(show[i].item || ''));
    }
    // empty places on the table when few bowls are served
    for (i = show.length; i < 4; i++) bowl(ctx, 64 + i * 108, 92, 44, false, '');
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
