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

var NAMES=['莫高窟','鸣沙山','阳关','玉门关','雅丹','敦煌古城'];
var SX=[46,122,198,274,350,418];
var BY=[186,190,186,188,190,186];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ for(var t=0;t<4;t++){ var tw=46-t*9,ty=base-t*15;
     poly(ctx,[[x-tw/2,ty],[x+tw/2,ty],[x+tw/2,ty-11],[x-tw/2,ty-11]],w,c,true);
     poly(ctx,[[x-tw/2-4,ty-11],[x,ty-19],[x+tw/2+4,ty-11]],w,c); }
   line(ctx,x+28,base,x+28,base-58,2,c); line(ctx,x+28,base-20,x+34,base-26,1.6,c); line(ctx,x+28,base-42,x+34,base-48,1.6,c); }
 else if(i===1){ poly(ctx,[[x-34,base-8],[x-8,base-48],[x+14,base-32],[x+34,base-42]],2.6,c);
   ctx.beginPath(); ctx.ellipse(x,base-8,28,10,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,base-8,17,5.5,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.6; ctx.stroke();
   line(ctx,x-24,base-12,x-27,base-26,1.8,c); line(ctx,x+24,base-12,x+27,base-26,1.8,c); }
 else if(i===2){ poly(ctx,[[x-31,base],[x-31,base-26],[x+31,base-26],[x+31,base]],w,c);
   for(var k=-3;k<=3;k++)line(ctx,x+k*9,base-26,x+k*9,base-32,2,c);
   arc(ctx,x,base-10,10,Math.PI,0,w,c); line(ctx,x-10,base-10,x-10,base,w,c); line(ctx,x+10,base-10,x+10,base,w,c);
   poly(ctx,[[x-15,base-32],[x-15,base-46],[x+15,base-46],[x+15,base-32]],w,c,true);
   poly(ctx,[[x-19,base-46],[x,base-58],[x+19,base-46]],w,c); }
 else if(i===3){ poly(ctx,[[x-23,base],[x-16,base-48],[x+16,base-48],[x+23,base]],w,c,true);
   line(ctx,x-20,base-16,x+20,base-16,1.6,c); line(ctx,x-18,base-32,x+18,base-32,1.6,c);
   for(var k2=-2;k2<=2;k2++)line(ctx,x+k2*8,base-48,x+k2*8,base-54,2,c);
   arc(ctx,x,base-8,8,Math.PI,0,w,c); line(ctx,x-8,base-8,x-8,base,w,c); line(ctx,x+8,base-8,x+8,base,w,c);
   line(ctx,x,base-54,x,base-68,2,c); poly(ctx,[[x,base-68],[x+15,base-63],[x,base-58]],w,c,true); }
 else if(i===4){ poly(ctx,[[x-34,base],[x-26,base-20],[x-4,base-26],[x+6,base]],w,c,true);
   poly(ctx,[[x-8,base],[x+2,base-38],[x+22,base-42],[x+32,base]],w,c,true);
   line(ctx,x-26,base-12,x+2,base-16,1.6,c); line(ctx,x+4,base-26,x+28,base-24,1.6,c);
   line(ctx,x-36,base-52,x-14,base-52,1.8,c); line(ctx,x+14,base-58,x+34,base-58,1.8,c); }
 else { poly(ctx,[[x-32,base],[x-32,base-30],[x+32,base-30],[x+32,base]],w,c);
   for(var k3=-3;k3<=3;k3++)line(ctx,x+k3*9,base-30,x+k3*9,base-36,2,c);
   poly(ctx,[[x-32,base-36],[x-32,base-50],[x-12,base-50],[x-12,base-36]],w,c,true);
   poly(ctx,[[x-35,base-50],[x-22,base-60],[x-9,base-50]],w,c);
   arc(ctx,x+12,base-10,10,Math.PI,0,w,c); line(ctx,x+2,base-10,x+2,base,w,c); line(ctx,x+22,base-10,x+22,base,w,c); }
}
function dune(ctx,y,amp,color,w,phase){ var pts=[];
 for(var x=-10;x<=462;x+=24) pts.push([x,y+Math.sin(x/72+phase)*amp]);
 poly(ctx,pts,w,color); }
function camel(ctx,x,y,c){ arc(ctx,x-8,y-13,8,Math.PI,0,2.2,c); arc(ctx,x+7,y-13,8,Math.PI,0,2.2,c);
 line(ctx,x-16,y-13,x+15,y-13,2.2,c); poly(ctx,[[x+14,y-13],[x+22,y-26],[x+29,y-24]],2.2,c);
 disc(ctx,x+29,y-25,2.6,c); line(ctx,x-16,y-13,x-20,y-4,1.8,c);
 line(ctx,x-11,y-13,x-11,y,2,c); line(ctx,x-4,y-13,x-6,y,2,c);
 line(ctx,x+6,y-13,x+6,y,2,c); line(ctx,x+13,y-13,x+15,y,2,c); }
function dunes(ctx){ dune(ctx,104,9,C_FAINT,1.8,0.4); dune(ctx,150,11,'rgba(64,255,94,0.4)',2,2.1);
 dune(ctx,198,7,C_DIM,2.2,4.0); camel(ctx,78,100,C_DIM); camel(ctx,356,96,C_DIM); }
function brackets(ctx,x,top,bottom,half,len){ line(ctx,x-half,top+len,x-half,top,3,C_HI); line(ctx,x-half,top,x-half+len,top,3,C_HI);
 line(ctx,x+half-len,top,x+half,top,3,C_HI); line(ctx,x+half,top,x+half,top+len,3,C_HI);
 line(ctx,x-half,bottom-len,x-half,bottom,3,C_HI); line(ctx,x-half,bottom,x-half+len,bottom,3,C_HI);
 line(ctx,x+half-len,bottom,x+half,bottom,3,C_HI); line(ctx,x+half,bottom,x+half,bottom-len,3,C_HI); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'拍好的敦煌 '+n,226,40,'bold 17px sans-serif',C_HI);
   dunes(ctx);
   for(i=0;i<6;i++){ var x=56+i*68,c=i<n?C_HI:C_DIM;
     poly(ctx,[[x-29,78],[x+29,78],[x+29,146],[x-29,146]],2.2,c,true);
     ctx.save(); ctx.translate(x,140); ctx.scale(0.74,0.74); ctx.translate(-x,-140);
     scene(ctx,i,x,140,c,i<n); ctx.restore(); }
 } else if(kind==='photo'){ var sel=0; try{sel=page._load().selected||0;}catch(e){}
   dunes(ctx);
   ctx.save(); ctx.translate(226,196); ctx.scale(1.6,1.6); ctx.translate(-226,-196);
   scene(ctx,sel,226,196,C_HI,true); ctx.restore();
   poly(ctx,[[96,44],[356,44],[356,206],[96,206]],2,C_MD,true);
   brackets(ctx,226,44,206,130,30);
   textC(ctx,NAMES[sel],226,221,'bold 13px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),226,30,'bold 16px sans-serif',C_HI);
 } else { dunes(ctx);
   for(i=0;i<6;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],BY[i],hot?C_HI:C_DIM,hot);
     if(hot)brackets(ctx,SX[i],BY[i]-78,BY[i]+8,36,14);
     textC(ctx,NAMES[i],SX[i],216,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
