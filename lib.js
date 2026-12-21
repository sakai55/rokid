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

var GK_NAMES=['運動会','遠足','授業参観','給食費','健康診断','懇談会']; var GK_X=[48,119,190,261,332,404];
function gkScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  line(ctx,-30,0,-30,-52,w,c); line(ctx,30,0,30,-52,w,c); disc(ctx,-30,-55,3,c); disc(ctx,30,-55,3,c);
  arc(ctx,0,-70,34,Math.PI*0.18,Math.PI*0.82,1.9,c);
  for(k=0;k<5;k++){ var fx=-26+k*13,fy=-44+Math.sin(k/4*Math.PI)*7;
   poly(ctx,[[fx,fy],[fx+10,fy+1],[fx+5,fy+11]],1.8,c,true); }
  line(ctx,-30,-34,30,-34,3,c); poly(ctx,[[-30,-34],[-16,-28],[-30,-22]],2,c,true);
  poly(ctx,[[30,-34],[16,-28],[30,-22]],2,c,true); person(ctx,0,0,0.78,c);
  line(ctx,-34,0,34,0,2,c); for(k=0;k<4;k++) line(ctx,-26+k*16,4,-20+k*16,4,2,c);
 }else if(i===1){ poly(ctx,[[-16,0],[-18,-36],[-8,-46],[10,-46],[18,-36],[16,0]],w,c,true);
  arc(ctx,0,-46,10,Math.PI,0,w,c); poly(ctx,[[-11,-26],[11,-26],[9,-8],[-9,-8]],2,c,true);
  line(ctx,-16,-36,16,-36,1.8,c); disc(ctx,0,-17,4,c); line(ctx,-4,-46,-4,-36,1.8,c); line(ctx,6,-46,6,-36,1.8,c);
  poly(ctx,[[18,-30],[30,-24],[26,-8],[17,-12]],2,c,true); line(ctx,22,-24,22,-14,1.7,c);
  arc(ctx,-24,-40,9,Math.PI,0,2,c); line(ctx,-33,-40, -15,-40,2.4,c); disc(ctx,-24,-34,2.6,c);
  line(ctx,-30,0,30,0,2,c); }else if(i===2){
  poly(ctx,[[-30,-66],[30,-66],[30,-40],[-30,-40]],w,c,true); line(ctx,-24,-58,8,-58,1.8,c);
  line(ctx,-24,-50,16,-50,1.8,c); ring(ctx,19,-58,4.4,1.8,c); line(ctx,-30,-40,30,-40,2.6,c);
  for(k=0;k<3;k++){ var cx=-22+k*22; line(ctx,cx-8,-14,cx+8,-14,2.4,c); line(ctx,cx-8,-14,cx-8,-26,2,c);
   line(ctx,cx+8,-14,cx+8,-26,2,c); line(ctx,cx-8,-22,cx+8,-22,1.7,c);
   line(ctx,cx-6,-14,cx-6,0,2,c); line(ctx,cx+6,-14,cx+6,0,2,c); disc(ctx,cx,-31,3.4,c); }
  line(ctx,-32,0,32,0,2,c); }else if(i===3){
  poly(ctx,[[-32,-16],[32,-16],[26,-4],[-26,-4]],w,c,true); line(ctx,-26,-4,-20,0,2,c); line(ctx,26,-4,20,0,2,c);
  arc(ctx,-14,-16,11,Math.PI,0,w,c); line(ctx,-25,-16,-3,-16,2,c); disc(ctx,-14,-24,2.6,c);
  poly(ctx,[[4,-34],[14,-34],[14,-16],[4,-16]],w,c,true); line(ctx,4,-28,14,-28,1.8,c); line(ctx,7,-38,11,-38,3,c);
  ring(ctx,24,-26,8,2.2,c); textC(ctx,'円',24,-21,'bold 11px sans-serif',c);
  line(ctx,-28,-44,-8,-44,2,c); line(ctx,-24,-50,-12,-50,2,c); steam(ctx,-14,-30,12,c,1.8);
  line(ctx,-32,0,32,0,2,c); }else if(i===4){
  line(ctx,8,0,8,-68,w,c); line(ctx,-4,-68,20,-68,2.6,c);
  for(k=0;k<6;k++) line(ctx,8,-62+k*10,15-(k%2)*4,-62+k*10,1.8,c);
  poly(ctx,[[-22,-58],[8,-58],[8,-50],[-22,-50]],2.2,c,true); line(ctx,-22,-54,-14,-54,2,c);
  person(ctx,-14,0,0.95,c); poly(ctx,[[-30,0],[24,0],[24,-5],[-30,-5]],2,c,true);
  ring(ctx,24,-42,7,2,c); line(ctx,24,-47,24,-37,2,c); line(ctx,19,-42,29,-42,2,c);
  line(ctx,-32,0,32,0,2,c); }else{
  poly(ctx,[[-24,-22],[24,-22],[24,-14],[-24,-14]],w,c,true); line(ctx,-19,-14,-19,0,2.2,c); line(ctx,19,-14,19,0,2.2,c);
  poly(ctx,[[-10,-30],[8,-30],[8,-22],[-10,-22]],2,c,true); line(ctx,-6,-26,4,-26,1.6,c);
  for(k=0;k<2;k++){ var sx=k?30:-30; line(ctx,sx-7,-8,sx+7,-8,2.4,c);
   line(ctx,sx+(k?7:-7),-8,sx+(k?7:-7),-24,2.2,c); line(ctx,sx-5,-8,sx-5,0,2,c); line(ctx,sx+5,-8,sx+5,0,2,c);
   disc(ctx,sx,-32,4.4,c); line(ctx,sx,-28,sx,-14,2.2,c); }
  arc(ctx,0,-52,13,Math.PI*0.95,Math.PI*2.05,2,c); line(ctx,-13,-48,13,-48,2,c);
  poly(ctx,[[-4,-48],[0,-40],[5,-48]],2,c,true); disc(ctx,-6,-54,1.8,c); disc(ctx,0,-54,1.8,c); disc(ctx,6,-54,1.8,c);
  line(ctx,-36,0,36,0,2,c); } ctx.restore(); }
function gkSchool(ctx){ poly(ctx,[[146,150],[146,76],[306,76],[306,150]],2.2,C_DIM);
 poly(ctx,[[134,78],[226,44],[318,78]],2.8,C_MD); line(ctx,146,76,306,76,2,C_DIM);
 poly(ctx,[[208,66],[208,30],[244,30],[244,66]],2.4,C_MD); poly(ctx,[[200,32],[226,14],[252,32]],2.6,C_MD);
 ring(ctx,226,48,11,2.2,C_HI); line(ctx,226,48,226,40,2,C_HI); line(ctx,226,48,232,51,2,C_HI); disc(ctx,226,48,2,C_HI);
 var k,r; for(r=0;r<2;r++) for(k=0;k<4;k++){ var wx=160+k*36,wy=88+r*30;
  if(r===1&&k>0&&k<3)continue; poly(ctx,[[wx,wy],[wx+24,wy],[wx+24,wy+18],[wx,wy+18]],1.8,C_DIM,true);
  line(ctx,wx+12,wy,wx+12,wy+18,1.3,C_FAINT); }
 poly(ctx,[[210,150],[210,118],[242,118],[242,150]],2.2,C_MD); line(ctx,226,118,226,150,1.8,C_DIM);
 disc(ctx,220,134,2.4,C_HI); disc(ctx,232,134,2.4,C_HI); line(ctx,196,150,256,150,2.6,C_MD);
 for(k=0;k<2;k++){ var tx=k?392:60; line(ctx,tx,150,tx,104,3.4,C_DIM);
  ring(ctx,tx,88,24,2,C_DIM); ring(ctx,tx-16,100,15,1.8,C_DIM); ring(ctx,tx+16,100,15,1.8,C_DIM); disc(ctx,tx,84,3,C_MD); }
 line(ctx,8,196,444,196,3.2,C_MD); arc(ctx,226,238,190,Math.PI*1.12,Math.PI*1.88,1.8,C_FAINT);
 arc(ctx,226,238,150,Math.PI*1.14,Math.PI*1.86,1.5,C_FAINT);
 for(k=0;k<9;k++) line(ctx,36+k*48,196,26+k*48,208,1.3,C_FAINT); }
function gkWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='check'){
  gkSchool(ctx); ctx.fillStyle='#000000'; ctx.fillRect(0,96,444,104); line(ctx,8,204,444,204,3,C_MD);
  ring(ctx,112,128,68,2.4,C_HI); ring(ctx,112,128,76,1.3,C_FAINT); gkScene(ctx,sel,112,186,1.3,C_HI);
  textC(ctx,GK_NAMES[sel],112,216,'bold 15px sans-serif',C_HI); beam(ctx,190,106,296,106);
  person(ctx,388,196,1.2,C_MD); poly(ctx,[[362,150],[390,150],[390,182],[362,182]],2,C_DIM,true);
  line(ctx,368,160,384,160,1.7,C_DIM); poly(ctx,[[368,172],[373,177],[384,164]],2.2,C_HI);
  var bl=gkWrap(big,9),dl=gkWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],306,54+i*24,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++) textC(ctx,dl[i],306,58+bl.length*24+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; gkSchool(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; if(hot&&kind!=='record'){
    ring(ctx,GK_X[i],150,42,2.4,C_HI); ring(ctx,GK_X[i],150,48,1.3,C_FAINT); beam(ctx,226,26,GK_X[i],106); }
   ctx.fillStyle='#000000'; ctx.fillRect(GK_X[i]-34,118,68,76); gkScene(ctx,i,GK_X[i],194,0.94,c);
   textC(ctx,GK_NAMES[i],GK_X[i],218,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,GK_X[i],204,4,i<n?C_HI:C_FAINT); } if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,28); textC(ctx,big,226,25,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail) textC(ctx,detail,226,44,'12px sans-serif',C_MD); } labels(ctx,page,list); errStamp(ctx,page); }
