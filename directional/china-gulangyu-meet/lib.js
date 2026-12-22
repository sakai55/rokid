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

var GY_NAMES=['日光岩','菽庄花园','皓月园','钢琴馆','八卦楼','三一堂'];
var GY_FULL=['日光岩','菽庄花园','皓月园','鼓浪屿钢琴博物馆','八卦楼','三一堂'];
var GY_POS=[[66,150],[140,94],[226,80],[314,94],[388,150],[226,196]];
function gyBanyan(ctx,x,y,s,c){ line(ctx,x,y,x-3*s,y-16*s,3,c); line(ctx,x,y,x+5*s,y-15*s,2.6,c);
 ring(ctx,x-10*s,y-22*s,9*s,2,c); ring(ctx,x+2*s,y-28*s,11*s,2.1,c); ring(ctx,x+13*s,y-21*s,8*s,1.9,c);
 for(var k=-2;k<=2;k++)line(ctx,x+k*7*s,y-16*s,x+k*7*s-2*s,y-2*s,1.3,c);
 disc(ctx,x-4*s,y-26*s,1.8*s,c); disc(ctx,x+8*s,y-24*s,1.8*s,c); }
function gyRoof(ctx,x,y,w,c){ poly(ctx,[[x-w,y],[x-w+5,y-5],[x-w*0.5,y-9],[x+w*0.5,y-9],[x+w-5,y-5],[x+w,y],[x+w-6,y+4],[x-w+6,y+4]],2.3,c,true);
 line(ctx,x-w*0.5,y-9,x+w*0.5,y-9,2.5,c);
 for(var k=-3;k<=3;k++)line(ctx,x+k*w/4,y-6+Math.abs(k)*0.7,x+k*w/4,y+2,1.2,c); }
function gyScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-30,14],[-34,-16],[-22,-44],[-4,-58],[16,-54],[30,-34],[34,-6],[28,14]],w,c,true);
  poly(ctx,[[-22,-44],[-8,-30],[4,-42],[16,-54]],1.8,c);
  poly(ctx,[[-30,-12],[-14,-22],[2,-12],[18,-24],[32,-14]],1.7,c);
  line(ctx,-14,-30,-18,-6,1.6,c); line(ctx,10,-34,6,-10,1.6,c); line(ctx,20,-20,14,4,1.5,c);
  poly(ctx,[[-16,-58],[20,-58],[24,-50],[-12,-50]],2.4,c,true);
  for(k=0;k<6;k++)line(ctx,-11+k*6,-58,-11+k*6,-50,1.6,c);
  line(ctx,-16,-58,20,-58,2.6,c);
  person(ctx,2,-58,7,c);
  line(ctx,24,-50,34,-34,2,c); line(ctx,28,-42,36,-28,1.8,c);
  for(k=0;k<4;k++)line(ctx,26+k*3,-44+k*5,32+k*3,-44+k*5,1.7,c);
  gyBanyan(ctx,-32,14,0.8,c); gyBanyan(ctx,33,15,0.62,c);
  poly(ctx,[[-38,16],[-20,10],[0,15],[20,10],[38,16]],2,c);
  disc(ctx,-6,-66,4,c); ring(ctx,-6,-66,7.5,1.4,c);
 }else if(i===1){
  poly(ctx,[[-38,-20],[-26,-40],[-12,-28],[2,-44],[16,-30],[30,-42],[38,-24],[38,-14],[-38,-14]],1.9,c,true);
  wave(ctx,8,-38,38,c,2.1,3); wave(ctx,15,-34,36,c,1.8,2.5);
  poly(ctx,[[-8,-14],[-2,-30],[6,-22],[12,-36],[20,-24],[26,-14]],2.1,c,true);
  line(ctx,4,-24,2,-14,1.5,c); line(ctx,16,-26,18,-14,1.5,c);
  gyBanyan(ctx,32,-12,0.7,c);
  line(ctx,-24,-14,-24,-38,3,c); line(ctx,-4,-14,-4,-38,3,c);
  line(ctx,-28,-14,0,-14,2.6,c);
  poly(ctx,[[-30,-38],[2,-38],[0,-32],[-28,-32]],2.2,c,true);
  for(k=0;k<4;k++)line(ctx,-24+k*7,-38,-24+k*7,-32,1.4,c);
  gyRoof(ctx,-14,-44,24,c); gyRoof(ctx,-14,-54,15,c);
  line(ctx,-14,-63,-14,-70,2.2,c); disc(ctx,-14,-72,2.6,c);
  poly(ctx,[[-21,-32],[-21,-20],[-7,-20],[-7,-32]],1.7,c,true);
  arc(ctx,-14,-20,5,Math.PI,0,1.7,c);
  arc(ctx,8,8,20,Math.PI*1.08,Math.PI*1.92,2.8,c);
  arc(ctx,8,10,15,Math.PI*1.1,Math.PI*1.9,1.8,c);
  for(k=0;k<5;k++){ var bx=-6+k*7; line(ctx,bx,-6-Math.sin(k/4*Math.PI)*6,bx,-1-Math.sin(k/4*Math.PI)*6,1.7,c); }
  person(ctx,8,-11,6.5,c);
  disc(ctx,-34,2,2,c); disc(ctx,30,4,2,c);
 }else if(i===2){
  ring(ctx,0,-30,34,2.6,c); ring(ctx,0,-30,28,1.5,c);
  disc(ctx,22,-56,4.5,c); ring(ctx,22,-56,8,1.4,c);
  poly(ctx,[[-30,14],[30,14],[24,2],[-24,2]],2.5,c,true);
  line(ctx,-24,8,24,8,1.7,c);
  poly(ctx,[[-12,2],[-12,-6],[12,-6],[12,2]],2.2,c,true);
  line(ctx,-7,-6,-7,-24,3.2,c); line(ctx,7,-6,7,-24,3.2,c);
  poly(ctx,[[-13,-24],[13,-24],[10,-44],[-10,-44]],w,c,true);
  line(ctx,-13,-32,13,-32,1.8,c); line(ctx,0,-44,0,-24,1.6,c);
  disc(ctx,0,-38,3,c); line(ctx,-8,-27,8,-27,2,c);
  line(ctx,-10,-42,-24,-30,3,c); line(ctx,10,-42,24,-50,3,c);
  line(ctx,24,-50,30,-66,2.6,c); poly(ctx,[[30,-66],[35,-58],[27,-57]],2,c,true);
  disc(ctx,0,-52,6.5,c);
  poly(ctx,[[-9,-56],[9,-56],[6,-64],[-6,-64]],2.3,c,true);
  line(ctx,-11,-56,11,-56,2.6,c); disc(ctx,0,-67,2.4,c);
  poly(ctx,[[-6,-46],[6,-46],[4,-40],[-4,-40]],1.7,c,true);
  wave(ctx,16,-38,38,c,2,3);
  gyBanyan(ctx,-34,12,0.62,c); gyBanyan(ctx,34,12,0.62,c);
 }else if(i===3){
  poly(ctx,[[-34,-8],[14,-8],[30,-14],[34,-24],[26,-34],[2,-36],[-34,-30]],w,c,true);
  poly(ctx,[[-30,-30],[8,-52],[30,-36],[2,-34],[-22,-28]],2.5,c,true);
  line(ctx,-30,-30,8,-52,2.2,c); line(ctx,8,-52,24,-38,1.8,c);
  line(ctx,-14,-34,-6,-50,2,c);
  poly(ctx,[[-38,-8],[-16,-8],[-16,2],[-38,2]],2.3,c,true);
  for(k=0;k<7;k++){ line(ctx,-35+k*3.2,-8,-35+k*3.2,2,1.4,c);
   if(k%2===0)poly(ctx,[[-34+k*3.2,-8],[-32.4+k*3.2,-8],[-32.4+k*3.2,-2],[-34+k*3.2,-2]],1.3,c,true); }
  line(ctx,-30,2,-30,14,2.8,c); line(ctx,24,-16,24,14,2.8,c); line(ctx,2,-10,2,12,2.4,c);
  ring(ctx,-30,16,3,1.8,c); ring(ctx,24,16,3,1.8,c); ring(ctx,2,14,2.6,1.7,c);
  line(ctx,-24,8,20,8,1.7,c);
  poly(ctx,[[-12,14],[-12,6],[10,6],[10,14]],2,c,true);
  for(k=0;k<3;k++)line(ctx,-8+k*7,6,-8+k*7,14,1.4,c);
  disc(ctx,30,-52,3.4,c); line(ctx,33.4,-52,33.4,-66,2.2,c);
  poly(ctx,[[33.4,-66],[41,-62],[33.4,-58]],1.9,c,true);
  disc(ctx,18,-62,3,c); line(ctx,21,-62,21,-74,2.1,c);
  poly(ctx,[[21,-74],[28,-70],[21,-66]],1.8,c,true);
  disc(ctx,-24,-48,2.8,c); line(ctx,-21.2,-48,-21.2,-60,2,c);
  line(ctx,-38,17,38,17,2.2,c);
 }else if(i===4){
  poly(ctx,[[-30,14],[-30,-22],[30,-22],[30,14]],w,c,true);
  line(ctx,-30,-6,30,-6,1.8,c); line(ctx,-30,6,30,6,1.6,c);
  for(k=0;k<4;k++){ var ax=-21+k*14;
   poly(ctx,[[ax-4,14],[ax-4,-2],[ax,-7],[ax+4,-2],[ax+4,14]],1.8,c,true);
   poly(ctx,[[ax-4,-10],[ax-4,-18],[ax,-21],[ax+4,-18],[ax+4,-10]],1.6,c,true); }
  poly(ctx,[[-34,-22],[34,-22],[28,-30],[-28,-30]],2.5,c,true);
  arc(ctx,0,-30,24,Math.PI,0,3,c); arc(ctx,0,-30,17,Math.PI,0,1.9,c);
  for(k=-3;k<=3;k++)poly(ctx,[[k*7,-30],[k*4.5,-52+Math.abs(k)*2.5]],1.6,c);
  line(ctx,-24,-38,24,-38,1.6,c);
  line(ctx,0,-54,0,-64,2.4,c); disc(ctx,0,-67,3,c);
  poly(ctx,[[-6,-58],[6,-58],[0,-64]],1.9,c,true);
  poly(ctx,[[-38,14],[-38,-12],[-30,-12],[-30,14]],2,c,true);
  poly(ctx,[[30,14],[30,-12],[38,-12],[38,14]],2,c,true);
  poly(ctx,[[-40,-12],[-34,-20],[-28,-12]],2.2,c,true);
  poly(ctx,[[28,-12],[34,-20],[40,-12]],2.2,c,true);
  disc(ctx,-34,-4,2.2,c); disc(ctx,34,-4,2.2,c);
  gyBanyan(ctx,-36,15,0.5,c); gyBanyan(ctx,36,15,0.5,c);
 }else{
  poly(ctx,[[-26,14],[-26,-18],[10,-18],[10,14]],w,c,true);
  poly(ctx,[[-31,-18],[-8,-34],[15,-18]],2.7,c,true); line(ctx,-31,-18,15,-18,1.9,c);
  for(k=0;k<4;k++)line(ctx,-22+k*9,-21-Math.abs(k-1.5)*2,-22+k*9,-18,1.3,c);
  poly(ctx,[[-20,14],[-20,-2],[-14,-9],[-8,-2],[-8,14]],2,c,true);
  line(ctx,-14,-9,-14,14,1.5,c); line(ctx,-20,4,-8,4,1.4,c);
  poly(ctx,[[0,14],[0,0],[6,-6],[10,0],[10,14]],1.8,c,true);
  poly(ctx,[[10,14],[10,-30],[28,-30],[28,14]],w,c,true);
  poly(ctx,[[7,-30],[19,-46],[31,-30]],2.7,c,true);
  poly(ctx,[[14,-46],[19,-58],[24,-46]],2.4,c,true);
  line(ctx,19,-58,19,-70,2.6,c); line(ctx,13,-64,25,-64,2.6,c);
  poly(ctx,[[15,-22],[15,-12],[19,-17],[23,-12],[23,-22]],1.9,c,true);
  line(ctx,19,-17,19,-22,1.4,c);
  poly(ctx,[[15,14],[15,2],[19,-3],[23,2],[23,14]],1.9,c,true);
  disc(ctx,19,-36,3,c);
  gyBanyan(ctx,-34,14,0.72,c); gyBanyan(ctx,36,15,0.58,c);
  line(ctx,-38,16,38,16,2.2,c);
  for(k=0;k<5;k++)disc(ctx,-28+k*14,12,1.5,c); } ctx.restore(); }
function gyLand(ctx){ var k;
 wave(ctx,26,6,120,C_FAINT,2,4); wave(ctx,26,332,446,C_FAINT,2,4);
 wave(ctx,206,4,110,C_DIM,2,4); wave(ctx,206,342,448,C_DIM,2,4);
 wave(ctx,218,20,150,C_FAINT,1.8,3); wave(ctx,218,302,432,C_FAINT,1.8,3);
 fillPoly(ctx,[[226,34],[322,52],[392,104],[402,164],[330,208],[226,220],[120,208],[52,162],[62,102],[132,50]],C_FILL);
 poly(ctx,[[226,34],[322,52],[392,104],[402,164],[330,208],[226,220],[120,208],[52,162],[62,102],[132,50]],2.6,C_DIM,true);
 poly(ctx,[[226,52],[308,68],[372,112],[380,158],[318,194],[226,204],[134,194],[74,156],[82,108],[144,66]],1.5,C_FAINT,true);
 for(k=0;k<28;k++){ var a=k/28*Math.PI*2,rx=196,ry=96;
  var x1=226+Math.cos(a)*rx,y1=126+Math.sin(a)*ry,x2=226+Math.cos(a+0.09)*rx,y2=126+Math.sin(a+0.09)*ry;
  if(y1>36&&y1<220)line(ctx,x1,y1,x2,y2,2,C_MD); }
 poly(ctx,[[18,196],[34,186],[50,196],[42,204],[24,204]],2,C_MD,true);
 poly(ctx,[[26,186],[26,176],[40,176],[40,186]],1.8,C_MD,true);
 line(ctx,40,176,40,166,1.9,C_MD); steam(ctx,43,164,12,C_DIM,1.8);
 wave(ctx,210,10,70,C_DIM,1.9,3);
 var rf=[[104,150],[164,66],[286,62],[352,150],[150,190],[306,188],[226,58]];
 for(k=0;k<rf.length;k++){ poly(ctx,[[rf[k][0]-13,rf[k][1]],[rf[k][0],rf[k][1]-10],[rf[k][0]+13,rf[k][1]]],1.9,C_DIM,true);
  line(ctx,rf[k][0]-10,rf[k][1],rf[k][0]-10,rf[k][1]+8,1.6,C_DIM);
  line(ctx,rf[k][0]+10,rf[k][1],rf[k][0]+10,rf[k][1]+8,1.6,C_DIM); }
 gyBanyan(ctx,92,196,0.85,C_DIM); gyBanyan(ctx,364,198,0.8,C_DIM);
 gyBanyan(ctx,120,104,0.62,C_DIM); gyBanyan(ctx,336,106,0.62,C_DIM);
 disc(ctx,420,36,9,C_DIM); ring(ctx,420,36,14,1.6,C_FAINT);
 for(k=0;k<12;k++)disc(ctx,20+((k*89)%410),14+((k*29)%40),1.5,C_FAINT);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function gyWrap(s,n){ var out=[],cur='',str=String(s||''),k;
 for(k=0;k<str.length;k++){ if(cur.length>=n){ out.push(cur); cur=''; } cur+=str[k]; }
 if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  gyLand(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  gyScene(ctx,sel,112,172,1.45,C_HI); gyBanyan(ctx,40,202,0.8,C_DIM); gyBanyan(ctx,186,202,0.7,C_DIM);
  var nm=GY_FULL[sel],ns=nm.length>7?12:15,nw=textW(nm,ns);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold '+ns+'px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=gyWrap(big||GY_FULL[sel],8),dl=gyWrap(detail,13).slice(0,4);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; gyLand(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=GY_POS[i][0],py=GY_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   gyScene(ctx,i,px,py,0.88,c);
   var lw=textW(GY_NAMES[i],12);
   ctx.fillStyle='#000000'; ctx.fillRect(px-lw/2-6,py+11,lw+12,18);
   textC(ctx,GY_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+36,py-46,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,226,10,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-12,2,bw+24,27);
   poly(ctx,[[226-bw/2-12,2],[226+bw/2+12,2],[226+bw/2+12,29],[226-bw/2-12,29]],2,C_MD,true);
   disc(ctx,226-bw/2-5,8,2,C_MD); disc(ctx,226+bw/2+5,8,2,C_MD);
   textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ var dw=textW(detail,12);
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2-8,32,dw+16,20);
   textC(ctx,detail,226,47,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
