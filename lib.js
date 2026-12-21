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

var PHMN=['Rizal','Intramuros','Cathedral','Quiapo','Binondo','Baywalk'];
var PHMX=[42,116,190,264,338,412];
function phmWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; if(s.indexOf(' ')>=0){ var ws=s.split(' ');
  for(i=0;i<ws.length;i++){ var t=cur?cur+' '+ws[i]:ws[i];
   if(textW(t,size)>maxW&&cur){lines.push(cur);cur=ws[i];}else cur=t; } }
 else { for(i=0;i<s.length;i++){ var ch=s.charAt(i);
   if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; } }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function phmPalm(ctx,x,y,s,c){ line(ctx,x,y,x+5*s,y-30*s,2.6*s,c);
 for(var k=0;k<5;k++){ var a=Math.PI*(0.08+k*0.21);
  arc(ctx,x+5*s+Math.cos(a)*13*s,y-30*s-Math.sin(a)*6*s,13*s,Math.PI*1.05,Math.PI*1.75,2*s,c); }
 disc(ctx,x+3*s,y-27*s,2.2*s,c); disc(ctx,x+8*s,y-26*s,2.2*s,c); }
function phmScene(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ poly(ctx,[[x-5,base-8],[x-2,base-58],[x+2,base-58],[x+5,base-8]],w,c,true);
  poly(ctx,[[x-3,base-58],[x,base-70],[x+3,base-58]],2.2,c,true);
  disc(ctx,x,base-63,2,c); line(ctx,x,base-52,x,base-16,1.6,c);
  poly(ctx,[[x-16,base],[x-16,base-10],[x+16,base-10],[x+16,base]],w,c,true);
  poly(ctx,[[x-11,base-10],[x-11,base-17],[x+11,base-17],[x+11,base-10]],2.2,c,true);
  arc(ctx,x,base-2,4.5,Math.PI,0,2,c);
  for(k=-1;k<=1;k+=2){ line(ctx,x+k*26,base,x+k*26,base-34,2.4,c);
   disc(ctx,x+k*26,base-39,4.6,c); ring(ctx,x+k*26,base-39,8,1.6,c); }
  line(ctx,x-34,base+5,x+34,base+5,2,c); }
 else if(i===1){ poly(ctx,[[x-36,base],[x-36,base-38],[x+36,base-38],[x+36,base]],w,c,true);
  for(k=0;k<6;k++) line(ctx,x-30+k*12,base-38,x-30+k*12,base-46,4,c);
  line(ctx,x-38,base-38,x+38,base-38,w,c);
  arc(ctx,x,base-16,13,Math.PI,0,w,c);
  line(ctx,x-13,base-16,x-13,base,2.4,c); line(ctx,x+13,base-16,x+13,base,2.4,c);
  line(ctx,x,base-29,x,base,1.8,c);
  for(k=0;k<4;k++) line(ctx,x-11,base-8-k*6,x+11,base-8-k*6,1.5,c);
  ring(ctx,x-24,base-24,5,2,c); ring(ctx,x+24,base-24,5,2,c);
  disc(ctx,x-24,base-24,1.8,c); disc(ctx,x+24,base-24,1.8,c);
  line(ctx,x,base-46,x,base-62,2.2,c);
  poly(ctx,[[x,base-62],[x+16,base-57],[x,base-52]],2,c,true);
  for(k=0;k<5;k++) line(ctx,x-32+k*16,base-4,x-26+k*16,base-12,1.3,c); }
 else if(i===2){ for(k=-1;k<=1;k+=2){ var tx=x+k*20;
   poly(ctx,[[tx-9,base],[tx-9,base-46],[tx+9,base-46],[tx+9,base]],w,c,true);
   poly(ctx,[[tx-11,base-46],[tx,base-64],[tx+11,base-46]],w,c,true);
   line(ctx,tx,base-64,tx,base-72,2.2,c); line(ctx,tx-4,base-68,tx+4,base-68,2,c);
   arc(ctx,tx,base-32,4.6,Math.PI,0,2,c);
   line(ctx,tx-4.6,base-32,tx-4.6,base-22,2,c); line(ctx,tx+4.6,base-32,tx+4.6,base-22,2,c);
   ring(ctx,tx,base-14,3.4,1.8,c); }
  poly(ctx,[[x-12,base],[x-12,base-34],[x+12,base-34],[x+12,base]],w,c,true);
  poly(ctx,[[x-15,base-34],[x,base-48],[x+15,base-34]],w,c,true);
  ring(ctx,x,base-27,5.4,2.2,c); disc(ctx,x,base-27,2,c);
  arc(ctx,x,base-12,6,Math.PI,0,2.4,c);
  line(ctx,x-6,base-12,x-6,base,2.2,c); line(ctx,x+6,base-12,x+6,base,2.2,c);
  line(ctx,x-34,base+5,x+34,base+5,2,c); }
 else if(i===3){ arc(ctx,x,base-30,22,Math.PI,0,w,c);
  arc(ctx,x,base-30,15,Math.PI,0,1.8,c);
  line(ctx,x-22,base-30,x+22,base-30,w,c);
  line(ctx,x,base-52,x,base-62,2.4,c); disc(ctx,x,base-65,3.4,c);
  line(ctx,x-4,base-58,x+4,base-58,2,c);
  for(k=-2;k<=2;k++) line(ctx,x+k*9,base-30,x+k*6,base-46+Math.abs(k)*3,1.5,c);
  poly(ctx,[[x-26,base],[x-26,base-30],[x+26,base-30],[x+26,base]],w,c);
  for(k=-1;k<=1;k++){ arc(ctx,x+k*15,base-16,5,Math.PI,0,2,c);
   line(ctx,x+k*15-5,base-16,x+k*15-5,base-5,2,c);
   line(ctx,x+k*15+5,base-16,x+k*15+5,base-5,2,c); }
  arc(ctx,x,base-8,6,Math.PI,0,2.4,c);
  line(ctx,x-6,base-8,x-6,base,2.2,c); line(ctx,x+6,base-8,x+6,base,2.2,c);
  for(k=0;k<4;k++){ var ux=x-27+k*18;
   arc(ctx,ux,base+2,8,Math.PI,0,2,c); line(ctx,ux,base+2,ux,base+9,2,c); } }
 else if(i===4){ line(ctx,x-26,base,x-26,base-44,w,c);
  line(ctx,x+26,base,x+26,base-44,w,c);
  poly(ctx,[[x-34,base-44],[x+34,base-44],[x+30,base-56],[x-30,base-56]],w,c,true);
  poly(ctx,[[x-38,base-56],[x-14,base-68],[x+14,base-68],[x+38,base-56]],w,c,true);
  poly(ctx,[[x-14,base-68],[x,base-78],[x+14,base-68]],2.2,c,true);
  disc(ctx,x,base-72,2.6,c);
  for(k=0;k<5;k++) line(ctx,x-28+k*14,base-56,x-24+k*14,base-64,1.6,c);
  ring(ctx,x,base-50,4.6,2,c); disc(ctx,x,base-50,1.8,c);
  arc(ctx,x,base-44,19,Math.PI,0,2.2,c);
  for(k=-1;k<=1;k+=2){ ctx.beginPath(); ctx.ellipse(x+k*26,base-24,6,9,0,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
   line(ctx,x+k*26,base-33,x+k*26,base-15,1.5,c); disc(ctx,x+k*26,base-38,2,c); }
  line(ctx,x-34,base+5,x+34,base+5,2,c); }
 else { ring(ctx,x-8,base-44,15,w,c); ring(ctx,x-8,base-44,9,1.6,c);
  disc(ctx,x-8,base-44,3.4,c);
  for(k=0;k<8;k++){ var a=k*Math.PI/4;
   line(ctx,x-8+Math.cos(a)*18,base-44+Math.sin(a)*18,x-8+Math.cos(a)*24,base-44+Math.sin(a)*24,2,c); }
  phmPalm(ctx,x+22,base+2,1,c); phmPalm(ctx,x-30,base+4,0.72,c);
  line(ctx,x-18,base-12,x+14,base-12,2.6,c);
  line(ctx,x-18,base-5,x+14,base-5,2.6,c);
  line(ctx,x-14,base-5,x-14,base+4,2.2,c); line(ctx,x+10,base-5,x+10,base+4,2.2,c);
  line(ctx,x-18,base-20,x+14,base-20,2,c);
  wave(ctx,base+12,x-34,x+34,c,1.8,2.4); wave(ctx,base+20,x-26,x+26,c,1.5,2); }
 ctx.restore(); }
function phmBack(ctx){ var i,k;
 ring(ctx,58,40,17,2.2,C_DIM); ring(ctx,58,40,11,1.5,C_FAINT);
 for(i=0;i<8;i++){ var a=i*Math.PI/4;
  line(ctx,58+Math.cos(a)*20,40+Math.sin(a)*20,58+Math.cos(a)*26,40+Math.sin(a)*26,1.8,C_DIM); }
 for(i=0;i<7;i++){ var bx=96+i*50,bh=26+((i*29)%34);
  poly(ctx,[[bx,104],[bx,104-bh],[bx+34,104-bh],[bx+34,104]],1.7,C_FAINT,true);
  for(k=0;k<3;k++) disc(ctx,bx+8+(k*9),96-bh+((k*7+i*3)%16),1.5,C_DIM); }
 line(ctx,6,104,446,104,2,C_DIM);
 for(i=0;i<6;i++){ var lx=30+i*80;
  line(ctx,lx,196,lx,158,2.4,C_DIM);
  arc(ctx,lx,158,10,Math.PI,0,2,C_DIM); disc(ctx,lx,152,3.6,C_MD);
  ring(ctx,lx,152,7,1.3,C_FAINT); }
 line(ctx,6,196,446,196,2.4,C_MD); line(ctx,6,204,446,204,1.6,C_DIM);
 for(i=0;i<10;i++) line(ctx,24+i*44,196,24+i*44,204,1.4,C_FAINT);
 wave(ctx,214,10,442,C_DIM,1.7,2.6); wave(ctx,223,40,420,C_FAINT,1.5,2.2); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||PHMN[hot]);
 if(kind==='guide'){ phmBack(ctx);
  ring(ctx,112,138,72,2.4,C_HI); ring(ctx,112,138,64,1.4,C_DIM);
  phmScene(ctx,hot,112,172,1.5,C_HI,true);
  beam(ctx,182,118,352,108);
  person(ctx,380,182,1.2,C_HI);
  disc(ctx,380,128,6,C_HI); arc(ctx,380,140,17,Math.PI*1.15,Math.PI*1.85,2.4,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(236,10,210,82);
  var ey=phmWrap(ctx,big,341,38,18,C_HI,true,200);
  phmWrap(ctx,String(page.data.detail||''),341,ey+24,11,C_MD,false,200);
  textC(ctx,PHMN[hot],112,220,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ phmBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,PHMX[i],152,37,2.2,C_HI); disc(ctx,PHMX[i]+27,120,5,C_HI);
    line(ctx,PHMX[i]+24,120,PHMX[i]+27,123,2,'#000000');
    line(ctx,PHMX[i]+27,123,PHMX[i]+31,116,2,'#000000'); }
   phmScene(ctx,i,PHMX[i],186,0.9,lit?C_HI:C_DIM,lit);
   ctx.fillStyle='#000000'; ctx.fillRect(PHMX[i]-32,202,64,16);
   textC(ctx,PHMN[i],PHMX[i],215,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(96,6,260,42);
  textC(ctx,String(page.data.big||('Met '+n+' of 6')),226,33,'bold 18px sans-serif',C_HI); }
 else { phmBack(ctx);
  beam(ctx,226,52,PHMX[hot],114);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,PHMX[i],152,38,2.6,C_HI); ring(ctx,PHMX[i],152,32,1.3,C_MD);
    disc(ctx,PHMX[i],106,4,C_HI); }
   phmScene(ctx,i,PHMX[i],186,on?1.0:0.88,on?C_HI:C_MD,on);
   ctx.fillStyle='#000000'; ctx.fillRect(PHMX[i]-32,202,64,16);
   textC(ctx,PHMN[i],PHMX[i],215,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  var bw=Math.min(420,textW(big,19)+36);
  ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,6,bw,40);
  phmWrap(ctx,big,226,32,19,C_HI,true,400); }
 labels(ctx,page,list); errStamp(ctx,page); }
