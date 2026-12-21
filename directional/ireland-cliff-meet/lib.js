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

var ICLN=['Viewpoint','Tower','Centre','South Walk','North Look','Path Start'];
var ICLX=[42,116,190,264,338,412];
function iclWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; if(s.indexOf(' ')>=0){ var ws=s.split(' ');
  for(i=0;i<ws.length;i++){ var t=cur?cur+' '+ws[i]:ws[i];
   if(textW(t,size)>maxW&&cur){lines.push(cur);cur=ws[i];}else cur=t; } }
 else { for(i=0;i<s.length;i++){ var ch=s.charAt(i);
   if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; } }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function iclWalker(ctx,x,y,s,c){ disc(ctx,x,y-14*s,3.4*s,c);
 line(ctx,x,y-10*s,x,y+2*s,2.4*s,c);
 line(ctx,x,y+2*s,x-6*s,y+13*s,2.2*s,c); line(ctx,x,y+2*s,x+6*s,y+12*s,2.2*s,c);
 line(ctx,x,y-6*s,x-7*s,y+1*s,2*s,c); line(ctx,x,y-6*s,x+7*s,y-2*s,2*s,c); }
function iclScene(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ line(ctx,x-34,base-26,x+34,base-26,w,c);
  line(ctx,x-34,base-16,x+34,base-16,2,c);
  for(var p=-3;p<=3;p++) line(ctx,x+p*11,base-26,x+p*11,base+2,2.2,c);
  line(ctx,x-6,base+2,x-6,base-40,w,c);
  poly(ctx,[[x-16,base-52],[x+6,base-52],[x+6,base-38],[x-16,base-38]],w,c,true);
  ring(ctx,x-11,base-45,3.6,2,c); ring(ctx,x+1,base-45,3.6,2,c);
  iclWalker(ctx,x+22,base-16,0.9,c);
  wave(ctx,base+12,x-32,x+32,c,1.8,2.4); wave(ctx,base+20,x-24,x+24,c,1.5,2); }
 else if(i===1){ poly(ctx,[[x-17,base],[x-13,base-52],[x+13,base-52],[x+17,base]],w,c,true);
  for(var m=-2;m<=2;m++) line(ctx,x+m*6,base-52,x+m*6,base-60,3,c);
  line(ctx,x-15,base-52,x+15,base-52,w,c);
  line(ctx,x,base-60,x,base-74,2.2,c);
  poly(ctx,[[x,base-74],[x+15,base-69],[x,base-64]],2,c,true);
  arc(ctx,x,base-14,7,Math.PI,0,2.4,c);
  line(ctx,x-7,base-14,x-7,base,2.2,c); line(ctx,x+7,base-14,x+7,base,2.2,c);
  poly(ctx,[[x-5,base-40],[x+5,base-40],[x+5,base-29],[x-5,base-29]],2,c,true);
  line(ctx,x,base-40,x,base-29,1.6,c);
  poly(ctx,[[x-30,base+4],[x-18,base-4],[x+20,base-2],[x+32,base+6]],2,c);
  wave(ctx,base+14,x-30,x+30,c,1.7,2.2); }
 else if(i===2){ poly(ctx,[[x-34,base],[x-34,base-30],[x+34,base-30],[x+34,base]],w,c);
  poly(ctx,[[x-40,base-30],[x-18,base-46],[x+24,base-46],[x+40,base-30]],w,c,true);
  for(var g=0;g<5;g++) line(ctx,x-26+g*13,base-30,x-26+g*13,base-6,1.8,c);
  line(ctx,x-34,base-18,x+34,base-18,1.6,c);
  poly(ctx,[[x-7,base],[x-7,base-20],[x+7,base-20],[x+7,base]],2.2,c,true);
  disc(ctx,x+24,base-38,5,c); textC(ctx,'i',x+24,base-34,'bold 9px sans-serif','#000000');
  for(var t2=0;t2<6;t2++) line(ctx,x-30+t2*12,base-44,x-26+t2*12,base-50,1.6,c);
  line(ctx,x-16,base+8,x+16,base+8,2,c); line(ctx,x-24,base+15,x+24,base+15,1.7,c); }
 else if(i===3){ poly(ctx,[[x-36,base-40],[x-14,base-40],[x-14,base-28],[x+6,base-28],[x+6,base-15],[x+26,base-15],[x+26,base-2],[x+38,base-2]],w,c);
  for(var f=0;f<5;f++){ var fx=x-30+f*16,fy=base-46+f*10;
   line(ctx,fx,fy,fx,fy-15,2.2,c); }
  line(ctx,x-30,base-58,x+34,base-18,1.8,c);
  iclWalker(ctx,x-4,base-38,0.95,c);
  poly(ctx,[[x+24,base-34],[x+36,base-26],[x+22,base-24]],2.2,c,true);
  for(var gr=0;gr<5;gr++) line(ctx,x-32+gr*15,base+8,x-28+gr*15,base,1.6,c);
  wave(ctx,base+16,x-28,x+34,c,1.6,2.2); }
 else if(i===4){ poly(ctx,[[x-34,base-30],[x+34,base-30],[x+28,base-20],[x-28,base-20]],w,c,true);
  line(ctx,x-24,base-20,x-18,base+8,2.4,c); line(ctx,x+24,base-20,x+18,base+8,2.4,c);
  line(ctx,x-21,base-6,x+21,base-6,1.8,c);
  line(ctx,x-34,base-44,x+34,base-44,2,c);
  for(var q=-3;q<=3;q++) line(ctx,x+q*11,base-44,x+q*11,base-30,2,c);
  ring(ctx,x-16,base-58,12,2.4,c);
  poly(ctx,[[x-16,base-69],[x-12,base-56],[x-16,base-59],[x-20,base-56]],2,c,true);
  textC(ctx,'N',x-16,base-50,'bold 9px sans-serif',c);
  iclWalker(ctx,x+16,base-42,0.9,c);
  wave(ctx,base+16,x-30,x+30,c,1.7,2.2); }
 else { line(ctx,x,base+6,x,base-56,w,c);
  poly(ctx,[[x-4,base-56],[x+32,base-56],[x+38,base-49],[x+32,base-42],[x-4,base-42]],w,c,true);
  poly(ctx,[[x+4,base-38],[x-30,base-38],[x-36,base-31],[x-30,base-24],[x+4,base-24]],2.2,c,true);
  line(ctx,x+2,base-49,x+26,base-49,2.2,c);
  line(ctx,x-24,base-31,x-4,base-31,2,c);
  disc(ctx,x,base-62,4.4,c);
  line(ctx,x-26,base+6,x-26,base-18,2.4,c); line(ctx,x+26,base+6,x+26,base-18,2.4,c);
  line(ctx,x-26,base-12,x+26,base-12,1.8,c);
  for(var b=0;b<3;b++){ ctx.beginPath();
   ctx.ellipse(x-14+b*14,base+13+(b%2)*5,5,2.6,b%2?0.5:-0.5,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke(); } }
 ctx.restore(); }
function iclBack(ctx){ var i;
 ring(ctx,404,34,13,2,C_DIM); disc(ctx,404,34,4,C_DIM);
 for(i=0;i<4;i++){ var gx=300+i*38,gy=30+((i*23)%26);
  arc(ctx,gx-7,gy,7,Math.PI*1.15,Math.PI*1.85,1.8,C_MD);
  arc(ctx,gx+7,gy,7,Math.PI*1.15,Math.PI*1.85,1.8,C_MD); }
 wave(ctx,96,318,444,C_DIM,1.7,2.6); wave(ctx,116,344,444,C_FAINT,1.5,2.2);
 wave(ctx,138,392,444,C_DIM,1.6,2.4);
 fillPoly(ctx,[[0,84],[96,72],[196,86],[292,112],[376,146],[452,172],[452,202],[0,202]],C_FILL);
 poly(ctx,[[0,84],[96,72],[196,86],[292,112],[376,146],[452,172]],2.4,C_MD);
 var offs=[16,34,54,76];
 for(i=0;i<4;i++){ var o=offs[i];
  poly(ctx,[[0,84+o],[96,72+o],[196,86+o],[292,112+o],[376,146+o],[452,172+o]],1.6,i%2?C_FAINT:C_DIM); }
 for(i=0;i<9;i++){ var cx=26+i*50,cy=80+((i*37)%70);
  line(ctx,cx,cy,cx-8,cy+34,1.4,C_FAINT); line(ctx,cx-8,cy+34,cx+4,cy+58,1.2,C_FAINT); }
 poly(ctx,[[6,76],[96,64],[196,78],[292,104],[376,138],[446,164]],2,C_HI);
 for(i=0;i<11;i++){ var px=18+i*42,py=72+((i*i*3)%66);
  line(ctx,px,py,px+3,py-8,1.5,C_MD); line(ctx,px+5,py,px+9,py-7,1.5,C_MD); }
 poly(ctx,[[88,64],[90,34],[112,34],[114,64]],2.2,C_MD,true);
 for(i=-1;i<=1;i++) line(ctx,101+i*7,34,101+i*7,27,2.6,C_MD);
 line(ctx,101,27,101,16,1.8,C_MD);
 poly(ctx,[[101,16],[113,20],[101,24]],1.6,C_MD,true);
 iclWalker(ctx,168,66,0.8,C_MD); iclWalker(ctx,252,88,0.8,C_DIM);
 iclWalker(ctx,338,120,0.8,C_DIM);
 line(ctx,6,202,446,202,2,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||ICLN[hot]);
 if(kind==='guide'){ iclBack(ctx);
  ring(ctx,112,132,74,2.4,C_HI); ring(ctx,112,132,66,1.4,C_DIM);
  iclScene(ctx,hot,112,164,1.6,C_HI,true);
  beam(ctx,182,112,352,104);
  person(ctx,380,176,1.2,C_HI);
  disc(ctx,380,122,6,C_HI); arc(ctx,380,134,17,Math.PI*1.15,Math.PI*1.85,2.4,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(236,12,210,80);
  var ey=iclWrap(ctx,big,341,40,18,C_HI,true,200);
  iclWrap(ctx,String(page.data.detail||''),341,ey+24,11,C_MD,false,200);
  textC(ctx,ICLN[hot],112,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ iclBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,ICLX[i],150,37,2.2,C_HI); disc(ctx,ICLX[i]+27,118,5,C_HI);
     line(ctx,ICLX[i]+24,118,ICLX[i]+27,121,2,'#000000');
     line(ctx,ICLX[i]+27,121,ICLX[i]+31,114,2,'#000000'); }
   iclScene(ctx,i,ICLX[i],184,0.92,lit?C_HI:C_DIM,lit);
   textC(ctx,ICLN[i],ICLX[i],218,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(96,8,260,42);
  textC(ctx,String(page.data.big||('Met '+n+' of 6')),226,34,'bold 18px sans-serif',C_HI); }
 else { iclBack(ctx);
  beam(ctx,226,48,ICLX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,ICLX[i],150,38,2.6,C_HI); ring(ctx,ICLX[i],150,32,1.3,C_MD);
     disc(ctx,ICLX[i],104,4,C_HI); }
   iclScene(ctx,i,ICLX[i],184,on?1.02:0.9,on?C_HI:C_MD,on);
   textC(ctx,ICLN[i],ICLX[i],218,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  var bw=Math.min(420,textW(big,19)+36);
  ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,8,bw,40);
  iclWrap(ctx,big,226,34,19,C_HI,true,400); }
 labels(ctx,page,list); errStamp(ctx,page); }
