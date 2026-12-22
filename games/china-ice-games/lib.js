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

var IC_NAMES=['冰雕数数','雪橇方向','冰雪问答','堆雪人步骤','冰雪算数','冰灯数数','滑冰方向','冬捕问答','做冰糖葫芦步骤','门票算数',
 '雪花数数','冰梯方向','民俗问答','滑雪步骤','年货算数','冰花数数','归途方向','诗词问答','暖身步骤','冰雪记录'];
var IC_POS=[[56,44],[138,36],[218,48],[300,38],[382,46],[96,86],[178,78],[258,90],[340,80],[416,92],
 [58,130],[142,122],[224,134],[306,124],[388,136],[92,174],[172,166],[254,176],[338,168],[414,178]];
function icFlake(ctx,x,y,r,c){ var a; for(a=0;a<6;a++){ var t=a*Math.PI/3,ex=x+Math.cos(t)*r,ey=y+Math.sin(t)*r;
  line(ctx,x,y,ex,ey,1.9,c); line(ctx,ex,ey,ex-Math.cos(t-0.6)*r*0.38,ey-Math.sin(t-0.6)*r*0.38,1.5,c);
  line(ctx,ex,ey,ex-Math.cos(t+0.6)*r*0.38,ey-Math.sin(t+0.6)*r*0.38,1.5,c); } disc(ctx,x,y,1.9,c); }
function icSnowman(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 ring(ctx,0,9,10,2.3,c); ring(ctx,0,-7,7,2.3,c); disc(ctx,-2.5,-8.5,1.4,c); disc(ctx,2.5,-8.5,1.4,c);
 line(ctx,0,-6,6,-4.5,2,c); arc(ctx,0,-5,4,Math.PI*0.15,Math.PI*0.85,1.7,c);
 line(ctx,-7,-13,7,-13,2.6,c); poly(ctx,[[-5,-13],[-4,-20],[4,-20],[5,-13]],2.1,c,true);
 line(ctx,-6,4,-15,-3,2.2,c); line(ctx,6,4,15,-2,2.2,c);
 disc(ctx,0,5,1.6,c); disc(ctx,0,11,1.6,c); ctx.restore(); }
function icLantern(ctx,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 line(ctx,0,-19,0,-13,2,c); poly(ctx,[[-6,-13],[6,-13],[5,-9],[-5,-9]],2.1,c,true);
 ctx.save(); ctx.scale(1,0.82); ring(ctx,0,1,12,2.3,c); ctx.restore();
 ctx.save(); ctx.scale(0.45,0.82); ring(ctx,0,1,12,1.6,c); ctx.restore();
 line(ctx,-12,1,12,1,1.6,c); disc(ctx,0,1,2.6,c);
 poly(ctx,[[-5,10],[5,10],[6,14],[-6,14]],2.1,c,true);
 line(ctx,-3,14,-3,19,1.8,c); line(ctx,0,14,0,20,1.8,c); line(ctx,3,14,3,19,1.8,c); ctx.restore(); }
function icSkate(ctx,c){ poly(ctx,[[-13,-15],[3,-15],[5,-3],[16,3],[16,9],[-13,9]],2.3,c,true);
 line(ctx,-13,-7,4,-7,1.8,c); line(ctx,-6,-15,-5,-7,1.7,c); line(ctx,1,-15,2,-7,1.7,c);
 line(ctx,-10,9,-10,14,2.2,c); line(ctx,11,9,11,14,2.2,c);
 line(ctx,-17,16,18,16,2.8,c); poly(ctx,[[18,16],[22,12],[22,16]],2,c,true); }
function icPlus(ctx,c){ line(ctx,13,-19,13,-9,2.8,c); line(ctx,8,-14,18,-14,2.8,c);
 line(ctx,15,-4,19,0,2.3,c); line(ctx,19,-4,15,0,2.3,c); }
function icArrow(ctx,x,y,c){ line(ctx,x-12,y,x+8,y,2.8,c);
 poly(ctx,[[6,y-6],[17,y],[6,y+6]],2.4,c,true); }
function icSteps(ctx,c){ poly(ctx,[[-18,16],[-18,6],[-6,6],[-6,-3],[5,-3],[5,-12],[18,-12]],2.3,c);
 disc(ctx,-12,1,2.6,c); disc(ctx,0,-8,2.6,c); disc(ctx,12,-17,2.6,c); line(ctx,-18,16,18,16,1.8,c); }
function icTicket(ctx,c){ poly(ctx,[[-19,-10],[19,-10],[19,10],[-19,10]],2.3,c,true);
 arc(ctx,-19,0,5,Math.PI*1.5,Math.PI*2.5,2.1,c); arc(ctx,19,0,5,Math.PI*0.5,Math.PI*1.5,2.1,c);
 line(ctx,7,-10,7,10,1.8,c); icFlake(ctx,-6,0,6.5,c);
 disc(ctx,13,-4,2,c); disc(ctx,13,4,2,c); }
function icGlyph(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3,k; if(i===0){
  poly(ctx,[[-14,16],[-14,-6],[-8,-6],[-8,-13],[-2,-13],[-2,-6],[4,-6],[4,-16],[10,-16],[10,-6],[15,-6],[15,16]],w,c,true);
  poly(ctx,[[-4,16],[-4,6],[1,2],[6,6],[6,16]],1.9,c,true);
  line(ctx,-14,0,15,0,1.6,c); disc(ctx,-11,-10,1.8,c); disc(ctx,7,-11,1.8,c);
  disc(ctx,-17,-16,2.2,c); disc(ctx,18,-18,2.2,c); disc(ctx,0,-20,2,c);
 }else if(i===1){ poly(ctx,[[-17,8],[10,8],[17,2]],2.6,c); line(ctx,-17,13,12,13,2.6,c);
  arc(ctx,12,13,6,Math.PI*0.5,Math.PI*1.6,2.4,c);
  line(ctx,-11,8,-11,13,2,c); line(ctx,4,8,4,13,2,c);
  poly(ctx,[[-13,8],[-13,-2],[2,-2],[8,8]],2.1,c,true); line(ctx,-13,3,5,3,1.7,c);
  icArrow(ctx,2,-13,c);
 }else if(i===2){ poly(ctx,[[-17,14],[-15,-2],[-6,-13],[6,-13],[15,-2],[17,14]],w,c,true);
  line(ctx,-16,3,16,3,1.8,c); line(ctx,-9,-8,-10,14,1.6,c); line(ctx,9,-8,10,14,1.6,c);
  poly(ctx,[[-5,14],[-5,2],[0,-3],[5,2],[5,14]],2,c,true);
  icFlake(ctx,-12,-14,5,c); textC(ctx,'?',13,22,'bold 15px sans-serif',c);
 }else if(i===3){ icSteps(ctx,c); icSnowman(ctx,-8,-12,0.55,c);
 }else if(i===4){ poly(ctx,[[-19,-13],[8,-13],[8,13],[-19,13]],w,c,true);
  icFlake(ctx,-6,0,9,c); icPlus(ctx,c);
 }else if(i===5){ icLantern(ctx,-6,0,0.95,c); icLantern(ctx,12,-6,0.6,c);
  disc(ctx,-17,-15,2.2,c); disc(ctx,2,-18,2.2,c); disc(ctx,17,12,2.2,c);
 }else if(i===6){ ctx.save(); ctx.translate(-3,-4); ctx.scale(0.92,0.92); icSkate(ctx,c); ctx.restore();
  icArrow(ctx,2,20,c); line(ctx,-18,12,-8,12,1.7,c);
 }else if(i===7){ ring(ctx,-4,-3,15,w,c);
  for(k=-2;k<=2;k++){ line(ctx,-4+k*6,-17,-4+k*6,11,1.4,c); line(ctx,-18,-3+k*6,10,-3+k*6,1.4,c); }
  poly(ctx,[[-11,2],[-2,-4],[7,2],[-2,7]],2.1,c,true); disc(ctx,3,0,1.7,c);
  poly(ctx,[[-11,2],[-16,-3],[-16,7]],2,c,true);
  line(ctx,-4,-18,-4,-22,2.2,c); textC(ctx,'?',15,22,'bold 15px sans-serif',c);
 }else if(i===8){ icSteps(ctx,c); line(ctx,9,-20,15,2,2.4,c);
  ring(ctx,10,-15,4.6,2.2,c); ring(ctx,12,-6,4.6,2.2,c); ring(ctx,14,3,4.6,2.2,c);
  disc(ctx,10,-15,1.6,c); disc(ctx,12,-6,1.6,c);
 }else if(i===9){ icTicket(ctx,c); icPlus(ctx,c);
 }else if(i===10){ icFlake(ctx,-10,-8,8,c); icFlake(ctx,9,-2,10,c); icFlake(ctx,-6,12,6.5,c);
  disc(ctx,15,-15,2.2,c); disc(ctx,-17,4,2.2,c); disc(ctx,16,14,2.2,c);
 }else if(i===11){ poly(ctx,[[-18,16],[-18,8],[-8,8],[-8,0],[2,0],[2,-8],[12,-8],[12,-16],[19,-16]],w,c);
  line(ctx,-18,16,19,16,1.8,c); line(ctx,-13,8,-13,16,1.6,c); line(ctx,-3,0,-3,8,1.6,c);
  line(ctx,7,-8,7,0,1.6,c); icFlake(ctx,-13,-12,5.5,c); icArrow(ctx,4,-19,c);
 }else if(i===12){ ring(ctx,-3,-2,15,w,c); ring(ctx,-3,-2,10.5,1.6,c);
  icFlake(ctx,-3,-2,7.5,c); line(ctx,-3,-17,-3,-21,2.2,c); disc(ctx,-3,-22,2,c);
  line(ctx,-10,11,-13,18,2,c); line(ctx,4,11,7,18,2,c);
  textC(ctx,'?',16,22,'bold 15px sans-serif',c);
 }else if(i===13){ icSteps(ctx,c); line(ctx,-16,-8,2,-19,2.6,c); line(ctx,-12,-4,6,-15,2.6,c);
  arc(ctx,2,-19,4,Math.PI*1.2,Math.PI*2.1,2.2,c); arc(ctx,6,-15,4,Math.PI*1.2,Math.PI*2.1,2.2,c);
  line(ctx,-8,-13,-4,-9,2,c); line(ctx,-4,-9,0,-13,2,c);
 }else if(i===14){ poly(ctx,[[-15,-4],[6,-4],[9,16],[-12,16]],w,c,true);
  arc(ctx,-4,-4,7,Math.PI,0,2.2,c); line(ctx,-11,-4,3,-4,1.8,c);
  textC(ctx,'福',-4,10,'bold 13px sans-serif',c); icPlus(ctx,c);
 }else if(i===15){ poly(ctx,[[-17,-16],[10,-16],[10,16],[-17,16]],w,c,true);
  line(ctx,-17,0,10,0,1.7,c); line(ctx,-4,-16,-4,16,1.7,c);
  icFlake(ctx,-10,-8,5.5,c); icFlake(ctx,3,8,5.5,c); icFlake(ctx,3,-8,4,c);
  disc(ctx,16,-14,2.2,c); disc(ctx,17,-4,2.2,c); disc(ctx,16,6,2.2,c);
 }else if(i===16){ poly(ctx,[[-16,2],[-4,-11],[8,2]],2.5,c);
  poly(ctx,[[-12,2],[-12,14],[4,14],[4,2]],2.2,c,true);
  poly(ctx,[[-7,14],[-7,6],[-1,6],[-1,14]],1.9,c,true); disc(ctx,-4,-14,2.2,c);
  poly(ctx,[[6,16],[12,10],[18,16]],2,c); icArrow(ctx,6,20,c);
 }else if(i===17){ poly(ctx,[[-16,-15],[-2,-11],[12,-15],[12,13],[-2,17],[-16,13]],w,c,true);
  line(ctx,-2,-11,-2,17,1.9,c); line(ctx,-12,-7,-6,-5,1.7,c); line(ctx,-12,0,-6,2,1.7,c);
  line(ctx,2,-5,8,-7,1.7,c); line(ctx,2,2,8,0,1.7,c);
  textC(ctx,'?',16,22,'bold 15px sans-serif',c);
 }else if(i===18){ icSteps(ctx,c); ring(ctx,-11,-16,5,2.2,c);
  line(ctx,-11,-11,-8,-2,2.6,c); line(ctx,-8,-2,-15,5,2.3,c); line(ctx,-8,-2,-1,4,2.3,c);
  line(ctx,-10,-8,-19,-14,2.3,c); line(ctx,-10,-8,0,-13,2.3,c);
  steam(ctx,14,-6,12,c,1.9);
 }else{ poly(ctx,[[-13,-17],[13,-17],[13,17],[-13,17]],w,c,true); line(ctx,-8,-17,-8,17,2,c);
  icFlake(ctx,3,-7,7,c); icSnowman(ctx,3,10,0.42,c); line(ctx,-4,15,9,15,1.7,c); }
 ctx.restore(); }
function icTower(ctx,x,base,h,wd,c){ poly(ctx,[[x-wd,base],[x-wd,base-h],[x-wd*0.55,base-h],[x-wd*0.55,base-h-9],
  [x-wd*0.15,base-h-9],[x-wd*0.15,base-h],[x+wd*0.25,base-h],[x+wd*0.25,base-h-9],[x+wd*0.65,base-h-9],
  [x+wd*0.65,base-h],[x+wd,base-h],[x+wd,base]],2.2,c,true);
 poly(ctx,[[x-6,base-h-9],[x,base-h-30],[x+6,base-h-9]],2.1,c,true); disc(ctx,x,base-h-33,2.6,c);
 poly(ctx,[[x-6,base],[x-6,base-22],[x,base-30],[x+6,base-22],[x+6,base]],1.9,c,true);
 poly(ctx,[[x-5,base-h+16],[x-5,base-h+30],[x,base-h+24],[x+5,base-h+30],[x+5,base-h+16]],1.7,c,true);
 line(ctx,x-wd,base-h+38,x+wd,base-h+38,1.4,C_FAINT); }
function icBack(ctx){ var k;
 fillPoly(ctx,[[0,226],[0,120],[70,84],[150,110],[230,72],[320,104],[400,80],[452,108],[452,226]],C_FILL);
 poly(ctx,[[0,120],[70,84],[150,110],[230,72],[320,104],[400,80],[452,108]],2,C_FAINT);
 ring(ctx,414,28,14,2,C_DIM); ring(ctx,414,28,20,1.3,C_FAINT);
 arc(ctx,410,24,9,Math.PI*0.9,Math.PI*1.7,1.7,C_DIM);
 for(k=0;k<26;k++) disc(ctx,18+((k*71)%416),14+((k*43)%196),1.5,C_FAINT);
 for(k=0;k<12;k++){ var sx=30+((k*97)%392),sy=20+((k*61)%180); icFlake(ctx,sx,sy,4.5,C_FAINT); }
 icTower(ctx,34,150,86,22,C_DIM); icTower(ctx,424,158,96,24,C_DIM); icTower(ctx,226,128,58,17,C_FAINT);
 poly(ctx,[[56,150],[396,150]],1.6,C_FAINT);
 ctx.strokeStyle=C_MD; ctx.lineWidth=3.4; ctx.lineCap='round'; ctx.beginPath();
 ctx.moveTo(52,64); ctx.bezierCurveTo(150,44,210,110,300,96); ctx.bezierCurveTo(360,87,398,120,404,152); ctx.stroke();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.beginPath();
 ctx.moveTo(52,74); ctx.bezierCurveTo(150,54,210,120,300,106); ctx.bezierCurveTo(358,97,390,128,396,154); ctx.stroke();
 for(k=0;k<7;k++){ var lx=84+k*48; line(ctx,lx,58+((k%2)*16),lx,150,1.3,C_FAINT); }
 line(ctx,10,196,442,196,2.4,C_MD); line(ctx,10,222,442,222,2.2,C_DIM);
 for(k=0;k<9;k++){ var cx=36+k*50; poly(ctx,[[cx,204],[cx+16,198],[cx+30,206],[cx+14,212]],1.3,C_FAINT,true); }
 wave(ctx,214,16,436,C_FAINT,1.6,3);
 icSnowman(ctx,36,196,0.85,C_DIM); icSnowman(ctx,420,198,0.7,C_DIM);
 icLantern(ctx,120,196,0.62,C_DIM); icLantern(ctx,332,196,0.62,C_DIM);
 person(ctx,196,220,11,C_DIM); person(ctx,268,218,10,C_DIM);
 line(ctx,184,222,208,222,1.8,C_DIM); line(ctx,256,220,280,220,1.8,C_DIM);
 for(k=0;k<6;k++){ var px2=64+k*66; poly(ctx,[[px2,196],[px2+7,178],[px2+14,196]],1.7,C_FAINT,true);
  poly(ctx,[[px2+2,186],[px2+7,172],[px2+12,186]],1.6,C_FAINT,true); } }
function icWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
 if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out; }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var big=String(page.data.big||''),detail=String(page.data.detail||''); var i; if(kind==='index'){
  var sel=Math.max(0,Math.min(19,page._idx||0)); icBack(ctx); for(i=0;i<20;i++){ var hot=i===sel;
   var px=IC_POS[i][0],py=IC_POS[i][1];
   ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(px,py,hot?27:22,0,Math.PI*2); ctx.fill();
   if(hot){ ring(ctx,px,py,27,2.6,C_HI); ring(ctx,px,py,32,1.3,C_FAINT); beam(ctx,414,28,px,py-28); }
   icGlyph(ctx,i,px,py,hot?1.12:0.88,hot?C_HI:C_MD); }
  textC(ctx,'冰雪节',72,219,'bold 12px sans-serif',C_DIM); icFlake(ctx,412,212,8,C_DIM);
  var nm=IC_NAMES[sel],nw=textW(nm,15);
  ctx.fillStyle='#000000'; ctx.fillRect(226-nw/2-10,202,nw+20,23); textC(ctx,nm,226,219,'bold 15px sans-serif',C_HI); }else{
  var num=parseInt(String(kind).slice(1),10); if(!(num>=1&&num<=20))num=((page._idx||0)%20)+1; i=num-1;
  icBack(ctx); ctx.fillStyle='#000000'; ctx.fillRect(198,0,254,226);
  ctx.fillStyle='#000000'; ctx.beginPath(); ctx.arc(112,112,68,0,Math.PI*2); ctx.fill();
  ring(ctx,112,112,70,2.4,C_HI); ring(ctx,112,112,78,1.3,C_FAINT); icGlyph(ctx,i,112,112,2.9,C_HI);
  var nm2=IC_NAMES[i],nw2=textW(nm2,12); ctx.fillStyle='#000000'; ctx.fillRect(112-nw2/2-8,192,nw2+16,22);
  textC(ctx,nm2,112,208,'bold 12px sans-serif',C_HI); beam(ctx,188,112,248,112);
  var bl=icWrap(big||IC_NAMES[i],8).slice(0,3),dl=icWrap(detail,12).slice(0,5);
  var y0=116-(bl.length*26+dl.length*19)/2; for(var b=0;b<bl.length;b++)
   textC(ctx,bl[b],340,y0+20+b*26,'bold 20px sans-serif',C_HI); for(var d=0;d<dl.length;d++)
   textC(ctx,dl[d],340,y0+26+bl.length*26+d*19,'13px sans-serif',C_MD); }
 labels(ctx,page,list); errStamp(ctx,page); }
