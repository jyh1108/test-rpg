// --- 0. 4 Playable Classes for Character Creation ---
export const JOB_CLASSES = {
  warrior: {
    id: 'warrior', name: '검사', icon: '⚔️', dmgType: 'phys', dmgLabel: '물리공격',
    starterWeapon: 'sword_shield', starterSet: 'f1_kobold',
    allowedWeapons: ['sword_shield', 'dual_blade', 'battle_axe'],
    baseStats: { str: 8, vit: 10, agi: 3, dex: 4, res: 2, wil: 0 },
    desc: '최전방에서 파티를 이끄는 근접 직업. 드랍 무기에 따라 방패 탱커, 이도류 연격, 양손 도끼 한방 빌드로 전환합니다.'
  },
  ranger: {
    id: 'ranger', name: '레인저', icon: '🏹', dmgType: 'phys', dmgLabel: '물리공격',
    starterWeapon: 'longbow', starterSet: 'f1_midnight',
    allowedWeapons: ['longbow', 'crossbow'],
    baseStats: { str: 3, vit: 4, agi: 10, dex: 10, res: 3, wil: 0 },
    desc: '안전한 원거리에서 초고속 화살과 치명타 석궁을 퍼붓는 기동형 사수입니다.'
  },
  mage: {
    id: 'mage', name: '마법사', icon: '🔮', dmgType: 'mag', dmgLabel: '마법공격',
    starterWeapon: 'fire_staff', starterSet: 'f1_tolbana',
    allowedWeapons: ['fire_staff', 'grimoire'],
    baseStats: { str: 0, vit: 4, agi: 3, dex: 2, res: 8, wil: 12 },
    desc: '높은 마법공격력으로 파이어볼·메테오를 날리거나, 마법서로 파티에 치유와 보호막을 부여합니다.'
  },
  assassin: {
    id: 'assassin', name: '암살자', icon: '🗡️', dmgType: 'phys', dmgLabel: '물리공격',
    starterWeapon: 'twin_daggers', starterSet: 'f1_midnight',
    allowedWeapons: ['twin_daggers', 'shadow_kunai'],
    baseStats: { str: 5, vit: 3, agi: 12, dex: 10, res: 4, wil: 0 },
    desc: '보스의 등 뒤로 파고드는 최상위 이동속도와 치명타 연타를 자랑하는 고속 암살자입니다.'
  }
};

// --- Level, EXP, Trait Points & Skill Points Progression ---
export const STAT_POINTS_PER_LEVEL = 3;
export const SKILL_POINTS_PER_LEVEL = 1;
export const MAX_SKILL_LEVEL = 10;

export function getExpRequired(level) {
  return 100 + (Math.max(1, level) - 1) * 55;
}

export function getScaledSkill(baseSkill, skillLv = 1) {
  const lv = Math.max(1, Math.min(MAX_SKILL_LEVEL, skillLv || 1));
  const dmgBoost = 1 + (lv - 1) * 0.10;
  return {
    ...baseSkill,
    level: lv,
    scale: {
      phys: Number(((baseSkill.scale.phys || 0) * dmgBoost).toFixed(2)),
      mag: Number(((baseSkill.scale.mag || 0) * dmgBoost).toFixed(2))
    },
    stagger: Math.round((baseSkill.stagger || 0) + (lv - 1) * 2),
    cd: Number(Math.max(1.2, baseSkill.cd - (lv - 1) * 0.1).toFixed(1)),
    healParty: baseSkill.healParty ? Number(Math.min(0.75, baseSkill.healParty + (lv - 1) * 0.02).toFixed(2)) : 0,
    shieldParty: baseSkill.shieldParty ? Number(Math.min(0.85, baseSkill.shieldParty + (lv - 1) * 0.02).toFixed(2)) : 0
  };
}

// Hidden Skill Helper: any skill marked hidden or requiring non-level special conditions has NO preview until unlocked
export function isHiddenSkill(skill) {
  if (!skill) return false;
  if (skill.hidden === true) return true;
  const req = skill.unlockReq;
  if (!req) return false;
  if (Array.isArray(req)) return req.some((r) => r.type !== 'none' && r.type !== 'level');
  return req.type !== 'none' && req.type !== 'level';
}

export function checkSingleUnlock(req, save, totalStats = null) {
  if (!req || req.type === 'none') return { unlocked: true, reqText: '기본 해금', progressText: '' };
  if (req.type === 'level') {
    const cur = save.level || 1;
    return { unlocked: cur >= req.value, reqText: `캐릭터 Lv.${req.value} 달성`, progressText: `Lv.${cur}/${req.value}` };
  }
  if (req.type === 'dungeon_clear') {
    const dList = Array.isArray(save.clearedDungeons) ? save.clearedDungeons : [];
    const ok = dList.includes(req.value);
    return { unlocked: ok, reqText: `${req.value} 던전 클리어`, progressText: ok ? '달성' : '미달성' };
  }
  if (req.type === 'floor_clear') {
    const cleared = Array.isArray(save.clearedFloors) ? save.clearedFloors : [];
    const ok = cleared.includes(req.value) || (save.unlockedFloor || 1) > req.value;
    return { unlocked: ok, reqText: `${req.value}층 보스 토벌`, progressText: ok ? '달성' : '미달성' };
  }
  if (req.type === 'boss_kills') {
    const cur = save.bossKills || 0;
    return { unlocked: cur >= req.value, reqText: `보스 누적 ${req.value}회 처치`, progressText: `${Math.min(cur, req.value)}/${req.value}회` };
  }
  if (req.type === 'mob_kills') {
    const cur = save.mobKills || 0;
    return { unlocked: cur >= req.value, reqText: `몬스터 누적 ${req.value}마리 처치`, progressText: `${Math.min(cur, req.value)}/${req.value}` };
  }
  if (req.type === 'stat' && totalStats) {
    const labels = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지' };
    const cur = totalStats[req.stat] || 0;
    return { unlocked: cur >= req.value, reqText: `${labels[req.stat] || req.stat} ${req.value} 이상`, progressText: `${cur}/${req.value}` };
  }
  return { unlocked: true, reqText: '', progressText: '' };
}

export function checkSkillUnlock(skill, save, totalStats = null) {
  const req = skill?.unlockReq;
  if (!req) return { unlocked: true, reqText: '기본 해금', progressText: '' };
  if (Array.isArray(req)) {
    const results = req.map((r) => checkSingleUnlock(r, save, totalStats));
    return {
      unlocked: results.every((x) => x.unlocked),
      reqText: results.map((x) => x.reqText).join(' + '),
      progressText: results.map((x) => x.progressText).filter(Boolean).join(' / ')
    };
  }
  return checkSingleUnlock(req, save, totalStats);
}

// --- 1. 7-Tier Equipment Rarity System ---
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

// Dungeon Trash Mob Drop Table (7% drop / 93% no-drop, max rarity = Epic)
export const MOB_DROP_CHANCE = 0.07;
export const MOB_DROP_RATES = {
  shabby: 52.0, common: 34.0, rare: 12.0, epic: 2.0, legendary: 0.0, unique: 0.0, relic: 0.0
};

// Dungeon Mid-Boss Drop Table (45% drop / 55% no-drop, max rarity = Legendary)
export const MIDBOSS_DROP_CHANCE = 0.45;
export const MIDBOSS_DROP_RATES = {
  shabby: 28.0, common: 38.0, rare: 23.0, epic: 9.0, legendary: 2.0, unique: 0.0, relic: 0.0
};

// Floor Boss Drop Tables (Max rarity = Unique, Relic reserved for future)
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

// --- 3. 8 Equipment Slots ---
export const EQUIP_SLOTS = [
  { id: 'weapon',    name: '무기',       icon: '⚔️', group: 'weapon' },
  { id: 'head',      name: '머리 방어구', icon: '🪖', group: 'armor' },
  { id: 'chest',     name: '몸통 방어구', icon: '🥋', group: 'armor' },
  { id: 'legs',      name: '다리 방어구', icon: '👖', group: 'armor' },
  { id: 'boots',     name: '신발 방어구', icon: '🥾', group: 'armor' },
  { id: 'cloak',     name: '망토',       icon: '🧣', group: 'acc' },
  { id: 'necklace',  name: '목걸이',     icon: '📿', group: 'acc' },
  { id: 'accessory', name: '반지',       icon: '💍', group: 'acc' }
];

export const SLOT_BASE_STATS = {
  head: { hp: 145, def: 10 }, chest: { hp: 180, def: 12 }, legs: { hp: 135, def: 9 },
  boots: { hp: 100, def: 6 }, cloak: { hp: 90, def: 5 }, necklace: { hp: 65, def: 3 }, accessory: { hp: 65, def: 3 }
};

export const SLOT_ITEM_SUFFIX = {
  head: '투구', chest: '아머', legs: '그리브', boots: '부츠', cloak: '망토', necklace: '목걸이', accessory: '반지'
};

// --- 4. Weapon-Linked Skills Registry ---
export const SKILLS = {
  shield_bash: { id: 'shield_bash', name: '실드 배시', icon: '🛡️', cd: 4.0, dmgType: 'phys', scale: { phys: 1.9, mag: 0 }, stagger: 58, range: 3.3, unlockReq: { type: 'none' }, desc: '방패로 강하게 쳐 물리 피해와 대량의 무력화를 가합니다.' },
  guardian_sanctuary: { id: 'guardian_sanctuary', name: '수호의 성역', icon: '🔰', cd: 7.5, dmgType: 'phys', scale: { phys: 1.3, mag: 0 }, stagger: 16, range: 5.2, shieldParty: 0.28, unlockReq: { type: 'none' }, desc: '물리 충격파와 함께 파티 전원에게 보호막을 부여합니다.' },
  holy_smite: { id: 'holy_smite', name: '성광 강타', icon: '⚔️', cd: 5.5, dmgType: 'phys', scale: { phys: 2.55, mag: 0 }, stagger: 42, range: 3.8, healParty: 0.14, unlockReq: { type: 'level', value: 3 }, desc: '빛이 담긴 검격으로 물리 피해를 주고 파티 HP를 소량 회복합니다.' },
  aegis_fortress: { id: 'aegis_fortress', name: '이지스의 요새', icon: '🏰', cd: 9.0, dmgType: 'phys', scale: { phys: 2.1, mag: 0 }, stagger: 68, range: 5.5, shieldParty: 0.45, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '거대 방패 충격파로 극대화 무력화와 강력한 파티 보호막을 전개합니다.' },

  double_cleave: { id: 'double_cleave', name: '더블 클리브', icon: '⚡', cd: 3.8, dmgType: 'phys', scale: { phys: 2.25, mag: 0 }, stagger: 30, range: 3.3, unlockReq: { type: 'none' }, desc: '양손 검으로 2연속 교차 베기 물리 피해를 입힙니다.' },
  starburst_stream: { id: 'starburst_stream', name: '스타버스트 연격', icon: '☄️', cd: 6.2, dmgType: 'phys', scale: { phys: 3.2, mag: 0 }, stagger: 26, range: 3.8, unlockReq: { type: 'none' }, desc: '고속 연속 참격으로 폭발적인 물리 피해를 가합니다.' },
  crimson_cyclone: { id: 'crimson_cyclone', name: '크림슨 사이클론', icon: '🌪️', cd: 5.4, dmgType: 'phys', scale: { phys: 2.9, mag: 0 }, stagger: 36, range: 4.5, unlockReq: { type: 'level', value: 3 }, desc: '쌍검을 고속 회전시켜 주변 넓은 범위에 강력한 물리 참격을 날립니다.' },
  eclipse_combo: { id: 'eclipse_combo', name: '더 이클립스 (27연격)', icon: '🌑', cd: 8.5, dmgType: 'phys', scale: { phys: 4.45, mag: 0 }, stagger: 40, range: 4.0, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '이도류 최상위 오의. 눈으로 쫓을 수 없는 초연격으로 적을 베어냅니다.' },

  earth_shatter: { id: 'earth_shatter', name: '대지 분쇄', icon: '💥', cd: 4.8, dmgType: 'phys', scale: { phys: 3.4, mag: 0 }, stagger: 48, range: 4.0, unlockReq: { type: 'none' }, desc: '거대 도끼로 지면을 내려찍어 막대한 물리 피해와 무력화를 줍니다.' },
  berserk_cleave: { id: 'berserk_cleave', name: '광전사 일도양단', icon: '🪓', cd: 7.0, dmgType: 'phys', scale: { phys: 4.35, mag: 0 }, stagger: 35, range: 4.3, unlockReq: { type: 'none' }, desc: '단일 최대 위력의 물리 일격을 내리칩니다.' },
  warlord_roar: { id: 'warlord_roar', name: '전쟁군주의 포효', icon: '🦁', cd: 6.2, dmgType: 'phys', scale: { phys: 2.9, mag: 0 }, stagger: 62, range: 5.0, shieldParty: 0.22, unlockReq: { type: 'level', value: 3 }, desc: '전장을 울리는 일격으로 적을 크게 흔들고 파티에 보호막을 부여합니다.' },
  titan_execution: { id: 'titan_execution', name: '타이탄 처형', icon: '🌋', cd: 9.2, dmgType: 'phys', scale: { phys: 5.4, mag: 0 }, stagger: 55, range: 4.5, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '모든 힘을 담아 적을 일격에 분쇄하는 최강의 물리 처형기입니다.' },

  rapid_volley: { id: 'rapid_volley', name: '연속 속사', icon: '🏹', cd: 3.5, dmgType: 'phys', scale: { phys: 2.3, mag: 0 }, stagger: 24, range: 8.5, projColor: 0x86efac, unlockReq: { type: 'none' }, desc: '빠른 속도로 화살을 연사해 물리 피해를 입힙니다.' },
  arrow_rain: { id: 'arrow_rain', name: '천공의 화살비', icon: '🌧️', cd: 6.0, dmgType: 'phys', scale: { phys: 3.05, mag: 0 }, stagger: 30, range: 9.0, projColor: 0x22c55e, unlockReq: { type: 'none' }, desc: '하늘에서 화살비를 쏟아부어 넓은 범위에 물리 피해를 가합니다.' },
  wind_piercer: { id: 'wind_piercer', name: '질풍 관통시', icon: '💨', cd: 5.0, dmgType: 'phys', scale: { phys: 3.35, mag: 0 }, stagger: 38, range: 9.5, projColor: 0x34d399, unlockReq: { type: 'level', value: 3 }, desc: '바람을 두른 초장거리 화살로 적을 단숨에 꿰뚫습니다.' },
  starlight_barrage: { id: 'starlight_barrage', name: '성광 폭풍 사격', icon: '🌠', cd: 8.0, dmgType: 'phys', scale: { phys: 4.3, mag: 0 }, stagger: 42, range: 9.5, projColor: 0x4ade80, hidden: true, unlockReq: { type: 'boss_kills', value: 3 }, desc: '별빛 화살을 폭풍처럼 퍼붓는 레인저의 궁극 연사 기술입니다.' },

  piercing_bolt: { id: 'piercing_bolt', name: '관통 볼트', icon: '🎯', cd: 4.2, dmgType: 'phys', scale: { phys: 2.65, mag: 0 }, stagger: 36, range: 8.0, projColor: 0x7dd3fc, unlockReq: { type: 'none' }, desc: '장갑을 꿰뚫는 강력한 물리 관통 볼트를 발사합니다.' },
  explosive_shot: { id: 'explosive_shot', name: '폭발 화살탄', icon: '💣', cd: 6.5, dmgType: 'phys', scale: { phys: 3.35, mag: 0 }, stagger: 28, range: 8.0, projColor: 0xf97316, unlockReq: { type: 'none' }, desc: '착탄 시 폭발하는 특수 물리 탄두를 발사합니다.' },
  rail_bolt: { id: 'rail_bolt', name: '초전도 레일볼트', icon: '⚡', cd: 5.6, dmgType: 'phys', scale: { phys: 3.65, mag: 0 }, stagger: 46, range: 9.0, projColor: 0x38bdf8, unlockReq: { type: 'level', value: 3 }, desc: '극한까지 압축된 철갑 볼트를 초음속으로 발사합니다.' },
  siege_annihilation: { id: 'siege_annihilation', name: '공성 파쇄 포격', icon: '🚀', cd: 8.4, dmgType: 'phys', scale: { phys: 4.6, mag: 0 }, stagger: 54, range: 9.2, projColor: 0xfbbf24, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '거대 공성 탄두를 발사해 적의 장갑과 무력화 게이지를 산산조각 냅니다.' },

  fireball_burst: { id: 'fireball_burst', name: '파이어볼 폭발', icon: '🔥', cd: 4.0, dmgType: 'mag', scale: { phys: 0, mag: 2.95 }, stagger: 32, range: 8.5, projColor: 0xef4444, unlockReq: { type: 'none' }, desc: '거대한 화염구를 날려 강력한 마법 폭발 피해를 입힙니다.' },
  meteor_strike: { id: 'meteor_strike', name: '메테오 스트라이크', icon: '☄️', cd: 6.8, dmgType: 'mag', scale: { phys: 0, mag: 3.95 }, stagger: 42, range: 9.0, projColor: 0xfbbf24, unlockReq: { type: 'none' }, desc: '운석을 소환해 전장을 초토화하는 최상위 마법 공격입니다.' },
  inferno_nova: { id: 'inferno_nova', name: '인페르노 노바', icon: '💥', cd: 5.8, dmgType: 'mag', scale: { phys: 0, mag: 3.55 }, stagger: 38, range: 8.5, projColor: 0xf97316, unlockReq: { type: 'level', value: 3 }, desc: '초고열 화염 파동을 터뜨려 적에게 막대한 마법 피해를 입힙니다.' },
  solar_cataclysm: { id: 'solar_cataclysm', name: '태양 붕괴 (대마법)', icon: '☀️', cd: 9.0, dmgType: 'mag', scale: { phys: 0, mag: 5.15 }, stagger: 50, range: 9.5, projColor: 0xfef08a, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '고대 태양 마력을 응축해 폭발시키는 화염 마법사의 궁극 대마법입니다.' },

  holy_heal: { id: 'holy_heal', name: '성스러운 치유', icon: '💚', cd: 5.5, dmgType: 'mag', scale: { phys: 0, mag: 1.45 }, stagger: 12, range: 7.5, healParty: 0.32, projColor: 0x4ade80, unlockReq: { type: 'none' }, desc: '빛의 마법으로 적을 타격하며 파티 전체 HP를 회복합니다.' },
  arcane_barrier: { id: 'arcane_barrier', name: '아케인 보호막', icon: '💠', cd: 7.5, dmgType: 'mag', scale: { phys: 0, mag: 1.55 }, stagger: 15, range: 7.5, shieldParty: 0.38, projColor: 0x38bdf8, unlockReq: { type: 'none' }, desc: '마법 피해를 가하고 파티 전원에게 두터운 보호막을 씌웁니다.' },
  radiant_judgment: { id: 'radiant_judgment', name: '성광의 심판', icon: '✨', cd: 5.2, dmgType: 'mag', scale: { phys: 0, mag: 2.75 }, stagger: 36, range: 8.0, healParty: 0.16, projColor: 0xfde047, unlockReq: { type: 'level', value: 3 }, desc: '성스러운 빛줄기로 강력한 마법 피해와 함께 아군 체력을 회복합니다.' },
  divine_miracle: { id: 'divine_miracle', name: '신의 기적 (대성역)', icon: '🕊️', cd: 9.5, dmgType: 'mag', scale: { phys: 0, mag: 2.2 }, stagger: 25, range: 8.5, healParty: 0.42, shieldParty: 0.42, projColor: 0x7dd3fc, hidden: true, unlockReq: { type: 'boss_kills', value: 3 }, desc: '파티 전원의 체력을 대량 회복하고 강력한 보호막을 동시에 전개합니다.' },

  shadow_step: { id: 'shadow_step', name: '그림자 습격', icon: '👤', cd: 4.0, dmgType: 'phys', scale: { phys: 2.55, mag: 0 }, stagger: 25, range: 6.5, blinkToBoss: true, unlockReq: { type: 'none' }, desc: '적의 등 뒤로 순간이동해 치명적인 물리 급습을 가합니다.' },
  vital_flurry: { id: 'vital_flurry', name: '급소 난무', icon: '💀', cd: 6.0, dmgType: 'phys', scale: { phys: 3.45, mag: 0 }, stagger: 22, range: 3.2, unlockReq: { type: 'none' }, desc: '단검으로 급소를 연속 난타해 폭딜 물리 피해를 넣습니다.' },
  phantom_slash: { id: 'phantom_slash', name: '환영 절단', icon: '🌙', cd: 4.8, dmgType: 'phys', scale: { phys: 3.15, mag: 0 }, stagger: 32, range: 4.0, unlockReq: { type: 'level', value: 3 }, desc: '분신과 함께 교차 참격을 날려 높은 물리 피해를 가합니다.' },
  nightmare_execute: { id: 'nightmare_execute', name: '악몽의 암살', icon: '🩸', cd: 8.0, dmgType: 'phys', scale: { phys: 4.65, mag: 0 }, stagger: 35, range: 7.0, blinkToBoss: true, hidden: true, unlockReq: { type: 'floor_clear', value: 2 }, desc: '순식간에 적 후방으로 이동해 치명적인 극딜 암살기를 꽂아 넣습니다.' },

  venom_kunai: { id: 'venom_kunai', name: '독침 3연투', icon: '💜', cd: 3.8, dmgType: 'phys', scale: { phys: 2.45, mag: 0 }, stagger: 24, range: 6.8, projColor: 0xa855f7, unlockReq: { type: 'none' }, desc: '독이 발린 비수 3자루를 빠르게 투척해 물리 피해를 줍니다.' },
  smoke_ambush: { id: 'smoke_ambush', name: '연막 급습', icon: '🌪️', cd: 5.8, dmgType: 'phys', scale: { phys: 3.15, mag: 0 }, stagger: 26, range: 6.8, projColor: 0xe879f9, unlockReq: { type: 'none' }, desc: '연막 속에서 비수 세례를 퍼부어 높은 물리 피해를 가합니다.' },
  crimson_shuriken: { id: 'crimson_shuriken', name: '혈월 대수리검', icon: '✴️', cd: 5.2, dmgType: 'phys', scale: { phys: 3.45, mag: 0 }, stagger: 36, range: 7.5, projColor: 0xf43f5e, unlockReq: { type: 'level', value: 3 }, desc: '거대 회전 수리검을 투척해 적을 관통하며 큰 무력화를 줍니다.' },
  thousand_blades: { id: 'thousand_blades', name: '천본 맹독 비수', icon: '🌌', cd: 8.2, dmgType: 'phys', scale: { phys: 4.55, mag: 0 }, stagger: 40, range: 7.8, projColor: 0xc084fc, hidden: true, unlockReq: { type: 'boss_kills', value: 3 }, desc: '수십 개의 맹독 비수를 전방에 난사하는 암살 비수 최상위 비기입니다.' }
};

// --- 5. Weapon Types ---
export const WEAPON_TYPES = {
  sword_shield: { id: 'sword_shield', name: '한손검 & 방패', shortName: '검&방패', archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🛡️', basePatk: 44, baseMatk: 10, atkCd: 0.36, range: 2.8, isRanged: false, dodgeCd: 2.3, defBonus: 16, critBonus: 0.02, mainStats: ['str', 'vit'], skillPool: ['shield_bash', 'guardian_sanctuary', 'holy_smite', 'aegis_fortress'] },
  dual_blade:   { id: 'dual_blade',   name: '이도류 (쌍검)', shortName: '이도류',  archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '⚔️', basePatk: 52, baseMatk: 10, atkCd: 0.25, range: 2.7, isRanged: false, dodgeCd: 1.8, defBonus: 4,  critBonus: 0.08, mainStats: ['str', 'dex'], skillPool: ['double_cleave', 'starburst_stream', 'crimson_cyclone', 'eclipse_combo'] },
  battle_axe:   { id: 'battle_axe',   name: '양손 전투 도끼', shortName: '전투 도끼', archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🪓', basePatk: 94, baseMatk: 10, atkCd: 0.66, range: 3.3, isRanged: false, dodgeCd: 2.6, defBonus: 8,  critBonus: 0.10, mainStats: ['str', 'vit'], skillPool: ['earth_shatter', 'berserk_cleave', 'warlord_roar', 'titan_execution'] },
  longbow:      { id: 'longbow',      name: '엘븐 장궁 (활)', shortName: '장궁(활)', archetype: 'ranger',  dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🏹', basePatk: 34, baseMatk: 10, atkCd: 0.18, range: 8.2, isRanged: true, projColor: 0x4ade80, dodgeCd: 1.9, defBonus: 0, critBonus: 0.08, mainStats: ['agi', 'dex'], skillPool: ['rapid_volley', 'arrow_rain', 'wind_piercer', 'starlight_barrage'] },
  crossbow:     { id: 'crossbow',     name: '헤비 석궁',     shortName: '헤비 석궁', archetype: 'ranger',  dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🎯', basePatk: 56, baseMatk: 10, atkCd: 0.34, range: 7.2, isRanged: true, projColor: 0x38bdf8, dodgeCd: 2.0, defBonus: 2, critBonus: 0.20, mainStats: ['str', 'dex'], skillPool: ['piercing_bolt', 'explosive_shot', 'rail_bolt', 'siege_annihilation'] },
  fire_staff:   { id: 'fire_staff',   name: '홍련의 지팡이', shortName: '화염 지팡이', archetype: 'mage',  dmgType: 'mag',  scale: { phys: 0, mag: 1 }, atkIcon: '🔥', basePatk: 12, baseMatk: 78, atkCd: 0.48, range: 8.0, isRanged: true, projColor: 0xf97316, dodgeCd: 2.2, defBonus: 0, critBonus: 0.12, mainStats: ['wil', 'res'], skillPool: ['fireball_burst', 'meteor_strike', 'inferno_nova', 'solar_cataclysm'] },
  grimoire:     { id: 'grimoire',     name: '성스러운 마법서', shortName: '마법서', archetype: 'mage',    dmgType: 'mag',  scale: { phys: 0, mag: 1 }, atkIcon: '📖', basePatk: 12, baseMatk: 48, atkCd: 0.38, range: 7.4, isRanged: true, projColor: 0x34d399, dodgeCd: 2.1, defBonus: 6, critBonus: 0.05, mainStats: ['wil', 'res'], skillPool: ['holy_heal', 'arcane_barrier', 'radiant_judgment', 'divine_miracle'] },
  twin_daggers: { id: 'twin_daggers', name: '그림자 쌍단검', shortName: '쌍단검',  archetype: 'assassin', dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🗡️', basePatk: 44, baseMatk: 10, atkCd: 0.20, range: 2.5, isRanged: false, dodgeCd: 1.5, defBonus: 2, critBonus: 0.24, mainStats: ['agi', 'dex'], skillPool: ['shadow_step', 'vital_flurry', 'phantom_slash', 'nightmare_execute'] },
  shadow_kunai: { id: 'shadow_kunai', name: '암살 비수',     shortName: '암살 비수', archetype: 'assassin', dmgType: 'phys', scale: { phys: 1, mag: 0 }, atkIcon: '🔪', basePatk: 46, baseMatk: 10, atkCd: 0.24, range: 6.2, isRanged: true, projColor: 0xc084fc, dodgeCd: 1.6, defBonus: 2, critBonus: 0.18, mainStats: ['agi', 'res'], skillPool: ['venom_kunai', 'smoke_ambush', 'crimson_shuriken', 'thousand_blades'] }
};

// --- 6. SAO 1F~5F Floor Sets (13 Sets Total) ---
export const GEAR_SETS = {
  f1_kobold: { id: 'f1_kobold', floor: 1, name: '코볼트 선봉대', tag: '1F · 물공/방어', statBias: ['str', 'vit'], bonuses: [ { req: 2, desc: '힘 +8, 활력 +12', stats: { str: 8, vit: 12 } }, { req: 4, desc: '물리공격력 +12%, 방어력 +12', patkPct: 0.12, defFlat: 12 }, { req: 6, desc: '최대 HP +200, 물리공격력 +15%', hpFlat: 200, patkPct: 0.15 } ] },
  f1_midnight: { id: 'f1_midnight', floor: 1, name: '미드나잇 코트', tag: '1F 라스트어택 · 민첩/공속', statBias: ['agi', 'dex'], bonuses: [ { req: 2, desc: '민첩 +8, 재주 +8', stats: { agi: 8, dex: 8 } }, { req: 4, desc: '공격속도 +12%, 치명타 +8%', aspdPct: 0.12, critFlat: 0.08 }, { req: 6, desc: '이동속도 +12%, 물리공격력 +14%', mspdPct: 0.12, patkPct: 0.14 } ] },
  f1_tolbana: { id: 'f1_tolbana', floor: 1, name: '톨바나 비전 현자', tag: '1F · 마공/쿨감', statBias: ['wil', 'res'], bonuses: [ { req: 2, desc: '의지 +8, 수완 +6', stats: { wil: 8, res: 6 } }, { req: 4, desc: '마법공격력 +14%, 스킬 쿨감 +6%', matkPct: 0.14, cdrPct: 0.06 }, { req: 6, desc: '마법공격력 +18%, 치명타 +10%', matkPct: 0.18, critFlat: 0.10 } ] },
  f2_taurus: { id: 'f2_taurus', floor: 2, name: '타우로스 중장갑', tag: '2F · 탱커/생존', statBias: ['vit', 'str'], bonuses: [ { req: 2, desc: '활력 +18, 방어력 +10', stats: { vit: 18 }, defFlat: 10 }, { req: 4, desc: '최대 HP +300, 물리공격력 +10%', hpFlat: 300, patkPct: 0.10 }, { req: 6, desc: '방어력 +25, 수완 +10', defFlat: 25, stats: { res: 10 } } ] },
  f2_urbus: { id: 'f2_urbus', floor: 2, name: '울부스 광전사', tag: '2F · 물리 한방딜', statBias: ['str', 'dex'], bonuses: [ { req: 2, desc: '힘 +14, 재주 +6', stats: { str: 14, dex: 6 } }, { req: 4, desc: '물리공격력 +18%, 치명타 +8%', patkPct: 0.18, critFlat: 0.08 }, { req: 6, desc: '물리공격력 +22%, 공속 +10%', patkPct: 0.22, aspdPct: 0.10 } ] },
  f3_darkelf: { id: 'f3_darkelf', floor: 3, name: '다크 엘프 암살단', tag: '3F 키즈멜 · 치명/기동', statBias: ['agi', 'dex'], bonuses: [ { req: 2, desc: '민첩 +12, 재주 +12', stats: { agi: 12, dex: 12 } }, { req: 4, desc: '치명타 +14%, 공격속도 +15%', critFlat: 0.14, aspdPct: 0.15 }, { req: 6, desc: '물리공격력 +22%, 이동속도 +15%', patkPct: 0.22, mspdPct: 0.15 } ] },
  f3_forestelf: { id: 'f3_forestelf', floor: 3, name: '포레스트 엘프 신궁', tag: '3F · 원거리/속사', statBias: ['dex', 'res'], bonuses: [ { req: 2, desc: '재주 +14, 수완 +8', stats: { dex: 14, res: 8 } }, { req: 4, desc: '공격속도 +18%, 쿨감 +8%', aspdPct: 0.18, cdrPct: 0.08 }, { req: 6, desc: '물공 +18%, 치명타 +15%', patkPct: 0.18, critFlat: 0.15 } ] },
  f3_venom: { id: 'f3_venom', floor: 3, name: '맹독 숲 비술사', tag: '3F · 마공/지속딜', statBias: ['wil', 'res'], bonuses: [ { req: 2, desc: '의지 +14, 수완 +10', stats: { wil: 14, res: 10 } }, { req: 4, desc: '마법공격력 +20%, 쿨감 +10%', matkPct: 0.20, cdrPct: 0.10 }, { req: 6, desc: '마법공격력 +24%, 공속 +12%', matkPct: 0.24, aspdPct: 0.12 } ] },
  f4_seraph: { id: 'f4_seraph', floor: 4, name: '홍련의 세라프', tag: '4F · 마법 극딜', statBias: ['wil', 'res'], bonuses: [ { req: 2, desc: '의지 +18, 수완 +10', stats: { wil: 18, res: 10 } }, { req: 4, desc: '마법공격력 +24%, 치명타 +12%', matkPct: 0.24, critFlat: 0.12 }, { req: 6, desc: '마법공격력 +28%, 스킬 쿨감 +12%', matkPct: 0.28, cdrPct: 0.12 } ] },
  f4_phoenix: { id: 'f4_phoenix', floor: 4, name: '불사조 기사단', tag: '4F · 물리/생존', statBias: ['str', 'vit'], bonuses: [ { req: 2, desc: '힘 +16, 활력 +20', stats: { str: 16, vit: 20 } }, { req: 4, desc: '물리공격력 +22%, 방어력 +20', patkPct: 0.22, defFlat: 20 }, { req: 6, desc: '최대 HP +450, 물리공격력 +22%', hpFlat: 450, patkPct: 0.22 } ] },
  f5_frost: { id: 'f5_frost', floor: 5, name: '빙결 군주 카를루인', tag: '5F · 마공/보호막/쿨감', statBias: ['wil', 'res'], bonuses: [ { req: 2, desc: '의지 +20, 수완 +14', stats: { wil: 20, res: 14 } }, { req: 4, desc: '마법공격력 +28%, 쿨감 +14%', matkPct: 0.28, cdrPct: 0.14 }, { req: 6, desc: '마법공격력 +32%, 최대 HP +400', matkPct: 0.32, hpFlat: 400 } ] },
  f5_blackswordsman: { id: 'f5_blackswordsman', floor: 5, name: '흑검사 엘루시데이터', tag: '5F · 최상위 물공/공속', statBias: ['str', 'agi', 'dex'], bonuses: [ { req: 2, desc: '힘 +18, 민첩 +14, 재주 +14', stats: { str: 18, agi: 14, dex: 14 } }, { req: 4, desc: '물리공격력 +26%, 공격속도 +18%', patkPct: 0.26, aspdPct: 0.18 }, { req: 6, desc: '물공 +30%, 치명타 +18%, 쿨감 +10%', patkPct: 0.30, critFlat: 0.18, cdrPct: 0.10 } ] },
  f5_aincrad: { id: 'f5_aincrad', floor: 5, name: '아인크라드 성유물', tag: '5F · 하이브리드 올스탯', statBias: ['str', 'wil', 'res'], bonuses: [ { req: 2, desc: '모든 능력치 +12', stats: { str: 12, vit: 12, agi: 12, dex: 12, res: 12, wil: 12 } }, { req: 4, desc: '물공 +22%, 마공 +22%', patkPct: 0.22, matkPct: 0.22 }, { req: 6, desc: '쿨감 +15%, 공속 +18%, 치명타 +18%', cdrPct: 0.15, aspdPct: 0.18, critFlat: 0.18 } ] }
};

// --- 7. 1F~5F Field Dungeons ---
export const DUNGEONS = {
  '1-1': {
    id: '1-1', floor: 1, stage: 1, name: '1-1 톨바나 초원 외곽',
    mobName: '루인 코볼트 병사', midBossName: '코볼트 정찰대장',
    mobHp: 210, mobAtk: 28, midBossHp: 920, midBossAtk: 46,
    mobExp: 14, mobCol: 22, clearExp: 75, clearCol: 140, clearStone: 2,
    waves: [4, 5, 'midboss']
  },
  '2-1': {
    id: '2-1', floor: 2, stage: 1, name: '2-1 울부스 광산 갱도',
    mobName: '황소머리 광부', midBossName: '강철 뿔 타우로스 중위',
    mobHp: 380, mobAtk: 42, midBossHp: 1600, midBossAtk: 70,
    mobExp: 28, mobCol: 36, clearExp: 150, clearCol: 240, clearStone: 3,
    waves: [4, 5, 'midboss']
  },
  '3-1': {
    id: '3-1', floor: 3, stage: 1, name: '3-1 다크 엘프 독안개 숲길',
    mobName: '맹독 숲 식인식물', midBossName: '부패한 숲의 감시자',
    mobHp: 580, mobAtk: 58, midBossHp: 2450, midBossAtk: 95,
    mobExp: 48, mobCol: 54, clearExp: 270, clearCol: 360, clearStone: 4,
    waves: [4, 5, 'midboss']
  },
  '4-1': {
    id: '4-1', floor: 4, stage: 1, name: '4-1 로벨리아 화염 회랑',
    mobName: '불꽃 성채 기사', midBossName: '홍련의 화염 지휘관',
    mobHp: 850, mobAtk: 78, midBossHp: 3500, midBossAtk: 128,
    mobExp: 75, mobCol: 78, clearExp: 420, clearCol: 520, clearStone: 5,
    waves: [4, 5, 'midboss']
  },
  '5-1': {
    id: '5-1', floor: 5, stage: 1, name: '5-1 카를루인 빙결 통로',
    mobName: '얼음 결정 수호병', midBossName: '빙결 기사단 부단장',
    mobHp: 1220, mobAtk: 105, midBossHp: 4950, midBossAtk: 165,
    mobExp: 115, mobCol: 115, clearExp: 680, clearCol: 820, clearStone: 7,
    waves: [4, 5, 'midboss']
  }
};

// --- 8. 1F~5F Floors ---
export const FLOORS = [
  { floor: 1, dungeonId: '1-1', name: '일팡 더 코볼트 로드', theme: '1층 톨바나 유적', portrait: './assets/boss1.svg', floorColor: 0x1e293b, gridColor: 0x38bdf8, maxHp: 1700, atk: 60, dropSets: ['f1_kobold', 'f1_midnight', 'f1_tolbana'], minLv: 1, maxLv: 5, rewardExp: 115, gimmick: '드랍 Lv.1~5 | 1-1 던전 클리어 후 1층 보스 개방', mechanicType: 'cone_dash', rewardCol: 280, rewardStone: 3 },
  { floor: 2, dungeonId: '2-1', name: '아스테리우스 더 타우로스 킹', theme: '2층 울부스 용암 광산', portrait: './assets/boss2.svg', floorColor: 0x292524, gridColor: 0xf59e0b, maxHp: 2800, atk: 90, dropSets: ['f2_taurus', 'f2_urbus'], minLv: 6, maxLv: 10, rewardExp: 260, gimmick: '드랍 Lv.6~10 | 2-1 던전 클리어 후 2층 보스 개방', mechanicType: 'stagger_check', rewardCol: 450, rewardStone: 4 },
  { floor: 3, dungeonId: '3-1', name: '네리우스 이블 트렌트 히드라', theme: '3층 다크 엘프의 독안개 숲', portrait: './assets/boss3.svg', floorColor: 0x052e16, gridColor: 0xa855f7, maxHp: 4100, atk: 120, dropSets: ['f3_darkelf', 'f3_forestelf', 'f3_venom'], minLv: 11, maxLv: 15, rewardExp: 480, gimmick: '드랍 Lv.11~15 | 3-1 던전 클리어 후 3층 보스 개방', mechanicType: 'totems', rewardCol: 680, rewardStone: 5 },
  { floor: 4, dungeonId: '4-1', name: '위스코그 홍련의 세라프', theme: '4층 로벨리아 화염 성채', portrait: './assets/boss4.svg', floorColor: 0x450a0a, gridColor: 0xf97316, maxHp: 5700, atk: 160, dropSets: ['f4_seraph', 'f4_phoenix'], minLv: 16, maxLv: 20, rewardExp: 800, gimmick: '드랍 Lv.16~20 | 4-1 던전 클리어 후 4층 보스 개방', mechanicType: 'share_stack', rewardCol: 980, rewardStone: 6 },
  { floor: 5, dungeonId: '5-1', name: '푸스쿨루스 빙결 군주', theme: '5층 카를루인 얼음 왕좌', portrait: './assets/boss5.svg', floorColor: 0x0c4a6e, gridColor: 0x7dd3fc, maxHp: 8000, atk: 205, dropSets: ['f5_frost', 'f5_blackswordsman', 'f5_aincrad'], minLv: 21, maxLv: 25, rewardExp: 1350, gimmick: '드랍 Lv.21~25 | 5-1 던전 클리어 후 5층 보스 개방', mechanicType: 'emperor_phase2', rewardCol: 1600, rewardStone: 10 },
  { floor: 6, dungeonId: null, name: '6층~10층 (다음 5층 확장 업데이트 예정)', theme: '상층부 개방 준비중', portrait: './assets/boss5.svg', floorColor: 0x1e1b4b, gridColor: 0x818cf8, maxHp: 99999, atk: 999, lockedFuture: true, dropSets: [], minLv: 26, maxLv: 30, rewardExp: 0, gimmick: '5층 단위 정기 업데이트로 6~10층 던전·보스 및 유물 등급이 추가됩니다.' }
];

// --- 9. Patch Notes ---
export const PATCH_NOTES = [
  {
    version: 'v0.6.1 (현재 버전)',
    date: '2026-12-01',
    items: [
      '[히든 스킬 비공개] 특수조건 해금 스킬은 해금 전까지 이름·설명·조건 미리보기 없이 "히든"으로 표시되도록 변경',
      '[던전 드랍률 하향 & 미드랍 추가] 던전 잡몹 드랍률 7%(미드랍 93%, 최대 영웅), 중간보스 드랍률 45%(미드랍 55%, 최대 전설)로 조정 및 확률표 갱신'
    ]
  },
  {
    version: 'v0.6.0',
    date: '2026-12-01',
    items: [
      '[층별 던전 시스템] 1~5층 각 층마다 *-1 던전(1-1 ~ 5-1) 추가 — 3웨이브(잡몹 + 중간보스) 클리어 시 해당 층 보스 출격 해금'
    ]
  },
  {
    version: 'v0.5.0-step6',
    date: '2026-12-01',
    items: [
      '[스킬 레벨업 & 해금] 레벨업당 스킬 포인트 +1 SP, Lv.1~10 스킬 강화 및 무기당 4스킬 구현'
    ]
  },
  {
    version: 'v0.5.0-step1~5',
    date: '2026-12-01',
    items: [
      '[캐릭터 생성·인벤토리·스킬창] 3슬롯 캐릭터 생성, 5열 아이콘 그리드 인벤토리, 1Lv=3특성/장비 Lv제한, 직업별 독립 스킬창 완성'
    ]
  }
];
