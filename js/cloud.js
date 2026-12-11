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
import {
  getDatabase,
  ref as rtdbRef,
  set as rtdbSet,
  update as rtdbUpdate,
  get as rtdbGet,
  push as rtdbPush,
  remove as rtdbRemove,
  onValue as rtdbOnValue,
  onChildAdded as rtdbOnChildAdded,
  onChildChanged as rtdbOnChildChanged,
  onChildRemoved as rtdbOnChildRemoved,
  onDisconnect as rtdbOnDisconnect,
  serverTimestamp as rtdbServerTimestamp,
  query as rtdbQuery,
  limitToLast as rtdbLimitToLast
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCTJoVXJCvfZq1t7xPQl-Org7bM-8YlFiw',
  authDomain: 'aincrad-raid.firebaseapp.com',
  projectId: 'aincrad-raid',
  storageBucket: 'aincrad-raid.firebasestorage.app',
  messagingSenderId: '185574180794',
  appId: '1:185574180794:web:5d47562567ed9588843f83',
  databaseURL: 'https://aincrad-raid-default-rtdb.asia-southeast1.firebasedatabase.app'
};

const SYNTHETIC_EMAIL_DOMAIN = 'aincrad.local';
const USERNAME_REGEX = /^[a-zA-Z0-9_]{4,16}$/;
const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{1,6}$/;

// V21.144 BETA TEST SEASON 1 CLEAN EPOCH:
// Automatically isolates & resets all pre-beta characters, chat, rankings, guilds, friends, and nicknames!
export const BETA_TEST_EPOCH = 'beta_s1_20261209';
export const CLIENT_APP_VERSION = '2.1.196';

export function compareClientVersions(a, b) {
  const parse = (v) => String(v || '')
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map((part) => {
      const m = part.match(/^(\d+)/);
      return m ? Number(m[1]) : 0;
    });
  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}
function isCurrentBetaDoc(data) {
  return Boolean(data && data.betaEpoch === BETA_TEST_EPOCH);
}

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
  syncTimer: null,
  quotaLimited: false,
  lastErrorCode: null,
  lastErrorMsg: '',
  lastErrorAt: 0,
  presenceFromCache: false,
  lastPresenceServerAt: 0,
  lastPresenceWriteAt: 0,
  inTownLocked: false,
  openFieldIdLocked: '',
  pendingAccountSave: null,
  lastLeaderboardSig: '',
  lastLeaderboardWriteAt: 0,
  rtdbEnabled: false,
  rtdbConnected: false,
  rtdbUrl: '',
  rtdbError: ''
};

// === V21.169 FIREBASE REALTIME DATABASE (RTDB) HYBRID CONTROLLER ===
// Routes Town real-time presence (with server onDisconnect), 250ms movement poses, & Town chat
// to RTDB (unlimited reads/writes on Spark Free Plan!), while keeping Accounts/Ranking/Guilds/Friends on Firestore.
let rtdb = null;
let _rtdbInfoUnsub = null;
let _lastRtdbOnlineProfile = null;
const _rtdbActivatedListeners = [];

function normalizeRtdbUrl(rawUrl) {
  const s = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^https:\/\/[a-z0-9.-]+\.(?:firebaseio\.com|firebasedatabase\.app)$/i.test(s)) {
    return '';
  }
  return s;
}

function getRtdbRootPrefix() {
  return `aincrad/${BETA_TEST_EPOCH}`;
}

export function isRtdbActive() {
  return Boolean(rtdb && cloudState.rtdbEnabled);
}

export function onRtdbActivated(cb) {
  if (typeof cb !== 'function') return () => {};
  _rtdbActivatedListeners.push(cb);
  return () => {
    const idx = _rtdbActivatedListeners.indexOf(cb);
    if (idx >= 0) _rtdbActivatedListeners.splice(idx, 1);
  };
}

function armRtdbDisconnectAndSync(uid, profileObj = null) {
  if (!rtdb || !uid) return;
  try {
    const base = getRtdbRootPrefix();
    const presRef = rtdbRef(rtdb, `${base}/presence/${uid}`);
    const poseRef = rtdbRef(rtdb, `${base}/town_poses/${uid}`);
    rtdbOnDisconnect(presRef).update({
      online: false,
      inTown: false,
      lastSeenAt: rtdbServerTimestamp()
    }).catch(() => {});
    rtdbOnDisconnect(poseRef).remove().catch(() => {});
    if (profileObj) {
      _lastRtdbOnlineProfile = { ...profileObj };
    }
  } catch {}
}

export function configureRtdbUrl(rawUrl) {
  const cleanUrl = normalizeRtdbUrl(rawUrl);
  if (!cleanUrl) return false;
  if (rtdb && cloudState.rtdbUrl === cleanUrl) return true;
  try {
    rtdb = getDatabase(app, cleanUrl);
    cloudState.rtdbEnabled = true;
    cloudState.rtdbUrl = cleanUrl;
    cloudState.rtdbError = '';
    if (_rtdbInfoUnsub) {
      try { _rtdbInfoUnsub(); } catch {}
      _rtdbInfoUnsub = null;
    }
    const connRef = rtdbRef(rtdb, '.info/connected');
    _rtdbInfoUnsub = rtdbOnValue(connRef, (snap) => {
      const isConn = Boolean(snap && snap.val());
      cloudState.rtdbConnected = isConn;
      if (isConn && cloudState.uid) {
        armRtdbDisconnectAndSync(cloudState.uid, _lastRtdbOnlineProfile);
        if (_lastRtdbOnlineProfile) {
          updateMyPresence(_lastRtdbOnlineProfile, true).catch(() => {});
        }
      }
    });
    _rtdbActivatedListeners.slice().forEach((fn) => {
      try { fn(cleanUrl); } catch {}
    });
    return true;
  } catch (err) {
    cloudState.rtdbError = String(err?.message || err || 'RTDB init error').slice(0, 120);
    console.warn('configureRtdbUrl failed:', err);
    return false;
  }
}

if (FIREBASE_CONFIG.databaseURL) {
  configureRtdbUrl(FIREBASE_CONFIG.databaseURL);
}

export function setPresenceTownModeFlag(isInTown) {
  cloudState.inTownLocked = Boolean(isInTown);
}

function recordCloudDbError(err, tag = '') {
  const code = String(err?.code || '');
  const msg = String(err?.message || err || '');
  const isQuota = code === 'resource-exhausted' || /quota|resource-exhausted/i.test(msg);
  cloudState.lastErrorCode = isQuota ? 'resource-exhausted' : (code || 'error');
  cloudState.lastErrorMsg = tag ? `[${tag}] ${msg.slice(0, 120)}` : msg.slice(0, 120);
  cloudState.lastErrorAt = Date.now();
  if (isQuota) cloudState.quotaLimited = true;
}

function clearCloudDbError() {
  cloudState.quotaLimited = false;
  cloudState.lastErrorCode = null;
  cloudState.lastErrorMsg = '';
}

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
    if (nSnap.exists() && isCurrentBetaDoc(nSnap.data())) {
      return {
        ok: true,
        available: false,
        normalized: fmt.normalized,
        display: fmt.display,
        error: '이미 사용 중인 닉네임입니다.'
      };
    }

    try {
      const lbQ = query(collection(db, 'leaderboard'), where('name', '==', fmt.display), limit(5));
      const lbSnap = await getDocs(lbQ);
      const activeHit = lbSnap.docs.some((d) => isCurrentBetaDoc(d.data()));
      if (activeHit) {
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
      const lbQ = query(collection(db, 'leaderboard'), where('name', '==', fmt.display), limit(5));
      const lbSnap = await getDocs(lbQ);
      const conflict = lbSnap.docs.some((d) => {
        const hit = d.data();
        return isCurrentBetaDoc(hit) && hit?.charId !== charId;
      });
      if (conflict) {
        return { ok: false, code: 'nickname-taken', error: '이미 사용 중인 닉네임입니다.' };
      }
    } catch {}

    await runTransaction(db, async (tx) => {
      const nRef = doc(db, 'nicknames', fmt.normalized);
      const nSnap = await tx.get(nRef);
      if (nSnap.exists() && isCurrentBetaDoc(nSnap.data()) && nSnap.data()?.charId !== charId) {
        const err = new Error('NICKNAME_TAKEN');
        err.code = 'nickname-taken';
        throw err;
      }
      tx.set(nRef, {
        name: fmt.display,
        normalized: fmt.normalized,
        charId: charId || null,
        ownerUid: uid,
        betaEpoch: BETA_TEST_EPOCH,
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
      if (!nSnap.exists() || !isCurrentBetaDoc(nSnap.data())) {
        await setDoc(nRef, {
          name: String(ch.name).trim(),
          normalized,
          charId: ch.id || null,
          ownerUid: cloudState.uid,
          betaEpoch: BETA_TEST_EPOCH,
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

  // V21.144 Beta Test Clean Wipe: reset pre-beta characters & free old leaderboard/nickname entries!
  if (!isCurrentBetaDoc(data)) {
    const oldChars = Array.isArray(data.characters) ? data.characters : [];
    for (const oc of oldChars) {
      if (!oc) continue;
      if (oc.id) {
        try { await deleteDoc(doc(db, 'leaderboard', oc.id)); } catch {}
      }
      if (oc.name) {
        const norm = normalizeNickname(oc.name);
        if (norm) {
          try {
            const ns = await getDoc(doc(db, 'nicknames', norm));
            if (ns.exists() && !isCurrentBetaDoc(ns.data())) {
              await deleteDoc(doc(db, 'nicknames', norm));
            }
          } catch {}
        }
      }
    }
    const cleanNow = Date.now();
    try {
      await setDoc(ref, {
        uid,
        characters: [],
        lastCharId: null,
        username: data.username || null,
        betaEpoch: BETA_TEST_EPOCH,
        updatedAt: cleanNow,
        serverUpdatedAt: serverTimestamp()
      }, { merge: true });
    } catch {}
    return {
      characters: [],
      lastCharId: null,
      username: data.username || null,
      betaEpoch: BETA_TEST_EPOCH,
      updatedAt: cleanNow,
      _wasBetaReset: true
    };
  }

  return {
    characters: data.characters,
    lastCharId: data.lastCharId || null,
    username: data.username || null,
    betaEpoch: data.betaEpoch,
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
    betaEpoch: BETA_TEST_EPOCH,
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
    const clearedArr = Array.isArray(activeChar.clearedFloors) ? activeChar.clearedFloors : [];
    const maxClearedFromArr = clearedArr.length > 0
      ? Math.max(0, ...clearedArr.map((fl) => Math.floor(Number(fl) || 0)))
      : 0;
    const clearedBossFloor = Math.max(maxClearedFromArr, Math.floor(Number(activeChar.clearedBossFloor || 0)));
    const pvpDuelWins = Math.max(0, Math.floor(Number(activeChar.pvpDuelWins || 0)));
    const pvpDuelLosses = Math.max(0, Math.floor(Number(activeChar.pvpDuelLosses || 0)));
    const pvpDuelDraws = Math.max(0, Math.floor(Number(activeChar.pvpDuelDraws || 0)));
    const pvpDuelMatches = pvpDuelWins + pvpDuelLosses + pvpDuelDraws;
    const lbWeaponId = activeChar.equipped?.weapon?.weaponTypeId || 'sword_shield';
    const lbCp = activeChar.lastCp || 100;
    const lbSig = `${activeChar.id}|${activeChar.name}|${activeChar.level || 1}|${activeChar.unlockedFloor || 1}|${clearedBossFloor}|${pvpDuelWins}|${pvpDuelLosses}|${pvpDuelDraws}|${lbWeaponId}|${lbCp}`;
    // V21.166 Ultra-Economy: Skip duplicate leaderboard write if stats are unchanged within 10 minutes!
    if (lbSig !== cloudState.lastLeaderboardSig || (nowTs - (cloudState.lastLeaderboardWriteAt || 0)) >= 600000) {
      await setDoc(
        doc(db, 'leaderboard', activeChar.id),
        {
          charId: activeChar.id,
          ownerUid: uid,
          name: activeChar.name,
          jobId: activeChar.jobId,
          level: activeChar.level || 1,
          unlockedFloor: activeChar.unlockedFloor || 1,
          clearedBossFloor,
          pvpDuelWins,
          pvpDuelLosses,
          pvpDuelDraws,
          pvpDuelMatches,
          weaponTypeId: lbWeaponId,
          cp: lbCp,
          weaponElem: activeChar.equipped?.weapon?.element || 'none',
          petId: activeChar.equippedPetId || null,
          betaEpoch: BETA_TEST_EPOCH,
          updatedAt: nowTs
        },
        { merge: true }
      );
      cloudState.lastLeaderboardSig = lbSig;
      cloudState.lastLeaderboardWriteAt = nowTs;
    }
  }
  cloudState.pendingAccountSave = null;
  return true;
}

// V21.166 Ultra-Economy: 12-second coalesced cloud save (turns rapid shopping/enhancing into 1 write!)
export function scheduleCloudAccountSave(accountObj, delayMs = 12000) {
  if (!cloudState.uid || !accountObj) return;
  cloudState.pendingAccountSave = accountObj;
  if (cloudState.syncTimer) clearTimeout(cloudState.syncTimer);
  cloudState.syncTimer = setTimeout(async () => {
    cloudState.syncTimer = null;
    const targetAcc = cloudState.pendingAccountSave || accountObj;
    try {
      await saveCloudAccountNow(targetAcc);
      clearCloudDbError();
    } catch (err) {
      console.warn('Cloud sync error:', err);
      recordCloudDbError(err, 'save');
      if (!cloudState.uid) {
        cloudState.status = 'offline';
      }
    }
  }, delayMs);
}

export function flushPendingCloudSave() {
  if (!cloudState.uid || !cloudState.pendingAccountSave) return;
  if (cloudState.syncTimer) {
    clearTimeout(cloudState.syncTimer);
    cloudState.syncTimer = null;
  }
  const targetAcc = cloudState.pendingAccountSave;
  cloudState.pendingAccountSave = null;
  saveCloudAccountNow(targetAcc).catch(() => {});
}

const _lbCacheV21166 = { rows: null, fetchedAt: 0 };
const _guildListCacheV21166 = { list: null, fetchedAt: 0 };
const LB_CACHE_TTL_MS = 60000;
const GUILD_CACHE_TTL_MS = 45000;

async function fetchCurrentBetaLeaderboardPool(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && Array.isArray(_lbCacheV21166.rows) && (now - _lbCacheV21166.fetchedAt) < LB_CACHE_TTL_MS) {
    return _lbCacheV21166.rows;
  }
  let rows = [];
  try {
    // V21.166 Ultra-Economy: Limit 60 + 60s shared cache between CP & Duel ranking tabs!
    const qBeta = query(collection(db, 'leaderboard'), where('betaEpoch', '==', BETA_TEST_EPOCH), limit(60));
    const snap = await getDocs(qBeta);
    clearCloudDbError();
    snap.forEach((d) => {
      const data = d.data();
      if (isCurrentBetaDoc(data)) rows.push(data);
    });
  } catch (err) {
    recordCloudDbError(err, 'leaderboard');
    if (Array.isArray(_lbCacheV21166.rows)) return _lbCacheV21166.rows;
    throw err;
  }
  _lbCacheV21166.rows = rows;
  _lbCacheV21166.fetchedAt = now;
  return rows;
}

export async function fetchCpLeaderboard(maxCount = 20, forceRefresh = false) {
  const pool = await fetchCurrentBetaLeaderboardPool(Boolean(forceRefresh));
  const sorted = [...pool].sort((a, b) => Number(b.cp || 0) - Number(a.cp || 0) || Number(b.level || 1) - Number(a.level || 1));
  return sorted.slice(0, maxCount);
}

export async function fetchPvpDuelLeaderboard(maxCount = 20, forceRefresh = false) {
  const pool = await fetchCurrentBetaLeaderboardPool(Boolean(forceRefresh));
  const filtered = pool.filter((r) => {
    if (!isCurrentBetaDoc(r)) return false;
    const w = Math.max(0, Math.floor(Number(r.pvpDuelWins || 0)));
    const l = Math.max(0, Math.floor(Number(r.pvpDuelLosses || 0)));
    const d = Math.max(0, Math.floor(Number(r.pvpDuelDraws || 0)));
    return (w + l + d) > 0;
  });
  filtered.sort((a, b) => {
    const aw = Math.max(0, Math.floor(Number(a.pvpDuelWins || 0)));
    const bw = Math.max(0, Math.floor(Number(b.pvpDuelWins || 0)));
    if (bw !== aw) return bw - aw;
    const am = Math.max(1, aw + Math.max(0, Math.floor(Number(a.pvpDuelLosses || 0))) + Math.max(0, Math.floor(Number(a.pvpDuelDraws || 0))));
    const bm = Math.max(1, bw + Math.max(0, Math.floor(Number(b.pvpDuelLosses || 0))) + Math.max(0, Math.floor(Number(b.pvpDuelDraws || 0))));
    const aRate = aw / am;
    const bRate = bw / bm;
    if (Math.abs(bRate - aRate) > 0.0001) return bRate - aRate;
    const al = Math.max(0, Math.floor(Number(a.pvpDuelLosses || 0)));
    const bl = Math.max(0, Math.floor(Number(b.pvpDuelLosses || 0)));
    if (al !== bl) return al - bl;
    return Number(b.cp || 0) - Number(a.cp || 0);
  });
  return filtered.slice(0, maxCount);
}

// === V14 + V21.166 ULTRA-ECONOMY GUILD FIRESTORE APIS ===
export async function listGuilds(maxCount = 30, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && Array.isArray(_guildListCacheV21166.list) && (now - _guildListCacheV21166.fetchedAt) < GUILD_CACHE_TTL_MS) {
    return _guildListCacheV21166.list.slice(0, maxCount);
  }
  let list = [];
  try {
    const qBeta = query(collection(db, 'guilds'), where('betaEpoch', '==', BETA_TEST_EPOCH), limit(40));
    const snap = await getDocs(qBeta);
    snap.forEach((d) => {
      const data = d.data();
      if (isCurrentBetaDoc(data)) list.push({ id: d.id, ...data });
    });
  } catch (err) {
    recordCloudDbError(err, 'guilds');
    if (Array.isArray(_guildListCacheV21166.list)) return _guildListCacheV21166.list.slice(0, maxCount);
    throw err;
  }
  list.sort((a, b) => Number(b.exp || 0) - Number(a.exp || 0));
  _guildListCacheV21166.list = list;
  _guildListCacheV21166.fetchedAt = now;
  return list.slice(0, maxCount);
}

export async function fetchGuild(guildId) {
  if (!guildId) return null;
  const snap = await getDoc(doc(db, 'guilds', guildId));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (!isCurrentBetaDoc(data)) return null;
  return { id: snap.id, ...data };
}

export async function createGuildDoc(guildId, guildData) {
  if (!cloudState.uid || !guildId || !guildData) return false;
  await setDoc(doc(db, 'guilds', guildId), {
    ...guildData,
    betaEpoch: BETA_TEST_EPOCH,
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
      betaEpoch: BETA_TEST_EPOCH,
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

// === V21.170 RTDB HELPERS FOR FIRESTORE-COMPATIBLE PARTY ROOMS & DUEL LIVE ===
const _DELETE_FIELD_REF = deleteField();

function isDeleteFieldSentinel(val) {
  if (!val || typeof val !== 'object') return false;
  if (val === _DELETE_FIELD_REF) return true;
  const mName = String(val._methodName || val.methodName || '');
  return mName === 'deleteField' || mName === 'FieldValue.delete';
}

function sanitizeRtdbKey(rawKey) {
  return String(rawKey || '').replace(/[.#$\[\]\/]/g, '_').slice(0, 96);
}

function sanitizeValueForRtdb(val, depth = 0) {
  if (depth > 12) return null;
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (isDeleteFieldSentinel(val)) return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (typeof val === 'string' || typeof val === 'boolean') return val;
  if (Array.isArray(val)) {
    const outArr = [];
    for (let i = 0; i < val.length; i++) {
      const sv = sanitizeValueForRtdb(val[i], depth + 1);
      outArr.push(sv === undefined ? null : sv);
    }
    return outArr;
  }
  if (typeof val === 'object') {
    const outObj = {};
    let hasKeys = false;
    Object.entries(val).forEach(([k, v]) => {
      const sv = sanitizeValueForRtdb(v, depth + 1);
      if (sv !== undefined) {
        outObj[k] = sv;
        hasKeys = true;
      }
    });
    return hasKeys ? outObj : null;
  }
  return null;
}

function convertFirestorePatchToRtdb(patchData) {
  const flat = {};
  if (!patchData || typeof patchData !== 'object') return flat;
  const entries = Object.entries(patchData).map(([k, v]) => [String(k).split('.').join('/'), v]);
  entries.sort((a, b) => a[0].length - b[0].length);
  const paths = [];
  for (let i = 0; i < entries.length; i++) {
    const [pathKey, rawVal] = entries[i];
    if (!pathKey) continue;
    const sv = sanitizeValueForRtdb(rawVal, 0);
    if (sv === undefined) continue;
    let overlappedParent = null;
    for (let j = 0; j < paths.length; j++) {
      if (pathKey.startsWith(paths[j] + '/')) {
        overlappedParent = paths[j];
        break;
      }
    }
    if (overlappedParent) {
      const parentVal = flat[overlappedParent];
      if (parentVal && typeof parentVal === 'object' && !Array.isArray(parentVal)) {
        const subSegs = pathKey.slice(overlappedParent.length + 1).split('/');
        let cur = parentVal;
        for (let s = 0; s < subSegs.length - 1; s++) {
          if (!cur[subSegs[s]] || typeof cur[subSegs[s]] !== 'object') cur[subSegs[s]] = {};
          cur = cur[subSegs[s]];
        }
        cur[subSegs[subSegs.length - 1]] = sv;
      }
      continue;
    }
    flat[pathKey] = sv;
    paths.push(pathKey);
  }
  return flat;
}

function normalizePartyRoomObj(id, raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id,
    ...raw,
    members: (raw.members && typeof raw.members === 'object') ? raw.members : {},
    joinRequests: (raw.joinRequests && typeof raw.joinRequests === 'object') ? raw.joinRequests : {},
    live: (raw.live && typeof raw.live === 'object') ? raw.live : {},
    chat: Array.isArray(raw.chat) ? raw.chat : []
  };
}

// === V16 + V21.170 PARTY RECRUITMENT & REALTIME CO-OP APIS (100% RTDB WHEN ACTIVE!) ===
export async function listPartyRooms(maxCount = 30) {
  if (isRtdbActive()) {
    try {
      const base = getRtdbRootPrefix();
      const snap = await rtdbGet(rtdbRef(rtdb, `${base}/parties`));
      const list = [];
      if (snap.exists()) {
        const all = snap.val() || {};
        Object.entries(all).forEach(([pid, data]) => {
          if (String(pid).startsWith('__tgq_') || String(pid).startsWith('__rc_')) return;
          if (data && typeof data === 'object' && (!data.betaEpoch || isCurrentBetaDoc(data))) {
            list.push(normalizePartyRoomObj(pid, data));
          }
        });
      }
      list.sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
      return list.slice(0, maxCount);
    } catch (err) {
      cloudState.rtdbError = String(err?.message || err || 'rtdb party list error').slice(0, 120);
      console.warn('RTDB listPartyRooms error:', err);
      return [];
    }
  }
  const q = query(collection(db, 'parties'), orderBy('updatedAt', 'desc'), limit(Math.max(60, maxCount * 2)));
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => {
    const data = d.data();
    if (isCurrentBetaDoc(data)) list.push({ id: d.id, ...data });
  });
  return list.slice(0, maxCount);
}

export async function fetchPartyRoom(partyId) {
  if (!partyId) return null;
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const snap = await rtdbGet(rtdbRef(rtdb, `${base}/parties/${sanitizeRtdbKey(partyId)}`));
    if (!snap.exists()) return null;
    const data = snap.val();
    if (!data || (data.betaEpoch && !isCurrentBetaDoc(data))) return null;
    return normalizePartyRoomObj(partyId, data);
  }
  const snap = await getDoc(doc(db, 'parties', partyId));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (!isCurrentBetaDoc(data)) return null;
  return { id: snap.id, ...data };
}

export async function createPartyRoom(partyId, partyData) {
  if (!cloudState.uid || !partyId || !partyData) return false;
  const nowTs = Date.now();
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const cleanDoc = sanitizeValueForRtdb({
      ...partyData,
      betaEpoch: BETA_TEST_EPOCH,
      createdAt: partyData.createdAt || nowTs,
      updatedAt: nowTs
    });
    await rtdbSet(rtdbRef(rtdb, `${base}/parties/${sanitizeRtdbKey(partyId)}`), cleanDoc);
    try {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sao-party-created', { detail: { partyId, partyData } }));
      }
    } catch {}
    return true;
  }
  await setDoc(doc(db, 'parties', partyId), {
    ...partyData,
    betaEpoch: BETA_TEST_EPOCH,
    createdAt: partyData.createdAt || nowTs,
    updatedAt: nowTs
  });
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sao-party-created', { detail: { partyId, partyData } }));
    }
  } catch {}
  return true;
}

export async function updatePartyRoom(partyId, patchData) {
  if (!cloudState.uid || !partyId || !patchData) return false;
  const nowTs = Date.now();
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const rtdbPatch = convertFirestorePatchToRtdb(patchData);
    rtdbPatch.updatedAt = nowTs;
    await rtdbUpdate(rtdbRef(rtdb, `${base}/parties/${sanitizeRtdbKey(partyId)}`), rtdbPatch);
    return true;
  }
  await updateDoc(doc(db, 'parties', partyId), {
    ...patchData,
    updatedAt: nowTs
  });
  return true;
}

export async function deletePartyRoom(partyId) {
  if (!cloudState.uid || !partyId) return false;
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const cleanId = sanitizeRtdbKey(partyId);
    await Promise.allSettled([
      rtdbRemove(rtdbRef(rtdb, `${base}/parties/${cleanId}`)),
      rtdbRemove(rtdbRef(rtdb, `${base}/parties/__tgq_${cleanId}`)),
      rtdbRemove(rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`))
    ]);
    return true;
  }
  await deleteDoc(doc(db, 'parties', partyId));
  return true;
}

export function subscribePartyRoom(partyId, onData, onError) {
  if (!partyId) return () => {};
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const roomRef = rtdbRef(rtdb, `${base}/parties/${sanitizeRtdbKey(partyId)}`);
    return rtdbOnValue(
      roomRef,
      (snap) => {
        if (!snap.exists()) {
          if (onData) onData(null);
        } else {
          const norm = normalizePartyRoomObj(partyId, snap.val());
          if (onData) onData(norm);
        }
      },
      (err) => {
        cloudState.rtdbError = String(err?.message || err || 'rtdb party sub error').slice(0, 120);
        if (onError) onError(err);
      }
    );
  }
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

// === V21.171 LOSSLESS RTDB PARTY TELEGRAPH QUEUE (ZERO OVERWRITES ON MULTI-HIT / BURST PATTERNS!) ===
// Stored at `aincrad/{epoch}/parties/__tgq_{partyId}` so existing `parties` RTDB rule authorizes it with 0 console edits!
export async function pushPartyTelegraphRtdb(partyId, tgPayload = {}) {
  if (!isRtdbActive() || !partyId || !cloudState.uid) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const qRef = rtdbRef(rtdb, `${base}/parties/__tgq_${cleanId}`);
  const nowTs = Date.now();
  const cleanTg = sanitizeValueForRtdb({
    ...tgPayload,
    fromUid: cloudState.uid,
    sentAt: Number(tgPayload.sentAt || nowTs),
    ts: nowTs
  });
  try {
    const itemRef = rtdbPush(qRef);
    await rtdbSet(itemRef, cleanTg);
    const ttlMs = Math.max(5500, Math.round(Number(tgPayload.duration || 1.4) * 1000) + 3200);
    setTimeout(() => {
      rtdbRemove(itemRef).catch(() => {});
    }, ttlMs);
    return true;
  } catch (err) {
    cloudState.rtdbError = String(err?.message || err || 'rtdb tg push error').slice(0, 120);
    return false;
  }
}

export function subscribePartyTelegraphQueueRtdb(partyId, onTelegraph) {
  if (!isRtdbActive() || !partyId) return () => {};
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const qRef = rtdbQuery(rtdbRef(rtdb, `${base}/parties/__tgq_${cleanId}`), rtdbLimitToLast(24));
  const seenKeys = new Set();
  const subStartedAt = Date.now();

  return rtdbOnChildAdded(
    qRef,
    (snap) => {
      if (!snap || !snap.exists()) return;
      const key = snap.key;
      if (!key || seenKeys.has(key)) return;
      seenKeys.add(key);
      if (seenKeys.size > 160) {
        const first = seenKeys.values().next().value;
        if (first) seenKeys.delete(first);
      }
      const d = snap.val();
      if (!d || typeof d !== 'object') return;
      if (d.fromUid && cloudState.uid && d.fromUid === cloudState.uid) return;
      const ts = Number(d.ts || d.sentAt || 0);
      if (ts > 0 && (ts < subStartedAt - 600 || (Date.now() - ts) > 4500)) return;
      if (typeof onTelegraph === 'function') {
        onTelegraph({ ...d, _tgKey: key });
      }
    },
    (err) => {
      cloudState.rtdbError = String(err?.message || err || 'rtdb tg sub error').slice(0, 120);
    }
  );
}

export async function clearPartyTelegraphQueueRtdb(partyId) {
  if (!isRtdbActive() || !partyId) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  try {
    await rtdbRemove(rtdbRef(rtdb, `${base}/parties/__tgq_${cleanId}`));
    return true;
  } catch {
    return false;
  }
}

// === V21.172 REALTIME PARTY DUNGEON/BOSS ENTRY READY-CHECK (LOST ARK STYLE, 100% RTDB!) ===
// Stored at `aincrad/{epoch}/parties/__rc_{partyId}` (reuses existing `parties` RTDB security rule!)
export async function startPartyReadyCheckRtdb(partyId, checkPayload = {}) {
  if (!isRtdbActive() || !partyId || !cloudState.uid) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const rcRef = rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`);
  const cleanDoc = sanitizeValueForRtdb({
    ...checkPayload,
    partyId,
    updatedAt: Date.now()
  });
  try {
    await rtdbSet(rcRef, cleanDoc);
    return true;
  } catch (err) {
    cloudState.rtdbError = String(err?.message || err || 'rtdb readycheck start error').slice(0, 120);
    return false;
  }
}

export async function respondPartyReadyCheckRtdb(partyId, charId, decision, extraPatch = {}) {
  if (!isRtdbActive() || !partyId || !charId || !cloudState.uid) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const cleanCharId = sanitizeRtdbKey(charId);
  const rcRef = rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`);
  const patch = {
    [`responses/${cleanCharId}`]: decision === 'accept' ? 'accept' : 'decline',
    updatedAt: Date.now()
  };
  if (extraPatch && typeof extraPatch === 'object') {
    Object.entries(extraPatch).forEach(([k, v]) => {
      const sv = sanitizeValueForRtdb(v, 0);
      if (sv !== undefined) patch[k] = sv;
    });
  }
  try {
    await rtdbUpdate(rcRef, patch);
    return true;
  } catch (err) {
    cloudState.rtdbError = String(err?.message || err || 'rtdb readycheck respond error').slice(0, 120);
    return false;
  }
}

export async function updatePartyReadyCheckStatusRtdb(partyId, statusPatch = {}) {
  if (!isRtdbActive() || !partyId || !cloudState.uid) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const rcRef = rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`);
  const cleanPatch = sanitizeValueForRtdb({
    ...statusPatch,
    updatedAt: Date.now()
  });
  try {
    await rtdbUpdate(rcRef, cleanPatch || { updatedAt: Date.now() });
    return true;
  } catch {
    return false;
  }
}

export async function clearPartyReadyCheckRtdb(partyId) {
  if (!isRtdbActive() || !partyId) return false;
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  try {
    await rtdbRemove(rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`));
    return true;
  } catch {
    return false;
  }
}

export function subscribePartyReadyCheckRtdb(partyId, onCheck) {
  if (!isRtdbActive() || !partyId) return () => {};
  const base = getRtdbRootPrefix();
  const cleanId = sanitizeRtdbKey(partyId);
  const rcRef = rtdbRef(rtdb, `${base}/parties/__rc_${cleanId}`);
  return rtdbOnValue(
    rcRef,
    (snap) => {
      if (!snap || !snap.exists()) {
        if (typeof onCheck === 'function') onCheck(null);
      } else {
        const d = snap.val();
        if (typeof onCheck === 'function') onCheck(d && typeof d === 'object' ? d : null);
      }
    },
    (err) => {
      cloudState.rtdbError = String(err?.message || err || 'rtdb readycheck sub error').slice(0, 120);
    }
  );
}

// === V21.170 REALTIME 1:1 PVP DUEL COMBAT CHANNEL (100% RTDB — ZERO FIRESTORE COMBAT WRITES!) ===
export function subscribeDuelLiveChannel(roomKey, mySlot, { onPeerState, onIncomingHit, onOpponentDisconnected } = {}) {
  if (!isRtdbActive() || !roomKey) return () => {};
  const cleanKey = sanitizeRtdbKey(roomKey);
  const base = `${getRtdbRootPrefix()}/duel_live/${cleanKey}`;
  const slotMe = mySlot === 'host' ? 'host' : 'guest';
  const slotOpp = slotMe === 'host' ? 'guest' : 'host';
  const myStateRef = rtdbRef(rtdb, `${base}/state/${slotMe}`);
  const oppStateRef = rtdbRef(rtdb, `${base}/state/${slotOpp}`);
  const myHitsRef = rtdbRef(rtdb, `${base}/hits/${slotMe}`);
  const seenHitKeys = new Set();
  let oppSeenAlive = false;

  try {
    rtdbOnDisconnect(myStateRef).update({
      disconnected: true,
      t: rtdbServerTimestamp()
    }).catch(() => {});
  } catch {}

  const unsubOpp = rtdbOnValue(
    oppStateRef,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.val();
      if (!d || typeof d !== 'object') return;
      if (d.disconnected === true) {
        if (oppSeenAlive && typeof onOpponentDisconnected === 'function') {
          onOpponentDisconnected();
        }
        return;
      }
      oppSeenAlive = true;
      if (typeof onPeerState === 'function') onPeerState(d);
    },
    () => {}
  );

  const unsubHits = rtdbOnValue(
    myHitsRef,
    (snap) => {
      if (!snap.exists()) return;
      const obj = snap.val();
      if (!obj || typeof obj !== 'object') return;
      const keys = Object.keys(obj).sort();
      for (let i = 0; i < keys.length; i++) {
        const hk = keys[i];
        if (seenHitKeys.has(hk)) continue;
        seenHitKeys.add(hk);
        const h = obj[hk];
        if (h && typeof h === 'object' && typeof onIncomingHit === 'function') {
          onIncomingHit(h);
        }
      }
    },
    () => {}
  );

  return () => {
    try { unsubOpp(); } catch {}
    try { unsubHits(); } catch {}
    try { rtdbOnDisconnect(myStateRef).cancel().catch(() => {}); } catch {}
  };
}

export async function pushDuelLiveFrame(roomKey, mySlot, packet = {}) {
  if (!isRtdbActive() || !roomKey || !cloudState.uid) return false;
  const cleanKey = sanitizeRtdbKey(roomKey);
  const slotMe = mySlot === 'host' ? 'host' : 'guest';
  const base = `${getRtdbRootPrefix()}/duel_live/${cleanKey}`;
  const cleanPkt = sanitizeValueForRtdb({
    ...packet,
    uid: cloudState.uid,
    disconnected: false,
    t: Date.now()
  });
  try {
    await rtdbSet(rtdbRef(rtdb, `${base}/state/${slotMe}`), cleanPkt);
    return true;
  } catch {
    return false;
  }
}

export async function pushDuelLiveHit(roomKey, targetSlot, hitPayload = {}) {
  if (!isRtdbActive() || !roomKey || !cloudState.uid) return false;
  const cleanKey = sanitizeRtdbKey(roomKey);
  const slotTarget = targetSlot === 'host' ? 'host' : 'guest';
  const base = `${getRtdbRootPrefix()}/duel_live/${cleanKey}`;
  const cleanHit = sanitizeValueForRtdb({
    ...hitPayload,
    fromUid: cloudState.uid,
    t: Date.now()
  });
  try {
    const newRef = rtdbPush(rtdbRef(rtdb, `${base}/hits/${slotTarget}`));
    await rtdbSet(newRef, cleanHit);
    return true;
  } catch {
    return false;
  }
}

export async function cleanupDuelLiveChannel(roomKey, mySlot, removeWholeRoom = false) {
  if (!isRtdbActive() || !roomKey) return false;
  const cleanKey = sanitizeRtdbKey(roomKey);
  const base = `${getRtdbRootPrefix()}/duel_live/${cleanKey}`;
  const slotMe = mySlot === 'host' ? 'host' : 'guest';
  try {
    try { await rtdbOnDisconnect(rtdbRef(rtdb, `${base}/state/${slotMe}`)).cancel(); } catch {}
    if (removeWholeRoom) {
      await rtdbRemove(rtdbRef(rtdb, base));
    } else {
      await rtdbRemove(rtdbRef(rtdb, `${base}/hits/${slotMe}`));
    }
    return true;
  } catch {
    return false;
  }
}
// === V21.90 + V21.163 TOWN GLOBAL CHAT, ONLINE PRESENCE & FRIENDS FIRESTORE APIS ===
export const ONLINE_PRESENCE_TTL_MS = 240000;

function extractPresenceSeenMs(p) {
  if (!p) return 0;
  let srvMs = 0;
  try {
    if (p.serverLastSeenAt && typeof p.serverLastSeenAt.toMillis === 'function') {
      srvMs = Number(p.serverLastSeenAt.toMillis() || 0);
    } else if (p.serverLastSeenAt && typeof p.serverLastSeenAt.seconds === 'number') {
      srvMs = Number(p.serverLastSeenAt.seconds) * 1000;
    }
  } catch {}
  const clientMs = Number(p.lastSeenAt || 0);
  return srvMs > 0 ? srvMs : clientMs;
}

export function isPresenceOnline(p, now = Date.now()) {
  if (!p || p.online === false) return false;
  // V21.169: RTDB uses server-enforced onDisconnect(), so online:true from RTDB is authoritative!
  if (p._fromRtdb === true) {
    return p.online === true;
  }
  const liveAt = Number(p._liveUpdatedAt || 0);
  if (liveAt > 0 && (now - liveAt) < ONLINE_PRESENCE_TTL_MS) {
    return true;
  }
  const ts = extractPresenceSeenMs(p);
  if (!ts) return false;
  const diff = now - ts;
  return diff > -600000 && diff < ONLINE_PRESENCE_TTL_MS;
}

export function formatLastSeenInfo(p, now = Date.now()) {
  if (isPresenceOnline(p, now)) {
    const loc = p?.location ? String(p.location) : '';
    return {
      online: true,
      label: loc ? `온라인 · ${loc}` : '온라인',
      shortLabel: '온라인'
    };
  }
  const ts = Number(p?.lastSeenAt || 0);
  if (!ts) {
    return {
      online: false,
      label: '오프라인 · 접속 기록 없음',
      shortLabel: '오프라인'
    };
  }
  const diffMs = Math.max(0, now - ts);
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) {
    return { online: false, label: '오프라인 · 방금 전', shortLabel: '방금 전' };
  }
  if (diffMin < 60) {
    return { online: false, label: `오프라인 · ${diffMin}분 전`, shortLabel: `${diffMin}분 전` };
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return { online: false, label: `오프라인 · ${diffHr}시간 전`, shortLabel: `${diffHr}시간 전` };
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) {
    return { online: false, label: `오프라인 · ${diffDay}일 전`, shortLabel: `${diffDay}일 전` };
  }
  const dt = new Date(ts);
  const dateStr = `${dt.getFullYear()}.${String(dt.getMonth() + 1).padStart(2, '0')}.${String(dt.getDate()).padStart(2, '0')}`;
  return { online: false, label: `오프라인 · ${dateStr}`, shortLabel: dateStr };
}

export async function updateMyPresence(profile = {}, isOnline = true) {
  const uid = cloudState.uid || (await ensureCloudAuthReady(2500));
  if (!uid) return false;
  const nowTs = Date.now();
  const payload = {
    uid,
    online: Boolean(isOnline),
    betaEpoch: BETA_TEST_EPOCH,
    clientVersion: CLIENT_APP_VERSION,
    lastSeenAt: nowTs
  };
  if (profile && profile.name) {
    payload.charId = profile.charId || null;
    payload.name = String(profile.name).trim();
    payload.normalizedName = normalizeNickname(profile.name);
    payload.level = Number(profile.level || 1);
    payload.weaponTypeId = profile.weaponTypeId || 'sword_shield';
    if (profile.gender) payload.gender = profile.gender === 'mage' ? 'mage' : (profile.gender === 'female' ? 'female' : 'male');
    if (profile.weaponTier !== undefined) payload.weaponTier = Math.max(1, Math.min(3, Math.round(Number(profile.weaponTier) || 1)));
    payload.unlockedFloor = Number(profile.unlockedFloor || 1);
    if (profile.clearedBossFloor !== undefined) {
      payload.clearedBossFloor = Math.max(0, Math.floor(Number(profile.clearedBossFloor || 0)));
    }
    payload.cp = Number(profile.cp || 0);
  }
  if (profile && profile.location) {
    payload.location = String(profile.location);
  }
  if (!isOnline) {
    payload.inTown = false;
    payload.fieldId = '';
  } else {
    if (profile && typeof profile.inTown === 'boolean') {
      payload.inTown = profile.inTown;
    } else if (profile && profile.location) {
      payload.inTown = String(profile.location) === '마을';
    }
    payload.fieldId = (profile && typeof profile.fieldId === 'string') ? profile.fieldId : '';
  }
  const hasPose = Boolean(
    profile && typeof profile.x === 'number' && Number.isFinite(profile.x) &&
    typeof profile.z === 'number' && Number.isFinite(profile.z)
  );
  if (hasPose) {
    payload.x = Number(profile.x.toFixed(2));
    payload.z = Number(profile.z.toFixed(2));
    if (typeof profile.rotY === 'number' && Number.isFinite(profile.rotY)) {
      payload.rotY = Number(profile.rotY.toFixed(3));
    }
    if (typeof profile.vx === 'number' && Number.isFinite(profile.vx)) {
      payload.vx = Number(profile.vx.toFixed(2));
    }
    if (typeof profile.vz === 'number' && Number.isFinite(profile.vz)) {
      payload.vz = Number(profile.vz.toFixed(2));
    }
    payload.poseAt = nowTs;
  }
  cloudState.inTownLocked = Boolean(payload.inTown);
  cloudState.openFieldIdLocked = String(payload.fieldId || '');

  // V21.169: Prefer RTDB for zero-Firestore-cost presence + automatic server onDisconnect!
  if (isRtdbActive()) {
    try {
      const base = getRtdbRootPrefix();
      const presRef = rtdbRef(rtdb, `${base}/presence/${uid}`);
      const poseRef = rtdbRef(rtdb, `${base}/town_poses/${uid}`);
      if (isOnline) {
        armRtdbDisconnectAndSync(uid, profile);
      } else {
        _lastRtdbOnlineProfile = null;
      }
      const rtdbPayload = { ...payload, lastSeenAt: rtdbServerTimestamp() };
      delete rtdbPayload.x;
      delete rtdbPayload.z;
      delete rtdbPayload.rotY;
      delete rtdbPayload.vx;
      delete rtdbPayload.vz;
      delete rtdbPayload.poseAt;
      await rtdbUpdate(presRef, rtdbPayload);
      if (isOnline && (payload.inTown || payload.fieldId) && hasPose) {
        await rtdbSet(poseRef, {
          x: payload.x,
          z: payload.z,
          r: typeof payload.rotY === 'number' ? payload.rotY : Math.PI,
          vx: typeof payload.vx === 'number' ? payload.vx : 0,
          vz: typeof payload.vz === 'number' ? payload.vz : 0,
          f: payload.fieldId || '',
          t: nowTs
        });
      } else if (!isOnline || (!payload.inTown && !payload.fieldId)) {
        await rtdbRemove(poseRef).catch(() => {});
      }
      cloudState.lastPresenceWriteAt = Date.now();
      cloudState.rtdbError = '';
      return true;
    } catch (err) {
      cloudState.rtdbError = String(err?.message || err || 'rtdb presence error').slice(0, 120);
      console.warn('RTDB updateMyPresence error:', err);
      return false;
    }
  }

  // Fallback: Firestore Ultra-Economy Mode (when rtdbUrl is not yet configured)
  try {
    await setDoc(doc(db, 'presence', uid), { ...payload, serverLastSeenAt: serverTimestamp() }, { merge: true });
    cloudState.lastPresenceWriteAt = Date.now();
    clearCloudDbError();
    return true;
  } catch (err) {
    recordCloudDbError(err, 'presence_write');
    console.warn('updateMyPresence skipped:', err);
    return false;
  }
}

// V21.169: Ultra-lean Town pose writer (60-byte RTDB pose node when active -> 0 Firestore ops!)
export async function updateMyTownPoseFast(pose = {}) {
  const uid = cloudState.uid;
  const activeFieldId = typeof pose.fieldId === 'string' ? pose.fieldId : (cloudState.openFieldIdLocked || '');
  if (!uid || (!cloudState.inTownLocked && !activeFieldId)) return false;
  const x = Number(pose.x);
  const z = Number(pose.z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const nowTs = Date.now();

  if (isRtdbActive()) {
    try {
      const base = getRtdbRootPrefix();
      const poseRef = rtdbRef(rtdb, `${base}/town_poses/${uid}`);
      await rtdbSet(poseRef, {
        x: Number(x.toFixed(2)),
        z: Number(z.toFixed(2)),
        r: Number.isFinite(Number(pose.rotY)) ? Number(Number(pose.rotY).toFixed(3)) : Math.PI,
        vx: Number.isFinite(Number(pose.vx)) ? Number(Number(pose.vx).toFixed(2)) : 0,
        vz: Number.isFinite(Number(pose.vz)) ? Number(Number(pose.vz).toFixed(2)) : 0,
        f: activeFieldId || '',
        t: nowTs
      });
      cloudState.lastPresenceWriteAt = nowTs;
      return true;
    } catch (err) {
      cloudState.rtdbError = String(err?.message || err || 'rtdb pose error').slice(0, 120);
      return false;
    }
  }

  const payload = {
    uid,
    online: true,
    inTown: true,
    location: '마을',
    x: Number(x.toFixed(2)),
    z: Number(z.toFixed(2)),
    rotY: Number.isFinite(Number(pose.rotY)) ? Number(Number(pose.rotY).toFixed(3)) : Math.PI,
    vx: Number.isFinite(Number(pose.vx)) ? Number(Number(pose.vx).toFixed(2)) : 0,
    vz: Number.isFinite(Number(pose.vz)) ? Number(Number(pose.vz).toFixed(2)) : 0,
    betaEpoch: BETA_TEST_EPOCH,
    poseAt: nowTs,
    lastSeenAt: nowTs,
    serverLastSeenAt: serverTimestamp()
  };
  try {
    await setDoc(doc(db, 'presence', uid), payload, { merge: true });
    cloudState.lastPresenceWriteAt = Date.now();
    clearCloudDbError();
    return true;
  } catch (err) {
    recordCloudDbError(err, 'town_pose');
    return false;
  }
}

export async function markMyPresenceOffline() {
  if (!cloudState.uid) return false;
  cloudState.inTownLocked = false;
  cloudState.openFieldIdLocked = '';
  _lastRtdbOnlineProfile = null;
  const uid = cloudState.uid;
  const nowTs = Date.now();

  if (isRtdbActive()) {
    try {
      const base = getRtdbRootPrefix();
      const presRef = rtdbRef(rtdb, `${base}/presence/${uid}`);
      const poseRef = rtdbRef(rtdb, `${base}/town_poses/${uid}`);
      await Promise.allSettled([
        rtdbRemove(poseRef),
        rtdbUpdate(presRef, { online: false, inTown: false, lastSeenAt: rtdbServerTimestamp() })
      ]);
      return true;
    } catch {
      return false;
    }
  }

  try {
    const idTok = auth?.currentUser?.accessToken;
    if (idTok && typeof fetch === 'function') {
      const restUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/presence/${encodeURIComponent(uid)}?updateMask.fieldPaths=online&updateMask.fieldPaths=inTown&updateMask.fieldPaths=lastSeenAt`;
      fetch(restUrl, {
        method: 'PATCH',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idTok}`
        },
        body: JSON.stringify({
          fields: {
            online: { booleanValue: false },
            inTown: { booleanValue: false },
            lastSeenAt: { integerValue: String(nowTs) }
          }
        })
      }).catch(() => {});
    }
  } catch {}
  try {
    await setDoc(
      doc(db, 'presence', uid),
      {
        uid,
        online: false,
        inTown: false,
        lastSeenAt: nowTs,
        serverLastSeenAt: serverTimestamp()
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export function subscribePresenceList(onList, onError, maxCount = 30) {
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const presRef = rtdbRef(rtdb, `${base}/presence`);
    const posesRef = rtdbRef(rtdb, `${base}/town_poses`);
    let latestPresObj = {};
    const latestPosesObj = {};

    const buildMergedOne = (uid, data) => {
      const pose = latestPosesObj[uid];
      const merged = {
        uid,
        ...data,
        _fromRtdb: true,
        lastSeenAt: Number(data.lastSeenAt || 0)
      };
      if (pose && typeof pose.x === 'number' && typeof pose.z === 'number' && merged.online !== false && (merged.inTown !== false || Boolean(merged.fieldId))) {
        if (typeof pose.f === 'string' && pose.f) merged.poseFieldId = pose.f;
        merged.x = pose.x;
        merged.z = pose.z;
        if (typeof pose.r === 'number') merged.rotY = pose.r;
        if (typeof pose.vx === 'number') merged.vx = pose.vx;
        if (typeof pose.vz === 'number') merged.vz = pose.vz;
        merged.poseAt = Number(pose.t || merged.lastSeenAt || Date.now());
      }
      return merged;
    };

    const emitMerged = () => {
      const list = [];
      Object.entries(latestPresObj || {}).forEach(([uid, data]) => {
        if (!data || typeof data !== 'object') return;
        list.push(buildMergedOne(uid, data));
      });
      list.sort((a, b) => Number(b.online === true) - Number(a.online === true) || Number(b.lastSeenAt || 0) - Number(a.lastSeenAt || 0));
      cloudState.presenceFromCache = false;
      cloudState.lastPresenceServerAt = Date.now();
      if (onList) onList(list, { fromCache: false, transport: 'rtdb', isFull: true });
    };

    const emitPoseDelta = (uid) => {
      if (!uid || uid === cloudState.uid) return;
      const data = latestPresObj[uid];
      if (!data || typeof data !== 'object') return;
      const merged = buildMergedOne(uid, data);
      cloudState.presenceFromCache = false;
      cloudState.lastPresenceServerAt = Date.now();
      if (onList) onList([merged], { fromCache: false, transport: 'rtdb', isPoseDelta: true, deltaUid: uid });
    };

    const unsubPres = rtdbOnValue(
      presRef,
      (snap) => {
        latestPresObj = snap.val() || {};
        cloudState.rtdbError = '';
        emitMerged();
      },
      (err) => {
        cloudState.rtdbError = String(err?.message || err || 'rtdb sub error').slice(0, 120);
        console.warn('RTDB subscribePresenceList error:', err);
        if (onError) onError(err);
      }
    );
    // V21.171: Per-player O(1) child delta listeners on `town_poses` (instantaneous low-latency movement & N× less bandwidth!)
    const unsubPoseAdd = rtdbOnChildAdded(posesRef, (snap) => {
      if (!snap || !snap.key) return;
      const val = snap.val();
      if (val && typeof val === 'object') {
        latestPosesObj[snap.key] = val;
        emitPoseDelta(snap.key);
      }
    }, () => {});
    const unsubPoseChg = rtdbOnChildChanged(posesRef, (snap) => {
      if (!snap || !snap.key) return;
      const val = snap.val();
      if (val && typeof val === 'object') {
        latestPosesObj[snap.key] = val;
        emitPoseDelta(snap.key);
      }
    }, () => {});
    const unsubPoseRem = rtdbOnChildRemoved(posesRef, (snap) => {
      if (!snap || !snap.key) return;
      delete latestPosesObj[snap.key];
    }, () => {});

    return () => {
      try { unsubPres(); } catch {}
      try { unsubPoseAdd(); } catch {}
      try { unsubPoseChg(); } catch {}
      try { unsubPoseRem(); } catch {}
    };
  }

  // Fallback: Firestore Ultra-Economy subscription
  const q = query(collection(db, 'presence'), where('betaEpoch', '==', BETA_TEST_EPOCH), limit(maxCount));
  let hydratedFromServer = false;
  const liveSeenMap = new Map();
  return onSnapshot(
    q,
    (snap) => {
      const fromCache = Boolean(snap.metadata && snap.metadata.fromCache);
      cloudState.presenceFromCache = fromCache;
      const nowLocal = Date.now();
      if (!fromCache) {
        clearCloudDbError();
        cloudState.lastPresenceServerAt = nowLocal;
      }
      if (!fromCache && hydratedFromServer && typeof snap.docChanges === 'function') {
        snap.docChanges().forEach((chg) => {
          if (chg.type === 'added' || chg.type === 'modified') {
            const d = chg.doc.data();
            if (d && d.online !== false) {
              liveSeenMap.set(chg.doc.id, nowLocal);
            } else {
              liveSeenMap.delete(chg.doc.id);
            }
          } else if (chg.type === 'removed') {
            liveSeenMap.delete(chg.doc.id);
          }
        });
      }
      if (!fromCache) hydratedFromServer = true;
      const list = [];
      snap.forEach((d) => {
        const data = d.data();
        if (!isCurrentBetaDoc(data)) return;
        const srvMs = extractPresenceSeenMs(data);
        const liveAt = data.online === false ? 0 : (liveSeenMap.get(d.id) || 0);
        list.push({
          uid: d.id,
          ...data,
          lastSeenAt: srvMs || Number(data.lastSeenAt || 0),
          _liveUpdatedAt: liveAt
        });
      });
      list.sort((a, b) => Number(b.lastSeenAt || 0) - Number(a.lastSeenAt || 0));
      if (onList) onList(list, { fromCache, transport: 'firestore' });
    },
    (err) => {
      recordCloudDbError(err, 'presence_sub');
      console.warn('subscribePresenceList error:', err);
      if (onError) onError(err);
    }
  );
}

export async function fetchPresenceByUids(uids = []) {
  const result = {};
  const unique = Array.from(new Set((uids || []).filter(Boolean)));
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    await Promise.all(
      unique.map(async (targetUid) => {
        try {
          const snap = await rtdbGet(rtdbRef(rtdb, `${base}/presence/${targetUid}`));
          if (snap.exists()) {
            const d = snap.val();
            if (d && typeof d === 'object') {
              result[targetUid] = { uid: targetUid, ...d, _fromRtdb: true };
            }
          }
        } catch {}
      })
    );
    return result;
  }

  await Promise.all(
    unique.map(async (targetUid) => {
      try {
        const snap = await getDoc(doc(db, 'presence', targetUid));
        if (snap.exists() && isCurrentBetaDoc(snap.data())) {
          result[targetUid] = { uid: snap.id, ...snap.data() };
        }
      } catch {}
    })
  );
  return result;
}

export function subscribeTownChat(onMessages, onError, maxCount = 20) {
  if (isRtdbActive()) {
    const base = getRtdbRootPrefix();
    const chatQ = rtdbQuery(rtdbRef(rtdb, `${base}/town_chat`), rtdbLimitToLast(Math.max(10, Math.min(40, maxCount))));
    return rtdbOnValue(
      chatQ,
      (snap) => {
        const rows = [];
        snap.forEach((child) => {
          const d = child.val();
          if (d && typeof d === 'object') {
            rows.push({ id: child.key, ...d });
          }
        });
        rows.sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));
        if (onMessages) onMessages(rows);
      },
      (err) => {
        console.warn('RTDB subscribeTownChat error:', err);
        if (onError) onError(err);
      }
    );
  }

  const q = query(collection(db, 'town_chat'), orderBy('createdAt', 'desc'), limit(maxCount));
  return onSnapshot(
    q,
    (snap) => {
      const rows = [];
      snap.forEach((d) => {
        const data = d.data();
        if (isCurrentBetaDoc(data)) rows.push({ id: d.id, ...data });
      });
      rows.reverse();
      if (onMessages) onMessages(rows);
    },
    (err) => {
      console.warn('subscribeTownChat error:', err);
      if (onError) onError(err);
    }
  );
}

export async function sendTownChatMessage(payload = {}) {
  const uid = cloudState.uid || (await ensureCloudAuthReady(3000));
  if (!uid) return { ok: false, error: '서버에 연결되어 있지 않습니다.' };
  const cleanText = String(payload.text || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 120);
  if (!cleanText) return { ok: false, error: '메시지를 입력해 주세요.' };

  const nowTs = Date.now();
  if (isRtdbActive()) {
    try {
      const base = getRtdbRootPrefix();
      const chatListRef = rtdbRef(rtdb, `${base}/town_chat`);
      const newMsgRef = rtdbPush(chatListRef);
      await rtdbSet(newMsgRef, {
        uid,
        charId: payload.charId || null,
        name: String(payload.name || '모험가').trim(),
        level: Number(payload.level || 1),
        weaponTypeId: payload.weaponTypeId || 'sword_shield',
        text: cleanText,
        betaEpoch: BETA_TEST_EPOCH,
        createdAt: nowTs
      });
      return { ok: true, id: newMsgRef.key || String(nowTs) };
    } catch (err) {
      console.warn('RTDB sendTownChatMessage error:', err);
      return { ok: false, error: mapFirebaseAuthError(err) };
    }
  }

  const msgId = `${nowTs}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'town_chat', msgId), {
      uid,
      charId: payload.charId || null,
      name: String(payload.name || '모험가').trim(),
      level: Number(payload.level || 1),
      weaponTypeId: payload.weaponTypeId || 'sword_shield',
      text: cleanText,
      betaEpoch: BETA_TEST_EPOCH,
      createdAt: nowTs,
      serverCreatedAt: serverTimestamp()
    });
    return { ok: true, id: msgId };
  } catch (err) {
    console.warn('sendTownChatMessage error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}

export function makeFriendPairId(uidA, uidB) {
  return [String(uidA || ''), String(uidB || '')].sort().join('__');
}

export function subscribeMyFriendLinks(onLinks, onError) {
  const uid = cloudState.uid;
  if (!uid) return () => {};
  const q = query(collection(db, 'friend_links'), where('uids', 'array-contains', uid));
  return onSnapshot(
    q,
    (snap) => {
      const accepted = [];
      const incoming = [];
      const outgoing = [];
      snap.forEach((d) => {
        const rawD = d.data();
        if (!isCurrentBetaDoc(rawD)) return;
        const data = { id: d.id, ...rawD };
        const otherUid = (data.uids || []).find((x) => x !== uid) || null;
        if (!otherUid) return;
        const otherProfile = (data.profiles && data.profiles[otherUid]) || { uid: otherUid, name: '모험가', level: 1 };
        const item = {
          pairId: d.id,
          otherUid,
          profile: { ...otherProfile, uid: otherUid },
          status: data.status || 'pending',
          requesterUid: data.requesterUid || null,
          targetUid: data.targetUid || null,
          createdAt: data.createdAt || 0,
          updatedAt: data.updatedAt || 0
        };
        if (item.status === 'accepted') accepted.push(item);
        else if (item.requesterUid === uid) outgoing.push(item);
        else incoming.push(item);
      });
      incoming.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      outgoing.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      if (onLinks) onLinks({ accepted, incoming, outgoing });
    },
    (err) => {
      console.warn('subscribeMyFriendLinks error:', err);
      if (onError) onError(err);
    }
  );
}

export async function searchPlayerByNickname(rawName) {
  const trimmed = String(rawName || '').trim();
  const normalized = normalizeNickname(trimmed);
  if (!trimmed) return { ok: false, error: '검색할 캐릭터 닉네임을 입력해 주세요.' };
  const myUid = cloudState.uid || (await ensureCloudAuthReady(3000));
  if (!myUid) return { ok: false, error: '서버에 연결할 수 없습니다.' };

  try {
    let found = null;

    try {
      const nSnap = await getDoc(doc(db, 'nicknames', normalized));
      if (nSnap.exists() && isCurrentBetaDoc(nSnap.data())) {
        const nd = nSnap.data();
        if (nd?.ownerUid) {
          found = {
            uid: nd.ownerUid,
            charId: nd.charId || null,
            name: nd.name || trimmed,
            level: 1,
            cp: 0,
            weaponTypeId: 'sword_shield'
          };
        }
      }
    } catch {}

    if (!found) {
      try {
        const pQ = query(collection(db, 'presence'), where('normalizedName', '==', normalized), limit(1));
        const pSnap = await getDocs(pQ);
        const pHitDoc = pSnap.docs.find((d) => isCurrentBetaDoc(d.data()));
        if (pHitDoc) {
          const pd = pHitDoc.data();
          found = {
            uid: pHitDoc.id,
            charId: pd.charId || null,
            name: pd.name || trimmed,
            level: Number(pd.level || 1),
            cp: Number(pd.cp || 0),
            weaponTypeId: pd.weaponTypeId || 'sword_shield',
            presence: { uid: pHitDoc.id, ...pd }
          };
        }
      } catch {}
    }

    if (!found) {
      try {
        const lbQ = query(collection(db, 'leaderboard'), where('name', '==', trimmed), limit(1));
        const lbSnap = await getDocs(lbQ);
        const lbHitDoc = lbSnap.docs.find((d) => isCurrentBetaDoc(d.data()));
        if (lbHitDoc) {
          const ld = lbHitDoc.data();
          if (ld?.ownerUid) {
            found = {
              uid: ld.ownerUid,
              charId: ld.charId || null,
              name: ld.name || trimmed,
              level: Number(ld.level || 1),
              cp: Number(ld.cp || 0),
              clearedBossFloor: typeof ld.clearedBossFloor === 'number' ? Number(ld.clearedBossFloor) : undefined,
              weaponTypeId: ld.weaponTypeId || 'sword_shield'
            };
          }
        }
      } catch {}
    }

    if (!found || !found.uid) {
      return { ok: true, player: null };
    }

    if (!found.presence) {
      try {
        const pSnap = await getDoc(doc(db, 'presence', found.uid));
        if (pSnap.exists()) {
          const pd = pSnap.data();
          found.presence = { uid: found.uid, ...pd };
          if (pd.name) found.name = pd.name;
          if (pd.level) found.level = Number(pd.level);
          if (pd.cp) found.cp = Number(pd.cp);
          if (pd.weaponTypeId) found.weaponTypeId = pd.weaponTypeId;
        }
      } catch {}
    }

    return { ok: true, player: found };
  } catch (err) {
    console.warn('searchPlayerByNickname error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}

export async function sendFriendRequest(myProfile, targetProfile) {
  const myUid = cloudState.uid || (await ensureCloudAuthReady(3000));
  if (!myUid) return { ok: false, error: '서버에 연결할 수 없습니다.' };
  const targetUid = targetProfile?.uid;
  if (!targetUid) return { ok: false, error: '상대방 계정 정보를 찾을 수 없습니다.' };
  if (targetUid === myUid) return { ok: false, error: '자기 자신에게는 친구 신청을 보낼 수 없습니다.' };

  const pairId = makeFriendPairId(myUid, targetUid);
  const ref = doc(db, 'friend_links', pairId);
  const nowTs = Date.now();
  const cleanMe = {
    uid: myUid,
    charId: myProfile?.charId || null,
    name: String(myProfile?.name || '모험가').trim(),
    level: Number(myProfile?.level || 1),
    cp: Number(myProfile?.cp || 0),
    weaponTypeId: myProfile?.weaponTypeId || 'sword_shield'
  };
  const cleanTarget = {
    uid: targetUid,
    charId: targetProfile?.charId || null,
    name: String(targetProfile?.name || '모험가').trim(),
    level: Number(targetProfile?.level || 1),
    cp: Number(targetProfile?.cp || 0),
    weaponTypeId: targetProfile?.weaponTypeId || 'sword_shield'
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists() && isCurrentBetaDoc(snap.data())) {
      const existing = snap.data();
      if (existing.status === 'accepted') {
        return { ok: false, error: '이미 친구로 등록된 모험가입니다.' };
      }
      if (existing.requesterUid === myUid) {
        return { ok: false, error: '이미 친구 신청을 보냈습니다.' };
      }
      await updateDoc(ref, {
        status: 'accepted',
        [`profiles.${myUid}`]: cleanMe,
        updatedAt: nowTs
      });
      return { ok: true, autoAccepted: true, pairId };
    }

    await setDoc(ref, {
      pairId,
      uids: [myUid, targetUid].sort(),
      status: 'pending',
      requesterUid: myUid,
      targetUid,
      profiles: {
        [myUid]: cleanMe,
        [targetUid]: cleanTarget
      },
      betaEpoch: BETA_TEST_EPOCH,
      createdAt: nowTs,
      updatedAt: nowTs
    });
    return { ok: true, autoAccepted: false, pairId };
  } catch (err) {
    console.warn('sendFriendRequest error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}

export async function acceptFriendRequest(pairId, myProfile) {
  const myUid = cloudState.uid;
  if (!myUid || !pairId) return { ok: false, error: '요청 정보가 유효하지 않습니다.' };
  try {
    const cleanMe = {
      uid: myUid,
      charId: myProfile?.charId || null,
      name: String(myProfile?.name || '모험가').trim(),
      level: Number(myProfile?.level || 1),
      cp: Number(myProfile?.cp || 0),
      weaponTypeId: myProfile?.weaponTypeId || 'sword_shield'
    };
    await updateDoc(doc(db, 'friend_links', pairId), {
      status: 'accepted',
      [`profiles.${myUid}`]: cleanMe,
      updatedAt: Date.now()
    });
    return { ok: true };
  } catch (err) {
    console.warn('acceptFriendRequest error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}

export async function removeFriendLink(pairId) {
  if (!cloudState.uid || !pairId) return { ok: false, error: '요청 정보가 유효하지 않습니다.' };
  try {
    await deleteDoc(doc(db, 'friend_links', pairId));
    return { ok: true };
  } catch (err) {
    console.warn('removeFriendLink error:', err);
    return { ok: false, error: mapFirebaseAuthError(err) };
  }
}


// === V21.155 LIVE AUTO-PATCH VERSION CHANNEL ===
export function subscribeServerClientVersion(onVersion) {
  try {
    const ref = doc(db, 'system', 'client_version');
    return onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (data && data.version && typeof onVersion === 'function') {
          onVersion({
            version: String(data.version).trim(),
            note: typeof data.note === 'string' ? data.note : '',
            updatedAt: Number(data.updatedAt || 0)
          });
        }
      },
      () => {
        // Gracefully ignore if Firestore rules restrict the optional `system` collection
      }
    );
  } catch {
    return () => {};
  }
}

export async function publishServerClientVersionIfNewer(versionStr = CLIENT_APP_VERSION, noteText = '') {
  const uid = cloudState.uid;
  const cleanVer = String(versionStr || '').trim().replace(/^v/i, '');
  if (!uid || !cleanVer) return false;
  try {
    const ref = doc(db, 'system', 'client_version');
    const snap = await getDoc(ref);
    const curVer = snap.exists() ? String(snap.data()?.version || '').trim() : '';
    if (curVer && compareClientVersions(cleanVer, curVer) <= 0) {
      return false;
    }
    await setDoc(ref, {
      version: cleanVer,
      note: String(noteText || '').slice(0, 120),
      betaEpoch: BETA_TEST_EPOCH,
      updatedBy: uid,
      updatedAt: Date.now()
    }, { merge: true });
    return true;
  } catch {
    return false;
  }
}
