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

var NAMES=['Amboseli','Mara Lodge','Nakuru','Tsavo Dam','Diani','Nairobi Gate'];
var SX=[46,122,198,274,350,418];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ poly(ctx,[[x-32,base],[x-10,base-14],[x+14,base-10],[x+32,base]],2,c);
   ctx.beginPath(); ctx.ellipse(x-2,base-30,20,13,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,x+19,base-34,9,w,c); poly(ctx,[[x+26,base-30],[x+31,base-16],[x+25,base-14]],w,c);
   arc(ctx,x+13,base-34,7,Math.PI*0.6,Math.PI*1.7,1.8,c);
   line(ctx,x-14,base-20,x-14,base-6,w,c); line(ctx,x+8,base-20,x+8,base-6,w,c); line(ctx,x-21,base-36,x-26,base-20,1.8,c); }
 else if(i===1){ poly(ctx,[[x-30,base-28],[x,base-52],[x+30,base-28]],w,c); poly(ctx,[[x-24,base-34],[x,base-52],[x+24,base-34]],1.6,c);
   poly(ctx,[[x-22,base],[x-22,base-28],[x+22,base-28],[x+22,base]],w,c); poly(ctx,[[x-6,base],[x-6,base-17],[x+6,base-17],[x+6,base]],1.8,c); disc(ctx,x+14,base-16,3,c); }
 else if(i===2){ ctx.beginPath(); ctx.ellipse(x,base-6,31,10,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[x-8,base-24],[x-2,base-40],[x+6,base-44],[x+12,base-38]],2.4,c); arc(ctx,x-10,base-24,10,Math.PI,0,w,c);
   line(ctx,x-10,base-24,x-10,base-8,1.8,c); poly(ctx,[[x+12,base-38],[x+19,base-34],[x+12,base-33]],w,c);
   arc(ctx,x+18,base-18,6,Math.PI,0,1.8,c); line(ctx,x+18,base-18,x+18,base-8,1.6,c); }
 else if(i===3){ poly(ctx,[[x-30,base],[x-20,base-36],[x+20,base-36],[x+30,base]],w,c,true);
   line(ctx,x-24,base-36,x+24,base-36,3,c); wave(ctx,base-44,x-30,x+30,c,1.8,3);
   arc(ctx,x-10,base-8,8,Math.PI,0,1.8,c); arc(ctx,x+10,base-8,8,Math.PI,0,1.8,c);
   line(ctx,x-10,base-24,x-10,base-14,1.6,c); line(ctx,x+10,base-24,x+10,base-14,1.6,c); }
 else if(i===4){ ctx.beginPath(); ctx.moveTo(x-6,base); ctx.quadraticCurveTo(x-2,base-30,x+8,base-48);
   ctx.strokeStyle=c; ctx.lineWidth=3; ctx.stroke();
   for(var f=0;f<5;f++){ var a=-Math.PI/2+(f-2)*0.55; arc(ctx,x+8+Math.cos(a)*20,base-48+Math.sin(a)*14,20,a-0.7,a+0.7,2,c); }
   disc(ctx,x+4,base-44,3,c); wave(ctx,base-4,x-30,x+30,c,1.8,3); }
 else { line(ctx,x-24,base,x-24,base-46,w,c); line(ctx,x+24,base,x+24,base-46,w,c);
   line(ctx,x-32,base-46,x+32,base-46,3.4,c); line(ctx,x-28,base-38,x+28,base-38,2,c);
   poly(ctx,[[x-13,base-38],[x+13,base-38],[x+13,base-24],[x-13,base-24]],w,c,true); disc(ctx,x,base-31,3.4,c);
   poly(ctx,[[x-30,base],[x-18,base-14],[x-24,base]],1.8,c); poly(ctx,[[x+30,base],[x+18,base-14],[x+24,base]],1.8,c); }
}
function savanna(ctx){ poly(ctx,[[96,182],[176,82],[204,70],[252,70],[282,84],[362,182]],2,'rgba(64,255,94,0.4)');
 poly(ctx,[[176,82],[204,70],[252,70],[282,84],[262,96],[240,86],[220,98],[198,87]],1.8,C_MD);
 line(ctx,8,184,444,184,2.4,'rgba(64,255,94,0.5)'); line(ctx,8,196,444,196,1.4,C_FAINT);
 for(var t=0;t<2;t++){ var x=t?404:48; line(ctx,x,184,x,138,3,C_DIM);
   line(ctx,x,152,x-20,132,2.2,C_DIM); line(ctx,x,148,x+20,130,2.2,C_DIM);
   arc(ctx,x,128,34,Math.PI*1.08,Math.PI*1.92,2.6,C_DIM); arc(ctx,x,136,26,Math.PI*1.1,Math.PI*1.9,1.8,C_FAINT); }
 for(var g=0;g<9;g++){ var gx=34+g*48; line(ctx,gx,196,gx-4,186,1.6,C_FAINT); line(ctx,gx+5,196,gx+8,187,1.6,C_FAINT); }
 ring(ctx,404,48,15,2,'rgba(125,255,158,0.55)'); disc(ctx,404,48,3.6,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'Arrivals logged '+n,226,40,'bold 17px sans-serif',C_HI);
   savanna(ctx);
   for(i=0;i<6;i++){ scene(ctx,i,SX[i],184,i<n?C_HI:C_DIM,i<n);
     textC(ctx,NAMES[i],SX[i],216,i<n?'bold 11px sans-serif':'10px sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='guide'){ savanna(ctx); scene(ctx,page._idx||0,110,190,C_HI,true);
   beam(ctx,118,122,392,74); disc(ctx,392,74,6,C_HI); person(ctx,392,164,26,C_HI);
   textC(ctx,String(page.data.big||''),300,114,'bold 16px sans-serif',C_HI);
 } else { savanna(ctx);
   var BY=[186,188,188,188,188,188];
   for(i=0;i<6;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],BY[i],hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i],BY[i]-30,37,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],216,(hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
