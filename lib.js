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

// Haka formation from above: performers stand in a semicircle, the eight
// elements land on four symbol places -- foot stamp, tongue, wide eyes,
// chest slap -- two elements to a place (v1.1.0). Mechanism, content,
// storage key, error codes unchanged from v1.0.0.
var SHORT = ['Pukana', 'Whetero', 'Wiri', 'Waewae', 'Kaea', 'Reo', 'Peruperu', 'Tutu'];
var SEQ = [3, 6, 1, 7, 0, 4, 2, 5, 3, 6];
var CX = 226, CY = 188;
function symbolSpot(i) {
  // four symbol places along the arc, two elements share each place offset
  var place = [2, 1, 3, 0, 2, 1, 3, 0][i];
  var a = Math.PI + place * Math.PI / 3 + (i >= 4 ? 0.16 : -0.16);
  return [CX + Math.cos(a) * 148, CY + Math.sin(a) * 120, place];
}
function formation(ctx) {
  var i;
  // semicircle of performers: head disc + shoulder arc, facing centre
  for (i = 0; i < 13; i++) {
    var a = Math.PI + i * Math.PI / 12;
    var x = CX + Math.cos(a) * 172, y = CY + Math.sin(a) * 142;
    disc(ctx, x, y, 6, 'rgba(64,255,94,0.55)');
    arc(ctx, x, y + 8, 11, Math.PI * 1.08, Math.PI * 1.92, 2.2, 'rgba(64,255,94,0.5)');
  }
  arc(ctx, CX, CY, 148, Math.PI, Math.PI * 2, 1.4, C_FAINT);
  // leader at the centre of the arc opening
  person(ctx, CX, CY + 6, 15, C_MD);
  // ground lines
  line(ctx, 30, 216, 422, 216, 2, 'rgba(64,255,94,0.4)');
}
function symbol(ctx, place, x, y, hot, tgt) {
  var c = hot ? C_HI : (tgt ? C_MD : C_DIM);
  var w = hot ? 3 : 2.2;
  if (tgt && !hot) ring(ctx, x, y, 24, 2, 'rgba(125,255,158,0.7)');
  if (hot) ring(ctx, x, y, 24, 1.6, 'rgba(125,255,158,0.55)');
  if (place === 0) {
    // foot stamp: footprint with toe marks
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3);
    ctx.beginPath(); ctx.ellipse(0, 2, 8, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill();
    for (var k = -2; k <= 2; k++) disc(ctx, k * 5, -14 + Math.abs(k) * 2, 2.6, c);
    ctx.restore();
  } else if (place === 1) {
    // tongue out: face oval, eyes, tongue down
    ctx.beginPath(); ctx.ellipse(x, y - 2, 13, 16, 0, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    disc(ctx, x - 5, y - 7, 2.4, c); disc(ctx, x + 5, y - 7, 2.4, c);
    poly(ctx, [[x - 4, y + 4], [x + 4, y + 4], [x + 3, y + 18], [x - 3, y + 18]], w, c, true);
  } else if (place === 2) {
    // wide eyes: two big eye rings with brows
    ring(ctx, x - 10, y, 8, w, c); ring(ctx, x + 10, y, 8, w, c);
    disc(ctx, x - 10, y, 3, c); disc(ctx, x + 10, y, 3, c);
    line(ctx, x - 18, y - 13, x - 3, y - 10, w, c);
    line(ctx, x + 18, y - 13, x + 3, y - 10, w, c);
  } else {
    // chest slap: torso with hand starburst
    poly(ctx, [[x - 14, y - 14], [x + 14, y - 14], [x + 10, y + 16], [x - 10, y + 16]], w, c, true);
    disc(ctx, x, y + 1, 5, c);
    for (var k2 = 0; k2 < 6; k2++) {
      var a = k2 * Math.PI / 3;
      line(ctx, x + Math.cos(a) * 8, y + 1 + Math.sin(a) * 8, x + Math.cos(a) * 14, y + 1 + Math.sin(a) * 14, 1.8, c);
    }
  }
}
function elements(ctx, sel, target) {
  var drawn = {};
  for (var i = 0; i < 8; i++) {
    var p = symbolSpot(i);
    var key = p[2];
    if (!drawn[key] || i === sel || i === target) {
      symbol(ctx, p[2], p[0], p[1], i === sel, i === target);
      drawn[key] = true;
    }
    var hot = i === sel, tgt = i === target;
    var lx = Math.max(36, Math.min(416, p[0]));
    var ly = p[1] - 34;
    if (p[1] > 150) ly = p[1] - 36;
    textC(ctx, SHORT[i], lx, ly, (hot || tgt ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : (tgt ? C_MD : C_DIM));
    if (hot) disc(ctx, p[0], p[1] + 30, 4, C_HI);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    formation(ctx);
    elements(ctx, page._idx || 0, -1);
    textC(ctx, SHORT[page._idx || 0], CX, 24, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'play') {
    formation(ctx);
    var round = Math.min(page._round || 0, 9);
    var target = SEQ[round], sel = page._sel || 0;
    elements(ctx, sel, page._done ? -1 : target);
    for (i = 0; i < 10; i++) {
      var x = 116 + i * 24;
      if (i < (page._round || 0)) disc(ctx, x, 232 - 14, 6, C_MD);
      else ring(ctx, x, 232 - 14, 6, 1.6, i === round && !page._done ? C_HI : C_DIM);
    }
    textC(ctx, page._done ? ('Settled ' + (page._hits || 0) + ' / 10') : ('Target ' + SHORT[target]), CX, 24, 'bold 15px sans-serif', C_HI);
    text(ctx, 'Hits ' + (page._hits || 0), 8, 24, '12px sans-serif', C_MD);
    text(ctx, 'Miss ' + (page._miss || 0), 8, 44, '12px sans-serif', C_DIM);
  } else {
    formation(ctx);
    elements(ctx, -1, -1);
    var recs = recordsOf(page);
    textC(ctx, recs.length + ' games done', CX, 24, 'bold 15px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No finished game yet', CX, 128, '12px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var a = Math.PI + i * Math.PI / 7;
      disc(ctx, CX + Math.cos(a) * 104, CY + Math.sin(a) * 92, 6, C_HI);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
