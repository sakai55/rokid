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

var CGN=['白粥','皮蛋粥','南瓜粥','红豆粥','八宝粥','蔬菜粥'];
var CGX=[42,116,190,264,338,412];
function cgTop(ctx,i,x,y,c,hot){ var w=hot?2.6:2;
 if(i===0){ arc(ctx,x,y,15,Math.PI*0.2,Math.PI*1.9,w,c);
  arc(ctx,x,y,9,Math.PI*0.5,Math.PI*2.2,2,c); arc(ctx,x,y,4,0,Math.PI*1.7,2,c);
  disc(ctx,x+14,y-7,2,c); }
 else if(i===1){ for(var e=-1;e<=1;e++){ var ex=x+e*13,ey=y+(e===0?-4:3);
    poly(ctx,[[ex-8,ey+6],[ex,ey-8],[ex+9,ey+5]],w,c,true);
    disc(ctx,ex,ey+1,3.2,c); }
  disc(ctx,x-17,y+7,2,c); disc(ctx,x+18,y+8,2,c); }
 else if(i===2){ var pts=[[-14,2],[-3,-7],[10,-3],[15,6],[0,8],[-9,9]];
  for(var p=0;p<pts.length;p++){ var px=x+pts[p][0],py=y+pts[p][1];
    poly(ctx,[[px-6,py],[px,py-6],[px+6,py],[px,py+6]],w,c,true);
    line(ctx,px-6,py,px+6,py,1.4,c); } }
 else if(i===3){ var beans=[[-15,-2],[-6,-8],[5,-9],[14,-3],[-11,6],[0,1],[11,7],[3,10],[-18,7]];
  for(var b=0;b<beans.length;b++){ ctx.beginPath();
    ctx.ellipse(x+beans[b][0],y+beans[b][1],4.6,3.2,b*0.6,0,Math.PI*2);
    ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
    disc(ctx,x+beans[b][0]-1,y+beans[b][1]-1,1.2,c); } }
 else if(i===4){ disc(ctx,x,y-6,4.6,c); ring(ctx,x-13,y+2,5,w,c);
  poly(ctx,[[x+9,y-3],[x+17,y+3],[x+8,y+8]],w,c,true);
  ctx.beginPath(); ctx.ellipse(x-4,y+8,6,3.4,0.5,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  disc(ctx,x+15,y-8,2.4,c); disc(ctx,x-17,y-7,2.4,c); disc(ctx,x+3,y+3,2,c); }
 else { for(var g=-2;g<=2;g++){ line(ctx,x+g*4,y+8,x+g*9,y-8,2,c);
    ctx.beginPath(); ctx.ellipse(x+g*9,y-11,5,8,g*0.35,0,Math.PI*2);
    ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
    line(ctx,x+g*9,y-17,x+g*9,y-5,1.3,c); } } }
function cgBowl(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 if(hot){ ring(ctx,x,y+2,34,1.5,C_MD); }
 ctx.beginPath(); ctx.ellipse(x,y-8,30,9,0,0,Math.PI*2);
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(x,y-8,23,6,0,0,Math.PI*2);
 ctx.strokeStyle=hot?C_MD:C_DIM; ctx.lineWidth=1.5; ctx.stroke();
 cgTop(ctx,i,x,y-9,c,hot);
 poly(ctx,[[x-30,y-8],[x-19,y+17],[x+19,y+17],[x+30,y-8]],w,c);
 arc(ctx,x,y-8,30,0.15,Math.PI-0.15,1.6,c);
 line(ctx,x-14,y+22,x+14,y+22,w,c); line(ctx,x-11,y+17,x-11,y+22,2,c);
 line(ctx,x+11,y+17,x+11,y+22,2,c);
 line(ctx,x+18,y-14,x+36,y-34,2.6,c); line(ctx,x+23,y-12,x+40,y-29,2.2,c);
 steam(ctx,x-12,y-24,24,hot?C_HI:C_DIM,2); steam(ctx,x+8,y-26,28,hot?C_HI:C_DIM,2);
 ctx.restore(); }
function cgShop(ctx){ var i;
 for(i=0;i<5;i++){ var lx=46+i*90;
  line(ctx,lx,0,lx,20,1.6,C_DIM);
  ctx.beginPath(); ctx.ellipse(lx,32,15,12,0,0,Math.PI*2);
  ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.stroke();
  line(ctx,lx-15,32,lx+15,32,1.3,C_FAINT);
  line(ctx,lx,44,lx,54,1.8,C_DIM); disc(ctx,lx,57,2.2,C_DIM); }
 ring(ctx,226,66,17,2.4,C_MD); textC(ctx,'粥',226,74,'bold 20px sans-serif',C_MD);
 poly(ctx,[[156,132],[168,84],[284,84],[296,132]],2.6,C_MD);
 ctx.beginPath(); ctx.ellipse(226,84,58,13,0,0,Math.PI*2);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,84,45,9,0,0,Math.PI*2);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.7; ctx.stroke();
 arc(ctx,226,84,30,Math.PI*0.15,Math.PI*1.35,2.2,C_HI);
 arc(ctx,226,84,17,Math.PI*0.6,Math.PI*1.9,1.8,C_MD);
 line(ctx,252,78,306,38,3.4,C_MD);
 ctx.beginPath(); ctx.ellipse(248,80,13,7,-0.6,0,Math.PI*2);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.stroke();
 ring(ctx,150,104,9,2.4,C_MD); ring(ctx,302,104,9,2.4,C_MD);
 steam(ctx,196,62,34,C_MD,2.2); steam(ctx,226,58,40,C_HI,2.4); steam(ctx,256,62,34,C_MD,2.2);
 poly(ctx,[[176,132],[188,148],[264,148],[276,132]],2.2,C_DIM);
 disc(ctx,204,140,3,C_HI); disc(ctx,226,143,3.4,C_HI); disc(ctx,248,140,3,C_HI);
 line(ctx,10,198,442,198,2.6,C_MD); line(ctx,10,206,442,206,1.6,C_DIM);
 for(i=0;i<8;i++) line(ctx,28+i*56,198,28+i*56,206,1.5,C_FAINT); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i;
 if(kind==='watch'){ var g;
  poly(ctx,[[42,196],[58,74],[282,74],[298,196]],3,C_MD);
  ctx.beginPath(); ctx.ellipse(170,74,112,20,0,0,Math.PI*2);
  ctx.strokeStyle=C_HI; ctx.lineWidth=3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(170,74,92,14,0,0,Math.PI*2);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke();
  arc(ctx,170,76,66,Math.PI*0.1,Math.PI*1.25,2.6,C_HI);
  arc(ctx,170,76,42,Math.PI*0.55,Math.PI*1.8,2.2,C_MD);
  arc(ctx,170,76,20,Math.PI*0.2,Math.PI*1.6,2,C_HI);
  for(g=0;g<26;g++){ var gx=76+((g*47)%188),gy=104+((g*31)%72);
   ctx.beginPath(); ctx.ellipse(gx,gy,7,3,(g%5)*0.6,0,Math.PI*2);
   ctx.strokeStyle=g%3?C_DIM:C_MD; ctx.lineWidth=1.6; ctx.stroke(); }
  line(ctx,196,66,292,14,4,C_HI);
  ctx.beginPath(); ctx.ellipse(188,72,24,12,-0.55,0,Math.PI*2);
  ctx.strokeStyle=C_HI; ctx.lineWidth=3; ctx.stroke();
  steam(ctx,112,48,36,C_MD,2.2); steam(ctx,170,42,42,C_HI,2.4); steam(ctx,228,48,36,C_MD,2.2);
  poly(ctx,[[92,196],[108,214],[232,214],[248,196]],2.4,C_DIM);
  disc(ctx,140,205,3.4,C_HI); disc(ctx,170,208,4,C_HI); disc(ctx,200,205,3.4,C_HI);
  cgBowl(ctx,hot,376,158,1.28,C_HI,true);
  textC(ctx,String(page.data.big||CGN[hot]),376,52,'bold 20px sans-serif',C_HI);
  textC(ctx,String(page.data.detail||''),376,76,'11px sans-serif',C_MD);
  textC(ctx,CGN[hot],376,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ cgShop(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   cgBowl(ctx,i,CGX[i],168,0.94,lit?C_HI:C_DIM,lit);
   if(lit) disc(ctx,CGX[i]+28,128,4.6,C_HI);
   textC(ctx,CGN[i],CGX[i],218,lit?'bold 12px sans-serif':'12px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(126,4,200,34);
  textC(ctx,String(page.data.big||('已记 '+n+' 碗')),226,28,'bold 17px sans-serif',C_HI); }
 else { cgShop(ctx);
  beam(ctx,226,52,CGX[hot],126);
  for(i=0;i<6;i++){ var on=i===hot;
   cgBowl(ctx,i,CGX[i],168,on?1.04:0.92,on?C_HI:C_MD,on);
   textC(ctx,CGN[i],CGX[i],218,on?'bold 12px sans-serif':'12px sans-serif',on?C_HI:C_DIM); }
  var big=String(page.data.big||CGN[hot]);
  ctx.fillStyle='#000000'; ctx.fillRect(116,2,220,32);
  textC(ctx,big,226,25,'bold 18px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
