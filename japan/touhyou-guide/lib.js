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

var TJN=['入場整理券','本人確認','投票用紙','記載台','投票箱','出口確認'];
var TJX=[42,116,190,264,338,412];
var TJI=['整理券','確認書類','眼鏡','筆記用具','案内'];
function tjStation(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ poly(ctx,[[x-27,base-42],[x+27,base-42],[x+27,base-6],[x-27,base-6]],w,c,true);
  line(ctx,x+10,base-42,x+10,base-6,1.7,c);
  for(var d=0;d<4;d++) disc(ctx,x+10,base-36+d*9,1.7,'#000000');
  line(ctx,x-19,base-32,x+2,base-32,2.2,c); line(ctx,x-19,base-22,x-4,base-22,2,c);
  ring(ctx,x-9,base-13,5,2,c); textC(ctx,'券',x+18,base-18,'bold 13px sans-serif',c); }
 else if(i===1){ poly(ctx,[[x-28,base-40],[x+28,base-40],[x+28,base-4],[x-28,base-4]],w,c,true);
  ring(ctx,x-14,base-28,7,2.2,c); arc(ctx,x-14,base-9,10,Math.PI,0,2.2,c);
  line(ctx,x+2,base-32,x+21,base-32,2.2,c); line(ctx,x+2,base-23,x+21,base-23,2,c);
  line(ctx,x+2,base-14,x+15,base-14,2,c); disc(ctx,x+20,base-11,3.4,c); }
 else if(i===2){ poly(ctx,[[x-20,base-52],[x+22,base-46],[x+18,base-2],[x-23,base-8]],w,c,true);
  line(ctx,x-12,base-40,x+14,base-36,2,c); line(ctx,x-13,base-29,x+13,base-25,2,c);
  line(ctx,x-14,base-18,x+5,base-15,2,c);
  ring(ctx,x+9,base-12,6,2.2,c); disc(ctx,x+9,base-12,2,c); }
 else if(i===3){ poly(ctx,[[x-32,base-34],[x+32,base-34],[x+26,base-24],[x-26,base-24]],w,c,true);
  line(ctx,x-24,base-24,x-24,base,2.4,c); line(ctx,x+24,base-24,x+24,base,2.4,c);
  line(ctx,x-24,base-8,x+24,base-8,1.8,c);
  poly(ctx,[[x-18,base-36],[x+8,base-38],[x+9,base-27],[x-17,base-25]],2,c,true);
  line(ctx,x+12,base-44,x+28,base-28,3,c);
  poly(ctx,[[x+28,base-28],[x+31,base-21],[x+24,base-24]],2,c,true);
  line(ctx,x-30,base-48,x-30,base-34,2,c); line(ctx,x+30,base-48,x+30,base-34,2,c); line(ctx,x-32,base-48,x+32,base-48,2,c); }
 else if(i===4){ poly(ctx,[[x-27,base-40],[x+27,base-40],[x+27,base],[x-27,base]],w,c,true);
  poly(ctx,[[x-32,base-40],[x+32,base-40],[x+26,base-48],[x-26,base-48]],w,c,true);
  line(ctx,x-15,base-44,x+15,base-44,3.2,'#000000');
  poly(ctx,[[x-11,base-72],[x+12,base-70],[x+10,base-45],[x-12,base-46]],2.2,c,true);
  line(ctx,x-5,base-62,x+6,base-61,1.8,c); ring(ctx,x,base-53,4,1.8,c);
  textC(ctx,'票',x,base-14,'bold 16px sans-serif',c); }
 else { poly(ctx,[[x-24,base],[x-24,base-54],[x+24,base-54],[x+24,base]],w,c);
  line(ctx,x,base-54,x,base,1.8,c); disc(ctx,x-6,base-27,2.6,c);
  poly(ctx,[[x-18,base-68],[x+18,base-68],[x+18,base-56],[x-18,base-56]],2.2,c,true);
  line(ctx,x-11,base-62,x+8,base-62,2.6,c);
  poly(ctx,[[x+8,base-67],[x+15,base-62],[x+8,base-57]],2.2,c,true); }
 ctx.restore(); }
function tjBack(ctx){ var i,b;
 for(b=0;b<4;b++){ var bx=28+b*108;
  poly(ctx,[[bx,108],[bx,34],[bx+84,34],[bx+84,108]],2,C_DIM);
  line(ctx,bx-4,34,bx+88,34,2.6,C_MD);
  for(i=0;i<6;i++){ var cx=bx+8+i*14;
   arc(ctx,cx,72,13,Math.PI*1.5,Math.PI*0.5,1.5,C_FAINT); }
  line(ctx,bx+42,40,bx+42,96,1.6,C_FAINT);
  poly(ctx,[[bx+22,96],[bx+62,96],[bx+58,106],[bx+26,106]],1.8,C_DIM,true); }
 line(ctx,6,112,446,112,2,C_DIM);
 for(i=0;i<14;i++){ var fx=24+i*31,fy=196+((i%2)?7:-3);
  ctx.beginPath(); ctx.ellipse(fx,fy,7,3.4,(i%2?0.5:-0.5),0,Math.PI*2);
  ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.5; ctx.stroke();
  disc(ctx,fx+8,fy-5,2,C_FAINT); }
 arc(ctx,226,238,218,Math.PI*1.12,Math.PI*1.88,1.6,C_FAINT); }
function tjItem(ctx,i,x,y,c,hot){ var w=hot?3:2.2;
 if(i===0){ poly(ctx,[[x-34,y-22],[x+34,y-22],[x+34,y+22],[x-34,y+22]],w,c,true);
  line(ctx,x+14,y-22,x+14,y+22,1.8,c);
  line(ctx,x-25,y-9,x+4,y-9,2.4,c); line(ctx,x-25,y+3,x-6,y+3,2.2,c);
  ring(ctx,x-13,y+13,5.5,2,c); textC(ctx,'券',x+24,y+6,'bold 15px sans-serif',c); }
 else if(i===1){ poly(ctx,[[x-35,y-25],[x+35,y-25],[x+35,y+25],[x-35,y+25]],w,c,true);
  ring(ctx,x-18,y-9,9,2.4,c); arc(ctx,x-18,y+16,13,Math.PI,0,2.4,c);
  line(ctx,x+2,y-14,x+26,y-14,2.4,c); line(ctx,x+2,y-3,x+26,y-3,2.2,c);
  line(ctx,x+2,y+8,x+18,y+8,2.2,c); disc(ctx,x+25,y+15,4,c); }
 else if(i===2){ ring(ctx,x-18,y,16,w,c); ring(ctx,x+18,y,16,w,c);
  arc(ctx,x,y-8,9,Math.PI*1.1,Math.PI*1.9,2.4,c);
  line(ctx,x-34,y-4,x-42,y-16,2.4,c); line(ctx,x+34,y-4,x+42,y-16,2.4,c);
  disc(ctx,x-18,y,2.6,c); disc(ctx,x+18,y,2.6,c); }
 else if(i===3){ line(ctx,x-30,y+24,x+22,y-28,5,c);
  line(ctx,x-22,y+28,x+30,y-24,2.2,c);
  poly(ctx,[[x+22,y-28],[x+34,y-34],[x+30,y-20]],2.4,c,true);
  poly(ctx,[[x-30,y+24],[x-38,y+34],[x-24,y+32]],2.4,c,true);
  line(ctx,x+14,y-20,x+24,y-12,2.6,c); }
 else { poly(ctx,[[x-24,y-34],[x+26,y-30],[x+22,y+34],[x-27,y+30]],w,c,true);
  disc(ctx,x,y-18,7,c); textC(ctx,'案',x,y-12,'bold 12px sans-serif','#000000');
  line(ctx,x-15,y-2,x+14,y-4,2.2,c); line(ctx,x-15,y+9,x+14,y+7,2,c);
  line(ctx,x-15,y+20,x+4,y+19,2,c);
  poly(ctx,[[x+26,y-30],[x+34,y-16],[x+23,y-14]],2,c,true); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i;
 if(kind==='check'){ var pick=Math.max(0,Math.min(4,page._idx||0));
  tjBack(ctx);
  poly(ctx,[[14,178],[438,178],[424,204],[28,204]],2.6,C_MD,true);
  line(ctx,14,178,438,178,3,C_HI);
  for(i=0;i<5;i++){ var ix=58+i*84,on=i===pick;
   if(on){ ring(ctx,ix,128,46,2.6,C_HI); ring(ctx,ix,128,39,1.3,C_MD);
    beam(ctx,226,44,ix,84); disc(ctx,ix,76,4,C_HI); }
   tjItem(ctx,i,ix,128,on?C_HI:C_MD,on);
   textC(ctx,TJI[i],ix,218,on?'bold 12px sans-serif':'12px sans-serif',on?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(96,2,260,38);
  textC(ctx,String(page.data.big||TJI[pick]),226,28,'bold 18px sans-serif',C_HI); }
 else if(kind==='record'){ tjBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,TJX[i],150,37,2.2,C_HI); disc(ctx,TJX[i]+27,116,5,C_HI);
    line(ctx,TJX[i]+24,116,TJX[i]+27,119,2,'#000000');
    line(ctx,TJX[i]+27,119,TJX[i]+31,112,2,'#000000'); }
   tjStation(ctx,i,TJX[i],184,0.92,lit?C_HI:C_DIM,lit);
   textC(ctx,TJN[i],TJX[i],218,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(106,4,240,40);
  textC(ctx,String(page.data.big||('記録 '+n+'件')),226,30,'bold 18px sans-serif',C_HI); }
 else { tjBack(ctx);
  beam(ctx,226,46,TJX[hot],110);
  for(i=0;i<6;i++){ var on2=i===hot;
   if(on2){ ring(ctx,TJX[i],150,38,2.6,C_HI); ring(ctx,TJX[i],150,32,1.3,C_MD);
    disc(ctx,TJX[i],104,4,C_HI); }
   tjStation(ctx,i,TJX[i],184,on2?1.02:0.9,on2?C_HI:C_MD,on2);
   textC(ctx,TJN[i],TJX[i],218,on2?'bold 11px sans-serif':'11px sans-serif',on2?C_HI:C_DIM); }
  var big=String(page.data.big||TJN[hot]);
  ctx.fillStyle='#000000'; ctx.fillRect(96,4,260,40);
  textC(ctx,big,226,30,'bold 19px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
