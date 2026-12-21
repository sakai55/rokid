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

var JZ_NAMES=['五花海','长海','珍珠滩','诺日朗瀑布','树正群海','则查洼沟口'];
var JZ_POS=[[374,72],[80,66],[322,142],[226,116],[152,182],[70,144]];
function jzPool(ctx,x,y,rx,ry,c,w){ ctx.beginPath();
 ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL2; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(x,y,rx*0.74,ry*0.68,0,0,Math.PI*2);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.5; ctx.stroke(); }
function jzSpot(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k,j;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ jzPool(ctx,0,2,37,21,c,w);
  arc(ctx,-12,-2,13,Math.PI*1.05,Math.PI*1.8,2.2,C_HI);
  arc(ctx,14,6,11,Math.PI*0.1,Math.PI*0.85,2.2,C_MD);
  line(ctx,-26,10,-4,-8,3,C_DIM); line(ctx,-18,13,8,-11,2.6,C_DIM);
  line(ctx,-2,14,24,-4,2.6,C_DIM);
  for(k=0;k<5;k++)line(ctx,-20+k*6,7-k*3.4,-16+k*6,2-k*3.4,1.6,C_MD);
  disc(ctx,-24,-12,2.2,C_HI); disc(ctx,20,-14,2.2,C_HI); disc(ctx,2,-17,2.4,C_HI);
  poly(ctx,[[-38,-14],[-30,-26],[-22,-14]],2,C_DIM,true);
  poly(ctx,[[24,-15],[32,-27],[39,-15]],2,C_DIM,true); }
 else if(i===1){ poly(ctx,[[-40,-12],[-22,-30],[-6,-16],[8,-32],[24,-16],[40,-24],[40,-10],[-40,-10]],2,C_DIM,true);
  disc(ctx,26,-27,3.4,C_MD);
  jzPool(ctx,0,8,39,15,c,w);
  wave(ctx,3,-30,30,C_HI,2,3); wave(ctx,11,-24,24,C_MD,1.8,3);
  line(ctx,-14,-8,-18,2,1.8,C_DIM); line(ctx,8,-10,4,1,1.8,C_DIM);
  for(k=0;k<4;k++){ var tx=-32+k*21;
   poly(ctx,[[tx,20],[tx+5,8],[tx+10,20]],1.8,C_MD,true); } }
 else if(i===2){ jzPool(ctx,0,4,38,19,c,w);
  for(k=0;k<6;k++)for(j=0;j<9;j++){
   var px=-30+j*7.5+(k%2)*3.4,py=-8+k*5.2;
   if((px*px)/1296+((py-4)*(py-4))/324<0.92)
    disc(ctx,px,py,(k+j)%3?1.5:2.2,(k+j)%3?C_MD:C_HI); }
  for(k=0;k<5;k++){ var fx=-24+k*12;
   line(ctx,fx,18,fx-2,26,1.9,C_HI); disc(ctx,fx-2,28,1.8,C_MD); }
  arc(ctx,0,-14,26,Math.PI*1.12,Math.PI*1.88,2,C_DIM);
  disc(ctx,-30,-18,2.2,C_HI); disc(ctx,30,-18,2.2,C_HI); }
 else if(i===3){ poly(ctx,[[-38,-24],[38,-24],[34,-14],[-34,-14]],2.2,C_DIM,true);
  for(k=0;k<5;k++){ var tx2=-30+k*15;
   poly(ctx,[[tx2,-24],[tx2+6,-36],[tx2+12,-24]],1.9,C_MD,true); }
  line(ctx,-36,-14,36,-14,3,C_HI);
  for(k=0;k<13;k++){ var fx2=-33+k*5.5;
   line(ctx,fx2,-13,fx2+(k%2?2:-2),16,2,k%2?C_HI:C_MD); }
  line(ctx,-36,2,36,2,1.6,'rgba(125,255,158,0.4)');
  arc(ctx,0,20,30,0.12,Math.PI-0.12,2.4,C_HI);
  arc(ctx,0,25,19,0.12,Math.PI-0.12,2,C_MD);
  disc(ctx,-30,14,2.4,C_HI); disc(ctx,30,12,2.4,C_HI); disc(ctx,0,15,2.6,C_HI);
  steam(ctx,-18,16,16,C_DIM,1.8); steam(ctx,18,16,16,C_DIM,1.8); }
 else if(i===4){ var pw=[17,24,31,38],py2=[-20,-7,6,19];
  for(k=0;k<4;k++){ jzPool(ctx,(k%2?4:-4),py2[k],pw[k],8.4,k===3?c:C_MD,k===3?w:1.9);
   wave(ctx,py2[k],-pw[k]+8,pw[k]-8,k%2?C_MD:C_HI,1.6,2.4); }
  for(k=0;k<3;k++){ line(ctx,-12+k*12,py2[k]+7,-12+k*12,py2[k]+13,2,C_HI);
   line(ctx,6-k*9,py2[k]+7,6-k*9,py2[k]+13,1.8,C_MD); }
  poly(ctx,[[-40,-16],[-34,-28],[-28,-16]],1.9,C_DIM,true);
  poly(ctx,[[30,-18],[36,-30],[41,-18]],1.9,C_DIM,true); }
 else { poly(ctx,[[-40,26],[-40,-26],[-16,2],[-8,26]],2.2,C_DIM,true);
  fillPoly(ctx,[[-38,24],[-38,-22],[-17,1],[-10,24]],C_FILL);
  poly(ctx,[[40,26],[40,-26],[16,2],[8,26]],2.2,C_DIM,true);
  fillPoly(ctx,[[38,24],[38,-22],[17,1],[10,24]],C_FILL);
  for(k=0;k<3;k++){ poly(ctx,[[-34+k*5,-12-k*6],[-29+k*5,-22-k*6],[-24+k*5,-12-k*6]],1.7,C_MD,true);
   poly(ctx,[[24-k*5,-12-k*6],[29-k*5,-22-k*6],[34-k*5,-12-k*6]],1.7,C_MD,true); }
  wave(ctx,16,-9,9,C_HI,2.2,3); wave(ctx,22,-12,12,C_MD,2,3);
  line(ctx,0,8,0,-16,3,c);
  poly(ctx,[[-13,-22],[13,-22],[13,-12],[-13,-12]],2.2,c,true);
  fillPoly(ctx,[[-11,-20],[11,-20],[11,-14],[-11,-14]],C_FILL2);
  textC(ctx,'沟口',0,-14.5,'bold 8px sans-serif',C_HI);
  disc(ctx,0,-25,2.4,C_HI);
  line(ctx,-16,26,16,26,2.4,C_MD);
  for(k=0;k<4;k++)line(ctx,-12+k*8,23,-12+k*8,29,1.8,C_DIM); }
 ctx.restore(); }
function jzWalk(ctx,pts){ var k,j;
 poly(ctx,pts,8,'rgba(64,255,94,0.13)');
 poly(ctx,pts,1.7,C_DIM);
 for(k=0;k<pts.length-1;k++){ var x0=pts[k][0],y0=pts[k][1];
  var x1=pts[k+1][0],y1=pts[k+1][1];
  var dx=x1-x0,dy=y1-y0,len=Math.sqrt(dx*dx+dy*dy)||1;
  var nx=-dy/len*5,ny=dx/len*5,steps=Math.floor(len/13);
  for(j=1;j<steps;j++){ var t=j/steps,px=x0+dx*t,py=y0+dy*t;
   line(ctx,px-nx,py-ny,px+nx,py+ny,1.6,C_DIM); } } }
function jzScene(ctx){ var k;
 fillPoly(ctx,[[0,44],[52,14],[108,36],[168,10],[232,34],[300,12],[362,34],[420,14],[452,38],[452,0],[0,0]],C_FILL);
 poly(ctx,[[0,44],[52,14],[108,36],[168,10],[232,34],[300,12],[362,34],[420,14],[452,38]],1.8,C_FAINT);
 poly(ctx,[[0,228],[0,120],[30,86],[44,228]],1.6,C_FAINT,true);
 fillPoly(ctx,[[0,228],[0,122],[28,90],[42,228]],C_FILL);
 poly(ctx,[[452,228],[452,116],[420,84],[408,228]],1.6,C_FAINT,true);
 fillPoly(ctx,[[452,228],[452,118],[422,88],[410,228]],C_FILL);
 var rp=[[196,44],[214,76],[226,104],[208,140],[176,168],[158,196],[176,224]];
 poly(ctx,rp,11,'rgba(64,255,94,0.10)'); poly(ctx,rp,1.6,C_FAINT);
 var rp2=[[330,40],[306,72],[286,98],[252,112]];
 poly(ctx,rp2,9,'rgba(64,255,94,0.10)'); poly(ctx,rp2,1.5,C_FAINT);
 var rp3=[[120,42],[104,74],[88,104],[76,128]];
 poly(ctx,rp3,9,'rgba(64,255,94,0.10)'); poly(ctx,rp3,1.5,C_FAINT);
 var bg=[[226,52,34,11],[128,116,26,9],[286,186,30,10],[404,118,24,8],[52,206,26,9]];
 for(k=0;k<bg.length;k++)jzPool(ctx,bg[k][0],bg[k][1],bg[k][2],bg[k][3],C_FAINT,1.4);
 for(k=0;k<7;k++){ var fx=198+k*9;
  line(ctx,fx,40,fx+(k%2?2:-2),66,1.4,'rgba(125,255,158,0.35)'); }
 line(ctx,194,40,258,40,2,C_DIM);
 for(k=0;k<14;k++){ var tx=24+((k*67)%404),ty=48+((k*47)%164);
  poly(ctx,[[tx-6,ty],[tx,ty-15],[tx+6,ty]],1.4,C_FAINT,true);
  line(ctx,tx,ty,tx,ty+5,1.6,C_FAINT); }
 jzWalk(ctx,[[80,84],[70,122],[104,158],[152,196],[196,150],[226,132],[288,150],[322,158],[356,108],[374,90]]);
 disc(ctx,430,30,3.6,C_MD); textC(ctx,'北',430,50,'bold 11px sans-serif',C_MD);
 poly(ctx,[[425,42],[430,32],[435,42]],1.8,C_MD,true); }
function jzWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur);
 return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6;
 var big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='guide'){ jzScene(ctx);
  ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,114,74,2.2,C_HI); ring(ctx,112,114,82,1.3,C_FAINT);
  jzSpot(ctx,sel,112,120,1.5,C_HI,true);
  ctx.fillStyle='#000000'; ctx.fillRect(62,196,100,22);
  textC(ctx,JZ_NAMES[sel],112,212,'bold 15px sans-serif',C_HI);
  beam(ctx,188,104,262,104); disc(ctx,262,104,3.6,C_HI);
  person(ctx,406,208,13,C_MD); line(ctx,372,210,440,210,2,C_DIM);
  var bl=jzWrap(big,9),dl=jzWrap(detail,11);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  line(ctx,272,66+bl.length*25,372,66+bl.length*25,2,C_DIM);
  disc(ctx,322,66+bl.length*25,3,C_HI);
  for(i=0;i<dl.length;i++)
   textC(ctx,dl[i],322,88+bl.length*25+i*20,'13px sans-serif',C_MD);
 } else { jzScene(ctx);
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
  if(kind!=='record'){ beam(ctx,226,222,JZ_POS[sel][0],JZ_POS[sel][1]-34);
   disc(ctx,JZ_POS[sel][0],JZ_POS[sel][1]-34,3.6,C_HI); }
  for(i=0;i<6;i++){ var px=JZ_POS[i][0],py=JZ_POS[i][1];
   var hot=kind==='record'?(i<n):(i===sel);
   if(hot){ ring(ctx,px,py,43,2,'rgba(125,255,158,0.6)');
    ring(ctx,px,py,49,1.2,C_FAINT); }
   ctx.fillStyle='rgba(0,0,0,0.55)';
   ctx.beginPath(); ctx.ellipse(px,py,40,30,0,0,Math.PI*2); ctx.fill();
   jzSpot(ctx,i,px,py,hot?0.98:0.88,hot?C_HI:C_DIM,hot);
   var nw=textW(JZ_NAMES[i],12)+14; ctx.fillStyle='#000000';
   ctx.fillRect(px-nw/2,py+30,nw,17);
   textC(ctx,JZ_NAMES[i],px,py+43,(hot?'bold 12px':'11px')+' sans-serif',
     hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+40,py-30,3.8,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD);
  if(big){ var bs=big.length>15?14:17;
   var bw=Math.min(360,textW(big,bs)+26);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,3,bw,28);
   textC(ctx,big,226,24,'bold '+bs+'px sans-serif',C_HI); }
  if(kind==='record'&&detail){ var dw=textW(detail,12)+20;
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,34,dw,20);
   textC(ctx,detail,226,48,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
