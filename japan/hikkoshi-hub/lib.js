import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook ignored; keydown records, paired keyup always
// swallowed however long held, orphan keyup executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix, explicitly ignored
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

// Moving truck and cardboard boxes: the twenty tools are boxes stacked on the
// truck bed, each face carrying a pictogram of its contents; the chosen box
// opens. Sub-pages look inside the open box (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['転出届','転入届','電気','ガス','水道','ネット移転','郵便転送','銀行','免許','健康保険','学校転校','粗大ごみ','部屋別荷造り','業者見積','新居採寸','ご近所挨拶','防災確認','当日予定','費用計算','引越し記録'];
var TOTALS = [5,5,4,4,4,4,4,5,4,4,5,6,6,1,6,6,6,8,1,1];
function glyph(ctx, i, x, y, s, c) {
  var k;
  if (i===0||i===1){ // document with seal / house stamp
    rr(ctx,x-11*s,y-15*s,22*s,30*s,2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
    line(ctx,x-6*s,y-7*s,x+6*s,y-7*s,1.6,c); line(ctx,x-6*s,y-1*s,x+6*s,y-1*s,1.6,c);
    if(i===0) ring(ctx,x+5*s,y+8*s,4.5*s,1.8,c);
    else poly(ctx,[[x-7*s,y+12*s],[x,y+4*s],[x+7*s,y+12*s]],1.8,c);
  } else if (i===2){ // bulb
    ring(ctx,x,y-4*s,10*s,2.2,c); line(ctx,x-4*s,y+8*s,x+4*s,y+8*s,2,c); line(ctx,x-4*s,y+12*s,x+4*s,y+12*s,2,c);
    for(k=0;k<5;k++){ var a=-2.4+k*0.6; line(ctx,x+Math.cos(a)*14*s,y-4*s+Math.sin(a)*14*s,x+Math.cos(a)*18*s,y-4*s+Math.sin(a)*18*s,1.8,c); }
  } else if (i===3){ // gas flame
    ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y-18*s);
    ctx.bezierCurveTo(x+12*s,y-4*s,x+9*s,y+10*s,x,y+13*s); ctx.bezierCurveTo(x-9*s,y+10*s,x-12*s,y-4*s,x,y-18*s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x,y-4*s); ctx.bezierCurveTo(x+5*s,y+3*s,x+3*s,y+9*s,x,y+10*s); ctx.bezierCurveTo(x-3*s,y+9*s,x-5*s,y+3*s,x,y-4*s); ctx.stroke();
  } else if (i===4){ // tap and droplet
    poly(ctx,[[x-14*s,y-12*s],[x+8*s,y-12*s],[x+8*s,y-4*s]],2.2,c); line(ctx,x-14*s,y-12*s,x-14*s,y-2*s,2.2,c);
    line(ctx,x-6*s,y-18*s,x+2*s,y-18*s,2.2,c); line(ctx,x-2*s,y-18*s,x-2*s,y-12*s,2,c);
    ctx.strokeStyle=c; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+8*s,y+2*s);
    ctx.bezierCurveTo(x+14*s,y+10*s,x+11*s,y+16*s,x+8*s,y+16*s); ctx.bezierCurveTo(x+5*s,y+16*s,x+2*s,y+10*s,x+8*s,y+2*s); ctx.stroke();
  } else if (i===5){ // router waves
    rr(ctx,x-15*s,y+4*s,30*s,9*s,2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
    line(ctx,x-10*s,y+4*s,x-16*s,y-10*s,2,c); line(ctx,x+10*s,y+4*s,x+16*s,y-10*s,2,c);
    arc(ctx,x,y-2*s,7*s,-2.4,-0.7,2,c); arc(ctx,x,y-2*s,12*s,-2.4,-0.7,1.8,c); disc(ctx,x,y-2*s,2.2*s,c);
  } else if (i===6){ // mailbox
    poly(ctx,[[x-14*s,y+12*s],[x-14*s,y-6*s],[x+8*s,y-6*s],[x+8*s,y+12*s]],2.2,c);
    arc(ctx,x-3*s,y-6*s,11*s,Math.PI,0,2.2,c); line(ctx,x-10*s,y+2*s,x+2*s,y+2*s,2,c);
    line(ctx,x+8*s,y-2*s,x+16*s,y-14*s,2,c); fillPoly(ctx,[[x+16*s,y-14*s],[x+16*s,y-6*s],[x+9*s,y-10*s]],c);
  } else if (i===7){ // bankbook
    rr(ctx,x-14*s,y-11*s,28*s,22*s,2); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    line(ctx,x-14*s,y-3*s,x+14*s,y-3*s,1.8,c); ring(ctx,x+7*s,y+5*s,4*s,1.8,c); line(ctx,x-9*s,y+5*s,x-1*s,y+5*s,1.8,c);
  } else if (i===8){ // licence card and wheel
    rr(ctx,x-16*s,y-11*s,32*s,22*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    ring(ctx,x-7*s,y-2*s,5*s,1.8,c); line(ctx,x-7*s,y-2*s,x-7*s,y+3*s,1.6,c);
    line(ctx,x+2*s,y-5*s,x+12*s,y-5*s,1.8,c); line(ctx,x+2*s,y+1*s,x+12*s,y+1*s,1.8,c);
  } else if (i===9){ // insurance card with cross
    rr(ctx,x-16*s,y-11*s,32*s,22*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    line(ctx,x,y-7*s,x,y+7*s,3,c); line(ctx,x-7*s,y,x+7*s,y,3,c);
  } else if (i===10){ // school satchel
    rr(ctx,x-15*s,y-8*s,30*s,20*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    arc(ctx,x,y-8*s,8*s,Math.PI,0,2,c); line(ctx,x-15*s,y+1*s,x+15*s,y+1*s,1.8,c); rr(ctx,x-4*s,y-2*s,8*s,7*s,1); ctx.strokeStyle=c; ctx.stroke();
  } else if (i===11){ // bulky sofa
    rr(ctx,x-17*s,y-10*s,34*s,13*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    rr(ctx,x-19*s,y-2*s,7*s,12*s,2); ctx.stroke(); rr(ctx,x+12*s,y-2*s,7*s,12*s,2); ctx.stroke();
    line(ctx,x-12*s,y+10*s,x-12*s,y+15*s,2,c); line(ctx,x+12*s,y+10*s,x+12*s,y+15*s,2,c); line(ctx,x,y-10*s,x,y+3*s,1.6,c);
  } else if (i===12){ // floor plan rooms
    rr(ctx,x-16*s,y-13*s,32*s,26*s,1); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    line(ctx,x-2*s,y-13*s,x-2*s,y+2*s,1.8,c); line(ctx,x-16*s,y+2*s,x+6*s,y+2*s,1.8,c); line(ctx,x+6*s,y+2*s,x+6*s,y+13*s,1.8,c);
    arc(ctx,x+6*s,y+13*s,7*s,-Math.PI/2,0,1.6,c);
  } else if (i===13){ // estimate scales
    line(ctx,x,y-16*s,x,y+12*s,2.2,c); line(ctx,x-16*s,y-12*s,x+16*s,y-12*s,2.2,c);
    poly(ctx,[[x-16*s,y-12*s],[x-23*s,y+2*s],[x-9*s,y+2*s]],1.8,c,true); poly(ctx,[[x+16*s,y-12*s],[x+9*s,y+2*s],[x+23*s,y+2*s]],1.8,c,true);
    line(ctx,x-9*s,y+15*s,x+9*s,y+15*s,2.4,c); disc(ctx,x,y-16*s,2.6*s,c);
  } else if (i===14){ // ruler
    poly(ctx,[[x-18*s,y+8*s],[x+10*s,y-16*s],[x+18*s,y-8*s],[x-10*s,y+16*s]],2.2,c,true);
    for(k=0;k<5;k++){ var t=k/4; line(ctx,(x-14*s)+t*24*s,(y+4*s)-t*20*s,(x-10*s)+t*24*s,(y+8*s)-t*20*s,1.6,c); }
  } else if (i===15){ // neighbouring houses
    poly(ctx,[[x-20*s,y+12*s],[x-20*s,y-2*s],[x-9*s,y-12*s],[x+2*s,y-2*s],[x+2*s,y+12*s]],2,c);
    poly(ctx,[[x+4*s,y+12*s],[x+4*s,y-4*s],[x+13*s,y-13*s],[x+22*s,y-4*s],[x+22*s,y+12*s]],2,c);
    rr(ctx,x-13*s,y+2*s,7*s,10*s,1); ctx.strokeStyle=c; ctx.stroke(); disc(ctx,x+13*s,y+3*s,2.4*s,c);
  } else if (i===16){ // disaster helmet
    arc(ctx,x,y+6*s,15*s,Math.PI,0,2.4,c); line(ctx,x-19*s,y+6*s,x+19*s,y+6*s,2.6,c);
    line(ctx,x,y-9*s,x,y+6*s,2,c); poly(ctx,[[x-6*s,y-12*s],[x+6*s,y-12*s],[x+4*s,y-4*s],[x-4*s,y-4*s]],1.8,c);
  } else if (i===17){ // clock
    ring(ctx,x,y,15*s,2.4,c); line(ctx,x,y,x,y-10*s,2.4,c); line(ctx,x,y,x+8*s,y+4*s,2.4,c);
    for(k=0;k<4;k++){ var a2=k*Math.PI/2; disc(ctx,x+Math.cos(a2)*11*s,y+Math.sin(a2)*11*s,1.6*s,c); }
  } else if (i===18){ // yen coins stack
    for(k=0;k<3;k++){ arc(ctx,x-6*s,y+10*s-k*7*s,11*s,0,Math.PI,2,c); arc(ctx,x-6*s,y+10*s-k*7*s,11*s,Math.PI,0,2,c); }
    textC(ctx,'¥',x+12*s,y+2*s,'bold '+Math.round(20*s)+'px sans-serif',c);
  } else { // record notebook stack
    for(k=0;k<3;k++){ rr(ctx,x-14*s+k*3*s,y+6*s-k*8*s,28*s,8*s,2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
    line(ctx,x+4*s,y-18*s,x+14*s,y-4*s,2.2,c); poly(ctx,[[x+14*s,y-4*s],[x+8*s,y-3*s],[x+12*s,y-9*s]],1.8,c);
  }
}
function boxFace(ctx, x, y, w, h, c, fill) {
  rr(ctx,x,y,w,h,3); if(fill){ ctx.fillStyle=fill; ctx.fill(); } ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
  line(ctx,x,y+h*0.28,x+w,y+h*0.28,1.2,'rgba(64,255,94,0.4)'); // tape seam
  line(ctx,x+w/2,y,x+w/2,y+h*0.28,1.2,'rgba(64,255,94,0.4)');
}
function truck(ctx, page, st) {
  var idx = page._idx || 0, i;
  // cargo bed with twenty boxes, 5 across x 4 up
  rr(ctx, 26, 44, 330, 150, 4); ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.stroke();
  for (i=0;i<20;i++){
    var col=i%5, row=Math.floor(i/5), x=34+col*64, y=50+row*36;
    var done = st && st.tools && st.tools['t'+(i+1<10?'0':'')+(i+1)] ? st.tools['t'+(i+1<10?'0':'')+(i+1)].done : 0;
    var hot = i===idx;
    boxFace(ctx,x,y,58,32,hot?C_HI:C_DIM, hot?C_FILL2:(done>=TOTALS[i]?'rgba(64,255,94,0.16)':null));
    glyph(ctx,i,x+29,y+17,0.62,hot?C_HI:(done>0?C_MD:C_DIM));
    if (hot){ // flaps open
      poly(ctx,[[x,y],[x-8,y-12],[x+20,y-12],[x+29,y]],1.8,C_HI); poly(ctx,[[x+58,y],[x+66,y-12],[x+38,y-12],[x+29,y]],1.8,C_HI);
    }
    if (done>0) text(ctx, done+'/'+TOTALS[i], x+3, y+30, '8px monospace', C_MD);
  }
  // cab, wheels, road
  poly(ctx,[[356,194],[356,110],[392,110],[424,146],[424,194]],2.2,C_MD,true);
  poly(ctx,[[364,118],[390,118],[412,144],[364,144]],1.8,C_MD,true);
  disc(ctx,404,166,3,C_HI); line(ctx,356,178,424,178,1.6,C_DIM);
  ring(ctx,96,202,15,3,C_MD); ring(ctx,96,202,6,2,C_MD); ring(ctx,300,202,15,3,C_MD); ring(ctx,300,202,6,2,C_MD); ring(ctx,392,202,15,3,C_MD); ring(ctx,392,202,6,2,C_MD);
  line(ctx,8,219,444,219,2,'rgba(64,255,94,0.5)');
  for(i=0;i<7;i++) line(ctx,20+i*64,219,48+i*64,219,2.4,C_DIM);
}
function backdrop(ctx, i) {
  var k;
  if (i%5===0){ for(k=0;k<6;k++) line(ctx,0,30+k*34,452,10+k*34,1,C_FAINT); }
  else if (i%5===1){ for(k=0;k<8;k++) arc(ctx,40+k*54,214,26,Math.PI,0,1.2,C_FAINT); }
  else if (i%5===2){ for(k=0;k<9;k++){ line(ctx,26+k*50,226,26+k*50,196-(k%3)*22,1.2,C_FAINT); disc(ctx,26+k*50,192-(k%3)*22,2,C_DIM); } }
  else if (i%5===3){ wave(ctx,206,0,452,C_FAINT,1.4,5); wave(ctx,220,0,452,C_FAINT,1.2,4); }
  else { for(k=0;k<7;k++) poly(ctx,[[k*70,226],[k*70+34,168-(k%3)*16],[k*70+68,226]],1.2,C_FAINT); }
}
function progressOf(page, kind) {
  var d = page.data || {}, rows = 0, i;
  for (i=0;i<10;i++) if (d['r'+i] !== undefined && d['r'+i] !== '') rows++;
  if (page._checked) { var c=0; for(i=0;i<page._checked.length;i++) if(page._checked[i]) c++; return {done:c,total:page._checked.length,cur:page._idx||0,states:page._checked}; }
  if (page._done && page._done.length) { var c2=0; for(i=0;i<page._done.length;i++) if(page._done[i]) c2++; return {done:c2,total:page._done.length,cur:page._idx||0,states:page._done}; }
  if (typeof page._step === 'number') return {done:page._step,total:rows||TOTALS[parseInt(kind.slice(1),10)-1],cur:page._step,states:null};
  if (kind==='t14') return {done:(page._chosen>=0?1:0),total:3,cur:page._idx||0,states:null};
  if (kind==='t19') return {done:0,total:2,cur:page._field||0,states:null};
  if (kind==='t20') return {done:0,total:20,cur:0,states:null};
  return {done:0,total:rows,cur:page._idx||0,states:null};
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    textC(ctx, NAMES[idx], 226, 30, 'bold 19px sans-serif', C_HI);
    truck(ctx, page, st);
  } else if (kind === 't20') {
    // stacked boxes: one per tool, filled as tools complete
    backdrop(ctx, 19);
    var doneTools = 0, tools = (st && st.tools) || {};
    for (i=0;i<20;i++){
      var col=i%5, row=Math.floor(i/5), x=76+col*62, y=176-row*38;
      var t = tools['t'+(i+1<10?'0':'')+(i+1)], fin = t && t.done>=t.total;
      if (fin) doneTools++;
      boxFace(ctx,x,y,56,34,fin?C_HI:C_DIM, fin?'rgba(64,255,94,0.18)':C_FILL);
      glyph(ctx,i,x+28,y+18,0.6,fin?C_HI:C_DIM);
    }
    textC(ctx, '完了した道具 ' + doneTools + ' / 20', 226, 30, 'bold 17px sans-serif', C_HI);
    textC(ctx, '記録 ' + ((st&&st.records)?st.records.length:0) + '件', 226, 222, '13px sans-serif', C_MD);
  } else {
    var n = parseInt(kind.slice(1), 10) - 1;
    backdrop(ctx, n);
    var pr = progressOf(page, kind);
    // open box, contents glyph rising out of it; flap angle varies by tool
    var bx = 226, by = 168, lift = (n % 4) * 5;
    poly(ctx,[[bx-86,by-58],[bx-126,by-96-lift],[bx-40,by-96-lift],[bx,by-58]],2,C_MD); // left flap
    poly(ctx,[[bx+86,by-58],[bx+126,by-96-lift],[bx+40,by-96-lift],[bx,by-58]],2,C_MD); // right flap
    glyph(ctx, n, bx, by-92, 1.7, C_HI);
    fillPoly(ctx,[[bx-86,by-58],[bx+86,by-58],[bx+72,by+44],[bx-72,by+44]],C_FILL);
    poly(ctx,[[bx-86,by-58],[bx+86,by-58],[bx+72,by+44],[bx-72,by+44]],2.4,C_MD,true);
    line(ctx,bx,by-58,bx,by+44,1.4,'rgba(64,255,94,0.4)');
    glyph(ctx, n, bx, by-4, 0.9, C_DIM); // pictogram printed on the box face
    textC(ctx, NAMES[n], bx, 30, 'bold 18px sans-serif', C_HI);
    var big = String((page.data && page.data.big) || '');
    if (big.length > 20) big = big.slice(0, 20);
    textC(ctx, big, bx, 54, '13px sans-serif', C_MD);
    if (kind === 't19' && page._amounts) {
      textC(ctx, '業者費 ' + page._amounts[0] + '円', 92, 120, (page._field===0?'bold ':'')+'14px sans-serif', page._field===0?C_HI:C_DIM);
      textC(ctx, 'その他 ' + page._amounts[1] + '円', 360, 120, (page._field===1?'bold ':'')+'14px sans-serif', page._field===1?C_HI:C_DIM);
      for (i=0;i<2;i++){ var hgt=Math.min(70, page._amounts[i]/1600); rr(ctx, (i?330:62), 196-hgt, 60, hgt, 3); ctx.fillStyle=i===page._field?C_FILL2:C_FILL; ctx.fill(); ctx.strokeStyle=i===page._field?C_HI:C_DIM; ctx.stroke(); }
    } else if (kind === 't14') {
      var prices=['85000円','72000円','98000円'];
      for (i=0;i<3;i++){
        var px=66+i*160;
        glyph(ctx,13,px,86,0.8,i===page._idx?C_HI:C_DIM);
        textC(ctx, 'ABC'[i]+'社', px, 122, 'bold 14px sans-serif', i===page._idx?C_HI:C_MD);
        textC(ctx, prices[i], px, 140, '12px sans-serif', C_MD);
        if (i===page._chosen) ring(ctx,px,104,34,1.8,'rgba(125,255,158,0.7)');
      }
    } else {
      // item pips along the box rim: filled = done, ringed = current
      var total = pr.total || 1;
      for (i=0;i<total;i++){
        var px2 = bx - (total-1)*17 + i*34, py = by+58;
        var isDone = pr.states ? pr.states[i] : i < pr.done;
        if (isDone) disc(ctx,px2,py,7,C_HI); else ring(ctx,px2,py,7,2,C_DIM);
        if (i===pr.cur) ring(ctx,px2,py,12,1.6,'rgba(125,255,158,0.75)');
        textC(ctx, String(i+1), px2, py+4, '10px monospace', isDone?'#000000':C_MD);
      }
      textC(ctx, pr.done + ' / ' + total, 404, 54, 'bold 15px monospace', C_HI);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
