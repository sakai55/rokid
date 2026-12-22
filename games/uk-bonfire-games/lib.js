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

var BF_NAMES=['Bonfire Count','Sparkler Direction','Guy Fawkes Quiz','Firework Steps','Toffee Math',
 'Ember Count','Rocket Direction','Bonfire Quiz','Marshmallow Steps','Cracker Math',
 'Spark Count','Lantern Direction','Autumn Quiz','Toffee Steps','Firework Math',
 'Pumpkin Count','Bonfire Direction','History Quiz','Jacket Steps','Bonfire Record'];
var BF_POS=[[40,142],[56,94],[96,58],[150,38],[206,30],[262,32],[316,40],[366,60],[402,96],[414,144],
 [112,118],[150,84],[302,84],[340,118],[128,162],[324,162],[64,190],[140,194],[312,194],[388,190]];
function bfFlame(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.strokeStyle=c; ctx.lineWidth=2.3/s+0.6; ctx.lineJoin='round'; ctx.beginPath();
 ctx.moveTo(0,-18); ctx.quadraticCurveTo(10,-6,9,4); ctx.quadraticCurveTo(8,14,0,15);
 ctx.quadraticCurveTo(-8,14,-9,4); ctx.quadraticCurveTo(-10,-6,-3,-12);
 ctx.quadraticCurveTo(-2,-6,1,-4); ctx.quadraticCurveTo(0,-12,0,-18); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(0,-4); ctx.quadraticCurveTo(5,2,4,8);
 ctx.quadraticCurveTo(3,12,0,12); ctx.quadraticCurveTo(-3,12,-4,8);
 ctx.quadraticCurveTo(-5,2,0,-4); ctx.stroke(); ctx.restore(); }
function bfBurst(ctx,x,y,r,c,w){ for(var a=0;a<8;a++){ var t=a*Math.PI/4+(a%2)*0.2;
  var r1=r*(a%2?0.55:0.78); line(ctx,x+Math.cos(t)*r*0.24,y+Math.sin(t)*r*0.24,
  x+Math.cos(t)*r1,y+Math.sin(t)*r1,w||2,c);
  disc(ctx,x+Math.cos(t)*r,y+Math.sin(t)*r,2.1,c); } disc(ctx,x,y,2.4,c); }
function bfApple(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-9,0,-19,2.6,c); arc(ctx,5,-16,5,Math.PI,Math.PI*1.9,2,c);
 ring(ctx,0,2,12,2.4,c); arc(ctx,-5,-2,6,Math.PI*0.9,Math.PI*1.6,1.9,c);
 disc(ctx,5,7,1.9,c); disc(ctx,-6,8,1.7,c); ctx.restore(); }
function bfArrow(ctx,x,y,c){ line(ctx,x-12,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); }
function bfPlus(ctx,c){ line(ctx,13,-18,13,-8,2.8,c); line(ctx,8,-13,18,-13,2.8,c);
 line(ctx,15,-3,19,1,2.3,c); line(ctx,19,-3,15,1,2.3,c); }
function bfSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function bfDots(ctx,c){ disc(ctx,-16,-15,2.4,c); disc(ctx,16,-15,2.4,c);
 disc(ctx,-17,13,2.2,c); disc(ctx,17,13,2.2,c); disc(ctx,0,-19,2.2,c); }
function bfLogs(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,-16,8,14,-2,5,c); line(ctx,16,8,-14,-2,5,c); line(ctx,-11,13,13,13,5,c);
 ring(ctx,-17,9,3.4,2,c); ring(ctx,17,9,3.4,2,c); ctx.restore(); }
function bfLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-18,0,-12,2.2,c); poly(ctx,[[-7,-12],[7,-12],[10,8],[-10,8]],2.3,c,true);
 line(ctx,-8,-3,8,-3,1.7,c); line(ctx,0,-12,0,8,1.7,c);
 disc(ctx,0,-1,3,c); line(ctx,-6,13,6,13,2.2,c); ctx.restore(); }
function bfBook(ctx,c){ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],2.3,c,true);
 line(ctx,-8,-17,-8,17,2,c); line(ctx,-3,12,9,12,1.7,c); line(ctx,-3,-13,9,-13,1.7,c); }
function bfGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  bfFlame(ctx,-3,2,1.05,c); bfLogs(ctx,-3,13,0.8,c); bfDots(ctx,c);
 }else if(i===1){ line(ctx,-14,16,-2,-4,2.8,c); bfBurst(ctx,3,-9,13,c);
  bfArrow(ctx,2,15,c); line(ctx,-16,8,-9,12,1.8,c);
 }else if(i===2){ poly(ctx,[[-10,-8],[-8,-19],[8,-19],[10,-8]],w,c,true);
  line(ctx,-16,-8,16,-8,3,c); ring(ctx,0,3,10,w,c);
  disc(ctx,-4,1,1.9,c); disc(ctx,4,1,1.9,c); arc(ctx,0,6,5,Math.PI*0.15,Math.PI*0.85,2,c);
  poly(ctx,[[-7,12],[0,19],[7,12]],2,c,true); textC(ctx,'?',15,24,'bold 14px sans-serif',c);
 }else if(i===3){ bfSteps(ctx,c); poly(ctx,[[2,-19],[7,-9],[-3,-9]],2.1,c,true);
  line(ctx,2,-9,2,-3,2.2,c); disc(ctx,-4,-1,1.8,c); disc(ctx,8,-1,1.8,c);
 }else if(i===4){ bfApple(ctx,-5,3,1.05,c); bfPlus(ctx,c);
 }else if(i===5){ bfLogs(ctx,0,10,1.05,c);
  for(k=0;k<7;k++) disc(ctx,-14+((k*9)%28),-12+((k*7)%14),2.3-(k%3)*0.4,c);
  bfFlame(ctx,0,-6,0.62,c);
 }else if(i===6){ ctx.save(); ctx.rotate(0.6); poly(ctx,[[-6,-18],[6,-18],[6,6],[-6,6]],w,c,true);
  poly(ctx,[[-6,-18],[0,-25],[6,-18]],2.2,c,true); ring(ctx,0,-8,3.4,2,c);
  poly(ctx,[[-6,0],[-13,12],[-6,12]],2.1,c,true); poly(ctx,[[6,0],[13,12],[6,12]],2.1,c,true);
  line(ctx,-3,10,-5,17,2.2,c); line(ctx,3,10,5,17,2.2,c); ctx.restore(); bfArrow(ctx,3,19,c);
 }else if(i===7){ bfFlame(ctx,-4,-2,0.95,c); bfLogs(ctx,-4,13,0.85,c);
  textC(ctx,'?',13,6,'bold 17px sans-serif',c); disc(ctx,13,-10,2.2,c);
 }else if(i===8){ bfSteps(ctx,c); line(ctx,-13,-4,3,-16,2.4,c);
  rr(ctx,1,-21,11,9,3); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
  line(ctx,4,-18,9,-18,1.6,c);
 }else if(i===9){ ctx.save(); ctx.rotate(-0.5);
  poly(ctx,[[-16,-6],[-7,-6],[-7,6],[-16,6]],w,c,true);
  poly(ctx,[[7,-6],[16,-6],[16,6],[7,6]],w,c,true);
  poly(ctx,[[-7,-4],[0,-9],[7,-4],[7,4],[0,9],[-7,4]],2.1,c,true);
  line(ctx,-16,-2,-20,-8,2,c); line(ctx,16,2,20,8,2,c); ctx.restore(); bfPlus(ctx,c);
  disc(ctx,-14,-15,2,c); disc(ctx,14,15,2,c);
 }else if(i===10){ bfBurst(ctx,-3,-3,14,c,2.2); bfDots(ctx,c);
 }else if(i===11){ bfLantern(ctx,-6,-2,1.05,c); bfArrow(ctx,5,16,c);
 }else if(i===12){ ctx.save(); ctx.rotate(0.4);
  poly(ctx,[[0,-18],[8,-8],[15,-10],[10,0],[16,4],[7,7],[9,15],[0,10],[-9,15],[-7,7],
   [-16,4],[-10,0],[-15,-10],[-8,-8]],2.2,c,true);
  line(ctx,0,-14,0,16,1.9,c); line(ctx,0,-4,8,-8,1.6,c); line(ctx,0,2,-8,-2,1.6,c);
  ctx.restore(); textC(ctx,'?',14,24,'bold 14px sans-serif',c);
 }else if(i===13){ bfSteps(ctx,c); bfApple(ctx,-8,-12,0.62,c);
 }else if(i===14){ bfBurst(ctx,-5,0,13,c); bfPlus(ctx,c);
  line(ctx,-14,16,-9,10,2,c); line(ctx,4,16,0,10,2,c);
 }else if(i===15){ ctx.save(); ctx.scale(1.15,0.92); ring(ctx,0,2,13,w,c);
  arc(ctx,0,2,8,Math.PI*0.6,Math.PI*1.4,1.8,c); arc(ctx,0,2,8,-Math.PI*0.4,Math.PI*0.4,1.8,c);
  ctx.restore(); poly(ctx,[[-3,-11],[1,-18],[6,-15],[3,-10]],2.1,c,true);
  poly(ctx,[[-8,-2],[-3,-6],[1,-2]],2,c,true); poly(ctx,[[8,-2],[3,-6],[-1,-2]],2,c,true);
  poly(ctx,[[-6,7],[-2,11],[2,7],[6,11],[7,5],[-7,5]],2,c,true); bfDots(ctx,c);
 }else if(i===16){ bfFlame(ctx,-6,-3,0.95,c); bfLogs(ctx,-6,13,0.75,c); bfArrow(ctx,6,13,c);
 }else if(i===17){ poly(ctx,[[-15,-14],[13,-14],[13,14],[-15,14]],w,c,true);
  arc(ctx,-15,0,5,Math.PI*0.5,Math.PI*1.5,2.1,c); arc(ctx,13,0,5,Math.PI*1.5,Math.PI*2.5,2.1,c);
  line(ctx,-8,-7,6,-7,1.8,c); line(ctx,-8,0,6,0,1.8,c); line(ctx,-8,7,2,7,1.8,c);
  bfFlame(ctx,10,-14,0.4,c); textC(ctx,'?',13,24,'bold 14px sans-serif',c);
 }else if(i===18){ bfSteps(ctx,c); ctx.save(); ctx.translate(-8,-13); ctx.scale(1.05,0.8);
  ring(ctx,0,0,9,2.3,c); ctx.restore(); line(ctx,-14,-13,-2,-13,2,c);
  line(ctx,-8,-19,-8,-7,1.8,c); disc(ctx,-11,-16,1.7,c); disc(ctx,-5,-10,1.7,c);
 }else{ bfBook(ctx,c); bfFlame(ctx,3,-5,0.72,c); }
 ctx.restore(); }
function bfCrowd(ctx,x0,x1){ for(var x=x0;x<=x1;x+=26){ var h=34+((x*7)%9);
  ring(ctx,x,226-h,6,2,C_DIM); rr(ctx,x-8,226-h+7,16,h-7,6);
  ctx.fillStyle='#000000'; ctx.fill(); ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.stroke(); } }
function bfScene(ctx){ var k;
 for(k=0;k<30;k++) disc(ctx,14+((k*71)%424),10+((k*43)%120),1.5,C_FAINT);
 ring(ctx,424,24,11,2,C_DIM); arc(ctx,420,24,9,Math.PI*0.6,Math.PI*1.5,1.7,C_DIM);
 bfBurst(ctx,66,36,25,C_DIM,1.8); bfBurst(ctx,386,30,21,C_DIM,1.8); bfBurst(ctx,226,18,17,C_FAINT,1.6);
 fillPoly(ctx,[[0,226],[0,196],[70,182],[150,194],[226,186],[310,195],[386,183],[452,197],[452,226]],C_FILL);
 poly(ctx,[[0,196],[70,182],[150,194],[226,186],[310,195],[386,183],[452,197]],2,C_DIM);
 for(k=0;k<16;k++){ var gx=18+((k*59)%416); line(ctx,gx,220,gx-3,212,1.4,C_FAINT);
  line(ctx,gx+5,220,gx+8,213,1.4,C_FAINT); }
 line(ctx,16,150,16,216,3,C_DIM); line(ctx,84,150,84,216,3,C_DIM);
 poly(ctx,[[8,150],[50,132],[92,150],[84,158],[50,144],[16,158]],2.2,C_MD,true);
 for(k=0;k<5;k++) line(ctx,20+k*15,149-k*0,28+k*13,139+((k%2)*4),1.5,C_DIM);
 line(ctx,12,188,88,188,2.6,C_MD); line(ctx,12,188,12,216,2.2,C_DIM); line(ctx,88,188,88,216,2.2,C_DIM);
 for(k=0;k<4;k++){ ring(ctx,26+k*17,178,6,1.9,C_MD); line(ctx,26+k*17,172,26+k*17,164,1.9,C_MD); }
 textC(ctx,'TOFFEE',50,204,'bold 10px sans-serif',C_DIM);
 line(ctx,364,150,364,216,3,C_DIM); line(ctx,436,150,436,216,3,C_DIM);
 poly(ctx,[[356,150],[400,134],[444,150],[436,158],[400,146],[364,158]],2.2,C_MD,true);
 line(ctx,360,190,440,190,2.6,C_MD); line(ctx,360,190,360,216,2.2,C_DIM); line(ctx,440,190,440,216,2.2,C_DIM);
 for(k=0;k<4;k++) bfLantern(ctx,376+k*17,176,0.55,C_MD);
 textC(ctx,'SPARKLERS',400,206,'bold 9px sans-serif',C_DIM);
 bfCrowd(ctx,104,168); bfCrowd(ctx,288,348);
 line(ctx,148,188,148,216,3,C_MD); line(ctx,304,188,304,216,3,C_MD);
 disc(ctx,148,186,3,C_MD); disc(ctx,304,186,3,C_MD);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(148,192);
 ctx.quadraticCurveTo(190,206,226,200); ctx.quadraticCurveTo(262,206,304,192); ctx.stroke();
 for(k=0;k<6;k++){ var fx=162+k*26; poly(ctx,[[fx,196+((k%2)*3)],[fx+9,198+((k%2)*3)],[fx+4,206]],1.6,C_DIM,true); }
 bfLogs(ctx,226,196,2.6,C_DIM); bfLogs(ctx,226,186,2.1,C_MD);
 bfFlame(ctx,196,158,2.1,C_DIM); bfFlame(ctx,256,156,2.3,C_DIM);
 bfFlame(ctx,226,146,3.1,C_MD); bfFlame(ctx,226,158,1.9,C_HI);
 for(k=0;k<12;k++) disc(ctx,186+((k*37)%82),196-((k*29)%86),2-(k%3)*0.4,k%3?C_MD:C_HI);
 steam(ctx,188,84,30,C_DIM,2); steam(ctx,266,80,34,C_DIM,2);
 poly(ctx,[[214,60],[216,48],[236,48],[238,60]],2.4,C_HI,true); line(ctx,208,60,244,60,3.2,C_HI);
 ring(ctx,226,70,8,2.4,C_HI); disc(ctx,223,69,1.7,C_HI); disc(ctx,229,69,1.7,C_HI);
 arc(ctx,226,73,4,Math.PI*0.15,Math.PI*0.85,1.8,C_HI);
 line(ctx,226,78,226,94,3,C_HI); line(ctx,226,83,206,92,2.6,C_HI); line(ctx,226,83,246,92,2.6,C_HI);
 line(ctx,226,94,212,100,2.8,C_HI); line(ctx,212,100,212,112,2.8,C_HI);
 line(ctx,226,94,240,100,2.8,C_HI); line(ctx,240,100,240,112,2.8,C_HI);
 poly(ctx,[[218,80],[226,88],[234,80],[232,76],[220,76]],1.9,C_MD,true);
 line(ctx,8,222,444,222,2.4,C_MD); }
function bfWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); bfScene(ctx);
  beam(ctx,226,120,BF_POS[sel][0],BF_POS[sel][1]);
  for(i=0;i<20;i++){ var hot=i===sel; var px=BF_POS[i][0],py=BF_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); }
   bfGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  textC(ctx,'5 NOV',52,219,'bold 11px sans-serif',C_DIM); bfFlame(ctx,402,210,0.62,C_DIM);
  var nm=BF_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,200,nw+20,23);
  textC(ctx,nm,226,217,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  bfScene(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,72,0,Math.PI*2); ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); bfGlyph(ctx,i,112,112,2.75,C_HI);
  var nm2=BF_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=bfWrap(big||BF_NAMES[i],16),dl=bfWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
