import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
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

var CW_NAMES=['饺子数数','雪花方向','冬至问答','包饺子步骤','冬至算数',
 '汤圆数数','梅花方向','腊八问答','熬腊八粥步骤','年货算数',
 '雪人数数','灯笼方向','民俗问答','做年糕步骤','压岁钱算数',
 '红灯笼数数','归家方向','诗词问答','贴窗花步骤','冬至记录'];
var CW_POS=[[48,92],[96,68],[150,54],[206,46],[262,46],[318,54],[368,70],[408,96],
 [414,140],[366,168],[292,182],[210,186],[128,176],[52,150],[118,120],[186,104],
 [262,108],[332,124],[160,148],[246,146]];
function cwDumpling(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-17,8],[-15,-2],[-9,-8],[-3,-11],[4,-11],[10,-8],[15,-2],[17,8]],2.4,c,true);
 line(ctx,-17,8,17,8,2.2,c);
 arc(ctx,-11,-4,4,Math.PI*1.1,Math.PI*1.9,1.8,c);
 arc(ctx,-4,-7,4,Math.PI*1.1,Math.PI*1.9,1.8,c);
 arc(ctx,4,-7,4,Math.PI*1.1,Math.PI*1.9,1.8,c);
 arc(ctx,11,-4,4,Math.PI*1.1,Math.PI*1.9,1.8,c);
 disc(ctx,0,3,2,c); ctx.restore(); }
function cwSnow(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 for(k=0;k<6;k++){ var a=k*Math.PI/3,ex=Math.cos(a)*16,ey=Math.sin(a)*16;
  line(ctx,0,0,ex,ey,2.4,c);
  line(ctx,Math.cos(a)*9,Math.sin(a)*9,Math.cos(a-0.6)*14,Math.sin(a-0.6)*14,1.9,c);
  line(ctx,Math.cos(a)*9,Math.sin(a)*9,Math.cos(a+0.6)*14,Math.sin(a+0.6)*14,1.9,c);
  disc(ctx,ex,ey,2,c); }
 ring(ctx,0,0,4,2.1,c); ctx.restore(); }
function cwLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-20,0,-13,2.2,c); poly(ctx,[[-7,-13],[7,-13],[7,-9],[-7,-9]],2.2,c,true);
 ctx.save(); ctx.scale(1.25,1); ring(ctx,0,2,11,2.4,c); ctx.restore();
 arc(ctx,0,2,13,Math.PI*0.62,Math.PI*1.38,1.8,c);
 arc(ctx,0,2,13,Math.PI*1.62,Math.PI*2.38,1.8,c);
 line(ctx,0,-9,0,13,1.7,c); disc(ctx,0,2,2.4,c);
 poly(ctx,[[-6,13],[6,13],[6,17],[-6,17]],2.1,c,true);
 line(ctx,-4,17,-4,23,1.9,c); line(ctx,0,17,0,25,1.9,c); line(ctx,4,17,4,23,1.9,c);
 disc(ctx,0,26,2,c); ctx.restore(); }
function cwPlum(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 for(k=0;k<5;k++){ var a=-Math.PI/2+k*Math.PI*2/5;
  ring(ctx,Math.cos(a)*8,Math.sin(a)*8,6,2.2,c); }
 disc(ctx,0,0,2.6,c);
 for(k=0;k<5;k++){ var a2=-Math.PI/2+k*Math.PI*2/5+0.4;
  line(ctx,0,0,Math.cos(a2)*5,Math.sin(a2)*5,1.6,c);
  disc(ctx,Math.cos(a2)*6,Math.sin(a2)*6,1.5,c); }
 ctx.restore(); }
function cwBowl(ctx,x,y,s,c,balls){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,-4,17,Math.PI*0.06,Math.PI*0.94,2.5,c);
 line(ctx,-17,-4,17,-4,2.3,c); line(ctx,-8,12,8,12,2.2,c);
 line(ctx,-6,12,-7,16,2,c); line(ctx,6,12,7,16,2,c); line(ctx,-10,16,10,16,2.1,c);
 if(balls){ ring(ctx,-9,-8,5.4,2.1,c); ring(ctx,1,-10,5.8,2.1,c); ring(ctx,10,-7,5,2.1,c);
  disc(ctx,-9,-8,1.6,c); disc(ctx,1,-10,1.6,c); }
 steam(ctx,-7,-15,9,c,1.9); steam(ctx,6,-16,9,c,1.9); ctx.restore(); }
function cwSnowman(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,10,12,2.4,c); ring(ctx,0,-8,8.5,2.4,c);
 disc(ctx,-3,-10,1.7,c); disc(ctx,3,-10,1.7,c);
 poly(ctx,[[0,-7],[9,-5],[0,-4]],2,c,true);
 arc(ctx,0,-3,4,Math.PI*0.2,Math.PI*0.8,1.8,c);
 line(ctx,-8,-1,8,-1,2.6,c); poly(ctx,[[5,-1],[9,7],[5,9],[3,1]],2,c,true);
 disc(ctx,0,6,2,c); disc(ctx,0,12,2,c);
 line(ctx,-11,6,-19,-3,2.3,c); line(ctx,-19,-3,-22,-8,1.9,c); line(ctx,-19,-3,-15,-9,1.9,c);
 line(ctx,11,6,19,-2,2.3,c); line(ctx,19,-2,22,-7,1.9,c);
 line(ctx,-14,22,14,22,2.1,c); ctx.restore(); }
function cwCake(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-15,12],[15,12],[13,2],[-13,2]],2.4,c,true);
 poly(ctx,[[-12,2],[12,2],[10,-7],[-10,-7]],2.3,c,true);
 poly(ctx,[[-9,-7],[9,-7],[7,-15],[-7,-15]],2.2,c,true);
 disc(ctx,-6,7,2,c); disc(ctx,5,7,2,c); disc(ctx,-3,-2,1.9,c); disc(ctx,6,-3,1.9,c);
 disc(ctx,0,-11,2.2,c); line(ctx,-17,16,17,16,2.2,c); ctx.restore(); }
function cwPacket(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-11,-17],[11,-17],[11,17],[-11,17]],2.4,c,true);
 poly(ctx,[[-11,-17],[0,-9],[11,-17]],2.1,c);
 ring(ctx,0,4,8,2.2,c);
 textC(ctx,'福',0,10,'bold 13px sans-serif',c);
 disc(ctx,-11,-17,2,c); disc(ctx,11,-17,2,c); ctx.restore(); }
function cwCut(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-18],[18,0],[0,18],[-18,0]],2.4,c,true);
 poly(ctx,[[0,-11],[11,0],[0,11],[-11,0]],1.9,c,true);
 cwPlum(ctx,0,0,0.55,c);
 disc(ctx,0,-18,2.2,c); disc(ctx,18,0,2.2,c); disc(ctx,0,18,2.2,c); disc(ctx,-18,0,2.2,c);
 ctx.restore(); }
function cwPot(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-16,-4],[16,-4],[13,13],[-13,13]],2.4,c,true);
 arc(ctx,0,-4,16,Math.PI*1.08,Math.PI*1.92,2.3,c);
 ring(ctx,0,-15,3.6,2.1,c);
 line(ctx,-16,2,16,2,1.8,c);
 disc(ctx,-7,7,2,c); disc(ctx,2,9,2,c); disc(ctx,9,6,1.8,c);
 line(ctx,-12,17,12,17,2.2,c);
 line(ctx,-7,13,-7,17,2,c); line(ctx,7,13,7,17,2,c);
 steam(ctx,-8,-18,8,c,1.8); steam(ctx,7,-18,8,c,1.8); ctx.restore(); }
function cwBasket(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,-6,15,Math.PI,0,2.4,c);
 poly(ctx,[[-17,-5],[17,-5],[13,15],[-13,15]],2.4,c,true);
 line(ctx,-16,3,16,3,1.9,c); line(ctx,-14,9,14,9,1.9,c);
 line(ctx,-8,-5,-6,15,1.7,c); line(ctx,0,-5,0,15,1.7,c); line(ctx,8,-5,6,15,1.7,c);
 ring(ctx,-7,-9,5,2.1,c); ring(ctx,6,-10,5.4,2.1,c); disc(ctx,6,-10,1.7,c);
 ctx.restore(); }
function cwBook(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-12],[-16,-16],[-16,13],[0,9]],2.3,c,true);
 poly(ctx,[[0,-12],[16,-16],[16,13],[0,9]],2.3,c,true);
 line(ctx,0,-12,0,9,2,c);
 line(ctx,-12,-9,-4,-7,1.7,c); line(ctx,-12,-3,-4,-1,1.7,c); line(ctx,-12,3,-4,5,1.7,c);
 line(ctx,4,-7,12,-9,1.7,c); line(ctx,4,-1,12,-3,1.7,c); line(ctx,4,5,12,3,1.7,c);
 ctx.restore(); }
function cwArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function cwPlus(ctx,c){ line(ctx,13,-19,13,-9,2.9,c); line(ctx,8,-14,18,-14,2.9,c);
 line(ctx,9,-3,17,-3,2.6,c); disc(ctx,20,-14,1.7,c); }
function cwSteps(ctx,c){ poly(ctx,[[-19,17],[-19,7],[-7,7],[-7,-2],[5,-2],[5,-11],[19,-11]],2.3,c);
 disc(ctx,-13,2,2.6,c); disc(ctx,-1,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-19,17,19,17,1.8,c); }
function cwDots(ctx,c){ disc(ctx,-15,-16,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-16,2.5,c); }
function cwGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  cwDumpling(ctx,-9,7,0.85,c); cwDumpling(ctx,10,8,0.78,c); cwDumpling(ctx,0,-7,0.8,c);
  line(ctx,-18,16,18,16,2.1,c); cwDots(ctx,c);
 }else if(i===1){ cwSnow(ctx,-3,-7,0.95,c); cwArrow(ctx,0,18,c);
 }else if(i===2){ arc(ctx,-4,8,16,Math.PI*0.05,Math.PI*0.95,2.4,c);
  line(ctx,-20,8,12,8,2.2,c); cwDumpling(ctx,-11,-1,0.62,c); cwDumpling(ctx,3,-2,0.62,c);
  steam(ctx,-10,-10,8,c,1.8);
  textC(ctx,'?',16,-9,'bold 17px sans-serif',c);
 }else if(i===3){ cwSteps(ctx,c); cwDumpling(ctx,-11,-13,0.66,c);
  line(ctx,10,-19,17,-10,2.6,c); disc(ctx,9,-20,2.4,c);
 }else if(i===4){ cwDumpling(ctx,-6,0,1.05,c); cwDumpling(ctx,-7,12,0.8,c); cwPlus(ctx,c);
 }else if(i===5){ cwBowl(ctx,-3,4,1,c,true); cwDots(ctx,c);
 }else if(i===6){ line(ctx,-16,14,-4,-2,3,c); line(ctx,-4,-2,6,-12,2.5,c);
  line(ctx,-8,4,-16,-6,2.2,c);
  cwPlum(ctx,9,-13,0.72,c); cwPlum(ctx,-14,-9,0.6,c); cwPlum(ctx,2,3,0.55,c);
  cwArrow(ctx,2,19,c);
 }else if(i===7){ cwBowl(ctx,-5,5,0.95,c,false);
  disc(ctx,-12,-2,2.2,c); disc(ctx,-4,-4,2.4,c); disc(ctx,4,-2,2.2,c);
  textC(ctx,'?',16,-10,'bold 16px sans-serif',c);
 }else if(i===8){ cwSteps(ctx,c); cwPot(ctx,-11,-12,0.62,c);
  disc(ctx,15,-16,2.3,c); steam(ctx,15,-18,7,c,1.8);
 }else if(i===9){ cwBasket(ctx,-6,3,0.95,c); cwPlus(ctx,c);
 }else if(i===10){ cwSnowman(ctx,-3,-1,0.92,c); cwDots(ctx,c);
 }else if(i===11){ cwLantern(ctx,-6,-6,0.95,c); cwArrow(ctx,2,19,c);
 }else if(i===12){ cwCut(ctx,-5,-2,0.95,c);
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===13){ cwSteps(ctx,c); cwCake(ctx,-11,-12,0.62,c);
  steam(ctx,13,-18,8,c,1.8); disc(ctx,13,-9,2.2,c);
 }else if(i===14){ cwPacket(ctx,-7,1,0.95,c); cwPlus(ctx,c);
 }else if(i===15){ cwLantern(ctx,-11,-4,0.78,c); cwLantern(ctx,9,-8,0.66,c);
  line(ctx,-18,-20,18,-22,1.9,c); cwDots(ctx,c);
 }else if(i===16){ poly(ctx,[[-16,-6],[0,-17],[16,-6]],2.6,c);
  poly(ctx,[[-12,-6],[12,-6],[12,15],[-12,15]],2.4,c,true);
  poly(ctx,[[-5,15],[-5,2],[5,2],[5,15]],2.2,c,true); disc(ctx,3,8,1.8,c);
  cwLantern(ctx,-15,2,0.45,c); cwArrow(ctx,4,20,c);
 }else if(i===17){ cwBook(ctx,-4,3,0.95,c); cwPlum(ctx,-14,-13,0.5,c);
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===18){ cwSteps(ctx,c); cwCut(ctx,-11,-13,0.6,c);
  poly(ctx,[[8,-19],[18,-19],[18,-9],[8,-9]],2,c,true);
  line(ctx,8,-14,18,-14,1.7,c); line(ctx,13,-19,13,-9,1.7,c);
 }else{ poly(ctx,[[-12,-17],[12,-17],[12,17],[-12,17]],w,c,true);
  line(ctx,-12,-12,12,-12,1.9,c); line(ctx,-12,12,12,12,1.9,c);
  cwDumpling(ctx,0,-4,0.72,c); cwSnow(ctx,0,9,0.42,c);
  poly(ctx,[[7,-17],[12,-17],[12,-9],[9,-12],[7,-9]],1.9,c,true); }
 ctx.restore(); }
function cwYard(ctx){ var k,x;
 fillPoly(ctx,[[0,58],[70,26],[382,26],[452,58],[452,74],[0,74]],C_FILL);
 poly(ctx,[[0,58],[70,26],[382,26],[452,58]],3,C_DIM);
 poly(ctx,[[0,74],[452,74]],2.2,C_DIM);
 for(k=0;k<15;k++){ x=26+k*29;
  arc(ctx,x,66,13,Math.PI*1.08,Math.PI*1.92,1.7,C_FAINT);
  line(ctx,x,40,x,60,1.3,C_FAINT); }
 for(k=0;k<12;k++){ x=44+k*34;
  arc(ctx,x,34,11,Math.PI*1.1,Math.PI*1.9,2,C_MD); }
 disc(ctx,226,20,3,C_HI); line(ctx,70,26,58,14,2.4,C_DIM); line(ctx,382,26,394,14,2.4,C_DIM);
 poly(ctx,[[26,196],[26,86],[86,86],[86,196]],1.8,C_FAINT,true);
 poly(ctx,[[366,196],[366,86],[426,86],[426,196]],1.8,C_FAINT,true);
 for(k=0;k<3;k++){ poly(ctx,[[36,98+k*32],[76,98+k*32],[76,120+k*32],[36,120+k*32]],1.6,C_DIM,true);
  line(ctx,56,98+k*32,56,120+k*32,1.4,C_FAINT); line(ctx,36,109+k*32,76,109+k*32,1.4,C_FAINT);
  poly(ctx,[[376,98+k*32],[416,98+k*32],[416,120+k*32],[376,120+k*32]],1.6,C_DIM,true);
  line(ctx,396,98+k*32,396,120+k*32,1.4,C_FAINT); line(ctx,376,109+k*32,416,109+k*32,1.4,C_FAINT); }
 poly(ctx,[[0,86],[120,104],[226,96],[332,104],[452,86]],1.7,C_FAINT);
 for(k=0;k<5;k++){ var lx=66+k*80,ly=98+((k%2)*7);
  cwLantern(ctx,lx,ly+16,0.62,k%2?C_DIM:C_MD); }
 line(ctx,452,120,404,96,3,C_DIM); line(ctx,420,104,398,84,2.4,C_DIM);
 line(ctx,428,110,414,88,2.2,C_DIM);
 cwPlum(ctx,396,82,0.8,C_MD); cwPlum(ctx,414,92,0.62,C_DIM); cwPlum(ctx,430,106,0.55,C_MD);
 cwSnowman(ctx,40,182,0.8,C_DIM);
 ctx.save(); ctx.translate(226,118);
 ring(ctx,0,14,34,2.6,C_DIM); ring(ctx,0,14,26,1.8,C_FAINT);
 for(k=0;k<12;k++){ var a=k*Math.PI/6;
  line(ctx,Math.cos(a)*8,14+Math.sin(a)*8,Math.cos(a)*33,14+Math.sin(a)*33,1.5,C_FAINT); }
 ring(ctx,0,14,8,2.2,C_MD); disc(ctx,0,14,2.8,C_HI);
 steam(ctx,-16,-16,20,C_DIM,2.1); steam(ctx,0,-20,24,C_MD,2.2); steam(ctx,16,-16,20,C_DIM,2.1);
 cwDumpling(ctx,-46,30,0.7,C_DIM); cwDumpling(ctx,46,30,0.7,C_DIM);
 arc(ctx,-58,44,30,Math.PI*1.12,Math.PI*1.88,1.9,C_FAINT);
 ctx.restore();
 for(k=0;k<40;k++){ var sx=10+((k*67)%432),sy=82+((k*47)%128);
  if(sy>196&&sx>140&&sx<312)continue;
  disc(ctx,sx,sy,k%5===0?2:1.3,k%4===0?C_DIM:C_FAINT); }
 wave(ctx,214,20,150,C_DIM,2,3); wave(ctx,214,302,432,C_DIM,2,3);
 cwSnow(ctx,150,206,0.55,C_DIM); cwSnow(ctx,304,206,0.55,C_DIM);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function cwWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); cwYard(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=CW_POS[i][0],py=CW_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,16,px,py-28); }
   cwGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'冬至',78,222,'bold 12px sans-serif',C_DIM); cwSnow(ctx,392,214,0.55,C_DIM);
  var nm=CW_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  cwYard(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); cwGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=CW_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=cwWrap(big||CW_NAMES[i],9),dl=cwWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
