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

// JP55 nabe-cook-steps v1.1.0: donabe cross-section. The lid rests half
// open, a steam band rises off the broth, ingredients bob half-sunk, and
// the six stages fall into the pot in cooking order; the steps page lifts
// the current ingredient big above the steam, the record page lines up
// finished pots. Mechanism, content, key, codes unchanged.
var STAGE_NAMES = ['下ごしらえ', 'だしと鍋つゆ', '野菜を入れる', '肉と魚介を入れる', '煮込みと味見', 'しめと片付け'];
var STAGE_SHORT = ['下ごしらえ', 'だし', '野菜', '肉・魚介', '煮込み', 'しめ'];

// One ingredient glyph per stage, drawn at (x,y) with scale s.
function ing(ctx, i, x, y, s, c) {
  var k;
  if (i === 0) { // knife over a cutting board
    line(ctx, x - s, y + s * 0.7, x + s, y + s * 0.7, 2.4, c);
    line(ctx, x - s * 0.9, y + s * 0.95, x + s * 0.9, y + s * 0.95, 1.6, c);
    poly(ctx, [[x - s * 0.8, y - s * 0.7], [x + s * 0.3, y + s * 0.35], [x - s * 0.45, y + s * 0.45]], 2, c, true);
    line(ctx, x + s * 0.3, y + s * 0.35, x + s * 0.85, y - s * 0.15, 3, c);
  } else if (i === 1) { // ladle of dashi with a drip
    arc(ctx, x - s * 0.25, y + s * 0.1, s * 0.62, 0.15 * Math.PI, 0.95 * Math.PI, 2.2, c);
    line(ctx, x - s * 0.87, y + s * 0.1, x + s * 0.37, y + s * 0.1, 1.6, c);
    line(ctx, x + s * 0.3, y - s * 0.05, x + s * 0.95, y - s * 0.85, 2.6, c);
    disc(ctx, x - s * 0.25, y + s * 0.95, s * 0.14, c);
  } else if (i === 2) { // hakusai leaf with veins
    poly(ctx, [[x, y - s], [x + s * 0.75, y - s * 0.2], [x + s * 0.45, y + s * 0.85], [x - s * 0.45, y + s * 0.85], [x - s * 0.75, y - s * 0.2]], 2, c, true);
    line(ctx, x, y - s * 0.9, x, y + s * 0.85, 1.8, c);
    for (k = 0; k < 3; k++) {
      line(ctx, x, y - s * 0.5 + k * s * 0.45, x + s * 0.5, y - s * 0.75 + k * s * 0.45, 1.2, c);
      line(ctx, x, y - s * 0.5 + k * s * 0.45, x - s * 0.5, y - s * 0.75 + k * s * 0.45, 1.2, c);
    }
  } else if (i === 3) { // marbled meat slice, wavy edge
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
    for (k = 0; k <= 12; k++) {
      var a = k / 12 * Math.PI * 2, r = s * (0.78 + 0.16 * Math.sin(a * 3));
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.72;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    arc(ctx, x - s * 0.2, y, s * 0.34, 0.4, 2.6, 1.4, c);
    arc(ctx, x + s * 0.3, y + s * 0.1, s * 0.22, 3.4, 5.6, 1.4, c);
  } else if (i === 4) { // tasting spoon with steam curls
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.ellipse(x - s * 0.3, y + s * 0.25, s * 0.55, s * 0.38, -0.5, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x + s * 0.05, y - s * 0.05, x + s * 0.9, y - s * 0.8, 2.6, c);
    steam(ctx, x - s * 0.55, y - s * 0.25, s * 0.7, c, 1.6);
    steam(ctx, x - s * 0.1, y - s * 0.3, s * 0.85, c, 1.6);
  } else { // udon bundle hanging from chopsticks
    line(ctx, x - s * 0.9, y - s * 0.85, x + s * 0.55, y - s * 0.35, 2.4, c);
    line(ctx, x - s * 0.75, y - s * 0.55, x + s * 0.7, y - s * 0.2, 2.4, c);
    for (k = 0; k < 5; k++) {
      var nx = x - s * 0.45 + k * s * 0.26;
      ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.beginPath();
      ctx.moveTo(nx, y - s * 0.3);
      ctx.bezierCurveTo(nx - s * 0.18, y + s * 0.25, nx + s * 0.18, y + s * 0.5, nx, y + s * 0.95);
      ctx.stroke();
    }
  }
}

// Donabe body in section: rim, bulging walls, broth surface with bobbing
// ingredients, burner flame beneath. cx,cy = broth centre; w = half width.
function donabe(ctx, cx, cy, w, lidOpen, steamH) {
  var i;
  // broth surface and oil rings
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.beginPath();
  ctx.ellipse(cx, cy, w, w * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  wave(ctx, cy, cx - w + 8, cx + w - 8, 'rgba(64,255,94,0.5)', 1.6, 3);
  ring(ctx, cx - w * 0.45, cy - 1, 9, 1.2, 'rgba(125,255,158,0.5)');
  ring(ctx, cx + w * 0.3, cy + 2, 12, 1.2, 'rgba(125,255,158,0.4)');
  ring(ctx, cx + w * 0.62, cy - 2, 6, 1.2, 'rgba(125,255,158,0.5)');
  // bobbing ingredients half-sunk in the broth
  ing(ctx, 2, cx - w * 0.58, cy - 8, 13, C_MD);
  rr(ctx, cx - w * 0.12, cy - 16, 22, 18, 3); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, cx - w * 0.12, cy - 7, cx - w * 0.12 + 22, cy - 7, 1.2, C_DIM);
  arc(ctx, cx + w * 0.42, cy - 6, 13, Math.PI, Math.PI * 2, 2.2, C_MD); // mushroom cap
  line(ctx, cx + w * 0.42, cy - 6, cx + w * 0.42, cy + 4, 3, C_MD);
  ing(ctx, 3, cx + w * 0.72, cy - 4, 12, C_MD);
  // pot walls: rim lip, belly curve, flat foot, side handles
  line(ctx, cx - w - 7, cy - 4, cx + w + 7, cy - 4, 3.4, C_HI);
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.beginPath();
  ctx.moveTo(cx - w - 4, cy - 2);
  ctx.bezierCurveTo(cx - w - 16, cy + w * 0.36, cx - w * 0.55, cy + w * 0.60, cx - w * 0.42, cy + w * 0.62);
  ctx.lineTo(cx + w * 0.42, cy + w * 0.62);
  ctx.bezierCurveTo(cx + w * 0.55, cy + w * 0.60, cx + w + 16, cy + w * 0.36, cx + w + 4, cy - 2);
  ctx.stroke();
  if (w >= 45) {
    arc(ctx, cx - w - 12, cy + w * 0.3, 11, Math.PI * 0.5, Math.PI * 1.5, 2.4, C_MD);
    arc(ctx, cx + w + 12, cy + w * 0.3, 11, Math.PI * 1.5, Math.PI * 0.5, 2.4, C_MD);
  }
  // clay texture bands on the belly
  arc(ctx, cx, cy + w * 0.18, w * 0.92, Math.PI * 0.18, Math.PI * 0.82, 1.2, C_FAINT);
  arc(ctx, cx, cy + w * 0.34, w * 0.8, Math.PI * 0.2, Math.PI * 0.8, 1.2, C_FAINT);
  // lid: slid half open to the right (steam escapes left), or centred shut
  var off = lidOpen ? w * 0.34 : 0;
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.beginPath();
  ctx.moveTo(cx - w * 0.94 + off, cy - 6);
  ctx.quadraticCurveTo(cx + off, cy - w * 0.52, cx + w * 0.94 + off, cy - 6);
  ctx.stroke();
  ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.beginPath();
  ctx.moveTo(cx - w * 0.82 + off, cy - 7);
  ctx.quadraticCurveTo(cx + off, cy - w * 0.42, cx + w * 0.82 + off, cy - 7);
  ctx.stroke();
  ring(ctx, cx + off, cy - w * 0.34, 7, 2.2, C_HI);
  disc(ctx, cx + off, cy - w * 0.34, 2.4, C_HI);
  // steam band escaping from the open side
  for (i = 0; i < 4; i++) {
    steam(ctx, cx - w * 0.55 + i * w * 0.34, cy - 14, steamH * (0.75 + (i % 2) * 0.35), i % 2 ? C_DIM : 'rgba(125,255,158,0.65)', 2);
  }
  // burner flame ring under the foot
  var fy = cy + w * 0.62 + 6;
  line(ctx, cx - w * 0.5, fy + 12, cx + w * 0.5, fy + 12, 2, C_DIM);
  for (i = 0; i < 7; i++) {
    var fx = cx - w * 0.42 + i * w * 0.14;
    poly(ctx, [[fx - Math.min(5, w * 0.07), fy + 11], [fx, fy - 2 - (i % 2) * 5], [fx + Math.min(5, w * 0.07), fy + 11]], 1.6, 'rgba(64,255,94,0.75)');
  }
}

export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, recs;
  if (kind === 'index') {
    var idx = page._idx || 0;
    donabe(ctx, 226, 142, 112, true, 36);
    // six stages fall toward the pot in cooking order along an arc
    for (i = 0; i < 6; i++) {
      var x = 44 + i * 73, y = 52 + Math.abs(i - 2.5) * 9, hot = i === idx;
      if (hot) { ring(ctx, x, y, 27, 1.6, 'rgba(125,255,158,0.6)'); beam(ctx, x, y + 24, 226, 126); }
      ing(ctx, i, x, y, hot ? 19 : 13, hot ? C_HI : C_DIM);
      textC(ctx, STAGE_SHORT[i], x, y + (hot ? 42 : 34), (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
      if (i < 5) textC(ctx, '›', x + 36, y + 4, '14px sans-serif', C_FAINT);
    }
    textC(ctx, STAGE_NAMES[idx], 226, 198, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'steps') {
    var stg = null; try { stg = page._stage(); } catch (e) {}
    var sel = 0; try { var st0 = page._load(); if (typeof st0.selected === 'number') sel = st0.selected; } catch (e2) {}
    var step = page._step || 0, done = !!page._done;
    donabe(ctx, 226, 156, 86, !done, done ? 46 : 34);
    // current stage ingredient lifted big above the steam
    if (!done) {
      ring(ctx, 226, 68, 34, 1.6, 'rgba(125,255,158,0.55)');
      ing(ctx, sel, 226, 68, 27, C_HI);
    } else {
      textC(ctx, '段階完了', 226, 70, 'bold 24px sans-serif', C_HI);
    }
    textC(ctx, (stg ? stg[0] : '') + '　' + (step + 1) + ' / 4', 226, 22, 'bold 14px sans-serif', C_MD);
    textC(ctx, done ? '仕上げで記録へ' : String((page.data && page.data.big) || ''), 226, 114, 'bold 17px sans-serif', C_HI);
    // four steps as pieces dropping in: done sunk in broth, now falling
    for (i = 0; i < 4; i++) {
      var px = 130 + i * 64;
      var py = i < step || done ? 150 : (i === step ? 132 : 124 - (i - step) * 5);
      var c = i < step || done ? C_MD : (i === step ? C_HI : C_DIM);
      ing(ctx, sel, px, py, i === step && !done ? 17 : 13, c);
      if (i < step || done) textC(ctx, '済', px, py - 20, '11px sans-serif', C_MD);
    }
  } else {
    recs = recordsOf(page);
    textC(ctx, '終えた鍋 ' + recs.length + ' 鍋', 226, 30, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'まだ記録がない', 226, 58, '13px sans-serif', C_DIM);
    // finished pots in a row; empty places wait as dashed outlines
    for (i = 0; i < 6; i++) {
      var x2 = 46 + i * 72, filled = i < Math.min(recs.length, 6);
      if (filled) {
        donabe(ctx, x2, 128, 30, false, 26);
        var r = recs[recs.length - 1 - i];
        var si = STAGE_NAMES.indexOf(String((r && r.item) || ''));
        textC(ctx, si >= 0 ? STAGE_SHORT[si] : String((r && r.item) || ''), x2, 196, '11px sans-serif', C_MD);
      } else {
        ctx.setLineDash([4, 4]);
        arc(ctx, x2, 128, 30, 0, Math.PI, 1.6, C_FAINT);
        line(ctx, x2 - 30, 128, x2 + 30, 128, 1.6, C_FAINT);
        ctx.setLineDash([]);
      }
    }
    line(ctx, 16, 168, 436, 168, 1.6, C_DIM); // shelf the pots rest on
    textC(ctx, '一鍋ごとに記録が残る', 226, 216, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
