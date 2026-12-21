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

var IP_NAMES=['Shamrock Count','Ceilidh Direction','St Patrick Quiz','Soda Bread Steps','Shamrock Math',
 'Leprechaun Count','Riverdance Direction','Dublin Quiz','Parade Steps','Harp Math',
 'Harp Count','Parade Direction','Irish Quiz','Ceilidh Steps','Rainbow Math',
 'Rainbow Count','Shamrock Direction','Parade Quiz','Pot Steps','St Patrick Record'];
var IP_POS=[[58,66],[140,58],[226,54],[312,58],[394,66],[58,112],[140,106],[226,102],[312,106],[394,112],
 [58,154],[140,150],[226,148],[312,150],[394,154],[58,192],[140,190],[226,188],[312,190],[394,192]];
function ipSham(ctx,c,x,y,s){ var k; x=x||0; y=y||0; s=s||1;
 for(k=0;k<3;k++){ var a=-Math.PI/2+k*Math.PI*2/3;
  var lx=x+Math.cos(a)*7*s,ly=y+Math.sin(a)*7*s;
  ctx.beginPath(); ctx.ellipse(lx,ly,7.5*s,6*s,a,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
  line(ctx,x,y,lx,ly,1.5,c); }
 disc(ctx,x,y,2.4*s,c);
 ctx.beginPath(); ctx.moveTo(x,y+3*s);
 ctx.quadraticCurveTo(x+3*s,y+11*s,x+9*s,y+15*s);
 ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke(); }
function ipHarp(ctx,c){ poly(ctx,[[-13,-17],[13,-11],[13,17],[-13,17]],2.3,c);
 line(ctx,-13,-17,-13,17,2.6,c); line(ctx,-15,17,15,17,2.6,c);
 arc(ctx,-1,-13,12,Math.PI*1.05,Math.PI*1.75,2,c);
 var k; for(k=0;k<5;k++){ var sx=-8+k*5;
  line(ctx,sx,-15+k*1.4,sx,15,1.4,k%2?C_MD:c); }
 disc(ctx,-13,-19,3,c); disc(ctx,13,-11,2.4,c); }
function ipHat(ctx,c){ poly(ctx,[[-11,-4],[-9,-19],[10,-19],[12,-4]],2.3,c,true);
 fillPoly(ctx,[[-10,-5],[-8,-18],[9,-18],[11,-5]],C_FILL2);
 line(ctx,-18,0,18,0,3.4,c); line(ctx,-11,-9,12,-9,3,c);
 poly(ctx,[[-4,-12],[4,-12],[4,-6],[-4,-6]],2,C_HI,true);
 disc(ctx,0,-9,1.8,C_HI); }
function ipSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c);
 line(ctx,-18,16,18,16,1.8,c); }
function ipPlus(ctx,c){ line(ctx,12,-18,12,-8,2.8,c); line(ctx,7,-13,17,-13,2.8,c);
 line(ctx,13,-3,18,2,2.2,c); line(ctx,18,-3,13,2,2.2,c); }
function ipArrow(ctx,c){ line(ctx,4,14,17,3,2.6,c);
 poly(ctx,[[10,1],[19,1],[17,10]],2.2,c,true); disc(ctx,2,16,2.2,c); }
function ipDots(ctx,c){ disc(ctx,-16,-16,2.8,c); disc(ctx,15,-15,2.8,c);
 disc(ctx,-17,13,2.4,c); disc(ctx,16,14,2.4,c); disc(ctx,0,-19,2.2,c); }
function ipRainbow(ctx,c){ arc(ctx,0,10,18,Math.PI,0,2.6,c);
 arc(ctx,0,10,12.5,Math.PI,0,2.2,C_MD); arc(ctx,0,10,7,Math.PI,0,1.9,c);
 line(ctx,-18,10,-18,16,2.2,c); line(ctx,18,10,18,16,2.2,c);
 ring(ctx,-18,13,5,1.8,c); ring(ctx,18,13,5,1.8,c); }
function ipPot(ctx,c){ poly(ctx,[[-14,-4],[14,-4],[11,13],[6,17],[-6,17],[-11,13]],2.3,c,true);
 fillPoly(ctx,[[-13,-3],[13,-3],[10,12],[5,16],[-5,16],[-10,12]],C_FILL2);
 arc(ctx,0,-4,14,Math.PI,0,2.2,c);
 disc(ctx,-8,-8,3.6,c); disc(ctx,0,-11,4,c); disc(ctx,8,-8,3.6,c);
 disc(ctx,-4,-14,3,c); disc(ctx,5,-15,3,c);
 line(ctx,-12,4,12,4,1.7,C_MD); disc(ctx,0,10,2.6,c); }
function ipDancer(ctx,c){ ring(ctx,0,-15,5,2.2,c); disc(ctx,0,-15,4.4,C_FILL2);
 arc(ctx,0,-17,6,Math.PI*1.05,Math.PI*1.95,2.4,c);
 line(ctx,0,-10,0,0,2.6,c);
 poly(ctx,[[-3,-2],[3,-2],[13,11],[-13,11]],2.2,c,true);
 fillPoly(ctx,[[-2,-1],[2,-1],[11,10],[-11,10]],C_FILL2);
 line(ctx,-9,6,9,6,1.6,C_MD);
 line(ctx,0,-7,-13,-13,2.4,c); line(ctx,0,-7,13,-15,2.4,c);
 disc(ctx,-14,-14,2.2,c); disc(ctx,14,-16,2.2,c);
 line(ctx,-4,11,-6,18,2.4,c); line(ctx,4,11,8,17,2.4,c);
 poly(ctx,[[-11,19],[-3,19],[-5,16],[-10,16]],1.9,c,true);
 poly(ctx,[[6,18],[14,18],[12,15],[7,15]],1.9,c,true); }
function ipFlag(ctx,c){ line(ctx,-14,18,-14,-18,2.8,c); disc(ctx,-14,-20,2.8,c);
 poly(ctx,[[-14,-17],[16,-12],[16,3],[-14,-2]],2.3,c,true);
 fillPoly(ctx,[[-13,-16],[15,-11],[15,2],[-13,-3]],C_FILL2);
 ipSham(ctx,c,1,-7,0.55);
 line(ctx,-14,10,-6,10,2,c); }
function ipBread(ctx,c){ arc(ctx,0,4,17,Math.PI,0,2.4,c);
 line(ctx,-17,4,17,4,2.4,c);
 poly(ctx,[[-17,4],[17,4],[13,15],[-13,15]],2.2,c,true);
 fillPoly(ctx,[[-16,5],[16,5],[12,14],[-12,14]],C_FILL2);
 line(ctx,0,-13,0,3,2,c); line(ctx,-15,-5,15,-5,1.8,C_MD);
 disc(ctx,-8,-9,2,c); disc(ctx,8,-9,2,c); disc(ctx,-7,9,1.8,c); disc(ctx,7,9,1.8,c); }
function ipShoe(ctx,c,x,y,flip){ ctx.save(); ctx.translate(x,y); ctx.scale(flip?-1:1,1);
 poly(ctx,[[-13,4],[-13,-3],[-4,-3],[2,1],[13,2],[13,6],[-13,6]],2.2,c,true);
 fillPoly(ctx,[[-12,3],[-12,-2],[-4,-2],[2,2],[12,3],[12,5],[-12,5]],C_FILL2);
 line(ctx,-8,-3,-5,2,1.6,C_MD); line(ctx,-3,-2,0,3,1.6,C_MD);
 disc(ctx,9,0,2,c); ctx.restore(); }
function ipGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var w=2.3,k; if(i===0){ ipSham(ctx,c,0,-2,1.05); ipDots(ctx,c);
 }else if(i===1){ ipDancer(ctx,c); ipArrow(ctx,c);
 }else if(i===2){ ipHat(ctx,c); ipSham(ctx,c,-13,10,0.6);
  textC(ctx,'?',11,16,'bold 16px sans-serif',c);
 }else if(i===3){ ipSteps(ctx,c);
  ctx.save(); ctx.translate(-9,-13); ctx.scale(0.62,0.62); ipBread(ctx,c); ctx.restore();
 }else if(i===4){ ipSham(ctx,c,-4,0,1.0); ipPlus(ctx,c);
 }else if(i===5){ ipHat(ctx,c);
  arc(ctx,0,8,11,Math.PI*0.1,Math.PI*0.9,2.6,c);
  for(k=0;k<5;k++)line(ctx,-9+k*4.5,6,-9+k*4.5,15-(k%2)*3,1.9,c);
  disc(ctx,-6,3,1.9,c); disc(ctx,6,3,1.9,c); ipDots(ctx,c);
 }else if(i===6){ ipShoe(ctx,c,-3,-9,false); ipShoe(ctx,c,3,3,true); ipArrow(ctx,c);
  disc(ctx,-16,-16,2.2,c); disc(ctx,14,-17,2.2,c);
 }else if(i===7){ arc(ctx,0,6,18,Math.PI,0,2.6,c);
  arc(ctx,0,6,12,Math.PI,0,1.9,C_MD);
  for(k=0;k<5;k++){ var bx=-14+k*7;
   line(ctx,bx,6-Math.sqrt(Math.max(0,324-bx*bx)),bx,10,1.6,c); }
  line(ctx,-19,10,19,10,2.4,c); line(ctx,-19,15,19,15,1.8,C_MD);
  textC(ctx,'?',0,2,'bold 14px sans-serif',c);
 }else if(i===8){ ipSteps(ctx,c);
  ctx.save(); ctx.translate(-8,-11); ctx.scale(0.66,0.66); ipFlag(ctx,c); ctx.restore();
 }else if(i===9){ ipHarp(ctx,c); ipPlus(ctx,c);
 }else if(i===10){ ipHarp(ctx,c); ipDots(ctx,c);
 }else if(i===11){ ipFlag(ctx,c); ipArrow(ctx,c);
 }else if(i===12){ poly(ctx,[[-9,-17],[7,-19],[15,-9],[11,3],[14,13],[2,18],[-10,12],[-16,1],[-13,-10]],w,c,true);
  fillPoly(ctx,[[-8,-16],[6,-18],[14,-9],[10,3],[13,12],[2,17],[-9,11],[-15,1],[-12,-9]],C_FILL2);
  ipSham(ctx,c,-1,-4,0.55);
  textC(ctx,'?',3,16,'bold 14px sans-serif',c);
 }else if(i===13){ ipSteps(ctx,c);
  ctx.save(); ctx.translate(-9,-10); ctx.scale(0.68,0.68); ipDancer(ctx,c); ctx.restore();
 }else if(i===14){ ipRainbow(ctx,c); ipPlus(ctx,c);
  ctx.save(); ctx.translate(13,9); ctx.scale(0.55,0.55); ipPot(ctx,c); ctx.restore();
 }else if(i===15){ ipRainbow(ctx,c); ipDots(ctx,c);
  disc(ctx,-8,17,3,c); disc(ctx,2,18,3,c); disc(ctx,11,16,2.6,c);
 }else if(i===16){ ipSham(ctx,c,-4,-2,1.0); ipArrow(ctx,c);
 }else if(i===17){ line(ctx,-18,-15,18,-15,2.2,c);
  for(k=0;k<4;k++){ var fx=-15+k*10;
   poly(ctx,[[fx,-15],[fx+8,-15],[fx+4,-4]],2,c,true);
   if(k%2)fillPoly(ctx,[[fx+1,-14],[fx+7,-14],[fx+4,-6]],C_FILL2); }
  ipFlag(ctx,c); textC(ctx,'?',13,17,'bold 15px sans-serif',c);
 }else if(i===18){ ipSteps(ctx,c);
  ctx.save(); ctx.translate(-9,-12); ctx.scale(0.66,0.66); ipPot(ctx,c); ctx.restore();
 }else{ poly(ctx,[[-12,-17],[13,-17],[13,17],[-12,17]],w,c,true);
  line(ctx,-7,-17,-7,17,2,c);
  ctx.save(); ctx.translate(3,-7); ctx.scale(0.52,0.52); ipHat(ctx,c); ctx.restore();
  ipSham(ctx,c,3,9,0.52); }
 ctx.restore(); }
function ipStreet(ctx){ var k,s;
 arc(ctx,398,196,150,Math.PI*1.02,Math.PI*1.52,2.4,'rgba(125,255,158,0.4)');
 arc(ctx,398,196,134,Math.PI*1.02,Math.PI*1.52,2,'rgba(125,255,158,0.26)');
 arc(ctx,398,196,118,Math.PI*1.02,Math.PI*1.52,1.7,'rgba(125,255,158,0.16)');
 for(s=0;s<4;s++){ var x=14+s*110;
  poly(ctx,[[x,96],[x,34],[x+98,34],[x+98,96]],2,C_DIM);
  poly(ctx,[[x+6,34],[x+49,20],[x+92,34]],1.8,C_DIM);
  poly(ctx,[[x+10,44],[x+40,44],[x+40,64],[x+10,64]],1.7,C_FAINT,true);
  poly(ctx,[[x+58,44],[x+88,44],[x+88,64],[x+58,64]],1.7,C_FAINT,true);
  line(ctx,x+25,44,x+25,64,1.2,C_FAINT); line(ctx,x+73,44,x+73,64,1.2,C_FAINT);
  poly(ctx,[[x+38,96],[x+38,74],[x+60,74],[x+60,96]],1.7,C_FAINT,true); }
 for(k=0;k<3;k++){ var y0=16+k*4;
  ctx.beginPath(); ctx.moveTo(6,y0);
  ctx.quadraticCurveTo(226,y0+22,446,y0);
  ctx.strokeStyle=C_DIM; ctx.lineWidth=1.6; ctx.stroke();
  for(var j=0;j<11;j++){ var t=(j+0.5)/11;
   var bx=6+440*t,by=y0+44*t*(1-t);
   poly(ctx,[[bx-7,by],[bx+7,by],[bx,by+11]],1.6,(j+k)%2?C_MD:C_DIM,true);
   if((j+k)%2)fillPoly(ctx,[[bx-6,by+1],[bx+6,by+1],[bx,by+10]],C_FILL2); } }
 for(k=0;k<22;k++)disc(ctx,14+((k*67)%424),30+((k*47)%180),1.6,C_FAINT);
 for(k=0;k<2;k++){ var lx=k?438:14;
  line(ctx,lx,214,lx,124,2.6,C_DIM); ring(ctx,lx,116,8,2.2,C_MD); disc(ctx,lx,116,3,C_HI);
  ipSham(ctx,C_DIM,lx,132,0.5); }
 line(ctx,8,218,444,218,2.8,C_MD);
 for(k=0;k<10;k++)line(ctx,34+k*44,218,22+k*44,226,1.4,C_FAINT);
 ipSham(ctx,C_DIM,30,206,0.8); ipSham(ctx,C_DIM,48,212,0.6);
 ipSham(ctx,C_DIM,422,206,0.8); ipSham(ctx,C_DIM,404,212,0.6);
 ctx.save(); ctx.translate(414,176); ctx.scale(0.8,0.8); ipPot(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(38,176); ctx.scale(0.75,0.75); ipHarp(ctx,C_DIM); ctx.restore(); }
function ipWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); ipStreet(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=IP_POS[i][0],py=IP_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,12,px,py-30); }
   ipGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  var nm=IP_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  ipStreet(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); ipGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=IP_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=ipWrap(big||IP_NAMES[i],16),dl=ipWrap(detail,19); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
