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

var NAMES=['Caber','Hammer','Tug War','Stone','Weight','Height','Sheaf','Dancing'];
var SX=[52,156,262,372,52,156,262,372];
var SY=[96,84,84,96,168,180,180,168];
function scene(ctx,i,x,y,c,hot){ var w=hot?2.8:2;
 if(i===0){ line(ctx,x-8,y+22,x+14,y-26,6,c); line(ctx,x-14,y+22,x-2,y+22,3,c); }
 else if(i===1){ ring(ctx,x-10,y-14,9,w,c); line(ctx,x-4,y-8,x+16,y+18,3,c); }
 else if(i===2){ line(ctx,x-26,y,x+26,y,3,c); for(var k=-2;k<=2;k++)line(ctx,x+k*10,y-5,x+k*10,y+5,1.8,c); person(ctx,x-30,y+16,13,c); person(ctx,x+30,y+16,13,c); }
 else if(i===3){ ring(ctx,x,y,15,w,c); arc(ctx,x-4,y-4,8,Math.PI,Math.PI*1.7,1.8,c); }
 else if(i===4){ ring(ctx,x-8,y+10,11,w,c); line(ctx,x-2,y+2,x+18,y-18,2.4,c); ring(ctx,x+20,y-20,5,w,c); }
 else if(i===5){ line(ctx,x-24,y+22,x-24,y-24,w,c); line(ctx,x+24,y+22,x+24,y-24,w,c); line(ctx,x-24,y-14,x+24,y-14,2.4,c); ring(ctx,x,y+8,8,w,c); }
 else if(i===6){ line(ctx,x,y+22,x,y-8,3,c); poly(ctx,[[x-12,y-8],[x+12,y-8],[x+7,y-24],[x-7,y-24]],w,c,true); }
 else { person(ctx,x,y+20,20,c); arc(ctx,x,y-8,16,Math.PI*1.1,Math.PI*1.9,2,c); }
}
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'Games logged '+n,226,40,'bold 17px sans-serif',C_HI);
   line(ctx,30,190,422,190,2.6,C_MD);
   for(i=0;i<8;i++){ var x=56+i*50; ring(ctx,x,164,16,2.4,i<n?C_HI:C_DIM); if(i<n)disc(ctx,x,164,5,C_HI); }
 } else if(kind==='play'){ var sel=(typeof page._sel==='number')?page._sel:0;
   poly(ctx,[[30,214],[160,182],[300,200],[422,178]],2,C_DIM);
   scene(ctx,sel,140,128,C_HI,true); ring(ctx,140,128,58,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[sel],140,206,'bold 15px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),340,112,'bold 19px sans-serif',C_HI);
   textC(ctx,'Left Centre Right',340,150,'13px sans-serif',C_MD);
 } else { poly(ctx,[[16,214],[150,192],[310,206],[436,188]],2,'rgba(64,255,94,0.45)');
   line(ctx,216,214,232,128,7,'rgba(64,255,94,0.35)');
   for(i=0;i<8;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],SY[i],hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i],SY[i],36,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],SY[i]+42,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
