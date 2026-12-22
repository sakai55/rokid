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

var WZ_NAMES=['东栅','西栅','茅盾故居','昭明书院','乌将军庙','逢源双桥'];
var WZ_FULL=['东栅','西栅','茅盾故居','昭明书院','乌将军庙','逢源双桥'];
var WZ_POS=[[64,170],[144,108],[226,90],[312,108],[392,170],[226,196]];
function wzRoof(ctx,x,y,w,c){ poly(ctx,[[x-w,y],[x-w+6,y-6],[x-w*0.45,y-11],[x+w*0.45,y-11],[x+w-6,y-6],[x+w,y],[x+w-7,y+4],[x-w+7,y+4]],2.3,c,true);
 line(ctx,x-w*0.45,y-11,x+w*0.45,y-11,2.6,c); disc(ctx,x-w,y-2,2,c); disc(ctx,x+w,y-2,2,c);
 for(var k=-3;k<=3;k++)line(ctx,x+k*w/4,y-8+Math.abs(k),x+k*w/4,y+2,1.3,c); }
function wzHouse(ctx,x,base,w,h,c){ poly(ctx,[[x-w,base],[x-w,base-h],[x+w,base-h],[x+w,base]],2.2,c,true);
 wzRoof(ctx,x,base-h,w+7,c);
 poly(ctx,[[x-6,base],[x-6,base-h*0.55],[x+6,base-h*0.55],[x+6,base]],1.8,c,true);
 line(ctx,x,base-h*0.55,x,base,1.5,c);
 poly(ctx,[[x-w+3,base-h*0.8],[x-w+11,base-h*0.8],[x-w+11,base-h*0.58],[x-w+3,base-h*0.58]],1.5,c,true);
 poly(ctx,[[x+w-11,base-h*0.8],[x+w-3,base-h*0.8],[x+w-3,base-h*0.58],[x+w-11,base-h*0.58]],1.5,c,true); }
function wzBoat(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-30,-4],[30,-4],[22,5],[-22,5]],2.4,c,true); line(ctx,-30,-4,30,-4,2,c);
 arc(ctx,0,-4,17,Math.PI*1.08,Math.PI*1.92,2.6,c);
 arc(ctx,0,-4,12,Math.PI*1.1,Math.PI*1.9,1.9,c);
 for(var k=-2;k<=2;k++)line(ctx,k*7,-19+Math.abs(k)*3,k*7,-5,1.5,c);
 line(ctx,24,-4,34,-16,2.2,c); poly(ctx,[[34,-16],[39,-10],[31,-9]],1.8,c,true);
 disc(ctx,-22,-12,3.2,c); line(ctx,-22,-9,-20,-4,2.2,c);
 wave(ctx,10,-34,34,c,1.8,3); ctx.restore(); }
function wzBridge(ctx,x,base,w,h,c){ poly(ctx,[[x-w,base],[x-w*0.55,base-h],[x+w*0.55,base-h],[x+w,base]],2.4,c);
 arc(ctx,x,base,w*0.52,Math.PI,0,2.4,c); arc(ctx,x,base,w*0.36,Math.PI,0,1.8,c);
 line(ctx,x-w*0.55,base-h-7,x+w*0.55,base-h-7,2.2,c);
 for(var k=0;k<6;k++)line(ctx,x-w*0.5+k*w/5,base-h-7,x-w*0.5+k*w/5,base-h,1.7,c);
 disc(ctx,x-w*0.55,base-h-9,2.4,c); disc(ctx,x+w*0.55,base-h-9,2.4,c);
 for(k=0;k<4;k++)line(ctx,x-w+6+k*7,base-3-k*3,x-w+12+k*7,base-3-k*3,1.5,c); }
function wzLantern(ctx,x,y,c){ line(ctx,x,y-9,x,y-5,1.8,c);
 ctx.save(); ctx.translate(x,y); ctx.scale(1,0.78); ring(ctx,0,0,6,2,c); ctx.restore();
 line(ctx,x-6,y,x+6,y,1.5,c); line(ctx,x,y+5,x,y+11,1.8,c); disc(ctx,x,y+13,1.8,c); }
function wzScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  line(ctx,-36,10,-36,-52,2.8,c); line(ctx,36,10,36,-52,2.8,c); line(ctx,0,10,0,-58,2.8,c);
  line(ctx,-38,-50,38,-50,2.4,c); line(ctx,-38,-24,38,-24,2,c);
  var cx=[-27,-9,9,27],cl=[30,38,26,34];
  for(k=0;k<4;k++){ poly(ctx,[[cx[k]-7,-50],[cx[k]+7,-50],[cx[k]+6,-50+cl[k]],[cx[k]-6,-50+cl[k]]],2,c,true);
   for(var j=0;j<3;j++)disc(ctx,cx[k],-42+j*9,2.2,c);
   line(ctx,cx[k]-6,-36,cx[k]+6,-36,1.4,c); }
  for(k=0;k<3;k++)poly(ctx,[[-30+k*24,-24],[-18+k*24,-24],[-19+k*24,-8],[-29+k*24,-8]],1.8,c,true);
  wzHouse(ctx,-28,12,13,20,c);
  wzBoat(ctx,18,4,0.72,c); wave(ctx,12,-38,38,c,1.9,3);
 }else if(i===1){
  poly(ctx,[[-14,6],[-11,-52],[0,-70],[11,-52],[14,6]],w,c,true);
  var ty=[-14,-30,-46],tw=[20,16,12];
  for(k=0;k<3;k++){ wzRoof(ctx,0,ty[k],tw[k],c);
   poly(ctx,[[-4,ty[k]+12],[-4,ty[k]+3],[0,ty[k]-1],[4,ty[k]+3],[4,ty[k]+12]],1.7,c,true); }
  line(ctx,0,-70,0,-78,2.2,c); disc(ctx,0,-80,2.6,c);
  poly(ctx,[[-7,6],[-7,-6],[7,-6],[7,6]],1.9,c,true);
  wzHouse(ctx,-28,8,11,18,c); wzHouse(ctx,29,8,11,16,c);
  wzBoat(ctx,-20,6,0.62,c); wzBoat(ctx,22,9,0.55,c);
  for(k=0;k<3;k++){ line(ctx,-34+k*8,-24,-26+k*8,-30,1.6,c);
   poly(ctx,[[-34+k*8,-24],[-26+k*8,-30],[-24+k*8,-22]],1.6,c,true); }
  wave(ctx,13,-38,38,c,1.9,3);
 }else if(i===2){
  wzHouse(ctx,0,10,30,34,c); wzRoof(ctx,0,-36,24,c);
  poly(ctx,[[-12,-32],[12,-32],[12,-24],[-12,-24]],1.9,c,true);
  textC(ctx,'茅盾故居',0,-26,'bold 8px sans-serif',c);
  poly(ctx,[[13,10],[13,-14],[27,-14],[27,10]],2,c,true);
  for(k=0;k<3;k++)line(ctx,16+k*4,-14,16+k*4,10,1.4,c);
  line(ctx,13,-6,27,-6,1.5,c); line(ctx,13,2,27,2,1.5,c);
  poly(ctx,[[-27,10],[-27,-14],[-13,-14],[-13,10]],2,c,true);
  line(ctx,-20,-14,-20,10,1.5,c); line(ctx,-27,-2,-13,-2,1.5,c);
  disc(ctx,-20,-8,2.4,c);
  line(ctx,-36,12,36,12,2.2,c);
  for(k=0;k<5;k++)disc(ctx,-28+k*14,6,1.7,c);
  wzLantern(ctx,-34,-28,c); wzLantern(ctx,34,-28,c);
 }else if(i===3){
  poly(ctx,[[-26,2],[-26,-30],[26,-30],[26,2]],w,c,true);
  wzRoof(ctx,0,-30,33,c); wzRoof(ctx,0,-42,23,c);
  poly(ctx,[[-11,-38],[11,-38],[11,-30],[-11,-30]],1.8,c,true);
  textC(ctx,'昭明',0,-31,'bold 8px sans-serif',c);
  for(k=0;k<4;k++)line(ctx,-20+k*13,-30,-20+k*13,-6,1.8,c);
  poly(ctx,[[-8,2],[-8,-18],[8,-18],[8,2]],2,c,true); line(ctx,0,-18,0,2,1.6,c);
  poly(ctx,[[-38,12],[-38,-16],[-29,-16],[-29,12]],2,c,true);
  wzRoof(ctx,-33,-16,9,c);
  poly(ctx,[[29,12],[29,-16],[38,-16],[38,12]],2,c,true);
  wzRoof(ctx,33,-16,9,c);
  for(k=0;k<3;k++){ poly(ctx,[[-36,8-k*8],[-31,8-k*8],[-31,2-k*8],[-36,2-k*8]],1.4,c,true);
   poly(ctx,[[31,8-k*8],[36,8-k*8],[36,2-k*8],[31,2-k*8]],1.4,c,true); }
  line(ctx,-26,8,26,8,2.2,c);
  for(k=0;k<5;k++)line(ctx,-22+k*11,8,-22+k*11,12,1.7,c);
 }else if(i===4){
  poly(ctx,[[-34,6],[-34,-26],[-2,-26],[-2,6]],w,c,true);
  wzRoof(ctx,-18,-26,23,c); wzRoof(ctx,-18,-37,16,c);
  poly(ctx,[[-27,-33],[-9,-33],[-9,-26],[-27,-26]],1.8,c,true);
  textC(ctx,'乌将军',-18,-27,'bold 8px sans-serif',c);
  poly(ctx,[[-26,6],[-26,-12],[-10,-12],[-10,6]],2,c,true); line(ctx,-18,-12,-18,6,1.6,c);
  disc(ctx,-22,-3,1.9,c); disc(ctx,-14,-3,1.9,c);
  poly(ctx,[[6,6],[6,-16],[34,-16],[34,6]],w,c,true);
  wzRoof(ctx,20,-16,19,c); wzRoof(ctx,20,-27,13,c);
  poly(ctx,[[10,6],[10,-8],[30,-8],[30,6]],1.9,c,true);
  arc(ctx,20,-8,10,Math.PI,0,1.8,c);
  person(ctx,16,6,7,c); person(ctx,26,6,6,c);
  wzLantern(ctx,8,-24,c); wzLantern(ctx,32,-24,c);
  line(ctx,-38,12,38,12,2.2,c); wave(ctx,8,-36,-6,c,1.6,3);
 }else{
  wzHouse(ctx,-30,-14,12,16,c); wzHouse(ctx,31,-18,11,15,c);
  wzBridge(ctx,-14,8,27,20,c);
  wzBridge(ctx,20,12,24,16,c);
  poly(ctx,[[-24,-20],[-12,-20],[-12,-12],[-24,-12]],1.7,c,true);
  textC(ctx,'通济',-18,-13,'bold 7px sans-serif',c);
  poly(ctx,[[12,-12],[24,-12],[24,-4],[12,-4]],1.7,c,true);
  textC(ctx,'仁济',18,-5,'bold 7px sans-serif',c);
  wzBoat(ctx,-22,8,0.5,c); wzBoat(ctx,26,11,0.45,c);
  wave(ctx,14,-38,38,c,1.9,3); wave(ctx,4,-6,10,c,1.6,3);
  wzLantern(ctx,-36,-34,c); wzLantern(ctx,37,-38,c); }
 ctx.restore(); }
function wzBack(ctx){ var k;
 poly(ctx,[[386,118],[392,44],[404,26],[416,44],[422,118]],2,C_DIM,true);
 wzRoof(ctx,404,66,19,C_DIM); wzRoof(ctx,404,90,23,C_DIM);
 line(ctx,404,26,404,16,2,C_MD); disc(ctx,404,14,2.6,C_MD);
 poly(ctx,[[398,118],[398,100],[404,94],[410,100],[410,118]],1.7,C_DIM,true);
 for(k=0;k<6;k++){ var hx=18+k*72,hh=30+(k%3)*9;
  if(k===5)continue;
  fillPoly(ctx,[[hx-24,120],[hx-24,120-hh],[hx+24,120-hh],[hx+24,120]],C_FILL);
  wzHouse(ctx,hx,120,24,hh,C_DIM); }
 for(k=0;k<5;k++){ var lx=54+k*88;
  line(ctx,lx,120,lx,84,1.8,C_DIM); wzLantern(ctx,lx,76,C_DIM); }
 poly(ctx,[[0,222],[0,150],[120,138],[240,156],[360,140],[452,152],[452,222]],2,C_DIM);
 wave(ctx,168,0,452,C_DIM,2.2,4); wave(ctx,186,0,452,C_FAINT,2,4);
 wave(ctx,204,0,452,C_DIM,2.2,4); wave(ctx,216,60,420,C_FAINT,1.8,4);
 wzBoat(ctx,96,166,1,C_MD); wzBoat(ctx,344,192,0.9,C_DIM);
 wzBridge(ctx,226,158,58,30,C_DIM);
 for(k=0;k<4;k++){ var cx2=36+k*26;
  line(ctx,cx2,150,cx2,104,2,C_DIM);
  poly(ctx,[[cx2-8,104],[cx2+8,104],[cx2+7,132],[cx2-7,132]],1.7,C_DIM,true);
  disc(ctx,cx2,114,2.2,C_DIM); disc(ctx,cx2,124,2.2,C_DIM); }
 line(ctx,26,102,128,102,2.2,C_DIM);
 for(k=0;k<6;k++){ var bx=150+k*34;
  line(ctx,bx,222,bx,196,1.8,C_DIM); disc(ctx,bx,193,2.2,C_DIM); }
 line(ctx,140,198,330,198,1.7,C_FAINT);
 wzHouse(ctx,52,222,26,34,C_DIM); wzHouse(ctx,404,222,24,30,C_DIM);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function wzWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='photo'||kind==='guide'){
  wzBack(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  wzScene(ctx,sel,112,174,1.45,C_HI); wzBoat(ctx,52,204,0.8,C_DIM); wzLantern(ctx,184,66,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(62,192,100,24);
  textC(ctx,WZ_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  ring(ctx,382,176,10,2.2,C_MD); poly(ctx,[[389,184],[402,198],[396,204],[383,190]],2,C_MD,true);
  disc(ctx,382,176,3.4,C_MD);
  var bl=wzWrap(big,9),dl=wzWrap(detail,11);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; wzBack(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=WZ_POS[i][0],py=WZ_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   wzScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-36,py+11,72,18);
   textC(ctx,WZ_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
