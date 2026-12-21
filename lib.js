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

var NAMES=['S.Kaibab','B.Angel','Village','Yavapai','Mather','Hermit'];
var FULL=['South Kaibab Trailhead','Bright Angel Trailhead','Grand Canyon Village','Yavapai Point','Mather Point','Hermit Road'];
var SX=[44,118,192,266,340,414];
var SY=[116,102,94,98,106,120];
function ucScene(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ line(ctx,-3,18,-3,-16,4,c); line(ctx,7,18,7,-8,3,C_DIM);
   ctx.fillStyle=C_FILL2; rr(ctx,-20,-19,40,15,3); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-20,-19,40,15,3); ctx.stroke();
   poly(ctx,[[9,-16],[17,-11.5],[9,-7]],2,C_HI,true);
   line(ctx,-15,-14,-1,-14,2,C_MD); line(ctx,-15,-9,-4,-9,2,C_DIM);
   poly(ctx,[[-14,18],[-8,8],[-2,18]],1.8,C_DIM,true); }
 else if(i===1){ ctx.beginPath(); ctx.ellipse(-2,0,19,10,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[13,-5],[24,-13],[27,-6],[18,3]],w,c,true);
   line(ctx,20,-12,17,-21,2.6,c); line(ctx,24,-12,25,-21,2.6,c);
   disc(ctx,23,-8,1.7,C_HI); line(ctx,-20,-4,-25,9,2.4,c);
   for(k=0;k<4;k++)line(ctx,-14+k*9,8,-15+k*9,19,2.8,c);
   ctx.fillStyle=C_FILL; rr(ctx,-13,-17,11,11,2); ctx.fill();
   ctx.strokeStyle=C_MD; ctx.lineWidth=2; rr(ctx,-13,-17,11,11,2); ctx.stroke();
   ctx.fillStyle=C_FILL; rr(ctx,0,-17,11,11,2); ctx.fill();
   ctx.strokeStyle=C_MD; rr(ctx,0,-17,11,11,2); ctx.stroke(); }
 else if(i===2){ poly(ctx,[[-22,-4],[0,-19],[22,-4]],w,c,true);
   ctx.fillStyle=C_FILL; rr(ctx,-18,-4,36,22,2); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-18,-4,36,22,2); ctx.stroke();
   line(ctx,12,-14,12,-22,3.4,C_MD); steam(ctx,12,-26,12,C_DIM,1.8);
   for(k=0;k<3;k++){ ctx.strokeStyle=C_MD; ctx.lineWidth=1.8;
     rr(ctx,-14+k*11,1,7,8,1); ctx.stroke(); }
   poly(ctx,[[-4,18],[-4,9],[4,9],[4,18]],2,C_HI); disc(ctx,0,-10,3,C_HI); }
 else if(i===3){ poly(ctx,[[-23,-11],[0,-21],[23,-11]],w,c,true);
   line(ctx,-20,-8,20,-8,2.6,C_MD);
   for(k=0;k<4;k++)line(ctx,-16+k*11,-8,-16+k*11,14,3.2,c);
   line(ctx,-21,16,21,16,3,c); line(ctx,-21,19,21,19,2,C_DIM);
   poly(ctx,[[-10,12],[-3,2],[4,9],[10,0],[10,12]],1.8,C_HI);
   line(ctx,-10,6,10,6,1.4,C_DIM); }
 else if(i===4){ for(k=0;k<4;k++)line(ctx,-20+k*13,-6,-20+k*13,18,3,c);
   line(ctx,-23,-6,21,-6,3,c); line(ctx,-23,4,21,4,2.2,C_MD);
   line(ctx,-23,13,21,13,1.8,C_DIM);
   line(ctx,2,-6,8,-16,3,C_HI); disc(ctx,10,-17,4,C_HI); ring(ctx,10,-17,7,1.8,C_MD);
   poly(ctx,[[-16,18],[-9,9],[-2,18]],1.8,C_DIM,true); }
 else { poly(ctx,[[-24,18],[-8,2],[10,2],[24,18]],1.8,C_DIM);
   line(ctx,-13,11,-4,11,2.4,C_HI); line(ctx,3,11,12,11,2.4,C_HI);
   ctx.fillStyle=C_FILL2; rr(ctx,-21,-15,42,20,5); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-21,-15,42,20,5); ctx.stroke();
   for(k=0;k<4;k++){ ctx.strokeStyle=C_MD; ctx.lineWidth=1.8;
     rr(ctx,-17+k*10,-11,7,8,1); ctx.stroke(); }
   ring(ctx,-12,7,4.6,2.4,c); ring(ctx,13,7,4.6,2.4,c);
   disc(ctx,-12,7,1.7,C_HI); disc(ctx,13,7,1.7,C_HI); }
 ctx.restore(); }
function ucCanyon(ctx){ var k;
 ring(ctx,52,38,13,2.4,C_MD); disc(ctx,52,38,4,C_HI);
 for(k=0;k<8;k++){ var a=k*Math.PI/4;
   line(ctx,52+Math.cos(a)*17,38+Math.sin(a)*17,52+Math.cos(a)*22,38+Math.sin(a)*22,1.8,C_DIM); }
 poly(ctx,[[318,44],[348,32],[366,42],[384,30],[414,44],[382,50],[366,46],[350,52]],2.2,C_MD);
 disc(ctx,366,44,3.4,C_MD); line(ctx,366,47,362,56,2,C_MD);
 for(k=0;k<6;k++){ var y=88+k*17;
   fillPoly(ctx,[[0,y],[128+k*12,y],[150+k*9,y+17],[0,y+17]],k%2?C_FILL:C_FILL2);
   fillPoly(ctx,[[452,y],[324-k*12,y],[302-k*9,y+17],[452,y+17]],k%2?C_FILL2:C_FILL);
   line(ctx,0,y,128+k*12,y,1.8,k%2?C_DIM:C_MD);
   line(ctx,324-k*12,y,452,y,1.8,k%2?C_MD:C_DIM);
   line(ctx,128+k*12,y,150+k*9,y+17,1.8,C_DIM);
   line(ctx,324-k*12,y,302-k*9,y+17,1.8,C_DIM); }
 poly(ctx,[[112,102],[160,116],[128,132],[176,146],[146,162],[196,178],[188,192]],2.2,C_HI);
 for(k=0;k<7;k++)disc(ctx,112+k*13,102+k*15,1.8,C_MD);
 fillPoly(ctx,[[150,196],[196,186],[238,198],[282,188],[306,200],[286,210],[232,206],[190,212],[158,206]],C_FILL2);
 wave(ctx,197,158,300,C_HI,2.4,4); wave(ctx,205,166,292,C_MD,2,4);
 line(ctx,14,132,SX[0],SY[0]+24,2,C_DIM); line(ctx,438,132,SX[5],SY[5]+24,2,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||'');
 ucCanyon(ctx);
 if(kind==='guide'){ var bw=textW(big,18)+26;
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,8,bw,29);
   textC(ctx,big,226,29,'bold 18px sans-serif',C_HI);
   ctx.fillStyle='rgba(0,0,0,0.66)'; ctx.fillRect(42,52,218,148);
   ring(ctx,151,124,82,1.5,'rgba(125,255,158,0.45)');
   ucScene(ctx,sel,151,122,2.55,C_HI,true);
   person(ctx,362,132,1.55,C_HI);
   beam(ctx,348,116,238,104); disc(ctx,238,104,4,C_HI);
   line(ctx,306,196,418,196,2.4,C_MD);
   for(i=0;i<5;i++)line(ctx,318+i*22,196,318+i*22,186,2,C_DIM);
   textC(ctx,String(d.detail||''),362,216,'12px sans-serif',C_MD);
   textC(ctx,FULL[sel],151,220,'bold 13px sans-serif',C_HI);
 } else if(kind==='record'){ var n=(recordsOf(page)||[]).length;
   var bw2=textW('Meeting points '+n,17)+26;
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,8,bw2,28);
   textC(ctx,'Meeting points '+n,226,28,'bold 17px sans-serif',C_HI);
   for(i=0;i<6;i++){ var lit=i<n;
     if(lit)ring(ctx,SX[i],SY[i],31,1.8,'rgba(125,255,158,0.55)');
     ucScene(ctx,i,SX[i],SY[i],0.92,lit?C_HI:C_DIM,lit);
     line(ctx,SX[i],SY[i]+26,SX[i],206,1.2,C_FAINT);
     if(lit)disc(ctx,SX[i],206,3.2,C_HI);
     textC(ctx,NAMES[i],SX[i],220,(lit?'bold 11px':'10px')+' sans-serif',lit?C_HI:C_MD); }
 } else { var bw3=textW(big,17)+26;
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw3/2,8,bw3,28);
   textC(ctx,big,226,28,'bold 17px sans-serif',C_HI);
   beam(ctx,226,40,SX[sel],SY[sel]-30); disc(ctx,SX[sel],SY[sel]-30,4,C_HI);
   ring(ctx,SX[sel],SY[sel],34,2,'rgba(125,255,158,0.6)');
   for(i=0;i<6;i++){ var hot=i===sel;
     ucScene(ctx,i,SX[i],SY[i],hot?1.08:0.92,hot?C_HI:C_DIM,hot);
     line(ctx,SX[i],SY[i]+27,SX[i],206,1.2,C_FAINT);
     textC(ctx,NAMES[i],SX[i],220,(hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
