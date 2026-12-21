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

var HGS_NAMES=['大瀑布','天星桥','陡坡塘','神龙洞','郎宫','布依村寨'];
var HGS_X=[52,124,196,268,340,410];
var HGS_Y=[88,146,84,144,86,146];
function hgsSpot(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ poly(ctx,[[-28,26],[-28,-26],[-14,-26],[-14,26]],2,C_DIM,true);
   poly(ctx,[[28,26],[28,-26],[14,-26],[14,26]],2,C_DIM,true);
   for(k=0;k<7;k++){ var fx=-12+k*4;
     line(ctx,fx,-26,fx+(k%2?2:-2),16,2.2,k%2?C_HI:C_MD); }
   line(ctx,-16,-26,16,-26,2.6,C_HI);
   arc(ctx,0,20,17,0.15,Math.PI-0.15,2.2,C_MD);
   arc(ctx,0,25,11,0.15,Math.PI-0.15,1.8,C_HI);
   disc(ctx,-18,14,2.2,C_HI); disc(ctx,18,10,2.2,C_HI);
   ring(ctx,-21,-32,7,1.8,C_MD); ring(ctx,21,-32,7,1.8,C_MD); }
 else if(i===1){ arc(ctx,0,8,27,Math.PI*1.08,Math.PI*1.92,3.4,c);
   arc(ctx,0,14,20,Math.PI*1.1,Math.PI*1.9,2.4,C_MD);
   for(k=0;k<5;k++){ var px=-20+k*10,py=-13+Math.abs(k-2)*3;
     line(ctx,px,py,px,py-8,2.2,c); disc(ctx,px,py-10,2.2,C_HI); }
   arc(ctx,0,2,27,Math.PI*1.12,Math.PI*1.88,1.8,C_MD);
   line(ctx,-27,8,-27,22,2.6,c); line(ctx,27,8,27,22,2.6,c);
   wave(ctx,24,-28,28,C_HI,2.2,3);
   disc(ctx,-12,18,3,C_MD); disc(ctx,8,20,3.6,C_MD); disc(ctx,20,16,2.6,C_MD);
   line(ctx,22,-6,22,-20,2.4,C_MD); ring(ctx,22,-26,8,1.9,C_MD); }
 else if(i===2){ var lw=[20,26,30],ly=[-22,-6,10];
   for(k=0;k<3;k++){ line(ctx,-lw[k],ly[k],lw[k],ly[k],3,c);
     for(var j=0;j<6;j++){ var fx2=-lw[k]+5+j*(lw[k]*2-10)/5;
       line(ctx,fx2,ly[k]+2,fx2,ly[k]+13,1.9,j%2?C_HI:C_MD); } }
   poly(ctx,[[-30,26],[-30,-26],[-20,-26],[-20,26]],1.8,C_DIM,true);
   poly(ctx,[[30,26],[30,-26],[20,-26],[20,26]],1.8,C_DIM,true);
   wave(ctx,26,-26,26,C_HI,2.2,3); disc(ctx,0,-30,2.6,C_HI); }
 else if(i===3){ poly(ctx,[[-27,26],[-27,-14],[-14,-27],[12,-27],[27,-12],[27,26]],w,c,true);
   fillPoly(ctx,[[-25,24],[-25,-13],[-13,-25],[11,-25],[25,-11],[25,24]],C_FILL);
   arc(ctx,0,24,15,Math.PI,0,2.8,C_HI);
   line(ctx,-15,24,-15,6,2.4,C_HI); line(ctx,15,24,15,6,2.4,C_HI);
   ctx.fillStyle='#000000'; ctx.beginPath();
   ctx.moveTo(-14,24); ctx.lineTo(-14,7); ctx.arc(0,7,14,Math.PI,0);
   ctx.lineTo(14,24); ctx.closePath(); ctx.fill();
   for(k=0;k<4;k++){ var sx=-18+k*12;
     poly(ctx,[[sx,-18],[sx+5,-18],[sx+2,-6-k%2*4]],1.8,C_MD,true); }
   wave(ctx,27,-8,26,C_HI,2,3);
   line(ctx,-24,-20,-24,-4,1.8,C_MD); disc(ctx,-24,0,2.2,C_MD);
   disc(ctx,20,-20,2.2,C_HI); }
 else if(i===4){ poly(ctx,[[-28,-8],[0,-24],[28,-8]],w,c);
   poly(ctx,[[-20,-20],[0,-33],[20,-20]],w,c);
   line(ctx,0,-33,0,-39,2.2,C_HI); disc(ctx,0,-41,2.6,C_HI);
   line(ctx,-22,-8,22,-8,2.4,c);
   for(k=0;k<4;k++)line(ctx,-18+k*12,-8,-18+k*12,16,2.4,c);
   poly(ctx,[[-7,16],[-7,-2],[7,-2],[7,16]],2.2,C_HI,true);
   disc(ctx,0,6,2.4,C_HI);
   disc(ctx,-24,-2,3.4,C_MD); disc(ctx,24,-2,3.4,C_MD);
   line(ctx,-24,-8,-24,-5,1.8,C_MD); line(ctx,24,-8,24,-5,1.8,C_MD);
   line(ctx,-26,16,26,16,2.6,c);
   line(ctx,-16,22,16,22,2.2,C_MD); line(ctx,-10,27,10,27,2.2,C_MD); }
 else { var hx=[-16,15],hy=[-2,-8];
   for(k=0;k<2;k++){ poly(ctx,[[hx[k]-17,hy[k]],[hx[k],hy[k]-15],[hx[k]+17,hy[k]]],w,c,true);
     fillPoly(ctx,[[hx[k]-15,hy[k]-1],[hx[k],hy[k]-13],[hx[k]+15,hy[k]-1]],C_FILL2);
     ctx.strokeStyle=c; ctx.lineWidth=2;
     ctx.strokeRect(hx[k]-12,hy[k],24,13);
     line(ctx,hx[k]-12,hy[k]+13,hx[k]-12,hy[k]+27,2.4,c);
     line(ctx,hx[k]+12,hy[k]+13,hx[k]+12,hy[k]+27,2.4,c);
     line(ctx,hx[k],hy[k]+13,hx[k],hy[k]+27,2,C_DIM);
     poly(ctx,[[hx[k]-4,hy[k]+13],[hx[k]-4,hy[k]+4],[hx[k]+4,hy[k]+4],[hx[k]+4,hy[k]+13]],1.8,C_HI);
     disc(ctx,hx[k]+8,hy[k]+6,1.8,C_HI); }
   line(ctx,-4,25,4,12,2,C_MD); line(ctx,0,25,8,12,2,C_MD);
   for(k=0;k<3;k++)line(ctx,-2+k*2,21-k*4,5+k*2,21-k*4,1.7,C_MD);
   line(ctx,-30,27,30,27,2.2,C_MD); }
 ctx.restore(); }
function hgsFrame(ctx,x,y,r,c){ var a=r-13;
 line(ctx,x-r,y-r,x-a,y-r,3.4,c); line(ctx,x-r,y-r,x-r,y-a,3.4,c);
 line(ctx,x+a,y-r,x+r,y-r,3.4,c); line(ctx,x+r,y-r,x+r,y-a,3.4,c);
 line(ctx,x-r,y+a,x-r,y+r,3.4,c); line(ctx,x-r,y+r,x-a,y+r,3.4,c);
 line(ctx,x+a,y+r,x+r,y+r,3.4,c); line(ctx,x+r,y+a,x+r,y+r,3.4,c); }
function hgsScene(ctx){ var k;
 fillPoly(ctx,[[0,196],[0,84],[44,52],[92,74],[120,196]],C_FILL);
 fillPoly(ctx,[[452,196],[452,78],[406,48],[360,72],[332,196]],C_FILL);
 poly(ctx,[[0,84],[44,52],[92,74],[120,196]],1.8,C_FAINT);
 poly(ctx,[[452,78],[406,48],[360,72],[332,196]],1.8,C_FAINT);
 for(k=0;k<11;k++){ var fx=202+k*5;
   line(ctx,fx,42,fx+(k%2?3:-3),164,1.7,k%2?'rgba(125,255,158,0.5)':C_FAINT); }
 line(ctx,196,42,258,42,2.6,C_DIM);
 line(ctx,192,104,262,104,2.2,C_FAINT); line(ctx,188,150,266,150,2.2,C_FAINT);
 arc(ctx,227,176,44,0.1,Math.PI-0.1,2,C_DIM);
 arc(ctx,227,184,30,0.1,Math.PI-0.1,1.7,C_FAINT);
 arc(ctx,352,128,86,Math.PI*1.15,Math.PI*1.72,1.6,'rgba(125,255,158,0.35)');
 arc(ctx,352,128,74,Math.PI*1.15,Math.PI*1.72,1.4,'rgba(125,255,158,0.22)');
 for(k=0;k<8;k++){ var tx=26+k*14,ty=70-(k%3)*8;
   ring(ctx,tx,ty,7,1.5,C_FAINT); ring(ctx,426-k*13,ty+4,6,1.5,C_FAINT); }
 wave(ctx,200,8,444,C_MD,2.4,4); wave(ctx,212,8,444,C_DIM,2,4);
 steam(ctx,206,168,30,C_DIM,2); steam(ctx,248,168,34,C_DIM,2); }
function hgsWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 hgsScene(ctx);
 if(kind==='photo'){ ctx.fillStyle='rgba(0,0,0,0.68)'; ctx.fillRect(24,30,214,192);
   hgsSpot(ctx,sel,131,118,2.15,C_HI,true);
   hgsFrame(ctx,131,118,88,C_HI); ring(ctx,131,118,26,1.6,'rgba(125,255,158,0.6)');
   disc(ctx,131,118,3,C_HI);
   line(ctx,131,84,131,98,2,C_MD); line(ctx,131,138,131,152,2,C_MD);
   textC(ctx,HGS_NAMES[sel],131,218,'bold 14px sans-serif',C_HI);
   ctx.fillStyle=C_FILL2; rr(ctx,374,36,52,34,6); ctx.fill();
   ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; rr(ctx,374,36,52,34,6); ctx.stroke();
   ring(ctx,400,53,10,2.4,C_HI); disc(ctx,400,53,4,C_HI);
   poly(ctx,[[388,36],[394,28],[408,28],[414,36]],2.2,C_MD,true);
   disc(ctx,418,43,2.6,C_HI); beam(ctx,374,58,224,96); disc(ctx,224,96,4,C_HI);
   var bl=hgsWrap(big,9),dl=hgsWrap(detail,12);
   for(i=0;i<bl.length;i++){ var bw=textW(bl[i],19)+18;
     ctx.fillStyle='#000000'; ctx.fillRect(344-bw/2,88+i*27,bw,29);
     textC(ctx,bl[i],344,110+i*27,'bold 19px sans-serif',C_HI); }
   for(i=0;i<dl.length;i++){ var dw=textW(dl[i],13)+16;
     ctx.fillStyle='#000000'; ctx.fillRect(344-dw/2,98+bl.length*27+i*21,dw,22);
     textC(ctx,dl[i],344,114+bl.length*27+i*21,'13px sans-serif',C_MD); }
 } else { var n=kind==='record'?Math.min(12,recordsOf(page).length):-1;
   if(kind!=='record'){ beam(ctx,226,42,HGS_X[sel],HGS_Y[sel]-42);
     disc(ctx,HGS_X[sel],HGS_Y[sel]-42,4,C_HI); }
   for(i=0;i<6;i++){ var got=kind==='record'?Math.max(0,Math.min(2,n-i*2)):0;
     var hot=kind==='record'?(got>0):(i===sel);
     if(kind==='record'&&got>0)hgsFrame(ctx,HGS_X[i],HGS_Y[i],40,got===2?C_HI:C_MD);
     if(kind!=='record'&&i===sel){ hgsFrame(ctx,HGS_X[i],HGS_Y[i],42,C_HI);
       ring(ctx,HGS_X[i],HGS_Y[i],36,1.4,'rgba(125,255,158,0.45)'); }
     hgsSpot(ctx,i,HGS_X[i],HGS_Y[i],hot?0.98:0.86,hot?C_HI:C_DIM,hot);
     var nw=textW(HGS_NAMES[i],12)+14; ctx.fillStyle='#000000';
     ctx.fillRect(HGS_X[i]-nw/2,HGS_Y[i]+32,nw,17);
     textC(ctx,HGS_NAMES[i],HGS_X[i],HGS_Y[i]+45,
       (hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
     if(kind==='record'){ disc(ctx,HGS_X[i]-7,HGS_Y[i]+56,3.2,got>=1?C_HI:C_FAINT);
       disc(ctx,HGS_X[i]+7,HGS_Y[i]+56,3.2,got>=2?C_HI:C_FAINT); } }
   if(big){ var bs=big.length>15?14:17,bw2=Math.min(440,textW(big,bs)+26);
     ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,4,bw2,29);
     textC(ctx,big,226,26,'bold '+bs+'px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw2=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,196,dw2,20);
     textC(ctx,detail,226,210,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
