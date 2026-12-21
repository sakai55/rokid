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

var AUN=['Prawn Count','Surf Direction','Christmas Quiz','Cricket Steps','Pavlova Math',
 'Koala Count','Boomerang Direction','Barbie Quiz','Sand Steps','Lamington Math',
 'Kangaroo Count','Wave Direction','Outback Quiz','Beach Steps','Seafood Math',
 'Platypus Count','Santa Direction','Summer Quiz','BBQ Steps','Christmas Record'];
var AUP=[[58,66],[140,58],[226,54],[312,58],[394,66],[58,112],[140,106],[226,102],[312,106],[394,112],
 [58,154],[140,150],[226,148],[312,150],[394,154],[58,192],[140,190],[226,188],[312,190],[394,192]];
function auWrap(ctx,s,cx,y,size,color,bold,maxW,maxLines){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',ws=s.split(' '),i;
 for(i=0;i<ws.length;i++){ var t=cur?cur+' '+ws[i]:ws[i];
  if(textW(t,size)>maxW&&cur){lines.push(cur);cur=ws[i];}else cur=t; }
 if(cur)lines.push(cur); if(lines.length>maxLines)lines=lines.slice(0,maxLines);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+6),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+6); }
function auPlus(ctx,c){ line(ctx,12,-18,12,-8,2.6,c); line(ctx,7,-13,17,-13,2.6,c);
 line(ctx,15,-3,19,1,2.2,c); line(ctx,19,-3,15,1,2.2,c); }
function auArrow(ctx,c){ line(ctx,4,16,17,16,2.6,c);
 poly(ctx,[[14,11],[21,16],[14,21]],2.2,c,true); }
function auSteps(ctx,c){ poly(ctx,[[-18,17],[-18,7],[-6,7],[-6,-2],[5,-2],[5,-11],[18,-11]],2.3,c);
 disc(ctx,-12,2,2.6,c); disc(ctx,0,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-18,17,18,17,1.8,c); }
function auBoard(ctx,x,y,len,ang,c,w){ ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
 ctx.beginPath(); ctx.ellipse(0,0,6.4,len,0,0,Math.PI*2);
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 line(ctx,0,-len+4,0,len-4,1.6,c); ctx.restore(); }
function auGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var w=2.3,k;
 if(i===0){ arc(ctx,-2,2,14,Math.PI*0.55,Math.PI*1.95,w,c);
  arc(ctx,-2,2,8,Math.PI*0.55,Math.PI*1.9,2,c);
  for(k=0;k<5;k++){ var a=Math.PI*(0.7+k*0.3);
   line(ctx,-2+Math.cos(a)*8,2+Math.sin(a)*8,-2+Math.cos(a)*14,2+Math.sin(a)*14,1.8,c); }
  poly(ctx,[[10,-9],[20,-16],[17,-6],[21,-1],[11,0]],2.2,c,true);
  disc(ctx,-13,-8,2.2,c); line(ctx,-15,-10,-21,-18,2,c); line(ctx,-13,-11,-15,-20,2,c);
  disc(ctx,12,13,2.6,c); disc(ctx,3,17,2.6,c); disc(ctx,-7,16,2.6,c); }
 else if(i===1){ auBoard(ctx,-4,0,19,0.5,c,w);
  arc(ctx,-4,0,12,Math.PI*0.9,Math.PI*1.7,1.8,c);
  wave(ctx,19,-20,8,c,2,3); auArrow(ctx,c); }
 else if(i===2){ auBoard(ctx,-9,3,17,-0.42,c,2.2); auBoard(ctx,9,3,17,0.42,c,2.2);
  auBoard(ctx,0,1,19,0,c,w);
  disc(ctx,-8,-6,2.4,c); disc(ctx,8,-2,2.4,c); disc(ctx,0,8,2.4,c); disc(ctx,-4,14,2.2,c);
  poly(ctx,[[0,-24],[3,-19],[8,-19],[4,-15],[6,-10],[0,-13],[-6,-10],[-4,-15],[-8,-19],[-3,-19]],1.9,c,true);
  textC(ctx,'?',15,17,'bold 15px sans-serif',c); }
 else if(i===3){ poly(ctx,[[-14,14],[-2,-8],[4,-11],[14,8],[8,13]],w,c,true);
  line(ctx,3,-10,11,-20,3.2,c); line(ctx,-9,8,8,-4,1.7,c);
  for(k=0;k<3;k++){ line(ctx,-19+k*6,17,-19+k*6,2,2.4,c); }
  line(ctx,-20,0,-6,0,2,c); ring(ctx,15,14,5,2.2,c); disc(ctx,15,14,1.8,c); }
 else if(i===4){ arc(ctx,0,2,16,Math.PI,0,w,c); line(ctx,-16,2,16,2,w,c);
  wave(ctx,6,-15,15,c,2,3.4);
  disc(ctx,-9,-6,3.4,c); disc(ctx,0,-10,3.8,c); disc(ctx,9,-6,3.4,c);
  disc(ctx,-9,-6,1.4,'#000000'); disc(ctx,0,-10,1.6,'#000000'); disc(ctx,9,-6,1.4,'#000000');
  poly(ctx,[[-14,11],[14,11],[10,18],[-10,18]],2,c,true); auPlus(ctx,c); }
 else if(i===5){ ring(ctx,-13,-11,8,w,c); ring(ctx,13,-11,8,w,c);
  ring(ctx,-13,-11,3.6,1.8,c); ring(ctx,13,-11,3.6,1.8,c);
  ctx.beginPath(); ctx.ellipse(0,1,14,15,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,0,4.6,6.4,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
  disc(ctx,-8,-4,2,c); disc(ctx,8,-4,2,c);
  arc(ctx,0,9,6,Math.PI*0.2,Math.PI*0.8,2.2,c);
  disc(ctx,-14,16,2.6,c); disc(ctx,0,18,2.6,c); disc(ctx,14,16,2.6,c); }
 else if(i===6){ ctx.beginPath(); ctx.arc(0,6,17,Math.PI*1.08,Math.PI*1.92);
  ctx.strokeStyle=c; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0,6,17,Math.PI*1.08,Math.PI*1.92);
  ctx.strokeStyle='#000000'; ctx.lineWidth=1.8; ctx.stroke();
  disc(ctx,-16,-3,2.4,c); disc(ctx,16,-3,2.4,c); disc(ctx,0,-11,2.4,c);
  auArrow(ctx,c); }
 else if(i===7){ arc(ctx,0,-4,16,Math.PI,0,w,c); line(ctx,-16,-4,16,-4,w,c);
  line(ctx,0,-20,0,-25,2.6,c); disc(ctx,0,-27,2.4,c);
  for(k=0;k<3;k++) line(ctx,-11+k*11,-16,-11+k*11,-6,1.7,c);
  line(ctx,-13,4,13,4,2.4,c);
  line(ctx,-10,4,-15,18,2.4,c); line(ctx,10,4,15,18,2.4,c); line(ctx,0,4,0,18,2.2,c);
  textC(ctx,'?',0,17,'bold 14px sans-serif',c); }
 else if(i===8){ for(k=0;k<3;k++){ var fx=-13+k*12,fy=12-k*11;
   ctx.beginPath(); ctx.ellipse(fx,fy,4.6,7,0.35,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
   disc(ctx,fx+5,fy-7,1.9,c); disc(ctx,fx+8,fy-3,1.7,c); }
  poly(ctx,[[-20,-14],[-8,-14],[-10,-2],[-18,-2]],2.2,c,true);
  arc(ctx,-14,-14,6,Math.PI,0,2,c);
  for(k=0;k<6;k++) disc(ctx,-18+k*7,19,1.6,c); }
 else if(i===9){ poly(ctx,[[-14,-8],[2,-15],[16,-8],[0,-1]],w,c,true);
  poly(ctx,[[-14,-8],[0,-1],[0,15],[-14,8]],w,c,true);
  poly(ctx,[[0,-1],[16,-8],[16,8],[0,15]],w,c,true);
  for(k=0;k<8;k++) disc(ctx,-11+((k*7)%24),-9+((k*11)%22),1.7,c);
  auPlus(ctx,c); }
 else if(i===10){ arc(ctx,-4,4,14,Math.PI*0.75,Math.PI*2.05,w,c);
  line(ctx,-17,12,9,12,w,c);
  poly(ctx,[[6,-8],[13,-19],[17,-9],[11,-3]],2.2,c,true);
  disc(ctx,12,-12,1.9,c); poly(ctx,[[16,-13],[23,-10],[16,-7]],2,c,true);
  arc(ctx,-2,5,8,Math.PI*0.1,Math.PI*0.95,2,c);
  poly(ctx,[[-16,8],[-25,18],[-8,15]],2.2,c,true);
  line(ctx,2,13,10,19,2.6,c); line(ctx,-6,13,-4,19,2.4,c);
  disc(ctx,-18,-16,2.6,c); disc(ctx,-7,-19,2.6,c); }
 else if(i===11){ arc(ctx,-2,0,16,Math.PI*0.7,Math.PI*2.15,w,c);
  arc(ctx,-2,0,10,Math.PI*0.8,Math.PI*2.2,2.2,c);
  arc(ctx,-2,0,4.6,Math.PI*0.9,Math.PI*2.3,2,c);
  wave(ctx,18,-20,6,c,2.2,3.4); wave(ctx,11,-20,-2,c,1.8,2.8);
  disc(ctx,13,-14,2.4,c); disc(ctx,18,-7,2,c); auArrow(ctx,c); }
 else if(i===12){ poly(ctx,[[-20,13],[-14,-6],[-6,-13],[10,-13],[17,-5],[20,13]],w,c,true);
  line(ctx,-14,-6,17,-5,1.8,c); line(ctx,-10,4,18,4,1.8,c);
  ring(ctx,13,-17,5.4,2.2,c);
  for(k=0;k<5;k++){ var sa=k*Math.PI*2/5;
   line(ctx,13+Math.cos(sa)*7.4,-17+Math.sin(sa)*7.4,13+Math.cos(sa)*10,-17+Math.sin(sa)*10,1.8,c); }
  textC(ctx,'?',-4,11,'bold 15px sans-serif',c); }
 else if(i===13){ arc(ctx,-4,-8,17,Math.PI,0,w,c);
  for(k=-2;k<=2;k++) line(ctx,-4,-25,-4+k*8,-8+Math.abs(k)*2,1.7,c);
  line(ctx,-4,-8,-1,10,2.6,c);
  poly(ctx,[[-16,17],[-2,10],[12,17]],2.2,c,true);
  line(ctx,-13,17,9,17,2,c);
  ctx.beginPath(); ctx.ellipse(14,12,3.8,5.6,0.35,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(7,19,3.4,5,0.35,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
 else if(i===14){ poly(ctx,[[-19,0],[-6,-10],[9,-8],[19,0],[9,8],[-6,10]],w,c,true);
  poly(ctx,[[-19,0],[-25,-8],[-22,0],[-25,8]],2.2,c,true);
  disc(ctx,12,-2,2,c); arc(ctx,4,0,8,Math.PI*0.6,Math.PI*1.4,2,c);
  line(ctx,-12,-6,-12,6,1.8,c); line(ctx,-4,-8,-4,8,1.8,c);
  arc(ctx,-10,15,7,Math.PI,0,2.2,c); line(ctx,-17,15,17,15,2,c); auPlus(ctx,c); }
 else if(i===15){ ctx.beginPath(); ctx.ellipse(-2,2,15,9,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(15,0,8,4.6,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
  line(ctx,9,-3,21,-3,1.7,c); disc(ctx,7,-4,1.9,c);
  poly(ctx,[[-16,-2],[-25,-7],[-24,6],[-15,7]],2.2,c,true);
  line(ctx,-8,10,-11,16,2.6,c); line(ctx,6,10,9,16,2.6,c);
  wave(ctx,20,-20,18,c,1.8,2.6);
  disc(ctx,-16,-14,2.6,c); disc(ctx,-5,-17,2.6,c); }
 else if(i===16){ arc(ctx,-2,4,15,Math.PI*0.95,Math.PI*2.05,w,c);
  line(ctx,-17,6,13,6,w,c);
  poly(ctx,[[-15,-6],[8,-6],[-6,-22]],2.2,c,true);
  disc(ctx,-6,-24,3.6,c); disc(ctx,-9,-1,2.2,c); disc(ctx,3,-1,2.2,c);
  arc(ctx,-3,11,7,Math.PI*0.15,Math.PI*0.85,2.2,c);
  auArrow(ctx,c); }
 else if(i===17){ ring(ctx,0,-3,13,w,c);
  for(k=0;k<8;k++){ var ra=k*Math.PI/4;
   line(ctx,Math.cos(ra)*16,-3+Math.sin(ra)*16,Math.cos(ra)*20,-3+Math.sin(ra)*20,2.2,c); }
  poly(ctx,[[-11,-6],[-2,-6],[-3,1],[-10,1]],2.2,c,true);
  poly(ctx,[[2,-6],[11,-6],[10,1],[3,1]],2.2,c,true);
  line(ctx,-2,-5,2,-5,2.2,c);
  arc(ctx,0,6,6,Math.PI*0.2,Math.PI*0.8,2.2,c);
  textC(ctx,'?',0,21,'bold 14px sans-serif',c); }
 else if(i===18){ auSteps(ctx,c);
  arc(ctx,-12,-13,9,Math.PI,0,2.2,c); line(ctx,-21,-13,-3,-13,2.2,c);
  line(ctx,-12,-22,-12,-26,2.4,c); disc(ctx,-12,-28,2.2,c);
  steam(ctx,8,-14,10,c,1.9); }
 else { ctx.fillStyle=C_FILL; rr(ctx,-13,-17,26,34,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-13,-17,26,34,3); ctx.stroke();
  line(ctx,-6,-17,-6,17,2,c);
  auBoard(ctx,4,-6,9,0,c,2);
  disc(ctx,4,-6,2,c); disc(ctx,1,2,1.8,c); disc(ctx,7,3,1.8,c);
  line(ctx,-2,10,10,10,2,c); line(ctx,-2,15,7,15,2,c); }
 ctx.restore(); }
function auBack(ctx){ var i,k;
 ring(ctx,34,30,14,2.2,C_DIM); ring(ctx,34,30,8,1.5,C_FAINT);
 for(i=0;i<8;i++){ var a=i*Math.PI/4;
  line(ctx,34+Math.cos(a)*17,30+Math.sin(a)*17,34+Math.cos(a)*22,30+Math.sin(a)*22,1.8,C_DIM); }
 auBoard(ctx,202,26,21,-0.5,C_DIM,2.2); auBoard(ctx,250,26,21,0.5,C_DIM,2.2);
 auBoard(ctx,226,24,23,0,C_MD,2.4);
 disc(ctx,214,18,2.6,C_MD); disc(ctx,238,30,2.6,C_MD); disc(ctx,226,40,2.4,C_MD);
 poly(ctx,[[226,0],[229,5],[235,5],[231,9],[232,15],[226,11],[220,15],[221,9],[217,5],[223,5]],1.8,C_HI,true);
 arc(ctx,120,6,120,Math.PI*0.12,Math.PI*0.42,1.8,C_FAINT);
 arc(ctx,332,6,120,Math.PI*0.58,Math.PI*0.88,1.8,C_FAINT);
 for(i=0;i<5;i++){ disc(ctx,52+i*24,20+((i*7)%10),2.2,C_DIM);
  disc(ctx,308+i*24,20+((i*11)%10),2.2,C_DIM); }
 wave(ctx,44,8,150,C_FAINT,1.7,3); wave(ctx,44,302,444,C_FAINT,1.7,3);
 wave(ctx,86,8,96,C_FAINT,1.5,2.6); wave(ctx,86,356,444,C_FAINT,1.5,2.6);
 line(ctx,14,224,20,120,3.4,C_DIM);
 line(ctx,17,158,2,132,2.4,C_DIM); line(ctx,19,136,38,114,2.4,C_DIM);
 for(i=0;i<7;i++){ ring(ctx,8+((i*13)%26),104+((i*17)%34),6.4,1.7,C_DIM); }
 ring(ctx,21,96,7,2,C_MD); ring(ctx,9,90,5.4,1.8,C_MD); ring(ctx,33,90,5.4,1.8,C_MD);
 disc(ctx,21,97,2,C_MD);
 arc(ctx,434,150,16,Math.PI*0.8,Math.PI*2.05,2.6,C_DIM);
 line(ctx,420,162,444,162,2.6,C_DIM);
 poly(ctx,[[438,134],[444,122],[446,134]],2.2,C_DIM,true);
 disc(ctx,440,140,1.8,C_DIM);
 poly(ctx,[[424,158],[414,172],[432,168]],2.2,C_DIM,true);
 line(ctx,430,163,438,174,2.4,C_DIM);
 arc(ctx,36,206,24,Math.PI,0,2.2,C_DIM);
 for(k=-2;k<=2;k++) line(ctx,36,182,36+k*11,206-Math.abs(k)*3,1.6,C_DIM);
 line(ctx,36,206,40,224,2.4,C_DIM);
 poly(ctx,[[388,216],[424,204],[430,212],[396,224]],2.2,C_DIM,true);
 line(ctx,392,222,388,226,2.2,C_DIM); line(ctx,424,214,428,224,2.2,C_DIM);
 for(i=0;i<14;i++) disc(ctx,20+((i*67)%412),214+((i*13)%10),1.5,C_FAINT);
 wave(ctx,224,120,332,C_DIM,1.7,2.6); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='index'){ var sel=Math.max(0,Math.min(19,page._idx||0));
  auBack(ctx);
  for(i=0;i<20;i++){ var hot=i===sel,px=AUP[i][0],py=AUP[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath();
   ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT);
    beam(ctx,226,16,px,py-30); }
   auGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  var nm=AUN[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23);
  textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }
 else { var num=parseInt(String(kind).slice(1),10);
  if(!(num>=1&&num<=20))num=((page._idx||0)%20+20)+1; i=num-1;
  auBack(ctx);
  ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT);
  auGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=AUN[i],nw2=textW(nm2,12);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI);
  beam(ctx,188,112,246,112);
  var ey=auWrap(ctx,big||AUN[i],340,62,19,C_HI,true,196,3);
  auWrap(ctx,detail,340,ey+30,13,C_MD,false,196,4); }
 labels(ctx,page,list); errStamp(ctx,page); }
