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

var ZZ_NAMES=['鲜肉粽','豆沙粽','蛋黄粽','蜜枣粽','白粽','八宝粽'];
var ZZ_FILL=['五花肉','红豆沙','咸蛋黄','蜜枣','白糯米','八宝料'];
var ZZ_SECS=[7200,5400,6600,4800,3600,6000];
var ZZ_X=[48,119,190,262,333,404];
function zzDur(s){ var h=Math.floor(s/3600),m=Math.round((s%3600)/60);
 return h>0?(m>0?('煮 '+h+' 小时 '+m+' 分'):('煮 '+h+' 小时')):('煮 '+m+' 分'); }
function zzFill(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var w=2.2,k; if(i===0){
  poly(ctx,[[-13,-6],[-3,-12],[12,-8],[13,6],[0,11],[-12,6]],w,c,true);
  arc(ctx,0,-2,10,Math.PI*1.08,Math.PI*1.92,1.8,c);
  arc(ctx,0,3,10,Math.PI*1.08,Math.PI*1.92,1.8,c);
  disc(ctx,-6,-5,1.8,c); disc(ctx,5,6,1.8,c);
 }else if(i===1){ for(k=0;k<5;k++){ var bx=-9+(k%3)*9,by=-6+Math.floor(k/3)*11;
   ctx.save(); ctx.translate(bx,by); ctx.rotate(0.6);
   ctx.beginPath(); ctx.ellipse(0,0,6.4,4.4,0,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); ctx.restore();
   disc(ctx,bx-2,by-1,1.4,c); }
 }else if(i===2){ arc(ctx,0,2,13,Math.PI,0,w,c); line(ctx,-13,2,13,2,w,c);
  ring(ctx,0,-3,7.4,2.1,c); disc(ctx,0,-3,3.6,c);
  arc(ctx,0,8,9,Math.PI*0.15,Math.PI*0.85,1.9,c);
  disc(ctx,-11,-9,1.8,c); disc(ctx,11,-9,1.8,c);
 }else if(i===3){ ctx.beginPath(); ctx.ellipse(0,1,8.6,12.4,0.25,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  arc(ctx,-2,1,8,Math.PI*0.55,Math.PI*1.45,1.7,c);
  arc(ctx,3,1,8,Math.PI*1.55,Math.PI*2.45,1.7,c);
  line(ctx,3,-11,8,-16,2.2,c); disc(ctx,9,-17,2.2,c);
  disc(ctx,-3,-4,1.6,c); disc(ctx,2,6,1.6,c);
 }else if(i===4){ for(k=0;k<8;k++){ var gx=-11+((k*7)%22),gy=-8+((k*9)%17);
   ctx.save(); ctx.translate(gx,gy); ctx.rotate(k*0.7);
   ctx.beginPath(); ctx.ellipse(0,0,5.6,2.3,0,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=1.9; ctx.stroke(); ctx.restore(); }
 }else{ arc(ctx,0,-2,14,Math.PI*0.08,Math.PI*0.92,w,c);
  line(ctx,-14,-2,14,-2,w,c); line(ctx,-8,11,8,11,2,c);
  disc(ctx,-8,-7,3.4,c); ring(ctx,0,-10,4,2,c); disc(ctx,0,-10,1.7,c);
  ctx.save(); ctx.translate(8,-7); ctx.rotate(0.5);
  ctx.beginPath(); ctx.ellipse(0,0,5.6,3.8,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
  disc(ctx,-3,-4,2,c); disc(ctx,5,-3,2,c); }
 ctx.restore(); }
function zzZong(ctx,i,x,base,s,c,hot){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s);
 var w=hot?2.9:2.3,k;
 fillPoly(ctx,[[0,-46],[23,-4],[14,4],[-14,4],[-23,-4]],'#000000');
 poly(ctx,[[0,-46],[23,-4],[14,4],[-14,4],[-23,-4]],w,c,true);
 poly(ctx,[[0,-46],[8,-2],[0,4],[-9,-3]],1.8,c,true);
 line(ctx,0,-46,-16,-8,1.6,c); line(ctx,0,-46,16,-8,1.6,c);
 line(ctx,-19,-14,19,-14,1.5,c); line(ctx,-15,-24,15,-24,1.4,c);
 for(k=0;k<4;k++) line(ctx,-12+k*8,-12,-9+k*6,2,1.3,c);
 line(ctx,-21,-10,21,-18,2.4,c); line(ctx,-21,-18,21,-10,2.4,c);
 line(ctx,-17,-4,17,-4,2.2,c);
 disc(ctx,0,-14,3.4,c); disc(ctx,0,-14,1.4,'#000000');
 line(ctx,0,-14,-6,-6,1.9,c); line(ctx,0,-14,7,-7,1.9,c);
 ring(ctx,0,-50,4.4,2.2,c); line(ctx,0,-46,0,-45,2.4,c);
 ctx.restore(); return base-54*s; }
function zzSteamer(ctx,cx,rimY,rx,depth){ var k;
 ctx.beginPath(); ctx.ellipse(cx,rimY,rx,13,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=3; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(cx,rimY,rx-14,9,0,0,Math.PI*2);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.stroke();
 fillPoly(ctx,[[cx-rx+4,rimY+6],[cx+rx-4,rimY+6],[cx+rx-18,rimY+depth],[cx-rx+18,rimY+depth]],C_FILL);
 poly(ctx,[[cx-rx+4,rimY+6],[cx+rx-4,rimY+6],[cx+rx-18,rimY+depth],[cx-rx+18,rimY+depth]],2.6,C_MD,true);
 for(k=1;k<4;k++){ var yy=rimY+6+depth*k/4,sh=4+14*k/4;
  line(ctx,cx-rx+sh,yy,cx+rx-sh,yy,2,k===2?C_MD:C_DIM); }
 for(k=0;k<13;k++){ var sx=cx-rx+22+k*(rx*2-44)/12;
  line(ctx,sx,rimY+9,sx+(cx-sx)*0.06,rimY+depth-3,1.3,C_FAINT); }
 arc(ctx,cx-rx-2,rimY+22,9,Math.PI*0.5,Math.PI*1.5,2.6,C_MD);
 arc(ctx,cx+rx+2,rimY+22,9,Math.PI*1.5,Math.PI*2.5,2.6,C_MD);
 line(ctx,cx-rx+30,rimY+depth,cx-rx+24,rimY+depth+9,3,C_MD);
 line(ctx,cx+rx-30,rimY+depth,cx+rx-24,rimY+depth+9,3,C_MD); }
function zzFire(ctx,cx,base){ var k;
 for(k=0;k<4;k++) poly(ctx,[[cx-36+k*19,base],[cx-30+k*19,base-8],[cx-16+k*19,base-8],[cx-20+k*19,base]],2,C_MD,true);
 poly(ctx,[[cx-22,base-9],[cx-14,base-30],[cx-5,base-11]],2.4,C_HI,true);
 poly(ctx,[[cx-4,base-9],[cx+3,base-38],[cx+11,base-10]],2.6,C_HI,true);
 poly(ctx,[[cx+12,base-9],[cx+19,base-27],[cx+26,base-10]],2.2,C_MD,true);
 disc(ctx,cx-13,base-36,2,C_HI); disc(ctx,cx+6,base-45,2.2,C_HI); disc(ctx,cx+20,base-33,1.8,C_MD); }
function zzBack(ctx){ var i,k;
 for(i=0;i<10;i++){ var ry=14+i*22; line(ctx,6,ry,446,ry,1.2,C_FAINT);
  for(k=0;k<8;k++) line(ctx,26+k*56+((i%2)*26),ry,26+k*56+((i%2)*26),ry+22,1.1,C_FAINT); }
 poly(ctx,[[356,18],[436,18],[436,86],[356,86]],2.4,C_DIM,true);
 line(ctx,396,18,396,86,1.8,C_DIM); line(ctx,356,52,436,52,1.8,C_DIM);
 ring(ctx,416,34,9,2,C_MD); ring(ctx,416,34,14,1.3,C_FAINT);
 poly(ctx,[[362,74],[376,58],[388,74]],1.8,C_DIM,true);
 poly(ctx,[[398,76],[414,62],[430,76]],1.8,C_DIM,true);
 line(ctx,14,30,96,30,2.6,C_MD);
 for(k=0;k<6;k++){ var lx=24+k*13;
  poly(ctx,[[lx,30],[lx-6,74+((k%3)*8)],[lx+2,78+((k%3)*8)],[lx+6,32]],1.9,C_DIM,true);
  line(ctx,lx+1,34,lx-2,72+((k%3)*8),1.3,C_FAINT); }
 disc(ctx,55,30,4,C_MD);
 ring(ctx,428,118,15,2.4,C_DIM); ring(ctx,428,118,10,1.7,C_DIM); ring(ctx,428,118,5,1.6,C_DIM);
 for(k=0;k<6;k++){ var a=k*Math.PI/3;
  line(ctx,428+Math.cos(a)*5,118+Math.sin(a)*5,428+Math.cos(a)*15,118+Math.sin(a)*15,1.3,C_FAINT); }
 line(ctx,418,130,404,146,2,C_DIM); disc(ctx,402,148,2.6,C_DIM);
 line(ctx,10,222,442,222,2.6,C_MD);
 for(k=0;k<11;k++) line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function zzWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k]; if(cur.length>=n){ out.push(cur); cur=''; } }
 if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c;
 if(kind==='watch'){ zzBack(ctx);
  ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  line(ctx,16,30,180,30,3.2,C_MD); ring(ctx,112,30,5,2.4,C_HI);
  zzSteamer(ctx,112,158,88,48); zzFire(ctx,112,222);
  var apex=zzZong(ctx,sel,112,150,1.62,C_HI,true);
  line(ctx,112,30,112,apex,2.4,C_HI); disc(ctx,112,apex,3,C_HI);
  ring(ctx,112,112,64,2.4,C_HI); ring(ctx,112,112,71,1.3,C_FAINT);
  steam(ctx,66,140,44,C_HI,2.2); steam(ctx,158,138,50,C_HI,2.2);
  steam(ctx,88,146,34,C_MD,2); steam(ctx,138,146,38,C_MD,2);
  zzFill(ctx,sel,44,196,1.05,C_HI); zzFill(ctx,sel,180,196,1.05,C_MD);
  ctx.fillStyle='#000000'; ctx.fillRect(66,192,92,24);
  textC(ctx,ZZ_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104);
  var bl=zzWrap(big,9),dl=zzWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,54+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,60+bl.length*25+i*19,'13px sans-serif',C_MD);
  var ly=150; line(ctx,252,ly,392,ly,2,C_DIM); disc(ctx,322,ly,3,C_HI);
  zzFill(ctx,sel,322,ly+26,1.2,C_HI);
  textC(ctx,ZZ_FILL[sel]+' · '+zzDur(ZZ_SECS[sel]),322,216,'bold 13px sans-serif',C_HI);
 }else{ var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; zzBack(ctx);
  line(ctx,30,34,422,34,3,C_MD);
  zzSteamer(ctx,226,150,202,50); zzFire(ctx,226,222);
  for(i=0;i<6;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_MD;
   var px=ZZ_X[i],lift=(kind!=='record'&&i===sel)?30:0,base=146-lift;
   ring(ctx,px,34,4.4,2.2,i===sel&&kind!=='record'?C_HI:C_DIM);
   if(lift){ ring(ctx,px,base-24,40,2.6,C_HI); ring(ctx,px,base-24,46,1.3,C_FAINT);
    beam(ctx,226,52,px,base-66); }
   var ap=zzZong(ctx,i,px,base,lift?1.08:0.94,c,hot);
   line(ctx,px,34,px,ap,2,lift?C_HI:C_DIM);
   var sh=14+Math.round(26*ZZ_SECS[i]/7200);
   steam(ctx,px-17,base-16,sh,hot?C_HI:C_DIM,1.9);
   steam(ctx,px+18,base-14,Math.round(sh*0.8),hot?C_HI:C_DIM,1.7);
   zzFill(ctx,i,px+27,base-6,0.62,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-30,204,60,17);
   textC(ctx,ZZ_NAMES[i],px,217,(hot?'bold 11px':'11px')+' sans-serif',hot?C_HI:C_DIM);
   if(kind==='record')disc(ctx,px+30,base-52,4,i<n?C_HI:C_FAINT); }
  var ttl=big||'粽子蒸煮守候',tw=textW(ttl,17);
  ctx.fillStyle='#000000'; ctx.fillRect(226-tw/2-10,2,tw+20,27);
  textC(ctx,ttl,226,22,'bold 17px sans-serif',C_HI);
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,44,160,20);
   textC(ctx,detail,226,59,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
