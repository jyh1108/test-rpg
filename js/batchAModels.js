// ==============================================================================
// AINCRAD RAID — BATCH A (4·5·7·8·10F) + BATCH B (11·12·13·16F) MODELS & CREDITS
// File: `js/batchAModels.js` (v21.208)
//   - Loads all 17 Batch A + 17 Batch B GLBs from `./assets/models/` with cache
//   - Centralized Name Flags & Tunable Scales (`BATCH_B_TUNING_V21208`) for polcho
//   - Enforces all material/vertexColors/metalness/emissive/static-motion rules
//   - Persistent ground DoT + Slow hazard pools (5F/7F/10F/11F/12F)
//   - Themed instanced arena props for 5F, 7F, 8F, 10F, 11F, 12F, 13F, 16F
//     (16F includes instanced `amethyst_geode_prop.glb` + Boss cover pillars!)
//   - Extensible Cumulative Credits modal (`GAME_MODEL_CREDITS`) — 30 entries
// ==============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// === POLCHO NAME & VARIANT FLAGS (Edit in 1 place to rename/switch!) ===
export const FLOOR5_BOSS_NAME_V21207 = '포자 늪의 군주';
export const FLOOR8_USE_KRAKEN_ALT_V21207 = false;

// 12F Boss Name & Variant ('glacia' | 'ice_golem' | 'ice_dragon')
// NOTE(polcho): '글라시아' vs 플레이어 마법사 '글레이시아' 혼동 시 아래 1줄만 수정하세요.
export const FLOOR12_BOSS_VARIANT_V21208 = 'glacia';
export const FLOOR12_BOSS_NAME_V21208 = FLOOR12_BOSS_VARIANT_V21208 === 'ice_dragon'
  ? '만년빙의 서리룡'
  : (FLOOR12_BOSS_VARIANT_V21208 === 'ice_golem' ? '빙하의 거대 아이스 골렘' : '빙결의 대정령 글라시아');

// 13F Scorpion Mob Variant (false = static high-quality scorpion_mob.glb, true = scorpion_mob_animated_alt.glb)
export const FLOOR13_USE_ANIM_SCORPION_ALT_V21208 = false;

// 16F Normal Mob Name
// TODO(polcho): crystal_golem_mob.glb는 날개 달린 가고일 실루엣 — '수정 가고일' 또는 '날개 수정 골렘' 개명 시 이 1줄만 수정하세요.
export const FLOOR16_MOB_NAME_V21208 = '수정 골렘';

// Centralized Tunable Scales & Pattern Constants for Batch B (11F · 12F · 13F · 16F)
export const BATCH_B_TUNING_V21208 = {
  // 11F Scales (README midpoints)
  f11MobScale: 1.15,
  f11MidScale: 1.38,
  f11BossScale: 1.72,
  f11SummonCount: 3,
  f11SummonCap: 5,
  // 12F Scales
  f12MobScale: 1.08,
  f12MidScale: 1.02,
  f12BossGlaciaScale: 1.75,
  f12BossGolemScale: 1.65,
  f12BossDragonScale: 0.62,
  f12SummonCount: 2,
  f12SummonCap: 4,
  // 13F Scales
  f13ScorpionScale: 0.62,
  f13ScorpionAnimAltScale: 10.0,
  f13MummyScale: 0.90,
  f13MidScale: 11.5,
  f13BossScale: 1.45,
  f13SummonCount: 3,
  f13SummonCap: 5,
  // 16F Scales
  f16MobScale: 0.78,
  f16MidScale: 1.45,
  f16BossScale: 1.85,
  f16GeodePropScale: 11.0,
  f16BarrierCap: 3,
  f16BarrierHits: 6
};

// Fixed 16F Boss Arena Cover Pillar positions (aligned 1:1 with visual giant amethyst cover pillars!)
export const FLOOR16_COVER_PILLARS_V21208 = [
  { x: -7.2, z: -4.2, r: 2.0 },
  { x:  7.2, z: -4.2, r: 2.0 },
  { x:  0.0, z:  7.6, r: 2.0 }
];

// === BATCH C (19F · 20F · 21F · 22F) POLCHO NAME / VARIANT / SCALE CONSTANTS ===
export const FLOOR20_USE_ALT_GOLEM_MOB_V21210 = false; // false = gate_golem_mob (gargoyle), true = gate_golem_mob_alt (biped golem)
export const FLOOR20_MOB_NAME_V21210 = FLOOR20_USE_ALT_GOLEM_MOB_V21210 ? '관문 석상 골렘' : '관문 가고일 석상';
export const FLOOR20_BOSS_MODEL_KEY_V21210 = 'gate_golem_boss'; // Swap easily when Meshy Pro boss is ready!

export const FLOOR22_MOB_NAME_V21210 = '비전 수호 골렘';
export const FLOOR22_BOSS_MODEL_KEY_V21210 = 'arcane_golem_boss'; // Swap easily if replaced later!

export const BATCH_C_TUNING_V21210 = {
  // 19F Lava Crater
  f19MobScale: 3.30,
  f19MobScaleYMult: 1.70, // Non-uniform Y (1.6~1.8) per spec
  f19MidScale: 0.46,
  f19BossScale: 0.68,
  // 20F Mid-Tier Gate Corridor
  f20MobScale: 0.85,
  f20MobAltScale: 0.90,
  f20MidScale: 1.35,
  f20BossScale: 1.95,
  f20SummonCount: 2,
  f20SummonCap: 4,
  // 21F Floating Sky Garden
  f21MobScale: 1.00,
  f21MidScale: 1.22,
  f21BossScale: 1.40,
  f21SummonCount: 2,
  f21SummonCap: 4,
  // 22F Floating Arcane Tower
  f22MobScale: 0.72,
  f22MidScale: 1.35,
  f22BossScale: 1.95,
  f22SummonCount: 2,
  f22SummonCap: 4
};

// Fixed 20F Boss Corridor Cover Pillars (aligned 1:1 with visual bronze stone pillars for Gate Laser cover!)
export const FLOOR20_COVER_PILLARS_V21210 = [
  { x: -7.0, z: -3.6, r: 2.1 },
  { x:  7.0, z: -3.6, r: 2.1 },
  { x:  0.0, z:  7.4, r: 2.1 }
];

// === BATCH D & E (23·24·25·27·28·29F) POLCHO NAME / VARIANT / SCALE CONSTANTS ===
// 27F Boss renamed from '볼트론' -> '천둥의 대정령 볼테온' (Voltron trademark avoidance)
export const FLOOR27_BOSS_NAME_V21211 = '뇌운의 폭풍 군주';

export const FLOOR23_USE_MID_ALT_V21211 = false;
export const FLOOR24_USE_MOB_ALT_V21211 = false;
export const FLOOR24_USE_BOSS_ALT_V21211 = false;
export const FLOOR25_USE_MID_ALT_V21211 = false;
export const FLOOR25_USE_BOSS_ALT_V21211 = false;
export const FLOOR27_USE_MID_ALT_V21211 = false;
export const FLOOR27_USE_BOSS_ALT_V21211 = false;
export const FLOOR28_USE_MID_ALT_V21211 = false;
export const FLOOR28_USE_BOSS_ALT_V21211 = false;
export const FLOOR29_USE_BOSS_ALT_V21211 = false;

export const BATCH_DE_TUNING_V21211 = {
  f23MobScale: 1.02, f23MidScale: 0.92, f23MidAltScale: 0.92, f23BossScale: 1.00,
  f23SummonCount: 3, f23SummonCap: 3,
  f24MobScale: 0.90, f24MobAltScale: 0.80, f24MidScale: 1.22, f24BossScale: 2.70, f24BossAltScale: 1.20,
  f24SummonCount: 2, f24SummonCap: 4,
  f25MobScale: 1.02, f25MidScale: 1.12, f25MidAltScale: 1.12, f25BossScale: 1.38, f25BossAltScale: 1.38,
  f25SummonCount: 2, f25SummonCap: 4,
  f27MobScale: 0.75, f27MidScale: 1.02, f27MidAltScale: 1.00, f27BossScale: 1.65, f27BossAltScale: 1.45,
  f27SummonCount: 2, f27SummonCap: 4,
  f28MobScale: 1.05, f28MidScale: 1.22, f28MidAltScale: 1.18, f28BossScale: 1.50, f28BossAltScale: 1.50,
  f28SummonCount: 2, f28SummonCap: 4,
  f29MobScale: 1.05, f29MidScale: 1.28, f29BossScale: 1.55, f29BossAltScale: 1.55,
  f29SummonCount: 2, f29SummonCap: 4
};

// ==============================================================================
// 1. EXTENSIBLE CUMULATIVE CREDITS LIST (CC BY 4.0 + RECOMMENDED ATTRIBUTIONS)
//    Exact wording from GEMINI_SPEC.md — add 1 line per future CC BY asset!
// ==============================================================================
export const GAME_MODEL_CREDITS = [
  { category: '2F 보스 · 웨어울프', text: '"Werewolf" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '4F 몬스터 · 붉은 여우', text: '"Red Fox" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '4F 보스 · 아홉 꼬리 구미호, 홍련', text: '"Kitsune" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '5F 몬스터 · 독포자 슬라임', text: '"Jelly Slime" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '5F 몬스터 · 포자 버섯', text: '"Mushroom Critter" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '5F 보스 · 이끼 포자 늪지 군주', text: '"Bog Monster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '7F 몬스터 · 독거미', text: '"Wolf Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '7F 중간보스 · 거대 맹독 거미', text: '"Huntsman Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '7F 보스 · 암흑 거미 여왕 아라크네', text: '"Tarantula" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile' },
  { category: '8F 몬스터 · 갑각 게', text: '"Crab" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '8F 몬스터 · 어인 전사', text: '"Deep Lurker" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '8F 대안 보스 · 크라켄', text: '"Kraken" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '10F 몬스터 · 강철 근위 병사', text: '"Plate Armour Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile' },
  { category: '10F 중간보스 · 성채 선봉 기사', text: '"Great Helm Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile' },
  { category: '10F 보스 · 심홍의 관문 수호 기사', text: '"Black Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile' },
  { category: '11F 몬스터 · 설원 늑대', text: '"Arctic Wolf" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '11F 중간보스 · 서리 송곳니 우두머리', text: '"Black Wolf" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured (frost slate-blue coat) and simplified for mobile' },
  { category: '11F 보스 · 백설의 서리 늑대 군주', text: '"Hellhound" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured (white frost coat, ice-crystal horns/cracks) and simplified for mobile' },
  { category: '12F 몬스터 · 얼음 정령', text: '"Fire Imp" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to ice, simplified for mobile' },
  { category: '12F 중간보스 · 상급 빙결 정령', text: '"Hooded Spectre" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to ice, simplified for mobile' },
  { category: '12F 보스 · 빙결의 대정령 글라시아', text: '"Lava Brute" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to ice, simplified for mobile' },
  { category: '12F 대안 보스 · 아이스 골렘', text: '"Stone Golem" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to ice, simplified for mobile' },
  { category: '12F 대안 보스 · 아이스 드래곤', text: '"Ice Dragon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '13F 중간보스 · 저주받은 전갈 수호자', text: '"Emperor Scorpion" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured' },
  { category: '13F 대안 몬스터 · 사막 전갈', text: '"Desert Scorpion" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { category: '16F 몬스터 · 수정 골렘(가고일)', text: '"Gargoyle" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured amethyst and simplified for mobile' },
  { category: '16F 중간보스 · 거대 자수정 골렘', text: '"Lava Brute" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured amethyst and simplified for mobile' },
  { category: '16F 보스 · 수정 핵 크리스탈 골렘', text: '"Stone Golem" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured amethyst and simplified for mobile' },
  { category: '16F 소품 · 자수정 지오드', text: '"Amethyst Geode" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '19F 몬스터 · 화염 도마뱀', text: '"Beaded Lizard" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '19F 중간보스 · 불꽃 비늘 도마뱀 대장', text: '"Saddled Drake" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, saddle removed, recoloured ember-red and simplified for mobile' },
  { category: '19F 보스 · 홍련의 화염 도마뱀 군주', text: '"Fire Dragon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '20F 보스 · 중층 관문 수호 거신 골렘', text: '"Stone Golem" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured gate bronze/amber and simplified for mobile' },
  { category: '21F 몬스터 · 정원 파수꾼', text: '"Elf Sentinel" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured sky-garden and simplified for mobile' },
  { category: '21F 중간보스 · 천공 정원 수호기사', text: '"Paladin" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured sky-garden and simplified for mobile' },
  { category: '21F 보스 · 천공 정원의 수호자', text: '"Treant" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured sky-blossom and simplified for mobile' },
  { category: '22F 몬스터 · 비전 수호 골렘', text: '"Antler Wraith" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured arcane and simplified for mobile' },
  { category: '22F 중간보스 · 룬 각인 거대 골렘', text: '"Cyclops" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured arcane and simplified for mobile' },
  { category: '22F 보스 · 고대 비전 마법 골렘', text: '"Stone Golem" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured arcane and simplified for mobile' },
  { category: '23F 중간보스 · 중장갑 자동인형', text: '"Exo-Suit Soldier" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured brass-steel and simplified for mobile' },
  { category: '23F 중간보스 대안 · 워킹 메크', text: '"Walking Mech" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured brass-steel' },
  { category: '24F 몬스터 대안 · 심해 가고일', text: '"Gargoyle" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured deep-sea and simplified for mobile' },
  { category: '24F 보스 대안 · 심해 바실리스크', text: '"Basilisk" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured deep-sea and simplified for mobile' },
  { category: '25F 몬스터 · 벚꽃 낭인 무사', text: '"Ronin" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured sakura-ronin and simplified for mobile' },
  { category: '25F 중간보스 · 홍매화 검호', text: '"Swordswoman" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured red-plum and simplified for mobile' },
  { category: '25F 보스 · 흩날리는 벚꽃의 검호 무사', text: '"Samurai General" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured sakura-pink and simplified for mobile' },
  { category: '25F 중간보스 대안 · 검객', text: '"Sword Master" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { category: '25F 보스 대안 · 사무라이 무사', text: '"Samurai Warrior" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { category: '27F 몬스터 · 번개 정령', text: '"Shadow Demon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to lightning, simplified for mobile' },
  { category: '27F 중간보스 · 뇌전 폭풍 정령', text: '"Bat Winged Fiend" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to lightning, simplified for mobile' },
  { category: '27F 보스 · 천둥의 대정령 볼테온', text: '"Horned Demon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to lightning, simplified for mobile' },
  { category: '27F 중간보스 대안 · 폭풍 술사', text: '"Storm Sorcerer" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to lightning, simplified for mobile' },
  { category: '27F 보스 대안 · 뇌조 피닉스', text: '"Phoenix" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to lightning, simplified for mobile' },
  { category: '28F 몬스터 · 화염 성채 기사', text: '"Brigandine Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured obsidian/crimson and simplified for mobile' },
  { category: '28F 중간보스 · 홍련 화염 지휘관', text: '"Knight Commander" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured obsidian/crimson and simplified for mobile' },
  { category: '28F 보스 · 불의 성채 홍련 대군주', text: '"Demon Warlord" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, crimson trim emissive enhanced for mobile' },
  { category: '28F 중간보스 대안 · 화염 배틀메이지', text: '"Battlemage" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured obsidian/crimson for mobile' },
  { category: '28F 보스 대안 · 화염 마신', text: '"Horned Demon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '29F 몬스터 · 월광 은빛 기사', text: '"Lady Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to moonlight silver and simplified for mobile' },
  { category: '29F 중간보스 · 월광 수호 기사단장', text: '"Knight Commander" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to moonlight navy/silver and simplified for mobile' },
  { category: '29F 보스 · 창백한 달빛의 성기사', text: '"Ghost Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to pale moonlight and simplified for mobile' },
  { category: '29F 보스 대안 · 월광 팔라딘', text: '"Paladin" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured to moonlight silver/navy and simplified for mobile' },
  { category: '마을 NPC · 대장장이', text: '"Viking Blacksmith" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 만물 상인', text: '"Norse Woman" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 길드마스터', text: '"Viking Chieftain" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 퀘스트 예언자', text: '"Viking Seer" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 스킬 강사', text: '"Viking Archer" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 광장 경비', text: '"Shieldmaiden" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 던전 문지기', text: '"Viking Spearman" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 NPC · 마을 주민', text: '"Viking Farmer" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 장식 · 시장 노점', text: '"Market Stall" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 장식 · 건초 수레', text: '"Hay Cart" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 장식 · 대장간 건물', text: '"Viking Smithy" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '마을 장식 · 롱하우스', text: '"Viking Longhouse" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 참나무', text: '"Oak Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 소나무', text: '"Pine Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 너도밤나무', text: '"Beech Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 꽃 관목', text: '"Flowering Shrub" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 고사리', text: '"Fern" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 버섯 군락', text: '"Mushroom Cluster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 초입 · 들꽃 군락', text: '"Wildflower Patch" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 가을 참나무', text: '"Autumn Oak" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 붉은 참나무', text: '"Scarlet Oak" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 단풍나무', text: '"Autumn Maple" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 늪지 나무', text: '"Swamp Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 발광 크리스탈', text: '"Glowing Crystal Cluster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 자수정 지오드', text: '"Amethyst Geode" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 목조 망루', text: '"Viking Watchtower" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 중반 · 돌 우물', text: '"Stone Well" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 불탄 나무', text: '"Burned Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 고목', text: '"Twisted Dead Oak" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 발톱 고목', text: '"Claw Tree" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 현무암 주상절리', text: '"Basalt Column Steps" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 흑요석 결정', text: '"Obsidian Shard Cluster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 발광 마그마 암석', text: '"Glowing Magma Boulders" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 용암 웅덩이', text: '"Lava Lake Pool" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '오픈필드 심층 · 유황 분기공', text: '"Sulfur Fumarole" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { category: '4F 보스 · 구미호 큐비 (Meshy)', text: '"Kyuubi no Kitsune" — Meshy Community (CC0), 2026-12-14' },
  { category: '12F 보스 · 프로스트바운드 콜로서스 (Meshy)', text: '"Frostbound Colossus" by pamanjoromeu — Meshy Community (CC0), 2026-12-14' },
  { category: '19F 보스 · 콜로설 드래곤 (Meshy)', text: '"Colossal Dragon" by Jonathan — Meshy Community (CC0), 2026-12-14' },
  { category: '20F 보스 · 캐슬 골렘 (Meshy)', text: '"Castle Golem" by CodeMalone — Meshy Community (CC0), 2026-12-14' },
  { category: '24F 보스 · 애저 베헤모스 (Meshy)', text: '"Azure Behemoth" by Orcana — Meshy Community (CC0), 2026-12-14' },
  { category: '26F 보스 · 루미네센트 데스나이트 (Meshy)', text: '"Luminescent Death Knight" — Meshy Community (CC0), 2026-12-14' },
  { category: '28F 보스 · 러스티드 인페르날 골렘 (Meshy)', text: '"Rusted Infernal Golem" — Meshy Community (CC0), 2026-12-14' },
  { category: '30F 최종보스 · 삼두 마룡 (Meshy)', text: '"3-Headed Demonic Dragon" — Meshy Community (CC0), 2026-12-14' },
  { category: '전투 이펙트 · Effekseer 샘플 40종', text: 'Effekseer sample effects (CC0) — https://effekseer.github.io/en/contribute.html' },
  { category: '이펙트 런타임 · Effekseer for WebGL', text: 'Effekseer for WebGL v1.70e (MIT License, Copyright 2011 Effekseer Project)' },
  { category: '전투 보조 이펙트 · PVFX Foundry 1.3', text: 'PVFX Foundry 1.3 Sprite-Sheet Effects (CC0 1.0 Public Domain)' },
  { category: '28F 보스 · 홍련 대군주 (Infernal Warlord)', text: 'Infernal Warlord of the Ember Forge by pawowo2742 (Meshy Community, CC0)' },
  { category: '29F 보스 · 베일의 심판자 세라프 (Veiled Seraph)', text: 'Veiled Judgment Seraph by 87888 (Meshy Community, CC0)' },
  { category: '플레이어 캐릭터 · 글레이시아(마법사)', text: 'Mage character model by Dawn to Dusk Games (itch.io), textures recolored.' }
];

export function openGameCreditsModal() {
  if (typeof document === 'undefined') return;
  let modal = document.getElementById('modal-sao-credits');
  if (!modal) {
    const styleId = 'sao-credits-modal-css';
    if (!document.getElementById(styleId)) {
      const st = document.createElement('style');
      st.id = styleId;
      st.textContent = `
        #modal-sao-credits {
          position: fixed;
          inset: 0;
          z-index: 98500;
          background: rgba(2, 6, 23, 0.78);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          box-sizing: border-box;
        }
        #modal-sao-credits.hidden { display: none !important; }
        .sao-credits-card {
          width: min(560px, 100%);
          max-height: 86vh;
          background: linear-gradient(180deg, #0f172a 0%, #091020 100%);
          border: 1.5px solid rgba(56, 189, 248, 0.45);
          border-radius: 14px;
          box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          color: #f1f5f9;
        }
        .sao-credits-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(15, 23, 42, 0.92);
        }
        .sao-credits-head h3 {
          margin: 0;
          font-size: 15px;
          color: #7dd3fc;
          letter-spacing: 0.02em;
        }
        .sao-credits-close {
          background: rgba(239, 68, 68, 0.18);
          border: 1px solid rgba(248, 113, 113, 0.5);
          color: #fecaca;
          border-radius: 8px;
          padding: 5px 12px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .sao-credits-body {
          padding: 12px 14px 16px;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sao-credits-intro {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.45;
          margin-bottom: 4px;
        }
        .sao-credit-item {
          background: rgba(30, 41, 59, 0.68);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 10px;
          padding: 9px 11px;
        }
        .sao-credit-cat {
          font-size: 11.5px;
          font-weight: 700;
          color: #fbbf24;
          margin-bottom: 3px;
        }
        .sao-credit-txt {
          font-size: 12px;
          color: #e2e8f0;
          line-height: 1.48;
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .sao-credits-foot {
          padding: 10px 14px;
          border-top: 1px solid rgba(148, 163, 184, 0.18);
          display: flex;
          justify-content: flex-end;
        }
      `;
      document.head.appendChild(st);
    }
    modal = document.createElement('div');
    modal.id = 'modal-sao-credits';
    modal.className = 'modal hidden';
    modal.innerHTML = `
      <div class="sao-credits-card" role="dialog" aria-label="크레딧">
        <div class="sao-credits-head">
          <h3>📜 크레딧 · 3D 모델 출처 (Credits)</h3>
          <button type="button" class="sao-credits-close" id="btn-sao-credits-close-top">닫기 ✕</button>
        </div>
        <div class="sao-credits-body" id="sao-credits-list-body"></div>
        <div class="sao-credits-foot">
          <button type="button" class="sao-credits-close" id="btn-sao-credits-close-btm">닫기</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const hideCredits = () => modal.classList.add('hidden');
    modal.addEventListener('click', (e) => { if (e.target === modal) hideCredits(); });
    modal.querySelector('#btn-sao-credits-close-top')?.addEventListener('click', hideCredits);
    modal.querySelector('#btn-sao-credits-close-btm')?.addEventListener('click', hideCredits);
  }

  const body = modal.querySelector('#sao-credits-list-body');
  if (body) {
    const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    body.innerHTML = `
      <div class="sao-credits-intro">
        AINCRAD RAID에 사용된 CC BY 4.0 및 제작자 표기 3D 에셋 출처입니다. (일부 모델은 모바일 환경에 맞게 경량화 또는 색상 보정되었습니다.)
      </div>
      ${GAME_MODEL_CREDITS.map((c) => `
        <div class="sao-credit-item">
          <div class="sao-credit-cat">${esc(c.category)}</div>
          <div class="sao-credit-txt">${esc(c.text)}</div>
        </div>
      `).join('')}
    `;
  }
  modal.classList.remove('hidden');
}

// ==============================================================================
// 2. COMBINED GLB REGISTRY (17 BATCH A + 17 BATCH B = 34 MODELS)
// ==============================================================================
const VER_A = '21207';
const VER_B = '21208';
const VER_C = '21210';
const VER_DE = '21211';
const VER_M = '21216';
const VER_B2829 = '21222';
const TB = BATCH_B_TUNING_V21208;
const TC = BATCH_C_TUNING_V21210;
const TDE = BATCH_DE_TUNING_V21211;

export const BATCH_A_GLB_SPECS = {
  // === BATCH A (4F · 5F · 7F · 8F · 10F) ===
  fox_mob:           { url: `./assets/models/fox_mob.glb?v=${VER_A}`,           scale: 1.70, vc: true,  blobR: 0.72, mode: 'fox' },
  gumiho_boss:       { url: `./assets/models/gumiho_boss.glb?v=${VER_A}`,       scale: 2.05, vc: true,  blobR: 1.55, mode: 'gumiho' },
  slime_mob:         { url: `./assets/models/slime_mob.glb?v=${VER_A}`,         scale: 2.45, vc: false, blobR: 0.65, mode: 'slime' },
  mushroom_mob:      { url: `./assets/models/mushroom_mob.glb?v=${VER_A}`,      scale: 2.20, vc: false, blobR: 0.65, mode: 'mushroom' },
  bog_boss:          { url: `./assets/models/bog_boss.glb?v=${VER_A}`,          scale: 1.55, vc: true,  blobR: 1.75, mode: 'bog_boss' },
  bat_mob:           { url: `./assets/models/bat_mob.glb?v=${VER_A}`,           scale: 0.105, vc: true, blobR: 0.58, mode: 'bat', rotYOff: Math.PI, hoverY: 1.45 },
  spider_mob:        { url: `./assets/models/spider_mob.glb?v=${VER_A}`,        scale: 26.5, vc: true,  blobR: 0.72, mode: 'spider' },
  spider_midboss:    { url: `./assets/models/spider_midboss.glb?v=${VER_A}`,    scale: 20.0, vc: true,  blobR: 1.35, mode: 'spider' },
  arachne_boss:      { url: `./assets/models/arachne_boss.glb?v=${VER_A}`,      scale: 18.5, vc: true,  blobR: 1.85, mode: 'arachne' },
  crab_mob:          { url: `./assets/models/crab_mob.glb?v=${VER_A}`,          scale: 2.90, vc: false, blobR: 0.85, mode: 'crab' },
  fishman_mob:       { url: `./assets/models/fishman_mob.glb?v=${VER_A}`,       scale: 0.85, vc: true,  blobR: 0.82, mode: 'fishman' },
  reef_crab_midboss: { url: `./assets/models/reef_crab_midboss.glb?v=${VER_A}`, scale: 1.75, vc: false, blobR: 1.65, mode: 'static_crab' },
  crab_king_boss:    { url: `./assets/models/crab_king_boss.glb?v=${VER_A}`,    scale: 2.85, vc: false, blobR: 2.45, mode: 'static_crab' },
  kraken_boss_alt:   { url: `./assets/models/kraken_boss_alt.glb?v=${VER_A}`,   scale: 0.62, vc: true,  blobR: 2.60, mode: 'kraken' },
  knight_mob:        { url: `./assets/models/knight_mob.glb?v=${VER_A}`,        scale: 1.02, vc: false, blobR: 0.78, mode: 'knight' },
  knight_mid:        { url: `./assets/models/knight_mid.glb?v=${VER_A}`,        scale: 1.22, vc: false, blobR: 1.05, mode: 'knight' },
  knight_boss:       { url: `./assets/models/knight_boss.glb?v=${VER_A}`,       scale: 1.52, vc: false, blobR: 1.48, mode: 'knight' },

  // === BATCH B (11F · 12F · 13F · 16F) ===
  // 11F Snow Canyon Wolves
  wolf_mob_snow:             { url: `./assets/models/wolf_mob_snow.glb?v=${VER_B}`,             scale: TB.f11MobScale,  vc: true,  blobR: 0.85, mode: 'frost_wolf' },
  wolf_mid_frostfang:        { url: `./assets/models/wolf_mid_frostfang.glb?v=${VER_B}`,        scale: TB.f11MidScale,  vc: true,  blobR: 1.15, mode: 'frost_wolf' },
  wolf_boss_frostlord:       { url: `./assets/models/wolf_boss_frostlord.glb?v=${VER_B}`,       scale: TB.f11BossScale, vc: true,  blobR: 1.95, mode: 'frost_wolf' },
  // 12F Glacier Crystal Cavern
  ice_spirit_mob:            { url: `./assets/models/ice_spirit_mob.glb?v=${VER_B}`,            scale: TB.f12MobScale,        vc: false, blobR: 0.72, mode: 'ice_spirit', hoverY: 0.28 },
  frost_spirit_mid:          { url: `./assets/models/frost_spirit_mid.glb?v=${VER_B}`,          scale: TB.f12MidScale,        vc: false, blobR: 1.05, mode: 'ice_spirit', hoverY: 0.16 },
  glacia_boss:               { url: `./assets/models/glacia_boss.glb?v=${VER_B}`,               scale: TB.f12BossGlaciaScale, vc: true,  blobR: 1.95, mode: 'ice_boss' },
  ice_golem_boss_alt:        { url: `./assets/models/ice_golem_boss_alt.glb?v=${VER_B}`,        scale: TB.f12BossGolemScale,  vc: true,  blobR: 2.05, mode: 'ice_boss' },
  ice_dragon_boss_alt:       { url: `./assets/models/ice_dragon_boss_alt.glb?v=${VER_B}`,       scale: TB.f12BossDragonScale, vc: true,  blobR: 2.55, mode: 'ice_dragon' },
  // 13F Sandstorm Ruins
  scorpion_mob:              { url: `./assets/models/scorpion_mob.glb?v=${VER_B}`,              scale: TB.f13ScorpionScale,        vc: false, blobR: 0.90, mode: 'desert_scorpion' },
  scorpion_mob_animated_alt: { url: `./assets/models/scorpion_mob_animated_alt.glb?v=${VER_B}`, scale: TB.f13ScorpionAnimAltScale, vc: true,  blobR: 0.78, mode: 'emp_scorpion' },
  mummy_mob:                 { url: `./assets/models/mummy_mob.glb?v=${VER_B}`,                 scale: TB.f13MummyScale,           vc: false, blobR: 0.78, mode: 'mummy' },
  scorpion_midboss:          { url: `./assets/models/scorpion_midboss.glb?v=${VER_B}`,          scale: TB.f13MidScale,             vc: true,  blobR: 1.48, mode: 'emp_scorpion' },
  pharaoh_boss:              { url: `./assets/models/pharaoh_boss.glb?v=${VER_B}`,              scale: TB.f13BossScale,            vc: false, blobR: 1.55, mode: 'pharaoh', hoverY: 0.42 },
  // 16F Amethyst Vein
  crystal_golem_mob:         { url: `./assets/models/crystal_golem_mob.glb?v=${VER_B}`,         scale: TB.f16MobScale,  vc: true,  blobR: 0.92, mode: 'amethyst_golem' },
  crystal_golem_mid:         { url: `./assets/models/crystal_golem_mid.glb?v=${VER_B}`,         scale: TB.f16MidScale,  vc: true,  blobR: 1.42, mode: 'amethyst_golem' },
  crystal_golem_boss:        { url: `./assets/models/crystal_golem_boss.glb?v=${VER_B}`,        scale: TB.f16BossScale, vc: true,  blobR: 2.15, mode: 'amethyst_boss' },
  amethyst_geode_prop:       { url: `./assets/models/amethyst_geode_prop.glb?v=${VER_B}`,       scale: TB.f16GeodePropScale, vc: false, blobR: 0.90, mode: 'geode_prop' },

  // === BATCH C (19F · 20F · 21F · 22F) ===
  lava_lizard_mob:           { url: `./assets/models/lava_lizard_mob.glb?v=${VER_C}`,           scale: TC.f19MobScale,  scaleYMult: TC.f19MobScaleYMult, vc: false, blobR: 0.82, mode: 'lava_lizard_mob' },
  lava_lizard_mid:           { url: `./assets/models/lava_lizard_mid.glb?v=${VER_C}`,           scale: TC.f19MidScale,  vc: true,  blobR: 1.45, mode: 'lava_drake' },
  lava_lizard_boss:          { url: `./assets/models/lava_lizard_boss.glb?v=${VER_C}`,          scale: TC.f19BossScale, vc: true,  blobR: 2.10, mode: 'lava_dragon' },
  gate_golem_mob:            { url: `./assets/models/gate_golem_mob.glb?v=${VER_C}`,            scale: TC.f20MobScale,    vc: false, blobR: 0.95, mode: 'gate_statue' },
  gate_golem_mob_alt:        { url: `./assets/models/gate_golem_mob_alt.glb?v=${VER_C}`,        scale: TC.f20MobAltScale, vc: false, blobR: 0.98, mode: 'gate_statue' },
  gate_golem_mid:            { url: `./assets/models/gate_golem_mid.glb?v=${VER_C}`,            scale: TC.f20MidScale,    vc: false, blobR: 1.45, mode: 'gate_statue' },
  gate_golem_boss:           { url: `./assets/models/gate_golem_boss.glb?v=${VER_C}`,           scale: TC.f20BossScale,   vc: true,  blobR: 2.20, mode: 'gate_boss' },
  garden_guardian_mob:       { url: `./assets/models/garden_guardian_mob.glb?v=${VER_C}`,       scale: TC.f21MobScale,  vc: false, blobR: 0.85, mode: 'garden_knight' },
  garden_guardian_mid:       { url: `./assets/models/garden_guardian_mid.glb?v=${VER_C}`,       scale: TC.f21MidScale,  vc: false, blobR: 1.15, mode: 'garden_knight' },
  garden_guardian_boss:      { url: `./assets/models/garden_guardian_boss.glb?v=${VER_C}`,      scale: TC.f21BossScale, vc: true,  blobR: 2.15, mode: 'garden_treant' },
  arcane_golem_mob:          { url: `./assets/models/arcane_golem_mob.glb?v=${VER_C}`,          scale: TC.f22MobScale,  vc: true,  blobR: 0.88, mode: 'arcane_mob' },
  arcane_golem_mid:          { url: `./assets/models/arcane_golem_mid.glb?v=${VER_C}`,          scale: TC.f22MidScale,  vc: true,  blobR: 1.45, mode: 'arcane_mob' },
  arcane_golem_boss:         { url: `./assets/models/arcane_golem_boss.glb?v=${VER_C}`,         scale: TC.f22BossScale, vc: true,  blobR: 2.20, mode: 'arcane_boss' },

  // === BATCH D (23F · 24F · 25F · 27F) ===
  floor23_mob:                     { url: `./assets/models/floor23_mob.glb?v=${VER_DE}`,                     scale: TDE.f23MobScale,     vc: false, blobR: 0.90, mode: 'mecha_unit' },
  floor23_mid:                     { url: `./assets/models/floor23_mid.glb?v=${VER_DE}`,                     scale: TDE.f23MidScale,     vc: false, blobR: 1.35, mode: 'mecha_mid' },
  floor23_mid_alt:                 { url: `./assets/models/floor23_mid_alt.glb?v=${VER_DE}`,                 scale: TDE.f23MidAltScale,  vc: false, blobR: 1.40, mode: 'gate_statue' },
  floor23_boss:                    { url: `./assets/models/floor23_boss.glb?v=${VER_DE}`,                    scale: TDE.f23BossScale,    vc: false, blobR: 2.25, mode: 'mecha_boss' },
  floor24_mob:                     { url: `./assets/models/floor24_mob.glb?v=${VER_DE}`,                     scale: TDE.f24MobScale,     vc: false, blobR: 0.88, mode: 'abyss_static', hoverY: 0.14 },
  floor24_mob_alt:                 { url: `./assets/models/floor24_mob_alt.glb?v=${VER_DE}`,                 scale: TDE.f24MobAltScale,  vc: true,  blobR: 0.95, mode: 'amethyst_golem' },
  floor24_mid:                     { url: `./assets/models/floor24_mid.glb?v=${VER_DE}`,                     scale: TDE.f24MidScale,     vc: false, blobR: 1.25, mode: 'abyss_static', hoverY: 0.18 },
  floor24_boss:                    { url: `./assets/models/floor24_boss.glb?v=${VER_DE}`,                    scale: TDE.f24BossScale,    vc: false, blobR: 2.25, mode: 'leviathan_static' },
  floor24_boss_alt:                { url: `./assets/models/floor24_boss_alt.glb?v=${VER_DE}`,                scale: TDE.f24BossAltScale, vc: true,  blobR: 2.40, mode: 'basilisk_alt' },
  floor25_mob:                     { url: `./assets/models/floor25_mob.glb?v=${VER_DE}`,                     scale: TDE.f25MobScale,     vc: false, blobR: 0.85, mode: 'samurai' },
  floor25_mid:                     { url: `./assets/models/floor25_mid.glb?v=${VER_DE}`,                     scale: TDE.f25MidScale,     vc: false, blobR: 1.02, mode: 'samurai' },
  floor25_alt_mid_sword_master:    { url: `./assets/models/floor25_alt_mid_sword_master.glb?v=${VER_DE}`,    scale: TDE.f25MidAltScale,  vc: false, blobR: 1.05, mode: 'samurai' },
  floor25_boss:                    { url: `./assets/models/floor25_boss.glb?v=${VER_DE}`,                    scale: TDE.f25BossScale,    vc: false, blobR: 1.48, mode: 'samurai_boss' },
  floor25_alt_boss_samurai_warrior:{ url: `./assets/models/floor25_alt_boss_samurai_warrior.glb?v=${VER_DE}`,scale: TDE.f25BossAltScale, vc: false, blobR: 1.48, mode: 'samurai_boss' },
  floor27_mob:                     { url: `./assets/models/floor27_mob.glb?v=${VER_DE}`,                     scale: TDE.f27MobScale,     vc: false, blobR: 0.80, mode: 'storm_spirit', hoverY: 0.22 },
  floor27_mid:                     { url: `./assets/models/floor27_mid.glb?v=${VER_DE}`,                     scale: TDE.f27MidScale,     vc: false, blobR: 1.15, mode: 'storm_spirit', hoverY: 0.34 },
  floor27_mid_alt:                 { url: `./assets/models/floor27_mid_alt.glb?v=${VER_DE}`,                 scale: TDE.f27MidAltScale,  vc: false, blobR: 1.05, mode: 'storm_spirit', hoverY: 0.14 },
  floor27_boss:                    { url: `./assets/models/floor27_boss.glb?v=${VER_DE}`,                    scale: TDE.f27BossScale,    vc: true,  blobR: 1.85, mode: 'storm_boss' },
  floor27_boss_alt:                { url: `./assets/models/floor27_boss_alt.glb?v=${VER_DE}`,                scale: TDE.f27BossAltScale, vc: true,  blobR: 2.30, mode: 'storm_phoenix', hoverY: 0.65 },

  // === BATCH E (28F · 29F) ===
  floor28_mob:                     { url: `./assets/models/floor28_mob.glb?v=${VER_DE}`,                     scale: TDE.f28MobScale,     vc: false, blobR: 0.86, mode: 'obsidian_knight' },
  floor28_mid:                     { url: `./assets/models/floor28_mid.glb?v=${VER_DE}`,                     scale: TDE.f28MidScale,     vc: false, blobR: 1.12, mode: 'obsidian_knight' },
  floor28_mid_alt:                 { url: `./assets/models/floor28_mid_alt.glb?v=${VER_DE}`,                 scale: TDE.f28MidAltScale,  vc: false, blobR: 1.08, mode: 'obsidian_knight' },
  floor28_boss:                    { url: `./assets/models/floor28_boss.glb?v=${VER_DE}`,                    scale: TDE.f28BossScale,    vc: false, blobR: 1.65, mode: 'crimson_warlord' },
  floor28_boss_alt:                { url: `./assets/models/floor28_boss_alt.glb?v=${VER_DE}`,                scale: TDE.f28BossAltScale, vc: true,  blobR: 1.80, mode: 'storm_boss' },
  floor29_mob:                     { url: `./assets/models/floor29_mob.glb?v=${VER_DE}`,                     scale: TDE.f29MobScale,     vc: false, blobR: 0.85, mode: 'moonlight_knight' },
  floor29_mid:                     { url: `./assets/models/floor29_mid.glb?v=${VER_DE}`,                     scale: TDE.f29MidScale,     vc: false, blobR: 1.15, mode: 'moonlight_knight' },
  floor29_boss:                    { url: `./assets/models/floor29_boss.glb?v=${VER_DE}`,                    scale: TDE.f29BossScale,    vc: false, blobR: 1.58, mode: 'moonlight_boss' },
  floor29_boss_alt:                { url: `./assets/models/floor29_boss_alt.glb?v=${VER_DE}`,                scale: TDE.f29BossAltScale, vc: false, blobR: 1.58, mode: 'moonlight_boss' },

  // === V21.216 MESHY RIGGED BOSS PACK (8 BOSSES — 4F, 12F, 19F, 20F, 24F, 26F, 28F, 30F) ===
  meshy_f04_kyuubi:        { url: `./assets/models/boss/boss_f04_kyuubi.glb?v=${VER_M}`,                 scale: 1.24, vc: false, blobR: 1.55, mode: 'meshy_boss',   rimHex: 0x2dd4bf, rimInt: 0.20 },
  meshy_f12_colossus:      { url: `./assets/models/boss/boss_f12_frostbound_colossus.glb?v=${VER_M}`,    scale: 1.40, vc: false, blobR: 1.85, mode: 'meshy_boss',   rimHex: 0x38bdf8, rimInt: 0.21 },
  meshy_f19_dragon:        { url: `./assets/models/boss/boss_f19_colossal_dragon.glb?v=${VER_M}`,        scale: 1.48, vc: false, blobR: 2.05, mode: 'meshy_dragon', rimHex: 0xf97316, rimInt: 0.21 },
  meshy_f20_castle_golem:  { url: `./assets/models/boss/boss_f20_castle_golem.glb?v=${VER_M}`,           scale: 1.44, vc: false, blobR: 1.95, mode: 'meshy_boss',   rimHex: 0xf59e0b, rimInt: 0.18 },
  meshy_f24_behemoth:      { url: `./assets/models/boss/boss_f24_azure_behemoth.glb?v=${VER_M}`,         scale: 1.42, vc: false, blobR: 1.95, mode: 'meshy_boss',   rimHex: 0x06b6d4, rimInt: 0.21, yOffset: -0.14 },
  meshy_f26_death_knight:  { url: `./assets/models/boss/boss_f26_death_knight.glb?v=${VER_M}`,           scale: 1.38, vc: false, blobR: 1.75, mode: 'meshy_boss',   rimHex: 0xa855f7, rimInt: 0.23 },
  meshy_f28_infernal:      { url: `./assets/models/boss/boss28_infernal_warlord_rigged.glb?v=${VER_B2829}`, scale: 1.44, vc: false, blobR: 1.90, mode: 'meshy_warlord', rimHex: 0xef4444, rimInt: 0.22 },
  meshy_f29_seraph:        { url: `./assets/models/boss/boss29_veiled_seraph_rigged.glb?v=${VER_B2829}`,    scale: 1.40, vc: false, blobR: 1.82, hoverY: 0.36, mode: 'meshy_seraph',  rimHex: 0x93c5fd, rimInt: 0.22 },
  meshy_f30_tri_dragon:    { url: `./assets/models/boss/boss_f30_three_headed_dragon.glb?v=${VER_M}`,    scale: 1.56, vc: false, blobR: 2.25, mode: 'meshy_dragon', rimHex: 0xc084fc, rimInt: 0.24 }
};

export const ARCH_REQUIRED_BATCH_A_KEYS = {
  7:  ['meshy_f26_death_knight'],
  10: ['meshy_f30_tri_dragon'],
  12: ['fox_mob', 'meshy_f04_kyuubi'],
  13: ['slime_mob', 'mushroom_mob', 'bog_boss'],
  14: ['bat_mob', 'spider_mob', 'spider_midboss', 'arachne_boss'],
  15: FLOOR8_USE_KRAKEN_ALT_V21207
    ? ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'kraken_boss_alt']
    : ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'crab_king_boss'],
  16: ['knight_mob', 'knight_mid', 'knight_boss'],
  // Batch B
  17: ['wolf_mob_snow', 'wolf_mid_frostfang', 'wolf_boss_frostlord'],
  18: ['ice_spirit_mob', 'frost_spirit_mid', 'meshy_f12_colossus'],
  19: [
    FLOOR13_USE_ANIM_SCORPION_ALT_V21208 ? 'scorpion_mob_animated_alt' : 'scorpion_mob',
    'mummy_mob',
    'scorpion_midboss',
    'pharaoh_boss'
  ],
  20: ['crystal_golem_mob', 'crystal_golem_mid', 'crystal_golem_boss', 'amethyst_geode_prop'],
  21: ['lava_lizard_mob', 'lava_lizard_mid', 'meshy_f19_dragon'],
  22: [FLOOR20_USE_ALT_GOLEM_MOB_V21210 ? 'gate_golem_mob_alt' : 'gate_golem_mob', 'gate_golem_mid', 'meshy_f20_castle_golem'],
  23: ['garden_guardian_mob', 'garden_guardian_mid', 'garden_guardian_boss'],
  24: ['arcane_golem_mob', 'arcane_golem_mid', FLOOR22_BOSS_MODEL_KEY_V21210],
  25: ['floor23_mob', FLOOR23_USE_MID_ALT_V21211 ? 'floor23_mid_alt' : 'floor23_mid', 'floor23_boss'],
  26: [FLOOR24_USE_MOB_ALT_V21211 ? 'floor24_mob_alt' : 'floor24_mob', 'floor24_mid', 'meshy_f24_behemoth'],
  27: ['floor25_mob', FLOOR25_USE_MID_ALT_V21211 ? 'floor25_alt_mid_sword_master' : 'floor25_mid', FLOOR25_USE_BOSS_ALT_V21211 ? 'floor25_alt_boss_samurai_warrior' : 'floor25_boss'],
  28: ['floor27_mob', FLOOR27_USE_MID_ALT_V21211 ? 'floor27_mid_alt' : 'floor27_mid', FLOOR27_USE_BOSS_ALT_V21211 ? 'floor27_boss_alt' : 'floor27_boss'],
  29: ['floor28_mob', FLOOR28_USE_MID_ALT_V21211 ? 'floor28_mid_alt' : 'floor28_mid', 'meshy_f28_infernal'],
  30: ['floor29_mob', 'floor29_mid', 'meshy_f29_seraph']
};

const _loader = new GLTFLoader();
const _assets = {};
const _promises = {};
let _blobTex = null;
let _onAnyLoadedCb = null;

export function setBatchAOnLoadedCallback(cb) {
  _onAnyLoadedCb = typeof cb === 'function' ? cb : null;
}

function getBlobShadowMat() {
  if (!_blobTex) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.54)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    _blobTex = new THREE.CanvasTexture(c);
  }
  return new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, depthWrite: false });
}

export function isBatchAGlbKey(key) {
  return Boolean(key && BATCH_A_GLB_SPECS[key]);
}

export function isBatchAGlbReady(key) {
  return Boolean(_assets[key]);
}

const _failedBatchKeys = new Set();

export function loadBatchAGlb(key, timeoutMs = 7000) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return Promise.resolve(null);
  if (_assets[key]) return Promise.resolve(_assets[key]);
  if (_promises[key]) return _promises[key];

  _promises[key] = new Promise((resolve) => {
    let settled = false;
    const done = (val, failed = false) => {
      if (settled) return;
      settled = true;
      clearTimeout(tid);
      if (failed) {
        _failedBatchKeys.add(key);
        _promises[key] = null;
      }
      resolve(val);
    };
    const tid = setTimeout(() => {
      console.warn(`[BatchAB GLB] Timeout loading ${key} (${spec.url}) — skipping`);
      done(null, true);
    }, Math.max(2500, Number(timeoutMs) || 7000));

    try {
      _loader.load(
        spec.url,
        (gltf) => {
          const sc = gltf?.scene || gltf?.scenes?.[0];
          if (sc) {
            _assets[key] = {
              scene: sc,
              animations: gltf.animations || []
            };
            _failedBatchKeys.delete(key);
            if (_onAnyLoadedCb) {
              try { _onAnyLoadedCb(key); } catch {}
            }
            done(_assets[key], false);
          } else {
            done(null, true);
          }
        },
        undefined,
        (err) => {
          console.warn(`[BatchAB GLB] Failed to load ${key} (${spec.url}):`, err);
          done(null, true);
        }
      );
    } catch (ex) {
      console.warn(`[BatchAB GLB] Exception loading ${key}:`, ex);
      done(null, true);
    }
  });
  return _promises[key];
}

export function ensureBatchAArchKeysLoaded(arch, onEachDone = null) {
  const keys = ARCH_REQUIRED_BATCH_A_KEYS[arch] || [];
  if (keys.length === 0) return Promise.resolve(true);
  return Promise.all(
    keys.map((k) =>
      loadBatchAGlb(k).then((res) => {
        if (typeof onEachDone === 'function') {
          try { onEachDone(k); } catch {}
        }
        return Boolean(res);
      })
    )
  );
}

export function getMissingBatchAKeysForArch(arch) {
  const keys = ARCH_REQUIRED_BATCH_A_KEYS[arch] || [];
  return keys.filter((k) => !isBatchAGlbReady(k) && !_failedBatchKeys.has(k));
}

// ==============================================================================
// 3. INSTANTIATE ANIMATED/PROCEDURAL BATCH A & B MODEL WITH SPEC MATERIAL FIXES
// ==============================================================================
export function createBatchAGlbModel(key, opts = {}) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return null;
  const asset = _assets[key];
  if (!asset || !asset.scene) {
    loadBatchAGlb(key);
    return null;
  }

  const isBoss = Boolean(opts.isBoss);
  const isMidBoss = Boolean(opts.isMidBoss);
  const scale = typeof opts.scale === 'number' ? opts.scale : spec.scale;
  const castShadows = Boolean(opts.shadows);

  const wrapper = new THREE.Group();
  const pivot = new THREE.Group();
  wrapper.add(pivot);

  let cloned;
  try {
    cloned = SkeletonUtils.clone(asset.scene);
  } catch {
    cloned = asset.scene.clone(true);
  }
  if (spec.scaleYMult) cloned.scale.set(scale, scale * spec.scaleYMult, scale);
  else cloned.scale.setScalar(scale);
  if (spec.rotYOff) cloned.rotation.y = spec.rotYOff;
  if (spec.mode === 'geode_prop') {
    // Spec: amethyst_geode_prop origin is center (bottom y=-0.053) -> raise by 0.053*scale
    cloned.position.y = 0.053 * scale;
  }
  pivot.add(cloned);

  const uniqueMats = [];
  const matMap = new Map();
  const sharedSkeletons = [];
  const knightBones = {};
  const coreMats = [];

  cloned.traverse((obj) => {
    if (obj.isSkinnedMesh && obj.skeleton && obj.skeleton.bones?.length > 0) {
      const sk = obj.skeleton;
      const match = sharedSkeletons.find(
        (ex) => ex.bones.length === sk.bones.length && ex.bones[0] === sk.bones[0] && ex.bones[sk.bones.length - 1] === sk.bones[sk.bones.length - 1]
      );
      if (match) obj.skeleton = match;
      else sharedSkeletons.push(sk);
    }

    if ((spec.mode === 'knight' || spec.mode === 'garden_knight' || spec.mode === 'samurai' || spec.mode === 'samurai_boss' || spec.mode === 'mecha_mid' || spec.mode === 'obsidian_knight' || spec.mode === 'crimson_warlord' || spec.mode === 'moonlight_knight' || spec.mode === 'moonlight_boss') && obj.isBone && obj.name) {
      const lowB = obj.name.toLowerCase();
      if (lowB === 'spine' || lowB === 'chest' || lowB.includes('arm_r') || lowB.includes('shoulder_r')) {
        knightBones[lowB] = obj;
      if (!knightBones.armR && (lowB.includes('upperarm_r') || lowB.includes('upper_arm.r') || lowB.includes('rightarm') || lowB.includes('arm_r') || lowB.includes('r_arm'))) knightBones.armR = obj;
      if (!knightBones.armL && (lowB.includes('upperarm_l') || lowB.includes('upper_arm.l') || lowB.includes('leftarm') || lowB.includes('arm_l') || lowB.includes('l_arm'))) knightBones.armL = obj;
      }
    }

    if (obj.isMesh) {
      obj.userData._canCastShadow = true;
      obj.castShadow = castShadows;
      obj.receiveShadow = false;
      obj.frustumCulled = false;

      const hasColorAttr = Boolean(obj.geometry?.attributes?.color);
      const origMats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
      const nextMats = origMats.map((origMat) => {
        if (!origMat) return origMat;
        let instMat = matMap.get(origMat);
        if (!instMat) {
          instMat = origMat.clone();
          const mName = String(instMat.name || '');
          const mLow = mName.toLowerCase();

          // Mandatory vertexColors=true for COLOR_0 models
          if (spec.vc && hasColorAttr) {
            instMat.vertexColors = true;
            if (instMat.color) instMat.color.setHex(0xffffff);
          }

          // Batch A material tuning
          if (spec.mode === 'slime') {
            if (mLow.includes('blush')) {
              instMat.visible = false;
            } else if (mLow.includes('jelly')) {
              if (instMat.color) instMat.color.setHex(0x65d428);
              if (instMat.emissive) instMat.emissive.setHex(0x1f5c0a);
              instMat.emissiveIntensity = 0.42;
              instMat.transparent = true;
              instMat.opacity = 0.78;
              instMat.depthWrite = false;
              instMat.roughness = 0.14;
              instMat.metalness = 0.0;
            } else if (mLow.includes('core')) {
              if (instMat.color) instMat.color.setHex(0x4c1d95);
              if (instMat.emissive) instMat.emissive.setHex(0x7e22ce);
              instMat.emissiveIntensity = 0.65;
            }
          } else if (spec.mode === 'mushroom') {
            if (mLow.includes('blush')) {
              instMat.visible = false;
            } else if (mLow.includes('cap_red') || (mLow.includes('cap') && !mLow.includes('spot'))) {
              if (instMat.color) instMat.color.setHex(isMidBoss ? 0x581c87 : 0x7e22ce);
              if (instMat.emissive) instMat.emissive.setHex(isMidBoss ? 0x3b0764 : 0x2e1065);
              instMat.emissiveIntensity = isMidBoss ? 0.48 : 0.25;
            } else if (mLow.includes('cap_spot') || mLow.includes('spot')) {
              if (instMat.color) instMat.color.setHex(0xa3e635);
              if (instMat.emissive) instMat.emissive.setHex(0x65a30d);
              instMat.emissiveIntensity = 0.85;
            }
          } else if (spec.mode === 'bog_boss') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x4ade80);
              instMat.emissiveIntensity = 1.9;
            } else if (mLow.includes('mushroom')) {
              if (instMat.emissive) instMat.emissive.setHex(0x7f1d1d);
              instMat.emissiveIntensity = 0.35;
            }
          } else if (spec.mode === 'bat') {
            instMat.side = THREE.DoubleSide;
            if (typeof instMat.metalness === 'number' && instMat.metalness > 0.25) {
              instMat.metalness = 0.15;
              instMat.roughness = 0.68;
            }
          } else if (spec.mode === 'spider' || spec.mode === 'arachne') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(spec.mode === 'arachne' ? 0xe879f9 : 0xef4444);
              instMat.emissiveIntensity = 1.5;
            }
          } else if (spec.mode === 'fishman') {
            if (mLow.includes('glow') || mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x22d3ee);
              instMat.emissiveIntensity = 1.6;
            }
          } else if (spec.mode === 'static_crab') {
            instMat.metalness = 0.08;
            instMat.roughness = Math.max(0.55, instMat.roughness || 0.62);
          } else if (spec.mode === 'knight') {
            if (mLow.includes('slit')) {
              if (key === 'knight_boss') {
                if (instMat.color) instMat.color.setHex(0xff1e38);
                if (instMat.emissive) instMat.emissive.setHex(0xff1e38);
                instMat.emissiveIntensity = 2.4;
              }
            } else if (typeof instMat.metalness === 'number' && instMat.metalness > 0.55) {
              instMat.metalness = 0.55;
              instMat.roughness = Math.max(0.32, instMat.roughness || 0.35);
            }
          } else if (spec.mode === 'gumiho' || spec.mode === 'fox') {
            if (mLow.includes('fur')) { instMat.roughness = 0.80; instMat.metalness = 0.02; }
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(spec.mode === 'gumiho' ? 0xf97316 : 0xd97706);
              instMat.emissiveIntensity = spec.mode === 'gumiho' ? 1.3 : 0.8;
            }
          }
          // === Batch B material tuning ===
          else if (spec.mode === 'frost_wolf') {
            if (mLow.includes('fur')) {
              instMat.roughness = 0.80;
              instMat.metalness = 0.02;
              if (key === 'wolf_boss_frostlord') instMat.emissiveIntensity = 0.55;
            } else if (mLow.includes('horn') || mLow.includes('eye')) {
              instMat.emissiveIntensity = Math.min(1.25, instMat.emissiveIntensity || 1.0);
            }
          } else if (spec.mode === 'ice_spirit') {
            // Boost subtle cyan rim/emissive readability in dark 12F cave
            if (mLow.includes('cloth') || mLow.includes('wing') || mLow.includes('skin') || mLow.includes('imp')) {
              if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
                instMat.emissive.setHex(0x0b3a53);
                instMat.emissiveIntensity = 0.42;
              }
            }
          } else if (spec.mode === 'ice_boss' || spec.mode === 'ice_dragon') {
            if (mLow.includes('glow') || mLow.includes('lava_skin') || mLow.includes('crystal')) {
              instMat.emissiveIntensity = Math.max(1.15, instMat.emissiveIntensity || 1.15);
            } else if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
              instMat.emissive.setHex(0x08283d);
              instMat.emissiveIntensity = 0.30;
            }
          } else if (spec.mode === 'desert_scorpion' || spec.mode === 'mummy' || spec.mode === 'pharaoh') {
            // Mint CC0 static models omit metallicFactor (defaults to 1.0!) -> drop to 0.08 so textures are crisp & bright!
            instMat.metalness = 0.08;
            instMat.roughness = Math.max(0.58, instMat.roughness || 0.65);
          } else if (spec.mode === 'emp_scorpion') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0xe879f9);
              instMat.emissiveIntensity = 1.6;
            }
          } else if (spec.mode === 'amethyst_golem' || spec.mode === 'amethyst_boss') {
            if (mLow.includes('amethyst_core') || mLow.includes('amethyst_crystal')) {
              coreMats.push(instMat);
              instMat.emissiveIntensity = Math.min(1.35, Math.max(0.90, instMat.emissiveIntensity || 1.0));
            } else if (mLow.includes('vein') || mLow.includes('glow')) {
              instMat.emissiveIntensity = Math.min(0.85, instMat.emissiveIntensity || 0.80);
            } else if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0xe879f9);
              instMat.emissiveIntensity = 1.65;
            } else if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
              instMat.emissive.setHex(0x1f0d36);
              instMat.emissiveIntensity = 0.28;
            }
          } else if (spec.mode === 'geode_prop') {
            if (mLow.includes('amethyst')) {
              if (instMat.emissive) instMat.emissive.setHex(0x6b21a8);
              instMat.emissiveIntensity = 0.55;
            }
          }
          else if (spec.mode === 'lava_lizard_mob') {
            instMat.metalness = 0.06;
            instMat.roughness = Math.max(0.55, instMat.roughness || 0.65);
          } else if (spec.mode === 'lava_drake' || spec.mode === 'lava_dragon') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0xf97316);
              instMat.emissiveIntensity = 1.6;
            } else if (mLow.includes('membrane')) {
              if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
                instMat.emissive.setHex(0x451205);
                instMat.emissiveIntensity = 0.45;
              }
            }
          } else if (spec.mode === 'gate_statue') {
            instMat.metalness = 0.14;
            instMat.roughness = Math.max(0.68, instMat.roughness || 0.72);
          } else if (spec.mode === 'gate_boss') {
            if (mLow.includes('gate_core') || mLow.includes('gate_crystal')) {
              coreMats.push(instMat);
              if (instMat.emissive) instMat.emissive.setHex(0xf59e0b);
              instMat.emissiveIntensity = Math.max(1.05, instMat.emissiveIntensity || 1.05);
            } else if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
              instMat.emissive.setHex(0x21170a);
              instMat.emissiveIntensity = 0.25;
            }
          } else if (spec.mode === 'garden_knight') {
            if (mLow.includes('glow')) {
              if (instMat.emissive) instMat.emissive.setHex(0xfde047);
              instMat.emissiveIntensity = 1.35;
            } else if (typeof instMat.metalness === 'number' && instMat.metalness > 0.52) {
              instMat.metalness = 0.48;
              instMat.roughness = Math.max(0.32, instMat.roughness || 0.36);
            }
          } else if (spec.mode === 'garden_treant') {
            if (mLow.includes('blossom_petal')) {
              coreMats.push(instMat);
              if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
                instMat.emissive.setHex(0x521938);
                instMat.emissiveIntensity = 0.32;
              }
            } else if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0xfef08a);
              instMat.emissiveIntensity = 1.65;
            }
          } else if (spec.mode === 'arcane_mob' || spec.mode === 'arcane_boss') {
            if (mLow.includes('arcane_glow_core') || mLow.includes('arcane_crystal') || mLow.includes('arcane_antler') || mLow.includes('arcane_glow_white')) {
              coreMats.push(instMat);
              instMat.emissiveIntensity = Math.max(1.10, instMat.emissiveIntensity || 1.10);
            } else if (mLow.includes('arcane_horn') || mLow.includes('arcane_root')) {
              instMat.emissiveIntensity = Math.max(0.75, instMat.emissiveIntensity || 0.75);
            } else if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
              instMat.emissive.setHex(0x1b1138);
              instMat.emissiveIntensity = 0.32;
            }
          }
          else if (spec.mode === 'mecha_unit' || spec.mode === 'mecha_mid' || spec.mode === 'mecha_boss') {
            if (mLow.includes('glow') || mLow.includes('core') || mLow.includes('visor')) {
              coreMats.push(instMat);
              if (instMat.emissive) instMat.emissive.setHex(0xf97316);
              instMat.emissiveIntensity = Math.max(1.35, instMat.emissiveIntensity || 1.35);
            } else if (typeof instMat.metalness === 'number' && instMat.metalness > 0.50) {
              instMat.metalness = 0.45;
              instMat.roughness = Math.max(0.35, instMat.roughness || 0.40);
            }
          } else if (spec.mode === 'abyss_static' || spec.mode === 'leviathan_static') {
            instMat.metalness = 0.08;
            instMat.roughness = Math.max(0.54, instMat.roughness || 0.62);
            if (spec.mode === 'abyss_static' && !isMidBoss && instMat.color) {
              const vPalette = [0xffffff, 0xd8f8ff, 0xcff5e7, 0xe0e7ff];
              instMat.color.setHex(vPalette[Math.floor(Math.random() * vPalette.length)]);
            }
            if (spec.mode === 'leviathan_static') coreMats.push(instMat);
          } else if (spec.mode === 'samurai' || spec.mode === 'samurai_boss') {
            if (typeof instMat.metalness === 'number' && instMat.metalness > 0.48) {
              instMat.metalness = 0.44;
              instMat.roughness = Math.max(0.36, instMat.roughness || 0.40);
            }
            if (spec.mode === 'samurai_boss' && (mLow.includes('lamellar') || mLow.includes('gilt') || mLow.includes('cloth'))) {
              coreMats.push(instMat);
            }
          } else if (spec.mode === 'storm_spirit' || spec.mode === 'storm_boss' || spec.mode === 'storm_phoenix') {
            if (mLow.includes('eye') || mLow.includes('claw') || mLow.includes('horn') || mLow.includes('wing')) {
              coreMats.push(instMat);
              if (instMat.emissive) instMat.emissive.setHex(0x38bdf8);
              instMat.emissiveIntensity = Math.max(1.25, instMat.emissiveIntensity || 1.25);
            } else if (instMat.emissive && instMat.emissive.getHex() === 0x000000) {
              instMat.emissive.setHex(0x0c2442);
              instMat.emissiveIntensity = 0.36;
            }
          } else if (spec.mode === 'obsidian_knight' || spec.mode === 'crimson_warlord') {
            if (mLow.includes('crimson') || mLow.includes('horn')) {
              coreMats.push(instMat);
              if (instMat.emissive) instMat.emissive.setHex(0x991b1b);
              instMat.emissiveIntensity = spec.mode === 'crimson_warlord' ? 0.95 : 0.42;
            } else if (typeof instMat.metalness === 'number' && instMat.metalness > 0.42) {
              instMat.metalness = 0.38;
              instMat.roughness = Math.max(0.36, instMat.roughness || 0.42);
            }
          } else if (spec.mode === 'moonlight_knight' || spec.mode === 'moonlight_boss') {
            if (mLow.includes('gh_') || mLow.includes('ghost') || mLow.includes('gilt')) {
              coreMats.push(instMat);
              if (instMat.emissive && spec.mode === 'moonlight_boss') {
                instMat.emissive.setHex(0x60a5fa);
                instMat.emissiveIntensity = 0.72;
              }
            }
            if (typeof instMat.metalness === 'number' && instMat.metalness > 0.46) {
              instMat.metalness = 0.42;
              instMat.roughness = Math.max(0.32, instMat.roughness || 0.36);
            }
          }
          else if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon' || spec.mode === 'meshy_warlord' || spec.mode === 'meshy_seraph') {
            if (typeof instMat.metalness === 'number' && instMat.metalness > 0.42) {
              instMat.metalness = 0.38;
              instMat.roughness = Math.max(0.36, instMat.roughness || 0.42);
            }
            if (instMat.emissive) {
              if (instMat.emissive.getHex() === 0x000000) {
                instMat.emissive.setHex(spec.rimHex || 0x38bdf8);
                instMat.emissiveIntensity = spec.rimInt || 0.20;
              } else {
                instMat.emissiveIntensity = Math.min(0.72, Math.max(0.45, (instMat.emissiveIntensity || 0.65) * 0.68));
              }
            }
            coreMats.push(instMat);
          }

          instMat.userData._origEmissiveHex = instMat.emissive ? instMat.emissive.getHex() : 0x000000;
          instMat.userData._origEmissiveInt = typeof instMat.emissiveIntensity === 'number' ? instMat.emissiveIntensity : 1.0;
          matMap.set(origMat, instMat);
          uniqueMats.push(instMat);
        }
        return instMat;
      });
      obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
    }
  });

  // Ground contact shadow + Mid-Boss golden aura ring
  const blobShadow = new THREE.Mesh(new THREE.CircleGeometry(spec.blobR * (isMidBoss && !isBoss ? 1.25 : 1.0), 18), getBlobShadowMat());
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.025;
  blobShadow.name = '__blobShadow';
  wrapper.add(blobShadow);

  // 13F Pharaoh Boss floating sand-vortex ring & glowing turquoise/gold eyes!
  let pharaohRing = null;
  if (spec.mode === 'pharaoh') {
    pharaohRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.85, 28),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );
    pharaohRing.rotation.x = -Math.PI / 2;
    pharaohRing.position.y = 0.05;
    wrapper.add(pharaohRing);

    const eyeGeo = new THREE.SphereGeometry(0.045, 8, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38f9d7 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.08 * scale, 1.56 * scale, 0.14 * scale);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set( 0.08 * scale, 1.56 * scale, 0.14 * scale);
    pivot.add(eyeL, eyeR);
  }

  if (isMidBoss && !isBoss) {
    const rIn = Math.max(0.95, spec.blobR * 0.95);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(rIn, rIn + 0.20, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.036;
    wrapper.add(ring);
  }

  // V21.222: Capture bind-pose rest quaternions for 29F Veiled Seraph robe-safe upper-body clip sanitizer!
  const seraphRestQuats = new Map();
  if (spec.mode === 'meshy_seraph') {
    cloned.traverse((obj) => {
      if (obj && obj.name && obj.quaternion) {
        seraphRestQuats.set(obj.name, obj.quaternion.clone());
      }
    });
  }

  const sanitizeSeraphClipV21222 = (clip, lowName) => {
    if (!clip || !Array.isArray(clip.tracks)) return clip;
    const LOWER_RE = /(upleg|leftleg|rightleg|foot|toebase|thigh|calf|shin|knee)/i;
    const isExtremeClip = lowName === 'running' || lowName === 'charged_ground_slam';
    const qRestTmp = new THREE.Quaternion();
    const qKeyTmp = new THREE.Quaternion();
    const keptTracks = [];

    for (let ti = 0; ti < clip.tracks.length; ti++) {
      const tr = clip.tracks[ti];
      const dotIdx = tr.name.lastIndexOf('.');
      const boneName = dotIdx >= 0 ? tr.name.slice(0, dotIdx) : tr.name;
      const propName = dotIdx >= 0 ? tr.name.slice(dotIdx + 1) : '';
      const lowB = boneName.toLowerCase();

      // 1) Completely strip ALL lower-body bone tracks (legs/feet/toes stay in crisp upright robe pose!)
      if (LOWER_RE.test(lowB)) continue;
      // 2) Strip ALL Hips position/scale tracks (prevents crouch drop & floor penetration of the robe!)
      if (lowB.includes('hips') && (propName === 'position' || propName === 'scale')) continue;

      const clonedTr = tr.clone();
      // 3) Dampen Hips & Spine quaternions toward rest bind pose to eliminate torso/robe folding & wing twist!
      if (propName === 'quaternion' && clonedTr.values && clonedTr.values.length >= 4) {
        let dampToRest = 0;
        if (lowB.includes('hips')) dampToRest = 0.92;
        else if (lowB.endsWith('spine')) dampToRest = 0.76;
        else if (lowB.endsWith('spine1')) dampToRest = 0.68;
        else if (lowB.endsWith('spine2')) dampToRest = 0.54;
        else if (isExtremeClip && (lowB.includes('arm') || lowB.includes('shoulder'))) dampToRest = 0.16;

        if (dampToRest > 0) {
          const restQ = seraphRestQuats.get(boneName);
          if (restQ) {
            qRestTmp.copy(restQ);
            const vals = clonedTr.values;
            for (let k = 0; k < vals.length; k += 4) {
              qKeyTmp.set(vals[k], vals[k + 1], vals[k + 2], vals[k + 3]).normalize();
              qKeyTmp.slerp(qRestTmp, dampToRest).normalize();
              vals[k] = qKeyTmp.x;
              vals[k + 1] = qKeyTmp.y;
              vals[k + 2] = qKeyTmp.z;
              vals[k + 3] = qKeyTmp.w;
            }
          }
        }
      }
      keptTracks.push(clonedTr);
    }
    return new THREE.AnimationClip(`${clip.name}_seraphSafe`, clip.duration, keptTracks);
  };

  // AnimationMixer + clip lookup
  const hasAnims = Array.isArray(asset.animations) && asset.animations.length > 0;
  const mixer = hasAnims ? new THREE.AnimationMixer(cloned) : null;
  const clipsByKey = {};
  const durations = {};
  (asset.animations || []).forEach((cl) => {
    const raw = String(cl.name || '');
    const clean = raw.includes('|') ? raw.split('|').pop() : raw;
    const low = clean.toLowerCase();
    if (low === 'sit') return; // Never use Sit in combat!
    if (!clipsByKey[low] || !raw.includes('|')) {
      clipsByKey[low] = spec.mode === 'meshy_seraph' ? sanitizeSeraphClipV21222(cl, low) : cl;
      durations[low] = Math.max(0.22, cl.duration || 0.8);
    }
  });

  const actionCache = {};
  const getAct = (k) => {
    if (!mixer) return null;
    const lk = String(k || '').toLowerCase();
    if (!clipsByKey[lk]) return null;
    if (!actionCache[lk]) actionCache[lk] = mixer.clipAction(clipsByKey[lk]);
    return actionCache[lk];
  };

  let activeLoco = null;
  let activeOneShot = null;
  let desiredMode = 'idle';
  let desiredSpd = 1.0;
  let wasFlashing = false;
  let procTime = Math.random() * 10.0;

  // Procedural states
  let procAttackType = null;
  let procAttackElapsed = 0;
  let procAttackDur = 0.55;
  let deathProgress = 0;
  let shellGuardActive = false;
  let coreOverloadActive = false;
  // 13F Desert Scorpion sand-ambush emerge animation!
  let emergeTimer = spec.mode === 'desert_scorpion' ? 0.65 : 0.0;

  const pickLocoKey = (mode) => {
    if (spec.mode === 'bat') return clipsByKey.bat_flying ? 'bat_flying' : 'bat_idle';
    if (spec.mode === 'fox' || spec.mode === 'gumiho' || spec.mode === 'frost_wolf') {
      if (mode === 'run') return clipsByKey.run ? 'run' : (clipsByKey.trot ? 'trot' : 'walk');
      if (mode === 'walk') return clipsByKey.trot ? 'trot' : (clipsByKey.walk ? 'walk' : 'idle');
      return 'idle';
    }
    if (spec.mode === 'ice_dragon' || spec.mode === 'lava_dragon' || spec.mode === 'storm_phoenix') {
      if (mode === 'run') return clipsByKey.fly ? 'fly' : (clipsByKey.walk ? 'walk' : 'idle');
      if (mode === 'walk') return clipsByKey.walk ? 'walk' : 'idle';
      return 'idle';
    }
    if (spec.mode === 'spider' || spec.mode === 'arachne' || spec.mode === 'crab' || spec.mode === 'emp_scorpion') {
      return (mode === 'run' || mode === 'walk') && clipsByKey.walk ? 'walk' : 'idle';
    }
    if (spec.mode === 'kraken') return (mode === 'run' || mode === 'walk') && clipsByKey.writhe ? 'writhe' : 'idle';
    if (spec.mode === 'basilisk_alt') return (mode === 'run' || mode === 'walk') && clipsByKey.slither ? 'slither' : 'idle';
    if (spec.mode === 'meshy_seraph') {
      // V21.222 29F Veiled Seraph: NEVER play walking/running leg strides — serene floating hover glide!
      return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
    }
    if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon' || spec.mode === 'meshy_warlord') {
      if (mode === 'charge' || mode === 'sprint') return clipsByKey.running ? 'running' : (clipsByKey.walking ? 'walking' : 'idle');
      if (mode === 'run' || mode === 'walk') {
        if (spec.mode === 'meshy_dragon') return clipsByKey.slow_orc_walk ? 'slow_orc_walk' : 'idle';
        return clipsByKey.slow_orc_walk ? 'slow_orc_walk' : (clipsByKey.walking ? 'walking' : (clipsByKey.running ? 'running' : 'idle'));
      }
      return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
    }
    if (mode === 'run') return clipsByKey.run ? 'run' : (clipsByKey.walk ? 'walk' : 'idle');
    if (mode === 'walk') return clipsByKey.walk ? 'walk' : (clipsByKey.run ? 'run' : 'idle');
    return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
  };

  const playLoco = (mode, speedScale = 1.0) => {
    desiredMode = mode;
    desiredSpd = speedScale;
    if (!mixer || activeOneShot) return;
    const lk = pickLocoKey(mode);
    const target = getAct(lk) || getAct(Object.keys(clipsByKey)[0]);
    if (!target) return;
    target.setLoop(THREE.LoopRepeat, Infinity);
    if (spec.mode === 'bat') {
      target.timeScale = 0.72 * Math.max(0.75, Math.min(1.25, speedScale));
    } else if (spec.mode === 'crab' && lk === 'walk') {
      target.timeScale = speedScale * 1.45;
    } else {
      target.timeScale = mode === 'run' ? speedScale * 1.08 : speedScale * 0.92;
    }
    if (activeLoco === target && target.isRunning()) return;
    if (activeLoco && activeLoco !== target) {
      target.reset().setEffectiveWeight(1).play();
      activeLoco.crossFadeTo(target, 0.14, false);
    } else {
      target.reset().setEffectiveWeight(1).play();
    }
    activeLoco = target;
  };

  const playOneShot = (candidates, targetDur = 0.65, clamp = false) => {
    if (!mixer) return targetDur;
    const picked = candidates.find((c) => clipsByKey[c]);
    if (!picked) return targetDur;
    const nextAct = getAct(picked);
    if (!nextAct) return targetDur;
    const clipDur = durations[picked] || 0.85;
    const speed = clamp ? 1.15 : Math.max(0.55, Math.min(2.4, clipDur / Math.max(0.28, targetDur)));
    if (activeOneShot && activeOneShot !== nextAct) activeOneShot.fadeOut(0.06);
    if (activeLoco) {
      if (clamp) activeLoco.stop();
      else activeLoco.fadeOut(0.08);
      activeLoco = null;
    }
    nextAct.stopFading();
    nextAct.enabled = true;
    nextAct.reset();
    nextAct.setLoop(THREE.LoopOnce, 1);
    nextAct.clampWhenFinished = clamp;
    nextAct.timeScale = speed;
    nextAct.setEffectiveWeight(1).fadeIn(0.06).play();
    activeOneShot = nextAct;
    return clipDur / speed;
  };

  if (spec.hoverY) pivot.position.y = spec.hoverY;
  if (spec.yOffset) cloned.position.y += spec.yOffset;
  playLoco('idle', 1.0);

  const ctrl = {
    key,
    mixer,
    cloned,
    pivot,
    actionType: null,
    actionTimer: 0,
    actionDuration: 0.55,
    hitFlash: 0,
    hitFlinch: 0,
    staggered: false,
    dead: false,

    setShellGuard(flag) {
      shellGuardActive = Boolean(flag);
      uniqueMats.forEach((m) => {
        if (!m.emissive) return;
        if (shellGuardActive) {
          m.emissive.setHex(0x0ea5e9);
          m.emissiveIntensity = 0.55;
        } else {
          m.emissive.setHex(m.userData._origEmissiveHex || 0x000000);
          m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0;
        }
      });
    },

    setCoreOverload(flag) {
      coreOverloadActive = Boolean(flag);
      if (!coreOverloadActive) {
        coreMats.forEach((m) => {
          if (m.emissive) m.emissive.setHex(m.userData._origEmissiveHex || 0x000000);
          m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0;
        });
      }
    },

    setLocomotion(mode, speedScale = 1.0) {
      if (this.dead) return;
      playLoco(mode, speedScale);
    },

    triggerAttack(variant = 0, targetDur = 0.62) {
      if (this.dead) return null;
      const durReq = Math.max(0.38, targetDur || 0.62);
      let dur = durReq;

      if (spec.mode === 'fox' || spec.mode === 'gumiho' || spec.mode === 'frost_wolf') {
        dur = playOneShot(['bark'], durReq, false);
        procAttackType = (spec.mode === 'gumiho' && variant === 1) ? 'tail_spin' : 'bark_lunge';
        procAttackElapsed = 0; procAttackDur = Math.max(durReq, dur);
      } else if (spec.mode === 'slime') {
        procAttackType = 'slime_lunge'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'mushroom') {
        procAttackType = 'headbutt'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'mecha_unit' || spec.mode === 'mecha_boss') {
        dur = playOneShot(['attack'], Math.max(0.55, Math.min(1.15, durReq)), false);
        if (spec.mode === 'mecha_boss' && variant === 1) { procAttackType = 'gear_spin'; procAttackElapsed = 0; procAttackDur = Math.max(0.85, durReq); }
      } else if (spec.mode === 'abyss_static' || spec.mode === 'leviathan_static') {
        procAttackType = spec.mode === 'leviathan_static' ? (variant === 1 ? 'gear_spin' : 'headbutt') : 'knight_thrust';
        procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'basilisk_alt') {
        dur = playOneShot(variant === 3 ? ['hiss', 'strike'] : ['strike', 'hiss'], durReq, false);
      } else if (spec.mode === 'storm_spirit') {
        playOneShot(['run', 'walk'], durReq, false);
        procAttackType = 'spirit_cast'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'storm_phoenix') {
        dur = playOneShot(['peck', 'call', 'fly'], durReq, false);
      } else if (spec.mode === 'meshy_warlord') {
        // V21.222 28F Infernal Warlord — 4 distinct pack animations for 4 patterns!
        const wClips = variant === 0
          ? ['walking', 'charged_ground_slam']
          : (variant === 1
              ? ['charged_ground_slam', 'shouting_angrily']
              : (variant === 2 ? ['running', 'walking'] : ['shouting_angrily', 'charged_ground_slam']));
        dur = playOneShot(wClips, Math.max(0.62, Math.min(2.15, durReq)), false);
        if (variant === 0) { procAttackType = 'cross_cleave'; procAttackElapsed = 0; procAttackDur = Math.max(0.55, Math.min(1.05, durReq)); }
      } else if (spec.mode === 'meshy_seraph') {
        // V21.222 29F Veiled Seraph — 4 distinct UPPER-BODY-FILTERED pack animations (zero robe distortion!)
        const sClips = variant === 0
          ? ['walking', 'idle']
          : (variant === 1
              ? ['charged_ground_slam', 'shouting_angrily']
              : (variant === 2 ? ['running', 'walking'] : ['shouting_angrily', 'idle']));
        dur = playOneShot(sClips, Math.max(0.62, Math.min(2.25, durReq)), false);
        procAttackType = variant === 0
          ? 'seraph_thrust'
          : (variant === 1 ? 'seraph_judgment_cast' : (variant === 2 ? 'seraph_wing_glide' : 'seraph_full_moon'));
        procAttackElapsed = 0;
        procAttackDur = Math.max(0.55, Math.min(2.25, durReq));
      } else if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon') {
        dur = playOneShot(variant === 3 ? ['shouting_angrily', 'charged_ground_slam'] : ['charged_ground_slam', 'shouting_angrily'], Math.max(0.65, Math.min(1.65, durReq)), false);
      } else if (spec.mode === 'bog_boss' || spec.mode === 'fishman' || spec.mode === 'ice_boss' || spec.mode === 'amethyst_golem' || spec.mode === 'amethyst_boss' || spec.mode === 'lava_drake' || spec.mode === 'lava_dragon' || spec.mode === 'gate_boss' || spec.mode === 'garden_treant' || spec.mode === 'arcane_mob' || spec.mode === 'arcane_boss' || spec.mode === 'storm_boss') {
        dur = playOneShot(variant === 3 ? ['roar', 'attack'] : ['attack', 'roar'], durReq, false);
      } else if (spec.mode === 'ice_dragon') {
        dur = playOneShot(variant === 3 ? ['roar', 'attack'] : ['attack', 'roar'], durReq, false);
      } else if (spec.mode === 'ice_spirit') {
        playOneShot(['run', 'walk'], durReq, false);
        procAttackType = 'spirit_cast'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'bat') {
        dur = playOneShot(['bat_attack', 'bat_flying'], durReq, false);
        procAttackType = 'bat_swoop'; procAttackElapsed = 0; procAttackDur = Math.max(0.50, durReq);
      } else if (spec.mode === 'spider') {
        playOneShot(['walk'], durReq, false);
        procAttackType = 'spider_lunge'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'arachne') {
        dur = playOneShot(variant === 1 ? ['threat'] : ['threat', 'walk'], durReq, false);
        procAttackType = 'spider_lunge'; procAttackElapsed = 0; procAttackDur = Math.max(durReq, 0.55);
      } else if (spec.mode === 'crab') {
        dur = playOneShot(['snap', 'walk'], durReq, false);
        procAttackType = 'crab_snap'; procAttackElapsed = 0; procAttackDur = Math.max(durReq, 0.55);
      } else if (spec.mode === 'static_crab' || spec.mode === 'desert_scorpion') {
        procAttackType = variant === 1 ? 'crab_sweep_l' : (variant === 2 ? 'crab_sweep_r' : 'crab_slam');
        procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'emp_scorpion') {
        dur = playOneShot(['strike', 'walk'], durReq, false);
      } else if (spec.mode === 'mummy') {
        procAttackType = 'mummy_lunge'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'pharaoh') {
        procAttackType = 'pharaoh_cast'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'kraken') {
        dur = playOneShot(variant === 2 ? ['rise', 'attack'] : ['attack', 'writhe'], durReq, false);
      } else if (spec.mode === 'lava_lizard_mob') {
        procAttackType = 'bark_lunge'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'gate_statue') {
        procAttackType = 'headbutt'; procAttackElapsed = 0; procAttackDur = durReq;
      } else if (spec.mode === 'knight' || spec.mode === 'garden_knight' || spec.mode === 'mecha_mid' || spec.mode === 'samurai' || spec.mode === 'samurai_boss' || spec.mode === 'obsidian_knight' || spec.mode === 'crimson_warlord' || spec.mode === 'moonlight_knight' || spec.mode === 'moonlight_boss') {
        playOneShot(['run', 'walk'], durReq, false);
        procAttackType = variant === 1 ? 'knight_slash_l' : (variant === 2 ? 'knight_thrust' : 'knight_slash_r');
        procAttackElapsed = 0; procAttackDur = durReq;
      }

      this.actionType = 'attack';
      this.actionDuration = dur;
      this.actionTimer = dur;
      return { variant, duration: dur };
    },

    triggerWindup(dur = 0.85) {
      if (this.dead) return;
      const d = Math.max(0.45, dur || 0.85);
      if (spec.mode === 'arachne') playOneShot(['threat'], d, false);
      else if (spec.mode === 'fox' || spec.mode === 'gumiho' || spec.mode === 'frost_wolf') playOneShot(['bark'], d, false);
      else if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon' || spec.mode === 'meshy_warlord' || spec.mode === 'meshy_seraph') playOneShot(['shouting_angrily', 'charged_ground_slam'], Math.min(2.2, Math.max(0.85, d)), false);
      else if (spec.mode === 'bog_boss' || spec.mode === 'fishman' || spec.mode === 'ice_boss' || spec.mode === 'ice_dragon' || spec.mode === 'amethyst_golem' || spec.mode === 'amethyst_boss' || spec.mode === 'lava_drake' || spec.mode === 'lava_dragon' || spec.mode === 'gate_boss' || spec.mode === 'garden_treant' || spec.mode === 'arcane_mob' || spec.mode === 'arcane_boss' || spec.mode === 'storm_boss') playOneShot(['roar', 'attack'], d, false);
      else if (spec.mode === 'emp_scorpion') playOneShot(['strike'], d, false);
      else if (spec.mode === 'kraken') playOneShot(['rise', 'writhe'], d, false);
      else if (spec.mode === 'crab') playOneShot(['snap'], d, false);
      else if (spec.mode === 'pharaoh') { procAttackType = 'pharaoh_cast'; procAttackElapsed = 0; procAttackDur = d; }
      else { procAttackType = 'windup_coil'; procAttackElapsed = 0; procAttackDur = d; }
      this.actionType = 'windup';
      this.actionDuration = d;
      this.actionTimer = d;
    },

    triggerRoar(dur = 1.15) {
      if (this.dead) return;
      const d = Math.max(0.65, dur || 1.15);
      if (spec.mode === 'fox' || spec.mode === 'gumiho' || spec.mode === 'frost_wolf') playOneShot(['bark'], d, false);
      else if (spec.mode === 'arachne') playOneShot(['threat'], d, false);
      else if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon' || spec.mode === 'meshy_warlord' || spec.mode === 'meshy_seraph') playOneShot(['shouting_angrily', 'charged_ground_slam'], Math.min(2.2, Math.max(0.85, d)), false);
      else if (spec.mode === 'bog_boss' || spec.mode === 'fishman' || spec.mode === 'ice_boss' || spec.mode === 'ice_dragon' || spec.mode === 'amethyst_golem' || spec.mode === 'amethyst_boss' || spec.mode === 'lava_drake' || spec.mode === 'lava_dragon' || spec.mode === 'gate_boss' || spec.mode === 'garden_treant' || spec.mode === 'arcane_mob' || spec.mode === 'arcane_boss' || spec.mode === 'storm_boss') playOneShot(['roar', 'attack'], d, false);
      else if (spec.mode === 'kraken') playOneShot(['rise'], d, false);
      else if (spec.mode === 'pharaoh') { procAttackType = 'pharaoh_cast'; procAttackElapsed = 0; procAttackDur = d; }
      else { procAttackType = 'windup_coil'; procAttackElapsed = 0; procAttackDur = d; }
      this.actionType = 'roar';
      this.actionDuration = d;
      this.actionTimer = d;
    },
    triggerSpecialMotion(type = 'whirl_slash', targetDur = 0.95) {
      if (this.dead) return;
      const d = Math.max(0.45, Number(targetDur) || 0.95);
      this.actionType = 'attack';
      this.actionTimer = d;
      if (spec.mode === 'meshy_boss' || spec.mode === 'meshy_dragon' || spec.mode === 'meshy_warlord' || spec.mode === 'meshy_seraph') {
        playOneShot(type === 'sky_cast' ? ['shouting_angrily', 'charged_ground_slam'] : ['charged_ground_slam', 'shouting_angrily'], Math.max(0.65, d), false);
      } else if (type === 'leap_slam' || type === 'tremor_stomp') playOneShot(['attack', 'roar', 'run'], d, false);
      else if (type === 'sky_cast') playOneShot(['roar', 'fly', 'attack'], d, false);
      else playOneShot(['attack', 'run', 'roar'], d, false);
      procAttackType = type;
      procAttackElapsed = 0;
      procAttackDur = d;
    },

    triggerHit() {
      if (this.dead) return;
      this.hitFlash = 0.14;
      this.hitFlinch = 0.12;
    },

    triggerDeath() {
      if (this.dead) return;
      this.dead = true;
      deathProgress = 0;
      if (clipsByKey.die || clipsByKey.bat_die) {
        playOneShot(['die', 'bat_die'], 1.1, true);
      }
    },

    update(dt = 0.016) {
      const safeDt = Math.min(0.06, Math.max(0.001, dt || 0.016));
      procTime += safeDt;

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - safeDt);
        if (this.actionTimer <= 0 && !this.dead) {
          if (activeOneShot) { activeOneShot.fadeOut(0.10); activeOneShot = null; }
          this.actionType = null;
          playLoco(desiredMode, desiredSpd);
        }
      }

      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - safeDt);
        if (!wasFlashing) {
          wasFlashing = true;
          uniqueMats.forEach((m) => {
            if (m.emissive) m.emissive.setHex(0x521818);
            m.emissiveIntensity = 0.42;
          });
        }
      } else if (wasFlashing) {
        wasFlashing = false;
        uniqueMats.forEach((m) => {
          if (!m.emissive) return;
          if (shellGuardActive) { m.emissive.setHex(0x0ea5e9); m.emissiveIntensity = 0.55; }
          else { m.emissive.setHex(m.userData._origEmissiveHex || 0x000000); m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0; }
        });
      }

      // Boss Core / Petal Overload pulsing glow (16F magenta, 20F amber, 21F sakura pink, 22F arcane indigo)!
      if (coreOverloadActive && coreMats.length > 0 && !this.dead) {
        const pulse = 0.46 + Math.sin(procTime * 8.0) * 0.20;
        const glowHex = spec.rimHex || ({ gate_boss: 0xf59e0b, mecha_boss: 0xf97316, garden_treant: 0xf472b6, samurai_boss: 0xf472b6, arcane_boss: 0x818cf8, storm_boss: 0x38bdf8, crimson_warlord: 0xef4444, moonlight_boss: 0x93c5fd, leviathan_static: 0x06b6d4 })[spec.mode] || 0xf0abfc;
        coreMats.forEach((m) => {
          if (m.emissive) m.emissive.setHex(glowHex);
          m.emissiveIntensity = pulse;
        });
      }

      let px = 0, py = spec.hoverY || 0, pz = 0;
      let rx = 0, ry = 0, rz = 0;
      let sx = 1, sy = 1, sz = 1;

      if (pharaohRing) {
        pharaohRing.rotation.z = procTime * 1.8;
        pharaohRing.material.opacity = this.dead ? 0 : (0.34 + Math.sin(procTime * 3.5) * 0.14);
      }

      if (this.dead) {
        deathProgress = Math.min(1, deathProgress + safeDt * 1.45);
        const e = deathProgress * deathProgress;
        if (spec.mode === 'slime' || spec.mode === 'mummy' || spec.mode === 'pharaoh' || spec.mode === 'desert_scorpion') {
          // Melt / Collapse into sand!
          sy = Math.max(0.06, 1 - e * 0.94);
          sx = 1 + e * 0.45;
          sz = 1 + e * 0.45;
          py = (spec.hoverY || 0) * (1 - e);
        } else if (spec.mode === 'ice_spirit') {
          const s = Math.max(0.05, 1 - e);
          sx = s; sy = s; sz = s;
          ry = e * Math.PI * 2;
          py = (spec.hoverY || 0) * (1 - e);
        } else if (spec.mode === 'gate_statue') {
          sy = Math.max(0.08, 1 - e * 0.92); sx = 1 + e * 0.28; sz = 1 + e * 0.28; rx = e * 0.35;
        } else if (spec.mode === 'spider' || spec.mode === 'arachne' || spec.mode === 'crab' || spec.mode === 'static_crab' || spec.mode === 'emp_scorpion' || spec.mode === 'lava_lizard_mob') {
          rz = e * Math.PI;
          py = e * 0.35;
          sy = Math.max(0.45, 1 - e * 0.50);
        } else if (!clipsByKey.die && !clipsByKey.bat_die) {
          rz = e * (Math.PI * 0.48);
          py = (spec.hoverY || 0) * (1 - e) - e * 0.25;
        }
      } else {
        const isMoving = desiredMode === 'walk' || desiredMode === 'run';

        // 13F Desert Scorpion sand-ambush emerge!
        if (emergeTimer > 0) {
          emergeTimer = Math.max(0, emergeTimer - safeDt);
          const ep = emergeTimer / 0.65;
          py -= ep * 1.35;
          rx -= ep * 0.45;
        }

        if (spec.mode === 'slime') {
          if (isMoving) {
            const hop = Math.abs(Math.sin(procTime * 6.8));
            py += hop * 0.42; sy = 0.78 + hop * 0.44;
            const xz = 1.0 / Math.sqrt(sy); sx = xz; sz = xz;
          } else {
            const w = Math.sin(procTime * 3.2) * 0.08;
            sy = 1 + w; sx = 1 - w * 0.5; sz = 1 - w * 0.5;
          }
        } else if (spec.mode === 'mushroom') {
          if (isMoving) { rz = Math.sin(procTime * 9.5) * 0.16; py += Math.abs(Math.sin(procTime * 9.5)) * 0.14; }
          else { sy = 1 + Math.sin(procTime * 2.8) * 0.04; }
        } else if (spec.mode === 'bat') {
          py = (spec.hoverY || 1.45) + Math.sin(procTime * 4.4) * 0.18;
        } else if (spec.mode === 'ice_spirit' || spec.mode === 'storm_spirit' || spec.mode === 'abyss_static') {
          py = (spec.hoverY || 0.25) + Math.sin(procTime * 3.2) * 0.14;
          if (isMoving) rx += 0.18;
        } else if (spec.mode === 'pharaoh') {
          py = (spec.hoverY || 0.42) + Math.sin(procTime * 2.4) * 0.18;
          rz = Math.sin(procTime * 1.6) * 0.05;
        } else if (spec.mode === 'meshy_seraph') {
          // V21.222 29F Veiled Seraph: Smooth hovering angelic glide (never walks, robe stays cleanly above floor!)
          const baseH = spec.hoverY || 0.36;
          py = baseH + Math.sin(procTime * 2.2) * 0.14;
          rz = Math.sin(procTime * 1.5) * 0.032;
          if (isMoving) {
            rx += 0.085;
            py += 0.06;
          }
        } else if (spec.mode === 'mummy') {
          if (isMoving) {
            rz = Math.sin(procTime * 5.8) * 0.13;
            rx = 0.08 + Math.sin(procTime * 11.6) * 0.05;
            py += Math.abs(Math.sin(procTime * 5.8)) * 0.09;
          } else {
            rz = Math.sin(procTime * 2.0) * 0.04;
          }
        } else if (spec.mode === 'lava_lizard_mob') {
          if (isMoving) { ry = Math.sin(procTime * 10.5) * 0.16; rz = Math.sin(procTime * 10.5) * 0.08; py += Math.abs(Math.sin(procTime * 10.5)) * 0.06; }
          else { sy = 1 + Math.sin(procTime * 3.0) * 0.04; }
        } else if (spec.mode === 'leviathan_static') {
          ry = Math.sin(procTime * (isMoving ? 4.2 : 1.8)) * (isMoving ? 0.22 : 0.08);
          py += Math.sin(procTime * 2.5) * 0.14;
        } else if (spec.mode === 'gate_statue') {
          if (isMoving) { const hop = Math.abs(Math.sin(procTime * 5.2)); py += hop * 0.34; rx = hop * 0.12; }
        } else if (spec.mode === 'crab') {
          ry = isMoving && !activeOneShot ? (Math.PI * 0.48) : 0;
        } else if (spec.mode === 'static_crab' || spec.mode === 'desert_scorpion') {
          if (shellGuardActive) { sy = 0.80; sx = 1.08; sz = 1.08; }
          else if (isMoving) { rz = Math.sin(procTime * 7.5) * 0.09; py += Math.abs(Math.sin(procTime * 7.5)) * 0.11; }
          else { sy = 1 + Math.sin(procTime * 2.4) * 0.03; }
        }

        if (procAttackType) {
          procAttackElapsed += safeDt;
          const p = Math.min(1, procAttackElapsed / Math.max(0.01, procAttackDur));
          if (procAttackType === 'gear_spin') {
            ry += p * Math.PI * 4.0;
          } else if (procAttackType === 'tail_spin') {
            ry += p * Math.PI * 4.0; py += Math.sin(p * Math.PI) * 0.25;
          } else if (procAttackType === 'bark_lunge' || procAttackType === 'spider_lunge') {
            const lunge = Math.sin(p * Math.PI);
            pz += lunge * (isBoss ? 0.85 : 0.55);
            rx += p < 0.35 ? -lunge * 0.26 : lunge * 0.18;
          } else if (procAttackType === 'slime_lunge') {
            const s = Math.sin(p * Math.PI);
            pz += s * 0.72; py += s * 0.45; sz = 1 + s * 0.35; sy = 1 - s * 0.18;
          } else if (procAttackType === 'headbutt') {
            if (p < 0.35) { rx -= (p / 0.35) * 0.35; pz -= (p / 0.35) * 0.20; }
            else { const hit = Math.sin(((p - 0.35) / 0.65) * Math.PI); rx += hit * 0.62; pz += hit * 0.65; }
          } else if (procAttackType === 'bat_swoop') {
            const dip = Math.sin(p * Math.PI); py -= dip * 0.92; pz += dip * 0.65; rx += dip * 0.35;
          } else if (procAttackType === 'spirit_cast') {
            const sw = Math.sin(p * Math.PI); py += sw * 0.32; pz += sw * 0.45; rx += sw * 0.25;
          } else if (procAttackType === 'mummy_lunge') {
            const sw = Math.sin(p * Math.PI); pz += sw * 0.62; rx += sw * 0.42;
          } else if (procAttackType === 'pharaoh_cast') {
            const sw = Math.sin(p * Math.PI); py += sw * 0.85; ry += p * Math.PI * 2.0;
          } else if (procAttackType === 'crab_slam') {
            const hop = Math.sin(p * Math.PI);
            py += hop * (isBoss ? 0.95 : 0.65);
            rx += p < 0.45 ? -hop * 0.30 : hop * 0.32;
            pz += hop * 0.55;
          } else if (procAttackType === 'crab_sweep_l' || procAttackType === 'crab_sweep_r') {
            const dir = procAttackType === 'crab_sweep_l' ? 1 : -1;
            const sw = Math.sin(p * Math.PI);
            ry += dir * sw * 0.95; pz += sw * 0.42;
          } else if (procAttackType === 'knight_slash_r' || procAttackType === 'knight_slash_l') {
            const dir = procAttackType === 'knight_slash_r' ? -1 : 1;
            const sw = Math.sin(p * Math.PI);
            ry += dir * ((p - 0.45) * 1.45) * sw; pz += sw * 0.65; rx += sw * 0.20;
          } else if (procAttackType === 'knight_thrust') {
            const sw = Math.sin(p * Math.PI); pz += sw * 0.95; rx += sw * 0.24;
          } else if (procAttackType === 'leap_slam') {
            if (p < 0.25) {
              const q = p / 0.25; sy *= (1 - q * 0.18); sx *= (1 + q * 0.14); sz *= (1 + q * 0.14); rx -= q * 0.26;
            } else if (p < 0.80) {
              const q = (p - 0.25) / 0.55;
              py += Math.sin(q * Math.PI) * (isBoss ? 1.85 : 1.05);
              rx += Math.sin(q * Math.PI) * 0.34;
              pz += Math.sin(q * Math.PI) * 0.45;
            } else {
              const q = (p - 0.80) / 0.20;
              const sq = Math.sin(q * Math.PI);
              sy *= (1 - sq * 0.24); sx *= (1 + sq * 0.22); sz *= (1 + sq * 0.22);
            }
          } else if (procAttackType === 'whirl_slash') {
            const s = Math.sin(p * Math.PI);
            ry += p * Math.PI * 4.0;
            py += s * (isBoss ? 0.52 : 0.26);
            rz += Math.sin(p * Math.PI * 4.0) * 0.16;
          } else if (procAttackType === 'cross_cleave') {
            const dir = p < 0.5 ? -1 : 1;
            const subP = p < 0.5 ? (p * 2.0) : ((p - 0.5) * 2.0);
            const sw = Math.sin(subP * Math.PI);
            ry += dir * ((subP - 0.45) * 1.75) * sw;
            pz += sw * 0.65;
            rx += sw * 0.24;
          } else if (procAttackType === 'sky_cast') {
            const s = Math.sin(p * Math.PI);
            py += s * (isBoss ? 1.25 : 0.65);
            rx -= s * 0.24;
            const pulse = 1 + Math.sin(p * Math.PI * 6.0) * 0.06;
            sx *= pulse; sy *= pulse; sz *= pulse;
          } else if (procAttackType === 'tremor_stomp') {
            if (p < 0.48) {
              const q = p / 0.48; py += q * (isBoss ? 0.95 : 0.52); rx -= q * 0.34;
            } else {
              const q = (p - 0.48) / 0.52;
              const sq = Math.sin(q * Math.PI);
              rx += sq * 0.38; sy *= (1 - sq * 0.22); sx *= (1 + sq * 0.18); sz *= (1 + sq * 0.18);
            }
          } else if (procAttackType === 'windup_coil') {
            const c = Math.sin(p * Math.PI);
            sy *= (1 - c * 0.16); sx *= (1 + c * 0.12); sz *= (1 + c * 0.12);
            rx -= c * 0.22; pz -= c * 0.22;
          } else if (procAttackType === 'seraph_thrust') {
            // Smooth forward glide spear thrust — ZERO squash, robe stays elevated & upright!
            const sw = Math.sin(p * Math.PI);
            pz += sw * 0.55;
            py += sw * 0.14;
            rx += sw * 0.08;
          } else if (procAttackType === 'seraph_judgment_cast') {
            // Serene angelic rise for Lunar Judgment — never dips toward floor!
            const sw = Math.sin(p * Math.PI);
            py += sw * 0.58;
            rx -= sw * 0.09;
          } else if (procAttackType === 'seraph_wing_glide') {
            // Forward banking wing-sweep glide — gentle lean, level robe!
            const sw = Math.sin(p * Math.PI);
            py += sw * 0.28;
            pz += sw * 0.48;
            rx += sw * 0.10;
            ry += Math.sin(p * Math.PI * 2.0) * 0.16;
          } else if (procAttackType === 'seraph_full_moon') {
            // Elevated levitation chant for Full Moon Sanctum!
            const sw = Math.sin(p * Math.PI);
            py += sw * 0.68;
            rz += Math.sin(p * Math.PI * 3.0) * 0.04;
          }
          if (p >= 1) procAttackType = null;
        }

        if (this.hitFlinch > 0) {
          this.hitFlinch = Math.max(0, this.hitFlinch - safeDt);
          pz -= Math.sin((this.hitFlinch / 0.12) * Math.PI) * (isBoss ? 0.18 : 0.11);
        }
      }

      pivot.position.set(px, py, pz);
      pivot.rotation.set(rx, ry, rz);
      pivot.scale.set(sx, sy, sz);

      if (mixer) mixer.update(safeDt);

      if ((spec.mode === 'knight' || spec.mode === 'garden_knight' || spec.mode === 'mecha_mid' || spec.mode === 'samurai' || spec.mode === 'samurai_boss' || spec.mode === 'obsidian_knight' || spec.mode === 'crimson_warlord' || spec.mode === 'moonlight_knight' || spec.mode === 'moonlight_boss') && procAttackType && !this.dead) {
        const p = Math.min(1, procAttackElapsed / Math.max(0.01, procAttackDur));
        const sw = Math.sin(p * Math.PI);
        const dir = procAttackType === 'knight_slash_l' ? 1 : -1;
        if (knightBones.chest) knightBones.chest.rotation.y += dir * sw * 0.85;
        if (knightBones.spine) knightBones.spine.rotation.x += sw * 0.34;
        if (knightBones.armR) knightBones.armR.rotation.x -= sw * 1.15;
        if (knightBones.armL) knightBones.armL.rotation.x -= sw * 0.55;
      }
    }
  };

  wrapper.userData = {
    glbKey: key,
    animCtrl: ctrl,
    isBatchAGlb: true
  };
  return wrapper;
}

// ==============================================================================
// 4. PERSISTENT GROUND HAZARD ZONES (5F POISON / 7F MIASMA / 10F FLAME / 11F ICE SLOW)
// ==============================================================================
export function createBatchAHazardManager(scene) {
  const zones = [];

  function spawnZone({
    x, z, radius = 3.2, duration = 5.0, tickInterval = 0.65, tickDmg = 40,
    color = 0x84cc16, coreColor = 0x4ade80, element = 'poison', label = '독 장판',
    slowDur = 0, slowLabel = '❄️ 빙결 둔화!'
  }) {
    const grp = new THREE.Group();
    grp.position.set(x, 0.05, z);

    const discMat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), discMat);
    disc.rotation.x = -Math.PI / 2;
    grp.add(disc);

    const ringMat = new THREE.MeshBasicMaterial({
      color: coreColor, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(0.1, radius - 0.22), radius, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    grp.add(ring);

    scene.add(grp);
    zones.push({
      grp, disc, ring, discMat, ringMat,
      x, z, radius,
      timer: duration, maxDur: duration,
      tickInterval, tickAccum: 0.22,
      tickDmg, element, label,
      slowDur, slowLabel
    });
  }

  function update(dt, player, allies, onDamagePlayer, onDamageAlly, onSlowPlayer = null) {
    for (let i = zones.length - 1; i >= 0; i--) {
      const zn = zones[i];
      zn.timer -= dt;
      if (zn.timer <= 0) {
        scene.remove(zn.grp);
        zn.disc.geometry.dispose();
        zn.ring.geometry.dispose();
        zn.discMat.dispose();
        zn.ringMat.dispose();
        zones.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, zn.timer / 0.6);
      const pulse = 0.85 + Math.sin(performance.now() * 0.008 + i) * 0.15;
      zn.discMat.opacity = 0.30 * fade * pulse;
      zn.ringMat.opacity = 0.72 * fade;

      zn.tickAccum -= dt;
      if (zn.tickAccum <= 0) {
        zn.tickAccum = zn.tickInterval;
        if (player && !player.downed && Math.hypot(player.x - zn.x, player.z - zn.z) <= zn.radius) {
          if (zn.tickDmg > 0 && typeof onDamagePlayer === 'function') onDamagePlayer(zn.tickDmg, zn.element, zn.label);
          if (zn.slowDur > 0 && typeof onSlowPlayer === 'function') onSlowPlayer(zn.slowDur, zn.slowLabel);
        }
        if (zn.tickDmg > 0 && Array.isArray(allies)) {
          allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - zn.x, a.z - zn.z) <= zn.radius) {
              if (typeof onDamageAlly === 'function') onDamageAlly(a, Math.round(zn.tickDmg * 0.65));
            }
          });
        }
      }
    }
  }

  function clear() {
    while (zones.length > 0) {
      const zn = zones.pop();
      scene.remove(zn.grp);
      zn.disc.geometry.dispose();
      zn.ring.geometry.dispose();
      zn.discMat.dispose();
      zn.ringMat.dispose();
    }
  }

  return { spawnZone, update, clear };
}

// ==============================================================================
// 5. THEMED ARENA PROP OVERLAYS FOR 5F · 7F · 8F · 10F · 11F · 12F · 13F · 16F
//    (16F dynamically instances `amethyst_geode_prop.glb` + 3 Boss cover pillars!)
// ==============================================================================
export function createBatchAArenaProps(scene) {
  const groups = {};
  const dummy = new THREE.Object3D();

  // 5F Swamp Mushrooms (arch 13)
  {
    const g5 = new THREE.Group(); g5.visible = false;
    const count = 24;
    const stemInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 1.3, 7), new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 }), count);
    const capInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 0.65, 9), new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.45, roughness: 0.72 }), count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.08;
      const r = 14.8 + (i % 4) * 1.3; const sc = 0.85 + (i % 5) * 0.28;
      dummy.position.set(Math.cos(a) * r, 0.65 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc, sc); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      stemInst.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 1.45 * sc; dummy.updateMatrix(); capInst.setMatrixAt(i, dummy.matrix);
    }
    stemInst.instanceMatrix.needsUpdate = true; capInst.instanceMatrix.needsUpdate = true;
    g5.add(stemInst, capInst); scene.add(g5); groups[13] = g5;
  }

  // 7F Limestone Cavern Stalactites (arch 14)
  {
    const g7 = new THREE.Group(); g7.visible = false;
    const count = 28;
    const rockInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.85, 4.4, 6), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 }), count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2; const r = 15.2 + (i % 3) * 1.4; const sc = 0.8 + (i % 4) * 0.35;
      dummy.position.set(Math.cos(a) * r, 2.0 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc, sc); dummy.rotation.set((i % 2 === 0 ? 0.08 : -0.06), a, 0); dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true; g7.add(rockInst); scene.add(g7); groups[14] = g7;
  }

  // 8F Coral Lagoon (arch 15)
  {
    const g8 = new THREE.Group(); g8.visible = false;
    const waterMesh = new THREE.Mesh(new THREE.RingGeometry(11.5, 24.5, 40), new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0e7490, emissiveIntensity: 0.25, transparent: true, opacity: 0.42, roughness: 0.25, depthWrite: false }));
    waterMesh.rotation.x = -Math.PI / 2; waterMesh.position.y = 0.04; g8.add(waterMesh);
    const count = 20;
    const coralInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.95, 0), new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.78 }), count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.15; const r = 14.8 + (i % 3) * 1.6; const sc = 0.75 + (i % 4) * 0.32;
      dummy.position.set(Math.cos(a) * r, 0.55 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc * 1.25, sc); dummy.rotation.set(i, a, i * 0.5); dummy.updateMatrix();
      coralInst.setMatrixAt(i, dummy.matrix);
    }
    coralInst.instanceMatrix.needsUpdate = true; g8.add(coralInst); scene.add(g8); groups[15] = g8;
  }

  // 10F Crimson Gate Fortress (arch 16)
  {
    const g10 = new THREE.Group(); g10.visible = false;
    const count = 12;
    const pillarInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 7.6, 1.5), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, metalness: 0.12 }), count);
    const bannerInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 3.6), new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.7 }), count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2; const r = 16.0;
      const px = Math.cos(a) * r, pz = Math.sin(a) * r;
      dummy.position.set(px, 3.8, pz); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, -a, 0); dummy.updateMatrix(); pillarInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(Math.cos(a) * (r - 0.82), 4.2, Math.sin(a) * (r - 0.82)); dummy.rotation.set(0, Math.atan2(-px, -pz), 0); dummy.updateMatrix(); bannerInst.setMatrixAt(i, dummy.matrix);
    }
    pillarInst.instanceMatrix.needsUpdate = true; bannerInst.instanceMatrix.needsUpdate = true;
    g10.add(pillarInst, bannerInst); scene.add(g10); groups[16] = g10;
  }

  // 11F Snow Canyon: Snow floor contrast patch, Snow-Covered Pines, Ice Pillars & Frozen Stream (arch 17)
  {
    const g11 = new THREE.Group(); g11.visible = false;
    const snowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(21.0, 44),
      new THREE.MeshStandardMaterial({ color: 0xdcebf7, roughness: 0.90, metalness: 0.02 })
    );
    snowDisc.rotation.x = -Math.PI / 2; snowDisc.position.y = 0.02; g11.add(snowDisc);
    const icePatch = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 11.5, 36),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x1e3a8a, emissiveIntensity: 0.16, transparent: true, opacity: 0.34, roughness: 0.18, depthWrite: false })
    );
    icePatch.rotation.x = -Math.PI / 2; icePatch.position.y = 0.035; g11.add(icePatch);

    const count = 22;
    const pineInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.45, 4.6, 7), new THREE.MeshStandardMaterial({ color: 0xe2effa, roughness: 0.85 }), count);
    const iceColInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.15, 0), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.38, roughness: 0.25 }), 12);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2; const r = 15.6 + (i % 3) * 1.4; const sc = 0.9 + (i % 4) * 0.28;
      dummy.position.set(Math.cos(a) * r, 2.2 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc, sc); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      pineInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.25; const r = 14.6 + (i % 2) * 1.5;
      dummy.position.set(Math.cos(a) * r, 1.8, Math.sin(a) * r); dummy.scale.set(0.85, 2.4, 0.85); dummy.rotation.set(0.1, a, -0.1); dummy.updateMatrix();
      iceColInst.setMatrixAt(i, dummy.matrix);
    }
    pineInst.instanceMatrix.needsUpdate = true; iceColInst.instanceMatrix.needsUpdate = true;
    g11.add(pineInst, iceColInst); scene.add(g11); groups[17] = g11;
  }

  // 12F Glacier Crystal Cavern: Glowing Cyan Ice Crystal Clusters & Frozen Floor (arch 18)
  {
    const g12 = new THREE.Group(); g12.visible = false;
    const glacierFloor = new THREE.Mesh(
      new THREE.CircleGeometry(21.0, 44),
      new THREE.MeshStandardMaterial({ color: 0x162d47, emissive: 0x082036, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.12 })
    );
    glacierFloor.rotation.x = -Math.PI / 2; glacierFloor.position.y = 0.02; g12.add(glacierFloor);
    const count = 20;
    const crysInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.95, 4.8, 6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x06b6d4, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.10 }),
      count
    );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2; const r = 14.8 + (i % 3) * 1.3; const sc = 0.85 + (i % 4) * 0.34;
      dummy.position.set(Math.cos(a) * r, 2.2 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc, sc); dummy.rotation.set((i % 2 === 0 ? 0.18 : -0.14), a, 0.10); dummy.updateMatrix();
      crysInst.setMatrixAt(i, dummy.matrix);
    }
    crysInst.instanceMatrix.needsUpdate = true;
    g12.add(crysInst); scene.add(g12); groups[18] = g12;
  }

  // 13F Sandstorm Ruins: Desert Sandstone Floor, Broken Obelisks & Torch Braziers (arch 19)
  {
    const g13 = new THREE.Group(); g13.visible = false;
    const sandFloor = new THREE.Mesh(
      new THREE.CircleGeometry(21.5, 44),
      new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.94, metalness: 0.02 })
    );
    sandFloor.rotation.x = -Math.PI / 2; sandFloor.position.y = 0.02; g13.add(sandFloor);
    const gridRing = new THREE.Mesh(
      new THREE.RingGeometry(9.6, 10.2, 4),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
    );
    gridRing.rotation.x = -Math.PI / 2; gridRing.rotation.z = Math.PI / 4; gridRing.position.y = 0.035; g13.add(gridRing);
    const count = 16;
    const obelInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 5.2, 1.3), new THREE.MeshStandardMaterial({ color: 0xa17c4c, roughness: 0.90 }), count);
    const flameInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 8);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2; const r = 15.2 + (i % 2) * 1.4; const hSc = 0.65 + (i % 4) * 0.35;
      dummy.position.set(Math.cos(a) * r, 2.4 * hSc, Math.sin(a) * r); dummy.scale.set(1, hSc, 1); dummy.rotation.set(0, -a, (i % 3 === 0 ? 0.12 : 0)); dummy.updateMatrix();
      obelInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2; const r = 13.8;
      dummy.position.set(Math.cos(a) * r, 1.85, Math.sin(a) * r); dummy.scale.set(1, 1.3, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      flameInst.setMatrixAt(i, dummy.matrix);
    }
    obelInst.instanceMatrix.needsUpdate = true; flameInst.instanceMatrix.needsUpdate = true;
    g13.add(obelInst, flameInst); scene.add(g13); groups[19] = g13;
  }

  // 16F Amethyst Vein: Dark Mine Floor + Timber Supports + Fixed Cover Pillars + Instanced `amethyst_geode_prop.glb`! (arch 20)
  const g16 = new THREE.Group(); g16.visible = false;
  const g16BossCovers = new THREE.Group(); g16BossCovers.visible = false;
  const g16GeodesHolder = new THREE.Group();
  let g16GeodesMounted = false;
  {
    const mineFloor = new THREE.Mesh(
      new THREE.CircleGeometry(21.5, 44),
      new THREE.MeshStandardMaterial({ color: 0x261b33, roughness: 0.88, metalness: 0.08 })
    );
    mineFloor.rotation.x = -Math.PI / 2; mineFloor.position.y = 0.02; g16.add(mineFloor);

    // Timber mine frame posts around perimeter
    const beamInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.92 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.8;
      dummy.position.set(Math.cos(a) * r, 3.1, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, -a, 0); dummy.updateMatrix();
      beamInst.setMatrixAt(i, dummy.matrix);
    }
    beamInst.instanceMatrix.needsUpdate = true;
    g16.add(beamInst);

    // 3 Giant Boss-Room Amethyst Cover Pillars (exact match to FLOOR16_COVER_PILLARS_V21208 for Phase 2 Core Overload!)
    const covMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x581c87, emissiveIntensity: 0.65, roughness: 0.24, metalness: 0.15 });
    FLOOR16_COVER_PILLARS_V21208.forEach((cp) => {
      const pMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.25, 3.8, 7), covMat);
      pMesh.position.set(cp.x, 1.9, cp.z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.35, 1.65, 24),
        new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.set(cp.x, 0.05, cp.z);
      g16BossCovers.add(pMesh, ring);
    });
    g16.add(g16BossCovers, g16GeodesHolder);
    scene.add(g16);
    groups[20] = g16;
  }

  function ensureF16GeodesMounted() {
    if (g16GeodesMounted) return;
    const asset = _assets.amethyst_geode_prop;
    if (!asset || !asset.scene) {
      loadBatchAGlb('amethyst_geode_prop');
      return;
    }
    g16GeodesMounted = true;
    // Limit to 10 instanced/cloned geodes around perimeter (7k tris each -> keep mobile FPS high!)
    const geoCount = 10;
    const sc = TB.f16GeodePropScale;
    const srcMeshes = [];
    asset.scene.updateMatrixWorld(true);
    asset.scene.traverse((ch) => {
      if (ch.isMesh && ch.geometry) srcMeshes.push(ch);
    });
    srcMeshes.forEach((sm) => {
      const mat = Array.isArray(sm.material) ? sm.material[0].clone() : sm.material.clone();
      if (String(mat.name || '').toLowerCase().includes('amethyst') && mat.emissive) {
        mat.emissive.setHex(0x6b21a8);
        mat.emissiveIntensity = 0.55;
      }
      const inst = new THREE.InstancedMesh(sm.geometry, mat, geoCount);
      for (let i = 0; i < geoCount; i++) {
        const a = (i / geoCount) * Math.PI * 2 + 0.16;
        const r = 14.5 + (i % 2) * 1.4;
        const gx = Math.cos(a) * r;
        const gz = Math.sin(a) * r;
        const localSc = sc * (0.85 + (i % 3) * 0.16);
        dummy.position.set(gx, 0.053 * localSc, gz);
        dummy.scale.setScalar(localSc);
        // Cut face +Z faces inward toward center/player!
        dummy.rotation.set(0, Math.atan2(-gx, -gz), 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      g16GeodesHolder.add(inst);
    });
  }

  // 19F Lava Crater (arch 21)
  {
    const g19 = new THREE.Group(); g19.visible = false;
    const craterFloor = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x261614, roughness: 0.92, metalness: 0.05 }));
    craterFloor.rotation.x = -Math.PI / 2; craterFloor.position.y = 0.02; g19.add(craterFloor);
    const lavaRim = new THREE.Mesh(new THREE.RingGeometry(13.2, 22.0, 40), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xdc2626, emissiveIntensity: 0.72, roughness: 0.35, depthWrite: false }));
    lavaRim.rotation.x = -Math.PI / 2; lavaRim.position.y = 0.035; g19.add(lavaRim);
    const rockInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.45, 0), new THREE.MeshStandardMaterial({ color: 0x272020, roughness: 0.94 }), 20);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2; const r = 15.2 + (i % 3) * 1.3; const sc = 0.85 + (i % 4) * 0.35;
      dummy.position.set(Math.cos(a) * r, 0.9 * sc, Math.sin(a) * r); dummy.scale.set(sc, sc * 1.4, sc); dummy.rotation.set(i, a, i * 0.4); dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;
    g19.add(rockInst); scene.add(g19); groups[21] = g19;
  }

  // 20F Mid-Tier Gate Corridor + 3 Laser Cover Pillars (arch 22)
  const g20BossCovers = new THREE.Group(); g20BossCovers.visible = false;
  {
    const g20 = new THREE.Group(); g20.visible = false;
    const hallFloor = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x3b352e, roughness: 0.88, metalness: 0.14 }));
    hallFloor.rotation.x = -Math.PI / 2; hallFloor.position.y = 0.02; g20.add(hallFloor);
    const bronzeRing = new THREE.Mesh(new THREE.RingGeometry(10.5, 11.4, 36), new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.42, roughness: 0.45, depthWrite: false }));
    bronzeRing.rotation.x = -Math.PI / 2; bronzeRing.position.y = 0.035; g20.add(bronzeRing);
    const wallPil = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 7.2, 1.7), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85, metalness: 0.18 }), 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2; const r = 15.8;
      dummy.position.set(Math.cos(a) * r, 3.6, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, -a, 0); dummy.updateMatrix();
      wallPil.setMatrixAt(i, dummy.matrix);
    }
    wallPil.instanceMatrix.needsUpdate = true;
    const covMat20 = new THREE.MeshStandardMaterial({ color: 0x78716c, emissive: 0x451a03, emissiveIntensity: 0.35, roughness: 0.72, metalness: 0.25 });
    FLOOR20_COVER_PILLARS_V21210.forEach((cp) => {
      const pMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 4.2, 8), covMat20);
      pMesh.position.set(cp.x, 2.1, cp.z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.40, 1.72, 24), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(cp.x, 0.05, cp.z);
      g20BossCovers.add(pMesh, ring);
    });
    g20.add(wallPil, g20BossCovers); scene.add(g20); groups[22] = g20;
  }

  // 21F Floating Sky Garden (arch 23)
  {
    const g21 = new THREE.Group(); g21.visible = false;
    const gardenFloor = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.82, metalness: 0.05 }));
    gardenFloor.rotation.x = -Math.PI / 2; gardenFloor.position.y = 0.02; g21.add(gardenFloor);
    const grassRing = new THREE.Mesh(new THREE.RingGeometry(8.5, 16.5, 40), new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.88, transparent: true, opacity: 0.55, depthWrite: false }));
    grassRing.rotation.x = -Math.PI / 2; grassRing.position.y = 0.032; g21.add(grassRing);
    const colInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.65, 5.2, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.70 }), 14);
    const bloomInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.55, 1), new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0x9d174d, emissiveIntensity: 0.25, roughness: 0.78 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.4;
      dummy.position.set(Math.cos(a) * r, 2.6, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix(); colInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(Math.cos(a) * (r - 0.5), 5.6, Math.sin(a) * (r - 0.5)); dummy.scale.set(1.1, 0.75, 1.1); dummy.updateMatrix(); bloomInst.setMatrixAt(i, dummy.matrix);
    }
    colInst.instanceMatrix.needsUpdate = true; bloomInst.instanceMatrix.needsUpdate = true;
    g21.add(colInst, bloomInst); scene.add(g21); groups[23] = g21;
  }

  // 22F Floating Arcane Tower (arch 24)
  {
    const g22 = new THREE.Group(); g22.visible = false;
    const arcaneFloor = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.78, metalness: 0.16 }));
    arcaneFloor.rotation.x = -Math.PI / 2; arcaneFloor.position.y = 0.02; g22.add(arcaneFloor);
    const runeRing = new THREE.Mesh(new THREE.RingGeometry(8.8, 9.5, 36), new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false }));
    runeRing.rotation.x = -Math.PI / 2; runeRing.position.y = 0.038; g22.add(runeRing);
    const spireInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshStandardMaterial({ color: 0x6366f1, emissive: 0x4338ca, emissiveIntensity: 0.85, roughness: 0.20 }), 16);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2; const r = 15.2 + (i % 2) * 1.2;
      dummy.position.set(Math.cos(a) * r, 2.8 + (i % 3) * 0.7, Math.sin(a) * r); dummy.scale.set(0.8, 2.4, 0.8); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      spireInst.setMatrixAt(i, dummy.matrix);
    }
    spireInst.instanceMatrix.needsUpdate = true;
    g22.add(spireInst); scene.add(g22); groups[24] = g22;
  }

  // 23F Clockwork Steel Factory (arch 25)
  {
    const g23 = new THREE.Group(); g23.visible = false;
    const fl23 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x2c2824, roughness: 0.72, metalness: 0.28 }));
    fl23.rotation.x = -Math.PI / 2; fl23.position.y = 0.02; g23.add(fl23);
    const gearRing = new THREE.Mesh(new THREE.RingGeometry(8.2, 9.6, 16), new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0x451a03, emissiveIntensity: 0.35, roughness: 0.50, metalness: 0.35, depthWrite: false }));
    gearRing.rotation.x = -Math.PI / 2; gearRing.position.y = 0.036; g23.add(gearRing);
    const pipeInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.65, 0.75, 7.2, 10), new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.60, metalness: 0.38 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.6;
      dummy.position.set(Math.cos(a) * r, 3.6, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      pipeInst.setMatrixAt(i, dummy.matrix);
    }
    pipeInst.instanceMatrix.needsUpdate = true; g23.add(pipeInst); scene.add(g23); groups[25] = g23;
  }

  // 24F Sunken Abyss Temple (arch 26)
  {
    const g24 = new THREE.Group(); g24.visible = false;
    const fl24 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x0f2e3b, roughness: 0.76, metalness: 0.10 }));
    fl24.rotation.x = -Math.PI / 2; fl24.position.y = 0.02; g24.add(fl24);
    const colInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.85, 1.05, 6.8, 10), new THREE.MeshStandardMaterial({ color: 0x1e4e5f, emissive: 0x083344, emissiveIntensity: 0.35, roughness: 0.78 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.4;
      dummy.position.set(Math.cos(a) * r, 3.2, Math.sin(a) * r); dummy.scale.set(1, 0.75 + (i % 3) * 0.25, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      colInst.setMatrixAt(i, dummy.matrix);
    }
    colInst.instanceMatrix.needsUpdate = true; g24.add(colInst); scene.add(g24); groups[26] = g24;
  }

  // 25F Blooming Sakura Shrine (arch 27)
  {
    const g25 = new THREE.Group(); g25.visible = false;
    const fl25 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x3b2c35, roughness: 0.86 }));
    fl25.rotation.x = -Math.PI / 2; fl25.position.y = 0.02; g25.add(fl25);
    const toriiPil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.52, 6.2, 10), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 }), 12);
    const sakInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.1, 1), new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0x831843, emissiveIntensity: 0.28, roughness: 0.80 }), 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2; const r = 15.6;
      dummy.position.set(Math.cos(a) * r, 3.1, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix(); toriiPil.setMatrixAt(i, dummy.matrix);
      dummy.position.set(Math.cos(a + 0.16) * (r + 0.4), 5.2, Math.sin(a + 0.16) * (r + 0.4)); dummy.scale.set(1.2, 0.72, 1.2); dummy.updateMatrix(); sakInst.setMatrixAt(i, dummy.matrix);
    }
    toriiPil.instanceMatrix.needsUpdate = true; sakInst.instanceMatrix.needsUpdate = true;
    g25.add(toriiPil, sakInst); scene.add(g25); groups[27] = g25;
  }

  // 27F Storm Thundercloud Spire (arch 28)
  {
    const g27 = new THREE.Group(); g27.visible = false;
    const fl27 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.75, metalness: 0.18 }));
    fl27.rotation.x = -Math.PI / 2; fl27.position.y = 0.02; g27.add(fl27);
    const rodInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.55, 7.8, 6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.22 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.4;
      dummy.position.set(Math.cos(a) * r, 3.8, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      rodInst.setMatrixAt(i, dummy.matrix);
    }
    rodInst.instanceMatrix.needsUpdate = true; g27.add(rodInst); scene.add(g27); groups[28] = g27;
  }

  // 28F Burning Obsidian Citadel (arch 29)
  {
    const g28 = new THREE.Group(); g28.visible = false;
    const fl28 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x171214, roughness: 0.82, metalness: 0.18 }));
    fl28.rotation.x = -Math.PI / 2; fl28.position.y = 0.02; g28.add(fl28);
    const crackRing = new THREE.Mesh(new THREE.RingGeometry(10.8, 12.2, 36), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.85, roughness: 0.35, depthWrite: false }));
    crackRing.rotation.x = -Math.PI / 2; crackRing.position.y = 0.036; g28.add(crackRing);
    const wallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 7.8, 1.4), new THREE.MeshStandardMaterial({ color: 0x261d21, roughness: 0.86, metalness: 0.20 }), 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const r = 15.8;
      dummy.position.set(Math.cos(a) * r, 3.9, Math.sin(a) * r); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, -a, 0); dummy.updateMatrix();
      wallInst.setMatrixAt(i, dummy.matrix);
    }
    wallInst.instanceMatrix.needsUpdate = true; g28.add(wallInst); scene.add(g28); groups[29] = g28;
  }

  // 29F Moonlight Cathedral (arch 30)
  {
    const g29 = new THREE.Group(); g29.visible = false;
    const fl29 = new THREE.Mesh(new THREE.CircleGeometry(21.5, 44), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.16 }));
    fl29.rotation.x = -Math.PI / 2; fl29.position.y = 0.02; g29.add(fl29);
    const moonRing = new THREE.Mesh(new THREE.RingGeometry(9.2, 9.8, 40), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    moonRing.rotation.x = -Math.PI / 2; moonRing.position.y = 0.036; g29.add(moonRing);
    const pilInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.65, 0.78, 8.2, 10), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, metalness: 0.15 }), 12);
    const glassInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, 5.2), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42, side: THREE.DoubleSide }), 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2; const r = 15.8;
      const px = Math.cos(a) * r, pz = Math.sin(a) * r;
      dummy.position.set(px, 4.1, pz); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, -a, 0); dummy.updateMatrix(); pilInst.setMatrixAt(i, dummy.matrix);
      const a2 = a + Math.PI / 12;
      dummy.position.set(Math.cos(a2) * (r + 0.3), 4.6, Math.sin(a2) * (r + 0.3)); dummy.rotation.set(0, Math.atan2(-Math.cos(a2), -Math.sin(a2)), 0); dummy.updateMatrix(); glassInst.setMatrixAt(i, dummy.matrix);
    }
    pilInst.instanceMatrix.needsUpdate = true; glassInst.instanceMatrix.needsUpdate = true;
    g29.add(pilInst, glassInst); scene.add(g29); groups[30] = g29;
  }

  function setVisibleArch(arch, isBoss = false) {
    Object.entries(groups).forEach(([k, grp]) => {
      grp.visible = Number(k) === Number(arch);
    });
    g16BossCovers.visible = Number(arch) === 20 && Boolean(isBoss);
    g20BossCovers.visible = Number(arch) === 22 && Boolean(isBoss);
    if (Number(arch) === 20) ensureF16GeodesMounted();
  }

  return { setVisibleArch };
}

// ==============================================================================
// 6. 16F BOSS CRYSTAL BARRIER MESH BUILDER (REUSES `amethyst_geode_prop.glb`)
// ==============================================================================
export function createF16CrystalBarrierMesh() {
  const geode = createBatchAGlbModel('amethyst_geode_prop', { scale: 12.5 });
  if (geode) return geode;
  // Clean crystal cluster fallback ONLY if geode GLB is somehow still mid-fetch
  const g = new THREE.Group();
  const m = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.15, 0),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.85, roughness: 0.22 })
  );
  m.position.y = 1.25;
  m.scale.set(1.0, 1.4, 0.75);
  g.add(m);
  return g;
}
