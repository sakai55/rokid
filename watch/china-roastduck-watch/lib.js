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

var NAMES=['烤鸭','乳猪','羊排','烤鸡','烤鱼','蔬菜'];
var FULL=['北京烤鸭','烤乳猪','烤羊排','烤鸡','烤鱼','烤蔬菜'];
var SX=[44,118,192,266,340,414];
function rdRoast(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,-34,6,Math.PI*0.9,Math.PI*2.15,2.4,C_MD);
 line(ctx,0,-28,0,-20,2.6,C_MD);
 if(i===0){ ctx.beginPath(); ctx.ellipse(0,8,17,21,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[6,-8],[13,-24],[19,-30]],4.6,c);
   disc(ctx,20,-31,5.4,C_FILL2); ring(ctx,20,-31,5.4,w,c);
   poly(ctx,[[24,-33],[33,-30],[24,-27]],2,c,true); disc(ctx,21,-32,1.5,C_HI);
   arc(ctx,-2,6,11,Math.PI*0.65,Math.PI*1.75,2.2,C_MD);
   line(ctx,-7,27,-10,34,2.6,c); line(ctx,7,27,10,34,2.6,c);
   for(k=0;k<4;k++)disc(ctx,-8+k*5,14+(k%2)*6,1.5,C_HI); }
 else if(i===1){ ctx.beginPath(); ctx.ellipse(-3,4,24,15,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,20,-2,9,w,c); disc(ctx,26,1,3.6,C_MD);
   poly(ctx,[[14,-10],[17,-18],[21,-10]],2,c,true);
   disc(ctx,19,-4,1.6,C_HI); arc(ctx,-27,-2,6,Math.PI*0.4,Math.PI*2.1,2.2,c);
   for(k=0;k<4;k++)line(ctx,-17+k*11,16,-18+k*11,25,2.8,c);
   arc(ctx,-4,2,15,Math.PI*1.05,Math.PI*1.85,2,C_MD);
   for(k=0;k<5;k++)line(ctx,-18+k*8,-8,-14+k*8,12,1.4,C_FAINT); }
 else if(i===2){ arc(ctx,0,2,24,Math.PI*0.95,Math.PI*2.05,3.4,c);
   for(k=0;k<6;k++){ var rx=-20+k*8;
     arc(ctx,rx,4,13,Math.PI*1.02,Math.PI*1.98,2.4,c);
     disc(ctx,rx,-10,2.2,C_HI); }
   line(ctx,-24,8,24,8,2.6,C_MD); line(ctx,-20,15,20,15,2,C_DIM);
   for(k=0;k<5;k++)disc(ctx,-16+k*8,11,1.6,C_HI); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(0,8,18,19,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,13,-14,7,w,c); disc(ctx,9,-21,3.2,c); disc(ctx,14,-22,3.4,c); disc(ctx,19,-20,3,c);
   poly(ctx,[[19,-15],[27,-12],[19,-9]],2,c,true); disc(ctx,14,-15,1.5,C_HI);
   arc(ctx,-3,7,11,Math.PI*0.6,Math.PI*1.8,2.2,C_MD);
   line(ctx,-8,25,-13,33,3,c); disc(ctx,-14,34,3.4,C_HI);
   line(ctx,8,25,13,33,3,c); disc(ctx,14,34,3.4,C_HI); }
 else if(i===4){ poly(ctx,[[-26,2],[-12,-13],[14,-11],[26,2],[14,15],[-12,17]],w,c,true);
   fillPoly(ctx,[[-24,2],[-12,-11],[13,-9],[24,2],[13,13],[-11,15]],C_FILL2);
   poly(ctx,[[24,2],[34,-9],[32,13]],w,c,true);
   disc(ctx,-17,-2,2.2,C_HI); arc(ctx,-8,2,10,-1.15,1.15,2.2,C_MD);
   poly(ctx,[[-2,-11],[5,-20],[10,-10]],2,c,true);
   poly(ctx,[[-1,15],[6,23],[11,14]],2,c,true);
   for(k=0;k<4;k++)arc(ctx,-2+k*7,3,5,-1.1,1.1,1.5,C_DIM); }
 else { for(k=0;k<3;k++){ var ox=-14+k*14;
     line(ctx,ox-5,26,ox+7,-24,2.2,C_MD);
     ctx.fillStyle=C_FILL2; rr(ctx,ox-7,-19,12,10,2); ctx.fill();
     ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,ox-7,-19,12,10,2); ctx.stroke();
     disc(ctx,ox+1,-2,6.4,C_FILL2); ring(ctx,ox+1,-2,6.4,w,c);
     arc(ctx,ox+2,12,7,Math.PI,0,2.4,c); line(ctx,ox-5,12,ox+9,12,2,c);
     disc(ctx,ox+1,-2,1.8,C_HI); } }
 ctx.restore(); }
function rdFlames(ctx,y,x0,x1,big){ var k,n=big?9:13;
 for(k=0;k<n;k++){ var fx=x0+(x1-x0)*k/(n-1),fh=big?30:20;
   poly(ctx,[[fx-8,y],[fx-3,y-fh*0.55],[fx+2,y-fh*0.35],[fx+6,y-fh],[fx+9,y]],1.9,C_MD);
   disc(ctx,fx+1,y-5,2,C_HI); }
 line(ctx,x0-14,y+3,x1+14,y+3,3,C_MD); }
function rdOven(ctx,cx,base,r){ var k,a;
 arc(ctx,cx,base,r,Math.PI,0,3.4,C_MD); arc(ctx,cx,base,r-16,Math.PI,0,2.1,C_DIM);
 arc(ctx,cx,base,r-32,Math.PI,0,1.5,C_FAINT);
 for(k=0;k<=14;k++){ a=Math.PI+k*Math.PI/14;
   line(ctx,cx+Math.cos(a)*(r-16),base+Math.sin(a)*(r-16),
        cx+Math.cos(a)*r,base+Math.sin(a)*r,1.7,C_DIM); }
 line(ctx,cx-r,base,cx-r,base+44,3.2,C_MD); line(ctx,cx+r,base,cx+r,base+44,3.2,C_MD);
 line(ctx,cx-r+16,base,cx-r+16,base+44,1.9,C_DIM); line(ctx,cx+r-16,base,cx+r-16,base+44,1.9,C_DIM);
 for(k=0;k<4;k++){ line(ctx,cx-r,base+11+k*11,cx-r+16,base+11+k*11,1.5,C_FAINT);
   line(ctx,cx+r-16,base+11+k*11,cx+r,base+11+k*11,1.5,C_FAINT); }
 line(ctx,cx-r+22,base-r+42,cx+r-22,base-r+42,3,C_MD);
 for(k=0;k<6;k++){ var hx=cx-r+34+k*(2*r-68)/5;
   arc(ctx,hx,base-r+48,5,Math.PI,0,2,C_DIM); } }
function rdTray(ctx){ var k;
 ctx.beginPath(); ctx.ellipse(226,202,196,9,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.stroke();
 for(k=0;k<9;k++)disc(ctx,66+k*40,200+(k%2)*4,2,C_HI);
 line(ctx,52,210,400,210,1.8,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||'');
 if(kind==='watch'){ rdOven(ctx,226,156,132);
   var bw=textW(big,19)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,6,bw,29);
   textC(ctx,big,226,27,'bold 19px sans-serif',C_HI);
   textC(ctx,String(d.detail||''),226,48,'12px sans-serif',C_MD);
   ring(ctx,226,118,78,1.5,'rgba(125,255,158,0.45)');
   line(ctx,226,58,226,72,3,C_MD);
   rdRoast(ctx,sel,226,122,1.72,C_HI,true);
   steam(ctx,168,84,32,C_MD,2.4); steam(ctx,286,80,36,C_MD,2.4);
   rdFlames(ctx,196,128,324,true); rdTray(ctx);
   textC(ctx,FULL[sel],226,222,'bold 13px sans-serif',C_HI);
 } else if(kind==='record'){ var n=(recordsOf(page)||[]).length;
   rdOven(ctx,226,150,196);
   textC(ctx,'已看 '+n,226,26,'bold 17px sans-serif',C_HI);
   for(i=0;i<6;i++){ var lit=i<n;
     if(lit)ring(ctx,SX[i],122,35,1.8,'rgba(125,255,158,0.55)');
     rdRoast(ctx,i,SX[i],122,0.88,lit?C_HI:C_DIM,lit);
     if(lit)steam(ctx,SX[i]-12,76,22,C_MD,2);
     textC(ctx,NAMES[i],SX[i],222,(lit?'bold 12px':'11px')+' sans-serif',lit?C_HI:C_MD); }
   rdFlames(ctx,192,52,400,false); rdTray(ctx);
 } else { rdOven(ctx,226,150,196);
   var bw2=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,6,bw2,28);
   textC(ctx,big,226,26,'bold 17px sans-serif',C_HI);
   ring(ctx,SX[sel],122,38,2,'rgba(125,255,158,0.6)');
   beam(ctx,226,40,SX[sel],80); disc(ctx,SX[sel],80,4,C_HI);
   for(i=0;i<6;i++){ var hot=i===sel;
     rdRoast(ctx,i,SX[i],hot?118:124,hot?1.0:0.88,hot?C_HI:C_DIM,hot);
     if(hot){ steam(ctx,SX[i]-16,72,26,C_MD,2.2); steam(ctx,SX[i]+15,70,30,C_MD,2.2); }
     textC(ctx,NAMES[i],SX[i],222,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   rdFlames(ctx,192,52,400,false); rdTray(ctx);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
