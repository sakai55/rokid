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

var NAMES=['St Davids','Rhossili','Three Cliffs',"Worm's Head",'Barafundle','Tenby'];
var SX=[46,122,198,274,350,418];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ poly(ctx,[[x-26,base],[x-26,base-30],[x+26,base-30],[x+26,base]],w,c); poly(ctx,[[x-30,base-30],[x,base-44],[x+30,base-30]],w,c);
   poly(ctx,[[x-8,base-30],[x-8,base-56],[x+8,base-56],[x+8,base-30]],w,c); poly(ctx,[[x-11,base-56],[x,base-68],[x+11,base-56]],w,c);
   arc(ctx,x,base-6,7,Math.PI,0,1.8,c); line(ctx,x-7,base-6,x-7,base,1.8,c); line(ctx,x+7,base-6,x+7,base,1.8,c); }
 else if(i===1){ arc(ctx,x,base-16,32,Math.PI*0.1,Math.PI*0.9,2.6,c); arc(ctx,x,base-16,21,Math.PI*0.1,Math.PI*0.9,1.8,c);
   poly(ctx,[[x-32,base-8],[x-12,base-40],[x+8,base-30],[x+30,base-44]],2.2,c); wave(ctx,base+4,x-28,x+28,c,1.8,3); }
 else if(i===2){ poly(ctx,[[x-34,base],[x-20,base-46],[x-8,base],[x+2,base-56],[x+13,base],[x+24,base-40],[x+34,base]],2.6,c);
   wave(ctx,base+5,x-30,x+30,c,1.8,3); }
 else if(i===3){ poly(ctx,[[x-34,base+2],[x-18,base-14],[x+2,base-8],[x+16,base-24],[x+32,base-12],[x+34,base+2]],2.4,c);
   ring(ctx,x+22,base-30,7,w,c); disc(ctx,x+22,base-30,2.4,c); wave(ctx,base+8,x-30,x+30,c,1.8,3); }
 else if(i===4){ arc(ctx,x,base-20,34,Math.PI*0.08,Math.PI*0.92,2.4,c); arc(ctx,x,base-34,20,Math.PI,0,w,c); line(ctx,x,base-34,x,base-6,w,c);
   for(var k=-2;k<=2;k++)line(ctx,x,base-52,x+k*9,base-36,1.4,c); wave(ctx,base+4,x-28,x+28,c,1.8,3); }
 else { for(var h=0;h<3;h++){ var hx=x-30+h*21,hh=34+((h+1)%2)*12;
     poly(ctx,[[hx,base],[hx,base-hh],[hx+18,base-hh],[hx+18,base]],w,c,true);
     poly(ctx,[[hx-2,base-hh],[hx+9,base-hh-10],[hx+20,base-hh]],w,c);
     disc(ctx,hx+9,base-hh+10,1.8,c); disc(ctx,hx+9,base-14,1.8,c); } }
}
function coast(ctx){ poly(ctx,[[-10,154],[64,130],[138,148],[214,126],[292,146],[368,128],[462,146]],2.2,'rgba(64,255,94,0.5)');
 poly(ctx,[[-10,170],[90,150],[190,164],[300,148],[462,164]],1.6,C_FAINT);
 wave(ctx,204,10,442,C_DIM,2,5); wave(ctx,216,10,442,C_FAINT,2,4); }
function lighthouse(ctx,x,base){ poly(ctx,[[x-9,base],[x-6,base-42],[x+6,base-42],[x+9,base]],2.2,C_MD,true);
 line(ctx,x-7,base-16,x+7,base-16,1.8,C_MD); line(ctx,x-6,base-30,x+6,base-30,1.8,C_MD);
 poly(ctx,[[x-8,base-42],[x+8,base-42],[x+5,base-54],[x-5,base-54]],2.2,C_HI,true); disc(ctx,x,base-48,3.6,C_HI); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'Arrivals logged '+n,226,40,'bold 17px sans-serif',C_HI);
   coast(ctx); lighthouse(ctx,226,128);
   for(i=0;i<6;i++){ scene(ctx,i,SX[i],186,i<n?C_HI:C_DIM,i<n); }
 } else if(kind==='guide'){ var sel=(typeof page._idx==='number')?page._idx:2; coast(ctx);
   scene(ctx,sel,110,190,C_HI,true); lighthouse(ctx,44,120);
   beam(ctx,44,72,392,72); disc(ctx,392,72,6,C_HI); person(ctx,392,164,26,C_HI);
   textC(ctx,String(page.data.big||''),300,116,'bold 16px sans-serif',C_HI);
 } else { coast(ctx); lighthouse(ctx,226,128);
   var BY=[184,188,186,188,186,184],hotIdx=page._idx||0;
   beam(ctx,226,80,SX[hotIdx],BY[hotIdx]-44);
   for(i=0;i<6;i++){ var hot=i===hotIdx; scene(ctx,i,SX[i],BY[i],hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i],BY[i]-30,37,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],218,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
