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

var RK_NAMES=['Louise','Moraine','Johnston','Minnewanka','Sunshine','Hot Springs'];
var RK_FULL=['Lake Louise','Moraine Lake','Johnston Canyon','Lake Minnewanka','Sunshine Village','Banff Upper Hot Springs'];
var RK_POS=[[64,168],[142,108],[226,90],[314,108],[392,168],[226,196]];
function rkPine(ctx,x,y,s,c){ line(ctx,x,y,x,y-10*s,2.4,c);
 poly(ctx,[[x-8*s,y-7*s],[x,y-19*s],[x+8*s,y-7*s]],2,c,true);
 poly(ctx,[[x-6*s,y-14*s],[x,y-25*s],[x+6*s,y-14*s]],2,c,true);
 poly(ctx,[[x-4*s,y-20*s],[x,y-30*s],[x+4*s,y-20*s]],1.9,c,true); }
function rkPeak(ctx,x,base,w,h,c){ poly(ctx,[[x-w,base],[x-w*0.45,base-h*0.55],[x,base-h],[x+w*0.4,base-h*0.6],[x+w,base]],2.2,c,true);
 poly(ctx,[[x-7,base-h+9],[x,base-h],[x+7,base-h+10],[x+3,base-h+7],[x,base-h+12],[x-4,base-h+7]],1.8,c,true);
 line(ctx,x,base-h+12,x-6,base-h*0.45,1.5,c); line(ctx,x+2,base-h+13,x+w*0.35,base-h*0.4,1.5,c); }
function rkCanoe(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-20,-6],[20,-6],[14,2],[-14,2]],2.4,c,true); line(ctx,-20,-6,20,-6,2,c);
 line(ctx,-12,-3,12,-3,1.6,c); disc(ctx,0,-13,3.6,c);
 line(ctx,0,-9,0,-4,2.6,c); line(ctx,0,-7,9,-1,2.2,c); line(ctx,9,-1,13,4,2.2,c);
 poly(ctx,[[13,4],[17,8],[11,8]],1.8,c,true); ctx.restore(); }
function rkScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  rkPeak(ctx,24,-4,20,52,c); rkPine(ctx,-36,4,0.8,c); rkPine(ctx,36,5,0.7,c);
  poly(ctx,[[-34,2],[-34,-24],[-8,-24],[-8,2]],w,c,true);
  poly(ctx,[[-37,-24],[-21,-36],[-5,-24]],2.5,c,true);
  poly(ctx,[[-27,-24],[-27,-42],[-15,-42],[-15,-24]],w,c,true);
  poly(ctx,[[-30,-42],[-21,-56],[-12,-42]],2.5,c,true); line(ctx,-21,-56,-21,-62,1.9,c);
  poly(ctx,[[-21,-62],[-13,-59],[-21,-56]],1.8,c,true);
  for(k=0;k<3;k++)for(var j=0;j<2;j++)poly(ctx,[[-31+k*8,-20+j*11],[-26+k*8,-20+j*11],[-26+k*8,-14+j*11],[-31+k*8,-14+j*11]],1.5,c,true);
  disc(ctx,-21,-34,2.6,c); line(ctx,-34,-8,-8,-8,1.7,c);
  line(ctx,-10,5,10,5,2.4,c); for(k=0;k<4;k++)line(ctx,-7+k*6,5,-7+k*6,9,1.7,c);
  rkCanoe(ctx,20,4,0.85,c); wave(ctx,11,-34,36,c,1.9,3);
 }else if(i===1){
  poly(ctx,[[-38,-22],[-30,-48],[-22,-34],[-14,-56],[-6,-38],[2,-58],[10,-40],[18,-54],[26,-36],[34,-46],[38,-22]],w,c,true);
  for(k=0;k<5;k++){ var px=-30+k*16,py=[-48,-56,-58,-54,-46][k];
   poly(ctx,[[px-5,py+7],[px,py],[px+5,py+8],[px+2,py+5],[px,py+9],[px-3,py+5]],1.6,c,true); }
  line(ctx,-38,-22,38,-22,2,c); wave(ctx,-15,-36,36,c,2,3); wave(ctx,-8,-30,32,c,1.7,3);
  rkCanoe(ctx,14,-10,0.55,c); rkPine(ctx,-36,-4,0.75,c); rkPine(ctx,37,-3,0.65,c);
  var bx=[-30,-17,-4,9,22,33],br=[9,12,10,13,10,8];
  for(k=0;k<6;k++){ arc(ctx,bx[k],8,br[k],Math.PI,0,2.2,c);
   arc(ctx,bx[k]-3,8,br[k]*0.55,Math.PI*1.15,Math.PI*1.8,1.6,c); disc(ctx,bx[k]+3,2,1.8,c); }
  line(ctx,-38,8,38,8,2.4,c);
 }else if(i===2){
  poly(ctx,[[-38,8],[-38,-52],[-24,-58],[-15,-34],[-17,-8],[-24,8]],w,c,true);
  poly(ctx,[[38,8],[38,-48],[25,-56],[16,-32],[18,-6],[25,8]],w,c,true);
  for(k=0;k<4;k++){ line(ctx,-37,-42+k*13,-19,-38+k*13,1.6,c); line(ctx,37,-40+k*13,20,-36+k*13,1.6,c); }
  rkPine(ctx,-30,-52,0.62,c); rkPine(ctx,31,-50,0.58,c);
  poly(ctx,[[-15,-58],[-6,-50],[0,-60],[7,-50],[16,-57]],2,c);
  for(k=-1;k<=1;k++){ poly(ctx,[[k*6-2,-50],[k*6+2,-38],[k*6-2,-26],[k*6+2,-14],[k*6,-2]],1.9,c); }
  disc(ctx,-6,-44,1.9,c); disc(ctx,7,-36,1.9,c); disc(ctx,0,-20,2,c);
  line(ctx,-24,-24,25,-24,3,c); line(ctx,-24,-31,25,-31,2,c);
  for(k=0;k<7;k++)line(ctx,-21+k*7,-31,-21+k*7,-24,1.7,c);
  person(ctx,8,-24,8,c); wave(ctx,5,-22,24,c,2,3); wave(ctx,10,-30,32,c,1.7,3);
 }else if(i===3){
  rkPeak(ctx,-24,-16,22,42,c); rkPeak(ctx,26,-16,20,36,c);
  line(ctx,-38,-14,38,-14,1.9,c); rkPine(ctx,-36,-12,0.7,c); rkPine(ctx,-28,-12,0.55,c);
  poly(ctx,[[24,-14],[38,-14],[38,10],[27,10]],w,c,true);
  for(k=0;k<3;k++)line(ctx,26,-6+k*6,37,-6+k*6,1.6,c);
  arc(ctx,30,12,7,Math.PI*1.1,Math.PI*1.9,1.8,c); arc(ctx,22,13,6,Math.PI*1.1,Math.PI*1.9,1.6,c);
  poly(ctx,[[-26,-2],[16,-2],[10,7],[-19,7]],2.5,c,true); line(ctx,-26,-2,16,-2,2,c);
  poly(ctx,[[-16,-2],[-16,-14],[6,-14],[6,-2]],w,c,true);
  poly(ctx,[[-19,-14],[9,-14],[6,-19],[-16,-19]],2.1,c,true);
  for(k=0;k<3;k++)poly(ctx,[[-13+k*7,-11],[-8+k*7,-11],[-8+k*7,-6],[-13+k*7,-6]],1.5,c,true);
  line(ctx,11,-2,11,-24,2.2,c); poly(ctx,[[11,-24],[20,-21],[11,-18]],1.8,c,true);
  disc(ctx,-5,-23,2.4,c); wave(ctx,11,-36,20,c,1.9,3); wave(ctx,6,-34,-24,c,1.6,2);
 }else if(i===4){
  poly(ctx,[[-38,8],[-38,-34],[-8,-58],[38,-30],[38,8]],w,c,true);
  poly(ctx,[[-16,-50],[-8,-58],[2,-50],[-3,-46],[-8,-51],[-12,-46]],1.7,c,true);
  poly(ctx,[[-30,-28],[-12,-18],[4,-24],[20,-8]],1.8,c);
  poly(ctx,[[-34,-12],[-14,-4],[6,-10],[26,4]],1.8,c);
  poly(ctx,[[-8,-42],[6,-32],[2,-16],[16,-4]],1.6,c);
  line(ctx,-38,-62,38,-38,2.2,c);
  var gx=[-20,12],gy=[-56,-46];
  for(k=0;k<2;k++){ line(ctx,gx[k],gy[k],gx[k],gy[k]+8,2.2,c);
   poly(ctx,[[gx[k]-8,gy[k]+8],[gx[k]+8,gy[k]+8],[gx[k]+7,gy[k]+22],[gx[k]-7,gy[k]+22]],2.2,c,true);
   line(ctx,gx[k]-8,gy[k]+14,gx[k]+8,gy[k]+14,1.6,c); line(ctx,gx[k],gy[k]+8,gx[k],gy[k]+22,1.5,c); }
  poly(ctx,[[-34,8],[-34,-6],[-14,-6],[-14,8]],w,c,true);
  poly(ctx,[[-37,-6],[-24,-16],[-11,-6]],2.3,c,true);
  poly(ctx,[[-28,8],[-28,-1],[-21,-1],[-21,8]],1.7,c,true); disc(ctx,-17,-2,2,c);
  rkPine(ctx,34,8,0.8,c); rkPine(ctx,24,9,0.6,c);
  disc(ctx,14,-2,3,c); line(ctx,14,1,11,8,2.4,c); line(ctx,13,3,6,6,2,c); line(ctx,13,3,20,5,2,c);
  line(ctx,5,10,18,10,2.2,c); line(ctx,7,13,20,13,2.2,c);
 }else{
  rkPeak(ctx,-26,-18,20,40,c); rkPine(ctx,36,2,0.85,c); rkPine(ctx,-37,4,0.7,c);
  poly(ctx,[[-24,0],[-24,-30],[24,-30],[24,0]],w,c,true);
  poly(ctx,[[-29,-30],[0,-44],[29,-30]],2.6,c,true); line(ctx,-29,-30,29,-30,2,c);
  disc(ctx,0,-36,3,c);
  for(k=0;k<3;k++){ var ax=-16+k*16;
   poly(ctx,[[ax-5,0],[ax-5,-14],[ax,-20],[ax+5,-14],[ax+5,0]],1.9,c,true);
   line(ctx,ax-5,-8,ax+5,-8,1.5,c); }
  line(ctx,-24,-24,24,-24,1.7,c);
  arc(ctx,0,8,34,Math.PI*0.08,Math.PI*0.92,2.6,c);
  line(ctx,-33,1,33,1,2.4,c); wave(ctx,6,-26,26,c,1.9,3);
  steam(ctx,-18,-2,20,c,2.1); steam(ctx,0,-4,26,c,2.2); steam(ctx,18,-2,20,c,2.1);
  disc(ctx,-9,0,3.4,c); arc(ctx,-9,4,6,Math.PI,0,2.2,c);
  disc(ctx,11,1,3.2,c); arc(ctx,11,5,5.5,Math.PI,0,2.1,c);
  line(ctx,-34,12,34,12,2.2,c); for(k=0;k<6;k++)line(ctx,-30+k*12,12,-30+k*12,16,1.6,c); }
 ctx.restore(); }
function rkMount(ctx){ var k;
 fillPoly(ctx,[[0,222],[0,132],[38,84],[74,116],[112,58],[150,102],[190,44],[228,92],[266,50],[304,100],[342,62],[380,110],[416,76],[452,118],[452,222]],C_FILL);
 poly(ctx,[[0,132],[38,84],[74,116],[112,58],[150,102],[190,44],[228,92],[266,50],[304,100],[342,62],[380,110],[416,76],[452,118]],2.6,C_DIM);
 var pk=[[112,58],[190,44],[266,50],[342,62],[38,84],[416,76]];
 for(k=0;k<pk.length;k++){ poly(ctx,[[pk[k][0]-11,pk[k][1]+13],[pk[k][0],pk[k][1]],[pk[k][0]+11,pk[k][1]+14],[pk[k][0]+5,pk[k][1]+9],[pk[k][0],pk[k][1]+16],[pk[k][0]-6,pk[k][1]+9]],1.7,C_MD);
  line(ctx,pk[k][0],pk[k][1]+16,pk[k][0]-9,pk[k][1]+40,1.3,C_FAINT);
  line(ctx,pk[k][0]+3,pk[k][1]+15,pk[k][0]+13,pk[k][1]+38,1.3,C_FAINT); }
 poly(ctx,[[190,60],[202,96],[214,132],[204,132],[194,98]],1.5,C_FAINT,true);
 for(k=0;k<16;k++){ var cx=20+((k*71)%412),cy=96+((k*43)%96);
  line(ctx,cx,cy,cx-6,cy+15,1.2,C_FAINT); line(ctx,cx+10,cy+5,cx+5,cy+19,1.1,C_FAINT); }
 ring(ctx,34,30,13,2,C_DIM); ring(ctx,41,26,11,1.6,C_FAINT);
 for(k=0;k<18;k++)disc(ctx,18+((k*89)%420),14+((k*37)%52),1.5,C_FAINT);
 line(ctx,0,72,452,34,1.7,C_DIM);
 var gx=[96,356],gy=[64,42];
 for(k=0;k<2;k++){ line(ctx,gx[k],gy[k],gx[k],gy[k]+9,2,C_MD);
  poly(ctx,[[gx[k]-11,gy[k]+9],[gx[k]+11,gy[k]+9],[gx[k]+9,gy[k]+27],[gx[k]-9,gy[k]+27]],2,C_MD,true);
  line(ctx,gx[k]-11,gy[k]+17,gx[k]+11,gy[k]+17,1.5,C_DIM); line(ctx,gx[k],gy[k]+9,gx[k],gy[k]+27,1.4,C_DIM); }
 wave(ctx,150,6,120,C_DIM,2,4); wave(ctx,150,336,446,C_DIM,2,4);
 wave(ctx,182,4,96,C_FAINT,2,4); wave(ctx,182,356,448,C_FAINT,2,4);
 wave(ctx,208,4,150,C_DIM,2.2,4); wave(ctx,208,308,448,C_DIM,2.2,4);
 rkPine(ctx,22,214,1,C_DIM); rkPine(ctx,44,220,0.8,C_DIM); rkPine(ctx,118,156,0.72,C_DIM);
 rkPine(ctx,334,156,0.75,C_DIM); rkPine(ctx,414,218,0.9,C_DIM); rkPine(ctx,436,210,0.75,C_DIM);
 rkPine(ctx,196,140,0.6,C_DIM); rkPine(ctx,262,140,0.6,C_DIM);
 poly(ctx,[[8,222],[30,210],[52,222]],1.8,C_DIM,true); poly(ctx,[[400,222],[424,208],[446,222]],1.8,C_DIM,true);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function rkWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  rkMount(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  rkScene(ctx,sel,112,172,1.45,C_HI); rkPine(ctx,40,200,0.85,C_DIM); rkPine(ctx,184,200,0.75,C_DIM);
  var nm=RK_FULL[sel],ns=nm.length>17?11:14,nw=textW(nm,ns);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold '+ns+'px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=rkWrap(big||RK_FULL[sel],17),dl=rkWrap(detail,25).slice(0,4);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; rkMount(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=RK_POS[i][0],py=RK_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   rkScene(ctx,i,px,py,0.88,c);
   var lw=textW(RK_NAMES[i],12);
   ctx.fillStyle='#000000'; ctx.fillRect(px-lw/2-6,py+11,lw+12,18);
   textC(ctx,RK_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
