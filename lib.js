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

var HM_NAMES=['迎客松','光明顶','天都峰','莲花峰','西海大峡谷','玉屏楼'];
var HM_POS=[[68,168],[238,84],[140,110],[330,104],[398,176],[168,190]];
function hmPine(ctx,x,y,s,c){ line(ctx,x,y,x+3*s,y-15*s,2.6,c);
 line(ctx,x+2*s,y-9*s,x-10*s,y-13*s,2,c); line(ctx,x+3*s,y-13*s,x+14*s,y-17*s,2,c);
 arc(ctx,x-10*s,y-14*s,10*s,Math.PI,0,2.1,c); arc(ctx,x+14*s,y-18*s,11*s,Math.PI,0,2.1,c);
 arc(ctx,x+2*s,y-22*s,9*s,Math.PI,0,2,c);
 disc(ctx,x-15*s,y-16*s,1.9,c); disc(ctx,x+20*s,y-20*s,1.9,c); disc(ctx,x+2*s,y-26*s,1.8,c); }
function hmRoof(ctx,w,y,c){ poly(ctx,[[-w,y],[-w+5,y-5],[0,y-13],[w-5,y-5],[w,y],[w-8,y+3],[-w+8,y+3]],2.4,c,true);
 line(ctx,-w+5,y+1,w-5,y+1,1.6,c); disc(ctx,0,y-15,2.4,c);
 disc(ctx,-w,y-2,2,c); disc(ctx,w,y-2,2,c); }
function hmScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-26,6],[-16,-8],[8,-12],[24,-2],[28,6]],2.1,c,true);
  line(ctx,-14,0,-8,-26,3.4,c); line(ctx,-10,-18,-24,-28,2.4,c);
  line(ctx,-9,-24,26,-30,3,c); line(ctx,10,-27,22,-38,2.2,c);
  arc(ctx,27,-32,12,Math.PI*0.95,Math.PI*2.05,2.4,c); arc(ctx,18,-40,10,Math.PI,0,2.1,c);
  arc(ctx,-26,-30,11,Math.PI,0,2.2,c); arc(ctx,-12,-38,10,Math.PI,0,2.1,c);
  for(k=0;k<8;k++) disc(ctx,-32+((k*11)%66),-44+((k*7)%14),2.2-(k%3)*0.4,c);
  line(ctx,-14,0,-22,7,2,c); line(ctx,-12,1,-4,8,2,c); line(ctx,-30,8,30,8,2.4,c);
  wave(ctx,14,-30,30,c,1.8,3);
 }else if(i===1){ poly(ctx,[[-34,6],[-24,-8],[24,-8],[34,6]],2.1,c,true);
  poly(ctx,[[-22,-8],[-22,-30],[22,-30],[22,-8]],w,c,true);
  arc(ctx,0,-30,17,Math.PI,0,2.6,c); line(ctx,-17,-30,17,-30,2.2,c);
  line(ctx,0,-47,0,-58,2.2,c); disc(ctx,0,-60,2.8,c);
  arc(ctx,0,-38,10,Math.PI*1.1,Math.PI*1.7,1.8,c);
  for(k=0;k<4;k++) poly(ctx,[[-17+k*10,-24],[-10+k*10,-24],[-10+k*10,-15],[-17+k*10,-15]],1.7,c,true);
  poly(ctx,[[-5,-8],[-5,-19],[5,-19],[5,-8]],1.9,c,true);
  line(ctx,-30,-8,30,-8,2,c); for(k=0;k<7;k++) line(ctx,-27+k*9,-8,-27+k*9,-14,1.5,c);
  hmPine(ctx,-32,6,0.66,c); hmPine(ctx,33,6,0.58,c); line(ctx,-36,7,36,7,2.4,c);
 }else if(i===2){ poly(ctx,[[-30,8],[-12,-34],[-3,-52],[3,-52],[13,-32],[30,8]],w,c,true);
  poly(ctx,[[-12,-34],[0,-18],[13,-32]],1.7,c); poly(ctx,[[-20,-8],[-6,-20],[8,-8]],1.6,c);
  line(ctx,-3,-52,3,-52,3.4,c);
  for(k=0;k<6;k++){ var sy=-48+k*9; line(ctx,-4+k*0.4,sy,4-k*0.4,sy,1.9,c); }
  line(ctx,-7,-50,-13,-16,1.8,c); line(ctx,7,-50,13,-16,1.8,c);
  for(k=0;k<4;k++){ disc(ctx,-8+k*1.6,-44+k*10,1.9,c); disc(ctx,8-k*1.6,-44+k*10,1.9,c); }
  hmPine(ctx,-24,8,0.72,c); hmPine(ctx,25,8,0.6,c); line(ctx,-34,9,34,9,2.4,c);
  wave(ctx,16,-32,32,c,1.8,3);
 }else if(i===3){ poly(ctx,[[-32,8],[-24,-22],[-14,-38],[-6,-20],[0,-50],[8,-22],[16,-40],[25,-20],[32,8]],w,c,true);
  poly(ctx,[[-14,-38],[-8,-14],[0,-50]],1.6,c); poly(ctx,[[16,-40],[10,-14],[0,-50]],1.6,c);
  poly(ctx,[[-24,-22],[-16,-4],[-6,-20]],1.5,c); poly(ctx,[[25,-20],[17,-4],[8,-22]],1.5,c);
  disc(ctx,0,-54,3,c); line(ctx,0,-50,0,-58,2,c);
  for(k=0;k<5;k++) line(ctx,-4,-36+k*9,4,-36+k*9,1.8,c);
  hmPine(ctx,-29,8,0.66,c); hmPine(ctx,30,8,0.72,c); line(ctx,-36,9,36,9,2.4,c);
  wave(ctx,16,-32,32,c,1.8,3);
 }else if(i===4){ poly(ctx,[[-36,10],[-30,-34],[-16,-44],[-12,10]],w,c,true);
  poly(ctx,[[36,10],[30,-30],[17,-40],[13,10]],w,c,true);
  poly(ctx,[[-30,-34],[-20,-14],[-12,-30]],1.6,c); poly(ctx,[[30,-30],[21,-12],[13,-26]],1.6,c);
  line(ctx,-14,-16,15,-16,3,c); line(ctx,-14,-9,15,-9,2,c);
  for(k=0;k<5;k++) line(ctx,-12+k*7,-16,-12+k*7,-6,1.8,c);
  line(ctx,-14,-24,15,-24,1.9,c);
  for(k=0;k<4;k++) line(ctx,-10+k*8,-24,-10+k*8,-16,1.6,c);
  hmPine(ctx,-24,-40,0.6,c); hmPine(ctx,25,-36,0.55,c);
  wave(ctx,2,-12,13,c,2,4); wave(ctx,12,-30,30,c,1.8,3);
  disc(ctx,0,-32,2.4,c);
 }else{ poly(ctx,[[-30,8],[-22,-6],[22,-6],[30,8]],2.1,c,true);
  poly(ctx,[[-20,-6],[-20,-26],[20,-26],[20,-6]],w,c,true);
  ctx.save(); ctx.translate(0,-26); hmRoof(ctx,27,0,c); ctx.restore();
  poly(ctx,[[-14,-34],[-14,-48],[14,-48],[14,-34]],2.1,c,true);
  ctx.save(); ctx.translate(0,-48); hmRoof(ctx,21,0,c); ctx.restore();
  for(k=0;k<3;k++) poly(ctx,[[-16+k*12,-21],[-8+k*12,-21],[-8+k*12,-11],[-16+k*12,-11]],1.7,c,true);
  poly(ctx,[[-4,-6],[-4,-18],[4,-18],[4,-6]],1.9,c,true);
  textC(ctx,'玉',0,-40,'bold 10px sans-serif',c);
  line(ctx,-20,-30,20,-30,1.8,c);
  hmPine(ctx,-33,8,0.7,c); line(ctx,-36,9,36,9,2.4,c); wave(ctx,16,-30,30,c,1.8,3); }
 ctx.restore(); }
function hmMount(ctx){ var k;
 fillPoly(ctx,[[0,222],[0,150],[44,108],[96,128],[140,72],[196,96],[238,40],[292,78],[330,58],[378,102],[420,84],[452,120],[452,222]],C_FILL);
 poly(ctx,[[0,150],[44,108],[96,128],[140,72],[196,96],[238,40],[292,78],[330,58],[378,102],[420,84],[452,120]],2.6,C_DIM);
 poly(ctx,[[140,72],[160,116],[196,96]],1.5,C_FAINT); poly(ctx,[[238,40],[262,92],[292,78]],1.5,C_FAINT);
 poly(ctx,[[330,58],[350,104],[378,102]],1.5,C_FAINT); poly(ctx,[[44,108],[68,144],[96,128]],1.5,C_FAINT);
 for(k=0;k<14;k++){ var cx=26+((k*67)%400),cy=86+((k*41)%104);
  line(ctx,cx,cy,cx-5,cy+16,1.3,C_FAINT); line(ctx,cx+9,cy+4,cx+5,cy+18,1.2,C_FAINT); }
 ring(ctx,414,34,15,2,C_DIM); ring(ctx,414,34,21,1.3,C_FAINT);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,414+Math.cos(a)*25,34+Math.sin(a)*25,414+Math.cos(a)*30,34+Math.sin(a)*30,1.7,C_DIM); }
 line(ctx,8,52,238,26,1.7,C_DIM); line(ctx,238,26,444,64,1.7,C_DIM);
 line(ctx,86,43,86,56,2,C_MD);
 poly(ctx,[[72,56],[100,56],[96,74],[76,74]],2,C_MD,true); line(ctx,86,56,86,74,1.6,C_DIM);
 line(ctx,356,47,356,60,2,C_MD);
 poly(ctx,[[343,60],[369,60],[365,77],[347,77]],2,C_MD,true); line(ctx,356,60,356,77,1.6,C_DIM);
 var pts=[[262,222],[244,204],[258,188],[232,172],[248,154],[222,138],[240,120],[228,102],[238,92]];
 poly(ctx,pts,2.2,C_MD);
 for(k=0;k<pts.length-1;k++) line(ctx,pts[k][0]-5,pts[k][1]+4,pts[k][0]+5,pts[k][1]+4,1.6,C_DIM);
 wave(ctx,152,4,120,C_DIM,2,5); wave(ctx,152,300,448,C_DIM,2,5);
 wave(ctx,182,4,96,C_FAINT,2,5); wave(ctx,182,330,448,C_FAINT,2,5);
 wave(ctx,206,4,150,C_DIM,2.2,5); wave(ctx,206,316,448,C_DIM,2.2,5);
 hmPine(ctx,36,206,0.9,C_DIM); hmPine(ctx,118,150,0.75,C_DIM);
 hmPine(ctx,300,150,0.8,C_DIM); hmPine(ctx,428,206,0.85,C_DIM); hmPine(ctx,206,128,0.65,C_DIM);
 poly(ctx,[[24,120],[44,112],[50,140],[28,148]],1.8,C_DIM,true);
 textC(ctx,'黄',37,126,'bold 11px sans-serif',C_MD); textC(ctx,'山',37,140,'bold 11px sans-serif',C_MD);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++) line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function hmWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  hmMount(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  hmScene(ctx,sel,112,174,1.5,C_HI); hmPine(ctx,44,198,0.85,C_DIM); hmPine(ctx,180,198,0.75,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(66,192,92,24); textC(ctx,HM_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  var bl=hmWrap(big,9),dl=hmWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; hmMount(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=HM_POS[i][0],py=HM_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,262,222,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   hmScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-34,py+11,68,18);
   textC(ctx,HM_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+36,py-46,4,i<n?C_HI:C_FAINT); }
  person(ctx,262,224,11,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,2,bw+20,27); textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,30,160,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } } labels(ctx,page,list); errStamp(ctx,page); }
