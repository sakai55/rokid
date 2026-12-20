<script def>
{
  "title": "전주 여행 수첩",
  "navigationBarTitleText": "전주 여행 수첩"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["openTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["열기", "다음", "음성", "돌아가기"];

const KEY = "jeonjuTripHubV1";
const SLUG = "jeonju-trip-hub";
const TOOLS = [{"name": "한옥마을 산책", "url": "/pages/t01/index"}, {"name": "경기전", "url": "/pages/t02/index"}, {"name": "오목대", "url": "/pages/t03/index"}, {"name": "전주향교", "url": "/pages/t04/index"}, {"name": "한지박물관", "url": "/pages/t05/index"}, {"name": "비빔밥 주문", "url": "/pages/t06/index"}, {"name": "한옥스테이 체크", "url": "/pages/t07/index"}, {"name": "남부시장", "url": "/pages/t08/index"}, {"name": "전주천 산책", "url": "/pages/t09/index"}, {"name": "덕진공원", "url": "/pages/t10/index"}, {"name": "국립무형유산원", "url": "/pages/t11/index"}, {"name": "풍남문", "url": "/pages/t12/index"}, {"name": "전동성당", "url": "/pages/t13/index"}, {"name": "막걸리 체험", "url": "/pages/t14/index"}, {"name": "전주 기념품 목록", "url": "/pages/t15/index"}, {"name": "전주 사진 명소", "url": "/pages/t16/index"}, {"name": "전주화폐 계산", "url": "/pages/t17/index"}, {"name": "전주 날씨 옷차림", "url": "/pages/t18/index"}, {"name": "전주 분실물 체크", "url": "/pages/t19/index"}, {"name": "전주 여행 기록", "url": "/pages/t20/index"}];
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = "전주 여행 수첩, 20가지 여행 도구"; var i; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '> ' : '- ') + TOOLS[ti].name); } d.r5 = ''; d.big = TOOLS[this._idx].name; d.detail = "최고: " + ((st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : "아직 없음") + " 건의 끝낸 기록: " + (st.records ? st.records.length : 0); d.guide = "밀어서 도구를 고르고 끄덕이거나 열기로 시작하세요"; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  primaryTap() { this.openTap(); },
  speakTap() { this._speak(TOOLS[this._idx].name); },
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
  // Swipe moves focus only; execution is Enter tap or nod. Simulator swipe sends
  // keyup only, real device sends down+up pairs; L.keyOnce ledger dedupes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">전주 여행 수첩</text>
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
