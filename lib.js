import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix is ignored and never recorded;
// auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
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


// JP27 drawn city-office window (v1.1.0): six procedures hang as signs of
// different shapes over the counter, the chosen sign lowers; the docs
// page pulls papers one by one out of an envelope; the number page is a
// ticket machine and an enlarged number ticket. Mechanism, content and
// storage key unchanged from v1.0.0; this agent has no error-code wiring.
var PROCS = [
  { name: '転入届', docs: ['本人確認書類', '転出証明書', 'マイナンバーカード', '印鑑'] },
  { name: '転出届', docs: ['本人確認書類', 'マイナンバーカード', '国民健康保険証', '印鑑'] },
  { name: 'マイナンバーカード', docs: ['通知カード', '本人確認書類', '顔写真', '暗証番号メモ', '印鑑'] },
  { name: '国民健康保険', docs: ['本人確認書類', 'マイナンバーカード', '印鑑'] },
  { name: '印鑑登録', docs: ['登録する印鑑', '本人確認書類', '手数料'] },
  { name: '児童手当', docs: ['請求書', '通帳', '本人確認書類', 'マイナンバーカード', '健康保険証'] }
];
function signIcon(ctx, idx, x, y, s, c) {
  // a different pictogram inside each hanging sign
  var i;
  if (idx === 0 || idx === 1) {
    // house with an arrow moving in (0) or out (1)
    poly(ctx, [[x - 13 * s, y + 2 * s], [x, y - 12 * s], [x + 13 * s, y + 2 * s]], 2.2, c);
    poly(ctx, [[x - 9 * s, y], [x - 9 * s, y + 12 * s], [x + 9 * s, y + 12 * s], [x + 9 * s, y]], 2, c);
    if (idx === 0) {
      line(ctx, x - 20 * s, y + 6 * s, x - 4 * s, y + 6 * s, 2.6, c);
      poly(ctx, [[x - 4 * s, y + 6 * s], [x - 10 * s, y + 1 * s], [x - 10 * s, y + 11 * s]], 2.2, c);
    } else {
      line(ctx, x + 4 * s, y + 6 * s, x + 20 * s, y + 6 * s, 2.6, c);
      poly(ctx, [[x + 20 * s, y + 6 * s], [x + 14 * s, y + 1 * s], [x + 14 * s, y + 11 * s]], 2.2, c);
    }
  } else if (idx === 2) {
    // My Number card: rounded card, photo box, chip, number lines
    rr(ctx, x - 17 * s, y - 11 * s, 34 * s, 22 * s, 3 * s);
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, x - 14 * s, y - 8 * s, 9 * s, 11 * s, 1.5 * s); ctx.lineWidth = 1.6; ctx.stroke();
    ring(ctx, x - 9.5 * s, y - 4 * s, 2.6 * s, 1.4, c);
    arc(ctx, x - 9.5 * s, y + 3 * s, 3.6 * s, Math.PI, Math.PI * 2, 1.4, c);
    for (i = 0; i < 3; i++) line(ctx, x - 2 * s, y - 6 * s + i * 6 * s, x + 13 * s, y - 6 * s + i * 6 * s, 1.6, c);
    rr(ctx, x + 7 * s, y + 3 * s, 7 * s, 6 * s, 1.2 * s); ctx.stroke();
  } else if (idx === 3) {
    // health insurance shield with a cross
    poly(ctx, [[x, y - 15 * s], [x + 13 * s, y - 10 * s], [x + 13 * s, y + 2 * s], [x, y + 15 * s], [x - 13 * s, y + 2 * s], [x - 13 * s, y - 10 * s]], 2.2, c, true);
    line(ctx, x, y - 8 * s, x, y + 8 * s, 3.4, c);
    line(ctx, x - 7 * s, y, x + 7 * s, y, 3.4, c);
  } else if (idx === 4) {
    // seal: cylinder stamp pressing a round seal mark
    poly(ctx, [[x - 6 * s, y - 16 * s], [x + 6 * s, y - 16 * s], [x + 6 * s, y + 2 * s], [x - 6 * s, y + 2 * s]], 2.2, c, true);
    line(ctx, x - 6 * s, y - 9 * s, x + 6 * s, y - 9 * s, 1.6, c);
    ring(ctx, x, y + 10 * s, 7.5 * s, 2.2, c);
    textC(ctx, '印', x, y + 14 * s, 'bold ' + Math.round(10 * s) + 'px sans-serif', c);
  } else {
    // child allowance: child figure with a coin
    ring(ctx, x - 6 * s, y - 9 * s, 5.5 * s, 2.2, c);
    line(ctx, x - 6 * s, y - 3 * s, x - 6 * s, y + 7 * s, 2.4, c);
    line(ctx, x - 6 * s, y + 7 * s, x - 12 * s, y + 15 * s, 2.2, c);
    line(ctx, x - 6 * s, y + 7 * s, x, y + 15 * s, 2.2, c);
    line(ctx, x - 14 * s, y + 1 * s, x + 2 * s, y - 2 * s, 2.2, c);
    ring(ctx, x + 11 * s, y + 6 * s, 8 * s, 2.2, c);
    textC(ctx, '円', x + 11 * s, y + 10 * s, 'bold ' + Math.round(10 * s) + 'px sans-serif', c);
  }
}
function hangingSign(ctx, idx, cx, topY, drop, hot, done, total) {
  // sign board of a shape of its own, hung by two strings from the rail;
  // the chosen sign is lowered by drop and glows
  var y = topY + drop, w = 62, h = 74, c = hot ? C_HI : C_DIM;
  line(ctx, cx - 20, 14, cx - 20, y, 1.4, 'rgba(64,255,94,0.45)');
  line(ctx, cx + 20, 14, cx + 20, y, 1.4, 'rgba(64,255,94,0.45)');
  disc(ctx, cx - 20, y + 3, 2.2, c); disc(ctx, cx + 20, y + 3, 2.2, c);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL;
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.8;
  ctx.beginPath();
  if (idx === 0) { // arch top
    ctx.moveTo(cx - w / 2, y + h); ctx.lineTo(cx - w / 2, y + 22);
    ctx.arc(cx, y + 22, w / 2, Math.PI, 0); ctx.lineTo(cx + w / 2, y + h); ctx.closePath();
  } else if (idx === 1) { // pointed bottom (tag)
    ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx + w / 2, y); ctx.lineTo(cx + w / 2, y + h - 16);
    ctx.lineTo(cx, y + h); ctx.lineTo(cx - w / 2, y + h - 16); ctx.closePath();
  } else if (idx === 2) { // rounded card
    ctx.moveTo(cx - w / 2 + 12, y); ctx.lineTo(cx + w / 2 - 12, y); ctx.arcTo(cx + w / 2, y, cx + w / 2, y + 12, 12);
    ctx.lineTo(cx + w / 2, y + h - 12); ctx.arcTo(cx + w / 2, y + h, cx + w / 2 - 12, y + h, 12);
    ctx.lineTo(cx - w / 2 + 12, y + h); ctx.arcTo(cx - w / 2, y + h, cx - w / 2, y + h - 12, 12);
    ctx.lineTo(cx - w / 2, y + 12); ctx.arcTo(cx - w / 2, y, cx - w / 2 + 12, y, 12); ctx.closePath();
  } else if (idx === 3) { // shield
    ctx.moveTo(cx, y); ctx.lineTo(cx + w / 2, y + 10); ctx.lineTo(cx + w / 2, y + h - 24);
    ctx.lineTo(cx, y + h); ctx.lineTo(cx - w / 2, y + h - 24); ctx.lineTo(cx - w / 2, y + 10); ctx.closePath();
  } else if (idx === 4) { // round seal board
    ctx.arc(cx, y + h / 2, w / 2 + 2, 0, Math.PI * 2);
  } else { // ticket with side notches
    ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx + w / 2, y); ctx.lineTo(cx + w / 2, y + h / 2 - 8);
    ctx.arc(cx + w / 2, y + h / 2, 8, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(cx + w / 2, y + h); ctx.lineTo(cx - w / 2, y + h); ctx.lineTo(cx - w / 2, y + h / 2 + 8);
    ctx.arc(cx - w / 2, y + h / 2, 8, Math.PI / 2, Math.PI * 1.5, true);
    ctx.lineTo(cx - w / 2, y); ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  signIcon(ctx, idx, cx, y + 30, hot ? 1.05 : 0.9, hot ? C_HI : C_MD);
  var nm = PROCS[idx].name;
  var size = textW(nm, 11) > w - 4 ? 9 : 11;
  textC(ctx, nm, cx, y + h - 8, (hot ? 'bold ' : '') + size + 'px sans-serif', hot ? C_HI : C_MD);
  // checked documents as dots along the sign bottom edge
  for (var i = 0; i < total; i++) {
    var dx = cx - (total - 1) * 6 + i * 12;
    if (i < done) disc(ctx, dx, y + h + 9, 3, C_HI);
    else ring(ctx, dx, y + h + 9, 3, 1.2, C_DIM);
  }
}
function counterScene(ctx, st, sel) {
  var i;
  // ceiling rail the signs hang from
  line(ctx, 0, 14, 452, 14, 2.4, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 6; i++) {
    var arr = (st.checked && st.checked[String(i)]) || [];
    var done = arr.filter(Boolean).length;
    hangingSign(ctx, i, 42 + i * 74, 30, i === sel ? 26 : 0, i === sel, done, PROCS[i].docs.length);
  }
  // glass partition posts and the counter itself
  for (i = 0; i <= 3; i++) line(ctx, 20 + i * 138, 150, 20 + i * 138, 196, 2, 'rgba(64,255,94,0.35)');
  line(ctx, 0, 150, 452, 150, 1.6, 'rgba(64,255,94,0.35)');
  // clerk behind the counter, centre
  person(ctx, 226, 196, 17, C_MD);
  fillPoly(ctx, [[0, 196], [452, 196], [452, 226], [0, 226]], C_FILL);
  line(ctx, 0, 196, 452, 196, 3, C_MD);
  for (i = 0; i < 4; i++) {
    rr(ctx, 14 + i * 112, 204, 96, 16, 4);
    ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.3; ctx.stroke();
  }
  // number display board behind the glass, right side
  rr(ctx, 356, 152, 86, 38, 6);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  textC(ctx, '受付番号', 399, 166, '10px sans-serif', C_DIM);
  var recs = st.records ? st.records.length : 0;
  textC(ctx, '0' + (sel + 1) + ' ・ 記録' + recs + '件', 399, 184, 'bold 13px sans-serif', C_HI);
}
function loadSt(page) {
  try { return page._load(); } catch (e) { return { selected: 0, checked: {}, records: [] }; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = loadSt(page), i;
  if (kind === 'index') {
    var sel = (typeof page._proc === 'number') ? page._proc : 0;
    counterScene(ctx, st, sel);
    // the two destinations as window signs over the counter ends
    var dests = ['書類チェック', '番号待ち'];
    for (i = 0; i < 2; i++) {
      var cx = 92 + i * 268, hot = (page._idx || 0) === i;
      if (hot) { rr(ctx, cx - 66, 118, 132, 26, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke(); }
      textC(ctx, (hot ? '▶ ' : '') + dests[i], cx, 136, (hot ? 'bold 14px' : '13px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  } else if (kind === 'docs') {
    var sel2 = (typeof page._sel === 'number') ? page._sel : 0;
    var proc = PROCS[sel2], docs = proc.docs, marks = page._marks || [];
    var cur = page._idx || 0, done2 = marks.filter(Boolean).length;
    // procedure sign, lowered, top left
    line(ctx, 0, 14, 452, 14, 2.4, 'rgba(64,255,94,0.55)');
    hangingSign(ctx, sel2, 58, 26, 18, true, done2, docs.length);
    // big envelope, open flap, papers coming out one by one
    var ex = 262, ey = 196;
    poly(ctx, [[ex - 118, ey - 66], [ex, ey - 118], [ex + 118, ey - 66]], 2.2, C_DIM);
    for (i = docs.length - 1; i >= 0; i--) {
      if (i === cur) continue;
      var px = ex - 84 + i * 42, py = ey - 58 - (marks[i] ? 26 : 8);
      rr(ctx, px - 27, py - 44, 54, 76, 4);
      ctx.fillStyle = marks[i] ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = marks[i] ? C_MD : C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
      for (var ln = 0; ln < 3; ln++) line(ctx, px - 18, py - 28 + ln * 12, px + 18, py - 28 + ln * 12, 1.3, 'rgba(64,255,94,0.45)');
      if (marks[i]) { ring(ctx, px + 12, py + 14, 11, 2.2, C_HI); textC(ctx, '済', px + 12, py + 18, 'bold 12px sans-serif', C_HI); }
      var dnm = docs[i], dsz = textW(dnm, 10) > 52 ? 8 : 10;
      textC(ctx, dnm, px, py + 44, dsz + 'px sans-serif', marks[i] ? C_MD : C_DIM);
    }
    // current paper raised largest in front of the envelope
    var cxp = ex, cyp = ey - 84;
    rr(ctx, cxp - 46, cyp - 52, 92, 104, 5);
    ctx.fillStyle = '#0a2f16'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 4; i++) line(ctx, cxp - 32, cyp - 24 + i * 15, cxp + 32, cyp - 24 + i * 15, 1.5, 'rgba(125,255,158,0.55)');
    if (marks[cur]) { ring(ctx, cxp + 24, cyp + 30, 15, 2.6, C_HI); textC(ctx, '済', cxp + 24, cyp + 36, 'bold 16px sans-serif', C_HI); }
    textC(ctx, docs[cur], cxp, cyp - 36, 'bold ' + (textW(docs[cur], 15) > 88 ? 12 : 15) + 'px sans-serif', C_HI);
    // envelope body over the paper bottoms
    fillPoly(ctx, [[ex - 118, ey - 66], [ex + 118, ey - 66], [ex + 118, ey + 26], [ex - 118, ey + 26]], C_FILL);
    poly(ctx, [[ex - 118, ey - 66], [ex + 118, ey - 66], [ex + 118, ey + 26], [ex - 118, ey + 26]], 2.4, C_MD, true);
    poly(ctx, [[ex - 118, ey - 66], [ex, ey - 6], [ex + 118, ey - 66]], 1.8, 'rgba(64,255,94,0.55)');
    textC(ctx, proc.name + ' ・ ' + done2 + ' / ' + docs.length + ' 点確認済', ex, ey + 20, 'bold 13px sans-serif', C_HI);
    if (done2 >= docs.length) textC(ctx, '全部そろいました', ex, 34, 'bold 16px sans-serif', C_HI);
  } else {
    var sel3 = (typeof page._sel === 'number') ? page._sel : 0;
    var waiting = !!page._waiting, elapsed = page._elapsed || 0;
    var mm = Math.floor(elapsed / 60), ss = elapsed % 60;
    var clock = (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
    // ticket machine on the left: body, screen, slot, button
    rr(ctx, 34, 44, 118, 168, 12);
    ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, 52, 62, 82, 44, 6);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    textC(ctx, '番号札', 93, 80, '11px sans-serif', C_DIM);
    textC(ctx, '0' + (sel3 + 1), 93, 100, 'bold 20px sans-serif', C_HI);
    line(ctx, 56, 132, 130, 132, 4, C_MD);
    ring(ctx, 93, 162, 17, 2.4, waiting ? C_HI : C_DIM);
    if (waiting) disc(ctx, 93, 162, 7, C_HI);
    textC(ctx, waiting ? '待ち中' : '発券', 93, 198, '12px sans-serif', waiting ? C_HI : C_DIM);
    // enlarged number ticket coming out of the slot, right side
    var tx = 300, ty = 118;
    if (waiting) for (i = 1; i <= 3; i++) arc(ctx, tx, ty, 66 + i * 16, -0.7, 0.7, 2, 'rgba(125,255,158,' + (0.55 - i * 0.13) + ')');
    rr(ctx, tx - 92, ty - 78, 184, 156, 10);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 9; i++) disc(ctx, tx - 80 + i * 20, ty - 62, 2.4, 'rgba(64,255,94,0.5)');
    textC(ctx, PROCS[sel3].name, tx, ty - 38, 'bold 16px sans-serif', C_MD);
    textC(ctx, clock, tx, ty + 22, 'bold 52px monospace', C_HI);
    textC(ctx, waiting ? '番号を待っています' : 'まだ待っていません', tx, ty + 50, '13px sans-serif', waiting ? C_HI : C_DIM);
    // the three actions as objects along the counter: clock, bell, stamp
    var act = page._act || 0;
    var acts = ['待ち開始/停止', '呼ばれた', '完了を記録'];
    for (i = 0; i < 3; i++) {
      var ax = 196 + i * 104, ahot = act === i;
      if (ahot) ring(ctx, ax, 214, 15, 2.2, C_HI);
      if (i === 0) {
        ring(ctx, ax, 214, 10, 2, ahot ? C_HI : C_DIM);
        line(ctx, ax, 214, ax, 207, 2, ahot ? C_HI : C_DIM);
        line(ctx, ax, 214, ax + 6, 217, 2, ahot ? C_HI : C_DIM);
      } else if (i === 1) {
        arc(ctx, ax, 218, 10, Math.PI, Math.PI * 2, 2.2, ahot ? C_HI : C_DIM);
        line(ctx, ax - 12, 218, ax + 12, 218, 2.2, ahot ? C_HI : C_DIM);
        disc(ctx, ax, 204, 2.6, ahot ? C_HI : C_DIM);
      } else {
        ring(ctx, ax, 214, 10, 2.2, ahot ? C_HI : C_DIM);
        textC(ctx, '済', ax, 218, 'bold 11px sans-serif', ahot ? C_HI : C_DIM);
      }
    }
    var recs2 = st.records ? st.records.length : 0;
    text(ctx, '記録' + recs2 + '件', 10, 24, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
