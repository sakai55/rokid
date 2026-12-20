<script def>
{
  "title": "完成记录",
  "navigationBarTitleText": "完成记录"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC20 one-hand-open - record: last 6 completions plus total
const KEY = "oneHandOpenV1";
const SLUG = "one-hand-open";
const DEF = {"selected": 0, "logs": []};
const STATUS = "最近 6 次单手完成记录";
const GUIDE = "步骤是单手重构的通用做法, 锋利或烫手物品先停手求助";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var logs = (st.logs || []).slice(-6); var d = {}; d.status = STATUS; d.big = '完成 ' + (st.logs ? st.logs.length : 0) + ' 次'; var i; for (i = 0; i < 6; i++) { d['r' + i] = (i < logs.length) ? ('· ' + logs[i].item + ' · ' + logs[i].at.slice(0, 16)) : '· —'; } d.detail = logs.length ? ('最近一次: ' + logs[logs.length - 1].item) : '还没有完成记录'; d.guide = GUIDE; d.evt = 'EVT: ' + (st.logs ? st.logs.length : 0) + ' records'; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % 6; this._recompute(); },
  prevTap() { this._idx = (this._idx + 5) % 6; this._recompute(); },
  primaryTap() { this.speakTap(); },
  speakTap() { var st = this._load(); var logs = st.logs || []; this._speak(logs.length ? ('共完成' + logs.length + '次, 最近一次' + logs[logs.length - 1].item) : '还没有完成记录'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'record', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 2 + 2) % 2; this._recompute(); },
  _enter() { var a = ['speakTap', 'backTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } },
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="speakTap">语音播报</view><view class="btn" bindtap="backTap">返回</view></view>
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
