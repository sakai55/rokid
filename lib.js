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

var NAMES=['断桥','平湖秋月','三潭印月','雷峰塔','曲院风荷','苏堤'];
var SX=[48,122,196,272,348,416];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ arc(ctx,x,base,30,Math.PI,0,3,c); arc(ctx,x,base,19,Math.PI,0,2,c); line(ctx,x-34,base-14,x+34,base-14,w,c); for(var k=-2;k<=2;k++)line(ctx,x+k*14,base-14,x+k*14,base-22,1.8,c); }
 else if(i===1){ ring(ctx,x,base-44,16,w,c); poly(ctx,[[x-26,base],[x+26,base],[x+16,base-18],[x-16,base-18]],w,c,true); line(ctx,x-20,base-18,x+20,base-18,w,c); }
 else if(i===2){ for(var k2=-1;k2<=1;k2++){ var tx=x+k2*20; poly(ctx,[[tx-6,base],[tx+6,base],[tx+3,base-26],[tx-3,base-26]],w,c,true); disc(ctx,tx,base-32,4.4,c); } }
 else if(i===3){ for(var t=0;t<4;t++){ var tw=24-t*4,ty=base-t*17; poly(ctx,[[x-tw,ty],[x+tw,ty],[x+tw-3,ty-13],[x-tw+3,ty-13]],w,c,true); line(ctx,x-tw-4,ty-13,x+tw+4,ty-13,w,c);} line(ctx,x,base-68,x,base-80,w,c); disc(ctx,x,base-84,3,c); }
 else if(i===4){ for(var k3=-1;k3<=1;k3++){ arc(ctx,x+k3*19,base-16,11,Math.PI,0,w,c); line(ctx,x+k3*19,base-16,x+k3*19,base,1.8,c);} disc(ctx,x,base-34,5,c); }
 else { line(ctx,x-32,base-8,x+32,base-20,3,c); for(var k4=0;k4<4;k4++){ var vx=x-24+k4*16,vy=base-11-k4*3; line(ctx,vx,vy,vx,vy-22,2,c); arc(ctx,vx,vy-20,10,Math.PI,0,1.8,c); line(ctx,vx-9,vy-20,vx-11,vy-6,1.4,c); line(ctx,vx,vy-30,vx,vy-14,1.4,c); line(ctx,vx+9,vy-20,vx+11,vy-6,1.4,c);} }
}
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'到齐的石塔灯 '+n,226,40,'bold 17px sans-serif',C_HI);
   wave(ctx,196,10,442,C_DIM,2,5); wave(ctx,210,10,442,C_FAINT,2,4);
   for(i=0;i<6;i++){ var x=66+i*64; poly(ctx,[[x-9,178],[x+9,178],[x+5,128],[x-5,128]],2.2,i<n?C_HI:C_DIM,true); disc(ctx,x,116,6,i<n?C_HI:C_DIM); if(i<n)ring(ctx,x,116,13,1.5,'rgba(125,255,158,0.5)'); }
 } else if(kind==='guide'){ scene(ctx,3,104,196,C_HI,true); wave(ctx,206,10,442,C_DIM,2,5);
   beam(ctx,112,96,392,62); disc(ctx,392,62,6,C_HI); person(ctx,392,150,26,C_HI);
   textC(ctx,String(page.data.big||''),300,120,'bold 17px sans-serif',C_HI);
 } else { ring(ctx,226,66,26,2,'rgba(125,255,158,0.55)'); disc(ctx,226,66,4,C_MD);
   line(ctx,0,168,452,168,1.6,'rgba(64,255,94,0.4)');
   for(i=0;i<6;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],168,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,SX[i],126,38,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],190,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   wave(ctx,206,10,442,'rgba(64,255,94,0.55)',2.2,5); wave(ctx,218,10,442,C_FAINT,2,4);
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
