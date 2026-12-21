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


// Line by line drawn as a spotlight band on a ruled page (v1.1.0): faint
// ruled lines fill the sheet, the line being read is enlarged inside a lit
// band across the whole page, the lines above and below fade to ghosts, and
// the page corner curls further with every nod. The index is three bound
// passages with bookmark ribbons; the record page is a shelf of finished
// spines. Mechanism, content set, storage key and error codes unchanged
// from v1.0.0. The current line is always drawn large and fully inside the
// canvas: font size shrinks to fit, wrapping to two lines only if needed.
var PASSAGES = [
  { name: '出门清单', lines: 8 },
  { name: '菜市场买菜', lines: 10 },
  { name: '给家人打电话', lines: 9 }
];
function ruledPage(ctx, curl) {
  // sheet with ruled lines and a red-margin style left rule (green here)
  rr(ctx, 14, 8, 424, 216, 6);
  ctx.fillStyle = 'rgba(64,255,94,0.04)'; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  var i;
  for (i = 0; i < 9; i++) line(ctx, 26, 34 + i * 23, 426, 34 + i * 23, 1, 'rgba(64,255,94,0.14)');
  line(ctx, 52, 12, 52, 220, 1.4, 'rgba(64,255,94,0.3)');
  for (i = 0; i < 9; i++) disc(ctx, 33, 34 + i * 23, 2.2, 'rgba(64,255,94,0.35)'); // binder holes
  // curled page corner, growing with progress (curl 0..1)
  var c = 18 + curl * 44;
  fillPoly(ctx, [[438 - c, 224], [438, 224 - c], [438, 224]], '#0a2f16');
  poly(ctx, [[438 - c, 224], [438, 224 - c]], 2.2, C_MD);
  poly(ctx, [[438 - c, 224], [438 - c * 0.35, 224 - c * 0.35], [438, 224 - c]], 1.4, C_DIM);
}
function bigLine(ctx, s, cx, cy) {
  s = String(s || '');
  var size = Math.min(34, Math.floor(392 / Math.max(1, s.length)));
  if (size >= 24) {
    textC(ctx, s, cx, cy + size * 0.36, 'bold ' + size + 'px sans-serif', C_HI);
    return size;
  }
  // very long line: two rows at a still-large size, split near the middle
  var mid = Math.ceil(s.length / 2), a = s.slice(0, mid), b = s.slice(mid);
  size = Math.min(30, Math.floor(392 / Math.max(a.length, b.length)));
  textC(ctx, a, cx, cy - 4, 'bold ' + size + 'px sans-serif', C_HI);
  textC(ctx, b, cx, cy + size + 2, 'bold ' + size + 'px sans-serif', C_HI);
  return size;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, d = page.data || {};
  if (kind === 'index') {
    ruledPage(ctx, 0.15);
    textC(ctx, '选一篇文章，逐行读', 226, 40, 'bold 17px sans-serif', C_HI);
    var idx = page._idx || 0;
    for (i = 0; i < 3; i++) {
      var bx = 96 + i * 130, hot = i === idx;
      // bound passage: cover, spine rings, title, ribbon bookmark
      rr(ctx, bx - 48, 62, 96, 128, 6);
      ctx.fillStyle = hot ? 'rgba(64,255,94,0.22)' : C_FILL; ctx.fill();
      ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 3 : 2; ctx.stroke();
      line(ctx, bx - 34, 62, bx - 34, 190, 2, hot ? C_MD : C_DIM);
      for (var r = 0; r < 5; r++) arc(ctx, bx - 40, 78 + r * 24, 6, -Math.PI / 2, Math.PI / 2, 1.8, C_DIM);
      for (var t = 0; t < PASSAGES[i].name.length; t++)
        textC(ctx, PASSAGES[i].name[t], bx + 8, 84 + t * 16, 'bold 17px sans-serif', hot ? C_HI : C_MD);
      textC(ctx, PASSAGES[i].lines + ' 行', bx + 8, 182, '12px sans-serif', hot ? C_HI : C_DIM);
      // ribbon hanging from the top, longer on the chosen passage
      var rl = hot ? 52 : 30;
      fillPoly(ctx, [[bx + 30, 62], [bx + 42, 62], [bx + 42, 62 + rl], [bx + 36, 54 + rl], [bx + 30, 62 + rl]], hot ? C_HI : C_DIM);
      if (hot) ring(ctx, bx + 8, 120, 54, 1.5, 'rgba(125,255,158,0.5)');
    }
    var recs0 = recordsOf(page);
    textC(ctx, '已读完 ' + recs0.length + ' 篇记录', 226, 214, '13px sans-serif', C_MD);
  } else if (kind === 'lines') {
    var lines = page._lines || [], li = page._idx || 0;
    var frac = lines.length > 1 ? li / (lines.length - 1) : 0;
    ruledPage(ctx, frac);
    text(ctx, String(d.r1 || ''), 62, 30, 'bold 14px sans-serif', C_MD);
    text(ctx, '第 ' + (li + 1) + ' / ' + lines.length + ' 行', 356, 30, '13px sans-serif', C_MD);
    // ghost of the previous line, fading above the band
    if (li > 0) textC(ctx, lines[li - 1], 226, 66, '15px sans-serif', 'rgba(64,255,94,0.28)');
    // spotlight cone from a lamp above, widening onto the band
    fillPoly(ctx, [[206, 40], [246, 40], [438, 158], [14, 158]], 'rgba(125,255,158,0.07)');
    disc(ctx, 226, 38, 7, C_HI);
    arc(ctx, 226, 38, 12, Math.PI, Math.PI * 2, 2.4, C_MD);
    // the lit band carrying the current line, edge to edge
    rr(ctx, 14, 84, 424, 74, 8);
    ctx.fillStyle = 'rgba(10,47,22,0.92)'; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, 14, 92, 438, 92, 1.4, 'rgba(125,255,158,0.6)');
    line(ctx, 14, 150, 438, 150, 1.4, 'rgba(125,255,158,0.6)');
    // reading ruler ticks under the band
    for (i = 0; i < 16; i++) line(ctx, 40 + i * 25, 158, 40 + i * 25, 164, 1.6, C_DIM);
    bigLine(ctx, lines[li] || d.big, 226, 121);
    // ghost of the next line below
    if (li < lines.length - 1) textC(ctx, lines[li + 1], 226, 188, '15px sans-serif', 'rgba(64,255,94,0.28)');
    else textC(ctx, '最后一行，读完按完成', 226, 188, '14px sans-serif', C_MD);
    // progress dots along the foot of the page
    for (i = 0; i < lines.length; i++) {
      var dx = 226 - (lines.length - 1) * 13 + i * 26;
      if (i < li) disc(ctx, dx, 212, 5, C_MD);
      else if (i === li) { ring(ctx, dx, 212, 7.5, 2.4, C_HI); disc(ctx, dx, 212, 3.5, C_HI); }
      else ring(ctx, dx, 212, 5, 1.6, C_DIM);
    }
  } else { // record: shelf of finished spines
    var recs = recordsOf(page);
    textC(ctx, '读完的书脊', 226, 38, 'bold 18px sans-serif', C_HI);
    textC(ctx, '记录共 ' + recs.length + ' 条', 226, 62, '14px sans-serif', C_MD);
    line(ctx, 30, 196, 422, 196, 3.4, C_MD);
    line(ctx, 30, 204, 422, 204, 2, C_DIM);
    if (!recs.length) {
      textC(ctx, '还没有记录', 226, 128, '15px sans-serif', C_DIM);
      textC(ctx, '读完一篇文章，这里多一册书脊', 226, 152, '13px sans-serif', C_DIM);
    }
    var show = Math.min(recs.length, 6);
    for (i = 0; i < show; i++) {
      var r2 = recs[recs.length - 1 - i], sx = 226 - (show - 1) * 33 + i * 66;
      var h = 96 + (i % 3) * 10;
      rr(ctx, sx - 26, 196 - h, 52, h, 4);
      ctx.fillStyle = i === show - 1 ? 'rgba(64,255,94,0.28)' : C_FILL2; ctx.fill();
      ctx.strokeStyle = i === show - 1 ? C_HI : C_MD; ctx.lineWidth = i === show - 1 ? 2.8 : 2; ctx.stroke();
      line(ctx, sx - 26, 196 - h + 14, sx + 26, 196 - h + 14, 1.8, C_DIM);
      line(ctx, sx - 26, 182, sx + 26, 182, 1.8, C_DIM);
      var nm = String(r2.item || r2.kind || '');
      for (var t2 = 0; t2 < Math.min(nm.length, 4); t2++)
        textC(ctx, nm[t2], sx, 196 - h + 30 + t2 * 16, 'bold 15px sans-serif', C_HI);
    }
    // leaning bookend lamp
    line(ctx, 404, 196, 404, 128, 3, C_DIM);
    fillPoly(ctx, [[386, 128], [422, 128], [414, 104], [394, 104]], C_FILL2);
    poly(ctx, [[386, 128], [422, 128], [414, 104], [394, 104]], 2.2, C_MD, true);
    disc(ctx, 404, 132, 4, C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
