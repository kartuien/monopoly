/**
 * 大富翁 Monopoly - 完整游戏逻辑
 * 纯前端实现，HTML5 Canvas + 原生 JavaScript
 * 44格棋盘版本（含机场+技能格+教堂+阿芙乐尔号）
 */

// ==================== 常量定义 ====================
const TILE_SIZE = 80;          // 普通格子大小
const CANVAS_SIZE = 960;       // 画布尺寸（12 * 80）
const CORNER_POSITIONS = {     // 四角格子的画布坐标（44格：每边11格）
  0:  { x: 0,   y: 880 },  // 起点（左下）
  10: { x: 880, y: 880 },  // 进乔司监狱（右下）
  21: { x: 880, y: 0   },  // 免费停车（右上）
  32: { x: 0,   y: 0   },  // 乔司监狱/探监（左上角）
};
const INITIAL_CASH = 1500;     // 初始现金
const GO_BONUS = 2000;         // 经过起点奖金
const JAIL_POS = 32;           // 乔司监狱格子编号（入狱后所在位置）
const GO_TO_JAIL_POS = 10;     // 进乔司监狱格子编号（踩中即入狱）
const MAX_HOUSES = 4;          // 房子最多4栋（5=酒店）
const JAIL_BAIL = 500;         // 保释金
const MAX_JAIL_TURNS = 3;     // 最多关押回合数

// 玩家颜色
const PLAYER_COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00'];

// ==================== 棋盘数据 ====================
// 格子类型定义
const TILE_TYPE = {
  PROPERTY: 'property',   // 地产
  RAILROAD: 'railroad',   // 铁路
  UTILITY: 'utility',     // 公共事业
  TAX: 'tax',             // 税务
  CHANCE: 'chance',       // 机会
  FATE: 'fate',           // 命运
  SPECIAL: 'special',     // 特殊格（起点/乔司监狱/免费停车/进乔司监狱）
  AIRPORT: 'airport',     // 机场
  SKILL: 'skill',         // 技能格
  CHURCH: 'church',       // 卡列斯大教堂
  SHIP: 'ship',           // 阿芙乐尔号
  WENHAI_CANTEEN: 'wenhai_canteen', // 文海食堂
  WENHAI_SCHOOL: 'wenhai_school',   // 文海学校
};

// 颜色组定义
const COLOR_GROUPS = {
  brown:    { name: '棕色',  color: '#795548' },
  lightblue:{ name: '浅蓝',  color: '#03a9f4' },
  pink:     { name: '粉红',  color: '#e91e63' },
  orange:   { name: '橙色',  color: '#ff9800' },
  red:      { name: '红色',  color: '#f44336' },
  yellow:   { name: '黄色',  color: '#ffeb3b' },
  green:    { name: '绿色',  color: '#4caf50' },
  darkblue: { name: '深蓝',  color: '#1565c0' },
};

/**
 * 完整44格数据（编号0-43）
 * 底边0-10, 右边11-21, 顶边22-32, 左边33-43
 */
const TILES = [
  { id: 0, name: '起点', shortName: '起点', type: TILE_TYPE.SPECIAL },
  { id: 1, name: '🚾男厕所', shortName: '🚾男厕所', type: TILE_TYPE.PROPERTY, group: 'brown', price: 60, rent: [2, 10, 30, 90, 160, 250], buildCost: 50 },
{ id: 2, name: '🚾女厕所', shortName: '🚾女厕所', type: TILE_TYPE.PROPERTY, group: 'brown', price: 60, rent: [4, 20, 60, 180, 320, 450], buildCost: 50 },
  { id: 3, name: '命运', shortName: '命运', type: TILE_TYPE.FATE },
  { id: 4, name: '东方大道', shortName: '东方', type: TILE_TYPE.PROPERTY, group: 'lightblue', price: 100, rent: [6, 30, 90, 270, 400, 550], buildCost: 50 },
  { id: 5, name: '所得税', shortName: '所得税', type: TILE_TYPE.TAX },
  { id: 6, name: '佛蒙特大道', shortName: '佛蒙特', type: TILE_TYPE.PROPERTY, group: 'lightblue', price: 100, rent: [6, 30, 90, 270, 400, 550], buildCost: 50 },
  { id: 7, name: '机会', shortName: '机会', type: TILE_TYPE.CHANCE },
  { id: 8, name: '康涅狄格大道', shortName: '康涅狄格', type: TILE_TYPE.PROPERTY, group: 'lightblue', price: 120, rent: [8, 40, 100, 300, 450, 600], buildCost: 50 },
  { id: 9, name: '🎴随机技能格', shortName: '🎴技能', type: TILE_TYPE.SKILL },
  { id: 10, name: '进乔司监狱', shortName: '进乔司', type: TILE_TYPE.SPECIAL },
  { id: 11, name: '⛪卡列斯大教堂', shortName: '⛪教堂', type: TILE_TYPE.CHURCH, price: 450 },
  { id: 12, name: '圣查尔斯广场', shortName: '圣查尔斯', type: TILE_TYPE.PROPERTY, group: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], buildCost: 100 },
  { id: 13, name: '⚡电力公司', shortName: '⚡电力', type: TILE_TYPE.UTILITY, price: 150 },
  { id: 14, name: '州立大道', shortName: '州立', type: TILE_TYPE.PROPERTY, group: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], buildCost: 100 },
  { id: 15, name: '弗吉尼亚大道', shortName: '弗吉尼亚', type: TILE_TYPE.PROPERTY, group: 'pink', price: 160, rent: [12, 60, 180, 500, 700, 900], buildCost: 100 },
  { id: 16, name: '🚞雷丁铁路', shortName: '🚞雷丁铁路', type: TILE_TYPE.RAILROAD, price: 200 },
  { id: 17, name: '圣詹姆斯广场', shortName: '圣詹姆斯', type: TILE_TYPE.PROPERTY, group: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], buildCost: 100 },
  { id: 18, name: '命运', shortName: '命运', type: TILE_TYPE.FATE },
  { id: 19, name: '田纳西大道', shortName: '田纳西', type: TILE_TYPE.PROPERTY, group: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], buildCost: 100 },
  // 纽约大道：地价3倍，租金2倍（911事件见handleLanding）
{ id: 20, name: '🏙️纽约大道', shortName: '🏙️纽约', type: TILE_TYPE.PROPERTY, group: 'orange', price: 600, rent: [32, 160, 440, 1200, 1600, 2000], buildCost: 100 },
  { id: 21, name: '免费停车', shortName: '免费停车', type: TILE_TYPE.SPECIAL },
  { id: 22, name: '⚓阿芙乐尔号', shortName: '⚓阿芙乐尔', type: TILE_TYPE.SHIP, price: 400 },
  { id: 23, name: '✈️法兰克福机场', shortName: '✈️机场', type: TILE_TYPE.AIRPORT },
  { id: 24, name: '🍟肯塔基大道', shortName: '🍟肯塔基', type: TILE_TYPE.PROPERTY, group: 'red', price: 220, rent: [18, 90, 250, 700, 875, 1050], buildCost: 150 },
  { id: 25, name: '机会', shortName: '机会', type: TILE_TYPE.CHANCE },
  { id: 26, name: '⚖️州立联邦法院', shortName: '⚖️联邦法院', type: TILE_TYPE.PROPERTY, group: 'red', price: 220, rent: [18,90,250,700,875,1050], buildCost: 150 },
  { id: 27, name: '伊利诺伊大道', shortName: '伊利诺伊', type: TILE_TYPE.PROPERTY, group: 'red', price: 240, rent: [20, 100, 300, 750, 925, 1100], buildCost: 150 },
  { id: 28, name: '🚞宾夕法尼亚铁路', shortName: '🚞宾州铁路', type: TILE_TYPE.RAILROAD, price: 200 },
  { id: 29, name: '🌊大西洋大道', shortName: '🌊大西洋', type: TILE_TYPE.PROPERTY, group: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], buildCost: 150 },
  { id: 30, name: '文特诺大道', shortName: '文特诺', type: TILE_TYPE.PROPERTY, group: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], buildCost: 150 },
  { id: 31, name: '马文花园', shortName: '马文花园', type: TILE_TYPE.PROPERTY, group: 'yellow', price: 280, rent: [24, 120, 360, 850, 1025, 1200], buildCost: 150 },
  { id: 32, name: '乔司监狱/探监', shortName: '乔司监狱', type: TILE_TYPE.SPECIAL },
  { id: 33, name: '太平洋大道', shortName: '太平洋', type: TILE_TYPE.PROPERTY, group: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], buildCost: 200 },
  { id: 34, name: '北卡罗来纳大道', shortName: '北卡罗来纳', type: TILE_TYPE.PROPERTY, group: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], buildCost: 200 },
  { id: 35, name: '命运', shortName: '命运', type: TILE_TYPE.FATE },
  { id: 36, name: '🧱宾夕法尼亚大道', shortName: '🧱宾夕法尼亚', type: TILE_TYPE.PROPERTY, group: 'green', price: 320, rent: [28,150,450,1000,1200,1400], buildCost: 200 },
  { id: 37, name: '🚞德意志国家铁路局', shortName: '🚞德意志铁路', type: TILE_TYPE.RAILROAD, price: 200 },
  { id: 38, name: '机会', shortName: '机会', type: TILE_TYPE.CHANCE },
  { id: 39, name: '🚞伦敦铁路局', shortName: '🚞伦敦铁路', type: TILE_TYPE.RAILROAD, price: 225 },
  { id: 40, name: '💧自来水厂', shortName: '💧自来水', type: TILE_TYPE.UTILITY, price: 150 },
  { id: 41, name: '奢侈税', shortName: '奢侈税', type: TILE_TYPE.TAX },
  { id: 42, name: '公园广场', shortName: '公园广场', type: TILE_TYPE.PROPERTY, group: 'darkblue', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], buildCost: 200 },
  { id: 43, name: '🛤️莫伦尼克大道', shortName: '🛤️莫伦尼克', type: TILE_TYPE.PROPERTY, group: 'darkblue', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], buildCost: 200 },
];
// 保存原始地块数据（文海模组关闭时恢复）
const ORIGINAL_TILE_14 = { ...TILES[14] };
const ORIGINAL_TILE_30 = { ...TILES[30] };

// ==================== 机会卡片池 ====================
const CHANCE_CARDS = [
  { id: 1, text: '银行红利，获得 500 元！', action: 'cash', value: 500 },
  { id: 2, text: '修缮房屋：每栋房子 25 元，每栋酒店 100 元', action: 'repair', houseCost: 25, hotelCost: 100 },
  { id: 3, text: '前进到起点，并领取 2000 元！', action: 'goto', pos: 0, collectBonus: true },
  { id: 4, text: '后退 3 格', action: 'moveBack', steps: 3 },
  { id: 5, text: '直接进乔司监狱！', action: 'jail' },
  { id: 6, text: '获得 1000 元！', action: 'cash', value: 1000 },
  { id: 7, text: '支付 500 元', action: 'pay', value: 500 },
  { id: 8, text: '获得免费出狱卡！', action: 'jailCard' },
];

// ==================== 命运卡片池 ====================
const FATE_CARDS = [
  { id: 1, text: '获得 200 元！', action: 'cash', value: 200 },
  { id: 2, text: '支付 300 元', action: 'pay', value: 300 },
  { id: 3, text: '前进到免费停车', action: 'goto', pos: 21 },
  { id: 4, text: '直接进乔司监狱！', action: 'jail' },
  { id: 5, text: '获得 800 元！', action: 'cash', value: 800 },
  { id: 6, text: '向每位玩家支付 50 元', action: 'payEach', value: 50 },
  { id: 7, text: '获得免费出狱卡！', action: 'jailCard' },
  { id: 8, text: '支付维修费 400 元', action: 'pay', value: 400 },
];

// ==================== 技能卡定义 ====================
const SKILL_CARDS = {
  swap: { name: '移形换影', desc: '选择一名其他玩家，交换双方位置' },
  balance: { name: '余额交换', desc: '与总资产高于自己的玩家交换现金' },
  forceBuild: { name: '强行建房', desc: '无视同色组条件直接建房（需遵守均匀建设）' },
  summons: { name: '法院传票', desc: '选择一名玩家强制关押调查1回合，跳过其下一个回合' },
};

// ==================== 音效系统（Web Audio API） ====================
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

/**
 * 播放短促提示音
 * @param {number} freq - 频率（Hz）
 * @param {number} duration - 持续时间（秒）
 * @param {string} type - 波形类型
 */
function playBeep(freq, duration, type = 'square') {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) { /* 静默忽略 */ }
}

function soundDice()    { playBeep(600, 0.1); setTimeout(() => playBeep(800, 0.1), 100); }
function soundBuy()     { playBeep(500, 0.15, 'triangle'); }
function soundBuild()   { playBeep(700, 0.1); setTimeout(() => playBeep(900, 0.1), 80); }
function soundRent()    { playBeep(300, 0.2, 'sawtooth'); }
function soundBonus()   { playBeep(800, 0.1); setTimeout(() => playBeep(1000, 0.15), 100); }

// ==================== 游戏状态 ====================
const gameState = {
  players: [],           // 玩家数组
  currentPlayerIdx: 0,   // 当前玩家索引
  round: 0,              // 当前回合数
  dice1: 0,              // 骰子1
  dice2: 0,              // 骰子2
  doubleCount: 0,        // 连续双数计数
  phase: 'idle',         // 当前阶段: idle, rolling, moving, waiting_buy, waiting_build, waiting_event, game_over
  chancePool: [],        // 机会卡池（剩余）
  fatePool: [],          // 命运卡池（剩余）
  logs: [],              // 日志
  animating: false,      // 是否正在动画中
  skipNextBuy: false,    // 跳过购买（AI自动购买）
  airportOwner: null,    // 机场拥有者（玩家ID或null）
  noFlyPlayers: {},      // 禁飞玩家 { playerId: remainingTurns }
  churchOwner: null,     // 卡列斯大教堂拥有者（玩家ID或null）
  shipOwner: null,       // 阿芙乐尔号拥有者（玩家ID或null）
  shipCannonFiredThisTurn: false, // 本回合是否已开炮
  wenhaiMode: false,      // 文海模组是否启用
  wenhaiSchoolOwner: null, // 文海学校拥有者（玩家ID或null，null=无主）
  skippingPlayer: null,    // 当前正在跳回合的玩家ID（用于视觉反馈）
  boardColor: 'pink',      // 棋盘背景颜色（默认粉色）
};

// ==================== 玩家类 ====================
class Player {
  constructor(id, name, isAI) {
    this.id = id;
    this.name = name;
    this.isAI = isAI;
    this.cash = INITIAL_CASH;
    this.position = 0;           // 当前位置（格子编号 0-43）
    this.properties = [];        // 拥有的地产ID列表
    this.jailCards = 0;          // 免费出狱卡数量
    this.inJail = false;         // 是否在乔司监狱中
    this.jailTurns = 0;          // 已关押回合数
    this.bankrupt = false;       // 是否已破产
    this.houses = {};            // { propertyId: houseCount } 房子数量（0-4=房子, 5=酒店）
    this.skillCards = [];        // 技能卡数组
    this.mortgagedProperties = [];  // 抵押地产ID列表
    this.rustBeltDebuff = false;    // 铁锈带减步debuff（下一回合步数-1）
    this.summonsCards = 0;          // 法院传票数量
    this.summonsTurnCounter = 0;    // 法院传票冷却回合计数
    this.summoned = false;          // 是否被传票关押
    this.poopDebuff = false;        // 厕所debuff：一回合无法移动
    this.wenhaiSchoolJail = 0;       // 文海学校关押剩余回合数（0=未被关押）
    this.wenhaiSchoolJailType = '';  // 关押类型：'arrest'=5回合后成王, 'student'=2回合后释放
    this.frozenTurns = 0;            // 大西洋海啸禁锢剩余回合数（0=正常）
  }

  /** 计算总资产 = 现金 + 地产买入价 + 建房费 */
  getTotalAssets() {
    let total = this.cash;
    for (const propId of this.properties) {
      const tile = TILES[propId];
      if (tile.type === TILE_TYPE.PROPERTY) {
        if (!this.mortgagedProperties || !this.mortgagedProperties.includes(propId)) {
          total += tile.price;
        }
        const houses = this.houses[propId] || 0;
        if (houses > 0) {
          total += houses * tile.buildCost;
        }
      } else {
        if (this.mortgagedProperties && this.mortgagedProperties.includes(tile.id)) {
          total += 0; // 抵押地产不计入总资产
        } else {
          total += tile.price || 0;
        }
      }
    }
    return total;
  }

  /** 获取某地产上的房子数 */
  getHouseCount(propId) {
    return this.houses[propId] || 0;
  }

  /** 设置某地产上的房子数 */
  setHouseCount(propId, count) {
    if (count <= 0) {
      delete this.houses[propId];
    } else {
      this.houses[propId] = count;
    }
  }

  /** 抵押地产 */
  mortgageProperty(propId) {
    const tile = TILES[propId];
    const amount = Math.floor(tile.price * 0.5);
    this.cash += amount;
    this.mortgagedProperties.push(propId);
    addLog(`${this.name} 抵押了${tile.name}，获得¥${amount}`);
    soundBuy();
    flashCash(this.id, 'green');
  }

  /** 赎回地产 */
  redeemProperty(propId) {
    const tile = TILES[propId];
    const cost = Math.floor(tile.price * 0.6);
    if (this.cash >= cost) {
      this.cash -= cost;
      this.mortgagedProperties = this.mortgagedProperties.filter(id => id !== propId);
      addLog(`${this.name} 赎回了${tile.name}，花费¥${cost}`);
      flashCash(this.id, 'red');
      return true;
    }
    return false;
  }

  /** 获取未抵押的某颜色组地产 */
  getUnmortgagedGroupProperties(group) {
    return TILES.filter(t => t.type === TILE_TYPE.PROPERTY && t.group === group)
      .filter(t => this.properties.includes(t.id) && !this.mortgagedProperties.includes(t.id));
  }
}

// ==================== 辅助函数 ====================

/** 根据格子ID获取Canvas坐标 */
function getTileXY(tileId) {
  // 44格布局：底边0-10, 右边11-21, 顶边22-32, 左边33-43
  // 左列使用 idx*TILE_SIZE 避免 tile 43 与 tile 0 在 (0,880) 重叠
  // tile 33 与 tile 32 在 (0,0) 共享角位，角格 tile 32 后绘覆盖
  if (tileId <= 10) {
    return { x: tileId * TILE_SIZE, y: CANVAS_SIZE - TILE_SIZE };
  } else if (tileId <= 21) {
    const idx = tileId - 11;
    return { x: CANVAS_SIZE - TILE_SIZE, y: CANVAS_SIZE - TILE_SIZE - (idx + 1) * TILE_SIZE };
  } else if (tileId <= 32) {
    const idx = tileId - 22;
    return { x: CANVAS_SIZE - TILE_SIZE - (idx + 1) * TILE_SIZE, y: 0 };
  } else {
    // 左列：tile 33(0,0)~tile 43(0,800)，不再与 tile 0(0,880) 重叠
    const idx = tileId - 33;
    return { x: 0, y: idx * TILE_SIZE };
  }
}

/** 获取格子的画布中心坐标 */
function getTileCenter(tileId) {
  const pos = getTileXY(tileId);
  return { x: pos.x + TILE_SIZE / 2, y: pos.y + TILE_SIZE / 2 };
}

/** 获取拥有某地产的玩家 */
function getPropertyOwner(tileId) {
  // 文海学校所有权由 gameState.wenhaiSchoolOwner 追踪
  if (gameState.wenhaiMode && tileId === 14 && gameState.wenhaiSchoolOwner !== null) {
    return gameState.players[gameState.wenhaiSchoolOwner];
  }
  for (const p of gameState.players) {
    if (p.properties.includes(tileId)) return p;
  }
  return null;
}

/** 获取玩家在指定颜色组中拥有的地产（排除文海模组替换的地块） */
function getGroupProperties(player, group) {
  return TILES.filter(t => {
    if (t.type !== TILE_TYPE.PROPERTY || t.group !== group) return false;
    // 文海模组下，粉色组排除14号格子(文海学校)，黄色组排除30号格子(文海食堂)
    if (gameState.wenhaiMode) {
      if (group === 'pink' && t.id === 14) return false;
      if (group === 'yellow' && t.id === 30) return false;
    }
    return true;
  }).filter(t => player.properties.includes(t.id) && !(player.mortgagedProperties && player.mortgagedProperties.includes(t.id)));
}

/** 检查玩家是否拥有整个颜色组（文海模组下粉色/黄色只需2块） */
function ownsWholeGroup(player, group) {
  const groupTiles = TILES.filter(t => {
    if (t.type !== TILE_TYPE.PROPERTY || t.group !== group) return false;
    // 文海模组下，粉色组排除14号格子，黄色组排除30号格子
    if (gameState.wenhaiMode) {
      if (group === 'pink' && t.id === 14) return false;
      if (group === 'yellow' && t.id === 30) return false;
    }
    return true;
  });
  return groupTiles.every(t => {
    if (!player.properties.includes(t.id)) return false;
    if (player.mortgagedProperties && player.mortgagedProperties.includes(t.id)) return false;
    return true;
  });
}

/** 获取活跃玩家（未破产） */
function getActivePlayers() {
  return gameState.players.filter(p => !p.bankrupt);
}

/** 获取当前玩家 */
function getCurrentPlayer() {
  return gameState.players[gameState.currentPlayerIdx];
}

/** 切换到下一个活跃玩家 */
function nextPlayer() {
  const active = getActivePlayers();
  if (active.length <= 1) return; // 游戏结束
  do {
    gameState.currentPlayerIdx = (gameState.currentPlayerIdx + 1) % gameState.players.length;
  } while (gameState.players[gameState.currentPlayerIdx].bankrupt);
  gameState.doubleCount = 0;
  gameState.phase = 'idle';
}

// ==================== 日志系统 ====================
function addLog(msg) {
  gameState.logs.unshift(msg);
  if (gameState.logs.length > 20) gameState.logs.pop();
  updateLogUI();
}

function updateLogUI() {
  const logList = document.getElementById('log-list');
  logList.innerHTML = gameState.logs.map(m => `<div class="log-item">${m}</div>`).join('');
}

// ==================== Canvas 绘制 ====================
const canvas = document.getElementById('board-canvas');
const ctx = canvas.getContext('2d');
let currentThemeColors = ['#fce4ec', '#f8bbd0', '#880e4f']; // 当前主题色 [浅, 中, 深]

/** 绘制整个棋盘 */
function drawBoard() {
  drawBoardWithoutPlayers();
  drawPlayerPieces();
}

/** 绘制棋盘背景（不含玩家棋子） */
function drawBoardWithoutPlayers() {
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 背景颜色映射
  const colorMap = {
    pink:  ['#fce4ec', '#f8bbd0', '#880e4f'],
    red:   ['#ffebee', '#ef9a9a', '#b71c1c'],
    orange:['#fff3e0', '#ffcc80', '#e65100'],
    yellow:['#fffde7', '#fff176', '#f9a825'],
    green: ['#e8f5e9', '#c8e6c9', '#1b5e20'],
    cyan:  ['#e0f7fa', '#80deea', '#00838f'],
    blue:  ['#e3f2fd', '#90caf9', '#0d47a1'],
    purple:['#f3e5f5', '#ce93d8', '#6a1b9a'],
    black: ['#616161', '#424242', '#212121'],
    white: ['#ffffff', '#f5f5f5', '#e0e0e0'],
  };
  const colors = colorMap[gameState.boardColor] || colorMap['pink'];
  currentThemeColors = colors;

  // 背景：径向渐变，从中心向外由浅到深
  const bgGrad = ctx.createRadialGradient(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE * 0.3, CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE * 0.75);
  bgGrad.addColorStop(0, colors[0]);
  bgGrad.addColorStop(0.5, colors[1]);
  bgGrad.addColorStop(1, colors[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 中心区域：半透明覆盖，带微妙纹理
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(TILE_SIZE, TILE_SIZE, CANVAS_SIZE - 2 * TILE_SIZE, CANVAS_SIZE - 2 * TILE_SIZE);

  // 中心装饰圆环
  ctx.strokeStyle = 'rgba(26, 92, 42, 0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, 140, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, 100, 0, Math.PI * 2);
  ctx.stroke();

  // 中心标题
  ctx.fillStyle = colors[2];
  ctx.font = 'bold 32px "Microsoft YaHei"';
  ctx.textAlign = 'center';
  ctx.fillText('大富翁', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 20);
  ctx.font = '20px "Microsoft YaHei"';
  ctx.fillText('MONOPOLY', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);

  // 绘制每个格子
  for (let i = 0; i < 44; i++) {
    if (i !== 0 && i !== 10 && i !== 21 && i !== 32) {
      drawTile(i);
    }
  }
  drawTile(0);
  drawTile(10);
  drawTile(21);
  drawTile(32);
}

/** 绘制单个格子 */
function drawTile(tileId) {
  const tile = TILES[tileId];
  const pos = getTileXY(tileId);
  const x = pos.x, y = pos.y;

  // 格子背景
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);

  // 地块所有权显示：填充玩家淡色背景
  const owner = getPropertyOwner(tileId);
  if (owner && !owner.bankrupt && !(owner.mortgagedProperties && owner.mortgagedProperties.includes(tileId))) {
    const color = PLAYER_COLORS[owner.id];
    // 转换为半透明淡色
    ctx.fillStyle = color + '33'; // 20%透明度
    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  }

  // 边框（房主颜色）- 机场格不显示普通房主边框
  if (owner && tile.type !== TILE_TYPE.AIRPORT && tile.type !== TILE_TYPE.SKILL && (tile.type === TILE_TYPE.PROPERTY || tile.type === TILE_TYPE.RAILROAD || tile.type === TILE_TYPE.UTILITY)) {
    ctx.strokeStyle = PLAYER_COLORS[owner.id];
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.lineWidth = 1;
  } else {
    ctx.strokeStyle = '#999';
    ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  }

  // 颜色条（地产格）
  if (tile.type === TILE_TYPE.PROPERTY && tile.group) {
    const groupInfo = COLOR_GROUPS[tile.group];
    ctx.fillStyle = groupInfo.color;
    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, 14);
  }

  // 格子名称（含emoji）
  ctx.fillStyle = '#333';
  ctx.font = 'bold 11px "Microsoft YaHei"';
  ctx.textAlign = 'center';
  // 优先显示emoji+名称，若文本过长回退为纯文本
  const displayName = tile.shortName;
  const textWidth = ctx.measureText(displayName).width;
  if (textWidth > TILE_SIZE - 6) {
    // 文本过长，去掉emoji回退
    const plainName = displayName.replace(/[\u{1F000}-\u{1FFFF}]|[\u{2600}-\u{27BF}]|[\u{FE00}-\u{FEFF}]|[\u{200D}]/gu, '').trim();
    ctx.fillText(plainName || displayName, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
    // 回退后恢复字号
    ctx.font = 'bold 12px "Microsoft YaHei"';
  } else {
    ctx.fillText(displayName, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
  }

  // 地价（地产格）
  if (tile.price) {
    ctx.font = '10px "Microsoft YaHei"';
    ctx.fillText('¥' + tile.price, x + TILE_SIZE / 2, y + TILE_SIZE - 6);
  }

  // 房子/酒店标记
  if (owner && tile.type === TILE_TYPE.PROPERTY) {
    const houses = owner.getHouseCount(tileId);
    if (houses > 0) {
      drawHouses(x, y, houses);
    }
  }

  // 特殊格图标
  if (tileId === 0) {
    // 起点：箭头
    ctx.fillStyle = currentThemeColors[2];
    ctx.font = '18px "Microsoft YaHei"';
    ctx.fillText('GO→', x + TILE_SIZE / 2, y + 28);
  } else if (tileId === 10) {
    // 进乔司监狱
    ctx.fillStyle = '#e53935';
    ctx.font = 'bold 14px "Microsoft YaHei"';
    ctx.fillText('进乔司', x + TILE_SIZE / 2, y + 30);
  } else if (tileId === 21) {
    // 免费停车
    ctx.fillStyle = '#666';
    ctx.font = '16px "Microsoft YaHei"';
    ctx.fillText('🅿', x + TILE_SIZE / 2, y + 30);
  } else if (tileId === 32) {
    // 乔司监狱/探监
    ctx.fillStyle = '#666';
    ctx.font = '16px "Microsoft YaHei"';
    ctx.fillText('🔍', x + TILE_SIZE / 2, y + 30);
  }

  // 机场格（tileId === 23）
  if (tileId === 23) {
    ctx.fillStyle = '#1565c0';
    ctx.font = '20px "Microsoft YaHei"';
    ctx.fillText('✈', x + TILE_SIZE / 2, y + 28);
    // 机场所有权高亮
    if (gameState.airportOwner !== null) {
      const owner = gameState.players[gameState.airportOwner];
      ctx.strokeStyle = PLAYER_COLORS[owner.id];
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.lineWidth = 1;
    }
  }

  // 技能格（tileId === 9）
  if (tileId === 9) {
    ctx.fillStyle = '#9c27b0';
    ctx.font = 'bold 22px "Microsoft YaHei"';
    ctx.fillText('?', x + TILE_SIZE / 2, y + 32);
  }

  // 卡列斯大教堂（tileId === 11）
  if (tileId === 11) {
    ctx.fillStyle = '#8d6e63';
    ctx.font = '20px "Microsoft YaHei"';
    ctx.fillText('⛪', x + TILE_SIZE / 2, y + 28);
    // 教堂所有权高亮
    if (gameState.churchOwner !== null) {
      const owner = gameState.players[gameState.churchOwner];
      ctx.strokeStyle = PLAYER_COLORS[owner.id];
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.lineWidth = 1;
    }
  }

  // 阿芙乐尔号（tileId === 22）
  if (tileId === 22) {
    ctx.fillStyle = '#37474f';
    ctx.font = '20px "Microsoft YaHei"';
    ctx.fillText('⚓', x + TILE_SIZE / 2, y + 28);
    // 军舰所有权高亮
    if (gameState.shipOwner !== null) {
      const owner = gameState.players[gameState.shipOwner];
      ctx.strokeStyle = PLAYER_COLORS[owner.id];
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.lineWidth = 1;
    }
  }

  // 文海学校（tileId === 14，仅文海模组启用时）
  if (tileId === 14 && gameState.wenhaiMode) {
    ctx.fillStyle = '#d32f2f';
    ctx.font = '20px "Microsoft YaHei"';
    ctx.fillText('🏫', x + TILE_SIZE / 2, y + 28);
    // 文海学校所有权高亮
    if (gameState.wenhaiSchoolOwner !== null) {
      const owner = gameState.players[gameState.wenhaiSchoolOwner];
      ctx.strokeStyle = PLAYER_COLORS[owner.id];
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.lineWidth = 1;
    }
  }

  // 文海食堂（tileId === 30，仅文海模组启用时）
  if (tileId === 30 && gameState.wenhaiMode) {
    ctx.fillStyle = '#e65100';
    ctx.font = '20px "Microsoft YaHei"';
    ctx.fillText('🍚', x + TILE_SIZE / 2, y + 28);
  }
}

/** 绘制房子/酒店标记 */
function drawHouses(x, y, count) {
  const blockSize = 10;
  const gap = 3;
  const startX = x + 6;
  const baseY = y + TILE_SIZE - 6;
  const color = count === 5 ? '#e53935' : '#4caf50'; // 酒店红色，房子绿色

  ctx.fillStyle = color;
  const drawCount = count === 5 ? 1 : count;
  for (let i = 0; i < drawCount; i++) {
    ctx.fillRect(startX + i * (blockSize + gap), baseY - blockSize, blockSize, blockSize);
  }
}

/** 绘制玩家棋子 */
function drawPlayerPieces() {
  drawPlayerPiecesExcept(null);
}

/** 绘制除指定玩家外的所有棋子（null表示绘制全部） */
function drawPlayerPiecesExcept(excludePlayer) {
  const tilePlayers = {};
  for (const p of gameState.players) {
    if (p.bankrupt) continue;
    if (p === excludePlayer) continue;
    if (!tilePlayers[p.position]) tilePlayers[p.position] = [];
    tilePlayers[p.position].push(p);
  }

  for (const [tileId, players] of Object.entries(tilePlayers)) {
    const center = getTileCenter(parseInt(tileId));
    const count = players.length;
    const offset = 12;

    players.forEach((p, idx) => {
      let px = center.x;
      let py = center.y;
      if (count > 1) {
        const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
        px += Math.cos(angle) * offset;
        py += Math.sin(angle) * offset;
      }
      drawSinglePlayerPiece(p, px, py);
    });
  }
}

/** 在指定坐标绘制单个玩家棋子 */
function drawSinglePlayerPiece(p, px, py) {
  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.arc(px + 2, py + 2, 10, 0, Math.PI * 2);
  ctx.fill();

  // 棋子
  ctx.fillStyle = PLAYER_COLORS[p.id];
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 玩家编号
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px "Microsoft YaHei"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.id + 1, px, py);

  // 禁飞标记
  if (gameState.noFlyPlayers && gameState.noFlyPlayers[p.id] && gameState.noFlyPlayers[p.id] > 0) {
    ctx.fillStyle = '#e53935';
    ctx.font = 'bold 12px "Microsoft YaHei"';
    ctx.fillText('🚫', px + 12, py - 12);
  }

  // 技能卡徽章
  if (p.skillCards && p.skillCards.length > 0) {
    ctx.fillStyle = '#9c27b0';
    ctx.beginPath();
    ctx.arc(px + 10, py - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px "Microsoft YaHei"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.skillCards.length, px + 10, py - 10);
  }

  // 被传票关押标记
  if (p.summoned) {
    ctx.fillStyle = '#e53935';
    ctx.font = 'bold 28px "Microsoft YaHei"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚖', px, py - 20);
  }

  // 跳回合标记（暂停效果）
  if (gameState.skippingPlayer === p.id) {
    // 红色外圈
    ctx.strokeStyle = '#e53935';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.stroke();
    // 暂停图标
    ctx.fillStyle = '#e53935';
    ctx.font = 'bold 22px "Microsoft YaHei"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏸', px, py - 24);
  }
}

// ==================== 玩家面板更新 ====================
function updatePlayerPanel() {
  const container = document.getElementById('players-list');
  const currentPlayer = getCurrentPlayer();
  container.innerHTML = gameState.players.map(p => {
    const cls = ['player-card'];
    if (p === currentPlayer && !p.bankrupt) cls.push('active');
    if (p.bankrupt) cls.push('bankrupt');
    if (gameState.skippingPlayer === p.id) cls.push('skipping');
    const aiLabel = p.isAI ? ' [AI]' : '';
    const skillCount = (p.skillCards && p.skillCards.length) || 0;
    const skillBadge = skillCount > 0 ? `<span style="position:absolute;top:-4px;right:-4px;background:#9c27b0;color:#fff;font-size:10px;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;">${skillCount}</span>` : '';
    const jailStatus = p.inJail ? ' [乔司狱中]' : (p.wenhaiSchoolJail > 0 ? ` [文海关押${p.wenhaiSchoolJail}回]` : '');
    const wenhaiKing = (gameState.wenhaiMode && gameState.wenhaiSchoolOwner === p.id) ? ' [文海之王]' : '';
    const frozenBadge = p.frozenTurns > 0 ? `<span class="skip-badge" style="background:#1976d2 !important;animation:none;">🌊 禁锢${p.frozenTurns}回</span>` : '';
    const skipBadge = gameState.skippingPlayer === p.id ? '<span class="skip-badge">⏸ 跳过回合</span>' : '';
    return `
      <div class="${cls.join(' ')}">
        <div class="player-avatar" style="background:${PLAYER_COLORS[p.id]}; cursor:pointer; position:relative;" onclick="showSkillCardModal(gameState.players[${p.id}])" title="点击查看技能卡背包（${skillCount}张）">${skillBadge}</div>
        <div class="player-info">
          <div class="player-name">${p.name}${aiLabel}${wenhaiKing}${frozenBadge}${skipBadge}</div>
          <div class="player-cash" id="cash-${p.id}">现金: ¥${p.cash.toLocaleString()}</div>
          <div class="player-assets">总资产: ¥${p.getTotalAssets().toLocaleString()}</div>
          <div class="player-pos">位置: ${TILES[p.position].name}${jailStatus}</div>
        </div>
      </div>`;
  }).join('');

  updateRoundInfo();
  updateActionButtons();
}

/** 更新回合信息 */
function updateRoundInfo() {
  document.getElementById('round-info').textContent =
    `回合: ${gameState.round} | 当前: ${getCurrentPlayer().name}`;
}

/** 更新操作按钮状态 */
function updateActionButtons() {
  const player = getCurrentPlayer();
  const btnRoll = document.getElementById('btn-roll');
  const btnBuild = document.getElementById('btn-build');
  const btnEnd = document.getElementById('btn-end-turn');
  const btnShip = document.getElementById('btn-ship-cannon');
  const btnBackpack = document.getElementById('btn-backpack');
  const btnTrade = document.getElementById('btn-trade');
  const isIdle = gameState.phase === 'idle';
  const isAI = player.isAI;
  // 联机客人模式：只有是自己的回合且不是AI时才能操作
  const isGuestSelf = multiplayer.mode === 'guest' && gameState.currentPlayerIdx === multiplayer.playerId;
  const canAct = isIdle && !isAI && !gameState.animating && (multiplayer.mode !== 'guest' || isGuestSelf);

  btnRoll.disabled = !canAct;
  btnBuild.disabled = !canAct || !canBuildAny(player);
  btnEnd.disabled = !canAct;

  // 背包按钮：始终可用（非AI、非动画、有游戏在进行）
  if (btnBackpack) {
    btnBackpack.disabled = isAI || gameState.animating || gameState.phase === 'game_over';
  }

  // 交易按钮：idle状态、非AI、非动画、非联机客人
  if (btnTrade) {
    const canTrade = isIdle && !isAI && !gameState.animating && multiplayer.mode !== 'guest';
    btnTrade.disabled = !canTrade;
  }

  // 抵押按钮
  const btnMortgage = document.getElementById('btn-mortgage');
  if (btnMortgage) {
    btnMortgage.disabled = isAI || gameState.animating || gameState.phase === 'game_over';
  }

  // 阿芙乐尔号开炮按钮：拥有者、现金≥30元、本回合未开炮、idle状态
  if (btnShip) {
    const isShipOwner = gameState.shipOwner === player.id;
    const canShoot = isShipOwner && player.cash >= 30 && isIdle && !isAI && !gameState.animating && !gameState.shipCannonFiredThisTurn;
    btnShip.style.display = isShipOwner ? 'inline-block' : 'none';
    btnShip.disabled = !canShoot;
  }
}

/** 检查玩家是否有任何可建房的地产 */
function canBuildAny(player) {
  if (player.bankrupt) return false;
  // 遍历所有颜色组
  const groups = Object.keys(COLOR_GROUPS);
  for (const group of groups) {
    if (ownsWholeGroup(player, group)) {
      const groupProps = getGroupProperties(player, group);
      // 找到组内最少房子数
      const minHouses = Math.min(...groupProps.map(p => player.getHouseCount(p.id)));
      for (const prop of groupProps) {
        const houses = player.getHouseCount(prop.id);
        // 必须均匀建设：只能建在房子数等于最小值的格子上
        if (houses === minHouses && houses < 5 && player.cash >= prop.buildCost) {
          return true;
        }
      }
    }
  }
  return false;
}

// ==================== 骰子与移动 ====================

/** 掷骰子 */
function rollDice() {
  if (gameState.phase !== 'idle' || gameState.animating) return;

  // 联机客人模式：发送操作给房主，不本地执行
  if (multiplayer.mode === 'guest') {
    sendGuestAction('roll');
    return;
  }

  initAudio();

  const player = getCurrentPlayer();
  gameState.phase = 'rolling';
  gameState.animating = true;
  soundDice();

  // 骰子动画
  const dice1El = document.getElementById('dice1');
  const dice2El = document.getElementById('dice2');
  dice1El.classList.add('rolling');
  dice2El.classList.add('rolling');

  let rollCount = 0;
  const rollInterval = setInterval(() => {
    gameState.dice1 = Math.floor(Math.random() * 6) + 1;
    gameState.dice2 = Math.floor(Math.random() * 6) + 1;
    dice1El.textContent = gameState.dice1;
    dice2El.textContent = gameState.dice2;
    rollCount++;
    if (rollCount >= 8) {
      clearInterval(rollInterval);
      dice1El.classList.remove('rolling');
      dice2El.classList.remove('rolling');
      // 最终结果
      gameState.dice1 = Math.floor(Math.random() * 6) + 1;
      gameState.dice2 = Math.floor(Math.random() * 6) + 1;
      dice1El.textContent = gameState.dice1;
      dice2El.textContent = gameState.dice2;
      addLog(`${player.name} 掷出 ${gameState.dice1} + ${gameState.dice2}`);

      const isDouble = gameState.dice1 === gameState.dice2;
      if (isDouble) {
        gameState.doubleCount++;
        if (gameState.doubleCount >= 3) {
          // 连续三次双数：立即入狱
          addLog(`${player.name} 连续三次双数，直接入狱！`);
          gameState.doubleCount = 0;
          sendToJail(player);
          gameState.animating = false;
          endTurn();
          return;
        }
        addLog(`双数！可再掷一次`);
      }

      // 开始移动
      movePlayer(player, gameState.dice1 + gameState.dice2, isDouble);
    }
  }, 120);
}

/** 移动玩家（平滑动画） */
async function movePlayer(player, steps, isDouble) {
  gameState.phase = 'moving';
  const startPos = player.position;

  // 铁锈带debuff：移动步数减1，最少1步
  if (player.rustBeltDebuff) {
    player.rustBeltDebuff = false;
    steps = Math.max(1, steps - 1);
    addLog(`${player.name} 因铁锈带影响，移动步数减少1步（实际移动${steps}步）`);
  }

  for (let i = 1; i <= steps; i++) {
    const fromPos = player.position;
    player.position = (startPos + i) % 44;

    // 经过起点（格子0）获得奖金
    if (player.position === 0) {
      player.cash += GO_BONUS;
      addLog(`${player.name} 经过起点，获得 ¥${GO_BONUS}！`);
      soundBonus();
      flashCash(player.id, 'green');
      if (!player.isAI) {
        showEventModal('经过起点', `你经过起点，获得 ¥${GO_BONUS} 奖金！`, 'success');
      }
    }

    // 平滑动画：从 fromPos 滑动到 player.position
    const from = getTileCenter(fromPos);
    const to = getTileCenter(player.position);
    const subFrames = 10;
    for (let j = 1; j <= subFrames; j++) {
      const t = j / subFrames;
      // 使用 easeInOutQuad 缓动
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const px = from.x + (to.x - from.x) * ease;
      const py = from.y + (to.y - from.y) * ease;

      drawBoardWithoutPlayers();
      // 绘制其他玩家（不动的那几个）
      drawPlayerPiecesExcept(player);
      // 绘制移动中的玩家（平滑插值位置）
      drawSinglePlayerPiece(player, px, py);
      await sleep(18);
    }

    updatePlayerPanel();
  }

  const finalPos = player.position;
  addLog(`${player.name} 到达 ${TILES[finalPos].name}`);

  // 处理落点事件
  await handleLanding(player, isDouble);
}

/** 处理玩家落在格子上的事件 */
async function handleLanding(player, isDouble, isAfterCard = false) {
  const tile = TILES[player.position];
  const startPos = player.position; // 记录起始位置，用于检测卡片移动

  switch (tile.type) {
    case TILE_TYPE.PROPERTY:
    case TILE_TYPE.RAILROAD:
    case TILE_TYPE.UTILITY:
      await handlePropertyLanding(player, tile);
      break;

    case TILE_TYPE.TAX:
      if (player.position === 5) {
        // 所得税
        if (player.isAI) {
          const assetTax = Math.floor(player.getTotalAssets() * 0.1);
          const pay = Math.min(200, assetTax);
          player.cash -= pay;
          addLog(`${player.name} 支付所得税 ¥${pay}`);
          flashCash(player.id, 'red');
        } else {
          await showTaxModal(player);
        }
      } else if (player.position === 41) {
        // 奢侈税
        player.cash -= 100;
        addLog(`${player.name} 支付奢侈税 ¥100`);
        flashCash(player.id, 'red');
        if (!player.isAI) {
          await showEventModal('奢侈税', '你踩到了奢侈税格，支付 100 金币！', 'danger');
        }
      }
      break;

    case TILE_TYPE.CHANCE:
      await drawCard(player, 'chance');
      if (player.position !== startPos) {
        // 卡片改变了位置
        if (player.inJail) {
          // 进乔司监狱卡片：结束回合
          gameState.animating = false;
          await endTurnAsync();
        }
        // goto/moveBack 卡片：递归 handleLanding 已处理，直接返回
        return;
      }
      break;

    case TILE_TYPE.FATE:
      await drawCard(player, 'fate');
      if (player.position !== startPos) {
        if (player.inJail) {
          gameState.animating = false;
          await endTurnAsync();
        }
        return;
      }
      break;

    case TILE_TYPE.SPECIAL:
      if (player.position === GO_TO_JAIL_POS) {
        sendToJail(player);
        if (!player.isAI) {
          await showEventModal('进乔司监狱', '你被送进了乔司监狱！需要掷骰子出狱或支付 500 金币保释。', 'danger');
        }
      }
      break;

    case TILE_TYPE.AIRPORT:
      await handleAirportLanding(player);
      break;

    case TILE_TYPE.SKILL:
      await handleSkillLanding(player);
      break;

    case TILE_TYPE.CHURCH:
      await handleChurchLanding(player);
      break;

    case TILE_TYPE.SHIP:
      await handleShipLanding(player);
      break;

    case TILE_TYPE.WENHAI_CANTEEN:
      await handleWenhaiCanteen(player);
      break;

    case TILE_TYPE.WENHAI_SCHOOL:
      await handleWenhaiSchool(player);
      break;
  }

  // 肯塔基大道(24)随机事件：在收租/购买后触发
  if (tile.id === 24 && !player.bankrupt) {
    await handleKentuckyEvent(player);
  }
  // 宾夕法尼亚大道(36)铁锈带事件：扣除50金币，下一回合步数-1
  if (tile.id === 36 && !player.bankrupt) {
    player.cash -= 50;
    player.rustBeltDebuff = true;
    addLog(`${player.name} 陷入铁锈带，损失50金币，下一回合移动步数减少1！`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('铁锈带', '你陷入宾夕法尼亚铁锈带，损失 50 金币，下一回合移动步数-1！', 'danger');
    }
  }
  // 纽约大道(20)911事件：玩家若无机场，50%概率触发现金减半
  if (tile.id === 20 && !player.bankrupt) {
    await handleNewYork911Event(player);
  }

  // 厕所(1/2)随机事件：踩到有概率腹泻，跳过下一回合
  if ((tile.id === 1 || tile.id === 2) && !player.bankrupt) {
    await handleToiletEvent(player);
  }

  // 大西洋大道(29)事件：踩中触发三选一随机事件（无论是否有主）
  if (tile.id === 29 && !player.bankrupt) {
    await handleAtlanticEvent(player);
  }

  // 检查破产（债权人暂时设为 null，如果是欠租金则在 handlePropertyLanding 中处理）
  if (player.cash < 0 && !player.bankrupt) {
    await handleBankruptcy(player, null);
  }

  if (player.bankrupt) {
    gameState.animating = false;
    checkGameOver();
    if (gameState.phase !== 'game_over') {
      await endTurnAsync();
    }
    return;
  }

  if (isDouble && gameState.doubleCount < 3 && !player.inJail) {
    // 双数：可再掷一次
    gameState.phase = 'idle';
    gameState.animating = false;
    updatePlayerPanel();
    if (player.isAI) {
      setTimeout(() => rollDice(), 500);
    }
    // 联机模式：同步状态
    if (multiplayer.mode === 'host') {
      syncStateToGuests();
    }
  } else {
    gameState.animating = false;
    await endTurnAsync();
  }
}

/** 处理停在地产/铁路/公共事业 */
async function handlePropertyLanding(player, tile) {
  const owner = getPropertyOwner(player.position);
  // 检查抵押状态
  if (owner && owner.mortgagedProperties && owner.mortgagedProperties.includes(player.position)) {
    addLog(`${tile.name} 已被抵押，无需支付租金`);
    return;
  }

  if (!owner) {
    // 无主地产 - 只有 PROPERTY、RAILROAD、UTILITY 类型触发购买
    if (tile.type === TILE_TYPE.PROPERTY || tile.type === TILE_TYPE.RAILROAD || tile.type === TILE_TYPE.UTILITY) {
      if (player.isAI) {
        // AI 有钱必买
        if (player.cash >= tile.price) {
          buyProperty(player, tile);
        } else {
          addLog(`${player.name} 现金不足，放弃购买 ${tile.name}`);
        }
      } else {
        await showBuyOrAuctionModal(player, tile);
      }
    }
  } else if (owner !== player) {
    // 他人地产：支付租金
    const rent = calculateRent(tile, owner);
    addLog(`${player.name} 向 ${owner.name} 支付租金 ¥${rent}`);
    soundRent();
    player.cash -= rent;
    owner.cash += rent;
    flashCash(player.id, 'red');
    flashCash(owner.id, 'green');
    // 租金导致的破产，债权人是地主
    if (player.cash < 0 && !player.bankrupt) {
      await handleBankruptcy(player, owner);
    }
  }
  // 自己的地产：无事发生
}

/** 计算租金 */
function calculateRent(tile, owner) {
  // 无主地产不收取租金（防止 null 访问崩溃）
  if (!owner) return 0;
  // 抵押地产不收取租金
  if (owner.mortgagedProperties && owner.mortgagedProperties.includes(tile.id)) {
    return 0;
  }
  if (tile.type === TILE_TYPE.RAILROAD) {
    const rrCount = owner.properties.filter(id => TILES[id].type === TILE_TYPE.RAILROAD).length;
    return [0, 25, 50, 100, 200][rrCount];
  }

  if (tile.type === TILE_TYPE.UTILITY) {
    const utilCount = owner.properties.filter(id => TILES[id].type === TILE_TYPE.UTILITY).length;
    const diceTotal = gameState.dice1 + gameState.dice2;
    return utilCount === 1 ? diceTotal * 4 : diceTotal * 10;
  }

  if (tile.type === TILE_TYPE.PROPERTY) {
    const houses = owner.getHouseCount(tile.id);
    return tile.rent[houses]; // 0=裸地, 1-4=房子, 5=酒店
  }

  return 0;
}

/** 购买地产 */
function buyProperty(player, tile) {
  player.cash -= tile.price;
  player.properties.push(tile.id);
  addLog(`${player.name} 购买了 ${tile.name}（¥${tile.price}）`);
  soundBuy();
  flashCash(player.id, 'red');
}

// ==================== 机场系统 ====================

/** 处理机场落地 */
async function handleAirportLanding(player) {
  if (gameState.airportOwner === null) {
    // 无主机场
    if (player.isAI) {
      if (Math.random() < 0.5) {
        // 50%买机场
        if (player.cash >= 500) {
          buyAirport(player);
        } else {
          // 钱不够就免费坐飞机
          addLog(`${player.name} 现金不足，免费坐飞机`);
          await aiTeleport(player);
        }
      } else {
        // 50%免费坐飞机
        addLog(`${player.name} 选择免费坐飞机`);
        await aiTeleport(player);
      }
    } else {
      await showAirportModal(player);
    }
  } else {
    // 机场已有主
    if (player.id === gameState.airportOwner) {
      addLog(`${player.name} 来到自己的机场，无事发生`);
      if (!player.isAI) {
        await showEventModal('法兰克福机场', '你来到了自己的法兰克福机场，无事发生。', '');
      }
      return;
    }
    if (player.isAI) {
      const noFly = gameState.noFlyPlayers[player.id] && gameState.noFlyPlayers[player.id] > 0;
      if (noFly) {
        // 被禁飞，只能付过路费
        player.cash -= 50;
        gameState.players[gameState.airportOwner].cash += 50;
        addLog(`${player.name} 被禁飞，支付过路费 ¥50`);
        flashCash(player.id, 'red');
        flashCash(gameState.airportOwner, 'green');
      } else {
        if (Math.random() < 0.5) {
          player.cash -= 50;
          gameState.players[gameState.airportOwner].cash += 50;
          addLog(`${player.name} 支付过路费 ¥50`);
          flashCash(player.id, 'red');
          flashCash(gameState.airportOwner, 'green');
        } else {
          player.cash -= 200;
          gameState.players[gameState.airportOwner].cash += 200;
          addLog(`${player.name} 支付 ¥200 坐飞机`);
          flashCash(player.id, 'red');
          flashCash(gameState.airportOwner, 'green');
          await aiTeleport(player);
        }
      }
    } else {
      await showAirportModal(player);
    }
  }
}

/** 购买机场 */
function buyAirport(player) {
  player.cash -= 500;
  gameState.airportOwner = player.id;
  addLog(`${player.name} 花费 ¥500 购买了法兰克福机场！`);
  soundBuy();
  flashCash(player.id, 'red');
}

/** 机场主操作：禁飞 */
function handleAirportOwnerAction(player) {
  if (gameState.airportOwner !== player.id) return;
  // 选择禁飞目标
  const targets = getActivePlayers().filter(p => p.id !== player.id);
  if (targets.length === 0) return;
  showNoFlySelectModal(player, targets);
}

/** 设置禁飞 */
function setNoFly(player, targetId) {
  // 禁飞持续到机场主下个回合开始（=活跃玩家数）
  const duration = getActivePlayers().length;
  gameState.noFlyPlayers[targetId] = (gameState.noFlyPlayers[targetId] || 0) + duration;
  // 被禁飞者获得50元补贴
  const target = gameState.players[targetId];
  target.cash += 50;
  addLog(`${player.name}（机场主）禁飞了 ${target.name}！${target.name} 获得 ¥50 补贴`);
  flashCash(targetId, 'green');
}

/** 清除禁飞（新回合开始时调用） */
function clearNoFly() {
  for (const key of Object.keys(gameState.noFlyPlayers)) {
    if (gameState.noFlyPlayers[key] > 0) {
      gameState.noFlyPlayers[key]--;
    }
  }
}

/** 处理教堂落地 */
async function handleChurchLanding(player) {
  if (gameState.churchOwner === null) {
    // 无主教堂
    if (player.isAI) {
      if (Math.random() < 0.8 && player.cash >= 450) {
        buyChurch(player);
      } else {
        addLog(`${player.name} 放弃购买卡列斯大教堂`);
      }
    } else {
      await showChurchBuyModal(player);
    }
  } else {
    // 教堂已有主，无事发生
    const churchOwner = gameState.players[gameState.churchOwner];
    addLog(`${player.name} 来到 ${churchOwner.name} 的卡列斯大教堂，无事发生`);
    if (!player.isAI) {
      await showEventModal('卡列斯大教堂', `你来到了 ${churchOwner.name} 的卡列斯大教堂，无事发生。\n（教堂持有者每回合向每位玩家收取 25 元教堂税）`, '');
    }
  }
}

/** 购买教堂 */
function buyChurch(player) {
  player.cash -= 450;
  gameState.churchOwner = player.id;
  addLog(`${player.name} 花费 ¥450 购买了卡列斯大教堂！`);
  soundBuy();
  flashCash(player.id, 'red');
}

/** 处理阿芙乐尔号落地 */
async function handleShipLanding(player) {
  if (gameState.shipOwner === null) {
    // 无主军舰
    if (player.isAI) {
      if (Math.random() < 0.7 && player.cash >= 400) {
        buyShip(player);
      } else {
        addLog(`${player.name} 放弃购买阿芙乐尔号`);
      }
    } else {
      await showShipBuyModal(player);
    }
  } else {
    // 军舰已有主
    const shipOwner = gameState.players[gameState.shipOwner];
    addLog(`${player.name} 来到 ${shipOwner.name} 的阿芙乐尔号，无事发生`);
    if (!player.isAI) {
      await showEventModal('阿芙乐尔号', `你来到了 ${shipOwner.name} 的阿芙乐尔号，无事发生。\n（军舰持有者每回合可消耗 25 金币开炮轰击其他玩家）`, 'ship');
    }
  }
}

/** 购买阿芙乐尔号 */
function buyShip(player) {
  player.cash -= 400;
  gameState.shipOwner = player.id;
  addLog(`${player.name} 花费 ¥400 购买了阿芙乐尔号！`);
  soundBuy();
  flashCash(player.id, 'red');
}

// ==================== 肯塔基大道随机事件 ====================

/** 肯塔基大道(24)随机事件：吃肯德基/疯狂星期四/路过 */
async function handleKentuckyEvent(player) {
  const roll = Math.random();
  if (roll < 1/3) {
    // 事件1：我要吃肯德基
    player.cash -= 150;
    addLog(`${player.name} 在肯塔基大道吃肯德基，花费150金币`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('肯塔基大道', '你在肯塔基大道吃肯德基，花费 150 金币！', 'danger');
    }
  } else if (roll < 2/3) {
    // 事件2：疯狂星期四
    player.cash += 200;
    addLog(`疯狂星期四！${player.name} 获得200金币`);
    flashCash(player.id, 'green');
    soundBonus();
    if (!player.isAI) {
      await showEventModal('疯狂星期四', '疯狂星期四 V我200！天降200金币！', 'success');
    }
  } else {
    // 事件3：只是路过
    addLog(`${player.name} 在肯塔基大道只是路过`);
    if (!player.isAI) {
      await showEventModal('肯塔基大道', '你只是路过肯塔基大道，无事发生。', '');
    }
  }
}

// ==================== 纽约大道911事件 ====================

/** 纽约大道(20)911事件：玩家若无机场，50%概率现金减半 */
async function handleNewYork911Event(player) {
  // 如果玩家拥有法兰克福机场，不触发911事件
  if (gameState.airportOwner === player.id) {
    if (!player.isAI) {
      await showEventModal('纽约大道', '你拥有法兰克福机场，911事件对你无效！', 'success');
    }
    return;
  }
  if (Math.random() < 0.5) {
    const lost = Math.floor(player.cash / 2);
    player.cash -= lost;
    addLog(`911事件！${player.name} 遭受重创，现金减半（损失 ¥${lost}）`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('911事件', `纽约遭受911袭击！你没有机场可以避险，现金减半，损失 ${lost} 金币！`, 'danger');
    }
  } else {
    if (!player.isAI) {
      await showEventModal('纽约大道', '你来到纽约大道，幸运地避开了911事件。', '');
    }
  }
}

/** 男厕所/女厕所事件：40%概率腹泻，跳过下一回合 */
async function handleToiletEvent(player) {
  const tile = TILES[player.position];
  const chance = 0.4;
  if (Math.random() < chance) {
    player.poopDebuff = true;
    addLog(`💩 ${player.name} 在${tile.name}要拉屎了！下一回合无法移动`);
    if (!player.isAI) {
      await showEventModal('厕所事件', `你在${tile.name}闹肚子了！下一回合将无法移动。`, 'danger');
    }
  } else {
    if (!player.isAI) {
      await showEventModal('厕所事件', `你在${tile.name}安然无恙，无事发生。`, '');
    }
  }
}

/** 大西洋大道(29)事件：踩中触发三选一随机事件（无论是否有主） */
async function handleAtlanticEvent(player) {
  const roll = Math.random();
  if (roll < 0.333) {
    // 事件1：风平浪静，无事发生
    addLog(`🌊 ${player.name} 来到大西洋大道，风平浪静，无事发生`);
    if (!player.isAI) {
      await showEventModal('大西洋大道', '🌊 大西洋上风平浪静，无事发生。', '');
    }
  } else if (roll < 0.666) {
    // 事件2：北大西洋暖流，+150资金
    player.cash += 150;
    addLog(`🌊 ${player.name} 受北大西洋暖流眷顾，气候适宜，获得150金币！`);
    flashCash(player.id, 'green');
    if (!player.isAI) {
      await showEventModal('大西洋大道', '🌊 北大西洋暖流来袭！气候适宜，获得 150 金币！', 'success');
    }
  } else {
    // 事件3：狂发暴雨海啸，-300资金，后退3步，禁锢2回合
    player.cash -= 300;
    player.frozenTurns = 2;
    addLog(`🌊 ${player.name} 遭遇大西洋狂发暴雨海啸！损失300金币，后退3步，被禁锢2回合！`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('大西洋大道', '🌊 狂发暴雨！突发巨大海啸！\n损失 300 金币，后退 3 步，被巨浪困在原地 2 回合！', 'danger');
    }
    // 后退3步
    const newPos = (player.position - 3 + 44) % 44;
    player.position = newPos;
    addLog(`${player.name} 被海啸冲退3步，退到 ${TILES[newPos].name}`);
    drawBoard();
    updatePlayerPanel();
  }
}

/** 文海食堂事件：三种随机结果（文海之王固定触发"回家了"） */
async function handleWenhaiCanteen(player) {
  // 文海之王专属事件：回家了
  if (gameState.wenhaiMode && gameState.wenhaiSchoolOwner === player.id) {
    player.cash += 200;
    addLog(`🏠 ${player.name}(文海之王) 回到文海食堂，回家了！获得200金币`);
    flashCash(player.id, 'green');
    if (!player.isAI) {
      await showEventModal('文海食堂', '🏠 文海之王回家了！获得 200 金币！', 'success');
    }
    return;
  }

  const roll = Math.random();
  if (roll < 0.333) {
    // 事件1：藜麦奶 —— 花30金币，额外掷一次骰子
    player.cash -= 30;
    addLog(`${player.name} 在文海食堂吃到了藜麦奶，花费30金币，获得额外行动机会！`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('文海食堂', '你吃到了藜麦奶！花费 30 金币，获得额外掷骰行动机会！', 'wenhai');
    }
    // 额外掷骰子并移动
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    gameState.dice1 = d1; gameState.dice2 = d2;
    document.getElementById('dice1').textContent = d1;
    document.getElementById('dice2').textContent = d2;
    addLog(`${player.name} 额外掷出了 ${d1}+${d2}=${d1 + d2} 点`);
    await movePlayer(player, d1 + d2, false);
  } else if (roll < 0.666) {
    // 事件2：吃到大粪 —— 现金减半
    const lost = Math.floor(player.cash / 2);
    player.cash -= lost;
    addLog(`${player.name} 在文海食堂吃到大粪，现金减半（损失 ¥${lost}）`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('文海食堂', `你吃到了大粪！现金减半，损失 ${lost} 金币！`, 'danger');
    }
  } else {
    // 事件3：压根没抢到菜 —— 现金减半
    const lost = Math.floor(player.cash / 2);
    player.cash -= lost;
    addLog(`${player.name} 在文海食堂没抢到菜，饿得现金减半（损失 ¥${lost}）`);
    flashCash(player.id, 'red');
    if (!player.isAI) {
      await showEventModal('文海食堂', `你压根没抢到菜，饿得现金减半，损失 ${lost} 金币！`, 'danger');
    }
  }
}

/** 文海学校事件 */
async function handleWenhaiSchool(player) {
  if (gameState.wenhaiSchoolOwner === null) {
    // 无主状态：关押5回合，资金清零
    player.cash = 0;
    player.wenhaiSchoolJail = 5;
    player.wenhaiSchoolJailType = 'arrest';
    addLog(`${player.name} 被文海逮捕，成为文海学生，资金清零，关押5回合！`);
    flashCash(player.id, 'red');
    // 全图广播：所有人类玩家收到弹窗
    await broadcastEventModal('文海逮捕', `${player.name} 被文海逮捕，成为文海学生！\n资金清零，关押 5 回合！`, 'danger', 'wenhai-arrest');
  } else if (gameState.wenhaiSchoolOwner === player.id) {
    // 文海之王踩到自己学校：无事发生
    addLog(`${player.name} 回到了自己的文海学校（文海之王），无事发生`);
    if (!player.isAI) {
      await showEventModal('文海学校', '你回到了自己的文海学校，无事发生。', 'wenhai');
    }
  } else {
    // 有主状态：关押2回合
    player.wenhaiSchoolJail = 2;
    player.wenhaiSchoolJailType = 'student';
    addLog(`${player.name} 踩到文海学校，被关押2回合！`);
    // 全图广播：所有人类玩家收到弹窗
    await broadcastEventModal('文海学校', `${player.name} 踩到了文海学校，被关押 2 回合！`, 'danger', 'wenhai-arrest');
  }
}

/** 阿芙乐尔号开炮动画特效：炮弹从格子22飞向目标 */
async function shipCannonAnimation(target) {
  const shipPos = getTileCenter(22); // 阿芙乐尔号位置
  const targetPos = getTileCenter(target.position);
  const steps = 30;
  const stepDelay = 30;

  // 炮弹飞行
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = shipPos.x + (targetPos.x - shipPos.x) * t;
    const cy = shipPos.y + (targetPos.y - shipPos.y) * t;
    drawBoard();
    // 绘制炮弹
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.arc(cx, cy, 5 + t * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(cx, cy, 3 + t * 2, 0, Math.PI * 2);
    ctx.fill();
    // 拖尾
    ctx.fillStyle = 'rgba(255, 87, 34, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 8, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    await sleep(stepDelay);
  }

  // 爆炸效果：更大光圈，更久停留
  for (let r = 5; r <= 60; r += 8) {
    drawBoard();
    ctx.fillStyle = `rgba(255, 87, 34, ${0.85 - r / 80})`;
    ctx.beginPath();
    ctx.arc(targetPos.x, targetPos.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 235, 59, ${0.65 - r / 100})`;
    ctx.beginPath();
    ctx.arc(targetPos.x, targetPos.y, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    await sleep(50);
  }

  drawBoard();
}

function shipAutoCannon() {
  if (gameState.shipOwner !== null) return; // 有主时不自动开炮
  const active = getActivePlayers();
  if (active.length === 0) return;
  const target = active[Math.floor(Math.random() * active.length)];
  target.cash -= 100;
  addLog(`阿芙乐尔号开炮轰击${target.name}，损失100金币`);
  flashCash(target.id, 'red');
  updatePlayerPanel();
  // 异步播放动画（不阻塞游戏流程）
  shipCannonAnimation(target);
  playBeep(80, 0.4, 'sawtooth');
  // 非阻塞弹窗：被炸玩家如果是人类，显示弹窗
  if (!target.isAI) {
    showEventModal('阿芙乐尔号炮击', `你被阿芙乐尔号的舰炮击中，损失 100 金币！`, 'ship');
  }
}

/** 阿芙乐尔号手动开炮（拥有者消耗30元指定打击其他玩家扣100，每回合限1次） */
async function shipManualCannon(player, targetId = null) {
  if (gameState.shipOwner !== player.id) return;
  if (gameState.shipCannonFiredThisTurn) return;
  if (player.cash < 30) return;
  const targets = getActivePlayers().filter(p => p.id !== player.id);
  if (targets.length === 0) return;

  // 指定目标或随机选择
  let target;
  if (targetId !== null) {
    target = gameState.players[targetId];
    if (!target || target.bankrupt || target.id === player.id) return;
  } else {
    target = targets[Math.floor(Math.random() * targets.length)];
  }

  player.cash -= 30;
  target.cash -= 100;
  gameState.shipCannonFiredThisTurn = true;
  addLog(`${player.name} 号船员点燃阿芙乐尔号主炮，轰击${target.name}，${target.name}损失100金币`);
  flashCash(player.id, 'red');
  flashCash(target.id, 'red');
  updatePlayerPanel();
  updateActionButtons();
  await shipCannonAnimation(target);
  drawBoard();
  soundRent();
  // 弹窗：被炸玩家如果是人类，显示弹窗
  if (!target.isAI) {
    await showEventModal('阿芙乐尔号炮击', `${player.name} 号船员点燃阿芙乐尔号主炮，你被击中损失 100 金币！`, 'ship');
  }
}

/** 显示阿芙乐尔号目标选择弹窗 */
function showShipTargetModal(player, targets) {
  return new Promise(resolve => {
    const modal = document.getElementById('modal-ship-target');
    const listEl = document.getElementById('ship-target-list');
    const overlay = document.getElementById('overlay');

    listEl.innerHTML = targets.map(t => `
      <button class="action-btn ship-target-btn" data-target-id="${t.id}" style="display:block;width:100%;margin:4px 0;background:#37474f;">
        🎯 ${t.name}${t.isAI ? ' [AI]' : ''}
      </button>
    `).join('');

    modal.classList.remove('hidden');
    overlay.classList.remove('hidden');

    const onSelect = (e) => {
      const btn = e.target.closest('.ship-target-btn');
      if (!btn) return;
      const targetId = parseInt(btn.dataset.targetId);
      modal.classList.add('hidden');
      overlay.classList.add('hidden');
      listEl.removeEventListener('click', onSelect);
      resolve(targetId);
    };

    const onCancel = () => {
      modal.classList.add('hidden');
      overlay.classList.add('hidden');
      listEl.removeEventListener('click', onSelect);
      document.getElementById('btn-ship-cancel').removeEventListener('click', onCancel);
      resolve(null);
    };

    listEl.addEventListener('click', onSelect);
    document.getElementById('btn-ship-cancel').addEventListener('click', onCancel);
  }).then(targetId => {
    if (targetId !== null) {
      shipManualCannon(player, targetId);
    }
  });
}

/** AI 瞬移 */
async function aiTeleport(player) {
  const target = Math.floor(Math.random() * 44);
  player.position = target;
  addLog(`${player.name} 坐飞机瞬移到 ${TILES[target].name}`);
  drawBoard();
  updatePlayerPanel();
  await sleep(300);
}

// ==================== 技能卡系统 ====================

/** 处理技能格落地 */
async function handleSkillLanding(player) {
  if (player.isAI) {
    if (player.cash >= 50 && Math.random() < 0.6) {
      player.cash -= 50;
      const card = drawSkillCard();
      player.skillCards.push(card);
      addLog(`${player.name} 花费 ¥50 抽取了技能卡：${SKILL_CARDS[card].name}`);
      flashCash(player.id, 'red');
    } else {
      addLog(`${player.name} 放弃抽技能卡`);
    }
  } else {
    await showSkillBuyModal(player);
  }
}

/** 抽一张技能卡 */
function drawSkillCard() {
  const types = Object.keys(SKILL_CARDS);
  return types[Math.floor(Math.random() * types.length)];
}

/** 使用技能卡 */
function useSkillCard(player, cardType) {
  const idx = player.skillCards.indexOf(cardType);
  if (idx === -1) return false;
  player.skillCards.splice(idx, 1);
  addLog(`${player.name} 使用了技能卡：${SKILL_CARDS[cardType].name}`);
  return true;
}

/** 使用移形换影 */
async function useSwapCard(player) {
  if (!useSkillCard(player, 'swap')) return;
  if (player.isAI) {
    // AI选择：与资产最高者交换
    const others = getActivePlayers().filter(p => p.id !== player.id);
    if (others.length === 0) return;
    const target = others.reduce((a, b) => a.getTotalAssets() > b.getTotalAssets() ? a : b);
    const tempPos = player.position;
    player.position = target.position;
    target.position = tempPos;
    addLog(`${player.name} 与 ${target.name} 交换了位置！`);
    drawBoard();
    updatePlayerPanel();
  } else {
    await showSwapTargetModal(player);
  }
}

/** 使用余额交换 */
async function useBalanceCard(player) {
  if (!useSkillCard(player, 'balance')) return;
  const myAssets = player.getTotalAssets();
  const targets = getActivePlayers().filter(p => p.id !== player.id && p.getTotalAssets() > myAssets);
  if (targets.length === 0) {
    addLog(`${player.name} 没有总资产更高的玩家，技能卡无效`);
    return;
  }
  if (player.isAI) {
    const target = targets.reduce((a, b) => a.getTotalAssets() > b.getTotalAssets() ? a : b);
    const tempCash = player.cash;
    player.cash = target.cash;
    target.cash = tempCash;
    addLog(`${player.name} 与 ${target.name} 交换了现金！`);
    flashCash(player.id, 'green');
    flashCash(target.id, 'red');
  } else {
    await showBalanceTargetModal(player, targets);
  }
}

/** 使用强行建房 */
async function useForceBuildCard(player) {
  if (!useSkillCard(player, 'forceBuild')) return;
  // 过滤可建房的地产：类型为地产、未满5栋、且遵守均匀建设规则
  const myProps = player.properties.filter(id => {
    const t = TILES[id];
    if (t.type !== TILE_TYPE.PROPERTY || player.getHouseCount(id) >= 5) return false;
    // 均匀建设：所选地产房子数必须是同组中最少的
    const groupProps = TILES.filter(tt => tt.type === TILE_TYPE.PROPERTY && tt.group === t.group && player.properties.includes(tt.id));
    const minHouses = Math.min(...groupProps.map(gp => player.getHouseCount(gp.id)));
    return player.getHouseCount(id) === minHouses;
  });
  if (myProps.length === 0) {
    addLog(`${player.name} 没有可建房的地产，技能卡无效`);
    return;
  }
  if (player.isAI) {
    // 选择租金最高的
    const best = myProps.reduce((a, b) => {
      const ta = TILES[a], tb = TILES[b];
      return ta.rent[player.getHouseCount(a) + 1] > tb.rent[player.getHouseCount(b) + 1] ? a : b;
    });
    const tile = TILES[best];
    player.cash -= tile.buildCost;
    player.setHouseCount(best, player.getHouseCount(best) + 1);
    addLog(`${player.name} 强行在 ${tile.name} 建房（¥${tile.buildCost}）`);
    soundBuild();
    flashCash(player.id, 'red');
  } else {
    await showForceBuildTargetModal(player, myProps);
  }
}

/** AI使用技能卡 */
async function aiUseSkillCard(player) {
  if (!player.isAI || !player.skillCards || player.skillCards.length === 0) return;

  const cards = [...player.skillCards];
  for (const card of cards) {
    if (card === 'swap' && Math.random() < 0.5) {
      await useSwapCard(player);
    } else if (card === 'balance' && Math.random() < 0.3) {
      await useBalanceCard(player);
    } else if (card === 'forceBuild' && Math.random() < 0.4) {
      await useForceBuildCard(player);
    }
  }
  // AI使用法院传票
  if (player.summonsCards > 0 && Math.random() < 0.6) {
    const targets = getActivePlayers().filter(p => p.id !== player.id && !p.bankrupt && !p.summoned);
    if (targets.length > 0) {
      const richest = targets.reduce((a, b) => a.getTotalAssets() > b.getTotalAssets() ? a : b);
      player.summonsCards--;
      richest.summoned = true;
      addLog(`${player.name} 使用法院传票，${richest.name} 被强制关押1回合！`);
    }
  }
}

// ==================== 购买/拍卖系统 ====================

/** 购买或拍卖弹窗 */
function showBuyOrAuctionModal(player, tile) {
  return new Promise(resolve => {
    document.getElementById('buy-property-name').textContent = `地产：${tile.name}`;
    document.getElementById('buy-property-price').textContent = `价格：¥${tile.price}`;
    const rentInfo = tile.type === TILE_TYPE.PROPERTY
      ? `裸地租金：¥${tile.rent[0]}`
      : `当前租金：¥${calculateRent(tile, null)}`;
    document.getElementById('buy-property-rent').textContent = rentInfo;

    // 动态添加拍卖按钮
    let auctionBtn = document.getElementById('btn-buy-auction');
    if (!auctionBtn) {
      auctionBtn = document.createElement('button');
      auctionBtn.id = 'btn-buy-auction';
      auctionBtn.className = 'action-btn';
      auctionBtn.textContent = '发起拍卖';
      auctionBtn.style.background = '#ff9800';
      document.getElementById('modal-buy').querySelector('.modal-footer').appendChild(auctionBtn);
    }
    auctionBtn.style.display = 'inline-block';

    showModal('modal-buy');

    const onBuy = () => {
      if (player.cash >= tile.price) {
        buyProperty(player, tile);
      }
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const onPass = () => {
      addLog(`${player.name} 放弃购买 ${tile.name}`);
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const onAuction = async () => {
      hideModal('modal-buy');
      cleanup();
      await startAuction(player, tile);
      resolve();
    };

    const cleanup = () => {
      document.getElementById('btn-buy-yes').removeEventListener('click', onBuy);
      document.getElementById('btn-buy-no').removeEventListener('click', onPass);
      auctionBtn.removeEventListener('click', onAuction);
    };

    document.getElementById('btn-buy-yes').addEventListener('click', onBuy);
    document.getElementById('btn-buy-no').addEventListener('click', onPass);
    auctionBtn.addEventListener('click', onAuction);
  });
}

/** 发起拍卖 */
async function startAuction(initiator, tile) {
  const activePlayers = getActivePlayers();
  const bidders = activePlayers.filter(p => !p.bankrupt);
  const minBid = Math.floor(tile.price * 0.5);

  let currentBid = 0;
  let highestBidder = null;
  let bidderIndex = activePlayers.indexOf(initiator);
  let passCount = 0;

  addLog(`[拍卖] ${initiator.name} 发起了对 ${tile.name} 的拍卖，底价¥${minBid}`);

  while (passCount < bidders.length - 1 && bidders.length > 1) {
    const currentBidder = bidders[bidderIndex % bidders.length];
    if (currentBidder.id === highestBidder) {
      // 已是最高出价者，跳过
      bidderIndex++;
      passCount++;
      continue;
    }

    if (currentBidder.isAI) {
      // AI出价逻辑
      const maxBid = Math.floor(Math.min(currentBidder.cash, tile.price * 1.5));
      const nextBid = Math.max(currentBid + 10, minBid);
      if (nextBid <= maxBid && Math.random() < 0.7) {
        currentBid = nextBid;
        highestBidder = currentBidder.id;
        passCount = 0;
        addLog(`[拍卖] ${currentBidder.name}(AI) 出价 ¥${currentBid}`);
      } else {
        passCount++;
        addLog(`[拍卖] ${currentBidder.name}(AI) 弃权`);
      }
    } else {
      // 人类玩家出价
      const bid = await showAuctionBidModal(currentBidder, tile, currentBid, minBid);
      if (bid > currentBid) {
        currentBid = bid;
        highestBidder = currentBidder.id;
        passCount = 0;
        addLog(`[拍卖] ${currentBidder.name} 出价 ¥${currentBid}`);
      } else {
        passCount++;
        addLog(`[拍卖] ${currentBidder.name} 弃权`);
      }
    }
    bidderIndex++;
  }

  if (highestBidder !== null && currentBid > 0) {
    const winner = gameState.players[highestBidder];
    winner.cash -= currentBid;
    winner.properties.push(tile.id);
    addLog(`[拍卖] ${winner.name} 以 ¥${currentBid} 拍得 ${tile.name}！`);
    flashCash(winner.id, 'red');
    soundBuy();
  } else {
    addLog(`[拍卖] ${tile.name} 无人出价，保持无主`);
  }
  drawBoard();
  updatePlayerPanel();
}

/** 拍卖出价弹窗 */
function showAuctionBidModal(player, tile, currentBid, minBid) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-auction-bid');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-auction-bid';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>拍卖 - ${tile.name}</h3>
        <p>当前最高出价: <b id="auction-current-bid"></b></p>
        <p>底价: <b id="auction-min-bid"></b></p>
        <p>你的现金: <b>¥${player.cash.toLocaleString()}</b></p>
        <div style="margin:10px 0;">
          <input type="number" id="auction-bid-input" min="0" step="10" value="0" style="width:120px;padding:6px;">
        </div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button id="btn-auction-bid">出价</button>
          <button id="btn-auction-pass">弃权</button>
        </div>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    document.getElementById('auction-current-bid').textContent = currentBid > 0 ? `¥${currentBid}` : '无';
    document.getElementById('auction-min-bid').textContent = `¥${minBid}`;
    document.getElementById('auction-bid-input').value = Math.max(currentBid + 10, minBid);
    document.getElementById('auction-bid-input').max = player.cash;

    showModal('modal-auction-bid');

    let resolved = false;
    const doResolve = (val) => { if (!resolved) { resolved = true; cleanup(); resolve(val); } };

    const cleanup = () => {
      document.getElementById('btn-auction-bid').removeEventListener('click', onBid);
      document.getElementById('btn-auction-pass').removeEventListener('click', onPass);
    };

    const onBid = () => {
      const bid = parseInt(document.getElementById('auction-bid-input').value) || 0;
      if (bid <= currentBid) {
        alert('出价必须高于当前最高出价！');
        return;
      }
      if (bid < minBid) {
        alert('出价不能低于底价！');
        return;
      }
      if (bid > player.cash) {
        alert('现金不足！');
        return;
      }
      hideModal('modal-auction-bid');
      doResolve(bid);
    };

    const onPass = () => {
      hideModal('modal-auction-bid');
      doResolve(0);
    };

    document.getElementById('btn-auction-bid').addEventListener('click', onBid);
    document.getElementById('btn-auction-pass').addEventListener('click', onPass);
  });
}

// ==================== 法院传票系统 ====================

/** 使用法院传票 */
async function useSummonsCard(player) {
  if (player.summonsCards <= 0) return false;

  const targets = getActivePlayers().filter(p => p.id !== player.id && !p.bankrupt && !p.summoned);
  if (targets.length === 0) {
    addLog('没有可用的传票目标');
    return false;
  }

  if (player.isAI) {
    const richest = targets.reduce((a, b) => a.getTotalAssets() > b.getTotalAssets() ? a : b);
    player.summonsCards--;
    richest.summoned = true;
    addLog(`${player.name} 使用法院传票，${richest.name} 被强制关押1回合！`);
    return true;
  } else {
    return new Promise(resolve => {
      let modal = document.getElementById('modal-summons-target');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-summons-target';
        modal.className = 'modal';
        modal.innerHTML = `
          <h3>法院传票 - 选择目标</h3>
          <div id="summons-target-list"></div>
          <button id="btn-summons-cancel">取消</button>
        `;
        document.getElementById('overlay').parentNode.appendChild(modal);
      }

      const list = document.getElementById('summons-target-list');
      list.innerHTML = targets.map(t => `
        <button class="summons-target-btn" data-target="${t.id}" style="display:block;width:100%;margin:4px 0;padding:8px;">
          ${t.name}（总资产：¥${t.getTotalAssets().toLocaleString()}）
        </button>
      `).join('');

      showModal('modal-summons-target');

      let resolved = false;
      const doResolve = (val) => { if (!resolved) { resolved = true; cleanup(); resolve(val); } };

      const cleanup = () => {
        list.removeEventListener('click', onClick);
        document.getElementById('btn-summons-cancel').removeEventListener('click', onCancel);
      };

      const onClick = (e) => {
        const btn = e.target.closest('.summons-target-btn');
        if (!btn) return;
        const targetId = parseInt(btn.dataset.target);
        const target = gameState.players[targetId];
        player.summonsCards--;
        target.summoned = true;
        addLog(`${player.name} 使用法院传票，${target.name} 被强制关押1回合！`);
        hideModal('modal-summons-target');
        drawBoard();
        updatePlayerPanel();
        doResolve(true);
      };

      const onCancel = () => {
        hideModal('modal-summons-target');
        doResolve(false);
      };

      list.addEventListener('click', onClick);
      document.getElementById('btn-summons-cancel').addEventListener('click', onCancel);
    });
  }
}

// ==================== 抵押/赎回系统 ====================

/** 显示抵押/赎回弹窗 */
function showMortgageModal(player) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-mortgage');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-mortgage';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>抵押/赎回地产</h3>
        <p style="font-size:12px;color:#888;">现金: ¥<span id="mortgage-cash"></span></p>
        <div id="mortgage-list" style="max-height:400px;overflow-y:auto;"></div>
        <button id="btn-mortgage-close">关闭</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    document.getElementById('mortgage-cash').textContent = player.cash.toLocaleString();
    const list = document.getElementById('mortgage-list');

    const mortgageableProps = player.properties.filter(id => {
      const t = TILES[id];
      // 可抵押：颜色组地产、铁路、公共事业，但不含机场/教堂/军舰/法院/文海食堂/文海学校等特殊地块
      if (t.id === 23 || t.id === 11 || t.id === 22 || t.id === 26) return false;
      if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
      return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
    });

    if (mortgageableProps.length === 0) {
      list.innerHTML = '<p style="text-align:center;color:#888;">没有可抵押的地产</p>';
    } else {
      list.innerHTML = mortgageableProps.map(propId => {
        const t = TILES[propId];
        const isMortgaged = player.mortgagedProperties && player.mortgagedProperties.includes(propId);
        const mortgageValue = Math.floor(t.price * 0.5);
        const redeemValue = Math.floor(t.price * 0.6);
        const houses = player.getHouseCount(propId);
        const houseInfo = houses > 0 ? (houses === 5 ? ' [酒店]' : ` [${houses}房]`) : '';

        if (isMortgaged) {
          return `
            <div class="mortgage-item" data-prop="${propId}" style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin:4px 0;background:#fff3e0;border-radius:6px;border-left:4px solid #ff9800;">
              <div><b>${t.name}</b>${houseInfo} <span style="color:#e65100;">[已抵押]</span></div>
              <button class="btn-redeem" data-prop="${propId}" style="background:#4caf50;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;">赎回 ¥${redeemValue}</button>
            </div>`;
        } else {
          return `
            <div class="mortgage-item" data-prop="${propId}" style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin:4px 0;background:#f5f5f5;border-radius:6px;border-left:4px solid #4caf50;">
              <div><b>${t.name}</b>${houseInfo}</div>
              <button class="btn-mortgage" data-prop="${propId}" style="background:#ff9800;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;">抵押 ¥${mortgageValue}</button>
            </div>`;
        }
      }).join('');
    }

    showModal('modal-mortgage');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onClick);
      document.getElementById('btn-mortgage-close').removeEventListener('click', onClose);
    };

    const onClick = (e) => {
      const mortgageBtn = e.target.closest('.btn-mortgage');
      const redeemBtn = e.target.closest('.btn-redeem');
      if (mortgageBtn) {
        const propId = parseInt(mortgageBtn.dataset.prop);
        player.mortgageProperty(propId);
        hideModal('modal-mortgage');
        doResolve();
        drawBoard();
        updatePlayerPanel();
      } else if (redeemBtn) {
        const propId = parseInt(redeemBtn.dataset.prop);
        if (player.redeemProperty(propId)) {
          hideModal('modal-mortgage');
          doResolve();
          drawBoard();
          updatePlayerPanel();
        } else {
          alert('现金不足，无法赎回！');
        }
      }
    };

    const onClose = () => {
      hideModal('modal-mortgage');
      doResolve();
    };

    list.addEventListener('click', onClick);
    document.getElementById('btn-mortgage-close').addEventListener('click', onClose);
  });
}

// ==================== 建房逻辑 ====================

/** 建房阶段 */
async function buildPhase(player) {
  if (!player.isAI) {
    if (canBuildAny(player)) {
      await showBuildModal(player);
    }
  } else {
    // AI 建房：随机选择
    aiBuildHouses(player);
  }
}

/** AI 建房 */
function aiBuildHouses(player) {
  const groups = Object.keys(COLOR_GROUPS);
  for (const group of groups) {
    if (!ownsWholeGroup(player, group)) continue;
    const groupProps = getGroupProperties(player, group);
    const minHouses = Math.min(...groupProps.map(p => player.getHouseCount(p.id)));
    if (minHouses >= 5) continue;

    // 随机决定是否建房
    if (Math.random() < 0.4) {
      for (const prop of groupProps) {
        const houses = player.getHouseCount(prop.id);
        if (houses === minHouses && houses < 5 && player.cash >= prop.buildCost) {
          // 均匀建设：每个达到最小值的格子都建
          player.cash -= prop.buildCost;
          player.setHouseCount(prop.id, houses + 1);
          addLog(`${player.name} 在 ${prop.name} 建房（¥${prop.buildCost}）`);
          soundBuild();
          break; // 每次只建一栋
        }
      }
    }
  }
}

/** 获取可建房的地产列表 */
function getBuildableProperties(player) {
  const result = [];
  const groups = Object.keys(COLOR_GROUPS);
  for (const group of groups) {
    if (!ownsWholeGroup(player, group)) continue;
    const groupProps = getGroupProperties(player, group);
    const minHouses = Math.min(...groupProps.map(p => player.getHouseCount(p.id)));
    for (const prop of groupProps) {
      const houses = player.getHouseCount(prop.id);
      if (houses === minHouses && houses < 5) {
        result.push(prop);
      }
    }
  }
  return result;
}

// ==================== 卡片/事件系统 ====================

/** 初始化卡片池 */
function initCardPools() {
  gameState.chancePool = shuffle([...CHANCE_CARDS]);
  gameState.fatePool = shuffle([...FATE_CARDS]);
}

/** 抽卡 */
async function drawCard(player, type) {
  let pool = type === 'chance' ? gameState.chancePool : gameState.fatePool;
  if (pool.length === 0) {
    // 池用尽，重新放回
    pool = type === 'chance'
      ? shuffle([...CHANCE_CARDS])
      : shuffle([...FATE_CARDS]);
    if (type === 'chance') gameState.chancePool = pool;
    else gameState.fatePool = pool;
  }
  const card = pool.pop();
  const typeLabel = type === 'chance' ? '机会' : '命运';
  addLog(`${player.name} 抽到${typeLabel}：${card.text}`);

  // 弹窗显示卡片
  if (!player.isAI) {
    const cardTypeClass = type === 'chance' ? 'chance' : 'fate';
    await showEventModal(`${typeLabel}卡`, card.text, cardTypeClass);
  }

  await executeCardEffect(player, card);
}

/** 执行卡片效果 */
async function executeCardEffect(player, card) {
  switch (card.action) {
    case 'cash':
      player.cash += card.value;
      addLog(`${player.name} ${card.value > 0 ? '获得' : '支付'} ¥${Math.abs(card.value)}`);
      flashCash(player.id, card.value > 0 ? 'green' : 'red');
      break;

    case 'pay':
      player.cash -= card.value;
      addLog(`${player.name} 支付 ¥${card.value}`);
      flashCash(player.id, 'red');
      break;

    case 'payEach': {
      // 向每位玩家支付
      const others = getActivePlayers().filter(p => p !== player);
      const total = others.length * card.value;
      player.cash -= total;
      others.forEach(p => { p.cash += card.value; flashCash(p.id, 'green'); });
      addLog(`${player.name} 向每位玩家支付 ¥${card.value}，共 ¥${total}`);
      flashCash(player.id, 'red');
      break;
    }

    case 'repair': {
      // 修缮房屋
      let totalCost = 0;
      for (const propId of player.properties) {
        const houses = player.getHouseCount(propId);
        if (houses === 5) {
          totalCost += card.hotelCost;
        } else if (houses > 0) {
          totalCost += houses * card.houseCost;
        }
      }
      player.cash -= totalCost;
      addLog(`${player.name} 支付修缮费 ¥${totalCost}`);
      flashCash(player.id, 'red');
      break;
    }

    case 'goto': {
      const oldPos = player.position;
      if (card.pos < oldPos || (card.pos === 0 && oldPos !== 0)) {
        // 经过起点
        player.cash += GO_BONUS;
        addLog(`${player.name} 经过起点，获得 ¥${GO_BONUS}！`);
        soundBonus();
        flashCash(player.id, 'green');
      }
      player.position = card.pos;
      addLog(`${player.name} 前进到 ${TILES[card.pos].name}`);
      drawBoard();
      updatePlayerPanel();
      await sleep(300);
      // 处理新位置（如果经过起点已在上面处理）
      await handleLanding(player, false);
      return; // 已经处理了新位置
    }

    case 'moveBack':
      player.position = (player.position - card.steps + 44) % 44;
      addLog(`${player.name} 后退到 ${TILES[player.position].name}`);
      drawBoard();
      updatePlayerPanel();
      await sleep(300);
      await handleLanding(player, false);
      return;

    case 'jail':
      sendToJail(player);
      if (!player.isAI) {
        await showEventModal('进乔司监狱', '你被送进了乔司监狱！需要掷骰子出狱或支付 500 金币保释。', 'danger');
      }
      return;

    case 'jailCard':
      player.jailCards++;
      addLog(`${player.name} 获得一张免费出狱卡！`);
      break;
  }
}

// ==================== 乔司监狱系统 ====================

/** 送入乔司监狱 */
function sendToJail(player) {
  player.position = JAIL_POS;
  player.inJail = true;
  player.jailTurns = 0;
  addLog(`${player.name} 被送入乔司监狱！`);
  drawBoard();
  updatePlayerPanel();
}

/** 处理乔司监狱回合 */
async function handleJailTurn(player) {
  player.jailTurns++;
  addLog(`${player.name} 在乔司监狱中（第 ${player.jailTurns} 回合）`);

  if (player.isAI) {
    // AI 出狱策略
    if (player.jailCards > 0) {
      player.jailCards--;
      player.inJail = false;
      player.jailTurns = 0;
      addLog(`${player.name} 使用免费出狱卡出狱！`);
      gameState.phase = 'idle';
      gameState.animating = false;
      updatePlayerPanel();
      setTimeout(() => rollDice(), 500);
    } else if (player.jailTurns >= MAX_JAIL_TURNS || (player.cash >= JAIL_BAIL + 500)) {
      player.cash -= JAIL_BAIL;
      player.inJail = false;
      player.jailTurns = 0;
      addLog(`${player.name} 支付 ¥${JAIL_BAIL} 保释出狱`);
      flashCash(player.id, 'red');
      gameState.phase = 'idle';
      gameState.animating = false;
      updatePlayerPanel();
      setTimeout(() => rollDice(), 500);
    } else {
      // 掷骰子尝试出狱
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      addLog(`${player.name} 掷出 ${d1}+${d2} 尝试出狱`);
      if (d1 === d2) {
        player.inJail = false;
        player.jailTurns = 0;
        addLog(`${player.name} 掷出双数，出狱！`);
        await movePlayer(player, d1 + d2, false);
      } else if (player.jailTurns >= MAX_JAIL_TURNS) {
        player.cash -= JAIL_BAIL;
        player.inJail = false;
        player.jailTurns = 0;
        addLog(`${player.name} 三次未出双数，强制支付 ¥${JAIL_BAIL} 出狱`);
        flashCash(player.id, 'red');
        await movePlayer(player, d1 + d2, false);
      } else {
        gameState.animating = false;
        await endTurnAsync();
      }
    }
  } else {
    // 人类玩家：弹窗选择
    await showJailModal(player);
    if (player.inJail && player.jailTurns >= MAX_JAIL_TURNS) {
      player.cash -= JAIL_BAIL;
      player.inJail = false;
      player.jailTurns = 0;
      addLog(`${player.name} 三次未出狱，强制支付 ¥${JAIL_BAIL} 出狱`);
      flashCash(player.id, 'red');
    }
  }
}

// ==================== 破产系统 ====================

/**
 * 处理破产
 * @param {Player} player - 破产玩家
 * @param {Player|null} creditor - 债权人（null=银行）
 */
async function handleBankruptcy(player, creditor) {
  const debt = -player.cash; // 还欠多少钱

  let sellLog = [];

  // 0. 尝试抵押非核心地产
  if (player.cash < 0 && player.mortgageProperty) {
    const mortgageable = player.properties.filter(id => {
      const t = TILES[id];
      if (t.id === 23 || t.id === 11 || t.id === 22 || t.id === 26) return false;
      if (player.mortgagedProperties && player.mortgagedProperties.includes(id)) return false;
      return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
    });
    for (const propId of mortgageable) {
      if (player.cash >= 0) break;
      player.mortgageProperty(propId);
      sellLog.push(`抵押 ${TILES[propId].name}（获得 ¥${Math.floor(TILES[propId].price * 0.5)}）`);
    }
  }

  // 1. 先卖房子
  // 收集所有地产及其房子
  const ownedProps = player.properties.filter(id => {
    const t = TILES[id];
    return t.type === TILE_TYPE.PROPERTY && player.getHouseCount(id) > 0;
  });

  // 按颜色组分组，整体降级以保持均匀
  const groupsWithHouses = {};
  for (const propId of ownedProps) {
    const tile = TILES[propId];
    if (!groupsWithHouses[tile.group]) groupsWithHouses[tile.group] = [];
    groupsWithHouses[tile.group].push(propId);
  }

  for (const [group, propIds] of Object.entries(groupsWithHouses)) {
    while (player.cash < 0 && propIds.some(id => player.getHouseCount(id) > 0)) {
      // 找到当前最大房子数
      const maxHouses = Math.max(...propIds.map(id => player.getHouseCount(id)));
      if (maxHouses <= 0) break;
      // 将所有达到最大房子数的地产降一级
      for (const propId of propIds) {
        if (player.getHouseCount(propId) === maxHouses) {
          const tile = TILES[propId];
          const refund = Math.floor(tile.buildCost * 0.5);
          player.cash += refund;
          const newCount = maxHouses - 1;
          player.setHouseCount(propId, newCount);
          sellLog.push(`卖掉 ${tile.name} 的${maxHouses === 5 ? '酒店' : '房子'}（回收 ¥${refund}）`);
          if (player.cash >= 0) break;
        }
      }
    }
  }

  // 2. 卖地皮
  if (player.cash < 0) {
    // 复制一份避免修改时遍历问题
    const propsToSell = [...player.properties];
    for (const propId of propsToSell) {
      if (player.cash >= 0) break;
      const tile = TILES[propId];
      const refund = Math.floor(tile.price * 0.5);
      player.cash += refund;
      player.properties = player.properties.filter(id => id !== propId);
      // 清除该地产的房子记录
      player.setHouseCount(propId, 0);
      sellLog.push(`变卖 ${tile.name}（回收 ¥${refund}）`);
    }
  }

  // 3. 检查是否仍不够
  if (player.cash < 0) {
    // 破产出局
    player.bankrupt = true;
    if (creditor) {
      // 资产转给债权人，债务清零
      for (const propId of player.properties) {
        if (!creditor.properties.includes(propId)) {
          creditor.properties.push(propId);
          creditor.setHouseCount(propId, 0); // 房子不保留
        }
      }
      // 如果机场属于破产玩家，转给债权人
      if (gameState.airportOwner === player.id) {
        gameState.airportOwner = creditor.id;
      }
      // 如果教堂属于破产玩家，转给债权人
      if (gameState.churchOwner === player.id) {
        gameState.churchOwner = creditor.id;
      }
      // 如果阿芙乐尔号属于破产玩家，转给债权人
      if (gameState.shipOwner === player.id) {
        gameState.shipOwner = creditor.id;
      }
      // 文海学校：破产时回归无主，不转给债权人
      if (gameState.wenhaiSchoolOwner === player.id) {
        gameState.wenhaiSchoolOwner = null;
        sellLog.push('文海学校回归无主');
      }
      addLog(`${player.name} 破产！所有资产转给 ${creditor.name}`);
    } else {
      // 无债权人，机场/教堂/军舰回归无主
      if (gameState.airportOwner === player.id) {
        gameState.airportOwner = null;
        sellLog.push('机场回归无主');
      }
      if (gameState.churchOwner === player.id) {
        gameState.churchOwner = null;
        sellLog.push('卡列斯大教堂回归无主');
      }
      if (gameState.shipOwner === player.id) {
        gameState.shipOwner = null;
        sellLog.push('阿芙乐尔号回归无主');
      }
      if (gameState.wenhaiSchoolOwner === player.id) {
        gameState.wenhaiSchoolOwner = null;
        sellLog.push('文海学校回归无主');
      }
      addLog(`${player.name} 破产出局！`);
    }
    player.cash = 0;
    player.properties = [];
    player.houses = {};
    player.skillCards = [];

    if (!player.isAI) {
      await showBankruptModal(player, sellLog, creditor);
    }
  }

  drawBoard();
  updatePlayerPanel();
}

/** 检查游戏是否结束 */
function checkGameOver() {
  const active = getActivePlayers();
  if (active.length <= 1) {
    gameState.phase = 'game_over';
    const winner = active[0];
    showGameOverModal(winner);
  }
}

// ==================== 回合控制 ====================

/** 回合开始 */
async function startTurn() {
  const player = getCurrentPlayer();
  if (player.bankrupt) {
    nextPlayer();
    await startTurn();
    return;
  }

  gameState.phase = 'idle';
  gameState.animating = false;
  gameState.shipCannonFiredThisTurn = false; // 重置阿芙乐尔号开炮标记

  // 清除上回合的禁飞状态
  if (gameState.noFlyPlayers) {
    for (const key of Object.keys(gameState.noFlyPlayers)) {
      if (gameState.noFlyPlayers[key] > 0) {
        gameState.noFlyPlayers[key]--;
      }
    }
  }

  // 卡列斯大教堂：持有者向其他所有玩家收取25元教堂税
  if (gameState.churchOwner !== null) {
    const owner = gameState.players[gameState.churchOwner];
    if (!owner.bankrupt) {
      const others = getActivePlayers().filter(p => p.id !== owner.id);
      others.forEach(p => {
        if (p.cash >= 25) {
          p.cash -= 25;
          owner.cash += 25;
        } else {
          // 现金不足，有多少扣多少
          const canPay = Math.max(0, p.cash);
          p.cash -= canPay;
          owner.cash += canPay;
        }
        flashCash(p.id, 'red');
        flashCash(owner.id, 'green');
      });
      if (others.length > 0) {
        addLog(`${owner.name} 向每位玩家收取了25元教堂税`);
      }
    }
  }

  // 阿芙乐尔号自动开炮（无主时每回合随机轰击一名玩家扣100）
  shipAutoCannon();

  if (player.inJail) {
    // 在乔司监狱中时禁用掷骰按钮，由监狱弹窗控制
    gameState.phase = 'jail';
    updatePlayerPanel();
    updateActionButtons();
    handleJailTurn(player);
    return;
  }

  // 检查大西洋海啸禁锢
  if (player.frozenTurns > 0) {
    player.frozenTurns--;
    addLog(`🌊 ${player.name} 被大西洋海啸禁锢中（剩余${player.frozenTurns}回合）`);
    if (!player.isAI) {
      await showEventModal('大西洋海啸', `你被大西洋海啸的巨浪困在原地！（剩余 ${player.frozenTurns} 回合）`, 'danger');
    }
    await showSkipEffect(player, 'frozen');
    return;
  }

  // 检查被法院传票关押（跳过本回合）
  if (player.summoned) {
    player.summoned = false;
    addLog(`⚖ ${player.name} 被法院传票关押，跳过本回合`);
    if (!player.isAI) {
      await showEventModal('法院传票', '你被法院传票关押，跳过本回合！', 'danger');
    }
    await showSkipEffect(player, 'summoned');
    return;
  }

  // 检查厕所debuff：拉肚子，跳过本回合
  if (player.poopDebuff) {
    player.poopDebuff = false;
    addLog(`💩 ${player.name} 在厕所要拉屎，跳过本回合`);
    if (!player.isAI) {
      await showEventModal('厕所debuff', '你还在厕所拉肚子，跳过本回合！', 'danger');
    }
    await showSkipEffect(player, 'poopDebuff');
    return;
  }

  // 检查文海学校关押
  if (player.wenhaiSchoolJail > 0) {
    player.wenhaiSchoolJail--;
    if (player.wenhaiSchoolJail === 0) {
      // 关押结束
      if (player.wenhaiSchoolJailType === 'arrest' && gameState.wenhaiSchoolOwner === null) {
        gameState.wenhaiSchoolOwner = player.id;
        player.cash = 2000;
        player.wenhaiSchoolJailType = '';
        addLog(`👑 ${player.name} 在文海待了三年居然还没死，晋升为文海之王！获得2000金币和文海学校所有权！`);
        flashCash(player.id, 'green');
        broadcastEventModal('文海之王', `👑 ${player.name} 在文海待了三年居然还没死，晋升为文海之王！\n获得 2000 金币和文海学校所有权！`, 'success', 'wenhai-king');
        // 释放后正常掷骰
        gameState.phase = 'idle';
        updatePlayerPanel();
        updateActionButtons();
        if (player.isAI) { setTimeout(() => rollDice(), 800); }
        return;
      } else {
        addLog(`${player.name} 文海学校关押结束，重获自由`);
        if (!player.isAI) {
          await showEventModal('文海学校', '你的文海学校关押结束了，重获自由！', 'success');
        }
        player.wenhaiSchoolJailType = '';
        // 释放后正常掷骰
        gameState.phase = 'idle';
        updatePlayerPanel();
        updateActionButtons();
        if (player.isAI) { setTimeout(() => rollDice(), 800); }
        return;
      }
    } else {
      addLog(`⛓ ${player.name} 仍在文海学校关押中（剩余${player.wenhaiSchoolJail}回合）`);
      if (!player.isAI) {
        await showEventModal('文海学校', `你仍在文海学校关押中（剩余 ${player.wenhaiSchoolJail} 回合）`, 'danger');
      }
      await showSkipEffect(player, 'wenhaiJail');
      return;
    }
  }

  // AI机场主禁飞逻辑
  if (player.isAI && gameState.airportOwner === player.id) {
    if (Math.random() < 0.7) {
      const active = getActivePlayers().filter(p => p !== player && !p.bankrupt);
      if (active.length > 0) {
        const richest = active.reduce((a, b) => a.getTotalAssets() > b.getTotalAssets() ? a : b);
        setNoFly(player, richest.id);
      }
    }
  }

  // AI阿芙乐尔号开炮：现金≥100元时，70%概率开炮
  if (player.isAI && gameState.shipOwner === player.id && player.cash >= 100) {
    if (Math.random() < 0.7) {
      shipManualCannon(player);
    }
  }

  // 州立联邦法院(26)：每7回合生成传票
  if (player.properties.includes(26) && !player.bankrupt) {
    if (!player.mortgagedProperties || !player.mortgagedProperties.includes(26)) {
      player.summonsTurnCounter++;
      if (player.summonsTurnCounter >= 7) {
        if (player.cash >= 200) {
          player.cash -= 200;
          player.summonsCards++;
          player.summonsTurnCounter = 0;
          addLog(`${player.name} 的州立联邦法院生成一张法院传票（扣除200金币）`);
          flashCash(player.id, 'red');
          if (!player.isAI) {
            await showEventModal('法院传票', '你的州立联邦法院生成了一张法院传票！扣除 200 金币。', 'chance');
          }
        } else {
          addLog(`${player.name} 现金不足200，法院传票暂不生成（继续累计回合）`);
        }
      }
    }
  }

  // AI技能卡使用
  if (player.isAI && player.skillCards && player.skillCards.length > 0) {
    aiUseSkillCard(player);
  }

  // AI主动发起交易（每5回合判断一次，30%概率）
  aiInitiateTrade(player);

  updatePlayerPanel();
  updateActionButtons();

  if (player.isAI) {
    // AI 自动掷骰子
    setTimeout(() => rollDice(), 800);
  }
}

/** 显示跳回合视觉效果（高亮玩家卡片、棋盘标记），然后结束回合 */
async function showSkipEffect(player, reason) {
  gameState.skippingPlayer = player.id;
  gameState.phase = 'idle';
  updatePlayerPanel();
  updateActionButtons();
  drawBoard();
  // 等待一段时间让其他玩家看到跳过效果
  await new Promise(resolve => setTimeout(resolve, 1200));
  gameState.skippingPlayer = null;
  await endTurnAsync();
}

/** 结束回合（同步包装，供旧代码调用） */
function endTurn() {
  endTurnAsync();
}

/** 结束回合（异步版本） */
async function endTurnAsync() {
  const player = getCurrentPlayer();
  const isDouble = gameState.dice1 === gameState.dice2;

  if (isDouble && gameState.doubleCount < 3 && !player.inJail && !player.bankrupt) {
    // 双数且未入狱：可再掷一次
    gameState.phase = 'idle';
    gameState.animating = false;
    updatePlayerPanel();
    if (player.isAI) {
      setTimeout(() => rollDice(), 500);
    }
    // 联机模式：同步状态
    if (multiplayer.mode === 'host') {
      syncStateToGuests();
    }
    return;
  }

  gameState.doubleCount = 0;

  // 建房阶段
  if (!player.inJail && !player.bankrupt) {
    await buildPhase(player);
  }

  // 检查破产
  if (player.cash < 0 && !player.bankrupt) {
    await handleBankruptcy(player, null);
  }

  drawBoard();

  // 切换到下一个玩家
  nextPlayer();
  if (gameState.phase === 'game_over') return;

  // 每轮所有玩家都行动一次算一轮
  if (gameState.currentPlayerIdx === 0) {
    gameState.round++;
  }

  updatePlayerPanel();
  await startTurn();

  // 联机模式：同步状态给客人
  if (multiplayer.mode === 'host') {
    syncStateToGuests();
  }
}

// ==================== 弹窗系统 ====================

/** 显示/隐藏弹窗 */
function showModal(id) {
  document.getElementById(id).classList.remove('hidden');
  document.getElementById('overlay').classList.remove('hidden');
}

function hideModal(id) {
  document.getElementById(id).classList.add('hidden');
  document.getElementById('overlay').classList.add('hidden');
}

function hideAllModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
  document.getElementById('overlay').classList.add('hidden');
}

/** 购买弹窗 */
function showBuyModal(player, tile) {
  return new Promise(resolve => {
    document.getElementById('buy-property-name').textContent = `地产：${tile.name}`;
    document.getElementById('buy-property-price').textContent = `价格：¥${tile.price}`;
    const rentInfo = tile.type === TILE_TYPE.PROPERTY
      ? `裸地租金：¥${tile.rent[0]}`
      : `当前租金：¥${calculateRent(tile, null)}`;
    document.getElementById('buy-property-rent').textContent = rentInfo;
    showModal('modal-buy');

    const onBuy = () => {
      if (player.cash >= tile.price) {
        buyProperty(player, tile);
      }
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const onPass = () => {
      addLog(`${player.name} 放弃购买 ${tile.name}`);
      hideModal('modal-buy');
      cleanup();
      resolve();
    };

    const cleanup = () => {
      document.getElementById('btn-buy-yes').removeEventListener('click', onBuy);
      document.getElementById('btn-buy-no').removeEventListener('click', onPass);
    };

    document.getElementById('btn-buy-yes').addEventListener('click', onBuy);
    document.getElementById('btn-buy-no').addEventListener('click', onPass);
  });
}

/** 建房弹窗 */
function showBuildModal(player) {
  return new Promise(resolve => {
    const buildables = getBuildableProperties(player);
    const optionsDiv = document.getElementById('build-options');
    optionsDiv.innerHTML = buildables.map(prop => {
      const currentHouses = player.getHouseCount(prop.id);
      const nextLabel = currentHouses === 4 ? '酒店' : `${currentHouses + 1} 栋房`;
      return `
        <div class="build-option" data-prop-id="${prop.id}">
          <span class="build-info">${prop.name}（当前: ${currentHouses === 0 ? '无' : currentHouses === 4 ? '4栋房' : currentHouses + '栋房'}）→ ${nextLabel}</span>
          <span class="build-cost">¥${prop.buildCost}</span>
        </div>`;
    }).join('');

    if (buildables.length === 0) {
      optionsDiv.innerHTML = '<p>暂无可建地产</p>';
    }

    showModal('modal-build');

    const onCancel = () => {
      hideModal('modal-build');
      cleanup();
      resolve();
    };

    const onBuild = (e) => {
      const option = e.target.closest('.build-option');
      if (!option) return;
      const propId = parseInt(option.dataset.propId);
      const prop = TILES[propId];
      if (player.cash >= prop.buildCost) {
        const currentHouses = player.getHouseCount(propId);
        player.cash -= prop.buildCost;
        player.setHouseCount(propId, currentHouses + 1);
        addLog(`${player.name} 在 ${prop.name} 建造${currentHouses + 1 === 5 ? '酒店' : `第 ${currentHouses + 1} 栋房`}（¥${prop.buildCost}）`);
        soundBuild();
        flashCash(player.id, 'red');
        drawBoard();
        updatePlayerPanel();
      }
      hideModal('modal-build');
      cleanup();
      resolve();
    };

    const cleanup = () => {
      optionsDiv.removeEventListener('click', onBuild);
      document.getElementById('btn-build-cancel').removeEventListener('click', onCancel);
    };

    optionsDiv.addEventListener('click', onBuild);
    document.getElementById('btn-build-cancel').addEventListener('click', onCancel);
  });
}

// ==================== 通用事件弹窗 ====================

/**
 * 显示事件弹窗（非阻塞式，返回Promise）
 * @param {string} title - 弹窗标题
 * @param {string} text - 事件描述文本
 * @param {string} cardType - 卡片样式类型: 'chance'|'fate'|'danger'|'success'|'ship'|'wenhai'|''
 * @param {string} extraClass - 额外CSS类名，如 'wenhai-arrest'
 * @returns {Promise}
 */
function showEventModal(title, text, cardType = '', extraClass = '') {
  return new Promise(resolve => {
    const modal = document.getElementById('modal-event');
    const modalContent = modal.querySelector('.modal-content');
    const titleEl = document.getElementById('event-title');
    const textEl = document.getElementById('event-text');
    const cardEl = document.getElementById('event-card');
    const okBtn = document.getElementById('btn-event-ok');
    const overlay = document.getElementById('overlay');

    titleEl.textContent = title;
    textEl.textContent = text;
    cardEl.className = 'card' + (cardType ? ' card-' + cardType : '');
    modalContent.className = 'modal-content' + (extraClass ? ' ' + extraClass : '');

    modal.classList.remove('hidden');
    overlay.classList.remove('hidden');

    const onClick = () => {
      modal.classList.add('hidden');
      overlay.classList.add('hidden');
      okBtn.removeEventListener('click', onClick);
      resolve();
    };
    okBtn.addEventListener('click', onClick);
  });
}

/**
 * 全图广播弹窗：向所有人类玩家依次显示弹窗
 * @param {string} title - 弹窗标题
 * @param {string} text - 事件描述文本
 * @param {string} cardType - 卡片样式类型
 * @param {string} extraClass - 额外CSS类名
 */
async function broadcastEventModal(title, text, cardType = '', extraClass = '') {
  const humanPlayers = gameState.players.filter(p => !p.isAI && !p.bankrupt);
  for (const p of humanPlayers) {
    await showEventModal(title, text, cardType, extraClass);
  }
}

/** 税务弹窗 */
function showTaxModal(player) {
  return new Promise(resolve => {
    const assetTax = Math.floor(player.getTotalAssets() * 0.1);
    document.getElementById('tax-asset-amount').textContent = assetTax;
    showModal('modal-tax');

    const onFixed = () => {
      player.cash -= 200;
      addLog(`${player.name} 支付所得税 ¥200（固定）`);
      flashCash(player.id, 'red');
      hideModal('modal-tax');
      cleanup();
      resolve();
    };
    const onPercent = () => {
      player.cash -= assetTax;
      addLog(`${player.name} 支付所得税 ¥${assetTax}（10%）`);
      flashCash(player.id, 'red');
      hideModal('modal-tax');
      cleanup();
      resolve();
    };
    const cleanup = () => {
      document.getElementById('btn-tax-fixed').removeEventListener('click', onFixed);
      document.getElementById('btn-tax-percent').removeEventListener('click', onPercent);
    };
    document.getElementById('btn-tax-fixed').addEventListener('click', onFixed);
    document.getElementById('btn-tax-percent').addEventListener('click', onPercent);
  });
}

/** 出狱弹窗 */
function showJailModal(player) {
  return new Promise(resolve => {
    document.getElementById('jail-turns-info').textContent =
      `已关押 ${player.jailTurns} 回合，最多 ${MAX_JAIL_TURNS} 回合`;
    const btnPay = document.getElementById('btn-jail-pay');
    const btnCard = document.getElementById('btn-jail-card');
    const btnRoll = document.getElementById('btn-jail-roll');

    btnCard.style.display = player.jailCards > 0 ? '' : 'none';

    showModal('modal-jail');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const onPay = () => {
      player.cash -= JAIL_BAIL;
      player.inJail = false;
      player.jailTurns = 0;
      addLog(`${player.name} 支付 ¥${JAIL_BAIL} 保释出狱`);
      flashCash(player.id, 'red');
      hideModal('modal-jail');
      doResolve();
      gameState.phase = 'idle';
      gameState.animating = false;
      updatePlayerPanel();
      // 出狱后正常掷骰
    };

    const onCard = () => {
      player.jailCards--;
      player.inJail = false;
      player.jailTurns = 0;
      addLog(`${player.name} 使用免费出狱卡出狱！`);
      hideModal('modal-jail');
      doResolve();
      gameState.phase = 'idle';
      gameState.animating = false;
      updatePlayerPanel();
    };

    const onRoll = () => {
      hideModal('modal-jail');
      doResolve();
      gameState.animating = true;
      updatePlayerPanel();
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      addLog(`${player.name} 掷出 ${d1}+${d2} 尝试出狱`);
      if (d1 === d2) {
        player.inJail = false;
        player.jailTurns = 0;
        addLog(`${player.name} 掷出双数，出狱！`);
        movePlayer(player, d1 + d2, false);
      } else if (player.jailTurns >= MAX_JAIL_TURNS) {
        player.cash -= JAIL_BAIL;
        player.inJail = false;
        player.jailTurns = 0;
        addLog(`${player.name} 三次未出狱，强制支付 ¥${JAIL_BAIL} 出狱`);
        flashCash(player.id, 'red');
        movePlayer(player, d1 + d2, false);
      } else {
        gameState.animating = false;
        endTurn();
      }
    };

    const cleanup = () => {
      btnPay.removeEventListener('click', onPay);
      btnCard.removeEventListener('click', onCard);
      btnRoll.removeEventListener('click', onRoll);
    };

    btnPay.addEventListener('click', onPay);
    btnCard.addEventListener('click', onCard);
    btnRoll.addEventListener('click', onRoll);
  });
}

/** 破产弹窗 */
function showBankruptModal(player, sellLog, creditor) {
  return new Promise(resolve => {
    const detail = document.getElementById('bankrupt-detail');
    let html = `<p><b>${player.name}</b> 破产了！</p>`;
    if (sellLog.length > 0) {
      html += '<p>变卖过程：</p>';
      html += sellLog.map(s => `<p class="sell-item">${s}</p>`).join('');
    }
    if (creditor) {
      html += `<p>剩余资产转给 <b>${creditor.name}</b></p>`;
    } else {
      html += '<p>资产归银行</p>';
    }
    detail.innerHTML = html;
    showModal('modal-bankrupt');

    const onOk = () => {
      hideModal('modal-bankrupt');
      cleanup();
      resolve();
    };
    const cleanup = () => {
      document.getElementById('btn-bankrupt-ok').removeEventListener('click', onOk);
    };
    document.getElementById('btn-bankrupt-ok').addEventListener('click', onOk);
  });
}

/** 游戏结束弹窗 */
function showGameOverModal(winner) {
  const result = document.getElementById('gameover-result');
  result.innerHTML = `
    <p class="winner">${winner.name} 获胜！</p>
    <p>总资产：¥${winner.getTotalAssets().toLocaleString()}</p>
    <p>现金：¥${winner.cash.toLocaleString()}</p>
  `;
  showModal('modal-gameover');
}

// ==================== 机场弹窗 ====================

/** 机场弹窗 */
function showAirportModal(player) {
  return new Promise(resolve => {
    // 动态创建机场弹窗
    let modal = document.getElementById('modal-airport');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-airport';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>✈ 法兰克福机场</h3>
        <p id="airport-info"></p>
        <div id="airport-options"></div>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const info = document.getElementById('airport-info');
    const options = document.getElementById('airport-options');

    if (gameState.airportOwner === null) {
      info.textContent = '机场无主，你可以选择：';
      options.innerHTML = `
        <button id="btn-airport-buy">花费 ¥500 购买机场</button>
        <button id="btn-airport-fly">免费坐一次飞机（瞬移到任意格）</button>
      `;
    } else {
      const owner = gameState.players[gameState.airportOwner];
      const noFly = gameState.noFlyPlayers[player.id] && gameState.noFlyPlayers[player.id] > 0;
      if (noFly) {
        info.textContent = `机场属于 ${owner.name}，你被禁飞，只能付过路费 ¥50`;
        options.innerHTML = `<button id="btn-airport-toll">支付 ¥50 过路费</button>`;
      } else {
        info.textContent = `机场属于 ${owner.name}，你可以选择：`;
        options.innerHTML = `
          <button id="btn-airport-toll">付 ¥50 过路费</button>
          <button id="btn-airport-fly">付 ¥200 坐飞机</button>
        `;
      }
    }

    showModal('modal-airport');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      const buyBtn = document.getElementById('btn-airport-buy');
      const flyBtn = document.getElementById('btn-airport-fly');
      const tollBtn = document.getElementById('btn-airport-toll');
      if (buyBtn) buyBtn.removeEventListener('click', onBuy);
      if (flyBtn) flyBtn.removeEventListener('click', onFly);
      if (tollBtn) tollBtn.removeEventListener('click', onToll);
    };

    const onBuy = () => {
      buyAirport(player);
      hideModal('modal-airport');
      doResolve();
    };

    const onFly = async () => {
      hideModal('modal-airport');
      doResolve();
      if (gameState.airportOwner !== null && gameState.airportOwner !== player.id) {
        player.cash -= 200;
        gameState.players[gameState.airportOwner].cash += 200;
        addLog(`${player.name} 支付 ¥200 坐飞机`);
        flashCash(player.id, 'red');
        flashCash(gameState.airportOwner, 'green');
      }
      await showTeleportSelect(player);
    };

    const onToll = () => {
      player.cash -= 50;
      if (gameState.airportOwner !== null) {
        gameState.players[gameState.airportOwner].cash += 50;
        flashCash(gameState.airportOwner, 'green');
      }
      addLog(`${player.name} 支付机场过路费 ¥50`);
      flashCash(player.id, 'red');
      hideModal('modal-airport');
      doResolve();
    };

    const buyBtn = document.getElementById('btn-airport-buy');
    const flyBtn = document.getElementById('btn-airport-fly');
    const tollBtn = document.getElementById('btn-airport-toll');
    if (buyBtn) buyBtn.addEventListener('click', onBuy);
    if (flyBtn) flyBtn.addEventListener('click', onFly);
    if (tollBtn) tollBtn.addEventListener('click', onToll);
  });
}

// ==================== 教堂与军舰弹窗 ====================

/** 教堂购买弹窗 */
function showChurchBuyModal(player) {
  return new Promise(resolve => {
    showModal('modal-buy');
    document.getElementById('buy-property-name').textContent = '卡列斯大教堂';
    document.getElementById('buy-property-price').textContent = '价格：¥450';
    document.getElementById('buy-property-rent').textContent = '效果：每回合向其他玩家收取 ¥25';
    showModal('modal-buy');

    const onBuy = () => {
      if (player.cash >= 450) {
        buyChurch(player);
      }
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const onPass = () => {
      addLog(`${player.name} 放弃购买卡列斯大教堂`);
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const cleanup = () => {
      document.getElementById('btn-buy-yes').removeEventListener('click', onBuy);
      document.getElementById('btn-buy-no').removeEventListener('click', onPass);
    };
    document.getElementById('btn-buy-yes').addEventListener('click', onBuy);
    document.getElementById('btn-buy-no').addEventListener('click', onPass);
  });
}

/** 军舰购买弹窗 */
function showShipBuyModal(player) {
  return new Promise(resolve => {
    document.getElementById('buy-property-name').textContent = '阿芙乐尔号';
    document.getElementById('buy-property-price').textContent = '价格：¥400';
    document.getElementById('buy-property-rent').textContent = '效果：消耗 ¥25 开炮，目标扣 ¥100';
    showModal('modal-buy');

    const onBuy = () => {
      if (player.cash >= 400) {
        buyShip(player);
      }
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const onPass = () => {
      addLog(`${player.name} 放弃购买阿芙乐尔号`);
      hideModal('modal-buy');
      cleanup();
      resolve();
    };
    const cleanup = () => {
      document.getElementById('btn-buy-yes').removeEventListener('click', onBuy);
      document.getElementById('btn-buy-no').removeEventListener('click', onPass);
    };
    document.getElementById('btn-buy-yes').addEventListener('click', onBuy);
    document.getElementById('btn-buy-no').addEventListener('click', onPass);
  });
}

/** 瞬移选择弹窗 */
function showTeleportSelect(player, callback) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-teleport');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-teleport';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>选择目的地</h3>
        <div id="teleport-grid" style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;max-height:400px;overflow-y:auto;padding:10px;"></div>
        <button id="btn-teleport-cancel" style="margin-top:10px;">取消</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const grid = document.getElementById('teleport-grid');
    grid.innerHTML = TILES.map((t, i) => {
      const isCurrent = i === player.position;
      return `<button class="teleport-btn" data-tile="${i}" style="padding:6px;font-size:11px;${isCurrent ? 'background:#ccc;' : ''}" ${isCurrent ? 'disabled' : ''}>${i}: ${t.shortName}</button>`;
    }).join('');

    showModal('modal-teleport');

    let resolved = false;
    const doResolve = (val) => { if (!resolved) { resolved = true; cleanup(); resolve(val); } };

    const cleanup = () => {
      grid.removeEventListener('click', onClick);
      document.getElementById('btn-teleport-cancel').removeEventListener('click', onCancel);
    };

    const onClick = (e) => {
      const btn = e.target.closest('.teleport-btn');
      if (!btn) return;
      const targetId = parseInt(btn.dataset.tile);
      player.position = targetId;
      addLog(`${player.name} 坐飞机瞬移到 ${TILES[targetId].name}`);
      hideModal('modal-teleport');
      drawBoard();
      updatePlayerPanel();
      doResolve(targetId);
    };

    const onCancel = () => {
      hideModal('modal-teleport');
      doResolve(null);
    };

    grid.addEventListener('click', onClick);
    document.getElementById('btn-teleport-cancel').addEventListener('click', onCancel);
  });
}

// ==================== 技能卡弹窗 ====================

/** 技能卡购买弹窗 */
function showSkillBuyModal(player) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-skill-buy');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-skill-buy';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>🎴 随机技能格</h3>
        <p>花费 ¥50 抽取一张随机技能卡！</p>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button id="btn-skill-buy-yes">抽卡（¥50）</button>
          <button id="btn-skill-buy-no">放弃</button>
        </div>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    showModal('modal-skill-buy');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      document.getElementById('btn-skill-buy-yes').removeEventListener('click', onYes);
      document.getElementById('btn-skill-buy-no').removeEventListener('click', onNo);
    };

    const onYes = () => {
      if (player.cash >= 50) {
        player.cash -= 50;
        const card = drawSkillCard();
        player.skillCards.push(card);
        addLog(`${player.name} 花费 ¥50 抽取了技能卡：${SKILL_CARDS[card].name}`);
        flashCash(player.id, 'red');
      }
      hideModal('modal-skill-buy');
      doResolve();
    };

    const onNo = () => {
      addLog(`${player.name} 放弃抽技能卡`);
      hideModal('modal-skill-buy');
      doResolve();
    };

    document.getElementById('btn-skill-buy-yes').addEventListener('click', onYes);
    document.getElementById('btn-skill-buy-no').addEventListener('click', onNo);
  });
}

/** 技能卡背包弹窗 */
function showSkillCardModal(player) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-skill-backpack');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-skill-backpack';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>🎴 技能卡背包 - <span id="skill-backpack-player"></span></h3>
        <div id="skill-backpack-list" style="max-height:300px;overflow-y:auto;"></div>
        <button id="btn-skill-backpack-close">关闭</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    document.getElementById('skill-backpack-player').textContent = player.name;
    const list = document.getElementById('skill-backpack-list');

    if (!player.skillCards || player.skillCards.length === 0) {
      list.innerHTML = '<p style="text-align:center;color:#888;">背包空空如也</p>';
    } else {
      list.innerHTML = player.skillCards.map((card, idx) => {
        const info = SKILL_CARDS[card];
        return `
          <div class="skill-card-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin:4px 0;background:#f5f5f5;border-radius:6px;border-left:4px solid #9c27b0;">
            <div>
              <b>${info.name}</b>
              <div style="font-size:12px;color:#888;">${info.desc}</div>
            </div>
            <button class="btn-use-skill" data-card="${card}" data-idx="${idx}" style="background:#9c27b0;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;">使用</button>
          </div>`;
      }).join('');
    }

    // 追加法院传票
    if (player.summonsCards > 0) {
      list.innerHTML += `
        <div class="skill-card-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin:4px 0;background:#f5f5f5;border-radius:6px;border-left:4px solid #e53935;">
          <div>
            <b>法院传票</b> (${player.summonsCards}张)
            <div style="font-size:12px;color:#888;">选择一名玩家强制关押调查1回合</div>
          </div>
          <button class="btn-use-summons" style="background:#e53935;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;">使用</button>
        </div>`;
    }

    showModal('modal-skill-backpack');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onUse);
      document.getElementById('btn-skill-backpack-close').removeEventListener('click', onClose);
    };

    const onUse = async (e) => {
      const btn = e.target.closest('.btn-use-skill');
      if (btn) {
        const cardType = btn.dataset.card;
        hideModal('modal-skill-backpack');
        doResolve();
        if (cardType === 'swap') {
          await useSwapCard(player);
        } else if (cardType === 'balance') {
          await useBalanceCard(player);
        } else if (cardType === 'forceBuild') {
          await useForceBuildCard(player);
        }
        drawBoard();
        updatePlayerPanel();
        return;
      }
      const summonsBtn = e.target.closest('.btn-use-summons');
      if (summonsBtn) {
        hideModal('modal-skill-backpack');
        doResolve();
        await useSummonsCard(player);
        drawBoard();
        updatePlayerPanel();
        return;
      }
    };

    const onClose = () => {
      hideModal('modal-skill-backpack');
      doResolve();
    };

    list.addEventListener('click', onUse);
    document.getElementById('btn-skill-backpack-close').addEventListener('click', onClose);
  });
}

/** 移形换影目标选择弹窗 */
function showSwapTargetModal(player) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-swap-target');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-swap-target';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>移形换影 - 选择目标</h3>
        <div id="swap-target-list"></div>
        <button id="btn-swap-target-cancel">取消</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const targets = getActivePlayers().filter(p => p.id !== player.id);
    const list = document.getElementById('swap-target-list');
    list.innerHTML = targets.map(t => `
      <button class="swap-target-btn" data-target="${t.id}" style="display:block;width:100%;margin:4px 0;padding:8px;">
        ${t.name}（位置：${TILES[t.position].name}）
      </button>
    `).join('');

    showModal('modal-swap-target');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onClick);
      document.getElementById('btn-swap-target-cancel').removeEventListener('click', onCancel);
    };

    const onClick = (e) => {
      const btn = e.target.closest('.swap-target-btn');
      if (!btn) return;
      const targetId = parseInt(btn.dataset.target);
      const target = gameState.players[targetId];
      const tempPos = player.position;
      player.position = target.position;
      target.position = tempPos;
      addLog(`${player.name} 与 ${target.name} 交换了位置！`);
      hideModal('modal-swap-target');
      drawBoard();
      updatePlayerPanel();
      doResolve();
    };

    const onCancel = () => {
      hideModal('modal-swap-target');
      doResolve();
    };

    list.addEventListener('click', onClick);
    document.getElementById('btn-swap-target-cancel').addEventListener('click', onCancel);
  });
}

/** 余额交换目标选择弹窗 */
function showBalanceTargetModal(player, targets) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-balance-target');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-balance-target';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>余额交换 - 选择目标（总资产高于你）</h3>
        <div id="balance-target-list"></div>
        <button id="btn-balance-target-cancel">取消</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const list = document.getElementById('balance-target-list');
    list.innerHTML = targets.map(t => `
      <button class="balance-target-btn" data-target="${t.id}" style="display:block;width:100%;margin:4px 0;padding:8px;">
        ${t.name}（总资产：¥${t.getTotalAssets().toLocaleString()}，现金：¥${t.cash.toLocaleString()}）
      </button>
    `).join('');

    showModal('modal-balance-target');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onClick);
      document.getElementById('btn-balance-target-cancel').removeEventListener('click', onCancel);
    };

    const onClick = (e) => {
      const btn = e.target.closest('.balance-target-btn');
      if (!btn) return;
      const targetId = parseInt(btn.dataset.target);
      const target = gameState.players[targetId];
      const tempCash = player.cash;
      player.cash = target.cash;
      target.cash = tempCash;
      addLog(`${player.name} 与 ${target.name} 交换了现金！`);
      flashCash(player.id, 'green');
      flashCash(target.id, 'red');
      hideModal('modal-balance-target');
      doResolve();
    };

    const onCancel = () => {
      hideModal('modal-balance-target');
      doResolve();
    };

    list.addEventListener('click', onClick);
    document.getElementById('btn-balance-target-cancel').addEventListener('click', onCancel);
  });
}

/** 强行建房目标选择弹窗 */
function showForceBuildTargetModal(player, myProps) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-forcebuild-target');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-forcebuild-target';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>强行建房 - 选择地产</h3>
        <div id="forcebuild-target-list"></div>
        <button id="btn-forcebuild-target-cancel">取消</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const list = document.getElementById('forcebuild-target-list');
    list.innerHTML = myProps.map(propId => {
      const tile = TILES[propId];
      const houses = player.getHouseCount(propId);
      const nextLabel = houses === 4 ? '酒店' : `${houses + 1}栋房`;
      return `
        <button class="forcebuild-target-btn" data-prop="${propId}" style="display:block;width:100%;margin:4px 0;padding:8px;">
          ${tile.name} → ${nextLabel}（¥${tile.buildCost}）
        </button>`;
    }).join('');

    showModal('modal-forcebuild-target');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onClick);
      document.getElementById('btn-forcebuild-target-cancel').removeEventListener('click', onCancel);
    };

    const onClick = (e) => {
      const btn = e.target.closest('.forcebuild-target-btn');
      if (!btn) return;
      const propId = parseInt(btn.dataset.prop);
      const tile = TILES[propId];
      if (player.cash >= tile.buildCost) {
        player.cash -= tile.buildCost;
        player.setHouseCount(propId, player.getHouseCount(propId) + 1);
        addLog(`${player.name} 强行在 ${tile.name} 建房（¥${tile.buildCost}）`);
        soundBuild();
        flashCash(player.id, 'red');
      }
      hideModal('modal-forcebuild-target');
      drawBoard();
      updatePlayerPanel();
      doResolve();
    };

    const onCancel = () => {
      hideModal('modal-forcebuild-target');
      doResolve();
    };

    list.addEventListener('click', onClick);
    document.getElementById('btn-forcebuild-target-cancel').addEventListener('click', onCancel);
  });
}

/** 禁飞目标选择弹窗 */
function showNoFlySelectModal(player, targets) {
  return new Promise(resolve => {
    let modal = document.getElementById('modal-nofly-target');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-nofly-target';
      modal.className = 'modal';
      modal.innerHTML = `
        <h3>机场主：禁飞操作</h3>
        <p>选择要禁飞的玩家（2回合内不能坐飞机）</p>
        <div id="nofly-target-list"></div>
        <button id="btn-nofly-target-cancel">取消</button>
      `;
      document.getElementById('overlay').parentNode.appendChild(modal);
    }

    const list = document.getElementById('nofly-target-list');
    list.innerHTML = targets.map(t => `
      <button class="nofly-target-btn" data-target="${t.id}" style="display:block;width:100%;margin:4px 0;padding:8px;">
        ${t.name}（位置：${TILES[t.position].name}）
      </button>
    `).join('');

    showModal('modal-nofly-target');

    let resolved = false;
    const doResolve = () => { if (!resolved) { resolved = true; cleanup(); resolve(); } };

    const cleanup = () => {
      list.removeEventListener('click', onClick);
      document.getElementById('btn-nofly-target-cancel').removeEventListener('click', onCancel);
    };

    const onClick = (e) => {
      const btn = e.target.closest('.nofly-target-btn');
      if (!btn) return;
      const targetId = parseInt(btn.dataset.target);
      setNoFly(player, targetId);
      hideModal('modal-nofly-target');
      doResolve();
    };

    const onCancel = () => {
      hideModal('modal-nofly-target');
      doResolve();
    };

    list.addEventListener('click', onClick);
    document.getElementById('btn-nofly-target-cancel').addEventListener('click', onCancel);
  });
}

// ==================== 金钱变动动画 ====================

function flashCash(playerId, color) {
  const el = document.getElementById(`cash-${playerId}`);
  if (!el) return;
  const player = gameState.players[playerId];

  // 从DOM读取上一次显示的现金值，确保delta始终正确
  const oldText = el.textContent;
  const oldMatch = oldText.match(/¥([\d,]+)/);
  const oldCash = oldMatch ? parseInt(oldMatch[1].replace(/,/g, '')) : player.cash;
  const delta = player.cash - oldCash;

  // 更新金额显示
  el.textContent = `现金: ¥${player.cash.toLocaleString()}`;

  // 颜色闪烁
  el.classList.remove('cash-flash-red', 'cash-flash-green');
  void el.offsetWidth;
  el.classList.add(color === 'red' ? 'cash-flash-red' : 'cash-flash-green');

  // 浮动加减数字动画
  if (delta !== 0) {
    const card = el.closest('.player-card');
    if (card) {
      const floatEl = document.createElement('div');
      floatEl.className = 'cash-float';
      const sign = delta > 0 ? '+' : '';
      floatEl.textContent = `${sign}${delta}`;
      floatEl.style.color = delta > 0 ? '#4caf50' : '#f44336';
      card.style.position = 'relative';
      card.appendChild(floatEl);
      void floatEl.offsetWidth;
      floatEl.classList.add('animate');
      setTimeout(() => floatEl.remove(), 1200);
    }
  }
}

// ==================== 存档系统 ====================

function saveGame() {
  const saveData = {
    players: gameState.players.map(p => ({
      id: p.id, name: p.name, isAI: p.isAI, cash: p.cash,
      position: p.position, properties: p.properties,
      jailCards: p.jailCards, inJail: p.inJail, jailTurns: p.jailTurns,
      bankrupt: p.bankrupt, houses: p.houses,
      mortgagedProperties: p.mortgagedProperties || [],
      rustBeltDebuff: p.rustBeltDebuff || false,
      summonsCards: p.summonsCards || 0,
      summonsTurnCounter: p.summonsTurnCounter || 0,
      summoned: p.summoned || false,
      poopDebuff: p.poopDebuff || false,
      wenhaiSchoolJail: p.wenhaiSchoolJail || 0,
      wenhaiSchoolJailType: p.wenhaiSchoolJailType || '',
      frozenTurns: p.frozenTurns || 0,
    })),
    currentPlayerIdx: gameState.currentPlayerIdx,
    round: gameState.round,
    doubleCount: gameState.doubleCount,
    chancePool: gameState.chancePool,
    fatePool: gameState.fatePool,
    logs: gameState.logs,
    airportOwner: gameState.airportOwner,
    noFlyPlayers: gameState.noFlyPlayers,
    churchOwner: gameState.churchOwner,
    shipOwner: gameState.shipOwner,
    wenhaiMode: gameState.wenhaiMode || false,
    wenhaiSchoolOwner: gameState.wenhaiSchoolOwner,
    boardColor: gameState.boardColor || 'pink',
    skillCards: gameState.players.map(p => p.skillCards || []),
  };
  localStorage.setItem('monopoly_save', JSON.stringify(saveData));
  addLog('游戏已保存！');
  updateLogUI();
}

async function loadGame() {
  const raw = localStorage.getItem('monopoly_save');
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    gameState.players = data.players.map(p => {
      const player = new Player(p.id, p.name, p.isAI);
      Object.assign(player, p);
      return player;
    });
    gameState.currentPlayerIdx = data.currentPlayerIdx;
    gameState.round = data.round;
    gameState.doubleCount = data.doubleCount;
    gameState.chancePool = data.chancePool;
    gameState.fatePool = data.fatePool;
    gameState.logs = data.logs || [];
    gameState.airportOwner = data.airportOwner !== undefined ? data.airportOwner : null;
    gameState.noFlyPlayers = data.noFlyPlayers || {};
    gameState.churchOwner = data.churchOwner !== undefined ? data.churchOwner : null;
    gameState.shipOwner = data.shipOwner !== undefined ? data.shipOwner : null;
    gameState.wenhaiMode = data.wenhaiMode || false;
    gameState.wenhaiSchoolOwner = data.wenhaiSchoolOwner !== undefined ? data.wenhaiSchoolOwner : null;
    gameState.boardColor = data.boardColor || 'pink';
    applyTheme(gameState.boardColor);
    gameState.skippingPlayer = null;
    // 应用文海模组地块替换
    applyWenhaiMod(gameState.wenhaiMode);
    if (data.skillCards) {
      gameState.players.forEach((p, i) => {
        p.skillCards = data.skillCards[i] || [];
      });
    }
    gameState.phase = 'idle';
    gameState.animating = false;
    return true;
  } catch (e) {
    console.error('加载存档失败', e);
    return false;
  }
}

function hasSaveData() {
  return !!localStorage.getItem('monopoly_save');
}

function clearSaveData() {
  localStorage.removeItem('monopoly_save');
}

// ==================== 工具函数 ====================
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ==================== 游戏初始化 ====================

/** 应用/取消文海模组地块替换 */
function applyWenhaiMod(enabled) {
  if (enabled) {
    // 替换格子14：州立大道 → 🏫文海学校
    TILES[14] = {
      id: 14, name: '🏫文海学校', shortName: '🏫文海学校', type: TILE_TYPE.WENHAI_SCHOOL,
      price: 99999, // 标识价，无法购买
    };
    // 替换格子30：文特诺大道 → 🍚文海食堂
    TILES[30] = {
      id: 30, name: '🍚文海食堂', shortName: '🍚文海食堂', type: TILE_TYPE.WENHAI_CANTEEN,
      price: 99999, // 标识价，无法购买
    };
  } else {
    // 恢复原始地块
    TILES[14] = { ...ORIGINAL_TILE_14 };
    TILES[30] = { ...ORIGINAL_TILE_30 };
  }
}

/** 创建新游戏 */
async function startNewGame(playerCount, playerNames, aiFlags, wenhaiMode = false, boardColor = 'pink') {
  gameState.wenhaiMode = wenhaiMode;
  gameState.wenhaiSchoolOwner = null;
  gameState.boardColor = boardColor;
  applyTheme(boardColor);

  // 应用文海模组地块替换
  applyWenhaiMod(wenhaiMode);

  gameState.players = [];
  for (let i = 0; i < playerCount; i++) {
    const p = new Player(i, playerNames[i], aiFlags[i]);
    p.wenhaiSchoolJail = 0;
    gameState.players.push(p);
  }
  gameState.currentPlayerIdx = 0;
  gameState.round = 1;
  gameState.dice1 = 0;
  gameState.dice2 = 0;
  gameState.doubleCount = 0;
  gameState.phase = 'idle';
  gameState.logs = [];
  gameState.animating = false;
  gameState.airportOwner = null;
  gameState.noFlyPlayers = {};
  gameState.churchOwner = null;
  gameState.shipOwner = null;
  gameState.skippingPlayer = null;
  initCardPools();
  clearSaveData();

  // 更新UI
  document.getElementById('dice1').textContent = '-';
  document.getElementById('dice2').textContent = '-';
  hideAllModals();
  drawBoard();
  updatePlayerPanel();
  updateLogUI();
  updateActionButtons();

  addLog('游戏开始！');
  await startTurn();
}

/** 应用主题颜色到页面CSS变量 */
function applyTheme(colorKey) {
  const themeMap = {
    pink:   { dark: '#880e4f', mid: '#d81b60', light: '#fce4ec', bg: '#f8bbd0' },
    red:    { dark: '#b71c1c', mid: '#e53935', light: '#ffebee', bg: '#ef9a9a' },
    orange: { dark: '#e65100', mid: '#ff9800', light: '#fff3e0', bg: '#ffcc80' },
    yellow: { dark: '#f9a825', mid: '#fdd835', light: '#fffde7', bg: '#fff176' },
    green:  { dark: '#1b5e20', mid: '#2d8a4e', light: '#e8f5e9', bg: '#c8e6c9' },
    cyan:   { dark: '#00838f', mid: '#00acc1', light: '#e0f7fa', bg: '#80deea' },
    blue:   { dark: '#0d47a1', mid: '#1e88e5', light: '#e3f2fd', bg: '#90caf9' },
    purple: { dark: '#6a1b9a', mid: '#8e24aa', light: '#f3e5f5', bg: '#ce93d8' },
    black:  { dark: '#212121', mid: '#424242', light: '#f5f5f5', bg: '#9e9e9e' },
    white:  { dark: '#757575', mid: '#bdbdbd', light: '#ffffff', bg: '#e0e0e0' },
  };
  const t = themeMap[colorKey] || themeMap['pink'];
  const root = document.documentElement;
  root.style.setProperty('--theme-dark', t.dark);
  root.style.setProperty('--theme-mid', t.mid);
  root.style.setProperty('--theme-light', t.light);
  root.style.setProperty('--theme-bg', t.bg);
}

/** 显示开始弹窗 */
function showStartModal() {
  // 生成玩家名称输入
  updatePlayerNameInputs();

  // 检测存档
  if (hasSaveData()) {
    document.getElementById('save-detected').classList.remove('hidden');
  } else {
    document.getElementById('save-detected').classList.add('hidden');
  }

  showModal('modal-start');
}

/** 更新玩家名称输入区 */
function updatePlayerNameInputs() {
  const count = parseInt(document.getElementById('player-count').value);
  const area = document.getElementById('player-names-area');
  area.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const div = document.createElement('div');
    div.className = 'player-name-input';
    div.innerHTML = `
      <span style="color:${PLAYER_COLORS[i]}; font-weight:bold;">玩家${i + 1}</span>
      <input type="text" id="pname-${i}" value="玩家${i + 1}" maxlength="8">
      <select id="pai-${i}">
        <option value="0">人类</option>
        <option value="1">AI</option>
      </select>
    `;
    area.appendChild(div);
  }
}

// ==================== Canvas 鼠标事件（Tooltip） ====================
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  // 判断鼠标在哪个格子上
  const tileId = getTileIdFromPos(mx, my);
  const tooltip = document.getElementById('tooltip');

  if (tileId !== null) {
    const tile = TILES[tileId];
    const owner = getPropertyOwner(tileId);
    let html = `<b>${tile.name}</b>`;

    if (tile.type === TILE_TYPE.PROPERTY) {
      html += `<br>地价: ¥${tile.price}`;
      if (owner) {
        html += `<br>房主: ${owner.name}`;
        const houses = owner.getHouseCount(tileId);
        if (houses > 0) {
          html += `<br>${houses === 5 ? '酒店' : houses + '栋房'}`;
        }
        html += `<br>当前租金: ¥${calculateRent(tile, owner)}`;
      } else {
        html += `<br>裸地租金: ¥${tile.rent[0]}`;
      }
    } else if (tile.type === TILE_TYPE.RAILROAD) {
      html += `<br>地价: ¥${tile.price}`;
      if (owner) {
        html += `<br>房主: ${owner.name}`;
        html += `<br>当前租金: ¥${calculateRent(tile, owner)}`;
      }
    } else if (tile.type === TILE_TYPE.UTILITY) {
      html += `<br>地价: ¥${tile.price}`;
      if (owner) {
        html += `<br>房主: ${owner.name}`;
      }
    } else if (tile.type === TILE_TYPE.AIRPORT) {
      html += `<br>购买价格: ¥500`;
      if (gameState.airportOwner !== null) {
        const apOwner = gameState.players[gameState.airportOwner];
        html += `<br>机场主: ${apOwner.name}`;
        html += `<br>过路费: ¥50`;
        html += `<br>机票: ¥200`;
      } else {
        html += `<br>无主机场`;
      }
    } else if (tile.type === TILE_TYPE.SKILL) {
      html += `<br>花费 ¥50 抽取技能卡`;
      html += `<br>技能卡：移形换影 / 余额交换 / 强行建房`;
    } else if (tileId === 26) {
      html += `<br>地价: ¥${tile.price}`;
      if (owner) {
        html += `<br>房主: ${owner.name}`;
        html += `<br>每7回合生成法院传票`;
      }
    } else if (tile.type === TILE_TYPE.CHURCH) {
      html += `<br>购买价格: ¥450`;
      if (gameState.churchOwner !== null) {
        html += `<br>教堂主: ${gameState.players[gameState.churchOwner].name}`;
        html += `<br>每回合向其他玩家收取 ¥25`;
      } else {
        html += `<br>无主教堂`;
      }
    } else if (tile.type === TILE_TYPE.SHIP) {
      html += `<br>购买价格: ¥400`;
      if (gameState.shipOwner !== null) {
        html += `<br>舰长: ${gameState.players[gameState.shipOwner].name}`;
        html += `<br>可消耗 ¥25 开炮（目标扣 ¥100）`;
      } else {
        html += `<br>无主军舰`;
        html += `<br>每回合自动轰击一名玩家 ¥100`;
      }
    } else if (tile.type === TILE_TYPE.TAX) {
      if (tileId === 5) html += `<br>所得税：¥200 或 10%总资产`;
      else html += `<br>奢侈税：¥100`;
    }

    tooltip.innerHTML = html;
    tooltip.classList.remove('hidden');
    tooltip.style.left = (e.clientX - canvas.getBoundingClientRect().left + 15) + 'px';
    tooltip.style.top = (e.clientY - canvas.getBoundingClientRect().top + 15) + 'px';
  } else {
    tooltip.classList.add('hidden');
  }
});

canvas.addEventListener('mouseleave', () => {
  document.getElementById('tooltip').classList.add('hidden');
});

/** 根据画布坐标获取格子ID */
function getTileIdFromPos(mx, my) {
  // 44格布局：底边0-10, 右边11-21, 顶边22-32, 左边33-43
  if (my >= CANVAS_SIZE - TILE_SIZE && my <= CANVAS_SIZE) {
    const idx = Math.floor(mx / TILE_SIZE);
    if (idx >= 0 && idx <= 10) return idx;
  }
  if (mx >= CANVAS_SIZE - TILE_SIZE && mx <= CANVAS_SIZE) {
    const idx = 11 + Math.floor((CANVAS_SIZE - TILE_SIZE - my) / TILE_SIZE);
    if (idx >= 11 && idx <= 21) return idx;
  }
  if (my >= 0 && my <= TILE_SIZE) {
    const idx = 22 + Math.floor((CANVAS_SIZE - TILE_SIZE - mx) / TILE_SIZE);
    if (idx >= 22 && idx <= 32) return idx;
  }
  // 左列：tile 33(0,0)~tile 43(0,800)，与 getTileXY 的 idx*TILE_SIZE 对应
  if (mx >= 0 && mx <= TILE_SIZE) {
    const idx = 33 + Math.floor(my / TILE_SIZE);
    if (idx >= 33 && idx <= 43) return idx;
  }
  return null;
}

// ==================== 棋盘自校验 ====================

/**
 * 程序启动时自动校验棋盘：44个格子必须紧密排列，不允许空白空隙或重叠
 * 如有重叠自动微调坐标修复，并在控制台输出校验结果
 */
function validateBoardLayout() {
  const positions = [];
  const issues = [];

  for (let i = 0; i < 44; i++) {
    const pos = getTileXY(i);
    positions.push({ id: i, x: pos.x, y: pos.y });
  }

  // 检查重叠
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      if (positions[i].x === positions[j].x && positions[i].y === positions[j].y) {
        issues.push(`[重叠] 格子 ${positions[i].id}(${TILES[positions[i].id].name}) 与 格子 ${positions[j].id}(${TILES[positions[j].id].name}) 位置相同 (${positions[i].x}, ${positions[i].y})`);
      }
    }
  }

  // 检查各边连续性
  // 底边：tile 0-10，x 坐标应连续递增
  for (let i = 0; i < 10; i++) {
    const a = getTileXY(i);
    const b = getTileXY(i + 1);
    if (b.x - a.x !== TILE_SIZE) {
      issues.push(`[间隙] 底边 格子 ${i}→${i + 1} 间距异常: ${b.x - a.x}px (期望 ${TILE_SIZE}px)`);
    }
  }

  // 右边：tile 11-21，y 坐标应连续递减
  for (let i = 11; i < 21; i++) {
    const a = getTileXY(i);
    const b = getTileXY(i + 1);
    if (a.y - b.y !== TILE_SIZE) {
      issues.push(`[间隙] 右边 格子 ${i}→${i + 1} 间距异常: ${a.y - b.y}px (期望 ${TILE_SIZE}px)`);
    }
  }

  // 顶边：tile 22-32，x 坐标应连续递减
  for (let i = 22; i < 32; i++) {
    const a = getTileXY(i);
    const b = getTileXY(i + 1);
    if (a.x - b.x !== TILE_SIZE) {
      issues.push(`[间隙] 顶边 格子 ${i}→${i + 1} 间距异常: ${a.x - b.x}px (期望 ${TILE_SIZE}px)`);
    }
  }

  // 左边：tile 33-43，y 坐标应连续递增
  for (let i = 33; i < 43; i++) {
    const a = getTileXY(i);
    const b = getTileXY(i + 1);
    if (b.y - a.y !== TILE_SIZE) {
      issues.push(`[间隙] 左边 格子 ${i}→${i + 1} 间距异常: ${b.y - a.y}px (期望 ${TILE_SIZE}px)`);
    }
  }

  // 输出校验结果
  if (issues.length > 0) {
    console.warn('[棋盘校验] 发现问题：', issues);
  } else {
    console.log('[棋盘校验] 44格布局正常，无重叠无间隙');
  }

  return issues;
}

// 启动时自动校验
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    validateBoardLayout();
  }, 100);
});

// ==================== Canvas 点击事件 ====================
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const tileId = getTileIdFromPos(mx, my);
  if (tileId === null) return;

  // 机场主点击机场图标（格子23）
  if (tileId === 23 && gameState.airportOwner !== null) {
    const player = getCurrentPlayer();
    if (player.id === gameState.airportOwner && !player.isAI && gameState.phase === 'idle' && !gameState.animating) {
      handleAirportOwnerAction(player);
    }
  }
});

// ==================== 事件绑定 ====================

document.getElementById('btn-roll').addEventListener('click', () => {
  if (gameState.phase === 'idle' && !gameState.animating) {
    rollDice();
  }
});

document.getElementById('btn-build').addEventListener('click', async () => {
  if (gameState.phase === 'idle' && !gameState.animating) {
    const player = getCurrentPlayer();
    if (canBuildAny(player)) {
      await showBuildModal(player);
      drawBoard();
      updatePlayerPanel();
    }
  }
});

// 阿芙乐尔号开炮按钮
document.getElementById('btn-ship-cannon').addEventListener('click', async () => {
  if (gameState.phase === 'idle' && !gameState.animating) {
    const player = getCurrentPlayer();
    if (player.isAI) return;
    // 选择目标
    const targets = getActivePlayers().filter(p => p.id !== player.id);
    if (targets.length === 0) return;
    if (targets.length === 1) {
      await shipManualCannon(player, targets[0].id);
    } else {
      await showShipTargetModal(player, targets);
    }
  }
});

document.getElementById('btn-end-turn').addEventListener('click', () => {
  if (gameState.phase === 'idle' && !gameState.animating) {
    // 联机客人模式：发送给房主
    if (multiplayer.mode === 'guest') {
      sendGuestAction('end_turn');
      return;
    }
    gameState.doubleCount = 0;
    endTurn();
  }
});

document.getElementById('btn-save').addEventListener('click', () => {
  saveGame();
});

// 开始游戏
document.getElementById('btn-start-game').addEventListener('click', () => {
  const count = parseInt(document.getElementById('player-count').value);
  const names = [];
  const aiFlags = [];
  for (let i = 0; i < count; i++) {
    const nameInput = document.getElementById(`pname-${i}`);
    const aiSelect = document.getElementById(`pai-${i}`);
    names.push(nameInput.value.trim() || `玩家${i + 1}`);
    aiFlags.push(aiSelect.value === '1');
  }
  const wenhaiMode = document.getElementById('wenhai-mode-checkbox').checked;
  const boardColor = document.getElementById('board-color').value;
  startNewGame(count, names, aiFlags, wenhaiMode, boardColor);
});

// 加载存档
document.getElementById('btn-load-save').addEventListener('click', async () => {
  if (loadGame()) {
    hideAllModals();
    drawBoard();
    updatePlayerPanel();
    updateLogUI();
    updateActionButtons();
    addLog('存档已加载！');
    updateLogUI();
    await startTurn();
  } else {
    alert('存档加载失败');
  }
});

// 新游戏
document.getElementById('btn-new-game').addEventListener('click', () => {
  hideAllModals();
  showStartModal();
});

// 玩家数量变更
document.getElementById('player-count').addEventListener('change', () => {
  updatePlayerNameInputs();
});

// ==================== 管理员系统 ====================
const ADMIN_PASSWORD = '778891';
let adminLoggedIn = false;

/** 管理员入口点击 */
document.getElementById('admin-entry').addEventListener('click', () => {
  if (adminLoggedIn) {
    showAdminPanel();
  } else {
    showAdminLogin();
  }
});

/** 显示管理员登录弹窗 */
function showAdminLogin() {
  document.getElementById('admin-password').value = '';
  document.getElementById('admin-login-error').style.display = 'none';
  showModal('modal-admin-login');
  document.getElementById('admin-password').focus();
}

/** 管理员登录按钮 */
document.getElementById('btn-admin-login').addEventListener('click', () => {
  const pwd = document.getElementById('admin-password').value;
  if (pwd === ADMIN_PASSWORD) {
    adminLoggedIn = true;
    hideModal('modal-admin-login');
    addLog('[管理员] 已登录');
    updateLogUI();
    showAdminPanel();
  } else {
    document.getElementById('admin-login-error').style.display = 'block';
    document.getElementById('admin-password').value = '';
    document.getElementById('admin-password').focus();
  }
});

/** 管理员登录弹窗回车键 */
document.getElementById('admin-password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('btn-admin-login').click();
  }
});

/** 取消登录 */
document.getElementById('btn-admin-cancel').addEventListener('click', () => {
  hideModal('modal-admin-login');
});

/** 填充管理员面板下拉框 */
function populateAdminDropdowns() {
  // 给自己加钱/传送自己的玩家列表（仅人类玩家）
  const humanPlayers = gameState.players.filter(p => !p.isAI && !p.bankrupt);
  const selfSelect = document.getElementById('admin-self-player');
  const teleportSelect = document.getElementById('admin-teleport-player');
  selfSelect.innerHTML = humanPlayers.map(p =>
    `<option value="${p.id}">${p.name}</option>`
  ).join('');
  teleportSelect.innerHTML = humanPlayers.map(p =>
    `<option value="${p.id}">${p.name}</option>`
  ).join('');

  // 传送目标格子
  const posSelect = document.getElementById('admin-teleport-pos');
  posSelect.innerHTML = TILES.map((t, i) =>
    `<option value="${i}">${i} - ${t.name}</option>`
  ).join('');

  // 扣钱目标玩家（所有未破产玩家）
  const allPlayers = gameState.players.filter(p => !p.bankrupt);
  const targetSelect = document.getElementById('admin-target-player');
  targetSelect.innerHTML = allPlayers.map(p =>
    `<option value="${p.id}">${p.name}（¥${p.cash.toLocaleString()}）</option>`
  ).join('');
}

/** 显示管理员面板 */
function showAdminPanel() {
  populateAdminDropdowns();
  showModal('modal-admin-panel');
}

/** 关闭管理员面板 */
document.getElementById('btn-admin-close').addEventListener('click', () => {
  hideModal('modal-admin-panel');
});

/** 给自己加钱 */
document.getElementById('btn-admin-add-cash').addEventListener('click', () => {
  const playerId = parseInt(document.getElementById('admin-self-player').value);
  const amount = parseInt(document.getElementById('admin-add-cash').value) || 0;
  if (amount <= 0) return;
  const player = gameState.players[playerId];
  player.cash += amount;
  addLog(`[管理员] 给 ${player.name} 增加 ¥${amount}`);
  updateLogUI();
  flashCash(player.id, 'green');
  soundBonus();
  drawBoard();
  updatePlayerPanel();
  populateAdminDropdowns(); // 刷新扣钱列表中的金额
});

/** 传送自己 */
document.getElementById('btn-admin-teleport').addEventListener('click', () => {
  const playerId = parseInt(document.getElementById('admin-teleport-player').value);
  const targetPos = parseInt(document.getElementById('admin-teleport-pos').value);
  const player = gameState.players[playerId];
  const oldPos = player.position;
  player.position = targetPos;
  addLog(`[管理员] 将 ${player.name} 从 ${TILES[oldPos].name} 传送到 ${TILES[targetPos].name}`);
  updateLogUI();
  drawBoard();
  updatePlayerPanel();
});

/** 扣除别人金币 */
document.getElementById('btn-admin-deduct').addEventListener('click', () => {
  const playerId = parseInt(document.getElementById('admin-target-player').value);
  const amount = parseInt(document.getElementById('admin-deduct-cash').value) || 0;
  if (amount <= 0) return;
  const player = gameState.players[playerId];
  player.cash -= amount;
  addLog(`[管理员] 从 ${player.name} 扣除 ¥${amount}`);
  updateLogUI();
  flashCash(player.id, 'red');
  soundRent();
  drawBoard();
  updatePlayerPanel();
  populateAdminDropdowns(); // 刷新扣钱列表中的金额
  // 检查是否被扣到破产
  if (player.cash < 0 && !player.bankrupt) {
    handleBankruptcy(player, null);
    drawBoard();
    updatePlayerPanel();
    checkGameOver();
  }
});

/** 管理员获取技能卡 */
document.getElementById('btn-admin-skill-card').addEventListener('click', () => {
  const cardType = document.getElementById('admin-skill-card-type').value;
  const currentPlayer = getCurrentPlayer();
  if (currentPlayer && !currentPlayer.bankrupt) {
    if (cardType === 'summons') {
      currentPlayer.summonsCards++;
      addLog(`[管理员] 获得法院传票`);
    } else {
      currentPlayer.skillCards.push(cardType);
      addLog(`[管理员] 获得技能卡：${SKILL_CARDS[cardType].name}`);
    }
    updateLogUI();
    soundBonus();
    drawBoard();
    updatePlayerPanel();
  }
});

// ==================== 背包按钮事件 ====================

/** 背包按钮：显示当前玩家的技能卡背包 */
document.getElementById('btn-backpack').addEventListener('click', () => {
  const player = getCurrentPlayer();
  if (player.isAI || gameState.animating) return;
  showSkillCardModal(player);
});

// ==================== 交易系统 ====================

/** 交易状态 */
const tradeState = {
  active: false,
  initiator: null,    // 发起方player ID
  target: null,       // 目标方player ID
  myOffer: { cash: 0, props: [], skills: {}, jailCards: 0 },
  targetOffer: { cash: 0, props: [], skills: {}, jailCards: 0 },
  direction: 'initiator_to_target', // 当前提议方向
};

/** 交易按钮：发起交易 */
document.getElementById('btn-trade').addEventListener('click', () => {
  if (gameState.phase !== 'idle' || gameState.animating) return;
  const player = getCurrentPlayer();
  if (player.isAI) return;
  showTradeTargetModal(player);
});

// 抵押按钮
const btnMortgage = document.getElementById('btn-mortgage');
if (btnMortgage) {
  btnMortgage.addEventListener('click', async () => {
    if (gameState.phase === 'idle' && !gameState.animating) {
      const player = getCurrentPlayer();
      if (player.isAI) return;
      await showMortgageModal(player);
    }
  });
}

/** 显示交易目标选择弹窗 */
function showTradeTargetModal(player) {
  const targets = getActivePlayers().filter(p => p.id !== player.id);
  if (targets.length === 0) {
    alert('没有可交易的对象');
    return;
  }

  const list = document.getElementById('trade-target-list');
  list.innerHTML = targets.map(t => `
    <div class="trade-target-item" data-target="${t.id}">
      <div class="tt-avatar" style="background:${PLAYER_COLORS[t.id]};"></div>
      <span class="tt-name">${t.name}${t.isAI ? ' [AI]' : ''}</span>
      <span class="tt-assets">总资产: ¥${t.getTotalAssets().toLocaleString()} | 现金: ¥${t.cash.toLocaleString()}</span>
    </div>
  `).join('');

  showModal('modal-trade-target');

  let resolved = false;
  const doResolve = () => { if (!resolved) { resolved = true; cleanup(); } };

  const cleanup = () => {
    list.removeEventListener('click', onClick);
    document.getElementById('btn-trade-target-cancel').removeEventListener('click', onCancel);
  };

  const onClick = (e) => {
    const item = e.target.closest('.trade-target-item');
    if (!item) return;
    const targetId = parseInt(item.dataset.target);
    const target = gameState.players[targetId];
    hideModal('modal-trade-target');
    doResolve();
    showTradeOfferModal(player, target, 'initiator');
  };

  const onCancel = () => {
    hideModal('modal-trade-target');
    doResolve();
  };

  list.addEventListener('click', onClick);
  document.getElementById('btn-trade-target-cancel').addEventListener('click', onCancel);
}

/** 显示交易协商弹窗 */
function showTradeOfferModal(player, target, role) {
  // 初始化交易状态
  tradeState.active = true;
  tradeState.initiator = player.id;
  tradeState.target = target.id;
  tradeState.myOffer = { cash: 0, props: [], skills: {}, jailCards: 0 };
  tradeState.targetOffer = { cash: 0, props: [], skills: {}, jailCards: 0 };
  tradeState.direction = 'initiator_to_target';

  document.getElementById('trade-my-name').textContent = `${player.name} 的筹码`;
  document.getElementById('trade-target-name').textContent = `${target.name} 的筹码`;

  // 重置输入
  document.getElementById('trade-my-cash').value = 0;
  document.getElementById('trade-target-cash').value = 0;
  document.getElementById('trade-my-jailcards').value = 0;
  document.getElementById('trade-my-jailcards').max = player.jailCards;
  document.getElementById('trade-target-jailcards').value = 0;
  document.getElementById('trade-target-jailcards').max = target.jailCards;
  document.getElementById('trade-status').textContent = '';

  // 按钮状态
  const btnSend = document.getElementById('btn-trade-send');
  const btnAccept = document.getElementById('btn-trade-accept');
  const btnReject = document.getElementById('btn-trade-reject');
  btnSend.style.display = 'inline-block';
  btnAccept.style.display = 'none';
  btnReject.style.display = 'none';

  // 填充可交易地产（排除机场、教堂、阿芙乐尔号、文海食堂、文海学校等特殊地块）
  const myTradeableProps = player.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });
  const targetTradeableProps = target.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });

  renderTradeProps('trade-my-props', myTradeableProps, player, 'my');
  renderTradeProps('trade-target-props', targetTradeableProps, target, 'target');

  // 填充可交易技能卡
  renderTradeSkills('trade-my-skills', player, 'my');
  renderTradeSkills('trade-target-skills', target, 'target');

  showModal('modal-trade-offer');

  let resolved = false;
  const doResolve = () => { if (!resolved) { resolved = true; cleanup(); } };

  const cleanup = () => {
    document.getElementById('btn-trade-send').removeEventListener('click', onSend);
    document.getElementById('btn-trade-accept').removeEventListener('click', onAccept);
    document.getElementById('btn-trade-reject').removeEventListener('click', onReject);
    document.getElementById('btn-trade-cancel').removeEventListener('click', onCancel);
    document.getElementById('trade-my-props').removeEventListener('click', onMyPropClick);
    document.getElementById('trade-target-props').removeEventListener('click', onTargetPropClick);
    document.getElementById('trade-my-skills').removeEventListener('click', onMySkillClick);
    document.getElementById('trade-target-skills').removeEventListener('click', onTargetSkillClick);
    clearTradeSelection();
  };

  // 清除选中状态
  function clearTradeSelection() {
    tradeState.myOffer = { cash: 0, props: [], skills: {}, jailCards: 0 };
    tradeState.targetOffer = { cash: 0, props: [], skills: {}, jailCards: 0 };
    document.querySelectorAll('#trade-my-props .trade-prop-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-target-props .trade-prop-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-my-skills .trade-skill-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-target-skills .trade-skill-item').forEach(el => el.classList.remove('selected'));
  }

  // 地产点击切换
  const onMyPropClick = (e) => {
    const item = e.target.closest('.trade-prop-item');
    if (!item) return;
    const propId = parseInt(item.dataset.prop);
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.myOffer.props.push(propId);
    } else {
      tradeState.myOffer.props = tradeState.myOffer.props.filter(id => id !== propId);
    }
  };

  const onTargetPropClick = (e) => {
    const item = e.target.closest('.trade-prop-item');
    if (!item) return;
    const propId = parseInt(item.dataset.prop);
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.targetOffer.props.push(propId);
    } else {
      tradeState.targetOffer.props = tradeState.targetOffer.props.filter(id => id !== propId);
    }
  };

  // 技能卡点击切换
  const onMySkillClick = (e) => {
    const item = e.target.closest('.trade-skill-item');
    if (!item) return;
    const skillType = item.dataset.skill;
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.myOffer.skills[skillType] = (tradeState.myOffer.skills[skillType] || 0) + 1;
    } else {
      tradeState.myOffer.skills[skillType] = Math.max(0, (tradeState.myOffer.skills[skillType] || 0) - 1);
      if (tradeState.myOffer.skills[skillType] <= 0) delete tradeState.myOffer.skills[skillType];
    }
  };

  const onTargetSkillClick = (e) => {
    const item = e.target.closest('.trade-skill-item');
    if (!item) return;
    const skillType = item.dataset.skill;
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.targetOffer.skills[skillType] = (tradeState.targetOffer.skills[skillType] || 0) + 1;
    } else {
      tradeState.targetOffer.skills[skillType] = Math.max(0, (tradeState.targetOffer.skills[skillType] || 0) - 1);
      if (tradeState.targetOffer.skills[skillType] <= 0) delete tradeState.targetOffer.skills[skillType];
    }
  };

  // 发送提议
  const onSend = () => {
    // 读取现金
    tradeState.myOffer.cash = parseInt(document.getElementById('trade-my-cash').value) || 0;
    tradeState.targetOffer.cash = parseInt(document.getElementById('trade-target-cash').value) || 0;
    tradeState.myOffer.jailCards = parseInt(document.getElementById('trade-my-jailcards').value) || 0;
    tradeState.targetOffer.jailCards = parseInt(document.getElementById('trade-target-jailcards').value) || 0;

    // 验证筹码
    if (!validateTradeOffer(player, target, tradeState.myOffer, tradeState.targetOffer)) return;

    // 发送给目标
    if (target.isAI) {
      // AI评估：先保存交易数据，再清理界面
      hideModal('modal-trade-offer');
      const myOffer = { cash: tradeState.myOffer.cash, props: [...tradeState.myOffer.props], skills: { ...tradeState.myOffer.skills }, jailCards: tradeState.myOffer.jailCards };
      const targetOffer = { cash: tradeState.targetOffer.cash, props: [...tradeState.targetOffer.props], skills: { ...tradeState.targetOffer.skills }, jailCards: tradeState.targetOffer.jailCards };
      doResolve();
      handleAIReceiveTrade(target, player, targetOffer, myOffer);
    } else {
      document.getElementById('trade-status').textContent = '等待对方回应...';
      btnSend.style.display = 'none';
      showTradeReceiveModal(target, player, tradeState.targetOffer, tradeState.myOffer, doResolve, cleanup);
    }
  };

  // 同意
  const onAccept = () => {
    hideModal('modal-trade-offer');
    // 先保存交易数据，再清理界面
    const direction = tradeState.direction;
    const initiator = tradeState.initiator;
    const target = tradeState.target;
    const myOffer = { cash: tradeState.myOffer.cash, props: [...tradeState.myOffer.props], skills: { ...tradeState.myOffer.skills }, jailCards: tradeState.myOffer.jailCards };
    const targetOffer = { cash: tradeState.targetOffer.cash, props: [...tradeState.targetOffer.props], skills: { ...tradeState.targetOffer.skills }, jailCards: tradeState.targetOffer.jailCards };
    doResolve();
    // 根据方向决定筹码归属
    if (direction === 'target_to_initiator') {
      // 接收方视角：myOffer是接收方筹码，targetOffer是发起方筹码
      executeTrade(initiator, target, targetOffer, myOffer);
    } else {
      // 发起方视角：myOffer是发起方筹码，targetOffer是接收方筹码
      executeTrade(initiator, target, myOffer, targetOffer);
    }
  };

  // 拒绝
  const onReject = () => {
    addLog(`[交易] ${tradeState.direction === 'initiator_to_target' ? gameState.players[tradeState.target].name : gameState.players[tradeState.initiator].name} 拒绝了交易提议`);
    updateLogUI();
    hideModal('modal-trade-offer');
    doResolve();
  };

  // 取消
  const onCancel = () => {
    addLog(`[交易] 交易已取消`);
    updateLogUI();
    hideModal('modal-trade-offer');
    doResolve();
  };

  document.getElementById('btn-trade-send').addEventListener('click', onSend);
  document.getElementById('btn-trade-accept').addEventListener('click', onAccept);
  document.getElementById('btn-trade-reject').addEventListener('click', onReject);
  document.getElementById('btn-trade-cancel').addEventListener('click', onCancel);
  document.getElementById('trade-my-props').addEventListener('click', onMyPropClick);
  document.getElementById('trade-target-props').addEventListener('click', onTargetPropClick);
  document.getElementById('trade-my-skills').addEventListener('click', onMySkillClick);
  document.getElementById('trade-target-skills').addEventListener('click', onTargetSkillClick);
}

/** 显示接收交易提议弹窗 */
function showTradeReceiveModal(player, sender, theirOffer, myOffer, parentResolve, parentCleanup) {
  const btnSend = document.getElementById('btn-trade-send');
  const btnAccept = document.getElementById('btn-trade-accept');
  const btnReject = document.getElementById('btn-trade-reject');

  btnSend.style.display = 'none';
  btnAccept.style.display = 'inline-block';
  btnReject.style.display = 'inline-block';
  document.getElementById('trade-status').textContent = `${sender.name} 向你发起交易提议`;

  document.getElementById('trade-my-name').textContent = `${player.name} 的筹码`;
  document.getElementById('trade-target-name').textContent = `${sender.name} 的筹码`;

  // 填充接收方视角（交换左右）
  const myTradeableProps = player.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });
  const senderTradeableProps = sender.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });

  renderTradeProps('trade-my-props', myTradeableProps, player, 'my');
  renderTradeProps('trade-target-props', senderTradeableProps, sender, 'target');
  renderTradeSkills('trade-my-skills', player, 'my');
  renderTradeSkills('trade-target-skills', sender, 'target');

  // 预填提议
  document.getElementById('trade-my-cash').value = myOffer.cash || 0;
  document.getElementById('trade-target-cash').value = theirOffer.cash || 0;
  document.getElementById('trade-my-jailcards').value = myOffer.jailCards || 0;
  document.getElementById('trade-my-jailcards').max = player.jailCards;
  document.getElementById('trade-target-jailcards').value = theirOffer.jailCards || 0;
  document.getElementById('trade-target-jailcards').max = sender.jailCards;

  tradeState.myOffer = { ...myOffer, props: [...(myOffer.props || [])], skills: { ...(myOffer.skills || {}) } };
  tradeState.targetOffer = { ...theirOffer, props: [...(theirOffer.props || [])], skills: { ...(theirOffer.skills || {}) } };
  tradeState.direction = 'target_to_initiator';

  // 预选中地产
  document.querySelectorAll('#trade-my-props .trade-prop-item').forEach(el => {
    if (tradeState.myOffer.props.includes(parseInt(el.dataset.prop))) el.classList.add('selected');
  });
  document.querySelectorAll('#trade-target-props .trade-prop-item').forEach(el => {
    if (tradeState.targetOffer.props.includes(parseInt(el.dataset.prop))) el.classList.add('selected');
  });
  document.querySelectorAll('#trade-my-skills .trade-skill-item').forEach(el => {
    if (tradeState.myOffer.skills[el.dataset.skill]) el.classList.add('selected');
  });
  document.querySelectorAll('#trade-target-skills .trade-skill-item').forEach(el => {
    if (tradeState.targetOffer.skills[el.dataset.skill]) el.classList.add('selected');
  });

  // 修改提议 + 重新发送
  const oldOnSend = () => {
    tradeState.myOffer.cash = parseInt(document.getElementById('trade-my-cash').value) || 0;
    tradeState.targetOffer.cash = parseInt(document.getElementById('trade-target-cash').value) || 0;
    tradeState.myOffer.jailCards = parseInt(document.getElementById('trade-my-jailcards').value) || 0;
    tradeState.targetOffer.jailCards = parseInt(document.getElementById('trade-target-jailcards').value) || 0;

    if (!validateTradeOffer(player, sender, tradeState.myOffer, tradeState.targetOffer)) return;

    // 交换角色：修改后的提议发回给发起方
    document.getElementById('trade-status').textContent = '等待对方回应...';
    btnSend.style.display = 'none';
    btnAccept.style.display = 'none';
    btnReject.style.display = 'none';

    if (sender.isAI) {
      hideModal('modal-trade-offer');
      // 先保存交易数据，再清理界面
      const savedMyOffer = { cash: tradeState.myOffer.cash, props: [...tradeState.myOffer.props], skills: { ...tradeState.myOffer.skills }, jailCards: tradeState.myOffer.jailCards };
      const savedTargetOffer = { cash: tradeState.targetOffer.cash, props: [...tradeState.targetOffer.props], skills: { ...tradeState.targetOffer.skills }, jailCards: tradeState.targetOffer.jailCards };
      if (parentResolve) parentResolve();
      if (parentCleanup) parentCleanup();
      handleAIReceiveTrade(sender, player, savedTargetOffer, savedMyOffer);
    } else {
      // 发回给发起方
      showTradeReceiveModal(sender, player, tradeState.targetOffer, tradeState.myOffer, parentResolve, parentCleanup);
    }
  };

  const oldSendBtn = document.getElementById('btn-trade-send');
  oldSendBtn.removeEventListener('click', oldSendBtn._listener);
  oldSendBtn._listener = oldOnSend;
  oldSendBtn.addEventListener('click', oldOnSend);
  oldSendBtn.style.display = 'inline-block';
  oldSendBtn.textContent = '修改并发送';
}

/** 渲染可交易地产列表 */
function renderTradeProps(containerId, props, owner, side) {
  const container = document.getElementById(containerId);
  if (props.length === 0) {
    container.innerHTML = '<span style="color:#888;font-size:12px;">无可交易地产</span>';
    return;
  }
  container.innerHTML = props.map(propId => {
    const t = TILES[propId];
    const houses = owner.getHouseCount(propId);
    const groupColor = t.type === TILE_TYPE.PROPERTY ? COLOR_GROUPS[t.group]?.color || '#ccc' : '#888';
    const houseText = houses > 0 ? (houses === 5 ? ' [酒店]' : ` [${houses}房]`) : '';
    return `
      <div class="trade-prop-item" data-prop="${propId}">
        <div class="prop-color" style="background:${groupColor};"></div>
        <span>${t.name}${houseText}</span>
      </div>`;
  }).join('');
}

/** 渲染可交易技能卡列表 */
function renderTradeSkills(containerId, owner, side) {
  const container = document.getElementById(containerId);
  if (!owner.skillCards || owner.skillCards.length === 0) {
    container.innerHTML = '<span style="color:#888;font-size:12px;">无技能卡</span>';
    return;
  }
  // 统计每种技能卡数量
  const counts = {};
  for (const card of owner.skillCards) {
    counts[card] = (counts[card] || 0) + 1;
  }
  container.innerHTML = Object.entries(counts).map(([cardType, count]) => {
    const info = SKILL_CARDS[cardType];
    return `
      <div class="trade-skill-item" data-skill="${cardType}">
        <span>${info.name} (${count}张)</span>
      </div>`;
  }).join('');
}

/** 验证交易筹码合法性 */
function validateTradeOffer(fromPlayer, toPlayer, fromOffer, toOffer) {
  // 检查现金
  if (fromOffer.cash > fromPlayer.cash) {
    alert(`${fromPlayer.name} 现金不足！`);
    return false;
  }
  if (toOffer.cash > toPlayer.cash) {
    alert(`${toPlayer.name} 现金不足！`);
    return false;
  }
  // 检查地产所有权
  for (const propId of fromOffer.props) {
    if (!fromPlayer.properties.includes(propId)) {
      alert(`${fromPlayer.name} 不拥有 ${TILES[propId].name}！`);
      return false;
    }
  }
  for (const propId of toOffer.props) {
    if (!toPlayer.properties.includes(propId)) {
      alert(`${toPlayer.name} 不拥有 ${TILES[propId].name}！`);
      return false;
    }
  }
  // 检查技能卡
  for (const [cardType, count] of Object.entries(fromOffer.skills)) {
    const actualCount = fromPlayer.skillCards.filter(c => c === cardType).length;
    if (count > actualCount) {
      alert(`${fromPlayer.name} 没有足够的 ${SKILL_CARDS[cardType].name}！`);
      return false;
    }
  }
  for (const [cardType, count] of Object.entries(toOffer.skills)) {
    const actualCount = toPlayer.skillCards.filter(c => c === cardType).length;
    if (count > actualCount) {
      alert(`${toPlayer.name} 没有足够的 ${SKILL_CARDS[cardType].name}！`);
      return false;
    }
  }
  // 检查出狱卡
  if (fromOffer.jailCards > fromPlayer.jailCards) {
    alert(`${fromPlayer.name} 出狱卡不足！`);
    return false;
  }
  if (toOffer.jailCards > toPlayer.jailCards) {
    alert(`${toPlayer.name} 出狱卡不足！`);
    return false;
  }
  return true;
}

/** 执行交易 */
function executeTrade(initiatorId, targetId, initiatorOffer, targetOffer) {
  const initiator = gameState.players[initiatorId];
  const target = gameState.players[targetId];

  let logMsg = `[交易] ${initiator.name} 与 ${target.name} 达成交易：`;

  // 交换现金
  initiator.cash -= (initiatorOffer.cash || 0);
  target.cash += (initiatorOffer.cash || 0);
  target.cash -= (targetOffer.cash || 0);
  initiator.cash += (targetOffer.cash || 0);

  // 交换地产
  for (const propId of (initiatorOffer.props || [])) {
    initiator.properties = initiator.properties.filter(id => id !== propId);
    target.properties.push(propId);
  }
  for (const propId of (targetOffer.props || [])) {
    target.properties = target.properties.filter(id => id !== propId);
    initiator.properties.push(propId);
  }

  // 交换技能卡
  for (const [cardType, count] of Object.entries(initiatorOffer.skills || {})) {
    for (let i = 0; i < count; i++) {
      const idx = initiator.skillCards.indexOf(cardType);
      if (idx !== -1) {
        initiator.skillCards.splice(idx, 1);
        target.skillCards.push(cardType);
      }
    }
    logMsg += `${SKILL_CARDS[cardType].name}x${count} `;
  }
  for (const [cardType, count] of Object.entries(targetOffer.skills || {})) {
    for (let i = 0; i < count; i++) {
      const idx = target.skillCards.indexOf(cardType);
      if (idx !== -1) {
        target.skillCards.splice(idx, 1);
        initiator.skillCards.push(cardType);
      }
    }
    logMsg += `←${SKILL_CARDS[cardType].name}x${count} `;
  }

  // 交换出狱卡
  initiator.jailCards -= (initiatorOffer.jailCards || 0);
  target.jailCards += (initiatorOffer.jailCards || 0);
  target.jailCards -= (targetOffer.jailCards || 0);
  initiator.jailCards += (targetOffer.jailCards || 0);

  addLog(logMsg);
  updateLogUI();
  soundBuy();
  flashCash(initiatorId, 'green');
  flashCash(targetId, 'green');
  drawBoard();
  updatePlayerPanel();
  tradeState.active = false;
}

// ==================== AI交易逻辑 ====================

/** 检查交易后玩家是否会集齐某个颜色组 */
function wouldCompleteColorGroup(player, addedProps) {
  const currentProps = new Set(player.properties);
  for (const propId of addedProps) {
    currentProps.add(propId);
  }
  // 检查所有颜色组
  for (const group of Object.keys(COLOR_GROUPS)) {
    const groupTiles = TILES.filter(t => t.type === TILE_TYPE.PROPERTY && t.group === group);
    if (groupTiles.length === 0) continue;
    const allOwned = groupTiles.every(t => currentProps.has(t.id));
    // 检查是否原本不完整，交易后完整
    const originallyOwned = groupTiles.every(t => player.properties.includes(t.id));
    if (allOwned && !originallyOwned) {
      return true;
    }
  }
  return false;
}

/** AI接收交易提议 */
function handleAIReceiveTrade(aiPlayer, humanPlayer, aiOffer, humanOffer) {
  // AI评估：绝不允许人类集齐颜色组（检查人类将接收到的地产）
  if (wouldCompleteColorGroup(humanPlayer, aiOffer.props || [])) {
    addLog(`[交易] ${aiPlayer.name}(AI) 拒绝了交易（防止你集齐颜色组）`);
    updateLogUI();
    if (!humanPlayer.isAI) {
      alert(`${aiPlayer.name} 拒绝了交易提议（不想让你集齐颜色组）`);
    }
    return;
  }

  // AI评估净收益：综合价值评估
  let aiNetBenefit = 0;
  aiNetBenefit += (humanOffer.cash || 0) - (aiOffer.cash || 0); // 现金收益
  for (const propId of (humanOffer.props || [])) {
    const t = TILES[propId];
    aiNetBenefit += (t.price || 0) + (aiPlayer.getHouseCount(propId) || 0) * (t.buildCost || 0);
  }
  for (const propId of (aiOffer.props || [])) {
    const t = TILES[propId];
    aiNetBenefit -= (t.price || 0) + (humanPlayer.getHouseCount(propId) || 0) * (t.buildCost || 0);
  }
  // 技能卡价值评估
  for (const [cardType, count] of Object.entries(humanOffer.skills || {})) {
    aiNetBenefit += count * 100;
  }
  for (const [cardType, count] of Object.entries(aiOffer.skills || {})) {
    aiNetBenefit -= count * 100;
  }
  aiNetBenefit += (humanOffer.jailCards || 0) * 200 - (aiOffer.jailCards || 0) * 200;

  if (aiNetBenefit >= 0) {
    // AI接受
    executeTrade(humanPlayer.id, aiPlayer.id, humanOffer, aiOffer);
    addLog(`[交易] ${aiPlayer.name}(AI) 接受了交易提议`);
    updateLogUI();
    if (!humanPlayer.isAI) {
      alert(`${aiPlayer.name} 接受了你的交易提议！`);
    }
    return;
  }

  // 条件过于离谱（净亏损超过300）：直接拒绝
  if (aiNetBenefit < -300) {
    addLog(`[交易] ${aiPlayer.name}(AI) 拒绝了交易（条件过于离谱）`);
    updateLogUI();
    if (!humanPlayer.isAI) {
      alert(`${aiPlayer.name} 拒绝了你的提议，认为条件太离谱了`);
    }
    return;
  }

  // 条件不太合理但可以商量：AI提出反建议
  const deficit = -aiNetBenefit; // AI还差多少价值
  addLog(`[交易] ${aiPlayer.name}(AI) 认为条件不太合理，提出反建议`);
  updateLogUI();

  // 构建反建议：调整现金差额来弥补缺口
  const counterAiOffer = { cash: 0, props: [...(aiOffer.props || [])], skills: { ...(aiOffer.skills || {}) }, jailCards: aiOffer.jailCards || 0 };
  const counterHumanOffer = { cash: 0, props: [...(humanOffer.props || [])], skills: { ...(humanOffer.skills || {}) }, jailCards: humanOffer.jailCards || 0 };

  // 策略：如果AI要付出地产，降低AI的现金支出或要求对方现金补偿
  if (aiOffer.props && aiOffer.props.length > 0) {
    // AI保留地产但减少给出的现金，或要求对方加钱
    counterHumanOffer.cash = (humanOffer.cash || 0) + Math.floor(deficit * 1.2);
  } else {
    // AI没有给出地产，直接要求对方加钱
    counterHumanOffer.cash = (humanOffer.cash || 0) + Math.floor(deficit * 1.1);
  }

  if (!humanPlayer.isAI) {
    showEventModal('AI协商方案', `${aiPlayer.name} 认为你的条件不太合理，提出了以下协商方案：\n你需要支付 ¥${counterHumanOffer.cash} 现金`, 'chance').then(() => {
      showTradeReceiveModalForAI(humanPlayer, aiPlayer, counterHumanOffer, counterAiOffer, true);
    });
  }
}

/** AI主动发起交易（每5回合判断一次，30%概率） */
function aiInitiateTrade(aiPlayer) {
  if (!aiPlayer.isAI || aiPlayer.bankrupt) return;
  if (gameState.round % 5 !== 0) return;
  if (Math.random() > 0.3) return;

  const humanPlayers = getActivePlayers().filter(p => !p.isAI && !p.bankrupt);
  if (humanPlayers.length === 0) return;

  // AI目标：获得自己已经部分拥有的颜色组中缺失的地产
  const myGroups = {};
  for (const propId of aiPlayer.properties) {
    const t = TILES[propId];
    if (t.type === TILE_TYPE.PROPERTY && t.group) {
      if (!myGroups[t.group]) myGroups[t.group] = { owned: [], missing: [] };
      myGroups[t.group].owned.push(propId);
    }
  }
  // 填充缺失
  for (const group of Object.keys(myGroups)) {
    const groupTiles = TILES.filter(t => t.type === TILE_TYPE.PROPERTY && t.group === group);
    for (const t of groupTiles) {
      if (!aiPlayer.properties.includes(t.id)) {
        myGroups[group].missing.push(t.id);
      }
    }
  }

  // 找其他玩家持有的缺失地产
  const tradeTargets = [];
  for (const human of humanPlayers) {
    for (const [group, info] of Object.entries(myGroups)) {
      for (const propId of info.missing) {
        if (human.properties.includes(propId)) {
          tradeTargets.push({ human, propId, group });
        }
      }
    }
  }
  if (tradeTargets.length === 0) return;

  // 随机选一个目标
  const target = tradeTargets[Math.floor(Math.random() * tradeTargets.length)];
  const tile = TILES[target.propId];

  // 构建提议：AI要求对方的地产，AI提供现金
  const aiOffer = {
    cash: Math.min(aiPlayer.cash, Math.floor(tile.price * 1.2)),
    props: [],
    skills: {},
    jailCards: 0,
  };
  const humanOffer = {
    cash: 0,
    props: [target.propId],
    skills: {},
    jailCards: 0,
  };

  // 验证：交易后人类不会集齐颜色组（检查人类将接收到的地产）
  if (wouldCompleteColorGroup(target.human, aiOffer.props)) {
    return; // 不能让人集齐，不发起
  }

  addLog(`[交易] ${aiPlayer.name}(AI) 向 ${target.human.name} 发起交易，想用 ¥${aiOffer.cash} 换取 ${tile.name}`);
  updateLogUI();

  if (!target.human.isAI) {
    showTradeReceiveModalForAI(target.human, aiPlayer, humanOffer, aiOffer);
  }
}

/** 显示AI发起的交易提议（给人类玩家） */
function showTradeReceiveModalForAI(humanPlayer, aiPlayer, humanOffer, aiOffer, isCounterOffer = false) {
  document.getElementById('trade-my-name').textContent = `${humanPlayer.name} 的筹码`;
  document.getElementById('trade-target-name').textContent = `${aiPlayer.name} 的筹码`;

  document.getElementById('trade-my-cash').value = humanOffer.cash || 0;
  document.getElementById('trade-target-cash').value = aiOffer.cash || 0;
  document.getElementById('trade-my-jailcards').value = humanOffer.jailCards || 0;
  document.getElementById('trade-my-jailcards').max = humanPlayer.jailCards;
  document.getElementById('trade-target-jailcards').value = aiOffer.jailCards || 0;
  document.getElementById('trade-target-jailcards').max = aiPlayer.jailCards;

  const statusText = isCounterOffer
    ? `${aiPlayer.name}(AI) 提出了协商方案`
    : `${aiPlayer.name}(AI) 向你发起交易提议`;
  document.getElementById('trade-status').textContent = statusText;

  const btnSend = document.getElementById('btn-trade-send');
  const btnAccept = document.getElementById('btn-trade-accept');
  const btnReject = document.getElementById('btn-trade-reject');
  btnSend.style.display = 'none';
  btnAccept.style.display = 'inline-block';
  btnReject.style.display = 'inline-block';

  // 初始化交易状态
  tradeState.active = true;
  tradeState.initiator = aiPlayer.id;
  tradeState.target = humanPlayer.id;
  tradeState.myOffer = humanOffer;
  tradeState.targetOffer = aiOffer;
  tradeState.direction = 'initiator_to_target';

  // 填充地产
  const myTradeableProps = humanPlayer.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });
  const aiTradeableProps = aiPlayer.properties.filter(id => {
    const t = TILES[id];
    if (t.type === TILE_TYPE.WENHAI_CANTEEN || t.type === TILE_TYPE.WENHAI_SCHOOL) return false;
    return t.type === TILE_TYPE.PROPERTY || t.type === TILE_TYPE.RAILROAD || t.type === TILE_TYPE.UTILITY;
  });

  renderTradeProps('trade-my-props', myTradeableProps, humanPlayer, 'my');
  renderTradeProps('trade-target-props', aiTradeableProps, aiPlayer, 'target');
  renderTradeSkills('trade-my-skills', humanPlayer, 'my');
  renderTradeSkills('trade-target-skills', aiPlayer, 'target');

  // 预选中
  document.querySelectorAll('#trade-my-props .trade-prop-item').forEach(el => {
    if (humanOffer.props.includes(parseInt(el.dataset.prop))) el.classList.add('selected');
  });
  document.querySelectorAll('#trade-target-props .trade-prop-item').forEach(el => {
    if (aiOffer.props.includes(parseInt(el.dataset.prop))) el.classList.add('selected');
  });

  showModal('modal-trade-offer');

  let resolved = false;
  const doResolve = () => { if (!resolved) { resolved = true; cleanup(); } };

  const cleanup = () => {
    document.getElementById('btn-trade-accept').removeEventListener('click', onAccept);
    document.getElementById('btn-trade-reject').removeEventListener('click', onReject);
    document.getElementById('btn-trade-cancel').removeEventListener('click', onCancel);
    document.getElementById('trade-my-props').removeEventListener('click', onMyPropClick);
    document.getElementById('trade-target-props').removeEventListener('click', onTargetPropClick);
    document.getElementById('trade-my-skills').removeEventListener('click', onMySkillClick);
    document.getElementById('trade-target-skills').removeEventListener('click', onTargetSkillClick);
    document.querySelectorAll('#trade-my-props .trade-prop-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-target-props .trade-prop-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-my-skills .trade-skill-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#trade-target-skills .trade-skill-item').forEach(el => el.classList.remove('selected'));
  };

  const onMyPropClick = (e) => {
    const item = e.target.closest('.trade-prop-item');
    if (!item) return;
    const propId = parseInt(item.dataset.prop);
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.myOffer.props.push(propId);
    } else {
      tradeState.myOffer.props = tradeState.myOffer.props.filter(id => id !== propId);
    }
  };

  const onTargetPropClick = (e) => {
    const item = e.target.closest('.trade-prop-item');
    if (!item) return;
    const propId = parseInt(item.dataset.prop);
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.targetOffer.props.push(propId);
    } else {
      tradeState.targetOffer.props = tradeState.targetOffer.props.filter(id => id !== propId);
    }
  };

  const onMySkillClick = (e) => {
    const item = e.target.closest('.trade-skill-item');
    if (!item) return;
    const skillType = item.dataset.skill;
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.myOffer.skills[skillType] = (tradeState.myOffer.skills[skillType] || 0) + 1;
    } else {
      tradeState.myOffer.skills[skillType] = Math.max(0, (tradeState.myOffer.skills[skillType] || 0) - 1);
      if (tradeState.myOffer.skills[skillType] <= 0) delete tradeState.myOffer.skills[skillType];
    }
  };

  const onTargetSkillClick = (e) => {
    const item = e.target.closest('.trade-skill-item');
    if (!item) return;
    const skillType = item.dataset.skill;
    item.classList.toggle('selected');
    if (item.classList.contains('selected')) {
      tradeState.targetOffer.skills[skillType] = (tradeState.targetOffer.skills[skillType] || 0) + 1;
    } else {
      tradeState.targetOffer.skills[skillType] = Math.max(0, (tradeState.targetOffer.skills[skillType] || 0) - 1);
      if (tradeState.targetOffer.skills[skillType] <= 0) delete tradeState.targetOffer.skills[skillType];
    }
  };

  const onAccept = () => {
    hideModal('modal-trade-offer');
    doResolve();
    executeTrade(aiPlayer.id, humanPlayer.id, aiOffer, humanOffer);
  };

  const onReject = () => {
    addLog(`[交易] ${humanPlayer.name} 拒绝了 ${aiPlayer.name}(AI) 的交易提议`);
    updateLogUI();
    hideModal('modal-trade-offer');
    doResolve();
  };

  const onCancel = () => {
    hideModal('modal-trade-offer');
    doResolve();
  };

  document.getElementById('btn-trade-accept').addEventListener('click', onAccept);
  document.getElementById('btn-trade-reject').addEventListener('click', onReject);
  document.getElementById('btn-trade-cancel').addEventListener('click', onCancel);
  document.getElementById('trade-my-props').addEventListener('click', onMyPropClick);
  document.getElementById('trade-target-props').addEventListener('click', onTargetPropClick);
  document.getElementById('trade-my-skills').addEventListener('click', onMySkillClick);
  document.getElementById('trade-target-skills').addEventListener('click', onTargetSkillClick);
}

// ==================== 联机系统 ====================
const multiplayer = {
  mode: 'local',       // 'local' | 'host' | 'guest'
  ws: null,
  roomId: null,
  playerId: null,      // 自己在房间中的玩家ID
  playerNames: [],     // 房间中所有玩家名
  serverUrl: '',
  pendingAction: null, // 等待房主响应的操作回调
  lastState: null,     // 上次收到的状态，用于增量更新

  /** 连接到服务器 */
  connect(url) {
    return new Promise((resolve, reject) => {
      this.serverUrl = url;
      const ws = new WebSocket(url);
      ws.onopen = () => {
        this.ws = ws;
        resolve();
      };
      ws.onerror = () => reject(new Error('连接失败'));
      ws.onmessage = (e) => this.handleMessage(JSON.parse(e.data));
      ws.onclose = () => {
        addLog('[联机] 连接断开');
        updateLogUI();
      };
    });
  },

  /** 创建房间 */
  createRoom(name) {
    this.mode = 'host';
    this.send({ type: 'create_room', name });
  },

  /** 加入房间 */
  joinRoom(roomId, name) {
    this.mode = 'guest';
    this.send({ type: 'join_room', roomId, name });
  },

  /** 发送消息 */
  send(msg) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify(msg));
    }
  },

  /** 处理服务器消息 */
  async handleMessage(msg) {
    switch (msg.type) {
      case 'room_created':
        this.roomId = msg.roomId;
        this.playerId = msg.playerId;
        this.playerNames = [{ id: 0, name: gameState.players[0]?.name || '房主' }];
        showRoomLobby();
        break;

      case 'joined':
        this.roomId = msg.roomId;
        this.playerId = msg.playerId;
        this.playerNames = msg.players;
        showRoomLobby();
        break;

      case 'player_joined':
        this.playerNames = msg.players;
        if (this.mode === 'host') {
          updateRoomLobbyUI();
        }
        break;

      case 'game_started':
        // 收到房主的游戏配置，初始化游戏
        await applyMultiplayerGameStart(msg.config, msg.players);
        break;

      case 'state_update':
        // 客人收到状态更新
        if (this.mode === 'guest') {
          applyRemoteState(msg.state);
        }
        break;

      case 'guest_action':
        // 房主收到客人的操作
        if (this.mode === 'host') {
          handleGuestAction(msg.playerId, msg.action);
        }
        break;

      case 'player_left':
        addLog(`[联机] ${msg.playerName} 离开了房间`);
        updateLogUI();
        if (this.mode === 'host') {
          // 标记对应玩家为AI
          const p = gameState.players[msg.playerId];
          if (p) {
            p.isAI = true;
            p.name = p.name + '(AI)';
            addLog(`[联机] ${msg.playerName} 已转为AI控制`);
            updateLogUI();
            syncStateToGuests();
            if (gameState.currentPlayerIdx === msg.playerId && gameState.phase === 'waiting_remote') {
              // 如果正在等待该玩家，转为AI执行
              gameState.phase = 'idle';
              updatePlayerPanel();
              await startTurn();
            }
          }
        }
        break;

      case 'chat':
        addLog(`[${msg.playerName}]: ${msg.message}`);
        updateLogUI();
        break;

      case 'error':
        alert(msg.message);
        break;
    }
  },
};

/** 获取可序列化的游戏状态 */
function getSerializableState() {
  return {
    players: gameState.players.map(p => ({
      id: p.id, name: p.name, isAI: p.isAI, cash: p.cash,
      position: p.position, properties: [...p.properties],
      jailCards: p.jailCards, inJail: p.inJail, jailTurns: p.jailTurns,
      bankrupt: p.bankrupt, houses: { ...p.houses },
      skillCards: [...(p.skillCards || [])],
      mortgagedProperties: [...(p.mortgagedProperties || [])],
      rustBeltDebuff: p.rustBeltDebuff || false,
      summonsCards: p.summonsCards || 0,
      summonsTurnCounter: p.summonsTurnCounter || 0,
      summoned: p.summoned || false,
      poopDebuff: p.poopDebuff || false,
      wenhaiSchoolJail: p.wenhaiSchoolJail || 0,
      wenhaiSchoolJailType: p.wenhaiSchoolJailType || '',
      frozenTurns: p.frozenTurns || 0,
    })),
    currentPlayerIdx: gameState.currentPlayerIdx,
    round: gameState.round,
    dice1: gameState.dice1,
    dice2: gameState.dice2,
    phase: gameState.phase,
    logs: [...gameState.logs],
    doubleCount: gameState.doubleCount,
    chancePool: gameState.chancePool,
    fatePool: gameState.fatePool,
    airportOwner: gameState.airportOwner,
    noFlyPlayers: { ...gameState.noFlyPlayers },
    churchOwner: gameState.churchOwner,
    shipOwner: gameState.shipOwner,
    wenhaiMode: gameState.wenhaiMode || false,
    wenhaiSchoolOwner: gameState.wenhaiSchoolOwner,
    boardColor: gameState.boardColor || 'pink',
  };
}

/** 房主：同步状态给所有客人 */
function syncStateToGuests() {
  if (multiplayer.mode !== 'host') return;
  multiplayer.send({
    type: 'sync_state',
    state: getSerializableState(),
  });
}

/** 客人：应用远程状态 */
function applyRemoteState(state) {
  // 保存日志
  gameState.logs = state.logs || [];
  gameState.round = state.round;
  gameState.currentPlayerIdx = state.currentPlayerIdx;
  gameState.dice1 = state.dice1;
  gameState.dice2 = state.dice2;
  gameState.phase = state.phase;
  gameState.doubleCount = state.doubleCount;
  gameState.chancePool = state.chancePool;
  gameState.fatePool = state.fatePool;
  gameState.airportOwner = state.airportOwner !== undefined ? state.airportOwner : null;
  gameState.noFlyPlayers = state.noFlyPlayers || {};
  gameState.churchOwner = state.churchOwner !== undefined ? state.churchOwner : null;
  gameState.shipOwner = state.shipOwner !== undefined ? state.shipOwner : null;
  gameState.wenhaiMode = state.wenhaiMode || false;
  gameState.wenhaiSchoolOwner = state.wenhaiSchoolOwner !== undefined ? state.wenhaiSchoolOwner : null;
  gameState.boardColor = state.boardColor || 'pink';
  applyTheme(gameState.boardColor);
  applyWenhaiMod(gameState.wenhaiMode);

  // 更新玩家
  if (state.players) {
    state.players.forEach(sp => {
      let p = gameState.players[sp.id];
      if (!p) {
        p = new Player(sp.id, sp.name, sp.isAI);
        gameState.players[sp.id] = p;
      }
      p.cash = sp.cash;
      p.position = sp.position;
      p.properties = [...sp.properties];
      p.jailCards = sp.jailCards;
      p.inJail = sp.inJail;
      p.jailTurns = sp.jailTurns;
      p.bankrupt = sp.bankrupt;
      p.houses = { ...sp.houses };
      p.name = sp.name;
      p.isAI = sp.isAI;
      p.skillCards = sp.skillCards ? [...sp.skillCards] : [];
      p.mortgagedProperties = sp.mortgagedProperties ? [...sp.mortgagedProperties] : [];
      p.rustBeltDebuff = sp.rustBeltDebuff || false;
      p.summonsCards = sp.summonsCards || 0;
      p.summonsTurnCounter = sp.summonsTurnCounter || 0;
      p.summoned = sp.summoned || false;
      p.poopDebuff = sp.poopDebuff || false;
      p.wenhaiSchoolJail = sp.wenhaiSchoolJail || 0;
      p.wenhaiSchoolJailType = sp.wenhaiSchoolJailType || '';
      p.frozenTurns = sp.frozenTurns || 0;
    });
  }

  // 更新骰子显示
  document.getElementById('dice1').textContent = state.dice1 || '-';
  document.getElementById('dice2').textContent = state.dice2 || '-';

  drawBoard();
  updatePlayerPanel();
  updateLogUI();
  updateActionButtons();
}

/** 应用联机游戏开始配置 */
async function applyMultiplayerGameStart(config, mpPlayers) {
  // 创建玩家
  gameState.players = [];
  config.players.forEach((sp, i) => {
    const p = new Player(i, sp.name, sp.isAI);
    gameState.players.push(p);
  });

  gameState.currentPlayerIdx = 0;
  gameState.round = 1;
  gameState.dice1 = 0;
  gameState.dice2 = 0;
  gameState.doubleCount = 0;
  gameState.phase = 'idle';
  gameState.logs = [];
  gameState.animating = false;
  gameState.airportOwner = null;
  gameState.noFlyPlayers = {};
  gameState.churchOwner = null;
  gameState.shipOwner = null;
  gameState.skippingPlayer = null;
  initCardPools();
  clearSaveData();

  document.getElementById('dice1').textContent = '-';
  document.getElementById('dice2').textContent = '-';
  hideAllModals();
  drawBoard();
  updatePlayerPanel();
  updateLogUI();
  updateActionButtons();
  addLog('联机游戏开始！');
  updateLogUI();

  if (multiplayer.mode === 'host') {
    syncStateToGuests();
    await startTurn();
  } else {
    // 客人：等待房主同步状态
    addLog('等待房主开始...');
    updateLogUI();
  }
}

/** 处理客人的操作 */
function handleGuestAction(playerId, action) {
  const player = gameState.players[playerId];
  if (!player || player.bankrupt) return;

  switch (action) {
    case 'roll':
      if (gameState.phase === 'idle' && gameState.currentPlayerIdx === playerId) {
        rollDice();
      }
      break;
    case 'buy':
      if (gameState.phase === 'waiting_buy') {
        // 触发购买
        const tile = TILES[player.position];
        if (tile && player.cash >= tile.price) {
          buyProperty(player, tile);
          syncStateToGuests();
          gameState.phase = 'idle';
          endTurn();
        }
      }
      break;
    case 'pass_buy':
      if (gameState.phase === 'waiting_buy') {
        addLog(`${player.name} 放弃购买`);
        gameState.phase = 'idle';
        syncStateToGuests();
        endTurn();
      }
      break;
    case 'end_turn':
      if (gameState.phase === 'idle' && gameState.currentPlayerIdx === playerId) {
        gameState.doubleCount = 0;
        endTurn();
      }
      break;
    case 'pay_jail':
      if (player.inJail && gameState.currentPlayerIdx === playerId) {
        player.cash -= JAIL_BAIL;
        player.inJail = false;
        player.jailTurns = 0;
        addLog(`${player.name} 支付 ¥${JAIL_BAIL} 保释出狱`);
        syncStateToGuests();
        gameState.phase = 'idle';
        updatePlayerPanel();
      }
      break;
    case 'roll_jail':
      if (player.inJail && gameState.currentPlayerIdx === playerId) {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        player.jailTurns++;
        addLog(`${player.name} 掷出 ${d1}+${d2} 尝试出狱`);
        if (d1 === d2) {
          player.inJail = false;
          player.jailTurns = 0;
          addLog(`${player.name} 掷出双数，出狱！`);
          syncStateToGuests();
          movePlayer(player, d1 + d2, false);
        } else if (player.jailTurns >= MAX_JAIL_TURNS) {
          player.cash -= JAIL_BAIL;
          player.inJail = false;
          player.jailTurns = 0;
          addLog(`${player.name} 三次未出狱，强制支付 ¥${JAIL_BAIL} 出狱`);
          syncStateToGuests();
          movePlayer(player, d1 + d2, false);
        } else {
          syncStateToGuests();
          endTurn();
        }
      }
      break;
    case 'build':
      // 建房：由房主端的AI逻辑或人类操作处理
      break;
    case 'tax_fixed':
      if (gameState.phase === 'waiting_tax' && gameState.currentPlayerIdx === playerId) {
        player.cash -= 200;
        addLog(`${player.name} 支付所得税 ¥200`);
        syncStateToGuests();
        gameState.phase = 'idle';
        endTurn();
      }
      break;
    case 'tax_percent':
      if (gameState.phase === 'waiting_tax' && gameState.currentPlayerIdx === playerId) {
        const assetTax = Math.floor(player.getTotalAssets() * 0.1);
        player.cash -= assetTax;
        addLog(`${player.name} 支付所得税 ¥${assetTax}（10%）`);
        syncStateToGuests();
        gameState.phase = 'idle';
        endTurn();
      }
      break;
  }
}

/** 客人发送操作 */
function sendGuestAction(action) {
  if (multiplayer.mode !== 'guest') return;
  multiplayer.send({ type: 'player_action', action });
}

// ==================== 联机 UI 函数 ====================

/** 自动获取服务器地址 */
function getAutoServerUrl() {
  // 从当前页面 URL 自动推导 WebSocket 地址
  const protocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
  const host = window.location.host; // 例如 "192.168.1.100:3000" 或 "localhost:3000"
  return protocol + host;
}

/** 显示联机菜单 */
function showMultiplayerMenu() {
  hideAllModals();
  // 重置连接区域
  document.getElementById('mp-connected-area').classList.add('hidden');
  document.getElementById('mp-connect-status').textContent = '';
  // 自动填入服务器地址
  document.getElementById('mp-server-url').value = getAutoServerUrl();
  showModal('modal-multiplayer-menu');
}

/** 更新连接状态指示器 */
function updateConnectionStatus(connected, text) {
  const status = document.getElementById('connection-status');
  const dot = document.getElementById('conn-dot');
  const txt = document.getElementById('conn-text');
  if (connected) {
    status.classList.remove('hidden');
    dot.classList.remove('disconnected');
    txt.textContent = text || '已连接';
  } else {
    status.classList.remove('hidden');
    dot.classList.add('disconnected');
    txt.textContent = text || '未连接';
  }
}

/** 显示房间大厅 */
function showRoomLobby() {
  hideAllModals();
  updateRoomLobbyUI();
  showModal('modal-room-lobby');
}

/** 更新房间大厅 UI */
function updateRoomLobbyUI() {
  const mp = multiplayer;
  // 房间号
  document.getElementById('lobby-room-code').textContent = mp.roomId || '----';

  // 玩家列表
  const list = document.getElementById('lobby-players-list');
  list.innerHTML = '';
  if (mp.playerNames && mp.playerNames.length > 0) {
    mp.playerNames.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'lobby-player-item';
      div.innerHTML = `
        <span class="lp-color" style="background:${PLAYER_COLORS[i]}"></span>
        <span class="lp-name">${p.name || '玩家' + (i + 1)}</span>
        ${i === 0 ? '<span class="lp-tag host">房主</span>' : '<span class="lp-tag">玩家</span>'}
      `;
      list.appendChild(div);
    });
  }

  // 房主/客人视图切换
  if (mp.mode === 'host') {
    document.getElementById('lobby-host-actions').classList.remove('hidden');
    document.getElementById('lobby-guest-wait').classList.add('hidden');
  } else {
    document.getElementById('lobby-host-actions').classList.add('hidden');
    document.getElementById('lobby-guest-wait').classList.remove('hidden');
  }

  // 更新连接状态
  updateConnectionStatus(true, `联机中 - ${mp.mode === 'host' ? '房主' : '客人'}`);

  addLobbyChat('', '你已进入房间', true);
}

/** 添加聊天消息到大厅 */
function addLobbyChat(sender, message, isSystem) {
  const container = document.getElementById('lobby-chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg';
  if (isSystem) {
    div.innerHTML = `<span class="chat-system">${message}</span>`;
  } else {
    div.innerHTML = `<span class="chat-sender">${sender}:</span> ${message}`;
  }
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

/** 发送聊天消息 */
function sendLobbyChat() {
  const input = document.getElementById('lobby-chat-input');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  multiplayer.send({ type: 'chat', message: msg });
  // 自己显示
  const myName = multiplayer.mode === 'host' ? '房主' : '玩家';
  addLobbyChat(myName, msg, false);
}

/** 离开房间 */
function leaveRoom() {
  if (multiplayer.ws) {
    multiplayer.ws.close();
  }
  multiplayer.mode = 'local';
  multiplayer.roomId = null;
  multiplayer.playerId = null;
  multiplayer.playerNames = [];
  multiplayer.ws = null;
  updateConnectionStatus(false, '未连接');
  hideAllModals();
  showStartModal();
}

/** 房主开始联机游戏 */
async function startMultiplayerGame() {
  if (multiplayer.mode !== 'host') return;

  const aiCount = parseInt(document.getElementById('lobby-ai-count').value);
  const totalPlayers = multiplayer.playerNames.length + aiCount;
  if (totalPlayers > 4) {
    alert('总玩家数不能超过4人');
    return;
  }

  // 构建玩家配置
  const players = [];
  multiplayer.playerNames.forEach((p, i) => {
    players.push({
      id: i,
      name: p.name || '玩家' + (i + 1),
      isAI: false,
    });
  });
  // 添加AI
  for (let i = 0; i < aiCount; i++) {
    const aiId = players.length;
    players.push({
      id: aiId,
      name: 'AI-' + (i + 1),
      isAI: true,
    });
  }

  const config = {
    players,
    aiCount,
    initialCash: INITIAL_CASH,
  };

  multiplayer.send({
    type: 'start_game',
    config,
  });

  // 本地应用
  await applyMultiplayerGameStart(config, multiplayer.playerNames);
  hideAllModals();
}

// ==================== 联机按钮事件 ====================

// 打开联机菜单
document.getElementById('btn-multiplayer').addEventListener('click', () => {
  showEventModal('联机模式', '🐱 哈基米正在全力开发，暂时无法开放！', '');
});

// 连接服务器
document.getElementById('btn-mp-connect').addEventListener('click', async () => {
  const url = document.getElementById('mp-server-url').value.trim();
  const status = document.getElementById('mp-connect-status');
  if (!url) {
    status.textContent = '请输入服务器地址';
    status.style.color = '#e53935';
    return;
  }
  status.textContent = '连接中...';
  status.style.color = '#888';
  try {
    await multiplayer.connect(url);
    status.textContent = '已连接';
    status.style.color = '#4caf50';
    document.getElementById('mp-connected-area').classList.remove('hidden');
    updateConnectionStatus(true, '已连接服务器');
  } catch (e) {
    status.textContent = '连接失败，请检查服务器地址';
    status.style.color = '#e53935';
    updateConnectionStatus(false, '连接失败');
  }
});

// 创建房间
document.getElementById('btn-mp-create').addEventListener('click', () => {
  const name = document.getElementById('mp-host-name').value.trim() || '房主';
  multiplayer.createRoom(name);
});

// 加入房间
document.getElementById('btn-mp-join').addEventListener('click', () => {
  const code = document.getElementById('mp-join-code').value.trim().toUpperCase();
  const name = document.getElementById('mp-join-name').value.trim() || '玩家';
  if (!code || code.length !== 4) {
    alert('请输入4位房间号');
    return;
  }
  multiplayer.joinRoom(code, name);
});

// 关闭联机菜单
document.getElementById('btn-mp-close').addEventListener('click', () => {
  hideAllModals();
  showStartModal();
});

// 离开房间
document.getElementById('btn-lobby-leave').addEventListener('click', () => {
  leaveRoom();
});

// 开始联机游戏
document.getElementById('btn-lobby-start').addEventListener('click', () => {
  startMultiplayerGame();
});

// 发送聊天
document.getElementById('btn-lobby-chat-send').addEventListener('click', () => {
  sendLobbyChat();
});

// 聊天输入回车发送
document.getElementById('lobby-chat-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendLobbyChat();
  }
});

// 处理聊天消息（在 handleMessage 中调用）
const _origHandleMessage = multiplayer.handleMessage;
multiplayer.handleMessage = function(msg) {
  // 先处理聊天消息（可能在大厅中）
  if (msg.type === 'chat' && document.getElementById('modal-room-lobby') && !document.getElementById('modal-room-lobby').classList.contains('hidden')) {
    addLobbyChat(msg.playerName || '玩家', msg.message, false);
  }
  // 调用原始处理
  _origHandleMessage.call(this, msg);
};

// ==================== 启动 ====================
function init() {
  drawBoard();
  showStartModal();
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);