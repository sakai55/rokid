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

var NAMES=['보리차','녹차','유자차','오미자차','국화차','생강차'];
function cup(ctx,i,x,y,r,c,hot){ var w=hot?2.8:2;
 arc(ctx,x,y,r,Math.PI*0.06,Math.PI*0.94,w,c);
 ctx.beginPath(); ctx.ellipse(x,y,r,r*0.3,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 line(ctx,x-r*0.7,y+r*0.95,x+r*0.7,y+r*0.95,2,c);
 if(i===0){ for(var k=-1;k<=1;k++)line(ctx,x+k*r*0.34,y-3,x+k*r*0.34+3,y+3,1.8,c); }
 else if(i===1){ arc(ctx,x,y+2,r*0.4,Math.PI,0,1.8,c); line(ctx,x,y-r*0.34,x,y+2,1.6,c); }
 else if(i===2){ ring(ctx,x,y,r*0.3,1.8,c); disc(ctx,x,y,2.4,c); }
 else if(i===3){ for(var k2=0;k2<5;k2++)disc(ctx,x-r*0.44+k2*r*0.22,y+(k2%2?3:-3),2.4,c); }
 else if(i===4){ for(var k3=0;k3<6;k3++){ var a=k3*Math.PI/3; line(ctx,x,y,x+Math.cos(a)*r*0.4,y+Math.sin(a)*r*0.22,1.8,c); } disc(ctx,x,y,2.6,c); }
 else { poly(ctx,[[x-r*0.4,y+3],[x-r*0.1,y-5],[x+r*0.2,y+2],[x+r*0.44,y-4]],2,c); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; textC(ctx,'우린 차 '+n,226,40,'bold 17px sans-serif',C_HI);
   line(ctx,36,182,416,182,3,C_MD);
   for(i=0;i<6;i++){ var x=74+i*62; cup(ctx,i,x,150,23,i<n?C_HI:C_DIM,i<n); }
 } else if(kind==='watch'){ cup(ctx,page._idx||0,226,122,72,C_HI,true);
   poly(ctx,[[330,168],[392,168],[384,196],[338,196]],2.4,C_MD,true);
   arc(ctx,361,168,20,Math.PI,0,2.2,C_MD); poly(ctx,[[392,176],[416,162],[412,182]],2.2,C_MD,true);
   for(i=-2;i<=2;i++) steam(ctx,226+i*42,84-Math.abs(i)*4,34,C_MD,2.4);
   textC(ctx,String(page.data.big||''),226,30,'bold 19px sans-serif',C_HI);
 } else { line(ctx,30,196,422,196,3,C_MD);
   poly(ctx,[[196,196],[256,196],[248,168],[204,168]],2.2,C_DIM,true); arc(ctx,226,168,18,Math.PI,0,2,C_DIM);
   for(i=0;i<6;i++){ var x=76+(i%3)*150,y=i<3?88:150,hot=i===(page._idx||0);
     cup(ctx,i,x,y,hot?32:28,hot?C_HI:C_DIM,hot); if(hot){ ring(ctx,x,y+8,42,1.5,'rgba(125,255,158,0.5)'); steam(ctx,x,y-24,24,C_MD,2.2); }
     textC(ctx,NAMES[i],x,y+44,(hot?'bold 12px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,32,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
