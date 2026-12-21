import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix, explicitly ignored and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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

// KR26: the Han river bends across the scene, bridge arches cross it, and
// the bike path winds along the near bank past eight fork signposts and
// rest pavilions; a beam reaches the chosen fork. Mechanism, content,
// storage key and error codes unchanged from v1.0.0.
var PLACES = ['뚝섬 갈래길', '잠실대교 갈래길', '반포대교 쉼터', '동작대교 갈래길', '여의도 쉼터', '양화대교 갈래길', '난지 쉼터', '망원 쉼터'];
var SHORT = ['뚝섬', '잠실대교', '반포대교', '동작대교', '여의도', '양화대교', '난지', '망원'];
var CARD = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
var ZONES = ['왼쪽 갈래길', '직진', '오른쪽 갈래길'];
// signpost feet along the winding path (x, y on the path)
var POSTS = [[36, 196], [92, 178], [148, 188], [204, 168], [260, 178], [316, 158], [372, 166], [424, 146]];
function river(ctx) {
  // the river band sweeping in an S across the upper scene
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.bezierCurveTo(120, 26, 220, 78, 330, 48);
  ctx.bezierCurveTo(390, 32, 430, 44, 452, 36);
  ctx.lineTo(452, 96);
  ctx.bezierCurveTo(360, 116, 240, 84, 130, 112);
  ctx.bezierCurveTo(70, 126, 30, 118, 0, 124);
  ctx.closePath();
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  wave(ctx, 66, 16, 300, 'rgba(64,255,94,0.35)', 1.5, 4);
  wave(ctx, 88, 120, 440, 'rgba(64,255,94,0.28)', 1.5, 4);
  wave(ctx, 104, 8, 200, 'rgba(64,255,94,0.22)', 1.4, 3);
  text(ctx, '한강', 14, 50, 'bold 13px sans-serif', C_DIM);
  // far-bank skyline silhouettes
  var i;
  for (i = 0; i < 7; i++) {
    var bx = 250 + i * 28, bh = 14 + (i * 37) % 22;
    poly(ctx, [[bx, 40], [bx, 40 - bh], [bx + 16, 40 - bh], [bx + 16, 40]], 1.2, 'rgba(64,255,94,0.35)');
  }
}
function bridge(ctx, x, name) {
  // deck crossing the river with two arches and lamp posts
  line(ctx, x - 34, 30, x + 34, 30, 3, 'rgba(64,255,94,0.7)');
  arc(ctx, x - 17, 62, 17, Math.PI, Math.PI * 2, 2, 'rgba(64,255,94,0.6)');
  arc(ctx, x + 17, 62, 17, Math.PI, Math.PI * 2, 2, 'rgba(64,255,94,0.6)');
  line(ctx, x - 34, 62, x - 34, 96, 2.2, 'rgba(64,255,94,0.55)');
  line(ctx, x, 62, x, 100, 2.2, 'rgba(64,255,94,0.55)');
  line(ctx, x + 34, 62, x + 34, 92, 2.2, 'rgba(64,255,94,0.55)');
  var i;
  for (i = -1; i <= 1; i++) { line(ctx, x + i * 26, 30, x + i * 26, 18, 1.6, C_DIM); disc(ctx, x + i * 26, 16, 2.4, 'rgba(125,255,158,0.8)'); }
  if (name) textC(ctx, name, x, 116, '10px sans-serif', C_DIM);
}
function path(ctx) {
  // bike path winding along the near bank through every signpost foot
  ctx.strokeStyle = 'rgba(64,255,94,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, 206);
  var i;
  for (i = 0; i < POSTS.length; i++) ctx.lineTo(POSTS[i][0], POSTS[i][1] + 8);
  ctx.lineTo(450, 138); ctx.stroke();
  ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.4;
  ctx.setLineDash ? ctx.setLineDash([7, 7]) : null;
  ctx.beginPath(); ctx.moveTo(4, 206);
  for (i = 0; i < POSTS.length; i++) ctx.lineTo(POSTS[i][0], POSTS[i][1] + 8);
  ctx.lineTo(450, 138); ctx.stroke();
  if (ctx.setLineDash) ctx.setLineDash([]);
  // grass tufts on the bank
  for (i = 0; i < 10; i++) {
    var gx = 18 + i * 46, gy = 216 - (i % 3) * 5;
    poly(ctx, [[gx, gy], [gx - 3, gy - 9]], 1.3, 'rgba(64,255,94,0.45)');
    poly(ctx, [[gx + 4, gy], [gx + 6, gy - 10]], 1.3, 'rgba(64,255,94,0.45)');
  }
}
function signpost(ctx, x, y, hot, registered) {
  var c = hot ? C_HI : C_MD;
  line(ctx, x, y + 8, x, y - 26, hot ? 3 : 2.2, c);
  // two arrow boards pointing opposite ways along the path
  fillPoly(ctx, [[x, y - 26], [x + 17, y - 26], [x + 22, y - 21], [x + 17, y - 16], [x, y - 16]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[x, y - 26], [x + 17, y - 26], [x + 22, y - 21], [x + 17, y - 16], [x, y - 16]], hot ? 2 : 1.4, c, true);
  fillPoly(ctx, [[x, y - 14], [x - 15, y - 14], [x - 20, y - 9], [x - 15, y - 4], [x, y - 4]], C_FILL);
  poly(ctx, [[x, y - 14], [x - 15, y - 14], [x - 20, y - 9], [x - 15, y - 4], [x, y - 4]], 1.3, 'rgba(64,255,94,0.6)', true);
  disc(ctx, x, y - 28, 3, c);
  if (registered) { // flag planted at the registered rest point
    poly(ctx, [[x, y - 28], [x, y - 44], [x + 15, y - 39], [x, y - 34]], 1.8, C_HI);
    fillPoly(ctx, [[x, y - 44], [x + 15, y - 39], [x, y - 34]], 'rgba(125,255,158,0.5)');
  }
  if (hot) ring(ctx, x, y - 15, 24, 1.5, 'rgba(125,255,158,0.55)');
}
function pavilion(ctx, x, y, s, hot) {
  var c = hot ? C_HI : C_MD;
  // curved tile roof with upturned eaves
  poly(ctx, [[x - s, y - s * 0.9], [x - s * 0.55, y - s * 1.25], [x, y - s * 1.35], [x + s * 0.55, y - s * 1.25], [x + s, y - s * 0.9]], hot ? 2.6 : 2, c);
  poly(ctx, [[x - s * 0.8, y - s * 0.78], [x + s * 0.8, y - s * 0.78]], 1.6, c);
  line(ctx, x, y - s * 1.35, x, y - s * 1.55, 2, c); disc(ctx, x, y - s * 1.6, 2.6, c);
  // pillars and bench
  line(ctx, x - s * 0.62, y - s * 0.78, x - s * 0.62, y, 2.2, c);
  line(ctx, x + s * 0.62, y - s * 0.78, x + s * 0.62, y, 2.2, c);
  line(ctx, x - s * 0.78, y - s * 0.3, x + s * 0.78, y - s * 0.3, 2, c);
  line(ctx, x - s * 0.85, y, x + s * 0.85, y, 2.4, c);
}
function cyclist(ctx, x, y, c) {
  ring(ctx, x - 13, y, 9, 2.2, c); ring(ctx, x + 14, y, 9, 2.2, c);
  poly(ctx, [[x - 13, y], [x - 2, y - 14], [x + 12, y - 13], [x + 14, y], [x - 2, y - 14], [x + 1, y]], 2, c);
  line(ctx, x - 6, y - 17, x + 2, y - 17, 2.6, c); // saddle
  person(ctx, x - 1, y - 12, 11, c);
  line(ctx, x + 6, y - 22, x + 13, y - 15, 2.2, c); // arm to bars
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  if (!st) st = {};
  var i;
  if (kind === 'index') {
    river(ctx); bridge(ctx, 120, ''); bridge(ctx, 318, '');
    path(ctx);
    var regIdx = -1;
    if (st.point) regIdx = PLACES.indexOf(st.point.name);
    for (i = 0; i < 8; i++) {
      signpost(ctx, POSTS[i][0], POSTS[i][1], i === (page._idx || 0), i === regIdx);
      textC(ctx, SHORT[i], POSTS[i][0], POSTS[i][1] + 26, (i === (page._idx || 0) ? 'bold 11px' : '10px') + ' sans-serif', i === (page._idx || 0) ? C_HI : C_DIM);
    }
    var sel = POSTS[page._idx || 0];
    beam(ctx, 30, 150, sel[0], sel[1] - 24);
    cyclist(ctx, 30, 168, C_MD);
    textC(ctx, PLACES[page._idx || 0], 226, 24, 'bold 16px sans-serif', C_HI);
    if (st.point) textC(ctx, '등록됨: ' + st.point.name, 226, 222, '11px sans-serif', C_MD);
  } else if (kind === 'guide') {
    river(ctx); bridge(ctx, 352, '');
    path(ctx);
    var zone = (typeof page._zone === 'number') ? page._zone : 1;
    // big fork signpost: three arrow boards, head direction picks one
    var cx = 120, cy = 196;
    line(ctx, cx, cy, cx, cy - 78, 4, C_MD);
    var dirs = [[-1, '왼쪽'], [0, '직진'], [1, '오른쪽']];
    for (i = 0; i < 3; i++) {
      var hot = i === zone, by = cy - 78 + i * 24, dx = dirs[i][0];
      var tipX = cx + dx * 62, baseX = cx + (dx === 0 ? 34 : dx * 14);
      if (dx === 0) {
        fillPoly(ctx, [[cx - 30, by], [cx + 30, by], [cx + 30, by + 16], [cx - 30, by + 16]], hot ? C_FILL2 : C_FILL);
        poly(ctx, [[cx - 30, by], [cx + 30, by], [cx + 30, by + 16], [cx - 30, by + 16]], hot ? 2.4 : 1.4, hot ? C_HI : C_DIM, true);
        textC(ctx, '직진 ↑', cx, by + 13, (hot ? 'bold ' : '') + '12px sans-serif', hot ? C_HI : C_DIM);
      } else {
        fillPoly(ctx, [[cx, by], [tipX - dx * 12, by], [tipX, by + 8], [tipX - dx * 12, by + 16], [cx, by + 16]], hot ? C_FILL2 : C_FILL);
        poly(ctx, [[cx, by], [tipX - dx * 12, by], [tipX, by + 8], [tipX - dx * 12, by + 16], [cx, by + 16]], hot ? 2.4 : 1.4, hot ? C_HI : C_DIM, true);
        textC(ctx, dirs[i][1], cx + dx * 34, by + 13, (hot ? 'bold ' : '') + '12px sans-serif', hot ? C_HI : C_DIM);
      }
    }
    cyclist(ctx, cx - 52, cy + 4, C_MD);
    pavilion(ctx, 392, 196, 34, !!st.point);
    if (!st.point) {
      textC(ctx, '미등록', 300, 44, 'bold 17px sans-serif', C_HI);
      textC(ctx, '먼저 쉼터를 등록하세요', 300, 66, '12px sans-serif', C_MD);
    } else if (page._bearing !== null && page._bearing !== undefined) {
      var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
      var ex = 300 + Math.cos(ang) * 110, ey = 128 + Math.sin(ang) * 54;
      // distance rings around the rider
      ring(ctx, 300, 128, 36, 1.2, C_FAINT); ring(ctx, 300, 128, 68, 1.2, C_FAINT); ring(ctx, 300, 128, 100, 1.2, C_FAINT);
      beam(ctx, 300, 128, ex, ey);
      disc(ctx, 300, 128, 4, C_HI);
      pavilion(ctx, ex, ey + 16, 18, true);
      textC(ctx, CARD[page._bearing] + ' · 약 ' + page._dist + 'm', 300, 36, 'bold 18px sans-serif', C_HI);
    } else {
      beam(ctx, 196, 140, 392, 160);
      textC(ctx, st.point.name, 300, 40, 'bold 15px sans-serif', C_HI);
      textC(ctx, '위치 측정을 누르세요', 300, 62, '12px sans-serif', C_MD);
    }
    textC(ctx, ZONES[zone], 120, 222, 'bold 12px sans-serif', C_HI);
  } else {
    // record: a row of rest pavilions, one flag per arrival
    river(ctx); bridge(ctx, 110, ''); bridge(ctx, 330, '');
    path(ctx);
    var recs = st.records || [];
    textC(ctx, recs.length ? '도착 총 ' + recs.length + '건' : '기록이 없습니다', 226, 28, 'bold 16px sans-serif', C_HI);
    var last = recs.slice(-6);
    for (i = 0; i < 6; i++) {
      var px = 46 + i * 72, filled = i < last.length;
      pavilion(ctx, px, 196, 26, filled);
      if (filled) {
        poly(ctx, [[px, 196 - 42], [px, 196 - 58], [px + 16, 196 - 52], [px, 196 - 46]], 1.8, C_HI);
        fillPoly(ctx, [[px, 196 - 58], [px + 16, 196 - 52], [px, 196 - 46]], 'rgba(125,255,158,0.55)');
        var item = String(last[i].item || '');
        textC(ctx, item.split(' · ')[0].replace(' 갈래길', '').replace(' 쉼터', ''), px, 216, '10px sans-serif', C_MD);
      } else {
        textC(ctx, '쉼터', px, 216, '10px sans-serif', C_FAINT);
      }
    }
    cyclist(ctx, 226, 150, C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
