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

var NAMES=['腊味','排骨','鸡肉','牛肉','香菇滑鸡','咸鱼茄子'];
var SECS=[1800,2100,1500,1800,1500,1200];
var PX=[48,119,190,261,332,403];
function topping(ctx,i,x,y,s,c){ var w=2*s; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 if(i===0){ for(var k=-1;k<=1;k++){ ctx.beginPath(); ctx.ellipse(x+k*11,y+(k===0?-3:2),7,4.4,k*0.5,0,Math.PI*2);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); disc(ctx,x+k*11,y+(k===0?-3:2),1.7,c); } }
 else if(i===1){ for(var k2=-1;k2<=1;k2++){ arc(ctx,x+k2*12,y+3,8,Math.PI*1.1,Math.PI*1.9,w,c);
     line(ctx,x+k2*12-6,y-2,x+k2*12+6,y-2,1.8,c); disc(ctx,x+k2*12,y-5,2,c); } }
 else if(i===2){ for(var k3=-1;k3<=1;k3++){ ctx.beginPath(); ctx.ellipse(x+k3*12,y,8,5.4,k3*0.4,0,Math.PI*2);
     ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); line(ctx,x+k3*12-5,y-2,x+k3*12+5,y+2,1.5,c); } }
 else if(i===3){ for(var k4=-2;k4<=2;k4++){ line(ctx,x+k4*8-4,y+4,x+k4*8+4,y-5,3,c);
     line(ctx,x+k4*8-4,y-1,x+k4*8+1,y-5,1.3,c); } }
 else if(i===4){ for(var k5=-1;k5<=1;k5++){ arc(ctx,x+k5*13,y,8,Math.PI,0,w,c);
     line(ctx,x+k5*13-8,y,x+k5*13+8,y,1.7,c); line(ctx,x+k5*13,y,x+k5*13,y+6,2.4,c);
     disc(ctx,x+k5*13-3,y-4,1.5,c); disc(ctx,x+k5*13+3,y-4,1.5,c); } }
 else { poly(ctx,[[x-18,y],[x-8,y-6],[x+8,y-5],[x+18,y],[x+8,y+5],[x-8,y+6]],w,c,true);
   disc(ctx,x-11,y-1,1.9,c); poly(ctx,[[x+18,y],[x+24,y-6],[x+24,y+6]],w,c,true);
   arc(ctx,x+2,y+8,9,Math.PI*0.15,Math.PI*0.85,2,c); }
 ctx.restore(); }
function pot(ctx,i,x,base,c,hot){ var w=hot?3:2.2;
 arc(ctx,x-27,base-26,8,Math.PI*0.5,Math.PI*1.5,w,c);
 arc(ctx,x+27,base-26,8,-Math.PI*0.5,Math.PI*0.5,w,c);
 poly(ctx,[[x-28,base-38],[x+28,base-38],[x+22,base-4],[x-22,base-4]],w,c);
 ctx.beginPath(); ctx.ellipse(x,base-38,28,7,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 arc(ctx,x,base-40,24,Math.PI,0,w,c);
 line(ctx,x-24,base-40,x+24,base-40,1.6,c);
 if(i===0){ ring(ctx,x,base-58,5,w,c); disc(ctx,x,base-58,1.8,c); }
 else if(i===1){ line(ctx,x-8,base-54,x+8,base-54,3.4,c); line(ctx,x,base-54,x,base-63,3,c); }
 else if(i===2){ disc(ctx,x,base-57,5.4,c); line(ctx,x,base-62,x+4,base-68,2,c); }
 else if(i===3){ poly(ctx,[[x-7,base-52],[x,base-64],[x+7,base-52]],w,c,true); }
 else if(i===4){ arc(ctx,x,base-52,8,Math.PI,0,w,c); line(ctx,x,base-52,x,base-46,2.6,c); }
 else { ctx.beginPath(); ctx.ellipse(x,base-57,9,4.6,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); disc(ctx,x-3,base-57,1.7,c); }
 topping(ctx,i,x,base-22,0.62,c);
 line(ctx,x-20,base-12,x+20,base-12,1.4,c);
 for(var k=-1;k<=1;k++){ var fx=x+k*13;
   poly(ctx,[[fx-6,base+8],[fx,base-2-(hot?4:0)],[fx+6,base+8]],2,hot?'rgba(125,255,158,0.9)':'rgba(64,255,94,0.55)'); }
 if(hot){ steam(ctx,x-13,base-74,26,C_MD,2.4); steam(ctx,x+13,base-74,26,C_MD,2.4); steam(ctx,x,base-80,30,C_HI,2.4); } }
function rail(ctx){ line(ctx,16,196,436,196,3.4,C_MD); line(ctx,16,204,436,204,1.8,C_DIM);
 for(var x=30;x<=430;x+=26)line(ctx,x,196,x-6,204,1.6,C_FAINT);
 line(ctx,26,204,20,220,3,C_DIM); line(ctx,426,204,432,220,3,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,'出锅的煲仔饭 '+n,226,38,'bold 17px sans-serif',C_HI);
   rail(ctx);
   for(i=0;i<6;i++){ var lit=i<Math.min(n,6);
     pot(ctx,i,PX[i],188,lit?C_HI:C_DIM,lit);
     textC(ctx,NAMES[i],PX[i],218,(lit?'bold 11px':'10px')+' sans-serif',lit?C_HI:C_MD); }
 } else if(kind==='watch'){ var sel=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 18px sans-serif',C_HI);
   steam(ctx,176,66,34,C_MD,2.6); steam(ctx,226,58,42,C_HI,2.8); steam(ctx,276,66,34,C_MD,2.6);
   ctx.save(); ctx.translate(226,104); ctx.rotate(-0.1); ctx.translate(-226,-104);
   arc(ctx,226,104,86,Math.PI,0,3,C_HI); line(ctx,140,104,312,104,2.2,C_HI);
   ring(ctx,226,42,11,3,C_HI); disc(ctx,226,42,3.4,C_HI); ctx.restore();
   arc(ctx,116,148,17,Math.PI*0.5,Math.PI*1.5,3.2,C_MD);
   arc(ctx,336,148,17,-Math.PI*0.5,Math.PI*0.5,3.2,C_MD);
   poly(ctx,[[126,116],[326,116],[306,196],[146,196]],3.2,C_MD);
   ctx.beginPath(); ctx.ellipse(226,116,100,17,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.6; ctx.stroke();
   wave(ctx,146,124,306,'rgba(125,255,158,0.7)',2,3);
   topping(ctx,sel,226,112,1.7,C_HI);
   for(i=0;i<9;i++)disc(ctx,158+i*17,140+(i%2)*7,2.2,C_MD);
   line(ctx,140,160,312,160,1.8,C_DIM);
   for(i=0;i<11;i++)disc(ctx,156+i*14,172,1.8,C_DIM);
   poly(ctx,[[146,186],[306,186],[306,196],[146,196]],2,C_HI);
   for(i=0;i<13;i++)line(ctx,154+i*12,196,154+i*12,186,2.2,C_HI);
   textC(ctx,'锅巴',226,182,'bold 11px sans-serif',C_HI);
   for(i=-2;i<=2;i++){ var fx=226+i*38;
     poly(ctx,[[fx-13,220],[fx,202],[fx+13,220]],2.6,'rgba(125,255,158,0.85)');
     poly(ctx,[[fx-6,220],[fx,210],[fx+6,220]],2,C_HI); }
   line(ctx,120,222,332,222,3,C_MD);
   textC(ctx,NAMES[sel],66,120,'bold 15px sans-serif',C_HI);
   textC(ctx,SECS[sel]+' 秒',66,142,'12px sans-serif',C_MD);
 } else { var hot=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 18px sans-serif',C_HI);
   textC(ctx,SECS[hot]+' 秒',226,52,'12px sans-serif',C_MD);
   beam(ctx,226,58,PX[hot],100); disc(ctx,PX[hot],100,4,C_HI);
   rail(ctx);
   for(i=0;i<6;i++){ var isHot=i===hot;
     if(isHot){ ctx.fillStyle=C_FILL; ctx.beginPath(); ctx.ellipse(PX[i],190,34,9,0,0,Math.PI*2); ctx.fill();
       ring(ctx,PX[i],150,40,1.5,'rgba(125,255,158,0.45)'); }
     pot(ctx,i,PX[i],188,isHot?C_HI:C_DIM,isHot);
     textC(ctx,NAMES[i],PX[i],218,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
