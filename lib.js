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

var PK_NAMES=['凉亭','长廊','广场','乐园','石桥','活动室']; var PK_X=[48,118,188,264,334,404]; var PK_Y=[170,106,80,80,106,170];
function pkScene(ctx,i,x,base,s,c){ ctx.save(); ctx.translate(x,base); ctx.scale(s,s); var w=2.2; if(i===0){
  line(ctx,-20,0,-20,-30,w,c); line(ctx,20,0,20,-30,w,c); line(ctx,-26,-8,26,-8,1.8,c); line(ctx,-20,-18,20,-18,1.5,c);
  poly(ctx,[[-30,-30],[-12,-42],[0,-46],[12,-42],[30,-30]],w,c); poly(ctx,[[-20,-42],[0,-56],[20,-42]],w,c);
  line(ctx,0,-56,0,-63,2,c); disc(ctx,0,-66,3,c); disc(ctx,-26,-24,3.4,c); disc(ctx,26,-24,3.4,c);
  line(ctx,-14,0,-14,-8,1.8,c); line(ctx,14,0,14,-8,1.8,c); }else if(i===1){
  var k; for(k=0;k<5;k++){ line(ctx,-28+k*14,0,-28+k*14,-26,w,c); } poly(ctx,[[-36,-26],[-18,-38],[18,-38],[36,-26]],w,c);
  line(ctx,-36,-26,36,-26,2,c); line(ctx,-30,-14,30,-14,1.6,c); for(k=0;k<4;k++){ arc(ctx,-21+k*14,-14,6,0,Math.PI,1.5,c); }
  disc(ctx,-32,-20,3,c); disc(ctx,32,-20,3,c); line(ctx,-34,0,34,0,2,c); }else if(i===2){ ring(ctx,0,-24,24,w,c);
  arc(ctx,0,-36,12,Math.PI*0.5,Math.PI*1.5,2,c); arc(ctx,0,-12,12,Math.PI*1.5,Math.PI*0.5,2,c);
  disc(ctx,0,-36,3.6,c); ring(ctx,0,-12,3.6,2,c); line(ctx,-30,2,30,2,2,c);
  line(ctx,30,2,30,-52,2,c); poly(ctx,[[30,-52],[44,-46],[30,-40]],2,c,true); disc(ctx,-34,-4,3,c); disc(ctx,34,-4,3,c);
 }else if(i===3){ poly(ctx,[[-30,0],[-30,-34],[-8,-34]],w,c); line(ctx,-8,-34,16,0,w,c); line(ctx,-8,-27,10,0,1.6,c);
  line(ctx,18,0,34,-38,w,c); line(ctx,38,0,34,-38,w,c); line(ctx,18,-38,38,-38,2,c);
  line(ctx,24,-38,24,-16,1.6,c); line(ctx,32,-38,32,-16,1.6,c); line(ctx,19,-16,37,-16,2.4,c);
  ring(ctx,-30,-42,6,2,c); disc(ctx,-30,-42,2,c); }else if(i===4){ arc(ctx,0,4,34,Math.PI,0,w,c);
  arc(ctx,0,4,24,Math.PI,0,1.8,c); line(ctx,-34,4,-34,10,2,c); line(ctx,34,4,34,10,2,c);
  var k2; for(k2=0;k2<5;k2++){ var px=-26+k2*13; var py=4-Math.sqrt(Math.max(0,34*34-px*px));
   line(ctx,px,py,px,py-9,1.8,c); disc(ctx,px,py-11,2.6,c); } arc(ctx,0,-7,34,Math.PI*1.08,Math.PI*1.92,1.6,c);
  line(ctx,-38,12,38,12,1.6,c); }else{ poly(ctx,[[-26,0],[-26,-28],[26,-28],[26,0]],w,c);
  poly(ctx,[[-32,-28],[0,-44],[32,-28]],w,c); arc(ctx,-8,0,8,Math.PI,0,2,c);
  line(ctx,-16,0,-16,-14,1.8,c); line(ctx,0,0,0,-14,1.8,c); poly(ctx,[[8,-24],[22,-24],[22,-12],[8,-12]],1.8,c,true);
  line(ctx,15,-24,15,-12,1.4,c); line(ctx,8,-18,22,-18,1.4,c); ring(ctx,0,-34,5,1.8,c); disc(ctx,0,-34,1.8,c);
  line(ctx,-34,0,34,0,2,c); } ctx.restore(); } function pkWillow(ctx,x,base,s,c){
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); line(ctx,0,0,-3,-34,3.4,c); line(ctx,-2,-24,-14,-40,2.2,c);
 line(ctx,-1,-28,12,-42,2.2,c); var k; for(k=0;k<7;k++){ var dx=-24+k*8;
  poly(ctx,[[dx,-44+Math.abs(k-3)*2],[dx-3,-28],[dx-1,-12-Math.abs(k-3)*2]],1.5,c); } arc(ctx,0,-42,24,Math.PI,0,2,c);
 ctx.restore(); } function pkLake(ctx){ var pts=[],k,a; for(k=0;k<=36;k++){ a=k/36*Math.PI*2;
  pts.push([226+Math.cos(a)*176,162+Math.sin(a)*40]); } fillPoly(ctx,pts,C_FILL); poly(ctx,pts,2,C_DIM,true);
 for(k=0;k<4;k++){ var y=146+k*11,x0=96+k*22;
  var j; for(j=0;j<4;j++){ arc(ctx,x0+j*62,y,13,Math.PI*1.15,Math.PI*1.85,1.4,C_FAINT); } }
 for(k=0;k<28;k++){ if(k%2)continue; a=k/28*Math.PI*2; var a2=(k+1)/28*Math.PI*2;
  line(ctx,226+Math.cos(a)*196,150+Math.sin(a)*56, 226+Math.cos(a2)*196,150+Math.sin(a2)*56,1.6,C_FAINT); } poly(ctx,[[186,168],[266,168],[248,182],[204,182]],2.4,C_MD,true); arc(ctx,226,168,26,Math.PI,0,2.2,C_MD); line(ctx,226,168,226,140,2.2,C_MD); poly(ctx,[[228,142],[228,164],[248,164]],1.8,C_MD,true); person(ctx,206,168,0.62,C_HI); for(k=0;k<6;k++){ var lx=110+k*46; ring(ctx,lx,186-(k%2)*8,7,1.6,C_DIM); disc(ctx,lx,182-(k%2)*8,2.4,C_MD); } }
function pkWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var sel=Math.max(0,Math.min(5,page._idx||0));
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i,hot,c; if(kind==='guide'){ pkLake(ctx);
  pkWillow(ctx,36,196,0.9,C_DIM); pkWillow(ctx,420,196,0.9,C_DIM);
  ring(ctx,116,118,76,2.4,C_HI); ring(ctx,116,118,84,1.4,C_FAINT); pkScene(ctx,sel,116,168,1.55,C_HI);
  textC(ctx,PK_NAMES[sel],116,214,'bold 15px sans-serif',C_HI); beam(ctx,196,96,330,96); person(ctx,356,168,1.35,C_MD);
  disc(ctx,356,196,4,C_DIM); arc(ctx,356,196,20,Math.PI*0.1,Math.PI*0.9,1.8,C_FAINT); var bl=pkWrap(big,9),dl=pkWrap(detail,11);
  for(i=0;i<bl.length;i++) textC(ctx,bl[i],330,58+i*24,'bold 19px sans-serif',C_HI); for(i=0;i<dl.length;i++)
   textC(ctx,dl[i],330,58+bl.length*24+8+i*19,'13px sans-serif',C_MD); }else{
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; pkLake(ctx);
  pkWillow(ctx,92,128,0.75,C_DIM); pkWillow(ctx,362,128,0.75,C_DIM); pkWillow(ctx,226,116,0.55,C_FAINT); for(i=0;i<6;i++){
   hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; if(hot&&kind!=='record'){ ring(ctx,PK_X[i],PK_Y[i]-26,42,2.4,C_HI);
    ring(ctx,PK_X[i],PK_Y[i]-26,48,1.3,C_FAINT); beam(ctx,226,40,PK_X[i],PK_Y[i]-58); } pkScene(ctx,i,PK_X[i],PK_Y[i],1.02,c);
   textC(ctx,PK_NAMES[i],PK_X[i],218,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD); if(kind==='record')
    disc(ctx,PK_X[i],204,4,i<n?C_HI:C_FAINT); } if(big){ var bw=textW(big,17);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,6,bw+20,28); textC(ctx,big,226,27,'bold 17px sans-serif',C_HI); }
  if(kind==='record'&&detail) textC(ctx,detail,226,48,'12px sans-serif',C_MD); } labels(ctx,page,list); errStamp(ctx,page); }
