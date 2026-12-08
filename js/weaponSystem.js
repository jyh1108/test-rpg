import * as THREE from 'three';
import { JOB_CLASSES, WEAPON_TYPES, SKILLS, FLOORS, DUNGEONS, SLOT_BASE_STATS, STAT_DEFS, GEAR_SETS } from './data.js';

export const ACTIVE_WEAPON_ORDER = [
  'sword_shield',
  'one_hand_sword',
  'rapier',
  'dagger',
  'greatsword',
  'dual_blades'
];

export const REGULAR_WEAPON_IDS = [
  'sword_shield',
  'one_hand_sword',
  'rapier',
  'dagger',
  'greatsword'
];

export const HIDDEN_WEAPON_IDS = ['dual_blades'];
export const STAT_SKILL_UNLOCK_ENABLED = false; // v21.43: 능력치 스킬 해금 제한 해제 (추후 true로 재활성화 가능)
export const DUAL_BLADES_OPEN_ENABLED = true;   // v21.43: 이도류 즉시 활성화

const LEGACY_WEAPON_MIGRATION = {
  twin_daggers: 'dagger',
  dual_swords: 'dual_blades',
  dual_wield: 'dual_blades',
  dual_blade: 'dual_blades',
  dual_dagger: 'dual_blades',
  throwing_knife: 'dagger',
  bow: 'one_hand_sword',
  longbow: 'one_hand_sword',
  crossbow: 'one_hand_sword',
  axe_mace: 'greatsword',
  two_hand_axe: 'greatsword',
  battle_axe: 'greatsword',
  staff: 'one_hand_sword',
  grimoire: 'one_hand_sword'
};

const NEW_SKILLS = {
  // === 1. 한손검 & 방패 (sword_shield) ===
  shield_bash: {
    id: 'shield_bash',
    name: '실드 배시',
    icon: '🛡️',
    weaponTypeId: 'sword_shield',
    dmgType: 'phys',
    cd: 4.5,
    mpCost: 18,
    range: 2.35,
    stagger: 52,
    scale: { phys: 1.85, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '푸른 기운을 담은 방패를 전방으로 강하게 밀어 돌진하며 충격파 벽과 함께 큰 무력화 피해를 입힙니다.'
  },
  howl: {
    id: 'howl',
    name: '하울',
    icon: '📣',
    weaponTypeId: 'sword_shield',
    dmgType: 'phys',
    cd: 8.5,
    mpCost: 16,
    range: 9.5,
    stagger: 18,
    scale: { phys: 0.65, mag: 0 },
    tauntDuration: 8.0,
    tauntRadius: 9.5,
    maxLevel: 5,
    reqLevel: 2,
    desc: '방패를 높이 들고 강렬한 기합을 내지릅니다. 주변 모든 몬스터와 보스의 헤이트를 크게 높여 자신에게 어그로를 고정시키는 탱커 전용 도발기입니다.'
  },
  sunlight_slant: {
    id: 'sunlight_slant',
    name: '선라이트 슬랜트',
    icon: '⚡',
    weaponTypeId: 'sword_shield',
    dmgType: 'phys',
    cd: 5.4,
    mpCost: 22,
    range: 2.35,
    stagger: 36,
    scale: { phys: 2.35, mag: 0 },
    maxLevel: 5,
    reqLevel: 2,
    desc: '몸을 살짝 비틀어 힘을 모은 뒤 검에 노란 황금빛 기운을 담아 오른쪽 위에서 왼쪽 아래로 강하게 사선으로 내려베는 검방패 소드 스킬입니다.'
  },
  guardian_sanctuary: {
    id: 'guardian_sanctuary',
    name: '수호의 성역',
    icon: '💠',
    weaponTypeId: 'sword_shield',
    dmgType: 'phys',
    cd: 15.0,
    mpCost: 26,
    range: 4.0,
    stagger: 28,
    scale: { phys: 1.35, mag: 0 },
    shieldParty: 0.28,
    shieldDuration: 7.0,
    sanctuaryRadius: 4.0,
    maxLevel: 5,
    reqLevel: 1,
    desc: '방패를 전개해 파티 전원에게 7초간 유지되는 최대 HP 28% 보호막을 부여하고, 성역 안의 모든 주변 몬스터를 성역 범위 밖으로 강하게 날려버립니다.'
  },
  vertical_arc: {
    id: 'vertical_arc',
    name: '버티컬 아크',
    icon: '⚡',
    weaponTypeId: 'one_hand_sword',
    dmgType: 'phys',
    cd: 5.6,
    mpCost: 22,
    range: 2.2,
    stagger: 32,
    scale: { phys: 2.45, mag: 0 },
    maxLevel: 5,
    reqLevel: 2,
    desc: '오른쪽에서부터 사선으로 내려벤 후 다시 올려쳐 V자 궤도를 그리는 한손검 2연격 소드 스킬입니다.'
  },
  aegis_counter: {
    id: 'aegis_counter',
    name: '이지스 카운터',
    icon: '🌟',
    weaponTypeId: 'sword_shield',
    dmgType: 'phys',
    cd: 8.5,
    mpCost: 30,
    range: 2.65,
    stagger: 65,
    scale: { phys: 2.55, mag: 0 },
    shieldParty: 0.18,
    shieldDuration: 6.0,
    maxLevel: 5,
    reqLevel: 5,
    desc: '황금 이지스 방패로 6초 보호막(18%)과 충격파를 전개한 뒤, 사선 반격과 백금 관통 일격으로 이어지는 3연타 반격 오의입니다.'
  },

  // === 2. 한손검 (one_hand_sword) ===
  sonic_leap: {
    id: 'sonic_leap',
    name: '레이지 스파이크',
    icon: '💨',
    weaponTypeId: 'one_hand_sword',
    dmgType: 'phys',
    cd: 5.0,
    mpCost: 20,
    range: 2.35,
    stagger: 26,
    scale: { phys: 2.15, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 1,
    desc: '적의 등 뒤로 순식간에 도약해 급습하는 고속 돌진 소드 스킬입니다.'
  },
  horizontal_square: {
    id: 'horizontal_square',
    name: '호리존탈 스퀘어',
    icon: '🔷',
    weaponTypeId: 'one_hand_sword',
    dmgType: 'phys',
    cd: 6.2,
    mpCost: 24,
    range: 2.05,
    stagger: 28,
    scale: { phys: 2.55, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '마름모 궤적으로 4연속 참격을 그려 주변 적들을 베어냅니다.'
  },
  vorpal_strike: {
    id: 'vorpal_strike',
    name: '샤프 네일',
    icon: '☄️',
    weaponTypeId: 'one_hand_sword',
    dmgType: 'phys',
    cd: 7.2,
    mpCost: 28,
    range: 2.65,
    stagger: 42,
    scale: { phys: 3.15, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '붉은 검광을 두르고 우하단 올려베기 → 좌에서 우 수평 강타 → 우상단 내려베기로 적을 찢는 한손검 3연격 소드 스킬입니다.'
  },
  nova_ascension: {
    id: 'nova_ascension',
    name: '노바 어센션',
    icon: '✨',
    weaponTypeId: 'one_hand_sword',
    dmgType: 'phys',
    cd: 8.8,
    mpCost: 34,
    range: 2.85,
    stagger: 44,
    scale: { phys: 3.55, mag: 0 },
    maxLevel: 5,
    reqLevel: 5,
    desc: '황금과 청광의 궤적으로 9연속 고속 난무와 도약 올려베기를 가한 뒤, 몸을 고속 회전하며 성광 폭발을 터뜨리는 한손검 최상급 10연격 오의입니다.'
  },

  // === 2.5 레이피어 (rapier) ===
  linear: {
    id: 'linear',
    name: '리니어',
    icon: '⚡',
    weaponTypeId: 'rapier',
    dmgType: 'phys',
    cd: 4.2,
    mpCost: 17,
    range: 2.65,
    stagger: 26,
    scale: { phys: 2.15, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '섬광처럼 직선으로 꿰뚫는 레이피어의 기본 쾌속 관통 찌르기입니다.'
  },
  quadruple_pain: {
    id: 'quadruple_pain',
    name: '쿼드러플 페인',
    icon: '🤺',
    weaponTypeId: 'rapier',
    dmgType: 'phys',
    cd: 5.8,
    mpCost: 23,
    range: 2.45,
    stagger: 30,
    scale: { phys: 2.70, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '눈 깜짝할 사이에 급소를 4연속 찌르는 고속 연타 소드 스킬입니다.'
  },
  flashing_penetrator: {
    id: 'flashing_penetrator',
    name: '플래싱 페네트레이터',
    icon: '💫',
    weaponTypeId: 'rapier',
    dmgType: 'phys',
    cd: 6.8,
    mpCost: 27,
    range: 2.85,
    stagger: 36,
    scale: { phys: 3.10, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 3,
    desc: '빛의 궤적을 남기며 적에게 순간 돌진해 관통 일격을 꽂아 넣습니다.'
  },
  luminous_sting: {
    id: 'luminous_sting',
    name: '루미너스 스팅',
    icon: '✨',
    weaponTypeId: 'rapier',
    dmgType: 'phys',
    cd: 7.6,
    mpCost: 30,
    range: 2.85,
    stagger: 40,
    scale: { phys: 3.45, mag: 0 },
    maxLevel: 5,
    reqLevel: 4,
    desc: '살짝 뒤로 물러나 검끝에 눈부신 기운을 응축한 뒤, 눈이 따라갈 수 없는 속도로 10연속 직선 찌르기를 퍼붓는 레이피어 고속 연격기입니다.'
  },
  star_splash: {
    id: 'star_splash',
    name: '스타 스플래시',
    icon: '🌟',
    weaponTypeId: 'rapier',
    dmgType: 'phys',
    cd: 8.5,
    mpCost: 34,
    range: 2.95,
    stagger: 46,
    scale: { phys: 3.75, mag: 0 },
    maxLevel: 5,
    reqLevel: 5,
    desc: '초고속 4연속 찌르기로 적을 꿰뚫은 뒤 좌우로 크게 파고들며 거대한 5각 별(★)을 그려내고, 중심을 관통해 사방으로 성광을 폭발시키는 레이피어 최상급 오의입니다.'
  },

  // === 2.8 단검 (dagger) ===
  shadow_stitch: {
    id: 'shadow_stitch',
    name: '그림자 습격',
    icon: '👤',
    weaponTypeId: 'dagger',
    dmgType: 'phys',
    cd: 4.4,
    mpCost: 18,
    range: 1.9,
    stagger: 22,
    scale: { phys: 2.10, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 1,
    desc: '적의 배후로 순간 이동해 치명적인 기습 일격을 가합니다.'
  },
  venom_fang: {
    id: 'venom_fang',
    name: '맹독 송곳니',
    icon: '🗡️',
    weaponTypeId: 'dagger',
    dmgType: 'phys',
    cd: 5.4,
    mpCost: 22,
    range: 1.55,
    stagger: 24,
    scale: { phys: 2.55, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '단검으로 급소를 연속 베어내어 높은 치명타 효율의 연격을 입힙니다.'
  },
  rapid_bite: {
    id: 'rapid_bite',
    name: '래피드 바이트',
    icon: '🗡️',
    weaponTypeId: 'dagger',
    dmgType: 'phys',
    cd: 5.8,
    mpCost: 22,
    range: 2.05,
    stagger: 28,
    scale: { phys: 2.85, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '보이지 않는 속도로 급소를 6연속 찔러내는 단검 고속 연타 소드 스킬입니다.'
  },
  crimson_dance: {
    id: 'crimson_dance',
    name: '혈영 난무',
    icon: '🌪️',
    weaponTypeId: 'dagger',
    dmgType: 'phys',
    cd: 6.6,
    mpCost: 26,
    range: 1.75,
    stagger: 30,
    scale: { phys: 3.05, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '주변의 적들을 붉은 잔상과 함께 순식간에 난도질하는 범위 암살기입니다.'
  },
  phantom_assassinate: {
    id: 'phantom_assassinate',
    name: '팬텀 암살',
    icon: '💀',
    weaponTypeId: 'dagger',
    dmgType: 'phys',
    cd: 8.4,
    mpCost: 34,
    range: 2.0,
    stagger: 36,
    scale: { phys: 3.85, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 5,
    desc: '그림자처럼 파고들어 급소에 폭딜 연격을 꽂아 넣는 단검 최상위 오의입니다.'
  },

  // === 3. 대검 (greatsword) ===
  avalanche_cleave: {
    id: 'avalanche_cleave',
    name: '애벌랜치 클리브',
    icon: '🗡️',
    weaponTypeId: 'greatsword',
    dmgType: 'phys',
    cd: 5.5,
    mpCost: 22,
    range: 2.75,
    stagger: 38,
    scale: { phys: 2.65, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '대검을 크게 휘둘러 전방 광역에 묵직한 참격 피해를 가합니다.'
  },
  cyclone_blade: {
    id: 'cyclone_blade',
    name: '사이클론 블레이드',
    icon: '🌀',
    weaponTypeId: 'greatsword',
    dmgType: 'phys',
    cd: 7.0,
    mpCost: 28,
    range: 2.9,
    stagger: 34,
    scale: { phys: 2.95, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '대검과 함께 360도 회전하며 사방의 적들을 휩쓸어 버립니다.'
  },
  cascade: {
    id: 'cascade',
    name: '캐스케이드',
    icon: '⚡',
    weaponTypeId: 'greatsword',
    dmgType: 'phys',
    cd: 7.4,
    mpCost: 28,
    range: 3.1,
    stagger: 46,
    scale: { phys: 3.15, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '대검으로 적을 하늘 높이 베어 올린 뒤 도약해 황금빛 일격으로 대지에 내리꽂는 2연격 대검 소드 스킬입니다.'
  },
  earth_shatter: {
    id: 'earth_shatter',
    name: '대지 가르기',
    icon: '💥',
    weaponTypeId: 'greatsword',
    dmgType: 'phys',
    cd: 7.8,
    mpCost: 30,
    range: 2.95,
    stagger: 56,
    scale: { phys: 3.25, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '대검을 지면에 내리꽂아 거대한 충격파와 높은 무력화를 일으킵니다.'
  },
  crimson_execution: {
    id: 'crimson_execution',
    name: '크림슨 처형',
    icon: '🔥',
    weaponTypeId: 'greatsword',
    dmgType: 'phys',
    cd: 9.5,
    mpCost: 38,
    range: 2.85,
    stagger: 48,
    scale: { phys: 4.15, mag: 0 },
    maxLevel: 5,
    reqLevel: 5,
    desc: '온 힘을 실어 단숨에 내려찍는 대검 최강의 필살 일격입니다.'
  },

  // === 6. 이도류 [히든] (dual_blades) ===
  double_circular: {
    id: 'double_circular',
    name: '더블 서큘러',
    icon: '⚔️',
    weaponTypeId: 'dual_blades',
    dmgType: 'phys',
    cd: 4.5,
    mpCost: 20,
    range: 1.85,
    stagger: 28,
    scale: { phys: 2.45, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    hiddenWeapon: 'dual_blades',
    desc: '쌍검을 교차 회전시키며 근접한 적을 깔끔하게 2연속 베어내는 이도류 기본 회전기입니다.'
  },
  end_revolver: {
    id: 'end_revolver',
    name: '엔드 리볼버',
    icon: '🌀',
    weaponTypeId: 'dual_blades',
    dmgType: 'phys',
    cd: 5.6,
    mpCost: 24,
    range: 2.35,
    stagger: 34,
    scale: { phys: 2.95, mag: 0 },
    maxLevel: 5,
    reqLevel: 2,
    hiddenWeapon: 'dual_blades',
    desc: '[히든] 쌍검 교차 2연격 후 공중으로 도약해 360도 회전하며 내려찍는 이도류 3연격 소드 스킬입니다.'
  },
  starburst_stream: {
    id: 'starburst_stream',
    name: '스타버스트 스트림',
    icon: '🌌',
    weaponTypeId: 'dual_blades',
    dmgType: 'phys',
    cd: 7.5,
    mpCost: 32,
    range: 2.05,
    stagger: 46,
    scale: { phys: 3.95, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    hiddenWeapon: 'dual_blades',
    desc: '[히든] 16연격의 청광 검기를 몰아치는 전설의 이도류 상징 소드 스킬입니다.'
  },
  phantom_rush: {
    id: 'phantom_rush',
    name: '팬텀 러시',
    icon: '⚡',
    weaponTypeId: 'dual_blades',
    dmgType: 'phys',
    cd: 6.2,
    mpCost: 26,
    range: 3.1,
    stagger: 36,
    scale: { phys: 3.35, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    hiddenWeapon: 'dual_blades',
    desc: '적의 사이를 섬광처럼 단숨에 꿰뚫고 지나간 뒤, 180도 배후 역회전 교차 베기와 지연 발동하는 보라·청광 잔상 3연쇄 일섬으로 적을 베어 넘깁니다.'
  },
  the_eclipse: {
    id: 'the_eclipse',
    name: '디 이클립스',
    icon: '🌑',
    weaponTypeId: 'dual_blades',
    dmgType: 'phys',
    cd: 9.5,
    mpCost: 40,
    range: 2.3,
    stagger: 58,
    scale: { phys: 4.65, mag: 0 },
    maxLevel: 5,
    reqLevel: 5,
    hiddenWeapon: 'dual_blades',
    desc: '[히든] 27연격의 광속 연타로 모든 것을 베어 가르는 이도류 최상위 오의입니다.'
  }
};

const NEW_WEAPON_TYPES = {
  sword_shield: {
    id: 'sword_shield',
    name: '한손검 & 방패',
    shortName: '검방',
    icon: '🛡️',
    atkIcon: '🛡️',
    dmgType: 'phys',
    isRanged: false,
    range: 1.6,
    atkCd: 0.86,
    dodgeCd: 1.85,
    basePatk: 35,
    baseMatk: 0,
    defBonus: 9,
    critBonus: 0.04,
    scale: { phys: 1.12, mag: 0 },
    mainStats: ['vit', 'str', 'res'],
    roleTag: '밸런스 · 수호',
    desc: '안정적인 방어력과 높은 무력화로 전열을 지키는 기본 무기입니다.',
    skillPool: ['shield_bash', 'howl', 'sunlight_slant', 'guardian_sanctuary', 'aegis_counter'],
    hidden: false
  },
  one_hand_sword: {
    id: 'one_hand_sword',
    name: '한손검',
    shortName: '한손검',
    icon: '⚔️',
    atkIcon: '⚔️',
    dmgType: 'phys',
    isRanged: false,
    range: 1.75,
    atkCd: 0.72,
    dodgeCd: 1.6,
    basePatk: 40,
    baseMatk: 0,
    defBonus: 2,
    critBonus: 0.10,
    scale: { phys: 1.12, mag: 0 },
    mainStats: ['str', 'agi', 'dex'],
    roleTag: '기동 · 소드스킬',
    desc: '방패 없이 민첩하게 휘두르며 빠른 소드 스킬 연계를 펼치는 직검입니다.',
    skillPool: ['sonic_leap', 'vertical_arc', 'horizontal_square', 'vorpal_strike', 'nova_ascension'],
    hidden: false
  },
  rapier: {
    id: 'rapier',
    name: '레이피어',
    shortName: '레이피어',
    icon: '🤺',
    atkIcon: '⚡',
    dmgType: 'phys',
    isRanged: false,
    range: 2.2,
    atkCd: 0.58,
    dodgeCd: 1.5,
    basePatk: 38,
    baseMatk: 0,
    defBonus: 1,
    critBonus: 0.14,
    scale: { phys: 1.06, mag: 0 },
    mainStats: ['dex', 'agi', 'str'],
    roleTag: '초고속 · 관통 연격',
    desc: '긴 리치와 섬광 같은 연격 속도로 적의 약점을 꿰뚫는 세검(레이피어)입니다.',
    skillPool: ['linear', 'quadruple_pain', 'flashing_penetrator', 'luminous_sting', 'star_splash'],
    hidden: false
  },
  dagger: {
    id: 'dagger',
    name: '단검',
    shortName: '단검',
    icon: '🔪',
    atkIcon: '🗡️',
    dmgType: 'phys',
    isRanged: false,
    range: 1.35,
    atkCd: 0.46,
    dodgeCd: 1.35,
    basePatk: 36,
    baseMatk: 0,
    defBonus: 0,
    critBonus: 0.18,
    scale: { phys: 0.98, mag: 0 },
    mainStats: ['agi', 'dex', 'str'],
    roleTag: '극치명 · 암살 기동',
    desc: '최상급 공격 속도·짧은 회피 쿨타임·높은 치명타율로 후방을 급습하는 단검입니다.',
    skillPool: ['shadow_stitch', 'venom_fang', 'rapid_bite', 'crimson_dance', 'phantom_assassinate'],
    hidden: false
  },
  greatsword: {
    id: 'greatsword',
    name: '대검',
    shortName: '대검',
    icon: '🗡️',
    atkIcon: '🗡️',
    dmgType: 'phys',
    isRanged: false,
    range: 2.45,
    atkCd: 1.35,
    dodgeCd: 2.1,
    basePatk: 61,
    baseMatk: 0,
    defBonus: 4,
    critBonus: 0.08,
    scale: { phys: 1.52, mag: 0 },
    mainStats: ['str', 'vit', 'dex'],
    roleTag: '중량 · 광역 폭딜',
    desc: '묵직한 한 방과 넓은 베기 범위로 적 무리를 단숨에 쓸어버리는 대검입니다.',
    skillPool: ['avalanche_cleave', 'cyclone_blade', 'cascade', 'earth_shatter', 'crimson_execution'],
    hidden: false
  },
  dual_blades: {
    id: 'dual_blades',
    name: '이도류',
    shortName: '이도류',
    icon: '⚔️',
    atkIcon: '⚔️',
    dmgType: 'phys',
    isRanged: false,
    range: 1.8,
    atkCd: 0.52,
    dodgeCd: 1.4,
    basePatk: 48,
    baseMatk: 0,
    defBonus: 2,
    critBonus: 0.16,
    scale: { phys: 1.18, mag: 0 },
    mainStats: ['str', 'agi', 'dex'],
    roleTag: '히든 · 초고속 극딜',
    desc: '오직 히든 조건을 달성한 모험가만 개방할 수 있는 전설의 쌍검 무기군입니다.',
    skillPool: ['double_circular', 'end_revolver', 'phantom_rush', 'starburst_stream', 'the_eclipse'],
    hidden: !DUAL_BLADES_OPEN_ENABLED,
    hiddenHint: '🔒 히든 무기 — 추후 전용 해금 조건이 업데이트될 예정입니다.'
  }
};

// === v21.81: 3-TIER UNIFIED GEAR SETS (Method B Independent Stacking — Balanced 2 / 4 / 6 / 8pc) ===
export const TIER_SET_IDS = ['tier1_pioneer', 'tier2_vanguard', 'tier3_immortal'];

export function getTierSetIdForLevel(itemLevel = 1) {
  const lv = Math.max(1, Number(itemLevel) || 1);
  if (lv <= 10) return 'tier1_pioneer';
  if (lv <= 25) return 'tier2_vanguard';
  return 'tier3_immortal';
}

export function getTierSetIdForFloor(floorNum = 1) {
  const fl = Math.max(1, Number(floorNum) || 1);
  if (fl <= 3) return 'tier1_pioneer';
  if (fl <= 6) return 'tier2_vanguard';
  return 'tier3_immortal';
}

export const TIER_SET_DEFS = {
  tier1_pioneer: {
    id: 'tier1_pioneer',
    tier: 1,
    name: '개척자',
    displayName: '1단계 개척자 세트',
    tag: '1~3층 (Lv.1~10) · 1단계 세트',
    statBias: ['str', 'vit', 'agi'],
    bonuses: [
      { req: 2, stats: { str: 5, vit: 5, agi: 5, dex: 5, res: 5 }, desc: '모든 능력치 +5' },
      { req: 4, patkPct: 0.06, hpFlat: 120, defFlat: 15, desc: '공격력 +6%, 최대 HP +120, 방어력 +15' },
      { req: 6, patkPct: 0.10, aspdPct: 0.08, critFlat: 0.08, cdrPct: 0.06, desc: '공격력 +10%, 공속 +8%, 치명타 +8%, 쿨감 +6%' },
      { req: 8, patkPct: 0.06, hpFlat: 100, defFlat: 15, critFlat: 0.04, desc: '공격력 +6%, 최대 HP +100, 방어력 +15, 치명타 +4%' }
    ]
  },
  tier2_vanguard: {
    id: 'tier2_vanguard',
    tier: 2,
    name: '공략조',
    displayName: '2단계 공략조 세트',
    tag: '4~6층 (Lv.11~25) · 2단계 세트',
    statBias: ['str', 'vit', 'dex'],
    bonuses: [
      { req: 2, stats: { str: 10, vit: 10, agi: 10, dex: 10, res: 10 }, hpFlat: 140, desc: '모든 능력치 +10, 최대 HP +140' },
      { req: 4, patkPct: 0.11, hpFlat: 220, defFlat: 30, desc: '공격력 +11%, 최대 HP +220, 방어력 +30' },
      { req: 6, patkPct: 0.18, aspdPct: 0.14, critFlat: 0.14, cdrPct: 0.12, desc: '공격력 +18%, 공속 +14%, 치명타 +14%, 쿨감 +12%' },
      { req: 8, patkPct: 0.10, hpFlat: 200, defFlat: 30, critFlat: 0.06, desc: '공격력 +10%, 최대 HP +200, 방어력 +30, 치명타 +6%' }
    ]
  },
  tier3_immortal: {
    id: 'tier3_immortal',
    tier: 3,
    name: '불멸 정복자',
    displayName: '3단계 불멸 정복자 세트',
    tag: '7~10층 (Lv.26~45) · 3단계 세트',
    statBias: ['str', 'vit', 'dex'],
    bonuses: [
      { req: 2, stats: { str: 16, vit: 16, agi: 16, dex: 16, res: 16 }, hpFlat: 240, desc: '모든 능력치 +16, 최대 HP +240' },
      { req: 4, patkPct: 0.16, hpFlat: 400, defFlat: 60, desc: '공격력 +16%, 최대 HP +400, 방어력 +60' },
      { req: 6, patkPct: 0.28, aspdPct: 0.22, critFlat: 0.24, cdrPct: 0.18, desc: '공격력 +28%, 공속 +22%, 치명타 +24%, 쿨감 +18%' },
      { req: 8, patkPct: 0.14, hpFlat: 360, defFlat: 55, critFlat: 0.08, desc: '공격력 +14%, 최대 HP +360, 방어력 +55, 치명타 +8%' }
    ]
  }
};


let installed = false;

/**
 * Runtime architecture bridge:
 * Patches shared WEAPON_TYPES, SKILLS, and JOB_CLASSES references exported by data.js
 * so ALL existing modules (inventory, forge, shop, quests, presets, party, guild, elements)
 * seamlessly switch to the Classless Weapon-Driven System with zero breaking imports.
 */
export function installWeaponSystem() {
  if (installed) return;
  installed = true;

  // 1) Purge removed weapon skills (staff & axe_mace) and merge active physical sword skills
  const REMOVED_SKILL_IDS = [
    'skull_crusher', 'seismic_slam', 'berserk_whirl', 'titan_breaker',
    'arcane_bolt', 'meteor_burst', 'holy_sanctuary', 'aegis_barrier', 'starlight_rain'
  ];
  REMOVED_SKILL_IDS.forEach((sid) => { delete SKILLS[sid]; });
  Object.entries(NEW_SKILLS).forEach(([sid, def]) => {
    SKILLS[sid] = { ...(SKILLS[sid] || {}), ...def };
  });

  // 2) Purge ALL legacy/removed weapon types so WEAPON_TYPES ONLY contains the 6 active blade weapons!
  Object.keys(WEAPON_TYPES).forEach((wid) => {
    if (!ACTIVE_WEAPON_ORDER.includes(wid)) {
      delete WEAPON_TYPES[wid];
    }
  });
  Object.entries(NEW_WEAPON_TYPES).forEach(([wid, def]) => {
    WEAPON_TYPES[wid] = { ...(WEAPON_TYPES[wid] || {}), ...def };
  });

  // 2.5) v21.46 Pure Physical Sword System: Remove '의지(wil)' from STAT_DEFS & purge magic/wil from GEAR_SETS
  if (Array.isArray(STAT_DEFS)) {
    const HALVED_STAT_EFFECTS = {
      str: '공격력 +0.43% · 최대 HP +1',
      vit: '최대 HP +2.5',
      agi: '이동속도 +0.25% · 공격속도 +0.15%',
      dex: '공격속도 +0.3%',
      res: '스킬 쿨감 +0.5%'
    };
    for (let si = STAT_DEFS.length - 1; si >= 0; si--) {
      const sd = STAT_DEFS[si];
      if (sd?.key === 'wil') {
        STAT_DEFS.splice(si, 1);
      } else if (sd?.key && HALVED_STAT_EFFECTS[sd.key]) {
        sd.effect = HALVED_STAT_EFFECTS[sd.key];
      }
    }
  }
  const REMOVED_MAGIC_SETS = new Set(['f1_tolbana', 'f3_venom', 'f4_seraph', 'f5_frost']);
  if (GEAR_SETS && typeof GEAR_SETS === 'object') {
    Object.entries(TIER_SET_DEFS).forEach(([sid, def]) => {
      GEAR_SETS[sid] = def;
    });
    if (!GEAR_SETS.f6_worldtree) {
      GEAR_SETS.f6_worldtree = {
        id: 'f6_worldtree',
        name: '세계수 수호자',
        tag: '6층 고대 숲 · 생명/강타',
        statBias: ['str', 'vit', 'res'],
        bonuses: [
          { req: 2, stats: { str: 14, vit: 14, agi: 14, dex: 14, res: 14 }, desc: '모든 능력치 +14' },
          { req: 4, patkPct: 0.25, hpFlat: 320, defFlat: 45, desc: '공격력 +25%, 최대 HP +320, 방어력 +45' },
          { req: 6, cdrPct: 0.16, aspdPct: 0.20, critFlat: 0.20, desc: '쿨감 +16%, 공속 +20%, 치명타 +20%' }
        ]
      };
    }
    if (!GEAR_SETS.f7_bonecolossus) {
      GEAR_SETS.f7_bonecolossus = {
        id: 'f7_bonecolossus',
        name: '백골 심연 거신',
        tag: '7층 유골 심연 · 광폭/관통',
        statBias: ['str', 'dex', 'vit'],
        bonuses: [
          { req: 2, stats: { str: 16, vit: 16, agi: 16, dex: 16, res: 16 }, desc: '모든 능력치 +16' },
          { req: 4, patkPct: 0.28, hpFlat: 420, defFlat: 58, desc: '공격력 +28%, 최대 HP +420, 방어력 +58' },
          { req: 6, cdrPct: 0.18, aspdPct: 0.22, critFlat: 0.22, desc: '쿨감 +18%, 공속 +22%, 치명타 +22%' }
        ]
      };
    }
    if (!GEAR_SETS.f8_flowergolem) {
      GEAR_SETS.f8_flowergolem = {
        id: 'f8_flowergolem',
        name: '만개한 꽃거신',
        tag: '8층 만개 온실 · 반사/생명',
        statBias: ['str', 'vit', 'agi'],
        bonuses: [
          { req: 2, stats: { str: 18, vit: 18, agi: 18, dex: 18, res: 18 }, desc: '모든 능력치 +18' },
          { req: 4, patkPct: 0.32, hpFlat: 540, defFlat: 72, desc: '공격력 +32%, 최대 HP +540, 방어력 +72' },
          { req: 6, cdrPct: 0.20, aspdPct: 0.24, critFlat: 0.24, desc: '쿨감 +20%, 공속 +24%, 치명타 +24%' }
        ]
      };
    }
    if (!GEAR_SETS.f9_ghostpirate) {
      GEAR_SETS.f9_ghostpirate = {
        id: 'f9_ghostpirate',
        name: '저주받은 유령 선장',
        tag: '9층 유령 해적선 · 포격/흡인',
        statBias: ['str', 'agi', 'dex'],
        bonuses: [
          { req: 2, stats: { str: 20, vit: 20, agi: 20, dex: 20, res: 20 }, desc: '모든 능력치 +20' },
          { req: 4, patkPct: 0.36, hpFlat: 680, defFlat: 88, desc: '공격력 +36%, 최대 HP +680, 방어력 +88' },
          { req: 6, cdrPct: 0.22, aspdPct: 0.26, critFlat: 0.26, desc: '쿨감 +22%, 공속 +26%, 치명타 +26%' }
        ]
      };
    }
    if (!GEAR_SETS.f10_skeletonlord) {
      GEAR_SETS.f10_skeletonlord = {
        id: 'f10_skeletonlord',
        name: '불멸의 해골 군주',
        tag: '10층 해골 왕좌 · 불멸/처형',
        statBias: ['str', 'vit', 'dex'],
        bonuses: [
          { req: 2, stats: { str: 24, vit: 24, agi: 24, dex: 24, res: 24 }, desc: '모든 능력치 +24' },
          { req: 4, patkPct: 0.42, hpFlat: 860, defFlat: 108, desc: '공격력 +42%, 최대 HP +860, 방어력 +108' },
          { req: 6, cdrPct: 0.24, aspdPct: 0.28, critFlat: 0.30, desc: '쿨감 +24%, 공속 +28%, 치명타 +30%' }
        ]
      };
    }
    Object.values(GEAR_SETS).forEach((gs) => {
      if (!gs) return;
      if (Array.isArray(gs.statBias)) {
        gs.statBias = gs.statBias.map((k) => (k === 'wil' ? 'str' : k));
      }
      if (typeof gs.tag === 'string') {
        gs.tag = gs.tag.replace(/마공/g, '공격력').replace(/마법/g, '전투').replace(/의지/g, '힘');
      }
      if (Array.isArray(gs.bonuses)) {
        gs.bonuses.forEach((b) => {
          if (!b) return;
          if (b.req === undefined && typeof b.count === 'number') b.req = b.count;
          if (b.stats && b.stats.wil) {
            b.stats.str = (b.stats.str || 0) + b.stats.wil;
            delete b.stats.wil;
          }
          if (b.matkPct) {
            if (!b.patkPct) b.patkPct = b.matkPct;
            delete b.matkPct;
          }
          if (typeof b.desc === 'string') {
            b.desc = b.desc
              .replace(/,\s*마공\s*\+\d+%/g, '')
              .replace(/마법공격력/g, '공격력')
              .replace(/물리공격력/g, '공격력')
              .replace(/마공/g, '공격력')
              .replace(/물공/g, '공격력')
              .replace(/의지/g, '힘');
          }
        });
      }
    });
  }

  // 3) Unify JOB_CLASSES into unrestricted classless Adventurer profile (5 physical stats only, no wil!)
  const sharedBaseStats = { str: 10, vit: 10, agi: 10, dex: 10, res: 10 };
  const allAllowed = [...ACTIVE_WEAPON_ORDER];

  const adventurerDef = {
    id: 'adventurer',
    name: '모험가',
    icon: '⚔️',
    dmgType: 'phys',
    dmgLabel: '자유 무기',
    desc: '직업 제한 없이 획득한 무기에 따라 전투 스타일과 소드 스킬이 자유롭게 변하는 아인크라드 모험가입니다.',
    starterWeapon: 'sword_shield',
    starterSet: 'tier1_pioneer',
    allowedWeapons: allAllowed,
    baseStats: sharedBaseStats
  };

  JOB_CLASSES.adventurer = adventurerDef;
  Object.keys(JOB_CLASSES).forEach((jid) => {
    if (jid === 'adventurer') return;
    JOB_CLASSES[jid] = {
      ...JOB_CLASSES[jid],
      name: '모험가',
      icon: '⚔️',
      dmgLabel: '자유 무기',
      starterWeapon: 'sword_shield',
      starterSet: 'tier1_pioneer',
      allowedWeapons: allAllowed,
      baseStats: sharedBaseStats
    };
  });

  // 4) Patch Floor drop level ranges & Boss HP (+45%)
  if (Array.isArray(FLOORS)) {
    FLOORS.forEach((f) => {
      const cfg = FLOOR_DROP_LEVEL_RANGES[f.floor];
      if (cfg) {
        f.minLv = cfg.minLv;
        f.maxLv = cfg.maxLv;
      }
      if (Array.isArray(f.dropSets)) {
        const cleanSets = f.dropSets.filter((sid) => !REMOVED_MAGIC_SETS.has(sid));
        if (cleanSets.length > 0) f.dropSets = cleanSets;
      }
      if (typeof f.maxHp === 'number' && !f._bal213) {
        const hpMult = f.floor === 2 ? 1.82 : 1.62;
        f.maxHp = Math.round(f.maxHp * hpMult);
        f._bal213 = true;
      }
      // v21.9: Floor 1 Boss -> Forest Pig (숲의 폭군 자이언트 보어)
      if (f.floor === 1) {
        f.theme = '에메랄드 초원 (야생 멧돼지)';
        f.name = '숲의 폭군 자이언트 보어';
        f.gimmick = '포효 후 광폭화 돌진! 무력화 스킬로 폭주를 저지하세요.';
      }
      // v21.17~21.18: Floor 2 Boss -> Goblin Assassin (그림자 고블린 암살자 — ATK/HP 상향)
      if (f.floor === 2) {
        f.theme = '붉은 협곡 (고블린 암살단)';
        f.name = '그림자 고블린 암살자';
        f.mechanicType = 'goblin_assassin';
        if (!f._bal2118) {
          f.atk = Math.round((f.atk || 90) * 1.62); // 90 -> 146
          f._bal2118 = true;
        }
        f.gimmick = '고속 돌진 찌르기 · 고속 3연 찌르기! HP 2줄 이하 시 2초 은신 기습 & 공격속도 증가';
      }
      // v21.58~21.60: Floor 3 -> Magma Volcanic Terrain & Goblin Archmage Boss
      if (f.floor === 3) {
        f.theme = '용암 화산지대 (마그마 고블린)';
        f.name = '고블린 대마법사';
        f.mechanicType = 'goblin_mage';
        f.gimmick = '비전 운석 폭격·저주 마력 광선(가드 불가)! 틈틈이 마력 구체와 지팡이 근접 타격을 섞습니다.';
      }
      // v21.60: Floor 4 -> Orc Badlands & Iron Mace Orc Warlord Boss
      if (f.floor === 4) {
        f.theme = '오크 황무지 (오크 전사단)';
        f.name = '철퇴 오크 군주';
        f.mechanicType = 'orc_berserker';
        f.gimmick = '대지 분쇄 강타·균열 충격파(가드 불가)! HP 1줄 감소 시 [오크 아처 대장], 3줄 감소 시 [오크 한손검 대장]을 소환합니다.';
      }
      // v21.63: Floor 5 -> Ashen Mist Graveyard & Ashen Troll Boss
      if (f.floor === 5) {
        f.theme = '잿빛 안개 묘지 (구울 군락)';
        f.name = '잿빛 거인 트롤';
        f.mechanicType = 'ashen_troll';
        f.gimmick = '대지 붕괴 2연타·광폭 대지 포효(2페이즈 낙석 7곳, 가드 불가) & 바위 난투! HP 50%/25% 구울 소환 포효는 황금 영역 안 전원 패링 시 차단!';
      }
    });

    // v21.65: Open Floor 6 (Ancient World Tree Forest & Root Colossus Boss) & push lockedFuture to Floor 7~100!
    if (!FLOORS.some((f) => f && f.floor === 6 && !f.lockedFuture)) {
      const f5 = FLOORS.find((f) => f && f.floor === 5) || {};
      const f6Def = {
        ...f5,
        floor: 6,
        lockedFuture: false,
        dungeonId: '6-1',
        theme: '고대 세계수의 숲 (나무 골렘)',
        name: '고대 뿌리 거신',
        mechanicType: 'root_colossus',
        minLv: 21,
        maxLv: 25,
        maxHp: Math.round((f5.maxHp || 38000) * 1.42),
        atk: Math.round((f5.atk || 295) * 1.24),
        rewardExp: Math.round((f5.rewardExp || 520) * 1.38),
        rewardCol: Math.round((f5.rewardCol || 4200) * 1.35),
        rewardStone: Math.round((f5.rewardStone || 18) * 1.30),
        dropSets: ['f6_worldtree'],
        gimmick: '대지 뿌리 속박·세계수의 뿌리 창(범위 속박·가드 불가) & 가시 씨앗 난사! HP 50%/25% [세계수의 수호막 & 치유]는 황금 영역 안 전원 패링으로 차단 또는 수호막 파괴로 저지!',
        _bal213: true
      };
      const lockedIdx = FLOORS.findIndex((f) => f && f.lockedFuture);
      if (lockedIdx >= 0) {
        FLOORS[lockedIdx].floor = 7;
        FLOORS.splice(lockedIdx, 0, f6Def);
      } else {
        FLOORS.push(f6Def);
      }
    }

    // v21.68: Open Floor 7 (Lava Furnace Rift & Bone-Mud Abyss Boss) & push lockedFuture to Floor 8~100!
    if (!FLOORS.some((f) => f && f.floor === 7 && !f.lockedFuture)) {
      const f6 = FLOORS.find((f) => f && f.floor === 6 && !f.lockedFuture) || FLOORS[FLOORS.length - 1] || {};
      const f7Def = {
        ...f6,
        floor: 7,
        lockedFuture: false,
        dungeonId: '7-1',
        theme: '용암 화로 단층 (마그마 골렘)',
        name: '백골 심연 거신',
        mechanicType: 'bone_colossus',
        minLv: 26,
        maxLv: 30,
        maxHp: Math.round((f6.maxHp || 54000) * 1.40),
        atk: Math.round((f6.atk || 365) * 1.22),
        rewardExp: Math.round((f6.rewardExp || 720) * 1.36),
        rewardCol: Math.round((f6.rewardCol || 5700) * 1.34),
        rewardStone: Math.round((f6.rewardStone || 24) * 1.30),
        dropSets: ['f7_bonecolossus'],
        gimmick: '유골 가시 폭발(진흙 둔화·가드 불가)·심연의 뼈 분쇄선(2페이즈 교차 2갈래) & 백골 파편 투척! HP 50%/25% [백골 갑주 & 심연의 포효]는 황금 영역 안 전원 패링으로 차단!',
        _bal213: true
      };
      const lockedIdx7 = FLOORS.findIndex((f) => f && f.lockedFuture);
      if (lockedIdx7 >= 0) {
        FLOORS[lockedIdx7].floor = 8;
        FLOORS.splice(lockedIdx7, 0, f7Def);
      } else {
        FLOORS.push(f7Def);
      }
    }

    // v21.69: Open Floor 8 (Ancient Bog Marsh & Blooming Flower Tree Golem Boss) & push lockedFuture to Floor 9~100!
    if (!FLOORS.some((f) => f && f.floor === 8 && !f.lockedFuture)) {
      const f7 = FLOORS.find((f) => f && f.floor === 7 && !f.lockedFuture) || FLOORS[FLOORS.length - 1] || {};
      const f8Def = {
        ...f7,
        floor: 8,
        lockedFuture: false,
        dungeonId: '8-1',
        theme: '고대 늪이끼 습지 (늪이끼 골렘)',
        name: '만개의 수호자 꽃 나무골렘',
        mechanicType: 'flower_tree_golem',
        minLv: 31,
        maxLv: 35,
        maxHp: Math.round((f7.maxHp || 75600) * 1.38),
        atk: Math.round((f7.atk || 445) * 1.20),
        rewardExp: Math.round((f7.rewardExp || 980) * 1.35),
        rewardCol: Math.round((f7.rewardCol || 7640) * 1.32),
        rewardStone: Math.round((f7.rewardStone || 31) * 1.28),
        dropSets: ['f8_flowergolem'],
        gimmick: '만개의 심판(원형 꽃 안전지대 5개/2페 3개, 이탈 시 HP 70% 피해)·1줄 가시덩굴 갑주(8초 무효+30% 반사)·2줄 마비 꽃가루 8개(3초 마비)·3줄 생명의 꽃(솔로3/파티5, 12초 내 미파괴 시 개당 20% 회복) + 도넛 씨앗 폭탄 & 역회전 꽃잎 궤도!',
        _bal213: true
      };
      const lockedIdx8 = FLOORS.findIndex((f) => f && f.lockedFuture);
      if (lockedIdx8 >= 0) {
        FLOORS[lockedIdx8].floor = 9;
        FLOORS.splice(lockedIdx8, 0, f8Def);
      } else {
        FLOORS.push(f8Def);
      }
    }

    // v21.71: Open Floor 9 (Sunken Ghost Ship Pier & Cursed Ghost Pirate Captain Boss) & push lockedFuture to Floor 10~100!
    if (!FLOORS.some((f) => f && f.floor === 9 && !f.lockedFuture)) {
      const f8 = FLOORS.find((f) => f && f.floor === 8 && !f.lockedFuture) || FLOORS[FLOORS.length - 1] || {};
      const f9Def = {
        ...f8,
        floor: 9,
        lockedFuture: false,
        dungeonId: '9-1',
        theme: '침몰한 유령선 부두 (심해 문어 교단)',
        name: '저주받은 유령 선장',
        mechanicType: 'undead_pirate_boss',
        minLv: 36,
        maxLv: 40,
        maxHp: Math.round((f8.maxHp || 104328) * 1.38),
        atk: Math.round((f8.atk || 534) * 1.20),
        rewardExp: Math.round((f8.rewardExp || 1323) * 1.35),
        rewardCol: Math.round((f8.rewardCol || 10085) * 1.32),
        rewardStone: Math.round((f8.rewardStone || 40) * 1.28),
        dropSets: ['f9_ghostpirate'],
        gimmick: '현측 일제 포격(횡단 포격 레인 사이 안전 통로 회피)·심연의 소용돌이(3.2초 강제 흡인 후 중앙 폭발)·1줄 저주 화약통 3개(10초 내 파괴 시 보스 근처 4% 폭발+경직, 방치 시 대폭발)·2페이즈 상시 랜덤 [유령선의 닻 심판(3연속 추적 낙하)] & 심해 문어 선원 2마리 소집·3줄 최후 화약통 2개 + 닻 심판!',
        _bal213: true
      };
      const lockedIdx9 = FLOORS.findIndex((f) => f && f.lockedFuture);
      if (lockedIdx9 >= 0) {
        FLOORS[lockedIdx9].floor = 10;
        FLOORS.splice(lockedIdx9, 0, f9Def);
      } else {
        FLOORS.push(f9Def);
      }
    }

    // v21.72: Open Milestone Floor 10 (Ancient Underground Crypt & Immortal Skeleton Lord Boss) & push lockedFuture to Floor 11~100!
    if (!FLOORS.some((f) => f && f.floor === 10 && !f.lockedFuture)) {
      const f9 = FLOORS.find((f) => f && f.floor === 9 && !f.lockedFuture) || FLOORS[FLOORS.length - 1] || {};
      const f10Def = {
        ...f9,
        floor: 10,
        lockedFuture: false,
        dungeonId: '10-1',
        theme: '망자의 고대 지하 납골당 (불멸 해골 군단)',
        name: '불멸의 스켈레톤 군주',
        mechanicType: 'skeleton_king_boss',
        minLv: 41,
        maxLv: 45,
        maxHp: Math.round((f9.maxHp || 143973) * 1.42),
        atk: Math.round((f9.atk || 641) * 1.22),
        rewardExp: Math.round((f9.rewardExp || 1786) * 1.38),
        rewardCol: Math.round((f9.rewardCol || 13312) * 1.35),
        rewardStone: Math.round((f9.rewardStone || 51) * 1.30),
        dropSets: ['f10_skeletonlord'],
        gimmick: '사신의 회전 대검(1초 방향 예고 후 고속 회전·2페이즈 지속 강화+중간 역회전+회전 중 +/× 검기 동시 시전!)·사신의 십자(+)→X자(×) 연속 검기·뼈 감옥 링(안쪽/바깥쪽 교대 처형)·1줄 망령 영혼석 2개(피해 -55%, 파괴 시 결계 해제+경직)·2줄 스켈레톤 군단 7마리 & 상시 랜덤 [망령 단두대 3연속 추적 검기]·3줄 불멸 각성 영혼석 3개 + 스켈레톤 군단 7마리 소집!',
        _bal213: true
      };
      const lockedIdx10 = FLOORS.findIndex((f) => f && f.lockedFuture);
      if (lockedIdx10 >= 0) {
        FLOORS[lockedIdx10].floor = 11;
        FLOORS.splice(lockedIdx10, 0, f10Def);
      } else {
        FLOORS.push(f10Def);
      }
    }

    // v21.81: Unify Floors 1~10 into 3-Tier Gear Sets (1~3F tier1_pioneer, 4~6F tier2_vanguard, 7~10F tier3_immortal)
    if (GEAR_SETS && typeof GEAR_SETS === 'object') {
      Object.entries(TIER_SET_DEFS).forEach(([sid, def]) => {
        GEAR_SETS[sid] = def;
      });
      FLOORS.forEach((flObj) => {
        if (!flObj || flObj.lockedFuture) return;
        flObj.dropSets = [getTierSetIdForFloor(flObj.floor)];
      });
      // Keep legacy setIds aliased with their tier bonuses for backward compatibility in any third-party module
      const legacyTierMap = {
        f1_kobold: 'tier1_pioneer', f2_forest: 'tier1_pioneer', f2_shadow: 'tier1_pioneer', f3_lava: 'tier1_pioneer', f3_magma: 'tier1_pioneer',
        f4_orc: 'tier2_vanguard', f5_troll: 'tier2_vanguard', f5_ashen: 'tier2_vanguard', f6_worldtree: 'tier2_vanguard',
        f7_bonecolossus: 'tier3_immortal', f8_flowergolem: 'tier3_immortal', f9_ghostpirate: 'tier3_immortal', f10_skeletonlord: 'tier3_immortal'
      };
      Object.entries(legacyTierMap).forEach(([oldId, tierId]) => {
        if (GEAR_SETS[oldId] && TIER_SET_DEFS[tierId]) {
          GEAR_SETS[oldId].name = TIER_SET_DEFS[tierId].name;
          GEAR_SETS[oldId].tag = TIER_SET_DEFS[tierId].tag;
          GEAR_SETS[oldId].bonuses = TIER_SET_DEFS[tierId].bonuses;
        }
      });
    }
  }

  // 5) Patch Armor/Accessory base HP (-48%) & DEF (-50%)
  if (SLOT_BASE_STATS && !SLOT_BASE_STATS._bal213) {
    Object.values(SLOT_BASE_STATS).forEach((s) => {
      if (!s || typeof s !== 'object') return;
      if (typeof s.hp === 'number') s.hp = Math.max(10, Math.round(s.hp * 0.52));
      if (typeof s.def === 'number') s.def = Math.max(1, Math.round(s.def * 0.50));
    });
    SLOT_BASE_STATS._bal213 = true;
  }

  // 6) Patch Dungeon Monster HP (+65%) & Mid-Boss HP (+55%) for longer, more tactical fights
  if (DUNGEONS) {
    Object.values(DUNGEONS).forEach((dg) => {
      if (!dg) return;
      if (!dg._bal213) {
        if (typeof dg.mobHp === 'number') dg.mobHp = Math.round(dg.mobHp * 1.65);
        if (typeof dg.midBossHp === 'number') dg.midBossHp = Math.round(dg.midBossHp * 1.55);
        dg._bal213 = true;
      }
      // v21.9: Floor 1 -> Wild Boars (pig_base.glb), Floor 2 -> Dual-Cleaver Goblins (goblin_dual.glb)
      if (dg.floor === 1) {
        dg.name = '에메랄드 초원 (멧돼지 서식지)';
        dg.mobName = '성난 들멧돼지';
        dg.midBossName = '폭주한 거대 멧돼지';
      } else if (dg.floor === 2) {
        dg.name = '붉은 협곡 (고블린 약탈단)';
        dg.mobName = '쌍검 고블린 약탈자';
        dg.midBossName = '고블린 정찰대장';
      } else if (dg.floor === 3) {
        dg.name = '용암 화산지대 (마그마 고블린)';
        dg.mobName = '마그마 고블린';
        dg.midBossName = '마그마 고블린 대장';
      } else if (dg.floor === 4) {
        dg.name = '오크 황무지 (오크 전사 · 아처)';
        dg.mobName = '오크 한손검 전사 · 아처';
        dg.midBossName = '오크 한손검 대장 & 오크 아처 대장';
      } else if (dg.floor === 5) {
        dg.name = '잿빛 안개 묘지 (구울 군락)';
        dg.mobName = '굶주린 구울';
        dg.midBossName = '폭식하는 구울 대장';
      }
    });
    if (!DUNGEONS['6-1']) {
      const dg5 = DUNGEONS['5-1'] || { mobHp: 1650, midBossHp: 4600, mobAtk: 145, midBossAtk: 215, mobExp: 95, mobCol: 320, waves: [4, 5, 'midboss'] };
      DUNGEONS['6-1'] = {
        ...dg5,
        id: '6-1',
        floor: 6,
        name: '고대 세계수의 숲 (나무 골렘 서식지)',
        mobName: '고대 나무 골렘',
        midBossName: '거대 이끼 나무 골렘',
        mobHp: Math.round((dg5.mobHp || 1650) * 1.38),
        midBossHp: Math.round((dg5.midBossHp || 4600) * 1.40),
        mobAtk: Math.round((dg5.mobAtk || 145) * 1.22),
        midBossAtk: Math.round((dg5.midBossAtk || 215) * 1.24),
        mobExp: Math.round((dg5.mobExp || 95) * 1.36),
        mobCol: Math.round((dg5.mobCol || 320) * 1.35),
        waves: [4, 5, 'midboss'],
        _bal213: true
      };
    }
    if (!DUNGEONS['7-1']) {
      const dg6 = DUNGEONS['6-1'] || { mobHp: 2280, midBossHp: 6440, mobAtk: 177, midBossAtk: 267, mobExp: 130, mobCol: 432, waves: [4, 5, 'midboss'] };
      DUNGEONS['7-1'] = {
        ...dg6,
        id: '7-1',
        floor: 7,
        name: '용암 화로 단층 (마그마 골렘 서식지)',
        mobName: '용암 화로 골렘',
        midBossName: '거대 화로 마그마 골렘',
        mobHp: Math.round((dg6.mobHp || 2280) * 1.38),
        midBossHp: Math.round((dg6.midBossHp || 6440) * 1.40),
        mobAtk: Math.round((dg6.mobAtk || 177) * 1.22),
        midBossAtk: Math.round((dg6.midBossAtk || 267) * 1.24),
        mobExp: Math.round((dg6.mobExp || 130) * 1.35),
        mobCol: Math.round((dg6.mobCol || 432) * 1.34),
        waves: [4, 5, 'midboss'],
        _bal213: true
      };
    }
    if (!DUNGEONS['8-1']) {
      const dg7 = DUNGEONS['7-1'] || { mobHp: 3146, midBossHp: 9016, mobAtk: 216, midBossAtk: 331, mobExp: 176, mobCol: 579, waves: [4, 5, 'midboss'] };
      DUNGEONS['8-1'] = {
        ...dg7,
        id: '8-1',
        floor: 8,
        name: '고대 늪이끼 습지 (늪이끼 골렘 서식지)',
        mobName: '늪이끼 골렘',
        midBossName: '고대 늪지 거신 골렘',
        mobHp: Math.round((dg7.mobHp || 3146) * 1.36),
        midBossHp: Math.round((dg7.midBossHp || 9016) * 1.38),
        mobAtk: Math.round((dg7.mobAtk || 216) * 1.20),
        midBossAtk: Math.round((dg7.midBossAtk || 331) * 1.22),
        mobExp: Math.round((dg7.mobExp || 176) * 1.34),
        mobCol: Math.round((dg7.mobCol || 579) * 1.32),
        waves: [4, 5, 'midboss'],
        _bal213: true
      };
    }
    if (!DUNGEONS['9-1']) {
      const dg8 = DUNGEONS['8-1'] || { mobHp: 4279, midBossHp: 12442, mobAtk: 259, midBossAtk: 404, mobExp: 236, mobCol: 764, waves: [4, 5, 'midboss'] };
      DUNGEONS['9-1'] = {
        ...dg8,
        id: '9-1',
        floor: 9,
        name: '침몰한 유령선 부두 (심해 문어 교단)',
        mobName: '심해 문어 선원',
        midBossName: '심해 문어 항해사',
        mobHp: Math.round((dg8.mobHp || 4279) * 1.36),
        midBossHp: Math.round((dg8.midBossHp || 12442) * 1.38),
        mobAtk: Math.round((dg8.mobAtk || 259) * 1.20),
        midBossAtk: Math.round((dg8.midBossAtk || 404) * 1.22),
        mobExp: Math.round((dg8.mobExp || 236) * 1.34),
        mobCol: Math.round((dg8.mobCol || 764) * 1.32),
        waves: [4, 5, 'midboss'],
        _bal213: true
      };
    }
    if (!DUNGEONS['10-1']) {
      const dg9 = DUNGEONS['9-1'] || { mobHp: 5819, midBossHp: 17170, mobAtk: 311, midBossAtk: 493, mobExp: 316, mobCol: 1008, waves: [4, 5, 'midboss'] };
      DUNGEONS['10-1'] = {
        ...dg9,
        id: '10-1',
        floor: 10,
        name: '망자의 고대 지하 납골당 (불멸 해골 군단)',
        mobName: '고대 스켈레톤 전사',
        midBossName: '스켈레톤 근위대장',
        mobHp: Math.round((dg9.mobHp || 5819) * 1.38),
        midBossHp: Math.round((dg9.midBossHp || 17170) * 1.40),
        mobAtk: Math.round((dg9.mobAtk || 311) * 1.22),
        midBossAtk: Math.round((dg9.midBossAtk || 493) * 1.24),
        mobExp: Math.round((dg9.mobExp || 316) * 1.36),
        mobCol: Math.round((dg9.mobCol || 1008) * 1.34),
        waves: [4, 5, 'midboss'],
        _bal213: true
      };
    }
    delete DUNGEONS['2-2'];
  }
}


// === v21.80: 3-TIER APPEARANCE FLOOR DROP LEVELS (1~3F = t0 Lv.1~10, 4~6F = t1 Lv.11~25, 7~10F = t2 Lv.26~45) ===
export const FLOOR_DROP_LEVEL_RANGES = {
  1: { minLv: 1,  maxLv: 3  },
  2: { minLv: 4,  maxLv: 6  },
  3: { minLv: 7,  maxLv: 10 },
  4: { minLv: 11, maxLv: 15 },
  5: { minLv: 16, maxLv: 20 },
  6: { minLv: 21, maxLv: 25 },
  7: { minLv: 26, maxLv: 30 },
  8: { minLv: 31, maxLv: 35 },
  9: { minLv: 36, maxLv: 40 },
  10: { minLv: 41, maxLv: 45 }
};

const WEAPON_DISPLAY_BASE_NAMES = {
  sword_shield: '검방',
  one_hand_sword: '한손검',
  rapier: '레이피어',
  dagger: '단검',
  greatsword: '대검',
  dual_blades: '쌍검'
};

export function isStarterWeaponItem(item) {
  if (!item || item.slot !== 'weapon') return false;
  if (item.isStarter === true) return true;
  if (item.tradeable === false && (item.itemLevel || 1) <= 1) return true;
  return false;
}

/**
 * Returns visual appearance tier (v21.80 — 3-tier system merged for 1~10F Beta):
 *   0 (t0, 1단계 외형) = Lv.1 ~ 10  (1~3층)
 *   1 (t1, 2단계 외형) = Lv.11 ~ 25 (4~6층)
 *   2 (t2, 3단계 외형) = Lv.26 ~ 45+ (7~10층, 4단계 통합)
 */
export function getWeaponIconTier(item) {
  if (!item || item.slot !== 'weapon') return 0;
  const lv = Math.max(1, Number(item.itemLevel) || 1);
  if (lv <= 10) return 0;
  if (lv <= 25) return 1;
  return 2;
}

export const GEAR_ICON_SLOTS = [
  'head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'
];

export function isStarterGearItem(item) {
  if (!item) return false;
  if (item.isStarter === true) return true;
  if (item.tradeable === false && (item.itemLevel || 1) <= 1) return true;
  return false;
}

export function getGearIconTier(item) {
  if (!item) return 0;
  const lv = Math.max(1, Number(item.itemLevel) || 1);
  if (lv <= 10) return 0;
  if (lv <= 25) return 1;
  return 2;
}

function inferWeaponTypeIdForDisplay(item) {
  if (!item || item.slot !== 'weapon') return null;
  const nm = String(item.name || '');
  // Repair legacy 이도류/쌍검 items that were previously migrated to sword_shield
  if (nm.includes('이도류') || nm.includes('쌍검')) return 'dual_blades';
  if (nm.includes('레이피어')) return 'rapier';
  if (nm.includes('단검')) return 'dagger';
  if (nm.includes('대검')) return 'greatsword';
  if (nm.includes('도끼') || nm.includes('둔기')) return 'greatsword';
  if (nm.includes('지팡이')) return 'one_hand_sword';
  return LEGACY_WEAPON_MIGRATION[item.weaponTypeId] || item.weaponTypeId;
}

export function getWeaponIconPath(item) {
  if (!item || item.slot !== 'weapon') return null;
  const wId = inferWeaponTypeIdForDisplay(item);
  if (!ACTIVE_WEAPON_ORDER.includes(wId)) return null;
  const tier = getWeaponIconTier(item);
  return `./assets/weapons/icons/${wId}_t${tier}.png`;
}

export function getItemIconPath(item) {
  if (!item) return null;
  if (item.slot === 'weapon') return getWeaponIconPath(item);
  if (GEAR_ICON_SLOTS.includes(item.slot)) {
    const tier = getGearIconTier(item);
    return `./assets/gear/icons/${item.slot}_t${tier}.png`;
  }
  return null;
}

/**
 * 5-level interval naming aligned with 3-tier visual system (1~10F Beta):
 *   Starter:   수련용  (t0)
 *   Lv.1~5:    철제    (t0, 1단계 · 1~2층)
 *   Lv.6~10:   강철    (t0, 1단계 · 2~3층)
 *   Lv.11~15:  정예    (t1, 2단계 · 4층)
 *   Lv.16~20:  미스릴  (t1, 2단계 · 5층)
 *   Lv.21~25:  흑요석  (t1, 2단계 · 6층)
 *   Lv.26~30:  성광    (t2, 3단계 · 7층)
 *   Lv.31~35:  성역    (t2, 3단계 · 8층)
 *   Lv.36~40:  심연    (t2, 3단계 · 9층)
 *   Lv.41~45+: 불멸    (t2, 3단계 · 10층)
 */
export function getWeaponTierName(weaponTypeId, itemLevel = 1, isStarter = false) {
  const wId = LEGACY_WEAPON_MIGRATION[weaponTypeId] || weaponTypeId || 'sword_shield';
  const base = WEAPON_DISPLAY_BASE_NAMES[wId] || WEAPON_TYPES[wId]?.shortName || '무기';
  if (isStarter) return `수련용 ${base}`;
  const lv = Math.max(1, Number(itemLevel) || 1);
  if (lv <= 5)  return `철제 ${base}`;
  if (lv <= 10) return `강철 ${base}`;
  if (lv <= 15) return `정예 ${base}`;
  if (lv <= 20) return `미스릴 ${base}`;
  if (lv <= 25) return `흑요석 ${base}`;
  if (lv <= 30) return `성광 ${base}`;
  if (lv <= 35) return `성역 ${base}`;
  if (lv <= 40) return `심연 ${base}`;
  return `불멸 ${base}`;
}


// === HIDDEN WEAPON & DROP POOL HELPERS ===
export function isWeaponUnlocked(save, weaponTypeId) {
  const wt = WEAPON_TYPES[weaponTypeId];
  if (!wt) return false;
  if (DUAL_BLADES_OPEN_ENABLED && weaponTypeId === 'dual_blades') return true;
  if (!wt.hidden) return true;
  return Boolean(save && Array.isArray(save.unlockedHiddenWeapons) && save.unlockedHiddenWeapons.includes(weaponTypeId));
}

export function getDroppableWeaponPool(save) {
  const pool = [...REGULAR_WEAPON_IDS];
  HIDDEN_WEAPON_IDS.forEach((hid) => {
    if (isWeaponUnlocked(save, hid)) pool.push(hid);
  });
  return pool;
}

export function getAllVisibleSkillIds(save) {
  return ACTIVE_WEAPON_ORDER
    .filter((wid) => isWeaponUnlocked(save, wid))
    .flatMap((wid) => WEAPON_TYPES[wid]?.skillPool || []);
}

// === SAFE SAVE MIGRATION (PRESERVES ALL EXISTING PROGRESS & GEAR) ===
function migrateWeaponItem(item) {
  if (!item) return;
  // v21.46: Strip removed 'wil' stat from ANY gear/weapon item (converts to str cleanly) & zero matk
  if (item.stats && typeof item.stats === 'object' && item.stats.wil) {
    item.stats.str = (item.stats.str || 0) + item.stats.wil;
    delete item.stats.wil;
  }
  if (item.matk) {
    if (item.slot === 'weapon' && (item.patk || 0) < item.matk) {
      item.patk = item.matk;
    }
    item.matk = 0;
  }
  // v21.81: Unify every gear piece's setId to its 3-tier appearance band (Lv.1~10 / Lv.11~25 / Lv.26~45+)
  item.setId = getTierSetIdForLevel(item.itemLevel || 1);
  if (item.slot !== 'weapon') return;
  const nm = String(item.name || '');
  if ((nm.includes('이도류') || nm.includes('쌍검')) && item.weaponTypeId !== 'dual_blades') {
    item.weaponTypeId = 'dual_blades';
    return;
  }
  const mapped = LEGACY_WEAPON_MIGRATION[item.weaponTypeId];
  if (mapped && WEAPON_TYPES[mapped]) {
    const newWt = WEAPON_TYPES[mapped];
    item.weaponTypeId = mapped;
    item.name = getWeaponTierName(mapped, item.itemLevel || 1, isStarterWeaponItem(item));
    if (newWt && (!item.patk || item.patk < 10)) {
      item.patk = Math.round(newWt.basePatk * (1 + ((item.itemLevel || 1) - 1) * 0.13));
    }
  } else if (!ACTIVE_WEAPON_ORDER.includes(item.weaponTypeId)) {
    item.weaponTypeId = 'sword_shield';
    item.name = getWeaponTierName('sword_shield', item.itemLevel || 1, isStarterWeaponItem(item));
  }
}


export const SKILL_STAT_LABELS = {
  str: '힘',
  vit: '활력',
  agi: '민첩',
  dex: '재주',
  res: '수완'
};

// v21.25: Only each weapon's 1st skill is unlocked by default.
// Skills 2~4 unlock automatically when invested stat points (save.allocStats) meet reqStats,
// and re-lock + unequip immediately if stats are reset or reduced below threshold!
export const SKILL_STAT_REQUIREMENTS = {
  // 1) 한손검&방패 (sword_shield — 5스킬: 실드 배시 다음 하울 → 선라이트 슬랜트)
  shield_bash: null,
  howl: { vit: 6, res: 4 },
  sunlight_slant: { str: 10, vit: 6 },
  guardian_sanctuary: { vit: 16, res: 10 },
  aegis_counter: { vit: 26, str: 18 },
  // 2) 한손검 (one_hand_sword — 5스킬: 레이지 스파이크 다음 버티컬 아크)
  sonic_leap: null,
  vertical_arc: { str: 8, agi: 5 },
  horizontal_square: { str: 14, agi: 8 },
  vorpal_strike: { str: 18, dex: 14 },
  nova_ascension: { str: 22, agi: 30 },
  // 3) 레이피어 (rapier — 5스킬: 스타 스플래시 이전에 루미너스 스팅 배치)
  linear: null,
  quadruple_pain: { agi: 10, dex: 6 },
  flashing_penetrator: { agi: 16, dex: 12 },
  luminous_sting: { agi: 22, dex: 18 },
  star_splash: { agi: 28, dex: 24 },
  // 4) 단검 (dagger — 5스킬)
  shadow_stitch: null,
  venom_fang: { agi: 10, dex: 6 },
  rapid_bite: { agi: 15, dex: 10 },
  crimson_dance: { agi: 22, str: 12 },
  phantom_assassinate: { agi: 28, dex: 22 },
  // 5) 대검 (greatsword — 5스킬)
  avalanche_cleave: null,
  cyclone_blade: { str: 10, vit: 6 },
  cascade: { str: 16, vit: 10 },
  earth_shatter: { str: 22, vit: 14 },
  crimson_execution: { str: 32, vit: 18 },
  // 6) 이도류 (dual_blades — 5스킬)
  double_circular: null,
  end_revolver: { str: 10, agi: 10 },
  phantom_rush: { agi: 16, dex: 14 },
  starburst_stream: { str: 20, agi: 20 },
  the_eclipse: { str: 26, agi: 30 }
};

export function ensureWeaponSystemSave(charObj) {
  if (!charObj) return;
  if (!Array.isArray(charObj.unlockedHiddenWeapons)) charObj.unlockedHiddenWeapons = [];
  if (DUAL_BLADES_OPEN_ENABLED && !charObj.unlockedHiddenWeapons.includes('dual_blades')) {
    charObj.unlockedHiddenWeapons.push('dual_blades');
  }
  if (!charObj.weaponSkillLoadout || typeof charObj.weaponSkillLoadout !== 'object') {
    charObj.weaponSkillLoadout = {};
  }
  if (!charObj.skillLevels || typeof charObj.skillLevels !== 'object') {
    charObj.skillLevels = {};
  }
  if (!Array.isArray(charObj.weaponPresets) || charObj.weaponPresets.length !== 3) {
    charObj.weaponPresets = [null, null, null];
  }
  if (typeof charObj.activeWeaponPresetIdx !== 'number') {
    charObj.activeWeaponPresetIdx = 0;
  }

  // Normalize classless jobId cleanly while preserving existing characters
  charObj.jobId = 'adventurer';

  // Migrate all equipped/bag/storage items (converts removed staff/axe_mace & strips wil/matk cleanly)
  if (charObj.equipped && typeof charObj.equipped === 'object') {
    Object.values(charObj.equipped).forEach(migrateWeaponItem);
  }
  (charObj.bag || []).forEach(migrateWeaponItem);
  (charObj.storage || []).forEach(migrateWeaponItem);
  (charObj.merchantDeals || []).forEach((d) => { if (d && d.item) migrateWeaponItem(d.item); });
  // Refund any previously invested 'wil' (의지) stat points back to free statPoints!
  if (charObj.allocStats && typeof charObj.allocStats === 'object') {
    const oldWil = Number(charObj.allocStats.wil || 0);
    if (oldWil > 0) {
      charObj.statPoints = (charObj.statPoints || 0) + oldWil;
    }
    delete charObj.allocStats.wil;
  }
  delete charObj.weaponSkillLoadout.staff;
  delete charObj.weaponSkillLoadout.axe_mace;
  (charObj.weaponPresets || []).forEach((pr) => {
    if (!pr) return;
    if (pr.weaponTypeId === 'staff' || pr.weaponTypeId === 'grimoire') pr.weaponTypeId = 'one_hand_sword';
    if (pr.weaponTypeId === 'axe_mace' || pr.weaponTypeId === 'battle_axe') pr.weaponTypeId = 'greatsword';
    if (pr.allocStats && pr.allocStats.wil) delete pr.allocStats.wil;
  });

  // v21.25: One-time migration so default 2nd slot starts empty (null) & locked skills are pruned
  const needsInitMigration = !charObj._skillUnlockV2142;
  ACTIVE_WEAPON_ORDER.forEach((wid) => {
    const wt = WEAPON_TYPES[wid];
    if (!wt) return;
    const cur = charObj.weaponSkillLoadout[wid];
    const pool = wt.skillPool || [];
    if (!Array.isArray(cur) || cur.length !== 2) {
      charObj.weaponSkillLoadout[wid] = [pool[0] || null, null];
    } else if (needsInitMigration && cur[0] === pool[0] && cur[1] === pool[1]) {
      const sk2Unlock = checkWeaponSkillUnlock(SKILLS[cur[1]], charObj);
      if (!sk2Unlock.unlocked) {
        charObj.weaponSkillLoadout[wid] = [pool[0] || null, null];
      }
    }
  });
  charObj._skillUnlockV2142 = true;
  pruneLockedWeaponLoadouts(charObj);
}

// === SKILL UNLOCK (STAT-DRIVEN) & SCALING ===
export function getSkillStatRequirements(skill) {
  if (!skill) return null;
  if (skill.reqStats) return skill.reqStats;
  return SKILL_STAT_REQUIREMENTS[skill.id] || null;
}

export function checkWeaponSkillUnlock(skill, save, _totalStats = null) {
  if (!skill) return { unlocked: false, reason: '존재하지 않는 스킬', reqEntries: [] };
  if (skill.hiddenWeapon && !isWeaponUnlocked(save, skill.hiddenWeapon)) {
    return { unlocked: false, reason: '🔒 히든 무기 [이도류] 해금 필요', reqEntries: [] };
  }
  if (!STAT_SKILL_UNLOCK_ENABLED) {
    return { unlocked: true, reason: '', reqEntries: [] };
  }
  const reqStats = getSkillStatRequirements(skill);
  if (!reqStats) {
    return { unlocked: true, reason: '', reqEntries: [] };
  }
  const alloc = save?.allocStats || {};
  const reqEntries = Object.entries(reqStats).map(([statKey, reqVal]) => {
    const curVal = Number(alloc[statKey] || 0);
    return {
      key: statKey,
      label: SKILL_STAT_LABELS[statKey] || statKey,
      req: reqVal,
      cur: curVal,
      met: curVal >= reqVal
    };
  });
  const unmet = reqEntries.filter((e) => !e.met);
  if (unmet.length > 0) {
    const summary = reqEntries.map((e) => `${e.label} ${e.cur}/${e.req}`).join(' · ');
    return {
      unlocked: false,
      reason: `🔒 해금 조건 (특성 투자): ${summary}`,
      reqEntries
    };
  }
  return { unlocked: true, reason: '', reqEntries };
}

export function pruneLockedWeaponLoadouts(save) {
  if (!save) return 0;
  if (!save.weaponSkillLoadout || typeof save.weaponSkillLoadout !== 'object') {
    save.weaponSkillLoadout = {};
  }
  let removedCount = 0;
  ACTIVE_WEAPON_ORDER.forEach((wid) => {
    const wt = WEAPON_TYPES[wid];
    if (!wt) return;
    const pool = wt.skillPool || [];
    const cur = Array.isArray(save.weaponSkillLoadout[wid]) ? [...save.weaponSkillLoadout[wid]] : [pool[0] || null, null];
    let s0 = cur[0] || null;
    let s1 = cur[1] || null;

    if (!s0 || !SKILLS[s0] || !pool.includes(s0) || !checkWeaponSkillUnlock(SKILLS[s0], save).unlocked) {
      if (s0 && s0 !== pool[0]) removedCount++;
      s0 = pool[0] || null;
    }
    if (s1) {
      if (!SKILLS[s1] || !pool.includes(s1) || s1 === s0 || !checkWeaponSkillUnlock(SKILLS[s1], save).unlocked) {
        removedCount++;
        s1 = null;
      }
    }
    save.weaponSkillLoadout[wid] = [s0, s1];
  });
  return removedCount;
}

export function scaleWeaponSkill(skill, level = 1) {
  if (!skill) return null;
  const lv = Math.max(1, Math.min(skill.maxLevel || 5, Number(level) || 1));
  const mult = 1 + (lv - 1) * 0.14;
  return {
    ...skill,
    level: lv,
    scale: {
      phys: Number(((skill.scale?.phys || 0) * mult).toFixed(2)),
      mag: Number(((skill.scale?.mag || 0) * mult).toFixed(2))
    },
    stagger: Math.round((skill.stagger || 20) * (1 + (lv - 1) * 0.08)),
    healParty: skill.healParty ? Number((skill.healParty + (lv - 1) * 0.03).toFixed(2)) : 0,
    shieldParty: skill.shieldParty ? Number((skill.shieldParty + (lv - 1) * 0.03).toFixed(2)) : 0,
    shieldDuration: skill.shieldDuration ? Number(skill.shieldDuration) : 0,
    sanctuaryRadius: skill.sanctuaryRadius ? Number(skill.sanctuaryRadius) : 0,
    tauntDuration: skill.tauntDuration ? Number((skill.tauntDuration + (lv - 1) * 1.0).toFixed(1)) : 0,
    cd: Number(Math.max(1.8, (skill.cd || 5) * (1 - (lv - 1) * 0.04)).toFixed(1))
  };
}

export function getWeaponLoadoutIds(save, weaponTypeId) {
  const wt = WEAPON_TYPES[weaponTypeId] || WEAPON_TYPES.sword_shield;
  const pool = wt.skillPool || [];
  const saved = save?.weaponSkillLoadout?.[wt.id];
  if (Array.isArray(saved) && saved.length === 2) {
    let s0 = saved[0] && SKILLS[saved[0]] && pool.includes(saved[0]) && checkWeaponSkillUnlock(SKILLS[saved[0]], save).unlocked
      ? saved[0]
      : (pool[0] || null);
    let s1 = saved[1] && SKILLS[saved[1]] && pool.includes(saved[1]) && saved[1] !== s0 && checkWeaponSkillUnlock(SKILLS[saved[1]], save).unlocked
      ? saved[1]
      : null;
    return [s0, s1];
  }
  return [pool[0] || null, null];
}

// === FULL WEAPON-SKILL-STAT PRESET SYSTEM (3 SLOTS) ===
const GEAR_SLOT_KEYS = ['weapon', 'head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];

export function resetAllocStatsFree(save) {
  if (!save) return 0;
  const alloc = save.allocStats || {};
  let refunded = 0;
  ['str', 'vit', 'agi', 'dex', 'res'].forEach((k) => {
    refunded += Number(alloc[k] || 0);
    alloc[k] = 0;
  });
  save.allocStats = alloc;
  save.statPoints = (save.statPoints || 0) + refunded;
  pruneLockedWeaponLoadouts(save);
  return refunded;
}

export function saveWeaponPresetSlot(save, slotIdx, customName = '') {
  if (!save || slotIdx < 0 || slotIdx > 2) return null;
  ensureWeaponSystemSave(save);
  const eqWep = save.equipped?.weapon;
  const wTypeId = eqWep?.weaponTypeId || 'sword_shield';
  const wt = WEAPON_TYPES[wTypeId] || WEAPON_TYPES.sword_shield;
  const skillIds = getWeaponLoadoutIds(save, wTypeId);

  const equippedUids = {};
  GEAR_SLOT_KEYS.forEach((slot) => {
    equippedUids[slot] = save.equipped?.[slot]?.uid || null;
  });

  const preset = {
    name: (customName || '').trim() || `${wt.shortName} 세팅 ${slotIdx + 1}`,
    weaponTypeId: wTypeId,
    weaponName: eqWep?.name || wt.name,
    weaponPlus: eqWep?.plus || 0,
    equippedUids,
    equippedPetId: save.equippedPetId || null,
    skillIds: [...skillIds],
    allocStats: { ...(save.allocStats || { str: 0, vit: 0, agi: 0, dex: 0, res: 0 }) },
    savedAt: Date.now()
  };

  save.weaponPresets[slotIdx] = preset;
  save.activeWeaponPresetIdx = slotIdx;
  return preset;
}

function findAndExtractGearByUid(save, uid) {
  if (!uid) return null;
  // Check already equipped
  for (const slot of GEAR_SLOT_KEYS) {
    if (save.equipped?.[slot]?.uid === uid) {
      const it = save.equipped[slot];
      save.equipped[slot] = null;
      return it;
    }
  }
  // Check bag
  const bIdx = (save.bag || []).findIndex((x) => x && x.uid === uid);
  if (bIdx !== -1) return save.bag.splice(bIdx, 1)[0];
  // Check storage
  const sIdx = (save.storage || []).findIndex((x) => x && x.uid === uid);
  if (sIdx !== -1) return save.storage.splice(sIdx, 1)[0];
  return null;
}

export function applyWeaponPresetSlot(save, slotIdx) {
  if (!save || slotIdx < 0 || slotIdx > 2) return { ok: false, msg: '프리셋 슬롯 오류' };
  ensureWeaponSystemSave(save);
  const preset = save.weaponPresets[slotIdx];
  if (!preset) return { ok: false, msg: '저장된 프리셋이 없습니다.' };

  if (preset.weaponTypeId && !isWeaponUnlocked(save, preset.weaponTypeId)) {
    return { ok: false, msg: '🔒 잠긴 히든 무기가 포함된 프리셋입니다.' };
  }

  // 1) Swap gear slots cleanly (put replaced current items back into bag)
  let missingCount = 0;
  GEAR_SLOT_KEYS.forEach((slot) => {
    const wantUid = preset.equippedUids?.[slot];
    if (!wantUid) return;
    if (save.equipped?.[slot]?.uid === wantUid) return;

    const found = findAndExtractGearByUid(save, wantUid);
    if (found) {
      const prev = save.equipped[slot];
      if (prev) save.bag.unshift(prev);
      save.equipped[slot] = found;
    } else {
      missingCount++;
    }
  });

  // 2) Apply Pet if still owned
  if (preset.equippedPetId && save.pets?.[preset.equippedPetId]) {
    save.equippedPetId = preset.equippedPetId;
  }

  // 3) Apply Weapon Skill Loadout
  const activeWepType = save.equipped?.weapon?.weaponTypeId || preset.weaponTypeId || 'sword_shield';
  if (Array.isArray(preset.skillIds) && preset.skillIds.length === 2) {
    save.weaponSkillLoadout[activeWepType] = [...preset.skillIds];
  }

  // 4) Restore Stat Point Allocation safely (within character's total earned stat points!)
  if (preset.allocStats) {
    const totalBudget =
      (save.statPoints || 0) +
      ['str', 'vit', 'agi', 'dex', 'res'].reduce((sum, k) => sum + Number(save.allocStats?.[k] || 0), 0);

    const desiredTotal = ['str', 'vit', 'agi', 'dex', 'res'].reduce(
      (sum, k) => sum + Math.max(0, Number(preset.allocStats[k] || 0)),
      0
    );

    if (desiredTotal <= totalBudget) {
      save.allocStats = { str: 0, vit: 0, agi: 0, dex: 0, res: 0 };
      ['str', 'vit', 'agi', 'dex', 'res'].forEach((k) => {
        save.allocStats[k] = Math.max(0, Number(preset.allocStats[k] || 0));
      });
      save.statPoints = totalBudget - desiredTotal;
    }
  }

  pruneLockedWeaponLoadouts(save);
  save.activeWeaponPresetIdx = slotIdx;
  const wt = WEAPON_TYPES[activeWepType] || WEAPON_TYPES.sword_shield;
  return {
    ok: true,
    msg: missingCount > 0
      ? `⚡ [${preset.name}] 적용 완료! (${wt.shortName} · 분해/이동된 장비 ${missingCount}개 제외)`
      : `⚡ [${preset.name}] 적용 완료! (${wt.icon} ${wt.name})`
  };
}

// === 3D HERO MESH FOR NON-GLB WEAPON TYPES (UNTIL PER-WEAPON .GLB MODELS ARE ADDED) ===
export function createWeaponHeroMesh(weaponTypeId, glowColor = 0x38bdf8, isAlly = false, castShadow = false) {
  const g = new THREE.Group();

  const coatColor =
    weaponTypeId === 'dual_blades' ? 0x0f172a
    : weaponTypeId === 'rapier' ? 0xf8fafc
    : weaponTypeId === 'dagger' ? 0x132a2e
    : weaponTypeId === 'staff' ? 0x312e81
    : weaponTypeId === 'greatsword' ? 0x334155
    : weaponTypeId === 'axe_mace' ? 0x451a03
    : 0x1e293b;
  const trimColor = isAlly ? 0x22c55e : glowColor;

  const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.2), legMat);
    leg.position.set(lx, 0.28, 0);
    g.add(leg);
  });

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.78, 0.38),
    new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.65 })
  );
  torso.position.y = 0.92;
  g.add(torso);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.12, 0.42),
    new THREE.MeshStandardMaterial({ color: trimColor, emissive: trimColor, emissiveIntensity: 0.35 })
  );
  belt.position.y = 0.68;
  g.add(belt);

  // Flowing SAO coat tails
  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.78, 0.08),
    new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.72 })
  );
  cape.position.set(0, 0.78, -0.23);
  cape.rotation.x = 0.14;
  g.add(cape);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.55 })
  );
  head.position.y = 1.54;
  g.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.288, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({ color: weaponTypeId === 'rapier' ? 0xd97706 : (weaponTypeId === 'staff' ? 0xe2e8f0 : 0x111827), roughness: 0.8 })
  );
  hair.position.y = 1.58;
  g.add(hair);

  // Right-hand weapon pivot (v21.7: slightly slimmer 3D weapon proportion)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(-0.42, 1.05, 0.12);
  weaponPivot.scale.setScalar(0.78);
  g.add(weaponPivot);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: glowColor,
    emissiveIntensity: 0.32,
    metalness: 0.72,
    roughness: 0.25
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 });

  if (weaponTypeId === 'one_hand_sword') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 6), handleMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.09), handleMat);
    guard.position.y = 0.16;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.25, 0.04), bladeMat);
    blade.position.y = 0.80;
    weaponPivot.add(grip, guard, blade);
    weaponPivot.rotation.x = 0.65;
  } else if (weaponTypeId === 'rapier') {
    // Sleek KoB Rapier with swept basket guard & slender gleaming thrusting blade
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.28, 6), handleMat);
    const guardCup = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.2 })
    );
    guardCup.rotation.x = Math.PI;
    guardCup.position.y = 0.20;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.04), handleMat);
    cross.position.y = 0.16;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.042, 1.52, 6), bladeMat);
    blade.position.y = 0.94;
    weaponPivot.add(grip, guardCup, cross, blade);
    weaponPivot.rotation.x = 0.88;
  } else if (weaponTypeId === 'dagger') {
    // Crisp high-speed assassin dagger (compact deadly curved blade)
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 6), handleMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.045, 0.07), handleMat);
    guard.position.y = 0.13;
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.72, 4),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: glowColor, emissiveIntensity: 0.42, metalness: 0.85, roughness: 0.2 })
    );
    blade.scale.set(1.0, 1.0, 0.45);
    blade.position.y = 0.50;
    weaponPivot.add(grip, guard, blade);
    weaponPivot.rotation.x = 0.95;
  } else if (weaponTypeId === 'greatsword') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.44, 6), handleMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.14), handleMat);
    guard.position.y = 0.22;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.85, 0.06), bladeMat);
    blade.position.y = 1.16;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4), bladeMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 2.25;
    weaponPivot.add(grip, guard, blade, tip);
    weaponPivot.rotation.x = 0.55;
  } else if (weaponTypeId === 'dual_blades') {
    // Right blade (Elucidator dark-steel vibe — sleek shortened proportion)
    const rBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 1.04, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 })
    );
    rBlade.position.y = 0.60;
    weaponPivot.add(rBlade);
    weaponPivot.rotation.x = 0.7;

    // Left blade (Dark Repulser cyan crystal vibe — sleek shortened proportion)
    const leftPivot = new THREE.Group();
    leftPivot.position.set(0.42, 1.05, 0.12);
    leftPivot.scale.setScalar(0.78);
    const lBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 1.04, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.2 })
    );
    lBlade.position.y = 0.60;
    leftPivot.add(lBlade);
    leftPivot.rotation.x = 0.55;
    g.add(leftPivot);
  }

  g.traverse((ch) => {
    if (ch.isMesh) {
      ch.userData._canCastShadow = true;
      ch.castShadow = castShadow;
      ch.receiveShadow = false;
    }
  });

  g.userData = { weaponPivot };
  return g;
}
