// --- 6 Core Stats Metadata ---
export const STAT_DEFS = [
  { key: 'str', name: '힘 (STR)', effect: '물리공격력 +1%, 최대 체력 +1' },
  { key: 'vit', name: '활력 (VIT)', effect: '최대 체력 +2' },
  { key: 'agi', name: '민첩 (AGI)', effect: '이동속도 +1%, 공격속도 +0.5%' },
  { key: 'dex', name: '재주 (DEX)', effect: '공격속도 +1%' },
  { key: 'res', name: '수완 (RES)', effect: '스킬 쿨타임 감소 +1% (최대 70%)' },
  { key: 'wil', name: '의지 (WIL)', effect: '마법공격력 +1%' }
];

// --- 7 Equipment Slots ---
export const EQUIP_SLOTS = [
  { id: 'weapon', name: '무기', icon: '⚔️' },
  { id: 'chest', name: '몸통 방어구', icon: '🥋' },
  { id: 'legs', name: '다리 방어구', icon: '👖' },
  { id: 'boots', name: '신발 방어구', icon: '🥾' },
  { id: 'cloak', name: '망토', icon: '🧣' },
  { id: 'necklace', name: '목걸이', icon: '📿' },
  { id: 'accessory', name: '장신구', icon: '💍' }
];

// --- Weapon-Linked Skills Registry (Expandable Pool per Weapon) ---
// scale: { phys, mag } -> Supports pure physical, pure magic, and future hybrid builds (마법전사/물리마법사)
export const SKILLS = {
  // 한손검 & 방패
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
  // 이도류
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
  // 양손 전투 도끼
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
  // 엘븐 장궁(활)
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
  // 헤비 석궁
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
  // 홍련의 지팡이 (마공)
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
  // 성스러운 마법서 (마공 + 힐/보호막)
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
  // 그림자 쌍단검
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
  // 암살 비수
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

// --- Weapons (Classless: Equipping changes combat style & available skills) ---
export const WEAPONS = {
  sword_shield: {
    id: 'sword_shield', slot: 'weapon', name: '한손검 & 방패', shortName: '검&방패',
    archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🛡️', basePatk: 44, baseMatk: 10, atkCd: 0.36, range: 2.8, isRanged: false, dodgeCd: 2.3,
    bonusStats: { str: 6, vit: 12 }, defBonus: 18, critBonus: 0.0,
    skillPool: ['shield_bash', 'guardian_sanctuary'],
    desc: '안정적인 방어와 무력화 특화 물리 무기.'
  },
  dual_blade: {
    id: 'dual_blade', slot: 'weapon', name: '이도류 (쌍검)', shortName: '이도류',
    archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '⚔️', basePatk: 52, baseMatk: 10, atkCd: 0.25, range: 2.7, isRanged: false, dodgeCd: 1.8,
    bonusStats: { str: 8, dex: 8 }, defBonus: 4, critBonus: 0.06,
    skillPool: ['double_cleave', 'starburst_stream'],
    desc: '빠른 연격으로 몰아치는 근접 물리 무기.'
  },
  battle_axe: {
    id: 'battle_axe', slot: 'weapon', name: '양손 전투 도끼', shortName: '전투 도끼',
    archetype: 'warrior', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🪓', basePatk: 95, baseMatk: 10, atkCd: 0.66, range: 3.3, isRanged: false, dodgeCd: 2.6,
    bonusStats: { str: 14, vit: 6 }, defBonus: 8, critBonus: 0.10,
    skillPool: ['earth_shatter', 'berserk_cleave'],
    desc: '느린 공속 대신 압도적인 단발 물리 화력.'
  },
  longbow: {
    id: 'longbow', slot: 'weapon', name: '엘븐 장궁 (활)', shortName: '장궁(활)',
    archetype: 'ranger', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🏹', basePatk: 34, baseMatk: 10, atkCd: 0.18, range: 8.2, isRanged: true, projColor: 0x4ade80, dodgeCd: 1.9,
    bonusStats: { agi: 8, dex: 12 }, defBonus: 0, critBonus: 0.08,
    skillPool: ['rapid_volley', 'arrow_rain'],
    desc: '낮은 단발 딜 대신 초고속 연사 물리 무기.'
  },
  crossbow: {
    id: 'crossbow', slot: 'weapon', name: '헤비 석궁', shortName: '헤비 석궁',
    archetype: 'ranger', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🎯', basePatk: 56, baseMatk: 10, atkCd: 0.34, range: 7.2, isRanged: true, projColor: 0x38bdf8, dodgeCd: 2.0,
    bonusStats: { str: 5, dex: 10 }, defBonus: 2, critBonus: 0.22,
    skillPool: ['piercing_bolt', 'explosive_shot'],
    desc: '높은 치명타와 관통력을 지닌 물리 원거리 무기.'
  },
  fire_staff: {
    id: 'fire_staff', slot: 'weapon', name: '홍련의 지팡이', shortName: '화염 지팡이',
    archetype: 'mage', dmgType: 'mag', scale: { phys: 0, mag: 1 },
    atkIcon: '🔥', basePatk: 12, baseMatk: 78, atkCd: 0.48, range: 8.0, isRanged: true, projColor: 0xf97316, dodgeCd: 2.2,
    bonusStats: { wil: 14, res: 6 }, defBonus: 0, critBonus: 0.12,
    skillPool: ['fireball_burst', 'meteor_strike'],
    desc: '파이어볼과 메테오로 폭딜을 넣는 마법 공격 무기.'
  },
  grimoire: {
    id: 'grimoire', slot: 'weapon', name: '성스러운 마법서', shortName: '마법서',
    archetype: 'mage', dmgType: 'mag', scale: { phys: 0, mag: 1 },
    atkIcon: '📖', basePatk: 12, baseMatk: 48, atkCd: 0.38, range: 7.4, isRanged: true, projColor: 0x34d399, dodgeCd: 2.1,
    bonusStats: { wil: 8, res: 12 }, defBonus: 6, critBonus: 0.05,
    skillPool: ['holy_heal', 'arcane_barrier'],
    desc: '파티 치유와 보호막 지원에 특화된 마법 무기.'
  },
  twin_daggers: {
    id: 'twin_daggers', slot: 'weapon', name: '그림자 쌍단검', shortName: '쌍단검',
    archetype: 'assassin', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🗡️', basePatk: 44, baseMatk: 10, atkCd: 0.20, range: 2.5, isRanged: false, dodgeCd: 1.5,
    bonusStats: { agi: 12, dex: 10 }, defBonus: 2, critBonus: 0.25,
    skillPool: ['shadow_step', 'vital_flurry'],
    desc: '초고속 공속과 순간이동 급습에 특화된 물리 단검.'
  },
  shadow_kunai: {
    id: 'shadow_kunai', slot: 'weapon', name: '암살 비수 (투척)', shortName: '암살 비수',
    archetype: 'assassin', dmgType: 'phys', scale: { phys: 1, mag: 0 },
    atkIcon: '🔪', basePatk: 46, baseMatk: 10, atkCd: 0.24, range: 6.2, isRanged: true, projColor: 0xc084fc, dodgeCd: 1.6,
    bonusStats: { agi: 10, dex: 8, res: 4 }, defBonus: 2, critBonus: 0.20,
    skillPool: ['venom_kunai', 'smoke_ambush'],
    desc: '중거리 기동전과 빠른 투척 연사에 특화된 물리 무기.'
  }
};

// --- Equipment Sets & Set Bonuses (2 / 4 / 6 Pieces) ---
export const GEAR_SETS = {
  kobold_set: {
    id: 'kobold_set',
    name: '코볼트 선봉대 세트',
    tag: '물리/생존',
    unlockFloor: 1,
    bonuses: [
      { req: 2, desc: '힘 +10, 활력 +15', stats: { str: 10, vit: 15 } },
      { req: 4, desc: '물리공격력 +15%, 방어력 +15', patkPct: 0.15, defFlat: 15 },
      { req: 6, desc: '최대 체력 +250, 물리공격력 +15%', hpFlat: 250, patkPct: 0.15 }
    ]
  },
  arcane_set: {
    id: 'arcane_set',
    name: '비전 현자 세트',
    tag: '마공/쿨감',
    unlockFloor: 1,
    bonuses: [
      { req: 2, desc: '의지 +10, 수완 +8', stats: { wil: 10, res: 8 } },
      { req: 4, desc: '마법공격력 +18%, 스킬 쿨감 +8%', matkPct: 0.18, cdrPct: 0.08 },
      { req: 6, desc: '마법공격력 +20%, 치명타 +12%', matkPct: 0.20, critFlat: 0.12 }
    ]
  },
  wind_set: {
    id: 'wind_set',
    name: '질풍 그림자 세트',
    tag: '민첩/공속',
    unlockFloor: 2,
    bonuses: [
      { req: 2, desc: '민첩 +10, 재주 +10', stats: { agi: 10, dex: 10 } },
      { req: 4, desc: '공격속도 +15%, 치명타 +10%', aspdPct: 0.15, critFlat: 0.10 },
      { req: 6, desc: '이동속도 +15%, 물리공격력 +18%', mspdPct: 0.15, patkPct: 0.18 }
    ]
  },
  emperor_set: {
    id: 'emperor_set',
    name: '아인크라드 제왕 세트',
    tag: '올스탯/하이브리드',
    unlockFloor: 4,
    bonuses: [
      { req: 2, desc: '모든 능력치 +8', stats: { str: 8, vit: 8, agi: 8, dex: 8, res: 8, wil: 8 } },
      { req: 4, desc: '물공 +15%, 마공 +15%', patkPct: 0.15, matkPct: 0.15 },
      { req: 6, desc: '쿨감 +12%, 공속 +15%, 치명타 +15%', cdrPct: 0.12, aspdPct: 0.15, critFlat: 0.15 }
    ]
  }
};

// --- 6 Armor & Accessory Slots Item Pool (24 items across 4 Sets) ---
export const GEAR_ITEMS = {
  // 1. 코볼트 선봉대 세트 (1F 해금)
  kobold_chest: { id: 'kobold_chest', slot: 'chest', setId: 'kobold_set', name: '코볼트 강철 흉갑', hp: 220, def: 14, stats: { str: 6, vit: 10 } },
  kobold_legs: { id: 'kobold_legs', slot: 'legs', setId: 'kobold_set', name: '코볼트 각반', hp: 160, def: 10, stats: { str: 5, vit: 8 } },
  kobold_boots: { id: 'kobold_boots', slot: 'boots', setId: 'kobold_set', name: '코볼트 전투화', hp: 120, def: 7, stats: { vit: 6, agi: 4 } },
  kobold_cloak: { id: 'kobold_cloak', slot: 'cloak', setId: 'kobold_set', name: '선봉대 붉은 망토', hp: 100, def: 6, stats: { str: 6, vit: 6 } },
  kobold_necklace: { id: 'kobold_necklace', slot: 'necklace', setId: 'kobold_set', name: '야수의 송곳니 목걸이', hp: 80, def: 4, stats: { str: 8, dex: 4 } },
  kobold_accessory: { id: 'kobold_accessory', slot: 'accessory', setId: 'kobold_set', name: '투사의 철반지', hp: 80, def: 4, stats: { str: 7, vit: 7 } },

  // 2. 비전 현자 세트 (1F 해금)
  arcane_chest: { id: 'arcane_chest', slot: 'chest', setId: 'arcane_set', name: '비전 현자의 로브', hp: 150, def: 8, stats: { wil: 8, res: 6 } },
  arcane_legs: { id: 'arcane_legs', slot: 'legs', setId: 'arcane_set', name: '성광 마력 하의', hp: 110, def: 6, stats: { wil: 6, res: 5 } },
  arcane_boots: { id: 'arcane_boots', slot: 'boots', setId: 'arcane_set', name: '부유 마법 신발', hp: 90, def: 5, stats: { agi: 4, res: 6 } },
  arcane_cloak: { id: 'arcane_cloak', slot: 'cloak', setId: 'arcane_set', name: '별빛 수호 망토', hp: 90, def: 5, stats: { wil: 7, res: 5 } },
  arcane_necklace: { id: 'arcane_necklace', slot: 'necklace', setId: 'arcane_set', name: '마석 펜던트', hp: 60, def: 3, stats: { wil: 10, res: 4 } },
  arcane_accessory: { id: 'arcane_accessory', slot: 'accessory', setId: 'arcane_set', name: '지혜의 마력 반지', hp: 60, def: 3, stats: { wil: 8, res: 6 } },

  // 3. 질풍 그림자 세트 (2F 해금)
  wind_chest: { id: 'wind_chest', slot: 'chest', setId: 'wind_set', name: '질풍 경갑 튜닉', hp: 190, def: 11, stats: { agi: 8, dex: 8 } },
  wind_legs: { id: 'wind_legs', slot: 'legs', setId: 'wind_set', name: '그림자 추격 바지', hp: 140, def: 8, stats: { agi: 7, dex: 7 } },
  wind_boots: { id: 'wind_boots', slot: 'boots', setId: 'wind_set', name: '바람걸음 부츠', hp: 110, def: 6, stats: { agi: 10, dex: 5 } },
  wind_cloak: { id: 'wind_cloak', slot: 'cloak', setId: 'wind_set', name: '어둠날개 망토', hp: 100, def: 5, stats: { str: 5, agi: 7, dex: 5 } },
  wind_necklace: { id: 'wind_necklace', slot: 'necklace', setId: 'wind_set', name: '매의 눈 목걸이', hp: 70, def: 3, stats: { dex: 10, res: 5 } },
  wind_accessory: { id: 'wind_accessory', slot: 'accessory', setId: 'wind_set', name: '암살자의 비취 반지', hp: 70, def: 3, stats: { str: 6, dex: 9 } },

  // 4. 아인크라드 제왕 세트 (4F 해금 - 하이브리드 최상위)
  emperor_chest: { id: 'emperor_chest', slot: 'chest', setId: 'emperor_set', name: '제왕의 흑철 코트', hp: 320, def: 20, stats: { str: 10, wil: 10, vit: 12 } },
  emperor_legs: { id: 'emperor_legs', slot: 'legs', setId: 'emperor_set', name: '제왕의 성유물 각반', hp: 230, def: 15, stats: { str: 8, wil: 8, agi: 6 } },
  emperor_boots: { id: 'emperor_boots', slot: 'boots', setId: 'emperor_set', name: '빙결 군주의 부츠', hp: 180, def: 12, stats: { agi: 10, dex: 8 } },
  emperor_cloak: { id: 'emperor_cloak', slot: 'cloak', setId: 'emperor_set', name: '아인크라드 지배자 망토', hp: 170, def: 11, stats: { str: 8, wil: 8, res: 8 } },
  emperor_necklace: { id: 'emperor_necklace', slot: 'necklace', setId: 'emperor_set', name: '창공의 심장 목걸이', hp: 130, def: 7, stats: { str: 9, wil: 9, res: 7 } },
  emperor_accessory: { id: 'emperor_accessory', slot: 'accessory', setId: 'emperor_set', name: '무한 회랑의 인장', hp: 130, def: 7, stats: { dex: 10, res: 8, wil: 6 } }
};

export const WEAPON_TIERS = [
  { tier: 1, name: '초심자의 강철', atkBonus: 0, crit: 0.10, costCol: 0, costCore: 0, glow: 0x38bdf8 },
  { tier: 2, name: '코볼트 붉은 송곳니', atkBonus: 32, crit: 0.14, costCol: 300, costCore: 1, glow: 0xef4444 },
  { tier: 3, name: '아이언 골렘 마석', atkBonus: 72, crit: 0.18, costCol: 650, costCore: 2, glow: 0xf59e0b },
  { tier: 4, name: '베놈 히드라 심연핵', atkBonus: 125, crit: 0.22, costCol: 1100, costCore: 4, glow: 0x10b981 },
  { tier: 5, name: '일루시데이터 성유물', atkBonus: 195, crit: 0.28, costCol: 1800, costCore: 6, glow: 0x60a5fa }
];

export const ARMOR_TIERS = [
  { tier: 1, name: '기본 연마', hpBonus: 0, defBonus: 0, costCol: 0, costCore: 0 },
  { tier: 2, name: '미드나잇 강화', hpBonus: 350, defBonus: 8, costCol: 280, costCore: 1 },
  { tier: 3, name: '중장갑 강철 연마', hpBonus: 800, defBonus: 18, costCol: 600, costCore: 2 },
  { tier: 4, name: '이프리트 화염 축복', hpBonus: 1350, defBonus: 30, costCol: 1050, costCore: 4 },
  { tier: 5, name: '아인크라드 성유물 각인', hpBonus: 2100, defBonus: 45, costCol: 1700, costCore: 6 }
];

export const FLOORS = [
  {
    floor: 1, name: '일팡 더 코볼트 로드', theme: '초원 유적', portrait: './assets/boss1.svg',
    floorColor: 0x1e293b, gridColor: 0x38bdf8, maxHp: 1800, atk: 65,
    gimmick: '전방 부채꼴 강공격 & 돌진 장판 회피 후 후방 타격',
    mechanicType: 'cone_dash', rewardCol: 260, rewardStone: 3, rewardCore: 1, rewardStatPts: 5
  },
  {
    floor: 2, name: '아스테리우스 아이언 골렘', theme: '고블린 용암 광산', portrait: './assets/boss2.svg',
    floorColor: 0x292524, gridColor: 0xf59e0b, maxHp: 2900, atk: 95,
    gimmick: '광폭화(노란 오라) 시전 시 무력화 스킬로 게이지 파괴! (클리어 시 질풍 세트 해금)',
    mechanicType: 'stagger_check', rewardCol: 420, rewardStone: 4, rewardCore: 2, rewardStatPts: 6
  },
  {
    floor: 3, name: '베놈 히드라 여왕', theme: '독안개 늪지대', portrait: './assets/boss3.svg',
    floorColor: 0x052e16, gridColor: 0xa855f7, maxHp: 4200, atk: 125,
    gimmick: '외곽 3D 맹독 토템 2개를 파괴해야 보스의 독 방어막(피해 75% 감소)이 해제됩니다!',
    mechanicType: 'totems', rewardCol: 650, rewardStone: 5, rewardCore: 2, rewardStatPts: 7
  },
  {
    floor: 4, name: '이프리트 크림슨 세라프', theme: '화염 성채', portrait: './assets/boss4.svg',
    floorColor: 0x450a0a, gridColor: 0xf97316, maxHp: 5800, atk: 165,
    gimmick: '주황색 쉐어(집결) 장판이 뜨면 파티원이 원 안에 뭉쳐 피해 분산! (제왕 세트 해금)',
    mechanicType: 'share_stack', rewardCol: 950, rewardStone: 6, rewardCore: 3, rewardStatPts: 8
  },
  {
    floor: 5, name: '글라키에스 프로스트 엠퍼러', theme: '얼음 왕좌 (1~5층 최종)', portrait: './assets/boss5.svg',
    floorColor: 0x0c4a6e, gridColor: 0x7dd3fc, maxHp: 8200, atk: 210,
    gimmick: 'HP 50% 이하 2페이즈 각성! 쉐어 장판 + 빙결 난사 + 쓰러진 아군 2초 구조 부활!',
    mechanicType: 'emperor_phase2', rewardCol: 1500, rewardStone: 10, rewardCore: 5, rewardStatPts: 10
  },
  {
    floor: 6, name: '아인크라드 6층~100층 상층부', theme: '업데이트 예정 구역', portrait: './assets/boss5.svg',
    floorColor: 0x1e1b4b, gridColor: 0x818cf8, maxHp: 99999, atk: 999, lockedFuture: true,
    gimmick: '마법전사/물리마법사 하이브리드 무기 및 6~100층 확장 업데이트 예정 구역입니다.'
  }
];
