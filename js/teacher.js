/**
 * FONKSİYON FABRİKASI — Öğretmen Kontrol Paneli (PIN: 1234) & Akıllı Tahta Projeksiyon Modu
 */
window.FF = window.FF || {};

window.FF.TeacherPanel = (function () {
  let unlocked = false;
  let activeFilter = "ALL";
  let unsub = null;
  let latestPlayers = [];
  let projectionMode = false;

  function formatDuration(ms) {
    if (!ms || ms <= 0) return "--";
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return min > 0 ? `${min}dk ${String(sec).padStart(2, "0")}sn` : `${sec}sn`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openPinModal() {
    if (unlocked) {
      openDashboard();
      return;
    }
    const modal = document.getElementById("teacher-pin-modal");
    const input = document.getElementById("teacher-pin-input");
    const err = document.getElementById("teacher-pin-error");
    if (!modal) return;
    if (input) input.value = "";
    if (err) err.textContent = "";
    modal.classList.add("open");
    setTimeout(() => input && input.focus(), 80);
  }

  function closePinModal() {
    const modal = document.getElementById("teacher-pin-modal");
    if (modal) modal.classList.remove("open");
  }

  function verifyPin() {
    const input = document.getElementById("teacher-pin-input");
    const err = document.getElementById("teacher-pin-error");
    const val = (input ? input.value : "").trim();
    if (val === window.FF.APP_CONFIG.teacherPin) {
      unlocked = true;
      closePinModal();
      window.FF.Sound.playClick();
      openDashboard();
    } else {
      if (err) err.textContent = "Hatalı PIN! Lütfen tekrar deneyin.";
      window.FF.Sound.playWrong();
    }
  }

  function openDashboard() {
    const view = document.getElementById("view-teacher");
    if (!view) return;
    document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
    view.classList.add("active");
    syncCloudSettingsUI();
    subscribeData();
  }

  function closeDashboard() {
    if (unsub) {
      unsub();
      unsub = null;
    }
    if (projectionMode) {
      toggleProjectionMode(false);
    }
    window.FF.App.returnToLobby();
  }

  function subscribeData() {
    if (unsub) {
      unsub();
      unsub = null;
    }
    if (activeFilter === "ALL") {
      unsub = window.FF.CloudDB.subscribeAllRooms((players) => {
        latestPlayers = players;
        renderDashboard();
      });
    } else {
      unsub = window.FF.CloudDB.subscribeRoom(activeFilter, (players) => {
        latestPlayers = players;
        renderDashboard();
      });
    }
  }

  function setFilter(roomCode) {
    activeFilter = roomCode || "ALL";
    subscribeData();
    updateShareLink();
  }

  function toggleProjectionMode(forceState) {
    projectionMode = typeof forceState === "boolean" ? forceState : !projectionMode;
    document.body.classList.toggle("projection-mode", projectionMode);
    const btn = document.getElementById("btn-projection-toggle");
    if (btn) {
      btn.innerHTML = projectionMode
        ? "🖥️ Normal Görünüme Dön"
        : "📽️ Akıllı Tahta Projeksiyon Modu";
    }
    if (projectionMode && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!projectionMode && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function syncRoomFilterOptions(players) {
    const sel = document.getElementById("teacher-room-filter");
    if (!sel) return;
    const existing = new Set(Array.from(sel.options).map(o => o.value));
    (players || []).forEach(p => {
      const code = p.roomCode || p.branch;
      if (code && !existing.has(code)) {
        const opt = document.createElement("option");
        opt.value = code;
        opt.textContent = `🔑 ${code}`;
        sel.appendChild(opt);
        existing.add(code);
      }
    });
  }

  function renderDashboard() {
    const players = latestPlayers || [];
    syncRoomFilterOptions(players);
    const total = players.length;
    const finished = players.filter(p => p.status === "finished").length;
    const playing = players.filter(p => p.status === "playing").length;
    const avgScore = total > 0
      ? Math.round(players.reduce((acc, p) => acc + (p.score || 0), 0) / total)
      : 0;
    const totalCapsules = players.reduce((acc, p) => acc + (p.correctCount || 0), 0);

    // İstatistik Kartları
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("t-stat-total", total);
    setText("t-stat-playing", playing);
    setText("t-stat-finished", finished);
    setText("t-stat-avg", avgScore);
    setText("t-stat-capsules", totalCapsules);

    // Canlı Fabrika Üretim Yarışı Bandı (Öğretmen Akıllı Tahta)
    const trackEl = document.getElementById("teacher-live-track");
    if (trackEl) {
      if (players.length === 0) {
        trackEl.innerHTML = `
          <div class="empty-track-msg">
            🏭 Henüz bu şubede/odada yarışan öğrenci yok. Öğrenciler giriş yaptığında robotları burada canlı ilerleyecek!
          </div>
        `;
      } else {
        const maxR = window.FF.APP_CONFIG.roundsPerGame || 20;
        const lanesHtml = players.slice(0, 30).map((p, idx) => {
          const pTotal = p.totalRounds || maxR;
          const pct = Math.min(100, Math.round(((p.round || 0) / pTotal) * 100));
          const statusIcon = p.status === "finished" ? "🏁" : p.status === "overheated" ? "🔥" : "⚙️";
          const laneTop = 10 + (idx % 3) * 30;
          const mood = p.status === "finished" ? "happy" : p.status === "overheated" ? "shocked" : (p.streak >= 3 ? "turbo" : "idle");
          return `
            <div class="teacher-racer-node" style="left: calc(${pct}% - 26px); top: ${laneTop}px; z-index: ${20 + idx};" title="${escapeHtml(p.name)} (${p.branch}) - ${p.score} Puan">
              <div class="teacher-racer-tag">${statusIcon} ${escapeHtml(p.name)} <small>${p.score}</small></div>
              ${window.FF.renderAvatarSVG(p.avatar, { size: 42, mood, className: "teacher-racer-svg" })}
            </div>
          `;
        }).join("");

        const tickCount = 11; // 0, 2, 4, ..., 18, 20
        trackEl.innerHTML = `
          <div class="teacher-track-stations">
            ${Array.from({ length: tickCount }, (_, i) => {
              const st = i * 2;
              return `
                <div class="station-tick" style="left: ${(st / maxR) * 100}%">
                  <span>${st === maxR ? "🏁" : st}</span>
                </div>
              `;
            }).join("")}
          </div>
          <div class="teacher-racers-layer">${lanesHtml}</div>
        `;
      }
    }

    // Canlı Podyum (İlk 3)
    const podiumEl = document.getElementById("teacher-podium");
    if (podiumEl) {
      const top3 = players.slice(0, 3);
      if (top3.length === 0) {
        podiumEl.innerHTML = `<div class="muted-note">İlk 3 öğrenci yarışa başladığında podyum burada canlanacak.</div>`;
      } else {
        const order = [top3[1], top3[0], top3[2]]; // 2. - 1. - 3. dizilimi
        const medals = ["🥈 2.", "🥇 1.", "🥉 3."];
        const heights = ["pod-second", "pod-first", "pod-third"];
        podiumEl.innerHTML = order.map((p, idx) => {
          if (!p) return `<div class="podium-slot empty"></div>`;
          return `
            <div class="podium-slot ${heights[idx]}">
              <div class="podium-avatar">${window.FF.renderAvatarSVG(p.avatar, { size: idx === 1 ? 76 : 60, mood: "happy" })}</div>
              <div class="podium-name">${escapeHtml(p.name)}</div>
              <div class="podium-branch">${escapeHtml(p.branch || p.roomCode)}</div>
              <div class="podium-pedestal">
                <div class="podium-medal">${medals[idx]}</div>
                <div class="podium-score">${p.score || 0} P</div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    // Detaylı Tablo
    const tbody = document.getElementById("teacher-leaderboard-body");
    if (tbody) {
      if (players.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="empty-row">Henüz kayıtlı öğrenci yok.</td></tr>`;
      } else {
        tbody.innerHTML = players.map((p) => {
          const badgesHtml = (p.badges || []).map(bid => {
            const def = window.FF.BADGE_DEFS[bid];
            if (!def) return "";
            return `<span class="badge-chip" title="${escapeHtml(def.name)}: ${escapeHtml(def.desc)}">${def.icon} ${escapeHtml(def.name)}</span>`;
          }).join("") || `<span class="muted-dash">—</span>`;

          const pTotal = p.totalRounds || window.FF.APP_CONFIG.roundsPerGame || 20;
          const statusBadge = p.status === "finished"
            ? `<span class="status-pill st-done">✅ Tamamladı</span>`
            : p.status === "overheated"
              ? `<span class="status-pill st-heat">🔥 Aşırı Isındı</span>`
              : `<span class="status-pill st-run">⚙️ Yarışıyor (${p.round || 0}/${pTotal})</span>`;

          return `
            <tr>
              <td class="rank-cell">#${p.rank}</td>
              <td>${window.FF.renderAvatarSVG(p.avatar, { size: 36, mood: p.status === "finished" ? "happy" : "idle" })}</td>
              <td class="name-cell">${escapeHtml(p.name)}</td>
              <td><span class="branch-pill">${escapeHtml(p.branch || p.roomCode)}</span></td>
              <td class="score-cell">${p.score || 0}</td>
              <td>${formatDuration(p.elapsedMs)}</td>
              <td>${statusBadge}</td>
              <td class="badges-cell">${badgesHtml}</td>
            </tr>
          `;
        }).join("");
      }
    }
  }

  function syncCloudSettingsUI() {
    const mode = window.FF.CloudDB.getMode();
    const url = window.FF.CloudDB.getDatabaseURL();
    const statusEl = document.getElementById("teacher-cloud-status");
    const urlInput = document.getElementById("teacher-firebase-url");
    if (urlInput && !urlInput.value && url) {
      urlInput.value = url;
    }
    if (statusEl) {
      if (mode === "firebase") {
        statusEl.className = "cloud-badge cloud-live";
        statusEl.textContent = "🟢 Firebase Bulut Veritabanı Aktif (Tüm cihazlar anlık senkronize!)";
      } else {
        statusEl.className = "cloud-badge cloud-preview";
        statusEl.textContent = "🟡 Önizleme Modu (Sınıfça farklı cihazlardan yarışmak için aşağıya Firebase URL girin)";
      }
    }
    updateShareLink();
  }

  function updateShareLink() {
    const out = document.getElementById("teacher-share-link");
    if (!out) return;
    const base = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    const dbUrl = window.FF.CloudDB.getDatabaseURL();
    if (dbUrl) params.set("db", dbUrl);
    if (activeFilter && activeFilter !== "ALL") params.set("room", activeFilter);
    const qs = params.toString();
    out.value = qs ? `${base}?${qs}` : base;
  }

  async function saveFirebaseUrl() {
    const input = document.getElementById("teacher-firebase-url");
    const msg = document.getElementById("teacher-cloud-msg");
    if (!input) return;
    const res = await window.FF.CloudDB.setCustomDatabaseURL(input.value);
    syncCloudSettingsUI();
    window.FF.App.updateGlobalCloudPill();
    window.FF.App.refreshSchoolLeaderboard();
    subscribeData();
    if (msg) {
      msg.textContent = res.mode === "firebase"
        ? "✅ Firebase bağlantısı kuruldu! Paylaşım linkini öğrencilere gönderebilirsiniz."
        : "ℹ️ Önizleme moduna geçildi.";
      setTimeout(() => { msg.textContent = ""; }, 4000);
    }
  }

  async function handleResetClick() {
    const label = activeFilter === "ALL" ? "TÜM ŞUBE ve ODALARDAKİ" : `"${activeFilter}" odasındaki`;
    const confirmed = window.confirm(
      `DİKKAT: ${label} tüm öğrenci skorları, rozetleri ve liderlik listesi kalıcı olarak sıfırlanacak.\n\nDevam etmek istiyor musunuz?`
    );
    if (!confirmed) return;
    await window.FF.CloudDB.resetRoom(activeFilter);
    window.FF.Sound.playClick();
  }

  async function seedDemoStudents() {
    const targetRoom = activeFilter === "ALL" ? "9-A" : activeFilter;
    const demoData = [
      {
        id: "demo_1",
        name: "Zeynep",
        normalizedName: "zeynep",
        branch: targetRoom,
        avatar: { color: "violet", helmet: "crown", glasses: "star" },
        score: 3640,
        round: 20,
        totalRounds: 20,
        correctCount: 20,
        wrongCount: 0,
        batteries: 3,
        streak: 20,
        status: "finished",
        elapsedMs: 84200,
        badges: ["bas_muhendis", "kelime_ustasi"]
      },
      {
        id: "demo_2",
        name: "Kerem",
        normalizedName: "kerem",
        branch: targetRoom,
        avatar: { color: "cyan", helmet: "hardhat", glasses: "goggles" },
        score: 2980,
        round: 20,
        totalRounds: 20,
        correctCount: 19,
        wrongCount: 1,
        batteries: 2,
        streak: 8,
        status: "finished",
        elapsedMs: 93500,
        badges: ["kelime_ustasi"]
      },
      {
        id: "demo_3",
        name: "Elif",
        normalizedName: "elif",
        branch: targetRoom,
        avatar: { color: "coral", helmet: "headphones", glasses: "happy" },
        score: 2420,
        round: 20,
        totalRounds: 20,
        correctCount: 18,
        wrongCount: 2,
        batteries: 1,
        streak: 5,
        status: "finished",
        elapsedMs: 105800,
        badges: ["azimli_cirak"]
      },
      {
        id: "demo_4",
        name: "Mert",
        normalizedName: "mert",
        branch: targetRoom,
        avatar: { color: "amber", helmet: "antenna", glasses: "laser" },
        score: 1480,
        round: 12,
        totalRounds: 20,
        correctCount: 11,
        wrongCount: 1,
        batteries: 2,
        streak: 4,
        status: "playing",
        elapsedMs: 62000,
        badges: []
      }
    ];
    for (const d of demoData) {
      await window.FF.CloudDB.savePlayer(targetRoom, d);
    }
    window.FF.Sound.playCorrect(3);
  }

  function bindEvents() {
    const btnConfirmPin = document.getElementById("btn-teacher-pin-submit");
    const btnCancelPin = document.getElementById("btn-teacher-pin-cancel");
    const pinInput = document.getElementById("teacher-pin-input");
    const btnBack = document.getElementById("btn-teacher-back");
    const btnProj = document.getElementById("btn-projection-toggle");
    const btnReset = document.getElementById("btn-teacher-reset");
    const btnDemo = document.getElementById("btn-teacher-demo");
    const btnSaveDb = document.getElementById("btn-save-firebase-url");
    const btnCopyShare = document.getElementById("btn-copy-share-link");
    const filterSel = document.getElementById("teacher-room-filter");

    if (btnConfirmPin) btnConfirmPin.addEventListener("click", verifyPin);
    if (btnCancelPin) btnCancelPin.addEventListener("click", closePinModal);
    if (pinInput) {
      pinInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") verifyPin();
        if (e.key === "Escape") closePinModal();
      });
    }
    if (btnBack) btnBack.addEventListener("click", closeDashboard);
    if (btnProj) btnProj.addEventListener("click", () => toggleProjectionMode());
    if (btnReset) btnReset.addEventListener("click", handleResetClick);
    if (btnDemo) btnDemo.addEventListener("click", seedDemoStudents);
    if (btnSaveDb) btnSaveDb.addEventListener("click", saveFirebaseUrl);
    if (filterSel) {
      filterSel.addEventListener("change", (e) => setFilter(e.target.value));
    }
    if (btnCopyShare) {
      btnCopyShare.addEventListener("click", () => {
        const out = document.getElementById("teacher-share-link");
        if (!out) return;
        navigator.clipboard?.writeText(out.value).catch(() => {
          out.select();
          document.execCommand("copy");
        });
        btnCopyShare.textContent = "✅ Kopyalandı!";
        setTimeout(() => { btnCopyShare.textContent = "📋 Linki Kopyala"; }, 2000);
      });
    }
  }

  return {
    bindEvents,
    openPinModal,
    openDashboard,
    closeDashboard,
    formatDuration
  };
})();
