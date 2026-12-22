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

var DZ_NAMES=['饺子数数','汤圆方向','冬至问答','包饺子步骤','冬至算数',
 '汤圆数数','灯组方向','饺子问答','搓汤圆步骤','年糕算数',
 '羊肉数数','饺子方向','汤圆问答','煮饺子步骤','汤圆算数',
 '红豆数数','羊肉方向','年糕问答','贴窗花步骤','冬至记录'];
var DZ_POS=[[110,54],[154,72],[172,116],[154,160],[110,178],[66,160],[48,116],[66,72],
 [342,54],[386,72],[404,116],[386,160],[342,178],[298,160],[280,116],[298,72],
 [226,50],[226,92],[226,134],[226,176]];
function dzDumpling(ctx,x,y,s,c,rot){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0);
 ctx.scale(s,s);
 arc(ctx,0,2,15,Math.PI*1.02,Math.PI*1.98,2.5,c);
 poly(ctx,[[-15,2],[-9,9],[0,11],[9,9],[15,2]],2.3,c);
 var k; for(k=0;k<5;k++){ var px=-11+k*5.5;
  line(ctx,px,-4-Math.abs(k-2)*-1.5,px+2,3,1.8,c); }
 disc(ctx,0,-9,2,c); ctx.restore(); }
function dzTangyuan(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,0,9,2.4,c); arc(ctx,-3,-3,5,Math.PI*0.9,Math.PI*1.8,1.9,c);
 disc(ctx,3,3,2,c); ctx.restore(); }
function dzBowl(ctx,c){ var w=2.3;
 arc(ctx,0,-2,18,0,Math.PI,w,c); line(ctx,-18,-2,18,-2,2.5,c);
 wave(ctx,-5,-15,15,c,2,2.5);
 dzTangyuan(ctx,-9,-9,0.62,c); dzTangyuan(ctx,3,-11,0.7,c); dzTangyuan(ctx,12,-7,0.55,c);
 line(ctx,-8,17,8,17,2.5,c); line(ctx,-12,20,12,20,2,c);
 steam(ctx,-7,-16,9,c,1.9); steam(ctx,7,-16,9,c,1.9); }
function dzSundial(ctx,c){ var w=2.3,k;
 ring(ctx,0,-4,14,w,c); ring(ctx,0,-4,9,1.8,c);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,Math.cos(a)*11,-4+Math.sin(a)*11,Math.cos(a)*14,-4+Math.sin(a)*14,1.9,c); }
 poly(ctx,[[0,-4],[0,-16],[9,-4]],2.3,c,true);
 line(ctx,0,-4,12,5,2.6,c); disc(ctx,0,-4,2.4,c);
 poly(ctx,[[-14,12],[14,12],[10,18],[-10,18]],2.2,c,true);
 line(ctx,-18,20,18,20,2.2,c); disc(ctx,-16,-16,2,c); }
function dzRolling(ctx,c){ var w=2.3;
 ctx.save(); ctx.translate(0,8); ctx.scale(1.25,0.72); ring(ctx,0,0,13,w,c); ctx.restore();
 ctx.save(); ctx.translate(0,8); ctx.scale(0.85,0.5); ring(ctx,0,0,13,1.8,c); ctx.restore();
 line(ctx,-19,-9,13,3,4.2,c); line(ctx,-19,-9,-15,-13,2.6,c); line(ctx,13,3,17,-1,2.6,c);
 disc(ctx,-17,-11,2.6,c); disc(ctx,15,1,2.6,c);
 disc(ctx,-12,16,2.2,c); disc(ctx,10,17,2,c); disc(ctx,0,19,1.8,c); }
function dzAbacus(ctx,c){ var k,w=2.3;
 poly(ctx,[[-18,-13],[18,-13],[18,15],[-18,15]],w,c,true);
 line(ctx,-18,-3,18,-3,2.4,c);
 for(k=0;k<5;k++){ var x=-13+k*6.5; line(ctx,x,-13,x,15,1.7,c);
  ctx.save(); ctx.translate(x,-8); ctx.scale(1.15,0.62); ring(ctx,0,0,3.4,2,c); ctx.restore();
  ctx.save(); ctx.translate(x,3+(k%2)*6); ctx.scale(1.15,0.62); ring(ctx,0,0,3.4,2,c); ctx.restore();
  ctx.save(); ctx.translate(x,11-(k%2)*5); ctx.scale(1.15,0.62); ring(ctx,0,0,3.4,1.9,c); ctx.restore(); }
 disc(ctx,0,-16,2,c); }
function dzLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-16,0,-10,2.2,c); poly(ctx,[[-6,-10],[6,-10],[6,-6],[-6,-6]],2.1,c,true);
 ctx.save(); ctx.scale(1.15,0.92); ring(ctx,0,2,10,2.4,c); ctx.restore();
 ctx.save(); ctx.scale(0.6,0.92); ring(ctx,0,2,10,1.8,c); ctx.restore();
 line(ctx,0,-7,0,11,1.7,c); disc(ctx,0,2,2.2,c);
 poly(ctx,[[-5,11],[5,11],[5,14],[-5,14]],2,c,true);
 line(ctx,0,14,0,19,2,c); line(ctx,-3,15,-4,20,1.7,c); line(ctx,3,15,4,20,1.7,c);
 ctx.restore(); }
function dzSteamer(ctx,c){ var k,w=2.3;
 for(k=0;k<3;k++){ var y=-12+k*11;
  poly(ctx,[[-17,y],[17,y],[15,y+9],[-15,y+9]],w,c,true);
  line(ctx,-17,y+4,17,y+4,1.7,c); }
 arc(ctx,0,-12,13,Math.PI,0,2.4,c); disc(ctx,0,-17,2.6,c);
 dzDumpling(ctx,-7,-13,0.5,c,0); dzDumpling(ctx,7,-13,0.5,c,0);
 steam(ctx,-11,-19,8,c,1.8); steam(ctx,11,-19,8,c,1.8);
 line(ctx,-19,20,19,20,2.3,c); }
function dzHands(ctx,c){ var w=2.3;
 arc(ctx,-9,8,11,Math.PI*0.55,Math.PI*1.75,2.6,c);
 arc(ctx,9,8,11,Math.PI*1.25,Math.PI*2.45,2.6,c);
 line(ctx,-18,12,-13,19,2.4,c); line(ctx,18,12,13,19,2.4,c);
 line(ctx,-13,19,13,19,2.2,c);
 dzTangyuan(ctx,0,-4,1.05,c);
 line(ctx,-14,-8,-9,-13,2,c); line(ctx,14,-8,9,-13,2,c);
 disc(ctx,-15,-10,2,c); disc(ctx,15,-10,2,c); disc(ctx,0,-18,2.2,c); }
function dzNiangao(ctx,c){ var k,w=2.3;
 for(k=0;k<3;k++){ var y=8-k*9,x=(k-1)*3;
  poly(ctx,[[x-15,y],[x+15,y],[x+12,y+8],[x-12,y+8]],w,c,true);
  line(ctx,x-13,y+4,x+13,y+4,1.7,c); }
 disc(ctx,-6,-13,2.4,c); disc(ctx,4,-14,2.2,c); disc(ctx,10,-8,2,c);
 steam(ctx,-8,-14,9,c,1.9); steam(ctx,8,-14,9,c,1.9);
 line(ctx,-18,19,18,19,2.3,c); }
function dzLambPot(ctx,c){ var w=2.3,k;
 arc(ctx,0,0,17,0,Math.PI,w,c); line(ctx,-17,0,17,0,2.5,c);
 wave(ctx,-3,-14,14,c,2.1,2.5);
 for(k=0;k<4;k++){ ring(ctx,-11+k*7,-6-(k%2)*3,3.6,2,c);
  disc(ctx,-11+k*7,-6-(k%2)*3,1.5,c); }
 arc(ctx,-17,3,5,Math.PI*0.5,Math.PI*1.5,2.2,c);
 arc(ctx,17,3,5,Math.PI*1.5,Math.PI*2.5,2.2,c);
 poly(ctx,[[-12,15],[12,15],[9,20],[-9,20]],2.2,c,true);
 line(ctx,-6,15,-4,11,2.2,c); line(ctx,6,15,4,11,2.2,c);
 steam(ctx,-7,-13,10,c,1.9); steam(ctx,7,-13,10,c,1.9); }
function dzPlate(ctx,c){ var w=2.3;
 ctx.save(); ctx.scale(1.3,0.8); ring(ctx,0,4,15,w,c); ctx.restore();
 ctx.save(); ctx.scale(1.05,0.6); ring(ctx,0,4,15,1.9,c); ctx.restore();
 dzDumpling(ctx,-9,0,0.72,c,-0.15); dzDumpling(ctx,8,-2,0.72,c,0.15);
 dzDumpling(ctx,0,7,0.78,c,0);
 line(ctx,-13,-13,9,-6,2.6,c); line(ctx,-11,-17,11,-9,2.6,c);
 ring(ctx,15,12,5,2.1,c); disc(ctx,15,12,1.9,c); }
function dzSpoon(ctx,c){ var w=2.3;
 ctx.save(); ctx.translate(-6,2); ctx.rotate(0.5); ctx.scale(0.85,1.2);
 ring(ctx,0,0,11,w,c); ctx.restore();
 line(ctx,2,-8,16,-18,3.4,c); disc(ctx,17,-19,2.4,c);
 dzTangyuan(ctx,-7,1,0.72,c);
 wave(ctx,12,-17,4,c,2,2.5); disc(ctx,-15,16,2,c); disc(ctx,8,15,2,c); }
function dzBoilPot(ctx,c){ var w=2.3,k;
 poly(ctx,[[-17,-6],[17,-6],[14,15],[-14,15]],w,c,true);
 line(ctx,-20,-9,20,-9,3,c);
 wave(ctx,-12,-15,15,c,2.3,3);
 for(k=0;k<4;k++) disc(ctx,-12+k*8,-14-(k%2)*3,2.6,c);
 dzDumpling(ctx,-7,-13,0.55,c,-0.1); dzDumpling(ctx,8,-14,0.55,c,0.1);
 arc(ctx,-18,2,5,Math.PI*0.5,Math.PI*1.5,2.2,c);
 arc(ctx,18,2,5,Math.PI*1.5,Math.PI*2.5,2.2,c);
 line(ctx,-11,4,11,4,1.8,c); line(ctx,-10,10,10,10,1.8,c);
 steam(ctx,-6,-19,8,c,1.8); steam(ctx,7,-19,8,c,1.8);
 line(ctx,-12,19,12,19,2.4,c); }
function dzBean(ctx,x,y,s,c,rot){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s);
 ctx.save(); ctx.scale(0.72,1.15); ring(ctx,0,0,8,2.3,c); ctx.restore();
 line(ctx,0,-9,0,9,1.8,c); disc(ctx,0,-4,2.1,c); disc(ctx,0,3,2.1,c);
 poly(ctx,[[-2,-9],[2,-9],[4,-14],[-1,-14]],2,c,true); ctx.restore(); }
function dzGoat(ctx,c){ var w=2.3;
 arc(ctx,-13,-11,7,Math.PI*0.8,Math.PI*2.0,2.6,c);
 arc(ctx,13,-11,7,Math.PI*1.0,Math.PI*2.2,2.6,c);
 poly(ctx,[[-9,-12],[9,-12],[7,4],[3,13],[-3,13],[-7,4]],w,c,true);
 poly(ctx,[[-9,-5],[-18,-9],[-16,1],[-9,2]],2.1,c,true);
 poly(ctx,[[9,-5],[18,-9],[16,1],[9,2]],2.1,c,true);
 disc(ctx,-4,-4,2,c); disc(ctx,4,-4,2,c);
 arc(ctx,0,5,4,Math.PI*0.1,Math.PI*0.9,2,c);
 poly(ctx,[[-3,13],[3,13],[1,20],[-1,20]],2.1,c,true);
 line(ctx,-1,15,-1,19,1.6,c); line(ctx,1,15,1,19,1.6,c);
 disc(ctx,0,-15,2.4,c); }
function dzPapercut(ctx,c){ var k,w=2.3;
 poly(ctx,[[0,-19],[19,0],[0,19],[-19,0]],w,c,true);
 poly(ctx,[[0,-13],[13,0],[0,13],[-13,0]],1.9,c,true);
 for(k=0;k<4;k++){ var a=k*Math.PI/2;
  ctx.save(); ctx.translate(Math.cos(a)*7,Math.sin(a)*7); ctx.rotate(a);
  ctx.scale(1.2,0.6); ring(ctx,0,0,4.6,2,c); ctx.restore(); }
 disc(ctx,0,0,3,c); disc(ctx,0,-16,1.9,c); disc(ctx,0,16,1.9,c);
 disc(ctx,-16,0,1.9,c); disc(ctx,16,0,1.9,c); }
function dzArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function dzPlus(ctx,c){ line(ctx,14,-19,14,-9,2.9,c); line(ctx,9,-14,19,-14,2.9,c);
 line(ctx,10,-3,18,-3,2.6,c); disc(ctx,21,-14,1.7,c); }
function dzSteps(ctx,c){ var k;
 for(k=0;k<3;k++){ var x=-13+k*13,y=10-k*9;
  poly(ctx,[[x-9,y],[x+9,y],[x+7,y+7],[x-7,y+7]],2.3,c,true);
  line(ctx,x-9,y+3,x+9,y+3,1.6,c); disc(ctx,x,y-4,2.5,c); }
 line(ctx,-20,19,20,19,2,c); steam(ctx,13,-16,8,c,1.8); }
function dzDots(ctx,c){ disc(ctx,-15,-17,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-17,2.5,c); }
function dzGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  dzDumpling(ctx,-8,2,0.95,c,-0.12); dzDumpling(ctx,9,6,0.8,c,0.12);
  dzDumpling(ctx,1,-8,0.7,c,0); dzDots(ctx,c);
 }else if(i===1){ ctx.save(); ctx.translate(-2,-4); dzBowl(ctx,c); ctx.restore(); dzArrow(ctx,1,18,c);
 }else if(i===2){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); dzSundial(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===3){ dzSteps(ctx,c); ctx.save(); ctx.translate(-10,-13); ctx.scale(0.58,0.58);
  dzRolling(ctx,c); ctx.restore();
 }else if(i===4){ ctx.save(); ctx.translate(-5,1); ctx.scale(0.92,0.92); dzAbacus(ctx,c); ctx.restore();
  dzPlus(ctx,c);
 }else if(i===5){ dzTangyuan(ctx,-9,4,0.95,c); dzTangyuan(ctx,9,7,0.8,c);
  dzTangyuan(ctx,2,-8,0.7,c); dzDots(ctx,c);
 }else if(i===6){ dzLantern(ctx,-11,-4,0.85,c); dzLantern(ctx,6,-7,0.95,c);
  line(ctx,-18,-19,16,-22,2,c); dzArrow(ctx,1,18,c);
 }else if(i===7){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); dzSteamer(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===8){ dzSteps(ctx,c); ctx.save(); ctx.translate(-9,-13); ctx.scale(0.58,0.58);
  dzHands(ctx,c); ctx.restore();
 }else if(i===9){ ctx.save(); ctx.translate(-5,2); ctx.scale(0.92,0.92); dzNiangao(ctx,c); ctx.restore();
  dzPlus(ctx,c);
 }else if(i===10){ ctx.save(); ctx.translate(-2,0); ctx.scale(0.92,0.92); dzLambPot(ctx,c); ctx.restore();
  dzDots(ctx,c);
 }else if(i===11){ ctx.save(); ctx.translate(-2,-4); dzPlate(ctx,c); ctx.restore(); dzArrow(ctx,1,18,c);
 }else if(i===12){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.95,0.95); dzSpoon(ctx,c); ctx.restore();
  textC(ctx,'?',16,12,'bold 16px sans-serif',c);
 }else if(i===13){ dzSteps(ctx,c); ctx.save(); ctx.translate(-9,-13); ctx.scale(0.58,0.58);
  dzBoilPot(ctx,c); ctx.restore();
 }else if(i===14){ dzTangyuan(ctx,-8,3,0.95,c); dzBean(ctx,5,8,0.7,c,0.5); dzPlus(ctx,c);
 }else if(i===15){ dzBean(ctx,-10,2,0.95,c,-0.3); dzBean(ctx,4,6,0.85,c,0.35);
  dzBean(ctx,11,-6,0.65,c,0.9); dzDots(ctx,c);
 }else if(i===16){ ctx.save(); ctx.translate(-2,-4); ctx.scale(0.92,0.92); dzGoat(ctx,c); ctx.restore();
  dzArrow(ctx,1,18,c);
 }else if(i===17){ ctx.save(); ctx.translate(-5,1); ctx.scale(0.92,0.92); dzNiangao(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===18){ dzSteps(ctx,c); ctx.save(); ctx.translate(-10,-13); ctx.scale(0.55,0.55);
  dzPapercut(ctx,c); ctx.restore();
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  dzDumpling(ctx,3,-7,0.62,c,0); dzTangyuan(ctx,3,9,0.55,c);
  line(ctx,-4,15,9,15,1.7,c); poly(ctx,[[8,-17],[13,-17],[13,-9],[10,-12],[8,-9]],1.9,c,true); }
 ctx.restore(); }
function dzScene(ctx){ var k,j;
 poly(ctx,[[0,0],[452,0],[452,36],[0,36]],2,C_DIM,true);
 for(k=0;k<8;k++){ line(ctx,56+k*56,0,56+k*56,36,1.8,C_DIM);
  ctx.save(); ctx.translate(28+k*56,18); ctx.scale(0.55,0.55);
  dzPapercut(ctx,k%2?C_DIM:C_MD); ctx.restore(); }
 line(ctx,0,18,452,18,1.4,C_FAINT);
 fillPoly(ctx,[[0,40],[452,40],[452,226],[0,226]],C_FILL);
 line(ctx,0,40,452,40,2.2,C_DIM);
 for(k=0;k<6;k++) line(ctx,0,72+k*30,452,72+k*30,1.2,C_FAINT);
 ring(ctx,110,116,80,2.6,C_MD); ring(ctx,110,116,70,1.6,C_DIM); ring(ctx,110,116,44,1.4,C_FAINT);
 for(k=0;k<10;k++){ var a=k*Math.PI*2/10;
  dzDumpling(ctx,110+Math.cos(a)*30,116+Math.sin(a)*30,0.72,C_DIM,a+Math.PI/2); }
 dzDumpling(ctx,110,116,0.95,C_MD,0);
 ring(ctx,342,116,80,2.6,C_MD); ring(ctx,342,116,70,1.6,C_DIM);
 ctx.save(); ctx.translate(342,116); ctx.scale(1,0.82); ring(ctx,0,0,56,1.6,C_DIM); ctx.restore();
 wave(ctx,92,296,388,C_FAINT,1.8,3); wave(ctx,140,296,388,C_FAINT,1.8,3);
 for(k=0;k<9;k++){ var a2=k*Math.PI*2/9;
  dzTangyuan(ctx,342+Math.cos(a2)*32,116+Math.sin(a2)*26,0.62,C_DIM); }
 dzTangyuan(ctx,342,116,0.85,C_MD);
 steam(ctx,316,66,16,C_DIM,2); steam(ctx,368,66,16,C_DIM,2);
 line(ctx,226,44,226,196,2,C_DIM);
 for(k=0;k<4;k++) disc(ctx,226,62+k*42,2.6,C_MD);
 ctx.save(); ctx.translate(226,71); ctx.scale(0.62,0.62); dzLambPot(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(226,113); ctx.scale(0.62,0.62); dzNiangao(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(226,155); ctx.scale(0.62,0.62); dzSteamer(ctx,C_DIM); ctx.restore();
 ring(ctx,196,196,11,2,C_DIM); disc(ctx,196,196,3,C_MD);
 ring(ctx,256,196,11,2,C_DIM); dzBean(ctx,256,196,0.55,C_MD,0.4);
 line(ctx,150,208,196,196,2.6,C_MD); line(ctx,152,214,198,201,2.6,C_MD);
 line(ctx,302,208,256,196,2.6,C_MD); line(ctx,300,214,254,201,2.6,C_MD);
 textC(ctx,'北',110,216,'bold 15px sans-serif',C_MD);
 textC(ctx,'南',342,216,'bold 15px sans-serif',C_MD);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function dzWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); dzScene(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=DZ_POS[i][0],py=DZ_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,18,px,py-28); }
   dzGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'冬至',78,222,'bold 12px sans-serif',C_DIM);
  ctx.save(); ctx.translate(392,213); ctx.scale(0.5,0.5); dzPapercut(ctx,C_DIM); ctx.restore();
  var nm=DZ_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  dzScene(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); dzGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=DZ_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=dzWrap(big||DZ_NAMES[i],9),dl=dzWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
