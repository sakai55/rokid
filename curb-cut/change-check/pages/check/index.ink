<script def>
{
  "title": "找零核对",
  "navigationBarTitleText": "找零核对"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["paidUpTap", "paidDownTap", "backUpTap", "backDownTap", "conclusionTap", "speakTap", "recordTap", "backTap"];
const LABELS = ["付+100", "付-100", "找+1", "找-1", "结论", "播报", "记录", "返回"];

// CC19 change-check - check: adjust paid and change received, show ONLY the conclusion
const KEY = "changeCheckV1";
const SLUG = "change-check";
const DEF = {"selected": 0, "logs": []};
const ITEMS = [{"name": "矿泉水", "due": 3}, {"name": "面包", "due": 8}, {"name": "牛奶", "due": 12}, {"name": "鸡蛋", "due": 15}, {"name": "青菜", "due": 6}, {"name": "纸巾", "due": 10}];
const STATUS = "调好实付额和找回额, 按结论只看一句话";
const GUIDE = "结论只核对数字, 不代表商家账目; 算式过程不在屏上显示";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'check', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected % ITEMS.length : 0; this._paid = ITEMS[this._idx].due; this._back_amt = 0; this._result = ''; this._savedSig = ''; this._recompute(); },
  onShow() { this._recompute(); },
  _due() { return ITEMS[this._idx].due; },
  _recomputeRaw() { var d = {}; d.status = STATUS; d.big = this._result ? this._result : '调好数字, 按结论'; d.r0 = '买的东西: ' + ITEMS[this._idx].name; d.r1 = '应付额: ' + this._due() + '元'; d.r2 = '实付额: ' + this._paid + '元'; d.r3 = '找回额: ' + this._back_amt + '元'; d.r4 = '实付每次加减 100 元, 找回每次加减 1 元'; d.r5 = '结论只显示一句话, 不显示算式'; d.detail = '应付 ' + this._due() + '元 · 实付 ' + this._paid + '元 · 找回 ' + this._back_amt + '元'; d.guide = GUIDE; d.evt = 'EVT: ' + ITEMS[this._idx].name; this.setData(d); },
  paidUpTap() { this._paid = this._paid + 100; this._result = ''; this._recompute(); },
  paidDownTap() { this._paid = Math.max(0, this._paid - 100); this._result = ''; this._recompute(); },
  backUpTap() { this._back_amt = this._back_amt + 1; this._result = ''; this._recompute(); },
  backDownTap() { this._back_amt = Math.max(0, this._back_amt - 1); this._result = ''; this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % ITEMS.length; this._paid = ITEMS[this._idx].due; this._back_amt = 0; this._result = ''; this._recompute(); },
  prevTap() { this._idx = (this._idx + ITEMS.length - 1) % ITEMS.length; this._paid = ITEMS[this._idx].due; this._back_amt = 0; this._result = ''; this._recompute(); },
  conclusionTap() { var diff = this._paid - this._due() - this._back_amt; if (diff === 0) { this._result = '对的'; } else if (diff > 0) { this._result = '少了 ' + diff + '元'; } else { this._result = '多了 ' + (-diff) + '元'; } var sig = this._due() + '|' + this._paid + '|' + this._back_amt + '|' + this._result; if (sig !== this._savedSig) { var st = this._load(); if (!st.logs) st.logs = []; st.logs.push({ item: ITEMS[this._idx].name, due: this._due(), paid: this._paid, back: this._back_amt, result: this._result, at: new Date().toISOString() }); this._save(st); this._savedSig = sig; } this._speak(this._result); this._recompute(); },
  primaryTap() { this.conclusionTap(); },
  speakTap() { this._speak(this._result ? this._result : '先调好实付额和找回额, 再按结论'); },
  recordTap() { this._nav('/pages/record/index'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // prefix is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">找零核对</text>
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
