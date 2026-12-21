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

var NAMES=['鲜肉馄饨','虾仁馄饨','荠菜馄饨','鸡蛋馄饨','紫菜馄饨','干贝馄饨'];
function wonton(ctx,i,x,y,r,c,hot){ var w=hot?2.8:2;
 poly(ctx,[[x-r,y-r*0.1],[x-r*0.58,y-r*0.62],[x-r*0.34,y+r*0.16]],w,c,true);
 poly(ctx,[[x+r,y-r*0.1],[x+r*0.58,y-r*0.62],[x+r*0.34,y+r*0.16]],w,c,true);
 ctx.beginPath(); ctx.ellipse(x,y,r*0.72,r*0.56,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 poly(ctx,[[x-r*0.6,y-r*0.34],[x-r*0.36,y-r*0.58],[x-r*0.14,y-r*0.38],[x+r*0.08,y-r*0.62],[x+r*0.3,y-r*0.38],[x+r*0.54,y-r*0.56],[x+r*0.62,y-r*0.3]],1.8,c);
 disc(ctx,x,y-r*0.3,3,c);
 line(ctx,x,y-r*0.28,x-r*0.4,y+r*0.3,1.5,c); line(ctx,x,y-r*0.28,x+r*0.4,y+r*0.3,1.5,c); line(ctx,x,y-r*0.28,x,y+r*0.42,1.5,c);
 if(i===0){ disc(ctx,x,y+r*0.16,r*0.17,c); }
 else if(i===1){ arc(ctx,x,y+r*0.14,r*0.26,Math.PI*0.9,Math.PI*2.15,2.4,c); disc(ctx,x+r*0.24,y-r*0.02,2.4,c); }
 else if(i===2){ line(ctx,x,y+r*0.36,x,y-r*0.02,2,c); line(ctx,x,y+r*0.18,x-r*0.24,y+r*0.02,1.8,c); line(ctx,x,y+r*0.18,x+r*0.24,y+r*0.02,1.8,c); }
 else if(i===3){ ring(ctx,x,y+r*0.14,r*0.24,2,c); disc(ctx,x,y+r*0.14,r*0.11,c); }
 else if(i===4){ for(var k=-1;k<=1;k++)line(ctx,x+k*r*0.26,y-r*0.02,x+k*r*0.26+3,y+r*0.34,2.2,c); }
 else { ring(ctx,x,y+r*0.14,r*0.2,2,c); line(ctx,x-r*0.14,y+r*0.14,x+r*0.14,y+r*0.14,1.6,c); } }
function potTop(ctx){ arc(ctx,34,130,15,Math.PI*0.5,Math.PI*1.5,2.6,C_DIM); arc(ctx,418,130,15,-Math.PI*0.5,Math.PI*0.5,2.6,C_DIM);
 ctx.beginPath(); ctx.ellipse(226,130,196,86,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,130,180,74,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,130,148,58,0,Math.PI*0.15,Math.PI*0.85); ctx.strokeStyle='rgba(125,255,158,0.4)'; ctx.lineWidth=1.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,130,148,58,0,Math.PI*1.15,Math.PI*1.85); ctx.strokeStyle='rgba(125,255,158,0.4)'; ctx.lineWidth=1.6; ctx.stroke();
 for(var k=0;k<14;k++){ var a=k*Math.PI/7+0.3; disc(ctx,226+Math.cos(a)*166,130+Math.sin(a)*66,2.2,C_MD); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'出锅的馄饨 '+n,226,40,'bold 17px sans-serif',C_HI);
   line(ctx,30,194,422,194,3,C_MD);
   for(i=0;i<6;i++){ var x=62+i*66,c=i<n?C_HI:C_DIM;
     arc(ctx,x,160,27,0,Math.PI,2.6,c); line(ctx,x-27,160,x+27,160,2.2,c); line(ctx,x-12,188,x+12,188,2.4,c);
     wonton(ctx,i,x,152,17,c,i<n); if(i<n)steam(ctx,x,128,20,C_MD,2); }
 } else if(kind==='watch'){ ctx.beginPath(); ctx.ellipse(226,152,132,26,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=2.6; ctx.stroke();
   poly(ctx,[[96,156],[356,156],[328,202],[124,202]],2.6,C_MD);
   arc(ctx,92,168,13,Math.PI*0.5,Math.PI*1.5,2.4,C_MD); arc(ctx,360,168,13,-Math.PI*0.5,Math.PI*0.5,2.4,C_MD);
   wave(ctx,152,130,322,'rgba(125,255,158,0.55)',2,4);
   wonton(ctx,page._idx||0,226,116,58,C_HI,true);
   for(i=-2;i<=2;i++) steam(ctx,226+i*46,74-Math.abs(i)*3,30,C_MD,2.4);
   for(i=-2;i<=2;i++){ var fx=226+i*42; poly(ctx,[[fx-11,216],[fx,204],[fx+11,216]],2.2,'rgba(125,255,158,0.7)'); }
   line(ctx,116,218,336,218,3,C_MD);
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
 } else { potTop(ctx);
   for(i=0;i<6;i++){ var x=116+(i%3)*110,y=i<3?92:158,hot=i===(page._idx||0);
     if(hot){ ctx.beginPath(); ctx.ellipse(x,y+18,36,11,0,0,Math.PI*2);
       ctx.strokeStyle='rgba(125,255,158,0.55)'; ctx.lineWidth=1.8; ctx.stroke();
       steam(ctx,x-14,y-40,22,C_MD,2.2); steam(ctx,x+14,y-40,22,C_MD,2.2); }
     wonton(ctx,i,x,hot?y-9:y,hot?30:26,hot?C_HI:C_DIM,hot);
     textC(ctx,NAMES[i],x,y+34,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
