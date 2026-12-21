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

var NAMES=['Classic','Petticoat','Fingers','Rounds','Millionaire','Ginger'];
var FULL=['Classic Shortbread','Petticoat Tails','Fingers','Rounds','Millionaire\'s','Ginger Shortbread'];
var SX=[44,118,192,266,340,414];
function sbShape(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,a,b;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ ctx.beginPath(); ctx.ellipse(0,0,25,15,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(0,0,18,9,0,0,Math.PI*2);
   ctx.strokeStyle=C_DIM; ctx.lineWidth=1.5; ctx.stroke();
   for(a=-1;a<=1;a++)for(b=-1;b<=1;b++)disc(ctx,a*11,b*5,1.7,c); }
 else if(i===1){ fillPoly(ctx,[[-24,-4],[24,-4],[0,17]],C_FILL2);
   arc(ctx,0,-4,24,Math.PI,0,w,c); line(ctx,-24,-4,0,17,w,c); line(ctx,24,-4,0,17,w,c);
   line(ctx,-15,-5,0,17,1.5,C_DIM); line(ctx,15,-5,0,17,1.5,C_DIM); line(ctx,0,-13,0,17,1.5,C_DIM);
   disc(ctx,-11,-9,1.8,c); disc(ctx,11,-9,1.8,c); disc(ctx,0,-2,1.8,c); }
 else if(i===2){ for(a=0;a<3;a++){ var fx=-21+a*14;
     ctx.fillStyle=C_FILL2; rr(ctx,fx,-17,11,34,3); ctx.fill();
     ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,fx,-17,11,34,3); ctx.stroke();
     line(ctx,fx+2,-11,fx+9,-11,1.6,C_DIM);
     for(b=0;b<3;b++)disc(ctx,fx+5.5,-4+b*8,1.6,c); } }
 else if(i===3){ var px=[-13,13,-13,13],py=[-9,-9,9,9];
   for(a=0;a<4;a++){ disc(ctx,px[a],py[a],10,C_FILL2); ring(ctx,px[a],py[a],10,w,c);
     ring(ctx,px[a],py[a],5.5,1.4,C_DIM); disc(ctx,px[a],py[a],1.8,c); } }
 else if(i===4){ ctx.fillStyle=C_FILL2; rr(ctx,-22,-16,44,32,3); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-22,-16,44,32,3); ctx.stroke();
   wave(ctx,-10,-20,20,c,2.6,3); line(ctx,-22,-3,22,-3,2,C_MD); line(ctx,-22,6,22,6,2,C_DIM);
   for(a=0;a<5;a++)disc(ctx,-16+a*8,11,1.7,c);
   line(ctx,-22,-16,-14,-22,1.8,C_DIM); line(ctx,22,-16,14,-22,1.8,C_DIM); }
 else { ring(ctx,0,-13,8,w,c); disc(ctx,-3,-14,1.6,c); disc(ctx,3,-14,1.6,c);
   arc(ctx,0,-11,4,0.2,Math.PI-0.2,1.8,c);
   poly(ctx,[[-7,-5],[7,-5],[9,8],[-9,8]],w,c,true);
   line(ctx,-7,-2,-19,-10,4.5,c); line(ctx,7,-2,19,-10,4.5,c);
   line(ctx,-4,8,-11,19,4.5,c); line(ctx,4,8,11,19,4.5,c);
   disc(ctx,0,0,1.9,C_HI); disc(ctx,0,5,1.9,C_HI); }
 ctx.restore(); }
function sbTray(ctx,i,x,y,s,c,hot){
 if(hot){ ctx.beginPath(); ctx.ellipse(x,y+16*s,36*s,10*s,0,0,Math.PI*2);
   ctx.strokeStyle='rgba(125,255,158,0.55)'; ctx.lineWidth=1.8; ctx.stroke(); }
 ctx.beginPath(); ctx.ellipse(x,y+17*s,31*s,7*s,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=hot?2.8:2; ctx.stroke();
 line(ctx,x-24*s,y+22*s,x+24*s,y+22*s,1.6,C_DIM);
 sbShape(ctx,i,x,y,s,c,hot);
 if(hot){ steam(ctx,x-15*s,y-26*s,24*s,C_MD,2.2); steam(ctx,x+14*s,y-28*s,28*s,C_MD,2.2); } }
function sbOven(ctx,cx,base,r){ var k,a;
 arc(ctx,cx,base,r,Math.PI,0,3.2,C_MD); arc(ctx,cx,base,r-15,Math.PI,0,2,C_DIM);
 arc(ctx,cx,base,r-30,Math.PI,0,1.5,C_FAINT);
 for(k=0;k<=12;k++){ a=Math.PI+k*Math.PI/12;
   line(ctx,cx+Math.cos(a)*(r-15),base+Math.sin(a)*(r-15),
        cx+Math.cos(a)*r,base+Math.sin(a)*r,1.6,C_DIM); }
 line(ctx,cx-r,base,cx-r,base+36,3,C_MD); line(ctx,cx+r,base,cx+r,base+36,3,C_MD);
 line(ctx,cx-r+15,base,cx-r+15,base+36,1.8,C_DIM); line(ctx,cx+r-15,base,cx+r-15,base+36,1.8,C_DIM);
 for(k=0;k<7;k++){ var fx=cx-r+42+k*(2*r-84)/6;
   poly(ctx,[[fx-7,base+34],[fx-2,base+16],[fx+3,base+26],[fx+7,base+12],[fx+9,base+34]],1.8,C_MD);
   disc(ctx,fx+1,base+30,2,C_HI); }
 line(ctx,cx-r+24,base+36,cx+r-24,base+36,3,C_MD);
 line(ctx,cx-30,base+30,cx+26,base+24,3.4,C_DIM); line(ctx,cx-24,base+24,cx+32,base+31,3.4,C_DIM); }
function sbTartan(ctx){ var k;
 ctx.fillStyle=C_FILL; ctx.fillRect(12,188,428,20);
 for(k=0;k<24;k++){ var x=2+k*19;
   line(ctx,x,188,x+20,208,1.2,C_FAINT); line(ctx,x+20,188,x,208,1.2,C_FAINT); }
 line(ctx,12,188,440,188,3,C_MD); line(ctx,12,195,440,195,1.8,C_DIM);
 line(ctx,12,202,440,202,1.8,C_DIM); line(ctx,12,208,440,208,2.4,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||'');
 if(kind==='watch'){ sbOven(ctx,192,166,118);
   textC(ctx,big,226,26,'bold 19px sans-serif',C_HI);
   textC(ctx,String(d.detail||''),226,46,'12px sans-serif',C_MD);
   line(ctx,258,158,424,188,5,C_MD); line(ctx,258,166,424,196,3,C_DIM);
   ctx.beginPath(); ctx.ellipse(192,162,74,13,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_HI; ctx.lineWidth=2.6; ctx.stroke();
   sbShape(ctx,sel,192,124,1.65,C_HI,true);
   steam(ctx,140,86,34,C_MD,2.4); steam(ctx,246,82,38,C_MD,2.4);
   ring(ctx,192,128,84,1.4,'rgba(125,255,158,0.4)');
   textC(ctx,FULL[sel],226,220,'bold 13px sans-serif',C_HI);
 } else if(kind==='record'){ var n=(recordsOf(page)||[]).length;
   sbOven(ctx,226,150,96); sbTartan(ctx);
   textC(ctx,'Trays watched '+n,226,26,'bold 17px sans-serif',C_HI);
   for(i=0;i<6;i++){ var lit=i<n;
     sbTray(ctx,i,SX[i],142,0.82,lit?C_HI:C_DIM,lit);
     if(lit)disc(ctx,SX[i],180,3.4,C_HI);
     textC(ctx,NAMES[i],SX[i],220,(lit?'bold 11px':'10px')+' sans-serif',lit?C_HI:C_MD); }
 } else { sbOven(ctx,226,150,96); sbTartan(ctx);
   var bw=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,8,bw,27);
   textC(ctx,big,226,27,'bold 17px sans-serif',C_HI);
   beam(ctx,226,58,SX[sel],104); disc(ctx,SX[sel],104,4,C_HI);
   for(i=0;i<6;i++){ var hot=i===sel;
     sbTray(ctx,i,SX[i],hot?138:144,hot?0.95:0.82,hot?C_HI:C_DIM,hot);
     textC(ctx,NAMES[i],SX[i],220,(hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
