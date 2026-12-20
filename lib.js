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
  if (key === 'GlobalHook') return false; // host prefix: ignore, never ledger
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

// Bamboo steamer section: three tiers stacked, six dumplings with different
// pleats inside; the chosen one is lifted large to the centre. On the watch
// page steam density and lid droplets read as remaining time; finished pots
// land as plates (v1.1.0). Mechanism, content, storage key and error codes
// unchanged from v1.0.0.
var NAMES = ['猪肉白菜', '韭菜鸡蛋', '虾仁', '玉米', '素三鲜', '煎饺'];
var FULL = ['大蒸锅·猪肉白菜饺', '中蒸锅·韭菜鸡蛋饺', '小蒸锅·虾仁饺', '电蒸箱·玉米饺', '竹蒸笼·素三鲜饺', '平底锅·煎饺'];
var HEAT = ['大火蒸', '大火蒸', '中火蒸', '自动档', '大火蒸', '中小火煎'];
var MINS = [20, 15, 12, 18, 15, 10];
function ellipse(ctx, cx, cy, rx, ry, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath();
  if (ctx.ellipse) ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  else ctx.arc(cx, cy, rx, 0, Math.PI * 2);
  ctx.stroke();
}
function fillEllipse(ctx, cx, cy, rx, ry, color) {
  ctx.beginPath();
  if (ctx.ellipse) ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  else ctx.arc(cx, cy, rx, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}
// one dumpling: crescent body, pleated seam; variant changes the pleats
function dumpling(ctx, cx, cy, s, variant, hot) {
  var c = hot ? C_HI : C_MD, w = s * 1.15, h = s * 0.62;
  // body
  ctx.beginPath();
  ctx.moveTo(cx - w, cy);
  ctx.quadraticCurveTo(cx - w * 0.55, cy - h * 1.7, cx, cy - h * 1.55);
  ctx.quadraticCurveTo(cx + w * 0.55, cy - h * 1.7, cx + w, cy);
  ctx.quadraticCurveTo(cx, cy + h * 0.42, cx - w, cy);
  ctx.closePath();
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.9; ctx.stroke();
  // pleats along the seam: count and style differ per filling
  var pleats = [9, 7, 5, 8, 6, 4][variant % 6];
  for (var i = 0; i < pleats; i++) {
    var t = pleats === 1 ? 0.5 : i / (pleats - 1);
    var px = cx - w * 0.82 + t * w * 1.64;
    var py = cy - h * 1.5 + Math.pow(Math.abs(t - 0.5) * 2, 2) * h * 0.85;
    if (variant === 2) { // shrimp: curled tail pleats
      arc(ctx, px, py + 2, s * 0.16, Math.PI * 0.9, Math.PI * 2.1, 1.7, c);
    } else if (variant === 3) { // corn: dotted seam
      disc(ctx, px, py, Math.max(1.8, s * 0.09), c);
    } else if (variant === 5) { // pan-fried: flat crisp base, few pleats
      line(ctx, px, py, px + s * 0.14, py + h * 0.5, 1.8, c);
    } else {
      line(ctx, px, py, px + (t - 0.5) * s * 0.3, py + h * 0.55, 1.8, c);
      arc(ctx, px, py, s * 0.13, Math.PI, 0, 1.5, c);
    }
  }
  if (variant === 4) { // vegetable: leaf on top
    poly(ctx, [[cx, cy - h * 1.55], [cx + s * 0.34, cy - h * 2.05], [cx + s * 0.1, cy - h * 1.35]], 1.8, c, true);
    line(ctx, cx, cy - h * 1.55, cx + s * 0.3, cy - h * 1.95, 1.4, c);
  }
  if (variant === 5) line(ctx, cx - w, cy + 2, cx + w, cy + 2, 3, C_HI); // crisp bottom
  if (variant === 1) { // chive: green flecks
    disc(ctx, cx - s * 0.4, cy - h * 0.5, 2, c); disc(ctx, cx + s * 0.1, cy - h * 0.75, 2, c); disc(ctx, cx + s * 0.5, cy - h * 0.4, 2, c);
  }
}
function steamerTier(ctx, cx, cy, rx, hot) {
  var c = hot ? C_HI : 'rgba(64,255,94,0.65)';
  fillEllipse(ctx, cx, cy, rx, rx * 0.15, C_FILL);
  ellipse(ctx, cx, cy, rx, rx * 0.15, hot ? 2.6 : 2, c);
  // bamboo wall with vertical slats
  line(ctx, cx - rx, cy, cx - rx, cy + 26, 2, c);
  line(ctx, cx + rx, cy, cx + rx, cy + 26, 2, c);
  ellipse(ctx, cx, cy + 26, rx, rx * 0.15, 1.8, c);
  for (var i = -4; i <= 4; i++) {
    var x = cx + i * rx / 5;
    line(ctx, x, cy + rx * 0.15 * Math.sqrt(Math.max(0, 1 - (i / 5) * (i / 5))) * 0.9, x, cy + 26, 1.1, 'rgba(64,255,94,0.35)');
  }
  line(ctx, cx - rx, cy + 13, cx + rx, cy + 13, 1.2, 'rgba(64,255,94,0.4)'); // binding hoop
}
function lid(ctx, cx, cy, rx, droplets) {
  // woven dome lid with knob; droplets bead on it
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.quadraticCurveTo(cx, cy - rx * 0.62, cx + rx, cy);
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
  for (var i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * rx / 4, cy);
    ctx.quadraticCurveTo(cx + i * rx / 7, cy - rx * 0.45, cx, cy - rx * 0.31);
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ring(ctx, cx, cy - rx * 0.34, 6, 2.2, C_HI);
  for (var d = 0; d < droplets; d++) {
    var a = -0.9 + d * 0.3;
    disc(ctx, cx + Math.sin(a) * rx * 0.78, cy - Math.cos(a) * rx * 0.4 + 4, 2.2, 'rgba(125,255,158,0.8)');
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    // three-tier bamboo steamer, left; lid ajar with steam
    steam(ctx, 78, 44, 34, 'rgba(125,255,158,0.7)', 2.4);
    steam(ctx, 108, 40, 40, 'rgba(125,255,158,0.55)', 2.2);
    steam(ctx, 138, 44, 32, 'rgba(125,255,158,0.7)', 2.4);
    lid(ctx, 108, 76, 74, 4);
    steamerTier(ctx, 108, 80, 78, false);
    steamerTier(ctx, 108, 112, 82, false);
    steamerTier(ctx, 108, 144, 86, true);
    // stove flame under the stack
    for (i = 0; i < 5; i++) {
      var fx = 62 + i * 23;
      line(ctx, fx, 198, fx - 4, 188 - (i % 2) * 4, 1.8, i % 2 ? C_MD : C_HI); line(ctx, fx, 198, fx + 4, 188 - (i % 2) * 4, 1.8, i % 2 ? C_MD : C_HI);
    }
    line(ctx, 30, 198, 186, 198, 2.4, C_DIM);
    // chosen dumpling lifted large, right, on a plate
    fillEllipse(ctx, 322, 158, 104, 20, C_FILL);
    ellipse(ctx, 322, 158, 104, 20, 2.2, C_MD);
    ellipse(ctx, 322, 156, 78, 13, 1.4, 'rgba(64,255,94,0.45)');
    steam(ctx, 292, 84, 36, 'rgba(125,255,158,0.65)', 2.4);
    steam(ctx, 352, 84, 36, 'rgba(125,255,158,0.65)', 2.4);
    dumpling(ctx, 322, 150, 62, idx, true);
    textC(ctx, FULL[idx], 322, 34, 'bold 17px sans-serif', C_HI);
    textC(ctx, HEAT[idx] + ' · ' + MINS[idx] + '分钟', 322, 56, '13px sans-serif', C_MD);
    // six small dumplings on the front tray, chosen one raised
    line(ctx, 216, 214, 440, 214, 2, C_DIM);
    for (i = 0; i < 6; i++) {
      var dx = 238 + i * 38, dy = i === idx ? 196 : 206;
      dumpling(ctx, dx, dy, 15, i, i === idx);
      if (i === idx) textC(ctx, NAMES[i], dx, 226, 'bold 10px sans-serif', C_HI);
    }
  } else if (kind === 'watch') {
    var st = null; try { st = page._load(); } catch (e) {}
    var timers = (st && st.timers) || [null, null, null];
    var sel = (typeof page._sel === 'number') ? page._sel : 0;
    textC(ctx, FULL[sel] + ' · ' + MINS[sel] + '分钟', 226, 26, 'bold 15px sans-serif', C_HI);
    for (i = 0; i < 3; i++) {
      var cx = 82 + i * 144, hot = i === (page._slot || 0);
      var t = timers[i];
      var remain = null, frac = 0;
      if (t) { remain = Math.max(0, Math.ceil((t.mins * 60000 - (Date.now() - t.startedAt)) / 60000)); frac = Math.max(0, Math.min(1, remain / t.mins)); }
      if (hot) { rr(ctx, cx - 68, 40, 136, 168, 14); ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 1.8; ctx.stroke(); }
      // steam density + droplets = remaining time
      var curls = t ? (remain <= 0 ? 5 : 1 + Math.round(frac * 4)) : 0;
      for (var s2 = 0; s2 < curls; s2++)
        steam(ctx, cx - 36 + s2 * 18, 78, 26 + (s2 % 2) * 10, 'rgba(125,255,158,' + (0.45 + frac * 0.4) + ')', 2.2);
      lid(ctx, cx, 104, 58, t ? Math.round(frac * 7) : 0);
      steamerTier(ctx, cx, 108, 60, hot);
      steamerTier(ctx, cx, 140, 63, hot);
      if (t) {
        var vi = FULL.indexOf(t.name); if (vi < 0) vi = 0;
        dumpling(ctx, cx - 24, 140, 20, vi, hot);
        dumpling(ctx, cx + 26, 140, 20, vi, hot);
      }
      textC(ctx, '槽' + (i + 1), cx, 196, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
      textC(ctx, !t ? '空' : (remain <= 0 ? '到时了' : '还剩 ' + remain + ' 分钟'), cx, 216,
        (t && remain <= 0 ? 'bold 14px' : '12px') + ' sans-serif', t && remain <= 0 ? C_HI : C_MD);
    }
  } else {
    // record: finished pots land as plates in rows
    var recs = recordsOf(page);
    textC(ctx, recs.length ? ('出锅 ' + recs.length + ' 次') : '暂无出锅记录', 226, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      // empty plate stack waiting
      for (i = 0; i < 4; i++) ellipse(ctx, 226, 150 - i * 12, 96 - i * 8, 17, 2, i === 3 ? C_MD : C_DIM);
      steam(ctx, 226, 96, 30, 'rgba(125,255,158,0.4)', 2);
      textC(ctx, '出锅后盘子会出现在这里', 226, 196, '12px sans-serif', C_DIM);
    }
    var last = recs.slice(-6);
    for (i = 0; i < last.length; i++) {
      var px = 82 + (i % 3) * 144, py = 96 + Math.floor(i / 3) * 84;
      fillEllipse(ctx, px, py + 16, 62, 13, C_FILL);
      ellipse(ctx, px, py + 16, 62, 13, 2, C_MD);
      var vi2 = FULL.indexOf(last[i].item); if (vi2 < 0) vi2 = i % 6;
      dumpling(ctx, px - 26, py + 12, 21, vi2, false);
      dumpling(ctx, px + 4, py + 6, 23, vi2, true);
      dumpling(ctx, px + 32, py + 13, 20, vi2, false);
      steam(ctx, px, py - 26, 22, 'rgba(125,255,158,0.5)', 1.8);
      textC(ctx, NAMES[vi2], px, py + 44, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
