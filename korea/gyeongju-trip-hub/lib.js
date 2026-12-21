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

var NAMES=['경주역 도착','버스 노선','불국사','석굴암','첨성대','동궁과 월지','황리단길 카페','한옥 숙박','시장 먹거리','박물관','자전거 대여','사진 명소','기념품 목록','환전 계산','날씨 옷차림','분실물 체크','긴급 전화','한국어 인사','음식 주문','여행 기록'];
function item(ctx,i,x,y,c,hot,s){ var w=hot?2.8:2,u=s||1;
 if(i===0){ poly(ctx,[[x-15*u,y+12*u],[x-15*u,y-13*u],[x+15*u,y-13*u],[x+15*u,y+12*u]],w,c,true); line(ctx,x-15*u,y-2*u,x+15*u,y-2*u,1.6,c); disc(ctx,x-7*u,y+6*u,2.4*u,c); disc(ctx,x+7*u,y+6*u,2.4*u,c); line(ctx,x-10*u,y+16*u,x+10*u,y+16*u,1.8,c); }
 else if(i===1){ poly(ctx,[[x-16*u,y+9*u],[x-16*u,y-11*u],[x+16*u,y-11*u],[x+16*u,y+9*u]],w,c,true); line(ctx,x-16*u,y-3*u,x+16*u,y-3*u,1.6,c); ring(ctx,x-9*u,y+12*u,3.4*u,w,c); ring(ctx,x+9*u,y+12*u,3.4*u,w,c); }
 else if(i===2){ poly(ctx,[[x-14*u,y+14*u],[x+14*u,y+14*u],[x+10*u,y+6*u],[x-10*u,y+6*u]],w,c,true); poly(ctx,[[x-11*u,y+3*u],[x+11*u,y+3*u],[x+8*u,y-4*u],[x-8*u,y-4*u]],w,c,true); poly(ctx,[[x-8*u,y-7*u],[x+8*u,y-7*u],[x+4*u,y-14*u],[x-4*u,y-14*u]],w,c,true); line(ctx,x,y-14*u,x,y-18*u,w,c); }
 else if(i===3){ arc(ctx,x,y+14*u,16*u,Math.PI,0,w,c); line(ctx,x-16*u,y+14*u,x+16*u,y+14*u,w,c); disc(ctx,x,y-6*u,4.4*u,c); poly(ctx,[[x-6*u,y+14*u],[x-4*u,y],[x+4*u,y],[x+6*u,y+14*u]],w,c); }
 else if(i===4){ poly(ctx,[[x-9*u,y+15*u],[x-6*u,y-13*u],[x+6*u,y-13*u],[x+9*u,y+15*u]],w,c); line(ctx,x-7*u,y-4*u,x+7*u,y-4*u,1.6,c); line(ctx,x-8*u,y+6*u,x+8*u,y+6*u,1.6,c); poly(ctx,[[x-3*u,y-6*u],[x+3*u,y-6*u],[x+3*u,y],[x-3*u,y]],1.6,c,true); }
 else if(i===5){ ring(ctx,x+8*u,y-10*u,6*u,w,c); poly(ctx,[[x-16*u,y+2*u],[x-6*u,y-8*u],[x+4*u,y+2*u]],w,c); line(ctx,x-13*u,y+2*u,x-13*u,y+10*u,w,c); line(ctx,x+1*u,y+2*u,x+1*u,y+10*u,w,c); wave(ctx,y+14*u,x-16*u,x+16*u,c,1.8,3); }
 else if(i===6){ poly(ctx,[[x-12*u,y-6*u],[x+10*u,y-6*u],[x+7*u,y+10*u],[x-9*u,y+10*u]],w,c,true); arc(ctx,x+13*u,y+1*u,5*u,-Math.PI/2,Math.PI/2,w,c); line(ctx,x-13*u,y+15*u,x+12*u,y+15*u,1.8,c); arc(ctx,x-4*u,y-11*u,4*u,Math.PI,0,1.6,c); }
 else if(i===7){ ctx.beginPath(); ctx.moveTo(x-18*u,y-4*u); ctx.quadraticCurveTo(x,y-18*u,x+18*u,y-4*u); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   line(ctx,x-13*u,y-5*u,x-13*u,y+14*u,w,c); line(ctx,x+13*u,y-5*u,x+13*u,y+14*u,w,c); line(ctx,x-13*u,y+4*u,x+13*u,y+4*u,1.6,c); line(ctx,x,y-6*u,x,y+14*u,1.6,c); }
 else if(i===8){ poly(ctx,[[x-16*u,y-10*u],[x+16*u,y-10*u],[x+12*u,y-16*u],[x-12*u,y-16*u]],w,c,true); arc(ctx,x,y+2*u,13*u,Math.PI*0.05,Math.PI*0.95,w,c); line(ctx,x-13*u,y+2*u,x+13*u,y+2*u,w,c); disc(ctx,x,y-4*u,2.6*u,c); }
 else if(i===9){ poly(ctx,[[x-17*u,y-8*u],[x,y-17*u],[x+17*u,y-8*u]],w,c,true); for(var k=-2;k<=2;k++)line(ctx,x+k*7*u,y-6*u,x+k*7*u,y+10*u,w,c); line(ctx,x-16*u,y+14*u,x+16*u,y+14*u,w,c); }
 else if(i===10){ ring(ctx,x-10*u,y+9*u,6.4*u,w,c); ring(ctx,x+11*u,y+9*u,6.4*u,w,c); poly(ctx,[[x-10*u,y+9*u],[x-2*u,y-4*u],[x+9*u,y-4*u],[x+11*u,y+9*u],[x-1*u,y+9*u],[x-2*u,y-4*u]],1.8,c); line(ctx,x+7*u,y-9*u,x+11*u,y-3*u,w,c); }
 else if(i===11){ poly(ctx,[[x-16*u,y-8*u],[x+16*u,y-8*u],[x+16*u,y+12*u],[x-16*u,y+12*u]],w,c,true); ring(ctx,x,y+2*u,6.4*u,w,c); disc(ctx,x,y+2*u,2.2*u,c); poly(ctx,[[x-7*u,y-8*u],[x-4*u,y-14*u],[x+5*u,y-14*u],[x+8*u,y-8*u]],w,c); }
 else if(i===12){ poly(ctx,[[x-12*u,y-2*u],[x+12*u,y-2*u],[x+12*u,y+15*u],[x-12*u,y+15*u]],w,c,true); line(ctx,x,y-2*u,x,y+15*u,1.8,c); arc(ctx,x-6*u,y-7*u,5*u,Math.PI,0,w,c); arc(ctx,x+6*u,y-7*u,5*u,Math.PI,0,w,c); }
 else if(i===13){ ring(ctx,x-5*u,y-3*u,10*u,w,c); textC(ctx,'W',x-5*u,y+2*u,'bold '+Math.round(13*u)+'px sans-serif',c); arc(ctx,x+8*u,y+8*u,8*u,Math.PI*1.15,Math.PI*1.95,w,c); poly(ctx,[[x+15*u,y+1*u],[x+17*u,y+9*u],[x+9*u,y+7*u]],w,c); }
 else if(i===14){ ring(ctx,x-8*u,y-8*u,6*u,w,c); for(var k2=0;k2<6;k2++){ var a=k2*Math.PI/3; line(ctx,x-8*u+Math.cos(a)*8*u,y-8*u+Math.sin(a)*8*u,x-8*u+Math.cos(a)*11*u,y-8*u+Math.sin(a)*11*u,1.8,c); }
   arc(ctx,x+5*u,y+9*u,9*u,Math.PI,0,w,c); arc(ctx,x+13*u,y+9*u,6*u,Math.PI,0,w,c); line(ctx,x-4*u,y+9*u,x+19*u,y+9*u,w,c); }
 else if(i===15){ poly(ctx,[[x-12*u,y-6*u],[x+12*u,y-6*u],[x+9*u,y+15*u],[x-9*u,y+15*u]],w,c,true); arc(ctx,x,y-6*u,6*u,Math.PI,0,w,c); textC(ctx,'?',x,y+9*u,'bold '+Math.round(15*u)+'px sans-serif',c); }
 else if(i===16){ ring(ctx,x,y,14*u,w,c); poly(ctx,[[x-3*u,y-9*u],[x+3*u,y-9*u],[x+3*u,y-3*u],[x+9*u,y-3*u],[x+9*u,y+3*u],[x+3*u,y+3*u],[x+3*u,y+9*u],[x-3*u,y+9*u],[x-3*u,y+3*u],[x-9*u,y+3*u],[x-9*u,y-3*u],[x-3*u,y-3*u]],w,c,true); }
 else if(i===17){ poly(ctx,[[x-15*u,y-13*u],[x+15*u,y-13*u],[x+15*u,y+6*u],[x-4*u,y+6*u],[x-11*u,y+15*u],[x-11*u,y+6*u],[x-15*u,y+6*u]],w,c,true); disc(ctx,x-7*u,y-4*u,2.2*u,c); disc(ctx,x,y-4*u,2.2*u,c); disc(ctx,x+7*u,y-4*u,2.2*u,c); }
 else if(i===18){ arc(ctx,x,y+3*u,14*u,Math.PI*0.05,Math.PI*0.95,w,c); line(ctx,x-14*u,y+3*u,x+14*u,y+3*u,w,c); line(ctx,x+2*u,y-2*u,x+14*u,y-16*u,2.2,c); line(ctx,x+8*u,y-1*u,x+18*u,y-13*u,2.2,c); }
 else { poly(ctx,[[x-11*u,y-15*u],[x+11*u,y-15*u],[x+11*u,y+15*u],[x-11*u,y+15*u]],w,c,true); line(ctx,x-11*u,y-15*u,x-11*u,y+15*u,3,c); for(var k3=0;k3<3;k3++)line(ctx,x-5*u,y-7*u+k3*7*u,x+7*u,y-7*u+k3*7*u,1.6,c); }
}
function tower(ctx,cx,base,h,c){ var tw=h*0.19,bw=h*0.30;
 poly(ctx,[[cx-bw,base],[cx-tw,base-h],[cx+tw,base-h],[cx+bw,base]],2.6,c);
 for(var k=1;k<7;k++){ var yy=base-h*k/7,ww=bw-(bw-tw)*k/7; line(ctx,cx-ww,yy,cx+ww,yy,1.5,C_FAINT); }
 poly(ctx,[[cx-7,base-h*0.72],[cx+7,base-h*0.72],[cx+7,base-h*0.56],[cx-7,base-h*0.56]],2.2,c,true);
 line(ctx,cx-tw-4,base-h,cx-tw-4,base-h-13,2.4,c); line(ctx,cx+tw+4,base-h,cx+tw+4,base-h-13,2.4,c);
 line(ctx,cx-tw-9,base-h-13,cx+tw+9,base-h-13,2.8,c); line(ctx,cx-tw-9,base-h-4,cx+tw+9,base-h-4,2,c);
 line(ctx,cx-bw-12,base+6,cx+bw+12,base+6,2.6,c); }
function mounds(ctx){ arc(ctx,74,168,86,Math.PI,0,2,'rgba(64,255,94,0.4)');
 arc(ctx,378,168,86,Math.PI,0,2,'rgba(64,255,94,0.4)');
 arc(ctx,150,176,64,Math.PI,0,1.6,C_FAINT); arc(ctx,302,176,64,Math.PI,0,1.6,C_FAINT);
 line(ctx,8,176,444,176,1.8,C_FAINT); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='index'){ mounds(ctx);
   ctx.beginPath(); ctx.ellipse(226,128,118,42,0,0,Math.PI); ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.8; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(226,128,198,78,0,0,Math.PI); ctx.strokeStyle='rgba(64,255,94,0.45)'; ctx.lineWidth=2; ctx.stroke();
   tower(ctx,226,146,84,C_MD);
   for(i=0;i<20;i++){ var inner=i<10,j=inner?i:i-10,a=Math.PI*(1-(j+0.5)/10);
     var x=226+Math.cos(a)*(inner?112:182),y=128+Math.sin(a)*(inner?42:78),hot=i===(page._idx||0);
     item(ctx,i,x,y,hot?C_HI:C_DIM,hot,inner?0.82:0.92);
     if(hot){ ring(ctx,x,y,24,1.5,'rgba(125,255,158,0.55)'); disc(ctx,x,y-24,3,C_HI); } }
   textC(ctx,String(page.data.big||NAMES[page._idx||0]),226,30,'bold 18px sans-serif',C_HI);
 } else { var n=parseInt(kind.slice(1),10)-1; mounds(ctx);
   tower(ctx,226,202,138,C_FAINT);
   item(ctx,n,226,122,C_HI,true,2.5); ring(ctx,226,122,56,1.6,'rgba(125,255,158,0.45)');
   textC(ctx,NAMES[n]||'',226,30,'bold 18px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),226,216,'bold 20px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
