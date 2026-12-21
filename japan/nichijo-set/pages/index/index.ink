<script def>
{
  "title": "Nichijo Set",
  "navigationBarTitleText": "Nichijo Set"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["proofTap", "laundryTap", "origamiTap", "speakTap"];
const LABELS = ["でかける", "ランドリー", "おりがみ", "よみあげ"];

// JP22 nichijo-set - daily-life hub (menu page).
// Merged boutique rebuild of CC11 left-home-proof + JP18 coin-laundry +
// JP19 origami-steps: leave-home proof with camera, laundry countdown
// watch, hands-busy origami steps. Shared state in wx storage 'nichijoSetV1'.
const KEY = 'nichijoSetV1';

export default {
  data: { status: '', proofLine: '', laundryLine: '', origamiLine: '', evt: 'EVT: ready' },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { proof: null, laundry: [], origami: { done: [], work: 0, step: 0 } }; },
  _today() { return new Date().toISOString().slice(0, 10); },

  _recomputeRaw() {
    const st = this._load();
    const proofTxt = (st.proof && st.proof.date === this._today()) ? ('今日の存証: 完了 ' + st.proof.at) : '今日の存証: まだです';
    let running = 0;
    (st.laundry || []).forEach(function (m) { if (m.endAt && m.endAt > Date.now()) running++; });
    const laundryTxt = 'ランドリー: 稼働中 ' + running + ' 台';
    const og = st.origami || { done: [] };
    const origamiTxt = 'おりがみ: 完成 ' + (og.done || []).length + ' / 3 作品';
    this.setData({
      status: '今日の用事を三つ守ります',
      proofLine: proofTxt, laundryLine: laundryTxt, origamiLine: origamiTxt
    });
  },
  proofTap() { try { wx.navigateTo({ url: '/pages/proof/index' }); } catch (e) {} },
  laundryTap() { try { wx.navigateTo({ url: '/pages/laundry/index' }); } catch (e) {} },
  origamiTap() { try { wx.navigateTo({ url: '/pages/origami/index' }); } catch (e) {} },
  speakTap() {
    const st = this._load();
    const p = (st.proof && st.proof.date === this._today()) ? '今日の存証は完了しています。' : '今日の存証はまだです。';
    this._speak('日常生活セットです。' + p);
  },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix is ignored; L.keyOnce ledger dedupes down/up pairs and long press.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">日常生活セット</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ proofLine }}</text>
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
