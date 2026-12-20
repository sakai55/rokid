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

// Five-tier hinadan (v1.1.0): the twenty games are twenty doll seats on the
// felt tiers (2 / 3 / 5 / 5 / 5); the chosen seat glows, seats with a saved
// best carry a blossom mark. Sub-pages enlarge that seat's doll beside a
// vignette of its game type. Mechanism, content, storage key, error codes
// unchanged from v1.0.0.
var NAMES = ['雛人形数え', '桃数え', 'ひな壇順番', 'ひな祭りクイズ', '桃方向当て', '桜餅数え', 'ひな壇飾り順番', '雛人形方向当て', '桃の花順番', '桜餅色当て', '雛人形色当て', '桃色当て', '雛方向当て', '桃計算', 'ひな祭りステップ', '雛計算', 'ひな数え', '桜方向当て', 'ひな計算', 'ひな祭り記録'];
var TIERS = [2, 3, 5, 5, 5];
var TIER_Y = [86, 120, 154, 188, 222];
function seatPos(i) {
  var t = 0, n = i;
  while (n >= TIERS[t]) { n -= TIERS[t]; t++; }
  var count = TIERS[t], span = 150 + t * 62;
  var x = count === 1 ? 226 : 226 - span / 2 + span * n / (count - 1);
  return { x: x, y: TIER_Y[t], tier: t, slot: n };
}
function blossom(ctx, x, y, r, color) {
  for (var k = 0; k < 5; k++) {
    var a = -Math.PI / 2 + k * Math.PI * 2 / 5;
    ring(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, 1.3, color);
  }
  disc(ctx, x, y, r * 0.4, color);
}
function peach(ctx, x, y, r, color, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.bezierCurveTo(x + r * 1.05, y - r * 0.75, x + r * 0.95, y + r * 0.7, x, y + r);
  ctx.bezierCurveTo(x - r * 0.95, y + r * 0.7, x - r * 1.05, y - r * 0.75, x, y - r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y, x, y + r);
  ctx.strokeStyle = color; ctx.lineWidth = 1.1; ctx.stroke();
  poly(ctx, [[x, y - r], [x + r * 0.85, y - r * 1.45], [x + r * 0.3, y - r * 0.95]], 1.3, color, true);
}
function hishimochi(ctx, x, y, w, color, fill) {
  var h = w * 0.27, i;
  for (i = 0; i < 3; i++) {
    var yy = y - i * h * 0.62, ww = w * (1 - i * 0.14);
    fillPoly(ctx, [[x - ww / 2, yy], [x, yy - h / 2], [x + ww / 2, yy], [x, yy + h / 2]], i === 1 ? C_FILL2 : C_FILL);
    poly(ctx, [[x - ww / 2, yy], [x, yy - h / 2], [x + ww / 2, yy], [x, yy + h / 2]], 1.5, color, true);
  }
  line(ctx, x - w * 0.62, y + h * 0.62, x + w * 0.62, y + h * 0.62, 2, color);
  line(ctx, x - w * 0.4, y + h * 0.62, x - w * 0.4, y + h * 1.05, 1.6, color);
  line(ctx, x + w * 0.4, y + h * 0.62, x + w * 0.4, y + h * 1.05, 1.6, color);
  if (fill) disc(ctx, x, y - h * 1.55, 2.6, fill);
}
function sakuramochi(ctx, x, y, r, color, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = 1.7; ctx.stroke();
  // salted leaf wrapping the base, vein lines
  poly(ctx, [[x - r * 1.15, y + r * 0.28], [x - r * 0.4, y - r * 0.32], [x + r * 0.45, y - r * 0.2], [x + r * 1.15, y + r * 0.28], [x, y + r * 0.62]], 1.5, color, true);
  line(ctx, x - r * 0.9, y + r * 0.3, x + r * 0.9, y + r * 0.3, 1, C_DIM);
}
function doll(ctx, x, baseY, s, tier, slot, hot, done) {
  var c = hot ? C_HI : (done ? C_MD : C_DIM);
  var headR = s * 0.30, headY = baseY - s * 1.62;
  if (hot && s < 30) ring(ctx, x, baseY - s * 0.92, s * 1.18, 1.6, 'rgba(125,255,158,0.6)');
  if (hot && s >= 30) { ring(ctx, x, headY, headR * 1.75, 1.6, 'rgba(125,255,158,0.55)'); line(ctx, x - s * 0.95, baseY + 3, x + s * 0.95, baseY + 3, 2.4, 'rgba(125,255,158,0.7)'); }
  // kimono: layered trapezoid robe with collar V and sleeves
  fillPoly(ctx, [[x - s * 0.60, baseY], [x - s * 0.30, baseY - s * 1.28], [x + s * 0.30, baseY - s * 1.28], [x + s * 0.60, baseY]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[x - s * 0.60, baseY], [x - s * 0.30, baseY - s * 1.28], [x + s * 0.30, baseY - s * 1.28], [x + s * 0.60, baseY]], hot ? 2.4 : 1.7, c, true);
  poly(ctx, [[x - s * 0.30, baseY - s * 1.26], [x, baseY - s * 0.86], [x + s * 0.30, baseY - s * 1.26]], 1.4, c);
  line(ctx, x - s * 0.48, baseY - s * 0.42, x + s * 0.48, baseY - s * 0.42, 1.2, C_DIM);
  line(ctx, x - s * 0.55, baseY - s * 0.14, x + s * 0.55, baseY - s * 0.14, 1.1, C_FAINT);
  poly(ctx, [[x - s * 0.32, baseY - s * 1.12], [x - s * 0.74, baseY - s * 0.82], [x - s * 0.56, baseY - s * 0.48], [x - s * 0.30, baseY - s * 0.72]], 1.4, c, true);
  poly(ctx, [[x + s * 0.32, baseY - s * 1.12], [x + s * 0.74, baseY - s * 0.82], [x + s * 0.56, baseY - s * 0.48], [x + s * 0.30, baseY - s * 0.72]], 1.4, c, true);
  // head, hair cap, kanzashi pins
  disc(ctx, x, headY, headR, hot ? 'rgba(125,255,158,0.30)' : 'rgba(64,255,94,0.14)');
  ring(ctx, x, headY, headR, hot ? 2.2 : 1.6, c);
  arc(ctx, x, headY, headR * 0.92, Math.PI * 1.02, Math.PI * 1.98, 2.6, c);
  line(ctx, x - headR * 1.25, headY - headR * 0.55, x + headR * 1.25, headY - headR * 0.55, 1.2, c);
  disc(ctx, x - headR * 1.25, headY - headR * 0.55, 1.8, c);
  disc(ctx, x + headR * 1.25, headY - headR * 0.55, 1.8, c);
  // prop by tier: fan / sake stand / instrument / chest / mirror stand
  var px = x, py = baseY - s * 0.78;
  if (tier === 0) {
    for (var k = -2; k <= 2; k++) line(ctx, px, py + s * 0.16, px + k * s * 0.20, py - s * 0.30, 1.3, c);
    arc(ctx, px, py + s * 0.16, s * 0.52, -Math.PI * 0.82, -Math.PI * 0.18, 1.6, c);
  } else if (tier === 1) {
    line(ctx, px - s * 0.30, py + s * 0.10, px + s * 0.30, py + s * 0.10, 1.8, c);
    line(ctx, px, py + s * 0.10, px, py + s * 0.34, 1.6, c);
    poly(ctx, [[px - s * 0.16, py - s * 0.16], [px + s * 0.16, py - s * 0.16], [px + s * 0.07, py + s * 0.08], [px - s * 0.07, py + s * 0.08]], 1.3, c, true);
  } else if (tier === 2) {
    if (slot % 2 === 0) { ring(ctx, px, py, s * 0.30, 2, c); disc(ctx, px, py, s * 0.10, c); }
    else { line(ctx, px - s * 0.44, py + s * 0.22, px + s * 0.44, py - s * 0.30, 2.6, c); disc(ctx, px + s * 0.44, py - s * 0.30, 2, c); }
  } else if (tier === 3) {
    rr(ctx, px - s * 0.34, py - s * 0.12, s * 0.68, s * 0.44, 3); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    line(ctx, px - s * 0.34, py + s * 0.06, px + s * 0.34, py + s * 0.06, 1.2, c);
    disc(ctx, px, py + s * 0.18, 2, c);
  } else {
    ring(ctx, px, py - s * 0.18, s * 0.28, 1.8, c);
    line(ctx, px, py + s * 0.10, px, py + s * 0.36, 1.6, c);
    line(ctx, px - s * 0.26, py + s * 0.36, px + s * 0.26, py + s * 0.36, 1.6, c);
  }
  if (done && !hot) blossom(ctx, x + s * 0.78, baseY - s * 1.72, s * 0.20, C_MD);
}
function hinadan(ctx, page, hotIdx, scale, ox, oy) {
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {};
  var i, t;
  // byobu folding screen behind the top tier
  for (i = 0; i < 4; i++) {
    var sx = ox + (148 + i * 39) * scale, sw = 39 * scale;
    fillPoly(ctx, [[sx, oy + 86 * scale], [sx, oy + 38 * scale], [sx + sw, oy + 38 * scale], [sx + sw, oy + 86 * scale]], i % 2 ? C_FILL : C_FILL2);
    poly(ctx, [[sx, oy + 86 * scale], [sx, oy + 38 * scale], [sx + sw, oy + 38 * scale], [sx + sw, oy + 86 * scale]], 1.4, 'rgba(64,255,94,0.5)', true);
  }
  blossom(ctx, ox + 186 * scale, oy + 56 * scale, 7 * scale, C_DIM);
  blossom(ctx, ox + 268 * scale, oy + 64 * scale, 6 * scale, C_DIM);
  // bonbori lamps flanking the top tier
  [ox + 118 * scale, ox + 334 * scale].forEach(function (lx) {
    line(ctx, lx, oy + 86 * scale, lx, oy + 58 * scale, 1.8, C_DIM);
    poly(ctx, [[lx - 11 * scale, oy + 58 * scale], [lx, oy + 40 * scale], [lx + 11 * scale, oy + 58 * scale], [lx + 8 * scale, oy + 74 * scale], [lx - 8 * scale, oy + 74 * scale]], 1.6, C_MD, true);
    disc(ctx, lx, oy + 60 * scale, 3 * scale, C_HI);
  });
  // felt tiers, widening downward
  for (t = 0; t < 5; t++) {
    var y = oy + TIER_Y[t] * scale, half = (118 + t * 40) * scale;
    fillPoly(ctx, [[226 * scale + ox - half, y], [226 * scale + ox - half + 14 * scale, y - 13 * scale], [226 * scale + ox + half - 14 * scale, y - 13 * scale], [226 * scale + ox + half, y]], t % 2 ? C_FILL : C_FILL2);
    line(ctx, 226 * scale + ox - half, y, 226 * scale + ox + half, y, 2, 'rgba(64,255,94,0.65)');
    line(ctx, 226 * scale + ox - half + 14 * scale, y - 13 * scale, 226 * scale + ox + half - 14 * scale, y - 13 * scale, 1.2, C_FAINT);
  }
  for (i = 0; i < 20; i++) {
    var p = seatPos(i);
    doll(ctx, ox + p.x * scale, oy + p.y * scale, 17 * scale, p.tier, p.slot, i === hotIdx, !!best[String(i)]);
  }
  return st;
}
function progressArc(ctx, x, y, r, frac) {
  ring(ctx, x, y, r, 1.4, C_FAINT);
  if (frac > 0) arc(ctx, x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac), 3.4, C_HI);
}
function stripPrefix(s) { return String(s || '').replace(/^[>\-]\s*/, '').replace(/^済み\s*/, ''); }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var d = page.data || {}, i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = hinadan(ctx, page, idx, 1, 0, 0);
    textC(ctx, NAMES[idx], 226, 26, 'bold 19px sans-serif', C_HI);
    var recs = (st && st.records) || [];
    text(ctx, '記録 ' + recs.length, 8, 24, '12px sans-serif', C_DIM);
    text(ctx, '五段', 414, 24, '12px sans-serif', C_DIM);
  } else if (kind === 't20') {
    // record seat: the whole dan, lit seats are games with a saved best;
    // this page's own count game runs as hishimochi pips along the bottom.
    var st20 = hinadan(ctx, page, 19, 0.80, 45, 2);
    var best = (st20 && st20.best) || {}, lit = 0;
    for (i = 0; i < 20; i++) if (best[String(i)]) lit++;
    textC(ctx, '雛壇の完成度 ' + lit + ' / 20', 226, 24, 'bold 16px sans-serif', C_HI);
    var cnt = page._count || 0;
    for (i = 0; i < 6; i++) hishimochi(ctx, 126 + i * 40, 208, 30, i < cnt ? C_HI : C_DIM, i < cnt ? C_HI : null);
    textC(ctx, page._done ? ('決まり ' + cnt) : (cnt + ' / 6'), 226, 224, '12px sans-serif', C_MD);
  } else {
    var n = parseInt(kind.slice(1), 10) - 1;
    var pos = seatPos(n);
    textC(ctx, NAMES[n], 226, 26, 'bold 18px sans-serif', C_HI);
    // enlarged doll of this seat on its own felt step, left
    fillPoly(ctx, [[18, 222], [34, 206], [178, 206], [194, 222]], C_FILL2);
    line(ctx, 18, 222, 194, 222, 2.2, 'rgba(64,255,94,0.65)');
    doll(ctx, 106, 208, 62, pos.tier, pos.slot, true, false);
    blossom(ctx, 36, 64, 8, C_DIM); blossom(ctx, 176, 52, 6, C_DIM);
    var frac = 0;
    if (n === 0 || n === 1 || n === 5 || n === 16) {
      var target = parseInt(String(d.r0 || '').replace(/[^0-9]/g, ''), 10) || 10;
      var count = page._count || 0; frac = count / target;
      textC(ctx, page._done ? ('決まり ' + count) : (count + ' / ' + target), 318, 62, 'bold 24px sans-serif', C_HI);
      for (i = 0; i < target; i++) {
        var gx = 238 + (i % 5) * 42, gy = 102 + Math.floor(i / 5) * 44, on = i < count;
        var col = on ? C_HI : C_DIM;
        if (n === 1) peach(ctx, gx, gy, 13, col, on ? 'rgba(125,255,158,0.25)' : null);
        else if (n === 5) sakuramochi(ctx, gx, gy, 14, col, on ? 'rgba(125,255,158,0.25)' : null);
        else if (n === 16) blossom(ctx, gx, gy, on ? 10 : 8, col);
        else doll(ctx, gx, gy + 16, 15, pos.tier, i % 5, on, false);
      }
    } else if (n === 2 || n === 6 || n === 8 || n === 14) {
      var step = page._step || 0; frac = page._done ? 1 : step / 5;
      for (i = 0; i < 5; i++) {
        var sx2 = 232 + i * 40, sy2 = 196 - i * 26;
        var on2 = i < step || page._done, cur = i === step && !page._done;
        fillPoly(ctx, [[sx2 - 20, sy2], [sx2 - 12, sy2 - 10], [sx2 + 24, sy2 - 10], [sx2 + 30, sy2]], cur ? C_FILL2 : C_FILL);
        line(ctx, sx2 - 20, sy2, sx2 + 30, sy2, 2, cur ? C_HI : (on2 ? C_MD : C_DIM));
        if (on2 || cur) doll(ctx, sx2 + 5, sy2 - 9, 13, Math.min(4, i), i, cur, on2 && !cur);
        textC(ctx, String(i + 1), sx2 + 5, sy2 + 16, '11px sans-serif', cur ? C_HI : C_DIM);
      }
      poly(ctx, [[212, 196], [252, 196], [252, 170], [292, 170], [292, 144], [332, 144], [332, 118], [372, 118], [372, 92], [412, 92]], 1.4, C_FAINT);
      var label = page._done ? 'おわり' : stripPrefix(d['r' + step]);
      textC(ctx, label, 322, 56, (textW(label, 16) > 220 ? 'bold 13px' : 'bold 16px') + ' sans-serif', C_HI);
    } else if (n === 4 || n === 7 || n === 12 || n === 17) {
      var round = Math.min(page._round || 0, 5), hits = page._hits || 0;
      frac = page._done ? 1 : round / 6;
      var zones = ['左', '中', '右'];
      var targetZone = stripPrefix(String(d.r2 || '').split('：')[1] || '');
      for (i = 0; i < 3; i++) {
        var zx = 250 + i * 72, isT = zones[i] === targetZone && !page._done, isZ = (page._zone || 1) === i;
        // potted peach tree for this zone, canopy of blossom rings
        poly(ctx, [[zx - 14, 190], [zx - 10, 172], [zx + 10, 172], [zx + 14, 190]], 1.8, isT ? C_HI : C_DIM, true);
        ctx.strokeStyle = isT ? C_HI : C_DIM; ctx.lineWidth = isT ? 3 : 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(zx, 172);
        ctx.quadraticCurveTo(zx + (i - 1) * 8, 140, zx + (i - 1) * 12, 118); ctx.stroke();
        line(ctx, zx + (i - 1) * 6, 142, zx - 20, 122, 1.8, isT ? C_HI : C_DIM);
        line(ctx, zx + (i - 1) * 6, 142, zx + 20, 122, 1.8, isT ? C_HI : C_DIM);
        blossom(ctx, zx + (i - 1) * 12, 104, 11, isT ? C_HI : C_MD);
        blossom(ctx, zx - 20, 118, 8, isT ? C_HI : C_DIM);
        blossom(ctx, zx + 20, 118, 8, isT ? C_HI : C_DIM);
        peach(ctx, zx + (i - 1) * 12, 132, 10, isT ? C_HI : C_MD, isT ? 'rgba(125,255,158,0.28)' : null);
        if (isT) ring(ctx, zx, 118, 34, 1.8, 'rgba(125,255,158,0.7)');
        textC(ctx, zones[i], zx, 222, (isZ ? 'bold 17px' : '14px') + ' sans-serif', isZ ? C_HI : C_DIM);
        if (isZ) poly(ctx, [[zx - 8, 206], [zx + 8, 206], [zx, 197]], 2, C_HI, true);
      }
      textC(ctx, page._done ? ('決まり ' + hits + ' / 6') : ('目標：' + targetZone + '　' + (round + 1) + ' / 6'), 322, 56, 'bold 17px sans-serif', C_HI);
      for (i = 0; i < 6; i++) disc(ctx, 262 + i * 24, 70, 4, i < hits ? C_HI : C_FAINT);
    } else {
      // quiz / colour / arithmetic: three hishimochi stands, chosen one raised
      var opt = page._opt || 0; frac = page._done ? 1 : 0.34;
      var q = String(d.r0 || '');
      textC(ctx, q, 322, 58, (textW(q, 15) > 230 ? 'bold 12px' : 'bold 15px') + ' sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var ox2 = 250 + i * 72, hot = i === opt, oy2 = hot ? 128 : 142;
        if (hot) ring(ctx, ox2, oy2 - 12, 34, 1.6, 'rgba(125,255,158,0.6)');
        hishimochi(ctx, ox2, oy2, 52, hot ? C_HI : C_DIM, hot ? C_HI : null);
        var optLabel = stripPrefix(d['r' + (i + 1)]);
        textC(ctx, optLabel, ox2, 196, (hot ? 'bold 15px' : '13px') + ' sans-serif', hot ? C_HI : C_MD);
      }
      if (page._done) textC(ctx, '決まり ' + (page._score || 0), 322, 222, 'bold 15px sans-serif', C_HI);
    }
    progressArc(ctx, 420, 34, 13, frac);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
