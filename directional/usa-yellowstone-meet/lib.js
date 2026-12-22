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

var YS_NAMES=['Old Faithful','Prismatic','Mammoth','Lake','Lamar','Canyon'];
var YS_FULL=['Old Faithful','Grand Prismatic Spring','Mammoth Hot Springs','Yellowstone Lake','Lamar Valley','Canyon Village'];
var YS_POS=[[64,160],[138,100],[226,86],[316,100],[390,160],[226,198]];
function ysPine(ctx,x,y,s,c){ line(ctx,x,y,x,y-9*s,2.2,c);
 poly(ctx,[[x-7*s,y-6*s],[x,y-17*s],[x+7*s,y-6*s]],1.9,c,true);
 poly(ctx,[[x-5*s,y-12*s],[x,y-23*s],[x+5*s,y-12*s]],1.9,c,true);
 poly(ctx,[[x-3.5*s,y-18*s],[x,y-28*s],[x+3.5*s,y-18*s]],1.8,c,true); }
function ysPool(ctx,x,y,rx,c){ ctx.save(); ctx.translate(x,y); ctx.scale(1,0.42);
 ring(ctx,0,0,rx,2.2,c); ring(ctx,0,0,rx*0.68,1.8,c); ring(ctx,0,0,rx*0.38,1.7,c);
 ctx.restore(); }
function ysScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-36,12],[-24,-4],[-12,-14],[12,-14],[24,-4],[36,12]],w,c,true);
  poly(ctx,[[-24,-4],[-12,-10],[12,-10],[24,-4]],1.7,c);
  for(k=0;k<5;k++)disc(ctx,-22+k*11,4+((k%2)*4),1.8,c);
  poly(ctx,[[-7,-14],[-4,-34],[0,-52],[4,-34],[7,-14]],2.6,c,true);
  poly(ctx,[[-3,-20],[-1,-44],[2,-20]],1.8,c);
  for(k=0;k<7;k++){ var dx=-26+k*8.5,dy=-58-Math.sin(k/6*Math.PI)*14;
   poly(ctx,[[0,-50],[dx*0.55,dy+16],[dx,dy+26]],1.7,c); disc(ctx,dx,dy+24,2.2,c); }
  disc(ctx,0,-74,3,c); disc(ctx,-10,-68,2.4,c); disc(ctx,11,-67,2.4,c);
  steam(ctx,-18,-16,26,c,2); steam(ctx,19,-16,30,c,2);
  ysPine(ctx,-36,12,0.8,c); ysPine(ctx,36,12,0.72,c); ysPine(ctx,28,13,0.55,c);
  poly(ctx,[[-38,16],[38,16],[38,11],[-38,11]],2.3,c,true);
  for(k=0;k<8;k++)line(ctx,-32+k*9,11,-32+k*9,16,1.6,c);
  person(ctx,-20,11,6,c); person(ctx,16,11,6,c);
 }else if(i===1){
  poly(ctx,[[-38,-30],[-24,-48],[-8,-36],[8,-52],[24,-38],[38,-46],[38,-30]],1.9,c,true);
  ysPine(ctx,-34,-28,0.6,c); ysPine(ctx,34,-28,0.55,c);
  ctx.save(); ctx.translate(0,-6); ctx.scale(1,0.46);
  ring(ctx,0,0,38,3,c); ring(ctx,0,0,30,2.4,c); ring(ctx,0,0,22,2.2,c);
  ring(ctx,0,0,14,2,c); ring(ctx,0,0,7,1.9,c); ctx.restore();
  for(k=0;k<8;k++){ var a=k/8*Math.PI*2;
   line(ctx,Math.cos(a)*24,-6+Math.sin(a)*11,Math.cos(a)*36,-6+Math.sin(a)*16.5,1.5,c); }
  steam(ctx,-16,-18,24,c,2); steam(ctx,2,-22,30,c,2.1); steam(ctx,18,-17,22,c,1.9);
  arc(ctx,0,16,40,Math.PI*0.12,Math.PI*0.88,3,c);
  arc(ctx,0,16,33,Math.PI*0.15,Math.PI*0.85,2,c);
  for(k=0;k<7;k++){ var bx=-30+k*10,by=16-Math.sqrt(Math.max(0,1600-bx*bx))*0+ (Math.abs(bx)>20?2:6);
   line(ctx,bx,8+Math.abs(bx)*0.22,bx,15+Math.abs(bx)*0.22,1.8,c); }
  person(ctx,-14,13,6,c); person(ctx,15,13,6,c);
  disc(ctx,-28,-2,2,c); disc(ctx,28,-3,2,c);
 }else if(i===2){
  poly(ctx,[[-38,-38],[-22,-56],[-6,-44],[10,-60],[26,-46],[38,-54],[38,-38]],1.9,c,true);
  ysPine(ctx,-34,-36,0.62,c); ysPine(ctx,34,-36,0.58,c);
  var tw=[[-30,-30,30],[-24,-18,34],[-16,-6,36],[-6,6,38]];
  for(k=0;k<4;k++){ var tx=tw[k][0],ty=tw[k][1],tr=tw[k][2];
   ctx.save(); ctx.translate(tx+tr*0.4,ty); ctx.scale(1,0.34);
   arc(ctx,0,0,tr,0,Math.PI,2.6,c); arc(ctx,0,0,tr*0.7,0,Math.PI,1.8,c); ctx.restore();
   line(ctx,tx-tr*0.6,ty,tx-tr*0.6,ty+9,2,c); line(ctx,tx+tr*1.4,ty,tx+tr*1.4,ty+9,2,c);
   wave(ctx,ty+3,tx-tr*0.3,tx+tr*1.1,c,1.5,2); }
  steam(ctx,-18,-34,24,c,2); steam(ctx,4,-22,28,c,2.1); steam(ctx,22,-10,22,c,1.9);
  line(ctx,30,14,30,-18,2.6,c); line(ctx,30,-10,20,-20,2,c); line(ctx,30,-14,38,-24,2,c);
  line(ctx,24,-16,18,-24,1.7,c); line(ctx,34,-20,38,-28,1.7,c);
  poly(ctx,[[-38,16],[38,16]],2.4,c);
  for(k=0;k<6;k++)disc(ctx,-30+k*12,12,1.7,c);
  person(ctx,-28,15,6,c);
 }else if(i===3){
  poly(ctx,[[-38,-16],[-26,-46],[-12,-30],[0,-52],[14,-32],[28,-48],[38,-28],[38,-16]],w,c,true);
  for(k=0;k<3;k++)poly(ctx,[[-30+k*26,-40+((k%2)*6)],[-26+k*26,-46+((k%2)*-4)],[-21+k*26,-39]],1.6,c,true);
  line(ctx,-38,-14,38,-14,2,c);
  ysPine(ctx,-34,-12,0.72,c); ysPine(ctx,-25,-12,0.55,c); ysPine(ctx,34,-12,0.68,c); ysPine(ctx,25,-12,0.52,c);
  wave(ctx,-2,-38,38,c,2,3); wave(ctx,8,-38,38,c,1.8,3); wave(ctx,15,-32,36,c,1.7,2.5);
  poly(ctx,[[-22,2],[18,2],[11,10],[-14,10]],2.7,c,true); line(ctx,-22,2,18,2,2,c);
  poly(ctx,[[-12,2],[-12,-10],[8,-10],[8,2]],w,c,true);
  poly(ctx,[[-15,-10],[11,-10],[8,-15],[-12,-15]],2.1,c,true);
  for(k=0;k<3;k++)poly(ctx,[[-9+k*6,-8],[-4+k*6,-8],[-4+k*6,-3],[-9+k*6,-3]],1.5,c,true);
  line(ctx,13,2,13,-22,2.2,c); poly(ctx,[[13,-22],[22,-19],[13,-16]],1.8,c,true);
  disc(ctx,-2,-19,2.4,c); wave(ctx,5,-26,-16,c,1.7,2);
  poly(ctx,[[-38,14],[-24,14],[-24,10],[-38,10]],2.1,c,true);
  for(k=0;k<3;k++)line(ctx,-34+k*6,10,-34+k*6,16,1.7,c);
  person(ctx,-30,10,6,c);
 }else if(i===4){
  poly(ctx,[[-38,-8],[-28,-36],[-12,-24],[2,-42],[18,-26],[32,-38],[38,-22],[38,-8]],2,c,true);
  ysPine(ctx,-33,-14,0.6,c); ysPine(ctx,34,-14,0.55,c);
  poly(ctx,[[-38,16],[-20,2],[0,10],[20,0],[38,12],[38,16]],1.9,c,true);
  wave(ctx,12,-30,30,c,1.8,2.5);
  poly(ctx,[[-26,-14],[-20,-30],[-4,-36],[16,-34],[28,-26],[30,-14],[22,-8],[-14,-8],[-24,-10]],3,c,true);
  poly(ctx,[[-26,-14],[-34,-22],[-36,-12],[-30,-4],[-22,-6]],2.8,c,true);
  arc(ctx,-31,-20,6,Math.PI*0.9,Math.PI*1.9,2.4,c);
  arc(ctx,-38,-16,5,Math.PI*0.6,Math.PI*1.5,2.2,c);
  disc(ctx,-31,-15,2,c); poly(ctx,[[-36,-8],[-30,-2],[-26,-8]],2,c,true);
  poly(ctx,[[-22,-32],[-16,-40],[-8,-34]],2.2,c,true);
  line(ctx,-16,-9,-16,8,3.2,c); line(ctx,-6,-8,-6,8,3,c);
  line(ctx,16,-9,16,8,3,c); line(ctx,24,-10,24,8,3,c);
  poly(ctx,[[-19,8],[-13,8],[-13,11],[-19,11]],1.8,c,true);
  poly(ctx,[[13,8],[19,8],[19,11],[13,11]],1.8,c,true);
  poly(ctx,[[30,-24],[36,-14],[34,-2]],2.4,c);
  poly(ctx,[[34,-4],[38,2],[31,3]],2,c,true);
  line(ctx,-14,-24,18,-22,1.7,c); line(ctx,-12,-16,20,-15,1.6,c);
  for(k=0;k<7;k++){ var gx=-34+k*11; line(ctx,gx,14,gx-3,7,1.7,c); line(ctx,gx+3,14,gx+5,8,1.6,c); }
  poly(ctx,[[24,-44],[30,-48],[36,-44],[30,-41]],1.8,c,true);
 }else{
  poly(ctx,[[-38,14],[-38,-44],[-24,-50],[-14,-28],[-16,-2],[-24,14]],w,c,true);
  poly(ctx,[[38,14],[38,-40],[25,-48],[15,-26],[17,0],[25,14]],w,c,true);
  for(k=0;k<4;k++){ line(ctx,-37,-34+k*13,-18,-28+k*13,1.6,c); line(ctx,37,-31+k*13,19,-25+k*13,1.6,c); }
  ysPine(ctx,-30,-46,0.62,c); ysPine(ctx,31,-44,0.58,c); ysPine(ctx,-36,-40,0.5,c);
  poly(ctx,[[-15,-50],[-5,-42],[4,-52],[15,-47]],2,c);
  poly(ctx,[[-7,-44],[7,-44],[4,-34],[-4,-34]],2.3,c,true);
  for(k=-2;k<=2;k++)poly(ctx,[[k*3-1.4,-34],[k*3+1.4,-34],[k*3,6],[k*3-2,6]],1.9,c);
  disc(ctx,-4,-22,2,c); disc(ctx,5,-12,2,c); disc(ctx,0,-2,2.2,c);
  steam(ctx,-8,8,18,c,2); steam(ctx,8,8,15,c,1.9);
  wave(ctx,12,-22,24,c,2.1,3); wave(ctx,16,-18,20,c,1.8,2.5);
  line(ctx,-24,-20,25,-20,3,c); line(ctx,-24,-27,25,-27,2,c);
  for(k=0;k<7;k++)line(ctx,-21+k*7,-27,-21+k*7,-20,1.7,c);
  person(ctx,10,-27,6.5,c); person(ctx,-12,-27,6,c);
  poly(ctx,[[-38,-52],[-30,-58],[-22,-52]],1.8,c,true); } ctx.restore(); }
function ysLand(ctx){ var k;
 fillPoly(ctx,[[0,222],[0,120],[70,72],[150,96],[226,56],[306,94],[386,68],[452,112],[452,222]],C_FILL);
 poly(ctx,[[0,120],[70,72],[150,96],[226,56],[306,94],[386,68],[452,112]],2.6,C_DIM);
 for(k=0;k<20;k++){ var fx=16+((k*61)%420),fy=84+((k*47)%120);
  ysPine(ctx,fx,fy,0.55,C_FAINT); }
 ctx.save(); ctx.translate(226,140); ctx.scale(1,0.44);
 ring(ctx,0,0,168,2.6,C_DIM); ring(ctx,0,0,150,1.7,C_FAINT); ctx.restore();
 for(k=0;k<36;k++){ var a=k/36*Math.PI*2;
  line(ctx,226+Math.cos(a)*150,140+Math.sin(a)*66,226+Math.cos(a)*168,140+Math.sin(a)*74,1.5,C_DIM); }
 ysPool(ctx,110,168,30,C_DIM); ysPool(ctx,344,166,34,C_DIM); ysPool(ctx,226,112,24,C_FAINT);
 ysPool(ctx,70,116,20,C_FAINT); ysPool(ctx,386,114,22,C_FAINT);
 steam(ctx,110,150,30,C_DIM,2); steam(ctx,344,146,34,C_DIM,2); steam(ctx,226,98,24,C_FAINT,1.9);
 poly(ctx,[[0,222],[60,204],[130,216],[210,202],[300,216],[380,204],[452,218],[452,222]],1.9,C_DIM,true);
 wave(ctx,212,30,180,C_DIM,1.9,3); wave(ctx,212,272,424,C_DIM,1.9,3);
 ysPine(ctx,24,218,0.95,C_DIM); ysPine(ctx,428,216,0.9,C_DIM);
 ysPine(ctx,48,222,0.7,C_DIM); ysPine(ctx,404,222,0.72,C_DIM);
 for(k=0;k<16;k++)disc(ctx,16+((k*97)%420),12+((k*31)%44),1.5,C_FAINT);
 ring(ctx,418,34,11,2,C_DIM); ring(ctx,425,30,9,1.5,C_FAINT);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function ysWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  ysLand(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  ysScene(ctx,sel,112,172,1.45,C_HI); ysPine(ctx,40,200,0.85,C_DIM); ysPine(ctx,184,200,0.75,C_DIM);
  var nm=YS_FULL[sel],ns=nm.length>20?11:14,nw=textW(nm,ns);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold '+ns+'px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=ysWrap(big||YS_FULL[sel],17),dl=ysWrap(detail,25).slice(0,4);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; ysLand(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=YS_POS[i][0],py=YS_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   ysScene(ctx,i,px,py,0.88,c);
   var lw=textW(YS_NAMES[i],12);
   ctx.fillStyle='#000000'; ctx.fillRect(px-lw/2-6,py+11,lw+12,18);
   textC(ctx,YS_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
