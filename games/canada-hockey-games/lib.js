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

var HK_NAMES=['Puck Count','Slapshot Direction','Hockey Quiz','Skate Steps','Penalty Math',
 'Stick Count','Goalie Direction','Rink Quiz','Zamboni Steps','Score Math',
 'Jersey Count','Faceoff Direction','Team Quiz','Warmup Steps','Ticket Math',
 'Snow Count','Overtime Direction','Trophy Quiz','Fan Steps','Hockey Record'];
var HK_POS=[[58,48],[140,48],[226,48],[312,48],[394,48],[58,88],[140,88],[226,88],[312,88],[394,88],
 [58,128],[140,128],[226,128],[312,128],[394,128],[58,168],[140,168],[226,168],[312,168],[394,168]];
function hkLeaf(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-14],[3,-7],[8,-11],[7,-4],[13,-6],[9,0],[14,2],[7,4],[9,9],[3,6],[2,13],[-2,13],
  [-3,6],[-9,9],[-7,4],[-14,2],[-9,0],[-13,-6],[-7,-4],[-8,-11],[-3,-7]],1.9,c,true); ctx.restore(); }
function hkPuck(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.save(); ctx.scale(1,0.42); ring(ctx,0,-4,13,2.3,c); ctx.restore();
 line(ctx,-13,-4,-13,3,2.3,c); line(ctx,13,-4,13,3,2.3,c);
 ctx.save(); ctx.scale(1,0.42); arc(ctx,0,7,13,Math.PI*0.05,Math.PI*0.95,2.3,c); ctx.restore();
 arc(ctx,0,-5,7,Math.PI*1.1,Math.PI*1.7,1.7,c); ctx.restore(); }
function hkStick(ctx,x,y,flip,c){ line(ctx,x,y-16,x+flip*7,y+9,3,c);
 poly(ctx,[[x+flip*7,y+9],[x+flip*19,y+9],[x+flip*19,y+15],[x+flip*5,y+15]],2.3,c,true);
 line(ctx,x-flip*2,y-13,x+flip*2,y-10,2,c); }
function hkSkate(ctx,c){ poly(ctx,[[-13,-16],[3,-16],[5,-4],[16,3],[16,9],[-13,9]],2.3,c,true);
 line(ctx,-13,-8,4,-8,1.8,c); line(ctx,-6,-16,-5,-8,1.7,c); line(ctx,1,-16,2,-8,1.7,c);
 line(ctx,-10,9,-10,14,2.2,c); line(ctx,11,9,11,14,2.2,c);
 line(ctx,-17,16,18,16,2.8,c); poly(ctx,[[18,16],[22,12],[22,16]],2,c,true); }
function hkPlus(ctx,c){ line(ctx,12,-18,12,-8,2.8,c); line(ctx,7,-13,17,-13,2.8,c);
 line(ctx,15,-3,19,1,2.3,c); line(ctx,19,-3,15,1,2.3,c); }
function hkArrow(ctx,x,y,c){ line(ctx,x-12,y,x+9,y,2.8,c);
 poly(ctx,[[7,y-6],[17,y],[7,y+6]],2.4,c,true); }
function hkSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function hkJersey(ctx,c){ poly(ctx,[[-7,-15],[-17,-9],[-13,2],[-8,0],[-8,16],[8,16],[8,0],[13,2],[17,-9],[7,-15]],2.3,c,true);
 arc(ctx,0,-15,7,Math.PI*0.05,Math.PI*0.95,2.1,c);
 line(ctx,-8,9,8,9,1.9,c); line(ctx,-14,-3,-9,-5,1.7,c); line(ctx,14,-3,9,-5,1.7,c);
 hkLeaf(ctx,0,1,0.55,c); }
function hkGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  hkPuck(ctx,-6,8,0.95,c); hkPuck(ctx,8,0,0.85,c); hkPuck(ctx,-4,-9,0.75,c);
  disc(ctx,14,-13,2.4,c); disc(ctx,17,-5,2.2,c); disc(ctx,-16,-14,2.2,c);
 }else if(i===1){ hkStick(ctx,-14,-2,1,c); hkPuck(ctx,4,12,0.62,c); hkArrow(ctx,4,-13,c);
  line(ctx,-2,4,8,-2,1.8,c); line(ctx,2,8,12,3,1.8,c);
 }else if(i===2){ arc(ctx,0,-2,16,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-16,0,16,0,w,c);
  line(ctx,-16,0,-13,12,2.2,c); line(ctx,16,0,13,12,2.2,c); line(ctx,-13,12,13,12,2,c);
  for(k=0;k<3;k++) line(ctx,-10+k*10,1,-10+k*10,11,1.6,c);
  hkLeaf(ctx,0,-10,0.5,c); textC(ctx,'?',0,24,'bold 15px sans-serif',c);
 }else if(i===3){ hkSteps(ctx,c); ctx.save(); ctx.translate(-7,-13); ctx.scale(0.62,0.62); hkSkate(ctx,c); ctx.restore();
 }else if(i===4){ poly(ctx,[[-19,-6],[8,-6],[8,14],[-19,14]],w,c,true);
  line(ctx,-19,3,8,3,1.9,c); for(k=0;k<3;k++) line(ctx,-13+k*8,-6,-13+k*8,14,1.6,c);
  arc(ctx,-6,-13,7,Math.PI,0,2.1,c); line(ctx,-13,-13,1,-13,2.1,c); disc(ctx,-6,-16,2.4,c); hkPlus(ctx,c);
 }else if(i===5){ hkStick(ctx,-17,-3,1,c); hkStick(ctx,-4,-5,1,c); hkStick(ctx,9,-3,1,c);
  disc(ctx,-14,-19,2.2,c); disc(ctx,0,-20,2.2,c); disc(ctx,14,-19,2.2,c);
 }else if(i===6){ poly(ctx,[[-13,-16],[13,-16],[15,2],[6,17],[-6,17],[-15,2]],w,c,true);
  line(ctx,-13,-7,13,-7,2,c); line(ctx,-13,1,13,1,1.8,c);
  for(k=0;k<4;k++) line(ctx,-9+k*6,-16,-9+k*6,8,1.5,c);
  disc(ctx,-6,-11,2.2,c); disc(ctx,6,-11,2.2,c); hkArrow(ctx,2,21,c);
 }else if(i===7){ rr(ctx,-19,-13,38,26,9); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  line(ctx,0,-13,0,13,2,c); line(ctx,-10,-13,-10,13,1.6,c); line(ctx,10,-13,10,13,1.6,c);
  ring(ctx,0,0,6,1.9,c); disc(ctx,-14,-6,2,c); disc(ctx,14,6,2,c);
  textC(ctx,'?',0,24,'bold 15px sans-serif',c);
 }else if(i===8){ poly(ctx,[[-18,8],[-18,-6],[-4,-6],[-1,-15],[12,-15],[17,-6],[18,8]],w,c,true);
  poly(ctx,[[1,-13],[10,-13],[13,-7],[1,-7]],1.9,c,true);
  line(ctx,-18,1,18,1,1.9,c); hkLeaf(ctx,-10,-1,0.42,c);
  ring(ctx,-11,12,5,2.2,c); ring(ctx,11,12,5,2.2,c); disc(ctx,-11,12,1.8,c); disc(ctx,11,12,1.8,c);
  line(ctx,-20,17,20,17,1.8,c); disc(ctx,16,-18,2.2,c);
 }else if(i===9){ poly(ctx,[[-18,-15],[18,-15],[18,8],[-18,8]],w,c,true);
  line(ctx,-18,-7,18,-7,1.9,c); textC(ctx,'3-2',-4,3,'bold 13px sans-serif',c);
  line(ctx,-12,8,-12,16,2.4,c); line(ctx,12,8,12,16,2.4,c); hkPlus(ctx,c);
 }else if(i===10){ hkJersey(ctx,c); disc(ctx,-16,-16,2.3,c); disc(ctx,16,-16,2.3,c);
  disc(ctx,-17,13,2.1,c); disc(ctx,17,13,2.1,c);
 }else if(i===11){ ring(ctx,0,-4,15,w,c); disc(ctx,0,-4,3,c);
  disc(ctx,-10,-12,2.4,c); disc(ctx,10,-12,2.4,c); disc(ctx,-10,4,2.4,c); disc(ctx,10,4,2.4,c);
  hkStick(ctx,-19,2,1,c); hkStick(ctx,19,2,-1,c); hkArrow(ctx,0,17,c);
 }else if(i===12){ poly(ctx,[[-14,-16],[14,-16],[14,2],[0,17],[-14,2]],w,c,true);
  poly(ctx,[[-10,-12],[10,-12],[10,1],[0,12],[-10,1]],1.7,c,true);
  hkLeaf(ctx,0,-5,0.62,c); textC(ctx,'?',0,24,'bold 14px sans-serif',c);
 }else if(i===13){ hkSteps(ctx,c); ring(ctx,-11,-16,5,2.2,c);
  line(ctx,-11,-11,-8,-2,2.6,c); line(ctx,-8,-2,-15,5,2.3,c); line(ctx,-8,-2,-1,4,2.3,c);
  line(ctx,-10,-8,-19,-14,2.3,c); line(ctx,-10,-8,0,-13,2.3,c);
 }else if(i===14){ poly(ctx,[[-19,-10],[19,-10],[19,10],[-19,10]],w,c,true);
  arc(ctx,-19,0,5,Math.PI*1.5,Math.PI*2.5,2.1,c); arc(ctx,19,0,5,Math.PI*0.5,Math.PI*1.5,2.1,c);
  line(ctx,6,-10,6,10,1.8,c); hkLeaf(ctx,-6,0,0.6,c); disc(ctx,12,-4,2,c); disc(ctx,12,4,2,c); hkPlus(ctx,c);
 }else if(i===15){ for(k=0;k<3;k++){ var fx=-12+k*12,fy=-9+(k%2)*13;
   for(var a=0;a<6;a++){ var t=a*Math.PI/3;
    line(ctx,fx,fy,fx+Math.cos(t)*7,fy+Math.sin(t)*7,1.9,c); } disc(ctx,fx,fy,1.9,c); }
  arc(ctx,0,16,18,Math.PI,0,2.2,c); line(ctx,-18,16,18,16,2,c);
  disc(ctx,-16,-16,2.2,c); disc(ctx,16,-15,2.2,c); disc(ctx,2,8,2.2,c);
 }else if(i===16){ ring(ctx,-4,-3,15,w,c); disc(ctx,-4,-3,2.6,c);
  line(ctx,-4,-3,-4,-13,2.6,c); line(ctx,-4,-3,5,1,2.6,c);
  for(k=0;k<4;k++){ var t2=k*Math.PI/2; disc(ctx,-4+Math.cos(t2)*11,-3+Math.sin(t2)*11,1.9,c); }
  hkArrow(ctx,3,17,c); line(ctx,9,-17,15,-11,2.2,c); disc(ctx,16,-18,2.4,c);
 }else if(i===17){ poly(ctx,[[-11,-16],[11,-16],[9,2],[-9,2]],w,c,true);
  arc(ctx,-11,-9,8,Math.PI*0.5,Math.PI*1.5,2.2,c); arc(ctx,11,-9,8,Math.PI*1.5,Math.PI*2.5,2.2,c);
  line(ctx,0,2,0,10,2.6,c); poly(ctx,[[-9,16],[9,16],[6,10],[-6,10]],2.1,c,true);
  hkLeaf(ctx,0,-8,0.55,c); textC(ctx,'?',15,22,'bold 14px sans-serif',c);
 }else if(i===18){ hkSteps(ctx,c); ring(ctx,9,-15,5.5,2.3,c);
  line(ctx,9,-9,9,1,2.8,c); line(ctx,9,-6,-1,-15,2.5,c); line(ctx,9,-6,18,-14,2.5,c);
  disc(ctx,-3,-17,3,c); disc(ctx,19,-16,3,c);
  line(ctx,9,1,3,9,2.4,c); line(ctx,9,1,15,9,2.4,c);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  hkLeaf(ctx,3,-8,0.6,c); hkPuck(ctx,3,9,0.55,c);
  line(ctx,-4,15,9,15,1.7,c); }
 ctx.restore(); }
function hkRink(ctx){ var k; rr(ctx,14,12,424,186,44); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=3; ctx.stroke();
 rr(ctx,23,21,406,168,37); ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.stroke();
 line(ctx,150,24,150,186,5,'rgba(64,255,94,0.28)'); line(ctx,302,24,302,186,5,'rgba(64,255,94,0.28)');
 for(k=0;k<9;k++) line(ctx,226,26+k*19,226,36+k*19,3,'rgba(125,255,158,0.4)');
 ring(ctx,226,105,27,2,C_DIM); ring(ctx,226,105,33,1.3,C_FAINT); hkLeaf(ctx,226,105,1.05,C_DIM);
 var fc=[[98,56],[354,56],[98,154],[354,154]];
 for(k=0;k<4;k++){ ring(ctx,fc[k][0],fc[k][1],17,1.9,C_DIM); disc(ctx,fc[k][0],fc[k][1],3,C_MD);
  line(ctx,fc[k][0]-17,fc[k][1]-8,fc[k][0]-9,fc[k][1]-8,1.7,C_DIM);
  line(ctx,fc[k][0]+9,fc[k][1]+8,fc[k][0]+17,fc[k][1]+8,1.7,C_DIM); }
 arc(ctx,32,105,17,Math.PI*1.5,Math.PI*2.5,2.2,C_MD);
 poly(ctx,[[24,94],[38,94],[38,116],[24,116]],2.4,C_MD,true); line(ctx,24,105,38,105,1.7,C_DIM);
 arc(ctx,420,105,17,Math.PI*0.5,Math.PI*1.5,2.2,C_MD);
 poly(ctx,[[414,94],[428,94],[428,116],[414,116]],2.4,C_MD,true); line(ctx,414,105,428,105,1.7,C_DIM);
 for(k=0;k<22;k++){ var sx=40+((k*67)%372),sy=30+((k*47)%152);
  line(ctx,sx,sy,sx+13,sy+3,1.3,C_FAINT); }
 for(k=0;k<16;k++) disc(ctx,36+((k*83)%380),28+((k*59)%156),1.6,C_FAINT); }
function hkWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); hkRink(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=HK_POS[i][0],py=HK_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,6,px,py-30); }
   hkGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  textC(ctx,'CANADA',64,219,'bold 11px sans-serif',C_DIM); hkLeaf(ctx,394,212,0.72,C_DIM);
  var nm=HK_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  hkRink(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); hkGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=HK_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=hkWrap(big||HK_NAMES[i],16),dl=hkWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
