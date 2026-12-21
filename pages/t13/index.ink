<script def>
{
  "title": "환전 계산",
  "navigationBarTitleText": "환전 계산"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap", "nextTap", "speakTap"];
const LABELS = ["돌아가기", "결정하기", "선택 바꾸기", "음성 안내"];

const KEY = "jejuTripHubV1";
const DEF = {"selected": 0, "checked": {}, "tools": {}, "records": [], "completed": {}, "spoken": {}, "counts": {}, "quiz": {}};
const GUIDE = "위로 아래로 고르기 · 열기로 쓰기 · 고개 끄덕임은 주 확인";
const RECALL = "이 도구의 확인이 모두 끝났습니다.";

const TOOL = "t13";
const TOOLNAME = "환전 계산";
const QS = [{"q": "물건 값이 만 오천 원이고 오만 원을 냈을 때 거스름돈은 얼마입니까", "opts": ["삼만 오천 원", "삼만 원", "사만 원"], "ans": 0, "explain": "오만 원에서 만 오천 원을 빼면 삼만 오천 원입니다."}, {"q": "물건 값이 이만 팔천 원이고 오만 원을 냈을 때 거스름돈은 얼마입니까", "opts": ["이만 이천 원", "이만 원", "삼만 원"], "ans": 0, "explain": "오만 원에서 이만 팔천 원을 빼면 이만 이천 원입니다."}, {"q": "물건 값이 칠천 원이고 만 원을 냈을 때 거스름돈은 얼마입니까", "opts": ["삼천 원", "이천 원", "사천 원"], "ans": 0, "explain": "만 원에서 칠천 원을 빼면 삼천 원입니다."}];

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); var qz = (st.quiz && st.quiz[TOOL]) || {}; this._qi = (typeof qz.qi === 'number') ? qz.qi : 0; this._score = (typeof qz.score === 'number') ? qz.score : 0; this._answered = (typeof qz.answered === 'number') ? qz.answered : 0; this._oi = 0; this._done = false; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't13', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var q = QS[this._qi]; var d = {}; d.status = '여행 퀴즈: ' + (this._qi + 1) + ' / ' + QS.length + ' 문제 · ' + this._score + ' 점'; d.big = q.q; var i; for (i = 0; i < 3; i++) { d['r' + i] = ((i === this._oi ? '▶ ' : '· ') + q.opts[i]); } d.detail = this._done ? ('답: ' + q.opts[q.ans] + ' · ' + q.explain) : '골라서 결정으로 답하기'; d.guide = GUIDE; d.evt = 'EVT: Q' + (this._qi + 1) + ' score ' + this._score; this.setData(d); },
  _persist() { var st = this._load(); if (!st.quiz) st.quiz = {}; st.quiz[TOOL] = { qi: this._qi, score: this._score, answered: this._answered }; if (!st.tools) st.tools = {}; st.tools[TOOL] = { done: this._answered, total: QS.length }; this._save(st); },
  primaryTap() { var q = QS[this._qi]; if (this._done) { if (this._qi >= QS.length - 1) { this._qi = 0; this._score = 0; this._answered = 0; var st0 = this._load(); if (st0.completed) st0.completed[TOOL] = false; this._save(st0); } else { this._qi++; } this._oi = 0; this._done = false; this._persist(); this._recompute(); return; } this._done = true; if (this._oi === q.ans) { this._score++; this._speak('맞았습니다. ' + q.explain); } else { this._speak('틀렸습니다. 답은 ' + q.opts[q.ans] + '입니다. ' + q.explain); } this._answered = this._qi + 1; if (this._answered >= QS.length) { var st = this._load(); if (!st.completed) st.completed = {}; if (!st.completed[TOOL]) { st.completed[TOOL] = true; if (!st.records) st.records = []; st.records.push({ kind: TOOLNAME + ' 퀴즈 완료', score: this._score, at: new Date().toISOString() }); } this._save(st); } this._persist(); this._recompute(); },
  nextTap() { if (!this._done) this._oi = (this._oi + 1) % 3; this._recompute(); },
  prevTap() { if (!this._done) this._oi = (this._oi + 2) % 3; this._recompute(); },
  speakTap() { var q = QS[this._qi]; this._speak(q.q + '. ' + q.opts.join(', ')); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return JSON.parse(JSON.stringify(DEF)); },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || JSON.parse(JSON.stringify(DEF)); st.lastError = { code: code, slug: 'jeju-trip-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix and unknown codes are ignored; L.keyOnce ledger dedupes pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};

</script>

<page>
  <view class="page">
    <text class="band">환전 계산</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ detail }}</text>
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
