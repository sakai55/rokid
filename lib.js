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

var ZG_NAMES=['恐龙灯数数','彩灯方向','自贡问答','扎灯步骤','彩灯算数','盐井数数','灯组方向','恐龙问答','逛灯会步骤','门票算数',
 '灯组数数','盐井方向','灯会问答','舞龙步骤','恐龙算数','彩灯数数','恐龙方向','彩灯问答','盐井步骤','自贡灯会记录'];
var ZG_POS=[[46,50],[120,38],[196,52],[274,40],[350,52],[416,42],[74,96],[156,84],[236,98],[316,86],[394,98],
 [54,144],[136,134],[218,148],[300,136],[382,148],[78,190],[158,182],[318,182],[400,190]];
function zgLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-20,0,-14,2,c); poly(ctx,[[-6,-14],[6,-14],[5,-10],[-5,-10]],2.1,c,true);
 ctx.save(); ctx.scale(1,0.84); ring(ctx,0,0,13,2.3,c); ctx.restore();
 ctx.save(); ctx.scale(0.42,0.84); ring(ctx,0,0,13,1.6,c); ctx.restore();
 ctx.save(); ctx.scale(0.74,0.84); ring(ctx,0,0,13,1.4,c); ctx.restore();
 line(ctx,-13,0,13,0,1.5,c); disc(ctx,0,0,2.4,c);
 poly(ctx,[[-5,10],[5,10],[6,14],[-6,14]],2.1,c,true);
 line(ctx,-3,14,-3,20,1.8,c); line(ctx,0,14,0,21,1.8,c); line(ctx,3,14,3,20,1.8,c); ctx.restore(); }
function zgDino(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-21,2],[-12,-6],[2,-10],[11,-8],[17,-18],[22,-17],[21,-10],[15,-6],[12,3],[6,7],[5,15],[0,15],[-1,7],[-9,8],[-10,15],[-15,15],[-15,7]],2.3,c,true);
 line(ctx,-12,-6,-17,-12,2,c); line(ctx,-5,-9,-8,-15,2,c); line(ctx,3,-10,2,-16,2,c);
 arc(ctx,-4,0,8,Math.PI*1.05,Math.PI*1.75,1.6,c); arc(ctx,4,1,7,Math.PI*1.05,Math.PI*1.75,1.6,c);
 disc(ctx,19,-15,1.8,c); line(ctx,16,-10,21,-10,1.8,c);
 line(ctx,11,-3,16,2,2,c); line(ctx,-15,7,-19,11,2,c); ctx.restore(); }
function zgDerrick(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,-14,17,-3,-18,2.5,c); line(ctx,14,17,3,-18,2.5,c); line(ctx,-3,-18,3,-18,2.5,c);
 line(ctx,-11,7,11,7,1.8,c); line(ctx,-8,-4,8,-4,1.8,c); line(ctx,-5,-13,5,-13,1.7,c);
 line(ctx,-11,7,8,-4,1.5,c); line(ctx,11,7,-8,-4,1.5,c); line(ctx,-8,-4,5,-13,1.4,c); line(ctx,8,-4,-5,-13,1.4,c);
 ring(ctx,0,-15,3.4,2,c); line(ctx,0,-12,0,4,1.9,c);
 poly(ctx,[[-5,4],[5,4],[4,12],[-4,12]],2.1,c,true); line(ctx,-5,8,5,8,1.6,c);
 line(ctx,-17,17,17,17,2.2,c); ctx.restore(); }
function zgDragon(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-14,12],[-16,-2],[-8,-12],[4,-13],[10,-7],[19,-6],[19,2],[10,4],[8,12]],2.3,c,true);
 disc(ctx,-2,-6,3.4,c); disc(ctx,-2,-6,1.5,'#000000');
 line(ctx,-8,-12,-14,-19,2.3,c); line(ctx,-14,-19,-10,-16,2,c);
 line(ctx,4,-13,6,-20,2.3,c); line(ctx,6,-20,10,-17,2,c);
 arc(ctx,13,-2,7,Math.PI*1.6,Math.PI*2.4,1.9,c);
 line(ctx,10,4,16,9,2,c); line(ctx,16,9,12,10,1.8,c);
 poly(ctx,[[11,4],[14,4],[12.5,8]],1.8,c,true); poly(ctx,[[16,3],[19,3],[17.5,7]],1.8,c,true);
 line(ctx,-14,2,-20,-2,2,c); line(ctx,-14,8,-19,12,2,c);
 arc(ctx,-8,4,6,Math.PI*0.2,Math.PI*1.1,1.7,c); ctx.restore(); }
function zgPlus(ctx,c){ line(ctx,13,-19,13,-9,2.8,c); line(ctx,8,-14,18,-14,2.8,c);
 line(ctx,15,-4,19,0,2.3,c); line(ctx,19,-4,15,0,2.3,c); }
function zgArrow(ctx,x,y,c){ line(ctx,x-12,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); }
function zgSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function zgTicket(ctx,c){ poly(ctx,[[-19,-10],[19,-10],[19,10],[-19,10]],2.3,c,true);
 arc(ctx,-19,0,5,Math.PI*1.5,Math.PI*2.5,2.1,c); arc(ctx,19,0,5,Math.PI*0.5,Math.PI*1.5,2.1,c);
 line(ctx,7,-10,7,10,1.8,c); zgLantern(ctx,-6,0,0.42,c);
 disc(ctx,13,-4,2,c); disc(ctx,13,4,2,c); }
function zgGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  zgDino(ctx,-2,2,0.92,c); disc(ctx,-16,-16,2.2,c); disc(ctx,-4,-19,2.2,c); disc(ctx,9,-18,2.2,c);
 }else if(i===1){ zgLantern(ctx,-4,-4,0.92,c); zgArrow(ctx,2,19,c);
 }else if(i===2){ zgDerrick(ctx,-4,0,0.95,c); textC(ctx,'?',16,22,'bold 15px sans-serif',c);
 }else if(i===3){ zgSteps(ctx,c); ring(ctx,-8,-13,9,w,c);
  line(ctx,-17,-13,1,-13,1.6,c); line(ctx,-8,-22,-8,-4,1.6,c);
  line(ctx,-14,-19,-2,-7,1.4,c); line(ctx,-2,-19,-14,-7,1.4,c);
  arc(ctx,-8,-13,9,Math.PI*0.55,Math.PI*1.45,2.6,c);
 }else if(i===4){ zgLantern(ctx,-6,0,0.95,c); zgPlus(ctx,c);
 }else if(i===5){ zgDerrick(ctx,-2,1,0.92,c);
  disc(ctx,-17,-15,2.2,c); disc(ctx,15,-16,2.2,c); disc(ctx,17,-5,2.2,c);
 }else if(i===6){ zgLantern(ctx,-12,-8,0.62,c); zgLantern(ctx,2,-13,0.72,c); zgLantern(ctx,14,-7,0.58,c);
  line(ctx,-18,-19,19,-19,1.8,c); zgArrow(ctx,0,15,c);
 }else if(i===7){ zgDino(ctx,-3,0,0.98,c); textC(ctx,'?',16,22,'bold 15px sans-serif',c);
 }else if(i===8){ zgSteps(ctx,c); line(ctx,12,8,12,-18,2.4,c);
  zgLantern(ctx,12,-13,0.55,c); disc(ctx,2,-18,2.2,c);
 }else if(i===9){ zgTicket(ctx,c); zgPlus(ctx,c);
 }else if(i===10){ zgLantern(ctx,-12,-6,0.66,c); zgLantern(ctx,3,-12,0.76,c); zgLantern(ctx,15,2,0.6,c);
  disc(ctx,-17,13,2.2,c); disc(ctx,-4,16,2.2,c); disc(ctx,9,15,2.2,c);
 }else if(i===11){ zgDerrick(ctx,-5,-3,0.9,c); zgArrow(ctx,4,20,c);
 }else if(i===12){ poly(ctx,[[-13,-16],[13,-16],[17,-4],[13,12],[-13,12],[-17,-4]],w,c,true);
  line(ctx,-13,-16,-13,12,1.6,c); line(ctx,13,-16,13,12,1.6,c); line(ctx,0,-16,0,12,1.6,c);
  line(ctx,-17,-4,17,-4,1.6,c); textC(ctx,'灯',0,8,'bold 13px sans-serif',c);
  line(ctx,0,-16,0,-21,2.2,c); line(ctx,-4,12,-4,18,1.9,c); line(ctx,4,12,4,18,1.9,c);
  textC(ctx,'?',17,23,'bold 14px sans-serif',c);
 }else if(i===13){ zgSteps(ctx,c); zgDragon(ctx,-6,-13,0.72,c);
 }else if(i===14){ zgDino(ctx,-4,3,0.9,c); zgPlus(ctx,c);
 }else if(i===15){ line(ctx,-19,-16,19,-16,1.9,c);
  zgLantern(ctx,-13,-6,0.55,c); zgLantern(ctx,0,-4,0.62,c); zgLantern(ctx,13,-6,0.55,c);
  disc(ctx,-13,15,2.2,c); disc(ctx,0,17,2.2,c); disc(ctx,13,15,2.2,c);
 }else if(i===16){ zgDino(ctx,-3,-4,0.95,c); zgArrow(ctx,2,19,c);
 }else if(i===17){ zgLantern(ctx,-4,-2,1.0,c); textC(ctx,'?',16,22,'bold 15px sans-serif',c);
 }else if(i===18){ zgSteps(ctx,c); zgDerrick(ctx,-9,-11,0.58,c);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  zgLantern(ctx,3,-6,0.55,c); zgDino(ctx,3,11,0.45,c); line(ctx,-4,16,9,16,1.7,c); }
 ctx.restore(); }
function zgString(ctx,y,sag,c){ ctx.strokeStyle=c; ctx.lineWidth=1.7; ctx.lineCap='round';
 ctx.beginPath(); ctx.moveTo(4,y); ctx.quadraticCurveTo(226,y+sag,448,y); ctx.stroke();
 for(var k=0;k<9;k++){ var t=(k+0.5)/9,lx=4+444*t,ly=y+2*sag*t*(1-t);
  zgLantern(ctx,lx,ly+13,0.42,c); } }
function zgBack(ctx){ var k;
 for(k=0;k<24;k++) disc(ctx,16+((k*73)%420),12+((k*47)%190),1.5,C_FAINT);
 zgString(ctx,8,34,C_FAINT); zgString(ctx,58,30,C_FAINT);
 zgDino(ctx,226,118,4.6,C_FAINT); zgDerrick(ctx,40,120,3.4,C_FAINT); zgDerrick(ctx,416,126,2.9,C_FAINT);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=5; ctx.lineCap='round'; ctx.beginPath();
 ctx.moveTo(18,168); ctx.bezierCurveTo(110,132,170,186,250,156); ctx.bezierCurveTo(322,130,378,176,430,148); ctx.stroke();
 ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.8; ctx.beginPath();
 ctx.moveTo(18,158); ctx.bezierCurveTo(110,122,170,176,250,146); ctx.bezierCurveTo(322,120,378,166,430,138); ctx.stroke();
 for(k=0;k<11;k++){ var dx=44+k*38,dy=156+Math.sin(k*1.15)*13;
  poly(ctx,[[dx,dy-8],[dx+6,dy-18],[dx+12,dy-8]],1.7,C_DIM,true); disc(ctx,dx+6,dy+2,2,C_DIM); }
 zgDragon(ctx,432,140,1.15,C_DIM);
 poly(ctx,[[150,222],[150,196],[302,196],[302,222]],2,C_DIM,true);
 poly(ctx,[[138,196],[226,178],[314,196]],2.4,C_DIM,true);
 line(ctx,150,206,302,206,1.6,C_FAINT);
 for(k=0;k<5;k++) zgLantern(ctx,176+k*25,214,0.4,C_DIM);
 line(ctx,8,222,444,222,2.6,C_MD);
 person(ctx,60,222,11,C_DIM); person(ctx,392,222,11,C_DIM); person(ctx,120,224,9,C_FAINT); person(ctx,336,224,9,C_FAINT);
 zgLantern(ctx,226,16,0.8,C_DIM); }
function zgWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out; }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); zgBack(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=ZG_POS[i][0],py=ZG_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,16,px,py-28); }
   zgGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  textC(ctx,'自贡',28,219,'bold 12px sans-serif',C_DIM); zgLantern(ctx,414,208,0.55,C_DIM);
  var nm=ZG_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  zgBack(ctx); ctx.fillStyle='#000000'; ctx.fillRect(198,0,254,226);
  ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(112,112,68,0,Math.PI*2); ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); zgGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=ZG_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,248,112);
  var bl=zgWrap(big||ZG_NAMES[i],8).slice(0,3),dl=zgWrap(detail,12).slice(0,5);
  var y0=116-(bl.length*26+dl.length*19)/2; for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,y0+20+b*26,'bold 20px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,y0+26+bl.length*26+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
