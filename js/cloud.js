import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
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
  orderBy,
  limit,
  onSnapshot,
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

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

const cloudState = {
  ready: false,
  uid: null,
  status: 'connecting', // 'connecting' | 'online' | 'offline'
  lastSyncAt: null,
  syncTimer: null
};

export function getCloudStatus() {
  return { ...cloudState };
}

export function initFirebaseCloud({ onReady, onCloudAccountLoaded } = {}) {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      cloudState.uid = user.uid;
      cloudState.status = 'online';
      cloudState.ready = true;
      if (onCloudAccountLoaded) {
        try {
          const remoteAcc = await loadCloudAccount(user.uid);
          if (remoteAcc) onCloudAccountLoaded(remoteAcc);
        } catch (err) {
          console.warn('Cloud account load skipped:', err);
        }
      }
      if (onReady) onReady(user.uid);
    } else {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.warn('Anonymous sign-in error:', err);
        cloudState.status = 'offline';
        cloudState.ready = true;
        if (onReady) onReady(null);
      }
    }
  });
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
    updatedAt: data.updatedAt || null
  };
}

export async function saveCloudAccountNow(accountObj) {
  if (!cloudState.uid || !accountObj) return false;
  const uid = cloudState.uid;
  const payload = {
    uid,
    characters: accountObj.characters || [],
    lastCharId: accountObj.lastCharId || null,
    updatedAt: Date.now(),
    serverUpdatedAt: serverTimestamp()
  };
  await setDoc(doc(db, 'players', uid), payload, { merge: true });
  cloudState.status = 'online';
  cloudState.lastSyncAt = Date.now();

  // Also publish top character snapshot to public leaderboard collection (for Arena / Guild / Rankings)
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
        updatedAt: Date.now()
      },
      { merge: true }
    );
  }
  return true;
}

// Debounced auto-save so rapid UI actions don't spam writes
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
