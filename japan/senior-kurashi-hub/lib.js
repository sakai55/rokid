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

var SR_NAMES=['朝の薬','血圧メモ','買い物リスト','ゴミ出し確認','散歩コース','友人電話','趣味の時間','昼食メニュー','午後の体操','孫への手紙','銀行・年金メモ','予定確認','天気と服装','夕食メニュー','入浴準備','明日の持ち物','連絡先','緊急連絡','日記','暮らし記録'];
var SR_X=[72,142,212,282];
var SR_Y=[64,96,128,160,192];
function srGlyph(ctx,i,x,y,s,c){ var w=2.3,k; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ ctx.fillStyle=C_FILL2; rr(ctx,-13,-16,26,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-13,-16,26,32,3); ctx.stroke();
  line(ctx,-13,-9,13,-9,2,C_MD); line(ctx,0,-16,0,-9,2,C_MD);
  line(ctx,0,-3,0,9,3.4,C_HI); line(ctx,-6,3,6,3,3.4,C_HI);
  disc(ctx,-8,13,2.2,C_MD); disc(ctx,8,13,2.2,C_MD); }
 else if(i===1){ ctx.fillStyle=C_FILL2; rr(ctx,-19,-7,20,15,5); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-19,-7,20,15,5); ctx.stroke();
  line(ctx,-15,-7,-15,8,1.8,C_DIM); line(ctx,-7,-7,-7,8,1.8,C_DIM);
  ring(ctx,10,-6,10,w,c); disc(ctx,10,-6,9,C_FILL);
  line(ctx,10,-6,16,-12,2.4,C_HI); disc(ctx,10,-6,2.2,C_HI);
  arc(ctx,10,-6,6,Math.PI*0.75,Math.PI*1.9,1.7,C_MD);
  ctx.beginPath(); ctx.moveTo(1,6); ctx.quadraticCurveTo(8,14,14,9);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(16,12,4.6,6.4,0.5,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.stroke(); }
 else if(i===2){ arc(ctx,0,-4,13,Math.PI,0,2.4,c); disc(ctx,0,-17,2.4,C_HI);
  poly(ctx,[[-17,-4],[17,-4],[13,16],[-13,16]],w,c,true);
  fillPoly(ctx,[[-15,-2],[15,-2],[12,14],[-12,14]],C_FILL2);
  for(k=0;k<4;k++)line(ctx,-11+k*7,-2,-9+k*6,14,1.7,C_DIM);
  line(ctx,-15,5,15,5,1.7,C_DIM);
  disc(ctx,-7,-7,4.4,C_MD); disc(ctx,3,-9,5,C_HI); disc(ctx,11,-6,3.8,C_MD);
  poly(ctx,[[3,-14],[8,-18],[9,-12]],1.8,C_HI,true); }
 else if(i===3){ poly(ctx,[[-11,-8],[11,-8],[15,16],[-15,16]],w,c,true);
  fillPoly(ctx,[[-9,-6],[9,-6],[13,14],[-13,14]],C_FILL2);
  poly(ctx,[[-6,-8],[0,-17],[6,-8]],2.2,c,true);
  line(ctx,-6,-12,6,-12,2.4,C_HI);
  line(ctx,-5,0,5,0,1.8,C_DIM); line(ctx,-7,7,7,7,1.8,C_DIM);
  poly(ctx,[[-4,3],[1,8],[9,-3]],2.6,C_HI);
  disc(ctx,-16,16,2,C_MD); disc(ctx,16,16,2,C_MD); }
 else if(i===4){ arc(ctx,-11,-11,6,Math.PI*0.9,Math.PI*2.05,3,c);
  line(ctx,-6,-8,-1,16,3,c); disc(ctx,-1,17,2.6,C_MD);
  poly(ctx,[[4,16],[4,8],[10,8],[18,13],[18,16]],2.2,c,true);
  line(ctx,4,13,18,13,1.8,C_MD);
  poly(ctx,[[1,4],[1,-3],[6,-3],[13,1],[13,4]],2,C_DIM,true);
  disc(ctx,14,-13,3.4,C_HI);
  for(k=0;k<4;k++){ var a=k*Math.PI/2+0.4;
   line(ctx,14+Math.cos(a)*5,-13+Math.sin(a)*5,14+Math.cos(a)*8,-13+Math.sin(a)*8,1.8,C_MD); } }
 else if(i===5){ poly(ctx,[[-16,14],[-12,-2],[12,-2],[16,14]],w,c,true);
  fillPoly(ctx,[[-14,12],[-11,0],[11,0],[14,12]],C_FILL2);
  arc(ctx,0,-8,13,Math.PI*1.08,Math.PI*1.92,4.4,c);
  disc(ctx,-13,-6,4.6,C_MD); disc(ctx,13,-6,4.6,C_MD);
  ring(ctx,0,6,5.6,2.2,C_HI); disc(ctx,0,6,1.8,C_HI);
  for(k=0;k<6;k++){ var a2=k*Math.PI/3;
   disc(ctx,Math.cos(a2)*3.6,6+Math.sin(a2)*3.6,1.1,C_MD); }
  line(ctx,-16,16,16,16,2.4,C_MD); }
 else if(i===6){ ctx.fillStyle=C_FILL2; ctx.fillRect(-17,-15,34,30);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-17,-15,34,30);
  for(k=1;k<3;k++){ line(ctx,-17+k*11.3,-15,-17+k*11.3,15,1.6,C_DIM);
   line(ctx,-17,-15+k*10,17,-15+k*10,1.6,C_DIM); }
  poly(ctx,[[0,-13],[7,-4],[5,7],[-5,7],[-7,-4]],2.2,C_HI,true);
  fillPoly(ctx,[[0,-11],[5,-4],[4,5],[-4,5],[-5,-4]],C_FILL);
  textC(ctx,'歩',0,3,'bold 10px sans-serif',C_HI);
  poly(ctx,[[-13,2],[-9,7],[-10,13],[-15,13],[-16,7]],1.8,C_MD,true);
  poly(ctx,[[13,-1],[16,3],[15,8],[11,8],[10,3]],1.8,C_MD,true); }
 else if(i===7){ arc(ctx,0,-2,16,0.12,Math.PI-0.12,3,c);
  line(ctx,-16,-2,16,-2,2.4,c);
  arc(ctx,0,-4,11,Math.PI*1.1,Math.PI*1.9,2.6,C_HI);
  disc(ctx,-6,-9,2.4,C_MD); disc(ctx,3,-12,2.6,C_HI); disc(ctx,9,-8,2.2,C_MD);
  line(ctx,-8,15,8,15,2.6,C_MD);
  line(ctx,8,-14,19,-19,2.6,C_HI); line(ctx,5,-11,17,-15,2.6,C_MD);
  steam(ctx,-9,-13,9,C_DIM,1.8); }
 else if(i===8){ ring(ctx,0,-12,5,w,c); disc(ctx,0,-12,1.8,C_HI);
  line(ctx,0,-7,0,5,3,c);
  line(ctx,0,-4,-13,-15,2.8,c); line(ctx,0,-4,13,-15,2.8,c);
  disc(ctx,-14,-16,2.4,C_HI); disc(ctx,14,-16,2.4,C_HI);
  line(ctx,0,5,-9,17,2.8,c); line(ctx,0,5,9,17,2.8,c);
  line(ctx,-14,18,14,18,2,C_DIM);
  arc(ctx,0,-12,11,Math.PI*1.15,Math.PI*1.85,1.7,C_DIM); }
 else if(i===9){ ctx.fillStyle=C_FILL2; ctx.fillRect(-18,-11,36,23);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-18,-11,36,23);
  poly(ctx,[[-18,-11],[0,3],[18,-11]],2.2,c);
  ctx.strokeStyle=C_MD; ctx.lineWidth=1.8; ctx.strokeRect(9,-8,7,8);
  disc(ctx,12.5,-4,2,C_HI);
  poly(ctx,[[-13,4],[-9,0],[-5,4],[-9,9]],2,C_HI,true);
  line(ctx,-14,12,14,12,2,C_DIM); }
 else if(i===10){ ctx.fillStyle=C_FILL2; rr(ctx,-15,-16,30,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-15,-16,30,32,3); ctx.stroke();
  line(ctx,-9,-16,-9,16,2,C_DIM);
  line(ctx,-4,-9,10,-9,2,C_MD); line(ctx,-4,-3,10,-3,2,C_DIM);
  line(ctx,-4,3,7,3,2,C_DIM);
  ring(ctx,4,11,5.4,2.2,C_HI); textC(ctx,'円',4,14.5,'bold 8px sans-serif',C_HI); }
 else if(i===11){ ctx.fillStyle=C_FILL2; ctx.fillRect(-16,-13,32,29);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-16,-13,32,29);
  line(ctx,-16,-6,16,-6,2.2,C_MD);
  ring(ctx,-9,-16,3.4,2.2,c); ring(ctx,9,-16,3.4,2.2,c);
  for(k=0;k<12;k++){ var gx=-11+(k%4)*7.4,gy=-1+Math.floor(k/4)*6.4;
   disc(ctx,gx,gy,1.5,k===6?C_HI:C_DIM); }
  ring(ctx,-3.6,5.4,4.4,2.2,C_HI); }
 else if(i===12){ disc(ctx,13,-13,5.4,C_MD); disc(ctx,13,-13,2.2,C_HI);
  arc(ctx,-2,0,17,Math.PI,0,3,c);
  arc(ctx,-2,0,11,Math.PI,0,2,C_MD);
  line(ctx,-19,0,-8,-4,2,c); line(ctx,-8,-4,3,0,2,c); line(ctx,3,0,15,0,2,c);
  line(ctx,-2,-17,-2,-20,2.4,c);
  line(ctx,-2,0,-2,13,2.8,c); arc(ctx,2,13,4,0,Math.PI,2.6,c);
  disc(ctx,-14,10,1.8,C_DIM); disc(ctx,10,8,1.8,C_DIM); }
 else if(i===13){ poly(ctx,[[-16,-4],[16,-4],[13,14],[-13,14]],w,c,true);
  fillPoly(ctx,[[-14,-2],[14,-2],[11,12],[-11,12]],C_FILL2);
  arc(ctx,0,-4,13,Math.PI,0,2.6,c); disc(ctx,0,-17,3,C_HI);
  arc(ctx,-17,3,4.6,Math.PI*0.5,Math.PI*1.5,2.4,c);
  arc(ctx,17,3,4.6,-Math.PI*0.5,Math.PI*0.5,2.4,c);
  line(ctx,-13,16,13,16,2.4,C_MD);
  steam(ctx,-7,-16,10,C_DIM,1.8); steam(ctx,7,-16,10,C_DIM,1.8); }
 else if(i===14){ poly(ctx,[[-15,-6],[15,-6],[12,15],[-12,15]],w,c,true);
  fillPoly(ctx,[[-13,-4],[13,-4],[10,13],[-10,13]],C_FILL2);
  line(ctx,-14,1,14,1,2,C_MD); line(ctx,-13,8,13,8,2,C_DIM);
  arc(ctx,0,-6,12,Math.PI*1.1,Math.PI*1.9,2.2,C_HI);
  line(ctx,10,-12,18,-17,2.6,c); disc(ctx,18,-17,3.2,C_MD);
  steam(ctx,-8,-10,11,C_DIM,1.9); steam(ctx,2,-12,13,C_DIM,1.9); }
 else if(i===15){ poly(ctx,[[-15,-4],[15,-4],[18,16],[-18,16]],w,c,true);
  fillPoly(ctx,[[-13,-2],[13,-2],[15,14],[-15,14]],C_FILL2);
  arc(ctx,-6,-4,5,Math.PI,0,2.4,c); arc(ctx,7,-4,5,Math.PI,0,2.4,c);
  line(ctx,-15,4,15,4,1.8,C_DIM);
  rr(ctx,-5,7,10,7,2); ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; ctx.stroke();
  disc(ctx,0,10.5,1.8,C_HI); }
 else if(i===16){ ctx.fillStyle=C_FILL2; rr(ctx,-14,-16,28,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-14,-16,28,32,3); ctx.stroke();
  line(ctx,-8,-16,-8,16,2,C_DIM);
  for(k=0;k<4;k++){ var ty=-12+k*8;
   ctx.fillStyle=k%2?C_FILL:C_FILL2; ctx.fillRect(14,ty,5,6);
   ctx.strokeStyle=C_MD; ctx.lineWidth=1.6; ctx.strokeRect(14,ty,5,6); }
  arc(ctx,2,-4,6,Math.PI*1.05,Math.PI*1.95,3.4,C_HI);
  disc(ctx,-4,-2,2.6,C_MD); disc(ctx,8,-2,2.6,C_MD);
  line(ctx,-3,7,9,7,2,C_MD); line(ctx,-3,12,6,12,2,C_DIM); }
 else if(i===17){ ctx.fillStyle=C_FILL2; rr(ctx,-18,-9,36,24,4); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-18,-9,36,24,4); ctx.stroke();
  arc(ctx,0,-9,9,Math.PI,0,2.6,c);
  line(ctx,0,-3,0,9,4,C_HI); line(ctx,-6,3,6,3,4,C_HI);
  disc(ctx,-13,-4,1.8,C_MD); disc(ctx,13,-4,1.8,C_MD); }
 else if(i===18){ ctx.fillStyle=C_FILL2; rr(ctx,-15,-16,27,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-15,-16,27,32,3); ctx.stroke();
  for(k=0;k<5;k++){ var sy=-11+k*6.4;
   ring(ctx,-15,sy,2.6,1.7,C_MD); }
  line(ctx,-8,-9,7,-9,2,C_MD); line(ctx,-8,-3,7,-3,2,C_DIM);
  line(ctx,-8,3,4,3,2,C_DIM);
  line(ctx,6,14,16,-6,3.4,C_HI);
  poly(ctx,[[16,-6],[12,-1],[18,1]],2.2,C_HI,true);
  disc(ctx,5,15,2,C_MD); }
 else { ctx.fillStyle=C_FILL2; rr(ctx,-14,-16,28,32,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-14,-16,28,32,3); ctx.stroke();
  line(ctx,-14,-9,14,-9,2.2,C_MD);
  line(ctx,-8,-16,-8,16,1.8,C_DIM);
  line(ctx,-3,-3,9,-3,2,C_MD); line(ctx,-3,3,9,3,2,C_DIM);
  line(ctx,-3,9,6,9,2,C_DIM);
  poly(ctx,[[6,-16],[12,-16],[12,-4],[9,-8],[6,-4]],2,C_HI,true);
  poly(ctx,[[-11,11],[-8,14],[-3,7]],2.4,C_HI); }
 ctx.restore(); }
function srRoom(ctx){ var k,j;
 ctx.fillStyle=C_FILL; ctx.fillRect(44,36,308,192);
 for(k=0;k<4;k++)for(j=0;j<4;j++){ var mx=44+k*77,my=36+j*48;
  ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.strokeRect(mx+2,my+2,73,44);
  ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.2; ctx.strokeRect(mx+6,my+6,65,36); }
 for(k=0;k<15;k++)line(ctx,50,44+k*12,346,44+k*12,0.8,'rgba(64,255,94,0.07)');
 ctx.beginPath(); ctx.ellipse(177,128,90,54,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL2; ctx.fill();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2.4; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(177,128,80,45,0,0,Math.PI*2);
 ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
 var zb=[[107,80],[247,80],[107,176],[247,176]];
 for(k=0;k<4;k++){ rr(ctx,zb[k][0]-17,zb[k][1]-11,34,22,7);
  ctx.fillStyle='rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke(); }
 ctx.beginPath(); ctx.ellipse(177,130,11,8,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.stroke();
 poly(ctx,[[187,128],[196,122],[188,134]],1.8,C_MD,true);
 arc(ctx,166,128,6,Math.PI*0.55,Math.PI*1.45,2,C_MD);
 disc(ctx,177,121,2.6,C_HI); steam(ctx,177,116,12,C_DIM,1.7);
 ring(ctx,150,130,5,1.8,C_MD); ring(ctx,204,130,5,1.8,C_MD);
 ctx.fillStyle=C_FILL2; ctx.fillRect(6,44,34,156);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.strokeRect(6,44,34,156);
 line(ctx,6,86,40,86,2,C_DIM); line(ctx,6,150,40,150,2,C_DIM);
 poly(ctx,[[12,78],[23,58],[34,78]],2,C_MD,true);
 disc(ctx,23,68,4.4,C_HI); ring(ctx,23,68,8,1.6,C_DIM);
 disc(ctx,13,80,2,C_HI); disc(ctx,33,80,2,C_HI);
 for(k=0;k<3;k++){ ctx.strokeStyle=C_DIM; ctx.lineWidth=1.6;
  ctx.strokeRect(11,96+k*16,24,12); disc(ctx,23,102+k*16,1.8,C_MD); }
 line(ctx,12,186,34,186,2,C_DIM); disc(ctx,23,174,3.4,C_MD);
 line(ctx,23,164,23,170,2,C_MD);
 ctx.fillStyle='rgba(64,255,94,0.10)'; ctx.fillRect(352,36,24,192);
 for(k=0;k<4;k++)line(ctx,358+k*6,36,358+k*6,228,1.6,C_DIM);
 line(ctx,352,36,352,228,3,C_MD); line(ctx,376,36,376,228,2.4,C_MD);
 for(k=0;k<4;k++)line(ctx,352,62+k*48,376,62+k*48,2.6,C_MD);
 line(ctx,414,118,408,74,4.4,C_DIM); line(ctx,411,92,392,72,2.8,C_DIM);
 line(ctx,410,82,432,62,2.8,C_DIM);
 var pn=[[392,64],[414,48],[436,56],[404,80],[428,78]];
 for(k=0;k<5;k++){ for(j=0;j<7;j++){ var a=-Math.PI*0.85+j*Math.PI*0.28;
   line(ctx,pn[k][0],pn[k][1],pn[k][0]+Math.cos(a)*17,pn[k][1]+Math.sin(a)*12,
     1.5,k%2?C_DIM:C_MD); } disc(ctx,pn[k][0],pn[k][1],2.2,C_MD); }
 poly(ctx,[[392,140],[416,140],[410,128],[398,128]],2.2,C_MD,true);
 disc(ctx,404,122,3,C_HI);
 ctx.fillStyle=C_FILL2; ctx.fillRect(395,140,18,16);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.strokeRect(395,140,18,16);
 disc(ctx,404,148,4,C_HI); ring(ctx,404,148,6.4,1.4,C_DIM);
 line(ctx,400,156,398,172,3,C_DIM); line(ctx,408,156,410,172,3,C_DIM);
 line(ctx,392,174,416,174,2.6,C_DIM);
 var st=[[398,196],[424,182],[404,214],[434,204]];
 for(k=0;k<4;k++){ ctx.beginPath();
  ctx.ellipse(st[k][0],st[k][1],13,6,0.2,0,Math.PI*2);
  ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=C_DIM; ctx.lineWidth=1.6; ctx.stroke(); }
 for(k=0;k<6;k++){ var gx=384+k*12;
  line(ctx,gx,222,gx-3,210,1.5,C_FAINT); line(ctx,gx+4,222,gx+8,211,1.5,C_FAINT); }
 line(ctx,0,36,452,36,2.6,C_MD);
 ring(ctx,322,18,13,2.4,C_MD); disc(ctx,322,18,11.4,C_FILL);
 for(k=0;k<12;k++){ var a2=k*Math.PI/6;
  line(ctx,322+Math.cos(a2)*9,18+Math.sin(a2)*9,322+Math.cos(a2)*11,18+Math.sin(a2)*11,
    1.4,C_DIM); }
 line(ctx,322,18,322,10,2.6,C_HI); line(ctx,322,18,328,21,2.4,C_HI);
 disc(ctx,322,18,2,C_HI);
 line(ctx,177,36,177,42,2,C_DIM);
 poly(ctx,[[160,54],[168,42],[186,42],[194,54]],2.2,C_MD,true);
 disc(ctx,177,56,3.4,C_HI); }
function srWrap(ctx,s,cx,y,size,color,bold,maxW,maxLines){ s=String(s||'');
 if(!s)return y; var lines=[],cur='',i;
 for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){ lines.push(cur); cur=ch; } else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>maxLines)lines=lines.slice(0,maxLines);
 for(i=0;i<lines.length;i++)
  textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||''),detail=String(d.detail||'');
 if(kind!=='index'){ var n=parseInt(String(kind).slice(1),10)-1;
  if(!(n>=0&&n<20))n=((page._idx||0)%20+20)%20;
  srRoom(ctx);
  ctx.fillStyle='rgba(0,0,0,0.74)'; ctx.fillRect(14,30,228,196);
  ring(ctx,128,114,76,1.8,'rgba(125,255,158,0.5)');
  ring(ctx,128,114,64,1.2,C_FAINT);
  if(n%4===0){ for(i=0;i<6;i++){ line(ctx,58+i*28,52,58+i*28,176,0.9,'rgba(64,255,94,0.12)');
    line(ctx,44,66+i*22,212,66+i*22,0.9,'rgba(64,255,94,0.12)'); } }
  else if(n%4===1){ for(i=0;i<9;i++){ var a=-Math.PI*0.9+i*Math.PI*0.22;
    line(ctx,128,44,128+Math.cos(a)*62,44+Math.sin(a)*30,1.5,C_DIM); }
   disc(ctx,128,44,2.6,C_MD); }
  else if(n%4===2){ for(i=0;i<4;i++){ ctx.beginPath();
    ctx.ellipse(66+i*42,192-(i%2)*8,15,6.4,0.15,0,Math.PI*2);
    ctx.strokeStyle=C_DIM; ctx.lineWidth=1.6; ctx.stroke(); } }
  else { for(i=0;i<5;i++){ line(ctx,246+i*5,60,246+i*5,196,1.2,C_FAINT); }
   steam(ctx,64,196,26,C_DIM,1.8); steam(ctx,192,196,26,C_DIM,1.8); }
  srGlyph(ctx,n,128,114,2.9,C_HI);
  beam(ctx,296,64,198,96); disc(ctx,198,96,3.6,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(242,40,198,150);
  var ey=srWrap(ctx,big||SR_NAMES[n],341,74,18,C_HI,true,186,3);
  line(ctx,282,ey+16,400,ey+16,2,C_DIM); disc(ctx,341,ey+16,3,C_HI);
  srWrap(ctx,detail,341,ey+40,12,C_MD,false,186,5);
  var nw=textW(SR_NAMES[n],14)+24; ctx.fillStyle='#000000';
  ctx.fillRect(128-nw/2,204,nw,20);
  textC(ctx,SR_NAMES[n],128,219,'bold 14px sans-serif',C_HI);
 } else { var hot=((page._idx||0)%20+20)%20;
  srRoom(ctx);
  var hx=SR_X[hot%4],hy=SR_Y[Math.floor(hot/4)];
  ctx.beginPath(); ctx.ellipse(hx,hy+8,30,15,0,0,Math.PI*2);
  ctx.fillStyle='rgba(125,255,158,0.16)'; ctx.fill();
  beam(ctx,177,58,hx,hy-16); disc(ctx,hx,hy-16,3.4,C_HI);
  ring(ctx,hx,hy,21,2,'rgba(125,255,158,0.65)');
  for(i=0;i<20;i++){ var gx=SR_X[i%4],gy=SR_Y[Math.floor(i/4)],isHot=i===hot;
   srGlyph(ctx,i,gx,gy,isHot?0.78:0.62,isHot?C_HI:C_MD); }
  if(big){ var bs=big.length>13?13:16;
   var bw=Math.min(296,textW(big,bs)+24);
   ctx.fillStyle='#000000'; ctx.fillRect(10,5,bw,26);
   textC(ctx,big,10+bw/2,24,'bold '+bs+'px sans-serif',C_HI); }
  var nw2=textW(SR_NAMES[hot],14)+30; ctx.fillStyle='#000000';
  ctx.fillRect(177-nw2/2,206,nw2,19);
  textC(ctx,SR_NAMES[hot],177,220,'bold 14px sans-serif',C_HI);
  disc(ctx,177-nw2/2-10,215,3,C_MD); disc(ctx,177+nw2/2+10,215,3,C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
