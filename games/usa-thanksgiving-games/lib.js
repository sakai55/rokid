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

var TG_NAMES=['Turkey Count','Parade Direction','Thanksgiving Quiz','Pumpkin Pie Steps','Cranberry Math',
 'Cornucopia Count','Football Direction','Harvest Quiz','Stuffing Steps','Turkey Math',
 'Acorn Count','Macy Direction','Pilgrim Quiz','Gravy Steps','Pumpkin Math',
 'Leaf Count','Turkey Direction','Autumn Quiz','Pie Steps','Thanksgiving Record'];
var TG_POS=[[40,54],[93,54],[146,54],[199,54],[252,54],[305,54],[358,54],[411,54],
 [40,178],[93,178],[146,178],[199,178],[252,178],[305,178],[358,178],[411,178],
 [96,116],[176,116],[276,116],[356,116]];
function tgTurkey(ctx,c){ var k,w=2.3;
 for(k=0;k<7;k++){ var a=Math.PI*(0.72+k*0.093);
  ctx.save(); ctx.translate(Math.cos(a)*13,-2+Math.sin(a)*13); ctx.rotate(a+Math.PI/2);
  ctx.scale(0.55,1.15); ring(ctx,0,0,7,2.1,c); ctx.restore();
  disc(ctx,Math.cos(a)*17,-2+Math.sin(a)*17,1.8,c); }
 ctx.save(); ctx.translate(0,6); ctx.scale(1.15,0.92); ring(ctx,0,0,12,w,c); ctx.restore();
 arc(ctx,-4,8,7,Math.PI*0.15,Math.PI*1.25,2,c);
 ring(ctx,11,-7,6,w,c); poly(ctx,[[16,-8],[22,-5],[16,-2]],2.1,c,true);
 disc(ctx,12,-8,1.9,c); poly(ctx,[[15,-2],[18,3],[14,4]],2,c,true); disc(ctx,16,4,2,c);
 line(ctx,-4,17,-4,21,2.3,c); line(ctx,5,17,5,21,2.3,c);
 line(ctx,-8,21,0,21,2.1,c); line(ctx,1,21,9,21,2.1,c); }
function tgBalloon(ctx,c){ var w=2.3;
 ctx.save(); ctx.scale(0.92,1.08); ring(ctx,0,-6,13,w,c); ctx.restore();
 arc(ctx,0,-6,8,Math.PI*0.7,Math.PI*1.9,1.9,c);
 disc(ctx,-4,-11,2,c); disc(ctx,5,-3,1.8,c);
 poly(ctx,[[-3,8],[3,8],[0,13]],2.1,c,true);
 line(ctx,-2,13,-7,19,1.8,c); line(ctx,2,13,7,19,1.8,c); line(ctx,0,13,0,19,1.8,c);
 ring(ctx,-8,20,3,1.9,c); ring(ctx,0,21,3,1.9,c); ring(ctx,8,20,3,1.9,c); }
function tgShip(ctx,c){ var w=2.3;
 poly(ctx,[[-19,8],[19,8],[13,17],[-13,17]],w,c,true);
 line(ctx,-15,12,15,12,1.8,c);
 line(ctx,-6,8,-6,-17,2.5,c); line(ctx,8,8,8,-13,2.3,c);
 poly(ctx,[[-6,-17],[6,-12],[-6,-6]],2.1,c,true);
 poly(ctx,[[-6,-5],[4,-1],[-6,4]],2,c,true);
 poly(ctx,[[8,-13],[17,-9],[8,-4]],2,c,true);
 poly(ctx,[[-6,-17],[-15,-13],[-6,-9]],2,c,true);
 disc(ctx,-6,-19,2.2,c); wave(ctx,20,-20,20,c,2,3); }
function tgPieSlice(ctx,c){ var w=2.3;
 poly(ctx,[[-18,-8],[14,-14],[4,15]],w,c,true);
 arc(ctx,-2,-11,17,Math.PI*1.08,Math.PI*1.72,3,c);
 line(ctx,-13,-4,8,8,1.9,c); line(ctx,-8,-8,11,3,1.9,c);
 line(ctx,-3,12,-9,-6,1.8,c); line(ctx,3,6,-1,-10,1.8,c);
 disc(ctx,-4,0,2.4,c); disc(ctx,5,-5,2.2,c);
 poly(ctx,[[8,-16],[16,-19],[18,-11],[10,-9]],2,c,true); disc(ctx,13,-14,1.8,c); }
function tgCranberry(ctx,c){ var k,w=2.3;
 line(ctx,-16,16,10,-14,2.5,c); line(ctx,-4,2,-16,-8,2,c); line(ctx,2,-5,14,-14,2,c);
 var pts=[[-14,-10],[-6,-4],[12,-16],[4,-9],[-10,6],[0,2],[8,8],[-2,13]];
 for(k=0;k<pts.length;k++){ ring(ctx,pts[k][0],pts[k][1],5,2.1,c);
  disc(ctx,pts[k][0]-1.5,pts[k][1]-1.5,1.5,c); }
 poly(ctx,[[10,-14],[19,-18],[18,-8],[11,-7]],2,c,true);
 poly(ctx,[[-16,16],[-8,19],[-14,10]],2,c,true); }
function tgCornucopia(ctx,c){ var k,w=2.3;
 poly(ctx,[[-19,14],[-4,-2],[14,-13],[19,-6],[6,8],[-8,17]],w,c,true);
 ctx.save(); ctx.translate(13,-9); ctx.rotate(0.7); ctx.scale(0.62,1.15);
 ring(ctx,0,0,9,2.4,c); ctx.restore();
 arc(ctx,-8,9,8,Math.PI*1.1,Math.PI*2.0,2,c);
 arc(ctx,0,2,7,Math.PI*1.1,Math.PI*2.0,1.9,c);
 ring(ctx,8,-13,5.5,2.1,c); ring(ctx,16,-4,5,2.1,c); ring(ctx,4,-6,4.6,2,c);
 disc(ctx,8,-13,1.8,c); disc(ctx,16,-4,1.7,c);
 poly(ctx,[[2,-15],[10,-20],[12,-12],[4,-10]],2,c,true);
 line(ctx,-19,14,-14,19,2.2,c); }
function tgFootball(ctx,c){ var k,w=2.3;
 ctx.save(); ctx.rotate(-0.6); ctx.scale(1.45,0.82); ring(ctx,0,0,12,w,c); ctx.restore();
 line(ctx,-5,-3,5,3,2.4,c);
 for(k=0;k<4;k++) line(ctx,-3+k*2.4,-4.5+k*1.6,-1.5+k*2.4,-1+k*1.6,2,c);
 arc(ctx,-11,-8,7,Math.PI*0.9,Math.PI*1.7,1.9,c);
 arc(ctx,11,8,7,Math.PI*1.9,Math.PI*2.7,1.9,c);
 disc(ctx,-16,10,2,c); disc(ctx,16,-11,2,c); }
function tgWheat(ctx,c){ var k,w=2.3;
 for(k=-1;k<=1;k++){ line(ctx,k*7,19,k*10,-8,2.3,c);
  var j; for(j=0;j<4;j++){ var gy=-16+j*6,gx=k*10+(j%2?3:-3);
   ctx.save(); ctx.translate(gx,gy); ctx.rotate(k*0.25+(j%2?0.6:-0.6));
   ctx.scale(0.55,1.1); ring(ctx,0,0,5,2,c); ctx.restore(); }
  disc(ctx,k*10,-19,2,c); }
 poly(ctx,[[-11,12],[11,12],[8,18],[-8,18]],2.2,c,true);
 line(ctx,-11,15,11,15,1.8,c); }
function tgCasserole(ctx,c){ var w=2.3,k;
 poly(ctx,[[-17,-4],[17,-4],[14,13],[-14,13]],w,c,true);
 line(ctx,-20,-7,20,-7,3,c);
 arc(ctx,-18,2,5,Math.PI*0.5,Math.PI*1.5,2.2,c);
 arc(ctx,18,2,5,Math.PI*1.5,Math.PI*2.5,2.2,c);
 for(k=0;k<5;k++) disc(ctx,-12+k*6,-10-(k%2)*2,2.6,c);
 wave(ctx,-12,-14,14,c,2,3);
 line(ctx,-12,4,12,4,1.8,c); line(ctx,-10,9,10,9,1.8,c);
 steam(ctx,-7,-14,9,c,1.9); steam(ctx,7,-14,9,c,1.9);
 line(ctx,-10,17,10,17,2.4,c); }
function tgAcorn(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-8,-4],[8,-4],[6,7],[0,15],[-6,7]],2.3,c,true);
 arc(ctx,0,-4,9,Math.PI,0,2.6,c); line(ctx,-9,-4,9,-4,2.3,c);
 line(ctx,0,-12,3,-17,2.4,c); disc(ctx,3,-18,2,c);
 line(ctx,-5,-8,5,-8,1.6,c); disc(ctx,0,4,1.9,c); ctx.restore(); }
function tgStarBalloon(ctx,c){ var k,w=2.3,pts=[];
 for(k=0;k<10;k++){ var a=-Math.PI/2+k*Math.PI/5,r=k%2?7:15;
  pts.push([Math.cos(a)*r,-4+Math.sin(a)*r]); }
 poly(ctx,pts,w,c,true); disc(ctx,0,-4,2.6,c);
 line(ctx,-4,9,-8,17,1.8,c); line(ctx,4,9,8,17,1.8,c); line(ctx,0,11,0,18,1.8,c);
 ring(ctx,-9,19,3,1.9,c); ring(ctx,0,20,3,1.9,c); ring(ctx,9,19,3,1.9,c); }
function tgHat(ctx,c){ var w=2.3;
 poly(ctx,[[-11,6],[-9,-16],[9,-16],[11,6]],w,c,true);
 line(ctx,-20,10,20,10,3.4,c); line(ctx,-20,14,20,14,2.2,c);
 poly(ctx,[[-10,-2],[10,-2],[10,6],[-10,6]],2.2,c,true);
 poly(ctx,[[-4,-1],[4,-1],[4,5],[-4,5]],2.2,c,true); disc(ctx,0,2,1.8,c);
 line(ctx,-9,-16,9,-16,2.4,c); disc(ctx,13,-13,2,c); }
function tgGravy(ctx,c){ var w=2.3;
 ctx.save(); ctx.translate(0,4); ctx.scale(1.35,0.8); ring(ctx,0,0,11,w,c); ctx.restore();
 poly(ctx,[[-13,-2],[-20,-9],[-12,-11],[-7,-5]],2.2,c,true);
 arc(ctx,13,0,6,Math.PI*1.45,Math.PI*2.55,2.4,c);
 arc(ctx,0,0,9,Math.PI*1.12,Math.PI*1.88,2.1,c);
 wave(ctx,-3,-9,9,c,2.1,2.5);
 poly(ctx,[[-8,13],[8,13],[11,18],[-11,18]],2.2,c,true);
 steam(ctx,-4,-10,9,c,1.9); steam(ctx,5,-10,9,c,1.9); }
function tgPumpkin(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.save(); ctx.scale(1.18,0.92); ring(ctx,0,2,13,2.4,c); ctx.restore();
 ctx.save(); ctx.scale(0.62,0.92); ring(ctx,0,2,13,2,c); ctx.restore();
 line(ctx,0,-10,0,14,1.8,c);
 poly(ctx,[[-3,-10],[3,-10],[5,-17],[-1,-18]],2.2,c,true);
 poly(ctx,[[4,-14],[13,-17],[14,-9],[6,-8]],2,c,true);
 disc(ctx,-8,2,1.8,c); disc(ctx,8,2,1.8,c); ctx.restore(); }
function tgLeaf(ctx,x,y,s,c,rot){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s);
 poly(ctx,[[0,-15],[4,-7],[11,-11],[8,-3],[15,-2],[8,3],[12,9],[4,7],[2,14],[-2,14],
  [-4,7],[-12,9],[-8,3],[-15,-2],[-8,-3],[-11,-11],[-4,-7]],2.1,c,true);
 line(ctx,0,14,0,19,2.3,c); line(ctx,0,-11,0,12,1.6,c); ctx.restore(); }
function tgTree(ctx,c){ var w=2.3;
 line(ctx,0,19,0,-2,3,c); line(ctx,0,4,-9,-4,2.4,c); line(ctx,0,2,9,-6,2.4,c);
 ring(ctx,-9,-9,8,w,c); ring(ctx,9,-11,8,w,c); ring(ctx,0,-15,8,w,c);
 tgLeaf(ctx,-9,-9,0.45,c,0.4); tgLeaf(ctx,9,-11,0.45,c,-0.4); tgLeaf(ctx,0,-15,0.42,c,0);
 tgLeaf(ctx,-14,8,0.42,c,0.9); tgLeaf(ctx,14,10,0.42,c,-0.9);
 line(ctx,-16,19,16,19,2.2,c); disc(ctx,-6,14,2,c); disc(ctx,7,15,2,c); }
function tgPie(ctx,c){ var k,w=2.3;
 ctx.save(); ctx.scale(1.25,0.78); ring(ctx,0,4,15,w,c); ctx.restore();
 ctx.save(); ctx.scale(1.05,0.62); ring(ctx,0,4,15,2,c); ctx.restore();
 for(k=0;k<4;k++){ line(ctx,-13+k*7,-3, -7+k*7,11,1.8,c);
  line(ctx,-13+k*7,11,-7+k*7,-3,1.8,c); }
 disc(ctx,0,4,2.6,c); steam(ctx,-8,-8,10,c,1.9); steam(ctx,8,-8,10,c,1.9);
 line(ctx,-15,17,15,17,2.4,c); }
function tgArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function tgPlus(ctx,c){ line(ctx,14,-19,14,-9,2.9,c); line(ctx,9,-14,19,-14,2.9,c);
 line(ctx,10,-3,18,-3,2.6,c); disc(ctx,21,-14,1.7,c); }
function tgSteps(ctx,c){ poly(ctx,[[-19,14],[-6,14],[-6,7],[6,7],[6,0],[19,0]],2.3,c);
 poly(ctx,[[-19,18],[19,18],[19,14],[-19,14]],1.9,c,true);
 disc(ctx,-12,10,2.5,c); disc(ctx,0,3,2.5,c); disc(ctx,12,-4,2.5,c);
 line(ctx,-16,-2,-8,-2,2,c); line(ctx,8,-9,16,-9,2,c); }
function tgDots(ctx,c){ disc(ctx,-15,-17,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-17,2.5,c); }
function tgGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  ctx.save(); ctx.translate(-3,1); ctx.scale(0.88,0.88); tgTurkey(ctx,c); ctx.restore(); tgDots(ctx,c);
 }else if(i===1){ ctx.save(); ctx.translate(-2,-5); tgBalloon(ctx,c); ctx.restore(); tgArrow(ctx,1,18,c);
 }else if(i===2){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); tgShip(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===3){ tgSteps(ctx,c); ctx.save(); ctx.translate(-10,-13); ctx.scale(0.58,0.58);
  tgPieSlice(ctx,c); ctx.restore();
 }else if(i===4){ ctx.save(); ctx.translate(-5,1); ctx.scale(0.92,0.92); tgCranberry(ctx,c); ctx.restore();
  tgPlus(ctx,c);
 }else if(i===5){ ctx.save(); ctx.translate(-3,0); ctx.scale(0.92,0.92); tgCornucopia(ctx,c); ctx.restore();
  tgDots(ctx,c);
 }else if(i===6){ ctx.save(); ctx.translate(-2,-5); tgFootball(ctx,c); ctx.restore(); tgArrow(ctx,1,18,c);
 }else if(i===7){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); tgWheat(ctx,c); ctx.restore();
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===8){ tgSteps(ctx,c); ctx.save(); ctx.translate(-9,-13); ctx.scale(0.58,0.58);
  tgCasserole(ctx,c); ctx.restore();
 }else if(i===9){ ctx.save(); ctx.translate(-6,2); ctx.scale(0.82,0.82); tgTurkey(ctx,c); ctx.restore();
  tgPlus(ctx,c);
 }else if(i===10){ tgAcorn(ctx,-9,3,0.9,c); tgAcorn(ctx,9,7,0.7,c); tgAcorn(ctx,3,-9,0.6,c);
  tgDots(ctx,c);
 }else if(i===11){ ctx.save(); ctx.translate(-2,-5); tgStarBalloon(ctx,c); ctx.restore();
  tgArrow(ctx,1,18,c);
 }else if(i===12){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.95,0.95); tgHat(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===13){ tgSteps(ctx,c); ctx.save(); ctx.translate(-9,-13); ctx.scale(0.58,0.58);
  tgGravy(ctx,c); ctx.restore();
 }else if(i===14){ tgPumpkin(ctx,-6,3,0.95,c); tgPlus(ctx,c);
  line(ctx,-16,19,-2,19,2.4,c); line(ctx,-16,23,-2,23,2.4,c);
 }else if(i===15){ tgLeaf(ctx,-9,-4,0.85,c,0.4); tgLeaf(ctx,10,-6,0.7,c,-0.5);
  tgLeaf(ctx,0,10,0.8,c,0.1); tgDots(ctx,c);
 }else if(i===16){ ctx.save(); ctx.translate(-3,-4); ctx.scale(0.85,0.85); tgTurkey(ctx,c); ctx.restore();
  tgArrow(ctx,1,18,c);
 }else if(i===17){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); tgTree(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===18){ tgSteps(ctx,c); ctx.save(); ctx.translate(-9,-13); ctx.scale(0.58,0.58);
  tgPie(ctx,c); ctx.restore();
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  tgLeaf(ctx,3,-7,0.5,c,0.3); tgAcorn(ctx,3,9,0.5,c);
  line(ctx,-4,15,9,15,1.7,c); poly(ctx,[[8,-17],[13,-17],[13,-9],[10,-12],[8,-9]],1.9,c,true); }
 ctx.restore(); }
function tgCandle(ctx,x,y,c){ poly(ctx,[[x-4,y],[x+4,y],[x+4,y+16],[x-4,y+16]],1.9,c,true);
 line(ctx,x,y,x,y-4,2,c);
 ctx.save(); ctx.translate(x,y-9); ctx.scale(0.6,1.1); ring(ctx,0,0,4,2,c); ctx.restore();
 disc(ctx,x,y-9,1.7,c); line(ctx,x-7,y+18,x+7,y+18,2.2,c); }
function tgScene(ctx){ var k;
 for(k=0;k<6;k++){ var bx=36+k*76,by=16+(k%2)*6;
  ring(ctx,bx,by,10,1.9,k%2?C_DIM:C_MD); arc(ctx,bx,by,6,Math.PI*0.7,Math.PI*1.9,1.5,C_FAINT);
  line(ctx,bx,by+10,bx-4,by+22,1.5,C_FAINT); }
 poly(ctx,[[0,8],[56,20],[113,8],[169,20],[226,8],[282,20],[339,8],[395,20],[452,8]],1.8,C_DIM);
 for(k=0;k<8;k++){ var fx=28+k*57;
  poly(ctx,[[fx,14],[fx+14,16],[fx+7,26]],1.7,k%2?C_DIM:C_MD,true); }
 rr(ctx,18,32,416,168,14); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2.4; ctx.stroke();
 rr(ctx,28,42,396,148,10); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
 fillPoly(ctx,[[28,104],[424,104],[424,128],[28,128]],C_FILL2);
 line(ctx,28,104,424,104,2,C_DIM); line(ctx,28,128,424,128,2,C_DIM);
 for(k=0;k<12;k++) line(ctx,44+k*34,104,44+k*34,128,1.3,C_FAINT);
 for(k=0;k<16;k++){ var px=TG_POS[k][0],py=TG_POS[k][1];
  ring(ctx,px,py,24,1.7,C_DIM); ring(ctx,px,py,18,1.2,C_FAINT);
  line(ctx,px-29,py-8,px-29,py+8,1.7,C_DIM); line(ctx,px+29,py-8,px+29,py+8,1.7,C_DIM);
  disc(ctx,px-29,py-11,1.8,C_DIM); disc(ctx,px+29,py-11,1.8,C_DIM); }
 ctx.save(); ctx.translate(226,114); ctx.scale(1.05,1.05); tgTurkey(ctx,C_MD); ctx.restore();
 tgCandle(ctx,136,92,C_MD); tgCandle(ctx,316,92,C_MD);
 tgCandle(ctx,136,128,C_DIM); tgCandle(ctx,316,128,C_DIM);
 ctx.save(); ctx.translate(60,116); ctx.scale(0.8,0.8); tgPie(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(392,116); ctx.scale(0.8,0.8); tgCornucopia(ctx,C_DIM); ctx.restore();
 tgPumpkin(ctx,226,72,0.62,C_DIM); tgPumpkin(ctx,226,162,0.62,C_DIM);
 tgLeaf(ctx,66,84,0.5,C_FAINT,0.6); tgLeaf(ctx,386,84,0.5,C_FAINT,-0.6);
 tgLeaf(ctx,66,148,0.5,C_FAINT,-0.4); tgLeaf(ctx,386,148,0.5,C_FAINT,0.4);
 for(k=0;k<10;k++) line(ctx,10+k*48,206,10+k*48,226,1.4,C_FAINT);
 line(ctx,0,206,452,206,1.6,C_FAINT);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function tgWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); tgScene(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=TG_POS[i][0],py=TG_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,8,px,py-28); }
   tgGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'THANKSGIVING',66,222,'bold 11px sans-serif',C_DIM);
  tgLeaf(ctx,404,213,0.5,C_DIM,0.4);
  var nm=TG_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  tgScene(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); tgGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=TG_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=tgWrap(big||TG_NAMES[i],16),dl=tgWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
