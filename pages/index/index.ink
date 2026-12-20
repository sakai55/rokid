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

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} var _s = this._load(); this._idx = (typeof _s.selected === 'number') ? _s.selected : 0; this._armed = true; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },

  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._recompute(); self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._idx = (this._idx + 6) % 7; this._armed = false; } else if (this._armed && yaw > 0.35) { this._idx = (this._idx + 1) % 7; this._armed = false; } this._recompute(); },

  _recompute() { if (this._idx === 6) { var _st6 = this._load(); var _d6 = {}; _d6.status = '장보기 기록을 봅니다'; var _i6; for (_i6 = 0; _i6 < 6; _i6++) { _d6['r' + _i6] = ''; } _d6.big = '장보기 기록'; _d6.detail = '끄덕이면 기록 화면으로 갑니다'; _d6.guide = '밀면 가게로 돌아갑니다'; _d6.evt = 'EVT: record-entry'; this.setData(_d6); this._d = _d6; this._draw(); return; } var st = this._load(); var checks = st.checks || {}; var done = 0; var i; for (i = 0; i < 6; i++) { if (checks[String(i)] === 4) done++; } var d = {}; d.status = "양손에 짐을 든 채 고개로 가게를 고르세요" + (this._sensorOk ? " · 센서 연결됨" : " · 센서 없음, 버튼으로 고르기"); for (i = 0; i < 6; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + STALLS[i] + ' ' + (checks[String(i)] || 0) + '/4'); } d.big = STALLS[this._idx]; d.detail = "마친 곳 " + done + " / 6곳"; d.guide = "왼쪽을 보면 앞 가게, 오른쪽을 보면 다음 가게, 정면을 보면 멈춥니다"; d.evt = 'EVT: ' + STALLS[this._idx]; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % 7; this._recompute(); },
  prevTap() { this._idx = (this._idx + 6) % 7; this._recompute(); },
  primaryTap() { this.openTap(); },
  openTap() { if (this._idx === 6) { this.recordTap(); return; } var st = this._load(); st.selected = this._idx; this._save(st); this._nav('/pages/detail/index'); },
  recordTap() { this._nav('/pages/record/index'); },
  speakTap() { if (this._idx === 6) { this._speak('장보기 기록'); return; } this._speak(STALLS[this._idx]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'index', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.primaryTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="openTap">확인하러 가기</view><view class="btn" bindtap="nextTap">다음 가게</view><view class="btn" bindtap="recordTap">기록</view><view class="btn" bindtap="speakTap">음성</view></view>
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
