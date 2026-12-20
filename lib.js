import wx from 'wx';
// ---- keyup pairing ledger (Simulator: swipe sends keyup only; device sends down+up) ----
// keydown executes and is booked; the paired keyup is always swallowed, however long
// the press lasted (no time window). An orphan keyup (simulator swipe) executes.
// Auto-repeat keydowns do not re-execute. Ledger is module-level, shared across pages,
// so a keyup landing on the next page after Enter navigation is swallowed too.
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
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.55)';
export var C_FAINT = 'rgba(64,255,94,0.26)';
export var C_FILL = '#071f0d';
export var C_FILL2 = '#0d3317';
export var C_BG = '#020d05';
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function circ(ctx, x, y, r, fill, stroke, w) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.6; ctx.stroke(); }
}
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y);
}
export function textC(ctx, s, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(String(s), cx, y); ctx.textAlign = 'left';
}
export function textR(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'right';
  ctx.fillText(String(s), x, y); ctx.textAlign = 'left';
}
export function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n) : s; }
export function bg(ctx) { ctx.fillStyle = C_BG; ctx.fillRect(0, 0, 480, 352); }
export function head(ctx, title, sub, page) {
  text(ctx, title, 16, 28, 'bold 19px sans-serif', C_HI);
  if (sub) text(ctx, clip(sub, 44), 16, 46, (String(sub).length > 36 ? '10px' : '11px') + ' sans-serif', C_DIM);
  if (page && page._err) textR(ctx, page._err, 464, 28, 'bold 13px monospace', C_HI);
}
export function info(ctx, d) {
  if (!d) return;
  if (d.detail) textC(ctx, clip(d.detail, 40), 240, 284, '12px sans-serif', C_MD);
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 300, '11px sans-serif', C_DIM);
}
export function focusMark(ctx, page, n) {
  var f = (typeof page._focus === 'number') ? page._focus : 0;
  var seg = 452 / n, cx = 14 + seg * f + seg / 2;
  ctx.beginPath(); ctx.moveTo(cx - 7, 303); ctx.lineTo(cx + 7, 303); ctx.lineTo(cx, 310); ctx.closePath();
  ctx.fillStyle = C_HI; ctx.fill();
}
export function stamp(ctx, x, y, s, hot) {
  rr(ctx, x - 13, y - 13, 26, 26, 4);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.2 : 1.3; ctx.stroke();
  textC(ctx, s, x, y + 5, 'bold 13px sans-serif', hot ? C_HI : C_DIM);
}


// 동대문 안내 v1.1.0 공용 그리기.
// 화면은 가게 앞에 세워 둔 원단 롤의 벽이다. 여섯 코너는 저마다
// 무늬가 다른 롤로 서 있고, 고른 롤만 한 폭이 펼쳐져 내려온다.
// 확인 화면에서는 펼쳐진 천 위에 바느질 자국이 하나씩 생기고,
// 기록은 접어 쌓은 천 꾸러미로 남는다.
export var VERSION = '1.1.0';
var STALLS = ['원단 코너', '의류 코너', '액세서리 코너', '침구 코너', '부자재 코너', '가방 코너'];
var CONFIRMS = ['가격을 확인했다', '색상을 확인했다', '수량을 확인했다', '포장을 받았다'];

// 롤 하나의 무늬: 코너마다 천의 결이 다르다
function pattern(ctx, idx, x, y, w, h, hot) {
  var col = hot ? C_MD : C_FAINT;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  var i, j;
  if (idx === 0) { // 원단: 세로 줄무늬
    for (i = 0; i < 6; i++) line(ctx, x + 4 + i * (w - 8) / 5, y, x + 4 + i * (w - 8) / 5, y + h, 1.4, col);
  } else if (idx === 1) { // 의류: 옷걸이 실루엣 반복
    for (j = 0; j < 4; j++) {
      var cy = y + 16 + j * (h - 24) / 3;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, cy - 8); ctx.lineTo(x + 5, cy + 4); ctx.lineTo(x + w - 5, cy + 4); ctx.closePath();
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
      circ(ctx, x + w / 2, cy - 11, 3, null, col, 1.4);
    }
  } else if (idx === 2) { // 액세서리: 구슬 점
    for (j = 0; j < 7; j++) for (i = 0; i < 3; i++)
      circ(ctx, x + 7 + i * (w - 14) / 2 + (j % 2) * 4, y + 10 + j * (h - 18) / 6, 2.6, null, col, 1.4);
  } else if (idx === 3) { // 침구: 누빔 격자
    for (i = 0; i <= 3; i++) line(ctx, x + i * w / 3, y, x + i * w / 3, y + h, 1.3, col);
    for (j = 0; j <= 6; j++) line(ctx, x, y + j * h / 6, x + w, y + j * h / 6, 1.3, col);
    for (j = 0; j < 6; j++) for (i = 0; i < 3; i++)
      circ(ctx, x + (i + 0.5) * w / 3, y + (j + 0.5) * h / 6, 1.8, col, null);
  } else if (idx === 4) { // 부자재: 단추
    for (j = 0; j < 5; j++) {
      var by = y + 14 + j * (h - 26) / 4;
      circ(ctx, x + w / 2, by, 7, null, col, 1.6);
      circ(ctx, x + w / 2 - 2.6, by - 2.6, 1.3, col, null);
      circ(ctx, x + w / 2 + 2.6, by - 2.6, 1.3, col, null);
      circ(ctx, x + w / 2 - 2.6, by + 2.6, 1.3, col, null);
      circ(ctx, x + w / 2 + 2.6, by + 2.6, 1.3, col, null);
    }
  } else { // 가방: 가방 윤곽 반복
    for (j = 0; j < 3; j++) {
      var gy = y + 12 + j * (h - 20) / 2.4;
      rr(ctx, x + 5, gy, w - 10, 26, 4);
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + w / 2, gy, 8, Math.PI, 0);
      ctx.strokeStyle = col; ctx.stroke();
    }
  }
  ctx.restore();
}

// 세워 둔 롤: 위쪽 단면의 소용돌이 + 몸통
function roll(ctx, cx, top, w, h, idx, hot, checks) {
  var col = hot ? C_HI : C_DIM;
  rr(ctx, cx - w / 2, top, w, h, 7);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.13)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.6 : 1.7; ctx.stroke();
  pattern(ctx, idx, cx - w / 2 + 3, top + 14, w - 6, h - 20, hot);
  // 롤 단면 소용돌이
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var a = i / 40 * Math.PI * 4.6, r = (w / 2 - 3) * (i / 40);
    var x = cx + Math.cos(a) * r, y = top + 7 + Math.sin(a) * r * 0.34;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
  // 마친 확인은 롤 아래쪽 바느질 자국으로
  for (var c = 0; c < (checks || 0); c++)
    line(ctx, cx - w / 2 + 5, top + h - 8 - c * 7, cx + w / 2 - 5, top + h - 8 - c * 7, 2.2, C_HI);
}

function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '동대문 안내', d.status, page);
  // 가게 바닥선
  line(ctx, 10, 252, 470, 252, 1.6, C_FAINT);
  for (var f = 0; f < 12; f++) line(ctx, 18 + f * 40, 252, 10 + f * 40, 262, 1.1, 'rgba(64,255,94,0.16)');
  var checks = st.checks || {};
  for (var i = 0; i < 6; i++) {
    var cx = 52 + i * 62, hot = (i === idx);
    roll(ctx, cx, hot ? 58 : 76, hot ? 46 : 38, hot ? 194 : 176, i, hot, checks[String(i)] || 0);
    if (!hot) textC(ctx, STALLS[i].replace(' 코너', ''), cx, 272, '12px sans-serif', C_DIM);
  }
  // 기록 두루마리: 선택의 끝에 걸린 영수증 롤
  var rHot = (idx === 6);
  rr(ctx, 434, 84, 34, 150, 6);
  ctx.fillStyle = rHot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = rHot ? C_HI : C_DIM; ctx.lineWidth = rHot ? 2.6 : 1.7; ctx.stroke();
  for (var r = 0; r < 6; r++) line(ctx, 441, 104 + r * 18, 461, 104 + r * 18, 1.6, rHot ? C_MD : C_FAINT);
  circ(ctx, 451, 220, 6, null, rHot ? C_HI : C_DIM, 1.6);
  textC(ctx, '기록', 451, 272, (rHot ? 'bold ' : '') + '12px sans-serif', rHot ? C_HI : C_DIM);
  if (rHot) {
    textC(ctx, '장보기 기록 ' + ((st.records || []).length) + '건', 240, 292, 'bold 15px sans-serif', C_HI);
  } else {
    // 고른 롤 아래로 한 폭이 살짝 풀려 이름표가 된다
    var sx = 52 + idx * 62;
    ctx.beginPath();
    ctx.moveTo(sx - 23, 238); ctx.quadraticCurveTo(sx, 262, sx + 23, 238);
    ctx.lineTo(sx + 23, 252); ctx.quadraticCurveTo(sx, 274, sx - 23, 252);
    ctx.closePath();
    ctx.fillStyle = 'rgba(64,255,94,0.22)'; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
    textC(ctx, STALLS[idx], 240, 294, 'bold 20px sans-serif', C_HI);
  }
}

function drawDetail(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STALLS[sel], d.status, page);
  // 왼쪽에 선 롤, 오른쪽으로 펼쳐지는 천. 펼친 길이가 진행이다.
  roll(ctx, 66, 66, 52, 196, sel, true, 0);
  var x0 = 92, x1 = 452, reveal = 92 + 56 + n * 76; // 펼친 길이가 진행
  ctx.beginPath();
  ctx.moveTo(x0, 84);
  ctx.quadraticCurveTo((x0 + x1) / 2, 70, x1, 88);
  ctx.lineTo(x1, 240);
  ctx.quadraticCurveTo((x0 + x1) / 2, 256, x0, 244);
  ctx.closePath();
  ctx.fillStyle = 'rgba(64,255,94,0.09)'; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  pattern(ctx, sel, x0 + 6, 96, Math.max(10, reveal - x0 - 12), 132, true);
  line(ctx, reveal, 84, reveal, 244, 2.4, C_HI);
  // 확인 항목은 천 위 바느질 줄: 마친 줄은 굵게, 다음 줄은 점선
  for (var i = 0; i < 4; i++) {
    var y = 116 + i * 34;
    if (i < n) {
      ctx.setLineDash([]);
      line(ctx, x0 + 16, y, x0 + 16 + 250, y, 3, C_HI);
      circ(ctx, x0 + 278, y, 9, 'rgba(125,255,158,0.35)', C_HI, 2);
      line(ctx, x0 + 273, y, x0 + 277, y + 4, 2.2, C_HI);
      line(ctx, x0 + 277, y + 4, x0 + 284, y - 5, 2.2, C_HI);
    } else if (i === n) {
      ctx.setLineDash([6, 6]);
      line(ctx, x0 + 16, y, x0 + 16 + 250, y, 2.2, C_MD);
      ctx.setLineDash([]);
      circ(ctx, x0 + 278, y, 9, null, C_MD, 2);
    } else {
      ctx.setLineDash([3, 7]);
      line(ctx, x0 + 16, y, x0 + 16 + 250, y, 1.6, C_FAINT);
      ctx.setLineDash([]);
    }
  }
  var label = (n >= 4) ? '네 가지 모두 확인했습니다' : ('다음: ' + CONFIRMS[n]);
  textC(ctx, label, 262, 288, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '장보기 기록', d.status, page);
  line(ctx, 10, 252, 470, 252, 1.6, C_FAINT);
  // 뒤쪽 선반에 기대 선 롤들
  for (var b = 0; b < 7; b++) {
    rr(ctx, 34 + b * 62, 62, 34, 62, 6);
    ctx.strokeStyle = 'rgba(64,255,94,0.18)'; ctx.lineWidth = 1.4; ctx.stroke();
    circ(ctx, 51 + b * 62, 70, 7, null, 'rgba(64,255,94,0.18)', 1.3);
  }
  line(ctx, 10, 126, 470, 126, 1.4, 'rgba(64,255,94,0.18)');
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var cx = 58 + i * 73, has = i < last.length;
    var gi = has ? STALLS.indexOf(last[i].item) : -1;
    // 접어 쌓은 천 꾸러미
    for (var s = 0; s < 3; s++) {
      rr(ctx, cx - 31 + s * 3, 208 - s * 40, 62 - s * 6, 38, 6);
      ctx.fillStyle = has ? 'rgba(64,255,94,' + (0.10 + s * 0.05) + ')' : 'rgba(64,255,94,0.03)';
      ctx.fill();
      ctx.strokeStyle = has ? (s === 2 ? C_HI : C_MD) : C_FAINT;
      ctx.lineWidth = has ? 2 : 1.4; ctx.stroke();
    }
    if (has && gi >= 0) pattern(ctx, gi, cx - 22, 134, 44, 30, true);
    // 끈으로 묶기
    if (has) {
      line(ctx, cx, 124, cx, 246, 2, C_HI);
      circ(ctx, cx, 120, 6, null, C_HI, 2);
    }
    textC(ctx, has ? last[i].item.replace(' 코너', '') : '비어 있음', cx, 272, '11px sans-serif', has ? C_HI : C_DIM);
  }
  textC(ctx, '모두 ' + recs.length + '건', 240, 296, 'bold 14px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'detail') drawDetail(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
