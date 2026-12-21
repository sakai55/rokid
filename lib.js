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

var NAMES=['黒豆','数の子','田作り','紅白なます','伊達巻','栗きんとん'];
function food(ctx,i,x,y,c,hot){ var w=hot?2.8:2;
 if(i===0){ for(var k=0;k<6;k++)disc(ctx,x-16+(k%3)*16,y-8+Math.floor(k/3)*16,5.6,c); }
 else if(i===1){ for(var k2=-1;k2<=1;k2++){ ctx.beginPath(); ctx.ellipse(x+k2*16,y,7,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); } }
 else if(i===2){ for(var k3=-1;k3<=1;k3++){ arc(ctx,x,y+k3*11,18,Math.PI*1.08,Math.PI*1.92,w,c); disc(ctx,x+16,y+k3*11-4,2.6,c);} }
 else if(i===3){ for(var k4=0;k4<5;k4++)line(ctx,x-20+k4*10,y-16,x-14+k4*10,y+16,2.2,c); }
 else if(i===4){ ring(ctx,x,y,16,w,c); arc(ctx,x,y,10,0.3,4.4,2,c); arc(ctx,x,y,5,2.2,6.0,1.8,c); }
 else { disc(ctx,x-10,y+4,11,c); disc(ctx,x+12,y+2,10,c); poly(ctx,[[x-2,y-16],[x+6,y-24],[x+10,y-14]],w,c,true); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'詰め終わった品 '+n,226,38,'bold 17px sans-serif',C_HI);
   for(i=0;i<3;i++){ var y=76+i*40; poly(ctx,[[126,y],[326,y],[326,y+32],[126,y+32]],2.2,i<n?C_HI:C_DIM,true); line(ctx,226,y,226,y+32,1.6,C_FAINT); }
   food(ctx,0,176,92,n>0?C_HI:C_DIM,n>0); food(ctx,4,276,132,n>1?C_HI:C_DIM,n>1); food(ctx,5,176,172,n>2?C_HI:C_DIM,n>2);
 } else if(kind==='confirm'){ var sel=0; try{sel=page._load().selected||0;}catch(e){} var done=page._n||0;
   poly(ctx,[[56,66],[216,66],[216,196],[56,196]],2.6,C_MD,true); food(ctx,sel,136,130,C_HI,true);
   textC(ctx,NAMES[sel],136,220,'bold 15px sans-serif',C_HI);
   for(i=0;i<4;i++){ var x=262+i*46; ring(ctx,x,120,16,2.4,i<done?C_HI:C_DIM); if(i<done)disc(ctx,x,120,5,C_HI); }
   textC(ctx,String(page.data.big||''),330,76,'bold 16px sans-serif',C_HI);
 } else { poly(ctx,[[46,58],[406,58],[406,196],[46,196]],2.6,C_DIM,true);
   line(ctx,166,58,166,196,1.8,C_FAINT); line(ctx,286,58,286,196,1.8,C_FAINT); line(ctx,46,127,406,127,1.8,C_FAINT);
   for(i=0;i<6;i++){ var x=106+(i%3)*120,y=i<3?86:152,hot=i===(page._idx||0);
     food(ctx,i,x,y,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,x,y,34,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],x,y+34,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,36,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
