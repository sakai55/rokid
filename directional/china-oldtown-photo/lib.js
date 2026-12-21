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

var OTN=['四方街','木府','大研花巷','黑龙潭','狮子山','束河古镇'];
var OTX=[42,116,190,264,338,412];
function otScene(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ line(ctx,x-30,base,x-30,base-44,w,c); line(ctx,x+30,base,x+30,base-44,w,c);
  poly(ctx,[[x-38,base-44],[x,base-60],[x+38,base-44]],w,c);
  line(ctx,x-34,base-38,x+34,base-38,2,c);
  poly(ctx,[[x-16,base-38],[x+16,base-38],[x+16,base-24],[x-16,base-24]],2,c,true);
  textC(ctx,'四方街',x,base-27,'bold 10px sans-serif',c);
  arc(ctx,x,base,17,Math.PI,0,2.2,c);
  line(ctx,x-24,base-10,x-24,base,2,c); line(ctx,x+24,base-10,x+24,base,2,c);
  disc(ctx,x-30,base-50,3.6,c); disc(ctx,x+30,base-50,3.6,c); }
 else if(i===1){ poly(ctx,[[x-32,base],[x-32,base-34],[x+32,base-34],[x+32,base]],w,c);
  poly(ctx,[[x-38,base-34],[x,base-52],[x+38,base-34]],w,c);
  poly(ctx,[[x-24,base-44],[x,base-60],[x+24,base-44]],2.2,c);
  arc(ctx,x,base,13,Math.PI,0,2.6,c);
  line(ctx,x-13,base-13,x-13,base,2.4,c); line(ctx,x+13,base-13,x+13,base,2.4,c); disc(ctx,x-21,base-22,4.4,c); disc(ctx,x+21,base-22,4.4,c);
  line(ctx,x-21,base-18,x-21,base-10,1.8,c); line(ctx,x+21,base-18,x+21,base-10,1.8,c);
  poly(ctx,[[x-10,base-40],[x+10,base-40],[x+10,base-31],[x-10,base-31]],1.8,c,true); }
 else if(i===2){ for(var h=-1;h<=1;h+=2){ var hx=x+h*24;
    poly(ctx,[[hx-13,base],[hx-13,base-38],[hx+13,base-38],[hx+13,base]],w,c);
    poly(ctx,[[hx-17,base-38],[hx,base-50],[hx+17,base-38]],w,c);
    line(ctx,hx,base-28,hx,base-8,1.8,c); disc(ctx,hx,base-18,3,c); }
  arc(ctx,x,base-52,30,Math.PI*1.08,Math.PI*1.92,2,c);
  for(var l=-2;l<=2;l++){ var lx=x+l*13,ly=base-58+Math.abs(l)*4;
   line(ctx,lx,ly-6,lx,ly,1.6,c);
   ctx.beginPath(); ctx.ellipse(lx,ly+7,6,8,0,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); disc(ctx,lx,ly+7,1.8,c); }
  for(var f=0;f<7;f++) disc(ctx,x-18+f*6,base-4-((f*7)%9),2.2,c); }
 else if(i===3){ for(var t=0;t<3;t++){ var tw=42-t*10,ty=base-8-t*17;
    poly(ctx,[[x-tw/2,ty],[x+tw/2,ty],[x+tw/2,ty-11],[x-tw/2,ty-11]],w,c);
    poly(ctx,[[x-tw/2-8,ty-11],[x,ty-21],[x+tw/2+8,ty-11]],w,c); }
  line(ctx,x,base-66,x,base-76,2,c); disc(ctx,x,base-79,3,c);
  wave(ctx,base+8,x-34,x+34,c,2,2.6); wave(ctx,base+16,x-26,x+26,c,1.6,2.2);
  line(ctx,x-30,base+2,x-28,base-24,2.4,c); ring(ctx,x-28,base-33,11,2,c); line(ctx,x+31,base+2,x+29,base-18,2.4,c); ring(ctx,x+29,base-26,9,2,c); }
 else if(i===4){ fillPoly(ctx,[[x-38,base],[x-16,base-34],[x+4,base-46],[x+24,base-30],[x+38,base]],C_FILL);
  poly(ctx,[[x-38,base],[x-16,base-34],[x+4,base-46],[x+24,base-30],[x+38,base]],w,c);
  poly(ctx,[[x-15,base-46],[x-15,base-66],[x+15,base-66],[x+15,base-46]],w,c);
  poly(ctx,[[x-21,base-66],[x,base-80],[x+21,base-66]],w,c);
  line(ctx,x,base-80,x,base-88,2,c); disc(ctx,x,base-91,2.8,c); line(ctx,x-8,base-56,x+8,base-56,2,c); disc(ctx,x,base-51,2.6,c);
  for(var st=0;st<5;st++) line(ctx,x-30+st*7,base-6-st*7,x-18+st*7,base-6-st*7,2,c);
  ring(ctx,x+28,base-44,9,2,c); line(ctx,x+28,base-35,x+27,base-20,2.2,c); }
 else { arc(ctx,x,base+14,38,Math.PI*1.06,Math.PI*1.94,w,c);
  line(ctx,x-37,base+2,x+37,base+2,w,c);
  arc(ctx,x,base+14,27,Math.PI*1.14,Math.PI*1.86,2,c);
  for(var b=-3;b<=3;b++) line(ctx,x+b*11,base+2,x+b*11,base-8+Math.abs(b)*2,1.8,c);
  poly(ctx,[[x-34,base-8],[x-34,base-30],[x-14,base-30],[x-14,base-8]],2,c);
  poly(ctx,[[x-38,base-30],[x-24,base-41],[x-10,base-30]],2,c);
  poly(ctx,[[x+16,base-8],[x+16,base-26],[x+34,base-26],[x+34,base-8]],2,c);
  poly(ctx,[[x+12,base-26],[x+25,base-36],[x+38,base-26]],2,c);
  wave(ctx,base+20,x-34,x+34,c,1.8,2.4); }
 ctx.restore(); }
function otBack(ctx){ var i,a;
 fillPoly(ctx,[[0,104],[58,34],[104,72],[154,18],[206,66],[258,26],[312,74],[366,38],[452,96],[452,112],[0,112]],C_FILL);
 poly(ctx,[[0,104],[58,34],[104,72],[154,18],[206,66],[258,26],[312,74],[366,38],[452,96]],2,C_DIM);
 poly(ctx,[[138,38],[154,18],[172,40],[160,34],[150,44]],1.8,C_HI,true);
 poly(ctx,[[244,42],[258,26],[274,46],[262,38],[252,50]],1.8,C_HI,true);
 poly(ctx,[[46,48],[58,34],[72,52],[60,44],[52,56]],1.6,C_MD,true);
 for(i=0;i<7;i++){ var hx=96+i*50,hh=26+((i*17)%14);
  poly(ctx,[[hx,126],[hx,126-hh],[hx+38,126-hh],[hx+38,126]],1.7,C_DIM);
  poly(ctx,[[hx-5,126-hh],[hx+19,126-hh-12],[hx+43,126-hh]],2,C_DIM);
  for(var tl=0;tl<4;tl++) line(ctx,hx+6+tl*9,126-hh+3,hx+3+tl*9,122,1.1,C_FAINT);
  disc(ctx,hx+19,126-hh+11,2.4,C_FAINT); }
 ring(ctx,52,142,40,3,C_MD); ring(ctx,52,142,31,1.8,C_DIM);
 for(a=0;a<8;a++){ var an=a*Math.PI/4;
  line(ctx,52,142,52+Math.cos(an)*40,142+Math.sin(an)*40,2.2,C_MD);
  disc(ctx,52+Math.cos(an)*35,142+Math.sin(an)*35,3,C_DIM); }
 disc(ctx,52,142,6,C_HI);
 line(ctx,52,142,24,196,3,C_DIM); line(ctx,52,142,84,196,3,C_DIM); wave(ctx,198,8,444,C_DIM,2,3); wave(ctx,208,30,422,C_FAINT,1.6,2.4);
 arc(ctx,300,214,120,Math.PI*1.15,Math.PI*1.85,2,C_DIM);
 for(i=0;i<5;i++){ var wx=356+i*22;
  line(ctx,wx,150,wx+3,118,2.2,C_DIM);
  for(var dr=0;dr<4;dr++) arc(ctx,wx+3,122+dr*8,10,Math.PI*0.1,Math.PI*0.9,1.4,C_FAINT); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i;
 if(kind==='photo'){ otBack(ctx);
  var bx1=34,by1=44,bx2=214,by2=202,cl=26;
  line(ctx,bx1,by1+cl,bx1,by1,3.4,C_HI); line(ctx,bx1,by1,bx1+cl,by1,3.4,C_HI);
  line(ctx,bx2-cl,by1,bx2,by1,3.4,C_HI); line(ctx,bx2,by1,bx2,by1+cl,3.4,C_HI);
  line(ctx,bx1,by2-cl,bx1,by2,3.4,C_HI); line(ctx,bx1,by2,bx1+cl,by2,3.4,C_HI); line(ctx,bx2-cl,by2,bx2,by2,3.4,C_HI); line(ctx,bx2,by2,bx2,by2-cl,3.4,C_HI);
  disc(ctx,124,118,4,C_HI); ring(ctx,124,118,13,1.6,C_MD);
  otScene(ctx,hot,124,178,1.55,C_HI,true);
  ctx.fillStyle='#000000'; ctx.fillRect(238,34,204,92);
  textC(ctx,String(page.data.big||OTN[hot]),340,66,'bold 20px sans-serif',C_HI);
  textC(ctx,String(page.data.detail||''),340,92,'11px sans-serif',C_MD);
  textC(ctx,OTN[hot],124,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ otBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,OTX[i],152,37,2.2,C_HI); disc(ctx,OTX[i]+27,118,5.5,C_HI);
    line(ctx,OTX[i]+24,118,OTX[i]+27,121,2,'#000000');
    line(ctx,OTX[i]+27,121,OTX[i]+31,114,2,'#000000'); }
   otScene(ctx,i,OTX[i],186,0.9,lit?C_HI:C_DIM,lit);
   textC(ctx,OTN[i],OTX[i],218,lit?'bold 12px sans-serif':'12px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(116,4,220,38);
  textC(ctx,String(page.data.big||('已拍 '+n+' 处')),226,30,'bold 18px sans-serif',C_HI); }
 else { otBack(ctx);
  beam(ctx,226,46,OTX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,OTX[i],152,38,2.6,C_HI); ring(ctx,OTX[i],152,32,1.3,C_MD);
    disc(ctx,OTX[i],106,4,C_HI); }
   otScene(ctx,i,OTX[i],186,on?1.0:0.88,on?C_HI:C_MD,on);
   textC(ctx,OTN[i],OTX[i],218,on?'bold 12px sans-serif':'12px sans-serif',on?C_HI:C_DIM); }
  var big=String(page.data.big||OTN[hot]);
  ctx.fillStyle='#000000'; ctx.fillRect(106,4,240,38);
  textC(ctx,big,226,30,'bold 19px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
