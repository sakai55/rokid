<script def>
{
  "title": "单手开物",
  "navigationBarTitleText": "单手开物"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC20 one-hand-open - index: item list, each with a one-line single-hand premise
const KEY = "oneHandOpenV1";
const SLUG = "one-hand-open";
const DEF = {"selected": 0, "logs": []};
const ITEMS = [{"name": "瓶盖", "premise": "一只手拧瓶盖, 另一只手腾不出来"}, {"name": "零食包装", "premise": "一只手撕开零食袋, 不洒出来"}, {"name": "快递箱", "premise": "一只手拆快递箱, 不用牙咬胶带"}, {"name": "罐头", "premise": "一只手开罐头拉环, 不割到手"}, {"name": "药瓶", "premise": "一只手开药瓶, 药片不洒"}, {"name": "饮料拉环", "premise": "一只手拉开易拉罐, 不溅出来"}];
const STATUS = "先选一件要开的东西, 步骤按单手重构";
const GUIDE = "步骤是单手重构的通用做法, 锋利或烫手物品先停手求助";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected % ITEMS.length : 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { if (this._idx === 6) { var _st6 = this._load(); var _d6 = {}; _d6.status = "看完成记录"; var _i6; for (_i6 = 0; _i6 < 6; _i6++) { _d6['r' + _i6] = ''; } _d6.big = "完成记录"; _d6.detail = "点头进入完成记录"; _d6.guide = "滑动回到物品"; _d6.evt = 'EVT: record-entry'; this.setData(_d6); this._d = _d6; this._draw(); return; } var st = this._load(); var d = {}; d.status = STATUS; var i; for (i = 0; i < ITEMS.length; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + ITEMS[i].name + ' — ' + ITEMS[i].premise); } d.big = ITEMS[this._idx].name; d.detail = '已选: ' + ITEMS[this._idx].name + ' · ' + ITEMS[this._idx].premise + ' · 完成记录 ' + (st.logs ? st.logs.length : 0) + ' 条'; d.guide = GUIDE; d.evt = 'EVT: ' + ITEMS[this._idx].name; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % 7; this._saveSel(); this._recompute(); },
  prevTap() { this._idx = (this._idx + 6) % 7; this._saveSel(); this._recompute(); },
  _saveSel() { if (this._idx > 5) return; var st = this._load(); st.selected = this._idx; this._save(st); },
  sub0Tap() { this._saveSel(); this._nav('/pages/check/index'); },
  sub1Tap() { this._saveSel(); this._nav('/pages/record/index'); },
  primaryTap() { if (this._idx === 6) this.sub1Tap(); else this.sub0Tap(); },
  speakTap() { if (this._idx === 6) { this._speak('完成记录'); return; } this._speak('已选' + ITEMS[this._idx].name + ', ' + ITEMS[this._idx].premise); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'index', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.primaryTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } },
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="sub0Tap">看单手步骤</view><view class="btn" bindtap="sub1Tap">完成记录</view><view class="btn" bindtap="nextTap">下一件</view><view class="btn" bindtap="speakTap">语音提示</view></view>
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
