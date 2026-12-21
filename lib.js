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

// WA16 china-soup-watch v1.1.0: long-neck hanging clay pot in section.
// The pot hangs from a beam over a ring of low flames, oil rings and a
// herb packet bob on the broth, the six soups are wooden tags hung on
// the pot belly, and the steam band is the time left; the watch page
// boils bubbles and raises the flames, the record page lines up served
// bowls. Mechanism, content, key, codes unchanged.
var NAMES = ['鸡汤', '排骨汤', '鱼汤', '冬瓜汤', '莲藕汤', '玉米汤'];
var SECS = [3600, 3000, 1800, 1200, 2400, 1500];

// Timer state for soup i: 0 unregistered, 1 running (frac left), 2 done.
function timerOf(page, i) {
  try {
    var st = page._load();
    var t = (st.timers || {})[String(i)];
    if (!t) return { s: 0, frac: 0, left: 0 };
    var left = t.secs - Math.floor((Date.now() - t.startAt) / 1000);
    if (left <= 0) return { s: 2, frac: 0, left: 0 };
    return { s: 1, frac: left / t.secs, left: left };
  } catch (e) { return { s: 0, frac: 0, left: 0 }; }
}

// Hanging pot: beam, rope and hook, long neck, round belly, broth with
// oil rings and herb packet, flame ring below. cx,cy = broth centre.
function hangPot(ctx, cx, cy, w, steamH, boil, flameH) {
  var i;
  // beam and hanging rope with hook
  line(ctx, cx - w - 46, 14, cx + w + 46, 14, 4, C_DIM);
  line(ctx, cx - w - 46, 14, cx - w - 58, 34, 2, C_FAINT);
  line(ctx, cx + w + 46, 14, cx + w + 58, 34, 2, C_FAINT);
  line(ctx, cx, 14, cx, cy - w * 0.98, 2.4, C_MD);
  arc(ctx, cx + 6, cy - w * 0.98 + 4, 7, Math.PI * 0.6, Math.PI * 2.1, 2.4, C_HI);
  // two side ropes from hook to belly lugs
  line(ctx, cx, cy - w * 0.9, cx - w * 0.92, cy + w * 0.18, 1.6, C_DIM);
  line(ctx, cx, cy - w * 0.9, cx + w * 0.92, cy + w * 0.18, 1.6, C_DIM);
  ring(ctx, cx - w * 0.95, cy + w * 0.22, 6, 2, C_MD);
  ring(ctx, cx + w * 0.95, cy + w * 0.22, 6, 2, C_MD);
  // long neck flaring to a rolled mouth
  poly(ctx, [[cx - w * 0.3, cy - w * 0.82], [cx - w * 0.42, cy - w * 0.34], [cx - w * 0.78, cy + w * 0.02]], 2.6, C_HI);
  poly(ctx, [[cx + w * 0.3, cy - w * 0.82], [cx + w * 0.42, cy - w * 0.34], [cx + w * 0.78, cy + w * 0.02]], 2.6, C_HI);
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.beginPath();
  ctx.ellipse(cx, cy - w * 0.82, w * 0.32, w * 0.1, 0, 0, Math.PI * 2); ctx.stroke();
  // round belly below the broth line
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.beginPath();
  ctx.moveTo(cx - w * 0.78, cy + w * 0.02);
  ctx.bezierCurveTo(cx - w * 1.02, cy + w * 0.5, cx - w * 0.5, cy + w * 0.86, cx, cy + w * 0.88);
  ctx.bezierCurveTo(cx + w * 0.5, cy + w * 0.86, cx + w * 1.02, cy + w * 0.5, cx + w * 0.78, cy + w * 0.02);
  ctx.stroke();
  arc(ctx, cx, cy + w * 0.3, w * 0.86, Math.PI * 0.22, Math.PI * 0.78, 1.2, C_FAINT);
  arc(ctx, cx, cy + w * 0.52, w * 0.68, Math.PI * 0.24, Math.PI * 0.76, 1.2, C_FAINT);
  // broth surface inside the neck base: oil rings, herb packet, bubbles
  wave(ctx, cy, cx - w * 0.62, cx + w * 0.62, 'rgba(64,255,94,0.65)', 1.8, 3);
  ring(ctx, cx - w * 0.38, cy - 3, 8, 1.2, 'rgba(125,255,158,0.55)');
  ring(ctx, cx + w * 0.12, cy + 2, 11, 1.2, 'rgba(125,255,158,0.4)');
  ring(ctx, cx + w * 0.48, cy - 2, 6, 1.2, 'rgba(125,255,158,0.55)');
  rr(ctx, cx - w * 0.14, cy - 13, 26, 17, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, cx - w * 0.14 + 4, cy - 5, cx - w * 0.14 + 22, cy - 5, 1.2, C_DIM);
  line(ctx, cx - w * 0.14 + 13, cy - 13, cx - w * 0.14 + 13, cy - 21, 1.6, C_MD); // packet string
  if (boil > 0) {
    for (i = 0; i < 7; i++) {
      var bx = cx - w * 0.55 + ((i * 37) % 100) / 100 * w * 1.1;
      var br = 2.5 + ((i * 13) % 5) + boil * 3;
      ring(ctx, bx, cy - 4 - (i % 3) * 5, br, 1.4, 'rgba(125,255,158,0.7)');
    }
  }
  // steam band out of the mouth: height is the time left
  if (steamH > 4) {
    steam(ctx, cx - 10, cy - w * 0.88, steamH, C_DIM, 2);
    steam(ctx, cx + 2, cy - w * 0.9, steamH * 1.18, 'rgba(125,255,158,0.7)', 2.2);
    steam(ctx, cx + 13, cy - w * 0.88, steamH * 0.85, C_DIM, 2);
  }
  // low flame ring under the belly, on a trivet
  var fy = cy + w * 0.88 + 16;
  line(ctx, cx - w * 0.55, fy, cx + w * 0.55, fy, 2.2, C_DIM);
  line(ctx, cx - w * 0.4, fy, cx - w * 0.48, fy + 10, 2, C_DIM);
  line(ctx, cx + w * 0.4, fy, cx + w * 0.48, fy + 10, 2, C_DIM);
  for (i = 0; i < 7; i++) {
    var fx = cx - w * 0.45 + i * w * 0.15;
    var fh = flameH * (0.7 + (i % 2) * 0.45);
    poly(ctx, [[fx - 5, fy - 1], [fx, fy - 1 - fh], [fx + 5, fy - 1]], 1.6, 'rgba(64,255,94,0.8)');
  }
}

// Wooden tag hung by a string, soup name written down it.
function tag(ctx, x, y, name, hot, state) {
  var w = hot ? 30 : 24, h = hot ? 58 : 50;
  line(ctx, x, y - 14, x, y, 1.6, hot ? C_HI : C_DIM);
  rr(ctx, x - w / 2, y, w, h, 5);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 2.4 : 1.8; ctx.stroke();
  ring(ctx, x, y + 7, 3, 1.4, hot ? C_HI : C_MD);
  for (var i = 0; i < name.length; i++) {
    textC(ctx, name[i], x, y + 23 + i * (hot ? 15 : 13), (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  }
  if (state === 1) disc(ctx, x + w / 2 - 2, y + 4, 3.5, C_HI);
  if (state === 2) ring(ctx, x + w / 2 - 2, y + 4, 4.5, 1.8, C_HI);
}

export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, recs, idx = page._idx || 0;
  if (kind === 'index') {
    var t = timerOf(page, idx);
    hangPot(ctx, 226, 124, 76, t.s === 1 ? 14 + t.frac * 26 : 34, t.s === 2 ? 1 : 0.4, 12);
    // six soup tags hung along the belly arc
    for (i = 0; i < 6; i++) {
      var a = Math.PI * (0.86 - i * 0.144);
      var x = 226 + Math.cos(a) * 168, y = 128 + Math.sin(a) * 28;
      tag(ctx, x, y, NAMES[i], i === idx, timerOf(page, i).s);
    }
    textC(ctx, NAMES[idx] + ' · ' + SECS[idx] + ' 秒', 226, 224, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'watch') {
    var tw = timerOf(page, idx);
    var steamH = tw.s === 1 ? 10 + tw.frac * 28 : (tw.s === 2 ? 38 : 18);
    hangPot(ctx, 196, 116, 82, steamH, tw.s === 2 ? 1 : (tw.s === 1 ? 0.7 : 0.25), tw.s === 2 ? 18 : (tw.s === 1 ? 13 : 8));
    // six small tags down the right side, chosen one lit, dots for state
    for (i = 0; i < 6; i++) {
      var ty = 30 + i * 34, hot = i === idx, stt = timerOf(page, i).s;
      rr(ctx, 356, ty, 84, 26, 6);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
      ring(ctx, 366, ty + 13, 3, 1.4, hot ? C_HI : C_MD);
      text(ctx, NAMES[i], 376, ty + 18, (hot ? 'bold 14px' : '13px') + ' sans-serif', hot ? C_HI : C_MD);
      if (stt === 1) disc(ctx, 430, ty + 8, 3.5, C_HI);
      if (stt === 2) ring(ctx, 430, ty + 8, 4.5, 1.8, C_HI);
    }
    textC(ctx, String((page.data && page.data.big) || NAMES[idx]), 196, 222, 'bold 16px sans-serif', C_HI);
  } else {
    recs = recordsOf(page);
    textC(ctx, '出锅 ' + recs.length + ' 锅', 226, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有出锅记录', 226, 58, '13px sans-serif', C_DIM);
    // served bowls in a row on the table, empty places dashed
    for (i = 0; i < 6; i++) {
      var x2 = 46 + i * 72, filled = i < Math.min(recs.length, 6);
      if (filled) {
        steam(ctx, x2 - 8, 118, 30, C_DIM, 1.8);
        steam(ctx, x2 + 8, 118, 38, 'rgba(125,255,158,0.65)', 1.8);
        ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.beginPath();
        ctx.ellipse(x2, 126, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
        wave(ctx, 126, x2 - 24, x2 + 24, 'rgba(64,255,94,0.6)', 1.4, 2.5);
        ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.beginPath();
        ctx.moveTo(x2 - 30, 126);
        ctx.bezierCurveTo(x2 - 26, 152, x2 - 12, 162, x2, 162);
        ctx.bezierCurveTo(x2 + 12, 162, x2 + 26, 152, x2 + 30, 126);
        ctx.stroke();
        line(ctx, x2 - 11, 166, x2 + 11, 166, 2.4, C_MD); // foot ring
        line(ctx, x2 + 12, 122, x2 + 34, 96, 2.2, C_MD); // ladle handle
        arc(ctx, x2 + 10, 124, 7, 0, Math.PI, 2, C_MD);
        var r = recs[recs.length - 1 - i];
        textC(ctx, String((r && r.item) || ''), x2, 188, '11px sans-serif', C_MD);
      } else {
        ctx.setLineDash([4, 4]);
        arc(ctx, x2, 126, 30, 0, Math.PI, 1.6, C_FAINT);
        line(ctx, x2 - 30, 126, x2 + 30, 126, 1.6, C_FAINT);
        ctx.setLineDash([]);
      }
    }
    line(ctx, 16, 172, 436, 172, 1.6, C_DIM); // table edge
    textC(ctx, '每锅出锅记一条', 226, 216, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
