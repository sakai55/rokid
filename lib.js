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

var QM_NAMES=['踏青数数','风筝方向','清明问答','做青团步骤','清明算数',
 '柳枝数数','放风筝方向','寒食问答','插柳步骤','艾草算数',
 '桃花数数','扫墓方向','民俗问答','做寒食步骤','春茶算数',
 '纸鸢数数','归途方向','诗词问答','荡秋千步骤','清明记录'];
var QM_POS=[[46,96],[92,66],[148,48],[208,40],[268,44],[326,56],[378,78],[410,112],
 [398,152],[340,176],[262,186],[180,184],[104,168],[48,140],[116,118],[184,98],
 [258,102],[328,120],[156,146],[238,142]];
function qmKite(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-16],[13,-6],[8,6],[0,2],[-8,6],[-13,-6]],2.4,c,true);
 poly(ctx,[[-12,-4],[-22,-12],[-20,2],[-10,4]],2.2,c,true);
 poly(ctx,[[12,-4],[22,-12],[20,2],[10,4]],2.2,c,true);
 disc(ctx,-4,-8,2,c); disc(ctx,4,-8,2,c);
 poly(ctx,[[-2,-4],[2,-4],[0,-1]],1.9,c,true);
 arc(ctx,0,3,6,Math.PI*0.15,Math.PI*0.85,1.9,c);
 poly(ctx,[[-6,6],[-10,18],[-4,14],[0,20],[4,14],[10,18],[6,6]],2.1,c,true);
 line(ctx,-4,14,-4,20,1.6,c); line(ctx,4,14,4,20,1.6,c); ctx.restore(); }
function qmWillow(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,-16,-14,16,-14,3,c);
 for(k=0;k<7;k++){ var bx=-15+k*5;
  poly(ctx,[[bx,-14],[bx-3,2],[bx+1,14+(k%3)*4]],1.9,c);
  disc(ctx,bx+1,16+(k%3)*4,1.7,c); }
 ctx.restore(); }
function qmQingtuan(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-16,10],[-6,2],[6,2],[16,10],[6,15],[-6,15]],2.1,c,true);
 line(ctx,-14,10,14,10,1.7,c);
 ring(ctx,0,-4,11,2.5,c);
 arc(ctx,-3,-8,6,Math.PI*1.1,Math.PI*1.8,2,c);
 disc(ctx,4,-2,2,c); disc(ctx,-5,1,1.7,c);
 steam(ctx,-6,-16,7,c,1.8); steam(ctx,6,-16,7,c,1.8); ctx.restore(); }
function qmPeach(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 for(k=0;k<5;k++){ var a=-Math.PI/2+k*Math.PI*2/5;
  poly(ctx,[[0,0],[Math.cos(a-0.42)*7,Math.sin(a-0.42)*7],
   [Math.cos(a)*14,Math.sin(a)*14],[Math.cos(a+0.42)*7,Math.sin(a+0.42)*7]],2.1,c,true); }
 disc(ctx,0,0,2.6,c);
 for(k=0;k<5;k++){ var a2=-Math.PI/2+k*Math.PI*2/5+0.5;
  disc(ctx,Math.cos(a2)*5,Math.sin(a2)*5,1.4,c); }
 ctx.restore(); }
function qmSwing(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,-18,-18,18,-18,3,c);
 line(ctx,-18,-18,-14,14,2.4,c); line(ctx,18,-18,14,14,2.4,c);
 line(ctx,-9,-18,-7,8,2,c); line(ctx,9,-18,7,8,2,c);
 poly(ctx,[[-13,8],[13,8],[11,13],[-11,13]],2.3,c,true);
 ring(ctx,0,-6,5.5,2.2,c);
 line(ctx,0,0,0,8,2.4,c); line(ctx,0,2,-7,7,2.1,c); line(ctx,0,2,7,7,2.1,c);
 disc(ctx,-18,-19,2.4,c); disc(ctx,18,-19,2.4,c); ctx.restore(); }
function qmBridge(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,10,22,Math.PI*1.08,Math.PI*1.92,2.6,c);
 arc(ctx,0,14,22,Math.PI*1.1,Math.PI*1.9,2,c);
 for(k=0;k<5;k++){ var a=Math.PI*(1.16+k*0.17);
  line(ctx,Math.cos(a)*22,10+Math.sin(a)*22,Math.cos(a)*22,14+Math.sin(a)*22,1.8,c); }
 arc(ctx,0,16,10,Math.PI,0,2.2,c);
 wave(ctx,18,-22,-10,c,1.9,3); wave(ctx,18,10,22,c,1.9,3); ctx.restore(); }
function qmSwallow(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,2,13,Math.PI*1.05,Math.PI*1.95,2.4,c);
 poly(ctx,[[-12,-2],[-22,-12],[-14,4]],2.2,c,true);
 poly(ctx,[[12,-2],[22,-12],[14,4]],2.2,c,true);
 ring(ctx,0,-4,6,2.3,c); disc(ctx,-2,-5,1.7,c); disc(ctx,2,-5,1.7,c);
 poly(ctx,[[-6,8],[-11,19],[-3,13],[0,20],[3,13],[11,19],[6,8]],2.1,c,true);
 ctx.restore(); }
function qmTea(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-13,-6],[13,-6],[9,9],[-9,9]],2.4,c,true);
 arc(ctx,13,-1,6,Math.PI*1.5,Math.PI*2.5,2.2,c);
 line(ctx,-13,-6,13,-6,2.2,c);
 arc(ctx,0,-6,9,Math.PI*1.15,Math.PI*1.85,1.9,c);
 poly(ctx,[[-2,-4],[3,-9],[5,-3],[0,0]],1.9,c,true);
 line(ctx,-8,13,8,13,2.2,c); line(ctx,-5,9,-5,13,2,c); line(ctx,5,9,5,13,2,c);
 steam(ctx,-5,-12,9,c,1.9); steam(ctx,5,-12,9,c,1.9); ctx.restore(); }
function qmMugwort(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,18,0,-14,2.8,c);
 for(k=0;k<4;k++){ var ly=10-k*7;
  poly(ctx,[[0,ly],[-12,ly-3],[-15,ly-10],[-7,ly-8],[-9,ly-14],[-2,ly-9]],2,c,true);
  poly(ctx,[[0,ly-3],[12,ly-6],[15,ly-13],[7,ly-11],[9,ly-17],[2,ly-12]],2,c,true); }
 disc(ctx,0,-17,2.6,c); ctx.restore(); }
function qmPlate(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,2,17,Math.PI*0.06,Math.PI*0.94,2.5,c);
 line(ctx,-17,2,17,2,2.3,c); line(ctx,-8,14,8,14,2.2,c);
 poly(ctx,[[-12,-2],[-6,-12],[0,-3],[6,-13],[12,-2]],2.2,c);
 poly(ctx,[[-9,-1],[-3,-8],[3,-1],[9,-8]],1.9,c);
 disc(ctx,-6,-13,2.2,c); disc(ctx,6,-14,2.2,c); disc(ctx,0,-5,2,c); ctx.restore(); }
function qmBook(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-12],[-16,-16],[-16,13],[0,9]],2.3,c,true);
 poly(ctx,[[0,-12],[16,-16],[16,13],[0,9]],2.3,c,true);
 line(ctx,0,-12,0,9,2,c);
 line(ctx,-12,-9,-4,-7,1.7,c); line(ctx,-12,-3,-4,-1,1.7,c); line(ctx,-12,3,-4,5,1.7,c);
 line(ctx,4,-7,12,-9,1.7,c); line(ctx,4,-1,12,-3,1.7,c); line(ctx,4,5,12,3,1.7,c);
 ctx.restore(); }
function qmArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function qmPlus(ctx,c){ line(ctx,13,-19,13,-9,2.9,c); line(ctx,8,-14,18,-14,2.9,c);
 line(ctx,9,-3,17,-3,2.6,c); disc(ctx,20,-14,1.7,c); }
function qmSteps(ctx,c){ poly(ctx,[[-19,17],[-19,7],[-7,7],[-7,-2],[5,-2],[5,-11],[19,-11]],2.3,c);
 disc(ctx,-13,2,2.6,c); disc(ctx,-1,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-19,17,19,17,1.8,c); }
function qmDots(ctx,c){ disc(ctx,-15,-16,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-16,2.5,c); }
function qmGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  for(k=0;k<4;k++){ var gx=-15+k*10;
   line(ctx,gx,16,gx-3,4,2,c); line(ctx,gx+4,16,gx+4,2,2,c); line(ctx,gx+8,16,gx+11,5,2,c); }
  qmPeach(ctx,-11,-8,0.62,c); qmPeach(ctx,10,-10,0.55,c); qmDots(ctx,c);
 }else if(i===1){ qmKite(ctx,-4,-8,0.92,c);
  poly(ctx,[[-4,12],[-10,17],[-2,20]],1.9,c); qmArrow(ctx,3,19,c);
 }else if(i===2){ qmWillow(ctx,-6,-8,0.95,c);
  wave(ctx,16,-18,8,c,2,3);
  textC(ctx,'?',16,8,'bold 17px sans-serif',c);
 }else if(i===3){ qmSteps(ctx,c); qmQingtuan(ctx,-11,-12,0.66,c);
  disc(ctx,14,-16,2.4,c); steam(ctx,14,-18,7,c,1.8);
 }else if(i===4){ qmQingtuan(ctx,-7,1,1.05,c); qmPlus(ctx,c);
 }else if(i===5){ qmWillow(ctx,-2,-10,1.05,c); qmDots(ctx,c);
 }else if(i===6){ qmKite(ctx,4,-12,0.78,c);
  poly(ctx,[[2,2],[-6,8],[-12,14]],1.9,c);
  ring(ctx,-14,15,5,2.2,c); line(ctx,-18,12,-10,18,1.8,c); line(ctx,-18,18,-10,12,1.8,c);
  qmArrow(ctx,6,19,c);
 }else if(i===7){ qmPlate(ctx,-5,4,0.95,c);
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===8){ qmSteps(ctx,c);
  poly(ctx,[[4,-19],[18,-19],[18,-4],[4,-4]],2.1,c,true);
  line(ctx,11,-19,11,-4,1.8,c);
  qmWillow(ctx,-11,-13,0.62,c);
 }else if(i===9){ qmMugwort(ctx,-7,1,0.95,c); qmPlus(ctx,c);
 }else if(i===10){ line(ctx,-16,16,-4,0,3,c); line(ctx,-4,0,8,-12,2.5,c);
  line(ctx,-9,7,-17,-4,2.2,c);
  qmPeach(ctx,11,-14,0.7,c); qmPeach(ctx,-15,-8,0.6,c); qmPeach(ctx,1,5,0.55,c);
  qmDots(ctx,c);
 }else if(i===11){ arc(ctx,-8,12,13,Math.PI,0,2.5,c);
  line(ctx,-21,12,5,12,2.2,c);
  line(ctx,10,12,10,-12,2.6,c);
  poly(ctx,[[10,-12],[1,-18],[5,-8]],2.1,c,true);
  poly(ctx,[[10,-12],[19,-17],[16,-7]],2.1,c,true);
  ring(ctx,10,-15,5,2,c); qmPeach(ctx,-14,-6,0.45,c); qmArrow(ctx,2,19,c);
 }else if(i===12){ qmSwallow(ctx,-5,-5,0.95,c);
  wave(ctx,16,-18,6,c,2,3);
  textC(ctx,'?',16,12,'bold 15px sans-serif',c);
 }else if(i===13){ qmSteps(ctx,c); qmPlate(ctx,-11,-12,0.64,c);
  disc(ctx,14,-16,2.3,c); line(ctx,10,-11,18,-11,1.8,c);
 }else if(i===14){ qmTea(ctx,-7,3,0.95,c); qmPlus(ctx,c);
 }else if(i===15){ qmKite(ctx,-10,-4,0.78,c); qmKite(ctx,11,6,0.58,c); qmDots(ctx,c);
 }else if(i===16){ qmBridge(ctx,-3,-7,0.95,c); qmArrow(ctx,0,18,c);
 }else if(i===17){ qmBook(ctx,-4,3,0.95,c); qmPeach(ctx,-14,-13,0.48,c);
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===18){ qmSteps(ctx,c); qmSwing(ctx,-10,-11,0.62,c);
  disc(ctx,15,-16,2.3,c);
 }else{ poly(ctx,[[-12,-17],[12,-17],[12,17],[-12,17]],w,c,true);
  line(ctx,-12,-12,12,-12,1.9,c); line(ctx,-12,12,12,12,1.9,c);
  qmKite(ctx,0,-4,0.62,c); qmWillow(ctx,0,9,0.55,c);
  poly(ctx,[[7,-17],[12,-17],[12,-9],[9,-12],[7,-9]],1.9,c,true); }
 ctx.restore(); }
function qmBank(ctx){ var k;
 line(ctx,96,196,392,58,1.7,C_FAINT);
 line(ctx,96,196,380,72,1.3,C_FAINT);
 qmKite(ctx,392,44,1.05,C_MD);
 ring(ctx,392,44,30,1.2,C_FAINT);
 qmSwallow(ctx,120,36,0.7,C_DIM); qmSwallow(ctx,176,24,0.55,C_DIM);
 qmSwallow(ctx,300,28,0.6,C_DIM);
 for(k=0;k<26;k++){ var rx=14+((k*71)%424),ry=14+((k*41)%150);
  line(ctx,rx,ry,rx-4,ry+9,1.2,C_FAINT); }
 line(ctx,0,0,120,0,3,C_DIM);
 for(k=0;k<9;k++){ var bx=8+k*14;
  poly(ctx,[[bx,0],[bx-6,44+(k%3)*14],[bx+2,74+(k%4)*10]],1.8,C_DIM);
  disc(ctx,bx+2,78+(k%4)*10,1.8,C_DIM); }
 line(ctx,452,0,356,0,3,C_DIM);
 for(k=0;k<7;k++){ var cx=444-k*14;
  poly(ctx,[[cx,0],[cx+6,36+(k%3)*12],[cx-2,62+(k%3)*9]],1.8,C_FAINT);
  disc(ctx,cx-2,66+(k%3)*9,1.7,C_FAINT); }
 line(ctx,36,196,30,150,3.4,C_DIM); line(ctx,32,162,14,140,2.5,C_DIM);
 line(ctx,33,156,52,138,2.5,C_DIM);
 qmPeach(ctx,16,134,0.85,C_MD); qmPeach(ctx,54,130,0.75,C_DIM); qmPeach(ctx,34,120,0.9,C_MD);
 qmSwing(ctx,408,158,0.95,C_DIM);
 ctx.save(); ctx.translate(226,116);
 ring(ctx,0,20,32,2.5,C_DIM); ring(ctx,0,20,24,1.8,C_FAINT);
 for(k=0;k<10;k++){ var a=k*Math.PI/5;
  line(ctx,Math.cos(a)*7,20+Math.sin(a)*7,Math.cos(a)*31,20+Math.sin(a)*31,1.5,C_FAINT); }
 qmQingtuan(ctx,-13,12,0.85,C_MD); qmQingtuan(ctx,13,12,0.85,C_MD);
 qmQingtuan(ctx,0,-2,0.95,C_MD);
 steam(ctx,-14,-22,16,C_DIM,2); steam(ctx,12,-24,18,C_MD,2.1);
 qmWillow(ctx,-52,-16,0.7,C_DIM); qmWillow(ctx,52,-16,0.7,C_DIM);
 ctx.restore();
 qmBridge(ctx,226,206,1.5,C_DIM);
 wave(ctx,218,8,150,C_DIM,2,3); wave(ctx,218,302,444,C_DIM,2,3);
 for(k=0;k<14;k++){ var gx=18+((k*97)%416),gy=186+((k*29)%26);
  if(gy>196&&gx>140&&gx<312)continue;
  line(ctx,gx,gy,gx-3,gy-8,1.4,C_FAINT); line(ctx,gx+4,gy,gx+4,gy-9,1.4,C_FAINT); }
 qmPeach(ctx,150,206,0.55,C_DIM); qmPeach(ctx,304,206,0.55,C_DIM);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function qmWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); qmBank(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=QM_POS[i][0],py=QM_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,392,40,px,py-28); }
   qmGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'清明',78,222,'bold 12px sans-serif',C_DIM); qmKite(ctx,392,212,0.5,C_DIM);
  var nm=QM_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  qmBank(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); qmGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=QM_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=qmWrap(big||QM_NAMES[i],9),dl=qmWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
