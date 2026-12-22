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

var SC_NAMES=['Ben Nevis','Glen Coe','Loch Ness','Eilean Donan','Skye Ferry','Cairngorms'];
var SC_FULL=['Ben Nevis Base','Glen Coe Visitor Centre','Loch Ness Shore','Eilean Donan Castle','Isle of Skye Ferry Port','Cairngorms Car Park'];
var SC_POS=[[62,166],[140,104],[226,88],[314,104],[392,166],[226,198]];
function scPine(ctx,x,y,s,c){ line(ctx,x,y,x,y-9*s,2.2,c);
 poly(ctx,[[x-7*s,y-6*s],[x,y-17*s],[x+7*s,y-6*s]],1.9,c,true);
 poly(ctx,[[x-5*s,y-12*s],[x,y-23*s],[x+5*s,y-12*s]],1.9,c,true);
 poly(ctx,[[x-3.5*s,y-18*s],[x,y-28*s],[x+3.5*s,y-18*s]],1.8,c,true); }
function scCar(ctx,x,y,s,c){ poly(ctx,[[x-13*s,y],[x-12*s,y-6*s],[x-6*s,y-7*s],[x-3*s,y-12*s],[x+6*s,y-12*s],[x+10*s,y-7*s],[x+13*s,y-6*s],[x+13*s,y]],2,c,true);
 line(ctx,x-12*s,y-6*s,x+13*s,y-6*s,1.5,c); line(ctx,x+1*s,y-12*s,x+1*s,y-7*s,1.4,c);
 ring(ctx,x-7*s,y,3*s,1.8,c); ring(ctx,x+7*s,y,3*s,1.8,c); }
function scScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-38,4],[-26,-30],[-12,-52],[2,-66],[14,-48],[26,-58],[38,4]],w,c,true);
  poly(ctx,[[-9,-55],[2,-66],[12,-52],[7,-49],[2,-56],[-3,-49]],1.9,c,true);
  poly(ctx,[[20,-52],[26,-58],[30,-46],[24,-47]],1.6,c,true);
  line(ctx,2,-56,-8,-30,1.5,c); line(ctx,4,-55,14,-28,1.5,c); line(ctx,-14,-38,-4,-20,1.4,c);
  poly(ctx,[[-30,10],[-18,-6],[-8,2],[2,-12],[12,0],[22,-8],[32,10]],1.9,c);
  poly(ctx,[[-34,12],[-34,-2],[-14,-2],[-14,12]],w,c,true);
  poly(ctx,[[-37,-2],[-24,-12],[-11,-2]],2.5,c,true); line(ctx,-37,-2,-11,-2,1.8,c);
  poly(ctx,[[-27,12],[-27,3],[-21,3],[-21,12]],1.8,c,true); disc(ctx,-25.8,7,1.3,c);
  poly(ctx,[[-19,-1],[-15,-1],[-15,4],[-19,4]],1.4,c,true);
  line(ctx,8,12,8,-14,2.4,c); poly(ctx,[[8,-14],[24,-11],[8,-7]],2,c,true);
  poly(ctx,[[8,-5],[-4,-2],[8,1]],1.8,c,true);
  scPine(ctx,34,12,0.75,c); scPine(ctx,-38,13,0.6,c);
  for(k=0;k<5;k++)disc(ctx,-30+k*15,15,1.5,c);
 }else if(i===1){
  poly(ctx,[[-38,10],[-38,-58],[-24,-64],[-14,-30],[-8,-8],[-2,10]],w,c,true);
  poly(ctx,[[38,10],[38,-54],[26,-62],[16,-28],[10,-6],[4,10]],w,c,true);
  for(k=0;k<4;k++){ line(ctx,-36,-46+k*13,-18,-38+k*12,1.5,c); line(ctx,36,-42+k*13,19,-34+k*12,1.5,c); }
  poly(ctx,[[-20,-58],[-10,-48],[0,-60],[10,-49],[20,-57]],1.9,c);
  disc(ctx,0,-64,4.5,c); ring(ctx,0,-64,8,1.4,c);
  poly(ctx,[[-30,12],[-30,-10],[30,-10],[30,12]],w,c,true);
  poly(ctx,[[-34,-10],[-16,-20],[16,-20],[34,-10]],2.6,c,true); line(ctx,-34,-10,34,-10,1.8,c);
  for(k=0;k<5;k++){ poly(ctx,[[-26+k*11,-6],[-19+k*11,-6],[-19+k*11,4],[-26+k*11,4]],1.6,c,true);
   line(ctx,-26+k*11,-1,-19+k*11,-1,1.2,c); }
  poly(ctx,[[-4,12],[-4,5],[5,5],[5,12]],1.9,c,true); line(ctx,0.5,5,0.5,12,1.4,c);
  line(ctx,-30,8,30,8,1.5,c);
  poly(ctx,[[-24,-20],[-24,-27],[-14,-27],[-14,-20]],1.7,c,true);
  line(ctx,22,-20,22,-30,2,c); poly(ctx,[[22,-30],[31,-27],[22,-24]],1.7,c,true);
  scPine(ctx,-35,13,0.65,c); scPine(ctx,35,13,0.6,c);
  line(ctx,-38,15,38,15,2.2,c); for(k=0;k<6;k++)line(ctx,-32+k*13,15,-27+k*13,15,2.4,c);
 }else if(i===2){
  poly(ctx,[[-38,-14],[-28,-44],[-16,-30],[-6,-50],[6,-32],[18,-46],[30,-28],[38,-38],[38,-14]],w,c,true);
  for(k=0;k<4;k++)line(ctx,-30+k*18,-32+((k%2)*8),-22+k*18,-18,1.4,c);
  poly(ctx,[[-36,-14],[-36,-34],[-28,-38],[-28,-14]],2,c,true);
  poly(ctx,[[-38,-34],[-32,-44],[-26,-34]],2.2,c,true);
  poly(ctx,[[-34,-28],[-30,-28],[-30,-22],[-34,-22]],1.4,c,true);
  scPine(ctx,33,-12,0.7,c); scPine(ctx,24,-12,0.55,c);
  line(ctx,-38,-12,38,-12,2,c);
  wave(ctx,-4,-38,38,c,2.1,3); wave(ctx,6,-38,38,c,1.8,3); wave(ctx,14,-34,36,c,1.7,2.5);
  arc(ctx,-22,2,13,Math.PI,0,3,c); arc(ctx,-22,2,8,Math.PI*1.1,Math.PI*1.9,1.7,c);
  arc(ctx,2,3,15,Math.PI,0,3,c); arc(ctx,2,3,9,Math.PI*1.1,Math.PI*1.9,1.7,c);
  poly(ctx,[[14,2],[20,-16],[24,-30],[30,-36]],3.2,c);
  poly(ctx,[[18,2],[24,-14],[28,-27]],2.2,c);
  poly(ctx,[[26,-40],[38,-38],[40,-33],[31,-30],[26,-34]],2.4,c,true);
  disc(ctx,32,-36,1.8,c); line(ctx,34,-32,39,-32,1.6,c);
  poly(ctx,[[27,-41],[24,-48],[30,-44]],1.8,c,true);
  disc(ctx,-30,-8,2,c); disc(ctx,12,-6,2,c); disc(ctx,30,8,1.8,c);
  poly(ctx,[[-38,16],[-30,10],[-22,16]],1.9,c,true); poly(ctx,[[24,16],[32,10],[38,16]],1.9,c,true);
 }else if(i===3){
  poly(ctx,[[-38,-26],[-24,-46],[-8,-32],[8,-50],[24,-34],[38,-44],[38,-26]],1.9,c,true);
  wave(ctx,10,-38,38,c,2,3); wave(ctx,16,-34,36,c,1.7,2.5);
  poly(ctx,[[-24,8],[-18,-2],[20,-2],[27,8]],2.4,c,true);
  poly(ctx,[[-14,-2],[-14,-34],[12,-34],[12,-2]],w,c,true);
  poly(ctx,[[-14,-34],[-14,-40],[-8,-40],[-8,-34],[-3,-34],[-3,-40],[3,-40],[3,-34],[8,-34],[8,-40],[12,-40],[12,-34]],2,c);
  poly(ctx,[[-24,-2],[-24,-26],[-14,-26],[-14,-2]],2.2,c,true);
  poly(ctx,[[-27,-26],[-19,-38],[-11,-26]],2.5,c,true); line(ctx,-19,-38,-19,-45,1.9,c);
  poly(ctx,[[-19,-45],[-11,-42],[-19,-39]],1.8,c,true);
  poly(ctx,[[12,-2],[12,-22],[22,-22],[22,-2]],2.2,c,true);
  poly(ctx,[[9,-22],[17,-33],[25,-22]],2.5,c,true); line(ctx,17,-33,17,-39,1.8,c);
  poly(ctx,[[17,-39],[24,-36],[17,-33]],1.7,c,true);
  for(k=0;k<3;k++)poly(ctx,[[-9+k*8,-28],[-5+k*8,-28],[-5+k*8,-20],[-9+k*8,-20]],1.6,c,true);
  poly(ctx,[[-3,-2],[-3,-13],[4,-13],[4,-2]],1.9,c,true); arc(ctx,0.5,-13,3.5,Math.PI,0,1.8,c);
  disc(ctx,-19,-18,2.2,c); disc(ctx,17,-14,2.2,c); line(ctx,-14,-15,12,-15,1.5,c);
  poly(ctx,[[20,4],[38,10],[38,15],[22,10]],2.2,c,true);
  arc(ctx,26,10,5,Math.PI,0,1.8,c); arc(ctx,34,12,4,Math.PI,0,1.7,c);
  scPine(ctx,-32,6,0.65,c);
 }else if(i===4){
  poly(ctx,[[-38,-18],[-26,-42],[-10,-30],[4,-48],[20,-32],[38,-40],[38,-18]],2,c,true);
  scPine(ctx,-32,-16,0.6,c); scPine(ctx,32,-16,0.55,c);
  line(ctx,-38,-16,38,-16,1.9,c);
  poly(ctx,[[-34,6],[30,6],[24,15],[-26,15]],2.8,c,true); line(ctx,-34,6,30,6,2,c);
  poly(ctx,[[-30,10],[26,10]],1.6,c); disc(ctx,-22,11,1.7,c); disc(ctx,-8,11,1.7,c); disc(ctx,8,11,1.7,c);
  poly(ctx,[[-26,6],[-26,-12],[14,-12],[14,6]],w,c,true);
  line(ctx,-26,-4,14,-4,1.7,c);
  for(k=0;k<4;k++)poly(ctx,[[-22+k*9,-10],[-16+k*9,-10],[-16+k*9,-5],[-22+k*9,-5]],1.5,c,true);
  poly(ctx,[[-18,-12],[-18,-24],[6,-24],[6,-12]],w,c,true);
  poly(ctx,[[-21,-24],[9,-24],[6,-29],[-18,-29]],2.2,c,true);
  for(k=0;k<3;k++)poly(ctx,[[-15+k*7,-21],[-10+k*7,-21],[-10+k*7,-15],[-15+k*7,-15]],1.5,c,true);
  poly(ctx,[[10,-12],[10,-34],[16,-34],[16,-12]],2.3,c,true); line(ctx,10,-28,16,-28,1.8,c);
  steam(ctx,13,-36,18,c,2.1); steam(ctx,20,-34,13,c,1.8);
  line(ctx,-22,-29,-22,-40,2.1,c); poly(ctx,[[-22,-40],[-13,-37],[-22,-34]],1.8,c,true);
  scCar(ctx,24,4,0.62,c);
  poly(ctx,[[30,6],[38,10],[38,15],[28,12]],2,c,true);
  line(ctx,34,10,34,-6,2.3,c); line(ctx,27,-6,38,-6,2,c); disc(ctx,34,-9,2.4,c);
  wave(ctx,18,-38,20,c,2,3); wave(ctx,-2,24,38,c,1.6,2);
 }else{
  poly(ctx,[[-38,2],[-34,-34],[-22,-46],[24,-46],[34,-32],[38,2]],w,c,true);
  poly(ctx,[[-22,-46],[-14,-38],[-4,-44],[6,-37],[16,-44],[24,-46],[20,-52],[-16,-52]],1.8,c,true);
  for(k=0;k<4;k++)line(ctx,-28+k*16,-30,-20+k*16,-14,1.4,c);
  poly(ctx,[[-30,-12],[-12,-20],[6,-13],[24,-19]],1.6,c);
  line(ctx,-14,-52,18,-18,1.9,c);
  poly(ctx,[[-2,-40],[6,-40],[5,-31],[-1,-31]],2,c,true); line(ctx,2,-40,2,-44,1.8,c);
  poly(ctx,[[8,-28],[15,-28],[14,-20],[9,-20]],1.8,c,true); line(ctx,11,-28,11,-32,1.7,c);
  poly(ctx,[[-38,16],[38,16],[38,4],[-38,4]],2.4,c,true);
  line(ctx,-38,10,38,10,1.6,c);
  for(k=0;k<4;k++)line(ctx,-28+k*19,4,-28+k*19,16,1.5,c);
  scCar(ctx,-24,9,0.72,c); scCar(ctx,2,9,0.72,c); scCar(ctx,27,9,0.66,c);
  scCar(ctx,-12,15,0.6,c); scCar(ctx,16,15,0.6,c);
  line(ctx,-36,4,-36,-18,2.4,c); poly(ctx,[[-42,-18],[-30,-18],[-30,-6],[-42,-6]],2.3,c,true);
  textC(ctx,'P',-36,-8,'bold 10px sans-serif',c);
  scPine(ctx,36,3,0.55,c); } ctx.restore(); }
function scLand(ctx){ var k;
 fillPoly(ctx,[[0,222],[0,96],[56,52],[118,88],[176,40],[236,84],[300,44],[362,90],[412,58],[452,96],[452,222]],C_FILL);
 poly(ctx,[[0,96],[56,52],[118,88],[176,40],[236,84],[300,44],[362,90],[412,58],[452,96]],2.6,C_DIM);
 var pk=[[56,52],[176,40],[300,44],[412,58]];
 for(k=0;k<pk.length;k++){ poly(ctx,[[pk[k][0]-10,pk[k][1]+12],[pk[k][0],pk[k][1]],[pk[k][0]+10,pk[k][1]+13],[pk[k][0]+4,pk[k][1]+8],[pk[k][0],pk[k][1]+14],[pk[k][0]-5,pk[k][1]+8]],1.6,C_MD); }
 poly(ctx,[[0,222],[0,150],[90,128],[170,162],[250,140],[340,166],[452,138],[452,222]],1.8,C_FAINT,true);
 for(k=0;k<26;k++)disc(ctx,14+((k*67)%424),118+((k*41)%88),1.7,C_FAINT);
 for(k=0;k<14;k++){ var hx=22+((k*83)%408),hy=132+((k*53)%76);
  line(ctx,hx,hy,hx-5,hy+11,1.2,C_FAINT); line(ctx,hx+8,hy+4,hx+4,hy+14,1.1,C_FAINT); }
 ring(ctx,40,32,12,2,C_DIM); ring(ctx,47,28,10,1.5,C_FAINT);
 for(k=0;k<16;k++)disc(ctx,16+((k*97)%420),12+((k*31)%48),1.5,C_FAINT);
 poly(ctx,[[150,214],[196,196],[258,196],[304,214],[258,222],[196,222]],1.8,C_DIM,true);
 wave(ctx,206,172,282,C_DIM,1.9,3); wave(ctx,215,190,266,C_FAINT,1.6,2.5);
 poly(ctx,[[356,196],[362,178],[374,172],[388,176],[396,188],[402,196]],2.2,C_MD);
 poly(ctx,[[388,176],[398,160],[406,156],[412,160],[404,168],[396,186]],2.1,C_MD);
 poly(ctx,[[404,156],[400,146],[408,150],[412,142],[414,152],[420,146],[418,158]],1.9,C_MD);
 disc(ctx,408,158,1.7,C_MD); line(ctx,396,188,390,208,2.4,C_MD); line(ctx,404,192,402,208,2.3,C_MD);
 line(ctx,366,194,360,208,2.4,C_MD); line(ctx,374,196,376,208,2.3,C_MD);
 poly(ctx,[[356,196],[348,206],[354,210]],1.9,C_MD);
 scPine(ctx,24,216,0.95,C_DIM); scPine(ctx,46,222,0.75,C_DIM); scPine(ctx,428,218,0.9,C_DIM);
 scPine(ctx,104,150,0.6,C_DIM); scPine(ctx,352,148,0.62,C_DIM);
 line(ctx,8,222,444,222,2.6,C_MD); for(k=0;k<11;k++)line(ctx,24+k*42,222,14+k*42,226,1.3,C_FAINT); }
function scWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){
  scLand(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,116,72,2.4,C_HI); ring(ctx,112,116,80,1.3,C_FAINT);
  scScene(ctx,sel,112,172,1.45,C_HI); scPine(ctx,40,200,0.85,C_DIM); scPine(ctx,184,200,0.75,C_DIM);
  var nm=SC_FULL[sel],ns=nm.length>20?11:14,nw=textW(nm,ns);
  ctx.fillStyle='#000000'; ctx.fillRect(112-nw/2-8,192,nw+16,24);
  textC(ctx,nm,112,209,'bold '+ns+'px sans-serif',C_HI);
  beam(ctx,190,104,260,104); person(ctx,408,210,13,C_MD);
  var bl=scWrap(big||SC_FULL[sel],17),dl=scWrap(detail,25).slice(0,4);
  for(i=0;i<bl.length;i++)textC(ctx,bl[i],322,58+i*25,'bold 19px sans-serif',C_HI);
  for(i=0;i<dl.length;i++)textC(ctx,dl[i],322,64+bl.length*25+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; scLand(ctx); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var px=SC_POS[i][0],py=SC_POS[i][1];
   if(hot&&kind!=='record'){ ring(ctx,px,py-22,42,2.4,C_HI); ring(ctx,px,py-22,48,1.3,C_FAINT);
    beam(ctx,226,224,px,py-58); }
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py-18,33,0,Math.PI*2); ctx.fill();
   scScene(ctx,i,px,py,0.88,c);
   var lw=textW(SC_NAMES[i],12);
   ctx.fillStyle='#000000'; ctx.fillRect(px-lw/2-6,py+11,lw+12,18);
   textC(ctx,SC_NAMES[i],px,py+25,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD);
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
