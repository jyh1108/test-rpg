// --- 1. 7-Tier Equipment Rarity System (초라한 ~ 유물) ---
export const RARITIES = {
  shabby:    { id: 'shabby',    name: '초라한', mult: 0.75, subStats: 0, salvageCol: 30,  salvageStone: 1, glow: 0x94a3b8 },
  common:    { id: 'common',    name: '일반',   mult: 1.00, subStats: 1, salvageCol: 55,  salvageStone: 1, glow: 0xe2e8f0 },
  rare:      { id: 'rare',      name: '희귀',   mult: 1.28, subStats: 2, salvageCol: 100, salvageStone: 2, glow: 0x38bdf8 },
  epic:      { id: 'epic',      name: '영웅',   mult: 1.62, subStats: 2, salvageCol: 180, salvageStone: 3, glow: 0xc084fc },
  legendary: { id: 'legendary', name: '전설',   mult: 2.05, subStats: 3, salvageCol: 320, salvageStone: 5, glow: 0xfbbf24 },
  unique:    { id: 'unique',    name: '유일한', mult: 2.60, subStats: 3, salvageCol: 550, salvageStone: 8, glow: 0xf43f5e },
  relic:     { id: 'relic',     name: '유물',   mult: 3.40, subStats: 4, salvageCol: 999, salvageStone: 15, glow: 0x2dd4bf, futureOnly: true }
};

export const RARITY_ORDER = ['shabby', 'common', 'rare', 'epic', 'legendary', 'unique', 'relic'];

// Floor-Tiered Drop Probability Tables (Sum = 100.0%, Relic = 0.0% until future update)
export const DROP_RATES_BY_TIER = {
  low:  { label: '1~2층 보스', rates: { shabby: 35.0, common: 38.0, rare: 18.0, epic: 6.5,  legendary: 2.0,  unique: 0.5, relic: 0.0 } },
  mid:  { label: '3~4층 보스', rates: { shabby: 20.0, common: 34.0, rare: 26.0, epic: 13.5, legendary: 5.2,  unique: 1.3, relic: 0.0 } },
  high: { label: '5층 보스',   rates: { shabby: 10.0, common: 25.0, rare: 30.0, epic: 21.0, legendary: 10.5, unique: 3.5, relic: 0.0 } }
};

export function getDropRateTierForFloor(floorNum) {
  if (floorNum <= 2) return 'low';
  if (floorNum <= 4) return 'mid';
  return 'high';
}

// --- 2. 6 Core Stats ---
export const STAT_DEFS = [
  { key: 'str', name: '힘 (STR)', effect: '물리공격력 +1%, 최대 체력 +1' },
  { key: 'vit', name: '활력 (VIT)', effect: '최대 체력 +2' },
  { key: 'agi', name: '민첩 (AGI)', effect: '이동속도 +1%, 공격속도 +0.5%' },
  { key: 'dex', name: '재주 (DEX)', effect: '공격속도 +1%' },
  { key: 'res', name: '수완 (RES)', effect: '스킬 쿨타임 감소 +1% (최대 70%)' },
  { key: 'wil', name: '의지 (WIL)', effect: '마법공격력 +1%' }
];

// --- 3. 7 Equipment Slots ---
export const EQUIP_SLOTS = [
  { id: 'weapon',    name: '무기',       icon: '⚔️', group: 'weapon' },
  { id: 'chest',     name: '몸통 방어구', icon: '🥋', group: 'armor' },
  { id: 'legs',      name: '다리 방어구', icon: '👖', group: 'armor' },
  { id: 'boots',     name: '신발 방어구', icon: '🥾', group: 'armor' },
  { id: 'cloak',     name: '망토',       icon: '🧣', group: 'acc' },
  { id: 'necklace',  name: '목걸이',     icon: '📿', group: 'acc' },
  { id: 'accessory', name: '장신구',     icon: '💍', group: 'acc' }
];

// Base Slot Stats (scaled by Floor & Rarity on drop)
export const SLOT_BASE_STATS = {
  chest:     { hp: 180, def: 12 },
  legs:      { hp: 135, def: 9 },
  boots:     { hp: 100, def: 6 },
  cloak:     { hp: 90,  def: 5 },
  necklace:  { hp: 65,  def: 3 },
  accessory: { hp: 65,  def: 3 }
};

export const SLOT_ITEM_SUFFIX = {
  chest: '아머',
  legs: '그리브',
  boots: '부츠',
  cloak: '망토',
  necklace: '목걸이',
  accessory: '반지'
};

// --- 4. Weapon-Linked Skills Registry ---
export const SKILLS = {
  shield_bash: {
    id: 'shield_bash', name: '실드 배시', icon: '🛡️', cd: 4.0,
    dmgType: 'phys', scale: { phys: 1.9, mag: 0 }, stagger: 58, range: 3.3,
    desc: '방패로 강하게 쳐 물리 피해와 대량의 무력화(58)를 가합니다.'
  },
  guardian_sanctuary: {
    id: 'guardian_sanctuary', name: '수호의 성역', icon: '🔰', cd: 7.5,
    dmgType: 'phys', scale: { phys: 1.3, mag: 0 }, stagger: 16, range: 5.2, shieldParty: 0.28,
    desc: '주변에 물리 충격파를 일으키고 파티 전원에게 보호막(28%)을 부여합니다.'
  },
  double_cleave: {
    id: 'double_cleave', name: '더블 클리브', icon: '⚡', cd: 3.8,
    dmgType: 'phys', scale: { phys: 2.25, mag: 0 }, stagger: 30, range: 3.3,
    desc: '양손 검으로 2연속 교차 베기 물리 피해를 입힙니다.'
  },
  starburst_stream: {
    id: 'starburst_stream', name: '스타버스트 연격', icon: '☄️', cd: 6.2,
    dmgType: 'phys', scale: { phys: 3.2, mag: 0 }, stagger: 26, range: 3.8,
    desc: '고속 연속 참격으로 폭발적인 물리 피해를 가합니다.'
  },
  earth_shatter: {
    id: 'earth_shatter', name: '대지 분쇄', icon: '💥', cd: 4.8,
    dmgType: 'phys', scale: { phys: 3.4, mag: 0 }, stagger: 48, range: 4.0,
    desc: '거대 도끼로 지면을 내려찍어 막대한 물리 피해와 무력화를 줍니다.'
  },
  berserk_cleave: {
    id: 'berserk_cleave', name: '광전사 일도양단', icon: '🪓', cd: 7.0,
    dmgType: 'phys', scale: { phys: 4.35, mag: 0 }, stagger: 35, range: 4.3,
    desc: '모든 힘을 실어 단일 최대 위력의 물리 일격을 내리칩니다.'
  },
  rapid_volley: {
    id: 'rapid_volley', name: '연속 속사', icon: '🏹', cd: 3.5,
    dmgType: 'phys', scale: { phys: 2.3, mag: 0 }, stagger: 24, range: 8.5, projColor: 0x86efac,
    desc: '빠른 속도로 화살을 연사해 물리 피해를 입힙니다.'
  },
  arrow_rain: {
    id: 'arrow_rain', name: '천공의 화살비', icon: '🌧️', cd: 6.0,
    dmgType: 'phys', scale: { phys: 3.05, mag: 0 }, stagger: 30, range: 9.0, projColor: 0x22c55e,
    desc: '하늘에서 화살비를 쏟아부어 넓은 범위에 물리 피해를 가합니다.'
  },
  piercing_bolt: {
    id: 'piercing_bolt', name: '관통 볼트', icon: '🎯', cd: 4.2,
    dmgType: 'phys', scale: { phys: 2.65, mag: 0 }, stagger: 36, range: 8.0, projColor: 0x7dd3fc,
    desc: '보스의 장갑을 꿰뚫는 강력한 물리 관통 볼트를 발사합니다.'
  },
  explosive_shot: {
    id: 'explosive_shot', name: '폭발 화살탄', icon: '💣', cd: 6.5,
    dmgType: 'phys', scale: { phys: 3.35, mag: 0 }, stagger: 28, range: 8.0, projColor: 0xf97316,
    desc: '착탄 시 폭발하는 특수 물리 탄두를 발사합니다.'
  },
  fireball_burst: {
    id: 'fireball_burst', name: '파이어볼 폭발', icon: '🔥', cd: 4.0,
    dmgType: 'mag', scale: { phys: 0, mag: 2.95 }, stagger: 32, range: 8.5, projColor: 0xef4444,
    desc: '거대한 화염구를 날려 강력한 마법 폭발 피해를 입힙니다.'
  },
  meteor_strike: {
    id: 'meteor_strike', name: '메테오 스트라이크', icon: '☄️', cd: 6.8,
    dmgType: 'mag', scale: { phys: 0, mag: 3.95 }, stagger: 42, range: 9.0, projColor: 0xfbbf24,
    desc: '운석을 소환해 전장을 초토화하는 최상위 마법 공격입니다.'
  },
  holy_heal: {
    id: 'holy_heal', name: '성스러운 치유', icon: '💚', cd: 5.5,
    dmgType: 'mag', scale: { phys: 0, mag: 1.45 }, stagger: 12, range: 7.5, healParty: 0.32, projColor: 0x4ade80,
    desc: '빛의 마법으로 적을 타격하며 파티 전체 HP를 32% 회복합니다.'
  },
  arcane_barrier: {
    id: 'arcane_barrier', name: '아케인 보호막', icon: '💠', cd: 7.5,
    dmgType: 'mag', scale: { phys: 0, mag: 1.55 }, stagger: 15, range: 7.5, shieldParty: 0.38, projColor: 0x38bdf8,
    desc: '마법 피해를 가하고 파티 전원에게 최대 체력 38% 보호막을 씌웁니다.'
  },
  shadow_step: {
    id: 'shadow_step', name: '그림자 습격', icon: '👤', cd: 4.0,
    dmgType: 'phys', scale: { phys: 2.55, mag: 0 }, stagger: 25, range: 6.5, blinkToBoss: true,
    desc: '보스의 등 뒤로 순간이동해 치명적인 물리 급습을 가합니다.'
  },
  vital_flurry: {
    id: 'vital_flurry', name: '급소 난무', icon: '💀', cd: 6.0,
    dmgType: 'phys', scale: { phys: 3.45, mag: 0 }, stagger: 22, range: 3.2,
    desc: '단검으로 급소를 연속 난타해 폭딜 물리 피해를 넣습니다.'
  },
  venom_kunai: {
    id: 'venom_kunai', name: '독침 3연투', icon: '💜', cd: 3.8,
    dmgType: 'phys', scale: { phys: 2.45, mag: 0 }, stagger: 24, range: 6.8, projColor: 0xa855f7,
    desc: '독이 발린 비수 3자루를 빠르게 투척해 물리 피해를 줍니다.'
  },
  smoke_ambush: {
    id: 'smoke_ambush', name: '연막 급습', icon: '🌪️', cd: 5.8,
    dmgType: 'phys', scale: { phys: 3.15, mag: 0 }, stagger: 26, range: 6.8, projColor: 0xe879f9,
    desc: '연막 속에서 비수 세례를 퍼부어 높은 물리 피해를 가합니다.'
  }
};

// --- 5. Weapon Archetypes (Dropped as Loot Instances) ---
export const WEAPON_TYPES = {
  sword_shield: {
    id: 'sword_shield', name: '한손검 & 방패', shortName: '검&방패', archetype: 'warrior',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🛡️',
    basePatk: 44, baseMatk: 10, atkCd: 0.36, range: 2.8, isRanged: false, dodgeCd: 2.3,
    defBonus: 16, critBonus: 0.02, mainStats: ['str', 'vit'],
    skillPool: ['shield_bash', 'guardian_sanctuary']
  },
  dual_blade: {
    id: 'dual_blade', name: '이도류 (쌍검)', shortName: '이도류', archetype: 'warrior',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '⚔️',
    basePatk: 52, baseMatk: 10, atkCd: 0.25, range: 2.7, isRanged: false, dodgeCd: 1.8,
    defBonus: 4, critBonus: 0.08, mainStats: ['str', 'dex'],
    skillPool: ['double_cleave', 'starburst_stream']
  },
  battle_axe: {
    id: 'battle_axe', name: '양손 전투 도끼', shortName: '전투 도끼', archetype: 'warrior',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🪓',
    basePatk: 94, baseMatk: 10, atkCd: 0.66, range: 3.3, isRanged: false, dodgeCd: 2.6,
    defBonus: 8, critBonus: 0.10, mainStats: ['str', 'vit'],
    skillPool: ['earth_shatter', 'berserk_cleave']
  },
  longbow: {
    id: 'longbow', name: '엘븐 장궁 (활)', shortName: '장궁(활)', archetype: 'ranger',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🏹',
    basePatk: 34, baseMatk: 10, atkCd: 0.18, range: 8.2, isRanged: true, projColor: 0x4ade80, dodgeCd: 1.9,
    defBonus: 0, critBonus: 0.08, mainStats: ['agi', 'dex'],
    skillPool: ['rapid_volley', 'arrow_rain']
  },
  crossbow: {
    id: 'crossbow', name: '헤비 석궁', shortName: '헤비 석궁', archetype: 'ranger',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🎯',
    basePatk: 56, baseMatk: 10, atkCd: 0.34, range: 7.2, isRanged: true, projColor: 0x38bdf8, dodgeCd: 2.0,
    defBonus: 2, critBonus: 0.20, mainStats: ['str', 'dex'],
    skillPool: ['piercing_bolt', 'explosive_shot']
  },
  fire_staff: {
    id: 'fire_staff', name: '홍련의 지팡이', shortName: '화염 지팡이', archetype: 'mage',
    dmgType: 'mag', scale: { phys: 0, mag: 1 }, atkIcon: '🔥',
    basePatk: 12, baseMatk: 78, atkCd: 0.48, range: 8.0, isRanged: true, projColor: 0xf97316, dodgeCd: 2.2,
    defBonus: 0, critBonus: 0.12, mainStats: ['wil', 'res'],
    skillPool: ['fireball_burst', 'meteor_strike']
  },
  grimoire: {
    id: 'grimoire', name: '성스러운 마법서', shortName: '마법서', archetype: 'mage',
    dmgType: 'mag', scale: { phys: 0, mag: 1 }, atkIcon: '📖',
    basePatk: 12, baseMatk: 48, atkCd: 0.38, range: 7.4, isRanged: true, projColor: 0x34d399, dodgeCd: 2.1,
    defBonus: 6, critBonus: 0.05, mainStats: ['wil', 'res'],
    skillPool: ['holy_heal', 'arcane_barrier']
  },
  twin_daggers: {
    id: 'twin_daggers', name: '그림자 쌍단검', shortName: '쌍단검', archetype: 'assassin',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🗡️',
    basePatk: 44, baseMatk: 10, atkCd: 0.20, range: 2.5, isRanged: false, dodgeCd: 1.5,
    defBonus: 2, critBonus: 0.24, mainStats: ['agi', 'dex'],
    skillPool: ['shadow_step', 'vital_flurry']
  },
  shadow_kunai: {
    id: 'shadow_kunai', name: '암살 비수', shortName: '암살 비수', archetype: 'assassin',
    dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🔪',
    basePatk: 46, baseMatk: 10, atkCd: 0.24, range: 6.2, isRanged: true, projColor: 0xc084fc, dodgeCd: 1.6,
    defBonus: 2, critBonus: 0.18, mainStats: ['agi', 'res'],
    skillPool: ['venom_kunai', 'smoke_ambush']
  }
};

// --- 6. SAO 1F~5F Floor-Specific Sets (2~3 Sets per Floor = 12 Sets Total) ---
export const GEAR_SETS = {
  // 1F Sets (일팡 더 코볼트 로드 / 톨바나)
  f1_kobold: {
    id: 'f1_kobold', floor: 1, name: '코볼트 선봉대', tag: '1F · 물공/방어',
    statBias: ['str', 'vit'],
    bonuses: [
      { req: 2, desc: '힘 +8, 활력 +12', stats: { str: 8, vit: 12 } },
      { req: 4, desc: '물리공격력 +12%, 방어력 +12', patkPct: 0.12, defFlat: 12 },
      { req: 6, desc: '최대 HP +200, 물리공격력 +15%', hpFlat: 200, patkPct: 0.15 }
    ]
  },
  f1_midnight: {
    id: 'f1_midnight', floor: 1, name: '미드나잇 코트', tag: '1F 라스트어택 · 민첩/공속',
    statBias: ['agi', 'dex'],
    bonuses: [
      { req: 2, desc: '민첩 +8, 재주 +8', stats: { agi: 8, dex: 8 } },
      { req: 4, desc: '공격속도 +12%, 치명타 +8%', aspdPct: 0.12, critFlat: 0.08 },
      { req: 6, desc: '이동속도 +12%, 물리공격력 +14%', mspdPct: 0.12, patkPct: 0.14 }
    ]
  },
  f1_tolbana: {
    id: 'f1_tolbana', floor: 1, name: '톨바나 비전 현자', tag: '1F · 마공/쿨감',
    statBias: ['wil', 'res'],
    bonuses: [
      { req: 2, desc: '의지 +8, 수완 +6', stats: { wil: 8, res: 6 } },
      { req: 4, desc: '마법공격력 +14%, 스킬 쿨감 +6%', matkPct: 0.14, cdrPct: 0.06 },
      { req: 6, desc: '마법공격력 +18%, 치명타 +10%', matkPct: 0.18, critFlat: 0.10 }
    ]
  },

  // 2F Sets (아스테리우스 타우로스 킹 / 어비스 광산)
  f2_taurus: {
    id: 'f2_taurus', floor: 2, name: '타우로스 중장갑', tag: '2F · 탱커/생존',
    statBias: ['vit', 'str'],
    bonuses: [
      { req: 2, desc: '활력 +18, 방어력 +10', stats: { vit: 18 }, defFlat: 10 },
      { req: 4, desc: '최대 HP +300, 물리공격력 +10%', hpFlat: 300, patkPct: 0.10 },
      { req: 6, desc: '방어력 +25, 수완 +10', defFlat: 25, stats: { res: 10 } }
    ]
  },
  f2_urbus: {
    id: 'f2_urbus', floor: 2, name: '울부스 광전사', tag: '2F · 물리 한방딜',
    statBias: ['str', 'dex'],
    bonuses: [
      { req: 2, desc: '힘 +14, 재주 +6', stats: { str: 14, dex: 6 } },
      { req: 4, desc: '물리공격력 +18%, 치명타 +8%', patkPct: 0.18, critFlat: 0.08 },
      { req: 6, desc: '물리공격력 +22%, 공속 +10%', patkPct: 0.22, aspdPct: 0.10 }
    ]
  },

  // 3F Sets (네리우스 이블 트렌트 / 다크 엘프의 숲)
  f3_darkelf: {
    id: 'f3_darkelf', floor: 3, name: '다크 엘프 암살단', tag: '3F 키즈멜 · 치명/기동',
    statBias: ['agi', 'dex'],
    bonuses: [
      { req: 2, desc: '민첩 +12, 재주 +12', stats: { agi: 12, dex: 12 } },
      { req: 4, desc: '치명타 +14%, 공격속도 +15%', critFlat: 0.14, aspdPct: 0.15 },
      { req: 6, desc: '물리공격력 +22%, 이동속도 +15%', patkPct: 0.22, mspdPct: 0.15 }
    ]
  },
  f3_forestelf: {
    id: 'f3_forestelf', floor: 3, name: '포레스트 엘프 신궁', tag: '3F · 원거리/속사',
    statBias: ['dex', 'res'],
    bonuses: [
      { req: 2, desc: '재주 +14, 수완 +8', stats: { dex: 14, res: 8 } },
      { req: 4, desc: '공격속도 +18%, 쿨감 +8%', aspdPct: 0.18, cdrPct: 0.08 },
      { req: 6, desc: '물공 +18%, 치명타 +15%', patkPct: 0.18, critFlat: 0.15 }
    ]
  },
  f3_venom: {
    id: 'f3_venom', floor: 3, name: '맹독 숲 비술사', tag: '3F · 마공/지속딜',
    statBias: ['wil', 'res'],
    bonuses: [
      { req: 2, desc: '의지 +14, 수완 +10', stats: { wil: 14, res: 10 } },
      { req: 4, desc: '마법공격력 +20%, 쿨감 +10%', matkPct: 0.20, cdrPct: 0.10 },
      { req: 6, desc: '마법공격력 +24%, 공속 +12%', matkPct: 0.24, aspdPct: 0.12 }
    ]
  },

  // 4F Sets (위스코그 홍련 세라프 / 수로·화염 성채)
  f4_seraph: {
    id: 'f4_seraph', floor: 4, name: '홍련의 세라프', tag: '4F · 마법 극딜',
    statBias: ['wil', 'res'],
    bonuses: [
      { req: 2, desc: '의지 +18, 수완 +10', stats: { wil: 18, res: 10 } },
      { req: 4, desc: '마법공격력 +24%, 치명타 +12%', matkPct: 0.24, critFlat: 0.12 },
      { req: 6, desc: '마법공격력 +28%, 스킬 쿨감 +12%', matkPct: 0.28, cdrPct: 0.12 }
    ]
  },
  f4_phoenix: {
    id: 'f4_phoenix', floor: 4, name: '불사조 기사단', tag: '4F · 물리/생존',
    statBias: ['str', 'vit'],
    bonuses: [
      { req: 2, desc: '힘 +16, 활력 +20', stats: { str: 16, vit: 20 } },
      { req: 4, desc: '물리공격력 +22%, 방어력 +20', patkPct: 0.22, defFlat: 20 },
      { req: 6, desc: '최대 HP +450, 물리공격력 +22%', hpFlat: 450, patkPct: 0.22 }
    ]
  },

  // 5F Sets (푸스쿨루스 / 유적·얼음 왕좌 - 1~5층 최종)
  f5_frost: {
    id: 'f5_frost', floor: 5, name: '빙결 군주 카를루인', tag: '5F · 마공/보호막/쿨감',
    statBias: ['wil', 'res'],
    bonuses: [
      { req: 2, desc: '의지 +20, 수완 +14', stats: { wil: 20, res: 14 } },
      { req: 4, desc: '마법공격력 +28%, 쿨감 +14%', matkPct: 0.28, cdrPct: 0.14 },
      { req: 6, desc: '마법공격력 +32%, 최대 HP +400', matkPct: 0.32, hpFlat: 400 }
    ]
  },
  f5_blackswordsman: {
    id: 'f5_blackswordsman', floor: 5, name: '흑검사 엘루시데이터', tag: '5F · 최상위 물공/공속',
    statBias: ['str', 'agi', 'dex'],
    bonuses: [
      { req: 2, desc: '힘 +18, 민첩 +14, 재주 +14', stats: { str: 18, agi: 14, dex: 14 } },
      { req: 4, desc: '물리공격력 +26%, 공격속도 +18%', patkPct: 0.26, aspdPct: 0.18 },
      { req: 6, desc: '물공 +30%, 치명타 +18%, 쿨감 +10%', patkPct: 0.30, critFlat: 0.18, cdrPct: 0.10 }
    ]
  },
  f5_aincrad: {
    id: 'f5_aincrad', floor: 5, name: '아인크라드 성유물', tag: '5F · 하이브리드 올스탯',
    statBias: ['str', 'wil', 'res'],
    bonuses: [
      { req: 2, desc: '모든 능력치 +12', stats: { str: 12, vit: 12, agi: 12, dex: 12, res: 12, wil: 12 } },
      { req: 4, desc: '물공 +22%, 마공 +22%', patkPct: 0.22, matkPct: 0.22 },
      { req: 6, desc: '쿨감 +15%, 공속 +18%, 치명타 +18%', cdrPct: 0.15, aspdPct: 0.18, critFlat: 0.18 }
    ]
  }
};

// --- 7. 1F~5F Floors (5-Floor Update Cadence) ---
export const FLOORS = [
  {
    floor: 1, name: '일팡 더 코볼트 로드', theme: '1층 톨바나 유적', portrait: './assets/boss1.svg',
    floorColor: 0x1e293b, gridColor: 0x38bdf8, maxHp: 1700, atk: 60,
    dropSets: ['f1_kobold', 'f1_midnight', 'f1_tolbana'],
    gimmick: '부채꼴 강공격 회피 후 후방 타격 | 드랍: 코볼트·미드나잇 코트·톨바나 세트',
    mechanicType: 'cone_dash', rewardCol: 280, rewardStone: 3, rewardStatPts: 5
  },
  {
    floor: 2, name: '아스테리우스 더 타우로스 킹', theme: '2층 울부스 용암 광산', portrait: './assets/boss2.svg',
    floorColor: 0x292524, gridColor: 0xf59e0b, maxHp: 2800, atk: 90,
    dropSets: ['f2_taurus', 'f2_urbus'],
    gimmick: '광폭화 시전 시 무력화 스킬로 차단 | 드랍: 타우로스 중장갑·울부스 광전사 세트',
    mechanicType: 'stagger_check', rewardCol: 450, rewardStone: 4, rewardStatPts: 6
  },
  {
    floor: 3, name: '네리우스 이블 트렌트 히드라', theme: '3층 다크 엘프의 독안개 숲', portrait: './assets/boss3.svg',
    floorColor: 0x052e16, gridColor: 0xa855f7, maxHp: 4100, atk: 120,
    dropSets: ['f3_darkelf', 'f3_forestelf', 'f3_venom'],
    gimmick: '외곽 맹독 토템 2개 파괴 | 드랍: 다크 엘프·포레스트 엘프·맹독 비술사 세트',
    mechanicType: 'totems', rewardCol: 680, rewardStone: 5, rewardStatPts: 7
  },
  {
    floor: 4, name: '위스코그 홍련의 세라프', theme: '4층 로벨리아 화염 성채', portrait: './assets/boss4.svg',
    floorColor: 0x450a0a, gridColor: 0xf97316, maxHp: 5700, atk: 160,
    dropSets: ['f4_seraph', 'f4_phoenix'],
    gimmick: '주황색 쉐어(집결) 장판 합류 | 드랍: 홍련의 세라프·불사조 기사단 세트',
    mechanicType: 'share_stack', rewardCol: 980, rewardStone: 6, rewardStatPts: 8
  },
  {
    floor: 5, name: '푸스쿨루스 빙결 군주', theme: '5층 카를루인 얼음 왕좌', portrait: './assets/boss5.svg',
    floorColor: 0x0c4a6e, gridColor: 0x7dd3fc, maxHp: 8000, atk: 205,
    dropSets: ['f5_frost', 'f5_blackswordsman', 'f5_aincrad'],
    gimmick: 'HP 50% 이하 2페이즈 각성! | 드랍: 빙결 군주·흑검사·아인크라드 성유물 세트',
    mechanicType: 'emperor_phase2', rewardCol: 1600, rewardStone: 10, rewardStatPts: 10
  },
  {
    floor: 6, name: '6층~10층 (다음 5층 확장 업데이트 예정)', theme: '상층부 개방 준비중', portrait: './assets/boss5.svg',
    floorColor: 0x1e1b4b, gridColor: 0x818cf8, maxHp: 99999, atk: 999, lockedFuture: true, dropSets: [],
    gimmick: '5층 단위 정기 업데이트로 6~10층 보스, 신규 세트 및 유물(Relic) 등급이 추가됩니다.'
  }
];

// --- 8. Patch Notes Registry ---
export const PATCH_NOTES = [
  {
    version: 'v0.4.0 (현재 버전)',
    date: '2026-12-01',
    items: [
      '[파밍 개편] 보스 처치 시 7단계 등급(초라한·일반·희귀·영웅·전설·유일한·유물[예정]) 장비 확률 드랍 시스템 도입',
      '[가방 & 분해] 획득한 장비를 가방에서 직접 장착·비교하고, 불필요한 장비는 일괄 분해해 콜과 강화석으로 환원',
      '[개별 강화] 대장간이 획득한 개별 장비 아이템을 직접 강화(+15)하는 방식으로 개편 (+3까지 100%, 파괴 없음)',
      '[SAO 층별 세트] 1~5층 각 보스마다 2~3종(총 13종)의 SAO 테마 세트 옵션(2/4/6세트) 추가',
      '[패치노트] 인게임 패치노트 및 층별 장비 등급 드랍 확률표 추가'
    ]
  },
  {
    version: 'v0.3.0',
    date: '2026-11-30',
    items: [
      '[직업 자유화] 고정 직업을 폐지하고 무기 교체 시 전용 스킬이 자동 연동되는 7슬롯 빌드 인벤토리 구현',
      '[6대 능력치] 힘(물공/HP), 활력(HP), 민첩(이속/공속), 재주(공속), 수완(쿨감), 의지(마공) 스탯 투자 시스템 추가',
      '[공격력 분리] 물리공격력(물공)과 마법공격력(마공)을 분리하여 향후 마법전사·물리마법사 빌드 기반 구축'
    ]
  },
  {
    version: 'v0.2.0',
    date: '2026-11-30',
    items: [
      '[9종 무기 3D] 검&방패, 이도류, 전투 도끼, 장궁, 헤비 석궁, 화염 지팡이, 마법서, 쌍단검, 암살 비수 3D 모델링',
      '[협동 지원] 파티 보호막(실드) 게이지 및 원거리 투사체(화살·파이어볼·비수) 이펙트 추가'
    ]
  },
  {
    version: 'v0.1.0',
    date: '2026-11-30',
    items: [
      '[MVP 오픈] 아인크라드 1~5층 탑뷰 3D 협동 보스 레이드, 모바일 가상 조이스틱, 멀티플레이 방 코드 동기화 구현'
    ]
  },
  {
    version: '예정 업데이트 (5층 단위 로드맵)',
    date: 'COMING SOON',
    items: [
      '[v0.5.0] 6~10층 보스 레이드 및 신규 층별 SAO 세트 10종 이상 추가',
      '[유물 등급] 7번째 최상위 등급 "유물(Relic)" 드랍 테이블 및 전용 패시브 효과 개방',
      '[하이브리드 빌드] 무기별 3~4번째 신규 스킬, 마법전사·물리마법사 전용 무기 추가'
    ]
  }
];
