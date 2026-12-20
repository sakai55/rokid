// err.js —— 模拟器盲区探针的错误码单点定义 + 统一失败出口。
// 码义以仓库根目录 ERROR-CODES.md 全局表 v1.14.0 为准；本文件是本台
// 唯一定义处，业务代码只许引用 ERR.* 与 fail()，不许散写 'E####'。
// 唯一形态 = 裸码 E####。总原则：错误处理不许制造新错误——fail()
// 全程不抛错，屏显/TTS/写 lastError 各自失败各自静默吞掉。
import wx from 'wx';

export var SLUG = 'sim-gap-probe';
export var VERSION = '1.0.0';

export var ERR = {
  CAM_OPEN: 'E1001',        // 相机打开失败
  CAM_DENIED: 'E1002',      // 相机权限未给
  CAPTURE_NA: 'E1003',      // 拍照器不可用
  CAM_MISSING: 'E1007',     // 相机设备不存在
  CAM_UNREADABLE: 'E1008',  // 相机不可读
  PHOTO: 'E1009',           // 拍照失败
  PHOTO_MODE: 'E1010',      // 拍照模式不可用
  ENCODE_TEXT: 'E2013',     // 文本编码失败（arrayBuffer/分块 btoa）
  ASR_NA: 'E3001',          // 语音识别不可用
  ASR_START: 'E3002',       // 语音识别没启动
  ASR_ERROR: 'E3003',       // 语音识别出错（兜底）
  TTS_FAIL: 'E3005',        // 播报失败
  ASR_NOSPEECH: 'E3006',    // 无语音输入
  ASR_DENIED: 'E3008',      // 识别权限未给
  MIC_FALLBACK: 'E3010',    // 麦克风模式回退
  MIC_STREAM: 'E3011',      // 麦克风流获取失败
  SAVE: 'E5001',            // 记录保存失败
  LOAD: 'E5002',            // 记录读取失败
  QUOTA: 'E5003',           // 存储空间不足
  PERSIST_NA: 'E5005',      // 持久化不可用
  LLM_NA: 'E6001',          // 大模型不可用
  LLM_REQ: 'E6002',         // 大模型请求失败
  LLM_TIMEOUT: 'E6003',     // 大模型超时
  IMG_INPUT: 'E6005',       // 图片输入失败
  LLM_OUTPUT: 'E6011',      // 大模型输出不可用
  SENSOR_NA: 'E7001',       // 朝向传感器不可用
  GEO_FAIL: 'E7002',        // 定位失败
  GEO_DENIED: 'E7003',      // 定位权限未给
  WORLD_AWARE: 'E7006',     // 手势通道异常
  SENSOR_NODATA: 'E7008',   // 传感器无数据
  NAV: 'E8001',             // 页面切换失败
  RUNTIME_NA: 'E8004',      // 运行时接口缺失
  UNKNOWN: 'E9001'          // 未分类兜底
};

var MESSAGES = {
  E1001: '相机打开失败', E1002: '相机权限未给', E1003: '拍照器不可用',
  E1007: '相机设备不存在', E1008: '相机不可读', E1009: '拍照失败',
  E1010: '拍照模式不可用', E2013: '编码转文本失败',
  E3001: '语音识别不可用', E3002: '语音识别没启动', E3003: '语音识别出错',
  E3005: '播报失败', E3006: '无语音输入', E3008: '识别权限未给',
  E3010: '麦克风模式回退', E3011: '麦克风流获取失败',
  E5001: '记录保存失败', E5002: '记录读取失败', E5003: '存储空间不足',
  E5005: '持久化不可用',
  E6001: '大模型不可用', E6002: '大模型请求失败', E6003: '大模型超时',
  E6005: '图片输入失败', E6011: '大模型输出不可用',
  E7001: '朝向传感器不可用', E7002: '定位失败', E7003: '定位权限未给',
  E7006: '手势通道异常', E7008: '传感器无数据',
  E8001: '页面切换失败', E8004: '运行时接口缺失', E9001: '未分类错误'
};

export function errLine(code) {
  return code + ' ' + (MESSAGES[code] || MESSAGES.E9001);
}

export function codedError(code, message) {
  var e = new Error(message || MESSAGES[code] || MESSAGES.E9001);
  e.code = code;
  return e;
}

var _showOnScreen = null;
export function onShowError(fn) { _showOnScreen = fn; }

// 统一失败出口：写 lastError + 屏显（+可选 TTS 只读码），三处同码。
// raw 只进 lastError（截断 300 字），永不直接上屏。本函数永不抛错。
export function fail(code, raw, opts) {
  opts = opts || {};
  var entry = {
    code: code,
    slug: SLUG,
    version: VERSION,
    raw: String((raw && raw.message) || raw || '').slice(0, 300),
    at: new Date().toISOString()
  };
  try { wx.setStorageSync('lastError', entry); } catch (e) {}
  try { if (_showOnScreen) _showOnScreen(code, MESSAGES[code] || MESSAGES.E9001); } catch (e) {}
  if (opts.speak) {
    try {
      if (typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
        speechSynthesis.speak(new SpeechSynthesisUtterance(code));
      }
    } catch (e) {}
  }
  return entry;
}

export function selfCheck() {
  for (var k in ERR) { if (!/^E\d{4}$/.test(ERR[k])) return false; }
  return true;
}
