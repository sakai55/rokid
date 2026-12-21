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

var AKMN=['月見数え','栗拾い数え','紅葉色当て','秋刀魚方向当て','収穫クイズ','きのこ数え','団子積み順','コスモス色当て','稲刈りリズム','ハロウィン仮装当て','さつまいも数え','ぶどう色当て','月見団子計算','紅葉ステップ','秋祭りくじ','柿数え','すすき方向当て','秋の味覚当て','焼き芋数え','紅葉狩り記録'];
var AKMS=['月見数え','栗数え','紅葉色','秋刀魚','収穫クイズ','きのこ','団子順','コスモス','稲刈り','仮装当て','いも数え','ぶどう色','団子計算','紅葉歩','祭りくじ','柿数え','すすき','味覚当て','焼き芋','紅葉記録'];
function akmWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function akmLeaf(ctx,x,y,r,a,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(a);
 poly(ctx,[[0,-r],[r*0.34,-r*0.3],[r*0.85,-r*0.42],[r*0.5,r*0.05],[r*0.8,r*0.34],[r*0.3,r*0.34],[r*0.16,r],[ -r*0.16,r],[-r*0.3,r*0.34],[-r*0.8,r*0.34],[-r*0.5,r*0.05],[-r*0.85,-r*0.42],[-r*0.34,-r*0.3]],2,c,true);
 line(ctx,0,-r*0.7,0,r*0.8,1.6,c); ctx.restore(); }
function akmGlyph(ctx,i,x,y,s,c){ var w=2.3,k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ ring(ctx,-4,-6,13,w,c); disc(ctx,-4,-6,4,C_HI);
  arc(ctx,-4,-6,9,Math.PI*0.8,Math.PI*1.7,1.8,C_DIM);
  disc(ctx,13,4,2.4,C_HI); disc(ctx,11,12,2.4,C_HI); textC(ctx,'2',-8,17,'bold 13px sans-serif',c); }
 else if(i===1){ ctx.beginPath(); ctx.ellipse(0,3,11,13,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  poly(ctx,[[-9,-6],[0,-17],[9,-6]],2.2,c,true);
  arc(ctx,0,-2,8,Math.PI*1.15,Math.PI*1.85,1.8,C_DIM);
  disc(ctx,-13,13,3.4,c); disc(ctx,13,13,3.4,c); disc(ctx,0,16,3.4,C_HI); }
 else if(i===2){ akmLeaf(ctx,-3,-3,16,0.2,c);
  disc(ctx,13,-13,3,C_HI); disc(ctx,15,2,3,C_MD); disc(ctx,12,14,3,C_DIM); }
 else if(i===3){ poly(ctx,[[-18,4],[-4,-6],[13,-4],[19,0],[13,5],[-4,8]],w,c,true);
  poly(ctx,[[-18,4],[-24,-5],[-20,4],[-24,12]],2.2,c,true);
  disc(ctx,13,0,2,c); line(ctx,6,-5,4,6,1.8,c);
  line(ctx,-8,12,8,-12,2.8,C_HI);
  poly(ctx,[[8,-17],[12,-8],[3,-9]],2,C_HI,true); }
 else if(i===4){ line(ctx,0,17,0,-6,2.8,c);
  for(k=0;k<4;k++){ arc(ctx,-6,-4-k*5,7,Math.PI*0.9,Math.PI*1.8,2.2,c);
   arc(ctx,6,-4-k*5,7,Math.PI*1.2,Math.PI*2.1,2.2,c); }
  textC(ctx,'?',14,14,'bold 18px sans-serif',C_HI); }
 else if(i===5){ arc(ctx,-5,-3,12,Math.PI,0,w,c);
  line(ctx,-17,-3,7,-3,2.2,c);
  poly(ctx,[[-10,-3],[-8,13],[ -1,13],[1,-3]],2.2,c,true);
  disc(ctx,-10,-9,2.2,'#000000'); disc(ctx,0,-12,2.2,'#000000');
  arc(ctx,12,6,7,Math.PI,0,2.2,c); line(ctx,8,6,9,14,2,c); line(ctx,16,6,15,14,2,c);
  textC(ctx,'2',-14,17,'bold 12px sans-serif',c); }
 else if(i===6){ line(ctx,0,17,0,-17,2.6,c);
  disc(ctx,0,11,6,C_HI); disc(ctx,0,0,6,C_MD); disc(ctx,0,-11,6,c);
  textC(ctx,'1',-13,-7,'bold 12px sans-serif',c);
  textC(ctx,'2',13,4,'bold 12px sans-serif',c);
  textC(ctx,'3',-13,15,'bold 12px sans-serif',c); }
 else if(i===7){ for(k=0;k<8;k++){ var a=k*Math.PI/4;
   ctx.beginPath(); ctx.ellipse(Math.cos(a)*9,-3+Math.sin(a)*9,4.4,7,a+Math.PI/2,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
  disc(ctx,0,-3,4,C_HI); line(ctx,0,6,0,17,2.4,c);
  disc(ctx,14,-13,3,C_MD); disc(ctx,-14,12,3,C_DIM); }
 else if(i===8){ for(k=-1;k<=1;k++){ line(ctx,k*10,17,k*10,-4,2.6,c);
   arc(ctx,k*10-5,-8,6,Math.PI*0.9,Math.PI*1.8,2,c);
   arc(ctx,k*10+5,-8,6,Math.PI*1.2,Math.PI*2.1,2,c); }
  arc(ctx,-14,12,8,Math.PI*1.1,Math.PI*1.9,2.6,C_HI);
  line(ctx,6,8,17,-3,3,c); poly(ctx,[[17,-3],[10,-6],[13,3]],2,c,true); }
 else if(i===9){ ctx.beginPath(); ctx.ellipse(0,3,15,13,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  poly(ctx,[[-3,-9],[2,-17],[7,-13],[4,-8]],2.2,c,true);
  poly(ctx,[[-9,-2],[-4,-7],[-2,-1]],2.2,c,true);
  poly(ctx,[[3,-1],[8,-6],[10,0]],2.2,c,true);
  arc(ctx,0,7,8,0.15,Math.PI-0.15,2.4,c);
  for(k=-1;k<=1;k++) line(ctx,k*6,9,k*6,13,1.8,c); }
 else if(i===10){ ctx.beginPath(); ctx.ellipse(-4,2,10,16,0.45,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  arc(ctx,-7,-4,7,Math.PI*1.1,Math.PI*1.8,1.8,C_DIM);
  arc(ctx,-1,8,7,Math.PI*0.2,Math.PI*0.9,1.8,C_DIM);
  disc(ctx,12,-9,3,C_HI); disc(ctx,14,1,3,C_HI); disc(ctx,11,11,3,C_HI); }
 else if(i===11){ line(ctx,0,-8,3,-17,2.8,c);
  akmLeaf(ctx,9,-13,7,0.7,c);
  var gp=[[-7,-5],[3,-5],[-12,4],[-2,4],[8,4],[-7,13],[3,13],[ -2,20]];
  for(k=0;k<gp.length;k++){ ring(ctx,gp[k][0],gp[k][1],5.6,2.1,k%3?c:C_HI);
   disc(ctx,gp[k][0]-1.6,gp[k][1]-1.6,1.4,C_HI); } }
 else if(i===12){ ring(ctx,-11,-9,9,2.2,c); disc(ctx,-11,-9,3,C_HI);
  line(ctx,-16,16,16,16,2.4,c);
  poly(ctx,[[-15,16],[-12,4],[12,4],[15,16]],2.2,c,true);
  disc(ctx,-7,-1,5.4,C_HI); disc(ctx,3,-1,5.4,C_MD); disc(ctx,-2,-10,5.4,c);
  textC(ctx,'3',13,-8,'bold 15px sans-serif',c); }
 else if(i===13){ akmLeaf(ctx,-11,-10,9,-0.3,c);
  akmLeaf(ctx,4,-1,10,0.3,C_MD); akmLeaf(ctx,-8,11,9,0.1,c);
  ctx.beginPath(); ctx.ellipse(13,13,5,8,0.4,0,Math.PI*2);
  ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; ctx.stroke();
  disc(ctx,10,4,2.4,C_HI); disc(ctx,16,4,2.4,C_HI); }
 else if(i===14){ poly(ctx,[[-11,-15],[11,-15],[9,15],[-9,15]],w,c,true);
  line(ctx,-11,-6,11,-6,2,C_DIM); line(ctx,0,-15,0,-21,2.2,c);
  disc(ctx,0,-23,2.4,C_HI); akmLeaf(ctx,0,4,9,0,c);
  textC(ctx,'当',0,14,'bold 11px sans-serif',c); }
 else if(i===15){ ring(ctx,-3,3,13,w,c);
  poly(ctx,[[-14,-7],[-3,-13],[8,-7],[-3,-2]],2.2,c,true);
  line(ctx,-3,-11,-1,-18,2.8,c);
  disc(ctx,13,-11,3,C_HI); disc(ctx,15,0,3,C_HI); disc(ctx,12,11,3,C_HI); }
 else if(i===16){ for(k=-2;k<=2;k++){ line(ctx,k*6,17,k*9,-8,2.2,c);
   ctx.beginPath(); ctx.ellipse(k*9,-13,3.6,8,k*0.18,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
  line(ctx,-14,10,8,-10,2.8,C_HI);
  poly(ctx,[[8,-15],[12,-6],[3,-7]],2,C_HI,true); }
 else if(i===17){ ctx.beginPath(); ctx.ellipse(-8,4,9,12,0.4,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ring(ctx,10,-6,8,2.2,c); poly(ctx,[[4,-12],[10,-16],[16,-12],[10,-9]],2,c,true);
  textC(ctx,'?',7,16,'bold 17px sans-serif',C_HI); }
 else if(i===18){ ctx.beginPath(); ctx.ellipse(-2,5,11,15,0.5,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  poly(ctx,[[-11,-3],[-2,-9],[7,-4],[2,7],[-7,7]],2,C_MD,true);
  steam(ctx,-8,-13,11,C_MD,1.9); steam(ctx,4,-15,13,C_HI,1.9);
  for(k=0;k<3;k++) disc(ctx,-10+k*9,16,2,C_DIM); }
 else { ctx.fillStyle=C_FILL; rr(ctx,-14,-16,28,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-14,-16,28,32,3); ctx.stroke();
  line(ctx,-7,-16,-7,16,2,C_DIM); akmLeaf(ctx,3,-7,8,0.2,c);
  line(ctx,-3,4,10,4,2,C_MD); line(ctx,-3,10,7,10,2,C_DIM);
  line(ctx,13,14,18,19,3.4,c); }
 ctx.restore(); }
function akmBack(ctx){ var i,k;
 ring(ctx,404,38,20,2.2,C_DIM); ring(ctx,404,38,14,1.5,C_FAINT);
 disc(ctx,398,32,3,C_DIM); disc(ctx,412,46,2.4,C_DIM);
 line(ctx,226,224,226,120,4,C_DIM);
 for(i=0;i<4;i++){ var ly=196-i*24,lw=76-i*13;
  line(ctx,226-lw,ly,226+lw,ly,3.4,C_DIM);
  line(ctx,226-lw,ly,226-lw+10,ly+18,2.2,C_DIM);
  line(ctx,226+lw,ly,226+lw-10,ly+18,2.2,C_DIM); }
 poly(ctx,[[168,116],[284,116],[262,94],[190,94]],2.8,C_MD,true);
 poly(ctx,[[186,94],[266,94],[248,76],[204,76]],2.4,C_MD,true);
 line(ctx,226,76,226,60,2.6,C_MD); disc(ctx,226,55,4,C_HI);
 for(i=0;i<5;i++){ var lx=188+i*19;
  line(ctx,lx,116,lx,126,1.8,C_DIM);
  ctx.beginPath(); ctx.ellipse(lx,134,7,9,0,0,Math.PI*2);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke(); disc(ctx,lx,134,2,C_HI); }
 for(k=-1;k<=1;k+=2){ var tx=226+k*168;
  line(ctx,tx,224,tx+k*8,150,4,C_DIM);
  line(ctx,tx+k*4,178,tx-k*34,142,2.6,C_DIM);
  line(ctx,tx+k*7,158,tx+k*38,126,2.6,C_DIM);
  for(i=0;i<9;i++) akmLeaf(ctx,tx-k*30+((i*37)%70),118+((i*29)%52),9,(i%5)*0.7,i%3?C_DIM:C_MD); }
 for(i=0;i<16;i++) akmLeaf(ctx,26+((i*71)%400),150+((i*43)%66),5.4,(i%5)*0.7,C_DIM);
 line(ctx,6,224,446,224,2,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||'');
 if(kind!=='index'){ var n=parseInt(String(kind).slice(1),10)-1;
   if(!(n>=0&&n<20))n=((page._idx||0)%20+20)%20;
   akmBack(ctx);
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(18,34,224,178);
   ring(ctx,130,118,74,1.6,'rgba(125,255,158,0.45)');
   ring(ctx,130,118,62,1.2,C_FAINT);
   if(n%4===0){ for(i=0;i<10;i++) akmLeaf(ctx,52+(i*41)%160,58+(i*53)%118,6,(i%5)*0.7,C_DIM); }
   else if(n%4===1){ for(i=0;i<7;i++){ var ra=i*Math.PI/7;
     line(ctx,130+Math.cos(ra)*58,118-Math.sin(ra)*58,130+Math.cos(ra)*70,118-Math.sin(ra)*70,2,C_DIM); } }
   else if(n%4===2){ arc(ctx,130,118,68,Math.PI*0.9,Math.PI*2.05,3,C_DIM);
     for(i=0;i<5;i++){ ctx.beginPath(); ctx.ellipse(66+i*32,58+(i%2)*8,7,9,0,0,Math.PI*2);
       ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.stroke(); } }
   else { for(i=0;i<5;i++){ line(ctx,58+i*36,196,48+i*36,178,1.8,C_DIM);
     line(ctx,58+i*36,196,68+i*36,178,1.8,C_DIM); } }
   akmGlyph(ctx,n,130,118,3.0,C_HI);
   beam(ctx,300,86,196,104);
   ctx.fillStyle='#000000'; ctx.fillRect(242,52,192,104);
   var ey=akmWrap(ctx,big||AKMN[n],338,86,18,C_HI,true,184);
   akmWrap(ctx,String(d.detail||''),338,ey+28,12,C_MD,false,184);
   line(ctx,286,168,390,168,2,C_DIM); disc(ctx,338,168,3,C_HI);
   textC(ctx,AKMN[n],226,220,'bold 14px sans-serif',C_HI); }
 else { var hot=((page._idx||0)%20+20)%20;
   akmBack(ctx);
   var bw2=Math.min(420,textW(big,17)+26);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,4,bw2,28);
   akmWrap(ctx,big,226,24,17,C_HI,true,400);
   for(i=0;i<20;i++){ var a=-Math.PI/2+i*Math.PI*2/20;
     var gx=226+Math.cos(a)*188,gy=114+Math.sin(a)*64,isHot=i===hot;
     line(ctx,gx,gy-21,gx,gy-14,1.6,isHot?C_HI:C_DIM);
     ctx.beginPath(); ctx.ellipse(gx,gy,19,23,0,0,Math.PI*2);
     ctx.strokeStyle=isHot?C_HI:C_FAINT; ctx.lineWidth=isHot?2.4:1.4; ctx.stroke();
     if(isHot){ ring(ctx,gx,gy,30,1.2,'rgba(125,255,158,0.45)');
       beam(ctx,226,40,gx,gy-26); }
     akmGlyph(ctx,i,gx,gy,isHot?1.22:0.76,isHot?C_HI:C_MD); }
   ctx.fillStyle='#000000'; ctx.fillRect(146,202,160,24);
   textC(ctx,AKMS[hot],226,219,'bold 14px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
