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

var HT_NAMES=['南锣鼓巷','烟袋斜街','五道营胡同','国子监街','琉璃厂','东交民巷'];
var HT_POS=[[64,170],[144,108],[226,90],[312,108],[392,170],[226,196]];
function htRoof(ctx,x,y,w,c){ poly(ctx,[[x-w,y],[x-w+6,y-6],[x-w*0.45,y-11],[x+w*0.45,y-11],[x+w-6,y-6],[x+w,y],[x+w-7,y+4],[x-w+7,y+4]],2.3,c,true);
 line(ctx,x-w*0.45,y-11,x+w*0.45,y-11,2.6,c); disc(ctx,x-w,y-2,2,c); disc(ctx,x+w,y-2,2,c);
 for(var k=-3;k<=3;k++)line(ctx,x+k*w/4,y-8+Math.abs(k),x+k*w/4,y+2,1.3,c); }
function htPaifang(ctx,x,base,w,h,c){ line(ctx,x-w,base,x-w,base-h,3.4,c); line(ctx,x+w,base,x+w,base-h,3.4,c);
 line(ctx,x-w*0.45,base,x-w*0.45,base-h*0.72,2.6,c); line(ctx,x+w*0.45,base,x+w*0.45,base-h*0.72,2.6,c);
 line(ctx,x-w-7,base-h*0.72,x+w+7,base-h*0.72,3,c); line(ctx,x-w-4,base-h*0.5,x+w+4,base-h*0.5,2.2,c);
 htRoof(ctx,x,base-h,w+11,c); htRoof(ctx,x-w*0.72,base-h*0.8,w*0.42,c); htRoof(ctx,x+w*0.72,base-h*0.8,w*0.42,c);
 poly(ctx,[[x-11,base-h*0.7],[x+11,base-h*0.7],[x+11,base-h*0.52],[x-11,base-h*0.52]],1.9,c,true);
 poly(ctx,[[x-w-5,base],[x-w+5,base],[x-w+3,base-7],[x-w-3,base-7]],2,c,true);
 poly(ctx,[[x+w-5,base],[x+w+5,base],[x+w+3,base-7],[x+w-3,base-7]],2,c,true); }
function htLantern(ctx,x,y,c){ line(ctx,x,y-9,x,y-5,1.8,c);
 ctx.save(); ctx.translate(x,y); ctx.scale(1,0.78); ring(ctx,0,0,6,2,c); ctx.restore();
 line(ctx,x-6,y,x+6,y,1.5,c); line(ctx,x,y+5,x,y+11,1.8,c); disc(ctx,x,y+13,1.8,c); }
function htTree(ctx,x,y,s,c){ line(ctx,x,y,x+2*s,y-16*s,3,c);
 line(ctx,x+1*s,y-10*s,x-9*s,y-18*s,2.2,c); line(ctx,x+2*s,y-14*s,x+11*s,y-20*s,2.2,c);
 arc(ctx,x-10*s,y-19*s,10*s,Math.PI,0,2.1,c); arc(ctx,x+11*s,y-21*s,10*s,Math.PI,0,2.1,c);
 arc(ctx,x,y-26*s,11*s,Math.PI,0,2.1,c);
 for(var k=0;k<6;k++)disc(ctx,x-15*s+((k*7)%31)*s,y-30*s+((k*5)%12)*s,1.8,c); }
function htScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  htPaifang(ctx,0,-16,24,46,c); textC(ctx,'南锣',0,-45,'bold 9px sans-serif',c);
  poly(ctx,[[-38,10],[-38,-20],[-24,-26],[-18,10]],w,c,true);
  poly(ctx,[[38,10],[38,-20],[24,-26],[18,10]],w,c,true);
  htRoof(ctx,-29,-22,13,c); htRoof(ctx,29,-22,13,c);
  for(k=0;k<3;k++){ line(ctx,-37,-10+k*8,-21,-13+k*8,1.5,c); line(ctx,37,-10+k*8,21,-13+k*8,1.5,c); }
  poly(ctx,[[-18,10],[-9,-14],[9,-14],[18,10]],2,c);
  for(k=0;k<4;k++)line(ctx,-15+k*2,4-k*6,15-k*2,4-k*6,1.5,c);
  htLantern(ctx,-27,-34,c); htLantern(ctx,27,-34,c); htTree(ctx,34,-14,0.62,c);
 }else if(i===1){
  poly(ctx,[[-38,2],[-20,-34],[6,-44],[38,-56],[38,-42],[8,-30],[-14,-20],[-28,6]],w,c,true);
  poly(ctx,[[-28,-18],[-8,-28],[18,-38],[34,-44]],1.8,c);
  for(k=0;k<5;k++)line(ctx,-24+k*13,-24-k*4,-18+k*13,-14-k*4,1.6,c);
  htRoof(ctx,-24,-34,14,c); htRoof(ctx,2,-44,15,c); htRoof(ctx,27,-52,13,c);
  htLantern(ctx,-12,-30,c); htLantern(ctx,16,-40,c);
  poly(ctx,[[-36,10],[-36,-2],[36,-2],[36,10]],2,c);
  arc(ctx,0,10,24,Math.PI,0,2.6,c); arc(ctx,0,10,17,Math.PI,0,1.9,c);
  line(ctx,-34,-4,34,-4,2.4,c);
  for(k=0;k<7;k++)line(ctx,-30+k*10,-4,-30+k*10,-11,1.8,c);
  line(ctx,-34,-11,34,-11,2,c); disc(ctx,-34,-13,2.4,c); disc(ctx,34,-13,2.4,c);
  wave(ctx,13,-36,36,c,1.8,3); htTree(ctx,-35,-8,0.6,c);
 }else if(i===2){
  poly(ctx,[[-16,-34],[-16,-52],[16,-52],[16,-34]],w,c,true);
  htRoof(ctx,0,-52,24,c); htRoof(ctx,0,-62,17,c);
  poly(ctx,[[-7,-34],[-7,-46],[7,-46],[7,-34]],1.9,c,true); disc(ctx,0,-57,2.4,c);
  poly(ctx,[[-38,8],[-38,-24],[-12,-24],[-12,8]],w,c,true);
  poly(ctx,[[38,8],[38,-24],[12,-24],[12,8]],w,c,true);
  htRoof(ctx,-25,-24,16,c); htRoof(ctx,25,-24,16,c);
  poly(ctx,[[-38,-14],[-12,-14],[-16,-6],[-34,-6]],2.1,c,true);
  poly(ctx,[[12,-14],[38,-14],[34,-6],[16,-6]],2.1,c,true);
  for(k=0;k<4;k++){ line(ctx,-34+k*6,-14,-32+k*6,-6,1.4,c); line(ctx,16+k*6,-14,18+k*6,-6,1.4,c); }
  poly(ctx,[[-32,8],[-32,-4],[-20,-4],[-20,8]],1.8,c,true);
  poly(ctx,[[20,8],[20,-4],[32,-4],[32,8]],1.8,c,true);
  arc(ctx,0,-16,26,Math.PI*1.08,Math.PI*1.92,1.8,c);
  for(k=0;k<5;k++)disc(ctx,-22+k*11,-24+Math.abs(k-2)*3,2,c);
  arc(ctx,-6,0,9,Math.PI,0,2.1,c); line(ctx,-6,-9,-6,8,2,c);
  poly(ctx,[[-15,8],[-15,2],[3,2],[3,8]],1.8,c,true);
  ring(ctx,14,-2,5,1.9,c); line(ctx,14,3,14,8,2,c); line(ctx,8,8,20,8,2,c);
  disc(ctx,26,-34,4.5,c); textC(ctx,'咖',26,-30,'bold 8px sans-serif','#000000');
 }else if(i===3){
  poly(ctx,[[-28,-26],[-28,-46],[28,-46],[28,-26]],w,c,true);
  htRoof(ctx,0,-46,34,c); htRoof(ctx,0,-58,24,c);
  poly(ctx,[[-12,-40],[-12,-30],[12,-30],[12,-40]],1.9,c,true);
  textC(ctx,'国子监',0,-32,'bold 9px sans-serif',c);
  for(k=0;k<4;k++)line(ctx,-24+k*16,-26,-24+k*16,-38,1.7,c);
  htPaifang(ctx,0,8,27,34,c); textC(ctx,'太学',0,-15,'bold 9px sans-serif',c);
  poly(ctx,[[-38,10],[-38,-2],[-31,-2],[-31,10]],2,c,true);
  poly(ctx,[[31,10],[31,-2],[38,-2],[38,10]],2,c,true);
  disc(ctx,-34,-6,3.4,c); disc(ctx,34,-6,3.4,c);
  htTree(ctx,-35,-16,0.55,c); htTree(ctx,35,-16,0.55,c);
 }else if(i===4){
  poly(ctx,[[-32,10],[-32,-38],[32,-38],[32,10]],w,c,true);
  htRoof(ctx,0,-38,38,c); htRoof(ctx,0,-50,26,c);
  line(ctx,-32,-22,32,-22,2.2,c);
  for(k=0;k<4;k++)poly(ctx,[[-28+k*15,-34],[-17+k*15,-34],[-17+k*15,-25],[-28+k*15,-25]],1.6,c,true);
  poly(ctx,[[-30,10],[-30,-18],[-6,-18],[-6,10]],2,c,true);
  for(k=0;k<3;k++)line(ctx,-24+k*7,-18,-24+k*7,10,1.5,c);
  line(ctx,-30,-6,-6,-6,1.6,c);
  poly(ctx,[[2,10],[2,-18],[30,-18],[30,10]],2,c,true);
  poly(ctx,[[8,-14],[24,-14],[24,2],[8,2]],1.7,c,true);
  poly(ctx,[[13,0],[19,0],[21,-6],[18,-11],[14,-11],[11,-6]],1.9,c,true);
  line(ctx,14,-11,14,-14,1.8,c); line(ctx,18,-11,18,-14,1.8,c);
  poly(ctx,[[-38,-34],[-27,-34],[-27,4],[-38,4]],2.2,c,true);
  textC(ctx,'荣',-32,-24,'bold 10px sans-serif',c);
  textC(ctx,'宝',-32,-11,'bold 10px sans-serif',c);
  textC(ctx,'斋',-32,2,'bold 10px sans-serif',c);
  poly(ctx,[[30,-16],[38,-16],[38,8],[30,8]],1.9,c,true);
  line(ctx,34,-12,34,4,1.5,c); arc(ctx,34,-6,3,Math.PI*1.2,Math.PI*1.8,1.5,c);
  disc(ctx,-18,-44,2.4,c); htLantern(ctx,34,-30,c);
 }else{
  poly(ctx,[[-36,4],[-36,-34],[14,-34],[14,4]],w,c,true);
  poly(ctx,[[-40,-34],[18,-34],[-11,-50]],2.5,c,true);
  disc(ctx,-11,-40,3.2,c); line(ctx,-36,-27,14,-27,2,c);
  for(k=0;k<4;k++){ var cx=-29+k*12;
   poly(ctx,[[cx-4,4],[cx-4,-16],[cx,-21],[cx+4,-16],[cx+4,4]],1.9,c,true);
   line(ctx,cx-4,-8,cx+4,-8,1.5,c); }
  poly(ctx,[[20,4],[20,-38],[34,-38],[34,4]],w,c,true);
  poly(ctx,[[17,-38],[27,-62],[37,-38]],2.5,c,true);
  line(ctx,27,-62,27,-70,2.2,c); line(ctx,22,-66,32,-66,2,c);
  poly(ctx,[[23,-12],[23,-28],[27,-33],[31,-28],[31,-12]],1.9,c,true);
  disc(ctx,27,-42,3,c);
  line(ctx,-38,10,38,10,2.4,c);
  for(k=0;k<9;k++){ line(ctx,-36+k*9,10,-36+k*9,-1,1.8,c); disc(ctx,-36+k*9,-3,1.7,c); }
  line(ctx,-38,3,38,3,1.7,c);
  htTree(ctx,-38,-2,0.62,c);
  line(ctx,16,10,16,-14,2.2,c); ring(ctx,16,-18,4.5,2,c); disc(ctx,16,-18,1.8,c); }
 ctx.restore(); }
function htTown(ctx){ var k,j;
 for(j=0;j<3;j++){ var ry=54+j*30,off=(j%2)*36;
  for(k=0;k<6;k++){ var rx=-8+off+k*82;
   fillPoly(ctx,[[rx,ry],[rx+14,ry-13],[rx+56,ry-13],[rx+70,ry]],C_FILL);
   poly(ctx,[[rx,ry],[rx+14,ry-13],[rx+56,ry-13],[rx+70,ry]],1.6,C_FAINT);
   line(ctx,rx+14,ry-13,rx+56,ry-13,2,C_DIM);
   for(var t=0;t<5;t++)line(ctx,rx+16+t*10,ry-11,rx+12+t*11,ry-1,1.1,C_FAINT); } }
 poly(ctx,[[18,118],[18,66],[58,66],[58,118]],2,C_DIM,true);
 htRoof(ctx,38,66,28,C_DIM); htRoof(ctx,38,50,20,C_DIM);
 poly(ctx,[[29,118],[29,92],[38,84],[47,92],[47,118]],1.9,C_DIM,true);
 for(k=0;k<3;k++)poly(ctx,[[24+k*11,76],[31+k*11,76],[31+k*11,84],[24+k*11,84]],1.4,C_FAINT,true);
 textC(ctx,'鼓楼',38,60,'bold 10px sans-serif',C_MD);
 poly(ctx,[[404,118],[404,72],[424,72],[424,118]],2,C_DIM,true);
 poly(ctx,[[400,72],[414,38],[428,72]],2.2,C_DIM,true);
 line(ctx,414,38,414,28,2,C_MD); line(ctx,408,33,420,33,1.8,C_MD);
 poly(ctx,[[409,104],[409,86],[414,80],[419,86],[419,104]],1.7,C_DIM,true);
 arc(ctx,80,34,62,Math.PI*0.15,Math.PI*0.75,1.6,C_FAINT);
 arc(ctx,372,34,62,Math.PI*0.25,Math.PI*0.85,1.6,C_FAINT);
 for(k=0;k<5;k++){ disc(ctx,34+k*24,52-Math.sin(k/4*Math.PI)*13,2.6,C_DIM);
  disc(ctx,326+k*24,52-Math.sin(k/4*Math.PI)*13,2.6,C_DIM); }
 poly(ctx,[[188,222],[214,124],[238,124],[264,222]],2,C_DIM);
 for(k=0;k<6;k++){ var ly=136+k*15,lw2=13+k*3.4;
  line(ctx,226-lw2,ly,226+lw2,ly,1.4,C_FAINT); }
 line(ctx,226,124,226,222,1.3,C_FAINT);
 poly(ctx,[[0,222],[0,176],[96,190],[150,222]],1.9,C_DIM,true);
 poly(ctx,[[452,222],[452,176],[356,190],[302,222]],1.9,C_DIM,true);
 for(k=0;k<6;k++){ line(ctx,6+k*24,184+k*5,26+k*24,188+k*5,1.5,C_FAINT);
  line(ctx,446-k*24,184+k*5,426-k*24,188+k*5,1.5,C_FAINT); }
 htTree(ctx,104,206,0.95,C_DIM); htTree(ctx,350,206,0.9,C_DIM); htTree(ctx,168,150,0.66,C_DIM);
 htTree(ctx,288,150,0.62,C_DIM);
 poly(ctx,[[118,222],[118,196],[142,196],[142,222]],1.9,C_DIM,true);
 htRoof(ctx,130,196,17,C_DIM); disc(ctx,130,208,2.6,C_MD);
 poly(ctx,[[310,222],[310,196],[334,196],[334,222]],1.9,C_DIM,true);
 htRoof(ctx,322,196,17,C_DIM); disc(ctx,322,208,2.6,C_MD);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function htWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='photo'||kind==='guide'){
  htTown(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  htScene(ctx,sel,112,174,1.45,C_HI); htTree(ctx,38,202,0.85,C_DIM); htLantern(ctx,184,66,C_DIM);
  ctx.fillStyle='#000000'; ctx.fillRect(62,192,100,24);
  textC(ctx,HT_NAMES[sel],112,209,'bold 15px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,406,208,13,C_MD);
  ring(ctx,382,176,10,2.2,C_MD); poly(ctx,[[389,184],[402,198],[396,204],[383,190]],2,C_MD,true);
  disc(ctx,382,176,3.4,C_MD);
  var bl=htWrap(big,9),dl=htWrap(detail,11);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; htTown(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=HT_POS[i][0],py=HT_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   htScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-36,py+11,72,18);
   textC(ctx,HT_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
   if(kind==='record')disc(ctx,px+36,py-46,4,i<n?C_HI:C_FAINT); }
  person(ctx,226,226,10,C_MD); if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-12,2,bw+24,27);
   poly(ctx,[[226-bw/2-12,2],[226+bw/2+12,2],[226+bw/2+12,29],[226-bw/2-12,29]],2,C_MD,true);
   disc(ctx,226-bw/2-5,8,2,C_MD); disc(ctx,226+bw/2+5,8,2,C_MD);
   textC(ctx,big,226,22,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail){ var dw=textW(detail,12);
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2-8,32,dw+16,20);
   textC(ctx,detail,226,47,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
