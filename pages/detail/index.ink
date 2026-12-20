<script def>
{
  "title": "斗南花市选摊",
  "navigationBarTitleText": "斗南花市选摊"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "chinaFlowerMarketV1";
const SLUG = "china-flower-market";
const STALLS = [["玫瑰摊", ["看今日玫瑰", "挑十枝红玫瑰", "确认花苞紧实", "付钱记一笔"]], ["百合摊", ["看今日百合", "挑五枝白百合", "确认花苞未开", "付钱记一笔"]], ["康乃馨摊", ["看今日康乃馨", "挑一束粉康乃馨", "确认花茎挺直", "付钱记一笔"]], ["向日葵摊", ["看今日向日葵", "挑三枝向日葵", "确认花盘饱满", "付钱记一笔"]], ["绣球花摊", ["看今日绣球", "挑一枝蓝绣球", "确认花色均匀", "付钱记一笔"]], ["多肉摊", ["看今日多肉", "挑两盆多肉", "确认叶片饱满", "付钱记一笔"]]];
const DEF = {"selected": 0, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._n = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _stall() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; return STALLS[s]; },
  _recompute() { var stl = this._stall(); var d = {}; d.status = "点头逐项确认买花步骤"; var i; for (i = 0; i < 4; i++) { d['r' + i] = ((i < this._n ? '已做 ' : (i === this._n ? '> ' : '- ')) + stl[1][i]); } d.r4 = ''; d.r5 = ''; d.big = stl[0] + ' ' + this._n + ' / 4'; d.detail = "每摊确认 4 项"; d.guide = "点头确认一项，4 项全确认后点完成"; d.evt = 'EVT: check ' + this._n; this.setData(d); this._d = d; this._draw(); },
  primaryTap() { var stl = this._stall(); if (this._n < 4) { this._speak(stl[1][this._n]); this._n++; } else { this._speak("4 项都确认了。"); } this._recompute(); },
  finishTap() { if (this._n < 4) { this._speak("还有确认项没完成。"); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "花市买花", item: this._stall()[0], at: new Date().toISOString() }); this._save(st); this._speak("这个摊位买完了，已记录。"); this._nav('/pages/record/index'); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._n > 0) this._n--; this._recompute(); },
  speakTap() { var stl = this._stall(); this._speak(stl[0]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'detail', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 4 + 4) % 4; this._recompute(); },
  _enter() { var a = ['primaryTap', 'finishTap', 'backTap', 'speakTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="primaryTap">确认一项</view><view class="btn" bindtap="finishTap">完成</view><view class="btn" bindtap="backTap">返回</view><view class="btn" bindtap="speakTap">播报</view></view>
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
