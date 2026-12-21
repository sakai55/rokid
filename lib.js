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

var NAMES=['Laksa','Char Kway','Hokkien','Bak Chor','Fish Curry','Chk Rice'];
var SX=[44,118,192,266,340,414];
function topping(ctx,i,x,y,c,hot){ var w=hot?2.6:2;
 if(i===0){ arc(ctx,x-4,y-4,11,Math.PI*0.75,Math.PI*2.25,3,c); arc(ctx,x-4,y-4,6,Math.PI*0.8,Math.PI*2.1,2,c);
   line(ctx,x+5,y-13,x+14,y-20,2,c); line(ctx,x+5,y-11,x+15,y-12,2,c); disc(ctx,x+3,y-12,2.2,c);
   ring(ctx,x+13,y+2,6,w,c); disc(ctx,x+13,y+2,2.4,c); }
 else if(i===1){ for(var k=0;k<4;k++) poly(ctx,[[x-18,y-8+k*5],[x-6,y-13+k*5],[x+5,y-7+k*5],[x+18,y-12+k*5]],2.4,c);
   disc(ctx,x-13,y-11,2.6,c); disc(ctx,x+12,y-4,2.6,c); line(ctx,x-2,y-15,x+4,y-6,2,c); }
 else if(i===2){ for(var k2=-2;k2<=2;k2++) arc(ctx,x+k2*7,y-3,7,Math.PI,0,2.2,c);
   ring(ctx,x-14,y-12,5,w,c); ring(ctx,x+14,y-11,5,w,c); disc(ctx,x,y-14,2.6,c); disc(ctx,x-7,y+3,2.2,c); disc(ctx,x+8,y+3,2.2,c); }
 else if(i===3){ for(var k3=0;k3<9;k3++) disc(ctx,x-16+(k3%3)*15,y-12+Math.floor(k3/3)*7,2.7,c);
   arc(ctx,x+13,y-13,7,Math.PI,0,w,c); line(ctx,x+13,y-13,x+13,y-5,2.4,c);
   poly(ctx,[[x-19,y+2],[x-12,y-5],[x-5,y+2]],2,c,true); }
 else if(i===4){ poly(ctx,[[x-20,y+3],[x-8,y-13],[x+9,y-10],[x+20,y+2],[x+8,y+6],[x-10,y+6]],w,c,true);
   disc(ctx,x-11,y-5,2.8,c); arc(ctx,x-3,y-2,7,-1.1,1.1,2,c);
   poly(ctx,[[x+18,y+1],[x+27,y-8],[x+26,y+7]],2,c,true);
   for(var k4=0;k4<4;k4++) disc(ctx,x-2+k4*6,y+1,1.8,c); }
 else { for(var k5=0;k5<4;k5++){ ctx.beginPath(); ctx.ellipse(x-14+k5*9,y-7+(k5%2)*4,7,4.5,-0.45,0,Math.PI*2);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
   ring(ctx,x+15,y+2,6,2,c); ring(ctx,x+15,y+2,3,1.6,c); line(ctx,x-19,y+5,x+5,y+5,2,c); } }
function bowl(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1;
 ctx.beginPath(); ctx.ellipse(x,y,30*s,8*s,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 poly(ctx,[[x-29*s,y+2*s],[x+29*s,y+2*s],[x+19*s,y+24*s],[x-19*s,y+24*s]],w,c);
 arc(ctx,x,y+24*s,19*s,0,Math.PI,1.8,c);
 line(ctx,x-13*s,y+29*s,x+13*s,y+29*s,w,c);
 ctx.beginPath(); ctx.ellipse(x,y-1*s,23*s,5.5*s,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.5; ctx.stroke();
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y); topping(ctx,i,x,y,c,hot); ctx.restore();
 if(hot){ steam(ctx,x-13*s,y-24*s,24*s,C_MD,2.2); steam(ctx,x+12*s,y-26*s,28*s,C_MD,2.2); } }
function stall(ctx){ var k;
 for(k=0;k<12;k++){ var x=18+k*36; poly(ctx,[[x,58],[x+18,40],[x+36,58]],2,k%2?C_DIM:C_MD);
   arc(ctx,x+18,58,18,0,Math.PI,2,k%2?C_DIM:C_MD); }
 line(ctx,14,40,438,40,3,C_MD); line(ctx,24,58,24,198,3,C_DIM); line(ctx,428,58,428,198,3,C_DIM);
 ring(ctx,226,82,19,2.4,C_MD); ring(ctx,226,82,13,1.6,C_FAINT);
 arc(ctx,222,84,8,Math.PI*0.8,Math.PI*2.2,2.6,C_HI); line(ctx,228,76,237,69,2,C_HI);
 line(ctx,226,63,226,52,2,C_DIM);
 line(ctx,16,184,436,184,3.4,C_MD); line(ctx,28,184,28,214,2.6,C_DIM); line(ctx,424,184,424,214,2.6,C_DIM);
 line(ctx,28,202,424,202,1.8,C_FAINT);
 for(k=0;k<9;k++) line(ctx,62+k*42,184,62+k*42,202,1.3,C_FAINT);
 line(ctx,34,128,58,154,2.6,C_MD); arc(ctx,62,158,10,Math.PI*0.1,Math.PI*1.15,2.6,C_MD);
 line(ctx,398,112,424,148,2.4,C_MD); line(ctx,408,108,430,142,2.4,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,'Bowls watched '+n,226,30,'bold 17px sans-serif',C_HI); stall(ctx);
   for(i=0;i<6;i++){ var lit=i<n; bowl(ctx,i,SX[i],146,0.82,lit?C_HI:C_DIM,lit);
     if(lit)disc(ctx,SX[i],196,3.6,C_HI);
     textC(ctx,NAMES[i],SX[i],216,lit?'bold 11px sans-serif':'10px sans-serif',lit?C_HI:C_MD); }
 } else if(kind==='watch'){ var sel=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
   line(ctx,54,196,398,196,3.2,C_MD); line(ctx,76,196,76,216,2.6,C_DIM); line(ctx,376,196,376,216,2.6,C_DIM);
   bowl(ctx,sel,206,140,2.15,C_HI,true);
   line(ctx,300,42,252,112,3,C_HI); line(ctx,324,48,268,112,3,C_HI);
   for(i=0;i<6;i++){ var fx=238+i*7; poly(ctx,[[fx,66],[fx-4,86],[fx+3,104],[fx-2,124]],2.2,'rgba(125,255,158,0.75)'); }
   arc(ctx,258,62,17,Math.PI,0,2.4,C_HI);
   steam(ctx,128,104,34,C_MD,2.4); steam(ctx,292,96,30,C_MD,2.2);
   ring(ctx,206,146,82,1.4,'rgba(125,255,158,0.4)');
   textC(ctx,NAMES[sel],206,218,'bold 12px sans-serif',C_HI);
 } else { var hot=page._idx||0; stall(ctx);
   textC(ctx,String(page.data.big||''),226,26,'bold 17px sans-serif',C_HI);
   beam(ctx,226,84,SX[hot],112); disc(ctx,SX[hot],112,4.2,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot;
     if(isHot){ ctx.beginPath(); ctx.ellipse(SX[i],172,34,9,0,0,Math.PI*2);
       ctx.strokeStyle='rgba(125,255,158,0.55)'; ctx.lineWidth=1.8; ctx.stroke(); }
     bowl(ctx,i,SX[i],isHot?138:144,isHot?0.95:0.82,isHot?C_HI:C_DIM,isHot);
     textC(ctx,NAMES[i],SX[i],216,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
