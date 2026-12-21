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

function burst(ctx,x,y,r,c,big){ var k,a;
 for(k=0;k<18;k++){ a=k*Math.PI/9;
   line(ctx,x+Math.cos(a)*r*0.32,y+Math.sin(a)*r*0.32,x+Math.cos(a)*r,y+Math.sin(a)*r,big?2.2:1.8,c);
   disc(ctx,x+Math.cos(a)*r*1.08,y+Math.sin(a)*r*1.08,big?2.6:2,c); }
 ring(ctx,x,y,r*0.62,1.6,'rgba(125,255,158,0.55)');
 ring(ctx,x,y,r*0.3,1.4,'rgba(125,255,158,0.4)');
 disc(ctx,x,y,3.4,C_HI);
 for(k=0;k<10;k++){ a=k*Math.PI/5+0.3;
   disc(ctx,x+Math.cos(a)*r*0.82,y+Math.sin(a)*r*0.82+6,1.8,c); } }
function lantern(ctx,x,y,c,lit){ var w=lit?2.6:2;
 line(ctx,x,y-16,x,y-9,2,c);
 ctx.beginPath(); ctx.ellipse(x,y,9,11,0,0,Math.PI*2);
 if(lit){ ctx.fillStyle='rgba(125,255,158,0.3)'; ctx.fill(); }
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 line(ctx,x-9,y,x+9,y,1.4,c); line(ctx,x-7,y-6,x+7,y-6,1.2,c); line(ctx,x-7,y+6,x+7,y+6,1.2,c);
 line(ctx,x,y+11,x,y+17,2,c); }
function crowd(ctx){ var i,x;
 line(ctx,8,196,444,196,2.6,C_MD);
 ctx.fillStyle=C_FILL; ctx.fillRect(8,198,444,22);
 wave(ctx,14,208,438,'rgba(125,255,158,0.35)',1.5,2.5);
 for(i=0;i<13;i++){ x=26+i*34; if(x>330&&x<430) continue;
   ring(ctx,x,182,7,2,C_DIM); arc(ctx,x,196,11,Math.PI,0,2,C_DIM); } }
function station(ctx,x,base,c){ var w=2.4;
 line(ctx,x-34,base,x-34,base-44,w,c); line(ctx,x+34,base,x+34,base-44,w,c);
 poly(ctx,[[x-42,base-44],[x,base-60],[x+42,base-44]],w,c);
 poly(ctx,[[x-26,base-38],[x+26,base-38],[x+26,base-18],[x-26,base-18]],2.2,c,true);
 textC(ctx,'駅',x,base-23,'bold 15px sans-serif',C_HI);
 line(ctx,x-14,base,x-14,base-14,2,c); line(ctx,x+14,base,x+14,base-14,2,c);
 disc(ctx,x-44,base-30,3,c); disc(ctx,x+44,base-30,3,c); }
function path(ctx,lit){ var i,t,x,y;
 for(i=0;i<=22;i++){ t=i/22; x=70+t*300; y=196-Math.sin(t*Math.PI*0.72)*58-t*8;
   disc(ctx,x,y,2.2,'rgba(125,255,158,0.6)'); }
 for(i=0;i<8;i++){ t=i/7; x=86+t*268; y=188-Math.sin(t*Math.PI*0.72)*54-t*6;
   lantern(ctx,x,y-16,i<lit?C_HI:C_DIM,i<lit); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   burst(ctx,120,64,44,C_MD,false); burst(ctx,352,52,32,C_DIM,false);
   crowd(ctx); path(ctx,Math.min(n,8)); station(ctx,404,196,C_MD);
   textC(ctx,String(page.data.big||('記録 '+n+'件')),226,34,'bold 17px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),226,58,'11px sans-serif',C_MD);
 } else if(kind==='guide'){ burst(ctx,96,58,40,C_MD,false);
   crowd(ctx); path(ctx,8); station(ctx,404,196,C_HI);
   ring(ctx,404,152,50,1.5,'rgba(125,255,158,0.5)');
   person(ctx,64,182,24,C_HI);
   beam(ctx,84,150,356,128); disc(ctx,356,128,5,C_HI);
   poly(ctx,[[356,128],[338,120],[342,138]],2.6,C_HI);
   textC(ctx,String(page.data.big||''),226,36,'bold 18px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),226,60,'11px sans-serif',C_MD);
 } else { burst(ctx,150,72,56,C_MD,true); burst(ctx,330,52,34,C_DIM,false); burst(ctx,414,96,24,C_DIM,false);
   crowd(ctx); path(ctx,4); station(ctx,404,196,C_MD);
   ring(ctx,150,72,68,1.3,'rgba(125,255,158,0.35)');
   textC(ctx,String(page.data.big||''),226,168,'bold 18px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),226,216,'11px sans-serif',C_MD);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
