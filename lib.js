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

var CY_NAMES=['登高数数','菊花方向','重阳问答','插茱萸步骤','登高算数','菊花数数','山顶方向','敬老问答','做重阳糕步骤','菊花酒算数',
 '茱萸数数','登山方向','民俗问答','赏菊步骤','糖水算数','红叶数数','归途方向','诗词问答','敬老步骤','重阳记录'];
var CY_POS=[[58,192],[140,192],[226,192],[312,192],[394,192],[394,150],[312,150],[226,150],[140,150],[58,150],
 [58,108],[140,108],[226,108],[312,108],[394,108],[394,66],[312,66],[226,66],[140,66],[58,66]];
function cyChrys(ctx,x,y,r,c){ var k; for(k=0;k<12;k++){ var a=k*Math.PI/6;
  line(ctx,x+Math.cos(a)*r*0.35,y+Math.sin(a)*r*0.35,x+Math.cos(a)*r,y+Math.sin(a)*r,2,c);
  disc(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,1.9,c); }
 ring(ctx,x,y,r*0.42,2,c); disc(ctx,x,y,2.8,c); }
function cyCornel(ctx,c){ line(ctx,-4,16,-2,-4,2.6,c); line(ctx,-2,-4,-13,-13,2.2,c);
 line(ctx,-2,-6,9,-15,2.2,c); line(ctx,-3,4,-15,-2,2,c); line(ctx,-3,2,11,-4,2,c);
 disc(ctx,-14,-14,3.4,c); disc(ctx,-8,-17,2.8,c); disc(ctx,10,-16,3.4,c); disc(ctx,15,-10,2.8,c);
 disc(ctx,-16,-2,3,c); disc(ctx,12,-4,3,c); disc(ctx,-1,-12,2.8,c);
 arc(ctx,3,10,9,Math.PI*0.1,Math.PI*0.9,1.9,c); }
function cySteps(ctx,c){ poly(ctx,[[-18,15],[-18,6],[-7,6],[-7,-3],[4,-3],[4,-12],[17,-12]],2.4,c);
 line(ctx,-18,15,18,15,1.8,c); disc(ctx,-12,1,2.4,c); disc(ctx,-1,-8,2.4,c); disc(ctx,11,-17,2.4,c); }
function cyPlus(ctx,c){ line(ctx,13,-17,13,-7,2.6,c); line(ctx,8,-12,18,-12,2.6,c);
 line(ctx,14,-1,18,3,2.1,c); line(ctx,18,-1,14,3,2.1,c); }
function cyArrow(ctx,c){ line(ctx,2,14,15,1,2.6,c); poly(ctx,[[8,-1],[17,0],[15,9]],2.3,c,true); }
function cyMaple(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-16],[4,-7],[13,-12],[9,-3],[17,-2],[8,3],[12,11],[3,7],[0,16],[-3,7],[-12,11],[-8,3],[-17,-2],[-9,-3],[-13,-12],[-4,-7]],2.1,c,true);
 line(ctx,0,7,0,18,2.2,c); line(ctx,0,2,-8,-6,1.6,c); line(ctx,0,2,8,-6,1.6,c); ctx.restore(); }
function cyCake(ctx,c){ poly(ctx,[[-16,12],[16,12],[13,3],[-13,3]],2.3,c,true);
 poly(ctx,[[-13,3],[13,3],[10,-6],[-10,-6]],2.2,c,true);
 poly(ctx,[[-10,-6],[10,-6],[7,-14],[-7,-14]],2.2,c,true);
 disc(ctx,-6,7,2.2,c); disc(ctx,5,7,2.2,c); disc(ctx,-3,-2,2.2,c); disc(ctx,6,-2,2,c); disc(ctx,0,-10,2.4,c);
 line(ctx,-18,16,18,16,2,c); }
function cyJar(ctx,c){ poly(ctx,[[-7,-14],[7,-14],[10,-8],[14,2],[11,15],[-11,15],[-14,2],[-10,-8]],2.3,c,true);
 line(ctx,-9,-14,9,-14,2.8,c); arc(ctx,0,2,10,Math.PI*0.15,Math.PI*0.85,1.9,c);
 cyChrys(ctx,0,-3,6,c); line(ctx,-13,10,13,10,1.7,c); }
function cyCane(ctx,c){ arc(ctx,4,-12,8,Math.PI*0.9,Math.PI*2.1,2.8,c);
 line(ctx,11,-10,7,16,2.8,c); line(ctx,7,16,14,16,2.4,c);
 disc(ctx,-8,-14,2.6,c); disc(ctx,-14,-6,2.2,c); }
function cyScroll(ctx,c){ poly(ctx,[[-13,-15],[13,-15],[13,13],[-13,13]],2.3,c,true);
 line(ctx,-17,-15,17,-15,3,c); line(ctx,-17,13,17,13,3,c);
 textC(ctx,'诗',0,2,'bold 15px sans-serif',c); disc(ctx,7,9,2.2,c); }
function cyPeak(ctx,c){ poly(ctx,[[-19,14],[-6,-14],[3,0],[9,-9],[19,14]],2.4,c,true);
 poly(ctx,[[-10,-4],[-6,-14],[-1,-4]],1.9,c); line(ctx,-19,14,19,14,2,c); }
function cyGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var k; if(i===0){
  cySteps(ctx,c); disc(ctx,-15,-14,2.4,c); disc(ctx,-5,-17,2.4,c); disc(ctx,6,-14,2.4,c);
 }else if(i===1){ cyChrys(ctx,-4,-3,13,c); line(ctx,-4,10,-4,17,2.4,c);
  arc(ctx,-10,13,7,Math.PI,Math.PI*1.8,1.9,c); cyArrow(ctx,c);
 }else if(i===2){ poly(ctx,[[-16,12],[-16,-6],[16,-6],[16,12]],2.3,c,true);
  poly(ctx,[[-19,-6],[0,-17],[19,-6]],2.4,c); textC(ctx,'?',0,9,'bold 16px sans-serif',c);
  disc(ctx,0,-19,2.6,c);
 }else if(i===3){ cyCornel(ctx,c); poly(ctx,[[-18,17],[-18,11],[-10,11]],2,c);
 }else if(i===4){ cySteps(ctx,c); cyPlus(ctx,c);
 }else if(i===5){ cyChrys(ctx,-9,-7,9,c); cyChrys(ctx,10,2,8,c); cyChrys(ctx,-7,10,7,c);
  disc(ctx,14,-13,2.4,c);
 }else if(i===6){ cyPeak(ctx,c); cyArrow(ctx,c); disc(ctx,14,-16,2.6,c);
 }else if(i===7){ cyCane(ctx,c); textC(ctx,'?',-11,13,'bold 16px sans-serif',c);
 }else if(i===8){ cyCake(ctx,c); disc(ctx,-16,-15,2.4,c); disc(ctx,16,-15,2.4,c);
 }else if(i===9){ cyJar(ctx,c); cyPlus(ctx,c);
 }else if(i===10){ cyCornel(ctx,c); disc(ctx,-17,12,2.2,c); disc(ctx,16,13,2.2,c); disc(ctx,0,18,2.2,c);
 }else if(i===11){ cyPeak(ctx,c); poly(ctx,[[-14,14],[-4,4],[4,9],[12,-2]],1.9,c); cyArrow(ctx,c);
 }else if(i===12){ arc(ctx,0,-4,14,Math.PI*0.95,Math.PI*2.05,2.3,c);
  line(ctx,-14,-2,14,-2,2.2,c); line(ctx,0,-18,0,-22,2.2,c); disc(ctx,0,-23,2.4,c);
  textC(ctx,'?',0,13,'bold 15px sans-serif',c); disc(ctx,-16,8,2.2,c); disc(ctx,16,8,2.2,c);
 }else if(i===13){ cyChrys(ctx,0,-6,13,c); line(ctx,0,7,0,16,2.4,c);
  arc(ctx,-8,12,8,Math.PI,Math.PI*1.8,2,c); arc(ctx,8,12,8,Math.PI*1.2,Math.PI*2,2,c);
  disc(ctx,-16,-16,2.2,c); disc(ctx,16,-16,2.2,c);
 }else if(i===14){ arc(ctx,0,0,16,Math.PI*0.08,Math.PI*0.92,2.4,c);
  line(ctx,-16,0,16,0,2.4,c); poly(ctx,[[-11,11],[11,11],[8,16],[-8,16]],2,c,true);
  steam(ctx,-7,-6,12,c,1.9); steam(ctx,4,-7,13,c,1.9); cyPlus(ctx,c);
 }else if(i===15){ cyMaple(ctx,-8,-5,0.85,c); cyMaple(ctx,10,6,0.7,c); disc(ctx,13,-14,2.4,c);
 }else if(i===16){ poly(ctx,[[-16,4],[-4,-8],[8,4]],2.4,c); poly(ctx,[[-12,4],[-12,15],[4,15],[4,4]],2.2,c,true);
  poly(ctx,[[-7,15],[-7,7],[0,7],[0,15]],1.9,c,true); cyArrow(ctx,c);
  poly(ctx,[[-18,18],[-8,12],[2,16]],1.8,c);
 }else if(i===17){ cyScroll(ctx,c); disc(ctx,-17,-8,2.2,c); disc(ctx,17,6,2.2,c);
 }else if(i===18){ cyCane(ctx,c); poly(ctx,[[-18,16],[-18,9],[-9,9],[-9,3],[-1,3]],2.1,c);
  disc(ctx,-14,4,2.2,c); disc(ctx,-5,-2,2.2,c);
 }else{ poly(ctx,[[-12,-16],[13,-16],[13,16],[-12,16]],2.3,c,true); line(ctx,-7,-16,-7,16,2,c);
  ctx.save(); ctx.translate(3,-7); ctx.scale(0.5,0.5); cyChrys(ctx,0,0,11,c); ctx.restore();
  ctx.save(); ctx.translate(3,9); ctx.scale(0.55,0.55); cyCake(ctx,c); ctx.restore(); }
 ctx.restore(); }
function cyPavilion(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-30,-14],[0,-28],[30,-14],[22,-10],[-22,-10]],2.4,c,true); disc(ctx,0,-31,3,c);
 line(ctx,-20,-10,-20,10,2.6,c); line(ctx,20,-10,20,10,2.6,c); line(ctx,0,-10,0,10,2,c);
 line(ctx,-24,10,24,10,2.6,c); line(ctx,-24,2,24,2,1.8,c);
 disc(ctx,-20,-4,2.6,c); disc(ctx,20,-4,2.6,c); ctx.restore(); }
function cyMountain(ctx){ var k; fillPoly(ctx,[[0,222],[0,150],[70,118],[150,86],[226,34],[306,80],[382,112],[452,146],[452,222]],C_FILL);
 poly(ctx,[[0,150],[70,118],[150,86],[226,34],[306,80],[382,112],[452,146]],2.4,C_DIM);
 poly(ctx,[[226,34],[262,86],[306,80]],1.6,C_FAINT); poly(ctx,[[150,86],[186,128],[226,34]],1.5,C_FAINT);
 poly(ctx,[[70,118],[108,150],[150,86]],1.5,C_FAINT); poly(ctx,[[382,112],[348,148],[306,80]],1.5,C_FAINT);
 ring(ctx,48,36,16,2,C_DIM); ring(ctx,48,36,22,1.3,C_FAINT);
 for(k=0;k<8;k++){ var a=k*Math.PI/4; line(ctx,48+Math.cos(a)*26,36+Math.sin(a)*26,48+Math.cos(a)*32,36+Math.sin(a)*32,1.8,C_DIM); }
 arc(ctx,368,34,24,Math.PI,0,1.8,C_FAINT); arc(ctx,392,34,16,Math.PI,0,1.6,C_FAINT); line(ctx,344,34,408,34,1.8,C_FAINT);
 arc(ctx,112,52,18,Math.PI,0,1.7,C_FAINT); line(ctx,94,52,130,52,1.7,C_FAINT);
 cyPavilion(ctx,226,30,0.72,C_MD);
 var path=[[30,214],[58,214],[394,214],[422,172],[58,172],[30,130],[394,130],[422,88],[58,88],[196,44],[226,44]];
 poly(ctx,path,10,'rgba(64,255,94,0.13)'); poly(ctx,path,1.7,C_DIM);
 for(k=0;k<24;k++){ var sx=44+(k*37)%372,sy=88+Math.floor(k/6)*42;
  line(ctx,sx,sy+22,sx+16,sy+22,1.7,C_FAINT); }
 for(k=0;k<7;k++){ cyChrys(ctx,26+k*68,222,6,k%2?C_DIM:C_MD); }
 cyMaple(ctx,24,120,0.9,C_DIM); cyMaple(ctx,430,118,0.9,C_DIM);
 cyMaple(ctx,30,178,0.75,C_FAINT); cyMaple(ctx,424,180,0.75,C_FAINT);
 line(ctx,10,150,10,196,2.4,C_DIM); disc(ctx,10,142,3.4,C_MD); disc(ctx,4,152,2.6,C_DIM); disc(ctx,16,152,2.6,C_DIM);
 line(ctx,442,150,442,196,2.4,C_DIM); disc(ctx,442,142,3.4,C_MD); disc(ctx,436,152,2.6,C_DIM); disc(ctx,448,152,2.6,C_DIM);
 textC(ctx,'九',226,128,'bold 13px sans-serif',C_FAINT); }
function cyWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); cyMountain(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=CY_POS[i][0],py=CY_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,16,px,py-30); }
   cyGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  var nm=CY_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  cyMountain(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); cyGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=CY_NAMES[i],nw2=textW(nm2,13); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,194,nw2+16,22);
  textC(ctx,nm2,112,210,'bold 13px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=cyWrap(big||CY_NAMES[i],9),dl=cyWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],322,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],322,68+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
