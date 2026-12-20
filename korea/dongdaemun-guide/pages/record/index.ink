<script def>
{
  "title": "동대문 안내",
  "navigationBarTitleText": "동대문 안내"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "dongdaemunGuideV1";
const SLUG = "dongdaemun-guide";
const STALLS = ["원단 코너", "의류 코너", "액세서리 코너", "침구 코너", "부자재 코너", "가방 코너"];
const CONFIRMS = ["가격을 확인했다", "색상을 확인했다", "수량을 확인했다", "포장을 받았다"];
const DEF = {"selected": 0, "checks": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var recs = st.records || []; var last = recs.slice(-6).reverse(); var d = {}; d.status = "장보기 기록"; var i; for (i = 0; i < 6; i++) { d['r' + i] = (i < last.length) ? ('· ' + last[i].item + ' · ' + last[i].kind) : '· 아직 기록이 없습니다'; } d.big = (recs.length > 0) ? ('장보기 기록 ' + recs.length + ' 건') : '아직 장보기 기록이 없습니다'; d.detail = '최근 6건을 보여줍니다'; d.guide = "기록은 확인을 마쳤을 때 남습니다"; d.evt = 'EVT: ' + recs.length + ' records'; this.setData(d); this._d = d; this._draw(); },
  primaryTap() { this.indexTap(); },
  indexTap() { this._nav('/pages/index/index'); },
  speakTap() { var st = this._load(); var recs = st.records || []; this._speak((recs.length > 0) ? ('장보기 기록이 ' + recs.length + '건 있습니다.') : '아직 장보기 기록이 없습니다.'); },
  nextTap() { this._recompute(); },
  prevTap() { this._recompute(); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'record', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 4 + 4) % 4; this._recompute(); },
  _enter() { var a = ['backTap', 'indexTap', 'speakTap', 'nextTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="backTap">돌아가기</view><view class="btn" bindtap="indexTap">처음으로</view><view class="btn" bindtap="speakTap">음성</view><view class="btn" bindtap="nextTap">새로고침</view></view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#020d05;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#020d05;}
.btnrow{position:absolute;left:14px;top:312px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
