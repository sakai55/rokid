<script def>
{
  "title": "探针结果单",
  "navigationBarTitleText": "探针结果单"
}
</script>

<script setup>
import wx from 'wx';
import { VERSION } from '../../err.js';
import * as P from '../../probe.js';

// 结果单：读 simgap.results.v1，重启不丢。三屏——汇总 / 明细一
// （1-6 站）/ 明细二（7-11 站），滑动翻屏，双击返回。截屏任一屏
// 即可带回对应站的数；汇总屏一屏带回全部十一站的一行数。
var NAMES = ['朝向零点', '点头误漏', '头部稳定', '相机判定', 'GPS锚点', 'TTS可听',
  'ASR识别', 'LLM耗时', '麦克风声场', '存档配额', '镜腿按键'];
var IDS = ['heading', 'nod', 'stable', 'camera', 'gps', 'tts', 'asr', 'llm', 'mic', 'storage', 'keys'];

export default {
  data: {
    band: '探针结果单 v' + VERSION,
    status: '滑动翻屏 · 双击返回',
    info: '',
    evt: 'EVT: result v' + VERSION
  },
  onLoad() { this._frame = 0; this._draw(); },
  onShow() { this._draw(); },
  onReady() { this._draw(); },
  _detailLines(res) {
    if (!res) return ['未跑'];
    var lines = [res.line || ''];
    var skip = { line: 1, at: 1, ms: 1, strayNods: 1, skipped: 1, code: 1 };
    var parts = [];
    for (var k in res) {
      if (skip[k]) continue;
      var v = res[k];
      if (v === null || v === undefined) continue;
      if (typeof v === 'object') continue;
      parts.push(k + '=' + v);
    }
    if (parts.length) lines.push(parts.join(' '));
    if (res.code) lines.push('错误码 ' + res.code);
    if (res.strayNods) lines.push('站内 stray 点头 ' + res.strayNods + ' 次');
    if (res.ms) lines.push('本站耗时 ' + Math.round(res.ms / 100) / 10 + ' 秒');
    return lines;
  },
  _draw() {
    var ctx = P.canvas(this, 'resultCv');
    if (!ctx) return;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 452, 262);
    var r = P.loadResults();
    var titles = ['汇总（十一站一行数）', '明细一（1-6 站）', '明细二（7-11 站）'];
    P.text(ctx, titles[this._frame], 14, 26, 'bold 17px sans-serif', P.C_HI);
    P.text(ctx, (this._frame + 1) + '/3' + (r.at ? ' · ' + r.at.slice(5, 16).replace('T', ' ') : ' · 无记录'),
      330, 26, '12px sans-serif', P.C_DIM);
    var y = 52, i, res, mark, line;
    if (this._frame === 0) {
      for (i = 0; i < 11; i++) {
        res = r.stations[IDS[i]];
        mark = !res ? '—' : res.skipped ? '跳' : res.code ? '✗' : '✓';
        P.text(ctx, mark, 14, y, 'bold 14px sans-serif', res && !res.code && !res.skipped ? P.C_HI : P.C_DIM);
        P.text(ctx, (i + 1) + ' ' + NAMES[i], 38, y, '14px sans-serif', P.C_MD);
        line = res ? (res.line || '') : '未跑';
        while (line.length && P.textW(line, 13) > 298) line = line.slice(0, -1);
        P.text(ctx, line, 140, y, '13px sans-serif', P.C_HI);
        y += 19;
      }
    } else {
      var from = this._frame === 1 ? 0 : 6;
      var to = this._frame === 1 ? 6 : 11;
      y = 48;
      for (i = from; i < to; i++) {
        res = r.stations[IDS[i]];
        mark = !res ? '—' : res.skipped ? '跳' : res.code ? '✗' : '✓';
        P.text(ctx, mark + ' ' + (i + 1) + ' ' + NAMES[i] + (res && res.code ? '  ' + res.code : ''), 14, y, 'bold 13.5px sans-serif', P.C_MD);
        y += 15;
        line = res ? (res.line || '') : '未跑';
        while (line.length && P.textW(line, 12.5) > 420) line = line.slice(0, -1);
        P.text(ctx, line, 30, y, '12.5px sans-serif', P.C_HI);
        y += 17;
      }
    }
    if (ctx.flush) ctx.flush();
    this.setData({ info: '第 ' + (this._frame + 1) + '/3 屏 · ' + titles[this._frame] });
  },
  nextTap() { this._frame = (this._frame + 1) % 3; this._draw(); },
  prevTap() { this._frame = (this._frame + 2) % 3; this._draw(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  onHeadGesture(event) {
    var d = (event && event.detail) || {};
    if ((d.gesture || d.type || d.name) === 'nod') this.nextTap();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { this._key(event, 'up'); },
  _key(event, phase) {
    var code = (event && event.code) || (event && event.key) || '';
    if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(code) < 0) return;
    if (event.preventDefault) event.preventDefault();
    if (!P.keyOnce(code, phase)) return;
    if (code === 'ArrowDown' || code === 'Enter' || code === 'GlobalHook') this.nextTap();
    else if (code === 'ArrowUp') this.prevTap();
    else if (code === 'Backspace') this.backTap();
  }
};
</script>

<page>
  <view class="page">
    <text class="band">{{ band }}</text>
    <text class="status">{{ status }}</text>
    <canvas id="resultCv" width="452" height="262" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:12px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:262px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:12px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
