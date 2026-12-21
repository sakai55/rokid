import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup pairing ledger: GlobalHook host prefix is ignored outright (never booked,
// never executes); keydown records and executes, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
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


// Madang yard: twenty folk games lie scattered as their own tools on a wide
// dirt yard under a tiled roof line; the chosen tool rises large with a light
// column. Sub-pages enlarge that game's tool and draw its progress (counted
// stones, five steps, three choices, head-direction zones). t20 shows the
// whole yard lit by best records. Mechanism/content/keys/codes unchanged.
var NAMES = ['공기세기','구슬세기','연날리기순서','민속퀴즈','팽이방향맞히기','연세기','강강술래순서','술래방향맞히기','널뛰기순서','연색맞히기','공기색맞히기','팽이색맞히기','그네방향맞히기','공기계산','씨름순서','구슬계산','비석세기','연방향맞히기','연계산','민속놀이기록'];
var KIND = ['stone','marble','kite','quiz','top','kite','circle','seeker','board','kite','stone','top','swing','stone','ssireum','marble','biseok','kite','kite','scroll'];
var TARGET = { t01: 10, t02: 12, t06: 8, t17: 15, t20: 6 };
function yard(ctx) {
  var i;
  // tiled roof line across the top, ridge tiles as scallops
  poly(ctx, [[0, 44], [70, 22], [226, 12], [382, 22], [452, 44]], 2.4, 'rgba(64,255,94,0.6)');
  for (i = 0; i < 15; i++) arc(ctx, 18 + i * 30, 40 - Math.abs(i - 7) * -1.4, 13, Math.PI, Math.PI * 2, 1.2, C_FAINT);
  line(ctx, 34, 44, 34, 74, 2.4, 'rgba(64,255,94,0.5)');
  line(ctx, 418, 44, 418, 74, 2.4, 'rgba(64,255,94,0.5)');
  // dirt yard in perspective, swept arcs and scattered pebbles
  fillPoly(ctx, [[0, 226], [26, 78], [426, 78], [452, 226]], C_FILL);
  poly(ctx, [[26, 78], [426, 78], [452, 226], [0, 226]], 1.6, 'rgba(64,255,94,0.4)', true);
  for (i = 0; i < 4; i++) arc(ctx, 226, 250, 70 + i * 46, Math.PI * 1.15, Math.PI * 1.85, 1.1, C_FAINT);
  for (i = 0; i < 26; i++) disc(ctx, 24 + (i * 67) % 404, 92 + (i * 37) % 122, 1.6, 'rgba(64,255,94,0.35)');
}
function tool(ctx, idx, x, y, s, c) {
  var k = KIND[idx], i;
  if (k === 'stone') { // gonggi: five small stones, one tossed up
    for (i = 0; i < 4; i++) fillPoly(ctx, [[x - s + i * s * 0.62, y], [x - s * 0.78 + i * s * 0.62, y - s * 0.55], [x - s * 0.45 + i * s * 0.62, y]], c);
    ring(ctx, x + s * 0.2, y - s * 1.5, s * 0.34, 1.8, c);
    arc(ctx, x + s * 0.2, y - s * 0.4, s * 1.05, Math.PI * 1.1, Math.PI * 1.9, 1.1, C_FAINT);
  } else if (k === 'marble') {
    for (i = 0; i < 5; i++) { ring(ctx, x - s + (i % 3) * s * 0.9, y - Math.floor(i / 3) * s * 0.8, s * 0.4, 1.8, c); disc(ctx, x - s - s * 0.14 + (i % 3) * s * 0.9, y - s * 0.14 - Math.floor(i / 3) * s * 0.8, s * 0.12, c); }
  } else if (k === 'kite') { // bangpae kite: rectangle, centre hole, tail bows
    poly(ctx, [[x - s * 0.8, y - s * 1.5], [x + s * 0.8, y - s * 1.5], [x + s * 0.8, y - s * 0.1], [x - s * 0.8, y - s * 0.1]], 2, c, true);
    ring(ctx, x, y - s * 0.8, s * 0.34, 1.8, c);
    line(ctx, x - s * 0.8, y - s * 1.5, x + s * 0.8, y - s * 0.1, 1, C_FAINT);
    line(ctx, x + s * 0.8, y - s * 1.5, x - s * 0.8, y - s * 0.1, 1, C_FAINT);
    for (i = 0; i < 3; i++) poly(ctx, [[x - s * 0.3, y + i * s * 0.42], [x + s * 0.3, y + i * s * 0.42], [x, y + s * 0.3 + i * s * 0.42]], 1.4, c, true);
  } else if (k === 'top') { // paengi top with whip string curling
    poly(ctx, [[x - s, y - s * 1.1], [x + s, y - s * 1.1], [x, y + s * 0.35]], 2.2, c, true); line(ctx, x - s * 0.62, y - s * 0.55, x + s * 0.62, y - s * 0.55, 1.6, C_DIM); line(ctx, x - s * 0.3, y - s * 0.08, x + s * 0.3, y - s * 0.08, 1.4, C_DIM);
    arc(ctx, x, y - s * 1.1, s, Math.PI, Math.PI * 2, 2, c);
    line(ctx, x, y - s * 1.1, x, y - s * 1.7, 2.2, c);
    arc(ctx, x + s * 0.7, y - s * 0.5, s * 0.85, Math.PI * 0.9, Math.PI * 2.1, 1.4, C_DIM);
    arc(ctx, x, y + s * 0.5, s * 0.9, Math.PI * 0.15, Math.PI * 0.85, 1.2, C_FAINT);
  } else if (k === 'circle') { // ganggangsullae ring of dancers
    ring(ctx, x, y - s * 0.6, s * 1.05, 1.4, C_DIM);
    for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; person(ctx, x + Math.cos(a) * s * 1.05, y - s * 0.6 + Math.sin(a) * s * 0.62 + s * 0.55, s * 0.42, c); }
  } else if (k === 'seeker') {
    person(ctx, x - s * 0.5, y + s * 0.4, s * 0.95, c);
    line(ctx, x - s * 0.95, y - s * 1.05, x - s * 0.05, y - s * 1.05, 3, c); // blindfold band
    person(ctx, x + s * 0.95, y + s * 0.4, s * 0.8, C_DIM);
    arc(ctx, x + s * 0.2, y - s * 0.8, s * 0.7, Math.PI * 1.2, Math.PI * 1.8, 1.2, C_FAINT);
  } else if (k === 'board') { // neolttwigi seesaw board on a straw roll
    line(ctx, x - s * 1.5, y - s * 0.9, x + s * 1.5, y + s * 0.15, 3.4, c);
    ring(ctx, x, y + s * 0.35, s * 0.42, 2, c);
    person(ctx, x - s * 1.25, y - s * 1.05, s * 0.8, c);
    person(ctx, x + s * 1.25, y + s * 0.05, s * 0.8, C_DIM);
  } else if (k === 'swing') {
    line(ctx, x - s * 1.3, y + s * 0.5, x, y - s * 1.9, 2.2, c);
    line(ctx, x + s * 1.3, y + s * 0.5, x, y - s * 1.9, 2.2, c);
    line(ctx, x - s * 0.55, y - s * 0.25, x - s * 0.3, y - s * 1.55, 1.6, C_DIM);
    line(ctx, x + s * 0.55, y - s * 0.25, x + s * 0.3, y - s * 1.55, 1.6, C_DIM);
    line(ctx, x - s * 0.65, y - s * 0.2, x + s * 0.65, y - s * 0.2, 3, c);
    person(ctx, x, y - s * 0.2, s * 0.85, c);
  } else if (k === 'ssireum') { // sand ring, two wrestlers locked
    arc(ctx, x, y + s * 0.45, s * 1.45, Math.PI * 0.05, Math.PI * 0.95, 2, c);
    person(ctx, x - s * 0.55, y + s * 0.35, s * 0.95, c);
    person(ctx, x + s * 0.55, y + s * 0.35, s * 0.95, C_DIM);
    line(ctx, x - s * 0.55, y - s * 0.45, x + s * 0.55, y - s * 0.45, 2.6, c); // satba grip
  } else if (k === 'biseok') { // standing stones in a row, one flying
    for (i = 0; i < 3; i++) fillPoly(ctx, [[x - s + i * s * 0.85, y + s * 0.4], [x - s * 0.72 + i * s * 0.85, y - s * 0.75], [x - s * 0.42 + i * s * 0.85, y + s * 0.4]], i === 1 ? C_DIM : c);
    ring(ctx, x + s * 1.15, y - s * 1.25, s * 0.3, 1.8, c);
    arc(ctx, x + s * 0.4, y - s * 0.5, s * 0.95, Math.PI * 1.15, Math.PI * 1.75, 1.1, C_FAINT);
  } else if (k === 'quiz') {
    ring(ctx, x, y - s * 0.7, s * 0.95, 2, c);
    textC(ctx, '?', x, y - s * 0.28, 'bold ' + Math.round(s * 1.5) + 'px sans-serif', c);
    poly(ctx, [[x - s * 0.5, y + s * 0.25], [x - s * 0.85, y + s * 0.75], [x - s * 0.05, y + s * 0.3]], 1.6, c);
  } else { // scroll: record scroll with yut sticks beside
    rr(ctx, x - s * 0.75, y - s * 1.5, s * 1.5, s * 1.9, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    for (i = 0; i < 3; i++) line(ctx, x - s * 0.45, y - s * 1.05 + i * s * 0.5, x + s * 0.45, y - s * 1.05 + i * s * 0.5, 1.6, C_DIM);
    for (i = 0; i < 4; i++) line(ctx, x + s * 1.05, y - s * 1.3 + i * s * 0.42, x + s * 1.75, y - s * 1.05 + i * s * 0.42, 3, c);
  }
}
function gridPos(i) { return [52 + (i % 5) * 87, 98 + Math.floor(i / 5) * 37]; }
function pips(ctx, n, total, cx, y, c) {
  for (var i = 0; i < total; i++) {
    var x = cx + (i - (total - 1) / 2) * 22;
    if (i < n) disc(ctx, x, y, 6, c); else ring(ctx, x, y, 6, 1.6, C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [], best = (st && st.best) || {};
  yard(ctx);
  if (kind === 'index') {
    var sel = page._idx || 0;
    for (i = 0; i < 20; i++) {
      var p = gridPos(i), hot = i === sel;
      if (!hot) tool(ctx, i, p[0], p[1], 11, best[String(i)] ? C_MD : C_DIM);
    }
    var sp = gridPos(sel);
    fillPoly(ctx, [[sp[0] - 26, 226], [sp[0] - 8, sp[1] - 34], [sp[0] + 8, sp[1] - 34], [sp[0] + 26, 226]], 'rgba(125,255,158,0.10)');
    ring(ctx, sp[0], sp[1] - 8, 30, 1.6, 'rgba(125,255,158,0.6)');
    tool(ctx, sel, sp[0], sp[1] + 4, 17, C_HI);
    textC(ctx, NAMES[sel], 226, 34, 'bold 19px sans-serif', C_HI);
    textC(ctx, '기록 ' + recs.length + '건', 226, 54, '12px sans-serif', C_MD);
  } else if (kind === 't20') {
    var lit = 0;
    for (i = 0; i < 20; i++) {
      var q = gridPos(i), has = !!best[String(i)];
      if (has) lit++;
      tool(ctx, i, q[0], q[1], 11, has ? C_HI : C_DIM);
      if (has) ring(ctx, q[0], q[1] - 6, 17, 1.3, 'rgba(125,255,158,0.5)');
    }
    textC(ctx, '민속놀이기록', 226, 34, 'bold 18px sans-serif', C_HI);
    textC(ctx, '마당 완성 ' + lit + ' / 20 · 기록 ' + recs.length + '건 · 세기 ' + (page._count || 0) + ' / 6', 226, 56, '13px sans-serif', C_MD);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    textC(ctx, NAMES[gi], 226, 34, 'bold 18px sans-serif', C_HI);
    ring(ctx, 128, 128, 66, 1.4, 'rgba(125,255,158,0.35)');
    tool(ctx, gi, 128, 152, 34, page._done ? C_MD : C_HI);
    var big = (page.data && page.data.big) || '';
    if (TARGET[kind]) { // counting game: counted pieces fill a row of bowls
      var t = TARGET[kind], n = page._count || 0;
      textC(ctx, n + ' / ' + t, 330, 92, 'bold 30px sans-serif', C_HI);
      for (i = 0; i < t; i++) {
        var bx = 252 + (i % 5) * 38, by = 126 + Math.floor(i / 5) * 40;
        arc(ctx, bx, by, 15, Math.PI * 0.08, Math.PI * 0.92, 2, C_DIM);
        if (i < n) { disc(ctx, bx, by - 4, 7, C_HI); disc(ctx, bx - 2, by - 6, 2, '#000000'); }
      }
      if (page._done) textC(ctx, '마쳤습니다', 330, 216, 'bold 15px sans-serif', C_HI);
    } else if (page._step !== undefined && page._step !== null) { // five steps as footprints up the yard
      var step = page._step || 0;
      for (i = 0; i < 5; i++) {
        var fx = 246 + i * 42, fy = 196 - i * 26, on = i < step || page._done, cur = i === step && !page._done;
        ctx.beginPath(); ctx.arc(fx, fy, cur ? 13 : 10, 0, Math.PI * 2);
        ctx.fillStyle = on ? C_MD : C_FILL2; ctx.fill();
        ctx.strokeStyle = cur ? C_HI : C_DIM; ctx.lineWidth = cur ? 2.4 : 1.4; ctx.stroke();
        textC(ctx, String(i + 1), fx, fy + 5, 'bold 13px sans-serif', on ? '#000000' : C_MD);
        if (i < 4) line(ctx, fx + 12, fy - 6, fx + 32, fy - 20, 1.4, C_FAINT);
      }
      textC(ctx, page._done ? '끝' : big, 330, 66, 'bold 15px sans-serif', C_HI);
    } else if (page._opt !== undefined && page._opt !== null) { // quiz: three choice objects
      textC(ctx, (page.data && page.data.r0) || '', 330, 64, '13px sans-serif', C_MD);
      var opts = [(page.data && page.data.r1) || '', (page.data && page.data.r2) || '', (page.data && page.data.r3) || ''];
      for (i = 0; i < 3; i++) {
        var ox = 262 + i * 68, hot2 = i === (page._opt || 0);
        if (hot2) ring(ctx, ox, 128, 30, 2, C_HI);
        tool(ctx, [0, 2, 4][i], ox, 142, hot2 ? 17 : 12, hot2 ? C_HI : C_DIM);
        var ot = opts[i].replace(/^[>-] /, '');
        if (textW(ot, 10) > 66) { var cut = Math.ceil(ot.length / 2); textC(ctx, ot.slice(0, cut), ox, 182, '10px sans-serif', hot2 ? C_HI : C_DIM); textC(ctx, ot.slice(cut), ox, 196, '10px sans-serif', hot2 ? C_HI : C_DIM); }
        else textC(ctx, ot, ox, 188, (hot2 ? 'bold 11px' : '10px') + ' sans-serif', hot2 ? C_HI : C_DIM);
      }
      if (page._done) textC(ctx, '점수 ' + (page._score || 0), 330, 214, 'bold 16px sans-serif', C_HI);
    } else { // head-direction game: three zones, tool leans to current zone
      var zone = (page._zone === undefined || page._zone === null) ? 1 : page._zone;
      var zones = ['왼쪽', '가운데', '오른쪽'];
      for (i = 0; i < 3; i++) {
        var zx = 262 + i * 68, on2 = i === zone;
        poly(ctx, [[zx - 30, 196], [zx, 112], [zx + 30, 196]], 1.4, on2 ? C_HI : C_FAINT); line(ctx, zx, 112, zx, 88, 2, on2 ? C_HI : C_DIM); poly(ctx, [[zx, 88], [zx + 18, 94], [zx, 100]], 1.8, on2 ? C_HI : C_DIM, true);
        textC(ctx, zones[i], zx, 212, (on2 ? 'bold 13px' : '12px') + ' sans-serif', on2 ? C_HI : C_DIM);
        if (on2) disc(ctx, zx, 132, 6, C_HI);
      }
      textC(ctx, '목표 ' + big, 330, 64, 'bold 17px sans-serif', C_HI);
      pips(ctx, page._hits || 0, 6, 330, 176, C_MD);
      textC(ctx, '제 ' + Math.min((page._round || 0) + 1, 6) + ' / 6', 128, 216, '13px sans-serif', C_MD);
    }
    var b = best[String(gi)];
    if (b) text(ctx, '최고 ' + b, 10, 216, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
