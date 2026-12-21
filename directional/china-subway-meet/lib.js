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

var SW_NAMES=['东站厅','西站厅','换乘口','站台中','服务中心','闸机口']; var SW_X=[48,119,190,261,332,404];
function swScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-9,0],[-9,-58],[9,-58],[9,0]],w,c,true); line(ctx,-14,0,14,0,3,c); line(ctx,-14,-58,14,-58,3,c);
  poly(ctx,[[-24,-76],[24,-76],[24,-58],[-24,-58]],w,c,true); textC(ctx,'集合',0,-62,'bold 13px sans-serif',c);
  line(ctx,0,-76,0,-84,2,c); disc(ctx,0,-87,3,c); ring(ctx,0,-38,9,2,c); line(ctx,0,-38,0,-44,2,c); line(ctx,0,-38,5,-35,2,c);
  line(ctx,-20,-14,-9,-14,2,c); line(ctx,9,-14,20,-14,2,c); disc(ctx,-22,-14,3,c); disc(ctx,22,-14,3,c);
 }else if(i===1){ poly(ctx,[[-8,0],[-8,-52],[8,-52],[8,0]],w,c,true); line(ctx,-15,0,15,0,3,c);
  poly(ctx,[[-26,-72],[10,-72],[26,-62],[10,-52],[-26,-52]],w,c,true); textC(ctx,'集合',-4,-58,'bold 12px sans-serif',c);
  line(ctx,-8,-30,8,-30,1.8,c); line(ctx,-8,-20,8,-20,1.8,c); line(ctx,-24,-8,24,-8,2.4,c);
  line(ctx,-20,-8,-20,0,2,c); line(ctx,20,-8,20,0,2,c); disc(ctx,0,-42,4,c); line(ctx,0,-52,0,-46,2,c);
 }else if(i===2){ poly(ctx,[[-28,0],[-28,-44],[0,-62],[28,-44],[28,0]],w,c,true);
  poly(ctx,[[-19,0],[-19,-38],[0,-50],[19,-38],[19,0]],1.9,c);
  poly(ctx,[[-14,-64],[14,-64],[14,-52],[-14,-52]],2,c,true); textC(ctx,'换乘',0,-54,'bold 11px sans-serif',c);
  for(k=0;k<3;k++){ line(ctx,-13+k*3,-6-k*9,13-k*3,-6-k*9,2,c); }
  poly(ctx,[[0,-44],[7,-34],[2,-34],[2,-26],[-2,-26],[-2,-34],[-7,-34]],2,c,true);
  line(ctx,-28,-44,-36,-30,2,c); line(ctx,28,-44,36,-30,2,c); disc(ctx,-36,-27,3,c); disc(ctx,36,-27,3,c);
 }else if(i===3){ line(ctx,0,0,0,-66,2.6,c); line(ctx,-30,-66,30,-66,2.6,c);
  poly(ctx,[[-30,-66],[30,-66],[30,-48],[-30,-48]],w,c,true); textC(ctx,'站台',0,-52,'bold 13px sans-serif',c);
  line(ctx,-24,-57,-14,-57,2,c); poly(ctx,[[-14,-61],[-6,-57],[-14,-53]],2,c,true);
  line(ctx,-26,-16,26,-16,2.8,c); line(ctx,-22,-16,-22,-4,2,c); line(ctx,22,-16,22,-4,2,c);
  line(ctx,-26,-26,26,-26,2,c); line(ctx,-18,-26,-18,-16,1.8,c); line(ctx,18,-26,18,-16,1.8,c);
  person(ctx,16,0,0.62,c); line(ctx,-30,0,30,0,2,c);
 }else if(i===4){ poly(ctx,[[-30,-34],[30,-34],[30,-50],[-30,-50]],w,c,true);
  textC(ctx,'服务中心',0,-37,'bold 11px sans-serif',c); line(ctx,-24,-50,-24,-34,2,c); line(ctx,24,-50,24,-34,2,c);
  poly(ctx,[[-28,-34],[28,-34],[22,-16],[-22,-16]],w,c,true); line(ctx,-22,-16,-22,0,2.4,c); line(ctx,22,-16,22,0,2.4,c);
  line(ctx,-22,-6,22,-6,1.8,c); ring(ctx,0,-25,6,2,c); textC(ctx,'i',0,-20,'bold 11px sans-serif',c);
  person(ctx,-14,-16,0.5,c); disc(ctx,14,-22,3.4,c); line(ctx,8,-16,20,-16,2,c); line(ctx,-32,0,32,0,2,c);
 }else{ for(k=0;k<2;k++){ var gx=-20+k*40; poly(ctx,[[gx-11,0],[gx-11,-38],[gx+11,-38],[gx+11,0]],w,c,true);
   poly(ctx,[[gx-11,-38],[gx-5,-46],[gx+17,-46],[gx+11,-38]],2,c,true); ring(ctx,gx+5,-42,4.4,1.8,c); disc(ctx,gx+5,-42,1.6,c);
   line(ctx,gx-6,-28,gx+6,-28,1.8,c); disc(ctx,gx,-20,2.6,c); }
  poly(ctx,[[-9,-30],[0,-14],[0,-30]],2,c,true); poly(ctx,[[31,-30],[22,-14],[22,-30]],2,c,true);
  poly(ctx,[[-6,-62],[6,-62],[6,-50],[-6,-50]],2,c,true); poly(ctx,[[0,-68],[8,-58],[-8,-58]],2,c,true);
  line(ctx,0,-50,0,-40,2,c); line(ctx,-34,0,34,0,2,c); } ctx.restore(); }
function swTrain(ctx,y,s){ ctx.save(); ctx.translate(226,y); ctx.scale(s,s);
 poly(ctx,[[-206,-34],[196,-34],[212,-18],[212,24],[-206,24]],2.4,C_MD,true);
 line(ctx,-206,-24,208,-24,1.6,C_DIM); line(ctx,-206,14,212,14,2,C_DIM); var k;
 for(k=0;k<9;k++){ var wx=-188+k*44; poly(ctx,[[wx,-18],[wx+28,-18],[wx+28,4],[wx,4]],1.8,k%2?C_DIM:C_HI,true);
  if(k%3===1){ disc(ctx,wx+14,-6,4,C_MD); line(ctx,wx+14,-2,wx+14,4,2,C_MD); } }
 for(k=0;k<4;k++){ var dx=-164+k*88; line(ctx,dx,-20,dx,20,1.6,C_FAINT); line(ctx,dx+10,-20,dx+10,20,1.6,C_FAINT); }
 disc(ctx,202,-4,4,C_HI); line(ctx,-206,24,212,24,2.6,C_MD); ctx.restore(); }
function swHall(ctx){ arc(ctx,226,196,232,Math.PI,0,2,C_FAINT); arc(ctx,226,196,204,Math.PI,0,1.4,C_FAINT);
 var k; for(k=0;k<7;k++){ var x=40+k*62; line(ctx,x,30,x,44,1.6,C_FAINT); disc(ctx,x,48,3,C_DIM); }
 swTrain(ctx,92,0.96); line(ctx,8,198,444,198,3.4,C_MD);
 for(k=0;k<22;k++) line(ctx,16+k*20,190,28+k*20,190,3,k%2?C_DIM:C_HI);
 line(ctx,8,208,444,208,1.8,C_DIM); for(k=0;k<12;k++) line(ctx,26+k*38,198,14+k*38,212,1.3,C_FAINT); }
function swWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  swTrain(ctx,64,0.8); line(ctx,8,204,444,204,3,C_MD); var k;
  for(k=0;k<22;k++) line(ctx,16+k*20,196,28+k*20,196,3,k%2?C_DIM:C_HI);
  ring(ctx,112,130,70,2.4,C_HI); ring(ctx,112,130,78,1.3,C_FAINT); swScene(ctx,sel,112,188,1.28,C_HI);
  textC(ctx,SW_NAMES[sel],112,218,'bold 15px sans-serif',C_HI); beam(ctx,192,108,300,108);
  person(ctx,386,196,1.25,C_MD); disc(ctx,386,204,4,C_DIM); arc(ctx,386,204,22,Math.PI*0.1,Math.PI*0.9,1.8,C_FAINT);
  var bl=swWrap(big,9),dl=swWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],312,56+i*24,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],312,60+bl.length*24+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; swHall(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; if(hot&&kind!=='record'){
    ring(ctx,SW_X[i],148,42,2.4,C_HI); ring(ctx,SW_X[i],148,48,1.3,C_FAINT); beam(ctx,226,34,SW_X[i],104); }
   swScene(ctx,i,SW_X[i],196,0.94,c);
   textC(ctx,SW_NAMES[i],SW_X[i],220,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,SW_X[i],206,4,i<n?C_HI:C_FAINT); } if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,28); textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail) textC(ctx,detail,226,44,'12px sans-serif',C_MD); } labels(ctx,page,list); errStamp(ctx,page); }
