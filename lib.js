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

function tent(ctx,x,base,s,c,hot){ var w=hot?2.8:2;
 poly(ctx,[[x-30*s,base],[x,base-42*s],[x+30*s,base]],w,c,true);
 poly(ctx,[[x-11*s,base],[x,base-24*s],[x+11*s,base]],1.8,c,true);
 line(ctx,x,base-42*s,x,base-54*s,w,c); poly(ctx,[[x,base-54*s],[x+14*s,base-49*s],[x,base-44*s]],w,c,true); }
function tank(ctx,x,base,c){ poly(ctx,[[x-24,base-58],[x+24,base-58],[x+24,base-14],[x-24,base-14]],2.4,c,true);
 ctx.beginPath(); ctx.ellipse(x,base-58,24,8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
 line(ctx,x-24,base-36,x+24,base-36,1.6,C_FAINT);
 line(ctx,x-17,base-14,x-17,base,2.4,c); line(ctx,x+17,base-14,x+17,base,2.4,c);
 line(ctx,x+24,base-24,x+34,base-24,2.4,c); line(ctx,x+34,base-24,x+34,base-15,2.4,c); disc(ctx,x+34,base-11,2.6,c); }
function sign(ctx,cx,base,h,c,hot){ var w=hot?3:2.6,bw=h*0.52,bh=h*0.62,top=base-h;
 line(ctx,cx-bw*0.55,top+bh,cx-bw*0.55,base,3.4,c); line(ctx,cx+bw*0.55,top+bh,cx+bw*0.55,base,3.4,c);
 poly(ctx,[[cx-bw,top],[cx+bw,top],[cx+bw,top+bh],[cx-bw,top+bh]],w,c,true);
 disc(ctx,cx-bw+8,top+8,2.4,c); disc(ctx,cx+bw-8,top+8,2.4,c); disc(ctx,cx-bw+8,top+bh-8,2.4,c); disc(ctx,cx+bw-8,top+bh-8,2.4,c);
 var px=cx-bw*0.38,py=top+bh*0.42;
 disc(ctx,px+8,py-13,7,c);
 poly(ctx,[[px+4,py-5],[px-4,py+14],[px-16,py+30]],4,c);
 poly(ctx,[[px-4,py+14],[px+14,py+20],[px+16,py+34]],4,c);
 poly(ctx,[[px+2,py+1],[px+20,py-8]],3.6,c); poly(ctx,[[px+1,py+3],[px-15,py+10]],3.6,c);
 var ax=cx+bw*0.16,ay=top+bh*0.52;
 line(ctx,ax,ay,ax+bw*0.52,ay,5,c);
 poly(ctx,[[ax+bw*0.52,ay-13],[ax+bw*0.78,ay],[ax+bw*0.52,ay+13]],w,c,true);
 line(ctx,cx-bw+12,top+bh-13,cx+bw-12,top+bh-13,2.2,c);
 textC(ctx,'避難',cx,top+21,'bold 14px sans-serif',c); }
function park(ctx){ line(ctx,8,182,444,182,2.2,'rgba(64,255,94,0.45)');
 line(ctx,26,224,196,184,2,C_DIM); line(ctx,426,224,256,184,2,C_DIM);
 line(ctx,150,224,214,184,1.6,C_FAINT); line(ctx,302,224,238,184,1.6,C_FAINT);
 tent(ctx,66,182,0.72,C_DIM,false); tank(ctx,382,182,C_DIM);
 for(var t=0;t<2;t++){ var x=t?332:120; line(ctx,x,182,x,146,3,C_DIM);
   ring(ctx,x,128,21,2,C_DIM); ring(ctx,x-16,140,13,1.8,C_FAINT); ring(ctx,x+16,140,13,1.8,C_FAINT); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'避難の記録 '+n,226,38,'bold 17px sans-serif',C_HI);
   line(ctx,16,186,436,186,2.6,C_MD);
   for(i=0;i<6;i++){ var x=52+i*66; tent(ctx,x,186,0.92,i<n?C_HI:C_DIM,i<n); if(i<n)disc(ctx,x,116,4,C_HI); }
   tank(ctx,404,222,C_DIM);
 } else if(kind==='guide'){ park(ctx);
   sign(ctx,330,196,122,C_HI,true);
   person(ctx,92,186,30,C_HI);
   beam(ctx,106,132,268,104); disc(ctx,268,104,6,C_HI);
   textC(ctx,String(page.data.big||''),226,34,'bold 18px sans-serif',C_HI);
 } else { park(ctx);
   sign(ctx,226,200,132,C_HI,true);
   ring(ctx,226,112,74,1.5,'rgba(125,255,158,0.4)');
   textC(ctx,String(page.data.big||''),226,30,'bold 18px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
