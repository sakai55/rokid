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

var GW_NAMES=['八达岭','慕田峪','居庸关','司马台','金山岭','山海关'];
var GW_POS=[[48,170],[124,130],[200,158],[276,118],[350,148],[414,178]];
function gwRoof(ctx,w,y,c){ poly(ctx,[[-w,y],[-w+4,y-4],[0,y-11],[w-4,y-4],[w,y],[w-7,y+3],[-w+7,y+3]],2.4,c,true);
 line(ctx,-w+4,y+1,w-4,y+1,1.5,c); disc(ctx,0,y-13,2.3,c);
 disc(ctx,-w,y-2,1.9,c); disc(ctx,w,y-2,1.9,c); }
function gwPine(ctx,x,y,s,c){ line(ctx,x,y,x+2*s,y-13*s,2.4,c);
 line(ctx,x+1*s,y-8*s,x-9*s,y-11*s,1.9,c); line(ctx,x+2*s,y-11*s,x+12*s,y-15*s,1.9,c);
 arc(ctx,x-9*s,y-12*s,9*s,Math.PI,0,2,c); arc(ctx,x+12*s,y-16*s,10*s,Math.PI,0,2,c);
 arc(ctx,x+1*s,y-19*s,8*s,Math.PI,0,1.9,c);
 disc(ctx,x-14*s,y-14*s,1.8,c); disc(ctx,x+18*s,y-18*s,1.8,c); }
function gwCren(ctx,x0,y0,x1,y1,c){ var n=7,k;
 for(k=0;k<n;k++){ var t=k/(n-1),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
  poly(ctx,[[x-3,y],[x-3,y-6],[x+3,y-6],[x+3,y]],1.7,c,true); } }
function gwScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s);
 var w=2.3,k; if(i===0){
  poly(ctx,[[-27,4],[-27,-24],[27,-24],[27,4]],w,c,true);
  for(k=0;k<5;k++) line(ctx,-27,-18+k*6,27,-18+k*6,1.2,c);
  arc(ctx,0,4,11,Math.PI,0,2.4,c); line(ctx,-11,4,-11,-8,2.2,c); line(ctx,11,4,11,-8,2.2,c);
  poly(ctx,[[-18,-24],[-18,-40],[18,-40],[18,-24]],2.1,c,true);
  ctx.save(); ctx.translate(0,-40); gwRoof(ctx,24,0,c); ctx.restore();
  for(k=0;k<3;k++) poly(ctx,[[-14+k*11,-36],[-7+k*11,-36],[-7+k*11,-28],[-14+k*11,-28]],1.6,c,true);
  poly(ctx,[[-8,-24],[8,-24],[8,-17],[-8,-17]],1.7,c,true);
  textC(ctx,'八达',0,-18,'bold 8px sans-serif',c);
  gwCren(ctx,-27,-24,-19,-24,c); gwCren(ctx,19,-24,27,-24,c);
  line(ctx,-32,5,32,5,2.4,c); gwPine(ctx,-33,5,0.6,c);
 }else if(i===1){
  poly(ctx,[[-16,4],[-16,-34],[16,-34],[16,4]],w,c,true);
  gwCren(ctx,-16,-34,16,-34,c);
  arc(ctx,0,-18,8,Math.PI,0,2.1,c); line(ctx,-8,-18,-8,-4,2,c); line(ctx,8,-18,8,-4,2,c);
  arc(ctx,-9,-26,4.5,Math.PI,0,1.7,c); arc(ctx,9,-26,4.5,Math.PI,0,1.7,c);
  for(k=0;k<4;k++) line(ctx,-16,-10+k*5,16,-10+k*5,1.1,c);
  line(ctx,-36,-52,30,-30,1.9,c); line(ctx,-36,-46,30,-24,1.5,c);
  line(ctx,-24,-46,-24,-38,2.2,c);
  poly(ctx,[[-33,-38],[-15,-38],[-17,-24],[-31,-24]],2.2,c,true);
  line(ctx,-33,-31,-16,-31,1.6,c); line(ctx,-24,-38,-24,-24,1.5,c);
  disc(ctx,-24,-42,2.4,c); disc(ctx,-28,-28,1.9,c);
  line(ctx,-34,5,30,5,2.4,c); gwPine(ctx,29,5,0.62,c);
 }else if(i===2){
  poly(ctx,[[-28,4],[-22,-30],[22,-30],[28,4]],w,c,true);
  poly(ctx,[[-22,-30],[-16,-40],[16,-40],[22,-30]],2.1,c,true);
  gwCren(ctx,-16,-40,16,-40,c);
  arc(ctx,0,4,13,Math.PI,0,2.5,c); line(ctx,-13,4,-13,-12,2.3,c); line(ctx,13,4,13,-12,2.3,c);
  arc(ctx,0,-8,17,Math.PI*1.05,Math.PI*1.95,1.7,c);
  for(k=0;k<3;k++){ arc(ctx,-19,-16+k*9,4.5,Math.PI*0.4,Math.PI*1.7,1.7,c);
   arc(ctx,19,-16+k*9,4.5,Math.PI*1.3,Math.PI*2.6,1.7,c); }
  poly(ctx,[[-7,-40],[7,-40],[7,-31],[-7,-31]],1.7,c,true);
  textC(ctx,'云台',0,-33,'bold 8px sans-serif',c);
  disc(ctx,-24,-34,2,c); disc(ctx,24,-34,2,c);
  line(ctx,-33,5,33,5,2.4,c); gwPine(ctx,32,5,0.55,c);
 }else if(i===3){
  poly(ctx,[[-32,6],[-6,-44],[6,-50],[32,-6],[32,6]],w,c,true);
  poly(ctx,[[-6,-44],[10,-18],[32,-6]],1.5,c);
  for(k=0;k<8;k++){ var sx=-24+k*6.4,sy=0-k*5.6;
   line(ctx,sx,sy,sx+7,sy,2.2,c); line(ctx,sx+7,sy,sx+7,sy-5.6,1.8,c); }
  line(ctx,-28,-12,22,-50,2,c);
  for(k=0;k<7;k++){ var cx2=-22+k*7,cy2=-17-k*5.3;
   line(ctx,cx2,cy2,cx2,cy2+8,1.7,c); disc(ctx,cx2,cy2,1.9,c); }
  poly(ctx,[[-2,-50],[14,-50],[14,-62],[-2,-62]],2.1,c,true);
  gwCren(ctx,-2,-62,14,-62,c); arc(ctx,6,-52,4,Math.PI,0,1.7,c);
  steam(ctx,6,-66,15,c,1.9); steam(ctx,12,-64,11,c,1.6);
  line(ctx,-34,7,34,7,2.4,c); gwPine(ctx,-31,7,0.6,c);
 }else if(i===4){
  poly(ctx,[[-19,4],[-19,-42],[19,-42],[19,4]],w,c,true);
  gwCren(ctx,-19,-42,19,-42,c);
  for(k=0;k<7;k++){ line(ctx,-19,-36+k*6,19,-36+k*6,1.2,c);
   for(var b=0;b<4;b++) line(ctx,-14+b*9+((k%2)*4),-36+k*6,-14+b*9+((k%2)*4),-30+k*6,1.1,c); }
  arc(ctx,-9,-24,5,Math.PI,0,1.9,c); line(ctx,-14,-24,-14,-14,1.9,c); line(ctx,-4,-24,-4,-14,1.9,c);
  arc(ctx,9,-24,5,Math.PI,0,1.9,c); line(ctx,4,-24,4,-14,1.9,c); line(ctx,14,-24,14,-14,1.9,c);
  arc(ctx,0,4,7,Math.PI,0,2.1,c); line(ctx,-7,4,-7,-6,2,c); line(ctx,7,4,7,-6,2,c);
  disc(ctx,0,-47,2.6,c); line(ctx,0,-42,0,-45,2,c);
  line(ctx,-32,5,32,5,2.4,c); gwPine(ctx,-30,5,0.66,c); gwPine(ctx,30,5,0.55,c);
 }else{
  poly(ctx,[[-26,2],[-26,-20],[14,-20],[14,2]],w,c,true);
  arc(ctx,-6,2,9,Math.PI,0,2.3,c); line(ctx,-15,2,-15,-10,2.1,c); line(ctx,3,2,3,-10,2.1,c);
  poly(ctx,[[-20,-20],[-20,-36],[8,-36],[8,-20]],2.1,c,true);
  ctx.save(); ctx.translate(-6,-36); gwRoof(ctx,19,0,c); ctx.restore();
  poly(ctx,[[-17,-33],[5,-33],[5,-25],[-17,-25]],1.6,c,true);
  textC(ctx,'天下第一关',-6,-27,'bold 7px sans-serif',c);
  poly(ctx,[[14,-14],[26,-4],[34,6],[24,6],[14,0]],2.1,c,true);
  gwCren(ctx,15,-13,31,2,c);
  wave(ctx,13,8,36,c,2,3); wave(ctx,20,2,38,c,1.8,3);
  disc(ctx,30,-8,2,c); disc(ctx,36,0,1.8,c);
  line(ctx,-32,3,2,3,2.4,c); gwPine(ctx,-30,3,0.58,c);
 }
 ctx.restore(); }
function gwBack(ctx){ var k;
 ring(ctx,40,32,14,2,C_DIM); ring(ctx,40,32,20,1.3,C_FAINT);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,40+Math.cos(a)*24,32+Math.sin(a)*24,40+Math.cos(a)*29,32+Math.sin(a)*29,1.6,C_DIM); }
 for(k=0;k<26;k++) disc(ctx,70+((k*61)%372),12+((k*29)%52),1.4,C_FAINT);
 wave(ctx,58,120,300,C_DIM,1.8,4); wave(ctx,72,300,448,C_FAINT,1.7,4);
 fillPoly(ctx,[[0,222],[0,158],[52,118],[108,142],[164,96],[222,124],[282,82],[338,112],[396,92],[452,130],[452,222]],C_FILL);
 poly(ctx,[[0,158],[52,118],[108,142],[164,96],[222,124],[282,82],[338,112],[396,92],[452,130]],2.4,C_DIM);
 poly(ctx,[[164,96],[188,140],[222,124]],1.4,C_FAINT);
 poly(ctx,[[282,82],[306,124],[338,112]],1.4,C_FAINT);
 poly(ctx,[[52,118],[78,152],[108,142]],1.4,C_FAINT);
 for(k=0;k<16;k++){ var cx=20+((k*59)%412),cy=118+((k*37)%82);
  line(ctx,cx,cy,cx-5,cy+15,1.2,C_FAINT); line(ctx,cx+8,cy+3,cx+4,cy+17,1.1,C_FAINT); }
 var wall=[[0,196],[48,172],[124,132],[200,160],[276,120],[350,150],[414,180],[452,196]];
 poly(ctx,wall,7,'rgba(64,255,94,0.30)');
 poly(ctx,wall,2.2,C_MD);
 var wall2=[]; for(k=0;k<wall.length;k++)wall2.push([wall[k][0],wall[k][1]+11]);
 poly(ctx,wall2,1.8,C_DIM);
 for(k=0;k<wall.length-1;k++) gwCren(ctx,wall[k][0]+6,wall[k][1]-3,wall[k+1][0]-6,wall[k+1][1]-3,C_DIM);
 for(k=1;k<7;k++){ var tx=GW_POS[k-1][0],ty=GW_POS[k-1][1];
  steam(ctx,tx+22,ty-52,20,C_DIM,1.8); }
 gwPine(ctx,18,214,0.9,C_DIM); gwPine(ctx,92,196,0.72,C_DIM);
 gwPine(ctx,238,190,0.78,C_DIM); gwPine(ctx,322,196,0.68,C_DIM); gwPine(ctx,438,216,0.85,C_DIM);
 poly(ctx,[[8,222],[70,206],[150,216],[226,204],[310,216],[386,206],[452,218],[452,222]],1.8,C_DIM);
 line(ctx,4,222,448,222,2.6,C_MD);
 for(k=0;k<11;k++) line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function gwWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k]; if(cur.length>=n){ out.push(cur); cur=''; } }
 if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c;
 if(kind==='photo'){ gwBack(ctx);
  ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,72,2.4,C_HI); ring(ctx,112,112,80,1.3,C_FAINT);
  var br=[[34,34],[190,34],[190,190],[34,190]],sg=[[1,1],[-1,1],[-1,-1],[1,-1]];
  for(i=0;i<4;i++){ line(ctx,br[i][0],br[i][1],br[i][0]+sg[i][0]*22,br[i][1],3,C_HI);
   line(ctx,br[i][0],br[i][1],br[i][0],br[i][1]+sg[i][1]*22,3,C_HI); }
  disc(ctx,112,40,3,C_HI); ring(ctx,168,168,9,2.2,C_HI); disc(ctx,168,168,3.4,C_HI);
  gwScene(ctx,sel,112,172,1.55,C_HI);
  gwPine(ctx,42,196,0.8,C_DIM); gwPine(ctx,182,196,0.7,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(66,192,92,24);
  textC(ctx,GW_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,414,216,12,C_MD);
  var bl=gwWrap(big,9),dl=gwWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD);
 }else{ var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; gwBack(ctx);
  for(i=0;i<6;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM;
   var px=GW_POS[i][0],py=GW_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-26,42,2.4,C_HI); ring(ctx,px,py-26,48,1.3,C_FAINT);
    beam(ctx,226,208,px,py-62); }
   ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(px,py-20,34,0,Math.PI*2); ctx.fill();
   gwScene(ctx,i,px,py,0.92,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-32,py+8,64,18);
   textC(ctx,GW_NAMES[i],px,py+22,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+35,py-50,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD);
  var ttl=big||'长城六关打卡',tw=textW(ttl,17);
  ctx.fillStyle='#000000'; ctx.fillRect(226-tw/2-10,2,tw+20,27);
  textC(ctx,ttl,226,22,'bold 17px sans-serif',C_HI);
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,30,160,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
