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

var NAMES=['Whole','Breast','Stuffing','Potatoes','Sprouts','Cranberry'];
var SX=[44,118,192,266,340,414];
function turkey(ctx,x,y,s,c,hot){ var w=hot?3:2.2;
 ctx.beginPath(); ctx.ellipse(x,y,34*s,24*s,-0.08,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(x-7*s,y-5*s,22*s,14*s,-0.2,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
 arc(ctx,x-12*s,y+2*s,15*s,Math.PI*0.15,Math.PI*0.95,2,c);
 line(ctx,x+22*s,y-13*s,x+39*s,y-27*s,w,c); disc(ctx,x+42*s,y-30*s,5*s,c); disc(ctx,x+36*s,y-33*s,4.4*s,c);
 line(ctx,x+25*s,y+12*s,x+41*s,y+2*s,w,c); disc(ctx,x+45*s,y,5*s,c); disc(ctx,x+39*s,y-5*s,4.4*s,c);
 for(var k=0;k<5;k++)disc(ctx,x-20*s+k*9*s,y+13*s-(k%2)*4*s,2.2*s,c);
 poly(ctx,[[x-34*s,y+8*s],[x-46*s,y-3*s],[x-42*s,y+15*s]],2,c,true); }
function dish(ctx,i,x,y,c,hot){ var w=hot?2.8:2.1,k;
 ctx.beginPath(); ctx.ellipse(x,y+18,31,8,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(x,y+17,22,5,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
 if(i===0){ turkey(ctx,x-3,y-4,0.72,c,hot); }
 else if(i===1){ for(k=0;k<4;k++){ ctx.beginPath(); ctx.ellipse(x-16+k*11,y-2-(k%2)*5,10,14,-0.35,0,Math.PI*2);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
     ctx.beginPath(); ctx.ellipse(x-16+k*11,y-2-(k%2)*5,5,8,-0.35,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke(); }
   line(ctx,x-24,y+12,x+24,y+12,2,c); }
 else if(i===2){ arc(ctx,x,y+14,27,Math.PI,0,w,c);
   for(k=0;k<10;k++){ var cx=x-20+(k%5)*10,cy=y+2-Math.floor(k/5)*11-(k%2)*3;
     ctx.strokeStyle=c; ctx.lineWidth=1.9; rr(ctx,cx-5,cy-5,10,10,2); ctx.stroke(); }
   line(ctx,x-4,y-20,x+8,y-29,2.2,c); disc(ctx,x+10,y-30,3,c); }
 else if(i===3){ for(k=0;k<6;k++){ var px=x-18+(k%3)*18,py=y+6-Math.floor(k/3)*14;
     ctx.beginPath(); ctx.ellipse(px,py,11,8,(k%2?0.5:-0.4),0,Math.PI*2);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); disc(ctx,px-3,py-2,1.8,c); disc(ctx,px+4,py+2,1.8,c); }
   line(ctx,x-2,y-18,x+6,y-27,2,c); }
 else if(i===4){ line(ctx,x,y+14,x,y-24,2.6,c);
   for(k=0;k<7;k++){ var sy=y+8-k*5,side=k%2?1:-1;
     line(ctx,x,sy,x+side*13,sy-4,1.8,c); ring(ctx,x+side*17,sy-5,6.5,w,c);
     arc(ctx,x+side*17,sy-5,3.5,Math.PI,0,1.5,c); }
   ring(ctx,x,y-28,7,w,c); }
 else { poly(ctx,[[x-24,y-2],[x+24,y-2],[x+16,y+15],[x-16,y+15]],w,c);
   ctx.beginPath(); ctx.ellipse(x,y-3,25,7,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   for(k=0;k<8;k++)disc(ctx,x-16+(k%4)*11,y-8-Math.floor(k/4)*7,4.2,c);
   line(ctx,x+8,y-16,x+18,y-27,2,c); ctx.beginPath(); ctx.ellipse(x+22,y-29,7,4,0.6,0,Math.PI*2);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
 if(hot){ steam(ctx,x-12,y-34,22,C_MD,2.2); steam(ctx,x+12,y-36,25,C_MD,2.2); } }
function sideboard(ctx){ var k;
 line(ctx,14,178,438,178,3.4,C_MD); line(ctx,24,178,24,216,2.8,C_DIM); line(ctx,428,178,428,216,2.8,C_DIM);
 line(ctx,24,196,428,196,1.8,C_FAINT);
 for(k=0;k<6;k++){ ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.5; rr(ctx,34+k*68,198,52,14,3); ctx.stroke(); disc(ctx,60+k*68,205,2.4,C_MD); }
 for(k=0;k<3;k++){ var x=82+k*144; line(ctx,x,178,x,150,2.4,C_DIM);
   poly(ctx,[[x-7,150],[x,132],[x+7,150]],2.2,C_MD,true); disc(ctx,x,128,3.2,C_HI); }
 poly(ctx,[[196,76],[226,58],[256,76],[246,90],[206,90]],1.8,C_FAINT,true);
 ring(ctx,226,82,10,1.8,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,'Trays watched '+n,226,30,'bold 17px sans-serif',C_HI); sideboard(ctx);
   for(i=0;i<6;i++){ var lit=i<n; dish(ctx,i,SX[i],146,lit?C_HI:C_DIM,lit);
     if(lit)disc(ctx,SX[i],190,3.6,C_HI);
     textC(ctx,NAMES[i],SX[i],220,lit?'bold 11px sans-serif':'10px sans-serif',lit?C_HI:C_MD); }
 } else if(kind==='watch'){ var sel=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
   line(ctx,44,198,408,198,3.2,C_MD); line(ctx,66,198,66,218,2.6,C_DIM); line(ctx,386,198,386,218,2.6,C_DIM);
   ctx.beginPath(); ctx.ellipse(216,178,126,20,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
   ctx.strokeStyle=C_MD; ctx.lineWidth=2.8; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(216,176,98,13,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
   if(sel===0)turkey(ctx,206,126,1.85,C_HI,true); else { ctx.save(); ctx.translate(216,178); ctx.scale(1.55,1.55); ctx.translate(-216,-178); dish(ctx,sel,216,140,C_HI,true); ctx.restore(); }
   for(i=0;i<7;i++)disc(ctx,126+i*30,182-(i%2)*5,3.4,C_MD);
   line(ctx,344,66,306,142,3.2,C_HI); poly(ctx,[[344,66],[358,58],[322,128],[306,142]],2.4,C_HI,true);
   line(ctx,84,70,122,142,3,C_HI);
   for(i=-1;i<=1;i++)line(ctx,84+i*8,70,80+i*8,48,2.6,C_HI);
   steam(ctx,158,82,32,C_MD,2.4); steam(ctx,262,76,36,C_MD,2.4);
   ring(ctx,216,130,96,1.4,'rgba(125,255,158,0.4)');
   textC(ctx,NAMES[sel],216,220,'bold 12px sans-serif',C_HI);
 } else { var hot=page._idx||0; sideboard(ctx);
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
   beam(ctx,226,84,SX[hot],104); disc(ctx,SX[hot],104,4.2,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot;
     if(isHot){ ctx.beginPath(); ctx.ellipse(SX[i],174,35,9,0,0,Math.PI*2);
       ctx.strokeStyle='rgba(125,255,158,0.55)'; ctx.lineWidth=1.8; ctx.stroke(); }
     dish(ctx,i,SX[i],isHot?140:146,isHot?C_HI:C_DIM,isHot);
     textC(ctx,NAMES[i],SX[i],220,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
