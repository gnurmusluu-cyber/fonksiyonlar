/**
 * FONKSİYON FABRİKASI — Kalıcı Bulut Veritabanı (Firebase Realtime Database)
 * Farklı ağlardan ve cihazlardan gelen tüm öğrencileri anlık senkronize eder.
 * Firebase yapılandırılmamışsa yerel çoklu-sekme önizleme (IndexedDB + BroadcastChannel) ile çalışır.
 */
window.FF = window.FF || {};

window.FF.BADGE_DEFS = {
  bas_muhendis: {
    id: "bas_muhendis",
    name: "Baş Mühendis",
    icon: "🏆",
    desc: "Hiç hata yapmadan 20 makineyi çalıştırdı!"
  },
  isik_hizi: {
    id: "isik_hizi",
    name: "Işık Hızı Teknisyeni",
    icon: "⚡",
    desc: "20 makineyi en hızlı bitiren ilk 3 öğrenci arasında!"
  },
  kelime_ustasi: {
    id: "kelime_ustasi",
    name: "Kelime Ustası",
    icon: "✂️",
    desc: "Tüm dizi/metin fonksiyonlarını hatasız çözdü!"
  },
  azimli_cirak: {
    id: "azimli_cirak",
    name: "Azimli Çırak",
    icon: "🔋",
    desc: "Son enerji piliyle yarışı başarıyla tamamladı!"
  }
};

window.FF.CloudDB = (function () {
  const IDB_NAME = "FonksiyonFabrikasiCloudCache";
  const IDB_VERSION = 1;
  const CHANNEL_NAME = "fonksiyon_fabrikasi_sync_v1";

  let mode = "preview"; // "firebase" | "preview"
  let fbApp = null;
  let fbDb = null;
  let activeDatabaseURL = "";
  let idbPromise = null;
  let bc = null;

  // Aktif dinleyiciler (preview modu için)
  const previewRoomListeners = new Map(); // roomCode -> Set<fn>
  const previewAllListeners = new Set();

  // ---------------- IndexedDB (Ayar & Önizleme Kalıcılığı) ----------------
  function openIDB() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("config")) {
          db.createObjectStore("config", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("rooms")) {
          db.createObjectStore("rooms", { keyPath: "roomCode" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch(() => null);
    return idbPromise;
  }

  async function idbGet(storeName, key) {
    const db = await openIDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function idbPut(storeName, value) {
    const db = await openIDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function idbGetAll(storeName) {
    const db = await openIDB();
    if (!db) return [];
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  function setupBroadcastChannel() {
    if (bc || typeof BroadcastChannel === "undefined") return;
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (event) => {
      const msg = event.data;
      if (msg && msg.type === "ROOM_UPDATED") {
        notifyPreviewListeners(msg.roomCode);
      }
    };
  }

  async function notifyPreviewListeners(roomCode) {
    if (roomCode && previewRoomListeners.has(roomCode)) {
      const players = await getPreviewRoomPlayers(roomCode);
      previewRoomListeners.get(roomCode).forEach(cb => cb(players));
    }
    if (previewAllListeners.size > 0) {
      const all = await getPreviewAllPlayers();
      previewAllListeners.forEach(cb => cb(all));
    }
  }

  async function getPreviewRoomPlayers(roomCode) {
    const rec = await idbGet("rooms", roomCode);
    if (!rec || !rec.players) return [];
    return Object.values(rec.players);
  }

  async function getPreviewAllPlayers() {
    const rooms = await idbGetAll("rooms");
    const list = [];
    rooms.forEach(r => {
      if (r && r.players) {
        Object.values(r.players).forEach(p => list.push(p));
      }
    });
    return list;
  }

  // ---------------- Firebase Başlatma ----------------
  function sanitizeRoomKey(roomCode) {
    return String(roomCode || "9-A")
      .trim()
      .toUpperCase()
      .replace(/[.#$\[\]\/]/g, "-")
      .slice(0, 24) || "9-A";
  }

  function normalizeDatabaseURL(url) {
    if (!url) return "";
    let cleaned = url.trim();
    if (!cleaned) return "";
    if (!/^https?:\/\//i.test(cleaned)) {
      cleaned = "https://" + cleaned;
    }
    return cleaned.replace(/\/+$/, "");
  }

  function connectFirebase(configObj) {
    if (typeof firebase === "undefined" || !firebase.database) {
      console.warn("Firebase SDK yüklenemedi, önizleme moduna geçiliyor.");
      mode = "preview";
      return false;
    }
    try {
      // Önceki uygulamayı temizle (runtime URL değişimi için)
      if (fbApp) {
        try { fbApp.delete(); } catch (_) {}
        fbApp = null;
        fbDb = null;
      }
      const appName = "ff_app_" + Date.now();
      fbApp = firebase.initializeApp(configObj, appName);
      fbDb = firebase.database(fbApp);
      activeDatabaseURL = configObj.databaseURL;
      mode = "firebase";
      return true;
    } catch (err) {
      console.error("Firebase bağlantı hatası:", err);
      mode = "preview";
      return false;
    }
  }

  async function init() {
    setupBroadcastChannel();
    const params = new URLSearchParams(window.location.search);
    const urlDb = normalizeDatabaseURL(params.get("db") || "");
    const fileCfg = window.FF.FIREBASE_CONFIG || {};
    const savedCfg = await idbGet("config", "firebase_url");

    let chosenUrl = urlDb || normalizeDatabaseURL(fileCfg.databaseURL) || (savedCfg ? normalizeDatabaseURL(savedCfg.value) : "");

    // URL parametresiyle geldiyse cihazda da hatırla (sayfa yenilenince bağlansın)
    if (urlDb) {
      await idbPut("config", { key: "firebase_url", value: urlDb });
    }

    if (chosenUrl) {
      const cfg = Object.assign({}, fileCfg, { databaseURL: chosenUrl });
      if (!cfg.apiKey) delete cfg.apiKey;
      connectFirebase(cfg);
    } else {
      mode = "preview";
    }
    return { mode, databaseURL: activeDatabaseURL };
  }

  async function setCustomDatabaseURL(url) {
    const cleaned = normalizeDatabaseURL(url);
    await idbPut("config", { key: "firebase_url", value: cleaned });
    if (cleaned) {
      const cfg = Object.assign({}, window.FF.FIREBASE_CONFIG || {}, { databaseURL: cleaned });
      if (!cfg.apiKey) delete cfg.apiKey;
      const ok = connectFirebase(cfg);
      return { ok, mode, databaseURL: activeDatabaseURL };
    } else {
      if (fbApp) {
        try { fbApp.delete(); } catch (_) {}
      }
      fbApp = null;
      fbDb = null;
      activeDatabaseURL = "";
      mode = "preview";
      return { ok: true, mode, databaseURL: "" };
    }
  }

  // ---------------- CRUD & Canlı Senkronizasyon ----------------
  async function savePlayer(roomCode, playerData) {
    const rKey = sanitizeRoomKey(roomCode);
    const payload = Object.assign({}, playerData, {
      roomCode: rKey,
      updatedAt: Date.now()
    });

    if (mode === "firebase" && fbDb) {
      await fbDb.ref(`rooms/${rKey}/players/${payload.id}`).set(payload);
      return payload;
    }

    // Önizleme Modu (IndexedDB + BroadcastChannel)
    const rec = (await idbGet("rooms", rKey)) || { roomCode: rKey, players: {} };
    rec.players[payload.id] = payload;
    await idbPut("rooms", rec);
    if (bc) bc.postMessage({ type: "ROOM_UPDATED", roomCode: rKey });
    await notifyPreviewListeners(rKey);
    return payload;
  }

  async function updatePlayer(roomCode, playerId, patch) {
    const rKey = sanitizeRoomKey(roomCode);
    const updatedPatch = Object.assign({}, patch, { updatedAt: Date.now() });

    if (mode === "firebase" && fbDb) {
      await fbDb.ref(`rooms/${rKey}/players/${playerId}`).update(updatedPatch);
      return;
    }

    const rec = (await idbGet("rooms", rKey)) || { roomCode: rKey, players: {} };
    if (rec.players[playerId]) {
      rec.players[playerId] = Object.assign({}, rec.players[playerId], updatedPatch);
      await idbPut("rooms", rec);
      if (bc) bc.postMessage({ type: "ROOM_UPDATED", roomCode: rKey });
      await notifyPreviewListeners(rKey);
    }
  }

  async function findPlayerByName(roomCode, normalizedName) {
    const rKey = sanitizeRoomKey(roomCode);
    let players = [];
    if (mode === "firebase" && fbDb) {
      const snap = await fbDb.ref(`rooms/${rKey}/players`).once("value");
      const val = snap.val();
      players = val ? Object.values(val) : [];
    } else {
      players = await getPreviewRoomPlayers(rKey);
    }
    return players.find(p => p.normalizedName === normalizedName) || null;
  }

  function subscribeRoom(roomCode, callback) {
    const rKey = sanitizeRoomKey(roomCode);

    if (mode === "firebase" && fbDb) {
      const ref = fbDb.ref(`rooms/${rKey}/players`);
      const handler = (snap) => {
        const val = snap.val();
        const list = val ? Object.values(val) : [];
        callback(decoratePlayers(list));
      };
      ref.on("value", handler);
      return () => ref.off("value", handler);
    }

    if (!previewRoomListeners.has(rKey)) {
      previewRoomListeners.set(rKey, new Set());
    }
    const wrapped = (players) => callback(decoratePlayers(players));
    previewRoomListeners.get(rKey).add(wrapped);
    getPreviewRoomPlayers(rKey).then(wrapped);

    return () => {
      if (previewRoomListeners.has(rKey)) {
        previewRoomListeners.get(rKey).delete(wrapped);
      }
    };
  }

  function subscribeAllRooms(callback) {
    if (mode === "firebase" && fbDb) {
      const ref = fbDb.ref("rooms");
      const handler = (snap) => {
        const roomsObj = snap.val() || {};
        const allPlayers = [];
        Object.keys(roomsObj).forEach(rk => {
          const pObj = roomsObj[rk] && roomsObj[rk].players;
          if (pObj) {
            Object.values(pObj).forEach(p => allPlayers.push(p));
          }
        });
        callback(decoratePlayers(allPlayers));
      };
      ref.on("value", handler);
      return () => ref.off("value", handler);
    }

    const wrapped = (players) => callback(decoratePlayers(players));
    previewAllListeners.add(wrapped);
    getPreviewAllPlayers().then(wrapped);
    return () => previewAllListeners.delete(wrapped);
  }

  /**
   * Yalnızca Öğretmen "Sıfırla" butonuna bastığında verileri temizler!
   */
  async function resetRoom(roomCode) {
    if (roomCode === "ALL") {
      if (mode === "firebase" && fbDb) {
        await fbDb.ref("rooms").remove();
        return;
      }
      const rooms = await idbGetAll("rooms");
      for (const r of rooms) {
        r.players = {};
        await idbPut("rooms", r);
      }
      if (bc) bc.postMessage({ type: "ROOM_UPDATED", roomCode: null });
      for (const rk of previewRoomListeners.keys()) {
        await notifyPreviewListeners(rk);
      }
      await notifyPreviewListeners(null);
      return;
    }

    const rKey = sanitizeRoomKey(roomCode);
    if (mode === "firebase" && fbDb) {
      await fbDb.ref(`rooms/${rKey}/players`).remove();
      return;
    }
    await idbPut("rooms", { roomCode: rKey, players: {} });
    if (bc) bc.postMessage({ type: "ROOM_UPDATED", roomCode: rKey });
    await notifyPreviewListeners(rKey);
  }

  /**
   * Liderlik sıralaması + Dinamik "Işık Hızı Teknisyeni" (İlk 3 en hızlı bitiren) rozeti hesaplama
   */
  function decoratePlayers(players) {
    const list = (players || []).map(p => Object.assign({}, p, {
      badges: Array.isArray(p.badges) ? p.badges.slice() : []
    }));

    // 12 makineyi bitirenler içinde en hızlı ilk 3 öğrenci -> "Işık Hızı Teknisyeni"
    const fastestFinishers = list
      .filter(p => p.status === "finished" && p.elapsedMs > 0)
      .sort((a, b) => a.elapsedMs - b.elapsedMs)
      .slice(0, 3)
      .map(p => p.id);

    list.forEach(p => {
      if (fastestFinishers.includes(p.id) && !p.badges.includes("isik_hizi")) {
        p.badges.push("isik_hizi");
      }
    });

    // Liderlik sıralaması: Puan (yüksek) > Doğru sayısı > Süre (hızlı) > İlerleme
    list.sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((b.correctCount || 0) !== (a.correctCount || 0)) return (b.correctCount || 0) - (a.correctCount || 0);
      const aFinished = a.status === "finished" ? 1 : 0;
      const bFinished = b.status === "finished" ? 1 : 0;
      if (bFinished !== aFinished) return bFinished - aFinished;
      const aTime = a.elapsedMs || Number.MAX_SAFE_INTEGER;
      const bTime = b.elapsedMs || Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

    list.forEach((p, idx) => {
      p.rank = idx + 1;
    });

    return list;
  }

  return {
    init,
    getMode: () => mode,
    getDatabaseURL: () => activeDatabaseURL,
    setCustomDatabaseURL,
    sanitizeRoomKey,
    savePlayer,
    updatePlayer,
    findPlayerByName,
    subscribeRoom,
    subscribeAllRooms,
    resetRoom,
    decoratePlayers
  };
})();
