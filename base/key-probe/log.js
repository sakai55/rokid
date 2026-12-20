// key-probe 共享事件日志：原始事件流记屏，不去重、不执行任何主动作。
// 三页对照（a=view 无门控点头 / b=button bindtap / c=不开世界感知），
// 唯一变量逐页隔离，Studio Simulator 里滑动/单击/双击各记原文。
export var VERSION = '1.0.0';

export function makeLog(page, tag) {
  page._t0 = Date.now();
  page._seq = 0;
  page._lines = [];
  page._tag = tag;
}

export function rec(page, kind, detail) {
  page._seq += 1;
  var ms = Date.now() - page._t0;
  var line = page._seq + ' +' + ms + 'ms ' + kind + (detail ? ' ' + detail : '');
  page._lines.push(line);
  if (page._lines.length > 14) page._lines = page._lines.slice(page._lines.length - 14);
  var d = { log: page._lines.join('\n'), last: line, count: page._seq };
  try { page.setData(d); } catch (e) {}
  try { console.log('[key-probe ' + page._tag + '] ' + line); } catch (e) {}
}

function evStr(event) {
  if (!event) return 'no-event';
  var parts = [];
  if (event.code !== undefined) parts.push('code=' + event.code);
  if (event.key !== undefined) parts.push('key=' + event.key);
  if (event.keyCode !== undefined) parts.push('kc=' + event.keyCode);
  if (event.repeat !== undefined) parts.push('repeat=' + event.repeat);
  if (event.gesture !== undefined) parts.push('gesture=' + event.gesture);
  if (event.stable !== undefined) parts.push('stable=' + event.stable);
  if (event.detail !== undefined) {
    try { parts.push('detail=' + JSON.stringify(event.detail).slice(0, 60)); } catch (e) { parts.push('detail=?'); }
  }
  if (event.type !== undefined) parts.push('type=' + event.type);
  return parts.join(' ') || 'empty';
}

// 返回页面对象共用方法集；opts: {tag, world:boolean}
export function handlers(opts) {
  return {
    data: { log: '', last: 'ready', count: 0, tag: opts.tag, ver: 'v' + VERSION },
    onLoad() {
      makeLog(this, opts.tag);
      rec(this, 'onLoad', 'world=' + (opts.world ? 'on' : 'off'));
      if (opts.world) {
        try { this.enableWorldAwareness(); rec(this, 'enableWorldAwareness', 'ok'); }
        catch (e) { rec(this, 'enableWorldAwareness', 'ERR ' + String(e && e.message || e).slice(0, 40)); }
      }
    },
    onShow() { if (this._lines) rec(this, 'onShow'); },
    onHide() { if (this._lines) rec(this, 'onHide'); },
    onReady() { if (this._lines) rec(this, 'onReady'); },
    onUnload() { if (this._lines) rec(this, 'onUnload'); },
    onKeyDown(event) { rec(this, 'KEYDOWN', evStr(event)); },
    onKeyUp(event) {
      rec(this, 'KEYUP', evStr(event));
      // 与五件一致：keyup 首行 preventDefault，探针也照做，隔离变量只剩页面结构/点头门控。
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
    },
    onHeadGesture(event) { rec(this, 'HEADGESTURE', evStr(event)); },
    onOrientationStabilityChange(event) { rec(this, 'STABILITY', evStr(event)); },
    onVoiceWakeup(event) { rec(this, 'WAKEUP', evStr(event)); },
    tap0(event) { rec(this, 'TAP0', evStr(event)); },
    tap1(event) { rec(this, 'TAP1', evStr(event)); },
    tap2(event) { rec(this, 'TAP2', evStr(event)); },
    focus0(event) { rec(this, 'FOCUS0', evStr(event)); },
    blur0(event) { rec(this, 'BLUR0', evStr(event)); },
    focus1(event) { rec(this, 'FOCUS1', evStr(event)); },
    blur1(event) { rec(this, 'BLUR1', evStr(event)); },
    focus2(event) { rec(this, 'FOCUS2', evStr(event)); },
    blur2(event) { rec(this, 'BLUR2', evStr(event)); }
  };
}
