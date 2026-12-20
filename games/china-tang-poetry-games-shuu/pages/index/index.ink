<script def>
{
  "title": "唐诗游戏集",
  "navigationBarTitleText": "唐诗游戏集"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "chinaTangPoetryGamesShuuV1";
const SLUG = "china-tang-poetry-games-shuu";
const TOOLS = [{"name": "静夜思数数", "url": "/pages/g01/index"}, {"name": "春晓方向", "url": "/pages/g02/index"}, {"name": "登鹳雀楼问答", "url": "/pages/g03/index"}, {"name": "悯农步骤", "url": "/pages/g04/index"}, {"name": "咏鹅数数", "url": "/pages/g05/index"}, {"name": "江雪问答", "url": "/pages/g06/index"}, {"name": "望庐山瀑布方向", "url": "/pages/g07/index"}, {"name": "早发白帝城步骤", "url": "/pages/g08/index"}, {"name": "枫桥夜泊数数", "url": "/pages/g09/index"}, {"name": "绝句问答", "url": "/pages/g10/index"}, {"name": "春夜喜雨步骤", "url": "/pages/g11/index"}, {"name": "山居秋暝方向", "url": "/pages/g12/index"}, {"name": "相思数数", "url": "/pages/g13/index"}, {"name": "鹿柴问答", "url": "/pages/g14/index"}, {"name": "送元二使安西步骤", "url": "/pages/g15/index"}, {"name": "黄鹤楼送孟浩然之广陵算数", "url": "/pages/g16/index"}, {"name": "赠汪伦方向", "url": "/pages/g17/index"}, {"name": "望天门山算数", "url": "/pages/g18/index"}, {"name": "凉州词算数", "url": "/pages/g19/index"}, {"name": "出塞记录", "url": "/pages/g20/index"}];
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var d = {}; d.status = "中国家庭唐诗时间，20 个唐诗游戏在一副眼镜上"; var i; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '> ' : '- ') + TOOLS[ti].name); } d.r5 = ''; d.big = TOOLS[this._idx].name; d.detail = "最佳：" + ((st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : "暂无") + " 已结算记录：" + (st.records ? st.records.length : 0); d.guide = "滑动选游戏，点头或点打开开始"; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  primaryTap() { this.openTap(); },
  speakTap() { this._speak(TOOLS[this._idx].name); },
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
    <view class="btnrow"><view class="btn main" bindtap="openTap">打开</view><view class="btn" bindtap="nextTap">下一个</view><view class="btn" bindtap="speakTap">播报</view><view class="btn" bindtap="backTap">返回</view></view>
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
