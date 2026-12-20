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

// Huashan plank road in cliff section: the six meeting points are plank
// segments bolted across a sheer rock face, an iron chain sags above them,
// and the light runs along the chain to the chosen segment (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['玉泉院', '华山门', '千尺幢', '百尺峡', '北峰', '东峰'];
var SEG = [[52, 168], [122, 150], [192, 158], [262, 132], [332, 142], [402, 116]];
function cliff(ctx) {
  var i;
  // sheer rock face filling the lower right, strata cracks running down
  fillPoly(ctx, [[0, 226], [0, 208], [120, 192], [250, 176], [380, 156], [452, 148], [452, 226]], C_FILL);
  poly(ctx, [[0, 208], [120, 192], [250, 176], [380, 156], [452, 148]], 2.2, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 9; i++) {
    var x = 26 + i * 50;
    poly(ctx, [[x, 226], [x + 8, 196 - i * 4], [x - 4, 172 - i * 5]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)');
  }
  // distant peaks above the void, left
  poly(ctx, [[0, 120], [46, 62], [92, 104], [140, 48], [196, 96]], 1.6, 'rgba(64,255,94,0.35)');
  poly(ctx, [[300, 84], [356, 30], [412, 72], [452, 40]], 1.6, 'rgba(64,255,94,0.3)');
  // cloud band in the void under the planks
  wave(ctx, 214, 0, 300, 'rgba(64,255,94,0.28)', 1.6, 4);
}
function chainAndPlanks(ctx, hotIdx, litIdx) {
  var i;
  // iron chain: sagging spans between posts above each segment
  for (i = 0; i < 6; i++) {
    var x = SEG[i][0], y = SEG[i][1];
    line(ctx, x, y - 44, x, y - 6, 2, 'rgba(64,255,94,0.6)'); // post
    disc(ctx, x, y - 46, 3, 'rgba(125,255,158,0.7)');
    if (i < 5) {
      var nx = SEG[i + 1][0], ny = SEG[i + 1][1];
      ctx.strokeStyle = (i === hotIdx || i + 1 === hotIdx) ? 'rgba(125,255,158,0.85)' : 'rgba(64,255,94,0.45)';
      ctx.lineWidth = (i === hotIdx || i + 1 === hotIdx) ? 2.4 : 1.6;
      ctx.beginPath(); ctx.moveTo(x, y - 44);
      ctx.quadraticCurveTo((x + nx) / 2, Math.max(y, ny) - 30, nx, ny - 44); ctx.stroke();
      // chain links
      for (var k = 1; k <= 3; k++) {
        var t = k / 4, lx = x + (nx - x) * t, ly = (y - 44) + (ny - y) * t + Math.sin(t * Math.PI) * 13;
        ring(ctx, lx, ly, 2.6, 1.1, 'rgba(125,255,158,0.5)');
      }
    }
  }
  // plank segments: three boards each, bolted, support struts into the rock
  for (i = 0; i < 6; i++) {
    var px = SEG[i][0], py = SEG[i][1], hot = i === hotIdx, lit = i === litIdx;
    var c = hot ? C_HI : (lit ? C_MD : C_DIM);
    line(ctx, px - 24, py + 16, px - 8, py + 2, 2, 'rgba(64,255,94,0.5)');
    line(ctx, px + 24, py + 16, px + 8, py + 2, 2, 'rgba(64,255,94,0.5)');
    for (var b = 0; b < 3; b++) {
      var by = py - b * 5;
      line(ctx, px - 30, by, px + 30, by, hot ? 3.4 : 2.4, c);
    }
    disc(ctx, px - 26, py - 5, 2, c); disc(ctx, px + 26, py - 5, 2, c);
    if (hot) { ring(ctx, px, py - 6, 20, 1.5, 'rgba(125,255,158,0.55)'); }
    textC(ctx, NAMES[i], px, py + 32, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    cliff(ctx);
    chainAndPlanks(ctx, page._idx || 0, -1);
    // light runs along the chain from the walker to the chosen segment
    beam(ctx, 20, 120, SEG[page._idx || 0][0], SEG[page._idx || 0][1] - 46);
    person(ctx, 20, 152, 12, C_MD);
    text(ctx, '长空栈道', 8, 26, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    cliff(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    chainAndPlanks(ctx, sel, -1);
    person(ctx, 20, 152, 13, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 20 + Math.cos(ang) * 190, ey = 128 + Math.sin(ang) * 96;
        beam(ctx, 20, 128, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][page._bearing] + '  ' + page._dist + ' 米', 240, 36, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 20, 128, SEG[sel][0], SEG[sel][1] - 46);
        textC(ctx, '已登记 · 测位置看方位', 240, 36, '13px sans-serif', C_MD);
      }
    } else {
      textC(ctx, '尚未登记 · 站到集合点再登记', 240, 36, '13px sans-serif', C_MD);
    }
  } else {
    // record: knots tied on the chain, one per arrival back at the point
    cliff(ctx);
    chainAndPlanks(ctx, -1, -1);
    var recs = recordsOf(page);
    textC(ctx, '回到集合点 ' + recs.length + ' 次', 226, 34, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有到达记录', 226, 62, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var kx = 52 + i * 50, ky = 84 + (i % 2) * 10;
      ring(ctx, kx, ky, 9, 2.2, C_MD);
      line(ctx, kx, ky + 9, kx - 6, ky + 26, 2, C_MD);
      line(ctx, kx, ky + 9, kx + 6, ky + 26, 2, C_MD);
      textC(ctx, String(recs[i].item || ''), kx, ky - 16, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
