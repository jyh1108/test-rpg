// ==============================================================================
// js/effekseerVfx.js — V21.223 Class-Matched & Boss-Themed Effekseer + PVFX Engine
//   - Replaces all legacy sword-summon / red-lance / sci-fi laser effects with
//     30 curated CC0 Effekseer .efkpkg effects + 14 crisp PVFX auxiliary sprites.
//   - Hard-blocks: player_blood_lance, player_magic_sword, player_sword_*,
//     player_ribbon_sword, boss_magic_circle, boss_laser, boss_homing_laser.
//   - Anti-Clutter Rules: max 2 player handles, max 2 boss handles, tight scale
//     (player 0.40~0.70 / ult 0.85, boss 0.70~1.00 / ult 1.18), auto lifetime
//     cutoff (0.35~0.60s player, 0.70~1.15s boss) so no effect ever covers vision!
//   - Runtime: Effekseer for WebGL v1.70e (MIT License — see js/vendor/LICENSE)
// ==============================================================================

const EFK_CACHE_VER = '21226';
const _resolveEfkRel = (rel, fallback) => {
  try { return new URL(rel, import.meta.url).href; } catch { return fallback; }
};
const EFK_JS_URL = _resolveEfkRel(`./vendor/effekseer.min.js?v=${EFK_CACHE_VER}`, `./js/vendor/effekseer.min.js?v=${EFK_CACHE_VER}`);
const EFK_WASM_URL = _resolveEfkRel(`./vendor/effekseer.wasm?v=${EFK_CACHE_VER}`, `./js/vendor/effekseer.wasm?v=${EFK_CACHE_VER}`);
const EFK_ASSETS_DIR = _resolveEfkRel('../assets/effects/', './assets/effects/');
const PVFX_ASSETS_DIR = _resolveEfkRel('../assets/effects/pvfx/', './assets/effects/pvfx/');

const MAX_PLAYER_HANDLES = 2;
const MAX_BOSS_HANDLES = 1;
const MAX_CONCURRENT_HANDLES = 3;

// V21.226 Anti-Whiteout: High-luminance / White.png / untextured flash keys damped heavily on boss channel
const WHITE_GLARE_DAMP_KEYS = new Set([
  'holy_glow_small', 'boss_holy', 'speed_lines', 'boss_shockwave',
  'wind_impact', 'wind_slash', 'boss_icicle', 'ice_shatter',
  'holy_benediction', 'seraph_feathers', 'boss_roar', 'boss_sonic_boom',
  'power_up', 'heavy_impact', 'boss_lightning_strike', 'boss_thunder'
]);
const CULL_DISTANCE = 48.0;

// STRICT BANNED LIST (NEVER load, NEVER play — zero sword summons, zero red lances, zero magic circles, zero sci-fi lasers!)
const BANNED_EFK_KEYS = new Set([
  'player_blood_lance',
  'player_magic_sword',
  'player_sword_ember',
  'player_sword_lightning',
  'player_sword_moonlight',
  'player_sword_sacred',
  'player_sword_storm',
  'player_ribbon_sword',
  'player_sword1',
  'player_sword2',
  'boss_magic_circle',
  'boss_laser',
  'boss_homing_laser'
]);

const SINGLE_INSTANCE_KEYS = new Set([
  'boss_meteo',
  'boss_snowstorm',
  'boss_magma_aura',
  'boss_death',
  'boss_tornado',
  'boss_roar',
  'chaos_mist',
  'rogue_bleed',
  'rogue_shadow_veil',
  'holy_benediction',
  'seraph_feathers'
]);

// All active player/shared .efkpkg keys preloaded asynchronously in background
export const PLAYER_EFK_KEYS = [
  'rogue_claw_slash',
  'rogue_claw_cross',
  'rogue_shadow_burst',
  'rogue_shadow_veil',
  'rogue_smoke_step',
  'rogue_bleed',
  'hit_blow_small',
  'hit_spark',
  'speed_lines',
  'thunder_dust',
  'rapier_thrust_trail',
  'wind_slash',
  'wind_spiral',
  'heavy_impact',
  'earth_rock_small',
  'ice_shatter',
  'water_impact_small',
  'wind_impact',
  'holy_glow_small',
  'boss_roar',
  'chaos_mist',
  'power_up',
  'shield_guard',
  'heal_small',
  'cure_small',
  'fire_pot_small'
];

// ==============================================================================
// 1~30F BOSS THEMED EFFECT PROFILES (ZERO LASERS, ZERO MAGIC CIRCLES, TIGHT SCALES!)
//   - boss_meteo restricted ONLY to 22F / 28F / 30F `ult`
//   - Includes optional `pvfx` auxiliary hit sprite for poison/vine/lava/feathers
// ==============================================================================
export const FLOOR_EFK_PROFILES_V21217 = {
  1:  { elem: 'earth',   cast: null, line: 'earth_rock_small',   cone: 'heavy_impact',        burst: 'boss_rock',             slam: 'boss_shockwave',    ult: 'boss_rock',             proj: 'earth_rock_small',  preload: ['earth_rock_small', 'heavy_impact', 'boss_rock', 'boss_shockwave', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  2:  { elem: 'wind',    cast: null, line: 'wind_slash',         cone: 'wind_spiral',         burst: 'wind_spiral',           slam: 'wind_spiral',       ult: 'boss_tornado',          proj: 'wind_spiral',       tint: [145, 205, 195, 165], preload: ['wind_slash', 'wind_spiral', 'boss_tornado', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  3:  { elem: 'dark',    cast: null, line: 'rogue_claw_cross',   cone: 'rogue_claw_slash',    burst: 'rogue_shadow_burst',    slam: 'boss_shockwave',    ult: 'boss_dark',             proj: 'rogue_shadow_burst', preload: ['rogue_claw_cross', 'rogue_claw_slash', 'rogue_shadow_burst', 'boss_dark', 'boss_shockwave', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  4:  { elem: 'foxfire', cast: null, line: 'fire_pot_small',     cone: 'boss_flame',          burst: 'fire_pot_small',        slam: 'boss_flame',        ult: 'boss_fire_ball',        proj: 'fire_pot_small',    tint: [105, 240, 255, 240], preload: ['fire_pot_small', 'boss_flame', 'boss_fire_ball', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  5:  { elem: 'earth',   cast: null, line: 'earth_rock_small',   cone: 'heavy_impact',        burst: 'boss_rock',             slam: 'boss_shockwave',    ult: 'boss_rock',             proj: 'earth_rock_small',  pvfx: 'nature_poison-cloud', preload: ['earth_rock_small', 'heavy_impact', 'boss_rock', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  6:  { elem: 'fire',    cast: null, line: 'fire_pot_small',     cone: 'boss_flame',          burst: 'boss_fire_ball',        slam: 'heavy_impact',      ult: 'boss_flame',            proj: 'fire_pot_small',    preload: ['fire_pot_small', 'boss_flame', 'boss_fire_ball', 'heavy_impact', 'boss_roar', 'boss_death'] },
  7:  { elem: 'dark',    cast: null, line: 'rogue_shadow_burst', cone: 'rogue_claw_slash',    burst: 'rogue_shadow_burst',    slam: 'boss_dark',         ult: 'rogue_shadow_veil',     proj: 'rogue_shadow_burst', tint: [155, 245, 145, 235], pvfx: 'nature_poison-cloud', preload: ['rogue_shadow_burst', 'rogue_claw_slash', 'rogue_shadow_veil', 'boss_dark', 'boss_roar', 'boss_death'] },
  8:  { elem: 'water',   cast: null, line: 'water_impact_small', cone: 'water_impact_small',  burst: 'boss_water_impact',     slam: 'boss_shockwave',    ult: 'boss_water_impact',     proj: 'water_impact_small', preload: ['water_impact_small', 'boss_water_impact', 'boss_shockwave', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  9:  { elem: 'earth',   cast: null, line: 'heavy_impact',       cone: 'earth_rock_small',    burst: 'boss_rock',             slam: 'boss_shockwave',    ult: 'boss_rock',             proj: 'earth_rock_small',  preload: ['heavy_impact', 'earth_rock_small', 'boss_rock', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  10: { elem: 'fire',    cast: null, line: 'fire_pot_small',     cone: 'boss_flame',          burst: 'fire_pot_small',        slam: 'heavy_impact',      ult: 'boss_flame',            proj: 'fire_pot_small',    preload: ['fire_pot_small', 'boss_flame', 'heavy_impact', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  11: { elem: 'ice',     cast: null, line: 'ice_shatter',        cone: 'wind_slash',          burst: 'boss_icicle',           slam: 'ice_shatter',       ult: 'boss_icicle',           proj: 'ice_shatter',       preload: ['ice_shatter', 'wind_slash', 'boss_icicle', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  12: { elem: 'ice',     cast: null, line: 'ice_shatter',        cone: 'ice_shatter',         burst: 'boss_icicle',           slam: 'boss_shockwave',    ult: 'boss_snowstorm',        proj: 'ice_shatter',       preload: ['ice_shatter', 'boss_icicle', 'boss_snowstorm', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  13: { elem: 'earth',   cast: null, line: 'wind_spiral',        cone: 'earth_rock_small',    burst: 'wind_spiral',           slam: 'boss_rock',         ult: 'wind_spiral',           proj: 'wind_spiral',       tint: [242, 198, 118, 232], preload: ['wind_spiral', 'earth_rock_small', 'boss_rock', 'boss_roar', 'boss_death'] },
  14: { elem: 'dark',    cast: null, line: 'rogue_shadow_burst', cone: 'heavy_impact',        burst: 'boss_dark',             slam: 'boss_shockwave',    ult: 'boss_dark',             proj: 'rogue_shadow_burst', preload: ['rogue_shadow_burst', 'heavy_impact', 'boss_dark', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  15: { elem: 'water',   cast: null, line: 'water_impact_small', cone: 'rogue_shadow_veil',   burst: 'water_impact_small',    slam: 'boss_water_impact', ult: 'rogue_shadow_veil',     proj: 'water_impact_small', preload: ['rogue_shadow_veil', 'water_impact_small', 'boss_water_impact', 'boss_roar', 'boss_death'] },
  16: { elem: 'light',   cast: null, line: 'chaos_mist',         cone: 'earth_rock_small',    burst: 'chaos_mist',            slam: 'earth_rock_small',  ult: 'boss_rock',             proj: 'chaos_mist',        tint: [195, 130, 235, 165], preload: ['chaos_mist', 'earth_rock_small', 'boss_rock', 'boss_roar', 'boss_death'] },
  17: { elem: 'wind',    cast: null, line: 'wind_spiral',        cone: 'wind_spiral',         burst: 'wind_spiral',           slam: 'earth_rock_small',  ult: 'wind_spiral',           proj: 'wind_spiral',       tint: [120, 210, 155, 165], pvfx: 'nature_vine-snare', preload: ['wind_spiral', 'earth_rock_small', 'boss_roar', 'boss_death'] },
  18: { elem: 'earth',   cast: null, line: 'earth_rock_small',   cone: 'earth_rock_small',    burst: 'boss_rock',             slam: 'boss_rock',         ult: 'boss_rock',             proj: 'earth_rock_small',  tint: [135, 198, 128, 165], pvfx: 'nature_vine-snare', preload: ['earth_rock_small', 'boss_rock', 'boss_roar', 'boss_death'] },
  19: { elem: 'fire',    cast: null, line: 'fire_pot_small',     cone: 'boss_flame',          burst: 'boss_fire_ball',        slam: 'heavy_impact',      ult: 'boss_flame',            proj: 'fire_pot_small',    preload: ['fire_pot_small', 'boss_flame', 'boss_fire_ball', 'heavy_impact', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  20: { elem: 'earth',   cast: null, line: 'earth_rock_small',   cone: 'heavy_impact',        burst: 'boss_rock',             slam: 'boss_shockwave',    ult: 'boss_rock',             proj: 'earth_rock_small',  preload: ['earth_rock_small', 'heavy_impact', 'boss_rock', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  21: { elem: 'wind',    cast: null, line: 'wind_spiral',        cone: 'wind_spiral',         burst: 'wind_spiral',           slam: 'wind_spiral',       ult: 'boss_tornado',          proj: 'wind_spiral',       tint: [215, 132, 178, 155], pvfx: 'nature_vine-snare', preload: ['wind_spiral', 'boss_tornado', 'boss_roar', 'boss_death'] },
  22: { elem: 'light',   cast: null, line: 'chaos_mist',         cone: 'chaos_mist',          burst: 'chaos_mist',            slam: 'chaos_mist',        ult: 'boss_meteo',            proj: 'chaos_mist',        tint: [148, 156, 238, 160], preload: ['chaos_mist', 'boss_meteo', 'boss_roar', 'boss_death'] },
  23: { elem: 'thunder', cast: null, line: 'thunder_dust',       cone: 'boss_thunder',        burst: 'thunder_dust',          slam: 'heavy_impact',      ult: 'boss_lightning_strike', proj: 'thunder_dust',      preload: ['thunder_dust', 'boss_thunder', 'boss_lightning_strike', 'heavy_impact', 'boss_roar', 'boss_death'] },
  24: { elem: 'water',   cast: null, line: 'water_impact_small', cone: 'water_impact_small',  burst: 'boss_water_impact',     slam: 'boss_shockwave',    ult: 'boss_water_impact',     proj: 'water_impact_small', preload: ['water_impact_small', 'boss_water_impact', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  25: { elem: 'wind',    cast: null, line: 'wind_spiral',        cone: 'wind_spiral',         burst: 'wind_spiral',           slam: 'wind_spiral',       ult: 'boss_tornado',          proj: 'wind_spiral',       tint: [220, 118, 162, 155], preload: ['wind_spiral', 'boss_tornado', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  26: { elem: 'dark',    cast: null, line: 'rogue_shadow_burst', cone: 'rogue_bleed',         burst: 'rogue_shadow_burst',    slam: 'boss_dark',         ult: 'rogue_bleed',           proj: 'rogue_shadow_burst', preload: ['rogue_shadow_burst', 'rogue_bleed', 'boss_dark', 'boss_roar', 'boss_death'] },
  27: { elem: 'thunder', cast: null, line: 'thunder_dust',       cone: 'boss_thunder',        burst: 'boss_lightning_strike', slam: 'boss_shockwave',    ult: 'boss_lightning_strike', proj: 'thunder_dust',      preload: ['thunder_dust', 'boss_thunder', 'boss_lightning_strike', 'boss_shockwave', 'boss_roar', 'boss_death'] },
  28: { elem: 'lava',    cast: null, line: 'fire_pot_small',     cone: 'boss_flame',          burst: 'fire_pot_small',        slam: 'heavy_impact',      ult: 'boss_meteo',            proj: 'fire_pot_small',    pvfx: 'fire_lava-burst', preload: ['fire_pot_small', 'boss_flame', 'heavy_impact', 'boss_meteo', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  29: { elem: 'light',   cast: null, line: 'seraph_feathers',    cone: 'seraph_feathers',     burst: 'holy_benediction',      slam: 'seraph_feathers',   ult: 'holy_benediction',      proj: 'seraph_feathers',   tint: [152, 188, 235, 158], pvfx: 'holy_angel-feathers', preload: ['seraph_feathers', 'holy_benediction', 'boss_roar', 'boss_sonic_boom', 'boss_death'] },
  30: { elem: 'chaos',   cast: null, line: 'chaos_mist',         cone: 'fire_pot_small',      burst: 'thunder_dust',          slam: 'ice_shatter',       ult: 'boss_meteo',            proj: 'chaos_mist',        cycle: ['fire_pot_small', 'ice_shatter', 'thunder_dust', 'chaos_mist'], preload: ['chaos_mist', 'fire_pot_small', 'ice_shatter', 'thunder_dust', 'boss_meteo', 'boss_roar', 'boss_sonic_boom', 'boss_death'] }
};

// ==============================================================================
// CLASS-MATCHED PLAYER SKILL SPEC TABLE (36 SKILLS — ZERO SWORD SUMMONS, ZERO LANCES!)
// ==============================================================================
const PLAYER_SKILL_SPEC_V21223 = {
  // === 1) 도적 (dagger) — 단검 · 그림자 · 독 · 출혈 ===
  shadow_stitch:       { key: 'rogue_shadow_burst', scale: 0.56, speed: 1.35, maxLifeMs: 520, pvfx: 'shadow_shadow-step' },
  fade_edge:           { key: 'rogue_smoke_step',   scale: 0.55, speed: 1.35, maxLifeMs: 480, pvfx: 'movement_dodge-roll-whoosh' },
  venom_fang:          { key: 'rogue_claw_slash',   scale: 0.58, speed: 1.35, maxLifeMs: 500, tint: [110, 245, 130, 235], pvfx: 'status_poisoned' },
  rapid_bite:          { key: 'rogue_claw_cross',   scale: 0.45, speed: 1.55, maxLifeMs: 420, repeat: 2, repeatGapMs: 115 },
  crimson_dance:       { key: 'rogue_bleed',        scale: 0.50, speed: 1.45, maxLifeMs: 480, pvfx: 'shadow_blood-slash' },
  phantom_assassinate: { key: 'rogue_shadow_veil',  scale: 0.60, speed: 1.35, maxLifeMs: 560, subKey: 'hit_spark', subScale: 0.52 },

  // === 2) 레이피어 (rapier) — 날카로운 찌르기 궤적 전용 (창 솟음 완전 제거) ===
  linear:              { key: 'rapier_thrust_trail', scale: 0.55, speed: 1.40, maxLifeMs: 440, subKey: 'hit_spark', subScale: 0.46 },
  parallel_sting:      { key: 'rapier_thrust_trail', scale: 0.48, speed: 1.45, maxLifeMs: 420, dualSideOff: 0.42 },
  quadruple_pain:      { key: 'rapier_thrust_trail', scale: 0.40, speed: 1.65, maxLifeMs: 360, repeat: 4, repeatGapMs: 75 },
  flashing_penetrator: { key: 'rapier_thrust_trail', scale: 0.58, speed: 1.45, maxLifeMs: 460, subKey: 'speed_lines', subScale: 0.52 },
  luminous_sting:      { key: 'rapier_thrust_trail', scale: 0.56, speed: 1.35, maxLifeMs: 480, subKey: 'holy_glow_small', subScale: 0.52 },
  star_splash:         { key: 'hit_blow_small',      scale: 0.58, speed: 1.45, maxLifeMs: 480, subKey: 'speed_lines', subScale: 0.54 },

  // === 3) 검방 (sword_shield) — 방패 충격 · 수호 · 성광 ===
  shield_bash:         { key: 'heavy_impact',     scale: 0.56, speed: 1.30, maxLifeMs: 480, pvfx: 'melee_shield-bash' },
  iron_guard_slash:    { key: 'hit_blow_small',   scale: 0.52, speed: 1.35, maxLifeMs: 440 },
  howl:                { key: 'boss_roar',        scale: 0.55, speed: 1.40, maxLifeMs: 520, subKey: 'power_up', subScale: 0.54 },
  sunlight_slant:      { key: 'holy_glow_small',  scale: 0.62, speed: 1.30, maxLifeMs: 500 },
  guardian_sanctuary:  { key: 'shield_guard',     scale: 0.64, speed: 1.25, maxLifeMs: 580, pvfx: 'holy_sanctuary' },
  aegis_counter:       { key: 'shield_guard',     scale: 0.58, speed: 1.35, maxLifeMs: 500, subKey: 'hit_spark', subScale: 0.54 },

  // === 4) 한손검 (one_hand_sword) — 쾌속 검기 · 초승달 · 성광 나선 ===
  sonic_leap:          { key: 'speed_lines',      scale: 0.56, speed: 1.40, maxLifeMs: 440, subKey: 'hit_blow_small', subScale: 0.50 },
  crescent_slash:      { key: 'wind_slash',       scale: 0.58, speed: 1.35, maxLifeMs: 460 },
  vertical_arc:        { key: 'wind_slash',       scale: 0.58, speed: 1.35, maxLifeMs: 460 },
  horizontal_square:   { key: 'wind_slash',       scale: 0.46, speed: 1.45, maxLifeMs: 440, fourWay: true },
  vorpal_strike:       { key: 'wind_impact',      scale: 0.62, speed: 1.35, maxLifeMs: 500, subKey: 'hit_spark', subScale: 0.52 },
  nova_ascension:      { key: 'holy_glow_small',  scale: 0.80, speed: 1.25, maxLifeMs: 620, subKey: 'wind_spiral', subScale: 0.72 },

  // === 5) 대검 (greatsword) — 암석 분쇄 · 중격 · 폭풍 · 파도 ===
  avalanche_cleave:    { key: 'earth_rock_small', scale: 0.62, speed: 1.25, maxLifeMs: 540, subKey: 'heavy_impact', subScale: 0.56 },
  heavy_breaker:       { key: 'heavy_impact',     scale: 0.66, speed: 1.25, maxLifeMs: 520 },
  cyclone_blade:       { key: 'wind_spiral',      scale: 0.64, speed: 1.30, maxLifeMs: 540 },
  cascade:             { key: 'water_impact_small', scale: 0.60, speed: 1.30, maxLifeMs: 520, subKey: 'wind_slash', subScale: 0.54 },
  earth_shatter:       { key: 'earth_rock_small', scale: 0.66, speed: 1.25, maxLifeMs: 560, pvfx: 'impacts_shockwave-ring' },
  crimson_execution:   { key: 'rogue_bleed',      scale: 0.54, speed: 1.40, maxLifeMs: 500, subKey: 'heavy_impact', subScale: 0.58 },

  // === 6) 이도류 (dual_blades) — 쌍검 난무 · 고속 질주 · 이클립스 ===
  double_circular:     { key: 'wind_spiral',      scale: 0.56, speed: 1.40, maxLifeMs: 480 },
  twin_fang:           { key: 'rogue_claw_cross', scale: 0.56, speed: 1.45, maxLifeMs: 460 },
  end_revolver:        { key: 'speed_lines',      scale: 0.56, speed: 1.40, maxLifeMs: 480, subKey: 'thunder_dust', subScale: 0.54 },
  phantom_rush:        { key: 'rogue_smoke_step', scale: 0.56, speed: 1.40, maxLifeMs: 480, subKey: 'speed_lines', subScale: 0.52 },
  starburst_stream:    { key: 'hit_spark',        scale: 0.52, speed: 1.55, maxLifeMs: 440, subKey: 'speed_lines', subScale: 0.50, repeat: 2, repeatGapMs: 110 },
  the_eclipse:         { key: 'rogue_shadow_veil', scale: 0.78, speed: 1.30, maxLifeMs: 650, subKey: 'chaos_mist', subScale: 0.64 }
};

// ==============================================================================
// SELF-CONTAINED .efkpkg ZIP EXTRACTOR (DecompressionStream + Pure-JS RFC 1951)
// ==============================================================================
function _inflateRawSync(src) {
  let pos = 0, bitBuf = 0, bitCnt = 0;
  const readBits = (n) => {
    while (bitCnt < n) {
      bitBuf |= (src[pos++] || 0) << bitCnt;
      bitCnt += 8;
    }
    const v = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCnt -= n;
    return v;
  };
  const buildTree = (lengths) => {
    let maxBits = 0;
    for (let i = 0; i < lengths.length; i++) if (lengths[i] > maxBits) maxBits = lengths[i];
    const blCount = new Uint16Array(maxBits + 1);
    for (let i = 0; i < lengths.length; i++) if (lengths[i]) blCount[lengths[i]]++;
    const nextCode = new Uint16Array(maxBits + 1);
    let code = 0;
    for (let bits = 1; bits <= maxBits; bits++) {
      code = (code + blCount[bits - 1]) << 1;
      nextCode[bits] = code;
    }
    const table = new Map();
    for (let sym = 0; sym < lengths.length; sym++) {
      const len = lengths[sym];
      if (len) {
        const c = nextCode[len]++;
        table.set((len << 16) | c, sym);
      }
    }
    return { table, maxBits };
  };
  const decodeSym = (tr) => {
    let c = 0;
    for (let len = 1; len <= tr.maxBits; len++) {
      c = (c << 1) | readBits(1);
      const sym = tr.table.get((len << 16) | c);
      if (sym !== undefined) return sym;
    }
    throw new Error('Invalid Huffman code');
  };
  const lenBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const lenExtra = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const distBase = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const distExtra = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  const clOrder = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

  const fixedLit = new Uint8Array(288);
  for (let i = 0; i <= 143; i++) fixedLit[i] = 8;
  for (let i = 144; i <= 255; i++) fixedLit[i] = 9;
  for (let i = 256; i <= 279; i++) fixedLit[i] = 7;
  for (let i = 280; i <= 287; i++) fixedLit[i] = 8;
  const fixedDist = new Uint8Array(32).fill(5);

  const out = [];
  let bfinal = 0;
  while (!bfinal) {
    bfinal = readBits(1);
    const btype = readBits(2);
    if (btype === 0) {
      bitBuf = 0; bitCnt = 0;
      const len = src[pos] | (src[pos + 1] << 8);
      pos += 4;
      for (let i = 0; i < len; i++) out.push(src[pos++]);
    } else if (btype === 1 || btype === 2) {
      let litTree, distTree;
      if (btype === 1) {
        litTree = buildTree(fixedLit);
        distTree = buildTree(fixedDist);
      } else {
        const hlit = readBits(5) + 257;
        const hdist = readBits(5) + 1;
        const hclen = readBits(4) + 4;
        const clLens = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) clLens[clOrder[i]] = readBits(3);
        const clTree = buildTree(clLens);
        const allLens = new Uint8Array(hlit + hdist);
        let idx = 0;
        while (idx < hlit + hdist) {
          const sym = decodeSym(clTree);
          if (sym < 16) allLens[idx++] = sym;
          else if (sym === 16) { const rep = readBits(2) + 3; const prev = allLens[idx - 1]; for (let r = 0; r < rep; r++) allLens[idx++] = prev; }
          else if (sym === 17) { const rep = readBits(3) + 3; for (let r = 0; r < rep; r++) allLens[idx++] = 0; }
          else { const rep = readBits(7) + 11; for (let r = 0; r < rep; r++) allLens[idx++] = 0; }
        }
        litTree = buildTree(allLens.subarray(0, hlit));
        distTree = buildTree(allLens.subarray(hlit));
      }
      while (true) {
        const sym = decodeSym(litTree);
        if (sym === 256) break;
        if (sym < 256) {
          out.push(sym);
        } else {
          const li = sym - 257;
          const length = lenBase[li] + (lenExtra[li] ? readBits(lenExtra[li]) : 0);
          const di = decodeSym(distTree);
          const distance = distBase[di] + (distExtra[di] ? readBits(distExtra[di]) : 0);
          const start = out.length - distance;
          for (let k = 0; k < length; k++) out.push(out[start + k]);
        }
      }
    } else {
      throw new Error('Invalid DEFLATE block');
    }
  }
  return new Uint8Array(out);
}

async function _inflateRawAsync(compressed) {
  if (typeof DecompressionStream === 'function') {
    try {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compressed);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new Uint8Array(buf);
    } catch {
      // Fallback to pure-JS inflate below
    }
  }
  return _inflateRawSync(compressed);
}

async function extractEfkpkgEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const dec = new TextDecoder('utf-8');
  const entries = new Map();

  let eocd = -1;
  const minPos = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= minPos; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Invalid efkpkg ZIP (missing EOCD)');

  const cdCount = view.getUint16(eocd + 10, true);
  let cdOff = view.getUint32(eocd + 16, true);
  const tasks = [];

  for (let i = 0; i < cdCount; i++) {
    if (view.getUint32(cdOff, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOff + 10, true);
    const compSize = view.getUint32(cdOff + 20, true);
    const nameLen = view.getUint16(cdOff + 28, true);
    const extraLen = view.getUint16(cdOff + 30, true);
    const commentLen = view.getUint16(cdOff + 32, true);
    const localOff = view.getUint32(cdOff + 42, true);
    const name = dec.decode(bytes.subarray(cdOff + 46, cdOff + 46 + nameLen));
    cdOff += 46 + nameLen + extraLen + commentLen;

    const lNameLen = view.getUint16(localOff + 26, true);
    const lExtraLen = view.getUint16(localOff + 28, true);
    const dataOff = localOff + 30 + lNameLen + lExtraLen;
    const slice = bytes.slice(dataOff, dataOff + compSize);

    tasks.push((async () => {
      let out = method === 0 ? slice : await _inflateRawAsync(slice);
      if (name === 'metafile.json' && out.length >= 3 && out[0] === 0xEF && out[1] === 0xBB && out[2] === 0xBF) {
        out = out.slice(3);
      } else if (out.byteOffset !== 0 || out.byteLength !== out.buffer.byteLength) {
        out = out.slice();
      }
      entries.set(name, out);
    })());
  }
  await Promise.all(tasks);
  return entries;
}


// ==============================================================================
// LIGHTWEIGHT POOLED 3D BILLBOARD PVFX AUXILIARY SPRITE ENGINE (CC0 PVFX 1.3)
// ==============================================================================
export function createPvfxSpriteManager(THREE, parentGroup) {
  if (!THREE || !parentGroup) {
    return { play: () => false, loadClip: () => Promise.resolve(null), update: () => {}, clear: () => {} };
  }
  const cache = new Map();
  const loading = new Map();
  const failed = new Set();
  const MAX_ACTIVE = 6;
  const active = [];
  const texLoader = new THREE.TextureLoader();

  function loadClip(name) {
    if (!name || failed.has(name)) return Promise.resolve(null);
    if (cache.has(name)) return Promise.resolve(cache.get(name));
    if (loading.has(name)) return loading.get(name);
    const manUrl = `${PVFX_ASSETS_DIR}${name}/manifest.json?v=${EFK_CACHE_VER}`;
    const imgUrl = `${PVFX_ASSETS_DIR}${name}/sprite-sheet.png?v=${EFK_CACHE_VER}`;
    const p = (async () => {
      try {
        const res = await fetch(manUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const man = await res.json();
        const tex = await new Promise((resolve, reject) => {
          texLoader.load(imgUrl, resolve, undefined, reject);
        });
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.generateMipmaps = false;
        const imgW = tex.image?.width || 256;
        const imgH = tex.image?.height || 256;
        const rawFrames = Array.isArray(man.frames) ? man.frames : [];
        const frames = rawFrames
          .filter((f) => f && f.sheet && f.sheet.width > 1 && f.sheet.height > 1)
          .map((f) => ({
            u0: f.sheet.x / imgW,
            v0: 1 - (f.sheet.y + f.sheet.height) / imgH,
            du: f.sheet.width / imgW,
            dv: f.sheet.height / imgH,
            w: f.sheet.width,
            h: f.sheet.height,
            dur: Math.max(0.03, ((f.duration?.numerator_ms || 65) / 1000))
          }));
        if (frames.length === 0) throw new Error('Empty PVFX frames');
        const entry = { tex, frames, srcW: man.source_size?.[0] || 64, srcH: man.source_size?.[1] || 64 };
        cache.set(name, entry);
        return entry;
      } catch {
        failed.add(name);
        return null;
      } finally {
        loading.delete(name);
      }
    })();
    loading.set(name, p);
    return p;
  }

  function play(name, opts = {}) {
    if (!name || failed.has(name)) return false;
    const clip = cache.get(name);
    if (!clip) {
      loadClip(name);
      return false;
    }
    while (active.length >= MAX_ACTIVE) {
      const old = active.shift();
      if (old?.sprite) {
        parentGroup.remove(old.sprite);
        old.mat?.dispose();
        old.texInst?.dispose();
      }
    }
    const {
      x = 0, y = 1.0, z = 0,
      scale = 1.15,
      opacity = 0.86,
      speed = 1.25,
      tintHex = 0xffffff
    } = opts;
    const texInst = clip.tex.clone();
    texInst.needsUpdate = true;
    const f0 = clip.frames[0];
    texInst.repeat.set(f0.du, f0.dv);
    texInst.offset.set(f0.u0, f0.v0);
    const mat = new THREE.SpriteMaterial({
      map: texInst,
      color: tintHex,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 32;
    const baseAspect = f0.w / Math.max(1, f0.h);
    const baseS = Math.min(2.2, Math.max(0.55, Number(scale) || 1.15));
    sprite.scale.set(baseS * Math.min(1.8, Math.max(0.55, baseAspect)), baseS, 1);
    sprite.position.set(x, y, z);
    parentGroup.add(sprite);
    active.push({ sprite, mat, texInst, clip, frameIdx: 0, frameTimer: f0.dur / speed, baseS, speed });
    return true;
  }

  function update(dt) {
    if (active.length === 0) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    for (let i = active.length - 1; i >= 0; i--) {
      const it = active[i];
      it.frameTimer -= safeDt;
      if (it.frameTimer <= 0) {
        it.frameIdx++;
        if (it.frameIdx >= it.clip.frames.length) {
          parentGroup.remove(it.sprite);
          it.mat.dispose();
          it.texInst.dispose();
          active.splice(i, 1);
          continue;
        }
        const f = it.clip.frames[it.frameIdx];
        it.texInst.repeat.set(f.du, f.dv);
        it.texInst.offset.set(f.u0, f.v0);
        const asp = f.w / Math.max(1, f.h);
        it.sprite.scale.set(it.baseS * Math.min(1.8, Math.max(0.55, asp)), it.baseS, 1);
        it.frameTimer = f.dur / it.speed;
      }
    }
  }

  function clear() {
    while (active.length > 0) {
      const it = active.pop();
      if (it?.sprite) parentGroup.remove(it.sprite);
      it?.mat?.dispose();
      it?.texInst?.dispose();
    }
  }

  return { play, loadClip, update, clear };
}

// ==============================================================================
// EFFEKSEER VFX MANAGER SINGLETON FACTORY
// ==============================================================================
export function createEffekseerVfxManager() {
  let ctx = null;
  let ready = false;
  let failed = false;
  let initPromise = null;
  let lastCamPos = { x: 0, y: 5, z: 10 };
  let pvfxMgr = null;

  const loadedEffects = new Map();
  const loadingPromises = new Map();
  const failedKeys = new Set();
  const activeHandles = [];
  const lastSpawnByTag = new Map();

  function attachPvfxManager(mgr) {
    pvfxMgr = mgr || null;
  }

  function injectVendorScript(timeoutMs = 6000) {
    if (typeof window === 'undefined' || typeof document === 'undefined') return Promise.resolve(false);
    if (window.effekseer && typeof window.effekseer.initRuntime === 'function') return Promise.resolve(true);
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => { if (settled) return; settled = true; clearTimeout(tid); resolve(ok); };
      const tid = setTimeout(() => { console.warn('[Effekseer] Script load timeout — fallback active'); done(false); }, timeoutMs);
      const existing = document.querySelector('script[data-sao-effekseer="1"]');
      if (existing) {
        existing.addEventListener('load', () => done(Boolean(window.effekseer)));
        existing.addEventListener('error', () => done(false));
        return;
      }
      const sc = document.createElement('script');
      sc.src = EFK_JS_URL;
      sc.async = true;
      sc.dataset.saoEffekseer = '1';
      sc.onload = () => done(Boolean(window.effekseer));
      sc.onerror = () => { console.warn('[Effekseer] Script failed to load — fallback active'); done(false); };
      (document.head || document.body).appendChild(sc);
    });
  }

  function initAsync(renderer) {
    if (ready) return Promise.resolve(true);
    if (failed) return Promise.resolve(false);
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        if (!renderer || typeof renderer.getContext !== 'function') { failed = true; return false; }
        const scriptOk = await injectVendorScript(6000);
        if (!scriptOk || !window.effekseer) { failed = true; return false; }

        const wasmOk = await new Promise((resolve) => {
          let settled = false;
          const finish = (ok) => { if (settled) return; settled = true; clearTimeout(tid); resolve(ok); };
          const tid = setTimeout(() => { console.warn('[Effekseer] WASM init timeout — fallback active'); finish(false); }, 7000);
          try {
            window.effekseer.initRuntime(
              EFK_WASM_URL,
              () => finish(true),
              (err) => { console.warn('[Effekseer] WASM init error:', err); finish(false); }
            );
          } catch (ex) {
            console.warn('[Effekseer] WASM init exception:', ex);
            finish(false);
          }
        });
        if (!wasmOk) { failed = true; return false; }

        const gl = renderer.getContext();
        if (!gl) { failed = true; return false; }

        const c = window.effekseer.createContext();
        if (!c) { failed = true; return false; }
        c.init(gl, { instanceMaxCount: 2000, squareMaxCount: 7000 });
        if (typeof c.setRestorationOfStatesFlag === 'function') {
          c.setRestorationOfStatesFlag(true);
        }
        ctx = c;
        ready = true;
        console.info('[Effekseer V21.223] Runtime v1.70e ready (class-matched & anti-clutter mode).');

        setTimeout(() => { preloadKeys(PLAYER_EFK_KEYS, 5500); }, 500);
        return true;
      } catch (err) {
        console.warn('[Effekseer] Init failed — using code VFX fallback:', err);
        failed = true;
        ready = false;
        return false;
      }
    })();

    return initPromise;
  }

  function loadEffectKey(key, timeoutMs = 6000) {
    if (!key || BANNED_EFK_KEYS.has(key) || failed || !ready || !ctx) return Promise.resolve(null);
    if (loadedEffects.has(key)) return Promise.resolve(loadedEffects.get(key));
    if (failedKeys.has(key)) return Promise.resolve(null);
    if (loadingPromises.has(key)) return loadingPromises.get(key);

    const url = `${EFK_ASSETS_DIR}${key}.efkpkg?v=${EFK_CACHE_VER}`;
    const p = (async () => {
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      const fetchTid = setTimeout(() => { try { ac?.abort(); } catch {} }, timeoutMs);
      try {
        const res = await fetch(url, ac ? { signal: ac.signal } : undefined);
        clearTimeout(fetchTid);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arrayBuf = await res.arrayBuffer();
        const entryMap = await extractEfkpkgEntries(arrayBuf);

        class PreExtractedUnzip {
          constructor() {}
          decompress(fname) {
            const buf = entryMap.get(fname);
            if (!buf) throw new Error(`Missing ${fname} in ${key}.efkpkg`);
            return buf;
          }
        }

        const efk = await new Promise((resolve) => {
          let settled = false;
          const done = (val) => { if (settled) return; settled = true; clearTimeout(tid); resolve(val); };
          const tid = setTimeout(() => { console.warn(`[Effekseer] Parse timeout: ${key}`); done(null); }, timeoutMs);
          try {
            let effRef = null;
            effRef = ctx.loadEffectPackage(
              arrayBuf,
              PreExtractedUnzip,
              1.0,
              () => done(effRef),
              (m, u) => { console.warn(`[Effekseer] Load error ${key}:`, m, u); done(null); }
            );
          } catch (ex) {
            console.warn(`[Effekseer] Exception loading ${key}:`, ex);
            done(null);
          }
        });

        if (efk && efk.isLoaded) {
          loadedEffects.set(key, efk);
          return efk;
        }
        failedKeys.add(key);
        return null;
      } catch (err) {
        clearTimeout(fetchTid);
        console.warn(`[Effekseer] Skipped ${key}:`, err?.message || err);
        failedKeys.add(key);
        return null;
      } finally {
        loadingPromises.delete(key);
      }
    })();

    loadingPromises.set(key, p);
    return p;
  }

  function preloadKeys(keys = [], timeoutMs = 5500) {
    if (!ready || !ctx || !Array.isArray(keys) || keys.length === 0) return Promise.resolve([]);
    const unique = Array.from(new Set(keys)).filter((k) => k && !BANNED_EFK_KEYS.has(k) && !loadedEffects.has(k) && !failedKeys.has(k));
    if (unique.length === 0) return Promise.resolve([]);
    return Promise.all(unique.map((k) => loadEffectKey(k, timeoutMs).catch(() => null)));
  }

  function preloadBossFloor(floorNum) {
    const fl = Math.max(1, Math.min(30, Math.round(Number(floorNum || 1))));
    const prof = FLOOR_EFK_PROFILES_V21217[fl] || FLOOR_EFK_PROFILES_V21217[1];
    if (pvfxMgr && prof.pvfx) pvfxMgr.loadClip(prof.pvfx);
    if (!ready) {
      if (initPromise) initPromise.then((ok) => { if (ok) preloadKeys(prof.preload, 6000); });
      return Promise.resolve([]);
    }
    return preloadKeys(prof.preload, 6000);
  }

  function pruneActiveHandles(nowMs = performance.now()) {
    for (let i = activeHandles.length - 1; i >= 0; i--) {
      const item = activeHandles[i];
      try {
        if (!item.handle || !item.handle.exists) {
          activeHandles.splice(i, 1);
          continue;
        }
        if (item.expireAt && nowMs >= item.expireAt) {
          try { item.handle.stop(); } catch {}
          activeHandles.splice(i, 1);
        }
      } catch {
        activeHandles.splice(i, 1);
      }
    }
  }

  function play(key, opts = {}) {
    if (!ready || !ctx || !key || BANNED_EFK_KEYS.has(key)) return false;
    const efk = loadedEffects.get(key);
    if (!efk || !efk.isLoaded) {
      if (!failedKeys.has(key) && !loadingPromises.has(key)) loadEffectKey(key, 5500);
      return false;
    }

    const {
      x = 0, y = 0.08, z = 0,
      rotX = 0, rotY = 0, rotZ = 0,
      scale = 0.70,
      speed = 1.15,
      tint = null,
      force = false,
      rateLimitMs = 0,
      rateTag = key,
      channel = 'boss',
      maxLifeMs = 0
    } = opts;

    const nowMs = performance.now();
    if (rateLimitMs > 0) {
      const prevAt = lastSpawnByTag.get(rateTag) || 0;
      if (nowMs - prevAt < rateLimitMs) return false;
      lastSpawnByTag.set(rateTag, nowMs);
    }

    if (!force) {
      const cd = Math.hypot(x - lastCamPos.x, z - lastCamPos.z);
      if (cd > CULL_DISTANCE) return false;
    }

    pruneActiveHandles(nowMs);

    const isSingle = SINGLE_INSTANCE_KEYS.has(key);
    if (isSingle) {
      for (let i = activeHandles.length - 1; i >= 0; i--) {
        if (activeHandles[i].key === key) {
          try { activeHandles[i].handle.stop(); } catch {}
          activeHandles.splice(i, 1);
        }
      }
    }

    // Strict per-channel concurrent cap: MAX 2 player handles, MAX 2 boss handles!
    const chanCap = channel === 'player' ? MAX_PLAYER_HANDLES : MAX_BOSS_HANDLES;
    let chanCount = activeHandles.filter((h) => h.channel === channel).length;
    while (chanCount >= chanCap) {
      const idx = activeHandles.findIndex((h) => h.channel === channel);
      if (idx < 0) break;
      const victim = activeHandles.splice(idx, 1)[0];
      try { victim?.handle?.stop(); } catch {}
      chanCount--;
    }

    while (activeHandles.length >= MAX_CONCURRENT_HANDLES) {
      const victim = activeHandles.shift();
      try { victim?.handle?.stop(); } catch {}
    }

    try {
      const h = ctx.play(efk, x, y, z);
      if (!h) return false;
      if (rotX || rotY || rotZ) h.setRotation(rotX, rotY, rotZ);
      const sc = Math.max(0.15, Math.min(2.0, Number(scale) || 0.70));
      h.setScale(sc, sc, sc);
      if (speed && speed !== 1.0 && typeof h.setSpeed === 'function') h.setSpeed(speed);
      if (typeof h.setAllColor === 'function') {
        const isBossChan = channel === 'boss';
        const isGlareKey = WHITE_GLARE_DAMP_KEYS.has(key);
        const lumMult = isBossChan ? (isGlareKey ? 0.56 : 0.72) : (isGlareKey ? 0.74 : 0.82);
        const alphaCap = isBossChan ? (isGlareKey ? 132 : 158) : (isGlareKey ? 185 : 210);
        if (Array.isArray(tint) && tint.length === 4) {
          h.setAllColor(
            Math.min(185, Math.round(tint[0] * lumMult)),
            Math.min(185, Math.round(tint[1] * lumMult)),
            Math.min(185, Math.round(tint[2] * lumMult)),
            Math.min(alphaCap, Math.round(tint[3] * (isBossChan ? 0.78 : 0.88)))
          );
        } else {
          const baseRgb = isBossChan ? (isGlareKey ? 124 : 150) : (isGlareKey ? 172 : 196);
          h.setAllColor(baseRgb, baseRgb, Math.min(198, baseRgb + 6), alphaCap);
        }
      }
      const effMaxLife = maxLifeMs > 0 ? maxLifeMs : (channel === 'player' ? 560 : 900);
      activeHandles.push({ handle: h, key, single: isSingle, channel, expireAt: nowMs + effMaxLife });
      return true;
    } catch {
      return false;
    }
  }

  function getFloorProfile(floorNum) {
    const fl = Math.max(1, Math.min(30, Math.round(Number(floorNum || 1))));
    return FLOOR_EFK_PROFILES_V21217[fl] || FLOOR_EFK_PROFILES_V21217[1];
  }

  let _f30CycleIdx = 0;
  function playBossPattern(floorNum, role = 'burst', opts = {}) {
    if (role === 'cast') return false;
    const prof = getFloorProfile(floorNum);
    const effRole = role === 'donut' ? 'slam' : (role === 'summon' ? 'burst' : role);
    let key = prof[effRole] || prof.burst || 'boss_shockwave';
    if (Number(floorNum) === 30 && effRole !== 'ult' && Array.isArray(prof.cycle)) {
      key = prof.cycle[(_f30CycleIdx++) % prof.cycle.length];
    }
    if (!key || BANNED_EFK_KEYS.has(key)) return false;

    const isUlt = effRole === 'ult';
    const rawSc = Number(opts.scale || 0.78);
    let finalSc = isUlt
      ? Math.max(0.76, Math.min(1.00, rawSc))
      : Math.max(0.55, Math.min(0.82, rawSc));
    if (key === 'boss_tornado' || key === 'chaos_mist' || key === 'boss_meteo' || key === 'boss_snowstorm' || WHITE_GLARE_DAMP_KEYS.has(key)) {
      finalSc = Math.min(isUlt ? 0.90 : 0.68, finalSc);
    }

    if (pvfxMgr && prof.pvfx) {
      pvfxMgr.play(prof.pvfx, {
        x: opts.x || 0,
        y: Math.max(0.65, (opts.y || 0.25) + 0.55),
        z: opts.z || 0,
        scale: isUlt ? 1.55 : 1.18,
        opacity: 0.82
      });
    }

    return play(key, {
      ...opts,
      scale: finalSc,
      speed: isUlt ? 1.15 : 1.32,
      tint: opts.tint || prof.tint || null,
      force: isUlt || Boolean(opts.force),
      channel: 'boss',
      maxLifeMs: isUlt ? 1150 : 780
    });
  }

  function playBossRoar(x, y, z, tint = null) {
    return play('boss_roar', {
      x, y: Math.max(0.5, (y || 0.2) + 0.85), z,
      scale: 0.68, speed: 1.35, tint, force: false,
      rateLimitMs: 500, rateTag: 'ev_boss_roar',
      channel: 'boss', maxLifeMs: 650
    });
  }

  function playBossCharge(x, y, z, rotY = 0) {
    // V21.226: Single clean tinted sonic boom (removed untextured white speed_lines flash stack!)
    return play('boss_sonic_boom', {
      x, y: Math.max(0.5, (y || 0.2) + 0.80), z, rotY,
      scale: 0.64, speed: 1.40, force: false,
      rateLimitMs: 360, rateTag: 'ev_charge_boom',
      channel: 'boss', maxLifeMs: 520
    });
  }

  function playBossDeath(x, y, z) {
    return play('boss_death', {
      x, y: Math.max(0.4, y || 1.0), z,
      scale: 1.15, speed: 1.15, force: true,
      channel: 'boss', maxLifeMs: 1350
    });
  }

  let _basicComboToggle = 0;
  function pickMageElementEffect(elem) {
    const el = String(elem || '').toLowerCase();
    if (el === 'fire' || el === 'lava') return 'fire_pot_small';
    if (el === 'ice') return 'ice_shatter';
    if (el === 'water') return 'water_impact_small';
    if (el === 'lightning' || el === 'thunder') return 'thunder_dust';
    if (el === 'wind') return 'wind_impact';
    if (el === 'dark' || el === 'poison') return 'rogue_shadow_burst';
    return 'holy_glow_small';
  }

  function playPlayerAttack(skillObj, weaponTypeId, x, y, z, aimX, aimZ, isUlt = false, skillLv = 1, isMage = false, targetPos = null, weaponElem = 'none') {
    const rotY = Math.atan2(aimX || 0, aimZ || 1);
    const rightX = Math.cos(rotY);
    const rightZ = -Math.sin(rotY);
    const reachOff = !skillObj
      ? ((weaponTypeId === 'greatsword' || weaponTypeId === 'rapier') ? 0.92 : 0.72)
      : ((weaponTypeId === 'greatsword' || weaponTypeId === 'rapier') ? 1.08 : 0.86);
    let sx = x + (aimX || 0) * reachOff;
    let sz = z + (aimZ || 0) * reachOff;
    if (targetPos && typeof targetPos.x === 'number' && typeof targetPos.z === 'number') {
      sx = targetPos.x;
      sz = targetPos.z;
    }
    const sy = y + 0.96;

    if (!skillObj) {
      let key = 'hit_blow_small';
      let sc = 0.44;
      let pvfxKey = null;
      if (isMage) {
        key = pickMageElementEffect(weaponElem);
        sc = 0.46;
      } else if (weaponTypeId === 'dagger') {
        key = 'rogue_claw_slash';
        sc = 0.40;
        pvfxKey = 'melee_dagger-slash';
      } else if (weaponTypeId === 'rapier') {
        key = 'rapier_thrust_trail';
        sc = 0.42;
      } else if (weaponTypeId === 'sword_shield') {
        key = 'hit_blow_small';
        sc = 0.42;
      } else if (weaponTypeId === 'one_hand_sword') {
        key = (_basicComboToggle++ % 2 === 0) ? 'wind_slash' : 'hit_blow_small';
        sc = 0.44;
      } else if (weaponTypeId === 'greatsword') {
        key = (_basicComboToggle++ % 2 === 0) ? 'heavy_impact' : 'wind_slash';
        sc = 0.48;
      } else if (weaponTypeId === 'dual_blades') {
        key = (_basicComboToggle++ % 2 === 0) ? 'rogue_claw_slash' : 'wind_slash';
        sc = 0.44;
      }
      if (pvfxMgr && pvfxKey) {
        pvfxMgr.play(pvfxKey, { x: sx, y: sy, z: sz, scale: 0.92, opacity: 0.85, speed: 1.45 });
      }
      return play(key, {
        x: sx, y: sy, z: sz, rotY,
        scale: sc, speed: 1.42,
        rateLimitMs: 110, rateTag: 'ev_p_basic',
        channel: 'player', maxLifeMs: 380
      });
    }

    if (isMage) {
      const mKey = pickMageElementEffect(weaponElem);
      const mSc = isUlt ? 0.78 : 0.56;
      return play(mKey, {
        x: sx, y: sy, z: sz, rotY,
        scale: mSc, speed: 1.32,
        rateLimitMs: 140, rateTag: `ev_mage_${skillObj.id}`,
        channel: 'player', maxLifeMs: isUlt ? 600 : 480
      });
    }

    const spec = PLAYER_SKILL_SPEC_V21223[skillObj.id] || { key: 'hit_blow_small', scale: 0.54, speed: 1.35, maxLifeMs: 460 };
    const lvBump = Math.min(0.10, Math.max(0, (skillLv || 1) - 1) * 0.015);
    const sc = Math.min(isUlt ? 0.90 : 0.70, Math.max(0.38, spec.scale + lvBump));

    if (pvfxMgr && spec.pvfx) {
      pvfxMgr.play(spec.pvfx, {
        x: sx, y: sy, z: sz,
        scale: spec.pvfx === 'status_poisoned' ? 1.05 : 1.15,
        opacity: 0.84, speed: 1.35
      });
    }

    if (spec.dualSideOff) {
      const okL = play(spec.key, {
        x: sx - rightX * spec.dualSideOff, y: sy, z: sz - rightZ * spec.dualSideOff, rotY,
        scale: sc, speed: spec.speed, tint: spec.tint || null,
        rateLimitMs: 110, rateTag: `ev_${skillObj.id}_L`, channel: 'player', maxLifeMs: spec.maxLifeMs
      });
      play(spec.key, {
        x: sx + rightX * spec.dualSideOff, y: sy, z: sz + rightZ * spec.dualSideOff, rotY,
        scale: sc, speed: spec.speed, tint: spec.tint || null,
        rateLimitMs: 110, rateTag: `ev_${skillObj.id}_R`, channel: 'player', maxLifeMs: spec.maxLifeMs
      });
      return okL;
    }

    if (spec.fourWay) {
      const ok0 = play(spec.key, {
        x: sx, y: sy, z: sz, rotY,
        scale: sc, speed: spec.speed, rateLimitMs: 120, rateTag: `ev_${skillObj.id}_0`,
        channel: 'player', maxLifeMs: 360
      });
      play(spec.key, {
        x: sx, y: sy, z: sz, rotY: rotY + Math.PI * 0.5,
        scale: sc, speed: spec.speed, rateLimitMs: 120, rateTag: `ev_${skillObj.id}_1`,
        channel: 'player', maxLifeMs: 360
      });
      setTimeout(() => {
        play(spec.key, {
          x: sx, y: sy, z: sz, rotY: rotY + Math.PI,
          scale: sc, speed: spec.speed, rateLimitMs: 80, rateTag: `ev_${skillObj.id}_2`,
          channel: 'player', maxLifeMs: 360
        });
        play(spec.key, {
          x: sx, y: sy, z: sz, rotY: rotY - Math.PI * 0.5,
          scale: sc, speed: spec.speed, rateLimitMs: 80, rateTag: `ev_${skillObj.id}_3`,
          channel: 'player', maxLifeMs: 360
        });
      }, 110);
      return ok0;
    }

    const okMain = play(spec.key, {
      x: sx, y: sy, z: sz, rotY,
      scale: sc, speed: spec.speed || 1.35, tint: spec.tint || null,
      rateLimitMs: 120, rateTag: `ev_${skillObj.id}`,
      channel: 'player', maxLifeMs: spec.maxLifeMs || 500
    });

    if (spec.subKey) {
      play(spec.subKey, {
        x: sx, y: sy, z: sz, rotY,
        scale: Math.min(isUlt ? 0.85 : 0.65, spec.subScale || 0.50),
        speed: (spec.speed || 1.35) * 1.05,
        rateLimitMs: 120, rateTag: `evsub_${skillObj.id}`,
        channel: 'player', maxLifeMs: Math.min(540, spec.maxLifeMs || 480)
      });
    }

    if (spec.repeat && spec.repeat > 1) {
      const gap = spec.repeatGapMs || 95;
      for (let r = 1; r < spec.repeat; r++) {
        const jx = (r % 2 === 0 ? -1 : 1) * 0.26;
        setTimeout(() => {
          play(spec.key, {
            x: sx + rightX * jx, y: sy + (r % 2) * 0.14, z: sz + rightZ * jx, rotY,
            scale: sc, speed: (spec.speed || 1.45), tint: spec.tint || null,
            rateLimitMs: 55, rateTag: `evrep_${skillObj.id}_${r}`,
            channel: 'player', maxLifeMs: Math.min(380, spec.maxLifeMs || 380)
          });
        }, r * gap);
      }
    }

    return okMain;
  }

  function playPlayerHit(x, worldY, z, isCritOrSkill = false) {
    const hy = Math.max(0.35, Number(worldY) || 1.02);
    if (pvfxMgr) {
      pvfxMgr.play(isCritOrSkill ? 'impacts_crit-hit' : 'impacts_hit-spark', {
        x, y: hy, z, scale: isCritOrSkill ? 1.02 : 0.78, opacity: 0.82, speed: 1.50
      });
    }
    return play(isCritOrSkill ? 'hit_spark' : 'hit_blow_small', {
      x, y: hy, z,
      scale: isCritOrSkill ? 0.56 : 0.44,
      speed: 1.40,
      rateLimitMs: isCritOrSkill ? 95 : 130,
      rateTag: isCritOrSkill ? 'ev_hit_imp' : 'ev_hit_norm',
      channel: 'player',
      maxLifeMs: 380
    });
  }

  function playPlayerHeal(x, y, z) {
    return play('heal_small', {
      x, y: (y || 0) + 0.25, z,
      scale: 0.65, speed: 1.25, force: true,
      rateLimitMs: 260, rateTag: 'ev_p_heal',
      channel: 'player', maxLifeMs: 550
    });
  }

  function playPlayerShield(x, y, z) {
    return play('shield_guard', {
      x, y: (y || 0) + 0.90, z,
      scale: 0.65, speed: 1.25, force: true,
      rateLimitMs: 260, rateTag: 'ev_p_shield',
      channel: 'player', maxLifeMs: 520
    });
  }

  function playPlayerDodge(x, y, z, rotY = 0) {
    if (pvfxMgr) {
      pvfxMgr.play('movement_dodge-roll-whoosh', {
        x, y: (y || 0) + 0.75, z, scale: 0.98, opacity: 0.80, speed: 1.55
      });
    }
    return play('rogue_smoke_step', {
      x, y: (y || 0) + 0.35, z, rotY,
      scale: 0.42, speed: 1.50,
      rateLimitMs: 220, rateTag: 'ev_p_dodge',
      channel: 'player', maxLifeMs: 360
    });
  }

  function stopAll() {
    if (pvfxMgr) pvfxMgr.clear();
    if (!ready || !ctx) return;
    try { ctx.stopAll(); } catch {}
    activeHandles.length = 0;
  }

  function renderFrame(dt, camera, renderer) {
    if (pvfxMgr) pvfxMgr.update(dt);
    if (!ready || !ctx || !camera) return;
    if (camera.position) {
      lastCamPos.x = camera.position.x;
      lastCamPos.y = camera.position.y;
      lastCamPos.z = camera.position.z;
    }
    if (activeHandles.length === 0) return;
    pruneActiveHandles(performance.now());
    if (activeHandles.length === 0) return;
    try {
      const frames = Math.max(0.0, Math.min(3.0, (dt || 0.016) * 60.0));
      ctx.setProjectionMatrix(camera.projectionMatrix.elements);
      ctx.setCameraMatrix(camera.matrixWorldInverse.elements);
      if (frames > 0) ctx.update(frames);
      ctx.draw();
      if (renderer && typeof renderer.resetState === 'function') {
        renderer.resetState();
      }
    } catch (err) {
      console.warn('[Effekseer] Render error — pausing Effekseer draw:', err);
      stopAll();
    }
  }

  return {
    initAsync,
    attachPvfxManager,
    isReady: () => ready,
    preloadBossFloor,
    preloadKeys,
    getFloorProfile,
    play,
    playBossPattern,
    playBossRoar,
    playBossCharge,
    playBossDeath,
    playPlayerAttack,
    playPlayerHit,
    playPlayerHeal,
    playPlayerShield,
    playPlayerDodge,
    stopAll,
    renderFrame
  };
}
