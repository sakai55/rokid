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

var NAMES=['それいけ','がんばれ','チャンス','勝利'];
var SX=[70,176,276,382];
var BY=[192,170,170,192];
function flagScene(ctx,i,x,base,s,c,hot){ var w=hot?3:2.2,top=base-66*s;
 line(ctx,x,base,x,top,3.4*s,c); disc(ctx,x,top-4*s,3.4*s,c);
 var lift=hot?-7*s:0;
 poly(ctx,[[x,top+2*s+lift],[x+30*s,top+7*s+lift],[x+46*s,top+1*s+lift],[x+34*s,top+15*s+lift],[x+46*s,top+27*s+lift],[x+28*s,top+23*s+lift],[x,top+28*s+lift]],w,c,true);
 if(hot)fillPoly(ctx,[[x+3*s,top+5*s+lift],[x+30*s,top+9*s+lift],[x+42*s,top+4*s+lift],[x+32*s,top+15*s+lift],[x+42*s,top+24*s+lift],[x+27*s,top+20*s+lift],[x+3*s,top+24*s+lift]],'rgba(125,255,158,0.22)');
 textC(ctx,NAMES[i].charAt(0),x+20*s,top+21*s+lift,'bold '+Math.round(15*s)+'px sans-serif',c);
 poly(ctx,[[x-24*s,base-16*s],[x-6*s,base-24*s],[x-6*s,base-4*s],[x-24*s,base-10*s]],w,c,true);
 line(ctx,x-15*s,base-11*s,x-13*s,base,w,c);
 person(ctx,x+16*s,base,13*s,c);
 if(hot){ arc(ctx,x-26*s,base-14*s,15*s,Math.PI*0.65,Math.PI*1.35,2.2,'rgba(125,255,158,0.7)');
   arc(ctx,x-26*s,base-14*s,24*s,Math.PI*0.7,Math.PI*1.3,1.8,'rgba(125,255,158,0.45)'); } }
function stands(ctx){ for(var r=0;r<4;r++){ arc(ctx,226,230,78+r*36,Math.PI*1.04,Math.PI*1.96,r===3?2.4:1.8,r%2?C_FAINT:'rgba(64,255,94,0.4)'); }
 for(var k=-3;k<=3;k++){ var a=Math.PI*1.5+k*0.24;
   line(ctx,226+Math.cos(a)*82,230+Math.sin(a)*82,226+Math.cos(a)*184,230+Math.sin(a)*184,1.3,C_FAINT); }
 line(ctx,30,216,422,216,2.2,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'応援記録 '+n,226,40,'bold 17px sans-serif',C_HI);
   stands(ctx);
   for(i=0;i<4;i++){ flagScene(ctx,i,SX[i]-14,BY[i]+14,0.92,i<n?C_HI:C_DIM,i<n);
     textC(ctx,NAMES[i],SX[i],222,'11px sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='play'){ var sel=(typeof page._idx==='number')?page._idx:0,oi=(page._oi===1)?1:0;
   stands(ctx); flagScene(ctx,sel,116,206,1.55,C_HI,true);
   textC(ctx,NAMES[sel],150,222,'bold 14px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),348,84,'bold 19px sans-serif',C_HI);
   poly(ctx,[[322,124],[290,156],[322,188]],oi===0?5:2.4,oi===0?C_HI:C_DIM);
   poly(ctx,[[382,124],[414,156],[382,188]],oi===1?5:2.4,oi===1?C_HI:C_DIM);
   if(oi===0)ring(ctx,306,156,34,1.6,'rgba(125,255,158,0.55)'); else ring(ctx,398,156,34,1.6,'rgba(125,255,158,0.55)');
   textC(ctx,'左',306,214,(oi===0?'bold 14px':'12px')+' sans-serif',oi===0?C_HI:C_MD);
   textC(ctx,'右',398,214,(oi===1?'bold 14px':'12px')+' sans-serif',oi===1?C_HI:C_MD);
 } else { stands(ctx);
   for(i=0;i<4;i++){ var hot=i===(page._idx||0);
     flagScene(ctx,i,SX[i]-14,BY[i],hot?1.08:0.92,hot?C_HI:C_DIM,hot);
     if(hot)ring(ctx,SX[i]+2,BY[i]-36,44,1.5,'rgba(125,255,158,0.55)');
     textC(ctx,NAMES[i],SX[i],222,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||NAMES[page._idx||0]),226,30,'bold 18px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
