import wx from 'wx';

// 峨眉集合点 (DI118) 绘制库 v1.1.0
// 界面语言 = 峨眉山脊剖面：之字山路盘上山坡、云海横在半山，六处集合点是
// 山脊上六座小庙，选中的亮起光柱；指引页集合点是山顶灯塔，测到位置后一道
// 视线光束按真实八方位从佩戴者射向它；记录页是云海石阶，到达留脚印。
// 只动界面层：机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致。

export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_SLOPE = '#06220f';
export var C_SLOPE2 = '#0a2f16';

export function canvas(page, id) {
  try {
    var ctx = wx.createCanvasContext(id);
    return ctx || null;
  } catch (e) { return null; }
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
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function textW(s, size) {
  var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  return w;
}
export function textC(ctx, s, cx, y, font, color) {
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  text(ctx, s, cx - textW(s, size) / 2, y, font, color);
}
export function disc(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
}
export function ring(ctx, x, y, r, w, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// 云海：一排起伏的云弧横过画面
export function cloudSea(ctx, y, x0, x1, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  var x = x0, up = true;
  ctx.moveTo(x, y);
  while (x < x1) {
    var nx = Math.min(x + 34, x1);
    ctx.quadraticCurveTo(x + 17, y + (up ? -9 : 7), nx, y);
    x = nx; up = !up;
  }
  ctx.stroke();
}

// 小庙：双层飞檐 + 柱身 + 灯。s 为半宽，lit 时灯亮并有光晕
export function temple(ctx, x, y, s, lit, dim) {
  var c = lit ? C_HI : (dim ? C_DIM : C_MD);
  // 上檐
  poly(ctx, [[x - s, y - s * 1.15], [x - s * 0.55, y - s * 1.55], [x + s * 0.55, y - s * 1.55], [x + s, y - s * 1.15]], lit ? 2.6 : 1.8, c);
  line(ctx, x - s * 0.72, y - s * 1.15, x + s * 0.72, y - s * 1.15, lit ? 2.2 : 1.5, c);
  // 下檐
  poly(ctx, [[x - s * 1.15, y - s * 0.35], [x - s * 0.7, y - s * 0.72], [x + s * 0.7, y - s * 0.72], [x + s * 1.15, y - s * 0.35]], lit ? 2.6 : 1.8, c);
  // 柱身
  line(ctx, x - s * 0.62, y - s * 0.35, x - s * 0.62, y, lit ? 2.2 : 1.5, c);
  line(ctx, x + s * 0.62, y - s * 0.35, x + s * 0.62, y, lit ? 2.2 : 1.5, c);
  line(ctx, x - s * 0.8, y, x + s * 0.8, y, lit ? 2.4 : 1.6, c);
  if (lit) {
    disc(ctx, x, y - s * 0.52, s * 0.20, C_HI);
    ring(ctx, x, y - s * 0.52, s * 0.42, 1.4, 'rgba(125,255,158,0.55)');
    ring(ctx, x, y - s * 0.52, s * 0.68, 1.1, 'rgba(125,255,158,0.28)');
  } else {
    ring(ctx, x, y - s * 0.52, s * 0.16, 1.2, dim ? C_DIM : C_MD);
  }
}

// 松树剪影：干 + 三层横枝
export function pine(ctx, x, y, s, color) {
  line(ctx, x, y, x + s * 0.1, y - s * 1.15, 2.2, color);
  var rows = [[0.62, 0.95], [0.85, 0.68], [1.05, 0.42]];
  for (var i = 0; i < 3; i++) {
    var by = y - s * rows[i][0], hw = s * rows[i][1];
    poly(ctx, [[x - hw, by + s * 0.16], [x - hw * 0.4, by - s * 0.1], [x + s * 0.1, by - s * 0.16], [x + hw * 0.55, by - s * 0.08], [x + hw, by + s * 0.14]], 2.2, color);
  }
}

// 之字山路：两点之间盘折的石阶路（虚线踏步）
export function switchback(ctx, x0, y0, x1, y1, folds, color, w) {
  var pts = [], i;
  for (i = 0; i <= folds; i++) {
    var t = i / folds;
    var bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t;
    var off = (i === 0 || i === folds) ? 0 : ((i % 2 === 1) ? 36 : -36);
    pts.push([bx + off, by]);
  }
  // 路基
  poly(ctx, pts, w + 3.5, 'rgba(64,255,94,0.16)');
  poly(ctx, pts, w, color);
  // 踏步刻痕
  for (i = 0; i < pts.length - 1; i++) {
    for (var k = 1; k <= 3; k++) {
      var t2 = k / 4;
      var sx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t2;
      var sy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t2;
      line(ctx, sx - 4, sy + 3, sx + 4, sy - 3, 1.3, 'rgba(125,255,158,0.5)');
    }
  }
  return pts;
}

// 佩戴者：扶栏上山的人形（头 + 身 + 扶栏的手臂）
export function hiker(ctx, x, y, s, color) {
  ring(ctx, x, y - s * 1.55, s * 0.34, 2.4, color);
  line(ctx, x, y - s * 1.2, x - s * 0.12, y - s * 0.45, 2.6, color);          // 躯干
  line(ctx, x - s * 0.12, y - s * 0.45, x - s * 0.55, y, 2.4, color);          // 后腿
  line(ctx, x - s * 0.12, y - s * 0.45, x + s * 0.42, y - s * 0.28, 2.4, color); // 前腿迈步
  line(ctx, x + s * 0.42, y - s * 0.28, x + s * 0.5, y, 2.4, color);
  line(ctx, x - s * 0.05, y - s * 1.05, x + s * 0.78, y - s * 0.72, 2.4, color); // 手臂扶栏
}

// 脚印
export function footprint(ctx, x, y, s, color, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(flip ? 0.35 : -0.35);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, s * 0.95, s * 0.34, s * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 错误裸码印章（右上角，不遮主图）
export function errStamp(ctx, code) {
  if (!code) return;
  text(ctx, code, 452 - textW(code, 15) - 8, 22, 'bold 15px monospace', C_HI);
  line(ctx, 452 - textW(code, 15) - 10, 27, 444, 27, 1.6, C_MD);
}
