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

var CQH_NAMES=['毛肚','鸭肠','黄喉','郡肝','肥牛卷','脑花'];
var CQH_X=[170,226,282,170,226,282];
var CQH_Y=[84,84,84,158,158,158];
function cqhFood(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ poly(ctx,[[-20,8],[-18,-8],[-9,-16],[0,-10],[8,-18],[16,-9],[20,6],[10,15],[-8,16]],
     w,c,true);
   fillPoly(ctx,[[-18,7],[-16,-7],[-9,-14],[0,-9],[8,-16],[15,-8],[18,5],[9,13],[-7,14]],C_FILL2);
   for(k=0;k<4;k++)arc(ctx,-12+k*8,2,6,Math.PI*1.05,Math.PI*1.95,1.9,C_MD);
   for(k=0;k<5;k++)disc(ctx,-13+k*7,10,1.6,C_HI);
   line(ctx,0,-10,0,13,1.6,C_DIM); }
 else if(i===1){ for(k=0;k<3;k++){ var oy=-11+k*11;
     wave(ctx,oy,-21,21,c,3.2,5); wave(ctx,oy+4,-19,19,C_MD,2,4); }
   arc(ctx,21,-11,6,-1.4,1.4,2.6,c); arc(ctx,-21,0,6,1.7,4.6,2.6,c);
   disc(ctx,-12,-11,2,C_HI); disc(ctx,8,11,2,C_HI); }
 else if(i===2){ for(k=0;k<3;k++){ var ox=-13+k*13;
     poly(ctx,[[ox-8,14],[ox-6,-12],[ox+2,-17],[ox+8,-10],[ox+7,14]],w,c,true);
     fillPoly(ctx,[[ox-6,13],[ox-4,-11],[ox+2,-15],[ox+6,-9],[ox+5,13]],C_FILL2);
     line(ctx,ox,-12,ox,12,1.6,C_MD); }
   arc(ctx,0,16,20,0.15,Math.PI-0.15,2,C_DIM); }
 else if(i===3){ var gx=[-13,4,-4,13],gy=[-6,-11,8,6];
   for(k=0;k<4;k++){ ctx.beginPath();
     ctx.ellipse(gx[k],gy[k],11,9,k*0.5,0,Math.PI*2);
     ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
     arc(ctx,gx[k],gy[k],5.5,0.4,2.6,1.8,C_MD);
     disc(ctx,gx[k]+2,gy[k]-2,1.7,C_HI); } }
 else if(i===4){ ctx.beginPath(); ctx.ellipse(-8,0,15,16,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   arc(ctx,-8,0,10.5,0.3,5.6,2.2,C_MD); arc(ctx,-8,0,6,1.2,6.4,2.2,C_HI);
   disc(ctx,-8,0,2.2,C_HI);
   poly(ctx,[[4,-13],[20,-9],[20,11],[4,14]],w,c,true);
   line(ctx,8,-11,8,13,1.7,C_MD); line(ctx,14,-10,14,12,1.7,C_DIM);
   wave(ctx,1,6,19,C_MD,1.8,3); }
 else { var hx=[-11,0,11,-6,6],hy=[-4,-10,-4,8,8];
   for(k=0;k<5;k++){ disc(ctx,hx[k],hy[k],10,C_FILL2);
     ring(ctx,hx[k],hy[k],10,2,c); }
   arc(ctx,-8,-5,5,0.2,3.4,2,C_MD); arc(ctx,7,-7,5,2.8,6,2,C_MD);
   arc(ctx,-3,7,5,3.4,6.6,2,C_MD); arc(ctx,9,6,4.4,0.6,3.8,2,C_MD);
   line(ctx,0,-14,0,14,1.8,C_DIM);
   disc(ctx,-12,3,1.8,C_HI); disc(ctx,12,-1,1.8,C_HI); }
 ctx.restore(); }
function cqhPot(ctx,cx,cy,r,sel,litN){ var k;
 ring(ctx,cx,cy,r+13,2,C_FAINT); ring(ctx,cx,cy,r+6,1.4,C_DIM);
 disc(ctx,cx,cy,r,C_FILL); ring(ctx,cx,cy,r,3.4,C_MD);
 ring(ctx,cx,cy,r-9,1.8,C_DIM);
 var g=r*0.36;
 line(ctx,cx-g,cy-r+12,cx-g,cy+r-12,2.6,C_MD);
 line(ctx,cx+g,cy-r+12,cx+g,cy+r-12,2.6,C_MD);
 line(ctx,cx-r+12,cy-g,cx+r-12,cy-g,2.6,C_MD);
 line(ctx,cx-r+12,cy+g,cx+r-12,cy+g,2.6,C_MD);
 wave(ctx,cy-2,cx-r+18,cx-g-6,C_MD,2.2,4);
 wave(ctx,cy+6,cx+g+6,cx+r-18,C_MD,2.2,4);
 for(k=0;k<14;k++){ var a=k*2.4,rr2=r-20-(k%4)*13;
   disc(ctx,cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2*0.92,1.9,k%3?C_HI:C_MD); }
 for(k=0;k<5;k++){ var px=cx-24+k*12;
   poly(ctx,[[px,cy-6],[px+7,cy-1],[px,cy+5]],1.8,C_HI,true); }
 ring(ctx,cx,cy,13,2,C_MD); disc(ctx,cx,cy,3.4,C_HI);
 for(k=0;k<6;k++){ var hot=litN>=0?(k<litN):(k===sel);
   if(hot)ring(ctx,CQH_X[k],CQH_Y[k]-4,27,1.9,'rgba(125,255,158,0.65)');
   cqhFood(ctx,k,CQH_X[k],CQH_Y[k]-6,hot?0.72:0.62,hot?C_HI:C_DIM,hot);
   textC(ctx,CQH_NAMES[k],CQH_X[k],CQH_Y[k]+24,
     (hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
 steam(ctx,cx-r+26,cy-r+16,34,C_MD,2.3);
 steam(ctx,cx+r-26,cy-r+12,38,C_MD,2.3); }
function cqhSides(ctx){ var k;
 ring(ctx,52,150,34,2.4,C_MD); ring(ctx,52,150,26,1.8,C_DIM);
 wave(ctx,146,32,72,C_HI,2.2,3);
 for(k=0;k<5;k++)disc(ctx,38+k*8,156+(k%2)*5,2,C_MD);
 line(ctx,20,190,84,190,2.2,C_DIM);
 ring(ctx,400,150,34,2.4,C_MD); ring(ctx,400,150,26,1.8,C_DIM);
 for(k=0;k<6;k++){ var a=k*Math.PI/3;
   disc(ctx,400+Math.cos(a)*15,150+Math.sin(a)*15,4.4,C_MD);
   ring(ctx,400+Math.cos(a)*15,150+Math.sin(a)*15,4.4,1.6,C_HI); }
 disc(ctx,400,150,4,C_HI);
 line(ctx,368,190,432,190,2.2,C_DIM);
 line(ctx,36,44,36,96,2.2,C_DIM);
 for(k=0;k<4;k++){ poly(ctx,[[36,52+k*13],[46,58+k*13],[36,64+k*13]],1.9,C_MD,true);
   disc(ctx,36,52+k*13,2.2,C_HI); }
 line(ctx,416,44,416,96,2.2,C_DIM);
 for(k=0;k<4;k++){ poly(ctx,[[416,52+k*13],[406,58+k*13],[416,64+k*13]],1.9,C_MD,true);
   disc(ctx,416,52+k*13,2.2,C_HI); } }
function cqhWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='watch'){ poly(ctx,[[36,150],[264,150],[238,206],[62,206]],3,C_MD,true);
   fillPoly(ctx,[[44,158],[256,158],[236,200],[64,200]],C_FILL2);
   wave(ctx,158,48,252,C_HI,2.8,5); wave(ctx,170,56,244,C_MD,2,4);
   line(ctx,118,150,118,202,2.6,C_MD); line(ctx,182,150,182,202,2.6,C_MD);
   for(i=0;i<10;i++){ var bx=62+i*20,br=3+((i*7)%5);
     ring(ctx,bx,182-((i*13)%16),br,1.8,i%2?C_MD:C_HI); }
   for(i=0;i<6;i++)disc(ctx,74+i*32,164+(i%2)*7,2.2,C_HI);
   line(ctx,262,158,316,140,7,C_DIM); ring(ctx,322,138,8,2.4,C_MD);
   cqhFood(ctx,sel,150,104,1.5,C_HI,true);
   line(ctx,168,84,262,34,4,C_HI); line(ctx,158,92,244,30,4,C_MD);
   for(i=0;i<4;i++)disc(ctx,138+i*9,132+i*5,2.2,C_HI);
   steam(ctx,84,128,30,C_MD,2.2); steam(ctx,224,124,34,C_MD,2.2);
   for(i=0;i<7;i++){ var fx=76+i*26;
     poly(ctx,[[fx-8,222],[fx-2,208],[fx+3,216],[fx+8,204],[fx+10,222]],1.8,C_MD); }
   ring(ctx,378,150,54,2,'rgba(125,255,158,0.55)'); ring(ctx,378,150,62,1.2,C_FAINT);
   cqhFood(ctx,sel,378,146,1.35,C_HI,true);
   textC(ctx,CQH_NAMES[sel],378,220,'bold 14px sans-serif',C_HI);
   var bl=cqhWrap(big,11),dl=cqhWrap(detail,14);
   for(i=0;i<bl.length;i++)textC(ctx,bl[i],196,28+i*25,'bold 19px sans-serif',C_HI);
   for(i=0;i<dl.length;i++)textC(ctx,dl[i],196,36+bl.length*25+i*19,'12px sans-serif',C_MD);
 } else { cqhSides(ctx);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   cqhPot(ctx,226,122,88,sel,n);
   if(kind!=='record'){ var sx=CQH_X[sel],sy=CQH_Y[sel]-6;
     line(ctx,sx+8,sy-8,sx+86,18,4,C_HI);
     line(ctx,sx-2,sy-12,sx+66,12,4,C_MD);
     disc(ctx,sx,sy-10,3.4,C_HI);
     for(i=0;i<3;i++)disc(ctx,sx-6+i*7,sy+16+i*6,2,C_HI); }
   if(big){ var bw=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,4,bw,28);
     textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,196,dw,20);
     textC(ctx,detail,226,210,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
