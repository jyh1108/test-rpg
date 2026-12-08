import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCTJoVXJCvfZq1t7xPQl-Org7bM-8YlFiw',
  authDomain: 'aincrad-raid.firebaseapp.com',
  projectId: 'aincrad-raid',
  storageBucket: 'aincrad-raid.firebasestorage.app',
  messagingSenderId: '185574180794',
  appId: '1:185574180794:web:5d47562567ed9588843f83'
};

const SYNTHETIC_EMAIL_DOMAIN = 'aincrad.local';
const USERNAME_REGEX = /^[a-zA-Z0-9_]{4,16}$/;
const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{1,6}$/;

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

const cloudState = {
  ready: false,
  uid: null,
  isAnonymous: true,
  isRegistered: false,
  username: null,
  status: 'connecting', // 'connecting' | 'online' | 'offline'
  lastSyncAt: null,
  syncTimer: null
};

let _authActionInProgress = false;
let _authReadyResolvers = [];
let _onAuthUpdatedCb = null;

function resolveAuthReadyWaiters() {
  if (_authReadyResolvers.length === 0) return;
  const list = _authReadyResolvers.splice(0, _authReadyResolvers.length);
  list.forEach((fn) => { try { fn(cloudState.uid); } catch {} });
}

export async function ensureCloudAuthReady(timeoutMs = 5000) {
  if (cloudState.ready && cloudState.uid) return cloudState.uid;
  if (auth.currentUser) {
    cloudState.uid = auth.currentUser.uid;
    cloudState.isAnonymous = Boolean(auth.currentUser.isAnonymous);
    cloudState.isRegistered = !cloudState.isAnonymous;
    cloudState.status = 'online';
    cloudState.ready = true;
    resolveAuthReadyWaiters();
    return cloudState.uid;
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = (uid) => {
      if (done) return;
      done = true;
      resolve(uid);
    };
    _authReadyResolvers.push(finish);
    setTimeout(() => finish(cloudState.uid), timeoutMs);
  });
}

export function normalizeUsername(rawId) {
  return String(rawId || '').trim().toLowerCase();
}

export function validateUsernameFormat(rawId) {
  const trimmed = String(rawId || '').trim();
  if (!trimmed) return { ok: false, error: '아이디를 입력해 주세요.' };
  if (trimmed.length < 4 || trimmed.length > 16) {
    return { ok: false, error: '아이디는 4~16자 이내로 입력해 주세요.' };
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return { ok: false, error: '아이디는 영문, 숫자, 밑줄(_)만 사용할 수 있습니다.' };
  }
  return { ok: true, display: trimmed, normalized: trimmed.toLowerCase() };
}

export function normalizeNickname(rawName) {
  return String(rawName || '').trim().toLowerCase();
}

export function validateNicknameFormat(rawName) {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return { ok: false, error: '닉네임을 입력해 주세요. (1~6자, 특수문자 제외)' };
  if (trimmed.length > 6) return { ok: false, error: '닉네임은 6글자 이내로 입력해 주세요.' };
  if (!NICKNAME_REGEX.test(trimmed)) {
    return { ok: false, error: '특수문자·공백·초성 없이 한글·영문·숫자만 입력해 주세요.' };
  }
  return { ok: true, display: trimmed, normalized: trimmed.toLowerCase() };
}

function usernameToEmail(normalizedId) {
  return `${normalizedId}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

function extractUsernameFromUser(user, remoteAcc = null) {
  if (remoteAcc?.username) return String(remoteAcc.username);
  if (user && !user.isAnonymous && user.email) {
    const at = user.email.indexOf('@');
    return at > 0 ? user.email.slice(0, at) : user.email;
  }
  return null;
}

function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/email-already-in-use' || code === 'auth/credential-already-in-use') {
    return '이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
    return '아이디 또는 비밀번호가 일치하지 않습니다.';
  }
  if (code === 'auth/weak-password') {
    return '비밀번호는 6자 이상으로 입력해 주세요.';
  }
  if (code === 'auth/too-many-requests') {
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (code === 'auth/network-request-failed') {
    return '네트워크 연결을 확인해 주세요.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase 콘솔에서 [Authentication → 로그인 방법 → 이메일/비밀번호]를 먼저 활성화해 주세요.';
  }
  if (code === 'permission-denied' || String(err?.message || '').includes('permission')) {
    return 'Firestore 보안 규칙 권한이 부족합니다. (usernames/nicknames 읽기·쓰기 허용 필요)';
  }
  return err?.message || '인증 처리 중 오류가 발생했습니다.';
}

export function getCloudStatus() {
  return { ...cloudState };
}

export function initFirebaseCloud({ onReady, onCloudAccountLoaded, onAuthUpdated } = {}) {
  _onAuthUpdatedCb = typeof onAuthUpdated === 'function' ? onAuthUpdated : null;

  onAuthStateChanged(auth, async (user) => {
    if (_authActionInProgress) return;
    if (user) {
      cloudState.uid = user.uid;
      cloudState.isAnonymous = Boolean(user.isAnonymous);
      cloudState.isRegistered = !cloudState.isAnonymous;
      cloudState.status = 'online';
      cloudState.ready = true;
      resolveAuthReadyWaiters();

      let remoteAcc = null;
      try {
        remoteAcc = await loadCloudAccount(user.uid);
      } catch (err) {
        console.warn('Cloud account load skipped:', err);
      }
      cloudState.username = extractUsernameFromUser(user, remoteAcc);

      if (onCloudAccountLoaded) {
        try {
          onCloudAccountLoaded(remoteAcc, {
            uid: user.uid,
            isAnonymous: cloudState.isAnonymous,
            isRegistered: cloudState.isRegistered,
            username: cloudState.username
          });
        } catch (err) {
          console.warn('onCloudAccountLoaded error:', err);
        }
      }
      if (_onAuthUpdatedCb) {
        try { _onAuthUpdatedCb(getCloudStatus()); } catch {}
      }
      if (onReady) onReady(user.uid);
    } else {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.warn('Anonymous sign-in error:', err);
        cloudState.status = 'offline';
        cloudState.ready = true;
        cloudState.isAnonymous = true;
        cloudState.isRegistered = false;
        cloudState.username = null;
        resolveAuthReadyWaiters();
        if (_onAuthUpdatedCb) {
          try { _onAuthUpdatedCb(getCloudStatus()); } catch {}
        }
        if (onReady) onReady(null);
      }
    }
  });
}

// === V21.89 ACCOUNT ID + PASSWORD AUTH & DUPLICATE PREVENTION ===
export async function checkUsernameAvailable(rawId) {
  const fmt = validateUsernameFormat(rawId);
  if (!fmt.ok) return { ok: false, available: false, error: fmt.error };

  const uid = await ensureCloudAuthReady();
  if (!uid) {
    return { ok: false, available: false, error: '서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.' };
  }

  try {
    const ref = doc(db, 'usernames', fmt.normalized);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return {
        ok: true,
        available: false,
        normalized: fmt.normalized,
        display: fmt.display,
        error: '이미 사용 중인 아이디입니다.'
      };
    }
    return {
      ok: true,
      available: true,
      normalized: fmt.normalized,
      display: fmt.display
    };
  } catch (err) {
    console.warn('checkUsernameAvailable error:', err);
    return { ok: false, available: false, error: mapFirebaseAuthError(err) };
  }
}

export async function registerWithUsernamePassword(rawId, password, currentAccount = null) {
  const fmt = validateUsernameFormat(rawId);
  if (!fmt.ok) return { ok: false, error: fmt.error };
  const pw = String(password || '');
  if (pw.length < 6) return { ok: false, error: '비밀번호는 6자 이상으로 입력해 주세요.' };

  await ensureCloudAuthReady();

  const preCheck = await checkUsernameAvailable(fmt.display);
  if (!preCheck.ok) return { ok: false, error: preCheck.error };
  if (!preCheck.available) {
    return { ok: false, code: 'username-taken', error: '이미 사용 중인 아이디입니다.' };
  }

  const email = usernameToEmail(fmt.normalized);
  _authActionInProgress = true;
  let linkedFromGuest = false;
  let user = null;

  try {
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      const cred = EmailAuthProvider.credential(email, pw);
      const res = await linkWithCredential(auth.currentUser, cred);
      user = res.user;
      linkedFromGuest = true;
    } else {
      const res = await createUserWithEmailAndPassword(auth, email, pw);
      user = res.user;
    }

    await runTransaction(db, async (tx) => {
      const uRef = doc(db, 'usernames', fmt.normalized);
      const uSnap = await tx.get(uRef);
      if (uSnap.exists() && uSnap.data()?.uid !== user.uid) {
        const dupErr = new Error('USERNAME_TAKEN');
        dupErr.code = 'auth/email-already-in-use';
        throw dupErr;
      }
      tx.set(uRef, {
        username: fmt.display,
        normalized: fmt.normalized,
        uid: user.uid,
        createdAt: Date.now()
      });
    });

    cloudState.uid = user.uid;
    cloudState.isAnonymous = false;
    cloudState.isRegistered = true;
    cloudState.username = fmt.display;
    cloudState.status = 'online';
    cloudState.ready = true;

    const accToSave = currentAccount || { characters: [], lastCharId: null };
    await saveCloudAccountNow(accToSave);
    await syncAccountNicknames(accToSave).catch(() => {});

    if (_onAuthUpdatedCb) {
      try { _onAuthUpdatedCb(getCloudStatus()); } catch {}
    }

    return {
      ok: true,
      uid: user.uid,
      username: fmt.display,
      linkedFromGuest
    };
  } catch (err) {
    console.warn('registerWithUsernamePassword error:', err);
    return {
      ok: false,
      code: err?.code || '',
      error: mapFirebaseAuthError(err)
    };
  } finally {
    _authActionInProgress = false;
  }
}

export async function loginWithUsernamePassword(rawId, password) {
  const fmt = validateUsernameFormat(rawId);
  if (!fmt.ok) return { ok: false, error: fmt.error };
  const pw = String(password || '');
  if (pw.length < 6) return { ok: false, error: '비밀번호는 6자 이상으로 입력해 주세요.' };

  const email = usernameToEmail(fmt.normalized);
  if (cloudState.syncTimer) {
    clearTimeout(cloudState.syncTimer);
    cloudState.syncTimer = null;
  }

  _authActionInProgress = true;
  try {
    const res = await signInWithEmailAndPassword(auth, email, pw);
    const user = res.user;
    const remoteAcc = await loadCloudAccount(user.uid);
    const displayName = extractUsernameFromUser(user, remoteAcc) || fmt.display;

    cloudState.uid = user.uid;
    cloudState.isAnonymous = false;
    cloudState.isRegistered = true;
    cloudState.username = displayName;
    cloudState.status = 'online';
    cloudState.ready = true;

    try {
      const uRef = doc(db, 'usernames', fmt.normalized);
      const uSnap = await getDoc(uRef);
      if (!uSnap.exists()) {
        await setDoc(uRef, {
          username: displayName,
          normalized: fmt.normalized,
          uid: user.uid,
          createdAt: Date.now()
        });
      }
    } catch {}

    if (remoteAcc) {
      await syncAccountNicknames(remoteAcc).catch(() => {});
    }

    if (_onAuthUpdatedCb) {
      try { _onAuthUpdatedCb(getCloudStatus()); } catch {}
    }

    return {
      ok: true,
      uid: user.uid,
      username: displayName,
      remoteAccount: remoteAcc || { characters: [], lastCharId: null, updatedAt: Date.now() }
    };
  } catch (err) {
    console.warn('loginWithUsernamePassword error:', err);
    return {
      ok: false,
      code: err?.code || '',
      error: mapFirebaseAuthError(err)
    };
  } finally {
    _authActionInProgress = false;
  }
}

export async function logoutToGuest() {
  if (cloudState.syncTimer) {
    clearTimeout(cloudState.syncTimer);
    cloudState.syncTimer = null;
  }
  _authActionInProgress = true;
  try {
    await signOut(auth);
    let anonUid = null;
    try {
      const anonRes = await signInAnonymously(auth);
      anonUid = anonRes?.user?.uid || null;
    } catch (err) {
      console.warn('Re-signInAnonymously after logout failed:', err);
    }
    cloudState.uid = anonUid;
    cloudState.isAnonymous = true;
    cloudState.isRegistered = false;
    cloudState.username = null;
    cloudState.status = anonUid ? 'online' : 'offline';
    cloudState.ready = true;

    if (_onAuthUpdatedCb) {
      try { _onAuthUpdatedCb(getCloudStatus()); } catch {}
    }
    return { ok: true, uid: anonUid };
  } catch (err) {
    console.warn('logoutToGuest error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  } finally {
    _authActionInProgress = false;
  }
}

// === V21.89 CHARACTER NICKNAME GLOBAL UNIQUENESS APIS ===
export async function checkNicknameAvailable(rawName, localCharacters = []) {
  const fmt = validateNicknameFormat(rawName);
  if (!fmt.ok) return { ok: false, available: false, error: fmt.error };

  const localHit = (localCharacters || []).some(
    (c) => c && normalizeNickname(c.name) === fmt.normalized
  );
  if (localHit) {
    return {
      ok: true,
      available: false,
      normalized: fmt.normalized,
      display: fmt.display,
      error: '이미 사용 중인 닉네임입니다.'
    };
  }

  const uid = await ensureCloudAuthReady();
  if (!uid) {
    return { ok: false, available: false, error: '서버 연결 후 닉네임 중복확인이 가능합니다.' };
  }

  try {
    const nSnap = await getDoc(doc(db, 'nicknames', fmt.normalized));
    if (nSnap.exists()) {
      return {
        ok: true,
        available: false,
        normalized: fmt.normalized,
        display: fmt.display,
        error: '이미 사용 중인 닉네임입니다.'
      };
    }

    try {
      const lbQ = query(collection(db, 'leaderboard'), where('name', '==', fmt.display), limit(1));
      const lbSnap = await getDocs(lbQ);
      if (!lbSnap.empty) {
        return {
          ok: true,
          available: false,
          normalized: fmt.normalized,
          display: fmt.display,
          error: '이미 사용 중인 닉네임입니다.'
        };
      }
    } catch (lbErr) {
      console.warn('Legacy leaderboard nickname check skipped:', lbErr);
    }

    return {
      ok: true,
      available: true,
      normalized: fmt.normalized,
      display: fmt.display
    };
  } catch (err) {
    console.warn('checkNicknameAvailable error:', err);
    return { ok: false, available: false, error: mapFirebaseAuthError(err) };
  }
}

export async function reserveCharacterNickname(rawName, charId) {
  const fmt = validateNicknameFormat(rawName);
  if (!fmt.ok) return { ok: false, error: fmt.error };

  const uid = await ensureCloudAuthReady();
  if (!uid) {
    return { ok: false, error: '서버 연결 상태를 확인해 주세요.' };
  }

  try {
    try {
      const lbQ = query(collection(db, 'leaderboard'), where('name', '==', fmt.display), limit(1));
      const lbSnap = await getDocs(lbQ);
      if (!lbSnap.empty) {
        const hit = lbSnap.docs[0].data();
        if (hit?.charId !== charId) {
          return { ok: false, code: 'nickname-taken', error: '이미 사용 중인 닉네임입니다.' };
        }
      }
    } catch {}

    await runTransaction(db, async (tx) => {
      const nRef = doc(db, 'nicknames', fmt.normalized);
      const nSnap = await tx.get(nRef);
      if (nSnap.exists() && nSnap.data()?.charId !== charId) {
        const err = new Error('NICKNAME_TAKEN');
        err.code = 'nickname-taken';
        throw err;
      }
      tx.set(nRef, {
        name: fmt.display,
        normalized: fmt.normalized,
        charId: charId || null,
        ownerUid: uid,
        createdAt: Date.now()
      });
    });

    return { ok: true, normalized: fmt.normalized, display: fmt.display };
  } catch (err) {
    if (err?.code === 'nickname-taken' || err?.message === 'NICKNAME_TAKEN') {
      return { ok: false, code: 'nickname-taken', error: '이미 사용 중인 닉네임입니다.' };
    }
    console.warn('reserveCharacterNickname error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}

export async function releaseCharacterNickname(rawName, charId) {
  const normalized = normalizeNickname(rawName);
  if (!normalized || !cloudState.uid) return false;
  try {
    const nRef = doc(db, 'nicknames', normalized);
    const nSnap = await getDoc(nRef);
    if (nSnap.exists()) {
      const d = nSnap.data();
      if (!d?.ownerUid || d.ownerUid === cloudState.uid || (charId && d.charId === charId)) {
        await deleteDoc(nRef);
      }
    }
  } catch (err) {
    console.warn('releaseCharacterNickname error:', err);
  }
  if (charId) {
    try {
      await deleteDoc(doc(db, 'leaderboard', charId));
    } catch {}
  }
  return true;
}

export async function syncAccountNicknames(accountObj) {
  if (!cloudState.uid || !accountObj || !Array.isArray(accountObj.characters)) return;
  for (const ch of accountObj.characters) {
    if (!ch || !ch.name) continue;
    const normalized = normalizeNickname(ch.name);
    if (!normalized || normalized.includes('/')) continue;
    try {
      const nRef = doc(db, 'nicknames', normalized);
      const nSnap = await getDoc(nRef);
      if (!nSnap.exists()) {
        await setDoc(nRef, {
          name: String(ch.name).trim(),
          normalized,
          charId: ch.id || null,
          ownerUid: cloudState.uid,
          createdAt: Date.now()
        });
      }
    } catch {}
  }
}

export async function loadCloudAccount(uid) {
  if (!uid) return null;
  const ref = doc(db, 'players', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  if (!data || !Array.isArray(data.characters)) return null;
  return {
    characters: data.characters,
    lastCharId: data.lastCharId || null,
    username: data.username || null,
    updatedAt: data.updatedAt || null
  };
}

export async function saveCloudAccountNow(accountObj) {
  if (!cloudState.uid || !accountObj) return false;
  const uid = cloudState.uid;
  const nowTs = Date.now();
  const payload = {
    uid,
    characters: accountObj.characters || [],
    lastCharId: accountObj.lastCharId || null,
    updatedAt: nowTs,
    serverUpdatedAt: serverTimestamp()
  };
  if (cloudState.username) {
    payload.username = cloudState.username;
  }
  await setDoc(doc(db, 'players', uid), payload, { merge: true });
  cloudState.status = 'online';
  cloudState.lastSyncAt = nowTs;

  const activeChar =
    (accountObj.characters || []).find((c) => c.id === accountObj.lastCharId) ||
    (accountObj.characters || [])[0];
  if (activeChar) {
    await setDoc(
      doc(db, 'leaderboard', activeChar.id),
      {
        charId: activeChar.id,
        ownerUid: uid,
        name: activeChar.name,
        jobId: activeChar.jobId,
        level: activeChar.level || 1,
        unlockedFloor: activeChar.unlockedFloor || 1,
        cp: activeChar.lastCp || 100,
        weaponElem: activeChar.equipped?.weapon?.element || 'none',
        petId: activeChar.equippedPetId || null,
        updatedAt: nowTs
      },
      { merge: true }
    );
  }
  return true;
}

export function scheduleCloudAccountSave(accountObj, delayMs = 900) {
  if (!cloudState.uid || !accountObj) return;
  if (cloudState.syncTimer) clearTimeout(cloudState.syncTimer);
  cloudState.syncTimer = setTimeout(async () => {
    try {
      await saveCloudAccountNow(accountObj);
    } catch (err) {
      console.warn('Cloud sync error:', err);
      cloudState.status = 'offline';
    }
  }, delayMs);
}

export async function fetchCpLeaderboard(maxCount = 20) {
  const q = query(collection(db, 'leaderboard'), orderBy('cp', 'desc'), limit(maxCount));
  const snap = await getDocs(q);
  const rows = [];
  snap.forEach((d) => rows.push(d.data()));
  return rows;
}

// === V14 GUILD FIRESTORE APIS ===
export async function listGuilds(maxCount = 30) {
  const q = query(collection(db, 'guilds'), orderBy('exp', 'desc'), limit(maxCount));
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
  return list;
}

export async function fetchGuild(guildId) {
  if (!guildId) return null;
  const snap = await getDoc(doc(db, 'guilds', guildId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function createGuildDoc(guildId, guildData) {
  if (!cloudState.uid || !guildId || !guildData) return false;
  await setDoc(doc(db, 'guilds', guildId), {
    ...guildData,
    updatedAt: Date.now()
  });
  return true;
}

export async function updateGuildDoc(guildId, patchData) {
  if (!cloudState.uid || !guildId || !patchData) return false;
  await updateDoc(doc(db, 'guilds', guildId), {
    ...patchData,
    updatedAt: Date.now()
  });
  return true;
}

export function guildDeleteField() {
  return deleteField();
}

export async function saveGuildDoc(guildId, guildData) {
  if (!cloudState.uid || !guildId || !guildData) return false;
  await setDoc(
    doc(db, 'guilds', guildId),
    {
      ...guildData,
      updatedAt: Date.now()
    },
    { merge: true }
  );
  return true;
}

export async function deleteGuildDoc(guildId) {
  if (!cloudState.uid || !guildId) return false;
  await deleteDoc(doc(db, 'guilds', guildId));
  return true;
}

// === V16 PARTY RECRUITMENT & REALTIME CO-OP FIRESTORE APIS ===
export async function listPartyRooms(maxCount = 30) {
  const q = query(collection(db, 'parties'), orderBy('updatedAt', 'desc'), limit(maxCount));
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
  return list;
}

export async function fetchPartyRoom(partyId) {
  if (!partyId) return null;
  const snap = await getDoc(doc(db, 'parties', partyId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function createPartyRoom(partyId, partyData) {
  if (!cloudState.uid || !partyId || !partyData) return false;
  await setDoc(doc(db, 'parties', partyId), {
    ...partyData,
    createdAt: partyData.createdAt || Date.now(),
    updatedAt: Date.now()
  });
  return true;
}

export async function updatePartyRoom(partyId, patchData) {
  if (!cloudState.uid || !partyId || !patchData) return false;
  await updateDoc(doc(db, 'parties', partyId), {
    ...patchData,
    updatedAt: Date.now()
  });
  return true;
}

export async function deletePartyRoom(partyId) {
  if (!cloudState.uid || !partyId) return false;
  await deleteDoc(doc(db, 'parties', partyId));
  return true;
}

export function subscribePartyRoom(partyId, onData, onError) {
  if (!partyId) return () => {};
  return onSnapshot(
    doc(db, 'parties', partyId),
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData({ id: snap.id, ...snap.data() });
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
