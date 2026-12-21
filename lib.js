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

var NAMES=['大闸蟹','梭子蟹','青蟹','花蟹','面包蟹','毛蟹'];
function crab(ctx,i,x,y,r,c,hot){ var w=hot?2.8:2;
 ctx.beginPath(); ctx.ellipse(x,y,r,r*0.72,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 arc(ctx,x,y,r*0.55,Math.PI*1.1,Math.PI*1.9,1.6,c);
 disc(ctx,x-r*0.22,y-r*0.5,2.6,c); disc(ctx,x+r*0.22,y-r*0.5,2.6,c);
 for(var s=-1;s<=1;s+=2){ ring(ctx,x+s*r*1.05,y-r*0.55,r*0.34,w,c); line(ctx,x+s*r*0.8,y-r*0.3,x+s*r*0.95,y-r*0.45,w,c);
   for(var k=0;k<3;k++){ var ly=y-r*0.1+k*r*0.34; poly(ctx,[[x+s*r*0.9,ly],[x+s*r*1.35,ly-r*0.22],[x+s*r*1.5,ly+r*0.24]],1.8,c); } }
 if(i===3){ disc(ctx,x-r*0.4,y,2.4,c); disc(ctx,x+r*0.42,y+r*0.2,2.4,c); disc(ctx,x,y-r*0.34,2.4,c); }
 if(i===5){ for(var k2=-2;k2<=2;k2++) line(ctx,x+k2*r*0.3,y+r*0.6,x+k2*r*0.36,y+r*0.86,1.6,c); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'出笼的螃蟹 '+n,226,38,'bold 17px sans-serif',C_HI);
   ring(ctx,226,146,66,2.6,C_DIM); ring(ctx,226,146,52,1.6,C_FAINT);
   for(i=0;i<6;i++){ var a=i*Math.PI/3+0.5; crab(ctx,i,226+Math.cos(a)*40,146+Math.sin(a)*34,15,i<n?C_HI:C_DIM,i<n); }
 } else if(kind==='watch'){ for(var t=0;t<3;t++){ var y=196-t*34; poly(ctx,[[96,y],[356,y],[344,y-26],[108,y-26]],2.4,t===2?C_MD:C_DIM,true); for(var k=0;k<7;k++)line(ctx,126+k*34,y-4,126+k*34,y-22,1.4,C_FAINT); }
   crab(ctx,page._idx||0,226,96,44,C_HI,true);
   for(i=-2;i<=2;i++) steam(ctx,226+i*48,58-Math.abs(i)*4,30,C_MD,2.4);
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
 } else { ctx.beginPath(); ctx.ellipse(226,132,196,88,0,0,Math.PI*2); ctx.strokeStyle=C_DIM; ctx.lineWidth=2.6; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(226,132,180,76,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
   for(var k2=0;k2<9;k2++) line(ctx,66+k2*40,58,66+k2*40,206,1.2,C_FAINT);
   for(i=0;i<6;i++){ var x=116+(i%3)*110,y=i<3?94:164,hot=i===(page._idx||0);
     crab(ctx,i,x,y,hot?22:19,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,x,y,34,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],x,y+36,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
