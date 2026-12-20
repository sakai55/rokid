import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: ignored, never ledgered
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

// Gyeongbokgung: Gwanghwamun's two-tier tiled roof under the Bugaksan
// ridge. The six visit places are light points along the eave ends; the
// chosen eave brightens. The check page zooms into one eave and the five
// check items are five roof tiles that fill as they are confirmed; the
// record page hangs one lantern per completed visit under the eave.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var PLACES = ['광화문', '근정전', '경회루', '향원정', '고궁박물관', '민속박물관'];
var CHECKS = ['입장', '순서', '설명', '사진', '소감'];
function ridge(ctx) {
  // Bugaksan ridge lines behind the roof, pine dots on the slope
  poly(ctx, [[0, 96], [70, 44], [138, 78], [212, 30], [292, 70], [368, 38], [452, 84]], 2, 'rgba(64,255,94,0.5)');
  poly(ctx, [[0, 122], [92, 76], [176, 106], [258, 62], [344, 100], [452, 116]], 1.5, 'rgba(64,255,94,0.32)');
  var pines = [[58, 62], [120, 84], [196, 52], [262, 76], [330, 66], [398, 58], [428, 88], [24, 96]];
  for (var i = 0; i < pines.length; i++) {
    var x = pines[i][0], y = pines[i][1];
    line(ctx, x, y + 8, x, y, 1.6, 'rgba(64,255,94,0.55)');
    poly(ctx, [[x - 7, y + 2], [x, y - 8], [x + 7, y + 2]], 1.4, 'rgba(64,255,94,0.55)', false);
  }
  disc(ctx, 404, 30, 11, 'rgba(125,255,158,0.25)');
  ring(ctx, 404, 30, 11, 1.6, 'rgba(125,255,158,0.6)');
}
// one curved tiled roof tier: cx centre, y eave line, half-width hw,
// rise to ridge; upturned eave corners and tile ribs
function roofTier(ctx, cx, y, hw, rise, color, wdt) {
  ctx.strokeStyle = color; ctx.lineWidth = wdt; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - hw, y - rise * 0.42);
  ctx.quadraticCurveTo(cx - hw * 0.55, y - rise * 0.1, cx - hw * 0.34, y - rise * 0.62);
  ctx.lineTo(cx + hw * 0.34, y - rise * 0.62);
  ctx.quadraticCurveTo(cx + hw * 0.55, y - rise * 0.1, cx + hw, y - rise * 0.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - hw, y - rise * 0.42);
  ctx.quadraticCurveTo(cx, y + rise * 0.34, cx + hw, y - rise * 0.42);
  ctx.stroke();
  // ridge beam and end ornaments
  line(ctx, cx - hw * 0.34, y - rise * 0.68, cx + hw * 0.34, y - rise * 0.68, wdt, color);
  disc(ctx, cx - hw * 0.38, y - rise * 0.72, 3.4, color);
  disc(ctx, cx + hw * 0.38, y - rise * 0.72, 3.4, color);
  // tile ribs fanning from ridge to eave
  for (var i = -4; i <= 4; i++) {
    var tx = cx + i * hw * 0.19;
    ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + i * hw * 0.075, y - rise * 0.6);
    ctx.quadraticCurveTo(tx, y - rise * 0.12, tx + i * 2.2, y - rise * 0.06 - Math.abs(i) * rise * 0.045);
    ctx.stroke();
  }
}
function gate(ctx, cx, baseY, s, hotIdx, litCount) {
  var i;
  // stone base with three arches
  poly(ctx, [[cx - 150 * s, baseY], [cx - 150 * s, baseY - 44 * s], [cx + 150 * s, baseY - 44 * s], [cx + 150 * s, baseY]], 2.2, C_MD, true);
  fillPoly(ctx, [[cx - 150 * s, baseY], [cx - 150 * s, baseY - 44 * s], [cx + 150 * s, baseY - 44 * s], [cx + 150 * s, baseY]], C_FILL);
  for (i = -1; i <= 1; i++) {
    var ax = cx + i * 86 * s;
    arc(ctx, ax, baseY - 16 * s, 24 * s, Math.PI, Math.PI * 2, 2, 'rgba(125,255,158,0.75)');
    line(ctx, ax - 24 * s, baseY - 16 * s, ax - 24 * s, baseY, 2, 'rgba(125,255,158,0.75)');
    line(ctx, ax + 24 * s, baseY - 16 * s, ax + 24 * s, baseY, 2, 'rgba(125,255,158,0.75)');
  }
  // pillars and bracket row between the tiers
  for (i = 0; i < 7; i++) {
    var px = cx - 126 * s + i * 42 * s;
    line(ctx, px, baseY - 44 * s, px, baseY - 84 * s, 3, 'rgba(64,255,94,0.7)');
  }
  line(ctx, cx - 140 * s, baseY - 84 * s, cx + 140 * s, baseY - 84 * s, 2.4, C_MD);
  for (i = 0; i < 9; i++) {
    var bx = cx - 128 * s + i * 32 * s;
    poly(ctx, [[bx - 7 * s, baseY - 84 * s], [bx + 7 * s, baseY - 84 * s], [bx, baseY - 96 * s]], 1.5, 'rgba(64,255,94,0.6)', true);
  }
  // plaque
  rr(ctx, cx - 30 * s, baseY - 80 * s, 60 * s, 20 * s, 3);
  ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6; ctx.stroke();
  textC(ctx, '광화문', cx, baseY - 65 * s, 'bold ' + Math.round(13 * s) + 'px sans-serif', C_HI);
  roofTier(ctx, cx, baseY - 88 * s, 172 * s, 44 * s, C_MD, 2.6);
  // upper storey: short pillars, then the top roof
  for (i = 0; i < 5; i++) {
    var ux = cx - 84 * s + i * 42 * s;
    line(ctx, ux, baseY - 118 * s, ux, baseY - 140 * s, 2.6, 'rgba(64,255,94,0.7)');
  }
  line(ctx, cx - 96 * s, baseY - 140 * s, cx + 96 * s, baseY - 140 * s, 2.2, C_MD);
  roofTier(ctx, cx, baseY - 142 * s, 128 * s, 40 * s, C_HI, 2.8);
  // six eave-end light points along the lower eave
  for (i = 0; i < 6; i++) {
    var ex = cx - 150 * s + i * 60 * s, ey = baseY - 104 * s + Math.abs(i - 2.5) * 3.2 * s;
    var hot = i === hotIdx, lit = i < litCount;
    if (hot) { disc(ctx, ex, ey, 15 * s, 'rgba(125,255,158,0.18)'); ring(ctx, ex, ey, 11 * s, 1.6, C_HI); }
    disc(ctx, ex, ey, hot ? 6 : 4, hot ? C_HI : (lit ? C_MD : 'rgba(64,255,94,0.45)'));
  }
}
function placeNames(ctx, hotIdx) {
  for (var i = 0; i < 6; i++) {
    var x = 76 + i * 60, hot = i === hotIdx;
    textC(ctx, PLACES[i], x, 222, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    var recs = (st && st.records) ? st.records.length : 0;
    ridge(ctx);
    gate(ctx, 226, 206, 1, idx, Math.min(recs, 6));
    placeNames(ctx, idx);
    text(ctx, '기록 ' + recs + '건', 14, 26, '13px sans-serif', C_MD);
    textC(ctx, PLACES[idx], 226, 26, 'bold 19px sans-serif', C_HI);
  } else if (kind === 'check') {
    var sel = (typeof page._sel === 'number') ? page._sel : 0;
    var marks = page._marks || [];
    var cur = page._idx || 0, done = 0;
    for (i = 0; i < marks.length; i++) if (marks[i]) done++;
    ridge(ctx);
    // zoomed eave: one big roof tier across the top, pillar and plaque below
    roofTier(ctx, 226, 96, 216, 62, C_HI, 3.2);
    for (i = 0; i < 5; i++) {
      var px = 66 + i * 80;
      line(ctx, px, 104, px, 150, 4, 'rgba(64,255,94,0.7)');
      poly(ctx, [[px - 12, 104], [px + 12, 104], [px, 88]], 1.8, 'rgba(64,255,94,0.65)', true);
    }
    line(ctx, 40, 150, 412, 150, 2.4, C_MD);
    rr(ctx, 146, 112, 160, 32, 4);
    ctx.fillStyle = C_FILL2; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    textC(ctx, PLACES[sel], 226, 135, 'bold 19px sans-serif', C_HI);
    text(ctx, done + ' / 5', 392, 34, 'bold 16px sans-serif', C_HI);
    // five roof tiles: confirmed ones fill, current one rings
    for (i = 0; i < 5; i++) {
      var tx = 76 + i * 76, ty = 196, hot = i === cur, on = !!marks[i];
      var tile = [[tx - 30, ty], [tx - 18, ty - 24], [tx + 18, ty - 24], [tx + 30, ty]];
      if (on) fillPoly(ctx, tile, 'rgba(125,255,158,0.4)');
      poly(ctx, tile, hot ? 2.8 : 1.8, hot ? C_HI : C_DIM, true);
      arc(ctx, tx, ty - 6, 12, Math.PI, Math.PI * 2, 1.6, on ? C_HI : C_DIM);
      if (on) disc(ctx, tx, ty - 12, 4, C_HI);
      if (hot) ring(ctx, tx, ty - 12, 24, 1.4, 'rgba(125,255,158,0.55)');
      textC(ctx, CHECKS[i], tx, ty + 20, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
    }
  } else {
    var records = recordsOf(page);
    ridge(ctx);
    gate(ctx, 226, 184, 0.85, -1, Math.min(records.length, 6));
    textC(ctx, '완료 기록 ' + records.length + '건', 226, 26, 'bold 17px sans-serif', C_HI);
    if (!records.length) {
      textC(ctx, '아직 기록이 없습니다', 226, 222, '13px sans-serif', C_DIM);
    } else {
      // one lantern per recent record, hung under the eave
      var last = records.slice(-6);
      for (i = 0; i < last.length; i++) {
        var lx = 66 + i * 64, ly = 200;
        line(ctx, lx, 184, lx, ly - 10, 1.4, 'rgba(64,255,94,0.6)');
        ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(lx, ly, 13, 10, 0, 0, Math.PI * 2); ctx.stroke();
        disc(ctx, lx, ly, 4, C_HI);
        textC(ctx, String(last[i].item || '').replace(' 보기', ''), lx, ly + 24, '10px sans-serif', C_DIM);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
