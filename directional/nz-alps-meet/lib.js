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

var NZ_NAMES=['Village','Hooker Track','Mueller Hut','Tasman Glacier','Sealy Tarns','Base Camp'];
var NZ_POS=[[64,188],[122,132],[360,96],[390,188],[292,182],[196,104]];
function nzTree(ctx,x,y,s,c){ line(ctx,x,y,x,y-14*s,2.4,c);
 poly(ctx,[[x-11*s,y-12*s],[x,y-30*s],[x+11*s,y-12*s]],2,c,true);
 poly(ctx,[[x-8*s,y-22*s],[x,y-38*s],[x+8*s,y-22*s]],1.9,c,true); disc(ctx,x,y-40*s,2,c); }
function nzScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-30,10],[-30,-12],[-8,-12],[-8,10]],w,c,true);
  poly(ctx,[[-34,-12],[-19,-26],[-4,-12]],w,c,true);
  poly(ctx,[[2,10],[2,-6],[26,-6],[26,10]],w,c,true);
  poly(ctx,[[-2,-6],[14,-19],[30,-6]],w,c,true);
  poly(ctx,[[-24,10],[-24,-2],[-15,-2],[-15,10]],1.9,c,true); disc(ctx,-19,-7,2.4,c);
  poly(ctx,[[8,-1],[15,-1],[15,6],[8,6]],1.8,c,true); poly(ctx,[[18,-1],[24,-1],[24,6],[18,6]],1.8,c,true);
  line(ctx,20,-19,20,-27,2.2,c); disc(ctx,20,-29,2.6,c);
  nzTree(ctx,-38,12,0.62,c); nzTree(ctx,36,12,0.55,c); line(ctx,-42,12,42,12,2.4,c);
  wave(ctx,18,-34,34,c,1.8,3);
 }else if(i===1){ poly(ctx,[[-42,16],[-30,-24],[-18,16]],2,c,true);
  poly(ctx,[[42,16],[30,-24],[18,16]],2,c,true);
  ctx.beginPath(); ctx.moveTo(-34,-18); ctx.quadraticCurveTo(0,-4,34,-18);
  ctx.strokeStyle=c; ctx.lineWidth=2.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34,-26); ctx.quadraticCurveTo(0,-13,34,-26);
  ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
  for(k=0;k<7;k++){ var bx=-27+k*9,by=-15+Math.sin(k/6*Math.PI)*8;
   line(ctx,bx,by-8,bx,by,1.7,c); line(ctx,bx-3,by,bx+4,by,2.2,c); }
  line(ctx,-36,-26,-36,-6,2.6,c); line(ctx,36,-26,36,-6,2.6,c);
  disc(ctx,-36,-29,3,c); disc(ctx,36,-29,3,c);
  wave(ctx,12,-20,20,c,2.2,4); wave(ctx,18,-26,26,c,1.8,3);
 }else if(i===2){ poly(ctx,[[-40,14],[-14,-6],[18,-2],[42,14]],2,c,true);
  poly(ctx,[[-24,-2],[-24,-26],[20,-26],[20,-2]],w,c,true);
  poly(ctx,[[-29,-26],[-2,-40],[25,-26]],w,c,true);
  line(ctx,-24,-14,20,-14,1.8,c);
  for(k=0;k<3;k++)poly(ctx,[[-18+k*14,-22],[-9+k*14,-22],[-9+k*14,-15],[-18+k*14,-15]],1.8,c,true);
  poly(ctx,[[-6,-2],[-6,-12],[4,-12],[4,-2]],1.9,c,true); disc(ctx,12,-8,2.4,c);
  poly(ctx,[[20,-2],[36,-2],[36,6],[20,6]],2,c,true);
  line(ctx,24,6,24,12,2,c); line(ctx,33,6,33,12,2,c);
  line(ctx,-14,-40,-14,-50,2.2,c); poly(ctx,[[-14,-50],[-3,-46],[-14,-42]],2,c,true);
  disc(ctx,-34,6,3,c); disc(ctx,40,10,2.6,c);
 }else if(i===3){ poly(ctx,[[-40,14],[-24,-16],[6,-26],[30,-10],[42,14]],2,c,true);
  poly(ctx,[[-24,-16],[-8,2],[6,-26]],1.7,c); poly(ctx,[[6,-26],[16,0],[30,-10]],1.7,c);
  line(ctx,-30,2,-12,8,1.8,c); line(ctx,-2,-8,14,2,1.8,c); line(ctx,10,8,28,4,1.8,c);
  wave(ctx,18,-38,38,c,2,3);
  poly(ctx,[[-28,16],[-20,8],[-12,16]],2,c,true); poly(ctx,[[8,16],[17,7],[26,16]],2,c,true);
  line(ctx,34,14,34,-18,2.6,c); ring(ctx,28,-22,5,2.2,c); ring(ctx,40,-22,5,2.2,c);
  line(ctx,34,-18,34,-14,2.4,c); disc(ctx,-36,-24,2.4,c);
 }else if(i===4){ ctx.save(); ctx.translate(0,6); ctx.scale(1,0.42);
  ring(ctx,0,0,40,2.6,c); ring(ctx,0,0,29,1.8,c); ctx.restore();
  poly(ctx,[[-18,4],[0,-22],[18,4]],2.1,c,true);
  poly(ctx,[[-7,-12],[0,-22],[7,-12],[3,-8],[0,-11],[-3,-8]],1.8,c,true);
  wave(ctx,12,-30,30,c,1.9,3); wave(ctx,18,-22,22,c,1.7,3);
  disc(ctx,-36,2,3.4,c); disc(ctx,36,0,3,c); disc(ctx,-30,-6,2.4,c); disc(ctx,31,-8,2.4,c);
  for(k=0;k<4;k++){ var gx=-34+k*22; line(ctx,gx,-2,gx-4,-13,1.8,c); line(ctx,gx+5,-2,gx+9,-12,1.8,c); }
  nzTree(ctx,-42,8,0.5,c);
 }else{ poly(ctx,[[-38,14],[-20,-14],[-2,14]],w,c,true);
  poly(ctx,[[-20,-14],[-20,14]],1.9,c); poly(ctx,[[-27,4],[-20,-6],[-13,4]],1.9,c,true);
  poly(ctx,[[2,14],[18,-8],[34,14]],w,c,true); poly(ctx,[[18,-8],[18,14]],1.9,c);
  poly(ctx,[[11,5],[18,-2],[25,5]],1.9,c,true);
  line(ctx,-2,14,-2,-30,2.4,c); poly(ctx,[[-2,-30],[12,-25],[-2,-20]],2.1,c,true);
  poly(ctx,[[-8,14],[-8,6],[2,6],[2,14]],1.9,c,true); line(ctx,-8,10,2,10,1.6,c);
  line(ctx,-42,16,42,16,2.2,c);
  line(ctx,-34,20,-24,17,1.8,c); line(ctx,24,20,36,17,1.8,c); disc(ctx,40,4,2.4,c); }
 ctx.restore(); }
function nzAlps(ctx){ var k;
 ring(ctx,40,36,15,2,C_DIM); ring(ctx,40,36,21,1.3,C_FAINT);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,40+Math.cos(a)*25,36+Math.sin(a)*25,40+Math.cos(a)*31,36+Math.sin(a)*31,1.7,C_DIM); }
 arc(ctx,392,40,22,Math.PI,0,1.8,C_FAINT); arc(ctx,414,40,14,Math.PI,0,1.6,C_FAINT);
 line(ctx,370,40,428,40,1.8,C_FAINT);
 fillPoly(ctx,[[0,222],[0,150],[52,104],[104,138],[150,84],[196,128],[226,26],[262,116],[312,72],[356,124],[404,92],[452,140],[452,222]],C_FILL);
 poly(ctx,[[0,150],[52,104],[104,138],[150,84],[196,128],[226,26],[262,116],[312,72],[356,124],[404,92],[452,140]],2.4,C_DIM);
 poly(ctx,[[196,76],[226,26],[258,78],[244,68],[232,80],[220,66],[208,80]],2.2,C_HI,true);
 poly(ctx,[[226,26],[210,96],[196,128]],1.6,C_FAINT); poly(ctx,[[226,26],[244,92],[262,116]],1.6,C_FAINT);
 poly(ctx,[[150,84],[168,116],[196,128]],1.5,C_FAINT); poly(ctx,[[312,72],[330,104],[356,124]],1.5,C_FAINT);
 poly(ctx,[[52,104],[70,128],[104,138]],1.5,C_FAINT); poly(ctx,[[404,92],[420,118],[452,140]],1.5,C_FAINT);
 fillPoly(ctx,[[206,128],[246,128],[262,196],[190,196]],'rgba(125,255,158,0.10)');
 poly(ctx,[[206,128],[246,128],[262,196],[190,196]],1.9,C_DIM,true);
 for(k=0;k<5;k++){ var gy=140+k*13;
  line(ctx,204+k*2,gy,248-k*2,gy+5,1.6,C_FAINT); }
 line(ctx,218,132,210,160,1.7,C_DIM); line(ctx,236,132,244,162,1.7,C_DIM);
 ctx.save(); ctx.translate(226,210); ctx.scale(1,0.16); ring(ctx,0,0,168,2.2,C_DIM);
 ring(ctx,0,0,128,1.6,C_FAINT); ctx.restore();
 wave(ctx,206,120,332,C_DIM,1.8,3); wave(ctx,216,150,302,C_FAINT,1.6,3);
 poly(ctx,[[64,196],[104,158],[122,142],[160,124],[196,112],[250,118],[300,128],[336,126],[366,158],[390,196]],1.8,'rgba(64,255,94,0.35)');
 poly(ctx,[[196,112],[240,150],[300,182]],1.8,'rgba(64,255,94,0.35)');
 for(k=0;k<10;k++){ var tx=22+((k*83)%408),ty=168+((k*37)%44);
  line(ctx,tx,ty,tx-4,ty-9,1.6,C_FAINT); line(ctx,tx+5,ty,tx+10,ty-8,1.6,C_FAINT); }
 nzTree(ctx,24,158,0.8,C_DIM); nzTree(ctx,430,160,0.8,C_DIM); nzTree(ctx,150,196,0.62,C_DIM);
 arc(ctx,352,58,9,Math.PI*1.1,Math.PI*1.85,2,C_MD); arc(ctx,370,58,9,Math.PI*1.15,Math.PI*1.9,2,C_MD);
 disc(ctx,361,60,2.2,C_MD); poly(ctx,[[363,60],[371,63],[363,65]],1.8,C_MD,true);
 line(ctx,8,222,444,222,2.6,C_MD);
 for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function nzWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  nzAlps(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  nzScene(ctx,sel,112,164,1.45,C_HI); nzTree(ctx,44,196,0.8,C_DIM); nzTree(ctx,182,196,0.7,C_DIM);
  var gn=NZ_NAMES[sel],gw=textW(gn,15);
  ctx.fillStyle='#000000'; ctx.fillRect(112-gw/2-8,192,gw+16,24);
  textC(ctx,gn,112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  var bl=nzWrap(big,15),dl=nzWrap(detail,20);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,66+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; nzAlps(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=NZ_POS[i][0],py=NZ_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-16,42,2.4,C_HI); ring(ctx,px,py-16,48,1.3,C_FAINT);
    beam(ctx,226,222,px,py-52); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-14,35,0,Math.PI*2); ctx.fill();
   nzScene(ctx,i,px,py,0.82,c);
   var nw=textW(NZ_NAMES[i],hot?12:11);
   ctx.fillStyle='#000000'; ctx.fillRect(px-nw/2-5,py+13,nw+10,18);
   textC(ctx,NZ_NAMES[i],px,py+27,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+37,py-46,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,2,bw+20,27); textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ var dw=textW(detail,12);
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2-8,30,dw+16,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
