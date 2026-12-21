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

var NAMES=['明治神宮','浅草寺','伏見稲荷','伊勢神宮','出雲大社','厳島神社'];
var SX=[48,124,200,276,352,416];
function ema(ctx,i,x,y,c,hot){ var w=hot?2.8:2; line(ctx,x,y-34,x,y-16,1.8,c);
 poly(ctx,[[x-24,y-16],[x,y-30],[x+24,y-16],[x+24,y+22],[x-24,y+22]],w,c,true);
 if(i===0){ ring(ctx,x,y+2,10,w,c); disc(ctx,x,y+2,3,c); }
 else if(i===1){ poly(ctx,[[x-14,y+14],[x-14,y-6],[x+14,y-6],[x+14,y+14]],w,c); poly(ctx,[[x-18,y-6],[x,y-16],[x+18,y-6]],w,c,true); }
 else if(i===2){ line(ctx,x-14,y-8,x+14,y-8,3,c); line(ctx,x-10,y-8,x-10,y+14,w,c); line(ctx,x+10,y-8,x+10,y+14,w,c); line(ctx,x-12,y+2,x+12,y+2,2,c); }
 else if(i===3){ poly(ctx,[[x-16,y+12],[x,y-14],[x+16,y+12]],w,c,true); line(ctx,x,y-14,x,y-20,w,c); }
 else if(i===4){ arc(ctx,x,y-2,15,Math.PI,0,w,c); line(ctx,x-15,y-2,x+15,y-2,w,c); line(ctx,x,y+13,x,y+4,w,c); disc(ctx,x,y+16,3,c); }
 else { line(ctx,x-16,y-10,x+16,y-10,3,c); line(ctx,x-12,y-10,x-12,y+14,w,c); line(ctx,x+12,y-10,x+12,y+14,w,c); wave(ctx,y+18,x-18,x+18,c,1.8,3); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'御朱印 '+n,226,40,'bold 17px sans-serif',C_HI);
   poly(ctx,[[96,64],[356,64],[356,202],[96,202]],2.4,C_DIM,true); line(ctx,226,64,226,202,1.8,C_FAINT);
   for(i=0;i<6;i++){ var x=i<3?161:291,y=96+(i%3)*40; ring(ctx,x,y,15,2.2,i<n?C_HI:C_DIM); if(i<n)disc(ctx,x,y,4.4,C_HI); }
 } else if(kind==='confirm'){ var sel=0; try{sel=page._load().selected||0;}catch(e){} var done=page._n||0;
   line(ctx,30,66,422,66,3,C_MD); ema(ctx,sel,140,140,C_HI,true); ring(ctx,140,142,58,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[sel],140,222,'bold 15px sans-serif',C_HI);
   for(i=0;i<4;i++){ var x=268+i*44; person(ctx,x,150,20,i<done?C_HI:C_DIM); if(i<done)disc(ctx,x,104,4.4,C_HI); }
   textC(ctx,String(page.data.big||''),330,80,'bold 15px sans-serif',C_HI);
 } else { line(ctx,14,72,438,72,3,C_MD); line(ctx,14,168,438,168,2,C_DIM);
   for(i=0;i<6;i++){ var x=SX[i],y=i%2?150:104,hot=i===(page._idx||0);
     ema(ctx,i,x,y,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,x,y+2,40,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],x,206,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,36,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
