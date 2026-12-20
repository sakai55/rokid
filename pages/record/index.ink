<script def>
{
  "title": "기록",
  "navigationBarTitleText": "기록"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap"];
const LABELS = ["돌아가기", "음성 안내"];

const KEY = "hanokStayV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const NOWTXT = "지금: ";
const CHOOSETXT = "골라서 결정으로 답하기";
const CORRECTTXT = "맞았습니다.";
const WRONG1 = "틀렸습니다. 답은 ";
const WRONG2 = "입니다.";
const QEND = ".";
const QSEP = ", ";
const GOALTXT = " · 목표 달성";
const CNT1 = ", 지금 ";
const CNT2 = ", 목표는 ";
const CNT3 = "입니다.";
const REC1 = "기록은 ";
const REC2 = "건입니다.";
const RECNONE = "기록이 아직 없습니다.";
const PHRASEDETAIL = "고른 문장을 음성으로 대신 말합니다.";
const WORDLAST = "마지막 단어입니다. 다 말했으면 완료를 누르세요.";
const WORDNEXT = "고개를 끄덕일 때마다 다음 단어로 넘어갑니다.";
const WORDDONE = "다 말했습니다.";
const LINELAST = "마지막 줄입니다.";
const LINENEXT = "고개를 끄덕일 때마다 다음 줄로 넘어갑니다.";
const LINEDONE = "다 읽었습니다.";
const SCORETXT = "점";
const RECDETAIL = "기록은 기기에 저장됩니다.";
const RSTATUS = "머무르기 기록";
const GUIDE = "다음으로 방을 바꾸기 · 확인하기로 체크 · 고개 끄덕임은 주 확인";
function SUMMARY(st) { return '기록은 ' + (st.records ? st.records.length : 0) + '건입니다.'; }

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var recs = st.records || []; var d = {}; d.status = RSTATUS; var i; for (i = 0; i < 6; i++) { var r = recs[recs.length - 1 - i]; d['r' + i] = r ? (r.kind + (r.score !== undefined ? ' ' + r.score + SCORETXT : '') + (r.count !== undefined ? ' ' + r.count : '')) : ''; } d.big = SUMMARY(st); d.detail = RECDETAIL; d.guide = GUIDE; d.evt = 'EVT: records ' + recs.length; this.setData(d); },
  primaryTap() { var rr = this._load().records; this._speak(rr ? (REC1 + rr.length + REC2) : RECNONE); },
  nextTap() { this._recompute(); },
  prevTap() { this._recompute(); },
  speakTap() { this.primaryTap(); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'hanok-stay', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is
  // the host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">기록</text>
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
