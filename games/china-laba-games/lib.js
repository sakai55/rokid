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

var LB_NAMES=['腊八粥数数','梅花方向','腊八问答','熬粥步骤','腊八算数',
 '红枣数数','归家方向','民俗问答','做腊八蒜步骤','年货算数',
 '桂圆数数','灯笼方向','节日问答','贴窗花步骤','压岁钱算数',
 '腊梅数数','雪花方向','诗词问答','喝粥步骤','腊八记录'];
var LB_POS=[[44,44],[96,64],[150,44],[206,36],[262,36],[318,44],[372,64],[408,44],
 [48,110],[128,104],[324,104],[404,110],[64,158],[116,150],[336,150],[388,158],
 [52,196],[124,202],[328,202],[400,196]];
function lbBowl(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,-4,15,Math.PI*0.05,Math.PI*0.95,2.4,c); line(ctx,-15,-4,15,-4,2.4,c);
 ctx.save(); ctx.scale(1,0.32); ring(ctx,0,-13,15,2,c); ctx.restore();
 disc(ctx,-7,-6,2.4,c); disc(ctx,3,-7,2.2,c); disc(ctx,9,-5,1.9,c);
 line(ctx,-7,12,7,12,2.4,c); steam(ctx,-5,-12,9,c,1.8); steam(ctx,5,-12,9,c,1.8); ctx.restore(); }
function lbPlum(ctx,x,y,r,c){ for(var a=0;a<5;a++){ var t=-Math.PI/2+a*Math.PI*2/5;
  ring(ctx,x+Math.cos(t)*r*0.62,y+Math.sin(t)*r*0.62,r*0.52,2,c); }
 disc(ctx,x,y,2.2,c); disc(ctx,x-3,y-3,1.4,c); disc(ctx,x+3,y+2,1.4,c); }
function lbArrow(ctx,x,y,c){ line(ctx,x-12,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); }
function lbPlus(ctx,c){ line(ctx,13,-18,13,-8,2.8,c); line(ctx,8,-13,18,-13,2.8,c);
 line(ctx,15,-3,19,1,2.3,c); line(ctx,19,-3,15,1,2.3,c); }
function lbSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function lbDots(ctx,c){ disc(ctx,-16,-15,2.4,c); disc(ctx,16,-15,2.4,c);
 disc(ctx,-17,13,2.2,c); disc(ctx,17,13,2.2,c); disc(ctx,0,-19,2.2,c); }
function lbLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-19,0,-13,2.2,c); poly(ctx,[[-6,-13],[6,-13],[6,-10],[-6,-10]],2.1,c,true);
 ctx.save(); ctx.scale(1,0.82); ring(ctx,0,1,13,2.4,c); ctx.restore();
 arc(ctx,0,1,7,Math.PI*0.55,Math.PI*1.45,1.8,c); arc(ctx,0,1,7,-Math.PI*0.45,Math.PI*0.45,1.8,c);
 textC(ctx,'福',0,6,'bold 11px sans-serif',c);
 line(ctx,-5,13,5,13,2.2,c); line(ctx,0,13,0,19,2,c);
 line(ctx,-3,19,-4,23,1.7,c); line(ctx,3,19,4,23,1.7,c); ctx.restore(); }
function lbBook(ctx,c){ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],2.3,c,true);
 line(ctx,-8,-17,-8,17,2,c); line(ctx,-3,12,9,12,1.7,c); }
function lbDate(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(0.5);
 ctx.save(); ctx.scale(0.72,1); ring(ctx,0,0,8,2.3,c); ctx.restore();
 arc(ctx,0,-3,4,Math.PI*1.1,Math.PI*1.8,1.8,c); disc(ctx,0,5,1.6,c); ctx.restore(); }
function lbJar(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-10,-14],[10,-14],[12,12],[8,16],[-8,16],[-12,12]],2.3,c,true);
 line(ctx,-11,-14,11,-14,2.8,c); line(ctx,-11,-8,11,-8,1.8,c);
 for(var k=0;k<3;k++){ var gx=-6+k*6; arc(ctx,gx,6,4.4,Math.PI*0.9,Math.PI*2.1,1.9,c);
  line(ctx,gx,2,gx,10,1.5,c); disc(ctx,gx,12,1.6,c); } ctx.restore(); }
function lbGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  lbBowl(ctx,-2,4,1.05,c); lbDots(ctx,c);
 }else if(i===1){ line(ctx,-16,16,-4,-2,2.6,c); line(ctx,-8,6,4,-8,2.2,c);
  lbPlum(ctx,-8,-10,9,c); lbPlum(ctx,7,-2,7,c); disc(ctx,-15,-4,2.4,c); lbArrow(ctx,3,15,c);
 }else if(i===2){ lbBowl(ctx,-6,6,0.95,c); textC(ctx,'?',12,-2,'bold 17px sans-serif',c);
  disc(ctx,12,-16,2.2,c); lbPlum(ctx,-13,-13,6,c);
 }else if(i===3){ lbSteps(ctx,c); line(ctx,-2,-18,10,-6,2.6,c);
  ctx.save(); ctx.translate(-5,-15); ctx.scale(1,0.45); ring(ctx,0,0,7,2.2,c); ctx.restore();
  disc(ctx,12,-20,2.2,c);
 }else if(i===4){ lbBowl(ctx,-6,5,0.95,c); lbPlus(ctx,c);
 }else if(i===5){ lbDate(ctx,-9,-6,1,c); lbDate(ctx,4,2,1.1,c); lbDate(ctx,-6,11,0.9,c);
  lbDots(ctx,c);
 }else if(i===6){ poly(ctx,[[-16,-4],[0,-17],[16,-4]],2.6,c);
  poly(ctx,[[-11,-4],[-11,13],[11,13],[11,-4]],w,c,true);
  poly(ctx,[[-4,13],[-4,2],[4,2],[4,13]],2,c,true); disc(ctx,7,-1,2.4,c);
  lbLantern(ctx,-14,4,0.5,c); lbArrow(ctx,4,19,c);
 }else if(i===7){ lbLantern(ctx,-7,-2,0.95,c); textC(ctx,'?',13,4,'bold 16px sans-serif',c);
 }else if(i===8){ lbSteps(ctx,c); lbJar(ctx,-9,-11,0.62,c);
 }else if(i===9){ poly(ctx,[[-15,-4],[9,-4],[6,15],[-12,15]],w,c,true);
  arc(ctx,-3,-4,9,Math.PI,0,2.2,c); line(ctx,-13,4,8,4,1.8,c);
  disc(ctx,-8,-8,3,c); disc(ctx,2,-9,3,c); lbPlus(ctx,c);
 }else if(i===10){ line(ctx,0,-18,0,-6,2.4,c); line(ctx,0,-10,-10,-2,2,c); line(ctx,0,-10,10,-2,2,c);
  ring(ctx,-11,5,7.5,w,c); ring(ctx,11,5,7.5,w,c); ring(ctx,0,12,7.5,w,c);
  disc(ctx,-13,2,1.9,c); disc(ctx,9,2,1.9,c); disc(ctx,-2,9,1.9,c); lbDots(ctx,c);
 }else if(i===11){ lbLantern(ctx,-7,-3,0.95,c); lbArrow(ctx,6,16,c);
 }else if(i===12){ poly(ctx,[[-14,-15],[12,-15],[12,16],[-14,16]],w,c,true);
  line(ctx,-14,-7,12,-7,2,c); ring(ctx,-7,-11,2.4,1.9,c); ring(ctx,5,-11,2.4,1.9,c);
  textC(ctx,'八',-1,9,'bold 15px sans-serif',c);
  disc(ctx,-9,1,1.8,c); disc(ctx,7,1,1.8,c); textC(ctx,'?',15,22,'bold 13px sans-serif',c);
 }else if(i===13){ lbSteps(ctx,c); ctx.save(); ctx.translate(-8,-12); ctx.rotate(Math.PI/4);
  poly(ctx,[[-8,-8],[8,-8],[8,8],[-8,8]],2.1,c,true); ctx.restore();
  lbPlum(ctx,-8,-12,5,c);
 }else if(i===14){ poly(ctx,[[0,-17],[12,-6],[12,16],[-12,16],[-12,-6]],w,c,true);
  poly(ctx,[[-12,-6],[0,3],[12,-6]],2,c,true); ring(ctx,0,8,5,2,c);
  textC(ctx,'福',0,12,'bold 9px sans-serif',c); lbPlus(ctx,c);
 }else if(i===15){ line(ctx,-16,17,-6,0,2.8,c); line(ctx,-6,0,8,-13,2.4,c);
  line(ctx,-9,7,-17,-3,2.1,c); lbPlum(ctx,10,-14,8,c); lbPlum(ctx,-13,-8,7,c);
  lbPlum(ctx,2,4,6.5,c); lbDots(ctx,c);
 }else if(i===16){ for(k=0;k<6;k++){ var t=k*Math.PI/3;
   line(ctx,-4,-3,-4+Math.cos(t)*13,-3+Math.sin(t)*13,2.2,c);
   line(ctx,-4+Math.cos(t)*8,-3+Math.sin(t)*8,-4+Math.cos(t+0.6)*12,-3+Math.sin(t+0.6)*12,1.7,c);
   line(ctx,-4+Math.cos(t)*8,-3+Math.sin(t)*8,-4+Math.cos(t-0.6)*12,-3+Math.sin(t-0.6)*12,1.7,c); }
  disc(ctx,-4,-3,2.4,c); lbArrow(ctx,4,16,c);
 }else if(i===17){ lbBook(ctx,c); lbPlum(ctx,3,-7,6.5,c);
  line(ctx,-3,4,9,4,1.8,c); textC(ctx,'?',15,23,'bold 13px sans-serif',c);
 }else if(i===18){ lbSteps(ctx,c); lbBowl(ctx,-8,-12,0.62,c);
 }else{ lbBook(ctx,c); lbBowl(ctx,3,-5,0.72,c); }
 ctx.restore(); }
function lbScene(ctx){ var k;
 for(k=0;k<4;k++) line(ctx,0,34+k*52,452,34+k*52,1.2,C_FAINT);
 poly(ctx,[[348,14],[424,14],[424,88],[348,88]],2.2,C_DIM,true);
 line(ctx,386,14,386,88,1.7,C_DIM); line(ctx,348,51,424,51,1.7,C_DIM);
 ctx.save(); ctx.translate(367,70); ctx.rotate(Math.PI/4);
 poly(ctx,[[-13,-13],[13,-13],[13,13],[-13,13]],2,C_MD,true); ctx.restore();
 lbPlum(ctx,367,70,8,C_MD);
 for(k=0;k<8;k++) disc(ctx,356+((k*23)%60),22+((k*17)%58),1.8,C_FAINT);
 var left='粥香暖寒冬',right='梅开报新春';
 for(k=0;k<5;k++){ textC(ctx,left[k],16,62+k*19,'bold 13px sans-serif',C_DIM);
  textC(ctx,right[k],437,62+k*19,'bold 13px sans-serif',C_DIM); }
 lbLantern(ctx,96,26,0.8,C_DIM); lbLantern(ctx,356,26,0.8,C_DIM);
 poly(ctx,[[24,206],[30,176],[48,176],[54,206]],2.2,C_MD,true);
 line(ctx,27,188,51,188,1.8,C_DIM); textC(ctx,'梅',39,201,'bold 11px sans-serif',C_DIM);
 line(ctx,39,176,34,140,2.8,C_DIM); line(ctx,36,154,16,128,2.2,C_DIM); line(ctx,35,146,58,124,2.2,C_DIM);
 lbPlum(ctx,15,124,8,C_MD); lbPlum(ctx,60,120,9,C_MD); lbPlum(ctx,36,134,7,C_MD);
 disc(ctx,24,112,2.6,C_MD); disc(ctx,50,108,2.6,C_MD);
 lbJar(ctx,416,186,1.15,C_MD); textC(ctx,'蒜',416,168,'bold 11px sans-serif',C_DIM);
 line(ctx,0,206,452,206,3,C_MD); fillPoly(ctx,[[0,206],[452,206],[452,226],[0,226]],C_FILL);
 for(k=0;k<11;k++){ ctx.save(); ctx.translate(24+k*42,216); ctx.rotate(Math.PI/4);
  poly(ctx,[[-6,-6],[6,-6],[6,6],[-6,6]],1.4,C_FAINT,true); ctx.restore(); }
 lbBowl(ctx,88,196,0.72,C_MD); lbBowl(ctx,364,196,0.72,C_MD);
 lbDate(ctx,84,188,0.55,C_MD); lbDate(ctx,93,189,0.5,C_MD);
 ring(ctx,359,188,4.5,1.9,C_MD); ring(ctx,369,189,4.5,1.9,C_MD);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.8; ctx.lineJoin='round'; ctx.beginPath();
 ctx.moveTo(152,114); ctx.quadraticCurveTo(156,186,186,200); ctx.lineTo(266,200);
 ctx.quadraticCurveTo(296,186,300,114); ctx.stroke();
 ctx.fillStyle=C_FILL; ctx.beginPath(); ctx.moveTo(154,116);
 ctx.quadraticCurveTo(158,184,188,198); ctx.lineTo(264,198);
 ctx.quadraticCurveTo(294,184,298,116); ctx.closePath(); ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.8; ctx.stroke();
 ctx.save(); ctx.translate(226,112); ctx.scale(1,0.19); ring(ctx,0,0,76,2.6,C_HI);
 ctx.fillStyle=C_FILL2; ctx.beginPath(); ctx.arc(0,0,72,0,Math.PI*2); ctx.fill(); ctx.restore();
 for(k=0;k<9;k++){ var ix=172+((k*29)%108),iy=106+((k*7)%11);
  if(k%3===0)lbDate(ctx,ix,iy,0.42,C_HI); else disc(ctx,ix,iy,2.6-(k%3)*0.5,C_MD); }
 arc(ctx,152,138,15,Math.PI*0.5,Math.PI*1.5,2.6,C_MD);
 arc(ctx,300,138,15,Math.PI*1.5,Math.PI*2.5,2.6,C_MD);
 line(ctx,162,150,290,150,1.8,C_DIM); line(ctx,168,186,284,186,1.8,C_DIM);
 textC(ctx,'腊八',226,176,'bold 22px sans-serif',C_DIM);
 line(ctx,196,200,190,208,3,C_MD); line(ctx,256,200,262,208,3,C_MD);
 line(ctx,278,104,316,64,3.4,C_HI); disc(ctx,318,62,3.4,C_HI);
 ctx.save(); ctx.translate(272,108); ctx.scale(1,0.42); ring(ctx,0,0,13,2.4,C_HI); ctx.restore();
 steam(ctx,192,98,42,C_DIM,2.2); steam(ctx,226,96,50,C_MD,2.2); steam(ctx,258,98,42,C_DIM,2.2);
 for(k=0;k<10;k++) disc(ctx,120+((k*53)%212),60+((k*31)%120),1.7,C_FAINT); }
function lbWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); lbScene(ctx);
  beam(ctx,226,100,LB_POS[sel][0],LB_POS[sel][1]);
  for(i=0;i<20;i++){ var hot=i===sel; var px=LB_POS[i][0],py=LB_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); }
   lbGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  textC(ctx,'腊月初八',56,219,'bold 11px sans-serif',C_DIM); lbPlum(ctx,398,212,8,C_DIM);
  var nm=LB_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,200,nw+20,23);
  textC(ctx,nm,226,217,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  lbScene(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,72,0,Math.PI*2); ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); lbGlyph(ctx,i,112,112,2.75,C_HI);
  var nm2=LB_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=lbWrap(big||LB_NAMES[i],9),dl=lbWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
