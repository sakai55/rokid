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

var J4_NAMES=['Firework Count','Hot Dog Count','Parade Quiz','Flag Direction','BBQ Steps',
 'Sparkler Count','Star Quiz','Picnic Math','Baseball Steps','Firework Direction',
 'Lemonade Count','Parade Order','Corn Count','Flag Quiz','Watermelon Steps',
 'Sparkler Direction','Hot Dog Math','Parade Steps','Star Count','July4 Record'];
var J4_POS=[[226,48],[140,58],[312,58],[84,86],[182,82],[270,82],[368,86],
 [62,126],[132,118],[200,114],[252,114],[320,118],[390,126],[78,168],
 [140,162],[196,160],[256,160],[312,162],[374,168],[226,192]];
function j4Burst(ctx,x,y,r,c){ var k,a; for(k=0;k<12;k++){ a=k*Math.PI/6;
  line(ctx,x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3,x+Math.cos(a)*r,y+Math.sin(a)*r,1.9,c);
  disc(ctx,x+Math.cos(a)*r*1.12,y+Math.sin(a)*r*1.12,2.4,c); } disc(ctx,x,y,3.4,c); }
function j4Dog(ctx,c){ arc(ctx,0,2,17,Math.PI*0.05,Math.PI*0.95,2.4,c); arc(ctx,0,-4,17,Math.PI*1.05,Math.PI*1.95,2.4,c);
 line(ctx,-17,-2,17,-2,2,c); wave(ctx,-6,-13,13,c,2,3); line(ctx,-13,8,13,8,1.8,c); }
function j4Flag(ctx,c,arrow){ line(ctx,-12,16,-12,-18,2.6,c); disc(ctx,-12,-20,2.8,c);
 poly(ctx,[[-12,-18],[16,-14],[12,-6],[16,0],[-12,2]],2.3,c,true);
 line(ctx,-12,-11,14,-9,1.7,c); line(ctx,-12,-4,13,-3,1.7,c); disc(ctx,-6,-13,2.4,c);
 if(arrow){ line(ctx,2,13,16,13,2.4,c); poly(ctx,[[16,8],[22,13],[16,18]],2.2,c,true); } }
function j4Spark(ctx,c,arrow){ line(ctx,-10,18,2,-2,2.6,c); var k,a;
 for(k=0;k<10;k++){ a=k*Math.PI/5; line(ctx,4+Math.cos(a)*4,-6+Math.sin(a)*4,4+Math.cos(a)*15,-6+Math.sin(a)*15,1.9,c);
  disc(ctx,4+Math.cos(a)*18,-6+Math.sin(a)*18,2,c); } disc(ctx,4,-6,3.2,c);
 if(arrow){ line(ctx,8,14,20,6,2.4,c); poly(ctx,[[14,4],[22,4],[20,12]],2.2,c,true); } }
function j4Star(ctx,x,y,r,c){ var pts=[],k,a; for(k=0;k<10;k++){ a=-Math.PI/2+k*Math.PI/5;
  var rr2=k%2?r*0.45:r; pts.push([x+Math.cos(a)*rr2,y+Math.sin(a)*rr2]); } poly(ctx,pts,2.2,c,true); }
function j4Steps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function j4Glyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  j4Burst(ctx,-3,-4,15,c); disc(ctx,14,12,2.6,c); disc(ctx,7,15,2.2,c); disc(ctx,17,4,2,c);
 }else if(i===1){ j4Dog(ctx,c); disc(ctx,-13,-15,2.6,c); disc(ctx,0,-18,2.6,c); disc(ctx,13,-15,2.6,c);
 }else if(i===2){ poly(ctx,[[-14,-8],[14,-8],[12,14],[-12,14]],w,c,true); arc(ctx,0,-8,14,Math.PI,0,w,c);
  line(ctx,-13,-2,13,8,1.7,c); line(ctx,13,-2,-13,8,1.7,c); line(ctx,-10,-18,-2,-10,2.4,c); line(ctx,12,-18,4,-10,2.4,c);
  disc(ctx,-11,-19,3,c); disc(ctx,13,-19,3,c); textC(ctx,'?',0,12,'bold 15px sans-serif',c);
 }else if(i===3){ j4Flag(ctx,c,true); }else if(i===4){
  arc(ctx,0,-2,16,Math.PI*0.05,Math.PI*0.95,w,c); line(ctx,-16,-2,16,-2,w,c);
  line(ctx,-11,0,-15,16,w,c); line(ctx,11,0,15,16,w,c); line(ctx,0,2,0,14,2,c);
  for(k=0;k<4;k++) line(ctx,-12+k*8,-9, -8+k*8,-3,1.8,c); steam(ctx,-7,-14,14,c,1.9); steam(ctx,7,-14,14,c,1.9);
  disc(ctx,-14,-18,2.4,c); disc(ctx,14,-18,2.4,c); }else if(i===5){ j4Spark(ctx,c,false);
  disc(ctx,-15,-14,2.4,c); disc(ctx,-16,2,2.2,c); }else if(i===6){ j4Star(ctx,-3,0,16,c);
  textC(ctx,'?',-3,6,'bold 16px sans-serif',c); }else if(i===7){
  poly(ctx,[[-16,-2],[16,-2],[12,15],[-12,15]],w,c,true); arc(ctx,0,-2,13,Math.PI,0,w,c);
  line(ctx,-16,5,15,5,1.8,c); line(ctx,-6,-2,-4,15,1.6,c); line(ctx,6,-2,4,15,1.6,c);
  line(ctx,13,-15,13,-5,2.6,c); line(ctx,8,-10,18,-10,2.6,c); disc(ctx,-11,-10,3.4,c); line(ctx,-11,-13,-8,-17,1.8,c);
 }else if(i===8){ ring(ctx,-5,-6,13,w,c); arc(ctx,-14,-6,8,-Math.PI*0.55,Math.PI*0.55,1.9,c);
  arc(ctx,4,-6,8,Math.PI*0.45,Math.PI*1.55,1.9,c); for(k=0;k<3;k++){ disc(ctx,-11,-12+k*6,1.5,c); disc(ctx,1,-12+k*6,1.5,c); }
  poly(ctx,[[-2,16],[8,16],[8,8],[16,8],[16,1]],2.1,c); disc(ctx,12,-4,2.4,c);
 }else if(i===9){ j4Burst(ctx,-5,-5,14,c); line(ctx,6,12,18,2,2.6,c);
  poly(ctx,[[11,1],[20,0],[18,9]],2.2,c,true); }else if(i===10){
  poly(ctx,[[-11,-12],[11,-12],[8,16],[-8,16]],w,c,true); line(ctx,-10,-3,10,-3,1.9,c);
  line(ctx,4,-12,12,-22,2.4,c); ring(ctx,-5,5,5,1.9,c); line(ctx,-5,0,-5,10,1.5,c); line(ctx,-10,5,0,5,1.5,c);
  disc(ctx,5,10,2,c); disc(ctx,-2,-8,1.8,c); disc(ctx,15,-14,2.4,c); disc(ctx,17,-4,2.2,c);
 }else if(i===11){ for(k=0;k<3;k++){ var fx=-16+k*15; line(ctx,fx,16,fx,-14+k*3,2.3,c);
   poly(ctx,[[fx,-14+k*3],[fx+11,-11+k*3],[fx,-7+k*3]],2,c,true); disc(ctx,fx+2,11,2.2,c); }
  line(ctx,-19,18,19,18,1.8,c); }else if(i===12){
  poly(ctx,[[-7,-16],[7,-16],[9,8],[0,16],[-9,8]],w,c,true);
  for(k=0;k<4;k++) line(ctx,-8,-9+k*6,8,-9+k*6,1.7,c); line(ctx,0,-16,0,13,1.6,c);
  poly(ctx,[[-8,4],[-19,16],[-5,14]],2,c,true); poly(ctx,[[8,4],[19,16],[5,14]],2,c,true);
  disc(ctx,-16,-13,2.4,c); disc(ctx,16,-13,2.4,c); }else if(i===13){ j4Flag(ctx,c,false);
  ring(ctx,10,11,8,2.1,c); textC(ctx,'?',10,16,'bold 13px sans-serif',c);
 }else if(i===14){ arc(ctx,0,-4,17,Math.PI*0.05,Math.PI*0.95,w,c); line(ctx,-17,-4,17,-4,w,c);
  arc(ctx,0,-4,12,Math.PI*0.1,Math.PI*0.9,1.8,c);
  disc(ctx,-8,1,1.9,c); disc(ctx,0,5,1.9,c); disc(ctx,8,1,1.9,c); disc(ctx,-4,-1,1.6,c); disc(ctx,5,-1,1.6,c);
  poly(ctx,[[4,16],[14,16],[14,10],[20,10]],2,c); disc(ctx,17,4,2.2,c);
 }else if(i===15){ j4Spark(ctx,c,true); }else if(i===16){ j4Dog(ctx,c);
  line(ctx,0,-19,0,-11,2.6,c); line(ctx,-4,-15,4,-15,2.6,c); line(ctx,11,-19,17,-13,2.4,c); line(ctx,17,-19,11,-13,2.4,c);
 }else if(i===17){ j4Steps(ctx,c); line(ctx,-16,-18,-16,-6,2.2,c);
  poly(ctx,[[-16,-18],[-5,-15],[-16,-11]],2,c,true); }else if(i===18){
  j4Star(ctx,-10,-8,10,c); j4Star(ctx,11,-11,8,c); j4Star(ctx,2,9,9,c); disc(ctx,-16,10,2.2,c); disc(ctx,16,8,2.2,c);
 }else{ poly(ctx,[[-12,-17],[13,-17],[13,17],[-12,17]],w,c,true); line(ctx,-7,-17,-7,17,2,c);
  j4Star(ctx,3,-9,6,c); line(ctx,-2,1,8,1,1.8,c); poly(ctx,[[-2,9],[2,13],[9,4]],2.4,c); } ctx.restore(); }
function j4Sky(ctx){ j4Burst(ctx,96,64,42,C_DIM); j4Burst(ctx,226,44,34,C_FAINT); j4Burst(ctx,356,64,42,C_DIM);
 var k; for(k=0;k<16;k++) disc(ctx,24+((k*53)%404),22+((k*37)%150),1.7,C_FAINT);
 arc(ctx,60,-46,150,Math.PI*0.25,Math.PI*0.72,1.8,C_DIM); arc(ctx,392,-46,150,Math.PI*0.28,Math.PI*0.75,1.8,C_DIM);
 for(k=0;k<5;k++){ var bx=34+k*38,by=34+Math.sin(k/4*Math.PI)*16;
  poly(ctx,[[bx,by],[bx+16,by+2],[bx+8,by+15]],1.8,k%2?C_MD:C_DIM,true);
  var cx=418-k*38; poly(ctx,[[cx,by],[cx-16,by+2],[cx-8,by+15]],1.8,k%2?C_DIM:C_MD,true); }
 line(ctx,10,214,442,214,2.4,C_DIM); for(k=0;k<10;k++) line(ctx,30+k*44,214,18+k*44,224,1.3,C_FAINT); }
function j4Wrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); j4Sky(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   if(hot){ ring(ctx,J4_POS[i][0],J4_POS[i][1],25,2.6,C_HI); ring(ctx,J4_POS[i][0],J4_POS[i][1],30,1.3,C_FAINT);
    beam(ctx,226,20,J4_POS[i][0],J4_POS[i][1]-28); }
   j4Glyph(ctx,i,J4_POS[i][0],J4_POS[i][1],hot?1.1:0.82,hot?C_HI:C_MD); }
  var nm=J4_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,198,nw+20,24); textC(ctx,nm,226,215,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  j4Burst(ctx,70,58,36,C_DIM); j4Burst(ctx,392,52,30,C_FAINT); j4Burst(ctx,330,190,26,C_FAINT);
  ring(ctx,124,112,70,2.4,C_HI); ring(ctx,124,112,78,1.3,C_FAINT); j4Glyph(ctx,i,124,112,3.0,C_HI);
  textC(ctx,J4_NAMES[i],124,208,'bold 13px sans-serif',C_HI); beam(ctx,200,112,250,112);
  var bl=j4Wrap(big||J4_NAMES[i],16),dl=j4Wrap(detail,19); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],338,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],338,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
