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

var NAMES=['丢手绢数数','老鹰捉小鸡方向','跳房子问答','滚铁环步骤','斗鸡算数','打陀螺数数','捉迷藏方向','跳皮筋问答','弹玻璃球步骤','拍手歌算数','丢沙包数数','木头人方向','抓石子问答','编花篮步骤','挑棍算数','摸瞎数数','顶牛方向','剪刀石头布问答','做风车步骤','民间游戏记录'];
function prop(ctx,i,x,y,r,c){ var w=r>20?3:2,t=i%6;
 if(t===0){ poly(ctx,[[x-r,y-r*0.8],[x+r,y-r*0.45],[x-r*0.4,y+r*0.5],[x-r,y-r*0.8]],w,c,true); disc(ctx,x-r*0.25,y-r*0.3,r*0.16,c); }
 else if(t===1){ ring(ctx,x,y,r*0.85,w,c); line(ctx,x+r*0.5,y-r*0.7,x+r*1.25,y+r*0.9,w,c); line(ctx,x+r*1.25,y+r*0.9,x+r*0.85,y+r*0.9,w,c); }
 else if(t===2){ line(ctx,x,y-r,x,y-r*0.45,w,c); disc(ctx,x,y-r,r*0.2,c); poly(ctx,[[x-r*0.9,y-r*0.45],[x+r*0.9,y-r*0.45],[x,y+r]],w,c,true); arc(ctx,x,y-r*0.1,r*0.62,Math.PI*0.15,Math.PI*0.85,1.6,c); }
 else if(t===3){ poly(ctx,[[x-r*0.35,y-r*0.55],[x+r*0.35,y-r*0.55],[x+r*0.8,y+r*0.55],[x+r*0.35,y+r*0.9],[x-r*0.35,y+r*0.9],[x-r*0.8,y+r*0.55]],w,c,true); line(ctx,x-r*0.4,y-r*0.35,x+r*0.4,y-r*0.35,1.8,c); disc(ctx,x,y+r*0.25,r*0.18,c); }
 else if(t===4){ line(ctx,x,y+r,x,y-r*0.2,w,c); for(var k=0;k<4;k++){ var a=k*Math.PI/2+0.6; poly(ctx,[[x,y-r*0.2],[x+Math.cos(a)*r,y-r*0.2+Math.sin(a)*r],[x+Math.cos(a+0.7)*r*0.55,y-r*0.2+Math.sin(a+0.7)*r*0.55]],1.8,c,true); } disc(ctx,x,y-r*0.2,r*0.18,c); }
 else { disc(ctx,x-r*0.55,y+r*0.35,r*0.3,c); disc(ctx,x+r*0.1,y-r*0.25,r*0.34,c); disc(ctx,x+r*0.65,y+r*0.45,r*0.28,c); arc(ctx,x,y+r*0.1,r*0.95,Math.PI*1.15,Math.PI*1.85,1.6,c); } }
function tree(ctx,c){ ring(ctx,226,88,52,2.6,c); ring(ctx,188,104,30,1.8,c); ring(ctx,264,104,30,1.8,c); ring(ctx,226,66,30,1.8,c);
 for(var k=0;k<9;k++){ var a=k*Math.PI*2/9+0.4; disc(ctx,226+Math.cos(a)*38,88+Math.sin(a)*34,2.6,c); }
 poly(ctx,[[216,196],[222,132],[230,132],[238,196]],2.6,c); line(ctx,226,140,196,104,2.6,c); line(ctx,226,136,258,100,2.6,c);
 line(ctx,216,196,196,206,2.2,c); line(ctx,238,196,258,206,2.2,c);
 ctx.beginPath(); ctx.ellipse(226,168,194,47,0,0,Math.PI*2); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.8; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,168,168,36,0,0,Math.PI*2); ctx.strokeStyle='rgba(64,255,94,0.3)'; ctx.lineWidth=1.4; ctx.stroke(); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='index'){ tree(ctx,C_MD);
   for(i=0;i<20;i++){ var a=i*Math.PI/10+Math.PI/20,x=226+Math.cos(a)*166,y=172+Math.sin(a)*42,hot=i===(page._idx||0);
     person(ctx,x,hot?y-8:y,hot?16:9,hot?C_HI:C_DIM);
     prop(ctx,i,x+(hot?26:15),y-(hot?34:17),hot?13:7,hot?C_HI:C_DIM);
     if(hot)ring(ctx,x,y-18,30,1.5,'rgba(125,255,158,0.55)'); }
   textC(ctx,String(page.data.big||NAMES[page._idx||0]),226,30,'bold 18px sans-serif',C_HI);
 } else { var n=parseInt(kind.slice(1),10)-1; if(!(n>=0&&n<20))n=page._idx||0; tree(ctx,C_DIM);
   for(i=0;i<20;i++){ var a2=i*Math.PI/10+Math.PI/20; disc(ctx,226+Math.cos(a2)*166,172+Math.sin(a2)*42,2.4,C_FAINT); }
   prop(ctx,n,124,124,38,C_HI); ring(ctx,124,124,56,1.6,'rgba(125,255,158,0.45)');
   person(ctx,124,202,17,C_HI);
   textC(ctx,NAMES[n]||'',338,106,'bold 16px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),338,150,'bold 21px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
