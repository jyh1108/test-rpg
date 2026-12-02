// Hybrid Real-time Multiplayer Transport:
// 1) Primary: WebRTC P2P Star Topology (Host <-> Clients) via existing Firestore room signaling
//    - state channel (unordered, maxRetransmits: 0): 20Hz player + 15Hz host world sync (~20-40ms!)
//    - event channel (reliable): instant hit events, boss telegraphs, victory outcomes
// 2) Fallback: Non-queuing Firestore sync (~180ms + velocity dead-reckoning + rolling hit buffer)
//    whenever any peer is behind strict symmetric mobile carrier NAT.

const ICE_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ]
};

function waitForIceGathering(pc, timeoutMs = 1400) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pc.removeEventListener('icegatheringstatechange', onState);
      pc.removeEventListener('icecandidate', onCand);
      resolve();
    };
    const onState = () => {
      if (pc.iceGatheringState === 'complete') finish();
    };
    const onCand = (ev) => {
      if (!ev.candidate) finish();
    };
    pc.addEventListener('icegatheringstatechange', onState);
    pc.addEventListener('icecandidate', onCand);
    setTimeout(finish, timeoutMs);
  });
}

export function createPartyNetSync() {
  let active = false;
  let partyId = null;
  let myCharId = null;
  let isHost = false;
  let hostCharId = null;
  let callbacks = {};
  let peerIds = []; // Other member charIds in party

  // Host: Map<peerCharId, PeerConnEntry>, Client: Map<hostCharId, PeerConnEntry>
  const conns = new Map();
  let sessionEpoch = 0;

  // Fallback non-queuing Firestore write guards
  let stateWriteInFlight = false;
  let worldWriteInFlight = false;
  let lastStateFsSent = 0;
  let lastWorldFsSent = 0;
  let lastP2pStateSent = 0;
  let lastP2pWorldSent = 0;
  let lastSentSig = '';

  // Rolling hit buffer for reliable Firestore fallback delivery
  let hitSeq = 0;
  const recentHits = [];
  const appliedHitSeqByPeer = new Map();
  let lastAppliedTgSeq = 0;
  let lastAppliedOutcomeSeq = 0;
  let myLastStatePayload = null;

  function safeJsonSend(dc, obj) {
    if (!dc || dc.readyState !== 'open') return false;
    try {
      dc.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  function getConnectedP2pPeers() {
    const ok = [];
    conns.forEach((entry, pid) => {
      if (entry.dcState && entry.dcState.readyState === 'open') ok.push(pid);
    });
    return ok;
  }

  function isAllP2pConnected() {
    if (!active || peerIds.length === 0) return false;
    if (isHost) {
      return peerIds.every((pid) => {
        const e = conns.get(pid);
        return Boolean(e && e.dcState && e.dcState.readyState === 'open');
      });
    }
    const hostEntry = conns.get(hostCharId);
    return Boolean(hostEntry && hostEntry.dcState && hostEntry.dcState.readyState === 'open');
  }

  function isAnyP2pConnected() {
    return getConnectedP2pPeers().length > 0;
  }

  function notifyTransport() {
    if (callbacks.onTransportChange) {
      callbacks.onTransportChange(getStatus());
    }
  }

  function getStatus() {
    if (!active || peerIds.length === 0) return { mode: 'solo', p2pCount: 0, totalPeers: 0 };
    const p2pCount = getConnectedP2pPeers().length;
    const totalPeers = isHost ? peerIds.length : 1;
    if (p2pCount >= totalPeers) return { mode: 'p2p', p2pCount, totalPeers };
    if (p2pCount > 0) return { mode: 'p2p', p2pCount, totalPeers };
    return { mode: 'cloud', p2pCount: 0, totalPeers };
  }

  function closePeer(pid) {
    const entry = conns.get(pid);
    if (!entry) return;
    try { entry.dcState?.close(); } catch {}
    try { entry.dcEvent?.close(); } catch {}
    try { entry.pc?.close(); } catch {}
    conns.delete(pid);
  }

  function stopSession() {
    active = false;
    partyId = null;
    myCharId = null;
    isHost = false;
    hostCharId = null;
    peerIds = [];
    Array.from(conns.keys()).forEach(closePeer);
    conns.clear();
    appliedHitSeqByPeer.clear();
    recentHits.length = 0;
    hitSeq = 0;
    lastAppliedTgSeq = 0;
    lastAppliedOutcomeSeq = 0;
    stateWriteInFlight = false;
    worldWriteInFlight = false;
    myLastStatePayload = null;
  }

  function handleIncomingPacket(fromPid, msg) {
    if (!active || !msg || !msg.t) return;

    if (msg.t === 'ps') {
      // Player state packet
      const st = msg.d;
      if (!st || st.id === myCharId) return;
      if (callbacks.onPeerState) callbacks.onPeerState(st);

      // Host relays Client A's state to Clients B, C in Star topology!
      if (isHost) {
        conns.forEach((entry, otherPid) => {
          if (otherPid !== fromPid && otherPid !== st.id && entry.dcState?.readyState === 'open') {
            safeJsonSend(entry.dcState, msg);
          }
        });
      }
    } else if (msg.t === 'ws') {
      // Authoritative Host world snapshot (mobs, boss, wave)
      if (!isHost && callbacks.onWorldSnapshot) {
        callbacks.onWorldSnapshot(msg.d);
      }
    } else if (msg.t === 'hit') {
      // Client combat hit event -> Host applies authoritatively
      if (isHost && callbacks.onHitEvent) {
        const h = msg.d;
        const sender = h?.from || fromPid;
        const lastS = appliedHitSeqByPeer.get(sender) || 0;
        if (!h || (h.seq && h.seq <= lastS)) return;
        if (h.seq) appliedHitSeqByPeer.set(sender, h.seq);
        callbacks.onHitEvent(h);
      }
    } else if (msg.t === 'tg') {
      // Host boss telegraph -> Clients render identically
      if (!isHost && callbacks.onTelegraphEvent) {
        const tg = msg.d;
        if (!tg || (tg.seq && tg.seq <= lastAppliedTgSeq)) return;
        if (tg.seq) lastAppliedTgSeq = tg.seq;
        callbacks.onTelegraphEvent(tg);
      }
    } else if (msg.t === 'out') {
      // Host victory / clear outcome -> Clients receive rewards simultaneously
      if (!isHost && callbacks.onOutcomeEvent) {
        const out = msg.d;
        if (!out || (out.seq && out.seq <= lastAppliedOutcomeSeq)) return;
        if (out.seq) lastAppliedOutcomeSeq = out.seq;
        callbacks.onOutcomeEvent(out);
      }
    }
  }

  function bindChannel(entry, pid, dc, isEvent) {
    if (isEvent) entry.dcEvent = dc;
    else entry.dcState = dc;

    dc.onopen = () => {
      notifyTransport();
      if (!isEvent && myLastStatePayload) {
        safeJsonSend(dc, { t: 'ps', d: myLastStatePayload });
      }
    };
    dc.onclose = () => notifyTransport();
    dc.onerror = () => notifyTransport();
    dc.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        handleIncomingPacket(pid, parsed);
      } catch {}
    };
  }

  async function hostInitiateOffer(targetPid) {
    if (!active || !isHost || typeof RTCPeerConnection === 'undefined') return;
    closePeer(targetPid);

    const epoch = ++sessionEpoch + Date.now();
    const pc = new RTCPeerConnection(ICE_CONFIG);
    const entry = {
      pc,
      dcState: null,
      dcEvent: null,
      epoch,
      answerApplied: false,
      createdAt: Date.now()
    };
    conns.set(targetPid, entry);

    const dcState = pc.createDataChannel('state', { ordered: false, maxRetransmits: 0 });
    const dcEvent = pc.createDataChannel('event', { ordered: true });
    bindChannel(entry, targetPid, dcState, false);
    bindChannel(entry, targetPid, dcEvent, true);

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        notifyTransport();
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitForIceGathering(pc, 1400);
      if (!active || conns.get(targetPid) !== entry) return;

      if (callbacks.writeRoomPatch) {
        await callbacks.writeRoomPatch(partyId, {
          [`rtc.o_${targetPid}`]: {
            sdp: pc.localDescription.sdp,
            type: pc.localDescription.type,
            epoch,
            ts: Date.now()
          }
        });
      }
    } catch (err) {
      console.warn('[NetSync] Offer failed:', err);
      closePeer(targetPid);
    }
  }

  async function clientHandleOffer(offerObj) {
    if (!active || isHost || !offerObj || !offerObj.sdp || typeof RTCPeerConnection === 'undefined') return;
    const existing = conns.get(hostCharId);
    if (existing && existing.epoch === offerObj.epoch) return;

    closePeer(hostCharId);
    const pc = new RTCPeerConnection(ICE_CONFIG);
    const entry = {
      pc,
      dcState: null,
      dcEvent: null,
      epoch: offerObj.epoch,
      createdAt: Date.now()
    };
    conns.set(hostCharId, entry);

    pc.ondatachannel = (ev) => {
      const ch = ev.channel;
      bindChannel(entry, hostCharId, ch, ch.label === 'event');
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        notifyTransport();
      }
    };

    try {
      await pc.setRemoteDescription({ type: offerObj.type || 'offer', sdp: offerObj.sdp });
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitForIceGathering(pc, 1400);
      if (!active || conns.get(hostCharId) !== entry) return;

      if (callbacks.writeRoomPatch) {
        await callbacks.writeRoomPatch(partyId, {
          [`rtc.a_${myCharId}`]: {
            sdp: pc.localDescription.sdp,
            type: pc.localDescription.type,
            epoch: offerObj.epoch,
            ts: Date.now()
          }
        });
      }
    } catch (err) {
      console.warn('[NetSync] Answer failed:', err);
      closePeer(hostCharId);
    }
  }

  function syncRoom(room, charId, cbs) {
    if (!room || !charId || !room.members || !room.members[charId]) {
      stopSession();
      return;
    }

    callbacks = cbs || callbacks;
    const nextIsHost = room.hostCharId === charId;
    const membersIds = Object.keys(room.members || {}).filter((id) => id !== charId);

    if (!active || partyId !== room.id || myCharId !== charId || isHost !== nextIsHost) {
      stopSession();
      active = true;
      partyId = room.id;
      myCharId = charId;
      isHost = nextIsHost;
      hostCharId = room.hostCharId;
      peerIds = membersIds;
      notifyTransport();
    } else {
      hostCharId = room.hostCharId;
      peerIds = membersIds;
    }

    // 1) Maintain WebRTC PeerConnections
    const rtc = room.rtc || {};
    if (isHost) {
      // Close peers who left
      Array.from(conns.keys()).forEach((pid) => {
        if (!peerIds.includes(pid)) closePeer(pid);
      });
      // Initiate offers to new peers & apply incoming answers
      peerIds.forEach((pid) => {
        const entry = conns.get(pid);
        if (!entry) {
          hostInitiateOffer(pid);
        } else if (!entry.answerApplied) {
          const ans = rtc[`a_${pid}`];
          if (ans && ans.epoch === entry.epoch && ans.sdp) {
            entry.answerApplied = true;
            entry.pc.setRemoteDescription({ type: ans.type || 'answer', sdp: ans.sdp }).catch((err) => {
              console.warn('[NetSync] setRemoteDescription answer failed:', err);
            });
          }
        }
      });
    } else if (peerIds.length > 0) {
      // Client checks for fresh Host offer
      const offer = rtc[`o_${myCharId}`];
      if (offer && offer.sdp) {
        clientHandleOffer(offer);
      }
    }

    // 2) Process Firestore Fallback Data (always harmless when P2P is already handling live packets)
    const now = Date.now();
    if (room.live) {
      Object.values(room.live).forEach((st) => {
        if (!st || st.id === myCharId) return;
        // Skip stale Firestore snapshots if we have an open P2P channel with this peer
        const peerConn = isHost ? conns.get(st.id) : conns.get(hostCharId);
        const viaP2p = Boolean(peerConn && peerConn.dcState?.readyState === 'open');
        if (!viaP2p && callbacks.onPeerState) {
          if (!st.ts || now - st.ts < 8000) {
            callbacks.onPeerState(st);
          }
        }
        // Apply fallback hit buffer on Host even if transient P2P drop occurred
        if (isHost && Array.isArray(st.hits) && callbacks.onHitEvent) {
          const lastS = appliedHitSeqByPeer.get(st.id) || 0;
          let maxSeen = lastS;
          st.hits.forEach((h) => {
            if (h && h.seq > lastS) {
              if (h.seq > maxSeen) maxSeen = h.seq;
              callbacks.onHitEvent(h);
            }
          });
          if (maxSeen > lastS) appliedHitSeqByPeer.set(st.id, maxSeen);
        }
      });
    }

    // Process Firestore fallback World Snapshot / Telegraph / Outcome on Clients
    if (!isHost && room.world) {
      const hostConn = conns.get(hostCharId);
      const viaP2p = Boolean(hostConn && hostConn.dcState?.readyState === 'open');
      if (!viaP2p && callbacks.onWorldSnapshot) {
        callbacks.onWorldSnapshot(room.world);
      }
      if (room.world.lastTg && callbacks.onTelegraphEvent) {
        const tg = room.world.lastTg;
        if (tg.seq && tg.seq > lastAppliedTgSeq) {
          lastAppliedTgSeq = tg.seq;
          callbacks.onTelegraphEvent(tg);
        }
      }
      if (room.world.outcome && callbacks.onOutcomeEvent) {
        const out = room.world.outcome;
        if (out.seq && out.seq > lastAppliedOutcomeSeq) {
          lastAppliedOutcomeSeq = out.seq;
          callbacks.onOutcomeEvent(out);
        }
      }
    }
  }

  function sendMyState(payload, force = false) {
    if (!active || peerIds.length === 0 || !payload) return;
    myLastStatePayload = payload;
    const now = performance.now();

    // Fast Path: 20Hz (50ms) direct WebRTC P2P!
    let sentAllViaP2p = false;
    if (force || now - lastP2pStateSent >= 48) {
      const packet = { t: 'ps', d: payload };
      if (isHost) {
        let openCount = 0;
        conns.forEach((entry) => {
          if (safeJsonSend(entry.dcState, packet)) openCount++;
        });
        sentAllViaP2p = openCount >= peerIds.length && peerIds.length > 0;
      } else {
        const hostEntry = conns.get(hostCharId);
        sentAllViaP2p = safeJsonSend(hostEntry?.dcState, packet);
      }
      if (sentAllViaP2p || isAnyP2pConnected()) {
        lastP2pStateSent = now;
      }
    } else if (isAllP2pConnected()) {
      return;
    }

    // Fallback Path: Non-queuing Firestore write (only if at least one peer is not yet on P2P)
    if (!sentAllViaP2p && !stateWriteInFlight && callbacks.writeRoomPatch) {
      const minInterval = payload.m === 'combat' ? 180 : 380;
      if (!force && now - lastStateFsSent < minInterval) return;

      const sig = `${payload.m}|${Math.round(payload.x * 5)}|${Math.round(payload.z * 5)}|${Math.round(payload.hp)}|${payload.dn ? 1 : 0}|${payload.aSeq}|${hitSeq}`;
      if (!force && sig === lastSentSig && now - lastStateFsSent < 1800) return;

      lastSentSig = sig;
      lastStateFsSent = now;
      stateWriteInFlight = true;

      const fsObj = {
        ...payload,
        hits: recentHits.slice(-10),
        ts: Date.now()
      };
      callbacks.writeRoomPatch(partyId, { [`live.${myCharId}`]: fsObj })
        .catch(() => {})
        .finally(() => { stateWriteInFlight = false; });
    }
  }

  function sendWorldSnapshot(worldPayload, force = false) {
    if (!active || !isHost || peerIds.length === 0 || !worldPayload) return;
    const now = performance.now();

    // Fast Path: 15Hz (65ms) direct WebRTC P2P to all connected clients
    let p2pCount = 0;
    if (force || now - lastP2pWorldSent >= 64) {
      const packet = { t: 'ws', d: worldPayload };
      conns.forEach((entry) => {
        if (safeJsonSend(entry.dcState, packet)) p2pCount++;
      });
      if (p2pCount > 0) lastP2pWorldSent = now;
    }

    // Fallback Path: Only write world to Firestore if at least one client isn't on P2P
    const allOnP2p = isAllP2pConnected();
    if (!allOnP2p && !worldWriteInFlight && callbacks.writeRoomPatch) {
      if (!force && now - lastWorldFsSent < 220) return;
      lastWorldFsSent = now;
      worldWriteInFlight = true;
      callbacks.writeRoomPatch(partyId, { world: { ...worldPayload, ts: Date.now() } })
        .catch(() => {})
        .finally(() => { worldWriteInFlight = false; });
    }
  }

  function sendHitEvent(hitObj) {
    if (!active || isHost || !hitObj) return;
    hitSeq++;
    const fullHit = { ...hitObj, from: myCharId, seq: hitSeq };

    // Try instant reliable WebRTC event channel first
    const hostEntry = conns.get(hostCharId);
    const sentP2p = safeJsonSend(hostEntry?.dcEvent, { t: 'hit', d: fullHit });
    if (!sentP2p) {
      recentHits.push(fullHit);
      if (recentHits.length > 14) recentHits.shift();
      // Trigger immediate Firestore state push carrying recentHits
      if (myLastStatePayload) sendMyState(myLastStatePayload, true);
    }
  }

  let outTgSeq = 0;
  function sendTelegraphEvent(tgObj) {
    if (!active || !isHost || peerIds.length === 0 || !tgObj) return;
    outTgSeq++;
    const fullTg = { ...tgObj, seq: outTgSeq };
    let p2pCount = 0;
    conns.forEach((entry) => {
      if (safeJsonSend(entry.dcEvent, { t: 'tg', d: fullTg })) p2pCount++;
    });
    if (p2pCount < peerIds.length && callbacks.writeRoomPatch) {
      callbacks.writeRoomPatch(partyId, { 'world.lastTg': fullTg }).catch(() => {});
    }
  }

  let outOutcomeSeq = 0;
  function sendOutcomeEvent(outcomeObj) {
    if (!active || !isHost || peerIds.length === 0 || !outcomeObj) return;
    outOutcomeSeq++;
    const fullOut = { ...outcomeObj, seq: outOutcomeSeq };
    conns.forEach((entry) => {
      safeJsonSend(entry.dcEvent, { t: 'out', d: fullOut });
    });
    if (callbacks.writeRoomPatch) {
      callbacks.writeRoomPatch(partyId, { 'world.outcome': fullOut }).catch(() => {});
    }
  }

  function resetCombatCounters() {
    recentHits.length = 0;
    appliedHitSeqByPeer.clear();
  }

  return {
    syncRoom,
    stopSession,
    sendMyState,
    sendWorldSnapshot,
    sendHitEvent,
    sendTelegraphEvent,
    sendOutcomeEvent,
    resetCombatCounters,
    getStatus
  };
}
