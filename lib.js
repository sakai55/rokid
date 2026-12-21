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

var STN=['Irish Stew','Beef Stew','Lamb Stew','Chicken Stew','Vegetable Soup','Seafood Chowder'];
var STS=['Irish','Beef','Lamb','Chicken','Veggie','Chowder'];
var STX=[42,116,190,264,338,412];
function stWrap(ctx,s,cx,y,size,color,bold,maxW,maxLines){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',ws=s.split(' '),i;
 for(i=0;i<ws.length;i++){ var t=cur?cur+' '+ws[i]:ws[i];
  if(textW(t,size)>maxW&&cur){lines.push(cur);cur=ws[i];}else cur=t; }
 if(cur)lines.push(cur); if(lines.length>maxLines)lines=lines.slice(0,maxLines);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+6),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+6); }
function stFood(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var w=2.3,k;
 if(i===0){ ctx.beginPath(); ctx.ellipse(-7,2,8,6,0.4,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   disc(ctx,-9,0,1.5,c); disc(ctx,-4,4,1.5,c);
   poly(ctx,[[4,-6],[13,-9],[9,8]],2.2,c,true);
   line(ctx,7,-8,6,-13,2,c); line(ctx,10,-9,12,-14,2,c);
   line(ctx,5,-2,11,-3,1.6,c); line(ctx,6,3,10,2,1.6,c); }
 else if(i===1){ poly(ctx,[[-13,-4],[-4,-11],[11,-8],[13,4],[2,11],[-11,7]],w,c,true);
   arc(ctx,-2,0,8,Math.PI*1.1,Math.PI*1.9,1.9,c);
   disc(ctx,4,2,2.2,c); disc(ctx,-7,4,1.8,c);
   line(ctx,-13,-4,11,-8,1.6,c); }
 else if(i===2){ ctx.beginPath(); ctx.ellipse(-4,-2,11,9,-0.3,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(-4,-2,5,4,-0.3,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
   line(ctx,5,4,14,12,3,c); disc(ctx,15,13,3.4,c); disc(ctx,15,13,1.4,'#000000'); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(-3,1,11,9,0,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   arc(ctx,-3,2,6,Math.PI*0.1,Math.PI*0.95,1.9,c);
   line(ctx,6,6,14,13,3,c); disc(ctx,15,14,3.6,c); disc(ctx,15,14,1.5,'#000000');
   disc(ctx,-12,-9,2.4,c); disc(ctx,-7,-12,2.4,c); }
 else if(i===4){ poly(ctx,[[-13,6],[-4,-9],[1,8]],2.2,c,true);
   line(ctx,-8,-2,-3,-1,1.6,c); line(ctx,-10,3,-4,4,1.6,c);
   line(ctx,-4,-9,-7,-15,2,c); line(ctx,-4,-9,-1,-15,2,c);
   ring(ctx,8,-3,7,w,c); ring(ctx,8,-3,3.6,1.8,c);
   arc(ctx,8,8,7,Math.PI*0.15,Math.PI*0.85,2,c); }
 else { arc(ctx,-4,2,11,Math.PI*0.95,Math.PI*2.05,w,c);
  for(k=-2;k<=2;k++) line(ctx,-4,9,-4+k*5,-6+Math.abs(k)*2,1.8,c);
  line(ctx,-15,9,7,9,2.2,c);
  arc(ctx,10,8,6,Math.PI*0.4,Math.PI*2.1,2.2,c);
  arc(ctx,10,8,2.8,Math.PI*0.4,Math.PI*2.1,1.8,c);
  disc(ctx,15,-4,2.2,c); disc(ctx,8,-8,2,c); }
 ctx.restore(); }
function stPot(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 for(k=0;k<3;k++) ring(ctx,x,y-58+k*11,4.6,2,hot?C_HI:C_MD);
 line(ctx,x,y-64,x,y-56,2.6,hot?C_HI:C_MD);
 arc(ctx,x,y-14,20,Math.PI*1.08,Math.PI*1.92,2.6,c);
 ring(ctx,x,y-33,4,2.2,c);
 ctx.beginPath(); ctx.arc(x,y-10,25,Math.PI,0); ctx.closePath();
 ctx.fillStyle='#000000'; ctx.fill();
 arc(ctx,x,y-10,25,Math.PI,0,w,c);
 arc(ctx,x,y-10,17,Math.PI*1.08,Math.PI*1.92,1.8,hot?C_MD:C_DIM);
 disc(ctx,x,y-36,3.6,c); line(ctx,x,y-33,x,y-29,2.4,c);
 ctx.beginPath(); ctx.ellipse(x,y-10,27,7,0,0,Math.PI*2);
 ctx.fillStyle='#000000'; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 fillPoly(ctx,[[x-26,y-8],[x+26,y-8],[x+20,y+20],[x-20,y+20]],'#000000');
 poly(ctx,[[x-26,y-8],[x+26,y-8],[x+20,y+20],[x-20,y+20]],w,c,true);
 arc(ctx,x,y+20,20,0.15,Math.PI-0.15,2.2,c);
 arc(ctx,x-27,y+2,6,Math.PI*0.5,Math.PI*1.5,2.4,c);
 arc(ctx,x+27,y+2,6,Math.PI*1.5,Math.PI*2.5,2.4,c);
 line(ctx,x-14,y+21,x-17,y+29,2.6,c); line(ctx,x+14,y+21,x+17,y+29,2.6,c);
 line(ctx,x,y+22,x,y+30,2.6,c);
 stFood(ctx,i,x,y+7,0.82,c);
 steam(ctx,x-17,y-26,hot?30:22,hot?C_HI:C_DIM,2);
 steam(ctx,x+17,y-28,hot?34:24,hot?C_HI:C_DIM,2);
 ctx.restore(); }
function stFire(ctx,cx,base,s){ var k;
 for(k=0;k<4;k++) poly(ctx,[[cx-34+k*18,base],[cx-28+k*18,base-9],[cx-14+k*18,base-9],[cx-18+k*18,base]],2,C_MD,true);
 for(k=0;k<3;k++) poly(ctx,[[cx-24+k*24,base-10],[cx-14+k*24,base-10],[cx-18+k*24,base-19],[cx-28+k*24,base-19]],2,C_DIM,true);
 poly(ctx,[[cx-20,base-12],[cx-13,base-34*s],[cx-5,base-14]],2.4,C_HI,true);
 poly(ctx,[[cx-4,base-12],[cx+3,base-42*s],[cx+11,base-13]],2.6,C_HI,true);
 poly(ctx,[[cx+12,base-12],[cx+19,base-30*s],[cx+25,base-13]],2.2,C_MD,true);
 disc(ctx,cx-12,base-40*s,2,C_HI); disc(ctx,cx+6,base-50*s,2.2,C_HI);
 disc(ctx,cx+20,base-36*s,1.8,C_MD); }
function stBack(ctx,ax0,ax1){ var i,k,mid=(ax0+ax1)/2;
 for(i=0;i<12;i++){ var ry=16+i*18;
  line(ctx,6,ry,446,ry,1.3,C_FAINT);
  for(k=0;k<8;k++) line(ctx,26+k*56+((i%2)*26),ry,26+k*56+((i%2)*26),ry+18,1.2,C_FAINT); }
 ctx.beginPath(); ctx.moveTo(ax0,202); ctx.lineTo(ax0,100);
 ctx.quadraticCurveTo(mid,52,ax1,100); ctx.lineTo(ax1,202); ctx.closePath();
 ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2.6; ctx.stroke();
 for(i=0;i<9;i++){ var t=i/8,sx=ax0+(ax1-ax0)*t;
  var sy=100-46*Math.sin(t*Math.PI);
  line(ctx,sx,sy-4,sx+(t-0.5)*10,sy-15,2,C_DIM); }
 poly(ctx,[[ax0-10,44],[ax1+10,44],[ax1+10,58],[ax0-10,58]],2.6,C_MD,true);
 line(ctx,ax0-10,51,ax1+10,51,1.6,C_DIM);
 for(k=-1;k<=1;k+=2){ var cx2=mid+k*((ax1-ax0)/2-26);
  line(ctx,cx2,44,cx2,28,2.6,C_MD);
  poly(ctx,[[cx2-3,28],[cx2+3,28],[cx2+2,17],[cx2-2,17]],2,C_MD,true);
  disc(ctx,cx2,13,2.6,C_HI); ring(ctx,cx2,13,5.4,1.3,C_FAINT); }
 ring(ctx,mid,30,11,2,C_DIM); disc(ctx,mid,30,2,C_MD);
 line(ctx,mid,30,mid+6,24,2,C_MD); line(ctx,mid,30,mid-3,37,2,C_MD);
 for(k=-1;k<=1;k+=2){ var hx=mid+k*((ax1-ax0)/2-58);
  line(ctx,hx,58,hx,70,1.8,C_DIM);
  for(i=0;i<4;i++){ line(ctx,hx,70+i*7,hx-7,76+i*7,1.8,C_DIM);
   line(ctx,hx,70+i*7,hx+7,76+i*7,1.8,C_DIM); } }
 line(ctx,ax0-14,202,ax1+14,202,3,C_MD);
 line(ctx,ax0-14,210,ax1+14,210,1.6,C_DIM);
 for(i=0;i<10;i++) line(ctx,ax0+6+i*((ax1-ax0)/9),202,ax0+6+i*((ax1-ax0)/9),210,1.3,C_FAINT);
 stFire(ctx,mid,202,1);
 for(k=-1;k<=1;k+=2){ var tx=mid+k*((ax1-ax0)/2-30);
  for(i=0;i<3;i++) poly(ctx,[[tx-16,202-i*10],[tx-10,192-i*10],[tx+8,192-i*10],[tx+14,202-i*10]],2,C_DIM,true); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||'');
 if(kind==='watch'){ stBack(ctx,24,272);
  line(ctx,40,92,236,92,3.4,C_MD);
  line(ctx,40,92,40,196,3,C_MD);
  line(ctx,40,128,96,92,2.4,C_DIM);
  ring(ctx,40,92,5,2.4,C_HI); ring(ctx,148,92,5,2.4,C_HI);
  arc(ctx,148,150,74,Math.PI*0.72,Math.PI*2.28,2.4,C_DIM);
  arc(ctx,148,150,74,Math.PI*0.72,Math.PI*1.68,4.2,C_HI);
  for(i=0;i<9;i++){ var a=Math.PI*0.72+i*Math.PI*1.56/8;
   line(ctx,148+Math.cos(a)*66,150+Math.sin(a)*66,148+Math.cos(a)*74,150+Math.sin(a)*74,2,C_MD); }
  stPot(ctx,hot,148,152,1.42,C_HI,true);
  steam(ctx,112,86,26,C_HI,2.2); steam(ctx,184,84,30,C_HI,2.2);
  ctx.fillStyle='#000000'; ctx.fillRect(286,0,166,226);
  steam(ctx,318,44,24,C_DIM,2); steam(ctx,420,44,24,C_DIM,2);
  var ey=stWrap(ctx,big||STN[hot],369,52,18,C_HI,true,152,3);
  var dy=stWrap(ctx,String(page.data.detail||''),369,ey+24,12,C_MD,false,152,3);
  var ly=Math.min(170,Math.max(156,dy+14));
  line(ctx,322,ly,416,ly,2,C_DIM); disc(ctx,369,ly,3,C_HI);
  stFood(ctx,hot,369,ly+25,1.15,C_HI);
  textC(ctx,STN[hot],369,220,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ stBack(ctx,36,416);
  var n=recordsOf(page).length;
  line(ctx,36,104,416,104,3,C_MD);
  for(i=0;i<6;i++){ ring(ctx,STX[i],104,4.4,2.2,C_MD); }
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,STX[i],156,37,2.2,C_HI); disc(ctx,STX[i]+28,124,5,C_HI);
    line(ctx,STX[i]+25,124,STX[i]+28,127,2,'#000000');
    line(ctx,STX[i]+28,127,STX[i]+32,120,2,'#000000'); }
   stPot(ctx,i,STX[i],166,0.9,lit?C_HI:C_DIM,lit);
   ctx.fillStyle='#000000'; ctx.fillRect(STX[i]-32,204,64,17);
   textC(ctx,STS[i],STX[i],217,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  var ttl=big||('Stews done '+n+' of 6');
  var tsz=textW(ttl,18)>380?14:18,tw=textW(ttl,tsz);
  ctx.fillStyle='#000000'; ctx.fillRect(226-tw/2-12,4,tw+24,38);
  textC(ctx,ttl,226,31,'bold '+tsz+'px sans-serif',C_HI); }
 else { stBack(ctx,36,416);
  line(ctx,36,104,416,104,3,C_MD);
  for(i=0;i<6;i++){ ring(ctx,STX[i],104,4.4,2.2,i===hot?C_HI:C_MD); }
  beam(ctx,226,58,STX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,STX[i],156,38,2.6,C_HI); ring(ctx,STX[i],156,32,1.3,C_MD);
    disc(ctx,STX[i],110,4,C_HI); }
   stPot(ctx,i,STX[i],166,on?1.0:0.9,on?C_HI:C_MD,on);
   ctx.fillStyle='#000000'; ctx.fillRect(STX[i]-32,204,64,17);
   textC(ctx,STS[i],STX[i],217,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  var ttl2=big||'Ireland Stew Watch';
  var tsz2=textW(ttl2,19)>380?15:19,tw2=textW(ttl2,tsz2);
  ctx.fillStyle='#000000'; ctx.fillRect(226-tw2/2-12,4,tw2+24,40);
  textC(ctx,ttl2,226,32,'bold '+tsz2+'px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
