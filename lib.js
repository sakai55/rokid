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

var QX_NAMES=['喜鹊数数','鹊桥方向','七夕问答','穿针步骤','七夕算数',
 '星河数数','牛郎方向','织女问答','做巧果步骤','葡萄算数',
 '荷花数数','银河方向','乞巧问答','拜织女步骤','月老算数',
 '流星数数','牵牛方向','诗词问答','晒书步骤','七夕记录'];
var QX_POS=[[52,104],[91,78],[129,60],[168,48],[207,42],[245,42],[284,48],[323,60],
 [361,78],[400,104],[414,140],[372,158],[330,168],[288,175],[246,178],[204,178],
 [162,175],[120,168],[78,158],[36,140]];
function qxStar(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-14],[3,-3],[14,0],[3,3],[0,14],[-3,3],[-14,0],[-3,-3]],2.1,c,true);
 disc(ctx,0,0,2.2,c); ctx.restore(); }
function qxMagpie(ctx,x,y,s,c,flip){ ctx.save(); ctx.translate(x,y); ctx.scale(s*flip,s);
 ctx.save(); ctx.rotate(-0.35); ctx.scale(1.35,0.8); ring(ctx,0,0,10,2.3,c); ctx.restore();
 ring(ctx,11,-8,6.5,2.3,c); poly(ctx,[[16,-9],[24,-6],[16,-3]],2.1,c,true);
 disc(ctx,12,-9,1.9,c);
 arc(ctx,-1,-1,8,Math.PI*1.05,Math.PI*1.95,2,c);
 line(ctx,-6,2,4,-4,1.8,c); line(ctx,-4,5,6,0,1.7,c);
 line(ctx,-11,5,-24,16,2.6,c); line(ctx,-8,8,-18,19,2.3,c); line(ctx,-13,2,-26,9,2.2,c);
 line(ctx,2,9,2,15,2,c); line(ctx,7,8,8,14,2,c);
 line(ctx,-2,15,6,15,1.9,c); ctx.restore(); }
function qxGrape(ctx,x,y,s,c){ var k,r; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-14,3,-20,2.4,c);
 poly(ctx,[[3,-19],[14,-23],[16,-14],[6,-12]],2.1,c,true);
 line(ctx,6,-17,13,-19,1.6,c);
 var rows=[[-8,-8,0,-9,8,-8],[-12,0,-4,0,4,0,12,0],[-8,8,0,9,8,8],[0,16]];
 for(r=0;r<rows.length;r++) for(k=0;k<rows[r].length;k+=2)
  ring(ctx,rows[r][k],rows[r][k+1],5.6,2.1,c);
 disc(ctx,-8,-8,1.7,c); disc(ctx,4,0,1.7,c); disc(ctx,0,16,1.7,c); ctx.restore(); }
function qxLotus(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-16],[6,-4],[4,8],[-4,8],[-6,-4]],2.3,c,true);
 poly(ctx,[[-16,-8],[-7,-2],[-4,8],[-13,7],[-17,0]],2.1,c,true);
 poly(ctx,[[16,-8],[7,-2],[4,8],[13,7],[17,0]],2.1,c,true);
 line(ctx,0,-13,0,6,1.7,c); disc(ctx,0,-2,2,c);
 arc(ctx,0,10,17,Math.PI*0.08,Math.PI*0.92,2.2,c);
 wave(ctx,18,-20,20,c,1.9,3); ctx.restore(); }
function qxMoon(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,0,14,Math.PI*0.42,Math.PI*1.58,2.6,c);
 arc(ctx,6,0,11,Math.PI*0.5,Math.PI*1.5,2.2,c);
 disc(ctx,-8,-13,2,c); disc(ctx,-12,8,1.8,c); ctx.restore(); }
function qxLoom(ctx,c){ var k,w=2.3;
 poly(ctx,[[-17,-14],[17,-14],[17,14],[-17,14]],w,c,true);
 line(ctx,-17,-6,17,-6,2,c); line(ctx,-17,6,17,6,2,c);
 for(k=0;k<6;k++) line(ctx,-13+k*5.2,-14,-13+k*5.2,14,1.5,c);
 poly(ctx,[[-9,0],[2,-4],[11,0],[2,4]],2.1,c,true); disc(ctx,2,0,2,c);
 ring(ctx,20,-16,5,2,c); line(ctx,17,-12,20,-11,1.8,c);
 line(ctx,-17,14,-20,19,2.2,c); line(ctx,17,14,20,19,2.2,c); }
function qxBook(ctx,c){ var w=2.3;
 poly(ctx,[[0,-12],[-16,-16],[-16,13],[0,9]],w,c,true);
 poly(ctx,[[0,-12],[16,-16],[16,13],[0,9]],w,c,true);
 line(ctx,0,-12,0,9,2,c);
 line(ctx,-12,-9,-4,-7,1.7,c); line(ctx,-12,-3,-4,-1,1.7,c); line(ctx,-12,3,-4,5,1.7,c);
 line(ctx,4,-7,12,-9,1.7,c); line(ctx,4,-1,12,-3,1.7,c); line(ctx,4,5,12,3,1.7,c); }
function qxOx(ctx,c){ var w=2.3;
 arc(ctx,-14,-10,8,Math.PI*0.85,Math.PI*1.95,2.6,c);
 arc(ctx,14,-10,8,Math.PI*1.05,Math.PI*2.15,2.6,c);
 poly(ctx,[[-11,-12],[11,-12],[13,4],[7,16],[-7,16],[-13,4]],w,c,true);
 poly(ctx,[[-12,-4],[-20,-8],[-18,2],[-12,3]],2.1,c,true);
 poly(ctx,[[12,-4],[20,-8],[18,2],[12,3]],2.1,c,true);
 disc(ctx,-6,-3,2.1,c); disc(ctx,6,-3,2.1,c);
 arc(ctx,0,9,7,Math.PI*0.08,Math.PI*0.92,2.1,c);
 disc(ctx,-4,9,1.9,c); disc(ctx,4,9,1.9,c);
 ring(ctx,0,17,4.5,2,c); disc(ctx,0,-14,2.4,c); }
function qxPastry(ctx,c){ var k;
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  ring(ctx,Math.cos(a)*11,Math.sin(a)*11,6,2.1,c); }
 ring(ctx,0,0,9,2.3,c); disc(ctx,0,0,3,c);
 for(k=0;k<5;k++){ var a2=-Math.PI/2+k*Math.PI*2/5;
  disc(ctx,Math.cos(a2)*6,Math.sin(a2)*6,1.6,c); } }
function qxArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function qxPlus(ctx,c){ line(ctx,13,-19,13,-9,2.9,c); line(ctx,8,-14,18,-14,2.9,c);
 line(ctx,9,-3,17,-3,2.6,c); disc(ctx,20,-14,1.7,c); }
function qxSteps(ctx,c){ poly(ctx,[[-19,17],[-19,7],[-7,7],[-7,-2],[5,-2],[5,-11],[19,-11]],2.3,c);
 disc(ctx,-13,2,2.6,c); disc(ctx,-1,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-19,17,19,17,1.8,c); }
function qxDots(ctx,c){ disc(ctx,-15,-16,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-16,2.5,c); }
function qxGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  qxMagpie(ctx,-5,-2,0.85,c,1); qxMagpie(ctx,10,9,0.55,c,-1); qxDots(ctx,c);
 }else if(i===1){ arc(ctx,0,10,20,Math.PI*1.08,Math.PI*1.92,2.6,c);
  arc(ctx,0,16,20,Math.PI*1.1,Math.PI*1.9,2,c);
  for(k=0;k<5;k++){ var a=Math.PI*(1.18+k*0.16);
   line(ctx,Math.cos(a)*20,10+Math.sin(a)*20,Math.cos(a)*20,16+Math.sin(a)*20,1.8,c); }
  qxMagpie(ctx,-9,-9,0.5,c,1); qxMagpie(ctx,10,-10,0.5,c,1); qxArrow(ctx,0,17,c);
 }else if(i===2){ qxStar(ctx,-6,-4,1.05,c); qxStar(ctx,11,7,0.6,c);
  arc(ctx,-16,14,14,Math.PI*1.15,Math.PI*1.75,1.9,c);
  textC(ctx,'?',15,-10,'bold 17px sans-serif',c);
 }else if(i===3){ qxSteps(ctx,c);
  line(ctx,-16,-18,8,0,2.8,c); ring(ctx,-15,-17,4,2.2,c);
  poly(ctx,[[-18,-12],[-8,-20],[2,-14],[12,-20]],1.9,c);
  disc(ctx,14,-20,2.2,c);
 }else if(i===4){ qxStar(ctx,-10,-2,0.95,c); qxStar(ctx,6,9,0.65,c);
  poly(ctx,[[-4,4],[0,0],[4,4],[0,10]],1.9,c);
  line(ctx,-16,17,6,17,2.2,c); qxPlus(ctx,c);
 }else if(i===5){ poly(ctx,[[-19,12],[-4,-18],[10,-18],[-5,12]],2.1,c,true);
  poly(ctx,[[-9,12],[6,-18],[19,-18],[4,12]],1.8,c,true);
  qxStar(ctx,-6,-8,0.55,c); qxStar(ctx,4,2,0.5,c); disc(ctx,-11,4,2,c);
  disc(ctx,10,-12,2,c); qxDots(ctx,c);
 }else if(i===6){ poly(ctx,[[-13,-14],[1,-14],[-6,-21]],2.4,c,true);
  ring(ctx,-6,-9,5.5,2.2,c); line(ctx,-6,-3,-6,9,2.7,c);
  line(ctx,-6,1,-16,-5,2.3,c); line(ctx,-6,1,4,-6,2.3,c);
  disc(ctx,-17,-6,3.4,c); disc(ctx,5,-7,3.4,c);
  line(ctx,-6,9,-12,17,2.4,c); line(ctx,-6,9,0,17,2.4,c);
  line(ctx,-18,-12,8,-16,2,c); qxArrow(ctx,4,18,c);
 }else if(i===7){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); qxLoom(ctx,c); ctx.restore();
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===8){ qxSteps(ctx,c); ctx.save(); ctx.translate(-11,-13); ctx.scale(0.55,0.55);
  qxPastry(ctx,c); ctx.restore(); disc(ctx,15,-17,2.2,c);
 }else if(i===9){ qxGrape(ctx,-6,2,0.95,c); qxPlus(ctx,c);
 }else if(i===10){ qxLotus(ctx,-4,2,0.95,c); qxLotus(ctx,13,10,0.5,c); qxDots(ctx,c);
 }else if(i===11){ arc(ctx,-4,-4,15,Math.PI*0.7,Math.PI*2.15,2.4,c);
  arc(ctx,-4,-4,9,Math.PI*1.1,Math.PI*2.6,2.1,c);
  qxStar(ctx,-4,-4,0.55,c); disc(ctx,9,-15,2.2,c); disc(ctx,-17,6,2,c);
  disc(ctx,12,4,2,c); qxArrow(ctx,0,18,c);
 }else if(i===12){ qxMoon(ctx,-9,-7,0.85,c);
  line(ctx,2,14,17,-8,2.8,c); ring(ctx,16,-9,4,2.2,c);
  poly(ctx,[[0,16],[6,8],[12,14],[18,6]],1.9,c);
  textC(ctx,'?',17,15,'bold 15px sans-serif',c);
 }else if(i===13){ qxSteps(ctx,c);
  poly(ctx,[[-16,-4],[-6,-4],[-8,3],[-14,3]],2.2,c,true);
  line(ctx,-13,3,-13,7,2.1,c); line(ctx,-9,3,-9,7,2.1,c);
  line(ctx,-14,-4,-14,-13,2.2,c); line(ctx,-11,-4,-11,-15,2.2,c); line(ctx,-8,-4,-8,-13,2.2,c);
  steam(ctx,-11,-15,9,c,1.9); qxStar(ctx,13,-15,0.5,c);
 }else if(i===14){ ring(ctx,-4,-8,9,w,c);
  poly(ctx,[[-13,-14],[5,-14],[1,-20],[-9,-20]],2.2,c,true);
  disc(ctx,-7,-9,1.8,c); disc(ctx,-1,-9,1.8,c);
  poly(ctx,[[-11,-2],[-8,12],[-4,17],[0,12],[3,-2]],2.1,c,true);
  line(ctx,-8,2,-7,11,1.6,c); line(ctx,-4,3,-4,14,1.6,c); line(ctx,0,2,-1,11,1.6,c);
  poly(ctx,[[4,8],[10,3],[15,8],[10,13]],1.9,c);
  ring(ctx,16,8,3.6,2,c); qxPlus(ctx,c);
 }else if(i===15){ qxStar(ctx,-11,-11,0.7,c);
  line(ctx,-6,-6,8,8,2.4,c); line(ctx,-11,-4,3,10,2,c); line(ctx,-4,-11,10,3,2,c);
  qxStar(ctx,11,12,0.5,c); line(ctx,7,8,16,16,2,c);
  disc(ctx,-16,8,2.2,c); disc(ctx,14,-14,2.2,c); qxDots(ctx,c);
 }else if(i===16){ ctx.save(); ctx.translate(-2,-4); ctx.scale(0.9,0.9); qxOx(ctx,c); ctx.restore();
  qxArrow(ctx,1,18,c);
 }else if(i===17){ ctx.save(); ctx.translate(-4,1); ctx.scale(0.95,0.95); qxBook(ctx,c); ctx.restore();
  qxStar(ctx,-15,-14,0.45,c);
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===18){ qxSteps(ctx,c); ctx.save(); ctx.translate(-10,-13); ctx.scale(0.6,0.6);
  qxBook(ctx,c); ctx.restore();
  ring(ctx,13,-15,5.5,2.1,c);
  for(k=0;k<6;k++){ var a3=k*Math.PI/3;
   line(ctx,13+Math.cos(a3)*8,-15+Math.sin(a3)*8,13+Math.cos(a3)*11,-15+Math.sin(a3)*11,1.8,c); }
 }else{ poly(ctx,[[-11,-17],[11,-17],[11,17],[-11,17]],w,c,true);
  line(ctx,-11,-12,11,-12,1.9,c); line(ctx,-11,12,11,12,1.9,c);
  ring(ctx,-11,-17,3.4,2,c); ring(ctx,11,-17,3.4,2,c);
  ring(ctx,-11,17,3.4,2,c); ring(ctx,11,17,3.4,2,c);
  qxStar(ctx,0,-3,0.75,c); qxMagpie(ctx,0,10,0.42,c,1);
  poly(ctx,[[6,-17],[11,-17],[11,-9],[8,-12],[6,-9]],1.9,c,true); }
 ctx.restore(); }
function qxSky(ctx){ var k;
 fillPoly(ctx,[[-20,196],[150,-30],[300,-30],[130,196]],C_FILL);
 line(ctx,-20,196,150,-30,2,C_FAINT); line(ctx,130,196,300,-30,2,C_FAINT);
 line(ctx,330,196,452,60,1.6,C_FAINT); line(ctx,452,120,380,196,1.6,C_FAINT);
 for(k=0;k<46;k++){ var sx=8+((k*67)%436),sy=10+((k*43)%196);
  disc(ctx,sx,sy,k%5===0?2:1.3,k%4===0?C_DIM:C_FAINT); }
 for(k=0;k<26;k++){ var t=k/25,bx=16+t*300+((k*37)%56)-28,by=186-t*196;
  disc(ctx,bx,by,k%4===0?2.3:1.5,C_DIM); }
 qxStar(ctx,34,30,1.15,C_HI); qxStar(ctx,418,30,1.15,C_HI);
 ring(ctx,34,30,21,1.3,C_FAINT); ring(ctx,418,30,21,1.3,C_FAINT);
 textC(ctx,'织女',34,66,'11px sans-serif',C_DIM);
 textC(ctx,'牛郎',418,66,'11px sans-serif',C_DIM);
 qxMoon(ctx,226,22,0.8,C_MD);
 poly(ctx,[[52,36],[120,18],[180,26],[226,20],[272,26],[332,18],[400,36]],1.6,C_FAINT);
 disc(ctx,150,21,2,C_MD); disc(ctx,302,21,2,C_MD);
 var deck=[]; for(k=0;k<10;k++)deck.push([QX_POS[k][0],QX_POS[k][1]+17]);
 poly(ctx,deck,3,C_MD);
 var rail=[]; for(k=0;k<10;k++)rail.push([QX_POS[k][0],QX_POS[k][1]+24]);
 poly(ctx,rail,1.8,C_DIM);
 for(k=0;k<10;k++) line(ctx,deck[k][0],deck[k][1],rail[k][0],rail[k][1],1.7,C_DIM);
 for(k=0;k<9;k++){ var mx=(deck[k][0]+deck[k+1][0])/2,my=(deck[k][1]+deck[k+1][1])/2;
  qxMagpie(ctx,mx,my-6,0.42,C_DIM,k%2?1:-1); }
 var bank=[]; for(k=10;k<20;k++)bank.push([QX_POS[k][0],QX_POS[k][1]+19]);
 poly(ctx,bank,2.6,C_MD);
 for(k=0;k<10;k++){ var rx=bank[k][0];
  line(ctx,rx-14,bank[k][1]+6,rx-17,bank[k][1]-6,1.6,C_DIM);
  line(ctx,rx+14,bank[k][1]+6,rx+17,bank[k][1]-7,1.6,C_DIM);
  disc(ctx,rx-17,bank[k][1]-8,2,C_DIM); }
 wave(ctx,214,8,150,C_DIM,2,4); wave(ctx,214,302,444,C_DIM,2,4);
 qxLotus(ctx,96,202,0.6,C_DIM); qxLotus(ctx,356,202,0.6,C_DIM);
 ctx.save(); ctx.translate(226,116);
 qxMagpie(ctx,-34,6,0.8,C_DIM,1); qxMagpie(ctx,34,6,0.8,C_DIM,-1);
 qxMagpie(ctx,0,-14,0.95,C_MD,1);
 poly(ctx,[[-16,22],[0,14],[16,22],[0,32]],2,C_MD,true);
 disc(ctx,0,23,3,C_HI);
 line(ctx,-52,30,-20,24,1.8,C_FAINT); line(ctx,52,30,20,24,1.8,C_FAINT);
 qxStar(ctx,-58,-20,0.6,C_DIM); qxStar(ctx,58,-20,0.6,C_DIM);
 ctx.restore();
 ctx.save(); ctx.translate(32,196); ctx.scale(0.72,0.72); qxLoom(ctx,C_DIM); ctx.restore();
 poly(ctx,[[452,150],[430,176],[438,206]],2,C_DIM);
 qxGrape(ctx,424,192,0.8,C_DIM);
 poly(ctx,[[430,168],[414,160],[412,174],[426,178]],1.9,C_DIM,true);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function qxWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); qxSky(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=QX_POS[i][0],py=QX_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,14,px,py-28); }
   qxGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'七夕',78,222,'bold 12px sans-serif',C_DIM); qxStar(ctx,392,214,0.55,C_DIM);
  var nm=QX_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  qxSky(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); qxGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=QX_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=qxWrap(big||QX_NAMES[i],9),dl=qxWrap(detail,11); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
