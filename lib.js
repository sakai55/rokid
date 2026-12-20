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

// Dragon boat long hull: dragon head at the bow, drummer amidships, twenty
// games as twenty paddle seats along both sides; the chosen paddle is in the
// water throwing spray. Sub-pages carry a totem per game (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['划桨数数','龙头方向','端午问答','包粽步骤','龙舟算数','鼓点数数','赛道方向','屈原问答','扎龙步骤','艾草算数','粽叶数数','锣鼓方向','民俗问答','挂香包步骤','菖蒲算数','渔灯数数','终点方向','诗词问答','划桨步骤','龙舟记录'];
function dragonHead(ctx, x, y, s, c) {
  poly(ctx,[[x-30*s,y+16*s],[x-6*s,y-22*s],[x+26*s,y-14*s],[x+38*s,y+2*s],[x+16*s,y+8*s],[x+30*s,y+20*s],[x-4*s,y+24*s]],2.4,c,true); // skull and jaw
  disc(ctx,x+8*s,y-8*s,4*s,C_HI); ring(ctx,x+8*s,y-8*s,8*s,1.8,c); // eye
  poly(ctx,[[x-8*s,y-20*s],[x-22*s,y-42*s],[x-2*s,y-30*s]],2,c); // horn
  poly(ctx,[[x+4*s,y-22*s],[x-2*s,y-44*s],[x+14*s,y-30*s]],2,c);
  for (var i=0;i<4;i++) poly(ctx,[[x+2*s+i*9*s,y+7*s],[x+6*s+i*9*s,y+16*s],[x+10*s+i*9*s,y+7*s]],1.6,c); // teeth
  steam(ctx,x+42*s,y-2*s,18*s,C_DIM,2); // breath
  poly(ctx,[[x-28*s,y+2*s],[x-46*s,y-10*s],[x-40*s,y+10*s],[x-48*s,y+22*s]],2,c); // mane
}
function paddle(ctx, x, y, s, c, splash) {
  line(ctx,x,y-34*s,x+10*s,y+18*s,3,c);
  fillPoly(ctx,[[x+4*s,y+8*s],[x+20*s,y+12*s],[x+16*s,y+34*s],[x+2*s,y+28*s]],c);
  if (splash){ for(var i=0;i<5;i++){ var a=-2.6+i*0.5; disc(ctx,x+12*s+Math.cos(a)*20*s,y+30*s+Math.sin(a)*10*s,2.2*s,C_HI); } arc(ctx,x+12*s,y+32*s,16*s,Math.PI,0,1.8,'rgba(125,255,158,0.7)'); }
}
function boat(ctx, hot, st) {
  var i;
  wave(ctx, 208, 0, 452, 'rgba(64,255,94,0.35)', 1.8, 4);
  wave(ctx, 220, 0, 452, 'rgba(64,255,94,0.2)', 1.4, 3);
  // long hull, bow rising to the dragon head at right, tail fin at left
  fillPoly(ctx,[[36,168],[396,168],[424,140],[404,188],[70,192],[40,182]],C_FILL2);
  poly(ctx,[[36,168],[396,168],[424,140]],2.6,C_MD);
  poly(ctx,[[40,182],[70,192],[404,188],[424,140]],2.2,C_MD);
  for(i=0;i<9;i++) line(ctx,70+i*38,172,76+i*38,188,1.2,C_FAINT); // hull ribs
  poly(ctx,[[36,168],[18,132],[44,140],[52,164]],2.2,C_MD); // tail fin
  dragonHead(ctx, 404, 116, 0.95, C_HI);
  // drummer amidships
  person(ctx, 226, 168, 17, C_HI);
  ring(ctx, 252, 146, 15, 2.6, C_MD); disc(ctx,252,146,4,C_MD);
  line(ctx,238,132,248,142,2.4,C_HI); line(ctx,262,126,256,140,2.4,C_HI);
  // twenty paddle seats: ten near side, ten far side
  for(i=0;i<20;i++){
    var near = i<10, k = near?i:i-10, x = 66+k*34, y = near?186:158;
    var best = st && st.best && st.best[String(i)];
    var c = i===hot ? C_HI : (best ? C_MD : C_DIM);
    if (near) paddle(ctx, x, y-16, i===hot?0.95:0.72, c, i===hot);
    else { line(ctx,x,y-20,x+7,y+8,2.4,c); fillPoly(ctx,[[x+2,y],[x+13,y+3],[x+10,y+17],[x,y+13]],c); if(i===hot){ ring(ctx,x+6,y+8,15,1.6,'rgba(125,255,158,0.7)'); } }
    if (best) disc(ctx,x,y-44,2.4,C_HI);
  }
}
function totem(ctx, i, x, y, s, c) {
  var k;
  if (i===0||i===18){ paddle(ctx,x-6*s,y-6*s,1.5*s,c,true); if(i===18) arc(ctx,x,y,42*s,-2.4,-0.4,2,'rgba(125,255,158,0.6)'); }
  else if (i===1){ dragonHead(ctx,x,y,1.5*s,c); }
  else if (i===2||i===3){ // zongzi pyramid with string
    fillPoly(ctx,[[x,y-34*s],[x+30*s,y+22*s],[x-30*s,y+22*s]],C_FILL2);
    poly(ctx,[[x,y-34*s],[x+30*s,y+22*s],[x-30*s,y+22*s]],2.4,c,true);
    line(ctx,x,y-34*s,x,y+22*s,1.6,c); line(ctx,x-18*s,y+2*s,x+18*s,y+2*s,1.6,c);
    if(i===3){ steam(ctx,x-14*s,y-40*s,20*s,C_DIM,2); steam(ctx,x+12*s,y-40*s,24*s,C_DIM,2); arc(ctx,x,y+30*s,36*s,0.15*Math.PI,0.85*Math.PI,2.4,c); }
    else { line(ctx,x,y-34*s,x+16*s,y-52*s,2,c); ring(ctx,x+20*s,y-54*s,5*s,1.8,c); }
  }
  else if (i===4||i===9||i===14){ // abacus, leaf counts differ by bead rows
    rr(ctx,x-36*s,y-26*s,72*s,52*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.4; ctx.stroke();
    line(ctx,x-36*s,y-6*s,x+36*s,y-6*s,2,c);
    for(k=0;k<5;k++){ line(ctx,x-24*s+k*12*s,y-26*s,x-24*s+k*12*s,y+26*s,1.4,C_DIM);
      disc(ctx,x-24*s+k*12*s,y-16*s+((k+i)%2)*0,4.4*s,c); disc(ctx,x-24*s+k*12*s,y+6*s+((k*2+i)%3)*7*s,4.4*s,k%2?C_MD:c); }
    if(i!==4){ poly(ctx,[[x+36*s,y-26*s],[x+52*s,y-44*s],[x+40*s,y-14*s]],2,c); poly(ctx,[[x-36*s,y-26*s],[x-52*s,y-42*s],[x-40*s,y-12*s]],2,c); }
  }
  else if (i===5){ // drum with studs
    ring(ctx,x,y,34*s,3,c); ring(ctx,x,y,24*s,1.6,C_DIM); disc(ctx,x,y,5*s,c);
    for(k=0;k<10;k++){ var a=k/10*Math.PI*2; disc(ctx,x+Math.cos(a)*29*s,y+Math.sin(a)*29*s,2.2*s,c); }
    line(ctx,x-44*s,y-40*s,x-14*s,y-12*s,3,c); line(ctx,x+44*s,y-40*s,x+14*s,y-12*s,3,c);
  }
  else if (i===6||i===16){ // lane buoys / finish arch
    if(i===16){ poly(ctx,[[x-44*s,y+34*s],[x-44*s,y-26*s],[x+44*s,y-26*s],[x+44*s,y+34*s]],3,c);
      for(k=0;k<6;k++) fillPoly(ctx,[[x-44*s+k*15*s,y-26*s],[x-29*s+k*15*s,y-26*s],[x-29*s+k*15*s,y-14*s],[x-44*s+k*15*s,y-14*s]],k%2?C_FILL2:'rgba(64,255,94,0.4)');
    } else for(k=0;k<4;k++){ var bx=x-45*s+k*30*s; poly(ctx,[[bx,y-16*s],[bx+11*s,y+14*s],[bx-11*s,y+14*s]],2.2,c,true); wave(ctx,y+20*s,bx-14*s,bx+14*s,C_DIM,1.6,3); }
  }
  else if (i===7||i===17){ // scroll
    rr(ctx,x-20*s,y-38*s,40*s,76*s,3); ctx.strokeStyle=c; ctx.lineWidth=2.4; ctx.stroke();
    line(ctx,x-26*s,y-38*s,x+26*s,y-38*s,4,c); line(ctx,x-26*s,y+38*s,x+26*s,y+38*s,4,c);
    for(k=0;k<5;k++) line(ctx,x-11*s,y-24*s+k*12*s,x+11*s-(k%2)*7*s,y-24*s+k*12*s,2,c);
    if(i===17) ring(ctx,x+12*s,y+26*s,6*s,1.8,c); else poly(ctx,[[x+24*s,y+30*s],[x+44*s,y+8*s],[x+34*s,y+34*s]],2,c);
  }
  else if (i===8){ // bamboo dragon frame
    for(k=0;k<4;k++) arc(ctx,x-36*s+k*24*s,y+8*s,17*s,Math.PI,0,2.2,c);
    line(ctx,x-54*s,y+8*s,x+54*s,y+8*s,2.4,c);
    for(k=0;k<5;k++) line(ctx,x-48*s+k*24*s,y+8*s,x-48*s+k*24*s,y+30*s,2,c);
    dragonHead(ctx,x+52*s,y-16*s,0.7,c);
  }
  else if (i===10){ // bundle of bamboo leaves
    for(k=-2;k<=2;k++){ ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y+34*s);
      ctx.quadraticCurveTo(x+k*16*s,y-6*s,x+k*22*s,y-40*s+Math.abs(k)*8*s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x,y+34*s); ctx.quadraticCurveTo(x+k*7*s,y,x+k*22*s,y-40*s+Math.abs(k)*8*s); ctx.stroke(); }
    line(ctx,x-13*s,y+26*s,x+13*s,y+26*s,3,c);
  }
  else if (i===11){ // gong
    ring(ctx,x,y+4*s,32*s,3,c); ring(ctx,x,y+4*s,18*s,1.8,C_DIM); disc(ctx,x,y+4*s,7*s,c);
    line(ctx,x-40*s,y-38*s,x+40*s,y-38*s,3,c); line(ctx,x-30*s,y-38*s,x-18*s,y-20*s,2,c); line(ctx,x+30*s,y-38*s,x+18*s,y-20*s,2,c);
  }
  else if (i===12){ // five-colour cord bracelet
    ring(ctx,x,y,30*s,3,c); ring(ctx,x,y,23*s,2,C_DIM); ring(ctx,x,y,16*s,2.4,c);
    for(k=0;k<8;k++){ var a2=k/8*Math.PI*2; disc(ctx,x+Math.cos(a2)*30*s,y+Math.sin(a2)*30*s,3*s,k%2?C_HI:c); }
  }
  else if (i===13){ // sachet
    fillPoly(ctx,[[x-24*s,y-6*s],[x+24*s,y-6*s],[x+16*s,y+34*s],[x-16*s,y+34*s]],C_FILL2);
    poly(ctx,[[x-24*s,y-6*s],[x+24*s,y-6*s],[x+16*s,y+34*s],[x-16*s,y+34*s]],2.4,c,true);
    poly(ctx,[[x-24*s,y-6*s],[x,y-24*s],[x+24*s,y-6*s]],2.2,c); line(ctx,x,y-24*s,x,y-40*s,2,c); ring(ctx,x,y-44*s,4.5*s,1.8,c);
    textC(ctx,'福',x,y+18*s,'bold '+Math.round(22*s)+'px sans-serif',C_HI);
    for(k=-1;k<=1;k++) line(ctx,x+k*10*s,y+34*s,x+k*13*s,y+48*s,2,c);
  }
  else if (i===15){ // fishing lantern
    arc(ctx,x,y,26*s,0,Math.PI*2,2.4,c); arc(ctx,x,y,26*s,0,Math.PI,1.4,C_DIM);
    for(k=-2;k<=2;k++) arc(ctx,x+k*9*s,y,Math.abs(k)*6*s+8*s,0,Math.PI*2,1.2,C_DIM);
    line(ctx,x,y-26*s,x,y-42*s,2,c); disc(ctx,x,y,5*s,C_HI);
    for(k=-1;k<=1;k++) line(ctx,x+k*8*s,y+26*s,x+k*10*s,y+42*s,2,c);
  }
  else { // g20 record flags over a small boat
    poly(ctx,[[x-52*s,y+24*s],[x+52*s,y+24*s],[x+38*s,y+42*s],[x-38*s,y+42*s]],2.4,c,true);
    dragonHead(ctx,x+48*s,y+2*s,0.62,c);
    for(k=0;k<4;k++){ var fx=x-38*s+k*24*s; line(ctx,fx,y+24*s,fx,y-22*s-(k%2)*10*s,2,c);
      fillPoly(ctx,[[fx,y-22*s-(k%2)*10*s],[fx+18*s,y-16*s-(k%2)*10*s],[fx,y-10*s-(k%2)*10*s]],k%2?C_FILL2:'rgba(64,255,94,0.4)'); }
  }
}
function backdrop(ctx, i) {
  var k;
  if (i%4===0){ for(k=0;k<6;k++) wave(ctx,36+k*30,0,452,C_FAINT,1.2,4); }
  else if (i%4===1){ for(k=0;k<9;k++){ line(ctx,24+k*52,226,24+k*52,190-(k%3)*20,1.2,C_FAINT); disc(ctx,24+k*52,186-(k%3)*20,2,C_DIM); } }
  else if (i%4===2){ for(k=0;k<7;k++) arc(ctx,36+k*64,222,30,Math.PI,0,1.2,C_FAINT); }
  else { for(k=0;k<8;k++) poly(ctx,[[k*62,226],[k*62+30,176-(k%3)*14],[k*62+60,226]],1.2,C_FAINT); }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var i, d = page.data || {};
  if (kind === 'index') {
    var idx = page._idx || 0;
    textC(ctx, NAMES[idx], 226, 32, 'bold 21px sans-serif', C_HI);
    var best = st && st.best && st.best[String(idx)];
    textC(ctx, '最佳 ' + (best || '暂无') + ' · 已结算 ' + ((st&&st.records)?st.records.length:0) + ' 条', 226, 56, '13px sans-serif', C_MD);
    boat(ctx, idx, st);
  } else {
    var n = parseInt(kind.slice(1), 10) - 1;
    backdrop(ctx, n);
    textC(ctx, NAMES[n], 226, 30, 'bold 19px sans-serif', C_HI);
    var isQuiz = (typeof page._opt === 'number');
    if (isQuiz) {
      textC(ctx, String(d.r0 || ''), 226, 56, '15px sans-serif', C_MD);
      totem(ctx, n, 110, 128, 0.95, C_MD);
      for (i=0;i<3;i++){
        var bx=252+i*76, by=128+((i%2)*16-8), hot=i===page._opt;
        ring(ctx,bx,by,30,hot?3:2,hot?C_HI:C_DIM);
        if (hot) fillPoly(ctx,[[bx,by-30],[bx+26,by+18],[bx-26,by+18]],'rgba(64,255,94,0.14)');
        var opt = String(d['r'+(i+1)] || '').replace(/^[>-] /, '');
        textC(ctx, opt, bx, by+5, (hot?'bold ':'')+(opt.length>4?'12px':'14px')+' sans-serif', hot?C_HI:C_MD);
        wave(ctx, by+40, bx-30, bx+30, C_DIM, 1.6, 3);
      }
    } else if (typeof page._zone === 'number') {
      totem(ctx, n, 226, 116, 1.05, C_MD);
      var dirs=['左','中','右'], target=String(d.r2||'').replace('目标：','');
      for (i=0;i<3;i++){
        var ax=126+i*100, hot2=i===page._zone;
        poly(ctx,[[ax,196],[ax-20,220],[ax+20,220]],hot2?3:2,hot2?C_HI:C_DIM,true);
        textC(ctx, dirs[i], ax, 216, 'bold 14px sans-serif', hot2?C_HI:C_MD);
        if (dirs[i]===target) ring(ctx,ax,208,24,1.6,'rgba(125,255,158,0.75)');
      }
      textC(ctx, '第 ' + ((page._round||0)+1) + ' / 6 · 命中 ' + (page._hits||0), 226, 58, '14px sans-serif', C_MD);
    } else if (typeof page._step === 'number') {
      totem(ctx, n, 140, 126, 1.1, C_MD);
      for (i=0;i<5;i++){
        var sx=252+i*42, sy=150-Math.sin(i/4*Math.PI)*46, doneS=i<page._step, cur=i===page._step;
        if (doneS) disc(ctx,sx,sy,13,C_HI); else ring(ctx,sx,sy,13,2,cur?C_HI:C_DIM);
        textC(ctx, String(i+1), sx, sy+5, 'bold 13px monospace', doneS?'#000000':(cur?C_HI:C_MD));
        if (i<4) line(ctx,sx+13,sy,252+(i+1)*42-13,150-Math.sin((i+1)/4*Math.PI)*46,1.6,C_DIM);
      }
      textC(ctx, String(d.big || ''), 336, 196, 'bold 16px sans-serif', C_HI);
    } else {
      // counting games, g20 included: paddles fill as the count rises
      totem(ctx, n, 226, 104, 1.0, C_MD);
      var target2 = parseInt(String(d.r0||'').replace(/[^0-9]/g,''),10) || 10;
      var count = page._count || 0;
      for (i=0;i<target2;i++){
        var px=226-(target2-1)*19+i*38;
        paddle(ctx, px, 188, 0.62, i<count?C_HI:C_DIM, i===count-1);
      }
      textC(ctx, count + ' / ' + target2, 226, 58, 'bold 17px monospace', C_HI);
      if (n===19) textC(ctx, '已结算记录 ' + ((st&&st.records)?st.records.length:0) + ' 条', 226, 80, '13px sans-serif', C_MD);
    }
    if (page._done) textC(ctx, '已结算 ' + String(d.big||'').replace('已结算 ',''), 226, 222, 'bold 15px sans-serif', C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
