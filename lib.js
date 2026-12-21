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

var NAMES=['Dandy Shandy','Brown Girl','Ring Game','Hopscotch','Marble Math','Bull Pen','River Stone','Anansi Quiz','Kite Steps','Domino Math','Jacks Count','Mango Tree','Duppy Quiz','Bandy Steps','Ludo Math','Cricket','Seashell','Bamboo Quiz','Jump Rope','Record'];
function tile(ctx,i,x,y,c,hot){ var w=hot?2.8:2; var t=i%4;
 poly(ctx,[[x-11,y-17],[x+11,y-17],[x+11,y+17],[x-11,y+17]],w,c,true); line(ctx,x-11,y,x+11,y,1.6,c);
 if(t===0){ disc(ctx,x,y-8,2.6,c); disc(ctx,x-5,y+8,2.4,c); disc(ctx,x+5,y+8,2.4,c); }
 else if(t===1){ disc(ctx,x-5,y-9,2.4,c); disc(ctx,x+5,y-9,2.4,c); disc(ctx,x,y+8,2.8,c); }
 else if(t===2){ disc(ctx,x,y-8,2.8,c); disc(ctx,x-5,y+5,2.4,c); disc(ctx,x+5,y+11,2.4,c); }
 else { disc(ctx,x-5,y-11,2.2,c); disc(ctx,x+5,y-5,2.2,c); disc(ctx,x,y+8,2.8,c); } }
function stack(ctx){ for(var r=0;r<3;r++){ var y=196-r*34; poly(ctx,[[176,y],[276,y],[276,y-30],[176,y-30]],2.4,C_MD,true);
  ring(ctx,206,y-15,10,2,C_DIM); ring(ctx,246,y-15,10,2,C_DIM); disc(ctx,206,y-15,3,C_DIM); disc(ctx,246,y-15,3,C_DIM); }
 for(var s=-1;s<=1;s+=2){ arc(ctx,226+s*74,128,26,s>0?-0.9:Math.PI-0.9,s>0?0.9:Math.PI+0.9,2,'rgba(64,255,94,0.5)');
  arc(ctx,226+s*74,128,40,s>0?-0.8:Math.PI-0.8,s>0?0.8:Math.PI+0.8,1.6,C_FAINT); }
 poly(ctx,[[36,210],[120,196],[226,206],[340,194],[416,210]],2,C_DIM);
 for(var p=0;p<2;p++){ var px=p?404:48; line(ctx,px,210,px+(p?-8:8),150,3,'rgba(64,255,94,0.55)');
  for(var f=0;f<5;f++){ var a=-Math.PI/2+(f-2)*0.5; arc(ctx,px+(p?-8:8)+Math.cos(a)*24,150+Math.sin(a)*18,24,a-0.7,a+0.7,2,'rgba(64,255,94,0.55)'); } } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='index'){ stack(ctx);
   for(i=0;i<20;i++){ var a=Math.PI*(0.03+i*0.049),x=226+Math.cos(a)*178,y=196-Math.sin(a)*158,hot=i===(page._idx||0);
     tile(ctx,i,x,y,hot?C_HI:C_DIM,hot); if(hot)ring(ctx,x,y,26,1.5,'rgba(125,255,158,0.55)'); }
   textC(ctx,String(page.data.big||NAMES[page._idx||0]),226,86,'bold 18px sans-serif',C_HI);
 } else { var n=parseInt(kind.slice(1),10)-1; stack(ctx);
   tile(ctx,n,120,116,C_HI,true); ring(ctx,120,116,48,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[n]||'',330,104,'bold 16px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),330,146,'bold 21px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
