<script def>
{
  "title": "Yutnori Game",
  "navigationBarTitleText": "Yutnori Game"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["throwTap", "backTap"];
const LABELS = ["윷 던지기", "뒤로"];

// KR17 throw: nod or Enter throws the sticks. The result is a stated
// demo random pick among 5 results (not physical stick recognition):
// 도 1칸, 개 2칸, 걸 3칸, 윷 4칸 + 한 번 더, 모 5칸 + 한 번 더.
// The current player's piece moves; reaching cell 20 wins, the win and
// the throw count persist, and the board resets for the next game.
const KEY = 'yutnoriV1';
const RESULTS = [
  { name: '도', steps: 1, note: '한 칸 앞으로', sticks: '●○○○', extra: false },
  { name: '개', steps: 2, note: '두 칸 앞으로', sticks: '●●○○', extra: false },
  { name: '걸', steps: 3, note: '세 칸 앞으로', sticks: '●●●○', extra: false },
  { name: '윷', steps: 4, note: '네 칸 앞으로 · 한 번 더 던집니다', sticks: '●●●●', extra: true },
  { name: '모', steps: 5, note: '다섯 칸 앞으로 · 한 번 더 던집니다', sticks: '○○○○', extra: true }
];

export default {
  data: { turn: '', sticks: '', result: '', pieces: '', note: '', ref: '', evt: 'EVT: ready' },

  onLoad() {
    this._ref = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { pos: [0, 0], turn: 0, gameThrows: 0, wins: [0, 0], totalThrows: 0, best: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'throw', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    this.setData({
      turn: '차례: ' + (st.turn === 0 ? '나' : '가족') + ' · 나 말 ' + st.pos[0] + '칸 · 가족 말 ' + st.pos[1] + '칸',
      pieces: '목표 20칸 · 이번 판 던진 횟수 ' + st.gameThrows + '번',
      note: '고개를 끄덕이거나 확인 키를 누르면 윷을 던집니다. 결과는 화면에 보이는 시범 무작위 수입니다.'
    });
  },
  throwTap() {
    const st = this._load();
    const r = RESULTS[Math.floor(Math.random() * RESULTS.length)];
    const me = st.turn;
    st.gameThrows = (st.gameThrows || 0) + 1;
    st.totalThrows = (st.totalThrows || 0) + 1;
    st.pos[me] = st.pos[me] + r.steps;
    let won = false;
    if (st.pos[me] >= 20) {
      st.pos[me] = 20; won = true;
      st.wins[me] = (st.wins[me] || 0) + 1;
      if (!st.best || st.gameThrows < st.best) st.best = st.gameThrows;
    }
    if (!won && !r.extra) st.turn = 1 - me;
    if (won) {
      const winner = me === 0 ? '나' : '가족';
      this._speak(winner + '가 이겼습니다. ' + r.name + '가 나와서 20칸에 도착했습니다.');
      this.setData({ evt: 'EVT: win - ' + winner + ' ' + r.name + ' throws ' + st.gameThrows });
      st.pos = [0, 0]; st.turn = 0; st.gameThrows = 0;
    } else {
      this._speak((me === 0 ? '나' : '가족') + '의 차례, ' + r.name + '가 나왔습니다. ' + r.steps + '칸 앞으로 갑니다.');
      this.setData({ evt: 'EVT: throw - ' + r.name + ' ' + r.steps + ' steps' });
    }
    this._save(st);
    this.setData({ sticks: '윷짝: ' + r.sticks, result: r.name + ' · ' + r.steps + '칸 · ' + r.note });
    this._recompute();
  },
  refUpTap() { this._ref = (this._ref + 1) % RESULTS.length; const r = RESULTS[this._ref]; this.setData({ ref: '결과 보기: ' + r.name + ' · ' + r.steps + '칸 · ' + r.note }); this._draw(); },
  refDownTap() { this._ref = (this._ref + RESULTS.length - 1) % RESULTS.length; const r = RESULTS[this._ref]; this.setData({ ref: '결과 보기: ' + r.name + ' · ' + r.steps + '칸 · ' + r.note }); this._draw(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.throwTap();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">윷 던지기</text>
    <text class="status">{{ turn }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ pieces }}</text>
    <text class="foot">{{ evt }} v1.1.0</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:252px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:11px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
