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

var HS_NAMES=['光明顶','迎客松','西海大峡谷','莲花峰','始信峰','云谷寺'];
var HS_FULL=['光明顶','迎客松','西海大峡谷','莲花峰','始信峰','云谷寺'];
var HS_POS=[[64,168],[142,108],[226,90],[314,108],[392,168],[226,196]];
function hsPine(ctx,x,y,s,c){ line(ctx,x,y,x+3*s,y-22*s,3.2,c);
 line(ctx,x+2*s,y-15*s,x-14*s,y-24*s,2.4,c); line(ctx,x+3*s,y-20*s,x+16*s,y-27*s,2.4,c);
 line(ctx,x+3*s,y-22*s,x+4*s,y-32*s,2.2,c);
 arc(ctx,x-15*s,y-25*s,10*s,Math.PI,0,2.2,c); arc(ctx,x+17*s,y-28*s,10*s,Math.PI,0,2.2,c);
 arc(ctx,x+4*s,y-33*s,9*s,Math.PI,0,2.2,c);
 for(var k=0;k<7;k++)disc(ctx,x-20*s+((k*9)%42)*s,y-36*s+((k*5)%11)*s,1.7,c); }
function hsGondola(ctx,x,y,s,c){ line(ctx,x,y,x,y+8*s,2.2,c); disc(ctx,x,y,2.4*s,c);
 poly(ctx,[[x-11*s,y+8*s],[x+11*s,y+8*s],[x+9*s,y+24*s],[x-9*s,y+24*s]],2.2,c,true);
 line(ctx,x-11*s,y+15*s,x+11*s,y+15*s,1.6,c); line(ctx,x,y+8*s,x,y+24*s,1.5,c);
 disc(ctx,x-5*s,y+19*s,1.8*s,c); disc(ctx,x+5*s,y+19*s,1.8*s,c); }
function hsScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-38,10],[-26,-16],[-10,-30],[12,-30],[28,-12],[38,10]],w,c,true);
  for(k=0;k<4;k++)line(ctx,-30+k*6,2-k*7,-18+k*7,-6-k*6,1.5,c);
  poly(ctx,[[-18,-30],[-18,-44],[18,-44],[18,-30]],w,c,true);
  arc(ctx,0,-44,18,Math.PI,0,2.6,c); arc(ctx,0,-44,11,Math.PI,0,1.8,c);
  line(ctx,0,-62,0,-74,2.4,c); line(ctx,-7,-69,7,-69,2,c); disc(ctx,0,-76,2.6,c);
  for(k=0;k<3;k++)poly(ctx,[[-14+k*11,-41],[-6+k*11,-41],[-6+k*11,-34],[-14+k*11,-34]],1.5,c,true);
  line(ctx,-34,-8,34,-8,2.2,c);
  for(k=0;k<8;k++)line(ctx,-32+k*9,-8,-32+k*9,-15,1.7,c);
  line(ctx,-34,-15,34,-15,1.9,c);
  ring(ctx,31,-58,7,2.2,c); for(k=0;k<8;k++){ var a=k*Math.PI/4;
   line(ctx,31+Math.cos(a)*9,-58+Math.sin(a)*9,31+Math.cos(a)*13,-58+Math.sin(a)*13,1.8,c); }
  hsPine(ctx,-34,8,0.55,c);
 }else if(i===1){
  poly(ctx,[[-38,12],[-20,-2],[6,-8],[30,-2],[38,12]],w,c,true);
  for(k=0;k<4;k++)line(ctx,-28+k*16,6,-20+k*15,-3,1.5,c);
  line(ctx,-8,0,-4,-34,5,c); line(ctx,-2,0,-1,-34,3,c);
  line(ctx,-4,-30,30,-38,4,c); line(ctx,-4,-26,28,-33,2.4,c);
  line(ctx,-4,-34,-26,-46,3,c); line(ctx,-3,-36,2,-56,3,c);
  arc(ctx,31,-40,13,Math.PI*0.95,Math.PI*2.05,2.6,c);
  arc(ctx,22,-36,10,Math.PI,0,2.2,c); arc(ctx,-27,-48,11,Math.PI,0,2.4,c);
  arc(ctx,2,-58,11,Math.PI,0,2.4,c); arc(ctx,-12,-44,9,Math.PI,0,2,c);
  for(k=0;k<12;k++)disc(ctx,-34+((k*11)%76),-66+((k*7)%24),1.9,c);
  for(k=0;k<5;k++)line(ctx,14+k*6,-34,16+k*6,-27,1.6,c);
  poly(ctx,[[-34,12],[-34,-12],[-24,-12],[-24,12]],2,c,true);
  textC(ctx,'迎',-29,-2,'bold 9px sans-serif',c);
  wave(ctx,4,-36,36,c,1.7,3);
 }else if(i===2){
  poly(ctx,[[-38,12],[-38,-52],[-24,-60],[-14,-30],[-18,12]],w,c,true);
  poly(ctx,[[38,12],[38,-46],[25,-56],[15,-26],[19,12]],w,c,true);
  for(k=0;k<4;k++){ line(ctx,-37,-42+k*13,-19,-38+k*13,1.6,c); line(ctx,37,-38+k*12,20,-34+k*12,1.6,c); }
  hsPine(ctx,-29,-54,0.55,c); hsPine(ctx,30,-50,0.5,c);
  poly(ctx,[[-20,-34],[-6,-26],[6,-32],[20,-24]],3,c);
  poly(ctx,[[-20,-41],[-6,-33],[6,-39],[20,-31]],1.9,c);
  for(k=0;k<6;k++)line(ctx,-17+k*7,-39+(k%2)*5,-17+k*7,-32+(k%2)*5,1.6,c);
  poly(ctx,[[-16,-14],[-2,-6],[10,-12],[18,-4]],2.4,c);
  for(k=0;k<5;k++)line(ctx,-13+k*7,-12+(k%2)*4,-13+k*7,-6+(k%2)*4,1.5,c);
  line(ctx,-14,10,16,-18,2.4,c); line(ctx,-10,12,20,-16,1.8,c);
  poly(ctx,[[-2,-8],[10,-14],[13,-7],[1,-1]],2.1,c,true);
  line(ctx,4,-11,4,-17,1.8,c);
  wave(ctx,6,-14,16,c,1.9,3); person(ctx,2,-30,7,c);
 }else if(i===3){
  poly(ctx,[[-34,10],[-16,-24],[-4,-58],[2,-70],[9,-52],[22,-20],[34,10]],w,c,true);
  poly(ctx,[[-4,-58],[2,-70],[9,-52],[3,-47],[0,-54],[-3,-47]],1.8,c,true);
  line(ctx,1,-52,-8,-24,1.7,c); line(ctx,3,-50,14,-22,1.7,c); line(ctx,0,-40,-16,-12,1.5,c);
  line(ctx,5,-38,20,-10,1.5,c);
  for(k=0;k<5;k++){ var sy=-6-k*9,sx=-24+k*5;
   line(ctx,sx,sy,sx+16,sy,2.2,c); line(ctx,sx+16,sy,sx+16,sy-5,1.8,c); }
  poly(ctx,[[-6,-64],[2,-72],[10,-64],[6,-60],[2,-63],[-2,-60]],2,c,true);
  disc(ctx,2,-76,2.6,c); line(ctx,2,-73,2,-70,1.8,c);
  for(k=0;k<5;k++){ var px=-26+k*13;
   arc(ctx,px,8,8,Math.PI*1.05,Math.PI*1.95,2.2,c);
   line(ctx,px,0,px,8,1.6,c); }
  arc(ctx,0,12,30,Math.PI*0.12,Math.PI*0.88,2.2,c);
  hsPine(ctx,31,6,0.55,c); wave(ctx,-2,-36,-20,c,1.7,3); wave(ctx,-2,22,38,c,1.7,3);
 }else if(i===4){
  poly(ctx,[[-36,12],[-24,-18],[-8,-34],[10,-34],[26,-14],[36,12]],w,c,true);
  var sx=[-24,-12,0,12,24],sh=[30,44,56,42,28];
  for(k=0;k<5;k++){ poly(ctx,[[sx[k]-4,-18],[sx[k]-2,-18-sh[k]],[sx[k]+3,-22-sh[k]],[sx[k]+5,-18]],2,c,true);
   line(ctx,sx[k],-24,sx[k]+1,-16-sh[k],1.4,c); }
  hsPine(ctx,0,-72,0.72,c); hsPine(ctx,-27,-46,0.5,c); hsPine(ctx,27,-44,0.48,c);
  line(ctx,-34,-10,34,-10,2.4,c);
  for(k=0;k<8;k++)line(ctx,-32+k*9,-10,-32+k*9,-17,1.7,c);
  line(ctx,-34,-17,34,-17,1.9,c);
  poly(ctx,[[-14,12],[-14,-2],[14,-2],[14,12]],2,c,true);
  textC(ctx,'始信',0,8,'bold 9px sans-serif',c);
  person(ctx,22,-10,7,c); wave(ctx,2,-36,-18,c,1.7,3); wave(ctx,2,20,38,c,1.7,3);
 }else{
  poly(ctx,[[-38,12],[-30,-14],[-12,-26],[16,-26],[32,-10],[38,12]],1.9,c,true);
  poly(ctx,[[-30,8],[-30,-22],[2,-22],[2,8]],w,c,true);
  poly(ctx,[[-36,-22],[-14,-38],[8,-22],[2,-17],[-30,-17]],2.5,c,true);
  line(ctx,-30,-30,2,-30,1.8,c); disc(ctx,-14,-33,2.6,c);
  poly(ctx,[[-22,8],[-22,-8],[-6,-8],[-6,8]],1.9,c,true);
  line(ctx,-14,-8,-14,8,1.6,c); line(ctx,-22,-1,-6,-1,1.5,c);
  poly(ctx,[[8,8],[8,-16],[34,-16],[34,8]],w,c,true);
  poly(ctx,[[5,-16],[21,-26],[37,-16]],2.3,c,true);
  poly(ctx,[[13,8],[13,-8],[29,-8],[29,8]],1.8,c,true);
  line(ctx,-38,-58,38,-38,2.2,c); line(ctx,-38,-54,38,-34,1.6,c);
  hsGondola(ctx,21,-44,0.72,c); hsGondola(ctx,-18,-52,0.55,c);
  line(ctx,34,-16,34,-36,2.2,c); line(ctx,26,-36,42,-36,2.4,c); disc(ctx,34,-36,3,c);
  hsPine(ctx,-35,10,0.6,c); wave(ctx,2,4,38,c,1.7,3); }
 ctx.restore(); }
function hsBack(ctx){ var k;
 fillPoly(ctx,[[0,222],[0,168],[52,120],[96,152],[150,92],[206,132],[262,78],[318,124],[372,88],[420,132],[452,104],[452,222]],C_FILL);
 poly(ctx,[[0,168],[52,120],[96,152],[150,92],[206,132],[262,78],[318,124],[372,88],[420,132],[452,104]],2.2,C_FAINT);
 for(k=0;k<14;k++){ var cx=16+((k*73)%420),cy=104+((k*41)%84);
  line(ctx,cx,cy,cx-7,cy+16,1.2,C_FAINT); line(ctx,cx+11,cy+4,cx+5,cy+20,1.1,C_FAINT); }
 line(ctx,-6,206,458,22,2.6,C_MD); line(ctx,-6,214,458,30,1.7,C_DIM);
 line(ctx,-6,198,458,14,1.3,C_FAINT);
 var tx=[70,226,382],ty=[176,114,52];
 for(k=0;k<3;k++){ line(ctx,tx[k],ty[k]+34,tx[k]-13,ty[k]+62,2.2,C_DIM);
  line(ctx,tx[k],ty[k]+34,tx[k]+13,ty[k]+62,2.2,C_DIM);
  line(ctx,tx[k],ty[k],tx[k],ty[k]+36,2.6,C_MD);
  line(ctx,tx[k]-18,ty[k]+2,tx[k]+18,ty[k]-12,2.6,C_MD);
  disc(ctx,tx[k]-14,ty[k]+3,3,C_MD); disc(ctx,tx[k]+14,ty[k]-8,3,C_MD);
  line(ctx,tx[k]-10,ty[k]+48,tx[k]+10,ty[k]+48,1.6,C_DIM); }
 hsGondola(ctx,118,150,1,C_MD); hsGondola(ctx,300,78,1,C_MD); hsGondola(ctx,414,34,0.9,C_DIM);
 hsGondola(ctx,176,128,0.72,C_DIM);
 line(ctx,-4,26,64,10,4,C_DIM); line(ctx,20,20,44,40,2.6,C_DIM); line(ctx,44,14,86,26,2.4,C_DIM);
 arc(ctx,66,12,24,Math.PI*0.95,Math.PI*2.05,2.4,C_DIM); arc(ctx,42,40,16,Math.PI,0,2.1,C_DIM);
 for(k=0;k<9;k++)disc(ctx,34+((k*13)%58),2+((k*7)%20),1.8,C_DIM);
 for(k=0;k<7;k++){ var wx2=18+k*64,wy=196+(k%2)*10;
  arc(ctx,wx2,wy,34,Math.PI,0,2.2,C_DIM); arc(ctx,wx2+16,wy+8,26,Math.PI,0,1.8,C_FAINT); }
 wave(ctx,214,0,452,C_DIM,2.2,4); wave(ctx,204,120,452,C_FAINT,2,4);
 hsPine(ctx,24,220,0.85,C_DIM); hsPine(ctx,430,220,0.8,C_DIM); hsPine(ctx,178,150,0.55,C_DIM);
 hsPine(ctx,338,146,0.55,C_DIM);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function hsWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  hsBack(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  hsScene(ctx,sel,112,174,1.45,C_HI); hsPine(ctx,38,202,0.8,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(62,192,100,24);
  textC(ctx,HS_FULL[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=hsWrap(big||HS_FULL[sel],9),dl=hsWrap(detail,11);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; hsBack(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=HS_POS[i][0],py=HS_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   hsScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-36,py+11,72,18);
   textC(ctx,HS_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
