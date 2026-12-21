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

var UTWN=['Turkey','Ham','Chicken','Sweet Potato','Green Bean','Pumpkin Pie'];
var UTWX=[42,116,190,264,338,412];
function utwWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; if(s.indexOf(' ')>=0){ var ws=s.split(' ');
  for(i=0;i<ws.length;i++){ var t=cur?cur+' '+ws[i]:ws[i];
   if(textW(t,size)>maxW&&cur){lines.push(cur);cur=ws[i];}else cur=t; } }
 else { for(i=0;i<s.length;i++){ var ch=s.charAt(i);
   if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; } }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function utwPlatter(ctx,x,y,c,hot){ ctx.beginPath(); ctx.ellipse(x,y,34,8,0,0,Math.PI*2);
 ctx.strokeStyle=c; ctx.lineWidth=hot?2.8:2.1; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(x,y+1,25,5,0,0,Math.PI*2);
 ctx.strokeStyle=hot?C_MD:C_DIM; ctx.lineWidth=1.5; ctx.stroke();
 for(var k=0;k<7;k++) disc(ctx,x-27+k*9,y+((k%2)?2:-1),1.6,hot?C_MD:C_DIM); }
function utwDish(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 if(i===0||i===2){ var sc=i===0?1:0.78;
  ctx.beginPath(); ctx.ellipse(x,y-16*sc,27*sc,19*sc,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  arc(ctx,x,y-18*sc,19*sc,Math.PI*1.12,Math.PI*1.72,2,c);
  arc(ctx,x-6,y-14*sc,13*sc,Math.PI*1.2,Math.PI*1.8,1.7,c);
  for(k=-1;k<=1;k+=2){ line(ctx,x+k*22*sc,y-6,x+k*33*sc,y+3,3,c);
   disc(ctx,x+k*36*sc,y+4,4.6,c); disc(ctx,x+k*36*sc,y+4,1.8,'#000000');
   arc(ctx,x+k*17*sc,y-12*sc,10*sc,Math.PI*1.1,Math.PI*1.9,2,c); }
  if(i===0){ for(k=0;k<5;k++){ var lx=x-16+k*8;
    line(ctx,lx,y+2,lx+3,y-7,1.7,c); disc(ctx,lx+4,y-9,2.4,c); } }
  else { line(ctx,x-4,y-34,x+6,y-44,2.6,c);
   poly(ctx,[[x+6,y-44],[x+15,y-42],[x+8,y-36]],2.2,c,true);
   disc(ctx,x+8,y-41,1.8,c); }
  utwPlatter(ctx,x,y+9,c,hot); }
 else if(i===1){ ctx.beginPath(); ctx.ellipse(x-4,y-12,27,17,-0.18,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x+19,y-16,10,13,0.3,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x+19,y-16,5,8,0.3,0,Math.PI*2);
  ctx.strokeStyle=hot?C_MD:C_DIM; ctx.lineWidth=1.7; ctx.stroke();
  disc(ctx,x+19,y-16,2.2,c);
  for(k=0;k<3;k++) line(ctx,x-24+k*13,y-24+k*3,x-14+k*13,y-4+k*2,1.7,c);
  for(k=0;k<6;k++) disc(ctx,x-22+k*9,y-18+((k*7)%13),2.6,c);
  line(ctx,x-29,y-8,x-38,y-2,3.4,c); disc(ctx,x-40,y-1,4.4,c);
  utwPlatter(ctx,x,y+9,c,hot); }
 else if(i===3||i===4){ poly(ctx,[[x-30,y-16],[x+30,y-16],[x+25,y+8],[x-25,y+8]],w,c,true);
  ctx.beginPath(); ctx.ellipse(x,y-16,30,7.5,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  line(ctx,x-36,y-14,x-29,y-12,3,c); line(ctx,x+29,y-12,x+36,y-14,3,c);
  if(i===3){ for(k=0;k<7;k++){ var mx=x-21+k*7,my=y-18-((k*5)%6);
    disc(ctx,mx,my,4.6,c); disc(ctx,mx,my,1.8,'#000000'); }
   for(k=0;k<4;k++) arc(ctx,x-18+k*12,y-22,7,Math.PI*1.15,Math.PI*1.85,1.8,c); }
  else { for(k=0;k<9;k++){ var gx=x-24+k*6,gy=y-19+((k*4)%5);
    line(ctx,gx,gy,gx+9,gy-6,2.6,c); disc(ctx,gx+10,gy-7,1.9,c); }
   for(k=0;k<5;k++) disc(ctx,x-18+k*9,y-23,2.8,c); }
  for(k=0;k<4;k++) line(ctx,x-20+k*13,y+2,x-18+k*13,y-9,1.4,c);
  line(ctx,x-24,y+14,x+24,y+14,2.2,c); }
 else { poly(ctx,[[x-4,y-30],[x+30,y-2],[x-28,y+6]],w,c,true);
  poly(ctx,[[x-4,y-30],[x+30,y-2],[x+22,y+2],[x-10,y-22]],2.2,c,true);
  line(ctx,x-28,y+6,x+22,y+2,2.6,c);
  for(k=0;k<5;k++) disc(ctx,x-22+k*11,y+5-k,2.2,c);
  disc(ctx,x+2,y-16,8,c); disc(ctx,x+2,y-16,3.6,'#000000');
  arc(ctx,x+2,y-16,12,Math.PI*1.1,Math.PI*1.9,1.8,c);
  line(ctx,x-24,y-2,x-2,y-22,1.6,c);
  ctx.beginPath(); ctx.ellipse(x,y+11,33,7,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
 steam(ctx,x-13,y-40,19,hot?C_HI:C_DIM,1.9);
 steam(ctx,x+11,y-42,22,hot?C_HI:C_DIM,1.9);
 ctx.restore(); }
function utwBack(ctx){ var i,k;
 poly(ctx,[[116,108],[116,30],[336,30],[336,108]],2,C_FAINT,true);
 arc(ctx,226,108,110,Math.PI,0,2,C_FAINT);
 for(i=0;i<3;i++){ var ry=52+i*24;
  line(ctx,132,ry,320,ry,1.8,C_DIM);
  for(k=0;k<10;k++) line(ctx,140+k*19,ry-4,140+k*19,ry+4,1.3,C_FAINT); }
 for(i=0;i<5;i++){ ring(ctx,150+i*38,22,6,1.8,C_DIM); disc(ctx,150+i*38,22,1.8,C_DIM); }
 for(i=0;i<3;i++){ var px=52+i*24;
  poly(ctx,[[px,64],[px+15,64],[px+13,82],[px+2,82]],1.8,C_DIM,true);
  line(ctx,px,58,px+15,58,2,C_DIM); disc(ctx,px+7,54,2.4,C_DIM); }
 for(i=0;i<3;i++){ var qx=368+i*24;
  poly(ctx,[[qx,64],[qx+15,64],[qx+13,82],[qx+2,82]],1.8,C_DIM,true);
  line(ctx,qx,58,qx+15,58,2,C_DIM); disc(ctx,qx+7,54,2.4,C_DIM); }
 line(ctx,8,196,444,196,2.6,C_MD); line(ctx,8,204,444,204,1.6,C_DIM);
 for(i=0;i<7;i++){ var cx=42+i*62;
  ctx.beginPath(); ctx.ellipse(cx,200,25,4,0,0,Math.PI*2);
  ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.5; ctx.stroke(); }
 for(i=0;i<12;i++) line(ctx,20+i*38,210,30+i*38,218,1.4,C_FAINT);
 line(ctx,8,220,444,220,1.6,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||UTWN[hot]);
 if(kind==='watch'){ utwBack(ctx);
  poly(ctx,[[28,188],[28,44],[300,44],[300,188]],2.6,C_MD,true);
  arc(ctx,164,44,136,Math.PI,0,2.6,C_MD);
  for(i=0;i<3;i++){ var ry2=86+i*38;
   line(ctx,44,ry2,284,ry2,2.2,C_DIM);
   for(var k2=0;k2<12;k2++) line(ctx,52+k2*20,ry2-5,52+k2*20,ry2+5,1.4,C_FAINT);
   utwDish(ctx,(hot+i)%6,96,ry2-16,0.72,i===1?C_HI:C_MD,i===1);
   utwDish(ctx,(hot+i+3)%6,228,ry2-16,0.72,C_MD,false); }
  for(i=0;i<4;i++){ var fx=72+i*62;
   poly(ctx,[[fx,222],[fx+8,206],[fx+16,222]],2,C_MD,true); }
  arc(ctx,378,96,52,Math.PI*0.75,Math.PI*2.25,3,C_DIM);
  arc(ctx,378,96,52,Math.PI*0.75,Math.PI*1.65,4.4,C_HI);
  for(i=0;i<9;i++){ var a=Math.PI*0.75+i*Math.PI*1.5/8;
   line(ctx,378+Math.cos(a)*44,96+Math.sin(a)*44,378+Math.cos(a)*52,96+Math.sin(a)*52,2,C_MD); }
  line(ctx,378,96,378+Math.cos(Math.PI*1.65)*40,96+Math.sin(Math.PI*1.65)*40,3,C_HI);
  disc(ctx,378,96,5,C_HI);
  utwDish(ctx,hot,378,178,1.05,C_HI,true);
  ctx.fillStyle='#000000'; ctx.fillRect(306,6,140,52);
  var ey=utwWrap(ctx,big,376,28,17,C_HI,true,134);
  utwWrap(ctx,String(page.data.detail||''),376,ey+20,11,C_MD,false,134);
  textC(ctx,UTWN[hot],378,220,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ utwBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,UTWX[i],152,37,2.2,C_HI); disc(ctx,UTWX[i]+27,120,5,C_HI);
    line(ctx,UTWX[i]+24,120,UTWX[i]+27,123,2,'#000000');
    line(ctx,UTWX[i]+27,123,UTWX[i]+31,116,2,'#000000'); }
   utwDish(ctx,i,UTWX[i],168,0.92,lit?C_HI:C_DIM,lit);
   ctx.fillStyle='#000000'; ctx.fillRect(UTWX[i]-34,202,68,16);
   textC(ctx,UTWN[i],UTWX[i],215,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(96,4,260,42);
  textC(ctx,String(page.data.big||('Done '+n+' of 6')),226,31,'bold 18px sans-serif',C_HI); }
 else { utwBack(ctx);
  beam(ctx,226,50,UTWX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,UTWX[i],152,38,2.6,C_HI); ring(ctx,UTWX[i],152,32,1.3,C_MD);
    arc(ctx,UTWX[i],152,44,Math.PI*0.8,Math.PI*1.7,3.4,C_HI);
    disc(ctx,UTWX[i],106,4,C_HI); }
   utwDish(ctx,i,UTWX[i],168,on?1.02:0.9,on?C_HI:C_MD,on);
   ctx.fillStyle='#000000'; ctx.fillRect(UTWX[i]-34,202,68,16);
   textC(ctx,UTWN[i],UTWX[i],215,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  var bw=Math.min(420,textW(big,19)+36);
  ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,4,bw,40);
  utwWrap(ctx,big,226,30,19,C_HI,true,400); }
 labels(ctx,page,list); errStamp(ctx,page); }
