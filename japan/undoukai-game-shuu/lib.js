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

var NAMES=['綱引き数え','玉入れ数え','徒競走','借り物競争','騎馬戦方向','大玉転がし','障害物競走','玉入れ方向','リレー順番','綱引きリズム','徒競走色','玉入れ色','大玉方向','借り物計算','騎馬戦','玉入れ計算','徒競走数え','障害物方向','リレー計算','運動会記録'];
function item(ctx,i,x,y,c,hot){ var w=hot?2.8:2; var t=i%5;
 if(t===0){ line(ctx,x-16,y,x+16,y,3,c); for(var k=-1;k<=1;k++)line(ctx,x+k*10,y-5,x+k*10,y+5,1.8,c); }
 else if(t===1){ line(ctx,x,y+16,x,y-6,w,c); arc(ctx,x,y-10,12,Math.PI,0,w,c); line(ctx,x-12,y-10,x+12,y-10,1.6,c); disc(ctx,x-5,y-20,3.4,c); disc(ctx,x+6,y-23,3.4,c); }
 else if(t===2){ ring(ctx,x,y,14,w,c); arc(ctx,x,y,8,0.4,4.2,1.8,c); }
 else if(t===3){ line(ctx,x-4,y+16,x-4,y-16,w,c); poly(ctx,[[x-4,y-16],[x+16,y-10],[x-4,y-3]],w,c,true); }
 else { poly(ctx,[[x-15,y+14],[x-15,y-6],[x+15,y-6],[x+15,y+14]],w,c,true); line(ctx,x-15,y+4,x+15,y+4,1.6,c); } }
function track(ctx){ ctx.beginPath(); ctx.ellipse(226,138,196,72,0,0,Math.PI*2); ctx.strokeStyle='rgba(64,255,94,0.55)'; ctx.lineWidth=2.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,138,168,54,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.8; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,138,140,38,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
 line(ctx,226,66,226,102,2,C_DIM);
 poly(ctx,[[186,138],[186,104],[266,104],[266,138]],2,C_DIM);
 textC(ctx,'入場門',226,128,'bold 13px sans-serif',C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='index'){ track(ctx);
   for(i=0;i<20;i++){ var a=i*Math.PI/10- Math.PI/2,x=226+Math.cos(a)*182,y=138+Math.sin(a)*63,hot=i===(page._idx||0);
     item(ctx,i,x,y,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,x,y,25,1.5,'rgba(125,255,158,0.55)'); }
   textC(ctx,String(page.data.big||NAMES[page._idx||0]),226,160,'bold 17px sans-serif',C_HI);
 } else { var n=parseInt(kind.slice(1),10)-1; track(ctx);
   item(ctx,n,120,128,C_HI,true); ring(ctx,120,128,46,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[n]||'',330,116,'bold 16px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),330,152,'bold 21px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
