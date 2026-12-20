<script def>
{
  "title": "템플스테이 안내",
  "navigationBarTitleText": "템플스테이 안내"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "finishTap", "backTap", "speakTap"];
const LABELS = ["나아가기", "체험 기록", "돌아가기", "음성"];

const KEY = "templestayGuideV1";
const SLUG = "templestay-guide";
const STAGES = ["산문 맞이", "선방 예절", "다례", "발우공양", "새벽 종소리 순례", "마무리 기록"];
const STEPS = [["산문에 들어서며 인사하기", "사찰 예절 안내 듣기", "숙소 배정 확인하기", "짐 정리하고 옷 갈아입기"], ["선방에 조용히 들어서기", "방석에 바르게 앉기", "합장하고 인사하기", "좌선 호흡 가다듬기"], ["다실에 들어서기", "찻잔 데우기", "차 우리고 따르기", "차를 마시며 고요히 있기"], ["발우 그릇 받기", "공양 게송 함께 읽기", "음식을 조금씩 덜어 먹기", "그릇 닦은 물 마시기"], ["새벽에 일어나기", "범종 소리 듣기", "절 마당 천천히 걷기", "새벽 예불 참여하기"], ["체험 되돌아보기", "느낀 점 한 줄 적기", "다음 방문 다짐하기", "산문을 나서며 인사하기"]];
const DEF = {"selected": 0, "checks": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._n = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _stage() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; return STAGES[s]; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'guide', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var rm = this._stage(); var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; var d = {}; d.status = "끄덕임으로 한 걸음씩 나아가세요"; var i; for (i = 0; i < 4; i++) { d['r' + i] = ((i < this._n ? '끝 ' : (i === this._n ? '▶ ' : '· ')) + STEPS[s][i]); } d.r4 = '단계: ' + rm; d.r5 = (this._n >= 4) ? "4걸음 모두 마침" : ("다음: " + STEPS[s][this._n]); d.big = rm + ' ' + this._n + ' / 4'; d.detail = "체험은 끄덕임으로 나아갑니다."; d.guide = "끄덕임 = 다음 걸음으로 이동 · 4걸음을 마치면 「체험 기록」"; d.evt = 'EVT: step ' + this._n; this.setData(d); },
  primaryTap() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; if (this._n < 4) { this._speak(STEPS[s][this._n]); this._n++; } else { this._speak("4걸음 모두 마쳤습니다."); } this._recompute(); },
  finishTap() { if (this._n < 4) { this._speak("아직 마치지 않은 걸음이 있습니다."); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "템플스테이 체험", item: this._stage(), at: new Date().toISOString() }); if (!st.checks) st.checks = {}; st.checks[String((typeof st.selected === 'number') ? st.selected : 0)] = 4; this._save(st); this._speak(this._stage() + "체험을 기록했습니다."); this._nav('/pages/record/index'); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._n > 0) this._n--; this._recompute(); },
  speakTap() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; this._speak(this._stage() + ', ' + this._n + ' / 4'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">템플스테이 안내</text>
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
