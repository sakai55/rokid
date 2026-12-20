import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook (host prefix) is ignored outright and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup (Simulator swipe sends keyup only) executes; auto-repeat keydown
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

// Temple courtyard under the eave (v1.1.0): the six templestay stages are
// lanterns hanging from a tiled roof eave over the courtyard; the chosen
// lantern flares, finished stages stay lit. The guide page enlarges the
// current lantern beside four stepping stones; the record page lines the
// lanterns up by completion. Moktak and beomjong silhouettes anchor the
// yard. Mechanism, content, storage key, error codes unchanged from v1.0.0.
var STAGES = ['산문 맞이', '선방 예절', '다례', '발우공양', '새벽 종소리 순례', '마무리 기록'];
var SHORT = ['산문', '선방', '다례', '발우', '새벽종', '마무리'];
var LANTERN_X = [52, 122, 192, 262, 332, 402];
function roof(ctx) {
  var i;
  // ridge and curved tile roof sweeping across the top
  fillPoly(ctx, [[0, 66], [26, 30], [110, 14], [342, 14], [426, 30], [452, 66], [420, 58], [330, 40], [122, 40], [32, 58]], C_FILL2);
  poly(ctx, [[0, 66], [26, 30], [110, 14], [342, 14], [426, 30], [452, 66]], 2.4, C_MD);
  poly(ctx, [[32, 58], [122, 40], [330, 40], [420, 58]], 1.6, 'rgba(64,255,94,0.55)');
  line(ctx, 110, 14, 342, 14, 3.4, C_MD);
  disc(ctx, 110, 14, 4, C_MD); disc(ctx, 342, 14, 4, C_MD);
  // tile ribs following the roof curve
  for (i = 0; i < 15; i++) {
    var x = 22 + i * 29;
    var topY = 34 - Math.sin(i / 14 * Math.PI) * 16;
    ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x, topY);
    ctx.quadraticCurveTo(x + 3, topY + 16, x + 6, 62 - Math.abs(i - 7) * 1.6); ctx.stroke();
  }
  // rafter ends under the eave
  for (i = 0; i < 19; i++) {
    var rx = 14 + i * 24;
    line(ctx, rx, 60, rx + 5, 72, 2, 'rgba(64,255,94,0.5)');
  }
}
function lantern(ctx, x, topY, s, hot, lit) {
  var c = hot ? C_HI : (lit ? C_MD : C_DIM);
  line(ctx, x, topY, x, topY + s * 0.55, 1.6, C_DIM);
  var cy = topY + s * 0.55 + s * 0.62;
  if (hot) {
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4 + 0.4;
      line(ctx, x + Math.cos(a) * s * 0.78, cy + Math.sin(a) * s * 0.78,
           x + Math.cos(a) * s * 1.12, cy + Math.sin(a) * s * 1.12, 2, 'rgba(125,255,158,0.75)');
    }
    ring(ctx, x, cy, s * 0.92, 1.5, 'rgba(125,255,158,0.5)');
  }
  // ribbed paper body
  ctx.beginPath();
  ctx.moveTo(x - s * 0.30, cy - s * 0.58);
  ctx.bezierCurveTo(x - s * 0.72, cy - s * 0.34, x - s * 0.72, cy + s * 0.34, x - s * 0.30, cy + s * 0.58);
  ctx.lineTo(x + s * 0.30, cy + s * 0.58);
  ctx.bezierCurveTo(x + s * 0.72, cy + s * 0.34, x + s * 0.72, cy - s * 0.34, x + s * 0.30, cy - s * 0.58);
  ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(125,255,158,0.30)' : (lit ? 'rgba(64,255,94,0.20)' : C_FILL);
  ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.7; ctx.stroke();
  [-0.42, -0.2, 0, 0.2, 0.42].forEach(function (f) {
    ctx.beginPath();
    ctx.moveTo(x + f * s * 0.7, cy - s * 0.56);
    ctx.quadraticCurveTo(x + f * s * 1.35, cy, x + f * s * 0.7, cy + s * 0.56);
    ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.1; ctx.stroke();
  });
  line(ctx, x - s * 0.32, cy - s * 0.58, x + s * 0.32, cy - s * 0.58, 2.4, c);
  line(ctx, x - s * 0.32, cy + s * 0.58, x + s * 0.32, cy + s * 0.58, 2.4, c);
  if (hot || lit) disc(ctx, x, cy, s * 0.16, C_HI);
  // tassel
  line(ctx, x, cy + s * 0.58, x, cy + s * 0.92, 1.6, c);
  for (var j = -2; j <= 2; j++) line(ctx, x, cy + s * 0.92, x + j * s * 0.09, cy + s * 1.22, 1.2, c);
  return cy;
}
function courtyard(ctx) {
  var i;
  // swept earth yard with stepping-stone arcs
  fillPoly(ctx, [[0, 252], [0, 216], [452, 216], [452, 252]], C_FILL);
  line(ctx, 0, 216, 452, 216, 1.6, 'rgba(64,255,94,0.5)');
  for (i = 0; i < 7; i++) {
    var x = 34 + i * 64, y = 221 + (i % 2) * 3;
    ctx.beginPath(); ctx.ellipse(x, y, 24, 3.6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.3; ctx.stroke();
  }
}
function moktak(ctx, x, y, s) {
  // wooden fish: round body, scale arcs, striker beside it
  ctx.beginPath(); ctx.arc(x, y, s, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath();
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  arc(ctx, x, y, s * 0.68, Math.PI, Math.PI * 2, 1.4, C_DIM);
  arc(ctx, x, y, s * 0.38, Math.PI, Math.PI * 2, 1.4, C_DIM);
  line(ctx, x - s, y, x + s, y, 2, C_MD);
  line(ctx, x + s * 1.15, y - s * 0.9, x + s * 0.55, y - s * 0.15, 2.4, C_MD);
  disc(ctx, x + s * 0.5, y - s * 0.1, 4, C_MD);
}
function beomjong(ctx, x, y, s) {
  // bell pavilion silhouette: posts, small roof, hanging bell with striker log
  line(ctx, x - s * 0.95, y, x - s * 0.95, y - s * 1.7, 3, C_DIM);
  line(ctx, x + s * 0.95, y, x + s * 0.95, y - s * 1.7, 3, C_DIM);
  poly(ctx, [[x - s * 1.35, y - s * 1.7], [x - s * 0.7, y - s * 2.15], [x + s * 0.7, y - s * 2.15], [x + s * 1.35, y - s * 1.7]], 2.4, C_MD);
  line(ctx, x - s * 0.7, y - s * 2.15, x + s * 0.7, y - s * 2.15, 3, C_MD);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y - s * 0.25);
  ctx.bezierCurveTo(x - s * 0.5, y - s * 0.9, x - s * 0.3, y - s * 1.45, x, y - s * 1.55);
  ctx.bezierCurveTo(x + s * 0.3, y - s * 1.45, x + s * 0.5, y - s * 0.9, x + s * 0.42, y - s * 0.25);
  ctx.closePath();
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, x - s * 0.42, y - s * 0.25, x + s * 0.42, y - s * 0.25, 2.6, C_MD);
  arc(ctx, x, y - s * 0.85, s * 0.34, 0.2, Math.PI - 0.2, 1.3, C_DIM);
  disc(ctx, x - s * 0.16, y - s * 1.05, 2.4, C_MD); disc(ctx, x + s * 0.16, y - s * 1.05, 2.4, C_MD);
  line(ctx, x + s * 0.85, y - s * 0.55, x + s * 0.5, y - s * 0.7, 3.4, C_DIM);
}
function checksOf(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  return (st && st.checks) || {};
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, checks = checksOf(page);
  if (kind === 'index') {
    roof(ctx); courtyard(ctx);
    var idx = page._idx || 0, done = 0;
    for (i = 0; i < 6; i++) {
      var lit = checks[String(i)] === 4; if (lit) done++;
      lantern(ctx, LANTERN_X[i], 66, i === idx ? 34 : 28, i === idx, lit);
      textC(ctx, SHORT[i], LANTERN_X[i], 180, (i === idx ? 'bold 14px' : '12px') + ' sans-serif', i === idx ? C_HI : C_MD);
      var n = checks[String(i)] || 0;
      for (var k = 0; k < 4; k++) disc(ctx, LANTERN_X[i] - 18 + k * 12, 192, 3, k < n ? C_HI : C_FAINT);
    }
    moktak(ctx, 40, 224, 15);
    beomjong(ctx, 416, 226, 20);
    textC(ctx, STAGES[idx], 226, 30, 'bold 17px sans-serif', C_HI);
    textC(ctx, '마친 단계 ' + done + ' / 6', 226, 212, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    roof(ctx); courtyard(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var step = page._n || 0;
    lantern(ctx, 104, 62, 56, true, step >= 4);
    textC(ctx, STAGES[sel], 104, 216, 'bold 15px sans-serif', C_HI);
    // four stepping stones across the yard, one per step of this stage
    for (i = 0; i < 4; i++) {
      var sx = 216 + i * 58, sy = 206 - (i % 2) * 28;
      var on = i < step, cur = i === step;
      ctx.beginPath(); ctx.ellipse(sx, sy, 27, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = cur ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = cur ? C_HI : (on ? C_MD : C_DIM); ctx.lineWidth = cur ? 2.6 : 1.7; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(sx, sy, 17, 7, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.1; ctx.stroke();
      textC(ctx, String(i + 1), sx, sy + 4, (cur ? 'bold 14px' : '12px') + ' sans-serif', cur ? C_HI : (on ? C_MD : C_DIM));
      if (i < 3) {
        var nx = 216 + (i + 1) * 58, ny = 206 - ((i + 1) % 2) * 28;
        for (var d2 = 1; d2 <= 3; d2++) disc(ctx, sx + (nx - sx) * d2 / 4, sy + (ny - sy) * d2 / 4 - 8, 1.8, C_DIM);
      }
    }
    var d = page.data || {};
    var curText = step >= 4 ? '4걸음 모두 마침' : String(d['r' + step] || '').replace(/^[▶·]\s*/, '');
    var words = curText.split(' '), line1 = '', line2 = '';
    words.forEach(function (w) { if (textW(line1 + w, 15) < 235 && !line2) line1 += (line1 ? ' ' : '') + w; else line2 += (line2 ? ' ' : '') + w; });
    textC(ctx, line1, 322, 112, 'bold 16px sans-serif', C_HI);
    if (line2) textC(ctx, line2, 322, 136, 'bold 16px sans-serif', C_HI);
    textC(ctx, step + ' / 4 걸음', 322, 88, '13px sans-serif', C_MD);
  } else {
    roof(ctx); courtyard(ctx);
    var recs = recordsOf(page), litCount = 0;
    for (i = 0; i < 6; i++) {
      var lit2 = checks[String(i)] === 4; if (lit2) litCount++;
      lantern(ctx, LANTERN_X[i], 66, lit2 ? 32 : 26, false, lit2);
      textC(ctx, SHORT[i], LANTERN_X[i], 180, '12px sans-serif', lit2 ? C_HI : C_DIM);
    }
    beomjong(ctx, 40, 226, 20);
    moktak(ctx, 414, 224, 15);
    textC(ctx, '체험 기록 ' + recs.length + ' 건', 226, 30, 'bold 17px sans-serif', C_HI);
    textC(ctx, recs.length ? ('최근: ' + String(recs[recs.length - 1].item || '')) : '아직 기록이 없습니다', 226, 206, '13px sans-serif', C_MD);
    textC(ctx, '밝아진 등 ' + litCount + ' / 6', 226, 222, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
