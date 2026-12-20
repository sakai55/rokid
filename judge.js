// judge.js —— 判定管线（架构 §5）：拍照 → Blob→data URL（arrayBuffer +
// 分块 btoa，浏览器式读 Blob 文本的接口不在运行时 API 清单里）→
// LanguageModel 流式图片输入 → 结构化 JSON 解析校验。
// 全部失败映射裸码并抛 codedError，页面经 fail() 落 lastError 后
// 给出离线模板兜底（world.templateDraft，如实标注非 AI 判定）。
import { ERR, codedError } from './err.js';

export function speak(text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
      throw codedError(ERR.SPEECH, 'speechSynthesis unavailable');
    }
    speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
    return true;
  } catch (e) { return false; }
}

export async function blobToDataUrl(blob) {
  try {
    if (!blob || typeof blob.arrayBuffer !== 'function') {
      throw codedError(ERR.ENCODE_TEXT, 'blob.arrayBuffer unavailable');
    }
    var bytes = new Uint8Array(await blob.arrayBuffer());
    var bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    return 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin);
  } catch (e) {
    if (e && e.code) throw e;
    throw codedError(ERR.ENCODE_TEXT, String((e && e.message) || e));
  }
}

async function shrinkBlob(blob) {
  try {
    if (typeof createImageBitmap === 'undefined' || typeof document === 'undefined') {
      throw new Error('no bitmap/canvas');
    }
    var bmp = await createImageBitmap(blob);
    var scale = bmp.width > 480 ? (480 / bmp.width) : 1;
    if (scale === 1) return { blob: blob, note: '原图' };
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(bmp.width * scale));
    cv.height = Math.max(1, Math.round(bmp.height * scale));
    var ctx = cv.getContext('2d');
    if (!ctx) throw new Error('no 2d ctx');
    ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
    if (ctx.flush) ctx.flush();
    var out = await new Promise(function (res, rej) {
      try {
        cv.convertToBlob(function (b) { if (b) res(b); else rej(new Error('convert fail')); },
          'image/jpeg', 0.7);
      } catch (e) { rej(e); }
    });
    return { blob: out, note: '已缩图宽480' };
  } catch (e) {
    return { blob: blob, note: '缩图失败回退原图' };
  }
}

export async function takePhotoDataUrl(mode) {
  var nav = (typeof navigator !== 'undefined') ? navigator : null;
  if (!nav || !nav.mediaDevices || !nav.mediaDevices.getUserMedia) {
    throw codedError(ERR.CAM_OPEN, 'getUserMedia unavailable');
  }
  if (typeof ImageCapture === 'undefined') {
    throw codedError(ERR.CAPTURE_NA, 'ImageCapture unavailable');
  }
  var stream = null;
  try {
    try {
      stream = await nav.mediaDevices.getUserMedia({ video: true });
    } catch (e) {
      var n = (e && e.name) || '';
      if (n === 'NotAllowedError') throw codedError(ERR.CAM_DENIED, String(e.message || e));
      if (n === 'NotFoundError') throw codedError(ERR.CAM_MISSING, String(e.message || e));
      throw codedError(ERR.CAM_OPEN, String((e && e.message) || e));
    }
    var track = stream.getVideoTracks()[0];
    var cap = new ImageCapture(track);
    var blob = null;
    try { blob = await cap.takePhoto({ mode: mode || 'default' }); }
    catch (e) { throw codedError(ERR.PHOTO, String((e && e.message) || e)); }
    if (!blob) throw codedError(ERR.PHOTO, 'empty blob');
    var shr = await shrinkBlob(blob);
    var url = await blobToDataUrl(shr.blob);
    return { url: url, bytes: blob.size, note: shr.note };
  } finally {
    try {
      if (stream) stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) {} });
    } catch (e) {}
  }
}

var LLM_TIMEOUT_MS = 45000;

// LanguageModel 流式调用：promptStreaming 是轮询 read() 对象（非 WHATWG 流）。
// onChunk(累计文本) 供屏显进度；超时 E6003，不可用 E6001，请求失败 E6002。
export async function llmStream(systemText, userContent, onChunk) {
  if (typeof LanguageModel === 'undefined' || !LanguageModel.availability) {
    throw codedError(ERR.LLM_NA, 'LanguageModel unavailable');
  }
  var avail = await LanguageModel.availability();
  if (avail !== 'available') throw codedError(ERR.LLM_NA, 'availability=' + avail);
  var session = null;
  try {
    session = await LanguageModel.create({
      initialPrompts: [{ role: 'system', content: systemText }]
    });
    var stream = session.promptStreaming([{ role: 'user', content: userContent }]);
    var text = '', started = Date.now();
    while (true) {
      if (Date.now() - started > LLM_TIMEOUT_MS) {
        try { stream.cancel(); } catch (e) {}
        throw codedError(ERR.LLM_TIMEOUT, 'LLM no finish in ' + LLM_TIMEOUT_MS + 'ms');
      }
      var r = await stream.read();
      if (r.done) break;
      if (r.value !== undefined && r.value !== null) {
        text += r.value;
        if (onChunk) { try { onChunk(text); } catch (e) {} }
      }
    }
    if (!text.trim()) throw codedError(ERR.LLM_OUTPUT, 'empty LLM output');
    return text;
  } catch (e) {
    if (e && e.code) throw e;
    throw codedError(ERR.LLM_REQ, String((e && e.message) || e));
  } finally {
    try { if (session && session.destroy) session.destroy(); } catch (e) {}
  }
}

var ROOM_SYSTEM =
  '你是「字界」的记述者。玩家拍下真实场景，你把它写成一间 MUD 房间。' +
  '世界观：地方先有字后到；物久成灵（物灵只从物生，绝不从真人生成）；' +
  '字会褪、蚀影生于被遗忘处；基调温暖好奇，不恐怖。' +
  '只输出一个 JSON 对象，不要解释、不要代码围栏。字段：' +
  'name(≤12字房名), desc(60-120字房间描述，一段成文), ' +
  'scene(枚举 street|park|store|station|river|indoor|other), ' +
  'recognized(认出的物，字符串数组≤6), confidence(0-1 把握度), ' +
  'uncertain(不确定项数组), facesPresent(画面里是否有真人脸，布尔), ' +
  'privateOrDanger(疑似私人室内/禁入/危险场所，布尔), ' +
  'npc({name,persona,heart} 物灵，画面无合适物时为 null；有人脸时也只从物生成), ' +
  'quest({title,kind} kind 枚举 talk|battle|place|walk，任务只能在本房内完成), ' +
  'item({name,desc} 房里可拾得的小物，可为 null)。' +
  '不描述真人长相，不编造画面里没有的物。';

export async function judgeRoomPhoto(dataUrl, onChunk) {
  if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0 || dataUrl.length < 100) {
    throw codedError(ERR.IMG_INPUT, 'malformed image data URL');
  }
  var text = await llmStream(ROOM_SYSTEM, [
    { type: 'text', text: '把这张照片写成一间字界房间，只回 JSON。' },
    { type: 'image_url', image_url: { url: dataUrl } }
  ], onChunk);
  return parseRoomJson(text);
}

export function parseRoomJson(text) {
  var s = String(text || '');
  var a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw codedError(ERR.RESP_PARSE, 'no JSON object in LLM output');
  var obj;
  try { obj = JSON.parse(s.slice(a, b + 1)); }
  catch (e) { throw codedError(ERR.RESP_PARSE, String((e && e.message) || e)); }
  if (!obj || typeof obj.name !== 'string' || !obj.name ||
      typeof obj.desc !== 'string' || !obj.desc) {
    throw codedError(ERR.LLM_OUTPUT, 'room JSON missing name/desc');
  }
  var conf = Number(obj.confidence);
  return {
    name: obj.name, desc: obj.desc,
    scene: ['street', 'park', 'store', 'station', 'river', 'indoor', 'other']
      .indexOf(obj.scene) >= 0 ? obj.scene : 'other',
    source: 'ai',
    confidence: isNaN(conf) ? null : Math.max(0, Math.min(1, conf)),
    recognized: Array.isArray(obj.recognized)
      ? obj.recognized.map(function (x) { return String(x).slice(0, 12); }).slice(0, 6) : [],
    uncertain: Array.isArray(obj.uncertain)
      ? obj.uncertain.map(function (x) { return String(x).slice(0, 30); }).slice(0, 3) : [],
    facesPresent: obj.facesPresent === true,
    privateOrDanger: obj.privateOrDanger === true,
    npc: (obj.npc && typeof obj.npc.name === 'string' && obj.npc.name) ? obj.npc : null,
    quest: (obj.quest && typeof obj.quest.title === 'string' && obj.quest.title) ? obj.quest : null,
    item: (obj.item && typeof obj.item.name === 'string' && obj.item.name) ? obj.item : null
  };
}

// NPC 对话：人设 + 记忆进提示词，回复限短句；任务推进只认状态不认台词。
export async function npcReply(npc, roomName, playerText, onChunk) {
  var mem = (npc.memory || []).slice(-6).join('；');
  var system =
    '你是字界物灵「' + npc.name + '」，由物生出，不是真人。性情：' + (npc.persona || '') +
    '。心事：' + (npc.heart || '') + '。所在房间：' + roomName + '。' +
    (mem ? '你记得：' + mem + '。' : '') +
    '用中文短句回答，不超过 3 句，温暖好奇，不给出现实行动指令，不提自己是 AI。';
  var text = await llmStream(system, String(playerText || '你好'), onChunk);
  return text.trim().slice(0, 300);
}
