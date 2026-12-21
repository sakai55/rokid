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

var KN_NAMES=['東ベンチ','噴水前','桜の木','あずまや','池のほとり','南入口'];
var KN_POS=[[388,72],[226,108],[92,64],[372,154],[100,164],[226,196]];
function knScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  line(ctx,-28,-24,28,-24,w,c); line(ctx,-28,-15,28,-15,w,c); line(ctx,-30,-5,30,-5,3.2,c);
  line(ctx,-24,-24,-24,-5,2,c); line(ctx,24,-24,24,-5,2,c); line(ctx,0,-24,0,-5,1.8,c);
  line(ctx,-22,-5,-22,8,2.4,c); line(ctx,22,-5,22,8,2.4,c); line(ctx,-28,8,28,8,2,c);
  arc(ctx,34,-30,10,Math.PI,0,2,c); line(ctx,34,-20,34,8,2.4,c); disc(ctx,34,-34,3.4,c);
  disc(ctx,-16,-31,2.6,c); disc(ctx,-6,-34,2.2,c);
 }else if(i===1){ ctx.save(); ctx.scale(1,0.45); ring(ctx,0,6,34,2.6,c); ring(ctx,0,6,24,1.9,c); ctx.restore();
  line(ctx,0,8,0,-30,3,c); disc(ctx,0,-34,4,c);
  for(k=-2;k<=2;k++){ ctx.beginPath(); ctx.moveTo(0,-32);
   ctx.quadraticCurveTo(k*14,-52,k*17,-6); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
   disc(ctx,k*17,-4,2.4,c); }
  wave(ctx,12,-30,30,c,2,4); disc(ctx,-20,2,2.2,c); disc(ctx,20,2,2.2,c); disc(ctx,0,16,2.4,c);
 }else if(i===2){ line(ctx,-3,10,-1,-22,4,c); line(ctx,-2,-12,-18,-26,2.6,c); line(ctx,-1,-18,15,-30,2.6,c);
  ring(ctx,-20,-34,17,2.2,c); ring(ctx,16,-40,19,2.2,c); ring(ctx,-2,-52,18,2.2,c);
  for(k=0;k<12;k++) disc(ctx,-30+((k*13)%62),-62+((k*19)%36),3-(k%3)*0.6,c);
  for(k=0;k<7;k++) disc(ctx,-26+k*9,4+(k%3)*4,2.2,c);
  line(ctx,-32,10,32,10,2,c); arc(ctx,0,12,26,Math.PI*0.1,Math.PI*0.9,1.7,c);
 }else if(i===3){ poly(ctx,[[-32,-30],[0,-50],[32,-30],[24,-24],[-24,-24]],w,c,true);
  disc(ctx,0,-53,3.2,c); line(ctx,-24,-24,-24,8,2.6,c); line(ctx,24,-24,24,8,2.6,c);
  line(ctx,-24,-8,24,-8,2.2,c); line(ctx,-24,2,24,2,1.9,c);
  for(k=0;k<4;k++) line(ctx,-18+k*12,-8,-18+k*12,2,1.6,c);
  poly(ctx,[[-14,8],[14,8],[18,14],[-18,14]],2,c,true);
  line(ctx,-12,-24,-12,-8,1.7,c); line(ctx,12,-24,12,-8,1.7,c); disc(ctx,0,-17,3,c);
 }else if(i===4){ ctx.save(); ctx.translate(0,2); ctx.scale(1,0.42); ring(ctx,0,0,38,2.6,c);
  ring(ctx,0,0,27,1.8,c); ctx.restore(); wave(ctx,-2,-30,30,c,2,4); wave(ctx,8,-24,24,c,1.8,3);
  for(k=0;k<4;k++){ var rx=-26+k*17; line(ctx,rx,10,rx-3,-16-(k%2)*7,2,c); line(ctx,rx+5,10,rx+9,-12-(k%3)*5,1.8,c);
   disc(ctx,rx-3,-19-(k%2)*7,2.6,c); }
  arc(ctx,12,-8,9,Math.PI*0.1,Math.PI*0.9,2,c); disc(ctx,18,-14,3.4,c); poly(ctx,[[21,-15],[29,-12],[21,-9]],2,c,true);
  disc(ctx,-14,4,2.2,c); disc(ctx,4,12,2.2,c);
 }else{ line(ctx,-26,12,-26,-34,3.2,c); line(ctx,26,12,26,-34,3.2,c);
  poly(ctx,[[-34,-46],[34,-46],[34,-34],[-34,-34]],w,c,true); textC(ctx,'公園',0,-37,'bold 12px sans-serif',c);
  disc(ctx,-26,-50,3.4,c); disc(ctx,26,-50,3.4,c);
  line(ctx,-26,-18,-12,-18,2,c); line(ctx,26,-18,12,-18,2,c);
  poly(ctx,[[-12,12],[-6,-14],[6,-14],[12,12]],1.9,c,true);
  for(k=0;k<3;k++) line(ctx,-9+k*2,4-k*7,9-k*2,4-k*7,1.7,c);
  ring(ctx,-38,-8,10,2,c); ring(ctx,38,-8,10,2,c); line(ctx,-38,2,-38,12,2.2,c); line(ctx,38,2,38,12,2.2,c); }
 ctx.restore(); }
function knPark(ctx){ var k; fillPoly(ctx,[[8,16],[444,16],[444,222],[8,222]],C_FILL);
 poly(ctx,[[8,16],[444,16],[444,222],[8,222]],2,C_DIM,true);
 for(k=0;k<15;k++){ var hx=22+k*30; line(ctx,hx,16,hx-5,6,1.8,C_DIM); line(ctx,hx+8,16,hx+14,7,1.8,C_DIM); }
 var path=[[226,222],[226,196],[196,172],[226,140],[226,108],[196,82],[140,74],[92,80]];
 poly(ctx,path,9,'rgba(64,255,94,0.16)'); poly(ctx,path,1.8,C_DIM);
 var path2=[[226,108],[292,92],[356,84],[388,84]]; poly(ctx,path2,9,'rgba(64,255,94,0.16)'); poly(ctx,path2,1.8,C_DIM);
 var path3=[[226,140],[300,150],[372,166]]; poly(ctx,path3,9,'rgba(64,255,94,0.16)'); poly(ctx,path3,1.8,C_DIM);
 var path4=[[196,172],[150,176],[100,176]]; poly(ctx,path4,9,'rgba(64,255,94,0.16)'); poly(ctx,path4,1.8,C_DIM);
 ctx.save(); ctx.translate(226,108); ctx.scale(1,0.5); ring(ctx,0,0,58,2,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(100,164); ctx.scale(1,0.45); ring(ctx,0,0,62,2,C_DIM); ctx.restore();
 for(k=0;k<18;k++){ var gx=28+((k*71)%396),gy=34+((k*53)%176);
  line(ctx,gx,gy,gx-4,gy-9,1.6,C_FAINT); line(ctx,gx+5,gy,gx+10,gy-8,1.6,C_FAINT); }
 for(k=0;k<5;k++){ var tx=36+k*96,ty=k%2?34:206; if(k===2)continue;
  ring(ctx,tx,ty,13,1.8,C_DIM); line(ctx,tx,ty+13,tx,ty+20,2.2,C_DIM); disc(ctx,tx,ty-4,2.4,C_MD); }
 disc(ctx,424,34,4,C_MD); textC(ctx,'北',424,54,'bold 12px sans-serif',C_MD);
 line(ctx,424,44,424,62,2,C_MD); poly(ctx,[[418,44],[424,34],[430,44]],2,C_MD,true); }
function knWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  knPark(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  knScene(ctx,sel,112,150,1.5,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(66,192,92,24); textC(ctx,KN_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  var bl=knWrap(big,9),dl=knWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; knPark(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=KN_POS[i][0],py=KN_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-16,42,2.4,C_HI); ring(ctx,px,py-16,48,1.3,C_FAINT);
    beam(ctx,226,222,px,py-52); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-14,34,0,Math.PI*2); ctx.fill();
   knScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-34,py+13,68,18);
   textC(ctx,KN_NAMES[i],px,py+27,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+36,py-44,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,2,bw+20,27); textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,30,160,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } } labels(ctx,page,list); errStamp(ctx,page); }
