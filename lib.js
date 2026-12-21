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

var NAMES=['羽根つき数え','すごろく進み','かるた取り','独楽回し数え','凧方向当て','餅つきリズム','お年玉計算','書初め字当て','獅子舞ステップ','福袋くじ','門松数え','鏡餅積み順','初詣参拝順','甘酒色当て','雪だるま積み','凧糸長さ当て','かるた読み句当て','独楽色当て','羽子板色当て','正月料理当て'];
function ogGlyph(ctx,i,x,y,s,c){ var w=2.3,k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
if(i===0){ disc(ctx,0,11,5,C_FILL2); ring(ctx,0,11,5,w,c); for(k=-2;k<=2;k++)line(ctx,0,7,k*7,-15,2,c);
arc(ctx,0,2,13,Math.PI*1.15,Math.PI*1.85,1.8,C_DIM); line(ctx,-6,11,6,11,2,C_MD); } else if(i===1){ poly(ctx,[[-16,13],[-16,-2],[-2,-2],[-2,9],[12,9],[12,-13]],2.2,c);
for(k=0;k<4;k++)disc(ctx,-16+(k%2)*14,13-Math.floor(k/2)*15,2.4,C_HI); ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,2,-16,14,14,2); ctx.stroke();
disc(ctx,6,-12,1.8,c); disc(ctx,12,-6,1.8,c); } else if(i===2){ ctx.fillStyle=C_FILL2; rr(ctx,-11,-16,22,32,3); ctx.fill();
ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-11,-16,22,32,3); ctx.stroke(); ring(ctx,0,-7,5.5,2,c); textC(ctx,'あ',0,11,'bold 13px sans-serif',c); }
else if(i===3){ line(ctx,0,-16,0,-6,3,c); disc(ctx,0,-17,2.6,c); poly(ctx,[[-15,-6],[15,-6],[0,16]],w,c,true);
arc(ctx,0,-2,11,0.15,Math.PI-0.15,2,C_MD); arc(ctx,0,3,7,0.15,Math.PI-0.15,2,C_DIM); disc(ctx,-6,-3,1.8,C_HI); disc(ctx,6,-3,1.8,C_HI); }
else if(i===4){ poly(ctx,[[0,-17],[13,-2],[0,12],[-13,-2]],w,c,true); line(ctx,0,-17,0,12,1.8,C_DIM); line(ctx,-13,-2,13,-2,1.8,C_DIM);
poly(ctx,[[0,12],[-6,17],[3,20],[-3,24]],1.8,c); disc(ctx,-4,17,1.8,C_HI); disc(ctx,2,21,1.8,C_HI); }
else if(i===5){ poly(ctx,[[-16,-2],[16,-2],[11,15],[-11,15]],w,c,true); ctx.beginPath(); ctx.ellipse(0,-3,13,5,0,0,Math.PI*2);
ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); line(ctx,4,-6,16,-19,5,c); disc(ctx,17,-20,3.4,c); line(ctx,-13,15,13,15,2.4,C_DIM); }
else if(i===6){ ctx.fillStyle=C_FILL2; rr(ctx,-13,-16,26,32,3); ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-13,-16,26,32,3); ctx.stroke();
poly(ctx,[[-13,-16],[0,-4],[13,-16]],2,C_DIM); ring(ctx,0,5,6,2,c); textC(ctx,'円',0,9,'bold 10px sans-serif',c); }
else if(i===7){ ctx.fillStyle=C_FILL; rr(ctx,-15,-17,24,34,2); ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-15,-17,24,34,2); ctx.stroke();
textC(ctx,'字',-3,6,'bold 17px sans-serif',c); line(ctx,15,-18,7,4,4.5,c); poly(ctx,[[7,4],[3,13],[10,10]],2,c,true); }
else if(i===8){ ring(ctx,0,0,15,w,c); for(k=0;k<8;k++){ var a=k*Math.PI/4;
arc(ctx,Math.cos(a)*14,Math.sin(a)*14,5,a,a+2.2,1.8,C_DIM); } disc(ctx,-6,-4,2.4,C_HI); disc(ctx,6,-4,2.4,C_HI);
arc(ctx,0,4,8,0.15,Math.PI-0.15,2.6,c); line(ctx,-8,9,8,9,2,c); poly(ctx,[[-4,-15],[0,-21],[4,-15]],2,c,true); }
else if(i===9){ poly(ctx,[[-6,-12],[6,-12],[14,4],[10,16],[-10,16],[-14,4]],w,c,true); line(ctx,-7,-12,7,-12,3,C_MD); poly(ctx,[[-4,-12],[0,-19],[5,-12]],2,c,true);
textC(ctx,'福',0,10,'bold 16px sans-serif',c); } else if(i===10){ poly(ctx,[[-12,8],[12,8],[9,17],[-9,17]],w,c,true);
for(k=-1;k<=1;k++){ var bx=k*7,top=-17+Math.abs(k)*5; line(ctx,bx,8,bx,top,4.4,c); line(ctx,bx-3,top+8,bx+3,top+8,1.8,C_DIM);
line(ctx,bx,top+3,bx-8,top-3,1.6,C_MD); line(ctx,bx,top+3,bx+8,top-3,1.6,C_MD); } } else if(i===11){ line(ctx,-15,16,15,16,3,c); line(ctx,-10,16,-10,11,2.4,c); line(ctx,10,16,10,11,2.4,c);
ctx.beginPath(); ctx.ellipse(0,7,15,6,0,0,Math.PI*2); ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
ctx.beginPath(); ctx.ellipse(0,-2,11,5,0,0,Math.PI*2); ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.stroke();
disc(ctx,0,-11,4.6,C_HI); poly(ctx,[[1,-15],[9,-18],[5,-12]],1.8,c,true); } else if(i===12){ poly(ctx,[[-18,-13],[-9,-17],[9,-17],[18,-13],[15,-8],[-15,-8]],w,c,true);
line(ctx,-13,-8,-13,16,4,c); line(ctx,13,-8,13,16,4,c); line(ctx,-15,-1,15,-1,3,C_MD); line(ctx,0,-8,0,-1,2.4,C_DIM); }
else if(i===13){ poly(ctx,[[-12,-6],[12,-6],[8,13],[-8,13]],w,c,true); ctx.beginPath(); ctx.ellipse(0,-6,12,4,0,0,Math.PI*2);
ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke(); steam(ctx,-5,-12,12,C_MD,1.8); steam(ctx,5,-12,14,C_MD,1.8);
arc(ctx,0,15,13,0.15,Math.PI-0.15,2,C_DIM); disc(ctx,0,3,2.2,C_HI); } else if(i===14){ ring(ctx,0,8,11,w,c); ring(ctx,0,-9,7.5,w,c);
disc(ctx,-2.6,-10,1.5,C_HI); disc(ctx,2.6,-10,1.5,C_HI); poly(ctx,[[0,-8],[7,-6],[0,-4]],1.8,c,true);
line(ctx,-6,-3,6,-3,3.4,C_MD); line(ctx,4,-3,7,5,3,C_MD); line(ctx,-9,4,-18,-3,2.2,c); line(ctx,9,4,18,-3,2.2,c);
disc(ctx,0,6,1.7,c); disc(ctx,0,11,1.7,c); } else if(i===15){ line(ctx,-9,-13,-9,13,3.4,c); line(ctx,3,-13,3,13,3.4,c);
for(k=0;k<5;k++)line(ctx,-9,-9+k*5,3,-6+k*5,1.8,C_DIM); poly(ctx,[[3,-8],[13,-16],[11,-4]],1.6,c); disc(ctx,-3,16,2.2,C_HI);
poly(ctx,[[11,-20],[17,-14],[11,-8],[6,-14]],2,c,true); } else if(i===16){ ctx.fillStyle=C_FILL2; rr(ctx,-11,-16,22,32,3); ctx.fill();
ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-11,-16,22,32,3); ctx.stroke(); for(k=0;k<3;k++)line(ctx,5-k*5,-11,5-k*5,7,2,k?C_DIM:c);
textC(ctx,'句',0,14,'bold 11px sans-serif',c); } else if(i===17){ line(ctx,0,-16,0,-6,3,c); disc(ctx,0,-17,2.6,C_HI);
poly(ctx,[[-15,-6],[15,-6],[0,16]],w,c,true); arc(ctx,0,-3,12,0.2,1.4,3,C_HI); arc(ctx,0,-3,12,1.8,3.0,3,C_MD);
disc(ctx,0,5,2.4,C_HI); line(ctx,-15,-6,15,-6,2.6,C_MD); } else if(i===18){ ctx.beginPath(); ctx.ellipse(0,-6,11,14,0,0,Math.PI*2);
ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); line(ctx,0,8,0,18,5,c);
for(k=0;k<5;k++){ var pa=-Math.PI/2+k*Math.PI*2/5; disc(ctx,Math.cos(pa)*5,-6+Math.sin(pa)*5,3,C_MD); }
disc(ctx,0,-6,2.6,C_HI); } else { ctx.fillStyle=C_FILL; rr(ctx,-15,-14,30,28,3); ctx.fill();
ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-15,-14,30,28,3); ctx.stroke(); line(ctx,0,-14,0,14,2,C_DIM); line(ctx,-15,0,15,0,2,C_DIM);
disc(ctx,-7,-7,3.4,C_MD); ring(ctx,7,-7,4,2,c); poly(ctx,[[-11,10],[-7,3],[-3,10]],2,c,true); disc(ctx,7,7,3,C_HI); }
ctx.restore(); }
function ogKadomatsu(ctx,x,y){ var k;
 poly(ctx,[[x-13,y],[x+13,y],[x+9,y+15],[x-9,y+15]],2.2,C_MD,true);
 for(k=-1;k<=1;k++){ var bx=x+k*7,top=y-34+Math.abs(k)*8;
   line(ctx,bx,y,bx,top,4.6,C_DIM); line(ctx,bx-3,top+10,bx+3,top+10,1.6,C_MD);
   line(ctx,bx,top+4,bx-9,top-4,1.5,C_MD); line(ctx,bx,top+4,bx+9,top-4,1.5,C_MD); }
 arc(ctx,x,y+3,12,0.1,Math.PI-0.1,2,C_MD); }
function ogScene(ctx){ var k; poly(ctx,[[118,54],[150,44],[302,44],[334,54],[326,66],[126,66]],2.6,C_DIM,true);
line(ctx,152,66,152,198,6,C_DIM); line(ctx,300,66,300,198,6,C_DIM); line(ctx,140,88,312,88,4,C_DIM); line(ctx,226,66,226,88,3,C_DIM);
ogKadomatsu(ctx,34,188); ogKadomatsu(ctx,418,188); ctx.beginPath(); ctx.ellipse(226,130,182,70,0,Math.PI,Math.PI*2);
ctx.strokeStyle=C_MD; ctx.lineWidth=4; ctx.stroke(); ctx.beginPath(); ctx.ellipse(226,130,182,70,0,Math.PI,Math.PI*2);
ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke(); for(k=0;k<9;k++){ var a=Math.PI+k*Math.PI/8;
var tx=226+Math.cos(a)*182,ty=130+Math.sin(a)*70; line(ctx,tx,ty,tx,ty+13,2.4,C_MD);
poly(ctx,[[tx-4,ty+13],[tx+4,ty+13],[tx,ty+21]],1.6,C_DIM,true); } line(ctx,196,204,256,204,3,C_MD); line(ctx,206,204,206,196,2.4,C_DIM); line(ctx,246,204,246,196,2.4,C_DIM);
ctx.beginPath(); ctx.ellipse(226,190,27,10,0,0,Math.PI*2); ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.stroke();
ctx.beginPath(); ctx.ellipse(226,176,19,8,0,0,Math.PI*2); ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=C_MD; ctx.stroke();
disc(ctx,226,163,6,C_HI); poly(ctx,[[228,158],[240,153],[234,163]],1.8,C_MD,true); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||'');
 if(kind!=='index'){ var n=parseInt(String(kind).slice(1),10)-1;
   if(!(n>=0&&n<20))n=((page._idx||0)%20+20)%20;
   ogScene(ctx);
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(18,34,224,178);
   ring(ctx,130,118,74,1.6,'rgba(125,255,158,0.45)');
   ring(ctx,130,118,62,1.2,C_FAINT);
   if(n%4===0){ for(i=0;i<14;i++)disc(ctx,44+(i*37)%176,52+(i*53)%132,1.8,C_DIM); }
   else if(n%4===1){ for(i=0;i<7;i++){ var ra=i*Math.PI/7;
     line(ctx,130+Math.cos(ra)*58,118-Math.sin(ra)*58,130+Math.cos(ra)*70,118-Math.sin(ra)*70,2,C_DIM); } }
   else if(n%4===2){ arc(ctx,130,118,68,Math.PI*0.9,Math.PI*2.05,3,C_DIM);
     for(i=0;i<5;i++)line(ctx,74+i*28,58+(i%2)*8,74+i*28,72+(i%2)*8,2.2,C_MD); }
   else { for(i=0;i<5;i++){ line(ctx,58+i*36,196,48+i*36,178,1.8,C_DIM);
     line(ctx,58+i*36,196,68+i*36,178,1.8,C_DIM); } }
   ogGlyph(ctx,n,130,118,3.05,C_HI);
   beam(ctx,300,86,196,104);
   var bw=textW(big,18)+22; ctx.fillStyle='#000000'; ctx.fillRect(338-bw/2,78,bw,30);
   textC(ctx,big,338,99,'bold 18px sans-serif',C_HI);
   line(ctx,286,122,390,122,2,C_DIM); disc(ctx,338,122,3,C_HI);
   textC(ctx,String(d.detail||''),338,152,'12px sans-serif',C_MD);
   textC(ctx,NAMES[n],226,220,'bold 14px sans-serif',C_HI);
 } else { var hot=((page._idx||0)%20+20)%20;
   ogScene(ctx);
   var bw2=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,6,bw2,28);
   textC(ctx,big,226,26,'bold 17px sans-serif',C_HI);
   for(i=0;i<20;i++){ var a=-Math.PI/2+i*Math.PI*2/20;
     var gx=226+Math.cos(a)*182,gy=130+Math.sin(a)*70,isHot=i===hot;
     if(isHot){ ring(ctx,gx,gy,27,2.4,C_HI); ring(ctx,gx,gy,32,1.2,'rgba(125,255,158,0.45)');
       beam(ctx,226,40,gx,gy-24); }
     else disc(ctx,gx,gy+19,1.8,C_DIM);
     ogGlyph(ctx,i,gx,gy,isHot?1.28:0.8,isHot?C_HI:C_MD); }
   textC(ctx,NAMES[hot],226,220,'bold 14px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
