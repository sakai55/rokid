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

var MP_NAMES=['Light','Medium','Amber','Dark','Golden','Candy']; var MP_X=[48,119,190,261,332,403];
function mpLeaf(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-18],[4,-9],[13,-13],[9,-4],[18,-4],[10,3],[15,10],[6,7],[5,16],
  [1,10],[0,20],[-1,10],[-5,16],[-6,7],[-15,10],[-10,3],[-18,-4],[-9,-4], [-13,-13],[-4,-9]],2.2,c,true);
 line(ctx,0,-14,0,16,1.5,c); line(ctx,0,-4,-10,-9,1.3,c); line(ctx,0,-4,10,-9,1.3,c); ctx.restore(); }
function mpVessel(ctx,i,x,base,s,c,hot){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=hot?2.8:2.2,k;
 if(i===0||i===1){ var bw=i===0?11:15; poly(ctx,[[-bw,0],[-bw,-38],[-5,-52],[-5,-64],[5,-64],[5,-52],[bw,-38],[bw,0]],w,c,true);
  line(ctx,-6,-64,6,-64,3,c); line(ctx,-5,-58,5,-58,1.6,c); var rows=i===0?2:4;
  for(k=0;k<rows;k++) line(ctx,-bw+3,-8-k*8,bw-3,-8-k*8,1.7,c); mpLeaf(ctx,0,-30,0.42,c); }else if(i===2){
  poly(ctx,[[-17,0],[-19,-30],[-10,-46],[-7,-56],[9,-56],[12,-46],[19,-30],[17,0]],w,c,true);
  arc(ctx,24,-32,12,-Math.PI*0.55,Math.PI*0.55,2.6,c); line(ctx,-8,-56,10,-56,3,c);
  for(k=0;k<5;k++) line(ctx,-15,-7-k*7,15,-7-k*7,1.7,c); mpLeaf(ctx,0,-34,0.5,c); }else if(i===3){
  poly(ctx,[[-18,0],[-18,-56],[18,-56],[18,0]],w,c,true); line(ctx,-18,-50,18,-50,2,c); line(ctx,-18,-6,18,-6,2,c);
  for(k=0;k<6;k++) line(ctx,-15,-12-k*6,15,-12-k*6,2.1,c); arc(ctx,0,-56,12,Math.PI,0,2,c); mpLeaf(ctx,0,-30,0.46,'#000000');
 }else if(i===4){ arc(ctx,0,-22,21,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-20,-16,-14,0,w,c); line(ctx,20,-16,14,0,w,c);
  line(ctx,-14,0,14,0,w,c); poly(ctx,[[-13,-42],[13,-42],[13,-34],[-13,-34]],w,c,true);
  for(k=0;k<3;k++) arc(ctx,0,-20+k*7,16-k*2,Math.PI*0.15,Math.PI*0.85,1.7,c); mpLeaf(ctx,0,-24,0.44,c); }else{
  arc(ctx,0,-4,24,Math.PI*0.08,Math.PI*0.92,2.4,c); line(ctx,-24,-4,24,-4,2,c); mpLeaf(ctx,0,-30,1.05,c);
  line(ctx,0,-12,0,-4,2.4,c); disc(ctx,-17,-12,3,c); disc(ctx,17,-12,3,c); } ctx.restore(); } function mpTree(ctx,x,base,s,c){
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); line(ctx,-5,0,-3,-78,4,c); line(ctx,5,0,3,-78,4,c);
 line(ctx,-3,-58,-24,-84,2.6,c); line(ctx,3,-66,24,-90,2.6,c); line(ctx,0,-78,0,-102,2.6,c);
 mpLeaf(ctx,-26,-92,0.9,c); mpLeaf(ctx,26,-98,0.95,c); mpLeaf(ctx,0,-116,1.1,c); mpLeaf(ctx,-14,-104,0.7,c);
 mpLeaf(ctx,15,-108,0.7,c); line(ctx,5,-44,17,-40,2.2,c); poly(ctx,[[10,-40],[24,-40],[21,-24],[13,-24]],2.2,c,true);
 arc(ctx,17,-40,7,Math.PI,0,1.8,c); disc(ctx,17,-31,2.4,c); ctx.restore(); } function mpShack(ctx){
 poly(ctx,[[150,176],[150,92],[302,92],[302,176]],2.2,C_DIM); poly(ctx,[[136,94],[226,52],[316,94]],2.8,C_MD);
 line(ctx,150,92,302,92,2,C_DIM); line(ctx,268,66,268,44,3,C_DIM); line(ctx,282,60,282,44,3,C_DIM);
 line(ctx,264,44,286,44,3,C_MD); steam(ctx,275,40,30,C_MD,2.2); poly(ctx,[[206,176],[206,124],[246,124],[246,176]],2.2,C_MD);
 disc(ctx,238,152,3,C_HI); poly(ctx,[[162,140],[192,140],[192,112],[162,112]],2,C_DIM,true);
 line(ctx,177,140,177,112,1.6,C_DIM); line(ctx,162,126,192,126,1.6,C_DIM);
 poly(ctx,[[260,140],[290,140],[290,112],[260,112]],2,C_DIM,true); line(ctx,275,140,275,112,1.6,C_DIM);
 mpLeaf(ctx,226,102,0.72,C_HI); var k; for(k=0;k<5;k++) line(ctx,156,104+k*16,296,104+k*16,1,C_FAINT); } function mpWrap(s,n){
 var out=[],cur='',words=String(s||'').split(' '),k; for(k=0;k<words.length;k++){
  if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; } else cur=cur?cur+' '+words[k]:words[k]; }
 if(cur)out.push(cur); return out.slice(0,3); } export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='watch'){
  mpTree(ctx,34,196,0.72,C_DIM); poly(ctx,[[62,176],[300,176],[282,124],[80,124]],2.8,C_MD,true);
  ctx.fillStyle=C_FILL; ctx.fillRect(82,116,198,10); line(ctx,78,124,284,124,2.6,C_HI); for(i=0;i<9;i++){
   var bx=98+i*21,br=4+((i*7)%5); ring(ctx,bx,112-((i*11)%9),br,1.8,i%2?C_MD:C_HI); } steam(ctx,116,104,44,C_MD,2.4);
  steam(ctx,180,100,54,C_HI,2.6); steam(ctx,246,104,44,C_MD,2.4); line(ctx,78,196,286,196,3,C_DIM); var fx; for(fx=0;fx<6;fx++){
   poly(ctx,[[96+fx*32,196],[106+fx*32,178-((fx*13)%10)],[116+fx*32,196]],2.2,C_MD); }
  line(ctx,92,202,150,192,4,C_DIM); line(ctx,150,202,214,192,4,C_DIM); line(ctx,214,202,272,192,4,C_DIM);
  ring(ctx,374,118,58,2.2,C_FAINT); mpVessel(ctx,sel,374,190,1.28,C_HI,true);
  textC(ctx,MP_NAMES[sel],374,214,'bold 14px sans-serif',C_HI); if(big)textC(ctx,big,181,34,'bold 19px sans-serif',C_HI);
  var dl=mpWrap(detail,34); for(i=0;i<dl.length;i++) textC(ctx,dl[i],181,56+i*17,'12px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; mpTree(ctx,40,190,0.8,C_DIM); mpTree(ctx,414,190,0.8,C_DIM);
  mpShack(ctx); line(ctx,18,192,434,192,4,C_MD); line(ctx,34,192,34,208,3,C_DIM); line(ctx,418,192,418,208,3,C_DIM);
  line(ctx,226,192,226,208,3,C_DIM); for(i=0;i<6;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM;
   if(hot&&kind!=='record'){ ring(ctx,MP_X[i],150,40,2.3,C_HI); steam(ctx,MP_X[i],104,26,C_HI,2.2); }
   mpVessel(ctx,i,MP_X[i],190,0.82,c,hot);
   textC(ctx,MP_NAMES[i],MP_X[i],218,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,MP_X[i],204,4,i<n?C_HI:C_FAINT); } if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,28); textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail) textC(ctx,detail,226,44,'12px sans-serif',C_MD); } labels(ctx,page,list); errStamp(ctx,page); }
