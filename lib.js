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

var AU_NAMES=['Beach Count','Surf Direction','Barbie Quiz','Cricket Steps','Sausage Math',
 'Shell Count','Boomerang Direction','Reef Quiz','Bushwalk Steps','Lamington Math',
 'Koala Count','Wave Direction','Outback Quiz','Sand Steps','Pavlova Math',
 'Kangaroo Count','Surfboard Direction','Wildlife Quiz','BBQ Steps','Summer Record'];
var AU_POS=[[44,70],[104,48],[178,40],[262,42],[340,54],[406,82],[412,128],[364,164],
 [282,182],[192,186],[104,172],[42,138],[118,112],[190,96],[268,104],[330,122],
 [142,140],[226,140],[300,76],[150,66]];
function auSun(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,0,10,2.4,c); disc(ctx,-3,-2,1.8,c); disc(ctx,3,-2,1.8,c);
 arc(ctx,0,2,5,Math.PI*0.15,Math.PI*0.85,1.9,c);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
  line(ctx,Math.cos(a)*13,Math.sin(a)*13,Math.cos(a)*18,Math.sin(a)*18,2.2,c); }
 ctx.restore(); }
function auShell(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-13,8],[-14,-2],[-8,-11],[0,-14],[8,-11],[14,-2],[13,8]],2.3,c,true);
 line(ctx,0,9,0,-13,1.8,c); line(ctx,-7,9,-11,-6,1.7,c); line(ctx,7,9,11,-6,1.7,c);
 line(ctx,-13,8,13,8,2.2,c); arc(ctx,0,8,9,Math.PI*1.1,Math.PI*1.9,1.7,c);
 disc(ctx,0,12,2.2,c); ctx.restore(); }
function auBoard(ctx,x,y,s,c,tilt){ ctx.save(); ctx.translate(x,y); ctx.rotate(tilt||0); ctx.scale(s,s);
 poly(ctx,[[0,-20],[7,-10],[7,12],[3,19],[-3,19],[-7,12],[-7,-10]],2.4,c,true);
 line(ctx,0,-18,0,17,1.8,c);
 arc(ctx,0,-4,5,Math.PI*1.1,Math.PI*1.9,1.8,c);
 arc(ctx,0,6,5,Math.PI*1.1,Math.PI*1.9,1.8,c);
 disc(ctx,0,-12,2,c); ctx.restore(); }
function auBoomerang(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,2,16,Math.PI*1.15,Math.PI*1.95,5.5,c);
 arc(ctx,0,2,16,Math.PI*1.15,Math.PI*1.95,2,c);
 disc(ctx,-14,-6,2.4,c); disc(ctx,15,-5,2.4,c); disc(ctx,0,-14,2.2,c);
 line(ctx,-9,-12,-5,-7,1.7,c); line(ctx,9,-12,5,-7,1.7,c); ctx.restore(); }
function auRoo(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-4,-16],[-9,-26],[-4,-27],[-1,-18]],2.1,c,true);
 poly(ctx,[[3,-17],[4,-28],[8,-26],[7,-17]],2.1,c,true);
 ring(ctx,2,-12,7,2.3,c); disc(ctx,4,-13,1.8,c);
 poly(ctx,[[8,-11],[15,-8],[8,-6]],2,c,true);
 arc(ctx,-2,4,13,Math.PI*0.75,Math.PI*2.05,2.4,c);
 line(ctx,-12,-2,-15,10,2.3,c);
 poly(ctx,[[-14,10],[-6,16],[4,16],[10,10]],2.2,c,true);
 line(ctx,2,16,12,20,3,c); line(ctx,-4,16,2,21,2.6,c);
 line(ctx,-13,8,-24,18,3,c); line(ctx,-24,18,-27,20,2.4,c);
 line(ctx,4,-2,12,3,2.2,c); disc(ctx,13,4,2.2,c);
 arc(ctx,-3,2,6,Math.PI*0.2,Math.PI*1.2,1.8,c); ctx.restore(); }
function auKoala(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,-13,-9,8,2.3,c); ring(ctx,13,-9,8,2.3,c);
 arc(ctx,-13,-9,4.5,Math.PI*0.8,Math.PI*1.9,1.7,c);
 arc(ctx,13,-9,4.5,Math.PI*1.1,Math.PI*2.2,1.7,c);
 ring(ctx,0,-2,13,2.4,c);
 ctx.save(); ctx.translate(0,1); ctx.scale(0.62,1); ring(ctx,0,0,6,2.3,c); ctx.restore();
 disc(ctx,-8,-6,2,c); disc(ctx,8,-6,2,c);
 arc(ctx,0,8,5,Math.PI*0.2,Math.PI*0.8,1.9,c);
 arc(ctx,0,20,11,Math.PI*1.05,Math.PI*1.95,2.2,c);
 line(ctx,-11,14,-16,20,2.4,c); line(ctx,11,14,16,20,2.4,c); ctx.restore(); }
function auStumps(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,-8,16,-8,-12,3,c); line(ctx,0,16,0,-13,3,c); line(ctx,8,16,8,-12,3,c);
 line(ctx,-10,-14,-2,-15,2.4,c); line(ctx,2,-15,10,-14,2.4,c);
 line(ctx,-13,17,13,17,2,c); ctx.restore(); }
function auSnag(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(-0.5); ctx.scale(s,s);
 poly(ctx,[[-16,-5],[14,-5],[18,0],[14,5],[-16,5],[-19,0]],2.4,c,true);
 arc(ctx,-10,0,4,Math.PI*1.2,Math.PI*1.8,1.8,c);
 arc(ctx,0,0,4,Math.PI*1.2,Math.PI*1.8,1.8,c);
 arc(ctx,10,0,4,Math.PI*1.2,Math.PI*1.8,1.8,c);
 line(ctx,-19,0,-23,-3,2,c); line(ctx,18,0,22,3,2,c); ctx.restore(); }
function auLamington(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-14,-6],[0,-13],[14,-6],[14,8],[0,15],[-14,8]],2.4,c,true);
 line(ctx,-14,-6,0,1,2,c); line(ctx,14,-6,0,1,2,c); line(ctx,0,1,0,15,2,c);
 for(k=0;k<7;k++){ disc(ctx,-10+((k*7)%20),-8+((k*5)%9),1.5,c);
  disc(ctx,-11+((k*6)%11),4+((k*4)%8),1.4,c); disc(ctx,3+((k*5)%10),4+((k*3)%8),1.4,c); }
 ctx.restore(); }
function auPavlova(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,6,16,Math.PI*0.05,Math.PI*0.95,2.4,c);
 poly(ctx,[[-16,6],[-13,-4],[-6,-1],[-4,-9],[2,-4],[7,-10],[11,-3],[16,6]],2.3,c,true);
 ring(ctx,-7,-8,4,2,c); ring(ctx,3,-11,4.4,2,c); ring(ctx,11,-7,3.6,2,c);
 disc(ctx,-7,-8,1.6,c); disc(ctx,3,-11,1.7,c); disc(ctx,11,-7,1.5,c);
 line(ctx,-18,12,18,12,2.4,c); line(ctx,-10,12,-7,17,2,c); line(ctx,10,12,7,17,2,c);
 line(ctx,-11,17,11,17,2.2,c); ctx.restore(); }
function auCoral(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,16,0,-2,3,c);
 line(ctx,0,4,-9,-6,2.6,c); line(ctx,0,0,9,-9,2.6,c);
 line(ctx,-9,-6,-13,-14,2.3,c); line(ctx,-9,-6,-5,-15,2.3,c);
 line(ctx,9,-9,14,-16,2.3,c); line(ctx,9,-9,5,-18,2.3,c);
 line(ctx,0,-2,-2,-14,2.4,c);
 disc(ctx,-13,-16,2.4,c); disc(ctx,-5,-17,2.4,c); disc(ctx,14,-18,2.4,c);
 disc(ctx,5,-20,2.4,c); disc(ctx,-2,-16,2.4,c);
 line(ctx,-14,17,14,17,2.2,c); ctx.restore(); }
function auFish(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-14,0],[-4,-7],[8,-6],[14,0],[8,6],[-4,7]],2.3,c,true);
 poly(ctx,[[-13,0],[-20,-7],[-19,7]],2.2,c,true);
 disc(ctx,8,-1,2,c); arc(ctx,3,0,6,Math.PI*0.6,Math.PI*1.4,1.9,c);
 line(ctx,-6,-4,-3,0,1.7,c); line(ctx,-6,4,-3,0,1.7,c); ctx.restore(); }
function auGrill(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,0,-2,17,Math.PI*0.05,Math.PI*0.95,2.5,c);
 line(ctx,-18,-2,18,-2,2.4,c);
 line(ctx,-13,-2,-11,5,1.7,c); line(ctx,-5,-2,-4,7,1.7,c);
 line(ctx,4,-2,4,7,1.7,c); line(ctx,12,-2,11,5,1.7,c);
 line(ctx,-9,8,-14,19,2.5,c); line(ctx,9,8,14,19,2.5,c); line(ctx,0,9,0,19,2.3,c);
 line(ctx,-16,19,16,19,2,c); ctx.restore(); }
function auWaveCurl(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 arc(ctx,-2,-2,16,Math.PI*0.85,Math.PI*2.15,2.6,c);
 arc(ctx,-2,-2,10,Math.PI*1.0,Math.PI*2.3,2.2,c);
 arc(ctx,-2,-2,5,Math.PI*1.2,Math.PI*2.5,2,c);
 poly(ctx,[[-17,8],[-8,2],[2,6],[12,1],[19,8]],2.3,c);
 wave(ctx,15,-19,19,c,2.1,3); disc(ctx,13,-13,2.2,c); disc(ctx,18,-7,1.8,c);
 ctx.restore(); }
function auGum(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,18,-2,-6,3,c); line(ctx,-2,-2,-12,-13,2.4,c); line(ctx,-1,-5,10,-15,2.4,c);
 ring(ctx,-14,-15,7,2.1,c); ring(ctx,12,-17,7.5,2.1,c); ring(ctx,-1,-19,8,2.1,c);
 line(ctx,-14,-9,-15,2,1.6,c); line(ctx,12,-11,13,1,1.6,c); line(ctx,-1,-12,0,-2,1.6,c);
 disc(ctx,-15,4,1.9,c); disc(ctx,13,3,1.9,c); ctx.restore(); }
function auCastle(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[-16,16],[-16,-4],[-11,-4],[-11,-10],[-6,-10],[-6,-4],[6,-4],[6,-10],[11,-10],[11,-4],[16,-4],[16,16]],2.3,c,true);
 arc(ctx,0,16,6,Math.PI,0,2.1,c);
 line(ctx,0,-10,0,-19,2.2,c); poly(ctx,[[0,-19],[10,-16],[0,-13]],2,c,true);
 disc(ctx,-11,6,1.8,c); disc(ctx,11,6,1.8,c); ctx.restore(); }
function auPlatypus(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ctx.save(); ctx.scale(1.35,0.8); ring(ctx,-2,0,11,2.4,c); ctx.restore();
 poly(ctx,[[12,-3],[22,-4],[23,2],[12,4]],2.3,c,true);
 line(ctx,13,0,22,0,1.8,c); disc(ctx,9,-4,1.9,c);
 poly(ctx,[[-15,-2],[-24,-7],[-23,4],[-15,5]],2.2,c,true);
 line(ctx,-8,8,-11,13,2.4,c); line(ctx,6,8,4,13,2.4,c);
 line(ctx,-14,13,-6,13,2,c); line(ctx,0,13,8,13,2,c);
 arc(ctx,-2,1,7,Math.PI*0.15,Math.PI*0.85,1.8,c); ctx.restore(); }
function auArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function auPlus(ctx,c){ line(ctx,13,-19,13,-9,2.9,c); line(ctx,8,-14,18,-14,2.9,c);
 line(ctx,9,-3,17,-3,2.6,c); disc(ctx,20,-14,1.7,c); }
function auSteps(ctx,c){ poly(ctx,[[-19,17],[-19,7],[-7,7],[-7,-2],[5,-2],[5,-11],[19,-11]],2.3,c);
 disc(ctx,-13,2,2.6,c); disc(ctx,-1,-7,2.6,c); disc(ctx,12,-16,2.6,c);
 line(ctx,-19,17,19,17,1.8,c); }
function auDots(ctx,c){ disc(ctx,-15,-16,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-16,2.5,c); }
function auGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  arc(ctx,-2,-8,17,Math.PI*1.02,Math.PI*1.98,2.5,c);
  line(ctx,-19,-8,-2,-16,2,c); line(ctx,15,-8,-2,-16,2,c); line(ctx,-2,-16,-2,-21,2.2,c);
  disc(ctx,-2,-22,2.2,c); line(ctx,-2,-8,3,12,2.5,c);
  poly(ctx,[[-14,16],[12,12],[16,18],[-10,20]],2.1,c,true); auDots(ctx,c);
 }else if(i===1){ auWaveCurl(ctx,-4,-6,0.9,c); auBoard(ctx,12,2,0.62,c,0.5); auArrow(ctx,0,19,c);
 }else if(i===2){ auGrill(ctx,-3,4,0.95,c); auSnag(ctx,-8,-11,0.72,c); auSnag(ctx,6,-13,0.66,c);
  steam(ctx,-13,-16,8,c,1.8);
  textC(ctx,'?',16,-8,'bold 17px sans-serif',c);
 }else if(i===3){ auSteps(ctx,c); auStumps(ctx,-12,-13,0.62,c);
  line(ctx,8,-20,16,-8,3.2,c); disc(ctx,5,-19,2.6,c);
 }else if(i===4){ auSnag(ctx,-5,2,1.05,c); auSnag(ctx,-6,12,0.85,c); auPlus(ctx,c);
 }else if(i===5){ auShell(ctx,-9,4,0.9,c); auShell(ctx,10,7,0.72,c); auShell(ctx,1,-9,0.66,c);
  auDots(ctx,c);
 }else if(i===6){ auBoomerang(ctx,-2,-7,1,c);
  arc(ctx,0,8,17,Math.PI*0.15,Math.PI*0.7,1.9,c); auArrow(ctx,1,19,c);
 }else if(i===7){ auCoral(ctx,-9,3,0.88,c); auFish(ctx,8,-9,0.8,c);
  disc(ctx,16,4,1.9,c); disc(ctx,12,11,1.6,c);
  textC(ctx,'?',17,16,'bold 15px sans-serif',c);
 }else if(i===8){ auSteps(ctx,c); auGum(ctx,-12,-13,0.6,c);
  ctx.save(); ctx.translate(13,-15); ctx.scale(0.7,1); ring(ctx,0,0,5,2.1,c); ctx.restore();
  disc(ctx,13,-8,2,c);
 }else if(i===9){ auLamington(ctx,-6,3,1.05,c); auPlus(ctx,c);
 }else if(i===10){ auKoala(ctx,-3,0,0.95,c); auDots(ctx,c); disc(ctx,17,15,2.2,c);
 }else if(i===11){ auWaveCurl(ctx,-2,-7,1,c); auArrow(ctx,0,18,c);
 }else if(i===12){ poly(ctx,[[-19,14],[-13,-6],[11,-8],[19,14]],2.5,c,true);
  line(ctx,-13,-6,11,-8,2,c); line(ctx,-9,3,14,2,1.8,c); line(ctx,-15,9,17,8,1.8,c);
  auSun(ctx,13,-14,0.55,c);
  textC(ctx,'?',-15,-13,'bold 15px sans-serif',c);
 }else if(i===13){ auSteps(ctx,c); auCastle(ctx,-11,-12,0.66,c);
  disc(ctx,15,-16,2.3,c); line(ctx,11,-11,19,-11,1.8,c);
 }else if(i===14){ auPavlova(ctx,-5,3,1,c); auPlus(ctx,c);
 }else if(i===15){ auRoo(ctx,-2,1,0.95,c); auDots(ctx,c);
 }else if(i===16){ auBoard(ctx,-9,-4,1,c,0.28); auBoard(ctx,7,-2,0.8,c,-0.2); auArrow(ctx,0,19,c);
 }else if(i===17){ auPlatypus(ctx,-4,2,0.95,c);
  wave(ctx,17,-18,12,c,2,3);
  textC(ctx,'?',15,-13,'bold 16px sans-serif',c);
 }else if(i===18){ auSteps(ctx,c); auGrill(ctx,-11,-13,0.6,c);
  auSnag(ctx,13,-17,0.6,c);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  auSun(ctx,3,-7,0.55,c); auShell(ctx,3,9,0.55,c);
  line(ctx,-4,15,9,15,1.7,c); poly(ctx,[[8,-17],[13,-17],[13,-9],[10,-12],[8,-9]],1.9,c,true); }
 ctx.restore(); }
function auBeach(ctx){ var k;
 fillPoly(ctx,[[150,0],[452,0],[452,150],[300,196],[120,120],[60,40]],C_FILL);
 poly(ctx,[[60,40],[120,120],[300,196],[452,150]],2.4,C_DIM);
 poly(ctx,[[86,30],[148,106],[322,182],[452,128]],1.8,C_FAINT);
 poly(ctx,[[116,22],[178,94],[346,168],[452,108]],1.6,C_FAINT);
 for(k=0;k<7;k++){ var wx=150+k*44,wy=58+((k*29)%70);
  wave(ctx,wy,wx,wx+34,C_DIM,1.8,3); }
 auSun(ctx,42,34,0.95,C_MD);
 poly(ctx,[[398,52],[398,22],[416,52]],2,C_DIM,true);
 poly(ctx,[[394,52],[394,30],[382,52]],1.9,C_DIM,true);
 line(ctx,398,52,398,58,2.2,C_DIM);
 poly(ctx,[[380,58],[420,58],[412,66],[388,66]],2.1,C_DIM,true);
 wave(ctx,74,376,428,C_DIM,1.8,3);
 poly(ctx,[[52,118],[60,96],[68,118]],1.9,C_DIM);
 line(ctx,60,96,60,128,2.4,C_DIM);
 poly(ctx,[[60,97],[76,102],[60,108]],2,C_MD,true);
 poly(ctx,[[60,110],[74,115],[60,120]],1.9,C_DIM,true);
 poly(ctx,[[96,196],[96,178],[124,178],[124,196]],2.1,C_DIM,true);
 line(ctx,96,184,124,184,1.8,C_DIM); line(ctx,104,178,104,172,2.1,C_DIM);
 line(ctx,116,178,116,172,2.1,C_DIM); line(ctx,104,172,116,172,2.1,C_DIM);
 auStumps(ctx,356,196,0.85,C_DIM);
 disc(ctx,378,204,3,C_MD);
 ctx.save(); ctx.translate(226,116);
 auBoard(ctx,0,-6,1.35,C_DIM,0.12);
 ring(ctx,-34,26,13,2.6,C_DIM); ring(ctx,-34,26,7,2,C_DIM);
 line(ctx,-44,17,-38,23,2.4,C_MD); line(ctx,-24,17,-30,23,2.4,C_MD);
 line(ctx,-44,35,-38,29,2.4,C_MD); line(ctx,-24,35,-30,29,2.4,C_MD);
 auRoo(ctx,38,22,0.72,C_DIM);
 arc(ctx,-52,44,34,Math.PI*1.1,Math.PI*1.9,1.9,C_FAINT);
 ctx.restore();
 auGum(ctx,24,196,0.85,C_DIM); auKoala(ctx,24,158,0.55,C_MD);
 for(k=0;k<22;k++){ var gx=16+((k*83)%420),gy=150+((k*37)%62);
  if(gy>196&&gx>140&&gx<312)continue;
  disc(ctx,gx,gy,1.4,C_FAINT); }
 auShell(ctx,150,210,0.6,C_DIM); auShell(ctx,306,210,0.6,C_DIM);
 auBoomerang(ctx,176,206,0.55,C_DIM); auBoomerang(ctx,278,206,0.55,C_DIM);
 line(ctx,0,226,452,226,2.2,C_DIM); }
function auWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); auBeach(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=AU_POS[i][0],py=AU_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,42,34,px,py-28); }
   auGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'SUMMER',58,222,'bold 11px sans-serif',C_DIM); auShell(ctx,402,213,0.55,C_DIM);
  var nm=AU_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  auBeach(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); auGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=AU_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=auWrap(big||AU_NAMES[i],16),dl=auWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
