// === V11 PET SYSTEM & RUBY GACHA MODULE ===
export const PET_GACHA_COST = 10;     // 1 pull = 10 Ruby
export const PET_PITY_MAX = 30;       // 30 pulls = Guaranteed Legendary or Unique
export const MAX_PET_DUP = 5;         // Max duplicate breakthrough (+5)

export const PET_GACHA_RATES = {
  common: 54.0,
  rare: 30.0,
  epic: 12.5,
  legendary: 3.0,
  unique: 0.5
};

export const PET_RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'unique'];

export const PET_CATALOG = {
  // === 일반 (Common) ===
  pet_slime: {
    id: 'pet_slime', element: 'water', rarityId: 'common', icon: '🟢', name: '아기 슬라임',
    stats: { vit: 4 }, hpFlat: 40,
    desc: '말랑말랑한 초원 슬라임. 활력과 체력을 소폭 높여줍니다.'
  },
  pet_pup: {
    id: 'pet_pup', element: 'none', rarityId: 'common', icon: '🐶', name: '초원 강아지',
    stats: { str: 4, agi: 2 },
    desc: '주인을 잘 따르는 강아지. 힘과 민첩을 소폭 높여줍니다.'
  },
  pet_chick: {
    id: 'pet_chick', element: 'lightning', rarityId: 'common', icon: '🐥', name: '마나 병아리',
    stats: { wil: 4, res: 2 }, mpFlat: 15,
    desc: '작은 마력을 품은 병아리. 의지와 수완을 소폭 높여줍니다.'
  },
  pet_bat: {
    id: 'pet_bat', element: 'dark', rarityId: 'common', icon: '🦇', name: '동굴 박쥐',
    stats: { dex: 4, agi: 2 },
    desc: '재빠른 동굴 박쥐. 재주와 민첩을 소폭 높여줍니다.'
  },

  // === 희귀 (Rare) ===
  pet_wolf: {
    id: 'pet_wolf', element: 'lightning', rarityId: 'rare', icon: '🐺', name: '은빛 늑대',
    stats: { str: 8, agi: 6 }, critFlat: 0.02,
    desc: '날렵한 은빛 늑대. 물리 공격과 치명타를 보조합니다.'
  },
  pet_owl: {
    id: 'pet_owl', element: 'light', rarityId: 'rare', icon: '🦉', name: '현자의 부엉이',
    stats: { wil: 8, res: 6 }, mpFlat: 30,
    desc: '지혜로운 부엉이. 마법 공격과 최대 마나를 올려줍니다.'
  },
  pet_turtle: {
    id: 'pet_turtle', element: 'none', rarityId: 'rare', icon: '🐢', name: '강철 거북이',
    stats: { vit: 12 }, hpFlat: 90, defFlat: 6,
    desc: '단단한 등껍질을 가진 거북이. 생존력을 높여줍니다.'
  },
  pet_fox: {
    id: 'pet_fox', element: 'wind', rarityId: 'rare', icon: '🦊', name: '바람 여우',
    stats: { agi: 8, dex: 8 }, aspdPct: 0.04,
    desc: '바람을 타는 여우. 공격속도와 이동속도를 높여줍니다.'
  },

  // === 영웅 (Epic) ===
  pet_pina: {
    id: 'pet_pina', element: 'fire', rarityId: 'epic', icon: '🐉', name: '페더 드래곤 피나',
    stats: { str: 12, wil: 12, vit: 10 }, cdrPct: 0.04,
    desc: '아인크라드의 작은 용. 물공·마공·생존과 스킬 쿨감을 고루 올려줍니다.'
  },
  pet_panther: {
    id: 'pet_panther', element: 'dark', rarityId: 'epic', icon: '🐆', name: '그림자 표범',
    stats: { agi: 14, dex: 14 }, critFlat: 0.06, aspdPct: 0.06,
    desc: '어둠 속을 질주하는 표범. 공속과 치명타를 크게 올려줍니다.'
  },
  pet_golem: {
    id: 'pet_golem', element: 'none', rarityId: 'epic', icon: '🗿', name: '룬 골렘',
    stats: { vit: 20 }, hpFlat: 180, defFlat: 14,
    desc: '고대 룬으로 움직이는 수호 골렘. 체력과 방어력이 대폭 상승합니다.'
  },

  // === 전설 (Legendary) ===
  pet_phoenix: {
    id: 'pet_phoenix', element: 'fire', rarityId: 'legendary', icon: '🔥', name: '홍련 불사조',
    stats: { wil: 22, res: 14 }, matkPct: 0.10, critFlat: 0.06,
    desc: '불멸의 불꽃을 두른 신수. 마법 공격력과 치명타를 크게 강화합니다.'
  },
  pet_fenrir: {
    id: 'pet_fenrir', element: 'water', rarityId: 'legendary', icon: '❄️', name: '빙결 펜리르',
    stats: { str: 22, agi: 16 }, patkPct: 0.10, aspdPct: 0.08,
    desc: '서리를 부르는 전설의 늑대. 물리 공격력과 공속을 크게 강화합니다.'
  },
  pet_angel: {
    id: 'pet_angel', element: 'light', rarityId: 'legendary', icon: '👼', name: '수호 천사',
    stats: { vit: 26, res: 14 }, hpFlat: 260, defFlat: 20, cdrPct: 0.06,
    desc: '빛의 날개로 주인을 보호하는 수호령. 압도적인 생존력을 제공합니다.'
  },

  // === 유일한 (Unique) ===
  pet_dragon: {
    id: 'pet_dragon', element: 'light', rarityId: 'unique', icon: '🐲', name: '아인크라드 성룡',
    stats: { str: 18, vit: 18, agi: 18, dex: 18, res: 18, wil: 18 },
    patkPct: 0.14, matkPct: 0.14, critFlat: 0.10, cdrPct: 0.06,
    desc: '부유성 최정상의 수호룡. 모든 능력치와 화력을 극한까지 끌어올립니다.'
  }
};

export const PET_LIST = Object.values(PET_CATALOG);

const STAT_KR = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지' };

export function ensurePetsSave(charObj) {
  if (!charObj) return;
  if (typeof charObj.ruby !== 'number') charObj.ruby = 100; // Starter / migration gift for instant 10-pull test
  if (!charObj.pets || typeof charObj.pets !== 'object') charObj.pets = {};
  if (charObj.equippedPetId === undefined) charObj.equippedPetId = null;
  if (typeof charObj.petPity !== 'number') charObj.petPity = 0;
}

export function getPetDupMult(dupLv = 0) {
  return 1 + Math.max(0, Math.min(MAX_PET_DUP, dupLv || 0)) * 0.15;
}

export function getPetScaledBonuses(pet, dupLv = 0) {
  if (!pet) return null;
  const mult = getPetDupMult(dupLv);
  const stats = {};
  if (pet.stats) {
    Object.entries(pet.stats).forEach(([k, v]) => {
      stats[k] = Math.max(1, Math.round(v * mult));
    });
  }
  return {
    stats,
    patkPct: Number(((pet.patkPct || 0) * mult).toFixed(3)),
    matkPct: Number(((pet.matkPct || 0) * mult).toFixed(3)),
    hpFlat: Math.round((pet.hpFlat || 0) * mult),
    mpFlat: Math.round((pet.mpFlat || 0) * mult),
    defFlat: Math.round((pet.defFlat || 0) * mult),
    aspdPct: Number(((pet.aspdPct || 0) * mult).toFixed(3)),
    mspdPct: Number(((pet.mspdPct || 0) * mult).toFixed(3)),
    cdrPct: Number(((pet.cdrPct || 0) * mult).toFixed(3)),
    critFlat: Number(((pet.critFlat || 0) * mult).toFixed(3))
  };
}

export function getEquippedPetBonuses(save) {
  const empty = {
    pet: null, dupLv: 0,
    stats: {}, patkPct: 0, matkPct: 0, hpFlat: 0, mpFlat: 0, defFlat: 0,
    aspdPct: 0, mspdPct: 0, cdrPct: 0, critFlat: 0
  };
  if (!save || !save.equippedPetId) return empty;
  const pet = PET_CATALOG[save.equippedPetId];
  const entry = save.pets?.[save.equippedPetId];
  if (!pet || !entry) return empty;
  const dupLv = entry.dup || 0;
  return {
    pet,
    dupLv,
    ...getPetScaledBonuses(pet, dupLv)
  };
}

export function formatPetEffectSummary(pet, dupLv = 0) {
  const b = getPetScaledBonuses(pet, dupLv);
  if (!b) return '';
  const parts = [];
  Object.entries(b.stats).forEach(([k, v]) => {
    if (v > 0) parts.push(`${STAT_KR[k] || k}+${v}`);
  });
  if (b.patkPct > 0) parts.push(`물공+${Math.round(b.patkPct * 100)}%`);
  if (b.matkPct > 0) parts.push(`마공+${Math.round(b.matkPct * 100)}%`);
  if (b.hpFlat > 0) parts.push(`HP+${b.hpFlat}`);
  if (b.mpFlat > 0) parts.push(`MP+${b.mpFlat}`);
  if (b.defFlat > 0) parts.push(`방어+${b.defFlat}`);
  if (b.aspdPct > 0) parts.push(`공속+${Math.round(b.aspdPct * 100)}%`);
  if (b.cdrPct > 0) parts.push(`쿨감+${Math.round(b.cdrPct * 100)}%`);
  if (b.critFlat > 0) parts.push(`치명+${Math.round(b.critFlat * 100)}%`);
  return parts.join(' · ');
}

function rollPetRarity(isPityTrigger) {
  if (isPityTrigger) {
    return Math.random() < 0.15 ? 'unique' : 'legendary';
  }
  const r = Math.random() * 100;
  let acc = 0;
  for (const rid of PET_RARITY_ORDER) {
    acc += PET_GACHA_RATES[rid] || 0;
    if (r < acc) return rid;
  }
  return 'common';
}

export function rollPetGacha(save, count = 1) {
  ensurePetsSave(save);
  const totalCost = count * PET_GACHA_COST;
  if ((save.ruby || 0) < totalCost) return null;

  save.ruby -= totalCost;
  const results = [];

  for (let i = 0; i < count; i++) {
    const nextPity = (save.petPity || 0) + 1;
    const isPityTrigger = nextPity >= PET_PITY_MAX;
    const rarityId = rollPetRarity(isPityTrigger);

    if (rarityId === 'legendary' || rarityId === 'unique') {
      save.petPity = 0;
    } else {
      save.petPity = nextPity;
    }

    const pool = PET_LIST.filter((p) => p.rarityId === rarityId);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || PET_LIST[0];

    const existing = save.pets[chosen.id];
    let isNew = false;
    let dupLv = 0;
    let refundRuby = 0;

    if (!existing) {
      save.pets[chosen.id] = { dup: 0 };
      isNew = true;
      dupLv = 0;
    } else if ((existing.dup || 0) < MAX_PET_DUP) {
      existing.dup = (existing.dup || 0) + 1;
      dupLv = existing.dup;
    } else {
      dupLv = MAX_PET_DUP;
      refundRuby = 3;
      save.ruby += refundRuby;
    }

    results.push({
      pet: chosen,
      isNew,
      dupLv,
      refundRuby,
      wasPity: isPityTrigger
    });
  }

  return results;
}
