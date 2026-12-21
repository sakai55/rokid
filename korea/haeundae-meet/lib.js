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

var NAMES=['해수욕장','동백섬','달맞이길','마린시티','해운대역','구청'];
var SX=[46,122,198,274,350,418];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ arc(ctx,x,base-26,26,Math.PI,0,w,c); line(ctx,x,base-26,x,base,w,c); for(var k=-2;k<=2;k++)line(ctx,x,base-50,x+k*12,base-28,1.4,c); }
 else if(i===1){ arc(ctx,x,base,30,Math.PI,0,w,c); line(ctx,x,base-30,x,base-52,w,c); ring(ctx,x,base-60,9,w,c); disc(ctx,x,base-60,3,c); }
 else if(i===2){ poly(ctx,[[x-30,base],[x-8,base-26],[x+12,base-16],[x+30,base-38]],2.6,c); ring(ctx,x+18,base-52,8,2,c); }
 else if(i===3){ poly(ctx,[[x-22,base],[x-22,base-52],[x-4,base-52],[x-4,base]],w,c,true); poly(ctx,[[x+2,base],[x+2,base-38],[x+20,base-38],[x+20,base]],w,c,true); for(var k2=0;k2<4;k2++){ disc(ctx,x-13,base-42+k2*11,1.8,c); disc(ctx,x+11,base-30+k2*8,1.8,c); } }
 else if(i===4){ poly(ctx,[[x-28,base-30],[x+28,base-30],[x+28,base-6],[x-28,base-6]],w,c,true); line(ctx,x-28,base-18,x+28,base-18,1.6,c); ring(ctx,x-16,base-1,5,1.8,c); ring(ctx,x+16,base-1,5,1.8,c); }
 else { poly(ctx,[[x-26,base],[x-26,base-36],[x+26,base-36],[x+26,base]],w,c); poly(ctx,[[x-30,base-36],[x,base-50],[x+30,base-36]],w,c); disc(ctx,x,base-24,5,c); }
}
function beach(ctx){ ctx.beginPath(); ctx.moveTo(-10,188); ctx.quadraticCurveTo(160,158,300,182); ctx.quadraticCurveTo(390,196,462,178);
 ctx.strokeStyle='rgba(64,255,94,0.55)'; ctx.lineWidth=2.4; ctx.stroke();
 wave(ctx,202,10,442,C_DIM,2,5); wave(ctx,214,10,442,C_FAINT,2,4);
 ring(ctx,404,52,17,2,'rgba(125,255,158,0.55)'); disc(ctx,404,52,4,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'도착 기록 '+n,226,40,'bold 17px sans-serif',C_HI);
   beach(ctx);
   for(i=0;i<6;i++){ var x=56+i*68; arc(ctx,x,128,24,Math.PI,0,2.4,i<n?C_HI:C_DIM); line(ctx,x,128,x,158,2.2,i<n?C_HI:C_DIM); if(i<n)disc(ctx,x,112,4,C_HI); }
 } else if(kind==='guide'){ beach(ctx); scene(ctx,1,108,182,C_HI,true);
   beam(ctx,116,116,392,72); disc(ctx,392,72,6,C_HI); person(ctx,392,162,26,C_HI);
   textC(ctx,String(page.data.big||''),300,112,'bold 16px sans-serif',C_HI);
 } else { beach(ctx);
   var BY=[172,178,170,176,174,172];
   for(i=0;i<6;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],BY[i],hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i],BY[i]-30,37,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],216,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,32,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
