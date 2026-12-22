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

var CD_NAMES=['宽窄巷子','鹤鸣茶社','杜甫草堂','武侯祠','锦里牌坊','春熙路'];
var CD_FULL=['宽窄巷子东广场','人民公园鹤鸣茶社','杜甫草堂正门','武侯祠大门','锦里古街牌坊','春熙路天桥'];
var CD_POS=[[64,168],[142,108],[226,90],[314,108],[392,168],[226,196]];
function cdRoof(ctx,x,y,w,c){ poly(ctx,[[x-w,y],[x-w+6,y-6],[x-w*0.45,y-11],[x+w*0.45,y-11],[x+w-6,y-6],[x+w,y],[x+w-7,y+4],[x-w+7,y+4]],2.3,c,true);
 line(ctx,x-w*0.45,y-11,x+w*0.45,y-11,2.6,c); disc(ctx,x-w,y-2,2,c); disc(ctx,x+w,y-2,2,c);
 for(var k=-3;k<=3;k++)line(ctx,x+k*w/4,y-8+Math.abs(k),x+k*w/4,y+2,1.3,c); }
function cdPaifang(ctx,x,base,w,h,c){ line(ctx,x-w,base,x-w,base-h,3.4,c); line(ctx,x+w,base,x+w,base-h,3.4,c);
 line(ctx,x-w*0.45,base,x-w*0.45,base-h*0.72,2.6,c); line(ctx,x+w*0.45,base,x+w*0.45,base-h*0.72,2.6,c);
 line(ctx,x-w-7,base-h*0.72,x+w+7,base-h*0.72,3,c); line(ctx,x-w-4,base-h*0.5,x+w+4,base-h*0.5,2.2,c);
 cdRoof(ctx,x,base-h,w+11,c); cdRoof(ctx,x-w*0.72,base-h*0.8,w*0.42,c); cdRoof(ctx,x+w*0.72,base-h*0.8,w*0.42,c);
 poly(ctx,[[x-11,base-h*0.7],[x+11,base-h*0.7],[x+11,base-h*0.52],[x-11,base-h*0.52]],1.9,c,true);
 poly(ctx,[[x-w-5,base],[x-w+5,base],[x-w+3,base-7],[x-w-3,base-7]],2,c,true);
 poly(ctx,[[x+w-5,base],[x+w+5,base],[x+w+3,base-7],[x+w-3,base-7]],2,c,true); }
function cdLantern(ctx,x,y,c){ line(ctx,x,y-9,x,y-5,1.8,c);
 ctx.save(); ctx.translate(x,y); ctx.scale(1,0.78); ring(ctx,0,0,6,2,c); ctx.restore();
 line(ctx,x-6,y,x+6,y,1.5,c); line(ctx,x,y+5,x,y+11,1.8,c); disc(ctx,x,y+13,1.8,c); }
function cdGinkgo(ctx,x,y,s,c){ line(ctx,x,y,x+2*s,y-18*s,3.2,c);
 line(ctx,x+1*s,y-11*s,x-11*s,y-20*s,2.2,c); line(ctx,x+2*s,y-15*s,x+13*s,y-22*s,2.2,c);
 line(ctx,x+2*s,y-18*s,x+3*s,y-28*s,2,c);
 var fx=[-13,0,14,-6,8],fy=[-24,-32,-26,-30,-34],k;
 for(k=0;k<5;k++){ arc(ctx,x+fx[k]*s,y+fy[k]*s,8*s,Math.PI*1.05,Math.PI*1.95,2.1,c);
  line(ctx,x+fx[k]*s,y+fy[k]*s,x+fx[k]*s,y+(fy[k]+8)*s,1.6,c); }
 for(k=0;k<7;k++)disc(ctx,x-16*s+((k*9)%34)*s,y-38*s+((k*5)%14)*s,1.8,c); }
function cdBamboo(ctx,x,y,s,c){ for(var k=0;k<4;k++){ var bx=x+(k-1.5)*7*s,bh=(34+(k%2)*10)*s;
  line(ctx,bx,y,bx+2*s,y-bh,2.6,c);
  for(var j=1;j<4;j++)line(ctx,bx-2.4*s,y-bh*j/4,bx+4.4*s,y-bh*j/4,1.5,c);
  poly(ctx,[[bx+2*s,y-bh],[bx+13*s,y-bh-5*s],[bx+3*s,y-bh+5*s]],1.7,c,true);
  poly(ctx,[[bx+1*s,y-bh+9*s],[bx-10*s,y-bh+4*s],[bx,y-bh+14*s]],1.6,c,true); } }
function cdScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  cdPaifang(ctx,0,-8,23,44,c); textC(ctx,'宽窄',0,-37,'bold 9px sans-serif',c);
  poly(ctx,[[-38,12],[-38,-26],[-24,-32],[-18,12]],w,c,true);
  poly(ctx,[[38,12],[38,-26],[24,-32],[18,12]],w,c,true);
  cdRoof(ctx,-29,-28,13,c); cdRoof(ctx,29,-28,13,c);
  for(k=0;k<4;k++){ line(ctx,-37,-16+k*7,-21,-19+k*7,1.5,c); line(ctx,37,-16+k*7,21,-19+k*7,1.5,c); }
  for(k=0;k<3;k++){ line(ctx,-34+k*5,-24,-34+k*5,8,1.2,c); line(ctx,24+k*5,-24,24+k*5,8,1.2,c); }
  poly(ctx,[[-18,12],[-9,-6],[9,-6],[18,12]],2,c);
  for(k=0;k<3;k++)line(ctx,-14+k*3,5-k*5,14-k*3,5-k*5,1.5,c);
  cdGinkgo(ctx,34,-6,0.55,c); cdLantern(ctx,-27,-40,c);
 }else if(i===1){
  poly(ctx,[[-38,-34],[0,-48],[38,-34],[30,-27],[-30,-27]],2.5,c,true);
  line(ctx,-34,-38,34,-38,1.8,c);
  for(k=0;k<6;k++)line(ctx,-28+k*11,-42,-24+k*11,-30,1.4,c);
  line(ctx,-30,-27,-30,2,2.6,c); line(ctx,30,-27,30,2,2.6,c);
  poly(ctx,[[-16,-24],[16,-24],[16,-12],[-16,-12]],1.9,c,true);
  textC(ctx,'鹤鸣',0,-15,'bold 10px sans-serif',c);
  arc(ctx,-14,2,17,Math.PI*0.05,Math.PI*0.95,2.4,c);
  line(ctx,-31,2,3,2,2.2,c); arc(ctx,-14,-2,11,Math.PI,0,2.2,c);
  disc(ctx,-14,-14,3,c); steam(ctx,-20,-16,14,c,2); steam(ctx,-8,-16,17,c,2);
  poly(ctx,[[12,10],[12,-6],[30,-6],[30,10]],2.1,c,true);
  for(k=0;k<3;k++)line(ctx,15+k*6,-6,15+k*6,10,1.5,c);
  line(ctx,12,-1,30,-1,1.6,c); line(ctx,10,-6,32,-6,2.4,c);
  poly(ctx,[[22,-34],[30,-42],[36,-40],[31,-34],[37,-30],[29,-29],[24,-26]],2,c,true);
  line(ctx,30,-42,38,-46,2,c); disc(ctx,31,-40,1.8,c);
  line(ctx,26,-26,24,-14,1.9,c); line(ctx,28,-26,31,-14,1.9,c);
  cdBamboo(ctx,-35,10,0.62,c); cdGinkgo(ctx,36,8,0.5,c);
 }else if(i===2){
  poly(ctx,[[-34,-18],[0,-46],[34,-18],[26,-11],[-26,-11]],2.7,c,true);
  for(k=0;k<7;k++)line(ctx,-28+k*9,-24-Math.abs(k-3)*-3,-24+k*9,-13,1.5,c);
  line(ctx,-30,-24,30,-24,1.7,c); line(ctx,-20,-33,20,-33,1.6,c);
  poly(ctx,[[-24,10],[-24,-11],[24,-11],[24,10]],w,c,true);
  poly(ctx,[[-9,10],[-9,-6],[9,-6],[9,10]],2,c,true);
  line(ctx,0,-6,0,10,1.7,c); disc(ctx,-3,2,1.8,c); disc(ctx,3,2,1.8,c);
  poly(ctx,[[-21,-9],[-13,-9],[-13,2],[-21,2]],1.7,c,true);
  poly(ctx,[[13,-9],[21,-9],[21,2],[13,2]],1.7,c,true);
  poly(ctx,[[-13,-20],[13,-20],[13,-12],[-13,-12]],1.8,c,true);
  textC(ctx,'草堂',0,-13,'bold 8px sans-serif',c);
  cdBamboo(ctx,-33,10,0.95,c); cdBamboo(ctx,34,10,0.85,c);
  line(ctx,-14,12,14,12,2.2,c);
  for(k=0;k<4;k++)disc(ctx,-18+k*12,6,1.7,c);
 }else if(i===3){
  poly(ctx,[[-38,10],[-38,-30],[38,-30],[38,10]],w,c,true);
  cdRoof(ctx,0,-30,42,c); cdRoof(ctx,0,-42,28,c);
  for(k=0;k<5;k++)line(ctx,-36,-20+k*7,36,-20+k*7,1.3,c);
  for(k=0;k<6;k++)line(ctx,-30+k*12,-30,-30+k*12,10,1.1,c);
  poly(ctx,[[-15,10],[-15,-16],[15,-16],[15,10]],2.6,c,true);
  poly(ctx,[[-19,-16],[0,-24],[19,-16]],2.3,c,true);
  line(ctx,0,-16,0,10,2,c);
  for(k=0;k<3;k++){ disc(ctx,-7,-8+k*7,2,c); disc(ctx,7,-8+k*7,2,c); }
  poly(ctx,[[-13,-34],[13,-34],[13,-25],[-13,-25]],1.9,c,true);
  textC(ctx,'武侯祠',0,-27,'bold 9px sans-serif',c);
  cdLantern(ctx,-27,-14,c); cdLantern(ctx,27,-14,c);
  cdGinkgo(ctx,-35,8,0.52,c); cdGinkgo(ctx,35,8,0.52,c);
 }else if(i===4){
  cdPaifang(ctx,0,-4,24,42,c); textC(ctx,'锦里',0,-33,'bold 9px sans-serif',c);
  arc(ctx,0,-52,34,Math.PI*1.12,Math.PI*1.88,1.9,c);
  arc(ctx,0,-30,36,Math.PI*1.15,Math.PI*1.85,1.7,c);
  for(k=0;k<5;k++){ cdLantern(ctx,-28+k*14,-58+Math.abs(k-2)*5,c); }
  for(k=0;k<4;k++){ cdLantern(ctx,-21+k*14,-36+Math.abs(k-1.5)*4,c); }
  poly(ctx,[[-38,12],[-38,-14],[-26,-19],[-21,12]],w,c,true);
  poly(ctx,[[38,12],[38,-14],[26,-19],[21,12]],w,c,true);
  cdRoof(ctx,-30,-16,12,c); cdRoof(ctx,30,-16,12,c);
  for(k=0;k<3;k++){ line(ctx,-37,-4+k*6,-24,-7+k*6,1.4,c); line(ctx,37,-4+k*6,24,-7+k*6,1.4,c); }
  poly(ctx,[[-18,12],[-9,-2],[9,-2],[18,12]],2,c);
  person(ctx,-5,10,7,c); person(ctx,8,10,6,c);
 }else{
  poly(ctx,[[-38,12],[-38,-58],[-6,-58],[-6,12]],w,c,true);
  for(k=0;k<4;k++)for(var j=0;j<3;j++)
   poly(ctx,[[-34+j*10,-52+k*15],[-27+j*10,-52+k*15],[-27+j*10,-43+k*15],[-34+j*10,-43+k*15]],1.4,c,true);
  ctx.save(); ctx.translate(-20,-30); ctx.rotate(0.5);
  ctx.save(); ctx.scale(0.76,1); disc(ctx,0,0,17,c); ctx.restore();
  disc(ctx,0,-19,10,c); disc(ctx,-8,-27,4.5,c); disc(ctx,8,-27,4.5,c);
  ctx.save(); ctx.translate(0,-18); ctx.scale(1.15,1); disc(ctx,0,0,6.5,'#000000'); ctx.restore();
  disc(ctx,-3,-20,1.8,'#000000'); disc(ctx,3,-20,1.8,'#000000'); disc(ctx,0,-15,1.6,'#000000');
  ctx.restore();
  line(ctx,-8,-44,6,-52,4.5,c); line(ctx,-30,-14,-38,-4,4.5,c);
  poly(ctx,[[2,-8],[38,-8],[38,0],[2,0]],2.4,c,true);
  line(ctx,2,-18,38,-18,2.2,c);
  for(k=0;k<6;k++)line(ctx,6+k*6,-18,6+k*6,-8,1.7,c);
  line(ctx,10,0,10,12,2.6,c); line(ctx,32,0,32,12,2.6,c);
  person(ctx,16,-8,7,c); person(ctx,29,-8,6,c);
  poly(ctx,[[6,12],[6,4],[36,4],[36,12]],1.8,c,true);
  textC(ctx,'春熙',21,11,'bold 8px sans-serif',c); }
 ctx.restore(); }
function cdBack(ctx){ var k,j;
 for(j=0;j<3;j++){ var ry=56+j*32,off=(j%2)*40;
  for(k=0;k<6;k++){ var rx=-10+off+k*84;
   fillPoly(ctx,[[rx,ry],[rx+14,ry-13],[rx+58,ry-13],[rx+72,ry]],C_FILL);
   poly(ctx,[[rx,ry],[rx+14,ry-13],[rx+58,ry-13],[rx+72,ry]],1.6,C_FAINT);
   line(ctx,rx+14,ry-13,rx+58,ry-13,2,C_DIM);
   for(var t=0;t<5;t++)line(ctx,rx+16+t*10,ry-11,rx+12+t*11,ry-1,1.1,C_FAINT); } }
 poly(ctx,[[150,222],[196,118],[256,118],[302,222]],2,C_DIM);
 poly(ctx,[[182,222],[212,118],[240,118],[270,222]],1.5,C_FAINT);
 for(k=0;k<6;k++){ var ly=132+k*16,lw2=15+k*4;
  line(ctx,226-lw2,ly,226+lw2,ly,1.4,C_FAINT); }
 for(k=0;k<5;k++){ line(ctx,8+k*6,150+k*14,120-k*4,158+k*14,1.4,C_FAINT);
  line(ctx,444-k*6,150+k*14,332+k*4,158+k*14,1.4,C_FAINT); }
 poly(ctx,[[16,222],[16,150],[104,162],[132,222]],1.9,C_DIM,true);
 poly(ctx,[[436,222],[436,150],[348,162],[320,222]],1.9,C_DIM,true);
 for(k=0;k<5;k++){ line(ctx,20,162+k*12,112-k*3,172+k*11,1.4,C_FAINT);
  line(ctx,432,162+k*12,340+k*3,172+k*11,1.4,C_FAINT); }
 cdGinkgo(ctx,96,214,1,C_DIM); cdGinkgo(ctx,358,214,0.95,C_DIM);
 cdGinkgo(ctx,168,152,0.66,C_DIM); cdGinkgo(ctx,288,152,0.62,C_DIM);
 cdBamboo(ctx,44,220,0.9,C_DIM); cdBamboo(ctx,414,220,0.85,C_DIM);
 arc(ctx,226,44,120,Math.PI*1.18,Math.PI*1.82,1.7,C_FAINT);
 for(k=0;k<7;k++)disc(ctx,130+k*32,58-Math.sin(k/6*Math.PI)*22,2.8,C_DIM);
 poly(ctx,[[118,222],[118,198],[144,198],[144,222]],1.9,C_DIM,true);
 cdRoof(ctx,131,198,18,C_DIM); disc(ctx,131,210,2.6,C_MD);
 poly(ctx,[[308,222],[308,198],[334,198],[334,222]],1.9,C_DIM,true);
 cdRoof(ctx,321,198,18,C_DIM); disc(ctx,321,210,2.6,C_MD);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function cdWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  cdBack(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  cdScene(ctx,sel,112,174,1.45,C_HI); cdGinkgo(ctx,38,204,0.85,C_DIM);
  var nm=CD_FULL[sel],ns=nm.length>7?13:15,nw=textW(nm,ns);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold '+ns+'px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=cdWrap(big||CD_FULL[sel],9),dl=cdWrap(detail,11);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; cdBack(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=CD_POS[i][0],py=CD_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   cdScene(ctx,i,px,py,0.88,c);
   ctx.fillStyle='#000000'; ctx.fillRect(px-36,py+11,72,18);
   textC(ctx,CD_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
