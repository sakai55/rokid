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

var HG_NAMES=['Pork','Lamb','Chicken','Potato','Kumara','Cabbage']; var HG_X=[48,119,190,261,332,403];
function hgFood(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.4,k; if(i===0){
  arc(ctx,-2,-6,20,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-21,-2,17,-2,w,c);
  poly(ctx,[[14,-14],[26,-12],[26,0],[16,2]],w,c,true); disc(ctx,24,-6,3.4,c); disc(ctx,18,-10,1.8,c);
  poly(ctx,[[10,-16],[16,-24],[20,-15]],w,c,true); line(ctx,-14,0,-14,12,w,c); line(ctx,8,0,8,12,w,c);
  line(ctx,-18,12,-10,12,2.4,c); line(ctx,4,12,12,12,2.4,c);
  arc(ctx,-26,-14,6,Math.PI*0.4,Math.PI*2.2,2,c); arc(ctx,-26,-14,2.6,0,Math.PI*2,1.6,c);
  arc(ctx,-4,-8,10,Math.PI*0.15,Math.PI*0.85,1.7,c); }else if(i===1){
  for(k=0;k<7;k++){ var a=k/7*Math.PI*2; ring(ctx,-4+Math.cos(a)*13,-10+Math.sin(a)*8,7.5,2,c); }
  ring(ctx,-4,-10,9,2,c); poly(ctx,[[12,-16],[26,-12],[24,0],[13,-2]],w,c,true);
  disc(ctx,21,-9,1.8,c); poly(ctx,[[14,-16],[8,-22],[18,-23]],w,c,true); line(ctx,24,-4,27,-2,2,c);
  line(ctx,-14,0,-14,13,w,c); line(ctx,4,0,4,13,w,c); line(ctx,-18,13,-10,13,2.4,c); line(ctx,0,13,8,13,2.4,c);
 }else if(i===2){ arc(ctx,-2,-4,17,Math.PI*0.9,Math.PI*2.1,w,c); line(ctx,-18,2,14,2,w,c);
  poly(ctx,[[-16,-12],[-28,-24],[-24,-8],[-30,-6],[-17,-2]],w,c,true); ring(ctx,14,-16,8,w,c);
  disc(ctx,16,-18,1.8,c); poly(ctx,[[21,-17],[30,-14],[21,-11]],w,c,true);
  disc(ctx,10,-25,3.6,c); disc(ctx,16,-27,4,c); disc(ctx,21,-24,3.2,c); arc(ctx,17,-8,4,0,Math.PI,2,c);
  arc(ctx,-4,-6,9,Math.PI*0.2,Math.PI*0.95,1.9,c); line(ctx,-6,4,-6,14,w,c); line(ctx,6,4,6,14,w,c);
  line(ctx,-11,14,-1,14,2,c); line(ctx,1,14,11,14,2,c); }else if(i===3){
  arc(ctx,0,-4,20,Math.PI*0.85,Math.PI*2.15,w,c); line(ctx,-19,4,19,4,w,c);
  arc(ctx,-6,-8,11,Math.PI*1.05,Math.PI*1.8,1.7,c);
  disc(ctx,-11,-6,2,c); disc(ctx,2,-13,2,c); disc(ctx,11,-3,2,c); disc(ctx,-2,0,1.7,c); disc(ctx,15,-11,1.6,c);
  poly(ctx,[[-4,-22],[0,-32],[5,-22]],2,c,true); line(ctx,0,-22,0,-14,1.8,c);
  poly(ctx,[[8,-20],[16,-27],[17,-17]],1.8,c,true); }else if(i===4){
  poly(ctx,[[-26,2],[-16,-12],[8,-16],[26,-8],[28,0],[12,8],[-14,8]],w,c,true);
  poly(ctx,[[-26,2],[-34,8],[-24,9]],2,c,true); arc(ctx,-4,-8,14,Math.PI*1.1,Math.PI*1.85,1.7,c);
  line(ctx,-14,-2,-8,-2,2,c); line(ctx,2,-8,8,-8,2,c); line(ctx,12,1,18,1,2,c); disc(ctx,-18,-5,1.7,c);
  poly(ctx,[[18,-13],[24,-26],[30,-14]],2,c,true); poly(ctx,[[12,-15],[12,-28],[22,-18]],1.8,c,true);
  line(ctx,18,-13,14,-4,1.7,c); }else{ ring(ctx,0,-6,19,w,c); ring(ctx,0,-6,13,1.9,c); ring(ctx,0,-6,7,1.8,c);
  arc(ctx,0,-6,16,Math.PI*0.6,Math.PI*1.4,1.8,c); arc(ctx,0,-6,16,Math.PI*1.6,Math.PI*2.4,1.8,c);
  poly(ctx,[[-19,4],[-28,14],[-10,12]],2,c,true); poly(ctx,[[19,4],[28,14],[10,12]],2,c,true);
  line(ctx,0,-25,0,-13,1.7,c); line(ctx,-12,-18,-5,-10,1.5,c); line(ctx,12,-18,5,-10,1.5,c); disc(ctx,0,-6,2.2,c); }
 ctx.restore(); }
function hgPit(ctx,cx,base,s,steamOn){ ctx.save(); ctx.translate(cx,base); ctx.scale(s,s); var k;
 arc(ctx,0,0,118,Math.PI,0,3,C_MD); arc(ctx,0,0,96,Math.PI,0,1.8,C_DIM); arc(ctx,0,0,74,Math.PI,0,1.6,C_FAINT);
 line(ctx,-150,0,150,0,3.4,C_MD); for(k=0;k<9;k++){ var gx=-138+k*34;
  line(ctx,gx,0,gx-4,-10-(k%3)*4,1.8,C_DIM); line(ctx,gx+5,0,gx+10,-8-(k%2)*5,1.8,C_DIM); }
 poly(ctx,[[-62,0],[-46,-34],[46,-34],[62,0]],2.6,C_HI,true);
 line(ctx,-52,-12,52,-12,1.8,C_DIM); line(ctx,-46,-34,46,-34,2.4,C_MD);
 for(k=0;k<5;k++) line(ctx,-40+k*20,-34,-34+k*20,-2,1.6,C_DIM);
 for(k=0;k<7;k++){ var sx=-54+k*18; ring(ctx,sx,8,9-(k%3)*2,2.2,k%2?C_MD:C_HI); disc(ctx,sx,8,2.4,C_MD); }
 line(ctx,-74,20,74,20,2.4,C_DIM); for(k=0;k<6;k++) line(ctx,-66+k*26,20,-78+k*26,30,1.4,C_FAINT);
 for(k=0;k<8;k++){ var ex=-92+k*26,ey=-Math.sqrt(Math.max(0,118*118-ex*ex))+8; disc(ctx,ex,ey,2.6,C_DIM); }
 if(steamOn){ steam(ctx,-52,-78,42,C_MD,2.4); steam(ctx,0,-96,52,C_HI,2.6); steam(ctx,52,-78,42,C_MD,2.4); }
 ctx.restore(); }
function hgWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,3); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='watch'){
  hgPit(ctx,168,196,1.08,true); hgFood(ctx,sel,168,138,1.15,C_HI);
  ring(ctx,376,112,56,2.4,C_HI); ring(ctx,376,112,63,1.3,C_FAINT); hgFood(ctx,sel,376,118,1.55,C_HI);
  textC(ctx,HG_NAMES[sel],376,196,'bold 15px sans-serif',C_HI); beam(ctx,292,100,320,104);
  if(big)textC(ctx,big,168,30,'bold 19px sans-serif',C_HI);
  var dl=hgWrap(detail,34); for(i=0;i<dl.length;i++) textC(ctx,dl[i],168,52+i*17,'12px sans-serif',C_MD);
  textC(ctx,'earth oven',168,218,'11px sans-serif',C_DIM); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; hgPit(ctx,226,182,1.0,true);
  line(ctx,8,182,444,182,3,C_MD); for(i=0;i<6;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM;
   if(hot&&kind!=='record'){ ring(ctx,HG_X[i],140,40,2.4,C_HI); ring(ctx,HG_X[i],140,46,1.3,C_FAINT);
    beam(ctx,226,36,HG_X[i],108); }
   ctx.fillStyle='#000000'; ctx.fillRect(HG_X[i]-32,110,64,62); hgFood(ctx,i,HG_X[i],146,0.95,c);
   textC(ctx,HG_NAMES[i],HG_X[i],218,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,HG_X[i],204,4,i<n?C_HI:C_FAINT); } if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,28); textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail) textC(ctx,detail,226,44,'12px sans-serif',C_MD); } labels(ctx,page,list); errStamp(ctx,page); }
