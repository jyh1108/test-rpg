// ==============================================================================
// js/effekseerVfx.js — V21.217 Effekseer WebGL Runtime & 1~30F Boss/Player VFX
//   - Self-contained async .efkpkg ZIP extractor (DecompressionStream + RFC1951 fallback)
//   - Strict Lazy Load: Player effects load in background after boot; Boss effects load
//     ONLY per-floor on boss entry, cached & reused, with strict timeout & skip-on-fail.
//   - Mobile-Safe: Max 12 concurrent active handles, max 1 instance for large/ult effects,
//     distance culling, and 100% transparent fallback to saoElemVfxV21216 / combatVfx.
//   - Runtime: Effekseer for WebGL v1.70e (MIT License — see js/vendor/LICENSE)
//   - Effects: 40 Effekseer official sample .efkpkg effects (CC0)
// ==============================================================================

const EFK_CACHE_VER = '21221';
const _resolveEfkRel = (rel, fallback) => {
  try { return new URL(rel, import.meta.url).href; } catch { return fallback; }
};
const EFK_JS_URL = _resolveEfkRel(`./vendor/effekseer.min.js?v=${EFK_CACHE_VER}`, `./js/vendor/effekseer.min.js?v=${EFK_CACHE_VER}`);
const EFK_WASM_URL = _resolveEfkRel(`./vendor/effekseer.wasm?v=${EFK_CACHE_VER}`, `./js/vendor/effekseer.wasm?v=${EFK_CACHE_VER}`);
const EFK_ASSETS_DIR = _resolveEfkRel('../assets/effects/', './assets/effects/');

const MAX_CONCURRENT_HANDLES = 12;
const CULL_DISTANCE = 48.0;
const SINGLE_INSTANCE_KEYS = new Set([
  'boss_meteo',
  'boss_snowstorm',
  'boss_magma_aura',
  'boss_death',
  'boss_tornado'
]);

export const PLAYER_EFK_KEYS = [
  'player_sword1',
  'player_sword2',
  'player_ribbon_sword',
  'player_sword_ember',
  'player_sword_lightning',
  'player_sword_moonlight',
  'player_sword_sacred',
  'player_sword_storm',
  'player_magic_sword',
  'player_hit',
  'player_impact',
  'player_heal',
  'player_shield',
  'player_blood_lance'
];

// Explicit 1~30F Floor-by-Floor Elemental Effect Mapping (Covers ALL 26 boss_*.efkpkg!)
export const FLOOR_EFK_PROFILES_V21217 = {
  1:  { elem: 'earth',   cast: null, line: 'boss_earth_magic',    cone: 'boss_earth_magic',    burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_rock',             proj: 'boss_rock',             preload: ['boss_earth_magic', 'boss_rock', 'boss_shockwave', 'boss_death'] },
  2:  { elem: 'wind',    cast: null, line: 'boss_wind_magic',     cone: 'boss_wind_magic',     burst: 'boss_tornado',          slam: 'boss_shockwave', ult: 'boss_tornado',          proj: 'boss_wind_magic',       preload: ['boss_wind_magic', 'boss_tornado', 'boss_shockwave', 'boss_death'] },
  3:  { elem: 'dark',    cast: null, line: 'boss_dark_magic',     cone: 'boss_dark_magic',     burst: 'boss_dark',             slam: 'boss_shockwave', ult: 'boss_dark',             proj: 'boss_dark_magic',       preload: ['boss_dark_magic', 'boss_dark', 'boss_shockwave', 'boss_death'] },
  4:  { elem: 'foxfire', cast: null, line: 'boss_homing_laser',   cone: 'boss_flame',          burst: 'boss_fire_ball',        slam: 'boss_flame',     ult: 'boss_flame',            proj: 'boss_homing_laser',     tint: [105, 248, 255, 255], preload: ['boss_flame', 'boss_fire_ball', 'boss_homing_laser', 'boss_shockwave', 'boss_death'] },
  5:  { elem: 'earth',   cast: null, line: 'boss_water_magic',    cone: 'boss_earth_magic',    burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_earth_magic',      proj: 'boss_water_magic',      preload: ['boss_earth_magic', 'boss_rock', 'boss_water_magic', 'boss_shockwave', 'boss_death'] },
  6:  { elem: 'fire',    cast: null, line: 'boss_flame',          cone: 'boss_fire_magic',     burst: 'boss_fire_ball',        slam: 'boss_shockwave', ult: 'boss_flame',            proj: 'boss_fire_ball',        preload: ['boss_fire_magic', 'boss_fire_ball', 'boss_flame', 'boss_shockwave', 'boss_death'] },
  7:  { elem: 'dark',    cast: null, line: 'boss_dark_magic',     cone: 'boss_dark',           burst: 'boss_dark',             slam: 'boss_shockwave', ult: 'boss_dark_magic',       proj: 'boss_dark_magic',       preload: ['boss_dark_magic', 'boss_dark', 'boss_shockwave', 'boss_death'] },
  8:  { elem: 'water',   cast: null, line: 'boss_water_magic',    cone: 'boss_water_magic',    burst: 'boss_water_impact',     slam: 'boss_shockwave', ult: 'boss_water_impact',     proj: 'boss_water_magic',      preload: ['boss_water_magic', 'boss_water_impact', 'boss_shockwave', 'boss_death'] },
  9:  { elem: 'earth',   cast: null, line: 'boss_flame',          cone: 'boss_earth_magic',    burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_rock',             proj: 'boss_rock',             preload: ['boss_earth_magic', 'boss_rock', 'boss_flame', 'boss_shockwave', 'boss_death'] },
  10: { elem: 'fire',    cast: null, line: 'boss_laser',          cone: 'boss_flame',          burst: 'boss_fire_magic',       slam: 'boss_shockwave', ult: 'boss_flame',            proj: 'boss_laser',            preload: ['boss_fire_magic', 'boss_flame', 'boss_laser', 'boss_shockwave', 'boss_death'] },
  11: { elem: 'ice',     cast: null, line: 'boss_ice_magic',      cone: 'boss_wind_magic',     burst: 'boss_icicle',           slam: 'boss_shockwave', ult: 'boss_icicle',           proj: 'boss_ice_magic',        preload: ['boss_ice_magic', 'boss_icicle', 'boss_wind_magic', 'boss_shockwave', 'boss_death'] },
  12: { elem: 'ice',     cast: null, line: 'boss_ice_magic',      cone: 'boss_ice_magic',      burst: 'boss_icicle',           slam: 'boss_shockwave', ult: 'boss_snowstorm',        proj: 'boss_icicle',           aura: 'boss_snowstorm', preload: ['boss_ice_magic', 'boss_icicle', 'boss_snowstorm', 'boss_shockwave', 'boss_death'] },
  13: { elem: 'earth',   cast: null, line: 'boss_light_magic',    cone: 'boss_earth_magic',    burst: 'boss_tornado',          slam: 'boss_shockwave', ult: 'boss_tornado',          proj: 'boss_light_magic',      preload: ['boss_earth_magic', 'boss_tornado', 'boss_light_magic', 'boss_shockwave', 'boss_death'] },
  14: { elem: 'dark',    cast: null, line: 'boss_dark_magic',     cone: 'boss_dark_magic',     burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_dark_magic',       proj: 'boss_dark_magic',       preload: ['boss_dark_magic', 'boss_rock', 'boss_shockwave', 'boss_death'] },
  15: { elem: 'water',   cast: null, line: 'boss_water_magic',    cone: 'boss_dark_magic',     burst: 'boss_water_impact',     slam: 'boss_tornado',   ult: 'boss_water_impact',     proj: 'boss_water_magic',      preload: ['boss_water_magic', 'boss_water_impact', 'boss_tornado', 'boss_dark_magic', 'boss_death'] },
  16: { elem: 'light',   cast: null, line: 'boss_laser',          cone: 'boss_light_magic',    burst: 'boss_holy',             slam: 'boss_shockwave', ult: 'boss_holy',             proj: 'boss_laser',            preload: ['boss_light_magic', 'boss_holy', 'boss_laser', 'boss_shockwave', 'boss_death'] },
  17: { elem: 'wind',    cast: null, line: 'boss_wind_magic',     cone: 'boss_light_magic',    burst: 'boss_tornado',          slam: 'boss_shockwave', ult: 'boss_tornado',          proj: 'boss_wind_magic',       preload: ['boss_wind_magic', 'boss_light_magic', 'boss_tornado', 'boss_shockwave', 'boss_death'] },
  18: { elem: 'earth',   cast: null, line: 'boss_earth_magic',    cone: 'boss_holy',           burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_holy',             proj: 'boss_earth_magic',      preload: ['boss_earth_magic', 'boss_rock', 'boss_holy', 'boss_shockwave', 'boss_death'] },
  19: { elem: 'fire',    cast: null, line: 'boss_flame',          cone: 'boss_fire_magic',     burst: 'boss_fire_ball',        slam: 'boss_shockwave', ult: 'boss_magma_aura',       proj: 'boss_fire_ball',        aura: 'boss_magma_aura', preload: ['boss_fire_magic', 'boss_fire_ball', 'boss_flame', 'boss_magma_aura', 'boss_laser', 'boss_shockwave', 'boss_death'] },
  20: { elem: 'earth',   cast: null, line: 'boss_laser',          cone: 'boss_earth_magic',    burst: 'boss_rock',             slam: 'boss_shockwave', ult: 'boss_rock',             proj: 'boss_laser',            preload: ['boss_earth_magic', 'boss_rock', 'boss_shockwave', 'boss_laser', 'boss_death'] },
  21: { elem: 'light',   cast: null, line: 'boss_wind_magic',     cone: 'boss_light_magic',    burst: 'boss_holy',             slam: 'boss_tornado',   ult: 'boss_holy',             proj: 'boss_wind_magic',       preload: ['boss_light_magic', 'boss_holy', 'boss_wind_magic', 'boss_tornado', 'boss_death'] },
  22: { elem: 'light',   cast: null, line: 'boss_laser',          cone: 'boss_light_magic',    burst: 'boss_homing_laser',     slam: 'boss_meteo',     ult: 'boss_meteo',            proj: 'boss_homing_laser',     preload: ['boss_laser', 'boss_homing_laser', 'boss_light_magic', 'boss_meteo', 'boss_death'] },
  23: { elem: 'thunder', cast: null, line: 'boss_laser',          cone: 'boss_thunder_magic',  burst: 'boss_homing_laser',     slam: 'boss_shockwave', ult: 'boss_laser',            proj: 'boss_homing_laser',     preload: ['boss_thunder_magic', 'boss_laser', 'boss_homing_laser', 'boss_shockwave', 'boss_death'] },
  24: { elem: 'water',   cast: null, line: 'boss_water_magic',    cone: 'boss_water_magic',    burst: 'boss_water_impact',     slam: 'boss_shockwave', ult: 'boss_tornado',          proj: 'boss_water_magic',      preload: ['boss_water_magic', 'boss_water_impact', 'boss_tornado', 'boss_shockwave', 'boss_death'] },
  25: { elem: 'wind',    cast: null, line: 'boss_wind_magic',     cone: 'boss_light_magic',    burst: 'boss_tornado',          slam: 'boss_shockwave', ult: 'boss_tornado',          proj: 'boss_wind_magic',       preload: ['boss_wind_magic', 'boss_tornado', 'boss_light_magic', 'boss_shockwave', 'boss_death'] },
  26: { elem: 'dark',    cast: null, line: 'boss_dark_magic',     cone: 'boss_dark',           burst: 'boss_dark',             slam: 'boss_shockwave', ult: 'boss_dark_magic',       proj: 'boss_dark_magic',       preload: ['boss_dark_magic', 'boss_dark', 'boss_shockwave', 'boss_death'] },
  27: { elem: 'thunder', cast: null, line: 'boss_thunder_magic',  cone: 'boss_thunder',        burst: 'boss_lightning_strike', slam: 'boss_shockwave', ult: 'boss_lightning_strike', proj: 'boss_thunder',          preload: ['boss_thunder_magic', 'boss_lightning_strike', 'boss_thunder', 'boss_shockwave', 'boss_death'] },
  28: { elem: 'lava',    cast: null, line: 'boss_flame',          cone: 'boss_flame',          burst: 'boss_fire_ball',        slam: 'boss_shockwave', ult: 'boss_meteo',            proj: 'boss_fire_ball',        aura: 'boss_magma_aura', preload: ['boss_magma_aura', 'boss_flame', 'boss_fire_ball', 'boss_meteo', 'boss_shockwave', 'boss_death'] },
  29: { elem: 'light',   cast: null, line: 'boss_laser',          cone: 'boss_light_magic',    burst: 'boss_holy',             slam: 'boss_shockwave', ult: 'boss_holy',             proj: 'boss_light_magic',      preload: ['boss_light_magic', 'boss_holy', 'boss_laser', 'boss_shockwave', 'boss_death'] },
  30: { elem: 'chaos',   cast: null, line: 'boss_laser',          cone: 'boss_flame',          burst: 'boss_lightning_strike', slam: 'boss_shockwave', ult: 'boss_meteo',            proj: 'boss_fire_ball',        aura: 'boss_dark', preload: ['boss_fire_ball', 'boss_flame', 'boss_icicle', 'boss_snowstorm', 'boss_lightning_strike', 'boss_thunder', 'boss_dark', 'boss_meteo', 'boss_laser', 'boss_shockwave', 'boss_death'] }
};

// Player skill ID -> Effekseer effect key mapping (Covers ALL 14 player_*.efkpkg!)
const PLAYER_SKILL_EFK_MAP = {
  shield_bash:         'player_impact',
  iron_guard_slash:    'player_sword1',
  howl:                'player_sword_storm',
  sunlight_slant:      'player_sword_sacred',
  guardian_sanctuary:  'player_shield',
  aegis_counter:       'player_sword_sacred',
  sonic_leap:          'player_sword_storm',
  crescent_slash:      'player_sword_moonlight',
  vertical_arc:        'player_sword_moonlight',
  horizontal_square:   'player_sword_storm',
  vorpal_strike:       'player_sword_ember',
  nova_ascension:      'player_sword_sacred',
  linear:              'player_blood_lance',
  parallel_sting:      'player_blood_lance',
  quadruple_pain:      'player_blood_lance',
  flashing_penetrator: 'player_sword_lightning',
  luminous_sting:      'player_sword_lightning',
  star_splash:         'player_sword_sacred',
  shadow_stitch:       'player_sword_moonlight',
  fade_edge:           'player_sword_moonlight',
  venom_fang:          'player_ribbon_sword',
  rapid_bite:          'player_ribbon_sword',
  crimson_dance:       'player_blood_lance',
  phantom_assassinate: 'player_sword_ember',
  avalanche_cleave:    'player_sword_ember',
  heavy_breaker:       'player_impact',
  cyclone_blade:       'player_sword_storm',
  cascade:             'player_sword_storm',
  earth_shatter:       'player_impact',
  crimson_execution:   'player_sword_ember',
  double_circular:     'player_ribbon_sword',
  twin_fang:           'player_sword2',
  end_revolver:        'player_sword_lightning',
  phantom_rush:        'player_sword_lightning',
  starburst_stream:    'player_sword_lightning',
  the_eclipse:         'player_magic_sword'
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
// EFFEKSEER VFX MANAGER SINGLETON FACTORY
// ==============================================================================
export function createEffekseerVfxManager() {
  let ctx = null;
  let ready = false;
  let failed = false;
  let initPromise = null;
  let lastCamPos = { x: 0, y: 5, z: 10 };

  const loadedEffects = new Map();
  const loadingPromises = new Map();
  const failedKeys = new Set();
  const activeHandles = [];
  const lastSpawnByTag = new Map();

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
        c.init(gl, { instanceMaxCount: 2400, squareMaxCount: 8000 });
        if (typeof c.setRestorationOfStatesFlag === 'function') {
          c.setRestorationOfStatesFlag(true);
        }
        ctx = c;
        ready = true;
        console.info('[Effekseer] Runtime v1.70e ready on shared Three.js WebGL context.');

        // Background-load player effects ONLY after runtime is ready (never blocks boot!)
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
    if (!key || failed || !ready || !ctx) return Promise.resolve(null);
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
    const unique = Array.from(new Set(keys)).filter((k) => !loadedEffects.has(k) && !failedKeys.has(k));
    if (unique.length === 0) return Promise.resolve([]);
    return Promise.all(unique.map((k) => loadEffectKey(k, timeoutMs).catch(() => null)));
  }

  function preloadBossFloor(floorNum) {
    const fl = Math.max(1, Math.min(30, Math.round(Number(floorNum || 1))));
    const prof = FLOOR_EFK_PROFILES_V21217[fl] || FLOOR_EFK_PROFILES_V21217[1];
    if (!ready) {
      if (initPromise) initPromise.then((ok) => { if (ok) preloadKeys(prof.preload, 6000); });
      return Promise.resolve([]);
    }
    return preloadKeys(prof.preload, 6000);
  }

  function pruneActiveHandles() {
    for (let i = activeHandles.length - 1; i >= 0; i--) {
      try {
        if (!activeHandles[i].handle || !activeHandles[i].handle.exists) {
          activeHandles.splice(i, 1);
        }
      } catch {
        activeHandles.splice(i, 1);
      }
    }
  }

  function play(key, opts = {}) {
    if (!ready || !ctx || !key || key === 'boss_magic_circle') return false;
    const efk = loadedEffects.get(key);
    if (!efk || !efk.isLoaded) {
      if (!failedKeys.has(key) && !loadingPromises.has(key)) loadEffectKey(key, 5500);
      return false;
    }

    const {
      x = 0, y = 0.08, z = 0,
      rotX = 0, rotY = 0, rotZ = 0,
      scale = 1.0,
      speed = 1.0,
      tint = null,
      force = false,
      rateLimitMs = 0,
      rateTag = key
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

    pruneActiveHandles();

    const isSingle = SINGLE_INSTANCE_KEYS.has(key);
    if (isSingle) {
      for (let i = activeHandles.length - 1; i >= 0; i--) {
        if (activeHandles[i].key === key) {
          try { activeHandles[i].handle.stop(); } catch {}
          activeHandles.splice(i, 1);
        }
      }
    }

    while (activeHandles.length >= MAX_CONCURRENT_HANDLES) {
      const dropIdx = activeHandles.findIndex((h) => !h.single);
      const victim = activeHandles.splice(dropIdx >= 0 ? dropIdx : 0, 1)[0];
      try { victim?.handle?.stop(); } catch {}
    }

    try {
      const h = ctx.play(efk, x, y, z);
      if (!h) return false;
      if (rotX || rotY || rotZ) h.setRotation(rotX, rotY, rotZ);
      const sc = Math.max(0.15, Math.min(6.0, Number(scale) || 1.0));
      h.setScale(sc, sc, sc);
      if (speed && speed !== 1.0 && typeof h.setSpeed === 'function') h.setSpeed(speed);
      if (typeof h.setAllColor === 'function') {
        // V21.221: Crisp, eye-friendly Effekseer brightness (clearly visible on all maps without whiteout!)
        if (Array.isArray(tint) && tint.length === 4) {
          h.setAllColor(
            Math.round(tint[0] * 0.84),
            Math.round(tint[1] * 0.84),
            Math.round(tint[2] * 0.84),
            Math.min(226, Math.round(tint[3] * 0.90))
          );
        } else {
          h.setAllColor(204, 204, 204, 222);
        }
      }
      activeHandles.push({ handle: h, key, single: isSingle });
      return true;
    } catch {
      return false;
    }
  }

  function getFloorProfile(floorNum) {
    const fl = Math.max(1, Math.min(30, Math.round(Number(floorNum || 1))));
    return FLOOR_EFK_PROFILES_V21217[fl] || FLOOR_EFK_PROFILES_V21217[1];
  }

  function playBossPattern(floorNum, role = 'burst', opts = {}) {
    if (role === 'cast') return false;
    const prof = getFloorProfile(floorNum);
    const effRole = role === 'donut' ? 'slam' : (role === 'summon' ? 'burst' : role);
    const key = prof[effRole] || prof.burst || 'boss_shockwave';
    if (!key || key === 'boss_magic_circle') return false;
    const roleMult = effRole === 'ult' ? 1.60 : (effRole === 'line' ? 1.32 : (effRole === 'slam' ? 1.28 : 1.20));
    const scale = Math.max(0.85, Math.min(3.4, (opts.scale || 1.0) * roleMult));
    return play(key, {
      ...opts,
      scale,
      tint: opts.tint || prof.tint || null,
      force: effRole === 'ult' || Boolean(opts.force)
    });
  }

  function playBossDeath(x, y, z) {
    return play('boss_death', { x, y: Math.max(0.4, y || 1.0), z, scale: 1.65, force: true });
  }

  let _basicComboToggle = 0;
  function playPlayerAttack(skillObj, weaponTypeId, x, y, z, aimX, aimZ, isUlt = false, skillLv = 1, isMage = false, targetPos = null) {
    const rotY = Math.atan2(aimX || 0, aimZ || 1);
    const lvMult = 1.0 + Math.min(0.45, (Math.max(1, skillLv || 1) - 1) * 0.05) + (isUlt ? 0.35 : 0);
    const reachOff = !skillObj
      ? ((weaponTypeId === 'greatsword' || weaponTypeId === 'rapier') ? 0.98 : 0.78)
      : ((weaponTypeId === 'greatsword' || weaponTypeId === 'rapier') ? 1.15 : 0.92);
    let sx = x + (aimX || 0) * reachOff;
    let sz = z + (aimZ || 0) * reachOff;
    if (targetPos && typeof targetPos.x === 'number' && typeof targetPos.z === 'number') {
      // Anchor right at the strike center / blade-to-target contact zone!
      sx = targetPos.x;
      sz = targetPos.z;
    }
    const sy = y + 1.02;
    if (!skillObj) {
      let key = 'player_sword1';
      if (isMage) key = 'player_magic_sword';
      else if (weaponTypeId === 'rapier') key = 'player_blood_lance';
      else {
        const seq = ['player_sword1', 'player_sword2', 'player_ribbon_sword'];
        key = seq[(_basicComboToggle++) % seq.length];
      }
      return play(key, {
        x: sx, y: sy, z: sz,
        rotY, scale: 0.70, speed: 1.25, rateLimitMs: 100, rateTag: 'player_basic'
      });
    }
    const key = isMage ? 'player_magic_sword' : (PLAYER_SKILL_EFK_MAP[skillObj.id] || 'player_sword_sacred');
    return play(key, {
      x: sx, y: sy, z: sz,
      rotY, scale: 0.88 * lvMult, speed: 1.15, rateLimitMs: 140, rateTag: `sk_${skillObj.id}`
    });
  }

  function playPlayerHit(x, worldY, z, isCritOrSkill = false) {
    // V21.218: Uses exact worldY at blade-to-target surface contact (zero spurious +1.0 offset!)
    return play(isCritOrSkill ? 'player_impact' : 'player_hit', {
      x, y: Math.max(0.25, Number(worldY) || 1.05), z,
      scale: isCritOrSkill ? 0.92 : 0.68,
      speed: 1.22,
      rateLimitMs: isCritOrSkill ? 75 : 115,
      rateTag: isCritOrSkill ? 'hit_imp' : 'hit_norm'
    });
  }

  function playPlayerHeal(x, y, z) {
    return play('player_heal', { x, y: y + 0.15, z, scale: 0.95, force: true, rateLimitMs: 250, rateTag: 'p_heal' });
  }

  function playPlayerShield(x, y, z) {
    return play('player_shield', { x, y: y + 0.95, z, scale: 0.95, force: true, rateLimitMs: 250, rateTag: 'p_shield' });
  }

  function stopAll() {
    if (!ready || !ctx) return;
    try { ctx.stopAll(); } catch {}
    activeHandles.length = 0;
  }

  function renderFrame(dt, camera, renderer) {
    if (!ready || !ctx || !camera) return;
    if (camera.position) {
      lastCamPos.x = camera.position.x;
      lastCamPos.y = camera.position.y;
      lastCamPos.z = camera.position.z;
    }
    if (activeHandles.length === 0) return;
    pruneActiveHandles();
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
    isReady: () => ready,
    preloadBossFloor,
    preloadKeys,
    getFloorProfile,
    play,
    playBossPattern,
    playBossDeath,
    playPlayerAttack,
    playPlayerHit,
    playPlayerHeal,
    playPlayerShield,
    stopAll,
    renderFrame
  };
}
