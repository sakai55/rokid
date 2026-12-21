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

var NAMES=['St Ives','Tintagel',"Land's End",'Porthleven','Mousehole','Coast Path'];
var SX=[48,124,200,276,352,418];
var BY=[168,150,140,166,158,146];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ arc(ctx,x,base,32,Math.PI*1.05,Math.PI*1.95,w,c);
   line(ctx,x-30,base-4,x+30,base-4,1.6,c);
   for(var k=-1;k<=1;k++){ var bx=x+k*19,by=base-14-(k===0?5:0);
     poly(ctx,[[bx-10,by],[bx+10,by],[bx+6,by+7],[bx-6,by+7]],w,c,true);
     line(ctx,bx,by,bx,by-30,2,c);
     poly(ctx,[[bx,by-30],[bx,by-12],[bx+9,by-12]],1.7,c,true);
     line(ctx,bx,by-30,bx-8,by-2,1.3,c); }
   wave(ctx,x-28,base+10,x+28,c,1.7,3); }
 else if(i===1){ poly(ctx,[[x-30,base],[x-18,base-26],[x+20,base-26],[x+30,base]],w,c);
   poly(ctx,[[x-24,base-26],[x-24,base-52],[x-12,base-52],[x-12,base-26]],w,c,true);
   poly(ctx,[[x+10,base-26],[x+10,base-58],[x+24,base-58],[x+24,base-26]],w,c,true);
   for(var k2=0;k2<3;k2++){ line(ctx,x-24+k2*6,base-52,x-24+k2*6,base-58,2.2,c);
     line(ctx,x+10+k2*7,base-58,x+10+k2*7,base-64,2.2,c); }
   arc(ctx,x-1,base-26,10,Math.PI,0,2.6,c);
   line(ctx,x-11,base-26,x-11,base-8,2.6,c); line(ctx,x+9,base-26,x+9,base-8,2.6,c);
   line(ctx,x-12,base-40,x+10,base-40,1.6,c); disc(ctx,x-18,base-42,2.2,c); disc(ctx,x+17,base-46,2.2,c); }
 else if(i===2){ line(ctx,x-20,base,x-20,base-52,3,c);
   poly(ctx,[[x-34,base-52],[x-6,base-52],[x-6,base-28],[x-34,base-28]],w,c,true);
   textC(ctx,'P',x-20,base-33,'bold 17px sans-serif',c);
   poly(ctx,[[x-2,base-8],[x+2,base-20],[x+16,base-24],[x+28,base-18],[x+30,base-8]],w,c);
   line(ctx,x-2,base-8,x+30,base-8,w,c);
   ring(ctx,x+6,base-6,5,w,c); ring(ctx,x+23,base-6,5,w,c);
   line(ctx,x+8,base-19,x+14,base-19,1.6,c); }
 else if(i===3){ for(var k3=-1;k3<=1;k3++){ var hx=x+k3*21,hh=30+(k3===0?7:0);
     poly(ctx,[[hx-10,base],[hx-10,base-hh],[hx+10,base-hh],[hx+10,base]],w,c,true);
     poly(ctx,[[hx-13,base-hh],[hx,base-hh-12],[hx+13,base-hh]],w,c);
     line(ctx,hx,base-hh,hx,base,1.7,c);
     line(ctx,hx-10,base-hh+9,hx+10,base-hh+9,1.3,c); }
   wave(ctx,x-30,base+9,x+30,c,1.7,3); }
 else if(i===4){ line(ctx,x,base,x,base-30,3.4,c);
   line(ctx,x,base-24,x-15,base-40,2.2,c); line(ctx,x,base-27,x+15,base-43,2.2,c);
   ring(ctx,x,base-52,18,w,c); ring(ctx,x-16,base-42,11,1.8,c); ring(ctx,x+16,base-44,11,1.8,c);
   disc(ctx,x-8,base-56,2,c); disc(ctx,x+9,base-48,2,c); disc(ctx,x,base-64,2,c);
   line(ctx,x-24,base-8,x-8,base-8,2.6,c); line(ctx,x-24,base-14,x-8,base-14,2,c);
   line(ctx,x-22,base-8,x-22,base,2,c); line(ctx,x-10,base-8,x-10,base,2,c);
   poly(ctx,[[x+12,base],[x+12,base-20],[x+27,base-20],[x+27,base]],1.9,c,true);
   poly(ctx,[[x+9,base-20],[x+19,base-29],[x+30,base-20]],1.9,c);
   ctx.beginPath(); ctx.ellipse(x,base-1,30,6,0,Math.PI,0); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
 else { line(ctx,x,base,x,base-62,3.4,c); disc(ctx,x,base-66,4,c);
   poly(ctx,[[x,base-58],[x+30,base-52],[x+36,base-46],[x,base-42]],w,c,true);
   poly(ctx,[[x,base-38],[x-28,base-33],[x-34,base-27],[x,base-23]],w,c,true);
   line(ctx,x+6,base-50,x+26,base-47,1.5,c); line(ctx,x-6,base-30,x-24,base-28,1.5,c);
   poly(ctx,[[x-14,base],[x-3,base-14],[x+5,base]],1.8,c);
   poly(ctx,[[x+8,base],[x+18,base-11],[x+27,base]],1.8,c);
   disc(ctx,x-20,base-4,2,c); disc(ctx,x+22,base-16,2,c); } }
function coast(ctx){ var i;
 disc(ctx,414,42,13,C_DIM); ring(ctx,414,42,19,1.4,C_FAINT);
 for(i=0;i<4;i++){ var gx=70+i*86,gy=44+(i%2)*14;
   arc(ctx,gx-7,gy,7,Math.PI*1.15,Math.PI*1.85,1.8,C_MD);
   arc(ctx,gx+7,gy,7,Math.PI*1.15,Math.PI*1.85,1.8,C_MD); }
 poly(ctx,[[0,196],[90,178],[190,186],[300,172],[392,182],[452,168]],2.4,C_DIM);
 poly(ctx,[[0,210],[120,196],[250,202],[380,192],[452,198]],1.8,C_FAINT);
 for(i=0;i<6;i++)wave(ctx,14+i*74,214+(i%2)*6,66+i*74,'rgba(125,255,158,0.45)',1.7,3);
 ctx.save(); ctx.setLineDash([4,6]); ctx.strokeStyle='rgba(125,255,158,0.55)'; ctx.lineWidth=2; ctx.beginPath();
 ctx.moveTo(16,182);
 for(i=0;i<6;i++)ctx.lineTo(SX[i],BY[i]+16);
 ctx.lineTo(442,164); ctx.stroke(); ctx.restore();
 poly(ctx,[[356,182],[392,120],[420,96],[452,110],[452,182]],1.8,C_FAINT);
 line(ctx,392,120,404,182,1.4,C_FAINT); line(ctx,420,96,428,182,1.4,C_FAINT); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,'Arrivals logged '+n,226,38,'bold 17px sans-serif',C_HI);
   coast(ctx);
   for(i=0;i<6;i++){ var lit=i<Math.min(n,6);
     scene(ctx,i,SX[i],BY[i]+18,lit?C_HI:C_DIM,lit);
     if(lit)disc(ctx,SX[i],BY[i]+30,4,C_HI);
     textC(ctx,NAMES[i],SX[i],218,(lit?'bold 11px':'10px')+' sans-serif',lit?C_HI:C_MD); }
 } else if(kind==='guide'){ var sel=page._idx||0;
   try{ var st=page._load(); if(st&&typeof st.selected==='number')sel=st.selected; }catch(e){}
   coast(ctx);
   ctx.save(); ctx.translate(112,190); ctx.scale(1.5,1.5); ctx.translate(-112,-190);
   scene(ctx,sel,112,190,C_HI,true); ctx.restore();
   ring(ctx,112,140,56,1.5,'rgba(125,255,158,0.45)');
   beam(ctx,156,104,388,70); disc(ctx,388,70,6,C_HI); person(ctx,388,162,27,C_HI);
   textC(ctx,NAMES[sel],112,216,'bold 13px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),302,112,'bold 16px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),302,134,'11px sans-serif',C_MD);
 } else { var hot=page._idx||0;
   coast(ctx);
   beam(ctx,226,44,SX[hot],BY[hot]-72); disc(ctx,SX[hot],BY[hot]-72,4.4,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot;
     scene(ctx,i,SX[i],BY[i]+18,isHot?C_HI:C_DIM,isHot);
     if(isHot)ring(ctx,SX[i],BY[i]-16,40,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],218,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 16px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
