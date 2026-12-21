<script def>
{
  "title": "제주 여행 수첩",
  "navigationBarTitleText": "제주 여행 수첩"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "speakTap"];
const LABELS = ["열기", "다음", "음성 안내"];

const KEY = "jejuTripHubV1";
const DEF = {"selected": 0, "checked": {}, "tools": {}, "records": [], "completed": {}, "spoken": {}, "counts": {}, "quiz": {}};
const GUIDE = "위로 아래로 고르기 · 열기로 쓰기 · 고개 끄덕임은 주 확인";
const RECALL = "이 도구의 확인이 모두 끝났습니다.";

const TOOLS = [{"name": "공항 도착", "url": "/pages/t01/index"}, {"name": "렌터카", "url": "/pages/t02/index"}, {"name": "버스 노선", "url": "/pages/t03/index"}, {"name": "한라산 등산", "url": "/pages/t04/index"}, {"name": "해변 산책", "url": "/pages/t05/index"}, {"name": "시장", "url": "/pages/t06/index"}, {"name": "카페 주문", "url": "/pages/t07/index"}, {"name": "박물관", "url": "/pages/t08/index"}, {"name": "감귤 따기", "url": "/pages/t09/index"}, {"name": "숙박 체크", "url": "/pages/t10/index"}, {"name": "사진 명소", "url": "/pages/t11/index"}, {"name": "기념품 목록", "url": "/pages/t12/index"}, {"name": "환전 계산", "url": "/pages/t13/index"}, {"name": "날씨 옷차림", "url": "/pages/t14/index"}, {"name": "분실물 체크", "url": "/pages/t15/index"}, {"name": "긴급 전화", "url": "/pages/t16/index"}, {"name": "한국어 인사", "url": "/pages/t17/index"}, {"name": "음식 주문", "url": "/pages/t18/index"}, {"name": "환승 시간", "url": "/pages/t19/index"}, {"name": "여행 기록", "url": "/pages/t20/index"}];
const TOTALS = [4, 5, 4, 5, 5, 4, 4, 4, 10, 5, 4, 6, 3, 3, 5, 4, 4, 4, 4, 6];

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected : 0; this._recompute(); },
  onShow() { var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected : 0; this._recompute(); },
  _doneOf(i, st) { if (i === 19) return Math.min(st.records ? st.records.length : 0, 6); var k = 't' + ((i + 1 < 10) ? '0' + (i + 1) : '' + (i + 1)); if (st.tools && st.tools[k]) return st.tools[k].done || 0; return 0; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = '제주 여행 수첩 · 도구 스무 가지'; var i; var doneAll = 0; for (i = 0; i < TOOLS.length; i++) doneAll += this._doneOf(i, st); for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '▶ ' : '· ') + TOOLS[ti].name + ' ' + this._doneOf(ti, st) + '/' + TOTALS[ti]); } d.big = TOOLS[this._idx].name; d.detail = '전체 진행 ' + doneAll + ' / 93 · 기록 ' + (st.records ? st.records.length : 0) + '건'; d.guide = GUIDE; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  primaryTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  speakTap() { this._speak(TOOLS[this._idx].name); },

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
    <text class="band">제주 여행 수첩</text>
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
