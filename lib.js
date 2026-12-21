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

var SP_NAMES=['东宫门','仁寿殿','排云殿','佛香阁','十七孔桥','昆明湖东堤'];
var SP_POS=[[58,122],[130,104],[202,116],[274,96],[346,150],[410,122]];
function spRoof(ctx,w,y,c){ poly(ctx,[[-w,y],[0,y-14],[w,y],[w-8,y+4],[-w+8,y+4]],2.4,c,true);
 line(ctx,-w+5,y+1,w-5,y+1,1.6,c); disc(ctx,0,y-16,2.6,c);
 line(ctx,-w,y,-w-4,y-5,2,c); line(ctx,w,y,w+4,y-5,2,c); }
function spWillow(ctx,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var k;
 line(ctx,0,0,3,-26,3.2,c); line(ctx,2,-18,-11,-28,2.2,c); line(ctx,3,-22,14,-30,2.2,c);
 for(k=-3;k<=3;k++){ ctx.beginPath(); ctx.moveTo(k*6,-34+Math.abs(k)*2);
  ctx.quadraticCurveTo(k*8,-18,k*7,-4-Math.abs(k)); ctx.strokeStyle=c; ctx.lineWidth=1.9; ctx.stroke();
  disc(ctx,k*7,-3-Math.abs(k),1.8,c); }
 arc(ctx,0,-32,20,Math.PI,0,2,c); ctx.restore(); }
function spScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-30,0],[-30,-26],[30,-26],[30,0]],w,c,true);
  ctx.save(); ctx.translate(0,-26); spRoof(ctx,36,0,c); ctx.restore();
  poly(ctx,[[-11,0],[-11,-20],[0,-26],[11,-20],[11,0]],2.2,c,true);
  line(ctx,0,-24,0,0,1.9,c); disc(ctx,-4,-11,2.4,c); disc(ctx,4,-11,2.4,c);
  for(k=0;k<3;k++){ line(ctx,-26+k*3,-18,-20+k*3,-18,1.7,c); line(ctx,26-k*3,-18,20-k*3,-18,1.7,c); }
  poly(ctx,[[-20,-32],[-20,-44],[20,-44],[20,-32]],2,c,true); textC(ctx,'东宫门',0,-35,'bold 10px sans-serif',c);
  disc(ctx,-33,-8,3,c); disc(ctx,33,-8,3,c); line(ctx,-36,0,36,0,2.6,c);
 }else if(i===1){ poly(ctx,[[-32,0],[-32,-22],[32,-22],[32,0]],w,c,true);
  ctx.save(); ctx.translate(0,-22); spRoof(ctx,38,0,c); ctx.restore();
  poly(ctx,[[-21,-34],[21,-34],[21,-22],[-21,-22]],2,c,true);
  ctx.save(); ctx.translate(0,-34); spRoof(ctx,27,0,c); ctx.restore();
  for(k=0;k<5;k++) line(ctx,-26+k*13,-22,-26+k*13,0,1.9,c);
  poly(ctx,[[-7,0],[-7,-16],[7,-16],[7,0]],2,c,true); disc(ctx,0,-28,3.2,c);
  disc(ctx,-18,-11,2.4,c); disc(ctx,18,-11,2.4,c); line(ctx,-36,0,36,0,2.6,c);
  poly(ctx,[[-36,0],[-30,-7],[30,-7],[36,0]],1.8,c,true);
 }else if(i===2){ line(ctx,-26,0,-26,-40,3.4,c); line(ctx,26,0,26,-40,3.4,c);
  line(ctx,-13,0,-13,-34,2.6,c); line(ctx,13,0,13,-34,2.6,c);
  poly(ctx,[[-34,-52],[34,-52],[34,-40],[-34,-40]],w,c,true); textC(ctx,'排云殿',0,-43,'bold 11px sans-serif',c);
  ctx.save(); ctx.translate(0,-52); spRoof(ctx,38,0,c); ctx.restore();
  line(ctx,-30,-34,30,-34,2.2,c); disc(ctx,0,-29,3.2,c);
  poly(ctx,[[-20,-6],[20,-6],[26,0],[-26,0]],1.9,c,true);
  for(k=0;k<4;k++) line(ctx,-20+k*13,-6,-20+k*13,0,1.6,c);
  disc(ctx,-26,-24,2.8,c); disc(ctx,26,-24,2.8,c); line(ctx,-34,0,34,0,2.6,c);
 }else if(i===3){ poly(ctx,[[-26,0],[-19,-14],[19,-14],[26,0]],2.2,c,true);
  poly(ctx,[[-17,-14],[-17,-30],[17,-30],[17,-14]],w,c,true);
  ctx.save(); ctx.translate(0,-30); spRoof(ctx,23,0,c); ctx.restore();
  poly(ctx,[[-13,-38],[-13,-50],[13,-50],[13,-38]],2.1,c,true);
  ctx.save(); ctx.translate(0,-50); spRoof(ctx,19,0,c); ctx.restore();
  poly(ctx,[[-8,-56],[-8,-64],[8,-64],[8,-56]],2,c,true);
  poly(ctx,[[-13,-64],[0,-74],[13,-64]],2.3,c); line(ctx,0,-74,0,-79,2.2,c); disc(ctx,0,-80,2.6,c);
  poly(ctx,[[-6,-14],[-6,-26],[6,-26],[6,-14]],1.9,c,true); disc(ctx,0,-20,2.6,c);
  disc(ctx,-11,-44,2.2,c); disc(ctx,11,-44,2.2,c); disc(ctx,0,-60,2.2,c);
  line(ctx,-17,-22,-11,-22,1.7,c); line(ctx,11,-22,17,-22,1.7,c); line(ctx,-30,0,30,0,2.6,c);
 }else if(i===4){ arc(ctx,0,6,38,Math.PI*1.12,Math.PI*1.88,3,c);
  arc(ctx,0,10,38,Math.PI*1.15,Math.PI*1.85,1.9,c);
  for(k=0;k<7;k++){ var ax=-30+k*10,ay=-8+Math.abs(k-3)*3;
   arc(ctx,ax,8,5,Math.PI,0,2,c); line(ctx,ax-5,8,ax-5,13,1.8,c); line(ctx,ax+5,8,ax+5,13,1.8,c);
   line(ctx,ax,ay,ax,ay-8,2,c); disc(ctx,ax,ay-10,2.6,c); }
  line(ctx,-38,-2,-30,-14,2.2,c); line(ctx,38,-2,30,-14,2.2,c);
  wave(ctx,17,-36,36,c,2,3); wave(ctx,23,-28,28,c,1.7,3);
  disc(ctx,-20,14,2,c); disc(ctx,16,15,2,c);
 }else{ poly(ctx,[[-10,8],[-4,-16],[10,-16],[16,8]],2.1,c,true);
  for(k=0;k<4;k++) line(ctx,-7+k*2,-8+k*5,12-k*1,-8+k*5,1.6,c);
  spWillow(ctx,-22,6,0.85,c); spWillow(ctx,26,8,0.7,c);
  arc(ctx,2,-24,13,Math.PI*0.9,Math.PI*2.05,2.4,c); line(ctx,13,-22,10,-6,2.4,c);
  ring(ctx,-2,-28,6,2.2,c); disc(ctx,-4,-29,1.9,c);
  poly(ctx,[[-8,-30],[-16,-26],[-8,-22]],2,c,true);
  line(ctx,-6,-16,-6,-6,2.2,c); line(ctx,7,-16,7,-6,2.2,c);
  wave(ctx,13,-34,36,c,1.9,3); disc(ctx,-28,-18,2.2,c); disc(ctx,32,-20,2.2,c); }
 ctx.restore(); }
function spLake(ctx){ var k; fillPoly(ctx,[[96,132],[150,72],[226,44],[302,72],[356,132]],C_FILL);
 poly(ctx,[[96,132],[150,72],[226,44],[302,72],[356,132]],2.2,C_DIM);
 poly(ctx,[[226,44],[258,96],[302,72]],1.5,C_FAINT); poly(ctx,[[150,72],[192,108],[226,44]],1.5,C_FAINT);
 for(k=0;k<12;k++){ var tx=132+((k*37)%188),ty=66+((k*29)%54);
  ring(ctx,tx,ty,8,1.7,C_DIM); line(ctx,tx,ty+8,tx,ty+14,2,C_DIM); }
 spWillow(ctx,84,132,0.9,C_DIM); spWillow(ctx,372,130,0.9,C_DIM); spWillow(ctx,428,140,0.8,C_DIM);
 ring(ctx,54,36,15,2,C_DIM); ring(ctx,54,36,21,1.3,C_FAINT);
 arc(ctx,360,36,24,Math.PI,0,1.8,C_FAINT); arc(ctx,384,36,16,Math.PI,0,1.6,C_FAINT); line(ctx,336,36,400,36,1.8,C_FAINT);
 poly(ctx,[[118,58],[128,50],[138,58]],1.9,C_MD); poly(ctx,[[148,70],[156,63],[164,70]],1.7,C_DIM);
 line(ctx,24,132,428,132,2.4,C_MD);
 for(k=0;k<14;k++) line(ctx,36+k*29,132,36+k*29,142,1.8,C_DIM);
 line(ctx,24,124,428,124,1.7,C_FAINT);
 for(k=0;k<8;k++){ arc(ctx,52+k*52,124,12,Math.PI,0,1.6,C_FAINT); }
 fillPoly(ctx,[[0,142],[452,142],[452,222],[0,222]],'rgba(64,255,94,0.07)');
 wave(ctx,152,14,200,C_DIM,1.9,4); wave(ctx,152,252,438,C_DIM,1.9,4);
 wave(ctx,172,30,180,C_FAINT,1.8,4); wave(ctx,172,276,430,C_FAINT,1.8,4);
 wave(ctx,194,16,150,C_DIM,1.8,4); wave(ctx,194,306,440,C_DIM,1.8,4);
 wave(ctx,212,60,392,C_FAINT,1.7,3);
 arc(ctx,96,186,20,Math.PI*1.05,Math.PI*1.95,2,C_DIM); line(ctx,76,186,116,186,2,C_DIM);
 line(ctx,96,186,96,166,2.2,C_DIM); poly(ctx,[[96,166],[116,180],[96,180]],2,C_DIM,true);
 disc(ctx,84,178,2.6,C_MD); disc(ctx,150,204,3,C_DIM); disc(ctx,322,206,3,C_DIM);
 arc(ctx,150,204,10,Math.PI,0,1.7,C_FAINT); arc(ctx,322,206,10,Math.PI,0,1.7,C_FAINT);
 line(ctx,8,222,444,222,2.6,C_MD); }
function spWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  spLake(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  spScene(ctx,sel,112,180,1.35,C_HI); spWillow(ctx,44,196,0.75,C_DIM); spWillow(ctx,180,196,0.65,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(66,192,92,24); textC(ctx,SP_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  var bl=spWrap(big,9),dl=spWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; spLake(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=SP_POS[i][0],py=SP_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-24,42,2.4,C_HI); ring(ctx,px,py-24,48,1.3,C_FAINT);
    beam(ctx,226,222,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-22,34,0,Math.PI*2); ctx.fill();
   spScene(ctx,i,px,py,0.82,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-34,py+5,68,18);
   textC(ctx,SP_NAMES[i],px,py+19,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+36,py-52,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,224,11,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,2,bw+20,27); textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,30,160,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } } labels(ctx,page,list); errStamp(ctx,page); }
