// world.js —— 真境漫游游戏核心（纯逻辑 + 本地存档，零相机/LLM 调用）。
// 规则归代码、叙事归 LLM（架构 §3）：数值结算全在这里，LLM 只给文字。
// 存档：wx 存储为主、localStorage 为镜像（任一可读即恢复），跨会话留存。
// 照片与 data URL 永不进存档，只落文字与结构化结果（架构 §3/§7）。
import wx from 'wx';
import { ERR, fail } from './err.js';

export var SAVE_KEY = 'realMud.save.v1';
export var SAVE_VER = 1;
export var DIRS = ['N', 'E', 'S', 'W'];
export var DIR_ZH = { N: '北', E: '东', S: '南', W: '西' };
export var DIR_DEG = { N: 0, E: 90, S: 180, W: 270 };
export var OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
// 五维工作名（GAME-DESIGN P3 未拍板，暂用）：洞察/脚力/巧手/身法/亲和
export var STATS = [
  { key: 'insight', zh: '洞察', verb: '看' },
  { key: 'walk', zh: '脚力', verb: '走' },
  { key: 'craft', zh: '巧手', verb: '摆' },
  { key: 'body', zh: '身法', verb: '动' },
  { key: 'affinity', zh: '亲和', verb: '说' }
];
var LEVELS = [0, 30, 80, 160, 280, 450];

export function cardinal4(deg) {
  if (deg === null || deg === undefined || !isFinite(deg)) return null;
  return DIRS[Math.round((((deg % 360) + 360) % 360) / 90) % 4];
}
export function cardinal8Zh(deg) {
  var names = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  return names[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
// 两锚点距离（米）与方位角（度，0=北顺时针）——GPS 锚定指引用 cardinal+距离。
export function geoDistBearing(a, b) {
  if (!a || !b) return null;
  var R = 6371000, p1 = a.lat * Math.PI / 180, p2 = b.lat * Math.PI / 180;
  var dp = (b.lat - a.lat) * Math.PI / 180, dl = (b.lng - a.lng) * Math.PI / 180;
  var h = Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  var dist = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  var y = Math.sin(dl) * Math.cos(p2);
  var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  var brg = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  return { distM: Math.round(dist), bearing: Math.round(brg), cardinal: cardinal8Zh(brg) };
}

function uid(prefix, state) {
  state.seq = (state.seq || 0) + 1;
  return prefix + state.seq;
}

export function newPlayer() {
  var stats = {};
  STATS.forEach(function (s) { stats[s.key] = { lv: 1, prog: 0 }; });
  return {
    name: '读界人', level: 1, xp: 0, hp: 20, hpMax: 20, dust: 20,
    stats: stats,
    bag: [
      { id: 'i-mubi', name: '木笔', kind: 'keepsake', desc: '读界人的笔，摆下即是记号', count: 1 },
      { id: 'i-canye', name: '残页', kind: 'material', desc: '蚀影掉落，可摆进房间补字', count: 1 },
      { id: 'i-mogao', name: '墨糕', kind: 'consumable', desc: '回 10 点气血', count: 2 }
    ],
    titles: []
  };
}

export function emptyState() {
  return {
    ver: SAVE_VER, seq: 0, demo: false, player: newPlayer(),
    rooms: {}, order: [], current: null, home: null, quests: {},
    log: [], updatedAt: null
  };
}

function checksum(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
  return h.toString(36) + ':' + s.length;
}

export function save(state) {
  try {
    state.updatedAt = new Date().toISOString();
    var body = JSON.stringify(state);
    var packed = JSON.stringify({ sum: checksum(body), body: body });
    var ok = false;
    try { wx.setStorageSync(SAVE_KEY, packed); ok = true; } catch (e) {}
    try {
      if (typeof localStorage !== 'undefined') { localStorage.setItem(SAVE_KEY, packed); ok = true; }
    } catch (e) {}
    if (!ok) { fail(ERR.SAVE, 'both storages refused'); return false; }
    return true;
  } catch (e) { fail(ERR.SAVE, e); return false; }
}

function unpack(raw) {
  if (!raw) return null;
  var packed = (typeof raw === 'string') ? JSON.parse(raw) : raw;
  if (!packed || typeof packed.body !== 'string') return null;
  if (checksum(packed.body) !== packed.sum) return null;
  var state = JSON.parse(packed.body);
  if (!state || state.ver !== SAVE_VER) {
    fail(ERR.SAVE_VER, 'save ver ' + (state && state.ver));
    return null;
  }
  return state;
}

export function load() {
  try {
    var s = null;
    try { s = unpack(wx.getStorageSync(SAVE_KEY)); } catch (e) {}
    if (!s) {
      try {
        if (typeof localStorage !== 'undefined') s = unpack(localStorage.getItem(SAVE_KEY));
      } catch (e) {}
    }
    return s;
  } catch (e) { fail(ERR.LOAD, e); return null; }
}

export function clearSave() {
  try { wx.removeStorageSync(SAVE_KEY); } catch (e) {}
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY); } catch (e) {}
}

// ---------- 成长结算（数值全归核心层） ----------

export function gainXp(state, xp) {
  var p = state.player, before = p.level;
  p.xp += xp;
  var lv = 1;
  for (var i = 0; i < LEVELS.length; i++) if (p.xp >= LEVELS[i]) lv = i + 1;
  p.level = lv;
  p.hpMax = 20 + 2 * (lv - 1);
  if (p.hp > p.hpMax) p.hp = p.hpMax;
  return lv > before ? lv : 0;
}

export function trainStat(state, key) {
  var st = state.player.stats[key];
  if (!st || st.lv >= 10) return 0;
  st.prog += 2;
  if (st.prog >= 20) { st.prog -= 20; st.lv += 1; return st.lv; }
  return 0;
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 12) state.log.length = 12;
}

// ---------- 房间与任务 ----------

// draft: {name, desc, scene, source, confidence, recognized[], npc, quest, item}
// dir: 从当前房出发的 cardinal 方向；首间房 dir 可空。
export function addRoom(state, draft, dir, anchor, headingDeg, dirSource) {
  var id = uid('r', state);
  var room = {
    id: id,
    name: String(draft.name || '无名之地').slice(0, 16),
    desc: String(draft.desc || '').slice(0, 200),
    scene: draft.scene || 'street',
    source: draft.source || 'template',
    confidence: (typeof draft.confidence === 'number') ? draft.confidence : null,
    recognized: (draft.recognized || []).slice(0, 6),
    exits: {}, anchor: anchor || null,
    headingDeg: (typeof headingDeg === 'number') ? Math.round(headingDeg) : null,
    dirSource: dirSource || 'manual',
    npc: draft.npc ? {
      name: String(draft.npc.name || '无名物灵').slice(0, 12),
      persona: String(draft.npc.persona || '').slice(0, 60),
      heart: String(draft.npc.heart || '').slice(0, 60),
      memory: [], met: 0, affinity: 0
    } : null,
    shadow: draft.shadow || null,
    placed: [], questId: null, visits: 1,
    createdAt: new Date().toISOString()
  };
  var replaced = null;
  var from = state.current ? state.rooms[state.current] : null;
  if (from && dir && DIRS.indexOf(dir) >= 0 && from.id !== id) {
    if (from.exits[dir]) replaced = state.rooms[from.exits[dir]];
    from.exits[dir] = id;
    room.exits[OPP[dir]] = from.id;
  }
  state.rooms[id] = room;
  state.order.push(id);
  if (!state.home) state.home = id;
  state.current = id;
  if (draft.quest && draft.quest.title) {
    var qid = uid('q', state);
    state.quests[qid] = {
      id: qid, roomId: id,
      title: String(draft.quest.title).slice(0, 30),
      kind: ['talk', 'battle', 'place', 'walk'].indexOf(draft.quest.kind) >= 0 ? draft.quest.kind : 'talk',
      state: 'active', rewardXp: 20, rewardDust: 20
    };
    room.questId = qid;
  }
  if (draft.item && draft.item.name) {
    state.player.bag.push({
      id: uid('i', state), name: String(draft.item.name).slice(0, 10),
      kind: 'material', desc: String(draft.item.desc || '房间里拾得').slice(0, 30), count: 1
    });
  }
  var leveled = gainXp(state, 10);
  state.player.dust += 10;
  addLog(state, '建房「' + room.name + '」+10经验 +10界尘');
  return { room: room, replaced: replaced, leveled: leveled };
}

// 任务完成检查：kind 与发生地匹配才结算。返回结算文案或 null。
export function completeQuest(state, kind, roomId) {
  var room = state.rooms[roomId];
  if (!room || !room.questId) return null;
  var q = state.quests[room.questId];
  if (!q || q.state !== 'active' || q.kind !== kind) return null;
  q.state = 'done';
  var leveled = gainXp(state, q.rewardXp);
  state.player.dust += q.rewardDust;
  var text = '补字完成「' + q.title + '」+' + q.rewardXp + '经验 +' + q.rewardDust + '界尘';
  if (leveled) text += ' · 升到 ' + leveled + ' 级';
  addLog(state, text);
  return text;
}

export function activeQuestOf(state, room) {
  if (!room || !room.questId) return null;
  var q = state.quests[room.questId];
  return (q && q.state === 'active') ? q : null;
}

export function moveTo(state, roomId) {
  var room = state.rooms[roomId];
  if (!room) return null;
  var first = room.visits === 0;
  room.visits += 1;
  state.current = roomId;
  trainStat(state, 'walk');
  if (first && room.anchor) gainXp(state, 5);
  return room;
}

// 重访老房间可能生蚀影（褪字角落）：家房与新房不刷。
export function maybeSpawnShadow(state, room) {
  if (!room || room.shadow || room.id === state.home) return null;
  if (room.visits < 2) return null;
  var names = ['空白蚀影', '错字蚀影', '重影蚀影'];
  var hp = 14 + state.player.level * 4 + (room.visits % 5);
  room.shadow = {
    name: names[room.visits % 3], type: room.visits % 3, hp: hp, hpMax: hp
  };
  return room.shadow;
}

// ---------- 离线模板（LLM/相机不可用时兜底，如实标注 source=template） ----------

var TEMPLATES = [
  { name: '梧桐树下的长椅', scene: 'park', recognized: ['长椅', '梧桐树', '石板路'],
    desc: '一条长椅靠在梧桐树下，落叶堆在椅脚。石板路从树影里穿过去，风一过，叶子沙沙地翻。',
    npc: { name: '守椅老人', persona: '慢声细语，爱讲这棵树的往事', heart: '想找回落在椅下的纽扣' },
    quest: { title: '听守椅老人讲完树的往事', kind: 'talk' },
    item: { name: '梧桐叶', desc: '叶脉像一行没写完的字' } },
  { name: '街角的红色邮筒', scene: 'street', recognized: ['邮筒', '路牌', '斑马线'],
    desc: '红色邮筒立在街角，漆面被太阳晒得发亮。路牌的影子斜斜压过斑马线，像一句没寄出的开头。',
    npc: { name: '邮差阿筒', persona: '记性极好，谁寄过什么都记得', heart: '有一封信的地址褪了字' },
    quest: { title: '替阿筒把褪字的地址补上', kind: 'place' },
    item: { name: '旧邮票', desc: '齿孔整齐，图案是一座桥' } },
  { name: '便利店的夜光货架', scene: 'store', recognized: ['货架', '冰柜', '收银台'],
    desc: '货架在夜光里一排排站着，冰柜嗡嗡作响。收银台后的时钟走得很慢，慢得像在等谁。',
    npc: { name: '夜班店员', persona: '话不多，记得每个夜归人的口味', heart: '想知道凌晨三点谁总来买热牛奶' },
    quest: { title: '在货架前摆一件记号物', kind: 'place' },
    item: { name: '热牛奶', desc: '还温着，瓶身有一行小字' } },
  { name: '站台边的时刻表', scene: 'station', recognized: ['时刻表', '长椅', '站牌'],
    desc: '时刻表贴在站牌旁，边角卷起。下一班车的名字被风翻得哗哗响，站台上只有影子在等。',
    npc: { name: '时刻表先生', persona: '说话一板一眼，报时从不出错', heart: '有一班车的时间被蚀掉了' },
    quest: { title: '走到邻房再回来报时', kind: 'walk' },
    item: { name: '车票根', desc: '终点站的名字只剩一半' } },
  { name: '河岸的石灯笼', scene: 'river', recognized: ['石灯笼', '河岸', '芦苇'],
    desc: '石灯笼立在河岸，灯室里没有火，只有水光在晃。芦苇把风切成细条，一条一条递过来。',
    npc: { name: '守灯人', persona: '声音像水，讲的都是河的旧事', heart: '灯笼上刻的字褪了一半' },
    quest: { title: '驱散灯笼边的蚀影', kind: 'battle' },
    item: { name: '河石', desc: '被水磨得圆润，握着发凉' } },
  { name: '楼梯转角的窗', scene: 'indoor', recognized: ['窗', '楼梯', '扶手'],
    desc: '楼梯在转角折了一下，窗就开在折痕上。扶手被无数只手摸得发亮，光从窗里斜切进来。',
    npc: { name: '扶手婆婆', persona: '絮絮叨叨，数得清每天上楼的脚步', heart: '想再听一次年轻人的脚步声' },
    quest: { title: '陪扶手婆婆说说话', kind: 'talk' },
    item: { name: '窗格影', desc: '一片被光裁下来的影子' } }
];

export function templateDraft(seed) {
  var t = TEMPLATES[Math.abs(seed || 0) % TEMPLATES.length];
  return {
    name: t.name, desc: t.desc, scene: t.scene, source: 'template',
    confidence: null, recognized: t.recognized.slice(),
    npc: { name: t.npc.name, persona: t.npc.persona, heart: t.npc.heart },
    quest: { title: t.quest.title, kind: t.quest.kind },
    item: { name: t.item.name, desc: t.item.desc }
  };
}
export function templateCount() { return TEMPLATES.length; }

// ---------- DEMO 世界（预览无相机/传感器时走通闭环，如实标注 DEMO） ----------

export function demoState() {
  var s = emptyState();
  s.demo = true;
  var a = addRoom(s, templateDraft(0), null, { lat: 35.6812, lng: 139.7671, acc: 18 }, 90, 'demo');
  a.room.source = 'demo';
  var b = addRoom(s, templateDraft(1), 'E', { lat: 35.6812, lng: 139.7681, acc: 15 }, 90, 'demo');
  b.room.source = 'demo';
  b.room.shadow = { name: '错字蚀影', type: 1, hp: 18, hpMax: 18 };
  var c = addRoom(s, templateDraft(4), 'N', { lat: 35.6821, lng: 139.7681, acc: 20 }, 0, 'demo');
  c.room.source = 'demo';
  s.current = a.room.id;
  s.player.dust = 30;
  s.player.hp = s.player.hpMax;
  addLog(s, 'DEMO 世界已生成（模板房间，非真实拍照）');
  return s;
}
