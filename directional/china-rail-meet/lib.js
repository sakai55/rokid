import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: the host GlobalHook prefix pair is ignored outright and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages.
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

// China high-speed rail station dome in section (v1.1.0): an arched station
// roof and glass curtain wall span the concourse, the six meeting points are
// bench / information-desk / meeting-pillar vignettes on the floor, and a
// light beam falls from the skylight onto the chosen one. Guide page: bearing
// beam over distance rings. Record page: a row of benches with arrival stamps.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var SHORT = ['北京南站', '上海虹桥站', '广州南站', '成都东站', '深圳北站', '武汉站'];
var SPOTX = [48, 120, 192, 264, 336, 408];
var FLOOR = 196;
function archY(x) {
  var t = (x - 226) / 218;
  if (t < -1) t = -1; if (t > 1) t = 1;
  return FLOOR - 152 * Math.sqrt(1 - t * t);
}
function archPath(ctx, shrink, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var a = Math.PI - Math.PI * i / 40;
    var x = 226 + Math.cos(a) * (218 - shrink);
    var y = FLOOR - Math.sin(a) * (152 - shrink * 0.72);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
function ellipse(ctx, cx, cy, rx, ry, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var a = Math.PI * 2 * i / 40;
    var x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
function dome(ctx, strong) {
  var i, x;
  // glass curtain wall: vertical mullions up to the arch, horizontal rails
  for (x = 26; x <= 426; x += 36) {
    line(ctx, x, FLOOR, x, archY(x) + 4, 1.1, strong ? 'rgba(64,255,94,0.30)' : C_FAINT);
  }
  var rails = [150, 122, 96];
  for (i = 0; i < rails.length; i++) {
    var y = rails[i], t = (FLOOR - y) / 152, dx = 218 * Math.sqrt(Math.max(0, 1 - t * t));
    line(ctx, 226 - dx, y, 226 + dx, y, 1, 'rgba(64,255,94,0.22)');
  }
  // arched roof: three concentric ribs plus radial struts and a skylight strip
  archPath(ctx, 0, 3, strong ? C_MD : C_DIM);
  archPath(ctx, 14, 1.6, 'rgba(64,255,94,0.5)');
  archPath(ctx, 30, 1.2, 'rgba(64,255,94,0.32)');
  for (i = 1; i < 12; i++) {
    var a = Math.PI - Math.PI * i / 12;
    line(ctx, 226 + Math.cos(a) * 188, FLOOR - Math.sin(a) * 130,
             226 + Math.cos(a) * 218, FLOOR - Math.sin(a) * 152, 1.2, 'rgba(64,255,94,0.4)');
  }
  line(ctx, 196, 47, 256, 47, 4, strong ? C_HI : C_DIM); // skylight
  // side columns with capitals
  var cols = [22, 430];
  for (i = 0; i < 2; i++) {
    line(ctx, cols[i], FLOOR, cols[i], archY(cols[i]) + 6, 4, 'rgba(64,255,94,0.55)');
    line(ctx, cols[i] - 7, archY(cols[i]) + 16, cols[i] + 7, archY(cols[i]) + 16, 2.4, 'rgba(64,255,94,0.55)');
    line(ctx, cols[i] - 7, FLOOR - 4, cols[i] + 7, FLOOR - 4, 2.4, 'rgba(64,255,94,0.55)');
  }
  // concourse floor with tactile paving dots and perspective seams
  line(ctx, 0, FLOOR, 452, FLOOR, 2.4, strong ? C_MD : C_DIM);
  for (x = 14; x < 452; x += 22) disc(ctx, x, FLOOR + 7, 1.6, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 7; i++) line(ctx, 226 + (i - 3) * 26, FLOOR + 14, 226 + (i - 3) * 72, 224, 1, C_FAINT);
}
function board(ctx) {
  // hanging departure board with clock, centre under the skylight
  line(ctx, 196, 47, 196, 60, 1.6, C_DIM); line(ctx, 256, 47, 256, 60, 1.6, C_DIM);
  rr(ctx, 182, 60, 88, 30, 4); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
  textC(ctx, '车次', 226, 74, 'bold 12px sans-serif', C_HI);
  for (var i = 0; i < 3; i++) line(ctx, 192, 80 + i * 4, 260 - i * 18, 80 + i * 4, 1.6, 'rgba(125,255,158,0.55)');
  ring(ctx, 158, 74, 13, 2, C_MD);
  line(ctx, 158, 74, 158, 65, 2, C_HI); line(ctx, 158, 74, 165, 78, 2, C_HI);
  disc(ctx, 158, 74, 1.8, C_HI);
}
function bench(ctx, cx, hot, variant) {
  var c = hot ? C_HI : C_DIM, w = hot ? 3 : 2.2, i;
  // backrest slats, seat slats, armrests, legs
  for (i = 0; i < 3; i++) line(ctx, cx - 28, FLOOR - 38 + i * 8, cx + 28, FLOOR - 38 + i * 8, w, c);
  line(ctx, cx - 28, FLOOR - 42, cx - 28, FLOOR - 16, w, c);
  line(ctx, cx + 28, FLOOR - 42, cx + 28, FLOOR - 16, w, c);
  for (i = 0; i < 2; i++) line(ctx, cx - 30, FLOOR - 15 + i * 5, cx + 30, FLOOR - 15 + i * 5, w, c);
  line(ctx, cx - 30, FLOOR - 24, cx - 30, FLOOR - 15, w, c);
  line(ctx, cx + 30, FLOOR - 24, cx + 30, FLOOR - 15, w, c);
  line(ctx, cx - 24, FLOOR - 10, cx - 24, FLOOR, w, c);
  line(ctx, cx + 24, FLOOR - 10, cx + 24, FLOOR, w, c);
  if (variant === 0) { // seated traveller
    ring(ctx, cx - 8, FLOOR - 52, 6, 2.2, c);
    line(ctx, cx - 8, FLOOR - 46, cx - 8, FLOOR - 22, 2.6, c);
    line(ctx, cx - 8, FLOOR - 22, cx + 6, FLOOR - 20, 2.4, c);
    line(ctx, cx + 6, FLOOR - 20, cx + 6, FLOOR - 2, 2.4, c);
    line(ctx, cx - 8, FLOOR - 38, cx + 4, FLOOR - 28, 2.2, c);
  } else if (variant === 1) { // suitcase beside the bench
    rr(ctx, cx + 14, FLOOR - 30, 17, 28, 3); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, cx + 19, FLOOR - 30, cx + 19, FLOOR - 38, 2, c);
    line(ctx, cx + 26, FLOOR - 30, cx + 26, FLOOR - 38, 2, c);
    line(ctx, cx + 17, FLOOR - 38, cx + 28, FLOOR - 38, 2.4, c);
    disc(ctx, cx + 18, FLOOR - 1, 2, c); disc(ctx, cx + 27, FLOOR - 1, 2, c);
  } else if (variant === 2) { // waiting traveller standing by the bench
    person(ctx, cx + 18, FLOOR, 13, c);
  } else { // travel bag left on the seat
    rr(ctx, cx - 4, FLOOR - 30, 22, 14, 5); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
    arc(ctx, cx + 7, FLOOR - 30, 7, Math.PI, Math.PI * 2, 2, c);
  }
}
function infoDesk(ctx, cx, hot) {
  var c = hot ? C_HI : C_DIM, w = hot ? 3 : 2.2;
  // counter with top slab and front panel lines, staff behind, i sign above
  fillPoly(ctx, [[cx - 30, FLOOR], [cx - 26, FLOOR - 26], [cx + 26, FLOOR - 26], [cx + 30, FLOOR]], C_FILL2);
  poly(ctx, [[cx - 30, FLOOR], [cx - 26, FLOOR - 26], [cx + 26, FLOOR - 26], [cx + 30, FLOOR]], w, c, true);
  line(ctx, cx - 32, FLOOR - 29, cx + 32, FLOOR - 29, w + 0.6, c);
  line(ctx, cx - 20, FLOOR - 16, cx + 20, FLOOR - 16, 1.4, c);
  line(ctx, cx - 16, FLOOR - 9, cx + 16, FLOOR - 9, 1.4, c);
  ring(ctx, cx - 12, FLOOR - 44, 6, 2.2, c);
  line(ctx, cx - 12, FLOOR - 38, cx - 12, FLOOR - 29, 2.6, c);
  line(ctx, cx, FLOOR - 29, cx, FLOOR - 62, 2, c);
  ring(ctx, cx, FLOOR - 72, 10, w, c);
  textC(ctx, 'i', cx, FLOOR - 67, 'bold 14px sans-serif', c);
  textC(ctx, '问询', cx + 16, FLOOR - 36, '11px sans-serif', c);
}
function pillar(ctx, cx, hot) {
  var c = hot ? C_HI : C_DIM, w = hot ? 3 : 2.2;
  // meeting pillar: shaft, capital, base, ring sign, vertical characters
  rr(ctx, cx - 8, FLOOR - 84, 16, 84, 3); ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  line(ctx, cx - 14, FLOOR - 84, cx + 14, FLOOR - 84, w + 0.6, c);
  line(ctx, cx - 14, FLOOR - 3, cx + 14, FLOOR - 3, w + 0.6, c);
  line(ctx, cx - 8, FLOOR - 30, cx + 8, FLOOR - 30, 1.6, c);
  ring(ctx, cx, FLOOR - 100, 13, w, c);
  textC(ctx, '集', cx, FLOOR - 95, 'bold 13px sans-serif', c);
  textC(ctx, '合', cx, FLOOR - 56, 'bold 14px sans-serif', c);
  textC(ctx, '柱', cx, FLOOR - 40, 'bold 14px sans-serif', c);
}
function spot(ctx, i, hot) {
  var cx = SPOTX[i];
  if (i === 1) infoDesk(ctx, cx, hot);
  else if (i === 2) pillar(ctx, cx, hot);
  else bench(ctx, cx, hot, [0, 0, 0, 1, 2, 3][i]);
  textC(ctx, SHORT[i], cx, FLOOR + 24, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
function stateOf(page) {
  try { var v = page._rawLoad(); if (v) return v; } catch (e) {}
  return null;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = stateOf(page);
  if (kind === 'index') {
    dome(ctx, true);
    board(ctx);
    var idx = page._idx || 0;
    // light falls from the skylight onto the chosen meeting point
    beam(ctx, 226, 50, SPOTX[idx], FLOOR - 46);
    ellipse(ctx, SPOTX[idx], FLOOR + 3, 40, 7, 1.8, 'rgba(125,255,158,0.75)');
    for (i = 0; i < 6; i++) spot(ctx, i, i === idx);
    if (st && st.point) {
      for (i = 0; i < 6; i++) {
        if (String(st.point.name || '').indexOf(SHORT[i]) === 0) {
          var my = (i === 2) ? FLOOR - 128 : FLOOR - 96;
          disc(ctx, SPOTX[i], my, 4, C_HI);
          textC(ctx, '已登记', SPOTX[i], my - 10, '11px sans-serif', C_HI);
        }
      }
    }
    text(ctx, '候车大厅', 10, 24, '12px sans-serif', C_DIM);
  } else if (kind === 'guide') {
    dome(ctx, false);
    if (st && st.point && page._bearing !== null && page._bearing !== undefined) {
      var cx = 176, cy = 150, CARD = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
      // distance rings around the traveller, cardinal ticks on the outer ring
      ellipse(ctx, cx, cy, 48, 21, 1.4, 'rgba(64,255,94,0.4)');
      ellipse(ctx, cx, cy, 92, 40, 1.4, 'rgba(64,255,94,0.32)');
      ellipse(ctx, cx, cy, 138, 60, 1.6, 'rgba(64,255,94,0.45)');
      textC(ctx, '北', cx, cy - 68, '12px sans-serif', C_MD);
      textC(ctx, '南', cx, cy + 76, '12px sans-serif', C_MD);
      textC(ctx, '西', cx - 152, cy + 4, '12px sans-serif', C_MD);
      textC(ctx, '东', cx + 152, cy + 4, '12px sans-serif', C_MD);
      var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
      var ex = cx + Math.cos(ang) * 138, ey = cy + Math.sin(ang) * 60;
      beam(ctx, cx, cy - 26, ex, ey);
      disc(ctx, ex, ey, 5, C_HI);
      ring(ctx, ex, ey, 11, 1.8, 'rgba(125,255,158,0.7)');
      person(ctx, cx, FLOOR, 15, C_HI);
      textC(ctx, CARD[page._bearing] + ' · 约' + page._dist + '米', 300, 34, 'bold 21px sans-serif', C_HI);
      text(ctx, '集合点在光束那头', 322, 56, '12px sans-serif', C_DIM);
    } else {
      board(ctx);
      for (i = 0; i < 6; i++) spot(ctx, i, false);
      if (st && st.point) {
        for (i = 0; i < 6; i++) if (String(st.point.name || '').indexOf(SHORT[i]) === 0) {
          beam(ctx, 226, 50, SPOTX[i], FLOOR - 46);
          ellipse(ctx, SPOTX[i], FLOOR + 3, 40, 7, 1.8, 'rgba(125,255,158,0.75)');
          spot(ctx, i, true);
        }
        textC(ctx, '已登记 · 测当前位置看方角', 226, 30, '13px sans-serif', C_MD);
      } else {
        textC(ctx, '未登记 · 先在首页登记集合点', 226, 30, '13px sans-serif', C_MD);
      }
    }
  } else {
    // record: a row of benches, one arrival stamp per record (latest six)
    dome(ctx, false);
    var recs = (st && st.records) || [];
    var last = recs.slice(-6);
    textC(ctx, '到着记录 ' + recs.length + ' 条', 226, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有到着记录', 226, 60, '13px sans-serif', C_DIM);
    else if (recs.length > 6) textC(ctx, '画最近 6 条', 226, 56, '11px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var bx = SPOTX[i], has = i < last.length, newest = has && i === last.length - 1;
      bench(ctx, bx, newest, 0);
      if (has) {
        var sy = FLOOR - 78;
        ring(ctx, bx, sy, newest ? 19 : 16, 2.4, newest ? C_HI : C_MD);
        ring(ctx, bx, sy, newest ? 14 : 11.5, 1.2, newest ? C_HI : C_MD);
        textC(ctx, '到', bx, sy + 6, 'bold 16px sans-serif', newest ? C_HI : C_MD);
        var nm = String(last[i].item || '').split('·')[0];
        textC(ctx, nm, bx, FLOOR + 24, '11px sans-serif', newest ? C_HI : C_MD);
      } else {
        textC(ctx, SHORT[i], bx, FLOOR + 24, '11px sans-serif', C_DIM);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
