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

var EA_NAMES=['Egg Count','Bunny Direction','Easter Quiz','Basket Steps','Egg Math',
 'Chick Count','Tulip Direction','Spring Quiz','Parade Steps','Bunny Math',
 'Flower Count','Egg Hunt Direction','Garden Quiz','Bonnet Steps','Candy Math',
 'Lamb Count','Rainbow Direction','Spring Song Quiz','Picnic Steps','Easter Record'];
var EA_POS=[[46,86],[103,54],[193,38],[292,38],[373,63],[415,98],[406,136],[349,168],
 [259,184],[160,184],[79,159],[37,124],[122,121],[172,146],[254,150],[320,131],
 [330,101],[280,76],[198,72],[133,91]];
function eaEgg(ctx,x,y,s,c,pat){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.save(); ctx.scale(0.76,1); ring(ctx,0,0,13,2.3,c); ctx.restore();
 if(pat===0){ poly(ctx,[[-9,-2],[-5,-7],[-1,-2],[3,-7],[7,-2],[9,-5]],1.9,c);
  poly(ctx,[[-8,6],[-4,2],[0,6],[4,2],[8,6]],1.9,c); disc(ctx,0,-10,1.8,c); }
 else if(pat===1){ disc(ctx,-4,-6,2,c); disc(ctx,4,-3,2,c); disc(ctx,-3,3,2,c);
  disc(ctx,4,7,1.8,c); disc(ctx,0,-11,1.6,c); }
 else{ arc(ctx,0,-4,8,Math.PI*0.15,Math.PI*0.85,1.9,c);
  arc(ctx,0,3,9,Math.PI*0.15,Math.PI*0.85,1.9,c); disc(ctx,0,9,1.8,c); }
 ctx.restore(); }
function eaBunny(ctx,c){ var w=2.3;
 poly(ctx,[[-8,-4],[-14,-24],[-7,-27],[-2,-8]],w,c,true);
 poly(ctx,[[8,-4],[14,-24],[7,-27],[2,-8]],w,c,true);
 line(ctx,-9,-10,-10,-21,1.7,c); line(ctx,9,-10,10,-21,1.7,c);
 ring(ctx,0,4,13,w,c); disc(ctx,-5,1,2,c); disc(ctx,5,1,2,c);
 poly(ctx,[[-2,6],[2,6],[0,9]],1.9,c,true);
 poly(ctx,[[-3,11],[3,11],[3,16],[-3,16]],1.8,c,true); line(ctx,0,11,0,16,1.6,c);
 line(ctx,-12,7,-18,5,1.6,c); line(ctx,-12,10,-18,11,1.6,c);
 line(ctx,12,7,18,5,1.6,c); line(ctx,12,10,18,11,1.6,c); }
function eaBasket(ctx,c){ var w=2.3,k;
 arc(ctx,0,-2,15,Math.PI,0,2.4,c); arc(ctx,0,-2,11,Math.PI*1.08,Math.PI*1.92,1.7,c);
 eaEgg(ctx,-7,-6,0.55,c,0); eaEgg(ctx,6,-7,0.55,c,1);
 poly(ctx,[[-17,-1],[17,-1],[13,16],[-13,16]],w,c,true);
 line(ctx,-16,5,16,5,1.9,c); line(ctx,-14,11,14,11,1.9,c);
 for(k=0;k<5;k++) line(ctx,-12+k*6,-1,-10+k*5,16,1.6,c);
 poly(ctx,[[-4,2],[0,-2],[4,2],[0,6]],1.8,c,true); }
function eaChick(ctx,c){ var w=2.3;
 ring(ctx,-2,4,12,w,c); arc(ctx,-4,6,7,Math.PI*0.1,Math.PI*1.15,1.9,c);
 disc(ctx,3,-1,2,c); poly(ctx,[[9,2],[17,5],[9,8]],2,c,true);
 line(ctx,-6,-7,-10,-15,2,c); line(ctx,-2,-8,-2,-16,2,c); line(ctx,2,-7,6,-14,2,c);
 disc(ctx,-10,-16,1.9,c); disc(ctx,-2,-17,1.9,c); disc(ctx,6,-15,1.9,c);
 line(ctx,-7,16,-7,20,2,c); line(ctx,3,16,3,20,2,c);
 line(ctx,-11,20,-3,20,2,c); line(ctx,-1,20,7,20,2,c); }
function eaTulip(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,16,0,-2,2.4,c);
 poly(ctx,[[0,10],[-11,2],[-12,13],[0,14]],2,c,true);
 poly(ctx,[[0,12],[11,4],[12,15],[0,15]],2,c,true);
 poly(ctx,[[-8,-16],[-8,-4],[-3,-8],[0,-17],[3,-8],[8,-4],[8,-16],[4,-12],[0,-15],[-4,-12]],2.3,c,true);
 line(ctx,-4,-11,-4,-3,1.6,c); line(ctx,4,-11,4,-3,1.6,c); ctx.restore(); }
function eaFlower(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 for(k=0;k<5;k++){ var a=-Math.PI/2+k*Math.PI*2/5;
  ring(ctx,Math.cos(a)*8,Math.sin(a)*8,5.4,2.1,c); }
 disc(ctx,0,0,3.4,c); disc(ctx,0,0,1.4,'#000000'); ctx.restore(); }
function eaCarrot(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-8,-6],[8,-6],[1,18],[-1,18]],2.3,c,true);
 line(ctx,-5,0,5,0,1.8,c); line(ctx,-3,7,4,7,1.8,c); line(ctx,-2,13,2,13,1.7,c);
 line(ctx,0,-6,-8,-17,2.2,c); line(ctx,0,-6,0,-19,2.2,c); line(ctx,0,-6,8,-17,2.2,c);
 disc(ctx,-9,-18,2,c); disc(ctx,0,-20,2,c); disc(ctx,9,-18,2,c); ctx.restore(); }
function eaBonnet(ctx,c){ var w=2.3;
 arc(ctx,0,6,19,Math.PI*1.02,Math.PI*1.98,2.6,c);
 arc(ctx,0,6,13,Math.PI,0,w,c); line(ctx,-19,6,19,6,2.4,c);
 arc(ctx,0,2,10,Math.PI*1.15,Math.PI*1.85,1.8,c);
 poly(ctx,[[12,4],[20,-3],[21,7]],2,c,true); poly(ctx,[[12,4],[19,11],[11,12]],2,c,true);
 disc(ctx,12,4,2.6,c); eaFlower(ctx,-11,-6,0.55,c);
 line(ctx,-8,6,-12,17,1.9,c); line(ctx,8,6,12,17,1.9,c);
 disc(ctx,-12,18,2,c); disc(ctx,12,18,2,c); }
function eaLamb(ctx,c){ var k,w=2.3;
 for(k=0;k<5;k++) arc(ctx,-14+k*7,-6,6,Math.PI*0.9,Math.PI*2.05,2.1,c);
 arc(ctx,-2,2,16,Math.PI*0.05,Math.PI*0.95,2.1,c);
 ctx.save(); ctx.translate(13,0); ctx.scale(0.72,1); ring(ctx,0,0,8,w,c); ctx.restore();
 poly(ctx,[[7,-5],[0,-9],[4,-1]],2,c,true); poly(ctx,[[19,-5],[25,-8],[21,0]],2,c,true);
 disc(ctx,10,-1,1.8,c); disc(ctx,16,-1,1.8,c);
 arc(ctx,13,4,3,Math.PI*0.1,Math.PI*0.9,1.8,c);
 line(ctx,-12,12,-12,19,2.3,c); line(ctx,4,13,4,19,2.3,c);
 line(ctx,-16,19,-8,19,2.2,c); line(ctx,0,19,8,19,2.2,c);
 disc(ctx,-8,-11,2,c); disc(ctx,2,-13,2,c); }
function eaCandy(ctx,c){ var w=2.3;
 poly(ctx,[[-9,-3],[-20,-11],[-18,-1],[-20,9],[-9,4]],w,c,true);
 poly(ctx,[[9,-3],[20,-11],[18,-1],[20,9],[9,4]],w,c,true);
 ring(ctx,0,0,11,w,c); arc(ctx,0,0,7,Math.PI*0.6,Math.PI*1.7,2,c);
 arc(ctx,0,0,4,Math.PI*1.6,Math.PI*2.7,1.9,c); disc(ctx,0,0,1.9,c);
 line(ctx,-15,-5,-11,-2,1.7,c); line(ctx,15,-5,11,-2,1.7,c); }
function eaRainbow(ctx,c){ var k;
 arc(ctx,0,8,19,Math.PI,0,2.5,c); arc(ctx,0,8,14,Math.PI,0,2.2,c);
 arc(ctx,0,8,9,Math.PI,0,2,c);
 for(k=0;k<3;k++){ ring(ctx,-19+k*6,10,4.6,2,c); ring(ctx,8+k*6,10,4.6,2,c); }
 line(ctx,-23,14,-8,14,2,c); line(ctx,4,14,23,14,2,c);
 disc(ctx,0,-15,2.2,c); }
function eaSun(ctx,c){ var k; ring(ctx,0,0,10,2.4,c);
 disc(ctx,-3,-2,1.8,c); disc(ctx,3,-2,1.8,c);
 arc(ctx,0,2,5,Math.PI*0.15,Math.PI*0.85,1.9,c);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,Math.cos(a)*13,Math.sin(a)*13,Math.cos(a)*18,Math.sin(a)*18,2.2,c); } }
function eaArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true);
 disc(ctx,x-16,y,2.2,c); }
function eaPlus(ctx,c){ line(ctx,13,-19,13,-9,2.9,c); line(ctx,8,-14,18,-14,2.9,c);
 line(ctx,9,-3,17,-3,2.6,c); disc(ctx,20,-14,1.7,c); }
function eaSteps(ctx,c){ poly(ctx,[[-19,17],[-19,7],[-7,7],[-7,-2],[5,-2],[5,-11],[19,-11]],2.3,c);
 disc(ctx,-13,2,2.6,c); disc(ctx,-1,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-19,17,19,17,1.8,c); }
function eaDots(ctx,c){ disc(ctx,-15,-16,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-16,2.5,c); }
function eaGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  eaEgg(ctx,-9,6,0.95,c,0); eaEgg(ctx,9,4,0.9,c,1); eaEgg(ctx,0,-9,0.85,c,2); eaDots(ctx,c);
 }else if(i===1){ ctx.save(); ctx.translate(-3,-4); ctx.scale(0.92,0.92); eaBunny(ctx,c); ctx.restore();
  eaArrow(ctx,2,17,c);
 }else if(i===2){ ctx.save(); ctx.translate(-4,-3); ctx.scale(0.9,0.9); eaBasket(ctx,c); ctx.restore();
  textC(ctx,'?',15,16,'bold 17px sans-serif',c);
 }else if(i===3){ eaSteps(ctx,c); ctx.save(); ctx.translate(-11,-13); ctx.scale(0.58,0.58);
  eaBasket(ctx,c); ctx.restore();
 }else if(i===4){ eaEgg(ctx,-6,3,1.05,c,0); eaPlus(ctx,c);
  line(ctx,-14,18,-2,18,2.4,c); line(ctx,-14,22,-2,22,2.4,c);
 }else if(i===5){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.95,0.95); eaChick(ctx,c); ctx.restore();
  eaDots(ctx,c); disc(ctx,16,14,2.2,c);
 }else if(i===6){ eaTulip(ctx,-7,-2,1,c); eaTulip(ctx,8,1,0.72,c); eaArrow(ctx,1,19,c);
 }else if(i===7){ ctx.save(); ctx.translate(-7,-6); ctx.scale(0.85,0.85); eaSun(ctx,c); ctx.restore();
  eaFlower(ctx,10,8,0.8,c); line(ctx,10,15,10,20,2,c);
  textC(ctx,'?',16,-8,'bold 16px sans-serif',c);
 }else if(i===8){ eaSteps(ctx,c);
  line(ctx,10,-18,10,2,2.5,c); poly(ctx,[[10,-18],[22,-14],[10,-9]],2.3,c,true);
  disc(ctx,10,-20,2.4,c); ring(ctx,-13,-12,6,2.1,c); disc(ctx,-13,-12,2,c);
 }else if(i===9){ ctx.save(); ctx.translate(-5,-2); ctx.scale(0.92,0.92); eaBunny(ctx,c); ctx.restore();
  eaPlus(ctx,c);
 }else if(i===10){ eaFlower(ctx,-11,-6,0.9,c); eaFlower(ctx,10,-9,0.8,c); eaFlower(ctx,0,8,1,c);
  line(ctx,-11,2,-8,18,2,c); line(ctx,10,-1,8,18,2,c); line(ctx,0,16,0,20,2,c); eaDots(ctx,c);
 }else if(i===11){ eaEgg(ctx,-8,2,0.95,c,2);
  for(k=0;k<5;k++) line(ctx,-18+k*5,18,-20+k*6,10-(k%2)*4,2,c);
  ring(ctx,10,-6,8,2.5,c); line(ctx,16,0,21,7,3,c); eaArrow(ctx,0,21,c);
 }else if(i===12){ poly(ctx,[[-16,2],[-8,-8],[8,-8],[14,2],[12,16],[-12,16]],w,c,true);
  line(ctx,-14,-2,-21,-11,2.6,c); disc(ctx,-22,-12,2.6,c);
  arc(ctx,13,-2,7,Math.PI*1.5,Math.PI*2.5,2.2,c);
  line(ctx,-8,4,8,4,1.8,c); eaFlower(ctx,0,10,0.5,c);
  textC(ctx,'?',15,-13,'bold 16px sans-serif',c);
 }else if(i===13){ eaSteps(ctx,c); ctx.save(); ctx.translate(-8,-14); ctx.scale(0.72,0.72);
  eaBonnet(ctx,c); ctx.restore();
 }else if(i===14){ ctx.save(); ctx.translate(-4,4); ctx.scale(0.95,0.95); eaCandy(ctx,c); ctx.restore();
  eaPlus(ctx,c);
 }else if(i===15){ ctx.save(); ctx.translate(-2,0); ctx.scale(0.92,0.92); eaLamb(ctx,c); ctx.restore();
  eaDots(ctx,c);
 }else if(i===16){ ctx.save(); ctx.translate(0,-4); eaRainbow(ctx,c); ctx.restore();
  eaArrow(ctx,0,19,c);
 }else if(i===17){ line(ctx,2,-16,2,8,2.6,c); poly(ctx,[[2,-16],[13,-12],[13,-5],[2,-8]],2.2,c,true);
  ctx.save(); ctx.translate(-3,11); ctx.scale(1.25,0.8); ring(ctx,0,0,6,2.3,c); ctx.restore();
  eaFlower(ctx,-14,12,0.62,c); line(ctx,-14,18,-14,21,1.9,c);
  textC(ctx,'?',16,14,'bold 16px sans-serif',c);
 }else if(i===18){ eaSteps(ctx,c);
  poly(ctx,[[-20,17],[-6,7],[12,7],[20,17]],2.2,c,true);
  line(ctx,-13,12,16,12,1.7,c); line(ctx,-6,7,-9,17,1.7,c); line(ctx,4,7,4,17,1.7,c);
  eaEgg(ctx,13,-14,0.5,c,1);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  eaEgg(ctx,3,-7,0.62,c,0); eaFlower(ctx,3,9,0.5,c);
  line(ctx,-4,15,9,15,1.7,c); poly(ctx,[[8,-17],[13,-17],[13,-9],[10,-12],[8,-9]],1.9,c,true); }
 ctx.restore(); }
function eaGarden(ctx){ var k,x;
 for(k=0;k<16;k++){ x=8+k*29;
  poly(ctx,[[x,34],[x+5,24],[x+10,34],[x+10,56],[x,56]],1.5,C_FAINT,true); }
 line(ctx,0,40,452,40,1.8,C_FAINT); line(ctx,0,51,452,51,1.8,C_FAINT);
 ctx.save(); ctx.translate(36,30); ctx.scale(0.8,0.8); eaSun(ctx,C_DIM); ctx.restore();
 wave(ctx,24,330,448,C_DIM,2,4); wave(ctx,16,356,448,C_FAINT,2,4);
 poly(ctx,[[398,34],[406,28],[414,34]],1.8,C_DIM); poly(ctx,[[420,42],[427,37],[434,42]],1.7,C_DIM);
 arc(ctx,226,238,238,Math.PI*1.12,Math.PI*1.88,2,C_FAINT);
 arc(ctx,226,252,300,Math.PI*1.14,Math.PI*1.86,2.2,C_DIM);
 poly(ctx,EA_POS,2,'rgba(64,255,94,0.30)');
 for(k=0;k<EA_POS.length-1;k++){ var mx=(EA_POS[k][0]+EA_POS[k+1][0])/2,
   my=(EA_POS[k][1]+EA_POS[k+1][1])/2;
  ctx.save(); ctx.translate(mx,my); ctx.scale(1.5,0.55); ring(ctx,0,0,5,1.4,C_FAINT); ctx.restore(); }
 ctx.save(); ctx.translate(226,116);
 poly(ctx,[[-13,-16],[-24,-58],[-12,-62],[-3,-20]],2,C_DIM,true);
 poly(ctx,[[13,-16],[24,-58],[12,-62],[3,-20]],2,C_DIM,true);
 line(ctx,-14,-26,-17,-52,1.6,C_FAINT); line(ctx,14,-26,17,-52,1.6,C_FAINT);
 ctx.beginPath(); ctx.arc(0,-4,21,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ring(ctx,0,-4,21,2.2,C_DIM);
 disc(ctx,-7,-8,2.4,C_MD); disc(ctx,7,-8,2.4,C_MD);
 poly(ctx,[[-3,0],[3,0],[0,4]],1.9,C_MD,true);
 line(ctx,-18,2,-30,-1,1.6,C_DIM); line(ctx,18,2,30,-1,1.6,C_DIM);
 arc(ctx,0,44,30,Math.PI*1.08,Math.PI*1.92,2.4,C_DIM);
 arc(ctx,-24,40,12,Math.PI*0.9,Math.PI*1.9,2,C_DIM);
 ring(ctx,31,34,8,2,C_DIM);
 poly(ctx,[[-8,18],[0,24],[-8,30]],2,C_MD,true); poly(ctx,[[8,18],[0,24],[8,30]],2,C_MD,true);
 disc(ctx,0,24,2.8,C_HI); ctx.restore();
 for(k=0;k<26;k++){ var gx=14+((k*71)%424),gy=64+((k*53)%146);
  if(gy>196&&gx>140&&gx<312)continue;
  line(ctx,gx,gy,gx-3,gy-8,1.4,C_FAINT); line(ctx,gx+4,gy,gx+4,gy-9,1.4,C_FAINT);
  line(ctx,gx+8,gy,gx+11,gy-7,1.4,C_FAINT); }
 for(k=0;k<5;k++){ eaTulip(ctx,24+k*24,206,0.72,k%2?C_DIM:C_MD);
  eaTulip(ctx,356+k*20,206,0.72,k%2?C_MD:C_DIM); }
 eaEgg(ctx,128,208,0.62,C_DIM,1); eaEgg(ctx,326,208,0.62,C_DIM,2);
 eaFlower(ctx,140,196,0.55,C_DIM); eaFlower(ctx,314,196,0.55,C_DIM);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function eaWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); eaGarden(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=EA_POS[i][0],py=EA_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,6,px,py-28); }
   eaGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'EASTER',58,222,'bold 11px sans-serif',C_DIM); eaEgg(ctx,402,213,0.55,C_DIM,0);
  var nm=EA_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  eaGarden(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); eaGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=EA_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=eaWrap(big||EA_NAMES[i],16),dl=eaWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
