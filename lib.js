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

var NAMES=['Turkey Count','Pumpkin Direction','Cranberry Quiz','Corn Count','Pilgrim Steps','Pie Colour','Harvest Rhythm','Thankful Words','Stuffing Count','Leaf Colour','Turkey Math','Corn Maze','Pie Steps','Football Quiz','Apple Count','Parade Order','Gravy Count','Fall Taste','Turkey Trot','Record Book'];
function glyph(ctx,i,x,y,r,c){ var w=Math.max(1.8,r*0.14);
 if(i===0||i===10||i===18){ for(var k=-2;k<=2;k++){ var a=-Math.PI/2+k*0.42;
     line(ctx,x,y+r*0.2,x+Math.cos(a)*r,y+r*0.2+Math.sin(a)*r,w,c);
     disc(ctx,x+Math.cos(a)*r,y+r*0.2+Math.sin(a)*r,r*0.16,c); }
   ctx.beginPath(); ctx.ellipse(x,y+r*0.35,r*0.52,r*0.44,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,x,y-r*0.28,r*0.3,w,c); disc(ctx,x-r*0.1,y-r*0.34,r*0.07,c); disc(ctx,x+r*0.1,y-r*0.34,r*0.07,c);
   poly(ctx,[[x-r*0.12,y-r*0.18],[x+r*0.12,y-r*0.18],[x,y-r*0.02]],w,c,true);
   if(i===10){ line(ctx,x+r*0.95,y-r*0.5,x+r*0.95,y-r*0.05,w,c); line(ctx,x+r*0.72,y-r*0.28,x+r*1.18,y-r*0.28,w,c); }
   if(i===18){ line(ctx,x-r*0.3,y+r*0.78,x-r*0.3,y+r*1.05,w,c); line(ctx,x+r*0.3,y+r*0.78,x+r*0.3,y+r*1.05,w,c);
     line(ctx,x-r*0.48,y+r*1.05,x-r*0.12,y+r*1.05,w,c); line(ctx,x+r*0.12,y+r*1.05,x+r*0.48,y+r*1.05,w,c); } }
 else if(i===1||i===12){ ctx.beginPath(); ctx.ellipse(x,y+r*0.15,r*0.85,r*0.68,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,y+r*0.15,r*0.45,r*0.68,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w*0.8; ctx.stroke();
   line(ctx,x,y+r*0.15-r*0.68,x,y+r*0.15+r*0.68,w*0.8,c);
   poly(ctx,[[x-r*0.12,y-r*0.5],[x+r*0.2,y-r*0.95],[x+r*0.34,y-r*0.5]],w,c);
   if(i===12){ disc(ctx,x-r*0.95,y+r*0.95,r*0.16,c); disc(ctx,x+r*0.95,y+r*0.95,r*0.16,c); } }
 else if(i===2){ ring(ctx,x-r*0.4,y+r*0.3,r*0.42,w,c); ring(ctx,x+r*0.42,y+r*0.3,r*0.42,w,c); ring(ctx,x,y-r*0.28,r*0.44,w,c);
   disc(ctx,x-r*0.4,y+r*0.3,r*0.12,c); disc(ctx,x+r*0.42,y+r*0.3,r*0.12,c); disc(ctx,x,y-r*0.28,r*0.12,c);
   line(ctx,x,y-r*0.7,x+r*0.3,y-r*1.0,w,c); arc(ctx,x+r*0.55,y-r*0.9,r*0.3,Math.PI*0.8,Math.PI*1.9,w,c); }
 else if(i===3||i===11){ ctx.beginPath(); ctx.ellipse(x,y-r*0.1,r*0.42,r*0.85,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   for(var k2=-2;k2<=2;k2++) line(ctx,x-r*0.4,y+k2*r*0.32-r*0.1,x+r*0.4,y+k2*r*0.32-r*0.1,w*0.7,c);
   line(ctx,x,y-r*0.95,x,y+r*0.75,w*0.7,c);
   poly(ctx,[[x-r*0.4,y+r*0.4],[x-r*0.95,y+r*1.0],[x-r*0.1,y+r*0.8]],w,c);
   poly(ctx,[[x+r*0.4,y+r*0.4],[x+r*0.95,y+r*1.0],[x+r*0.1,y+r*0.8]],w,c);
   if(i===11){ line(ctx,x-r*1.05,y-r*0.9,x-r*1.05,y+r*0.2,w,c); line(ctx,x-r*1.05,y-r*0.9,x-r*0.6,y-r*0.9,w,c);
     line(ctx,x+r*1.05,y-r*0.2,x+r*1.05,y+r*0.9,w,c); line(ctx,x+r*0.6,y+r*0.9,x+r*1.05,y+r*0.9,w,c); } }
 else if(i===4){ poly(ctx,[[x-r*0.55,y+r*0.5],[x-r*0.45,y-r*0.75],[x+r*0.45,y-r*0.75],[x+r*0.55,y+r*0.5]],w,c,true);
   line(ctx,x-r*0.95,y+r*0.5,x+r*0.95,y+r*0.5,w*1.3,c);
   poly(ctx,[[x-r*0.5,y+r*0.18],[x+r*0.5,y+r*0.18],[x+r*0.52,y+r*0.42],[x-r*0.52,y+r*0.42]],w*0.8,c,true);
   poly(ctx,[[x-r*0.18,y+r*0.18],[x+r*0.18,y+r*0.18],[x+r*0.18,y+r*0.42],[x-r*0.18,y+r*0.42]],w,c,true); }
 else if(i===5){ poly(ctx,[[x,y-r*0.2],[x-r*0.95,y+r*0.55],[x+r*0.95,y+r*0.55]],w,c,true);
   arc(ctx,x,y+r*0.55,r*0.95,0,Math.PI,w,c);
   for(var k3=-2;k3<=2;k3++) disc(ctx,x+k3*r*0.34,y+r*0.32-Math.abs(k3)*r*0.06,r*0.11,c);
   disc(ctx,x,y-r*0.45,r*0.2,c); }
 else if(i===6){ disc(ctx,x-r*0.45,y+r*0.55,r*0.3,c); disc(ctx,x+r*0.55,y+r*0.35,r*0.3,c);
   line(ctx,x-r*0.18,y+r*0.5,x-r*0.18,y-r*0.75,w,c); line(ctx,x+r*0.82,y+r*0.3,x+r*0.82,y-r*0.95,w,c);
   poly(ctx,[[x-r*0.18,y-r*0.75],[x+r*0.82,y-r*0.95],[x+r*0.82,y-r*0.6],[x-r*0.18,y-r*0.4]],w,c,true); }
 else if(i===7){ ctx.beginPath(); ctx.ellipse(x,y-r*0.15,r*0.9,r*0.62,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[x-r*0.3,y+r*0.42],[x-r*0.45,y+r*0.95],[x+r*0.1,y+r*0.45]],w,c);
   line(ctx,x-r*0.55,y-r*0.3,x+r*0.55,y-r*0.3,w*0.8,c); line(ctx,x-r*0.4,y-r*0.02,x+r*0.4,y-r*0.02,w*0.8,c);
   disc(ctx,x+r*0.62,y-r*0.52,r*0.14,c); }
 else if(i===8){ arc(ctx,x,y-r*0.1,r*0.9,0,Math.PI,w,c); line(ctx,x-r*0.9,y-r*0.1,x+r*0.9,y-r*0.1,w,c);
   line(ctx,x-r*0.4,y+r*0.85,x+r*0.4,y+r*0.85,w,c);
   disc(ctx,x-r*0.4,y-r*0.32,r*0.24,c); disc(ctx,x+r*0.1,y-r*0.45,r*0.27,c); disc(ctx,x+r*0.55,y-r*0.3,r*0.22,c);
   steam(ctx,x-r*0.3,y-r*0.75,r*0.5,c,w*0.8); steam(ctx,x+r*0.35,y-r*0.75,r*0.5,c,w*0.8); }
 else if(i===9){ poly(ctx,[[x,y-r*0.95],[x+r*0.7,y-r*0.25],[x+r*0.35,y+r*0.35],[x,y+r*0.75],[x-r*0.35,y+r*0.35],[x-r*0.7,y-r*0.25]],w,c,true);
   line(ctx,x,y-r*0.8,x,y+r*1.0,w*0.8,c);
   line(ctx,x,y-r*0.2,x+r*0.45,y-r*0.5,w*0.7,c); line(ctx,x,y-r*0.2,x-r*0.45,y-r*0.5,w*0.7,c);
   line(ctx,x,y+r*0.25,x+r*0.32,y+r*0.02,w*0.7,c); line(ctx,x,y+r*0.25,x-r*0.32,y+r*0.02,w*0.7,c); }
 else if(i===13){ ctx.beginPath(); ctx.ellipse(x,y,r*1.0,r*0.58,0.6,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   line(ctx,x-r*0.35,y+r*0.2,x+r*0.35,y-r*0.2,w*0.8,c);
   for(var k4=-1;k4<=1;k4++) line(ctx,x+k4*r*0.24-r*0.08,y-k4*r*0.14+r*0.12,x+k4*r*0.24+r*0.08,y-k4*r*0.14-r*0.12,w*0.8,c); }
 else if(i===14){ arc(ctx,x-r*0.32,y-r*0.05,r*0.55,Math.PI*0.7,Math.PI*1.95,w,c);
   arc(ctx,x+r*0.32,y-r*0.05,r*0.55,Math.PI*1.05,Math.PI*0.3,w,c);
   arc(ctx,x,y+r*0.25,r*0.72,Math.PI*0.05,Math.PI*0.95,w,c);
   line(ctx,x,y-r*0.45,x+r*0.18,y-r*0.9,w,c);
   arc(ctx,x+r*0.55,y-r*0.8,r*0.32,Math.PI*0.9,Math.PI*2.1,w,c); }
 else if(i===15){ ctx.beginPath(); ctx.ellipse(x,y-r*0.25,r*0.72,r*0.85,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   line(ctx,x-r*0.72,y-r*0.25,x+r*0.72,y-r*0.25,w*0.7,c);
   poly(ctx,[[x-r*0.25,y+r*0.58],[x+r*0.25,y+r*0.58],[x,y+r*0.85]],w,c,true);
   line(ctx,x-r*0.3,y+r*0.85,x-r*0.3,y+r*1.1,w*0.8,c); line(ctx,x+r*0.3,y+r*0.85,x+r*0.3,y+r*1.1,w*0.8,c);
   disc(ctx,x,y-r*0.55,r*0.16,c); }
 else if(i===16){ arc(ctx,x,y,r*0.85,0,Math.PI,w,c); line(ctx,x-r*0.85,y,x+r*0.85,y,w,c);
   poly(ctx,[[x+r*0.8,y-r*0.1],[x+r*1.15,y-r*0.35],[x+r*0.95,y+r*0.15]],w,c);
   arc(ctx,x-r*0.85,y-r*0.05,r*0.3,Math.PI*0.5,Math.PI*1.5,w,c);
   line(ctx,x-r*0.35,y+r*0.82,x+r*0.35,y+r*0.82,w,c);
   wave(ctx,x-r*0.6,y-r*0.28,x+r*0.6,c,w*0.8,r*0.1); }
 else if(i===17){ line(ctx,x-r*0.9,y+r*0.7,x+r*0.5,y-r*0.7,w*1.2,c);
   ctx.beginPath(); ctx.ellipse(x+r*0.68,y-r*0.82,r*0.42,r*0.26,-0.7,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   disc(ctx,x-r*0.55,y-r*0.55,r*0.2,c); disc(ctx,x+r*0.05,y+r*0.55,r*0.16,c);
   arc(ctx,x-r*0.2,y+r*0.1,r*0.55,Math.PI*0.2,Math.PI*1.1,w*0.8,c); }
 else { poly(ctx,[[x-r*0.65,y-r*0.85],[x+r*0.65,y-r*0.85],[x+r*0.65,y+r*0.9],[x-r*0.65,y+r*0.9]],w,c,true);
   line(ctx,x-r*0.65,y-r*0.85,x-r*0.65,y+r*0.9,w*1.4,c);
   line(ctx,x-r*0.35,y-r*0.45,x+r*0.4,y-r*0.45,w*0.8,c);
   line(ctx,x-r*0.35,y-r*0.05,x+r*0.4,y-r*0.05,w*0.8,c);
   line(ctx,x-r*0.35,y+r*0.35,x+r*0.15,y+r*0.35,w*0.8,c);
   disc(ctx,x+r*0.38,y+r*0.6,r*0.17,c); } }
function horn(ctx,cx,cy,s,c){ ctx.save(); ctx.translate(cx,cy); ctx.scale(s,s); ctx.rotate(-0.62);
 poly(ctx,[[0,-52],[86,26],[30,44],[-6,18]],2.6,c);
 poly(ctx,[[8,-30],[62,22],[30,32],[2,10]],1.8,c);
 poly(ctx,[[20,-8],[46,18],[28,22],[12,4]],1.6,c);
 ctx.beginPath(); ctx.ellipse(0,-52,30,13,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=3; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(0,-52,20,8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
 ctx.restore(); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='index'){ horn(ctx,96,150,1.25,C_MD);
   glyph(ctx,0,66,66,26,C_HI); glyph(ctx,1,118,52,20,C_MD); glyph(ctx,3,150,84,18,C_MD);
   var hot=page._idx||0;
   for(i=0;i<20;i++){ var col=i%5,row=(i/5)|0;
     var x=212+col*52+(row%2)*10, y=66+row*44;
     if(i===hot){ ring(ctx,x,y,26,1.6,'rgba(125,255,158,0.6)'); glyph(ctx,i,x,y-4,21,C_HI); }
     else glyph(ctx,i,x,y,15,C_DIM); }
   beam(ctx,150,96,212+(hot%5)*52+((hot/5|0)%2)*10,66+(hot/5|0)*44-28);
   textC(ctx,String(page.data.big||NAMES[hot]),300,30,'bold 17px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),226,220,'10px sans-serif',C_MD);
 } else { var gi=Math.max(0,Math.min(19,(parseInt(kind.slice(1),10)||1)-1));
   horn(ctx,78,168,0.95,C_DIM);
   glyph(ctx,0,52,84,18,C_DIM); glyph(ctx,1,96,66,15,C_DIM); glyph(ctx,9,124,100,14,C_DIM);
   ring(ctx,292,118,74,1.6,'rgba(125,255,158,0.5)');
   ring(ctx,292,118,64,1.2,C_FAINT);
   glyph(ctx,gi,292,112,52,C_HI);
   textC(ctx,NAMES[gi],292,208,'bold 13px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),292,34,'bold 19px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),120,222,'10px sans-serif',C_MD);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
