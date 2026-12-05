import * as THREE from 'three';
import { JOB_CLASSES, WEAPON_TYPES, SKILLS, FLOORS, DUNGEONS, SLOT_BASE_STATS } from './data.js';

export const ACTIVE_WEAPON_ORDER = [
  'sword_shield',
  'one_hand_sword',
  'rapier',
  'dagger',
  'greatsword',
  'axe_mace',
  'staff',
  'dual_blades'
];

export const REGULAR_WEAPON_IDS = [
  'sword_shield',
  'one_hand_sword',
  'rapier',
  'dagger',
  'greatsword',
  'axe_mace',
  'staff'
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
  two_hand_axe: 'axe_mace',
  battle_axe: 'axe_mace',
  grimoire: 'staff'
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

  // === 4. 둔기(도끼) (axe_mace) ===
  skull_crusher: {
    id: 'skull_crusher',
    name: '스컬 크러셔',
    icon: '🪓',
    weaponTypeId: 'axe_mace',
    dmgType: 'phys',
    cd: 5.0,
    mpCost: 20,
    range: 2.2,
    stagger: 62,
    scale: { phys: 2.35, mag: 0 },
    maxLevel: 5,
    reqLevel: 1,
    desc: '적의 방어를 분쇄하며 막대한 무력화(STAGGER) 수치를 누적시킵니다.'
  },
  seismic_slam: {
    id: 'seismic_slam',
    name: '지진 강타',
    icon: '🌋',
    weaponTypeId: 'axe_mace',
    dmgType: 'phys',
    cd: 8.0,
    mpCost: 26,
    range: 2.85,
    stagger: 54,
    scale: { phys: 2.45, mag: 0 },
    shieldParty: 0.16,
    shieldDuration: 6.0,
    maxLevel: 5,
    reqLevel: 1,
    desc: '높이 도약해 지면을 강타하며 3중 용암 지진파와 6초 파티 보호막(16%)을 일으키는 광역 분쇄기입니다.'
  },
  berserk_whirl: {
    id: 'berserk_whirl',
    name: '광전사 회전',
    icon: '🌪️',
    weaponTypeId: 'axe_mace',
    dmgType: 'phys',
    cd: 7.2,
    mpCost: 30,
    range: 2.45,
    stagger: 46,
    scale: { phys: 3.15, mag: 0 },
    maxLevel: 5,
    reqLevel: 3,
    desc: '무거운 전투 도끼를 고속으로 휘두르며 주변 적을 연속 분쇄합니다.'
  },
  titan_breaker: {
    id: 'titan_breaker',
    name: '타이탄 브레이커',
    icon: '⚡',
    weaponTypeId: 'axe_mace',
    dmgType: 'phys',
    cd: 9.2,
    mpCost: 36,
    range: 2.95,
    stagger: 82,
    scale: { phys: 3.85, mag: 0 },
    maxLevel: 5,
    reqLevel: 5,
    desc: '뇌전을 휘감고 높이 도약해 거대한 황금 낙뢰 기둥과 8방향 천둥 균열로 보스의 무력화를 단숨에 깨뜨리는 최상급 파쇄 오의입니다.'
  },

  // === 5. 지팡이 (staff) ===
  arcane_bolt: {
    id: 'arcane_bolt',
    name: '아케인 볼트',
    icon: '🔮',
    weaponTypeId: 'staff',
    dmgType: 'mag',
    cd: 4.2,
    mpCost: 18,
    range: 5.4,
    stagger: 22,
    scale: { phys: 0, mag: 2.25 },
    projColor: 0xc084fc,
    maxLevel: 5,
    reqLevel: 1,
    desc: '응축된 마력탄을 장거리에서 발사해 안정적으로 마법 피해를 입힙니다.'
  },
  meteor_burst: {
    id: 'meteor_burst',
    name: '메테오 버스트',
    icon: '☄️',
    weaponTypeId: 'staff',
    dmgType: 'mag',
    cd: 7.8,
    mpCost: 32,
    range: 5.8,
    stagger: 36,
    scale: { phys: 0, mag: 3.35 },
    projColor: 0xf97316,
    maxLevel: 5,
    reqLevel: 1,
    desc: '적 무리 한가운데 원소 운석을 떨어뜨려 폭발적인 광역 마법 피해를 줍니다.'
  },
  holy_sanctuary: {
    id: 'holy_sanctuary',
    name: '성스러운 치유',
    icon: '💚',
    weaponTypeId: 'staff',
    dmgType: 'mag',
    cd: 8.5,
    mpCost: 30,
    range: 5.2,
    stagger: 16,
    scale: { phys: 0, mag: 1.55 },
    healParty: 0.28,
    projColor: 0x4ade80,
    maxLevel: 5,
    reqLevel: 3,
    desc: '파티 전체 HP를 28% 즉시 회복시키며 적에게 성광 마력을 날립니다.'
  },
  aegis_barrier: {
    id: 'aegis_barrier',
    name: '아케인 보호막',
    icon: '✨',
    weaponTypeId: 'staff',
    dmgType: 'mag',
    cd: 12.0,
    mpCost: 34,
    range: 5.6,
    stagger: 26,
    scale: { phys: 0, mag: 2.45 },
    shieldParty: 0.30,
    shieldDuration: 8.0,
    projColor: 0x38bdf8,
    maxLevel: 5,
    reqLevel: 4,
    desc: '파티 전원에게 8초간 유지되는 30% 마력 보호막을 전개하고 전방에 고출력 마력파를 쏩니다.'
  },
  starlight_rain: {
    id: 'starlight_rain',
    name: '스타라이트 레인',
    icon: '🌠',
    weaponTypeId: 'staff',
    dmgType: 'mag',
    cd: 9.8,
    mpCost: 38,
    range: 6.4,
    stagger: 44,
    scale: { phys: 0, mag: 4.10 },
    projColor: 0x38bdf8,
    maxLevel: 5,
    reqLevel: 5,
    desc: '공중으로 부유해 천공 마법진을 열어 6발의 성광 유성과 거대한 중앙 빛기둥을 쏟아붓는 지팡이 최상급 마법 오의입니다.'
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
    range: 2.1,
    stagger: 30,
    scale: { phys: 2.55, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 1,
    hiddenWeapon: 'dual_blades',
    desc: '[히든] 쌍검을 교차 회전시키며 적에게 순간 돌진하는 2연속 회전 베기입니다.'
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
    cd: 6.0,
    mpCost: 26,
    range: 2.4,
    stagger: 34,
    scale: { phys: 3.25, mag: 0 },
    blinkToBoss: true,
    maxLevel: 5,
    reqLevel: 3,
    hiddenWeapon: 'dual_blades',
    desc: '[히든] 잔상을 남기며 후방으로 파고들어 치명 연타를 꽂아 넣습니다.'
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
    baseMatk: 10,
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
    baseMatk: 11,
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
    baseMatk: 13,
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
    baseMatk: 11,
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
    baseMatk: 8,
    defBonus: 4,
    critBonus: 0.08,
    scale: { phys: 1.52, mag: 0 },
    mainStats: ['str', 'vit', 'dex'],
    roleTag: '중량 · 광역 폭딜',
    desc: '묵직한 한 방과 넓은 베기 범위로 적 무리를 단숨에 쓸어버리는 대검입니다.',
    skillPool: ['avalanche_cleave', 'cyclone_blade', 'cascade', 'earth_shatter', 'crimson_execution'],
    hidden: false
  },
  axe_mace: {
    id: 'axe_mace',
    name: '둔기(도끼)',
    shortName: '둔기/도끼',
    icon: '🪓',
    atkIcon: '🪓',
    dmgType: 'phys',
    isRanged: false,
    range: 1.95,
    atkCd: 1.18,
    dodgeCd: 2.0,
    basePatk: 56,
    baseMatk: 8,
    defBonus: 6,
    critBonus: 0.06,
    scale: { phys: 1.40, mag: 0 },
    mainStats: ['str', 'vit', 'res'],
    roleTag: '파쇄 · 무력화 특화',
    desc: '압도적인 파괴력과 최상급 무력화로 보스 패턴을 차단하는 전투 도끼·둔기입니다.',
    skillPool: ['skull_crusher', 'seismic_slam', 'berserk_whirl', 'titan_breaker'],
    hidden: false
  },
  staff: {
    id: 'staff',
    name: '지팡이',
    shortName: '지팡이',
    icon: '🔮',
    atkIcon: '✨',
    dmgType: 'mag',
    isRanged: true,
    projColor: 0xc084fc,
    range: 5.2,
    atkCd: 1.02,
    dodgeCd: 1.9,
    basePatk: 10,
    baseMatk: 51,
    defBonus: 1,
    critBonus: 0.08,
    scale: { phys: 0, mag: 1.24 },
    mainStats: ['wil', 'res', 'dex'],
    roleTag: '원거리 · 마법/지원',
    desc: '장거리 마력 투사체와 광역 폭격, 파티 회복·보호막을 다루는 마도 지팡이입니다.',
    skillPool: ['arcane_bolt', 'meteor_burst', 'holy_sanctuary', 'aegis_barrier', 'starlight_rain'],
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
    baseMatk: 14,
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

  // 1) Merge all 24 weapon skills into shared SKILLS object
  Object.entries(NEW_SKILLS).forEach(([sid, def]) => {
    SKILLS[sid] = { ...(SKILLS[sid] || {}), ...def };
  });

  // 2) Merge all 6 weapon types into shared WEAPON_TYPES object
  Object.entries(NEW_WEAPON_TYPES).forEach(([wid, def]) => {
    WEAPON_TYPES[wid] = { ...(WEAPON_TYPES[wid] || {}), ...def };
  });

  // 3) Unify JOB_CLASSES into unrestricted classless Adventurer profile
  const sharedBaseStats = { str: 10, vit: 10, agi: 10, dex: 10, res: 10, wil: 10 };
  const allAllowed = [...ACTIVE_WEAPON_ORDER];

  const adventurerDef = {
    id: 'adventurer',
    name: '모험가',
    icon: '⚔️',
    dmgType: 'phys',
    dmgLabel: '자유 무기',
    desc: '직업 제한 없이 획득한 무기에 따라 전투 스타일과 소드 스킬이 자유롭게 변하는 아인크라드 모험가입니다.',
    starterWeapon: 'sword_shield',
    starterSet: 'f1_kobold',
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
      starterSet: JOB_CLASSES[jid]?.starterSet || 'f1_kobold',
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
    });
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
      }
    });
  }
}

// === v21.0: FLOOR DROP LEVELS (1F 1~3, 2F 2~6, 3F 5~10, 4F 9~15, 5F 14~20) & WEAPON TIER SYSTEM ===
export const FLOOR_DROP_LEVEL_RANGES = {
  1: { minLv: 1, maxLv: 3 },
  2: { minLv: 2, maxLv: 6 },
  3: { minLv: 5, maxLv: 10 },
  4: { minLv: 9, maxLv: 15 },
  5: { minLv: 14, maxLv: 20 }
};

const WEAPON_DISPLAY_BASE_NAMES = {
  sword_shield: '검방',
  one_hand_sword: '한손검',
  rapier: '레이피어',
  dagger: '단검',
  greatsword: '대검',
  axe_mace: '전투도끼',
  staff: '지팡이',
  dual_blades: '쌍검'
};

export function isStarterWeaponItem(item) {
  if (!item || item.slot !== 'weapon') return false;
  if (item.isStarter === true) return true;
  if (item.tradeable === false && (item.itemLevel || 1) <= 1) return true;
  return false;
}

/**
 * Returns visual appearance tier (v21.2):
 *   0 (t0, 1st image) = Lv.1 ~ 10
 *   1 (t1, 2nd image) = Lv.11 ~ 20
 *   2 (t2, 3rd image) = Lv.21 ~ 30+
 */
export function getWeaponIconTier(item) {
  if (!item || item.slot !== 'weapon') return 0;
  const lv = Math.max(1, Number(item.itemLevel) || 1);
  if (lv <= 10) return 0;
  if (lv <= 20) return 1;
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
  if (lv <= 20) return 1;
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
  if (nm.includes('도끼') || nm.includes('둔기')) return 'axe_mace';
  if (nm.includes('지팡이')) return 'staff';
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
 * 5-level interval naming aligned with 10-level visual tiers:
 *   Starter:   수련용  (t0)
 *   Lv.1~5:    철제    (t0, 1st image)
 *   Lv.6~10:   강철    (t0, 1st image)
 *   Lv.11~15:  정예    (t1, 2nd image)
 *   Lv.16~20:  미스릴  (t1, 2nd image)
 *   Lv.21~25:  흑요석  (t2, 3rd image)
 *   Lv.26~30+: 성광    (t2, 3rd image)
 */
export function getWeaponTierName(weaponTypeId, itemLevel = 1, isStarter = false) {
  const wId = LEGACY_WEAPON_MIGRATION[weaponTypeId] || weaponTypeId || 'sword_shield';
  const base = WEAPON_DISPLAY_BASE_NAMES[wId] || WEAPON_TYPES[wId]?.shortName || '무기';
  if (isStarter) return `수련용 ${base}`;
  const lv = Math.max(1, Number(itemLevel) || 1);
  if (lv <= 5) return `철제 ${base}`;
  if (lv <= 10) return `강철 ${base}`;
  if (lv <= 15) return `정예 ${base}`;
  if (lv <= 20) return `미스릴 ${base}`;
  if (lv <= 25) return `흑요석 ${base}`;
  return `성광 ${base}`;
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
  if (!item || item.slot !== 'weapon') return;
  const nm = String(item.name || '');
  if ((nm.includes('이도류') || nm.includes('쌍검')) && item.weaponTypeId !== 'dual_blades') {
    item.weaponTypeId = 'dual_blades';
    return;
  }
  const mapped = LEGACY_WEAPON_MIGRATION[item.weaponTypeId];
  if (mapped && WEAPON_TYPES[mapped]) {
    const newWt = WEAPON_TYPES[mapped];
    const oldShort = WEAPON_TYPES[item.weaponTypeId]?.shortName;
    item.weaponTypeId = mapped;
    if (oldShort && item.name && item.name.includes(oldShort)) {
      item.name = item.name.replace(oldShort, newWt.shortName);
    }
  } else if (!ACTIVE_WEAPON_ORDER.includes(item.weaponTypeId)) {
    item.weaponTypeId = 'sword_shield';
  }
}


export const SKILL_STAT_LABELS = {
  str: '힘',
  vit: '활력',
  agi: '민첩',
  dex: '재주',
  res: '수완',
  wil: '의지'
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
  // 6) 둔기/도끼 (axe_mace)
  skull_crusher: null,
  seismic_slam: { str: 10, vit: 6 },
  berserk_whirl: { str: 20, vit: 12 },
  titan_breaker: { str: 30, vit: 20 },
  // 7) 지팡이 (staff — 5스킬)
  arcane_bolt: null,
  meteor_burst: { wil: 10, res: 6 },
  holy_sanctuary: { wil: 16, res: 12 },
  aegis_barrier: { wil: 22, res: 16 },
  starlight_rain: { wil: 28, res: 22 },
  // 8) 이도류 (dual_blades — 5스킬)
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

  // Migrate any legacy weapon items without losing rarity, +plus, stats, or element
  if (charObj.equipped?.weapon) migrateWeaponItem(charObj.equipped.weapon);
  (charObj.bag || []).forEach(migrateWeaponItem);
  (charObj.storage || []).forEach(migrateWeaponItem);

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
  ['str', 'vit', 'agi', 'dex', 'res', 'wil'].forEach((k) => {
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
    allocStats: { ...(save.allocStats || { str: 0, vit: 0, agi: 0, dex: 0, res: 0, wil: 0 }) },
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
      ['str', 'vit', 'agi', 'dex', 'res', 'wil'].reduce((sum, k) => sum + Number(save.allocStats?.[k] || 0), 0);

    const desiredTotal = ['str', 'vit', 'agi', 'dex', 'res', 'wil'].reduce(
      (sum, k) => sum + Math.max(0, Number(preset.allocStats[k] || 0)),
      0
    );

    if (desiredTotal <= totalBudget) {
      save.allocStats = { str: 0, vit: 0, agi: 0, dex: 0, res: 0, wil: 0 };
      ['str', 'vit', 'agi', 'dex', 'res', 'wil'].forEach((k) => {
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
  } else if (weaponTypeId === 'axe_mace') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 8), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
    shaft.position.y = 0.68;
    const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.12), bladeMat);
    axeHead.position.y = 1.38;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 6), bladeMat);
    spike.position.y = 1.72;
    weaponPivot.add(shaft, axeHead, spike);
    weaponPivot.rotation.x = 0.58;
  } else if (weaponTypeId === 'staff') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.85, 8), new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.5 }));
    rod.position.y = 0.72;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: glowColor || 0xc084fc })
    );
    orb.position.y = 1.82;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.03, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xe9d5ff })
    );
    ring.position.y = 1.82;
    weaponPivot.add(rod, orb, ring);
    weaponPivot.rotation.x = 0.25;
  } else if (weaponTypeId === 'dual_blades') {
    // Right blade (Elucidator dark-steel vibe)
    const rBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 1.28, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 })
    );
    rBlade.position.y = 0.72;
    weaponPivot.add(rBlade);
    weaponPivot.rotation.x = 0.7;

    // Left blade (Dark Repulser cyan crystal vibe)
    const leftPivot = new THREE.Group();
    leftPivot.position.set(0.42, 1.05, 0.12);
    leftPivot.scale.setScalar(0.78);
    const lBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 1.28, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.2 })
    );
    lBlade.position.y = 0.72;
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
