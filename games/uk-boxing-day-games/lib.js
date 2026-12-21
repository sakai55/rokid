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

var BD_NAMES=['Sale Count','Cracker Direction','Boxing Quiz','Leftover Steps','Pudding Math',
 'Walk Count','Darts Direction','Winter Quiz','Board Steps','Sale Math',
 'Robin Count','Sledge Direction','Football Quiz','Roast Steps','Leftover Math',
 'Snow Count','Panto Direction','Panto Quiz','Walk Steps','Boxing Day Record'];
var BD_POS=[[58,66],[140,58],[226,54],[312,58],[394,66],[58,112],[140,106],[226,102],[312,106],[394,112],
 [58,154],[140,150],[226,148],[312,150],[394,154],[58,192],[140,190],[226,188],[312,190],[394,192]];
function bdTag(ctx,c){ poly(ctx,[[-13,-13],[10,-13],[17,-4],[4,15],[-13,6]],2.3,c,true);
 ring(ctx,-7,-7,3.6,2,c); textC(ctx,'%',3,7,'bold 15px sans-serif',c); }
function bdCracker(ctx,c,arrow){ poly(ctx,[[-19,-5],[-9,-11],[-9,11],[-19,5]],2.2,c,true);
 poly(ctx,[[19,-5],[9,-11],[9,11],[19,5]],2.2,c,true); poly(ctx,[[-9,-11],[9,-11],[9,11],[-9,11]],2.3,c,true);
 line(ctx,-3,-11,-3,11,1.7,c); line(ctx,4,-11,4,11,1.7,c); disc(ctx,0,0,3,c);
 if(arrow){ line(ctx,6,15,18,15,2.4,c); poly(ctx,[[15,10],[21,15],[15,20]],2.2,c,true); } }
function bdSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function bdPlus(ctx,c){ line(ctx,11,-17,11,-7,2.6,c); line(ctx,6,-12,16,-12,2.6,c);
 line(ctx,15,-2,19,2,2.2,c); line(ctx,19,-2,15,2,2.2,c); }
function bdGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  bdTag(ctx,c); disc(ctx,-16,-15,2.6,c); disc(ctx,16,14,2.6,c); disc(ctx,-17,12,2.2,c);
 }else if(i===1){ bdCracker(ctx,c,true); disc(ctx,-14,-16,2.2,c); disc(ctx,2,-18,2.4,c);
 }else if(i===2){ poly(ctx,[[-13,12],[-13,-6],[13,-6],[13,12]],w,c,true); line(ctx,-13,-6,13,12,1.7,c);
  line(ctx,13,-6,-13,12,1.7,c); line(ctx,-16,-12,16,-12,3,c); line(ctx,-16,-12,-16,-18,2.2,c); line(ctx,16,-12,16,-18,2.2,c);
  textC(ctx,'?',0,8,'bold 15px sans-serif',c); }else if(i===3){ bdSteps(ctx,c);
  arc(ctx,-12,-14,8,Math.PI,0,2,c); line(ctx,-20,-14,-4,-14,2,c); disc(ctx,-12,-18,2.4,c);
 }else if(i===4){ arc(ctx,0,-2,16,Math.PI,0,w,c); line(ctx,-16,-2,16,-2,w,c);
  wave(ctx,2,-16,16,c,2,4); disc(ctx,0,-19,4,c); line(ctx,0,-15,2,-22,2,c);
  poly(ctx,[[-13,8],[13,8],[9,16],[-9,16]],2,c,true); bdPlus(ctx,c);
 }else if(i===5){ for(k=0;k<3;k++){ var fx=-13+k*13,fy=10-k*10;
   arc(ctx,fx,fy,6,Math.PI*1.05,Math.PI*1.95,2.2,c); disc(ctx,fx-4,fy-8,1.8,c); disc(ctx,fx,fy-10,1.8,c); disc(ctx,fx+4,fy-8,1.8,c); }
 }else if(i===6){ ring(ctx,-3,-2,16,w,c); ring(ctx,-3,-2,10,2,c); ring(ctx,-3,-2,4.5,2,c); disc(ctx,-3,-2,2,c);
  line(ctx,2,-7,17,-19,2.4,c); poly(ctx,[[17,-19],[10,-19],[15,-12]],2.2,c,true);
  line(ctx,6,10,18,16,2.2,c); poly(ctx,[[18,16],[11,16],[15,9]],2,c,true);
 }else if(i===7){ for(k=0;k<6;k++){ var a=k*Math.PI/3;
   line(ctx,0,0,Math.cos(a)*16,Math.sin(a)*16,2.2,c);
   line(ctx,Math.cos(a)*11,Math.sin(a)*11,Math.cos(a+0.5)*15,Math.sin(a+0.5)*15,1.7,c); }
  textC(ctx,'?',0,6,'bold 14px sans-serif',c); }else if(i===8){
  poly(ctx,[[-16,-16],[16,-16],[16,16],[-16,16]],w,c,true); line(ctx,-16,0,16,0,1.8,c); line(ctx,0,-16,0,16,1.8,c);
  disc(ctx,-8,-8,2.6,c); disc(ctx,8,8,2.6,c); disc(ctx,8,-8,2,c); disc(ctx,-8,8,2,c);
  poly(ctx,[[-4,16],[6,16],[6,8],[14,8]],2,c);
 }else if(i===9){ bdTag(ctx,c); bdPlus(ctx,c); }else if(i===10){
  arc(ctx,-2,0,15,Math.PI*0.85,Math.PI*2.1,w,c); line(ctx,-16,7,11,7,w,c);
  ring(ctx,12,-10,8,w,c); disc(ctx,14,-12,1.9,c); poly(ctx,[[19,-11],[28,-8],[19,-5]],2.2,c,true);
  arc(ctx,-4,1,9,Math.PI*0.1,Math.PI*0.95,2,c); poly(ctx,[[-15,-4],[-26,-12],[-22,2]],2.2,c,true);
  line(ctx,-2,8,-2,16,2.2,c); line(ctx,6,8,6,16,2.2,c); disc(ctx,-20,-16,2.4,c); disc(ctx,-8,-19,2.2,c);
 }else if(i===11){ poly(ctx,[[-20,8],[14,8],[22,-2],[16,-3],[10,3],[-20,3]],w,c,true);
  line(ctx,-14,3,-14,-7,2.2,c); line(ctx,4,3,4,-7,2.2,c); line(ctx,-18,-7,10,-7,2.6,c);
  line(ctx,10,-7,18,-13,2.2,c); line(ctx,-22,15,22,15,1.8,c); disc(ctx,-16,-15,2.2,c); disc(ctx,0,-17,2.4,c);
 }else if(i===12){ ring(ctx,0,0,17,w,c); poly(ctx,[[-6,-6],[6,-6],[9,4],[0,10],[-9,4]],2.1,c,true);
  line(ctx,-6,-6,-14,-13,1.8,c); line(ctx,6,-6,14,-13,1.8,c); line(ctx,-9,4,-16,8,1.8,c); line(ctx,9,4,16,8,1.8,c);
  textC(ctx,'?',0,5,'bold 11px sans-serif',c); }else if(i===13){
  arc(ctx,0,2,17,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-17,4,17,4,w,c);
  arc(ctx,-3,-6,10,Math.PI*1.1,Math.PI*1.8,1.8,c); line(ctx,13,-8,22,-14,2.6,c); disc(ctx,24,-15,4,c);
  poly(ctx,[[-15,10],[15,10],[11,17],[-11,17]],2,c,true); steam(ctx,-7,-16,12,c,1.9); steam(ctx,5,-18,13,c,1.9);
 }else if(i===14){ poly(ctx,[[-17,-4],[17,-4],[12,13],[-12,13]],w,c,true);
  arc(ctx,0,-4,13,Math.PI,0,w,c); line(ctx,-17,4,16,4,1.8,c); disc(ctx,-6,-11,3,c); disc(ctx,7,-9,2.6,c); bdPlus(ctx,c);
 }else if(i===15){ for(k=0;k<7;k++) disc(ctx,-16+((k*13)%33),-15+((k*17)%31),2.6-(k%3)*0.5,c);
  arc(ctx,0,16,18,Math.PI,0,2.2,c); line(ctx,-18,16,18,16,2,c);
 }else if(i===16){ arc(ctx,-4,-6,13,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-17,-4,9,-4,w,c);
  disc(ctx,-9,-8,2.2,c); disc(ctx,1,-8,2.2,c); arc(ctx,-4,2,7,Math.PI*0.15,Math.PI*0.85,2.2,c);
  poly(ctx,[[-14,-16],[6,-16],[-4,-27]],2.2,c,true); disc(ctx,-4,-29,3,c);
  line(ctx,8,12,19,4,2.5,c); poly(ctx,[[13,2],[21,2],[19,10]],2.2,c,true);
 }else if(i===17){ arc(ctx,0,-4,14,Math.PI*0.95,Math.PI*2.05,w,c); line(ctx,-14,-2,14,-2,w,c);
  disc(ctx,-6,-7,2.2,c); disc(ctx,6,-7,2.2,c); arc(ctx,0,5,7,Math.PI*0.15,Math.PI*0.85,2.2,c);
  poly(ctx,[[-12,-15],[12,-15],[0,-27]],2.2,c,true); textC(ctx,'?',0,16,'bold 15px sans-serif',c);
 }else if(i===18){ bdSteps(ctx,c); for(k=0;k<2;k++){ arc(ctx,-13+k*13,-13+k*2,5,Math.PI*1.05,Math.PI*1.95,2,c); }
 }else{ poly(ctx,[[-12,-17],[13,-17],[13,17],[-12,17]],w,c,true); line(ctx,-7,-17,-7,17,2,c);
  ctx.save(); ctx.translate(3,-6); ctx.scale(0.55,0.55); bdCracker(ctx,c,false); ctx.restore();
  ctx.save(); ctx.translate(3,10); ctx.scale(0.55,0.55); bdTag(ctx,c); ctx.restore(); }
 ctx.restore(); }
function bdStreet(ctx){ var k,s; for(s=0;s<4;s++){ var x=18+s*110;
  poly(ctx,[[x,96],[x,34],[x+96,34],[x+96,96]],2,C_DIM);
  poly(ctx,[[x+8,42],[x+88,42],[x+88,58],[x+8,58]],1.9,C_DIM,true);
  textC(ctx,'SALE',x+48,54,'bold 13px sans-serif',C_MD);
  poly(ctx,[[x+10,66],[x+42,66],[x+42,92],[x+10,92]],1.7,C_FAINT,true);
  poly(ctx,[[x+54,66],[x+86,66],[x+86,92],[x+54,92]],1.7,C_FAINT,true);
  line(ctx,x+26,66,x+26,92,1.3,C_FAINT); line(ctx,x+70,66,x+70,92,1.3,C_FAINT); }
 poly(ctx,[[226,6],[240,30],[232,30],[248,52],[204,52],[220,30],[212,30]],2,C_DIM,true);
 disc(ctx,226,4,3.4,C_HI); disc(ctx,220,34,2.4,C_MD); disc(ctx,234,42,2.4,C_MD); disc(ctx,226,24,2.2,C_MD);
 for(k=0;k<26;k++) disc(ctx,16+((k*61)%420),16+((k*43)%196),1.7,C_FAINT);
 for(k=0;k<2;k++){ var lx=k?436:16; line(ctx,lx,214,lx,120,2.6,C_DIM); ring(ctx,lx,112,8,2.2,C_MD); disc(ctx,lx,112,3,C_HI); }
 line(ctx,8,218,444,218,2.8,C_MD); for(k=0;k<10;k++) line(ctx,34+k*44,218,22+k*44,226,1.4,C_FAINT);
 arc(ctx,70,222,52,Math.PI,0,1.8,C_FAINT); arc(ctx,382,222,52,Math.PI,0,1.8,C_FAINT); }
function bdWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); bdStreet(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=BD_POS[i][0],py=BD_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,226,12,px,py-30); }
   bdGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  var nm=BD_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  bdStreet(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); bdGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=BD_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=bdWrap(big||BD_NAMES[i],16),dl=bdWrap(detail,19); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
