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

var TS_NAMES=['岱庙','红门','中天门','南天门','玉皇顶','桃花峪'];
var TS_POS=[[54,176],[122,154],[188,124],[264,88],[342,52],[406,172]];
function tsPine(ctx,x,y,s,c){ line(ctx,x,y,x+3*s,y-16*s,2.4,c); line(ctx,x+2*s,y-10*s,x-9*s,y-15*s,1.8,c);
 line(ctx,x+3*s,y-14*s,x+13*s,y-18*s,1.8,c); arc(ctx,x-8*s,y-16*s,10*s,Math.PI,0,2,c);
 arc(ctx,x+12*s,y-19*s,11*s,Math.PI,0,2,c); arc(ctx,x+2*s,y-23*s,9*s,Math.PI,0,2,c);
 disc(ctx,x-13*s,y-18*s,1.8,c); disc(ctx,x+18*s,y-21*s,1.8,c); }
function tsRoof(ctx,w,y,c){ poly(ctx,[[-w,y],[0,y-13],[w,y],[w-7,y+3],[-w+7,y+3]],2.4,c,true);
 line(ctx,-w+4,y+1,w-4,y+1,1.6,c); disc(ctx,0,y-15,2.4,c); }
function tsScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-27,0],[-27,-24],[27,-24],[27,0]],w,c,true); ctx.save(); ctx.translate(0,-24); tsRoof(ctx,34,0,c); ctx.restore();
  poly(ctx,[[-19,-24],[-19,-36],[19,-36],[19,-24]],2,c,true); ctx.save(); ctx.translate(0,-36); tsRoof(ctx,25,0,c); ctx.restore();
  for(k=0;k<4;k++) line(ctx,-20+k*13,-24,-20+k*13,0,1.9,c);
  poly(ctx,[[-7,0],[-7,-17],[7,-17],[7,0]],2,c,true); disc(ctx,0,-28,3.4,c);
  line(ctx,-32,0,32,0,2.6,c); disc(ctx,-30,-8,2.6,c); disc(ctx,30,-8,2.6,c);
 }else if(i===1){ line(ctx,-20,0,-20,-42,3.2,c); line(ctx,20,0,20,-42,3.2,c);
  poly(ctx,[[-28,-42],[28,-42],[28,-31],[-28,-31]],w,c,true); textC(ctx,'红门',0,-34,'bold 11px sans-serif',c);
  ctx.save(); ctx.translate(0,-42); tsRoof(ctx,33,0,c); ctx.restore();
  line(ctx,-20,-18,-9,-18,2,c); line(ctx,20,-18,9,-18,2,c); disc(ctx,-20,-24,3,c); disc(ctx,20,-24,3,c);
  for(k=0;k<3;k++) line(ctx,-16+k*16,0,-10+k*16,-7,1.8,c); line(ctx,-28,0,28,0,2.6,c);
 }else if(i===2){ line(ctx,-24,0,-24,-38,3,c); line(ctx,24,0,24,-38,3,c);
  poly(ctx,[[-31,-50],[31,-50],[31,-38],[-31,-38]],w,c,true); textC(ctx,'中天门',0,-41,'bold 11px sans-serif',c);
  ctx.save(); ctx.translate(0,-50); tsRoof(ctx,37,0,c); ctx.restore();
  line(ctx,-24,-20,24,-20,1.8,c); disc(ctx,0,-27,3.2,c);
  line(ctx,24,-44,44,-58,1.8,c); line(ctx,44,-58,44,-46,1.8,c);
  poly(ctx,[[36,-46],[52,-46],[49,-32],[39,-32]],2,c,true); line(ctx,44,-46,44,-32,1.6,c);
  line(ctx,-30,0,30,0,2.6,c); tsPine(ctx,-34,0,0.62,c);
 }else if(i===3){ poly(ctx,[[-28,0],[-22,-34],[22,-34],[28,0]],w,c,true);
  poly(ctx,[[-12,0],[-12,-24],[0,-31],[12,-24],[12,0]],2.2,c,true);
  poly(ctx,[[-24,-34],[24,-34],[24,-46],[-24,-46]],w,c,true); textC(ctx,'南天门',0,-37,'bold 11px sans-serif',c);
  ctx.save(); ctx.translate(0,-46); tsRoof(ctx,31,0,c); ctx.restore();
  for(k=0;k<4;k++){ line(ctx,-26+k*4,-8-k*7,-18+k*4,-8-k*7,1.8,c); line(ctx,26-k*4,-8-k*7,18-k*4,-8-k*7,1.8,c); }
  disc(ctx,-18,-40,2.6,c); disc(ctx,18,-40,2.6,c); line(ctx,-32,0,32,0,2.6,c);
 }else if(i===4){ poly(ctx,[[-30,4],[-18,-12],[18,-12],[30,4]],2.2,c,true);
  poly(ctx,[[-20,-12],[-20,-32],[20,-32],[20,-12]],w,c,true); ctx.save(); ctx.translate(0,-32); tsRoof(ctx,27,0,c); ctx.restore();
  poly(ctx,[[-7,-12],[-7,-26],[7,-26],[7,-12]],2,c,true); disc(ctx,0,-20,2.8,c);
  line(ctx,-20,-18,-12,-18,1.8,c); line(ctx,12,-18,20,-18,1.8,c);
  poly(ctx,[[24,-12],[24,-40],[33,-40],[33,-12]],2,c,true); textC(ctx,'玉',28,-28,'bold 10px sans-serif',c);
  textC(ctx,'皇',28,-16,'bold 10px sans-serif',c); tsPine(ctx,-34,4,0.7,c); line(ctx,-34,4,36,4,2.4,c);
 }else{ poly(ctx,[[-30,0],[-20,-30],[-4,-42],[12,-30],[24,-44],[32,0]],2,c,true);
  wave(ctx,-4,-34,34,c,2.2,4); wave(ctx,3,-30,30,c,1.8,3);
  line(ctx,-16,0,-13,-26,2.6,c); line(ctx,-14,-18,-26,-28,2,c); line(ctx,-13,-24,-2,-34,2,c);
  for(k=0;k<9;k++) disc(ctx,-28+(k*13)%48,-30-((k*17)%18),3.4-(k%3),c);
  line(ctx,16,0,19,-24,2.6,c); line(ctx,18,-16,28,-26,2,c);
  for(k=0;k<6;k++) disc(ctx,8+(k*11)%30,-26-((k*13)%16),3-(k%2),c);
  disc(ctx,-8,-10,2.2,c); disc(ctx,10,-8,2.2,c); disc(ctx,24,-13,2,c); }
 ctx.restore(); }
function tsMount(ctx){ var k; fillPoly(ctx,[[0,222],[0,196],[70,172],[150,138],[226,104],[300,62],[356,30],[420,44],[452,78],[452,222]],C_FILL);
 poly(ctx,[[0,196],[70,172],[150,138],[226,104],[300,62],[356,30],[420,44],[452,78]],2.6,C_DIM);
 poly(ctx,[[356,30],[392,58],[420,44]],1.8,C_FAINT); poly(ctx,[[300,62],[330,96],[356,30]],1.5,C_FAINT);
 poly(ctx,[[150,138],[188,168],[226,104]],1.5,C_FAINT); poly(ctx,[[70,172],[104,196],[150,138]],1.5,C_FAINT);
 ring(ctx,46,38,17,2,C_DIM); ring(ctx,46,38,23,1.3,C_FAINT);
 for(k=0;k<8;k++){ var a=k*Math.PI/4; line(ctx,46+Math.cos(a)*27,38+Math.sin(a)*27,46+Math.cos(a)*33,38+Math.sin(a)*33,1.8,C_DIM); }
 arc(ctx,150,44,24,Math.PI,0,1.8,C_FAINT); arc(ctx,176,44,17,Math.PI,0,1.6,C_FAINT); line(ctx,126,44,193,44,1.8,C_FAINT);
 arc(ctx,404,116,20,Math.PI,0,1.8,C_FAINT); arc(ctx,424,116,13,Math.PI,0,1.6,C_FAINT); line(ctx,384,116,437,116,1.8,C_FAINT);
 var pts=[[54,182],[86,174],[78,162],[112,158],[104,146],[138,140],[130,128],[166,126],[188,130],[216,108],[208,96],[240,94],[264,94],[292,72],[284,60],[316,58],[342,58]];
 poly(ctx,pts,2.2,C_MD);
 for(k=0;k<pts.length-1;k++) line(ctx,pts[k][0]-5,pts[k][1]+4,pts[k][0]+5,pts[k][1]+4,1.6,C_DIM);
 tsPine(ctx,96,196,0.9,C_DIM); tsPine(ctx,238,150,0.8,C_DIM); tsPine(ctx,316,112,0.75,C_DIM); tsPine(ctx,398,86,0.8,C_DIM);
 poly(ctx,[[356,150],[380,140],[388,176],[362,186]],1.9,C_DIM,true);
 textC(ctx,'五',372,156,'bold 12px sans-serif',C_MD); textC(ctx,'岳',372,170,'bold 12px sans-serif',C_MD);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++) line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function tsWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  tsMount(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,118,72,2.4,C_HI); ring(ctx,112,118,80,1.3,C_FAINT);
  tsScene(ctx,sel,112,178,1.45,C_HI); tsPine(ctx,52,196,0.9,C_DIM); tsPine(ctx,172,196,0.8,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(72,192,80,24); textC(ctx,TS_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,262,104); person(ctx,404,208,13,C_MD);
  var bl=tsWrap(big,9),dl=tsWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; tsMount(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=TS_POS[i][0],py=TS_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-24,40,2.4,C_HI); ring(ctx,px,py-24,46,1.3,C_FAINT);
    beam(ctx,226,222,px,py-58); }
   tsScene(ctx,i,px,py,0.82,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-26,py+4,52,19);
   textC(ctx,TS_NAMES[i],px,py+18,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+30,py-44,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,28); textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(150,34,152,20);
   textC(ctx,detail,226,49,'12px sans-serif',C_MD); } } labels(ctx,page,list); errStamp(ctx,page); }
