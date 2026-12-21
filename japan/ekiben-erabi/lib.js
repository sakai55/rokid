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

var EK_NAMES=['牛肉弁当','海鮮弁当','幕の内弁当','鶏めし弁当','鮭弁当','野菜弁当','カツサンド','おにぎりセット'];
var EK_X=[62,164,266,368,62,164,266,368];
var EK_Y=[90,90,90,90,152,152,152,152];
function ekFood(ctx,i,c){ var w=2.3,k,j;
 if(i===0){ poly(ctx,[[-17,-9],[-27,-16],[-24,-3]],2.1,c,true);
  poly(ctx,[[17,-9],[27,-16],[24,-3]],2.1,c,true);
  ctx.beginPath(); ctx.ellipse(0,-1,18,15,0,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,8,11,7,0,0,Math.PI*2);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke();
  disc(ctx,-7,-5,2.4,C_HI); disc(ctx,7,-5,2.4,C_HI);
  disc(ctx,-4,8,1.9,c); disc(ctx,4,8,1.9,c);
  ring(ctx,-13,7,3.4,1.8,C_MD); ring(ctx,13,7,3.4,1.8,C_MD); }
 else if(i===1){ poly(ctx,[[-24,0],[-8,-11],[12,-9],[24,0],[12,10],[-8,11]],w,c,true);
  fillPoly(ctx,[[-23,0],[-8,-10],[11,-8],[23,0],[11,9],[-8,10]],C_FILL2);
  poly(ctx,[[-24,0],[-33,-9],[-31,0],[-33,9]],2.1,c,true);
  disc(ctx,15,-3,2.4,C_HI); ring(ctx,15,-3,4.2,1.6,C_MD);
  arc(ctx,4,0,10,Math.PI*0.65,Math.PI*1.35,2,C_MD);
  arc(ctx,-6,0,9,Math.PI*0.65,Math.PI*1.35,1.8,C_MD);
  for(k=0;k<3;k++)line(ctx,-16+k*7,5,-12+k*7,-5,1.5,C_DIM);
  arc(ctx,20,13,7,Math.PI*1.1,Math.PI*1.9,2,C_HI);
  line(ctx,14,13,26,13,1.8,C_MD); }
 else if(i===2){ var bx=[-24,0,24],by=[-8,7,-8];
  for(k=0;k<3;k++){ arc(ctx,bx[k],by[k],11,0,Math.PI,2.2,c);
   line(ctx,bx[k]-11,by[k],bx[k]+11,by[k],2.2,c);
   line(ctx,bx[k]-6,by[k]+11,bx[k]+6,by[k]+11,2,c);
   disc(ctx,bx[k]-4,by[k]-3,2.6,C_HI); disc(ctx,bx[k]+4,by[k]-4,2.2,C_MD);
   disc(ctx,bx[k],by[k]-1,2,c); }
  disc(ctx,-12,-14,2.2,C_HI); disc(ctx,13,14,2.2,C_HI); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(-4,2,17,12,-0.25,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ring(ctx,13,-10,7.5,w,c); disc(ctx,13,-10,6.8,C_FILL2);
  poly(ctx,[[20,-12],[29,-9],[20,-5]],2,c,true);
  disc(ctx,15,-12,1.9,C_HI); arc(ctx,12,-16,5,Math.PI*1.05,Math.PI*1.95,2.4,C_HI);
  poly(ctx,[[-19,-4],[-29,-13],[-24,3]],2.1,c,true);
  arc(ctx,-5,2,10,Math.PI*0.15,Math.PI*0.9,2,C_MD);
  line(ctx,-6,13,-6,18,2.2,c); line(ctx,4,13,4,18,2.2,c);
  for(k=0;k<5;k++)disc(ctx,-22+k*6,17,1.7,C_MD); }
 else if(i===4){ ctx.beginPath(); ctx.ellipse(0,0,27,13,-0.28,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,0,20,8.5,-0.28,0,Math.PI*2);
  ctx.strokeStyle=C_MD; ctx.lineWidth=1.9; ctx.stroke();
  for(k=0;k<5;k++){ var sx=-17+k*8.5;
   line(ctx,sx-3,6-k*1.6,sx+3,-7-k*1.2,2.1,k%2?C_HI:C_MD); }
  disc(ctx,-24,7,2.2,C_HI); disc(ctx,24,-8,2.2,C_HI);
  arc(ctx,26,4,6,-1.1,1.2,2,c); }
 else if(i===5){ poly(ctx,[[-8,-3],[4,13],[-3,16],[-14,2]],2.2,c,true);
  fillPoly(ctx,[[-7,-2],[3,12],[-3,15],[-13,2]],C_FILL2);
  line(ctx,-9,2,-2,4,1.7,C_MD); line(ctx,-6,7,1,9,1.7,C_MD);
  line(ctx,-8,-3,-14,-14,2.4,C_HI); line(ctx,-8,-3,-4,-16,2.4,C_HI);
  line(ctx,-8,-3,3,-13,2.4,C_HI);
  ring(ctx,-15,-13,5,1.9,C_MD); ring(ctx,4,-14,5,1.9,C_MD);
  ring(ctx,19,4,11,w,c); disc(ctx,19,4,10,C_FILL2);
  poly(ctx,[[19,-6],[23,1],[19,12],[15,1]],1.8,C_MD,true);
  line(ctx,19,-15,19,-19,2.4,C_HI);
  ring(ctx,13,-15,4.6,1.8,C_MD); ring(ctx,25,-15,4.6,1.8,C_MD); }
 else if(i===6){ poly(ctx,[[-29,10],[0,-15],[29,10]],w,c,true);
  fillPoly(ctx,[[-27,9],[0,-13],[27,9]],C_FILL2);
  poly(ctx,[[-20,5],[0,-11],[20,5]],1.9,C_MD,true);
  poly(ctx,[[-12,2],[0,-7],[12,2]],2.1,C_HI,true);
  for(k=0;k<6;k++)disc(ctx,-15+k*6,7,1.8,k%2?C_HI:C_MD);
  line(ctx,-29,13,29,13,2.4,c); line(ctx,-24,17,24,17,1.8,C_MD);
  disc(ctx,0,-15,2.4,C_HI); }
 else { poly(ctx,[[-26,14],[-9,-14],[8,14]],w,c,true);
  fillPoly(ctx,[[-24,13],[-9,-12],[6,13]],C_FILL2);
  poly(ctx,[[-16,14],[-16,3],[-2,3],[-2,14]],2.1,C_HI,true);
  fillPoly(ctx,[[-15,13],[-15,4],[-3,4],[-3,13]],C_MD);
  poly(ctx,[[4,14],[20,-10],[34,14]],2.1,C_MD,true);
  poly(ctx,[[13,14],[13,5],[25,5],[25,14]],1.9,c,true);
  fillPoly(ctx,[[14,13],[14,6],[24,6],[24,13]],C_MD);
  for(k=0;k<4;k++)disc(ctx,-18+k*6,-6+(k%2)*5,1.6,C_HI); } }
function ekBox(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.2,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-43,-27,86,54,7); ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-43,-27,86,54,7); ctx.stroke();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.5; rr(ctx,-37,-21,74,42,5); ctx.stroke();
 line(ctx,-43,-15,43,-15,1.7,C_DIM); line(ctx,-43,19,43,19,1.7,C_DIM);
 line(ctx,-30,-27,-30,27,1.6,C_FAINT); line(ctx,30,-27,30,27,1.6,C_FAINT);
 ctx.save(); ctx.translate(0,-1); ctx.scale(0.92,0.92); ekFood(ctx,i,c); ctx.restore();
 poly(ctx,[[30,-27],[43,-27],[43,-14]],1.9,c,true);
 disc(ctx,37,-21,2.2,C_HI);
 for(k=0;k<4;k++)disc(ctx,-36+k*8,23,1.5,C_MD);
 ctx.restore(); }
function ekShelf(ctx,y){ var k;
 ctx.fillStyle=C_FILL2; ctx.fillRect(10,y,432,8);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.strokeRect(10,y,432,8);
 for(k=0;k<9;k++)line(ctx,26+k*48,y+4,58+k*48,y+4,1.3,C_FAINT);
 var bx=[30,215,400];
 for(k=0;k<3;k++){ poly(ctx,[[bx[k],y+8],[bx[k],y+20],[bx[k]+14,y+8]],2,C_DIM,true); } }
function ekShop(ctx){ var k;
 for(k=0;k<13;k++)line(ctx,18+k*35,38,18+k*35,204,1.1,C_FAINT);
 line(ctx,6,36,446,36,3,C_MD);
 for(k=0;k<8;k++){ var nx=12+k*54;
  ctx.fillStyle=k%2?C_FILL:C_FILL2; ctx.fillRect(nx,38,48,20);
  ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.strokeRect(nx,38,48,20);
  line(ctx,nx,52,nx+48,52,1.2,C_FAINT); }
 textC(ctx,'駅',66,54,'bold 15px sans-serif',C_MD);
 textC(ctx,'弁',174,54,'bold 15px sans-serif',C_MD);
 textC(ctx,'売',282,54,'bold 15px sans-serif',C_MD);
 textC(ctx,'店',390,54,'bold 15px sans-serif',C_MD);
 poly(ctx,[[396,6],[442,6],[442,30],[396,30]],2.2,C_MD,true);
 fillPoly(ctx,[[397,7],[441,7],[441,29],[397,29]],C_FILL2);
 textC(ctx,'駅名',419,24,'bold 13px sans-serif',C_HI);
 line(ctx,404,6,404,0,2,C_DIM); line(ctx,434,6,434,0,2,C_DIM);
 poly(ctx,[[10,6],[56,6],[56,30],[10,30]],2.2,C_MD,true);
 fillPoly(ctx,[[11,7],[55,7],[55,29],[11,29]],C_FILL2);
 textC(ctx,'弁当',33,24,'bold 13px sans-serif',C_HI);
 line(ctx,18,6,18,0,2,C_DIM); line(ctx,48,6,48,0,2,C_DIM);
 ring(ctx,226,66,7,1.8,C_DIM); disc(ctx,226,66,2.6,C_MD);
 line(ctx,226,58,226,36,1.8,C_DIM); }
function ekWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%8+8)%8,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='quiz'){ ekShop(ctx);
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(18,30,220,196);
   ring(ctx,128,112,84,1.8,'rgba(125,255,158,0.55)'); ring(ctx,128,112,72,1.2,C_FAINT);
   ekShelf(ctx,158);
   ctx.fillStyle='#000000'; ctx.fillRect(240,156,212,28);
   ekBox(ctx,sel,128,112,1.85,C_HI,true);
   steam(ctx,82,52,26,C_MD,2.2); steam(ctx,128,48,30,C_MD,2.2); steam(ctx,174,52,26,C_MD,2.2);
   textC(ctx,EK_NAMES[sel],128,218,'bold 14px sans-serif',C_HI);
   beam(ctx,214,112,262,112); disc(ctx,262,112,4,C_HI);
   var bl=ekWrap(big,9),dl=ekWrap(detail,12);
   for(i=0;i<bl.length;i++){ var bw=textW(bl[i],19)+18;
     ctx.fillStyle='#000000'; ctx.fillRect(352-bw/2,44+i*27,bw,29);
     textC(ctx,bl[i],352,66+i*27,'bold 19px sans-serif',C_HI); }
   line(ctx,292,54+bl.length*27,412,54+bl.length*27,2,C_DIM);
   disc(ctx,352,54+bl.length*27,3,C_HI);
   for(i=0;i<dl.length;i++){ var dw=textW(dl[i],13)+16;
     ctx.fillStyle='#000000'; ctx.fillRect(352-dw/2,62+bl.length*27+i*21,dw,22);
     textC(ctx,dl[i],352,78+bl.length*27+i*21,'13px sans-serif',C_MD); }
 } else { ekShop(ctx);
   var n=kind==='record'?Math.min(8,recordsOf(page).length):-1;
   ekShelf(ctx,113); ekShelf(ctx,177);
   if(kind!=='record'){ beam(ctx,226,64,EK_X[sel],EK_Y[sel]-30);
     disc(ctx,EK_X[sel],EK_Y[sel]-30,4,C_HI);
     ring(ctx,EK_X[sel],EK_Y[sel]-6,50,2,'rgba(125,255,158,0.6)'); }
   for(i=0;i<8;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,EK_X[i],EK_Y[i],48,1.8,'rgba(125,255,158,0.55)');
     ekBox(ctx,i,EK_X[i],EK_Y[i]-(hot&&kind!=='record'?7:0),hot?0.98:0.87,
       hot?C_HI:C_DIM,hot);
     if(kind==='record')disc(ctx,EK_X[i]+38,EK_Y[i]-30,3.6,i<n?C_HI:C_FAINT); }
   for(i=0;i<8;i++){ var hot2=kind==='record'?(i<n):(i===sel);
     var nw=textW(EK_NAMES[i],11)+13; ctx.fillStyle='#000000';
     ctx.fillRect(EK_X[i]-nw/2,EK_Y[i]+30,nw,16);
     textC(ctx,EK_NAMES[i],EK_X[i],EK_Y[i]+42,
       (hot2?'bold 11px':'10px')+' sans-serif',hot2?C_HI:C_MD); }
   if(big){ var bs=big.length>15?14:17,bw2=Math.min(330,textW(big,bs)+26);
     ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,4,bw2,29);
     textC(ctx,big,226,26,'bold '+bs+'px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw2=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,190,dw2,20);
     textC(ctx,detail,226,204,'12px sans-serif',C_MD);
   } else if(kind!=='record'){ var sw=textW(EK_NAMES[sel],14)+22;
     ctx.fillStyle='#000000'; ctx.fillRect(226-sw/2,202,sw,23);
     textC(ctx,EK_NAMES[sel],226,219,'bold 14px sans-serif',C_HI); } }
 labels(ctx,page,list); errStamp(ctx,page); }
