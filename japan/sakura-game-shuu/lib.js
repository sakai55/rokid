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

var SGGN=['桜の花数え','桜の向き','桜クイズ','花見弁当の段取り','桜の算数','花びら数え','風の向き','花見クイズ','桜茶の段取り','花見の算数','つぼみ数え','枝の向き','桜の名所クイズ','桜餅の段取り','団子の算数','桜の木数え','桜吹雪の向き','春クイズ','花見の片付け','桜の記録'];
var SGGS=['花数え','桜の向き','桜クイズ','弁当段取り','桜の算数','花びら数え','風の向き','花見クイズ','桜茶','花見の算数','つぼみ数え','枝の向き','名所クイズ','桜餅','団子の算数','木数え','吹雪の向き','春クイズ','片付け','桜の記録'];
function sggWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function sggPetal(ctx,x,y,r,a,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(a);
 ctx.beginPath(); ctx.ellipse(0,0,r*0.55,r,0,0,Math.PI*2);
 ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
 poly(ctx,[[-r*0.3,-r],[0,-r*0.62],[r*0.3,-r]],1.6,c);
 ctx.restore(); }
function sggFlower(ctx,x,y,r,c){ var k;
 for(k=0;k<5;k++){ var a=-Math.PI/2+k*Math.PI*2/5;
  sggPetal(ctx,x+Math.cos(a)*r*0.72,y+Math.sin(a)*r*0.72,r*0.62,a+Math.PI/2,c); }
 disc(ctx,x,y,r*0.24,c); }
function sggGlyph(ctx,i,x,y,s,c){ var w=2.3,k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ sggFlower(ctx,-5,-4,13,c);
  disc(ctx,12,-12,2.4,C_HI); disc(ctx,14,-2,2.4,C_HI); disc(ctx,11,8,2.4,C_HI);
  textC(ctx,'3',12,20,'bold 12px sans-serif',c); }
 else if(i===1){ sggFlower(ctx,-7,0,12,c);
  line(ctx,4,8,16,-10,3,c); poly(ctx,[[16,-16],[18,-6],[9,-9]],2.2,c,true); }
 else if(i===2){ sggPetal(ctx,0,0,17,0.3,c);
  textC(ctx,'?',0,8,'bold 22px sans-serif',c); disc(ctx,-13,-13,2.2,C_HI); }
 else if(i===3){ ctx.fillStyle=C_FILL2; rr(ctx,-17,-12,34,25,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-17,-12,34,25,3); ctx.stroke();
  line(ctx,0,-12,0,13,2,C_DIM); line(ctx,-17,1,17,1,2,C_DIM);
  disc(ctx,-8,-5,3.4,C_HI); disc(ctx,8,-5,3,C_MD);
  sggFlower(ctx,-8,7,5.5,c); disc(ctx,8,7,2.6,C_HI);
  line(ctx,-19,-16,19,-16,2.4,c); }
 else if(i===4){ sggFlower(ctx,-11,-10,8,c);
  textC(ctx,'3+2',3,10,'bold 17px sans-serif',c);
  line(ctx,-14,15,16,15,2,C_DIM); disc(ctx,13,-12,2.4,C_HI); }
 else if(i===5){ sggPetal(ctx,-11,-9,8,0.6,c); sggPetal(ctx,3,-13,8,-0.4,c);
  sggPetal(ctx,12,0,8,0.9,c); sggPetal(ctx,-4,4,8,0.1,c); sggPetal(ctx,-14,9,7,-0.8,c);
  disc(ctx,10,13,2.4,C_HI); textC(ctx,'5',-8,20,'bold 12px sans-serif',c); }
 else if(i===6){ arc(ctx,-4,-9,12,Math.PI*0.9,Math.PI*1.95,2.6,c);
  arc(ctx,2,1,14,Math.PI*0.95,Math.PI*2,2.6,c);
  arc(ctx,-6,11,10,Math.PI*0.9,Math.PI*1.9,2.4,c);
  line(ctx,6,-2,17,-2,3,c); poly(ctx,[[17,-8],[19,-2],[17,4]],2.2,c,true); }
 else if(i===7){ ctx.fillStyle=C_FILL2; rr(ctx,-12,-16,24,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-12,-16,24,32,3); ctx.stroke();
  textC(ctx,'?',0,3,'bold 20px sans-serif',c);
  sggFlower(ctx,0,11,5,c); line(ctx,0,-16,0,-21,2,c); disc(ctx,0,-23,2.2,C_HI); }
 else if(i===8){ poly(ctx,[[-14,-4],[14,-4],[9,13],[-9,13]],w,c,true);
  ctx.beginPath(); ctx.ellipse(0,-4,14,4.4,0,0,Math.PI*2);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke();
  sggPetal(ctx,0,-5,5,0.4,c);
  steam(ctx,-6,-13,11,C_MD,1.8); steam(ctx,6,-13,13,C_MD,1.8);
  arc(ctx,0,16,14,0.15,Math.PI-0.15,2,C_DIM); }
 else if(i===9){ line(ctx,-12,16,-12,-16,2.6,c);
  disc(ctx,-12,-11,5.4,C_HI); disc(ctx,-12,0,5.4,C_MD); disc(ctx,-12,11,5.4,c);
  textC(ctx,'×3',6,6,'bold 16px sans-serif',c); }
 else if(i===10){ line(ctx,-16,16,10,-14,3,c);
  for(k=0;k<4;k++){ var bx=-9+k*7,by=9-k*8;
   ctx.beginPath(); ctx.ellipse(bx+5,by-5,4.4,7,0.5,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
   line(ctx,bx,by,bx+3,by-3,1.8,C_DIM); disc(ctx,bx+5,by-11,1.8,C_HI); } }
 else if(i===11){ line(ctx,-16,14,-2,-2,4,c); line(ctx,-2,-2,13,-13,3,c);
  line(ctx,-2,-2,4,8,2.4,c); sggFlower(ctx,13,-13,7,c);
  sggFlower(ctx,5,10,6,c); sggPetal(ctx,-12,-8,6,0.7,c);
  line(ctx,-14,-14,-4,-18,2.6,C_HI);
  poly(ctx,[[-4,-22],[3,-17],[-5,-13]],2,C_HI,true); }
 else if(i===12){ poly(ctx,[[-17,-11],[-8,-16],[8,-16],[17,-11],[14,-6],[-14,-6]],w,c,true);
  line(ctx,-11,-6,-11,16,4,c); line(ctx,11,-6,11,16,4,c);
  line(ctx,-13,1,13,1,3,C_MD);
  textC(ctx,'?',0,14,'bold 15px sans-serif',C_HI);
  sggPetal(ctx,-16,8,5,0.6,c); sggPetal(ctx,16,6,5,-0.6,c); }
 else if(i===13){ ctx.beginPath(); ctx.ellipse(0,2,15,11,0,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  poly(ctx,[[-15,2],[-4,-13],[8,-10],[15,4],[4,12],[-10,11]],2,C_MD,true);
  line(ctx,-12,8,10,-8,1.8,C_DIM);
  sggFlower(ctx,9,-11,6,c); disc(ctx,-6,4,2.2,C_HI); }
 else if(i===14){ line(ctx,10,17,10,-17,2.6,c);
  disc(ctx,10,-12,5.6,C_HI); disc(ctx,10,-1,5.6,C_MD); disc(ctx,10,10,5.6,c);
  textC(ctx,'2+1',-7,6,'bold 14px sans-serif',c); }
 else if(i===15){ for(k=-1;k<=1;k++){ var tx=k*12,th=13-Math.abs(k)*3;
   line(ctx,tx,16,tx,16-th,3,c);
   ring(ctx,tx,8-th,8.4,2.2,c); disc(ctx,tx,8-th,2,C_HI); }
  line(ctx,-18,17,18,17,2.2,C_DIM); }
 else if(i===16){ arc(ctx,0,0,15,Math.PI*0.2,Math.PI*1.7,2.4,c);
  arc(ctx,0,0,9,Math.PI*1.1,Math.PI*2.5,2.2,C_MD);
  sggPetal(ctx,-14,-10,6,0.8,c); sggPetal(ctx,13,-12,6,-0.5,c);
  sggPetal(ctx,15,8,6,1.1,c); sggPetal(ctx,-12,12,6,0.2,c);
  line(ctx,-3,3,10,-8,2.8,C_HI);
  poly(ctx,[[10,-14],[13,-5],[5,-7]],2.2,C_HI,true); }
 else if(i===17){ ring(ctx,-6,-7,9,2.4,c); disc(ctx,-6,-7,3.4,C_HI);
  for(k=0;k<8;k++){ var a=k*Math.PI/4;
   line(ctx,-6+Math.cos(a)*12,-7+Math.sin(a)*12,-6+Math.cos(a)*16,-7+Math.sin(a)*16,2.2,c); }
  textC(ctx,'?',11,14,'bold 20px sans-serif',c);
  sggPetal(ctx,-13,12,6,0.7,c); }
 else if(i===18){ poly(ctx,[[-6,-11],[6,-11],[15,3],[11,16],[-11,16],[-15,3]],w,c,true);
  line(ctx,-7,-11,7,-11,3,C_MD);
  poly(ctx,[[-4,-11],[0,-19],[5,-11]],2.2,c,true);
  sggFlower(ctx,0,4,7,c); line(ctx,-11,12,11,12,1.8,C_DIM); }
 else { ctx.fillStyle=C_FILL; rr(ctx,-14,-16,28,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-14,-16,28,32,3); ctx.stroke();
  line(ctx,-7,-16,-7,16,2,C_DIM);
  sggFlower(ctx,3,-7,6.5,c);
  line(ctx,-3,3,10,3,2,C_MD); line(ctx,-3,9,7,9,2,C_DIM);
  line(ctx,13,14,18,19,3.4,c); }
 ctx.restore(); }
function sggTree(ctx){ var i,k;
 poly(ctx,[[214,224],[220,150],[226,128],[232,150],[238,224]],2.6,C_DIM,true);
 for(i=0;i<6;i++) line(ctx,219+i*3,214-i*13,224+i*2,202-i*13,1.3,C_FAINT);
 var br=[[226,140,120,84],[226,134,180,58],[226,132,272,56],[226,140,336,82],
  [224,152,84,118],[228,152,370,116],[226,128,226,44]];
 for(i=0;i<br.length;i++){ line(ctx,br[i][0],br[i][1],br[i][2],br[i][3],3.4,C_DIM);
  line(ctx,br[i][2],br[i][3],br[i][2]+(br[i][2]<226?-26:26),br[i][3]-14,2.2,C_DIM); }
 var blobs=[[110,86,58],[190,60,64],[282,58,62],[352,90,56],[226,92,72],[66,124,42],[392,126,42]];
 for(i=0;i<blobs.length;i++){ ring(ctx,blobs[i][0],blobs[i][1],blobs[i][2],1.5,C_FAINT);
  arc(ctx,blobs[i][0],blobs[i][1],blobs[i][2]-12,Math.PI*0.9,Math.PI*1.9,1.4,C_DIM); }
 for(i=0;i<46;i++){ var px=30+((i*83)%392),py=26+((i*47)%128);
  disc(ctx,px,py,i%4?1.7:2.4,i%3?C_DIM:C_MD); }
 for(i=0;i<14;i++){ var fx=44+((i*67)%364),fy=120+((i*39)%86);
  sggPetal(ctx,fx,fy,5.4,(i%5)*0.7,C_DIM); }
 poly(ctx,[[150,216],[302,216],[322,226],[130,226]],2,C_DIM,true);
 line(ctx,226,216,226,226,1.5,C_FAINT); line(ctx,188,216,182,226,1.5,C_FAINT);
 line(ctx,264,216,270,226,1.5,C_FAINT);
 disc(ctx,196,221,3,C_MD); disc(ctx,256,221,3,C_MD);
 arc(ctx,226,240,220,Math.PI*1.14,Math.PI*1.86,1.8,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||'');
 if(kind!=='index'){ var n=parseInt(String(kind).slice(1),10)-1;
   if(!(n>=0&&n<20))n=((page._idx||0)%20+20)%20;
   sggTree(ctx);
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(18,34,224,178);
   ring(ctx,130,118,74,1.6,'rgba(125,255,158,0.45)');
   ring(ctx,130,118,62,1.2,C_FAINT);
   if(n%4===0){ for(i=0;i<12;i++) sggPetal(ctx,48+(i*41)%168,56+(i*53)%124,5.6,(i%5)*0.7,C_DIM); }
   else if(n%4===1){ for(i=0;i<7;i++){ var ra=i*Math.PI/7;
     line(ctx,130+Math.cos(ra)*58,118-Math.sin(ra)*58,130+Math.cos(ra)*70,118-Math.sin(ra)*70,2,C_DIM); } }
   else if(n%4===2){ arc(ctx,130,118,68,Math.PI*0.9,Math.PI*2.05,3,C_DIM);
     for(i=0;i<5;i++) sggFlower(ctx,66+i*32,58+(i%2)*8,7,C_DIM); }
   else { for(i=0;i<5;i++){ line(ctx,58+i*36,196,48+i*36,178,1.8,C_DIM);
     line(ctx,58+i*36,196,68+i*36,178,1.8,C_DIM); } }
   sggGlyph(ctx,n,130,118,3.05,C_HI);
   beam(ctx,300,86,196,104);
   ctx.fillStyle='#000000'; ctx.fillRect(242,52,192,104);
   var ey=sggWrap(ctx,big||SGGN[n],338,86,18,C_HI,true,184);
   sggWrap(ctx,String(d.detail||''),338,ey+28,12,C_MD,false,184);
   line(ctx,286,168,390,168,2,C_DIM); disc(ctx,338,168,3,C_HI);
   textC(ctx,SGGN[n],226,220,'bold 14px sans-serif',C_HI); }
 else { var hot=((page._idx||0)%20+20)%20;
   sggTree(ctx);
   var bw2=Math.min(420,textW(big,17)+26);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,4,bw2,28);
   sggWrap(ctx,big,226,24,17,C_HI,true,400);
   for(i=0;i<20;i++){ var a=-Math.PI/2+i*Math.PI*2/20;
     var gx=226+Math.cos(a)*186,gy=112+Math.sin(a)*64,isHot=i===hot;
     line(ctx,gx,gy-20,gx,gy-13,1.6,isHot?C_HI:C_DIM);
     if(isHot){ ring(ctx,gx,gy,27,2.4,C_HI); ring(ctx,gx,gy,32,1.2,'rgba(125,255,158,0.45)');
       beam(ctx,226,38,gx,gy-24); }
     else disc(ctx,gx,gy+20,1.8,C_DIM);
     sggGlyph(ctx,i,gx,gy,isHot?1.28:0.8,isHot?C_HI:C_MD); }
   ctx.fillStyle='#000000'; ctx.fillRect(146,202,160,24);
   textC(ctx,SGGS[hot],226,219,'bold 14px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
