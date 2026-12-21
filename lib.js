import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored, never recorded; auto-repeat keydown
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


// Harbin ice-and-snow world in section: ice castle towers behind, a long
// ice slide slope, and the six meeting points as ice sculptures in front;
// the beam cuts through the ice wall to the chosen sculpture (v1.1.0).
// Mechanism, content, storage key, error codes unchanged.
var NAMES = ['冰雪大世界正门', '太阳岛雪博会入口', '中央大街防洪纪念塔', '圣索菲亚教堂广场', '冰雪大世界摩天轮下', '松花江索道站'];
var SHORT = ['正门', '雪博会', '防洪塔', '教堂广场', '摩天轮', '索道站'];
var POS = [[52, 186], [122, 196], [192, 186], [262, 196], [332, 186], [402, 196]];
function iceBlocks(ctx, x, y, w, h, color) {
  // brick courses of ice blocks inside a tower face
  var r, c;
  for (r = 1; r < 4; r++) line(ctx, x, y + h * r / 4, x + w, y + h * r / 4, 1, color);
  for (c = 1; c < 3; c++) line(ctx, x + w * c / 3, y, x + w * c / 3, y + h, 1, color);
}
function skyline(ctx) {
  var i;
  // castle towers with crenellations and spires, back row
  var towers = [[8, 74, 44, 96], [64, 46, 36, 124], [286, 40, 40, 130], [338, 66, 34, 104], [402, 52, 42, 118]];
  for (i = 0; i < towers.length; i++) {
    var t = towers[i];
    fillPoly(ctx, [[t[0], t[1] + t[3]], [t[0], t[1]], [t[0] + t[2], t[1]], [t[0] + t[2], t[1] + t[3]]], C_FILL);
    poly(ctx, [[t[0], t[1] + t[3]], [t[0], t[1]], [t[0] + t[2], t[1]], [t[0] + t[2], t[1] + t[3]]], 1.8, 'rgba(64,255,94,0.55)');
    iceBlocks(ctx, t[0], t[1], t[2], t[3], C_FAINT);
    for (var m = 0; m < 3; m++) { // crenellations
      var mx = t[0] + 3 + m * (t[2] - 12) / 2;
      poly(ctx, [[mx, t[1]], [mx, t[1] - 9], [mx + 9, t[1] - 9], [mx + 9, t[1]]], 1.6, 'rgba(64,255,94,0.6)');
    }
    poly(ctx, [[t[0] + t[2] / 2 - 7, t[1] - 9], [t[0] + t[2] / 2, t[1] - 30], [t[0] + t[2] / 2 + 7, t[1] - 9]], 1.6, C_DIM); // spire
    disc(ctx, t[0] + t[2] / 2, t[1] + 26, 5, 'rgba(125,255,158,0.75)'); // lit ice window
    arc(ctx, t[0] + t[2] / 2, t[1] + t[3], 9, Math.PI, Math.PI * 2, 1.8, C_DIM); // arch door
  }
  // long ice slide slope from the tall tower down to the ground
  poly(ctx, [[112, 62], [282, 168], [282, 178], [112, 76]], 2, 'rgba(64,255,94,0.6)', true);
  for (i = 0; i < 6; i++) { var sx = 132 + i * 27, sy = 74 + i * 17; line(ctx, sx, sy, sx + 14, sy + 9, 1.2, C_FAINT); }
  // sled with rider halfway down
  poly(ctx, [[196, 118], [222, 134], [228, 130]], 2.6, C_MD);
  person(ctx, 210, 126, 10, C_MD);
  // ice ground with cracks
  fillPoly(ctx, [[0, 226], [0, 206], [452, 200], [452, 226]], C_FILL);
  line(ctx, 0, 206, 452, 200, 2.2, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 7; i++) {
    var gx = 30 + i * 62;
    poly(ctx, [[gx, 222], [gx + 16, 214], [gx + 34, 218]], 1.1, C_FAINT);
    poly(ctx, [[gx + 16, 214], [gx + 22, 208]], 1.1, C_FAINT);
  }
  // falling snow
  for (i = 0; i < 16; i++) disc(ctx, 18 + (i * 53) % 430, 16 + (i * 37) % 110, 1.6, 'rgba(125,255,158,0.5)');
}
function sculpture(ctx, i, hot) {
  var x = POS[i][0], y = POS[i][1], c = hot ? C_HI : C_MD, w = hot ? 2.8 : 2;
  if (i === 0) { // main gate arch with lanterns
    line(ctx, x - 20, y, x - 20, y - 44, w + 1, c); line(ctx, x + 20, y, x + 20, y - 44, w + 1, c);
    arc(ctx, x, y - 44, 20, Math.PI, Math.PI * 2, w + 1, c);
    line(ctx, x - 26, y - 52, x + 26, y - 52, w, c);
    disc(ctx, x - 14, y - 34, 4, c); disc(ctx, x + 14, y - 34, 4, c);
    line(ctx, x - 14, y - 52, x - 14, y - 38, 1.2, C_DIM); line(ctx, x + 14, y - 52, x + 14, y - 38, 1.2, C_DIM);
  } else if (i === 1) { // snow expo dome and snowman
    arc(ctx, x - 6, y, 26, Math.PI, Math.PI * 2, w, c);
    arc(ctx, x - 6, y, 17, Math.PI, Math.PI * 2, 1.4, C_DIM);
    line(ctx, x - 32, y, x + 20, y, w, c);
    ring(ctx, x + 24, y - 9, 9, w, c); ring(ctx, x + 24, y - 24, 6.5, w, c);
    disc(ctx, x + 22, y - 26, 1.6, c); disc(ctx, x + 27, y - 26, 1.6, c);
    line(ctx, x + 16, y - 16, x + 6, y - 24, 1.8, c); line(ctx, x + 32, y - 16, x + 40, y - 26, 1.8, c);
  } else if (i === 2) { // flood-control memorial tower
    poly(ctx, [[x - 13, y], [x - 6, y - 52], [x + 6, y - 52], [x + 13, y]], w, c, true);
    line(ctx, x - 10, y - 18, x + 10, y - 18, 1.4, C_DIM);
    line(ctx, x - 8, y - 34, x + 8, y - 34, 1.4, C_DIM);
    poly(ctx, [[x - 9, y - 52], [x, y - 66], [x + 9, y - 52]], w, c, true);
    disc(ctx, x, y - 44, 3.4, c);
    arc(ctx, x, y, 6, Math.PI, Math.PI * 2, 1.8, c);
  } else if (i === 3) { // cathedral onion dome
    poly(ctx, [[x - 18, y], [x - 18, y - 30], [x + 18, y - 30], [x + 18, y]], w, c, true);
    arc(ctx, x - 9, y, 5.5, Math.PI, Math.PI * 2, 1.6, c);
    arc(ctx, x + 9, y, 5.5, Math.PI, Math.PI * 2, 1.6, c);
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(x - 13, y - 30);
    ctx.bezierCurveTo(x - 15, y - 50, x - 4, y - 52, x, y - 64);
    ctx.bezierCurveTo(x + 4, y - 52, x + 15, y - 50, x + 13, y - 30);
    ctx.stroke();
    line(ctx, x, y - 64, x, y - 74, 2, c); line(ctx, x - 5, y - 70, x + 5, y - 70, 2, c);
  } else if (i === 4) { // ferris wheel
    ring(ctx, x, y - 38, 27, w, c);
    ring(ctx, x, y - 38, 4, 2, c);
    for (var k = 0; k < 6; k++) {
      var a = k * Math.PI / 3 + 0.4, ex = x + Math.cos(a) * 27, ey = y - 38 + Math.sin(a) * 27;
      line(ctx, x, y - 38, ex, ey, 1.3, C_DIM);
      rr(ctx, ex - 5, ey - 1, 10, 9, 2); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    }
    line(ctx, x - 14, y, x, y - 38, w, c); line(ctx, x + 14, y, x, y - 38, w, c);
  } else { // cable car over the river
    line(ctx, x - 34, y - 66, x + 34, y - 56, 2, c);
    line(ctx, x, y - 61, x, y - 44, 2.4, c);
    rr(ctx, x - 15, y - 44, 30, 24, 4); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x - 15, y - 32, x + 15, y - 32, 1.4, C_DIM);
    line(ctx, x, y - 44, x, y - 20, 1.4, C_DIM);
    wave(ctx, y - 8, x - 32, x + 32, C_DIM, 1.6, 3); // river ice edge
    line(ctx, x - 24, y, x - 24, y - 14, 2, c); line(ctx, x + 24, y, x + 24, y - 14, 2, c);
  }
  if (hot) ring(ctx, x, y - 30, 38, 1.5, 'rgba(125,255,158,0.5)');
  textC(ctx, SHORT[i], x, y + 18, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    skyline(ctx);
    for (i = 0; i < 6; i++) sculpture(ctx, i, i === idx);
    person(ctx, 14, 198, 12, C_MD);
    beam(ctx, 18, 170, POS[idx][0], POS[idx][1] - 40);
    textC(ctx, NAMES[idx], 240, 28, 'bold 18px sans-serif', C_HI);
  } else if (kind === 'guide') {
    skyline(ctx);
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    for (i = 0; i < 6; i++) sculpture(ctx, i, i === sel);
    person(ctx, 14, 198, 13, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 20 + Math.cos(ang) * 300, ey = 166 + Math.sin(ang) * 120;
        ex = Math.max(40, Math.min(430, ex)); ey = Math.max(34, Math.min(196, ey));
        beam(ctx, 18, 168, ex, ey);
        // distance ticks along the beam
        for (i = 1; i <= 4; i++) {
          var tx = 18 + (ex - 18) * i / 5, ty = 168 + (ey - 168) * i / 5;
          line(ctx, tx - 4, ty + 5, tx + 4, ty - 5, 1.8, 'rgba(125,255,158,0.8)');
        }
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][page._bearing] + '  ' + page._dist + ' 米', 240, 30, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 18, 168, POS[sel][0], POS[sel][1] - 40);
        textC(ctx, '已登记 · 测位置看方位', 240, 30, '14px sans-serif', C_MD);
      }
    } else {
      textC(ctx, '尚未登记 · 站到集合点再登记', 240, 30, '14px sans-serif', C_MD);
    }
  } else {
    // record: a row of ice lanterns, one lit per arrival
    skyline(ctx);
    var recs = recordsOf(page);
    textC(ctx, '回到集合点 ' + recs.length + ' 次', 226, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有到达记录', 226, 56, '13px sans-serif', C_DIM);
    var last = recs.slice(-6);
    for (i = 0; i < 6; i++) {
      var cx = 48 + i * 72, cy = 150, lit = i < last.length;
      // ice lantern: stacked ice blocks with a candle glow inside
      poly(ctx, [[cx - 20, cy + 44], [cx - 16, cy], [cx + 16, cy], [cx + 20, cy + 44]], 2, lit ? C_HI : C_DIM, true);
      iceBlocks(ctx, cx - 17, cy + 4, 34, 38, lit ? 'rgba(64,255,94,0.4)' : C_FAINT);
      poly(ctx, [[cx - 22, cy], [cx, cy - 16], [cx + 22, cy]], 2.2, lit ? C_HI : C_DIM, true);
      if (lit) {
        disc(ctx, cx, cy + 24, 7, 'rgba(125,255,158,0.85)');
        disc(ctx, cx, cy + 24, 13, 'rgba(125,255,158,0.18)');
        steam(ctx, cx, cy - 18, 20, 'rgba(125,255,158,0.5)', 1.8);
        textC(ctx, String(last[i].item || '').slice(0, 4), cx, cy + 62, '11px sans-serif', C_MD);
      } else {
        disc(ctx, cx, cy + 24, 3, C_FAINT);
        textC(ctx, '未亮', cx, cy + 62, '11px sans-serif', C_DIM);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
