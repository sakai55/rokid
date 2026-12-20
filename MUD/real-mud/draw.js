// draw.js —— 场景叠加 HUD 绘制语言（单色绿 480×352，canvas 绘制）。
// 界面从机制长出来：罗盘带 = 头朝向，门洞 = cardinal 出口，
// 物灵/蚀影/场景物都画出来，不用选择框/条目行俗套脸。
import wx from 'wx';
import { ERR } from './err.js';

export var HI = '#7dff9e', MD = '#2ee66b', DIM = '#1f9d4d',
  FAINT = '#0e4d26', BG = '#000000';
export var CW = 452, CH = 252;

export function ctxOf(id) {
  try {
    var ctx = wx.createCanvasContext(id);
    return ctx || null;
  } catch (e) { return null; }
}
export function flush(ctx) { try { if (ctx && ctx.flush) ctx.flush(); } catch (e) {} }

export function txt(ctx, str, x, y, font, color, align) {
  ctx.font = font; ctx.fillStyle = color;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(String(str), x, y);
}

// 按字宽折行（中文逐字），返回行数组。
export function wrap(ctx, str, font, maxW, maxLines) {
  ctx.font = font;
  var lines = [], cur = '';
  var s = String(str || '');
  for (var i = 0; i < s.length; i++) {
    var ch = s[i];
    if (ch === '\n') { lines.push(cur); cur = ''; continue; }
    if (ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; }
    else cur += ch;
    if (lines.length >= maxLines) break;
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && i < s.length - 1) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}
export function drawWrap(ctx, str, x, y, font, color, maxW, maxLines, lineH) {
  var lines = wrap(ctx, str, font, maxW, maxLines);
  for (var i = 0; i < lines.length; i++) txt(ctx, lines[i], x, y + i * lineH, font, color);
  return lines.length;
}

// 罗盘带：顶部横带，刻度随头朝向滚动，中心三角 = 正前方。
// headingDeg 为 null 时如实画「朝向 —」+ 裸码，不编造。
export function compassStrip(ctx, headingDeg, exits, y) {
  y = y || 16;
  ctx.strokeStyle = 'rgba(46,230,107,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(8, y + 10); ctx.lineTo(CW - 8, y + 10); ctx.stroke();
  var cx = CW / 2;
  if (headingDeg === null || headingDeg === undefined) {
    txt(ctx, '朝向 — ' + ERR.SENSOR_NA, cx, y, '10px monospace', DIM, 'center');
  } else {
    var names = { 0: '北', 45: '东北', 90: '东', 135: '东南', 180: '南', 225: '西南', 270: '西', 315: '西北' };
    for (var d = 0; d < 360; d += 15) {
      var rel = ((d - headingDeg + 540) % 360) - 180;
      if (Math.abs(rel) > 75) continue;
      var x = cx + rel * 2.6;
      var major = d % 45 === 0;
      ctx.strokeStyle = major ? MD : FAINT; ctx.lineWidth = major ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(x, y + (major ? 2 : 5)); ctx.lineTo(x, y + 10); ctx.stroke();
      if (major) txt(ctx, names[d], x, y - 6, 'bold 10px sans-serif', HI, 'center');
    }
    txt(ctx, Math.round(headingDeg) + '°', CW - 34, y, '10px monospace', DIM, 'center');
  }
  // 出口门洞在罗盘带上的标记（有出口的方向亮点）
  if (exits && headingDeg !== null && headingDeg !== undefined) {
    var degOf = { N: 0, E: 90, S: 180, W: 270 };
    for (var k in exits) {
      var rel2 = ((degOf[k] - headingDeg + 540) % 360) - 180;
      if (Math.abs(rel2) > 75) continue;
      var ex = cx + rel2 * 2.6;
      ctx.fillStyle = HI;
      ctx.beginPath(); ctx.arc(ex, y + 16, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = HI;
  ctx.beginPath();
  ctx.moveTo(cx - 5, y + 12); ctx.lineTo(cx + 5, y + 12); ctx.lineTo(cx, y + 19);
  ctx.closePath(); ctx.fill();
}

// 地平线 + 透视地面线（场景叠加感）
export function horizon(ctx, groundY) {
  ctx.strokeStyle = 'rgba(46,230,107,0.5)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(6, groundY); ctx.lineTo(CW - 6, groundY); ctx.stroke();
  ctx.strokeStyle = 'rgba(46,230,107,0.18)'; ctx.lineWidth = 1;
  for (var i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(CW / 2 + i * 18, groundY);
    ctx.lineTo(CW / 2 + i * 78, CH - 4);
    ctx.stroke();
  }
  [16, 34].forEach(function (dy) {
    ctx.beginPath(); ctx.moveTo(6, groundY + dy); ctx.lineTo(CW - 6, groundY + dy); ctx.stroke();
  });
}

// 门洞：cardinal 出口画成透光的门，带方向字；highlight = 当前选中。
export function door(ctx, x, y, h, dirZh, label, highlight, blink) {
  var w = h * 0.52;
  ctx.strokeStyle = highlight ? (blink ? HI : MD) : DIM;
  ctx.lineWidth = highlight ? 2.6 : 1.6;
  if (highlight) { ctx.fillStyle = 'rgba(125,255,158,0.15)'; ctx.fillRect(x - w, y - h, w * 2, h); }
  ctx.beginPath();
  ctx.moveTo(x - w, y); ctx.lineTo(x - w, y - h + w);
  ctx.arc(x, y - h + w, w, Math.PI, 0);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.strokeStyle = highlight ? MD : FAINT; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y); ctx.lineTo(x - w * 0.62, y - h + w);
  ctx.arc(x, y - h + w, w * 0.62, Math.PI, 0);
  ctx.lineTo(x + w * 0.62, y);
  ctx.stroke();
  txt(ctx, dirZh, x, y - h - 9, 'bold 13px sans-serif', highlight ? HI : MD, 'center');
  if (label) txt(ctx, label, x, y + 10, '9px sans-serif', highlight ? HI : DIM, 'center');
}

// 物灵：由物生出的小身影（圆头 + 斗篷 + 眼睛），脚下光晕。
export function npcFigure(ctx, x, y, h, color, blink) {
  ctx.strokeStyle = 'rgba(125,255,158,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(x, y, h * 0.42, h * 0.10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); // 斗篷
  ctx.moveTo(x, y - h);
  ctx.quadraticCurveTo(x + h * 0.40, y - h * 0.55, x + h * 0.34, y);
  ctx.lineTo(x - h * 0.34, y);
  ctx.quadraticCurveTo(x - h * 0.40, y - h * 0.55, x, y - h);
  ctx.stroke();
  ctx.fillStyle = color; // 头
  ctx.beginPath(); ctx.arc(x, y - h * 0.86, h * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BG; // 眼
  var ey = y - h * 0.86, eo = h * 0.06;
  if (!blink) {
    ctx.beginPath(); ctx.arc(x - eo, ey, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + eo, ey, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // 手中一字（补字的笔意）
  txt(ctx, '字', x + h * 0.34, y - h * 0.42, 'bold ' + Math.round(h * 0.30) + 'px sans-serif', HI, 'center');
}

// 蚀影：褪字的空影——虚线轮廓 + 散落的残笔。
export function shadowFigure(ctx, x, y, h, blink) {
  ctx.strokeStyle = blink ? MD : DIM; ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.quadraticCurveTo(x + h * 0.46, y - h * 0.5, x + h * 0.30, y);
  ctx.lineTo(x - h * 0.30, y);
  ctx.quadraticCurveTo(x - h * 0.46, y - h * 0.5, x, y - h);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = blink ? HI : MD;
  ctx.beginPath(); ctx.arc(x - h * 0.08, y - h * 0.80, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + h * 0.08, y - h * 0.80, 2.2, 0, Math.PI * 2); ctx.fill();
  // 残笔碎片
  ctx.strokeStyle = DIM; ctx.lineWidth = 1.6;
  [[-0.5, -0.6], [0.52, -0.35], [-0.44, -0.18]].forEach(function (p) {
    ctx.beginPath();
    ctx.moveTo(x + p[0] * h, y + p[1] * h);
    ctx.lineTo(x + p[0] * h + 7, y + p[1] * h + 3);
    ctx.stroke();
  });
}

// 场景物小图（按 scene 画标志物，非照片）
export function sceneProp(ctx, scene, x, y, s) {
  ctx.strokeStyle = MD; ctx.lineWidth = 2; ctx.lineCap = 'round';
  if (scene === 'park') { // 树 + 长椅
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - s * 0.78, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.6, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + s * 0.3, y - s * 0.6, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.45, y - s * 0.22); ctx.lineTo(x + s * 1.05, y - s * 0.22);
    ctx.moveTo(x + s * 0.5, y); ctx.lineTo(x + s * 0.5, y - s * 0.22);
    ctx.moveTo(x + s * 1.0, y); ctx.lineTo(x + s * 1.0, y - s * 0.22);
    ctx.moveTo(x + s * 0.45, y - s * 0.42); ctx.lineTo(x + s * 1.05, y - s * 0.42);
    ctx.stroke();
  } else if (scene === 'store') { // 货架
    ctx.strokeRect(x - s * 0.5, y - s, s, s);
    [0.33, 0.66].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * f); ctx.lineTo(x + s * 0.5, y - s * f); ctx.stroke();
    });
    for (var i = 0; i < 3; i++) {
      ctx.strokeRect(x - s * 0.4 + i * s * 0.3, y - s * 0.95, s * 0.18, s * 0.24);
      ctx.strokeRect(x - s * 0.38 + i * s * 0.3, y - s * 0.28, s * 0.18, s * 0.24);
    }
  } else if (scene === 'station') { // 站牌 + 时刻表
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s); ctx.stroke();
    ctx.strokeRect(x - s * 0.42, y - s, s * 0.84, s * 0.34);
    txt(ctx, '站', x, y - s * 0.83, 'bold ' + Math.round(s * 0.26) + 'px sans-serif', HI, 'center');
    ctx.strokeRect(x + s * 0.5, y - s * 0.8, s * 0.5, s * 0.8);
    for (var j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(x + s * 0.58, y - s * 0.68 + j * s * 0.17);
      ctx.lineTo(x + s * 0.92, y - s * 0.68 + j * s * 0.17);
      ctx.stroke();
    }
  } else if (scene === 'river') { // 石灯笼 + 水纹
    ctx.strokeRect(x - s * 0.2, y - s * 0.35, s * 0.4, s * 0.35);
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.35); ctx.lineTo(x, y - s * 0.55); ctx.stroke();
    ctx.strokeRect(x - s * 0.26, y - s * 0.85, s * 0.52, s * 0.3);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.38, y - s * 0.85); ctx.lineTo(x, y - s * 1.05);
    ctx.lineTo(x + s * 0.38, y - s * 0.85);
    ctx.stroke();
    ctx.fillStyle = HI;
    ctx.beginPath(); ctx.arc(x, y - s * 0.7, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = DIM;
    [-0.7, 0.55].forEach(function (off) {
      ctx.beginPath();
      ctx.moveTo(x + off * s, y - 2);
      ctx.quadraticCurveTo(x + off * s + 8, y - 7, x + off * s + 16, y - 2);
      ctx.stroke();
    });
  } else if (scene === 'indoor') { // 窗
    ctx.strokeRect(x - s * 0.42, y - s, s * 0.84, s);
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x, y);
    ctx.moveTo(x - s * 0.42, y - s * 0.5); ctx.lineTo(x + s * 0.42, y - s * 0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.4)';
    ctx.beginPath(); ctx.moveTo(x - s * 0.42, y); ctx.lineTo(x - s * 0.9, y + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.42, y); ctx.lineTo(x + s * 0.1, y + 14); ctx.stroke();
  } else { // street 邮筒
    ctx.strokeRect(x - s * 0.26, y - s * 0.85, s * 0.52, s * 0.85);
    ctx.beginPath(); ctx.arc(x, y - s * 0.85, s * 0.26, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.16, y - s * 0.68); ctx.lineTo(x + s * 0.16, y - s * 0.68); ctx.stroke();
    txt(ctx, '邮', x, y - s * 0.38, 'bold ' + Math.round(s * 0.3) + 'px sans-serif', HI, 'center');
    ctx.beginPath(); ctx.moveTo(x + s * 0.55, y); ctx.lineTo(x + s * 0.55, y - s * 0.95); ctx.stroke();
    ctx.strokeRect(x + s * 0.55, y - s * 0.95, s * 0.5, s * 0.26);
  }
}

// 气血/经验条（绘制，非选择框）
export function bar(ctx, x, y, w, frac, color) {
  ctx.strokeStyle = FAINT; ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 7);
  ctx.fillStyle = color || MD;
  var fw = Math.max(0, Math.min(1, frac)) * (w - 2);
  if (fw > 0) ctx.fillRect(x + 1, y + 1, fw, 5);
}

// 五动词环：底部一排动词字，选中者大字 + 光圈（焦点即指向）
export function verbRing(ctx, verbs, focus, y) {
  var n = verbs.length, step = CW / n;
  for (var i = 0; i < n; i++) {
    var x = step * i + step / 2, on = i === focus;
    if (on) {
      ctx.strokeStyle = HI; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(125,255,158,0.14)';
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
    }
    txt(ctx, verbs[i], x, y, (on ? 'bold 17px' : '14px') + ' sans-serif',
      on ? HI : DIM, 'center');
  }
}
