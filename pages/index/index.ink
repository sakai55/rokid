<script def>
{
  "title": "부산 여행 수첩",
  "navigationBarTitleText": "부산 여행 수첩"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "prevTap", "primaryTap", "nextTap", "speakTap"];
const LABELS = ["돌아가기", "이전", "열기", "다음", "음성"];

// KR20 busan-trip-hub - index
const KEY = "busanTripHubV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const TOOLS = [{"name": "지하철 노선", "url": "/pages/t01/index"}, {"name": "버스 노선", "url": "/pages/t02/index"}, {"name": "해운대 해수욕장", "url": "/pages/t03/index"}, {"name": "감천문화마을", "url": "/pages/t04/index"}, {"name": "자갈치시장", "url": "/pages/t05/index"}, {"name": "음식 주문 문구", "url": "/pages/t06/index"}, {"name": "환전 계산", "url": "/pages/t07/index"}, {"name": "날씨 복장", "url": "/pages/t08/index"}, {"name": "숙박 체크", "url": "/pages/t09/index"}, {"name": "사진 명소", "url": "/pages/t10/index"}, {"name": "박물관", "url": "/pages/t11/index"}, {"name": "부산타워", "url": "/pages/t12/index"}, {"name": "용두산공원", "url": "/pages/t13/index"}, {"name": "범어사", "url": "/pages/t14/index"}, {"name": "영도 드라이브", "url": "/pages/t15/index"}, {"name": "기념품 목록", "url": "/pages/t16/index"}, {"name": "분실물 체크", "url": "/pages/t17/index"}, {"name": "긴급 전화", "url": "/pages/t18/index"}, {"name": "한국어 인사", "url": "/pages/t19/index"}, {"name": "집합 장소 안내", "url": "/pages/t20/index"}];
const KINDS = ["t01", "t02", "t03", "t04", "t05", "t06", "t07", "t08", "t09", "t10", "t11", "t12", "t13", "t14", "t15", "t16", "t17", "t18", "t19", "t20"];
const STATUS = "부산 여행 수첩 한 권으로 여행 도구 20개를 끝까지 씁니다";
const GUIDE = "다음으로 도구 바꾸기 · 열기로 쓰기 · 고개 끄덕임은 주 확인";
function DETAILFN(st, idx) { var total = (st.records ? st.records.length : 0); var c = 0; var i; if (st.records) { for (i = 0; i < st.records.length; i++) if (st.records[i].kind === KINDS[idx]) c++; } return '이 도구 사용: ' + c + '건 · 전체 사용: ' + total + '건입니다.'; }

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  _count(st, kind) { var c = 0; var i; if (st.records) { for (i = 0; i < st.records.length; i++) if (st.records[i].kind === kind) c++; } return c; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = STATUS; var i; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '▶ ' : '· ') + TOOLS[ti].name + ' (' + this._count(st, KINDS[ti]) + '건)'); } d.big = TOOLS[this._idx].name; d.detail = DETAILFN(st, this._idx); d.guide = GUIDE; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  primaryTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  speakTap() { this._speak(TOOLS[this._idx].name + '입니다.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'busan-trip-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // host prefix before every action key and is ignored, never executed.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};

</script>

<page>
  <view class="page">
    <text class="band">부산 여행 수첩</text>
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
