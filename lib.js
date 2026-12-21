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

var NAMES=['龙井','铁观音','普洱','大红袍','茉莉花','白茶'];
var SX=[48,124,200,276,352,416];
function terraces(ctx){ for(var r=0;r<4;r++){ var y=104+r*30; ctx.beginPath(); ctx.moveTo(-10,y+22);
  ctx.quadraticCurveTo(140,y-16,300,y+8); ctx.quadraticCurveTo(400,y+22,462,y+2);
  ctx.strokeStyle=r%2?C_FAINT:'rgba(64,255,94,0.4)'; ctx.lineWidth=2; ctx.stroke();
  for(var b=0;b<9;b++){ var bx=26+b*50,by=y+14+((b+r)%3)*4; arc(ctx,bx,by,9,Math.PI,0,1.6,'rgba(64,255,94,0.5)'); } } }
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ poly(ctx,[[x-20,base],[x+20,base],[x+14,base-30],[x-14,base-30]],w,c,true); arc(ctx,x,base-30,15,Math.PI,0,w,c); line(ctx,x-8,base-38,x+8,base-38,1.8,c); }
 else if(i===1){ ring(ctx,x,base-20,19,w,c); ring(ctx,x,base-20,11,1.6,c); disc(ctx,x,base-20,3,c); }
 else if(i===2){ disc(ctx,x,base-20,19,c); ring(ctx,x,base-20,19,w,C_DIM); ring(ctx,x,base-20,12,1.6,C_DIM); }
 else if(i===3){ arc(ctx,x,base-8,17,Math.PI,0,w,c); line(ctx,x-17,base-8,x+17,base-8,w,c); poly(ctx,[[x+15,base-18],[x+30,base-26],[x+27,base-12]],w,c,true); arc(ctx,x-20,base-16,8,Math.PI*0.5,Math.PI*1.6,w,c); disc(ctx,x,base-28,3.4,c); }
 else if(i===4){ for(var k=0;k<5;k++){var a=-Math.PI/2+k*2*Math.PI/5; ctx.beginPath(); ctx.ellipse(x+Math.cos(a)*12,base-22+Math.sin(a)*12,7,11,a+Math.PI/2,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();} disc(ctx,x,base-22,3.4,c); }
 else { poly(ctx,[[x-16,base],[x+16,base],[x+16,base-34],[x-16,base-34]],w,c,true); line(ctx,x-16,base-24,x+16,base-24,1.6,c); arc(ctx,x,base-16,8,Math.PI,0,1.8,c); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'买好的茶 '+n,226,40,'bold 17px sans-serif',C_HI);
   line(ctx,40,92,412,92,3,C_MD);
   for(i=0;i<6;i++){ var x=66+i*64; line(ctx,x,92,x,108,2,C_DIM); poly(ctx,[[x-20,108],[x+20,108],[x+20,158],[x-20,158]],2.2,i<n?C_HI:C_DIM,true); scene(ctx,i,x,150,i<n?C_HI:C_DIM,i<n); }
 } else if(kind==='detail'){ var sel=0; try{sel=page._load().selected||0;}catch(e){} var done=page._n||0;
   terraces(ctx); scene(ctx,sel,140,168,C_HI,true); ring(ctx,140,140,56,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[sel]+'摊',140,204,'bold 16px sans-serif',C_HI);
   for(i=0;i<4;i++){ var x=266+i*46; arc(ctx,x,128,15,Math.PI,0,2.4,i<done?C_HI:C_DIM); line(ctx,x,128,x,146,2,i<done?C_HI:C_DIM); if(i<done)disc(ctx,x,112,4,C_HI); }
   textC(ctx,String(page.data.big||''),330,76,'bold 16px sans-serif',C_HI);
 } else { terraces(ctx);
   var BY=[150,138,158,142,152,140];
   for(i=0;i<6;i++){ var hot=i===(page._idx||0); scene(ctx,i,SX[i],BY[i],hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i],BY[i]-22,36,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],206,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,36,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
