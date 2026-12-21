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

var XM_NAMES=['Carol Count','Reindeer Direction','Christmas Quiz','Pudding Steps',
 'Present Math','Ornament Count','Snowman Direction','Carol Quiz','Tree Steps',
 'Gift Math','Snowflake Count','Sleigh Direction','Pudding Quiz','Wreath Steps',
 'Stocking Math','Cracker Count','Star Direction','Market Quiz','Carol Steps', 'Christmas Record'];
var XM_POS=[[190,68],[262,68],[150,98],[226,98],[302,98],[122,128],[190,128],
 [262,128],[330,128],[98,158],[160,158],[226,158],[292,158],[354,158],
 [80,186],[138,186],[196,186],[256,186],[314,186],[372,186]]; function xmGlyph(ctx,i,x,y,s,c){
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k,a; if(i===0||i===7){
  disc(ctx,-6,10,5,c); line(ctx,-1,10,-1,-14,w,c); poly(ctx,[[-1,-14],[10,-10],[10,-2],[-1,-6]],w,c,true);
  if(i===7){ disc(ctx,8,12,4.4,c); line(ctx,12,12,12,-8,w,c); line(ctx,-1,-14,12,-8,2,c); } }else if(i===1){
  poly(ctx,[[-7,-2],[7,-2],[4,12],[0,16],[-4,12]],w,c,true); disc(ctx,0,11,3,c); disc(ctx,-4,3,1.8,c); disc(ctx,4,3,1.8,c);
  poly(ctx,[[-6,-2],[-13,-14],[-18,-16]],w,c); poly(ctx,[[-10,-9],[-16,-8]],w,c); poly(ctx,[[-12,-13],[-13,-19]],w,c);
  poly(ctx,[[6,-2],[13,-14],[18,-16]],w,c); poly(ctx,[[10,-9],[16,-8]],w,c); poly(ctx,[[12,-13],[13,-19]],w,c); }else if(i===2){
  ring(ctx,0,0,16,w,c); textC(ctx,'?',0,9,'bold 24px sans-serif',c); }else if(i===3||i===12){ if(i===3){
   arc(ctx,0,8,15,Math.PI,0,w,c); line(ctx,-15,8,15,8,w,c); poly(ctx,[[-15,-2],[-8,4],[-3,-3],[3,5],[8,-3],[15,-1]],1.8,c);
   disc(ctx,-4,-11,3.4,c); disc(ctx,4,-11,3.4,c); poly(ctx,[[0,-12],[10,-17],[6,-8]],1.8,c,true); line(ctx,-18,14,18,14,2,c);
  }else{ poly(ctx,[[-14,14],[12,-10],[16,14]],w,c,true); poly(ctx,[[-6,2],[2,-6],[6,2]],1.8,c);
   disc(ctx,12,-13,4,c); line(ctx,12,-17,16,-21,2,c); line(ctx,-18,16,18,16,2,c); } }else if(i===4||i===9){
  poly(ctx,[[-13,-4],[13,-4],[13,15],[-13,15]],w,c,true); line(ctx,-16,-10,16,-10,w,c); line(ctx,-16,-4,16,-4,w,c);
  if(i===4){ line(ctx,0,-10,0,15,2,c); arc(ctx,-7,-14,6,Math.PI*0.9,Math.PI*2.1,2,c);
   arc(ctx,7,-14,6,Math.PI*0.9,Math.PI*2.1,2,c); }else{ line(ctx,-6,-10,-6,15,2,c);
   poly(ctx,[[6,2],[16,6],[13,13],[6,10]],1.8,c,true); disc(ctx,9,6,1.8,c); } }else if(i===5){
  ring(ctx,0,3,14,w,c); line(ctx,-5,-13,5,-13,3,c); arc(ctx,0,-16,4,Math.PI,0,2,c); arc(ctx,-4,0,8,Math.PI*0.7,Math.PI*1.5,2,c);
  disc(ctx,6,9,2.2,c); }else if(i===6){ ring(ctx,0,9,11,w,c); ring(ctx,0,-8,8,w,c);
  line(ctx,-9,-15,9,-15,3,c); poly(ctx,[[-6,-15],[-6,-23],[6,-23],[6,-15]],w,c,true);
  poly(ctx,[[0,-8],[13,-5],[0,-3]],2,c,true); disc(ctx,-3,-11,1.7,c); disc(ctx,0,6,1.8,c); disc(ctx,0,12,1.8,c);
 }else if(i===8){ poly(ctx,[[-13,2],[0,-18],[13,2]],w,c,true); poly(ctx,[[-16,12],[0,-6],[16,12]],w,c,true);
  line(ctx,0,12,0,18,3,c); disc(ctx,0,-21,3,c); disc(ctx,-6,4,2,c); disc(ctx,7,8,2,c); }else if(i===10){
  for(k=0;k<6;k++){ a=k*Math.PI/3; line(ctx,0,0,Math.cos(a)*16,Math.sin(a)*16,w,c); line(ctx,Math.cos(a)*10,Math.sin(a)*10,
        Math.cos(a+0.6)*15,Math.sin(a+0.6)*15,1.7,c); line(ctx,Math.cos(a)*10,Math.sin(a)*10,
        Math.cos(a-0.6)*15,Math.sin(a-0.6)*15,1.7,c); } ring(ctx,0,0,3.4,2,c); }else if(i===11){
  poly(ctx,[[-16,-2],[8,-2],[14,-12],[18,-12],[14,4],[-12,4]],w,c,true); line(ctx,-18,13,16,13,w,c);
  arc(ctx,16,8,6,Math.PI*1.5,Math.PI*0.4,w,c); line(ctx,-10,4,-10,13,2,c); line(ctx,8,4,8,13,2,c);
  poly(ctx,[[-8,-2],[-8,-14],[2,-14],[2,-2]],2,c,true); }else if(i===13){ ring(ctx,0,0,15,5,c); ring(ctx,0,0,9,1.8,c);
  for(k=0;k<8;k++){ a=k*Math.PI/4; disc(ctx,Math.cos(a)*15,Math.sin(a)*15,2.6,c); } poly(ctx,[[0,15],[-9,20],[-2,24]],2,c,true);
  poly(ctx,[[0,15],[9,20],[2,24]],2,c,true); }else if(i===14){
  poly(ctx,[[-8,-16],[8,-16],[8,4],[16,10],[14,18],[2,18],[-8,10]],w,c,true);
  line(ctx,-10,-16,10,-16,4,c); line(ctx,-8,-8,8,-8,1.8,c); disc(ctx,2,2,2.4,c); disc(ctx,8,13,2,c); }else if(i===15){
  poly(ctx,[[-18,-6],[-6,0],[-18,6]],w,c,true); poly(ctx,[[18,-6],[6,0],[18,6]],w,c,true);
  poly(ctx,[[-7,-7],[7,-7],[7,7],[-7,7]],w,c,true); poly(ctx,[[-14,-12],[-10,-18],[-6,-12]],1.8,c);
  poly(ctx,[[6,-12],[10,-18],[14,-12]],1.8,c); }else if(i===16){ var pts=[]; for(k=0;k<10;k++){ a=-Math.PI/2+k*Math.PI/5;
   var r=k%2?8:18; pts.push([Math.cos(a)*r,Math.sin(a)*r]); } poly(ctx,pts,w,c,true); disc(ctx,0,0,3,c); }else if(i===17){
  line(ctx,-16,16,-16,-4,w,c); line(ctx,16,16,16,-4,w,c); for(k=0;k<4;k++) arc(ctx,-12+k*8,-6,4,0,Math.PI,2.2,c);
  poly(ctx,[[-20,-6],[0,-18],[20,-6]],w,c); line(ctx,-18,10,18,10,w,c); line(ctx,-18,16,18,16,2,c);
  disc(ctx,-8,4,3,c); disc(ctx,2,4,3,c); disc(ctx,11,4,2.6,c); }else if(i===18){
  poly(ctx,[[-17,16],[-17,6],[-6,6],[-6,-3],[5,-3],[5,-12],[17,-12]],w,c);
  disc(ctx,-11,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,11,-17,2.6,c); line(ctx,-17,16,17,16,1.8,c); }else{
  poly(ctx,[[-12,-17],[13,-17],[13,17],[-12,17]],w,c,true); line(ctx,-7,-17,-7,17,2,c);
  line(ctx,-2,-9,8,-9,1.8,c); line(ctx,-2,-2,8,-2,1.8,c); poly(ctx,[[-2,8],[2,12],[9,3]],2.4,c); } ctx.restore(); }
function xmTree(ctx,cx,base,s,c,dim){ ctx.save(); ctx.translate(cx,base); ctx.scale(s,s); var t,k;
 poly(ctx,[[-9,0],[9,0],[6,-18],[-6,-18]],2.4,dim,true); for(t=0;t<5;t++){ var y=-16-t*34,hw=118-t*21,pts=[];
  for(k=0;k<=10;k++){ var px=-hw+k*hw/5; var py=y-Math.abs(k-5)*5+(k%2?7:0); pts.push([px,py]); } pts.push([0,y-42]);
  fillPoly(ctx,pts,C_FILL); poly(ctx,pts.slice(0,11),2,t%2?dim:c);
  arc(ctx,0,y-24,hw*0.72,Math.PI*0.18,Math.PI*0.82,1.5,C_FAINT); } line(ctx,0,-196,0,-210,2.4,c);
 var sp=[]; for(k=0;k<10;k++){ var a=-Math.PI/2+k*Math.PI/5; var r=k%2?6:14; sp.push([Math.cos(a)*r,-218+Math.sin(a)*r]); }
 poly(ctx,sp,2.2,c,true); ctx.restore(); } function xmWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); } export function draw(page,kind,list){
 var ctx=canvas(page,'cv'); if(!ctx)return; ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); xmTree(ctx,226,222,0.92,C_MD,C_DIM); for(i=0;i<20;i++){ var hot=i===sel;
   if(hot){ ring(ctx,XM_POS[i][0],XM_POS[i][1],25,2.6,C_HI); ring(ctx,XM_POS[i][0],XM_POS[i][1],30,1.3,C_FAINT); }
   xmGlyph(ctx,i,XM_POS[i][0],XM_POS[i][1],hot?1.05:0.72,hot?C_HI:C_MD); }
  if(big)text(ctx,big,10,22,'bold 14px sans-serif',C_MD); var nm=XM_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,200,nw+20,24); textC(ctx,nm,226,217,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  xmTree(ctx,112,224,0.9,C_DIM,C_FAINT); ring(ctx,132,112,72,2.4,C_HI); ring(ctx,132,112,80,1.3,C_FAINT);
  xmGlyph(ctx,i,132,112,3.1,C_HI); textC(ctx,XM_NAMES[i],132,214,'bold 13px sans-serif',C_HI);
  var bl=xmWrap(big||XM_NAMES[i],16),dl=xmWrap(detail,19); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],336,66+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],336,74+bl.length*25+d*19,'13px sans-serif',C_MD); beam(ctx,206,112,258,112); }
 labels(ctx,page,list); errStamp(ctx,page); }
