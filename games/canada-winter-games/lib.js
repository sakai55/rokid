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

var CA_NAMES=['Snowflake Count','Sled Direction','Winter Quiz','Snowman Steps','Maple Math',
 'Icicle Count','Skate Direction','Carnival Quiz','Hockey Steps','Snow Math',
 'Beaver Count','Toboggan Direction','Canada Quiz','Igloo Steps','Poutine Math',
 'Moose Count','Northern Lights Direction','Snowshoe Quiz','Hot Chocolate Steps','Winter Record'];
var CA_POS=[[46,64],[110,46],[178,40],[252,40],[324,48],[392,66],[416,108],[396,150],
 [340,178],[266,182],[190,182],[116,178],[58,152],[38,110],[112,104],[184,92],
 [268,92],[344,108],[226,140],[152,142]];
function caFlake(ctx,x,y,s,c){ var k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 for(k=0;k<6;k++){ var a=k*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);
  line(ctx,0,0,dx*15,dy*15,2.2,c);
  line(ctx,dx*8,dy*8,dx*8-dy*5+dx*4,dy*8+dx*5+dy*4,1.8,c);
  line(ctx,dx*8,dy*8,dx*8+dy*5+dx*4,dy*8-dx*5+dy*4,1.8,c);
  disc(ctx,dx*16,dy*16,1.7,c); }
 ring(ctx,0,0,4,2,c); disc(ctx,0,0,1.8,c); ctx.restore(); }
function caSled(ctx,c){ var w=2.3;
 poly(ctx,[[-18,12],[12,12],[19,4]],2.6,c); poly(ctx,[[-18,17],[14,17],[20,10]],2.2,c);
 line(ctx,-14,12,-14,17,2,c); line(ctx,0,12,0,17,2,c); line(ctx,12,12,13,17,2,c);
 line(ctx,-16,7,14,7,2.4,c); line(ctx,-12,7,-12,12,2,c); line(ctx,2,7,2,12,2,c);
 line(ctx,12,7,12,12,2,c);
 poly(ctx,[[-14,7],[-14,-2],[-4,-2],[-4,7]],2.1,c,true);
 line(ctx,-14,-6,8,-6,2,c); line(ctx,-8,-6,-8,-2,1.8,c); line(ctx,2,-6,2,-2,1.8,c);
 line(ctx,14,7,20,-4,1.9,c); disc(ctx,20,-5,2.2,c); }
function caCabin(ctx,c){ var w=2.3;
 poly(ctx,[[-16,16],[-16,-2],[16,-2],[16,16]],w,c,true);
 poly(ctx,[[-20,-2],[0,-16],[20,-2]],2.6,c);
 poly(ctx,[[-14,-6],[0,-16],[14,-6]],1.7,c);
 poly(ctx,[[-5,16],[-5,4],[5,4],[5,16]],2.1,c,true); disc(ctx,3,10,1.7,c);
 poly(ctx,[[-14,2],[-8,2],[-8,8],[-14,8]],1.8,c,true);
 line(ctx,-14,5,-8,5,1.5,c); line(ctx,-11,2,-11,8,1.5,c);
 poly(ctx,[[9,-9],[9,-16],[15,-16],[15,-5]],2,c,true);
 steam(ctx,12,-17,10,c,1.9);
 line(ctx,-20,16,20,16,2.2,c); disc(ctx,-18,12,2,c); disc(ctx,18,12,2,c); }
function caSnowman(ctx,c){ var w=2.3;
 ring(ctx,0,-11,8,w,c); ring(ctx,0,6,12,w,c);
 disc(ctx,-3,-13,1.8,c); disc(ctx,3,-13,1.8,c);
 poly(ctx,[[0,-10],[11,-8],[0,-6]],2,c,true);
 arc(ctx,0,-6,4,Math.PI*0.15,Math.PI*0.85,1.8,c);
 line(ctx,-8,-4,8,-4,3,c); poly(ctx,[[6,-4],[11,3],[6,5],[3,-2]],2,c,true);
 disc(ctx,0,2,1.9,c); disc(ctx,0,8,1.9,c); disc(ctx,0,14,1.9,c);
 line(ctx,-11,2,-19,-6,2.2,c); line(ctx,-16,-3,-20,-2,1.8,c); line(ctx,-17,-5,-18,-10,1.8,c);
 line(ctx,11,2,19,-6,2.2,c); line(ctx,16,-3,20,-2,1.8,c); line(ctx,17,-5,18,-10,1.8,c);
 arc(ctx,0,-15,8,Math.PI*1.05,Math.PI*1.95,2.6,c); line(ctx,-10,-16,10,-16,2.4,c); }
function caMaple(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-18],[3,-9],[9,-14],[8,-5],[16,-8],[11,0],[17,1],[9,6],[13,12],[4,9],
  [3,15],[-3,15],[-4,9],[-13,12],[-9,6],[-17,1],[-11,0],[-16,-8],[-8,-5],[-9,-14],[-3,-9]],
  2.2,c,true);
 line(ctx,0,15,0,20,2.4,c); line(ctx,0,-12,0,12,1.6,c);
 line(ctx,0,-2,-9,-6,1.5,c); line(ctx,0,-2,9,-6,1.5,c); ctx.restore(); }
function caIcicle(ctx,c){ var k,w=2.3;
 line(ctx,-20,-14,20,-14,3,c); line(ctx,-20,-10,20,-10,1.8,c);
 var xs=[-15,-6,3,12],ls=[16,26,20,12];
 for(k=0;k<4;k++){ poly(ctx,[[xs[k]-4,-11],[xs[k]+4,-11],[xs[k],-11+ls[k]]],w,c,true);
  line(ctx,xs[k]-1,-9,xs[k],-11+ls[k]-5,1.6,c); disc(ctx,xs[k],-8+ls[k],1.8,c); }
 disc(ctx,-18,-17,2,c); disc(ctx,18,-17,2,c); }
function caSkate(ctx,c){ var w=2.3;
 poly(ctx,[[-12,-16],[2,-16],[2,-4],[14,2],[16,8],[-12,8]],w,c,true);
 poly(ctx,[[-12,-16],[2,-16],[2,-10],[-12,-10]],2,c,true);
 line(ctx,-8,-7,0,-7,1.8,c); line(ctx,-8,-3,2,-3,1.8,c); line(ctx,-6,1,6,1,1.8,c);
 line(ctx,-12,12,16,12,2.8,c); arc(ctx,16,12,5,Math.PI*1.5,Math.PI*2.1,2.4,c);
 line(ctx,-9,8,-9,12,2.2,c); line(ctx,10,8,10,12,2.2,c);
 line(ctx,-18,17,-4,17,2,c); line(ctx,2,19,16,19,2,c); }
function caCastle(ctx,c){ var w=2.3,k;
 poly(ctx,[[-18,17],[-18,-6],[-10,-6],[-10,17]],w,c,true);
 poly(ctx,[[10,17],[10,-6],[18,-6],[18,17]],w,c,true);
 poly(ctx,[[-8,17],[-8,-12],[8,-12],[8,17]],w,c,true);
 for(k=0;k<3;k++){ line(ctx,-18+k*6,-6,-18+k*6,-11,2.4,c);
  line(ctx,10+k*6,-6,10+k*6,-11,2.4,c); }
 line(ctx,-8,-12,-8,-17,2.4,c); line(ctx,0,-12,0,-18,2.4,c); line(ctx,8,-12,8,-17,2.4,c);
 poly(ctx,[[0,-18],[9,-15],[0,-12]],2,c,true);
 arc(ctx,0,17,6,Math.PI,0,2.2,c); line(ctx,-6,17,-6,11,2,c); line(ctx,6,17,6,11,2,c);
 disc(ctx,-14,2,2,c); disc(ctx,14,2,2,c); disc(ctx,0,-6,2.2,c);
 line(ctx,-20,17,20,17,2.4,c); }
function caHockey(ctx,c){ var w=2.3;
 line(ctx,-14,-18,8,10,3,c); line(ctx,-9,-18,12,10,2,c);
 poly(ctx,[[6,8],[20,12],[20,17],[4,15]],2.6,c,true);
 ctx.save(); ctx.translate(-11,15); ctx.scale(1.4,0.62); ring(ctx,0,0,6,2.4,c); ctx.restore();
 line(ctx,-19,15,-3,15,1.9,c);
 ring(ctx,-13,-12,6,2.2,c); disc(ctx,-13,-12,2,c);
 line(ctx,14,-14,18,-8,2,c); line(ctx,18,-14,14,-8,2,c); }
function caSnowCloud(ctx,c){ var w=2.3;
 arc(ctx,-8,2,9,Math.PI*0.55,Math.PI*1.85,2.5,c);
 arc(ctx,3,-4,11,Math.PI*1.0,Math.PI*2.0,2.5,c);
 arc(ctx,12,3,8,Math.PI*1.2,Math.PI*2.35,2.5,c);
 line(ctx,-16,6,18,6,2.5,c);
 caFlake(ctx,-11,14,0.42,c); caFlake(ctx,2,16,0.5,c); caFlake(ctx,14,13,0.4,c);
 disc(ctx,-4,-12,2,c); disc(ctx,10,-13,2,c); }
function caBeaver(ctx,c){ var w=2.3;
 ctx.save(); ctx.translate(-2,0); ctx.rotate(-0.12); ctx.scale(1.3,0.92);
 ring(ctx,0,0,12,w,c); ctx.restore();
 ring(ctx,13,-7,7.5,w,c); disc(ctx,15,-9,2,c);
 poly(ctx,[[19,-5],[23,-2],[18,0]],2,c,true);
 poly(ctx,[[13,-1],[18,-1],[18,5],[13,5]],2,c,true); line(ctx,15.5,-1,15.5,5,1.7,c);
 arc(ctx,9,-13,4,Math.PI*0.9,Math.PI*1.9,2.1,c);
 poly(ctx,[[-13,6],[-22,14],[-13,18],[-6,11]],2.3,c,true);
 line(ctx,-18,11,-9,14,1.7,c); line(ctx,-16,15,-8,10,1.7,c);
 arc(ctx,-2,2,7,Math.PI*0.2,Math.PI*1.3,2,c);
 line(ctx,-8,13,-8,18,2.4,c); line(ctx,6,13,6,18,2.4,c);
 line(ctx,-13,18,-3,18,2.2,c); line(ctx,1,18,11,18,2.2,c);
 poly(ctx,[[-20,18],[20,18],[20,21],[-20,21]],1.8,c,true); }
function caToboggan(ctx,c){ var w=2.3;
 poly(ctx,[[-20,14],[10,14],[19,8],[20,-2],[13,-4],[12,5],[6,9],[-20,9]],2.5,c,true);
 line(ctx,-16,11,8,11,1.8,c);
 ring(ctx,-6,-8,5.5,w,c); line(ctx,-6,-2,-5,8,2.6,c);
 line(ctx,-6,1,4,6,2.3,c); line(ctx,-5,8,6,8,2.4,c);
 arc(ctx,-6,-10,6,Math.PI*1.0,Math.PI*2.0,2.6,c); disc(ctx,-6,-16,2.2,c);
 line(ctx,-20,18,-6,18,2,c); line(ctx,2,20,16,20,2,c);
 caFlake(ctx,14,-13,0.45,c); }
function caFlag(ctx,c){ var w=2.3;
 line(ctx,-16,-18,-16,19,3,c); disc(ctx,-16,-19,2.6,c);
 poly(ctx,[[-16,-17],[18,-17],[18,3],[-16,3]],w,c,true);
 line(ctx,-8,-17,-8,3,2.2,c); line(ctx,10,-17,10,3,2.2,c);
 caMaple(ctx,1,-7,0.52,c);
 poly(ctx,[[-20,19],[-12,19],[-16,14]],2,c,true); }
function caIgloo(ctx,c){ var w=2.3,k;
 arc(ctx,0,10,19,Math.PI,0,2.7,c); line(ctx,-19,10,19,10,2.4,c);
 arc(ctx,0,10,13,Math.PI*1.08,Math.PI*1.92,1.9,c);
 arc(ctx,0,10,7,Math.PI*1.1,Math.PI*1.9,1.8,c);
 for(k=0;k<5;k++){ var a=Math.PI*(1.15+k*0.175);
  line(ctx,Math.cos(a)*13,10+Math.sin(a)*13,Math.cos(a)*19,10+Math.sin(a)*19,1.8,c); }
 arc(ctx,0,17,7,Math.PI,0,2.4,c); line(ctx,-7,17,7,17,2.2,c);
 arc(ctx,0,17,4,Math.PI,0,1.9,c);
 line(ctx,-21,17,21,17,2.2,c); disc(ctx,-16,14,2,c); disc(ctx,16,14,2,c); }
function caPoutine(ctx,c){ var w=2.3,k;
 poly(ctx,[[-17,-2],[17,-2],[12,14],[-12,14]],w,c,true);
 arc(ctx,0,14,12,0,Math.PI,2.1,c); line(ctx,-8,19,8,19,2.4,c);
 for(k=0;k<6;k++){ var fx=-13+k*5.2;
  poly(ctx,[[fx,-3],[fx+3,-3],[fx+4,-13-(k%3)*3],[fx+1,-14-(k%3)*3]],2,c,true); }
 wave(ctx,-4,-15,15,c,2.4,3);
 disc(ctx,-8,-6,2.6,c); disc(ctx,3,-8,2.6,c); disc(ctx,11,-5,2.4,c);
 steam(ctx,-6,-16,9,c,1.9); steam(ctx,7,-16,9,c,1.9); }
function caMoose(ctx,c){ var w=2.3;
 poly(ctx,[[-8,-6],[-20,-16],[-21,-6],[-15,-8],[-17,0],[-10,0]],2.3,c,true);
 poly(ctx,[[8,-6],[20,-16],[21,-6],[15,-8],[17,0],[10,0]],2.3,c,true);
 line(ctx,-13,-9,-18,-13,1.7,c); line(ctx,13,-9,18,-13,1.7,c);
 poly(ctx,[[-8,-8],[8,-8],[7,6],[4,17],[-4,17],[-7,6]],w,c,true);
 disc(ctx,-4,-2,2,c); disc(ctx,4,-2,2,c);
 arc(ctx,0,10,5,Math.PI*0.1,Math.PI*0.9,2,c);
 disc(ctx,-3,11,1.8,c); disc(ctx,3,11,1.8,c);
 poly(ctx,[[-3,17],[3,17],[2,21],[-2,21]],2,c,true);
 line(ctx,-8,2,-13,6,2,c); line(ctx,8,2,13,6,2,c); }
function caAurora(ctx,c){ var k;
 for(k=0;k<3;k++){ var pts=[],j;
  for(j=0;j<=6;j++)pts.push([-20+j*6.7,-14+k*7+Math.sin(j*1.4+k)*3.5]);
  poly(ctx,pts,2.6-k*0.4,c); }
 for(k=0;k<5;k++) line(ctx,-16+k*8,-4+((k*7)%5),-18+k*8,4+((k*5)%4),1.6,c);
 disc(ctx,-14,-18,2,c); disc(ctx,8,-19,2.2,c); disc(ctx,17,-10,1.8,c);
 poly(ctx,[[-16,18],[-11,6],[-6,18]],2.2,c,true); line(ctx,-11,18,-11,21,2,c);
 poly(ctx,[[4,18],[10,4],[16,18]],2.2,c,true); line(ctx,10,18,10,21,2,c);
 line(ctx,-20,21,20,21,2,c); }
function caSnowshoe(ctx,c){ var w=2.3,k;
 ctx.save(); ctx.rotate(0.35); ctx.scale(0.72,1.25); ring(ctx,0,0,14,w,c);
 ctx.scale(1.39,0.8);
 for(k=-2;k<=2;k++){ line(ctx,k*5,-13,k*5,13,1.5,c); line(ctx,-10,k*5,10,k*5,1.5,c); }
 ctx.restore();
 poly(ctx,[[-6,-3],[6,-3],[5,6],[-5,6]],2.1,c,true);
 line(ctx,-6,1,6,1,1.8,c); disc(ctx,0,-8,2,c); }
function caMug(ctx,c){ var w=2.3;
 poly(ctx,[[-13,-6],[11,-6],[9,16],[-11,16]],w,c,true);
 arc(ctx,11,4,7,Math.PI*1.5,Math.PI*2.5,2.4,c);
 line(ctx,-13,-1,11,-1,2,c);
 disc(ctx,-7,-9,3.4,c); disc(ctx,0,-10,3.8,c); disc(ctx,7,-9,3.2,c);
 caFlake(ctx,-1,8,0.5,c);
 steam(ctx,-6,-13,9,c,1.9); steam(ctx,5,-13,9,c,1.9);
 line(ctx,-16,20,14,20,2.4,c); }
function caPine(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 poly(ctx,[[0,-20],[7,-8],[-7,-8]],2.2,c,true);
 poly(ctx,[[0,-13],[9,0],[-9,0]],2.2,c,true);
 poly(ctx,[[0,-5],[11,9],[-11,9]],2.2,c,true);
 line(ctx,0,9,0,16,2.6,c); disc(ctx,0,-21,2,c); ctx.restore(); }
function caArrow(ctx,x,y,c){ line(ctx,x-13,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); disc(ctx,x-16,y,2.2,c); }
function caPlus(ctx,c){ line(ctx,14,-19,14,-9,2.9,c); line(ctx,9,-14,19,-14,2.9,c);
 line(ctx,10,-3,18,-3,2.6,c); disc(ctx,21,-14,1.7,c); }
function caSteps(ctx,c){ arc(ctx,-13,17,7,Math.PI,0,2.4,c);
 arc(ctx,0,10,7,Math.PI,0,2.4,c); arc(ctx,13,3,7,Math.PI,0,2.4,c);
 line(ctx,-20,17,20,17,2,c); line(ctx,-7,10,20,10,1.7,c); line(ctx,6,3,20,3,1.7,c);
 disc(ctx,-13,13,2.4,c); disc(ctx,0,6,2.4,c); disc(ctx,13,-1,2.4,c);
 disc(ctx,-17,-4,1.8,c); disc(ctx,17,-12,1.8,c); }
function caDots(ctx,c){ disc(ctx,-15,-17,2.5,c); disc(ctx,0,-20,2.7,c); disc(ctx,15,-17,2.5,c); }
function caGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  caFlake(ctx,-8,4,0.85,c); caFlake(ctx,10,8,0.6,c); caFlake(ctx,4,-9,0.55,c); caDots(ctx,c);
 }else if(i===1){ ctx.save(); ctx.translate(-2,-4); caSled(ctx,c); ctx.restore(); caArrow(ctx,1,18,c);
 }else if(i===2){ ctx.save(); ctx.translate(-4,-1); ctx.scale(0.92,0.92); caCabin(ctx,c); ctx.restore();
  textC(ctx,'?',16,-11,'bold 17px sans-serif',c);
 }else if(i===3){ caSteps(ctx,c); ctx.save(); ctx.translate(-11,-12); ctx.scale(0.55,0.55);
  caSnowman(ctx,c); ctx.restore();
 }else if(i===4){ caMaple(ctx,-6,2,0.95,c); caPlus(ctx,c);
  line(ctx,-15,19,-1,19,2.4,c); line(ctx,-15,23,-1,23,2.4,c);
 }else if(i===5){ ctx.save(); ctx.translate(-2,0); caIcicle(ctx,c); ctx.restore(); caDots(ctx,c);
 }else if(i===6){ ctx.save(); ctx.translate(-2,-4); caSkate(ctx,c); ctx.restore(); caArrow(ctx,1,18,c);
 }else if(i===7){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.92,0.92); caCastle(ctx,c); ctx.restore();
  textC(ctx,'?',16,-12,'bold 16px sans-serif',c);
 }else if(i===8){ caSteps(ctx,c); ctx.save(); ctx.translate(-8,-13); ctx.scale(0.6,0.6);
  caHockey(ctx,c); ctx.restore();
 }else if(i===9){ ctx.save(); ctx.translate(-5,1); ctx.scale(0.92,0.92); caSnowCloud(ctx,c); ctx.restore();
  caPlus(ctx,c);
 }else if(i===10){ ctx.save(); ctx.translate(-2,0); ctx.scale(0.92,0.92); caBeaver(ctx,c); ctx.restore();
  caDots(ctx,c);
 }else if(i===11){ ctx.save(); ctx.translate(-1,-4); caToboggan(ctx,c); ctx.restore(); caArrow(ctx,1,18,c);
 }else if(i===12){ ctx.save(); ctx.translate(-4,0); ctx.scale(0.95,0.95); caFlag(ctx,c); ctx.restore();
  textC(ctx,'?',16,14,'bold 16px sans-serif',c);
 }else if(i===13){ caSteps(ctx,c); ctx.save(); ctx.translate(-10,-13); ctx.scale(0.58,0.58);
  caIgloo(ctx,c); ctx.restore();
 }else if(i===14){ ctx.save(); ctx.translate(-5,2); ctx.scale(0.92,0.92); caPoutine(ctx,c); ctx.restore();
  caPlus(ctx,c);
 }else if(i===15){ ctx.save(); ctx.translate(-2,1); ctx.scale(0.92,0.92); caMoose(ctx,c); ctx.restore();
  caDots(ctx,c);
 }else if(i===16){ ctx.save(); ctx.translate(0,-4); caAurora(ctx,c); ctx.restore(); caArrow(ctx,0,19,c);
 }else if(i===17){ ctx.save(); ctx.translate(-4,-1); caSnowshoe(ctx,c); ctx.restore();
  textC(ctx,'?',16,-11,'bold 16px sans-serif',c);
 }else if(i===18){ caSteps(ctx,c); ctx.save(); ctx.translate(-10,-12); ctx.scale(0.58,0.58);
  caMug(ctx,c); ctx.restore();
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  caFlake(ctx,3,-7,0.55,c); caMaple(ctx,3,9,0.45,c);
  line(ctx,-4,15,9,15,1.7,c); poly(ctx,[[8,-17],[13,-17],[13,-9],[10,-12],[8,-9]],1.9,c,true); }
 ctx.restore(); }
function caScene(ctx){ var k,j;
 for(k=0;k<4;k++){ var pts=[];
  for(j=0;j<=12;j++)pts.push([-10+j*40,16+k*13+Math.sin(j*1.15+k*1.7)*7]);
  poly(ctx,pts,3.2-k*0.55,k%2?C_DIM:C_MD); }
 for(k=0;k<28;k++) line(ctx,14+k*16,34+((k*29)%26),10+k*16,48+((k*23)%22),1.3,C_FAINT);
 for(k=0;k<40;k++) disc(ctx,8+((k*67)%436),8+((k*41)%200),k%5===0?2:1.3,k%4===0?C_DIM:C_FAINT);
 ring(ctx,428,26,11,2.2,C_MD); arc(ctx,433,26,9,Math.PI*0.5,Math.PI*1.5,1.8,C_DIM);
 arc(ctx,226,250,300,Math.PI*1.16,Math.PI*1.84,2.2,C_DIM);
 arc(ctx,226,266,360,Math.PI*1.17,Math.PI*1.83,2,C_FAINT);
 ctx.save(); ctx.translate(226,128); ctx.scale(1.9,0.62); ring(ctx,0,0,64,2,C_DIM);
 ring(ctx,0,0,48,1.4,C_FAINT); ctx.restore();
 poly(ctx,[[140,118],[196,128],[226,114],[286,130],[322,118]],1.6,C_FAINT);
 poly(ctx,[[168,142],[226,132],[282,144]],1.5,C_FAINT);
 wave(ctx,122,160,292,C_FAINT,1.6,3); wave(ctx,138,176,276,C_FAINT,1.5,3);
 poly(ctx,CA_POS,2,'rgba(64,255,94,0.30)');
 for(k=0;k<CA_POS.length-1;k++){ var mx=(CA_POS[k][0]+CA_POS[k+1][0])/2,
   my=(CA_POS[k][1]+CA_POS[k+1][1])/2;
  ctx.save(); ctx.translate(mx,my); ctx.rotate(k%2?0.5:-0.5); ctx.scale(0.62,1.15);
  ring(ctx,0,0,5,1.4,C_FAINT); ctx.restore(); }
 for(k=0;k<7;k++){ caPine(ctx,16+k*15,196-(k%2)*8,0.95,k%2?C_DIM:C_MD);
  caPine(ctx,356+k*15,196-((k+1)%2)*8,0.95,k%2?C_MD:C_DIM); }
 ctx.save(); ctx.translate(226,196); ctx.scale(0.8,0.8); caIgloo(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(120,208); ctx.scale(0.62,0.62); caMoose(ctx,C_DIM); ctx.restore();
 ctx.save(); ctx.translate(332,208); ctx.scale(0.62,0.62); caSnowman(ctx,C_DIM); ctx.restore();
 for(k=0;k<70;k++){ var sx=6+((k*53)%440),sy=6+((k*37)%214);
  disc(ctx,sx,sy,k%6===0?2.1:1.3,k%3===0?C_MD:C_FAINT); }
 line(ctx,0,226,452,226,2.2,C_DIM); }
function caWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); caScene(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=CA_POS[i][0],py=CA_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?25:20,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,25,2.6,C_HI); ring(ctx,px,py,30,1.3,C_FAINT); beam(ctx,226,10,px,py-28); }
   caGlyph(ctx,i,px,py,hot?1.05:0.82,hot?C_HI:C_MD); }
  textC(ctx,'CANADA',58,222,'bold 11px sans-serif',C_DIM); caFlake(ctx,404,213,0.55,C_DIM);
  var nm=CA_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,205,nw+20,21);
  textC(ctx,nm,226,221,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  caScene(ctx); ctx.fillStyle='#000000'; ctx.fillRect(196,0,256,226);
  ctx.beginPath(); ctx.arc(112,112,80,0,Math.PI*2); ctx.fillStyle='#000000'; ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); caGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=CA_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,246,112);
  var bl=caWrap(big||CA_NAMES[i],16),dl=caWrap(detail,19).slice(0,4); for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,62+b*25,'bold 19px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,72+bl.length*25+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
