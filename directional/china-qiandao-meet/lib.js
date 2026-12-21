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

var QDMN=['梅峰岛','渔乐岛','龙山岛','月光岛','中心码头','东南码头'];
var QDMX=[48,124,196,268,340,408];
var QDMY=[96,150,84,148,96,152];
function qdmWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function qdmIsland(ctx,x,y,r,c){ ctx.beginPath();
 for(var k=0;k<=10;k++){ var a=k*Math.PI*2/10;
  var rr2=r*(0.82+0.18*Math.sin(a*3+x));
  var px=x+Math.cos(a)*rr2*1.25,py=y+Math.sin(a)*rr2*0.62;
  if(k===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); }
 ctx.closePath(); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
function qdmScene(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 qdmIsland(ctx,x,y+14,i<4?30:26,hot?C_MD:C_DIM);
 if(i===0){ poly(ctx,[[x-24,y+12],[x-8,y-16],[x+10,y-16],[x+26,y+12]],w,c,true);
  poly(ctx,[[x-14,y-16],[x-14,y-30],[x+14,y-30],[x+14,y-16]],w,c,true);
  poly(ctx,[[x-18,y-30],[x,y-42],[x+18,y-30]],w,c,true);
  line(ctx,x,y-42,x,y-50,2.2,c); disc(ctx,x,y-53,3,c);
  for(k=-1;k<=1;k++) line(ctx,x+k*8,y-30,x+k*8,y-18,1.8,c);
  for(k=0;k<5;k++) disc(ctx,x-18+k*9,y+4-((k*7)%10),2.6,c);
  line(ctx,x-20,y+12,x-6,y-14,1.6,c); line(ctx,x+20,y+12,x+8,y-14,1.6,c); }
 else if(i===1){ line(ctx,x-26,y-34,x+26,y-34,2.6,c);
  line(ctx,x-26,y-34,x-26,y+10,2.4,c); line(ctx,x+26,y-34,x+26,y+10,2.4,c);
  for(k=0;k<5;k++){ line(ctx,x-26+k*13,y-34,x-20+k*11,y+8,1.5,c);
   line(ctx,x-20+k*11,y-34,x-26+k*13,y+8,1.5,c); }
  for(k=0;k<3;k++) line(ctx,x-26,y-22+k*13,x+26,y-22+k*13,1.4,c);
  poly(ctx,[[x-8,y-2],[x+4,y-10],[x+14,y-2],[x+4,y+5]],2.4,c,true);
  poly(ctx,[[x-8,y-2],[x-16,y-9],[x-14,y+3]],2.2,c,true);
  disc(ctx,x+9,y-3,1.8,c);
  for(k=0;k<4;k++) disc(ctx,x-26+k*17,y-37,2.6,c);
  wave(ctx,y+18,x-30,x+30,c,1.8,2.4); }
 else if(i===2){ poly(ctx,[[x-22,y+12],[x-6,y-8],[x+8,y-8],[x+24,y+12]],w,c,true);
  for(k=0;k<3;k++){ var ty=y-8-k*15,tw=15-k*3.4;
   poly(ctx,[[x-tw,ty],[x-tw+3,ty-13],[x+tw-3,ty-13],[x+tw,ty]],w,c,true);
   poly(ctx,[[x-tw-5,ty-13],[x,ty-21],[x+tw+5,ty-13]],2.2,c,true);
   arc(ctx,x,ty-4,3.6,Math.PI,0,1.8,c); }
  line(ctx,x,y-62,x,y-70,2.2,c); disc(ctx,x,y-73,3,c);
  for(k=0;k<4;k++){ var tx=x-24+k*16;
   line(ctx,tx,y+12,tx,y+2,2,c); ring(ctx,tx,y-3,5.4,1.8,c); } }
 else if(i===3){ arc(ctx,x-2,y-26,19,Math.PI*0.42,Math.PI*1.58,w,c);
  arc(ctx,x+8,y-26,15,Math.PI*0.5,Math.PI*1.5,2.2,c);
  line(ctx,x-15,y-40,x+2,y-44,1.8,c); line(ctx,x-15,y-12,x+2,y-8,1.8,c);
  disc(ctx,x+18,y-42,3,C_HI); disc(ctx,x+26,y-28,2.4,c); disc(ctx,x-24,y-46,2.4,c);
  poly(ctx,[[x-18,y+12],[x-18,y-2],[x+18,y-2],[x+18,y+12]],w,c,true);
  poly(ctx,[[x-22,y-2],[x,y-14],[x+22,y-2]],w,c,true);
  arc(ctx,x,y+8,5,Math.PI,0,2.2,c);
  line(ctx,x-5,y+8,x-5,y+12,2,c); line(ctx,x+5,y+8,x+5,y+12,2,c);
  wave(ctx,y+20,x-28,x+28,c,1.8,2.4); }
 else { var big=i===4;
  line(ctx,x-34,y+12,x+34,y+12,3,c);
  for(k=0;k<5;k++) line(ctx,x-30+k*15,y+12,x-30+k*15,y+20,2.2,c);
  line(ctx,x-34,y+2,x+34,y+2,1.8,c);
  for(k=0;k<6;k++) line(ctx,x-30+k*12,y+2,x-30+k*12,y+12,1.5,c);
  poly(ctx,[[x-24,y-2],[x+22,y-2],[x+30,y-12],[x-16,y-12]],w,c,true);
  poly(ctx,[[x-16,y-12],[x-16,y-26],[x+14,y-26],[x+14,y-12]],w,c,true);
  poly(ctx,[[x-20,y-26],[x+18,y-26],[x+12,y-33],[x-14,y-33]],2.2,c,true);
  for(k=0;k<4;k++) poly(ctx,[[x-12+k*8,y-23],[x-7+k*8,y-23],[x-7+k*8,y-16],[x-12+k*8,y-16]],1.6,c,true);
  line(ctx,x+(big?-24:24),y-12,x+(big?-24:24),y-44,2.6,c);
  poly(ctx,[[x+(big?-24:24),y-44],[x+(big?-8:8),y-39],[x+(big?-24:24),y-34]],2.2,c,true);
  disc(ctx,x+(big?-24:24),y-48,3,c);
  wave(ctx,y+24,x-32,x+32,c,1.8,2.4); }
 ctx.restore(); }
function qdmBack(ctx){ var i,k;
 var isl=[[86,58,20],[176,44,15],[286,52,18],[386,44,14],[120,196,17],[226,204,20],
  [330,198,15],[28,150,12],[428,104,12],[226,128,11]];
 for(i=0;i<isl.length;i++){ qdmIsland(ctx,isl[i][0],isl[i][1],isl[i][2],C_DIM);
  line(ctx,isl[i][0],isl[i][1]+4,isl[i][0],isl[i][1]-8,2,C_DIM);
  ring(ctx,isl[i][0],isl[i][1]-12,6,1.6,C_DIM); }
 for(i=0;i<5;i++){ var x0=QDMX[i],y0=QDMY[i]+26,x1=QDMX[i+1],y1=QDMY[i+1]+26;
  for(k=1;k<7;k++){ var t=k/7;
   disc(ctx,x0+(x1-x0)*t,y0+(y1-y0)*t+Math.sin(t*Math.PI)*10,1.9,C_MD); } }
 for(i=0;i<8;i++) wave(ctx,66+i*20,14+((i*53)%70),120+((i*53)%70),C_FAINT,1.5,2.2);
 for(i=0;i<6;i++) wave(ctx,80+i*24,330+((i*31)%40),438,C_FAINT,1.5,2.2);
 ring(ctx,226,168,26,1.5,C_FAINT); ring(ctx,226,168,16,1.3,C_FAINT);
 ring(ctx,226,168,7,1.5,C_DIM);
 ring(ctx,420,30,13,2,C_DIM);
 poly(ctx,[[420,20],[424,30],[420,40],[416,30]],1.8,C_MD,true);
 textC(ctx,'北',420,14,'bold 11px sans-serif',C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||QDMN[hot]);
 if(kind==='guide'){ qdmBack(ctx);
  ring(ctx,112,128,72,2.4,C_HI); ring(ctx,112,128,64,1.4,C_DIM);
  qdmScene(ctx,hot,112,140,1.45,C_HI,true);
  beam(ctx,182,112,352,104);
  person(ctx,380,176,1.2,C_HI);
  disc(ctx,380,122,6,C_HI); arc(ctx,380,134,17,Math.PI*1.15,Math.PI*1.85,2.4,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(236,10,210,82);
  var ey=qdmWrap(ctx,big,341,38,18,C_HI,true,200);
  qdmWrap(ctx,String(page.data.detail||''),341,ey+24,11,C_MD,false,200);
  textC(ctx,QDMN[hot],112,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ qdmBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,QDMX[i],QDMY[i],40,2.2,C_HI); disc(ctx,QDMX[i]+30,QDMY[i]-30,5,C_HI);
    line(ctx,QDMX[i]+27,QDMY[i]-30,QDMX[i]+30,QDMY[i]-27,2,'#000000');
    line(ctx,QDMX[i]+30,QDMY[i]-27,QDMX[i]+34,QDMY[i]-34,2,'#000000'); }
   qdmScene(ctx,i,QDMX[i],QDMY[i]+8,0.86,lit?C_HI:C_DIM,lit);
   ctx.fillStyle='#000000'; ctx.fillRect(QDMX[i]-30,QDMY[i]+38,60,16);
   textC(ctx,QDMN[i],QDMX[i],QDMY[i]+51,lit?'bold 12px sans-serif':'12px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(126,2,200,36);
  textC(ctx,String(page.data.big||('已记 '+n+' 处')),226,27,'bold 18px sans-serif',C_HI); }
 else { qdmBack(ctx);
  beam(ctx,226,44,QDMX[hot],QDMY[hot]-34);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,QDMX[i],QDMY[i],41,2.6,C_HI); ring(ctx,QDMX[i],QDMY[i],35,1.3,C_MD);
    disc(ctx,QDMX[i],QDMY[i]-46,4,C_HI); }
   qdmScene(ctx,i,QDMX[i],QDMY[i]+8,on?0.96:0.84,on?C_HI:C_MD,on);
   ctx.fillStyle='#000000'; ctx.fillRect(QDMX[i]-30,QDMY[i]+38,60,16);
   textC(ctx,QDMN[i],QDMX[i],QDMY[i]+51,on?'bold 12px sans-serif':'12px sans-serif',on?C_HI:C_DIM); }
  var bw=Math.min(420,textW(big,19)+36);
  ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,2,bw,38);
  qdmWrap(ctx,big,226,28,19,C_HI,true,400); }
 labels(ctx,page,list); errStamp(ctx,page); }
