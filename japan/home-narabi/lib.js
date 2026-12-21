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

var NAMES=['新宿','渋谷','池袋','東京','品川','上野'];
var SX=[48,122,196,270,344,410];
function foot(ctx,x,y,a,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(a);
 ctx.beginPath(); ctx.ellipse(0,-5,4.5,8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(0,6,4,3.6,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); ctx.restore(); }
function train(ctx){ var i;
 poly(ctx,[[18,66],[402,58],[434,78],[434,142],[18,142]],2.8,C_MD,true);
 line(ctx,18,96,434,96,2,C_DIM); line(ctx,18,128,434,128,2.4,C_DIM);
 for(i=0;i<6;i++){ var x=SX[i];
   ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; rr(ctx,x-25,72,50,20,4); ctx.stroke();
   line(ctx,x-8,72,x-8,92,1.3,C_FAINT); line(ctx,x+8,72,x+8,92,1.3,C_FAINT);
   poly(ctx,[[x-14,142],[x-14,104],[x+14,104],[x+14,142]],2.2,C_MD);
   line(ctx,x,104,x,142,1.8,C_DIM); disc(ctx,x-4,124,2,C_HI); disc(ctx,x+4,124,2,C_HI); }
 for(i=0;i<7;i++){ ring(ctx,52+i*58,150,9,2.2,C_DIM); disc(ctx,52+i*58,150,2.6,C_MD); }
 line(ctx,24,162,428,162,2.6,C_DIM);
 for(i=0;i<12;i++) line(ctx,34+i*34,162,26+i*34,172,1.6,C_FAINT);
 poly(ctx,[[402,58],[434,78],[434,96],[402,96]],2,C_DIM);
 disc(ctx,420,112,5,C_HI); ring(ctx,420,112,9,1.6,C_MD); }
function sign(ctx,i,x,y,c,hot){ var w=hot?2.8:2;
 line(ctx,x,y-30,x,y-16,2,c);
 ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,x-27,y-16,54,30,7); ctx.stroke(); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.3; rr(ctx,x-22,y-11,44,20,5); ctx.stroke();
 disc(ctx,x-17,y-1,3.4,c);
 textC(ctx,NAMES[i],x+5,y+6,(hot?'bold 14px':'12px')+' sans-serif',c);
 if(hot){ ring(ctx,x,y-1,38,1.5,'rgba(125,255,158,0.5)'); disc(ctx,x,y+22,3.6,C_HI); } }
function platform(ctx){ poly(ctx,[[8,220],[120,178],[444,178],[444,220]],2.2,C_DIM);
 line(ctx,8,220,120,178,3,C_MD); line(ctx,120,178,444,178,3,C_MD);
 for(var i=0;i<10;i++) line(ctx,132+i*32,186,120+i*32,218,1.3,C_FAINT);
 for(var k=0;k<8;k++) disc(ctx,140+k*40,184,2.2,'rgba(125,255,158,0.55)'); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 var detail=String((page.data&&page.data.detail)||'');
 var status=String((page.data&&page.data.status)||'');
 if(kind==='queue'){ textC(ctx,status||'並び確認',226,28,'bold 15px sans-serif',C_HI);
   poly(ctx,[[286,52],[428,52],[428,196],[286,196]],3,C_MD,true);
   line(ctx,357,52,357,196,2.4,C_DIM);
   ctx.strokeStyle=C_DIM; ctx.lineWidth=2; rr(ctx,302,70,38,52,5); ctx.stroke(); ctx.strokeStyle=C_DIM; ctx.lineWidth=2; rr(ctx,374,70,38,52,5); ctx.stroke();
   disc(ctx,346,140,4,C_HI); disc(ctx,368,140,4,C_HI);
   line(ctx,286,178,428,178,2.4,C_DIM);
   poly(ctx,[[14,216],[286,196],[428,196],[444,216]],2.2,C_DIM);
   for(i=0;i<6;i++){ var fx=52+i*40,fy=206-i*3;
     foot(ctx,fx,fy-8,-0.12,i===5?C_HI:C_MD); foot(ctx,fx+17,fy+7,0.12,i===5?C_HI:C_DIM); }
   beam(ctx,286,92,116,150); person(ctx,116,206,34,C_HI);
   ring(ctx,357,124,86,1.4,'rgba(125,255,158,0.4)');
   textC(ctx,'ドア前',357,218,'bold 12px sans-serif',C_HI);
   if(detail)textC(ctx,detail,150,218,'11px sans-serif',C_MD);
 } else if(kind==='arrival'){ textC(ctx,status||'到着守候',226,28,'bold 15px sans-serif',C_HI);
   poly(ctx,[[150,196],[196,86],[256,86],[302,196]],2.2,C_DIM);
   line(ctx,176,196,214,96,2,C_FAINT); line(ctx,276,196,238,96,2,C_FAINT);
   for(i=0;i<5;i++){ var ry=112+i*20,rw=18+i*13; line(ctx,226-rw,ry,226+rw,ry,1.8,C_FAINT); }
   ctx.strokeStyle=C_MD; ctx.lineWidth=3.2; rr(ctx,168,58,116,104,18); ctx.stroke(); ctx.strokeStyle=C_DIM; ctx.lineWidth=2.2; rr(ctx,184,74,84,38,8); ctx.stroke();
   line(ctx,226,74,226,112,2,C_DIM); line(ctx,184,126,268,126,2.4,C_DIM);
   disc(ctx,192,142,8,C_HI); ring(ctx,192,142,14,2,C_MD);
   disc(ctx,260,142,8,C_HI); ring(ctx,260,142,14,2,C_MD);
   beam(ctx,192,142,92,196); beam(ctx,260,142,360,196);
   line(ctx,196,58,214,38,2.4,C_MD); line(ctx,256,58,238,38,2.4,C_MD); line(ctx,204,40,248,40,2.4,C_MD);
   ring(ctx,372,88,34,2.8,C_HI); disc(ctx,372,88,3.4,C_HI);
   line(ctx,372,88,372,64,3,C_HI); line(ctx,372,88,390,98,3,C_HI);
   for(i=0;i<12;i++){ var a=i*Math.PI/6; disc(ctx,372+Math.cos(a)*28,88+Math.sin(a)*28,1.8,C_MD); }
   person(ctx,76,196,30,C_MD); foot(ctx,112,202,-0.1,C_MD); foot(ctx,132,210,0.1,C_DIM);
   textC(ctx,'まもなく到着',226,218,'bold 13px sans-serif',C_HI);
 } else { train(ctx); platform(ctx);
   textC(ctx,'ホームの並び',226,28,'bold 18px sans-serif',C_HI);
   for(i=0;i<6;i++){ var isHot=detail.indexOf(NAMES[i])>=0;
     sign(ctx,i,SX[i],188,isHot?C_HI:C_DIM,isHot); }
   if(detail)textC(ctx,detail,226,222,'11px sans-serif',C_MD);
   else if(status)textC(ctx,status,226,222,'11px sans-serif',C_MD);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
