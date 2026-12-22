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

var ZZ_NAMES=['富安桥','沈厅','张厅','全福寺','贞丰桥','迷楼'];
var ZZ_POS=[[86,92],[196,80],[306,92],[392,146],[196,176],[86,176]];
function zzRoof(ctx,x,y,w,c){ poly(ctx,[[x-w,y],[x-w*0.55,y-8],[x+w*0.55,y-8],[x+w,y],[x+w-4,y+5],[x-w+4,y+5]],2.2,c,true);
 line(ctx,x-w*0.55,y-8,x+w*0.55,y-8,2.4,c);
 line(ctx,x-w+4,y+5,x-w+4,y+16,1.8,c); line(ctx,x+w-4,y+5,x+w-4,y+16,1.8,c); line(ctx,x-w+4,y+16,x+w-4,y+16,1.8,c); }
function zzBridge(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,16,34,Math.PI*1.08,Math.PI*1.92,3,c);
 arc(ctx,0,22,34,Math.PI*1.12,Math.PI*1.88,2,c);
 for(var k=-3;k<=3;k++){ var bx=k*9,by=16-Math.sqrt(Math.max(0,34*34-bx*bx))+2; line(ctx,bx,by,bx,by-9,1.8,c); }
 arc(ctx,0,7,34,Math.PI*1.15,Math.PI*1.85,1.8,c);
 poly(ctx,[[-40,18],[-34,10],[-28,18]],2,c,true); poly(ctx,[[28,18],[34,10],[40,18]],2,c,true);
 wave(ctx,26,-44,44,c,1.7,3); ctx.restore(); }
function zzHall(ctx,x,y,s,c,tall){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var k;
 zzRoof(ctx,0,-26,34,c); zzRoof(ctx,0,-8,38,c);
 poly(ctx,[[-32,22],[-32,-2],[32,-2],[32,22]],2.2,c,true);
 for(k=-2;k<=2;k++)line(ctx,k*13,-2,k*13,22,1.5,c);
 poly(ctx,[[-6,22],[-6,6],[6,6],[6,22]],1.9,c,true); disc(ctx,0,-17,2.4,c);
 if(tall){ zzRoof(ctx,0,-44,26,c); line(ctx,-20,-36,-20,-26,1.8,c); line(ctx,20,-36,20,-26,1.8,c);
  for(k=-1;k<=1;k++)disc(ctx,k*11,-31,1.8,c); }
 line(ctx,-40,24,40,24,2.2,c); ctx.restore(); }
function zzPagoda(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var k;
 for(k=0;k<4;k++){ var w=26-k*4.5,yy=20-k*15;
  poly(ctx,[[-w,yy],[-w*0.6,yy-7],[w*0.6,yy-7],[w,yy]],2.2,c,true);
  poly(ctx,[[-w*0.62,yy],[ -w*0.62,yy+9],[w*0.62,yy+9],[w*0.62,yy]],1.8,c,true);
  disc(ctx,0,yy+4,1.8,c); }
 line(ctx,0,-38,0,-50,2.4,c); disc(ctx,0,-53,2.8,c); line(ctx,-7,-44,7,-44,2,c);
 line(ctx,-30,31,30,31,2.2,c); ctx.restore(); }
function zzScene(ctx,i,x,y,s,c){
 if(i===0||i===4)zzBridge(ctx,x,y,s,c);
 else if(i===1)zzHall(ctx,x,y,s,c,true);
 else if(i===2)zzHall(ctx,x,y,s,c,false);
 else if(i===3)zzPagoda(ctx,x,y,s,c);
 else { ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  zzRoof(ctx,0,-34,24,c); zzRoof(ctx,-14,-14,26,c); zzRoof(ctx,16,2,24,c);
  poly(ctx,[[-34,24],[-34,-6],[34,-6],[34,24]],2.1,c,true);
  poly(ctx,[[-24,24],[-24,4],[-12,4],[-12,24]],1.8,c,true);
  poly(ctx,[[8,24],[8,8],[20,8],[20,24]],1.8,c,true);
  line(ctx,0,-42,0,-52,2.2,c); disc(ctx,0,-55,2.6,c);
  line(ctx,-40,26,40,26,2.2,c); ctx.restore(); } }
function zzLand(ctx){ var k;
 // jing-character canals: two vertical, two horizontal water lanes
 ctx.fillStyle=C_FILL; ctx.fillRect(128,8,34,214); ctx.fillRect(290,8,34,214);
 ctx.fillRect(8,96,436,30); ctx.fillRect(8,188,436,24);
 line(ctx,128,8,128,222,1.8,C_DIM); line(ctx,162,8,162,222,1.8,C_DIM);
 line(ctx,290,8,290,222,1.8,C_DIM); line(ctx,324,8,324,222,1.8,C_DIM);
 line(ctx,8,96,444,96,1.8,C_DIM); line(ctx,8,126,444,126,1.8,C_DIM);
 line(ctx,8,188,444,188,1.6,C_FAINT); line(ctx,8,212,444,212,1.6,C_FAINT);
 for(k=0;k<5;k++){ wave(ctx,34+k*44,134,156,C_FAINT,1.6,2.5); wave(ctx,34+k*44,296,318,C_FAINT,1.6,2.5); }
 for(k=0;k<6;k++)wave(ctx,111,24+k*72,66+k*72,C_FAINT,1.6,2.5);
 // white-wall black-tile houses along banks
 var hs=[[40,44],[226,40],[368,44],[40,152],[226,150],[368,64],[226,86],[52,86]];
 for(k=0;k<hs.length;k++){ zzRoof(ctx,hs[k][0],hs[k][1],20,C_FAINT);
  line(ctx,hs[k][0]-16,hs[k][1]+5,hs[k][0]-16,hs[k][1]+14,1.4,C_FAINT);
  line(ctx,hs[k][0]+16,hs[k][1]+5,hs[k][0]+16,hs[k][1]+14,1.4,C_FAINT); }
 // awning boat on the middle canal
 poly(ctx,[[196,118],[226,108],[256,118],[246,126],[206,126]],2,C_MD,true);
 arc(ctx,226,112,17,Math.PI,Math.PI*2,2.2,C_MD);
 for(k=-2;k<=2;k++)line(ctx,226+k*7,112-Math.sqrt(Math.max(0,289-k*k*49)),226+k*7,118,1.3,C_DIM);
 wave(ctx,132,196,256,C_DIM,1.7,3);
 disc(ctx,424,26,8,C_DIM); ring(ctx,424,26,13,1.5,C_FAINT);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function zzWrap(s,n){ var out=[],cur='',str=String(s||''),k;
 for(k=0;k<str.length;k++){ if(cur.length>=n){ out.push(cur); cur=''; } cur+=str[k]; }
 if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var sel=page._idx; if(typeof sel!=='number'){ try{ sel=page._load().selected; }catch(e){ sel=0; } }
 sel=Math.max(0,Math.min(5,sel||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c;
 if(kind==='guide'){
  zzLand(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,64,2.4,C_HI); ring(ctx,112,112,72,1.3,C_FAINT);
  zzScene(ctx,sel,112,160,1.25,C_HI);
  var nm=ZZ_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=zzWrap(big||ZZ_NAMES[sel],8),dl=zzWrap(detail,13).slice(0,4);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD);
 }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; zzLand(ctx);
  for(i=0;i<6;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM;
   var px=ZZ_POS[i][0],py=ZZ_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-18,38,2.4,C_HI); ring(ctx,px,py-18,44,1.3,C_FAINT);
    beam(ctx,226,224,px,py-50); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-16,34,0,Math.PI*2); ctx.fill();
   zzScene(ctx,i,px,py,0.85,c);
   var lw=textW(ZZ_NAMES[i],12);
   ctx.fillStyle='#000000'; ctx.fillRect(px-lw/2-6,py+16,lw+12,18);
   textC(ctx,ZZ_NAMES[i],px,py+30,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+38,py-44,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,226,10,C_MD);
  if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-12,2,bw+24,27);
   poly(ctx,[[226-bw/2-12,2],[226+bw/2+12,2],[226+bw/2+12,29],[226-bw/2-12,29]],2,C_MD,true);
   disc(ctx,226-bw/2-5,8,2,C_MD); disc(ctx,226+bw/2+5,8,2,C_MD);
   textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ var dw=textW(detail,12);
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2-8,32,dw+16,20);
   textC(ctx,detail,226,47,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
