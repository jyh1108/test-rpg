export const CLASSES = {
  swordsman: {
    id: 'swordsman',
    badge: 'SWORD',
    name: '한손검 검사',
    role: '밸런스 딜러',
    color: 0x38bdf8,
    hpMult: 1.0,
    atkMult: 1.0,
    speed: 6.2,
    range: 2.8,
    dodgeCd: 2.2,
    desc: '공수 균형이 완벽한 전위 검사. 강타(무력화)와 돌진 베기로 안정적인 딜링을 펼칩니다.',
    sk1: { name: '소닉 강타', icon: '⚡', cd: 4.5, mult: 2.1, stagger: 38, range: 3.4 },
    sk2: { name: '호리존탈 스퀘어', icon: '🌀', cd: 6.5, mult: 2.6, stagger: 20, range: 4.0 }
  },
  dualblade: {
    id: 'dualblade',
    badge: 'DUAL',
    name: '이도류 검객',
    role: '초고속 폭딜',
    color: 0xa855f7,
    hpMult: 0.9,
    atkMult: 1.22,
    speed: 7.2,
    range: 2.6,
    dodgeCd: 1.6,
    desc: '쌍검을 휘두르는 최상위 연격 딜러. 회피 쿨타임이 짧고 스타버스트 연타로 폭딜을 넣습니다.',
    sk1: { name: '더블 클리브', icon: '⚔️', cd: 3.8, mult: 2.2, stagger: 28, range: 3.2 },
    sk2: { name: '스타버스트 연격', icon: '☄️', cd: 6.0, mult: 3.2, stagger: 25, range: 3.8 }
  },
  paladin: {
    id: 'paladin',
    badge: 'TANK',
    name: '성기사 (방패)',
    role: '탱커 / 보호',
    color: 0xf59e0b,
    hpMult: 1.45,
    atkMult: 0.85,
    speed: 5.5,
    range: 2.7,
    dodgeCd: 2.5,
    desc: '거대 방패로 보스의 어그로를 끌고 무력화 게이지를 빠르게 깎으며 파티원을 치유합니다.',
    sk1: { name: '실드 배시', icon: '🛡️', cd: 4.0, mult: 1.8, stagger: 55, range: 3.2 },
    sk2: { name: '성역의 빛 (힐)', icon: '✨', cd: 7.5, mult: 1.4, stagger: 10, range: 5.5, healParty: 0.25 }
  },
  mage: {
    id: 'mage',
    badge: 'MAGE',
    name: '원소 마도사',
    role: '원거리 / 지원',
    color: 0x10b981,
    hpMult: 0.85,
    atkMult: 1.15,
    speed: 5.8,
    range: 6.8,
    dodgeCd: 2.3,
    desc: '안전한 거리에서 마법탄과 메테오를 날려 토템을 파괴하고 아군의 체력을 회복시킵니다.',
    sk1: { name: '메테오 버스트', icon: '🔥', cd: 4.8, mult: 2.5, stagger: 35, range: 7.5 },
    sk2: { name: '아케인 힐 노바', icon: '💚', cd: 7.0, mult: 1.9, stagger: 15, range: 6.5, healParty: 0.3 }
  }
};

export const WEAPON_TIERS = [
  { tier: 1, name: '초심자의 브로드소드', baseAtk: 45, crit: 0.10, costCol: 0, costCore: 0, glow: 0x38bdf8 },
  { tier: 2, name: '코볼트 로드 타르와르', baseAtk: 78, crit: 0.14, costCol: 300, costCore: 1, glow: 0xef4444 },
  { tier: 3, name: '아이언 골렘 그레이트블레이드', baseAtk: 120, crit: 0.18, costCol: 650, costCore: 2, glow: 0xf59e0b },
  { tier: 4, name: '베놈 히드라 팽', baseAtk: 175, crit: 0.22, costCol: 1100, costCore: 4, glow: 0x10b981 },
  { tier: 5, name: '일루시데이터 & 다크 리펄서', baseAtk: 250, crit: 0.28, costCol: 1800, costCore: 6, glow: 0x60a5fa }
];

export const ARMOR_TIERS = [
  { tier: 1, name: '레더 코트', baseHp: 1000, def: 10, costCol: 0, costCore: 0 },
  { tier: 2, name: '미드나잇 코트', baseHp: 1450, def: 18, costCol: 280, costCore: 1 },
  { tier: 3, name: '중장갑 플레이트 아머', baseHp: 2050, def: 28, costCol: 600, costCore: 2 },
  { tier: 4, name: '이프리트 화염 망토', baseHp: 2800, def: 40, costCol: 1050, costCore: 4 },
  { tier: 5, name: '흑검사의 코트 (완성형)', baseHp: 3800, def: 55, costCol: 1700, costCore: 6 }
];

export const FLOORS = [
  {
    floor: 1,
    name: '일팡 더 코볼트 로드',
    theme: '초원 유적',
    portrait: './assets/boss1.svg',
    floorColor: 0x1e293b,
    gridColor: 0x38bdf8,
    maxHp: 1800,
    atk: 65,
    gimmick: '전방 부채꼴 강공격 & 돌진 장판 회피 후 후방 타격',
    mechanicType: 'cone_dash',
    rewardCol: 260,
    rewardStone: 3,
    rewardCore: 1
  },
  {
    floor: 2,
    name: '아스테리우스 아이언 골렘',
    theme: '고블린 용암 광산',
    portrait: './assets/boss2.svg',
    floorColor: 0x292524,
    gridColor: 0xf59e0b,
    maxHp: 2900,
    atk: 95,
    gimmick: '광폭화(노란 오라) 시전 시 강타/배시 스킬로 무력화 게이지 파괴!',
    mechanicType: 'stagger_check',
    rewardCol: 420,
    rewardStone: 4,
    rewardCore: 2
  },
  {
    floor: 3,
    name: '베놈 히드라 여왕',
    theme: '독안개 늪지대',
    portrait: './assets/boss3.svg',
    floorColor: 0x052e16,
    gridColor: 0xa855f7,
    maxHp: 4200,
    atk: 125,
    gimmick: '외곽 3D 맹독 토템 2개를 파괴해야 보스의 독 방어막(피해 75% 감소)이 해제됩니다!',
    mechanicType: 'totems',
    rewardCol: 650,
    rewardStone: 5,
    rewardCore: 2
  },
  {
    floor: 4,
    name: '이프리트 크림슨 세라프',
    theme: '화염 성채',
    portrait: './assets/boss4.svg',
    floorColor: 0x450a0a,
    gridColor: 0xf97316,
    maxHp: 5800,
    atk: 165,
    gimmick: '주황색 쉐어(집결) 장판이 뜨면 파티원이 원 안에 함께 뭉쳐 피해를 분산하세요!',
    mechanicType: 'share_stack',
    rewardCol: 950,
    rewardStone: 6,
    rewardCore: 3
  },
  {
    floor: 5,
    name: '글라키에스 프로스트 엠퍼러',
    theme: '얼음 왕좌 (1~5층 최종)',
    portrait: './assets/boss5.svg',
    floorColor: 0x0c4a6e,
    gridColor: 0x7dd3fc,
    maxHp: 8200,
    atk: 210,
    gimmick: 'HP 50% 이하 2페이즈 각성! 쉐어 장판 + 광역 빙결 난사 + 쓰러진 아군 2초 구조 부활!',
    mechanicType: 'emperor_phase2',
    rewardCol: 1500,
    rewardStone: 10,
    rewardCore: 5
  },
  {
    floor: 6,
    name: '아인크라드 6층~100층 상층부',
    theme: '업데이트 예정 구역',
    portrait: './assets/boss5.svg',
    floorColor: 0x1e1b4b,
    gridColor: 0x818cf8,
    maxHp: 99999,
    atk: 999,
    lockedFuture: true,
    gimmick: '5층 클리어 후 확장 업데이트에서 개방되는 상층 구역입니다.'
  }
];
