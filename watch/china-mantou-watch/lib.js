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

var NAMES=['白面馒头','刀切馒头','南瓜馒头','紫薯馒头','红糖馒头','荞麦馒头'];
function mantou(ctx,i,x,y,r,c,hot){ var w=hot?2.8:2;
 if(i===0){ arc(ctx,x,y+r*0.55,r,Math.PI,0,w,c); line(ctx,x-r,y+r*0.55,x+r,y+r*0.55,w,c);
   arc(ctx,x,y-r*0.28,r*0.34,Math.PI*0.2,Math.PI*1.5,1.8,c); disc(ctx,x,y-r*0.3,2.4,c); }
 else if(i===1){ poly(ctx,[[x-r,y+r*0.62],[x-r*0.92,y-r*0.55],[x+r*0.92,y-r*0.55],[x+r,y+r*0.62]],w,c,true);
   line(ctx,x-r*0.92,y-r*0.2,x+r*0.92,y-r*0.2,1.6,c); line(ctx,x-r*0.34,y-r*0.55,x-r*0.34,y+r*0.62,1.6,c); line(ctx,x+r*0.34,y-r*0.55,x+r*0.34,y+r*0.62,1.6,c); }
 else if(i===2){ ctx.beginPath(); ctx.ellipse(x,y,r,r*0.82,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   for(var k=-1;k<=1;k++){ ctx.beginPath(); ctx.ellipse(x,y,Math.abs(k)*r*0.55+2,r*0.8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.6; ctx.stroke(); }
   line(ctx,x,y-r*0.82,x+4,y-r*1.02,2.6,c); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(x,y,r*1.18,r*0.58,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[x-r*1.18,y],[x-r*1.34,y-r*0.18],[x-r*1.3,y+r*0.24]],w,c); poly(ctx,[[x+r*1.18,y],[x+r*1.34,y-r*0.18],[x+r*1.3,y+r*0.24]],w,c);
   disc(ctx,x-r*0.5,y-2,2.2,c); disc(ctx,x+r*0.1,y+3,2.2,c); disc(ctx,x+r*0.62,y-3,2.2,c); }
 else if(i===4){ arc(ctx,x,y+r*0.5,r,Math.PI,0,w,c); line(ctx,x-r,y+r*0.5,x+r,y+r*0.5,w,c);
   arc(ctx,x,y-r*0.05,r*0.62,Math.PI*0.1,Math.PI*1.75,1.8,c); arc(ctx,x,y-r*0.05,r*0.36,Math.PI*0.3,Math.PI*1.9,1.8,c); disc(ctx,x,y-r*0.05,2.4,c); }
 else { poly(ctx,[[x-r,y+r*0.6],[x-r*0.55,y-r*0.5],[x,y-r*0.88],[x+r*0.55,y-r*0.5],[x+r,y+r*0.6]],w,c,true);
   disc(ctx,x-r*0.42,y+r*0.16,2.2,c); disc(ctx,x+r*0.3,y-r*0.18,2.2,c); disc(ctx,x+r*0.44,y+r*0.34,2.2,c); disc(ctx,x-r*0.08,y+r*0.4,2.2,c); }
}
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'出笼的馒头 '+n+' 只',226,40,'bold 17px sans-serif',C_HI);
   ctx.beginPath(); ctx.ellipse(226,176,196,24,0,0,Math.PI*2); ctx.strokeStyle=C_DIM; ctx.lineWidth=2.6; ctx.stroke();
   for(var k=0;k<13;k++) line(ctx,56+k*28,162,56+k*28,190,1.3,C_FAINT);
   for(i=0;i<6;i++){ var x=74+i*62; mantou(ctx,i,x,138,21,i<n?C_HI:C_DIM,i<n);
     textC(ctx,NAMES[i],x,214,(i<n?'bold 11px':'10px')+' sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='watch'){ for(var t=0;t<2;t++){ var y=156+t*28;
     poly(ctx,[[76,y],[376,y],[366,y+28],[86,y+28]],2.4,t?C_DIM:C_MD,true);
     for(var k2=0;k2<9;k2++) line(ctx,104+k2*31,y+3,104+k2*31,y+25,1.4,C_FAINT);
     line(ctx,82,y+14,370,y+14,1.4,C_FAINT); }
   mantou(ctx,page._idx||0,226,104,52,C_HI,true);
   ctx.beginPath(); ctx.ellipse(226,156,150,17,0,0,Math.PI); ctx.strokeStyle=C_MD; ctx.lineWidth=2.6; ctx.stroke();
   for(i=-2;i<=2;i++) steam(ctx,226+i*52,66-Math.abs(i)*4,30,C_MD,2.4);
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
 } else { ctx.beginPath(); ctx.ellipse(226,134,192,86,0,0,Math.PI*2); ctx.strokeStyle=C_DIM; ctx.lineWidth=2.8; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(226,134,172,74,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(226,134,118,50,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(226,134,58,25,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
   for(var k3=0;k3<12;k3++){ var a=k3*Math.PI/6; line(ctx,226,134,226+Math.cos(a)*188,134+Math.sin(a)*83,1.2,C_FAINT); }
   ring(ctx,226,134,13,2,C_DIM); disc(ctx,226,134,3.4,C_DIM);
   for(i=0;i<6;i++){ var aa=-Math.PI/2+i*Math.PI/3,x2=226+Math.cos(aa)*122,y2=134+Math.sin(aa)*50,hot=i===(page._idx||0);
     mantou(ctx,i,x2,y2,hot?26:22,hot?C_HI:C_DIM,hot);
     if(hot){ ring(ctx,x2,y2,36,1.5,'rgba(125,255,158,0.5)'); steam(ctx,x2,y2-30,20,C_MD,2.2); }
     textC(ctx,NAMES[i],x2,y2+40,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
