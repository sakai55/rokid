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

var VT_NAMES=['Heart Count','Cupid Direction','Valentine Quiz','Chocolate Steps','Rose Math',
 'Candy Count','Arrow Direction','Love Quiz','Card Steps','Gift Math',
 'Balloon Count','Heart Direction','Flower Quiz','Dinner Steps','Sweet Math',
 'Ribbon Count','Cupid Arrow Direction','Date Quiz','Dance Steps','Valentine Record'];
var VT_POS=[[58,66],[140,58],[226,54],[312,58],[394,66],[58,112],[140,106],[226,102],[312,106],[394,112],
 [58,154],[140,150],[226,148],[312,150],[394,154],[58,192],[140,190],[226,188],[312,190],[394,192]];
function vtHeart(ctx,x,y,s,c,w){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(0,14);
 ctx.bezierCurveTo(-20,0,-16,-16,-7,-16); ctx.bezierCurveTo(-2,-16,0,-12,0,-9);
 ctx.bezierCurveTo(0,-12,2,-16,7,-16); ctx.bezierCurveTo(16,-16,20,0,0,14); ctx.stroke();
 ctx.restore(); }
function vtRose(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,-8,8,2.2,c); arc(ctx,0,-8,5,Math.PI*0.2,Math.PI*1.7,2,c); disc(ctx,0,-8,2,c);
 arc(ctx,-8,-13,6,Math.PI*0.8,Math.PI*1.9,1.9,c); arc(ctx,8,-13,6,Math.PI*1.1,Math.PI*2.2,1.9,c);
 line(ctx,0,0,-2,16,2.4,c); poly(ctx,[[-2,8],[-13,4],[-4,14]],2,c,true);
 poly(ctx,[[-1,12],[10,8],[2,17]],2,c,true); ctx.restore(); }
function vtCandy(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,0,9,2.3,c); arc(ctx,0,0,5.5,Math.PI*0.3,Math.PI*1.5,1.9,c); disc(ctx,0,0,2,c);
 poly(ctx,[[-9,-3],[-19,-9],[-16,0],[-19,9],[-9,3]],2.1,c,true);
 poly(ctx,[[9,-3],[19,-9],[16,0],[19,9],[9,3]],2.1,c,true); ctx.restore(); }
function vtGift(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-14,-4],[14,-4],[14,15],[-14,15]],2.3,c,true);
 poly(ctx,[[-17,-12],[17,-12],[17,-4],[-17,-4]],2.3,c,true); line(ctx,0,-12,0,15,2,c);
 arc(ctx,-6,-16,6,Math.PI*0.9,Math.PI*2.1,2.1,c); arc(ctx,6,-16,6,Math.PI*0.9,Math.PI*2.1,2.1,c);
 disc(ctx,0,-14,2.4,c); ctx.restore(); }
function vtBow(ctx,x,y,s,c,ang){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(ang||0);
 arc(ctx,-6,0,17,Math.PI*0.62,Math.PI*1.38,2.6,c);
 line(ctx,-12,-14,-12,14,1.7,c); line(ctx,-12,0,16,0,2.4,c);
 poly(ctx,[[12,-5],[20,0],[12,5]],2.2,c,true);
 poly(ctx,[[-12,0],[-19,-6],[-17,0],[-19,6]],2,c,true); disc(ctx,-6,-16,2.2,c); ctx.restore(); }
function vtSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function vtPlus(ctx,c){ line(ctx,12,-18,12,-8,2.6,c); line(ctx,7,-13,17,-13,2.6,c);
 line(ctx,15,-3,19,1,2.2,c); line(ctx,19,-3,15,1,2.2,c); }
function vtEnv(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-17,-11],[17,-11],[17,12],[-17,12]],2.3,c,true);
 poly(ctx,[[-17,-11],[0,3],[17,-11]],2.1,c); line(ctx,-17,12,-5,1,1.7,c); line(ctx,17,12,5,1,1.7,c);
 ctx.restore(); }
function vtDots(ctx,c){ disc(ctx,-17,-16,2.4,c); disc(ctx,17,-15,2.2,c); disc(ctx,-18,14,2.2,c); }
function vtGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  vtHeart(ctx,-3,-2,0.95,c,2.5); disc(ctx,13,-14,2.6,c); disc(ctx,17,-4,2.3,c); disc(ctx,12,7,2.5,c);
  disc(ctx,-16,13,2.2,c); textC(ctx,'3',-3,3,'bold 13px sans-serif',c);
 }else if(i===1){ vtBow(ctx,-2,0,1,c,-0.35); vtHeart(ctx,13,-14,0.42,c,3);
  line(ctx,-16,15,-6,15,2,c); line(ctx,-16,15,-16,9,2,c);
 }else if(i===2){ vtHeart(ctx,-4,-3,0.9,c,2.5); textC(ctx,'?',13,12,'bold 17px sans-serif',c);
  disc(ctx,-17,-16,2.3,c); disc(ctx,16,-16,2.3,c);
 }else if(i===3){ vtSteps(ctx,c); poly(ctx,[[-17,-18],[-6,-18],[-6,-8],[-17,-8]],2.1,c,true);
  line(ctx,-17,-13,-6,-13,1.7,c); line(ctx,-11,-18,-11,-8,1.7,c);
 }else if(i===4){ vtRose(ctx,-5,1,1,c); vtPlus(ctx,c);
 }else if(i===5){ vtCandy(ctx,-2,-4,0.92,c); disc(ctx,-14,13,2.6,c); disc(ctx,-3,15,2.3,c); disc(ctx,9,13,2.6,c);
 }else if(i===6){ line(ctx,-16,14,12,-12,2.8,c); poly(ctx,[[4,-15],[17,-16],[13,-3]],2.3,c,true);
  poly(ctx,[[-16,14],[-19,4],[-10,8]],2.1,c,true); poly(ctx,[[-16,14],[-6,16],[-10,7]],2.1,c,true);
  vtHeart(ctx,13,12,0.45,c,3);
 }else if(i===7){ vtEnv(ctx,-3,-2,0.95,c); vtHeart(ctx,-3,-4,0.4,c,3.2);
  textC(ctx,'?',15,16,'bold 15px sans-serif',c);
 }else if(i===8){ poly(ctx,[[-16,-16],[6,-16],[6,10],[-16,10]],w,c,true);
  vtHeart(ctx,-5,-6,0.5,c,3); line(ctx,-12,4,0,4,1.8,c); line(ctx,-12,8,-3,8,1.8,c);
  poly(ctx,[[2,16],[10,16],[10,9],[18,9],[18,2]],2.2,c);
 }else if(i===9){ vtGift(ctx,-4,1,0.95,c); vtPlus(ctx,c);
 }else if(i===10){ vtHeart(ctx,-5,-7,0.85,c,2.5); poly(ctx,[[-8,7],[-2,7],[-5,12]],2,c,true);
  line(ctx,-5,12,-8,19,1.9,c); disc(ctx,13,-15,2.6,c); disc(ctx,17,-5,2.3,c); disc(ctx,12,6,2.5,c);
 }else if(i===11){ vtHeart(ctx,-6,0,0.9,c,2.5); line(ctx,2,2,15,2,2.6,c);
  poly(ctx,[[11,-3],[19,2],[11,7]],2.2,c,true); disc(ctx,-16,-16,2.3,c);
 }else if(i===12){ for(k=0;k<6;k++){ var a=k*Math.PI/3;
   ring(ctx,Math.cos(a)*10,-4+Math.sin(a)*10,6.5,2.1,c); }
  disc(ctx,0,-4,3.4,c); line(ctx,0,8,-2,18,2.3,c);
  poly(ctx,[[-2,13],[-13,9],[-4,18]],2,c,true); textC(ctx,'?',16,16,'bold 15px sans-serif',c);
 }else if(i===13){ arc(ctx,-4,-2,15,Math.PI,0,w,c); line(ctx,-19,-2,11,-2,w,c);
  disc(ctx,-4,-19,3.4,c); vtHeart(ctx,-4,-9,0.38,c,3.4);
  poly(ctx,[[-16,5],[8,5],[5,11],[-13,11]],2,c,true); steam(ctx,-11,-14,10,c,1.8);
  poly(ctx,[[8,17],[15,17],[15,10],[20,10]],2.1,c);
 }else if(i===14){ vtCandy(ctx,-6,-3,0.85,c); vtPlus(ctx,c); disc(ctx,-14,14,2.4,c);
 }else if(i===15){ arc(ctx,-9,-6,9,Math.PI*0.85,Math.PI*2.15,2.3,c);
  arc(ctx,9,-6,9,Math.PI*0.85,Math.PI*2.15,2.3,c); disc(ctx,0,-5,3.6,c);
  poly(ctx,[[-3,0],[-13,16],[-5,15],[-1,7]],2.1,c,true);
  poly(ctx,[[3,0],[13,16],[5,15],[1,7]],2.1,c,true);
  disc(ctx,-17,-16,2.4,c); disc(ctx,17,-16,2.2,c); disc(ctx,0,-18,2.4,c);
 }else if(i===16){ vtBow(ctx,-4,2,1.02,c,-0.55); vtHeart(ctx,14,-13,0.5,c,3);
  disc(ctx,-17,15,2.3,c); line(ctx,-17,15,-8,15,1.8,c);
 }else if(i===17){ poly(ctx,[[-15,-13],[15,-13],[15,16],[-15,16]],w,c,true);
  line(ctx,-15,-5,15,-5,2,c); line(ctx,-8,-17,-8,-9,2.6,c); line(ctx,8,-17,8,-9,2.6,c);
  vtHeart(ctx,-6,6,0.5,c,3); textC(ctx,'?',10,13,'bold 14px sans-serif',c);
 }else if(i===18){ vtSteps(ctx,c);
  arc(ctx,-12,-12,5.5,Math.PI*1.05,Math.PI*1.95,2,c); disc(ctx,-16,-17,1.7,c); disc(ctx,-12,-19,1.7,c); disc(ctx,-8,-17,1.7,c);
  ring(ctx,13,-16,4.5,2,c); line(ctx,17,-16,17,-6,2.2,c); poly(ctx,[[17,-6],[21,-4],[17,-1]],1.9,c,true);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  vtHeart(ctx,3,-7,0.55,c,3); vtRose(ctx,3,9,0.55,c); }
 ctx.restore(); }
function vtSky(ctx){ var k;
 vtHeart(ctx,226,104,4.6,'rgba(64,255,94,0.30)',0.55);
 vtHeart(ctx,226,104,3.9,'rgba(64,255,94,0.16)',0.5);
 arc(ctx,226,104,86,Math.PI*0.15,Math.PI*0.85,1.6,C_FAINT);
 for(k=0;k<24;k++){ var hx=18+((k*67)%416),hy=14+((k*41)%188);
  if(k%3===0)vtHeart(ctx,hx,hy,0.32,C_FAINT,3.4); else disc(ctx,hx,hy,1.7,C_FAINT); }
 vtBow(ctx,34,28,0.85,C_DIM,-0.5); vtHeart(ctx,66,14,0.5,C_MD,3);
 vtRose(ctx,22,196,1.05,C_DIM); vtRose(ctx,44,204,0.8,C_DIM); vtRose(ctx,430,196,1.05,C_DIM);
 vtRose(ctx,408,204,0.8,C_DIM);
 poly(ctx,[[386,24],[424,24],[424,44],[386,44]],1.9,C_DIM,true);
 poly(ctx,[[386,24],[405,38],[424,24]],1.7,C_DIM); vtHeart(ctx,405,36,0.36,C_MD,3.4);
 poly(ctx,[[24,44],[58,44],[58,62],[24,62]],1.9,C_DIM,true);
 line(ctx,24,53,58,53,1.5,C_DIM); line(ctx,36,44,36,62,1.5,C_DIM); line(ctx,47,44,47,62,1.5,C_DIM);
 disc(ctx,30,48,2,C_MD); disc(ctx,52,57,2,C_MD);
 line(ctx,8,218,444,218,2.6,C_MD);
 for(k=0;k<10;k++)vtHeart(ctx,36+k*42,222,0.3,C_FAINT,3.4); }
function vtWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); vtSky(ctx);
  for(i=0;i<20;i++)line(ctx,VT_POS[i][0],VT_POS[i][1]+20,226,204,1.2,'rgba(64,255,94,0.22)');
  disc(ctx,226,204,4,C_MD); vtHeart(ctx,226,196,0.5,C_HI,3);
  for(i=0;i<20;i++){ var hot=i===sel; var px=VT_POS[i][0],py=VT_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,196,px,py+24); }
   vtGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  var nm=VT_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  vtSky(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); vtGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=VT_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=vtWrap(big||VT_NAMES[i],16),dl=vtWrap(detail,19); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
