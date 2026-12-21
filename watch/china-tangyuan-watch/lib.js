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

var TY_NAMES=['黑芝麻','花生','鲜肉','豆沙','紫薯','南瓜'];
var TY_POS=[[116,104],[226,88],[336,104],[116,158],[226,174],[336,158]];
function tyBall(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.4,k;
 ring(ctx,0,0,24,w,c); arc(ctx,0,0,24,Math.PI*0.15,Math.PI*0.75,1.6,c);
 arc(ctx,-7,-9,10,Math.PI*1.05,Math.PI*1.65,2,c); if(i===0){
  for(k=0;k<14;k++) disc(ctx,-14+((k*11)%29),-12+((k*17)%25),2.1,c);
  arc(ctx,0,4,13,Math.PI*0.15,Math.PI*0.85,1.7,c);
 }else if(i===1){ poly(ctx,[[-8,-14],[8,-14],[13,0],[8,15],[-8,15],[-13,0]],2.1,c,true);
  line(ctx,-13,0,13,0,1.9,c); arc(ctx,0,-7,8,Math.PI,0,1.7,c); arc(ctx,0,8,8,0,Math.PI,1.7,c);
  disc(ctx,-5,-7,2,c); disc(ctx,5,7,2,c); disc(ctx,6,-6,1.7,c); disc(ctx,-6,8,1.7,c);
 }else if(i===2){ for(k=0;k<8;k++){ var a=k*Math.PI/4;
   line(ctx,Math.cos(a)*5,-4+Math.sin(a)*5,Math.cos(a)*16,-4+Math.sin(a)*16,1.9,c); }
  ring(ctx,0,-4,6,2.1,c); disc(ctx,0,-4,2.6,c); arc(ctx,0,10,13,Math.PI*0.1,Math.PI*0.9,1.8,c);
 }else if(i===3){ ring(ctx,0,0,13,2,c); disc(ctx,0,0,5,c);
  for(k=0;k<8;k++){ var b=k*Math.PI/4+0.4; disc(ctx,Math.cos(b)*17,Math.sin(b)*17,2.4,c); }
  arc(ctx,0,0,19,Math.PI*1.15,Math.PI*1.7,1.7,c);
 }else if(i===4){ for(k=-2;k<=2;k++) arc(ctx,k*8,0,15,Math.PI*0.55,Math.PI*1.45,1.8,c);
  poly(ctx,[[-3,-24],[2,-34],[8,-25]],2,c,true); line(ctx,2,-25,1,-14,1.8,c);
  disc(ctx,-11,9,2,c); disc(ctx,12,7,2,c);
 }else{ for(k=-2;k<=2;k++){ arc(ctx,k*9,0,20,Math.PI*0.6,Math.PI*1.4,1.9,c);
   arc(ctx,-k*9,0,20,Math.PI*1.6,Math.PI*2.4,1.9,c); }
  line(ctx,0,-24,4,-34,3,c); poly(ctx,[[4,-34],[14,-30],[6,-24]],2,c,true);
  disc(ctx,-14,12,2,c); disc(ctx,15,11,2,c); } ctx.restore(); }
function tyPot(ctx,cx,cy,s){ ctx.save(); ctx.translate(cx,cy); ctx.scale(s,s); var k;
 ctx.save(); ctx.scale(1,0.42); ring(ctx,0,0,196,3.4,C_MD); ring(ctx,0,0,176,2,C_DIM); ctx.restore();
 ctx.save(); ctx.scale(1,0.42); arc(ctx,0,10,196,Math.PI*0.08,Math.PI*0.92,3,C_MD); ctx.restore();
 poly(ctx,[[-196,8],[-168,72],[168,72],[196,8]],2.6,C_MD);
 arc(ctx,0,72,168,Math.PI*0.12,Math.PI*0.88,2.4,C_DIM);
 line(ctx,-150,44,150,44,1.7,C_FAINT); line(ctx,-126,62,126,62,1.7,C_FAINT);
 arc(ctx,-202,22,18,Math.PI*0.5,Math.PI*1.5,3,C_MD); arc(ctx,202,22,18,Math.PI*1.5,Math.PI*2.5,3,C_MD);
 disc(ctx,-218,22,4,C_MD); disc(ctx,218,22,4,C_MD);
 wave(ctx,-34,-150,150,C_FAINT,1.8,5); wave(ctx,28,-160,160,C_FAINT,1.8,5); wave(ctx,58,-120,120,C_FAINT,1.6,4);
 for(k=0;k<16;k++) disc(ctx,-160+((k*47)%320),-44+((k*29)%96),2.2,k%3?C_DIM:C_HI);
 line(ctx,-120,88,120,88,3,C_DIM); for(k=0;k<7;k++) line(ctx,-96+k*32,88,-108+k*32,98,1.6,C_FAINT);
 steam(ctx,-120,-70,44,C_DIM,2.4); steam(ctx,-40,-84,54,C_MD,2.6);
 steam(ctx,44,-84,54,C_MD,2.6); steam(ctx,124,-70,44,C_DIM,2.4); ctx.restore(); }
function tySpoon(ctx,x,y,c){ arc(ctx,x,y+24,34,Math.PI*0.12,Math.PI*0.88,3,c);
 arc(ctx,x,y+24,26,Math.PI*0.2,Math.PI*0.8,1.8,c);
 line(ctx,x+30,y+16,x+78,y-34,4.4,c); line(ctx,x+38,y+10,x+84,y-28,2,c);
 disc(ctx,x+82,y-32,4,c); wave(ctx,y+30,x-26,x+26,c,1.8,3); }
function tyWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='watch'){
  tyPot(ctx,132,132,0.62); tySpoon(ctx,132,92,C_HI); tyBall(ctx,sel,132,92,1.35,C_HI);
  ring(ctx,132,92,52,2.4,C_HI); ring(ctx,132,92,59,1.3,C_FAINT);
  steam(ctx,96,34,30,C_MD,2.4); steam(ctx,132,26,36,C_HI,2.6); steam(ctx,168,34,30,C_MD,2.4);
  ctx.fillStyle='#000000'; ctx.fillRect(92,196,80,22); textC(ctx,TY_NAMES[sel],132,212,'bold 15px sans-serif',C_HI);
  beam(ctx,196,92,258,92); var bl=tyWrap(big,9),dl=tyWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],344,62+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],344,68+bl.length*25+i*19,'13px sans-serif',C_MD);
  disc(ctx,300,196,4,C_DIM); disc(ctx,330,204,3,C_FAINT); disc(ctx,392,196,4,C_DIM);
  wave(ctx,214,282,420,C_DIM,1.8,4); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; tyPot(ctx,226,126,1.0); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=TY_POS[i][0],py=TY_POS[i][1];
   var bob=(i%3)*4-4; if(hot&&kind!=='record'){ tySpoon(ctx,px,py-22,c); py=py-22;
    ring(ctx,px,py,36,2.4,C_HI); ring(ctx,px,py,42,1.3,C_FAINT); beam(ctx,226,18,px,py-40); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py+bob,27,0,Math.PI*2); ctx.fill();
   tyBall(ctx,i,px,py+bob,hot?1.08:0.92,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-26,py+bob+27,52,18);
   textC(ctx,TY_NAMES[i],px,py+bob+41,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+30,py+bob-24,4,i<n?C_HI:C_FAINT); }
  if(big){ var bw=textW(big,17); ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,2,bw+20,27);
   textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ ctx.fillStyle='#000000'; ctx.fillRect(146,30,160,20);
   textC(ctx,detail,226,45,'12px sans-serif',C_MD); } } labels(ctx,page,list); errStamp(ctx,page); }
