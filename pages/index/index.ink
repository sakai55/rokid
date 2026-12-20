<script def>
{
  "title": "模拟器盲区探针",
  "navigationBarTitleText": "模拟器盲区探针"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, codedError, errLine, VERSION } from '../../err.js';
import * as P from '../../probe.js';
import { log, flushLog } from '../../logq.js';

// 模拟器盲区探针：量 Spatial Joy 五件在模拟器里量不到的真机数。
// 十一站原子串行：点头开始/推进（Enter 等价兜底），每站自带硬超时，
// 零操作也能走完全程到汇总屏；下滑跳过本站，双击中止回待机
// （第 6 站下滑=没听清、第 11 站按键本身是被测对象，见 README）。
// 结果逐站落盘 simgap.results.v1 + 可选日志回传（无钥匙静默）。
// 界面是绘制的仪器面：每站一幅从自身机制长出的图（罗盘/点头弧/
// 摆/光圈/锚环/声波/极坐标/键时序），不是条目行。
var STATIONS = [
  { id: 'heading', name: '朝向零点', fn: '_stHeading' },
  { id: 'nod', name: '点头误漏', fn: '_stNod' },
  { id: 'stable', name: '头部稳定', fn: '_stStable' },
  { id: 'camera', name: '相机判定', fn: '_stCamera' },
  { id: 'gps', name: 'GPS锚点', fn: '_stGps' },
  { id: 'tts', name: 'TTS可听', fn: '_stTts' },
  { id: 'asr', name: 'ASR识别', fn: '_stAsr' },
  { id: 'llm', name: 'LLM耗时', fn: '_stLlm' },
  { id: 'mic', name: '麦克风声场', fn: '_stMic' },
  { id: 'storage', name: '存档配额', fn: '_stStorage' },
  { id: 'keys', name: '镜腿按键', fn: '_stKeys' }
];

export default {
  data: {
    band: '模拟器盲区探针 v' + VERSION,
    status: '待机：点头开始十一站（12 秒后自动开始）',
    metric: '',
    info: '滑动选单站 · 点头/单击开始 · 下滑跳站 · 双击中止',
    evt: 'EVT: ready v' + VERSION
  },
  onLoad() {
    this._state = 'standby';       // standby | running | summary
    this._sel = 0;                 // 0=全部按序，1..11=单站
    this._cur = -1;
    this._waiter = null;
    this._abort = false; this._skip = false;
    this._rawKeys = false;
    this._nodCount = 0; this._strayNods = 0;
    this._yaw = null; this._yawAt = 0; this._sensor = null; this._sensorErr = '';
    this._stable = null; this._stabEvents = [];
    this._view = { title: '待机', big: '', lines: [], frac: null, glyph: 'standby' };
    this._doneSet = {};
    var mk = P.touchMarker();
    this._marker = mk.marker; this._prevLastTs = mk.prevLastTs;
    try { this.enableWorldAwareness(); }
    catch (e) { fail(ERR.WORLD_AWARE, e); this._sensorErr = ERR.WORLD_AWARE; }
    var self = this;
    this._tickTimer = setInterval(function () { self._draw(); }, 250);
    this._autoTimer = setTimeout(function () {
      if (self._state === 'standby') self._startRun();
    }, 12000);
    this._standbyView();
    this._draw();
  },
  onShow() { this._draw(); },
  onReady() { this._draw(); },
  onUnload() { this._teardown(); },
  onHide() { /* 切后台不拆：真机息屏回来继续；只停传感器在汇总/卸载时做 */ },
  _teardown() {
    if (this._tickTimer) { clearInterval(this._tickTimer); this._tickTimer = null; }
    if (this._autoTimer) { clearTimeout(this._autoTimer); this._autoTimer = null; }
    this._stopSensor();
    if (this._waiter) { clearTimeout(this._waiter.timer); this._waiter = null; }
  },

  // ---------- 输入路由 ----------
  onHeadGesture(event) {
    var d = (event && event.detail) || {};
    var g = d.gesture || d.type || d.name || '';
    if (g !== 'nod') return;
    this._nodCount++;
    if (this._resolveWaiter('nod', { type: 'nod', at: Date.now() })) return;
    if (this._state === 'standby') { this._startRun(); return; }
    if (this._state === 'summary') { this._goResult(); return; }
    this._strayNods++;
  },
  onOrientationStabilityChange(event) {
    var d = (event && event.detail) || event || {};
    var st = (d.isStable === true || d.stable === true) ? true
      : (d.isStable === false || d.stable === false) ? false : null;
    if (st === null) return;
    this._stable = st;
    this._stabEvents.push({ at: Date.now(), stable: st });
    if (this._stabEvents.length > 200) this._stabEvents.shift();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { this._key(event, 'up'); },
  _key(event, phase) {
    var code = (event && event.code) || (event && event.key) || '';
    if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(code) < 0) return;
    if (event.preventDefault) event.preventDefault();
    // 第 11 站：原始 down/up 就是被测数据，不去重、不当控制键
    if (this._rawKeys) {
      this._resolveWaiter('anykey', { type: 'anykey', code: code, key: (event && event.key) || '', phase: phase, at: Date.now() });
      return;
    }
    if (!P.keyOnce(code, phase)) return;
    var type = (code === 'Enter' || code === 'GlobalHook') ? 'enter'
      : code === 'ArrowDown' ? 'down' : code === 'ArrowUp' ? 'up' : 'back';
    if (this._state === 'standby') {
      if (type === 'enter') this._startRun();
      else if (type === 'down') { this._sel = (this._sel + 1) % 12; this._standbyView(); }
      else if (type === 'up') { this._sel = (this._sel + 11) % 12; this._standbyView(); }
      this._draw();
      return;
    }
    if (this._state === 'summary') {
      if (type === 'enter') this._goResult();
      else if (type === 'down') { this._sel = 0; this._startRun(); }
      else if (type === 'back') { this._state = 'standby'; this._standbyView(); this._draw(); }
      return;
    }
    // running：先给等待者，再落到通用控制
    if (this._resolveWaiter(type, { type: type, code: code, at: Date.now() })) return;
    if (type === 'down' && this._cur !== 5) { this._skip = true; this._resolveWaiter('*', { type: 'skip', at: Date.now() }); }
    else if (type === 'back') { this._abort = true; this._resolveWaiter('*', { type: 'abort', at: Date.now() }); }
    else if (type === 'enter') { this._resolveWaiter('*', { type: 'enter', at: Date.now() }); }
  },
  _resolveWaiter(type, ev) {
    var w = this._waiter;
    if (!w) return false;
    if (type !== '*' && w.types.indexOf(type) < 0) return false;
    this._waiter = null;
    clearTimeout(w.timer);
    w.resolve(ev);
    return true;
  },
  // 等一个输入事件；超时返回 {type:'timeout'}。types 如 ['nod','enter']。
  _waitFor(types, timeoutMs) {
    var self = this;
    return new Promise(function (resolve) {
      if (self._waiter) { clearTimeout(self._waiter.timer); self._waiter.resolve({ type: 'timeout', at: Date.now() }); }
      var timer = setTimeout(function () {
        if (self._waiter && self._waiter.timer === timer) self._waiter = null;
        resolve({ type: 'timeout', at: Date.now() });
      }, timeoutMs);
      self._waiter = { types: types, resolve: resolve, timer: timer };
      self._waitEndsAt = Date.now() + timeoutMs;
      self._waitTotal = timeoutMs;
    });
  },
  _checkAbort() {
    if (this._abort) { var e = new Error('aborted'); e.abort = true; throw e; }
    if (this._skip) { var s = new Error('skipped'); s.skip = true; throw s; }
  },

  // ---------- 传感器 ----------
  _startSensor() {
    if (this._sensor || this._sensorErr === ERR.SENSOR_NA) return;
    var Ctor = (typeof AbsoluteOrientationSensor !== 'undefined') ? AbsoluteOrientationSensor : null;
    if (!Ctor) { this._sensorErr = ERR.SENSOR_NA; fail(ERR.SENSOR_NA, 'AbsoluteOrientationSensor undefined'); return; }
    var self = this;
    try {
      var s = new Ctor({ frequency: 20 });
      s.addEventListener('reading', function () {
        var deg = P.yawFromQuat(s.quaternion);
        if (deg === null) return;
        self._yaw = deg; self._yawAt = Date.now();
      });
      s.addEventListener('error', function () {
        self._sensorErr = ERR.SENSOR_NA;
        fail(ERR.SENSOR_NA, 'orientation sensor error event');
        try { s.stop(); } catch (e) {}
        if (self._sensor === s) self._sensor = null;
      });
      s.start();
      this._sensor = s;
    } catch (e) {
      this._sensorErr = ERR.SENSOR_NA;
      fail(ERR.SENSOR_NA, e);
    }
  },
  _stopSensor() {
    if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; }
  },
  async _waitYaw(timeoutMs) {
    var t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      if (this._yaw !== null && Date.now() - this._yawAt < 2000) return this._yaw;
      this._checkAbort();
      await P.sleep(150);
    }
    return null;
  },

  // ---------- 运行引擎 ----------
  _standbyView() {
    var r = P.loadResults();
    var done = Object.keys(r.stations).length;
    this._view = {
      title: this._sel === 0 ? '全部十一站' : '单站 ' + this._sel + ' ' + STATIONS[this._sel - 1].name,
      big: '点头开始',
      lines: [
        '上次启动 ' + (this._prevLastTs ? this._prevLastTs.slice(5, 16).replace('T', ' ') : '无（首次）'),
        '第 ' + this._marker.launches + ' 次启动 · 已存 ' + done + '/11 站',
        '滑动选单站，点头只跑那一站'
      ],
      frac: null, glyph: 'standby'
    };
    this.setData({
      status: '待机：' + this._view.title + '，点头开始（12 秒后自动）',
      metric: '跨会话标记：第 ' + this._marker.launches + ' 次启动',
      evt: 'EVT: standby sel=' + this._sel + ' v' + VERSION
    });
  },
  async _startRun() {
    if (this._state === 'running') return;
    if (this._autoTimer) { clearTimeout(this._autoTimer); this._autoTimer = null; }
    this._state = 'running';
    this._abort = false;
    this._doneSet = {};
    this._startSensor();
    var list = this._sel === 0 ? STATIONS.map(function (_, i) { return i; }) : [this._sel - 1];
    log('run-start', '', 'sel=' + this._sel);
    for (var k = 0; k < list.length; k++) {
      var i = list[k];
      this._cur = i;
      this._skip = false;
      var st = STATIONS[i];
      // 站前过渡：点头/单击开始，下滑跳过，6 秒自动开始
      this._view = { title: '第' + (i + 1) + '站 ' + st.name, big: '点头开始', lines: ['下滑跳过本站', '6 秒后自动开始'], frac: 1, glyph: st.id };
      this.setData({ status: '第 ' + (i + 1) + '/11 站「' + st.name + '」点头开始', metric: '', evt: 'EVT: station ' + (i + 1) + ' ' + st.id + ' ready' });
      P.speak('第' + (i + 1) + '站，' + st.name);
      var ev = await this._waitFor(['nod', 'enter', 'down', 'back'], 6000);
      if (ev.type === 'back' || this._abort) break;
      var result;
      if (ev.type === 'down') {
        result = { skipped: true, line: '已跳过' };
      } else {
        this._strayNods = 0;
        var t0 = Date.now();
        try {
          result = await this[st.fn]();
          result.ms = Date.now() - t0;
        } catch (e) {
          if (e && e.abort) { this._abort = true; break; }
          if (e && e.skip) result = { skipped: true, line: '已跳过' };
          else {
            var code = (e && e.code) || ERR.UNKNOWN;
            fail(code, e);
            result = (e && e.partial) || {};
            result.code = code;
            result.line = result.line || errLine(code);
            result.ms = Date.now() - t0;
          }
        }
        result.strayNods = this._strayNods;
      }
      result.at = new Date().toISOString();
      var r = P.loadResults();
      r.version = VERSION; r.at = result.at;
      r.stations[st.id] = result;
      P.saveResults(r);
      this._doneSet[i] = true;
      log('station-' + st.id, result.code || '', String(result.line || '').slice(0, 160));
      flushLog();
      this._view = { title: '第' + (i + 1) + '站 ' + st.name, big: result.skipped ? '已跳过' : (result.code ? result.code : '完成'), lines: [result.line || ''], frac: 1, glyph: st.id };
      this.setData({ status: st.name + '：' + (result.line || ''), metric: '点头下一站（6 秒后自动）', evt: 'EVT: station ' + (i + 1) + ' done ' + (result.code || 'ok') });
      this._draw();
      if (k < list.length - 1) {
        var ev2 = await this._waitFor(['nod', 'enter', 'back'], 6000);
        if (ev2.type === 'back' || this._abort) break;
      }
    }
    this._cur = -1;
    this._stopSensor();
    if (this._abort) {
      this._state = 'standby'; this._abort = false;
      this._standbyView();
      this.setData({ status: '已中止，已完成站结果已落盘。点头重跑', evt: 'EVT: aborted' });
    } else {
      this._state = 'summary';
      log('run-done', '', 'sel=' + this._sel);
      flushLog();
      P.speak('探针跑完，结果单在屏幕上');
      this.setData({
        status: '十一站汇总（点头看结果单明细，下滑重跑）',
        metric: '截屏这一屏即可带回全部数',
        info: '点头看结果单明细 · 下滑重跑 · 双击回待机',
        evt: 'EVT: summary v' + VERSION
      });
    }
    this._draw();
  },
  _goResult() {
    try { wx.navigateTo({ url: '/pages/result/index' }); }
    catch (e) { fail(ERR.NAV, e); }
  },
  _prompt(status, metric, view) {
    if (view) this._view = view;
    this.setData({ status: status, metric: metric || '' });
    this._draw();
  },

  // ---------- 第 1 站 朝向零点与漂移 ----------
  async _stHeading() {
    if (this._sensorErr) throw codedError(this._sensorErr, 'sensor unavailable');
    var yaw = await this._waitYaw(5000);
    if (yaw === null) throw codedError(ERR.SENSOR_NODATA, 'no yaw in 5s');
    this._prompt('面朝一个固定目标站好，点头定零点', '当前朝向 ' + Math.round(yaw) + '° ' + P.cardinal(yaw),
      { title: '朝向零点', big: Math.round(yaw) + '°', lines: ['面朝固定目标', '点头定零点后静止 10 秒'], frac: null, glyph: 'heading' });
    P.speak('面朝一个固定目标，点头定零点');
    await this._waitFor(['nod', 'enter'], 15000);
    this._checkAbort();
    var samples = await this._sampleYaw(10000, '静止别动，采集中');
    var stats = P.circStats(samples);
    var head = P.circStats(samples.slice(0, 10));
    var tail = P.circStats(samples.slice(-10));
    var drift = (head && tail) ? P.angDiff(head.mean, tail.mean) : null;
    this._prompt('原地转一整圈回到刚才朝向，点头确认', '零点 ' + Math.round(stats.mean) + '° · 漂移 ' + P.r1(drift) + '°',
      { title: '回转复位', big: Math.round(stats.mean) + '°', lines: ['转一整圈回原朝向', '点头确认后采 2 秒'], frac: null, glyph: 'heading' });
    P.speak('原地转一整圈，回到刚才的朝向，点头');
    await this._waitFor(['nod', 'enter'], 30000);
    this._checkAbort();
    var back = P.circStats(await this._sampleYaw(2000, '复位采集中'));
    var retErr = back ? P.angDiff(back.mean, stats.mean) : null;
    return {
      zeroDeg: P.r1(stats.mean), sdDeg: P.r1(stats.sd), maxDevDeg: P.r1(stats.maxDev),
      driftDeg: drift === null ? null : P.r1(drift), returnErrDeg: retErr === null ? null : P.r1(retErr),
      samples: samples.length,
      line: '零点' + Math.round(stats.mean) + '° 标准差' + P.r1(stats.sd) + '° 漂移' + P.r1(drift) + '° 回转误差' + P.r1(retErr) + '°'
    };
  },
  async _sampleYaw(ms, label) {
    var out = [], t0 = Date.now();
    while (Date.now() - t0 < ms) {
      this._checkAbort();
      if (this._yaw !== null) out.push(this._yaw);
      var left = Math.ceil((ms - (Date.now() - t0)) / 1000);
      this._view = { title: '朝向采样', big: this._yaw === null ? '--°' : Math.round(this._yaw) + '°', lines: [label, '剩 ' + left + ' 秒 · 已采 ' + out.length], frac: 1 - (Date.now() - t0) / ms, glyph: 'heading' };
      this.setData({ metric: '朝向 ' + (this._yaw === null ? '--' : Math.round(this._yaw)) + '° · 剩 ' + left + ' 秒' });
      this._draw();
      await P.sleep(200);
    }
    return out;
  },

  // ---------- 第 2 站 点头误触与漏检 ----------
  async _stNod() {
    await P.sleep(1000); // 让站前点头的余波过去，不算误触
    this._prompt('不要点头：左右看、轻摇头、说话都行', '15 秒内数误触',
      { title: '点头误触', big: '别点头', lines: ['左右看 · 轻摇头 · 说话', '15 秒计数中'], frac: 1, glyph: 'nod' });
    P.speak('不要点头，左右看看');
    var base = this._nodCount;
    var t0 = Date.now();
    while (Date.now() - t0 < 15000) {
      this._checkAbort();
      var left = Math.ceil((15000 - (Date.now() - t0)) / 1000);
      this._view.frac = 1 - (Date.now() - t0) / 15000;
      this._view.big = '误触 ' + (this._nodCount - base);
      this.setData({ metric: '误触 ' + (this._nodCount - base) + ' 次 · 剩 ' + left + ' 秒' });
      this._draw();
      await P.sleep(250);
    }
    var falseNods = this._nodCount - base;
    var detected = 0, latencies = [];
    for (var i = 0; i < 5; i++) {
      this._prompt('现在点头（第 ' + (i + 1) + '/5 次）', '4 秒窗口',
        { title: '点头漏检', big: '点头 ' + (i + 1) + '/5', lines: ['听到提示就点一次头', '已认到 ' + detected + ' 次'], frac: 1, glyph: 'nod' });
      P.speak('点头');
      var pt = Date.now();
      var ev = await this._waitFor(['nod'], 4000);
      this._checkAbort();
      if (ev.type === 'nod') { detected++; latencies.push(ev.at - pt); }
      await P.sleep(1500);
    }
    this._strayNods = 0; // 本站点头是数据，不算 stray
    var avgLat = latencies.length ? Math.round(latencies.reduce(function (a, b) { return a + b; }, 0) / latencies.length) : null;
    return {
      falseNods: falseNods, detected: detected, missed: 5 - detected, avgLatencyMs: avgLat,
      line: '误触' + falseNods + '次/15秒 认到' + detected + '/5 漏检' + (5 - detected) + (avgLat ? ' 均延迟' + avgLat + 'ms' : '')
    };
  },

  // ---------- 第 3 站 头部稳定事件 ----------
  async _stStable() {
    if (this._sensorErr) throw codedError(this._sensorErr, 'sensor unavailable');
    var yaw = await this._waitYaw(5000);
    if (yaw === null) throw codedError(ERR.SENSOR_NODATA, 'no yaw in 5s');
    var mark = this._stabEvents.length;
    this._prompt('持续左右转头不要停', '10 秒：数稳定事件误报',
      { title: '头部稳定', big: '转头别停', lines: ['持续左右转头', '稳定事件应为 0'], frac: 1, glyph: 'stable' });
    P.speak('持续左右转头，不要停');
    var t0 = Date.now();
    while (Date.now() - t0 < 10000) {
      this._checkAbort();
      this._view.frac = 1 - (Date.now() - t0) / 10000;
      this._view.big = '事件 ' + (this._stabEvents.length - mark);
      this.setData({ metric: '稳定事件 ' + (this._stabEvents.length - mark) + ' 个 · 当前 ' + (this._stable === null ? '未知' : this._stable ? '稳定' : '不稳定') });
      this._draw();
      await P.sleep(250);
    }
    var moveEvents = this._stabEvents.slice(mark);
    var falseStable = moveEvents.filter(function (e) { return e.stable; }).length;
    var latencies = [], rounds = [];
    for (var i = 0; i < 3; i++) {
      this._prompt('转到一个新方向后停住（第 ' + (i + 1) + '/3 次）', '停住后等稳定事件',
        { title: '头部稳定', big: '转后停住 ' + (i + 1) + '/3', lines: ['转到新方向', '停住别动'], frac: null, glyph: 'stable' });
      P.speak('转到新方向，停住');
      var lat = await this._stableRound();
      rounds.push(lat);
      if (lat !== null) latencies.push(lat);
      await P.sleep(1000);
    }
    var avg = latencies.length ? Math.round(latencies.reduce(function (a, b) { return a + b; }, 0) / latencies.length) : null;
    return {
      moveFalseStable: falseStable, moveEvents: moveEvents.length,
      holdLatenciesMs: rounds, holdOk: latencies.length,
      line: '动中误报稳定' + falseStable + '次 停稳认到' + latencies.length + '/3' + (avg ? ' 均延迟' + avg + 'ms' : '')
    };
  },
  // 一轮：先等真实转动（角速度>20°/s），再等停下（<5°/s 持续 0.5s），
  // 最后等 stable=true 事件，返回停下→事件的延迟 ms；超时返回 null。
  async _stableRound() {
    var prevYaw = this._yaw, prevAt = Date.now(), moved = false, stillSince = 0, motionEnd = 0;
    var t0 = Date.now(), mark = this._stabEvents.length;
    while (Date.now() - t0 < 18000) {
      this._checkAbort();
      await P.sleep(120);
      var now = Date.now();
      if (this._yaw === null || prevYaw === null) { prevYaw = this._yaw; prevAt = now; continue; }
      var vel = P.angDiff(this._yaw, prevYaw) / Math.max(1, now - prevAt) * 1000;
      prevYaw = this._yaw; prevAt = now;
      if (!motionEnd) {
        if (vel > 20) { moved = true; stillSince = 0; }
        else if (moved && vel < 5) {
          if (!stillSince) stillSince = now;
          else if (now - stillSince >= 500) motionEnd = stillSince;
        } else stillSince = 0;
        this.setData({ metric: moved ? '已转动，等停稳…' : '等你转头…' });
      } else {
        var evs = this._stabEvents.slice(mark);
        for (var i = 0; i < evs.length; i++) {
          if (evs[i].stable && evs[i].at >= motionEnd - 300) return Math.max(0, evs[i].at - motionEnd);
        }
        if (now - motionEnd > 6000) return null;
        this.setData({ metric: '已停住 ' + Math.round((now - motionEnd) / 100) / 10 + ' 秒，等稳定事件' });
      }
      this._draw();
    }
    return null;
  },

  // ---------- 第 4 站 相机三模式成像与判定耗时 ----------
  async _stCamera() {
    var modes = ['telephoto', 'wide', 'default'];
    var per = {}, teleUrl = null;
    for (var i = 0; i < modes.length; i++) {
      var mode = modes[i];
      this._prompt('拍照 ' + mode + '（看向任意场景别动）', '第 ' + (i + 1) + '/3 种模式',
        { title: '相机判定', big: mode, lines: ['打开相机并拍照', '看向任意场景'], frac: null, glyph: 'camera' });
      try {
        var shot = await this._takePhoto(mode);
        per[mode] = { openMs: shot.openMs, photoMs: shot.photoMs, encodeMs: shot.encodeMs, kb: Math.round(shot.bytes / 1024), w: shot.w, h: shot.h };
        if (mode === 'telephoto') teleUrl = shot.url;
        this.setData({ metric: mode + ' ' + shot.w + 'x' + shot.h + ' ' + per[mode].kb + 'KB 拍' + shot.photoMs + 'ms' });
      } catch (e) {
        per[mode] = { code: (e && e.code) || ERR.PHOTO };
        this.setData({ metric: mode + ' 失败 ' + per[mode].code });
      }
      this._checkAbort();
      await P.sleep(600);
    }
    var judge = null;
    if (teleUrl) {
      this._prompt('大模型判定这张照片中', '数物 + 读字',
        { title: '相机判定', big: '判定中', lines: ['照片已编码', '等大模型返回'], frac: null, glyph: 'camera' });
      var t0 = Date.now();
      try {
        var raw = await this._llmImage(teleUrl);
        var obj = null;
        try { obj = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch (e) {}
        judge = {
          ms: Date.now() - t0,
          objects: obj && obj.objects ? obj.objects.length : null,
          text: obj && obj.text ? String(obj.text).slice(0, 40) : '',
          confidence: obj && typeof obj.confidence === 'number' ? obj.confidence : null
        };
        if (!obj) judge.code = ERR.LLM_OUTPUT;
      } catch (e) {
        judge = { ms: Date.now() - t0, code: (e && e.code) || ERR.LLM_REQ };
      }
    }
    var okModes = modes.filter(function (m) { return !per[m].code; }).length;
    var line = '三模式成' + okModes + '/3' +
      (per.telephoto.kb ? ' 长焦' + per.telephoto.w + 'x' + per.telephoto.h + '/' + per.telephoto.kb + 'KB/拍' + per.telephoto.photoMs + 'ms' : ' 长焦' + (per.telephoto.code || '')) +
      (judge ? (judge.code ? ' 判定' + judge.code : ' 判定' + judge.ms + 'ms 认物' + judge.objects) : ' 无判定');
    var out = { modes: per, judge: judge, line: line };
    if (okModes === 0) { var e2 = codedError(per.telephoto.code || ERR.CAM_OPEN, 'all photo modes failed'); e2.partial = out; throw e2; }
    return out;
  },
  async _takePhoto(mode) {
    var nav = (typeof navigator !== 'undefined') ? navigator : null;
    if (!nav || !nav.mediaDevices || !nav.mediaDevices.getUserMedia) throw codedError(ERR.CAM_OPEN, 'getUserMedia unavailable');
    if (typeof ImageCapture === 'undefined') throw codedError(ERR.CAPTURE_NA, 'ImageCapture unavailable');
    var stream = null, t0 = Date.now();
    try {
      try { stream = await P.withTimeout(nav.mediaDevices.getUserMedia({ video: true }), 9000, ERR.CAM_OPEN); }
      catch (e) { throw codedError((e && e.code) || P.camError(e), String((e && e.message) || e)); }
      var openMs = Date.now() - t0;
      var track = stream.getVideoTracks()[0];
      var cap = new ImageCapture(track);
      var t1 = Date.now(), blob = null;
      try { blob = await P.withTimeout(cap.takePhoto({ mode: mode }), 15000, ERR.PHOTO); }
      catch (e) {
        var msg = String((e && e.message) || e);
        throw codedError(/mode/i.test(msg) ? ERR.PHOTO_MODE : ((e && e.code) || ERR.PHOTO), msg);
      }
      if (!blob) throw codedError(ERR.PHOTO, 'empty blob');
      var photoMs = Date.now() - t1;
      var w = 0, h = 0;
      try {
        if (typeof createImageBitmap !== 'undefined') {
          var bmp = await createImageBitmap(blob);
          w = bmp.width; h = bmp.height;
        }
      } catch (e) {}
      var t2 = Date.now();
      var url = await P.blobToDataUrl(blob);
      return { url: url, bytes: blob.size, w: w, h: h, openMs: openMs, photoMs: photoMs, encodeMs: Date.now() - t2 };
    } finally {
      try { if (stream) stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) {} }); } catch (e) {}
    }
  },
  async _llmImage(dataUrl) {
    if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0) throw codedError(ERR.IMG_INPUT, 'malformed data url');
    if (typeof LanguageModel === 'undefined' || !LanguageModel.availability) throw codedError(ERR.LLM_NA, 'LanguageModel unavailable');
    var avail = await LanguageModel.availability();
    if (avail !== 'available') throw codedError(ERR.LLM_NA, 'availability=' + avail);
    var session = null;
    try {
      session = await LanguageModel.create({ initialPrompts: [{ role: 'system', content: '你是眼镜照片判定器。只输出一个 JSON 对象，不要解释。字段：objects（认出的物，字符串数组，最多6个），text（画面里读到的文字，没有则空字符串），confidence（0到1把握度）。' }] });
      var out = await P.withTimeout(
        session.prompt([{ type: 'text', text: '判定这张照片。' }, { type: 'image_url', image_url: { url: dataUrl } }]),
        45000, ERR.LLM_TIMEOUT);
      var text = String(out || '');
      if (!text.trim()) throw codedError(ERR.LLM_OUTPUT, 'empty output');
      return text;
    } catch (e) {
      if (e && e.code) throw e;
      throw codedError(ERR.LLM_REQ, String((e && e.message) || e));
    } finally {
      try { if (session && session.destroy) session.destroy(); } catch (e) {}
    }
  },

  // ---------- 第 5 站 GPS 锚点精度（坐标永不落盘/回传，只记精度与散布）----------
  async _stGps() {
    var fixes = [], pts = [];
    for (var i = 0; i < 5; i++) {
      this._prompt('定位第 ' + (i + 1) + '/5 次，站着别走动', '锚点散布测量中',
        { title: 'GPS锚点', big: '定位 ' + (i + 1) + '/5', lines: ['站着别走动', '五次定位看散布'], frac: null, glyph: 'gps', rings: fixes.map(function (f) { return f.acc; }) });
      var t0 = Date.now();
      try {
        var pos = await this._geoOnce(12000);
        var acc = pos.coords && typeof pos.coords.accuracy === 'number' ? Math.round(pos.coords.accuracy) : null;
        fixes.push({ acc: acc, ms: Date.now() - t0 });
        pts.push({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        this.setData({ metric: '第' + (i + 1) + '次 精度±' + acc + 'm 用时' + fixes[i].ms + 'ms' });
      } catch (e) {
        var code = (e && e.code) || ERR.GEO_FAIL;
        fixes.push({ code: code, ms: Date.now() - t0 });
        this.setData({ metric: '第' + (i + 1) + '次 失败 ' + code });
        if (i === 0) {
          var e2 = codedError(code, 'first fix failed');
          e2.partial = { fixes: fixes, line: '定位失败 ' + code };
          throw e2;
        }
      }
      this._checkAbort();
      if (i < 4) await P.sleep(2000);
    }
    var spread = 0, a, b;
    for (a = 0; a < pts.length; a++) for (b = a + 1; b < pts.length; b++) {
      spread = Math.max(spread, P.haversineM(pts[a], pts[b]));
    }
    var drift = pts.length > 1 ? P.haversineM(pts[0], pts[pts.length - 1]) : 0;
    var accs = fixes.filter(function (f) { return f.acc !== null && f.acc !== undefined; }).map(function (f) { return f.acc; });
    var best = accs.length ? Math.min.apply(null, accs) : null;
    return {
      fixes: fixes, spreadM: P.r1(spread), anchorDriftM: P.r1(drift), bestAccM: best,
      line: '成' + pts.length + '/5 最佳精度±' + best + 'm 散布' + P.r1(spread) + 'm 锚漂' + P.r1(drift) + 'm'
    };
  },
  _geoOnce(timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (typeof navigator === 'undefined' || !navigator.geolocation || !navigator.geolocation.getCurrentPosition) {
        reject(codedError(ERR.GEO_FAIL, 'geolocation unavailable'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) { resolve(pos); },
        function (err) {
          reject(codedError(err && err.code === 1 ? ERR.GEO_DENIED : ERR.GEO_FAIL,
            'geo error ' + ((err && err.code) || '?')));
        },
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 }
      );
    });
  },

  // ---------- 第 6 站 TTS 可听性（点头=听清，下滑=没听清）----------
  async _stTts() {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
      throw codedError(ERR.RUNTIME_NA, 'speechSynthesis unavailable');
    }
    var phrases = [
      { label: '数字', text: '三，七，二，九，五' },
      { label: '中文句', text: '出口在你的左前方，沿着墙走十米' },
      { label: '英文句', text: 'The exit is on your left, ten meters ahead.' }
    ];
    var out = [];
    for (var i = 0; i < phrases.length; i++) {
      var ph = phrases[i];
      this._prompt('听播报「' + ph.label + '」：听清点头，没听清下滑', '第 ' + (i + 1) + '/3 句',
        { title: 'TTS可听', big: ph.label, lines: ['听清 → 点头', '没听清 → 下滑'], frac: 1, glyph: 'tts' });
      var rec = { label: ph.label, heard: null, endMs: null, speakMs: null };
      var t0 = Date.now();
      try {
        var utt = new SpeechSynthesisUtterance(ph.text);
        utt.onend = function () { rec.endMs = Date.now() - t0; };
        utt.onerror = function () { rec.endMs = -1; };
        speechSynthesis.speak(utt, 'immediate');
        rec.speakMs = Date.now() - t0;
      } catch (e) {
        rec.code = ERR.TTS_FAIL;
        fail(ERR.TTS_FAIL, e);
      }
      var ev = await this._waitFor(['nod', 'enter', 'down'], 7000);
      this._checkAbort();
      rec.heard = ev.type === 'nod' || ev.type === 'enter' ? true : ev.type === 'down' ? false : null;
      rec.answerMs = Date.now() - t0;
      out.push(rec);
      this.setData({ metric: ph.label + '：' + (rec.heard === true ? '听清' : rec.heard === false ? '没听清' : '未确认') + (rec.endMs ? ' 播完事件' + rec.endMs + 'ms' : ' 无播完事件') });
      await P.sleep(800);
    }
    var heardN = out.filter(function (r) { return r.heard === true; }).length;
    var endN = out.filter(function (r) { return r.endMs && r.endMs > 0; }).length;
    return {
      phrases: out, heard: heardN,
      line: '听清' + heardN + '/3 播完事件' + endN + '/3' + (out[1].endMs > 0 ? ' 中文句播' + out[1].endMs + 'ms' : '')
    };
  },

  // ---------- 第 7 站 ASR 识别（跟读三句中文一句英文）----------
  async _stAsr() {
    if (typeof SpeechRecognition === 'undefined') throw codedError(ERR.ASR_NA, 'SpeechRecognition undefined');
    var phrases = [
      { label: '中文1', text: '打开出口雷达', lang: 'zh-CN' },
      { label: '中文2', text: '三号门在左前方', lang: 'zh-CN' },
      { label: '中文3', text: '请慢一点，我没听清', lang: 'zh-CN' },
      { label: '英文1', text: 'open the exit radar', lang: 'en-US' }
    ];
    var out = [];
    for (var i = 0; i < phrases.length; i++) {
      var ph = phrases[i];
      this._prompt('跟读：「' + ph.text + '」', '第 ' + (i + 1) + '/4 句，说完等识别',
        { title: 'ASR识别', big: ph.label, lines: ['跟读：' + ph.text, '说完等识别结果'], frac: null, glyph: 'asr' });
      P.speak('跟读，' + ph.text);
      await P.sleep(1600);
      var rec = await this._asrOnce(ph);
      out.push(rec);
      this.setData({ metric: ph.label + '：' + (rec.code ? rec.code + ' ' + (rec.rawError || '') : '「' + rec.transcript + '」吻合' + rec.match + '% ' + rec.ms + 'ms') });
      this._checkAbort();
      await P.sleep(800);
    }
    var ok = out.filter(function (r) { return !r.code; });
    var avgMatch = ok.length ? Math.round(ok.reduce(function (a, r) { return a + r.match; }, 0) / ok.length) : null;
    var avgMs = ok.length ? Math.round(ok.reduce(function (a, r) { return a + r.ms; }, 0) / ok.length) : null;
    var line = '认出' + ok.length + '/4' + (avgMatch !== null ? ' 均吻合' + avgMatch + '% 均' + avgMs + 'ms' : ' ' + (out[0].code || ''));
    var res = { phrases: out, line: line };
    if (!ok.length) { var e = codedError(out[0].code || ERR.ASR_ERROR, 'all ASR failed'); e.partial = res; throw e; }
    return res;
  },
  _asrOnce(ph) {
    var self = this;
    return new Promise(function (resolve) {
      var t0 = Date.now(), done = false, firstInterimMs = null;
      function finish(rec) { if (!done) { done = true; resolve(rec); } }
      var rec;
      try {
        rec = new SpeechRecognition();
        rec.lang = ph.lang;
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
      } catch (e) {
        finish({ label: ph.label, code: ERR.ASR_START, rawError: String((e && e.message) || e).slice(0, 60), ms: Date.now() - t0 });
        return;
      }
      var timer = setTimeout(function () {
        try { if (rec.stop) rec.stop(); } catch (e) {}
        finish({ label: ph.label, code: ERR.ASR_NOSPEECH, rawError: 'timeout12s', ms: Date.now() - t0, firstInterimMs: firstInterimMs });
      }, 12000);
      rec.onresult = function (event) {
        try {
          var r = event.results[event.resultIndex || 0];
          var text = (r && r[0] && r[0].transcript) || '';
          if (r && !r.isFinal) { if (firstInterimMs === null) firstInterimMs = Date.now() - t0; return; }
          clearTimeout(timer);
          finish({
            label: ph.label, transcript: String(text).slice(0, 60),
            match: self._matchPct(ph.text, text), ms: Date.now() - t0, firstInterimMs: firstInterimMs
          });
        } catch (e) {
          clearTimeout(timer);
          finish({ label: ph.label, code: ERR.ASR_ERROR, rawError: String((e && e.message) || e).slice(0, 60), ms: Date.now() - t0 });
        }
      };
      rec.onerror = function (event) {
        clearTimeout(timer);
        var raw = String((event && event.error) || '');
        var code = raw === 'not-allowed' ? ERR.ASR_DENIED : raw === 'no-speech' ? ERR.ASR_NOSPEECH : ERR.ASR_ERROR;
        fail(code, 'asr error ' + raw);
        finish({ label: ph.label, code: code, rawError: raw.slice(0, 60), ms: Date.now() - t0, firstInterimMs: firstInterimMs });
      };
      rec.onend = function () {
        clearTimeout(timer);
        finish({ label: ph.label, code: ERR.ASR_NOSPEECH, rawError: 'ended-no-result', ms: Date.now() - t0, firstInterimMs: firstInterimMs });
      };
      try { rec.start(); }
      catch (e) {
        clearTimeout(timer);
        finish({ label: ph.label, code: ERR.ASR_START, rawError: String((e && e.message) || e).slice(0, 60), ms: Date.now() - t0 });
      }
    });
  },
  _matchPct(want, got) {
    var norm = function (s) { return String(s || '').toLowerCase().replace(/[\s，。,.!?！？、]/g, ''); };
    var a = norm(want), b = norm(got);
    if (!a.length) return 0;
    var hit = 0, used = {};
    for (var i = 0; i < a.length; i++) {
      var idx = b.indexOf(a[i], used[a[i]] || 0);
      if (idx >= 0) { hit++; used[a[i]] = idx + 1; }
    }
    return Math.round(hit / a.length * 100);
  },

  // ---------- 第 8 站 LLM 文本耗时（冷/热两轮，流式首字）----------
  async _stLlm() {
    if (typeof LanguageModel === 'undefined' || !LanguageModel.availability) {
      throw codedError(ERR.LLM_NA, 'LanguageModel unavailable');
    }
    this._prompt('大模型可用性与建会话计时', '冷启动一轮',
      { title: 'LLM耗时', big: '冷启动', lines: ['查可用性', '建会话'], frac: null, glyph: 'llm' });
    var t0 = Date.now();
    var avail = await LanguageModel.availability();
    var availMs = Date.now() - t0;
    if (avail !== 'available') throw codedError(ERR.LLM_NA, 'availability=' + avail);
    t0 = Date.now();
    var session = null;
    try {
      session = await LanguageModel.create({ initialPrompts: [{ role: 'system', content: '你是简洁的助手，回答不超过三句话。' }] });
    } catch (e) { throw codedError(ERR.LLM_REQ, String((e && e.message) || e)); }
    var createMs = Date.now() - t0;
    var rounds = [];
    try {
      for (var i = 0; i < 2; i++) {
        this._prompt('大模型生成第 ' + (i + 1) + '/2 轮（' + (i === 0 ? '冷' : '热') + '）', '等首字与全文',
          { title: 'LLM耗时', big: i === 0 ? '冷轮' : '热轮', lines: ['流式生成中', '首字计时'], frac: null, glyph: 'llm' });
        rounds.push(await this._llmStreamOnce(session, '用三句话介绍智能眼镜为什么要解放双手。'));
        this.setData({ metric: (i === 0 ? '冷' : '热') + '轮 首字' + rounds[i].firstMs + 'ms 全文' + rounds[i].totalMs + 'ms ' + rounds[i].chars + '字' });
        this._checkAbort();
      }
    } finally {
      try { if (session && session.destroy) session.destroy(); } catch (e) {}
    }
    return {
      availMs: availMs, createMs: createMs, rounds: rounds,
      line: '建会话' + createMs + 'ms 冷首字' + rounds[0].firstMs + '/全文' + rounds[0].totalMs + 'ms 热首字' + rounds[1].firstMs + '/全文' + rounds[1].totalMs + 'ms'
    };
  },
  async _llmStreamOnce(session, prompt) {
    var t0 = Date.now(), firstMs = null, text = '';
    try {
      var stream = session.promptStreaming([{ role: 'user', content: prompt }]);
      while (true) {
        if (Date.now() - t0 > 45000) {
          try { stream.cancel(); } catch (e) {}
          throw codedError(ERR.LLM_TIMEOUT, 'stream 45s');
        }
        var r = await stream.read();
        if (r.done) break;
        if (r.value !== undefined && r.value !== null && String(r.value).length) {
          if (firstMs === null) firstMs = Date.now() - t0;
          text += r.value;
          this.setData({ metric: '生成中 ' + text.length + ' 字 · 首字 ' + firstMs + 'ms' });
        }
      }
    } catch (e) {
      if (e && e.code) throw e;
      throw codedError(ERR.LLM_REQ, String((e && e.message) || e));
    }
    if (!text.trim()) throw codedError(ERR.LLM_OUTPUT, 'empty stream');
    return { firstMs: firstMs, totalMs: Date.now() - t0, chars: text.length };
  },

  // ---------- 第 9 站 麦克风四模式与全向声场 ----------
  async _stMic() {
    var modes = ['wearer', 'far-field', 'near-field', 'omnidirectional'];
    var per = {}, omniOk = false;
    for (var i = 0; i < modes.length; i++) {
      var mode = modes[i];
      this._prompt('麦克风模式 ' + mode + '：持续说话数数', '第 ' + (i + 1) + '/4 种，采 3 秒',
        { title: '麦克风声场', big: mode, lines: ['持续说话数数', '采 3 秒电平'], frac: null, glyph: 'mic' });
      per[mode] = await this._micModeOnce(mode);
      if (mode === 'omnidirectional' && !per[mode].code) omniOk = true;
      this.setData({ metric: mode + '：' + (per[mode].code ? per[mode].code : '实际' + per[mode].actual + (per[mode].fellBack ? ' 回退' : '') + ' RMS' + per[mode].rms) });
      this._checkAbort();
      await P.sleep(500);
    }
    var polar = null;
    if (omniOk) {
      this._prompt('全向声场：持续说话，缓慢转头一整圈', '12 秒，按朝向分八桶',
        { title: '全向声场', big: '转头一圈', lines: ['持续说话', '缓慢转头 360°'], frac: 1, glyph: 'polar', buckets: [0, 0, 0, 0, 0, 0, 0, 0] });
      P.speak('持续说话，缓慢转头一整圈');
      polar = await this._micPolar();
    }
    var okN = modes.filter(function (m) { return !per[m].code; }).length;
    var line = '模式成' + okN + '/4' +
      (per.omnidirectional.code ? ' 全向' + per.omnidirectional.code : ' 全向RMS' + per.omnidirectional.rms) +
      (polar ? ' 声场峰桶' + polar.peakBucket + ' 峰谷比' + polar.ratio : '');
    var out = { modes: per, polar: polar, line: line };
    if (okN === 0) { var e = codedError(per.wearer.code || ERR.MIC_STREAM, 'all mic modes failed'); e.partial = out; throw e; }
    return out;
  },
  async _openMic(mode) {
    var nav = (typeof navigator !== 'undefined') ? navigator : null;
    if (!nav || !nav.mediaDevices || !nav.mediaDevices.getUserMedia) throw codedError(ERR.MIC_STREAM, 'getUserMedia unavailable');
    var fellBack = false, stream = null;
    try {
      stream = await P.withTimeout(nav.mediaDevices.getUserMedia(
        { audio: { captureSource: 'microphone', microphoneMode: { exact: mode } } }), 6000, ERR.MIC_STREAM);
    } catch (e) {
      if (e && e.name === 'OverconstrainedError') {
        fellBack = true;
        fail(ERR.MIC_FALLBACK, mode + ' exact unsupported');
        stream = await P.withTimeout(nav.mediaDevices.getUserMedia(
          { audio: { captureSource: 'microphone', microphoneMode: { ideal: mode } } }), 6000, ERR.MIC_STREAM);
      } else {
        var n = (e && e.name) || '';
        throw codedError((e && e.code) || (n === 'NotAllowedError' ? ERR.ASR_DENIED : ERR.MIC_STREAM),
          String((e && e.message) || e));
      }
    }
    var actual = '-';
    try {
      var tr = stream.getAudioTracks()[0];
      var st = tr && tr.getSettings ? tr.getSettings() : null;
      if (st && st.microphoneMode) actual = st.microphoneMode;
    } catch (e) {}
    return { stream: stream, actual: actual, fellBack: fellBack };
  },
  _closeStream(stream) {
    try { if (stream) stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) {} }); } catch (e) {}
  },
  async _micModeOnce(mode) {
    var opened = null, actx = null;
    try {
      opened = await this._openMic(mode);
      var rms = null, peak = null;
      if (typeof AudioContext !== 'undefined') {
        actx = new AudioContext();
        if (actx.resume) await actx.resume();
        var src = actx.createMediaStreamSource(opened.stream);
        var an = actx.createAnalyser();
        an.fftSize = 2048;
        src.connect(an);
        var buf = new Float32Array(an.fftSize);
        var sum = 0, cnt = 0, pk = 0, t0 = Date.now();
        while (Date.now() - t0 < 3000) {
          this._checkAbort();
          an.getFloatTimeDomainData(buf);
          var s = 0;
          for (var i = 0; i < buf.length; i++) { s += buf[i] * buf[i]; if (Math.abs(buf[i]) > pk) pk = Math.abs(buf[i]); }
          sum += Math.sqrt(s / buf.length); cnt++;
          this._view.frac = 1 - (Date.now() - t0) / 3000;
          this._view.level = Math.min(1, Math.sqrt(s / buf.length) * 4);
          this._draw();
          await P.sleep(100);
        }
        rms = cnt ? Math.round(sum / cnt * 1000) / 1000 : 0;
        peak = Math.round(pk * 1000) / 1000;
      }
      return { actual: opened.actual, fellBack: opened.fellBack, rms: rms, peak: peak };
    } catch (e) {
      if (e && (e.abort || e.skip)) throw e;
      return { code: (e && e.code) || ERR.MIC_STREAM };
    } finally {
      this._closeStream(opened && opened.stream);
      try { if (actx && actx.close) await actx.close(); } catch (e) {}
    }
  },
  async _micPolar() {
    var opened = null, actx = null;
    try {
      opened = await this._openMic('omnidirectional');
      if (typeof AudioContext === 'undefined') return { code: ERR.RUNTIME_NA };
      actx = new AudioContext();
      if (actx.resume) await actx.resume();
      var src = actx.createMediaStreamSource(opened.stream);
      var an = actx.createAnalyser();
      an.fftSize = 2048;
      src.connect(an);
      var buf = new Float32Array(an.fftSize);
      var buckets = [0, 0, 0, 0, 0, 0, 0, 0], counts = [0, 0, 0, 0, 0, 0, 0, 0];
      var startYaw = this._yaw, t0 = Date.now();
      while (Date.now() - t0 < 12000) {
        this._checkAbort();
        an.getFloatTimeDomainData(buf);
        var s = 0;
        for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        var lvl = Math.sqrt(s / buf.length);
        var rel = (this._yaw !== null && startYaw !== null)
          ? ((this._yaw - startYaw) % 360 + 360) % 360
          : (Date.now() - t0) / 12000 * 360;
        var b = Math.floor(rel / 45) % 8;
        buckets[b] += lvl; counts[b]++;
        this._view.frac = 1 - (Date.now() - t0) / 12000;
        this._view.buckets = buckets.map(function (v, j) { return counts[j] ? v / counts[j] : 0; });
        this._view.relYaw = rel;
        this.setData({ metric: '已转 ' + Math.round(rel) + '° · 电平 ' + (Math.round(lvl * 1000) / 1000) });
        this._draw();
        await P.sleep(120);
      }
      var avg = buckets.map(function (v, j) { return counts[j] ? Math.round(v / counts[j] * 1000) / 1000 : 0; });
      var peakB = 0;
      for (var k = 1; k < 8; k++) if (avg[k] > avg[peakB]) peakB = k;
      var nz = avg.filter(function (v) { return v > 0; });
      var ratio = nz.length > 1 ? P.r1(Math.max.apply(null, nz) / Math.min.apply(null, nz)) : null;
      return { buckets: avg, peakBucket: peakB, ratio: ratio, byHeading: startYaw !== null };
    } catch (e) {
      if (e && (e.abort || e.skip)) throw e;
      return { code: (e && e.code) || ERR.MIC_STREAM };
    } finally {
      this._closeStream(opened && opened.stream);
      try { if (actx && actx.close) await actx.close(); } catch (e) {}
    }
  },

  // ---------- 第 10 站 存档跨会话与配额（轻量版，爬坡全量在 storage-probe）----------
  async _stStorage() {
    this._prompt('存档往返与配额读取中', '100KB 块 + OPFS 配额',
      { title: '存档配额', big: '往返中', lines: ['localStorage 100KB', 'wx 存储 100KB', 'OPFS 配额'], frac: null, glyph: 'storage' });
    var out = { launches: this._marker.launches, prevLastTs: this._prevLastTs || null };
    var payload = '';
    for (var i = 0; i < 1024; i++) payload += '0123456789abcdef'.repeat(6) + 'xy'; // 约 100KB
    var t0 = Date.now();
    try {
      if (typeof localStorage === 'undefined') throw codedError(ERR.PERSIST_NA, 'localStorage undefined');
      localStorage.setItem('simgap.block', payload);
      var back = localStorage.getItem('simgap.block');
      out.lsOk = back === payload;
      out.lsMs = Date.now() - t0;
      localStorage.removeItem('simgap.block');
      if (!out.lsOk) throw codedError(ERR.LOAD, 'ls roundtrip mismatch');
    } catch (e) {
      out.lsCode = (e && e.code) || (/quota/i.test(String((e && e.message) || e)) ? ERR.QUOTA : ERR.SAVE);
      fail(out.lsCode, e);
    }
    t0 = Date.now();
    try {
      wx.setStorageSync('simgap.block', { v: 1, data: payload });
      var wb = wx.getStorageSync('simgap.block');
      out.wxOk = !!(wb && wb.data === payload);
      out.wxMs = Date.now() - t0;
      wx.removeStorageSync('simgap.block');
      if (!out.wxOk) throw codedError(ERR.LOAD, 'wx roundtrip mismatch');
    } catch (e) {
      out.wxCode = (e && e.code) || (/quota/i.test(String((e && e.message) || e)) ? ERR.QUOTA : ERR.SAVE);
      fail(out.wxCode, e);
    }
    try {
      if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.estimate) {
        throw codedError(ERR.PERSIST_NA, 'navigator.storage unavailable');
      }
      var est = await navigator.storage.estimate();
      out.opfsQuotaMB = est && est.quota ? P.r1(est.quota / 1048576) : null;
      out.opfsUsageKB = est && est.usage ? Math.round(est.usage / 1024) : 0;
      if (navigator.storage.persisted) out.persisted = await navigator.storage.persisted();
    } catch (e) {
      out.opfsCode = (e && e.code) || ERR.PERSIST_NA;
      fail(out.opfsCode, e);
    }
    out.line = '第' + out.launches + '次启动 LS' + (out.lsOk ? '往返' + out.lsMs + 'ms' : out.lsCode) +
      ' wx' + (out.wxOk ? '往返' + out.wxMs + 'ms' : out.wxCode) +
      ' OPFS配额' + (out.opfsQuotaMB !== null && out.opfsQuotaMB !== undefined ? out.opfsQuotaMB + 'MB' : out.opfsCode || '未知');
    return out;
  },

  // ---------- 第 11 站 镜腿按键 code 与间隔（原始事件就是数据）----------
  async _stKeys() {
    var steps = [
      { id: 'tap', label: '单击镜腿', want: 'Enter' },
      { id: 'swipeDown', label: '下滑镜腿', want: 'ArrowDown' },
      { id: 'swipeUp', label: '上滑镜腿', want: 'ArrowUp' },
      { id: 'doubleTap', label: '双击镜腿', want: 'Backspace' },
      { id: 'longPress', label: '长按单击约3秒再松开', want: 'Enter' }
    ];
    var out = {};
    this._rawKeys = true;
    try {
      for (var i = 0; i < steps.length; i++) {
        var step = steps[i];
        this._prompt(step.label + '（点头跳过这一项）', '第 ' + (i + 1) + '/5 项，6 秒窗口',
          { title: '镜腿按键', big: step.label, lines: ['原始 code/key 记录中', '点头跳过'], frac: 1, glyph: 'keys', ticks: [] });
        P.speak(step.label);
        var events = [], t0 = Date.now(), nodSkip = false;
        while (Date.now() - t0 < 6000) {
          var ev = await this._waitFor(['anykey', 'nod'], 6000 - (Date.now() - t0));
          if (ev.type === 'timeout') break;
          if (ev.type === 'nod') { nodSkip = true; break; }
          events.push({ code: ev.code, key: ev.key, phase: ev.phase, atMs: ev.at - t0 });
          this._view.ticks = events;
          this._view.frac = 1 - (Date.now() - t0) / 6000;
          this.setData({ metric: ev.code + ' ' + ev.phase + ' @' + (ev.at - t0) + 'ms（共' + events.length + '）' });
          this._draw();
          // 单击/滑动/双击：拿到目标键的 up（或无 up 的单发）后稍等 800ms 收尾
          var gotUp = events.some(function (e) { return e.code === step.want && e.phase === 'up'; });
          var gotDown = events.some(function (e) { return e.code === step.want && e.phase === 'down'; });
          if (step.id !== 'longPress' && (gotUp || (gotDown && step.id === 'doubleTap'))) {
            var tail = await this._waitFor(['anykey', 'nod'], 800);
            if (tail.type === 'anykey') events.push({ code: tail.code, key: tail.key, phase: tail.phase, atMs: tail.at - t0 });
            break;
          }
        }
        out[step.id] = this._summarizeKeys(step, events, nodSkip);
        this.setData({ metric: step.label + '：' + out[step.id].summary });
        await P.sleep(700);
      }
    } finally {
      this._rawKeys = false;
    }
    var seen = steps.filter(function (s) { return out[s.id] && out[s.id].seen; }).length;
    return {
      steps: out, seen: seen,
      line: '认到' + seen + '/5 单击' + out.tap.summary + ' 长按重复' + out.longPress.repeats + '次'
    };
  },
  _summarizeKeys(step, events, nodSkip) {
    var downs = events.filter(function (e) { return e.code === step.want && e.phase === 'down'; });
    var ups = events.filter(function (e) { return e.code === step.want && e.phase === 'up'; });
    var seen = downs.length > 0 || ups.length > 0;
    var holdMs = (downs.length && ups.length) ? ups[ups.length - 1].atMs - downs[0].atMs : null;
    var gaps = [];
    for (var i = 1; i < events.length; i++) gaps.push(events[i].atMs - events[i - 1].atMs);
    var codes = [];
    events.forEach(function (e) { if (codes.indexOf(e.code) < 0) codes.push(e.code); });
    return {
      seen: seen, skipped: !!nodSkip, codes: codes,
      events: events.slice(0, 24), holdMs: holdMs,
      repeats: Math.max(0, downs.length - 1), gapsMs: gaps.slice(0, 12),
      summary: nodSkip ? '已跳过' : seen
        ? step.want + (holdMs !== null ? ' 按住' + holdMs + 'ms' : ' 无up配对') + ' 事件' + events.length
        : '无信号'
    };
  },

  // ---------- 绘制：仪器面 ----------
  _draw() {
    var ctx = P.canvas(this, 'probeCv');
    if (!ctx) return;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 452, 236);
    if (this._state === 'summary') { this._drawSummary(ctx); if (ctx.flush) ctx.flush(); return; }
    var v = this._view || {};
    var cx = 112, cy = 102, r = 76;
    if (this._waiter && v.frac !== null && v.frac !== undefined && this._waitTotal) {
      v.frac = Math.max(0, (this._waitEndsAt - Date.now()) / this._waitTotal);
    }
    P.countdown(ctx, cx, cy, r + 12, v.frac);
    this._glyph(ctx, v.glyph || 'standby', cx, cy, r, v);
    // 右侧读数区
    P.text(ctx, v.title || '', 214, 34, 'bold 19px sans-serif', P.C_HI);
    if (v.big) P.text(ctx, v.big, 214, 66, 'bold 24px sans-serif', P.C_HI);
    var lines = v.lines || [], y = 94;
    for (var i = 0; i < lines.length && i < 5; i++) {
      var wrapped = this._wrap(lines[i], 15, 228);
      for (var j = 0; j < wrapped.length && y < 176; j++) {
        P.text(ctx, wrapped[j], 214, y, '15px sans-serif', P.C_MD);
        y += 21;
      }
    }
    if (this._state === 'standby') {
      P.text(ctx, '选：' + (this._sel === 0 ? '全部' : '第' + this._sel + '站'), 214, 196, '13px sans-serif', P.C_DIM);
    } else if (this._cur >= 0) {
      P.text(ctx, '第 ' + (this._cur + 1) + ' / 11 站 · v' + VERSION, 214, 196, '13px sans-serif', P.C_DIM);
    }
    P.progressRail(ctx, 11, this._state === 'standby' ? (this._sel === 0 ? -1 : this._sel - 1) : this._cur, this._doneSet, 212);
    if (ctx.flush) ctx.flush();
  },
  _wrap(s, size, maxW) {
    s = String(s || '');
    var out = [], cur = '';
    for (var i = 0; i < s.length; i++) {
      if (P.textW(cur + s[i], size) > maxW && cur) { out.push(cur); cur = s[i]; }
      else cur += s[i];
    }
    if (cur) out.push(cur);
    return out.length ? out : [''];
  },
  _drawSummary(ctx) {
    var r = P.loadResults();
    P.text(ctx, '十一站汇总 · v' + VERSION, 14, 26, 'bold 18px sans-serif', P.C_HI);
    P.text(ctx, r.at ? r.at.slice(5, 16).replace('T', ' ') : '', 360, 26, '12px sans-serif', P.C_DIM);
    var y = 50;
    for (var i = 0; i < STATIONS.length; i++) {
      var st = STATIONS[i], res = r.stations[st.id];
      var mark = !res ? '—' : res.skipped ? '跳' : res.code ? '✗' : '✓';
      P.text(ctx, mark, 14, y, 'bold 14px sans-serif', res && !res.code && !res.skipped ? P.C_HI : P.C_DIM);
      P.text(ctx, (i + 1) + ' ' + st.name, 38, y, '14px sans-serif', P.C_MD);
      var line = res ? (res.line || '') : '未跑';
      while (line.length && P.textW(line, 13) > 300) line = line.slice(0, -1);
      P.text(ctx, line, 138, y, '13px sans-serif', P.C_HI);
      y += 17;
    }
  },
  // 每站一幅从机制长出的图：罗盘针/点头弧/摆/光圈/锚环/声波/麦/
  // 流柱/极坐标/存储块/键时序刻度。活数据直接画进图里。
  _glyph(ctx, kind, cx, cy, r, v) {
    var i, a;
    if (kind === 'heading' || kind === 'standby') {
      P.ring(ctx, cx, cy, r, 1.6, P.C_DIM);
      P.ring(ctx, cx, cy, r * 0.62, 1, P.C_FAINT);
      var names = ['北', '东', '南', '西'];
      for (i = 0; i < 4; i++) {
        a = i * Math.PI / 2 - Math.PI / 2;
        P.line(ctx, cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.4, P.C_MD);
        P.textC(ctx, names[i], cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22) + 5, '13px sans-serif', P.C_DIM);
      }
      if (this._yaw !== null && this._yaw !== undefined) {
        a = this._yaw * Math.PI / 180 - Math.PI / 2;
        P.line(ctx, cx, cy, cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14), 3.4, P.C_HI);
        P.disc(ctx, cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14), 4.5, P.C_HI);
      }
      P.disc(ctx, cx, cy, 4, P.C_MD);
      if (kind === 'standby') P.arc(ctx, cx, cy - 6, r + 4, Math.PI * 1.15, Math.PI * 1.85, 3, P.C_HI);
    } else if (kind === 'nod') {
      P.ring(ctx, cx, cy - 8, 34, 3.4, P.C_HI);              // 头
      P.disc(ctx, cx - 12, cy - 16, 4, P.C_MD);
      P.disc(ctx, cx + 12, cy - 16, 4, P.C_MD);
      P.arc(ctx, cx, cy - 2, 16, Math.PI * 0.2, Math.PI * 0.8, 2.4, P.C_MD);
      P.arc(ctx, cx, cy - 8, 58, Math.PI * 1.1, Math.PI * 1.9, 3, P.C_MD); // 点头弧
      var ta = Math.PI * 1.9, tx = cx + Math.cos(ta) * 58, ty = cy - 8 + Math.sin(ta) * 58;
      P.line(ctx, tx, ty, tx - 14, ty - 2, 3, P.C_HI);
      P.line(ctx, tx, ty, tx - 3, ty + 13, 3, P.C_HI);
      P.line(ctx, cx - 40, cy + 52, cx + 40, cy + 52, 2, P.C_DIM);        // 肩线
    } else if (kind === 'stable') {
      var sway = this._stable ? 0 : Math.sin(Date.now() / 300) * 0.5;
      P.line(ctx, cx, cy - r, cx + Math.sin(sway) * r * 0.9, cy - r + Math.cos(sway) * r * 1.15, 2.6, P.C_MD);
      P.disc(ctx, cx + Math.sin(sway) * r * 0.9, cy - r + Math.cos(sway) * r * 1.15, 13, this._stable ? P.C_HI : P.C_DIM);
      P.arc(ctx, cx, cy - r, r * 1.15, Math.PI * 0.28, Math.PI * 0.72, 1.4, P.C_FAINT);
      P.textC(ctx, this._stable === null ? '稳定未知' : this._stable ? '稳定' : '不稳定', cx, cy + r - 4, '14px sans-serif', this._stable ? P.C_HI : P.C_DIM);
    } else if (kind === 'camera') {
      P.ring(ctx, cx, cy, r * 0.92, 2.4, P.C_MD);
      P.ring(ctx, cx, cy, r * 0.45, 2, P.C_HI);
      for (i = 0; i < 6; i++) {
        a = i * Math.PI / 3;
        P.line(ctx, cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45,
          cx + Math.cos(a + 0.7) * r * 0.92, cy + Math.sin(a + 0.7) * r * 0.92, 2, P.C_DIM);
      }
      P.disc(ctx, cx, cy, 5, P.C_HI);
    } else if (kind === 'gps') {
      var rings = (v.rings && v.rings.length) ? v.rings : [30, 55, 80];
      for (i = 0; i < rings.length; i++) {
        var rr = Math.max(12, Math.min(r, (rings[i] || 30) * 1.1));
        P.ring(ctx, cx, cy, rr, 1.8, i === rings.length - 1 ? P.C_HI : P.C_DIM);
      }
      P.line(ctx, cx, cy, cx, cy - r, 2.4, P.C_MD);
      P.disc(ctx, cx, cy, 5, P.C_HI);
      P.textC(ctx, '锚', cx, cy + r + 2, '13px sans-serif', P.C_DIM);
    } else if (kind === 'tts' || kind === 'asr') {
      P.ring(ctx, cx - 26, cy, 17, 3, P.C_HI);
      P.disc(ctx, cx - 26, cy, 5, P.C_HI);
      for (i = 0; i < 3; i++) {
        P.arc(ctx, cx - 26, cy, 30 + i * 19, -0.9, 0.9, 3, i === 0 ? P.C_HI : P.C_DIM);
      }
      if (kind === 'asr') P.textC(ctx, '听', cx - 26, cy + 52, '14px sans-serif', P.C_MD);
    } else if (kind === 'llm') {
      var t = (Date.now() / 140) % 8;
      for (i = 0; i < 8; i++) {
        var h = 18 + ((i * 37) % 52);
        ctx.fillStyle = i <= t ? P.C_HI : P.C_FAINT;
        ctx.fillRect(cx - 62 + i * 16, cy + 44 - h, 10, h);
      }
      P.line(ctx, cx - 68, cy + 46, cx + 68, cy + 46, 2, P.C_DIM);
    } else if (kind === 'mic') {
      P.ring(ctx, cx, cy - 18, 20, 3, P.C_HI);
      P.line(ctx, cx, cy + 2, cx, cy + 42, 3.4, P.C_MD);
      P.arc(ctx, cx, cy - 18, 34, Math.PI * 0.15, Math.PI * 0.85, 2.6, P.C_DIM);
      var lvl = v.level || 0;
      ctx.fillStyle = P.C_FAINT; ctx.fillRect(cx - 56, cy + 56, 112, 9);
      ctx.fillStyle = P.C_HI; ctx.fillRect(cx - 56, cy + 56, 112 * Math.min(1, lvl), 9);
    } else if (kind === 'polar') {
      P.ring(ctx, cx, cy, r * 0.9, 1.2, P.C_FAINT);
      P.ring(ctx, cx, cy, r * 0.55, 1, P.C_FAINT);
      var buckets = v.buckets || [0, 0, 0, 0, 0, 0, 0, 0];
      var maxB = Math.max.apply(null, buckets.concat([0.001]));
      ctx.beginPath();
      for (i = 0; i <= 8; i++) {
        a = (i % 8) * Math.PI / 4 - Math.PI / 2;
        var rad = 8 + (buckets[i % 8] / maxB) * (r * 0.82);
        var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fill();
      ctx.strokeStyle = P.C_HI; ctx.lineWidth = 2.2; ctx.stroke();
      if (v.relYaw !== undefined && v.relYaw !== null) {
        a = v.relYaw * Math.PI / 180 - Math.PI / 2;
        P.line(ctx, cx, cy, cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, 2.4, P.C_HI);
      }
      P.disc(ctx, cx, cy, 4, P.C_MD);
    } else if (kind === 'storage') {
      for (i = 0; i < 3; i++) {
        var x = cx - 58 + i * 42;
        ctx.strokeStyle = P.C_MD; ctx.lineWidth = 2;
        ctx.strokeRect(x, cy - 34, 34, 72);
        ctx.fillStyle = i === 2 ? P.C_FAINT : 'rgba(64,255,94,0.35)';
        ctx.fillRect(x + 3, cy + 35 - (i + 1) * 18, 28, (i + 1) * 18);
      }
      P.textC(ctx, 'LS · wx · OPFS', cx, cy + 58, '11px sans-serif', P.C_DIM);
    } else if (kind === 'keys') {
      P.line(ctx, cx - 66, cy + 30, cx + 66, cy + 30, 2, P.C_DIM);
      var ticks = v.ticks || [];
      for (i = 0; i < ticks.length; i++) {
        var tx2 = cx - 66 + Math.min(132, ticks[i].atMs / 6000 * 132);
        var up = ticks[i].phase === 'up';
        P.line(ctx, tx2, cy + 30, tx2, cy + (up ? -6 : -34), 2.6, up ? P.C_DIM : P.C_HI);
        P.disc(ctx, tx2, cy + (up ? -6 : -34), 3.4, up ? P.C_DIM : P.C_HI);
      }
      P.textC(ctx, 'down 高 · up 低', cx, cy + 54, '11px sans-serif', P.C_DIM);
    }
  }
};
</script>

<page>
  <view class="page">
    <text class="band">{{ band }}</text>
    <text class="status">{{ status }}</text>
    <canvas id="probeCv" width="452" height="236" class="cv"></canvas>
    <text class="metric">{{ metric }}</text>
    <text class="info">{{ info }}</text>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:13px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:236px;margin-top:2px;background-color:#000000;}
.metric{color:#40ff5e;font-size:13px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.info{color:rgba(64,255,94,0.65);font-size:11px;margin-top:1px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
