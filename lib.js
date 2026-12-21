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

var NAMES=['Lamb','Beef','Pork','Chicken','Kumara','Pumpkin'];
function food(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 poly(ctx,[[x-40,base],[x+40,base],[x+34,base+10],[x-34,base+10]],w,c,true);
 line(ctx,x-34,base+5,x+34,base+5,1.4,c);
 if(i===0){ ctx.beginPath(); ctx.ellipse(x-6,base-15,27,15,-0.35,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   arc(ctx,x-6,base-15,16,Math.PI*0.9,Math.PI*1.8,1.8,c);
   line(ctx,x+16,base-6,x+30,base+1,3,c); disc(ctx,x+32,base-2,4,c); disc(ctx,x+31,base+4,4,c); }
 else if(i===1){ poly(ctx,[[x-28,base],[x-28,base-24],[x-16,base-32],[x+18,base-32],[x+28,base-22],[x+28,base]],w,c,true);
   line(ctx,x-28,base-12,x+28,base-12,1.8,c);
   for(var k=-1;k<=1;k++)line(ctx,x+k*15,base-31,x+k*15,base,1.6,c); }
 else if(i===2){ poly(ctx,[[x-24,base-28],[x+22,base-28],[x+22,base-2],[x-24,base-2]],w,c);
   ctx.beginPath(); ctx.ellipse(x+22,base-15,9,13,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,x+22,base-15,4.5,1.8,c);
   for(var k2=-1;k2<=1;k2++){ arc(ctx,x+k2*15,base-28,7,Math.PI,0,1.8,c); line(ctx,x+k2*15,base-28,x+k2*15,base-2,1.5,c); } }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(x,base-15,29,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   arc(ctx,x-8,base-16,14,Math.PI*0.15,Math.PI*0.95,1.8,c);
   disc(ctx,x-20,base-4,6,c); disc(ctx,x+20,base-4,6,c);
   line(ctx,x-20,base-9,x-26,base-18,2.4,c); line(ctx,x+20,base-9,x+26,base-18,2.4,c);
   disc(ctx,x+27,base-30,5,c); }
 else if(i===4){ ctx.beginPath(); ctx.ellipse(x-4,base-13,30,11,-0.28,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[x-33,base-4],[x-24,base-16],[x-30,base-20]],w,c,true);
   ctx.beginPath(); ctx.ellipse(x+18,base-6,17,7,0.2,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
   disc(ctx,x-12,base-16,2.2,c); disc(ctx,x+2,base-10,2.2,c); }
 else { ctx.beginPath(); ctx.ellipse(x,base-16,26,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,base-16,15,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,base-16,5,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.6; ctx.stroke();
   poly(ctx,[[x-4,base-32],[x+3,base-42],[x+9,base-33]],w,c,true); } }
function coil(ctx,y,x0,x1,c){ var pts=[]; for(var x=x0;x<=x1;x+=27) pts.push([x,y+(((x-x0)/27)%2?9:0)]);
 poly(ctx,pts,2.2,c); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'Roasts done '+n,226,40,'bold 17px sans-serif',C_HI);
   poly(ctx,[[36,62],[416,62],[416,212],[36,212]],2.4,C_DIM,true); coil(ctx,78,64,388,C_FAINT);
   line(ctx,48,184,404,184,2.6,C_MD);
   for(i=0;i<6;i++){ var x=70+i*63;
     ctx.save(); ctx.translate(x,168); ctx.scale(0.62,0.62); ctx.translate(-x,-168);
     food(ctx,i,x,168,i<n?C_HI:C_DIM,i<n); ctx.restore();
     textC(ctx,NAMES[i],x,200,'10px sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='watch'){ poly(ctx,[[56,56],[396,56],[396,214],[56,214]],2.6,C_MD,true);
   poly(ctx,[[68,68],[384,68],[384,202],[68,202]],1.6,C_FAINT,true);
   coil(ctx,78,92,364,C_MD); line(ctx,84,202,368,202,2.6,C_MD);
   ctx.save(); ctx.translate(226,182); ctx.scale(1.85,1.85); ctx.translate(-226,-182);
   food(ctx,page._idx||0,226,182,C_HI,true); ctx.restore();
   for(i=-2;i<=2;i++) steam(ctx,226+i*44,112-Math.abs(i)*3,30,C_MD,2.4);
   textC(ctx,NAMES[page._idx||0],226,222,'bold 13px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
 } else { poly(ctx,[[36,52],[416,52],[416,214],[36,214]],2.6,C_MD,true);
   poly(ctx,[[48,64],[404,64],[404,202],[48,202]],1.6,C_FAINT,true);
   coil(ctx,72,64,388,C_MD);
   line(ctx,48,140,404,140,2.2,C_DIM); line(ctx,48,208,404,208,2.2,C_DIM);
   for(i=0;i<6;i++){ var x=116+(i%3)*110,base=i<3?126:194,hot=i===(page._idx||0);
     if(hot){ steam(ctx,x-15,base-40,20,C_MD,2.2); steam(ctx,x+15,base-40,20,C_MD,2.2); disc(ctx,x,base+14,3.4,C_HI); }
     food(ctx,i,x,base,hot?C_HI:C_DIM,hot);
     textC(ctx,NAMES[i],x,base+26,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
