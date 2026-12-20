import wx from 'wx';

// 광장시장 장보기 (KR35) 공용 라이브러리.
// 가게 데이터, 저장, 음성, 오류, 시장 골목 그림을 한곳에 둔다.
// 화면은 목록이 아니라 그림이다: 아치 천장 아래 원근 골목에 가게가
// 간판과 김과 음식 그림으로 늘어서고, 고른 가게의 등불이 켜져 커진다.

export var KEY = 'gwangjangMarketV1';
export var SLUG = 'gwangjang-market';
export var VERSION = '1.1.0';

export var STALLS = ['빈대떡', '마약김밥', '육회', '순대', '어묵', '떡볶이'];
export var CONFIRMS = ['샀다', '가격을 확인했다', '포장했다', '가방에 넣었다'];

export function defState() {
  return { selected: 0, checks: {}, records: [] };
}

export function load(page) {
  try {
    var v = wx.getStorageSync(KEY);
    if (v) return (typeof v === 'string') ? JSON.parse(v) : v;
  } catch (e) { if (page) fail(page, 'E5002', 'storage read'); }
  return defState();
}

export function save(page, st) {
  try { wx.setStorageSync(KEY, st); } catch (e) { if (page) fail(page, 'E5001', 'storage write'); }
}

export function fail(page, code, orig) {
  try {
    var st = null;
    try {
      var v = wx.getStorageSync(KEY);
      if (v) st = (typeof v === 'string') ? JSON.parse(v) : v;
    } catch (e2) {}
    if (!st) st = defState();
    st.lastError = { code: code, slug: SLUG, version: VERSION, orig: String(orig).slice(0, 60) };
    try { wx.setStorageSync(KEY, st); } catch (e3) {}
  } catch (e) {}
  if (page) page.setData({ evt: code + ' ' + String(orig).slice(0, 40) });
}

export function speak(page, text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
    speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
    return true;
  } catch (e) { fail(page, 'E3005', 'speak'); return false; }
}

export function nav(page, url) {
  try { wx.navigateTo({ url: url }); } catch (e) { fail(page, 'E8001', 'navigate'); }
}

export function back(page) {
  try { wx.navigateBack(); } catch (e) { fail(page, 'E8001', 'back'); }
}

// ---- 캔버스 그림 공용 ----
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.5)';
export var C_FAINT = 'rgba(64,255,94,0.24)';
export var C_BG = '#020d05';

export function canvas(page, id) {
  try {
    var ctx = wx.createCanvasContext(id);
    return ctx || null;
  } catch (e) { return null; }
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

export function textW(text, size) {
  var w = 0;
  for (var i = 0; i < text.length; i++) {
    var c = text.charCodeAt(i);
    w += (c > 0x1100) ? size : size * 0.55;
  }
  return w;
}

export function textC(ctx, text, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color;
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  ctx.fillText(text, cx - textW(text, size) / 2, y);
}

export function textL(ctx, text, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function textR(ctx, text, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color;
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  ctx.fillText(text, x - textW(text, size), y);
}

// 김: 카운터 위로 오르는 물결 세 줄기.
export function steam(ctx, cx, cy, s, color) {
  ctx.strokeStyle = color || C_DIM; ctx.lineWidth = Math.max(1.2, s * 0.05);
  for (var i = -1; i <= 1; i++) {
    var x = cx + i * s * 0.42;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.quadraticCurveTo(x - s * 0.18, cy - s * 0.34, x, cy - s * 0.62);
    ctx.quadraticCurveTo(x + s * 0.18, cy - s * 0.9, x, cy - s * 1.18);
    ctx.stroke();
  }
}

// 등불: 세로로 길쭉한 종이 등불. lit이면 속이 차오르고 빛무리가 번진다.
export function lantern(ctx, cx, cy, r, lit) {
  if (lit) {
    ctx.strokeStyle = 'rgba(125,255,158,0.20)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.75, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.32)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.38, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.25);
  ctx.quadraticCurveTo(cx + r * 1.05, cy - r * 0.7, cx + r * 0.92, cy);
  ctx.quadraticCurveTo(cx + r * 1.05, cy + r * 0.7, cx, cy + r * 1.25);
  ctx.quadraticCurveTo(cx - r * 1.05, cy + r * 0.7, cx - r * 0.92, cy);
  ctx.quadraticCurveTo(cx - r * 1.05, cy - r * 0.7, cx, cy - r * 1.25);
  if (lit) { ctx.fillStyle = 'rgba(125,255,158,0.82)'; ctx.fill(); }
  else { ctx.fillStyle = 'rgba(10,42,18,0.75)'; ctx.fill(); }
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = lit ? 1.8 : 1.2; ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(4,32,12,0.55)' : C_FAINT; ctx.lineWidth = 1;
  for (var i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * r * 0.45, cy - r * 1.08);
    ctx.quadraticCurveTo(cx + i * r * 0.62, cy, cx + i * r * 0.45, cy + r * 1.08);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.4, cy - r * 1.25); ctx.lineTo(cx + r * 0.4, cy - r * 1.25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r * 0.4, cy + r * 1.25); ctx.lineTo(cx + r * 0.4, cy + r * 1.25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.25); ctx.lineTo(cx, cy + r * 1.62); ctx.stroke();
}

// 음식 그림: 가게마다 모양이 다르다. s는 반지름 어림.
export function drawFood(ctx, idx, cx, cy, s, lit) {
  var main = lit ? C_HI : C_MD;
  var soft = lit ? 'rgba(125,255,158,0.30)' : 'rgba(64,255,94,0.18)';
  ctx.lineWidth = Math.max(1.3, s * 0.07);
  if (idx === 0) {
    // 빈대떡: 둥근 전 한 장과 뒤집개, 가장자리 바삭한 점들.
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.62, 0, Math.PI * 2);
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = main;
    var pts = [[-0.4,-0.3],[0.1,-0.45],[0.45,-0.1],[-0.15,0.05],[0.3,0.35],[-0.45,0.3],[0.02,0.5]];
    for (var i = 0; i < pts.length; i++) {
      ctx.beginPath(); ctx.arc(cx + pts[i][0] * s, cy + pts[i][1] * s, Math.max(1.4, s * 0.07), 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = main; ctx.lineWidth = Math.max(1.6, s * 0.09);
    ctx.beginPath(); ctx.moveTo(cx + s * 0.55, cy + s * 0.55); ctx.lineTo(cx + s * 1.25, cy + s * 1.15); ctx.stroke();
    rr(ctx, cx + s * 0.28, cy + s * 0.3, s * 0.55, s * 0.4, 3); ctx.stroke();
  } else if (idx === 1) {
    // 마약김밥: 잘린 단면 세 개, 가운데 소용돌이.
    var offs = [[-0.62, 0.28], [0.05, -0.3], [0.68, 0.3]];
    for (var j = 0; j < 3; j++) {
      var x = cx + offs[j][0] * s, y = cy + offs[j][1] * s, r = s * 0.52;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main;
      ctx.lineWidth = Math.max(1.6, s * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0.4, Math.PI * 1.7);
      ctx.strokeStyle = main; ctx.stroke();
      ctx.fillStyle = main;
      ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, s * 0.08), 0, Math.PI * 2); ctx.fill();
    }
  } else if (idx === 2) {
    // 육회: 넓은 접시에 고기 가닥과 노른자.
    ctx.beginPath();
    ctx.moveTo(cx - s * 1.15, cy + s * 0.25);
    ctx.quadraticCurveTo(cx, cy + s * 0.95, cx + s * 1.15, cy + s * 0.25);
    ctx.quadraticCurveTo(cx, cy - s * 0.28, cx - s * 1.15, cy + s * 0.25);
    ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main; ctx.stroke();
    ctx.strokeStyle = main; ctx.lineWidth = Math.max(1.5, s * 0.09);
    for (var k = 0; k < 5; k++) {
      var yy = cy - s * 0.28 + k * s * 0.2;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.78, yy);
      ctx.quadraticCurveTo(cx - s * 0.2, yy - s * 0.16, cx + s * 0.35, yy);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx + s * 0.52, cy - s * 0.05, s * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = lit ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.55)'; ctx.fill();
    ctx.strokeStyle = main; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.4, cy - s * 0.9); ctx.lineTo(cx + s * 1.05, cy - s * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.62, cy - s * 0.95); ctx.lineTo(cx + s * 1.12, cy - s * 0.38); ctx.stroke();
  } else if (idx === 3) {
    // 순대: 이어진 고리 세 토막과 김.
    for (var m = 0; m < 3; m++) {
      var lx = cx - s * 0.72 + m * s * 0.72;
      ctx.beginPath();
      ctx.moveTo(lx - s * 0.34, cy + s * 0.32);
      ctx.quadraticCurveTo(lx - s * 0.4, cy - s * 0.5, lx, cy - s * 0.52);
      ctx.quadraticCurveTo(lx + s * 0.4, cy - s * 0.5, lx + s * 0.34, cy + s * 0.32);
      ctx.quadraticCurveTo(lx, cy + s * 0.55, lx - s * 0.34, cy + s * 0.32);
      ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main; ctx.stroke();
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx - s * 0.3, cy - s * 0.05);
      ctx.quadraticCurveTo(lx, cy + s * 0.12, lx + s * 0.3, cy - s * 0.05);
      ctx.stroke();
      ctx.fillStyle = main;
      ctx.beginPath(); ctx.arc(lx, cy - s * 0.52, Math.max(1.5, s * 0.07), 0, Math.PI * 2); ctx.fill();
    }
  } else if (idx === 4) {
    // 어묵: 컵에 꽂힌 꼬치 세 개, 물결 어묵.
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.72, cy + s * 0.05);
    ctx.lineTo(cx - s * 0.52, cy + s * 0.95);
    ctx.lineTo(cx + s * 0.52, cy + s * 0.95);
    ctx.lineTo(cx + s * 0.72, cy + s * 0.05);
    ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.72, cy + s * 0.05);
    ctx.quadraticCurveTo(cx, cy + s * 0.32, cx + s * 0.72, cy + s * 0.05);
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.1; ctx.stroke();
    for (var n = -1; n <= 1; n++) {
      var sx = cx + n * s * 0.42;
      ctx.strokeStyle = main; ctx.lineWidth = Math.max(1.5, s * 0.08);
      ctx.beginPath(); ctx.moveTo(sx, cy + s * 0.3); ctx.lineTo(sx + n * s * 0.16, cy - s * 1.05); ctx.stroke();
      ctx.strokeStyle = lit ? C_HI : C_MD; ctx.lineWidth = Math.max(2, s * 0.13);
      ctx.beginPath();
      ctx.moveTo(sx + n * s * 0.05, cy - s * 0.18);
      ctx.quadraticCurveTo(sx - s * 0.22, cy - s * 0.42, sx + n * s * 0.1, cy - s * 0.62);
      ctx.quadraticCurveTo(sx + s * 0.3, cy - s * 0.8, sx + n * s * 0.15, cy - s * 0.98);
      ctx.stroke();
    }
  } else {
    // 떡볶이: 그릇에 원통 떡이 쌓이고 양념이 빛난다.
    ctx.beginPath();
    ctx.moveTo(cx - s * 1.12, cy + s * 0.05);
    ctx.quadraticCurveTo(cx - s * 0.95, cy + s * 0.85, cx, cy + s * 0.88);
    ctx.quadraticCurveTo(cx + s * 0.95, cy + s * 0.85, cx + s * 1.12, cy + s * 0.05);
    ctx.quadraticCurveTo(cx, cy - s * 0.3, cx - s * 1.12, cy + s * 0.05);
    ctx.fillStyle = soft; ctx.fill(); ctx.strokeStyle = main; ctx.stroke();
    var cakes = [[-0.62,-0.28,-0.25],[0.0,-0.48,0.1],[0.62,-0.28,0.3],[-0.32,-0.05,0.35],[0.36,-0.08,-0.3]];
    for (var q = 0; q < cakes.length; q++) {
      var px = cx + cakes[q][0] * s, py = cy + cakes[q][1] * s, tilt = cakes[q][2] * s;
      ctx.strokeStyle = main; ctx.lineWidth = Math.max(1.5, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(px - s * 0.3, py + tilt * 0.4);
      ctx.lineTo(px + s * 0.3, py - tilt * 0.4);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(px - s * 0.3, py + tilt * 0.4, s * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = soft; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(px + s * 0.3, py - tilt * 0.4, s * 0.13, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = C_HI; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.42);
    ctx.quadraticCurveTo(cx, cy + s * 0.58, cx + s * 0.5, cy + s * 0.42); ctx.stroke();
  }
}

// 차양: 줄무늬와 물결 가장자리.
export function awning(ctx, x, y, w, h, lit) {
  var scallops = Math.max(4, Math.round(w / 26));
  var sw = w / scallops;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - w * 0.04, y + h);
  for (var i = scallops - 1; i >= 0; i--) {
    var sx = x + w * 0.04 + i * (w * 0.92 / scallops);
    var ex = sx + (w * 0.92 / scallops);
    ctx.quadraticCurveTo((sx + ex) / 2, y + h + h * 0.42, sx, y + h);
  }
  ctx.closePath();
  ctx.fillStyle = lit ? 'rgba(29,107,51,0.85)' : 'rgba(10,42,18,0.8)';
  ctx.fill();
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = lit ? 1.8 : 1.2; ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(125,255,158,0.55)' : C_FAINT; ctx.lineWidth = 1.1;
  for (var j = 1; j < scallops; j++) {
    var lx = x + j * sw;
    ctx.beginPath(); ctx.moveTo(lx, y + 2); ctx.lineTo(lx - w * 0.02, y + h - 1); ctx.stroke();
  }
}

// 가게 한 채: 간판, 차양, 등불 둘, 카운터, 음식, 확인 등불 네 개.
// cx는 가운데, baseY는 카운터 바닥, w는 가게 너비.
export function drawStall(ctx, idx, cx, baseY, w, lit, checks) {
  var top = baseY - w * 1.02;
  if (lit) {
    ctx.strokeStyle = 'rgba(125,255,158,0.16)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, baseY - w * 0.48, w * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.26)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, baseY - w * 0.48, w * 0.52, 0, Math.PI * 2); ctx.stroke();
  }
  // 기둥
  ctx.strokeStyle = lit ? C_MD : C_DIM; ctx.lineWidth = Math.max(1.4, w * 0.016);
  ctx.beginPath(); ctx.moveTo(cx - w * 0.47, top + w * 0.2); ctx.lineTo(cx - w * 0.47, baseY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + w * 0.47, top + w * 0.2); ctx.lineTo(cx + w * 0.47, baseY); ctx.stroke();
  // 간판
  var signW = w * 0.74, signH = w * 0.23;
  rr(ctx, cx - signW / 2, top - signH * 0.55, signW, signH, Math.max(3, w * 0.04));
  ctx.fillStyle = lit ? 'rgba(29,107,51,0.95)' : 'rgba(6,26,12,0.9)'; ctx.fill();
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = lit ? 2 : 1.2; ctx.stroke();
  var nameSize = Math.max(9, Math.round(w * 0.135));
  textC(ctx, STALLS[idx], cx, top + signH * 0.22, 'bold ' + nameSize + 'px sans-serif', lit ? C_HI : C_MD);
  // 차양
  awning(ctx, cx - w * 0.54, top + w * 0.1, w * 1.08, w * 0.17, lit);
  // 등불 둘
  lantern(ctx, cx - w * 0.44, top + w * 0.42, w * 0.075, lit);
  lantern(ctx, cx + w * 0.44, top + w * 0.42, w * 0.075, lit);
  // 상인 그림자: 큰 가게에서만
  if (w > 130) {
  var hx = cx - w * 0.3, hy = baseY - w * 0.52;
  ctx.beginPath(); ctx.arc(hx, hy, w * 0.085, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(64,255,94,0.35)' : 'rgba(64,255,94,0.16)'; ctx.fill();
  ctx.strokeStyle = lit ? C_MD : C_DIM; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - w * 0.14, baseY - w * 0.2);
  ctx.quadraticCurveTo(hx, hy + w * 0.02, hx + w * 0.14, baseY - w * 0.2);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy - w * 0.02, w * 0.09, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  // 음식과 김
  drawFood(ctx, idx, cx + w * 0.1, baseY - w * 0.34, w * 0.21, lit);
  if (lit) steam(ctx, cx + w * 0.1, baseY - w * 0.56, w * 0.17, 'rgba(125,255,158,0.75)');
  // 카운터
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, baseY - w * 0.2);
  ctx.lineTo(cx + w * 0.5, baseY - w * 0.2);
  ctx.lineTo(cx + w * 0.45, baseY);
  ctx.lineTo(cx - w * 0.45, baseY);
  ctx.closePath();
  ctx.fillStyle = lit ? 'rgba(16,64,30,0.92)' : 'rgba(6,26,12,0.88)'; ctx.fill();
  ctx.strokeStyle = lit ? C_HI : C_DIM; ctx.lineWidth = lit ? 1.8 : 1.2; ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(125,255,158,0.5)' : C_FAINT; ctx.lineWidth = 1;
  for (var i = 1; i < 5; i++) {
    var px = cx - w * 0.45 + i * w * 0.18;
    ctx.beginPath(); ctx.moveTo(px, baseY - w * 0.19); ctx.lineTo(px, baseY - 2); ctx.stroke();
  }
  // 확인 등불 네 개: 카운터 앞면에 점으로 켜진다.
  for (var k = 0; k < 4; k++) {
    var dx = cx - w * 0.27 + k * w * 0.18;
    var dy = baseY - w * 0.1;
    var on = checks && k < checks;
    ctx.beginPath(); ctx.arc(dx, dy, Math.max(2.2, w * 0.028), 0, Math.PI * 2);
    if (on) { ctx.fillStyle = C_HI; ctx.fill(); }
    ctx.strokeStyle = on ? C_HI : C_DIM; ctx.lineWidth = 1.1; ctx.stroke();
  }
  if (lit) {
    // 바닥 빛 웅덩이
    ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.55, baseY + 5);
    ctx.quadraticCurveTo(cx, baseY + 15, cx + w * 0.55, baseY + 5);
    ctx.stroke();
  }
}

// 아치 천장: 겹겹의 아치와 소실점으로 모이는 골조.
export function drawArch(ctx, vpX, vpY, strength) {
  var i;
  for (i = 0; i < 5; i++) {
    var rx = 238 - i * 44, ry = 300 - i * 52, base = 318 - i * 18;
    ctx.strokeStyle = i === 0 ? 'rgba(64,255,94,0.4)' : 'rgba(64,255,94,' + (0.1 + i * 0.045) + ')';
    ctx.lineWidth = i === 0 ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(vpX - rx, base);
    ctx.quadraticCurveTo(vpX - rx, base - ry, vpX, base - ry);
    ctx.quadraticCurveTo(vpX + rx, base - ry, vpX + rx, base);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(64,255,94,0.16)'; ctx.lineWidth = 1;
  var ribs = [[-238, 120], [-200, 40], [-120, 8], [0, 2], [120, 8], [200, 40], [238, 120]];
  for (i = 0; i < ribs.length; i++) {
    ctx.beginPath();
    ctx.moveTo(vpX + ribs[i][0], ribs[i][1] + 14);
    ctx.lineTo(vpX, vpY);
    ctx.stroke();
  }
  if (strength) {
    // 천장 전구 줄
    ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, 66);
    ctx.quadraticCurveTo(240, 108, 462, 66);
    ctx.stroke();
    for (i = 0; i < 9; i++) {
      var t = i / 8;
      var bx = 18 + t * 444;
      var by = 66 + Math.sin(t * Math.PI) * 30;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by + 11, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(125,255,158,0.85)'; ctx.fill();
    }
  }
}

// 바닥: 원근 돌바닥 선.
export function drawFloor(ctx, vpX, vpY) {
  ctx.strokeStyle = 'rgba(64,255,94,0.15)'; ctx.lineWidth = 1;
  var xs = [-260, -170, -90, -30, 30, 90, 170, 260];
  for (var i = 0; i < xs.length; i++) {
    ctx.beginPath(); ctx.moveTo(vpX, vpY); ctx.lineTo(vpX + xs[i], 352); ctx.stroke();
  }
  var ys = [248, 266, 288, 316];
  for (var j = 0; j < ys.length; j++) {
    ctx.beginPath();
    ctx.moveTo(0, ys[j]);
    ctx.quadraticCurveTo(240, ys[j] + 9, 480, ys[j]);
    ctx.stroke();
  }
}

// 발자국 길: 아래 가운데에서 목표 가게까지.
export function footprints(ctx, x0, y0, x1, y1, n) {
  for (var i = 0; i < n; i++) {
    var t = n === 1 ? 0 : i / (n - 1);
    var x = x0 + (x1 - x0) * t + ((i % 2) ? 7 : -7) * (1 - t * 0.5);
    var y = y0 + (y1 - y0) * t;
    var s = 8 - t * 3.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 2) ? 0.35 : -0.35);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.3, s * 0.45, s * 0.55);
    ctx.quadraticCurveTo(0, s * 0.95, -s * 0.45, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.62, -s * 0.3, 0, -s);
    ctx.fillStyle = 'rgba(125,255,158,' + (0.85 - t * 0.35) + ')';
    ctx.fill();
    ctx.restore();
  }
}

export function bg(ctx) {
  ctx.fillStyle = C_BG; ctx.fillRect(0, 0, 480, 352);
  ctx.fillStyle = 'rgba(64,255,94,0.05)'; ctx.fillRect(0, 0, 480, 120);
  ctx.fillStyle = 'rgba(64,255,94,0.03)'; ctx.fillRect(0, 240, 480, 112);
}
