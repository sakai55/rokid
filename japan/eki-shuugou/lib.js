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

var EKI_NAMES=['新宿南口','ハチ公前','東京丸の内','池袋西口','品川高輪口','上野公園口'];
var EKI_FULL=['新宿駅南口','渋谷駅ハチ公前','東京駅丸の内南口','池袋駅西口','品川駅高輪口','上野駅公園口'];
var EKI_X=[54,112,398,120,340,332];
var EKI_Y=[112,178,112,64,178,64];
var EKI_A=[Math.PI,2.25,0,-2.25,0.9,-0.9];
function ekiSpot(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k,j;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ var tx=[-24,-8,10],th=[34,48,40],tw=[14,16,15];
   for(k=0;k<3;k++){ ctx.fillStyle=k%2?C_FILL:C_FILL2;
     ctx.fillRect(tx[k],24-th[k],tw[k],th[k]);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(tx[k],24-th[k],tw[k],th[k]);
     for(j=0;j<5;j++)disc(ctx,tx[k]+4+(j%2)*7,32-th[k]+Math.floor(j/2)*11,1.5,C_HI); }
   line(ctx,0,-24,0,-33,2.2,C_HI); disc(ctx,0,-35,2.4,C_HI);
   line(ctx,-28,24,28,24,2.6,C_MD); }
 else if(i===1){ ctx.fillStyle=C_FILL2; ctx.fillRect(-19,14,38,10);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-19,14,38,10);
   ctx.beginPath(); ctx.ellipse(2,2,15,13,-0.25,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.stroke();
   ring(ctx,-12,-13,9,w,c); disc(ctx,-12,-13,8,C_FILL2);
   poly(ctx,[[ -19,-19],[-23,-27],[-14,-22]],2,c,true);
   poly(ctx,[[-20,-9],[-27,-5],[-19,-3]],2,c,true); disc(ctx,-15,-15,1.9,C_HI);
   line(ctx,-8,8,-8,14,3,c); line(ctx,0,10,0,14,3,c);
   arc(ctx,16,-4,9,-1.2,1.5,2.6,c); line(ctx,-24,24,24,24,2.4,C_MD); }
 else if(i===2){ ctx.fillStyle=C_FILL2; ctx.fillRect(-27,-2,54,26);
   ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-27,-2,54,26);
   arc(ctx,0,-2,13,Math.PI,0,2.6,c); line(ctx,0,-15,0,-24,2.4,C_HI);
   disc(ctx,0,-26,2.6,C_HI);
   arc(ctx,-20,-2,8,Math.PI,0,2.2,c); arc(ctx,20,-2,8,Math.PI,0,2.2,c);
   for(k=0;k<5;k++){ var ax=-20+k*10;
     arc(ctx,ax,12,3.6,Math.PI,0,1.8,C_MD);
     line(ctx,ax-3.6,12,ax-3.6,20,1.8,C_MD); line(ctx,ax+3.6,12,ax+3.6,20,1.8,C_MD); }
   line(ctx,-27,6,27,6,1.6,C_DIM); line(ctx,-30,24,30,24,2.6,C_MD); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(0,1,16,20,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[-13,-14],[-17,-25],[-6,-18]],2.2,c,true);
   poly(ctx,[[13,-14],[17,-25],[6,-18]],2.2,c,true);
   ring(ctx,-6.5,-6,5.6,2.2,C_HI); ring(ctx,6.5,-6,5.6,2.2,C_HI);
   disc(ctx,-6.5,-6,2.4,C_HI); disc(ctx,6.5,-6,2.4,C_HI);
   poly(ctx,[[-3,1],[3,1],[0,6]],2,C_HI,true);
   ctx.beginPath(); ctx.ellipse(0,13,9,8,0,0,Math.PI*2);
   ctx.strokeStyle=C_MD; ctx.lineWidth=1.8; ctx.stroke();
   arc(ctx,-15,4,9,1.2,2.6,2.2,c); arc(ctx,15,4,9,0.5,1.9,2.2,c);
   line(ctx,-20,24,20,24,3,C_MD);
   line(ctx,-5,20,-5,24,2.2,C_HI); line(ctx,5,20,5,24,2.2,C_HI); }
 else if(i===4){ poly(ctx,[[-28,-12],[8,-12],[24,-4],[29,4],[22,10],[-28,10]],w,c,true);
   fillPoly(ctx,[[-27,-11],[8,-11],[23,-4],[28,3],[21,9],[-27,9]],C_FILL2);
   line(ctx,-28,2,26,2,3,C_HI);
   for(k=0;k<4;k++){ ctx.strokeStyle=C_MD; ctx.lineWidth=1.8;
     rr(ctx,-24+k*12,-9,8,7,2); ctx.stroke(); }
   poly(ctx,[[13,-8],[22,-3],[14,-1]],1.8,C_HI,true);
   line(ctx,-14,-12,-6,-21,2.2,C_MD); line(ctx,-6,-21,3,-21,2.2,C_MD);
   line(ctx,3,-21,-3,-12,2.2,C_MD);
   line(ctx,-30,17,30,17,2.6,C_MD);
   for(k=0;k<6;k++)line(ctx,-26+k*10,14,-26+k*10,20,1.8,C_DIM);
   ring(ctx,-17,13,3.4,2,c); ring(ctx,13,13,3.4,2,c); }
 else { line(ctx,17,24,17,-6,3.4,C_MD);
   ring(ctx,17,-14,13,2.2,C_MD); ring(ctx,9,-6,9,1.8,C_DIM);
   ring(ctx,25,-5,8,1.8,C_DIM); disc(ctx,17,-14,2.4,C_HI);
   ring(ctx,-11,-8,13,w,c); disc(ctx,-11,-8,12,C_FILL2);
   disc(ctx,-21,-18,5.4,C_MD); disc(ctx,-1,-18,5.4,C_MD);
   ctx.beginPath(); ctx.ellipse(-16,-9,4,5.6,0.4,0,Math.PI*2);
   ctx.fillStyle=C_MD; ctx.fill();
   ctx.beginPath(); ctx.ellipse(-6,-9,4,5.6,-0.4,0,Math.PI*2); ctx.fill();
   disc(ctx,-16,-10,1.6,C_HI); disc(ctx,-6,-10,1.6,C_HI);
   disc(ctx,-11,-3,2,C_HI); arc(ctx,-11,1,5,0.3,Math.PI-0.3,1.8,C_MD);
   ctx.beginPath(); ctx.ellipse(-11,15,12,10,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   arc(ctx,-21,12,7,1.4,2.9,2.4,c); line(ctx,-26,24,28,24,2.4,C_MD); }
 ctx.restore(); }
function ekiLoop(ctx){ var k;
 ctx.beginPath(); ctx.ellipse(226,130,198,82,0,0,Math.PI*2);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=3.4; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,130,186,71,0,0,Math.PI*2);
 ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.8; ctx.stroke();
 for(k=0;k<40;k++){ var a=k*Math.PI/20;
   line(ctx,226+Math.cos(a)*186,130+Math.sin(a)*71,
     226+Math.cos(a)*198,130+Math.sin(a)*82,1.6,C_FAINT); }
 for(k=0;k<3;k++){ var tx=188+k*27;
   ctx.fillStyle=C_FILL2; rr(ctx,tx,38,24,15,4); ctx.fill();
   ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; rr(ctx,tx,38,24,15,4); ctx.stroke();
   line(ctx,tx+3,46,tx+21,46,2.4,C_HI);
   disc(ctx,tx+7,50,1.7,C_HI); disc(ctx,tx+17,50,1.7,C_HI); }
 line(ctx,268,45,282,48,2.6,C_MD); disc(ctx,285,49,2.6,C_HI);
 textC(ctx,'山手線',226,108,'bold 13px sans-serif',C_MD);
 ring(ctx,226,122,11,2,C_MD); disc(ctx,226,122,2.6,C_HI);
 line(ctx,226,122,226,114,2.4,C_HI); line(ctx,226,122,232,126,2.4,C_HI);
 person(ctx,226,168,13,C_MD); }
function ekiWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='guide'){ ekiLoop(ctx);
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(28,34,218,188);
   ring(ctx,137,122,82,1.8,'rgba(125,255,158,0.55)'); ring(ctx,137,122,70,1.2,C_FAINT);
   ekiSpot(ctx,sel,137,120,2.25,C_HI,true);
   textC(ctx,EKI_FULL[sel],137,218,'bold 13px sans-serif',C_HI);
   person(ctx,398,196,15,C_HI); beam(ctx,384,168,224,128); disc(ctx,224,128,4,C_HI);
   ctx.beginPath(); ctx.ellipse(340,196,66,20,0,0,Math.PI*2);
   ctx.strokeStyle=C_DIM; ctx.lineWidth=2.2; ctx.stroke();
   disc(ctx,340+Math.cos(EKI_A[sel])*66,196+Math.sin(EKI_A[sel])*20,4.4,C_HI);
   var bl=ekiWrap(big,9),dl=ekiWrap(detail,12);
   for(i=0;i<bl.length;i++){ var bw=textW(bl[i],19)+18;
     ctx.fillStyle='#000000'; ctx.fillRect(344-bw/2,38+i*27,bw,29);
     textC(ctx,bl[i],344,60+i*27,'bold 19px sans-serif',C_HI); }
   for(i=0;i<dl.length;i++){ var dw=textW(dl[i],13)+16;
     ctx.fillStyle='#000000'; ctx.fillRect(344-dw/2,48+bl.length*27+i*21,dw,22);
     textC(ctx,dl[i],344,64+bl.length*27+i*21,'13px sans-serif',C_MD); }
 } else { ekiLoop(ctx);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ ring(ctx,EKI_X[sel],EKI_Y[sel],40,2,'rgba(125,255,158,0.6)');
     beam(ctx,226,140,EKI_X[sel],EKI_Y[sel]); disc(ctx,EKI_X[sel],EKI_Y[sel],3.6,C_HI); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,EKI_X[i],EKI_Y[i],37,1.8,'rgba(125,255,158,0.55)');
     ekiSpot(ctx,i,EKI_X[i],EKI_Y[i],hot?1.0:0.88,hot?C_HI:C_DIM,hot);
     if(kind==='record')disc(ctx,EKI_X[i]+30,EKI_Y[i]-26,3.6,i<n?C_HI:C_FAINT);
     var nw=textW(EKI_NAMES[i],11)+13; ctx.fillStyle='#000000';
     ctx.fillRect(EKI_X[i]-nw/2,EKI_Y[i]+28,nw,16);
     textC(ctx,EKI_NAMES[i],EKI_X[i],EKI_Y[i]+40,
       (hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   if(big){ var bs=big.length>15?14:17,bw2=Math.min(440,textW(big,bs)+26);
     ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,4,bw2,29);
     textC(ctx,big,226,26,'bold '+bs+'px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw2=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,190,dw2,20);
     textC(ctx,detail,226,204,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
