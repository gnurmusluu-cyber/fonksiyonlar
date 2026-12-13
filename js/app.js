/**
 * FONKSİYON FABRİKASI: Sihirli Makineler Yarışı — Ana Oyun Kontrolcüsü
 */
window.FF = window.FF || {};

window.FF.App = (function () {
  const CFG = window.FF.APP_CONFIG;

  // Oyuncu ve Oyun Durumu
  let avatar = window.FF.getDefaultAvatar();
  let selectedBranch = "9-A";
  let useCustomRoom = false;

  let player = null;
  let roomCode = "9-A";
  let deck = [];
  let currentIndex = 0;
  let score = 0;
  let batteries = CFG.maxBatteries;
  let streak = 0;
  let maxStreak = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let stringTotal = 0;
  let stringCorrect = 0;
  let gameStartedAt = 0;
  let questionStartedAt = 0;
  let speedTimerInterval = null;
  let autoNextTimeout = null;
  let locked = false;

  // Joker Durumları (Oyun başına 1'er kez)
  let xrayUsed = false;
  let shieldUsed = false;
  let shieldArmed = false;

  // Canlı Oda Senkronizasyonu
  let roomUnsub = null;
  let roomPlayers = [];
  let lastKnownRank = null;

  // Ana Sayfa Okul & Şube Liderlik Tablosu (İlk 10)
  let schoolUnsub = null;
  let allSchoolPlayers = [];
  let activeSchoolTab = "ALL";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeName(name) {
    return String(name || "")
      .trim()
      .toLocaleLowerCase("tr-TR")
      .replace(/\s+/g, " ");
  }

  function makePlayerId(room, normName) {
    // Aynı şubede aynı takma adla giren öğrenci aynı kayda bağlansın (kalıcı kayıt)
    let hash = 0;
    const str = `${room}::${normName}`;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return "p_" + Math.abs(hash).toString(36) + "_" + normName.replace(/[^a-z0-9]/g, "").slice(0, 8);
  }

  function switchView(viewId) {
    document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById(viewId);
    if (target) target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateGlobalCloudPill() {
    const pill = document.getElementById("global-cloud-pill");
    if (!pill) return;
    const mode = window.FF.CloudDB.getMode();
    if (mode === "firebase") {
      pill.className = "header-pill cloud-live";
      pill.innerHTML = `<span class="dot"></span> Bulut Senkron Aktif`;
      pill.title = "Firebase Realtime Database bağlı: Tüm cihazlar anlık yarışıyor!";
    } else {
      pill.className = "header-pill cloud-preview";
      pill.innerHTML = `<span class="dot"></span> Önizleme Modu`;
      pill.title = "Çoklu cihaz sınıf yarışı için Öğretmen Paneli (PIN: 1234) üzerinden Firebase bağlayın.";
    }
  }

  // ==================== LOBİ & AVATAR TASARIMCISI ====================
  function renderAvatarStudio() {
    const preview = document.getElementById("lobby-avatar-preview");
    if (preview) {
      preview.innerHTML = window.FF.renderAvatarSVG(avatar, { size: 132, mood: "happy", className: "lobby-robot-svg" });
    }

    const colorGrid = document.getElementById("avatar-color-options");
    if (colorGrid) {
      colorGrid.innerHTML = window.FF.AVATAR_COLORS.map(c => `
        <button type="button" class="swatch-btn ${avatar.color === c.id ? "selected" : ""}"
          data-color="${c.id}" style="--swatch:${c.primary}" title="${c.name}" aria-label="${c.name}">
          <span class="swatch-dot"></span>
        </button>
      `).join("");
      colorGrid.querySelectorAll(".swatch-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          avatar.color = btn.dataset.color;
          window.FF.Sound.playClick();
          renderAvatarStudio();
        });
      });
    }

    const helmetGrid = document.getElementById("avatar-helmet-options");
    if (helmetGrid) {
      helmetGrid.innerHTML = window.FF.AVATAR_HELMETS.map(h => `
        <button type="button" class="part-btn ${avatar.helmet === h.id ? "selected" : ""}" data-helmet="${h.id}">
          <span class="part-ico">${h.icon}</span>
          <span class="part-lbl">${h.name}</span>
        </button>
      `).join("");
      helmetGrid.querySelectorAll(".part-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          avatar.helmet = btn.dataset.helmet;
          window.FF.Sound.playClick();
          renderAvatarStudio();
        });
      });
    }

    const glassesGrid = document.getElementById("avatar-glasses-options");
    if (glassesGrid) {
      glassesGrid.innerHTML = window.FF.AVATAR_GLASSES.map(g => `
        <button type="button" class="part-btn ${avatar.glasses === g.id ? "selected" : ""}" data-glasses="${g.id}">
          <span class="part-ico">${g.icon}</span>
          <span class="part-lbl">${g.name}</span>
        </button>
      `).join("");
      glassesGrid.querySelectorAll(".part-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          avatar.glasses = btn.dataset.glasses;
          window.FF.Sound.playClick();
          renderAvatarStudio();
        });
      });
    }
  }

  function renderBranchSelector() {
    const wrap = document.getElementById("branch-buttons");
    if (!wrap) return;
    wrap.innerHTML = CFG.branches.map(b => `
      <button type="button" class="branch-btn ${!useCustomRoom && selectedBranch === b ? "selected" : ""}" data-branch="${b}">
        ${b}
      </button>
    `).join("") + `
      <button type="button" class="branch-btn branch-custom-toggle ${useCustomRoom ? "selected" : ""}" id="btn-custom-room-toggle">
        🔑 Oda Kodu
      </button>
    `;

    wrap.querySelectorAll("[data-branch]").forEach(btn => {
      btn.addEventListener("click", () => {
        useCustomRoom = false;
        selectedBranch = btn.dataset.branch;
        window.FF.Sound.playClick();
        const customWrap = document.getElementById("custom-room-wrap");
        if (customWrap) customWrap.classList.add("hidden");
        renderBranchSelector();
      });
    });

    const customBtn = document.getElementById("btn-custom-room-toggle");
    if (customBtn) {
      customBtn.addEventListener("click", () => {
        useCustomRoom = true;
        window.FF.Sound.playClick();
        const customWrap = document.getElementById("custom-room-wrap");
        if (customWrap) customWrap.classList.remove("hidden");
        const inp = document.getElementById("input-custom-room");
        if (inp) inp.focus();
        renderBranchSelector();
      });
    }
  }

  function getChosenRoomCode() {
    if (useCustomRoom) {
      const inp = document.getElementById("input-custom-room");
      const raw = (inp ? inp.value : "").trim();
      return window.FF.CloudDB.sanitizeRoomKey(raw || "ODA-1");
    }
    return window.FF.CloudDB.sanitizeRoomKey(selectedBranch);
  }

  // ==================== YARIŞ BAŞLATMA ====================
  async function startGameFromLobby(e) {
    if (e) e.preventDefault();
    const nameInput = document.getElementById("input-nickname");
    const errEl = document.getElementById("lobby-error");
    const rawName = (nameInput ? nameInput.value : "").trim();

    if (rawName.length < 2) {
      if (errEl) errEl.textContent = "Lütfen en az 2 harfli bir Ad veya Takma Ad yaz!";
      nameInput && nameInput.focus();
      window.FF.Sound.playWrong();
      return;
    }
    if (useCustomRoom) {
      const customInp = document.getElementById("input-custom-room");
      if (!customInp || customInp.value.trim().length < 2) {
        if (errEl) errEl.textContent = "Lütfen geçerli bir Oda Kodu gir (ör: LAB-1)!";
        customInp && customInp.focus();
        window.FF.Sound.playWrong();
        return;
      }
    }
    if (errEl) errEl.textContent = "";

    roomCode = getChosenRoomCode();
    const norm = normalizeName(rawName);
    const pid = makePlayerId(roomCode, norm);

    // Oyuncu kaydını hazırla
    player = {
      id: pid,
      name: rawName.slice(0, 18),
      normalizedName: norm,
      branch: roomCode,
      roomCode: roomCode,
      avatar: Object.assign({}, avatar)
    };

    // URL'de oda bilgisini güncel tutmadan önce veritabanına yazıp oyunu başlat
    await beginNewRun();
  }

  async function beginNewRun() {
    clearTimers();
    deck = window.FF.buildGameDeck();
    currentIndex = 0;
    score = 0;
    batteries = CFG.maxBatteries;
    streak = 0;
    maxStreak = 0;
    correctCount = 0;
    wrongCount = 0;
    stringTotal = deck.filter(q => q.category === "metin").length;
    stringCorrect = 0;
    gameStartedAt = Date.now();
    xrayUsed = false;
    shieldUsed = false;
    shieldArmed = false;
    locked = false;
    lastKnownRank = null;

    // Bulut veritabanına canlı başlangıç kaydı yaz
    await window.FF.CloudDB.savePlayer(roomCode, {
      id: player.id,
      name: player.name,
      normalizedName: player.normalizedName,
      branch: player.branch,
      avatar: player.avatar,
      score: 0,
      round: 0,
      totalRounds: deck.length,
      correctCount: 0,
      wrongCount: 0,
      stringTotal,
      stringCorrect: 0,
      batteries: CFG.maxBatteries,
      streak: 0,
      maxStreak: 0,
      status: "playing",
      elapsedMs: 0,
      badges: [],
      startedAt: gameStartedAt
    });

    subscribeToCurrentRoom();

    switchView("view-game");
    const machineMount = document.getElementById("machine-mount");
    window.FF.MachineAnim.mount(machineMount, player.avatar);
    window.FF.MachineAnim.updateBasketCount(0, deck.length);
    window.FF.MachineAnim.setTurbo(0);
    window.FF.MachineAnim.setShield(false);

    updateHud();
    updateJokerButtons();
    renderQuestion();
  }

  function subscribeToCurrentRoom() {
    if (roomUnsub) {
      roomUnsub();
      roomUnsub = null;
    }
    roomUnsub = window.FF.CloudDB.subscribeRoom(roomCode, (players) => {
      roomPlayers = players;
      renderLiveRaceBar();
      // Eğer podyum ekranındaysak liderlik tablosunu canlı güncelle
      const podiumView = document.getElementById("view-podium");
      if (podiumView && podiumView.classList.contains("active")) {
        renderPodiumAndLeaderboard();
      }
    });
  }

  // ==================== CANLI ÜRETİM YARIŞI ÇUBUĞU ====================
  function renderLiveRaceBar() {
    const track = document.getElementById("live-race-track");
    const rankPill = document.getElementById("hud-live-rank");
    const roomPill = document.getElementById("hud-room-badge");
    if (roomPill) roomPill.textContent = `Şube: ${roomCode}`;

    if (!track) return;
    const me = player ? roomPlayers.find(p => p.id === player.id) : null;

    if (rankPill && me) {
      rankPill.textContent = `#${me.rank} / ${roomPlayers.length}`;
      // Birini geçtiğinde bildirim göster!
      if (lastKnownRank !== null && me.rank < lastKnownRank) {
        const overtaken = roomPlayers.find(p => p.rank === me.rank + 1 && p.id !== me.id);
        showRaceToast(overtaken ? `🚀 ${overtaken.name} adlı rakibini geçtin! (#${me.rank})` : `🚀 Sıralamada #${me.rank} oldun!`);
      }
      lastKnownRank = me.rank;
    }

    const totalR = CFG.roundsPerGame || 20;
    const racersHtml = roomPlayers.slice(0, 28).map((p, idx) => {
      const isMe = player && p.id === player.id;
      const pTotal = p.totalRounds || totalR;
      const pct = Math.min(100, Math.round(((p.round || 0) / pTotal) * 100));
      const mood = p.status === "finished" ? "happy" : p.status === "overheated" ? "shocked" : (p.streak >= 3 ? "turbo" : "idle");
      const laneOffset = isMe ? 2 : (idx % 2 === 0 ? 0 : 12);
      return `
        <div class="race-avatar-node ${isMe ? "is-me" : ""}"
             style="left: calc(${pct}% - ${isMe ? 19 : 14}px); top: ${laneOffset}px; z-index: ${isMe ? 60 : 10 + idx};"
             title="${escapeHtml(p.name)} — ${p.score || 0} Puan (${p.round || 0}/${pTotal})">
          ${isMe ? `<span class="me-pointer">SEN</span>` : `<span class="other-label">${escapeHtml(p.name.slice(0, 8))}</span>`}
          ${window.FF.renderAvatarSVG(p.avatar, { size: isMe ? 36 : 26, mood, className: "race-mini-svg" })}
        </div>
      `;
    }).join("");

    track.innerHTML = `
      <div class="race-track-rail">
        <div class="race-track-fill" style="width: ${me ? Math.min(100, Math.round(((me.round || 0) / (me.totalRounds || totalR)) * 100)) : 0}%"></div>
        <span class="race-flag-start">🏭</span>
        <span class="race-flag-finish">🏁</span>
      </div>
      <div class="race-racers-layer">${racersHtml}</div>
    `;
  }

  function showRaceToast(msg) {
    const el = document.getElementById("race-overtake-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ==================== SORU & HUD YÖNETİMİ ====================
  function clearTimers() {
    if (speedTimerInterval) {
      clearInterval(speedTimerInterval);
      speedTimerInterval = null;
    }
    if (autoNextTimeout) {
      clearTimeout(autoNextTimeout);
      autoNextTimeout = null;
    }
  }

  function updateHud() {
    const roundEl = document.getElementById("hud-round");
    const scoreEl = document.getElementById("hud-score");
    const comboEl = document.getElementById("hud-combo");
    const batEl = document.getElementById("hud-batteries");

    if (roundEl) roundEl.textContent = `${Math.min(currentIndex + 1, deck.length)} / ${deck.length}`;
    if (scoreEl) scoreEl.textContent = score;

    if (comboEl) {
      const mult = getMultiplier(streak);
      if (mult === 3) {
        comboEl.className = "combo-pill combo-x3";
        comboEl.textContent = `⚡ x3 KOMBO (${streak})`;
      } else if (mult === 2) {
        comboEl.className = "combo-pill combo-x2";
        comboEl.textContent = `🔥 x2 KOMBO (${streak})`;
      } else {
        comboEl.className = "combo-pill combo-x1";
        comboEl.textContent = `x1 (${streak} seri)`;
      }
    }

    if (batEl) {
      batEl.innerHTML = Array.from({ length: CFG.maxBatteries }, (_, i) => {
        const active = i < batteries;
        return `<span class="battery-icon ${active ? "full" : "empty"}" title="Enerji Pili">🔋</span>`;
      }).join("");
    }
  }

  function getMultiplier(st) {
    if (st >= 5) return 3;
    if (st >= 3) return 2;
    return 1;
  }

  function updateJokerButtons() {
    const btnXray = document.getElementById("btn-joker-xray");
    const btnShield = document.getElementById("btn-joker-shield");
    if (btnXray) {
      btnXray.disabled = xrayUsed || locked;
      btnXray.classList.toggle("used", xrayUsed);
    }
    if (btnShield) {
      btnShield.disabled = shieldUsed || locked;
      btnShield.classList.toggle("used", shieldUsed && !shieldArmed);
      btnShield.classList.toggle("armed", shieldArmed);
    }
  }

  function startSpeedMeter() {
    if (speedTimerInterval) clearInterval(speedTimerInterval);
    questionStartedAt = Date.now();
    const fill = document.getElementById("speed-bonus-fill");
    const label = document.getElementById("speed-bonus-label");

    const tick = () => {
      const elapsedSec = (Date.now() - questionStartedAt) / 1000;
      const ratio = Math.max(0, 1 - elapsedSec / CFG.speedBonusWindowSec);
      const bonusNow = Math.round(ratio * CFG.maxSpeedBonus);
      if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
      if (label) label.textContent = `+${bonusNow} Hız`;
    };
    tick();
    speedTimerInterval = setInterval(tick, 120);
  }

  function getCurrentSpeedBonus() {
    const elapsedSec = (Date.now() - questionStartedAt) / 1000;
    const ratio = Math.max(0, 1 - elapsedSec / CFG.speedBonusWindowSec);
    return Math.round(ratio * CFG.maxSpeedBonus);
  }

  function renderQuestion() {
    clearTimers();
    locked = false;

    const q = deck[currentIndex];
    if (!q) {
      finishGame("finished");
      return;
    }

    // Kategori etiketi ve soru metni
    const cat = window.FF.CATEGORIES[q.category] || { label: "Fonksiyon", color: "#0ea5e9" };
    const catPill = document.getElementById("question-category-pill");
    if (catPill) {
      catPill.textContent = cat.label;
      catPill.style.backgroundColor = cat.color;
    }
    const qTextEl = document.getElementById("question-prompt-text");
    if (qTextEl) qTextEl.textContent = q.questionText;

    // Feedback alanını gizle
    const fbBox = document.getElementById("feedback-banner");
    if (fbBox) fbBox.className = "feedback-banner hidden";

    // Makineye soruyu yükle & Girdi animasyonunu başlat
    window.FF.MachineAnim.loadQuestion(q);
    window.FF.MachineAnim.setTurbo(streak);
    window.FF.MachineAnim.setShield(shieldArmed);

    // 4 Üretim Kutusu (A, B, C, D)
    const letters = ["A", "B", "C", "D"];
    const grid = document.getElementById("options-grid");
    if (grid) {
      grid.classList.remove("xray-scanning");
      grid.innerHTML = q.shuffledOptions.map((opt, idx) => `
        <button type="button" class="option-box" data-opt-index="${idx}">
          <span class="opt-letter">${letters[idx]}</span>
          <span class="opt-value">${escapeHtml(opt)}</span>
          <span class="opt-status-icon"></span>
        </button>
      `).join("");

      grid.querySelectorAll(".option-box").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.optIndex);
          handleOptionSelect(idx, btn);
        });
      });
    }

    updateHud();
    updateJokerButtons();
    startSpeedMeter();
  }

  // ==================== JOKERLER ====================
  function useXrayJoker() {
    if (xrayUsed || locked) return;
    const q = deck[currentIndex];
    if (!q) return;

    xrayUsed = true;
    window.FF.Sound.playXray();

    const grid = document.getElementById("options-grid");
    if (grid) {
      grid.classList.add("xray-scanning");
      const buttons = Array.from(grid.querySelectorAll(".option-box"));
      const wrongButtons = buttons.filter(btn => {
        const val = q.shuffledOptions[Number(btn.dataset.optIndex)];
        return val !== q.correctAnswer;
      });
      const toEliminate = window.FF.shuffleArray(wrongButtons).slice(0, 2);
      setTimeout(() => {
        toEliminate.forEach(btn => {
          btn.disabled = true;
          btn.classList.add("xray-eliminated");
        });
      }, 280);
    }
    updateJokerButtons();
  }

  function useShieldJoker() {
    if (shieldUsed || locked) return;
    shieldUsed = true;
    shieldArmed = true;
    window.FF.Sound.playShieldBlock();
    window.FF.MachineAnim.setShield(true);
    updateJokerButtons();
  }

  // ==================== CEVAP KONTROLÜ ====================
  async function handleOptionSelect(optIndex, clickedBtn) {
    if (locked) return;
    locked = true;
    clearTimers();

    const q = deck[currentIndex];
    const chosen = q.shuffledOptions[optIndex];
    const isCorrect = chosen === q.correctAnswer;

    const allBtns = Array.from(document.querySelectorAll("#options-grid .option-box"));
    allBtns.forEach(b => { b.disabled = true; });
    updateJokerButtons();

    const fbBox = document.getElementById("feedback-banner");
    const fbTitle = document.getElementById("feedback-title");
    const fbText = document.getElementById("feedback-explanation");
    const btnNext = document.getElementById("btn-next-machine");

    if (isCorrect) {
      clickedBtn.classList.add("is-correct");
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;
      correctCount += 1;
      if (q.category === "metin") stringCorrect += 1;

      const speedBonus = getCurrentSpeedBonus();
      const mult = getMultiplier(streak);
      const earned = (CFG.baseScore + speedBonus) * mult;
      score += earned;

      window.FF.MachineAnim.playCorrect(q.capsuleOutput || q.correctAnswer, earned, streak);
      window.FF.MachineAnim.setTurbo(streak);
      window.FF.MachineAnim.updateBasketCount(currentIndex + 1, deck.length);

      if (fbBox) {
        fbBox.className = "feedback-banner fb-good";
        if (fbTitle) fbTitle.textContent = mult > 1
          ? `🔥 HARİKA! +${earned} Puan (x${mult} Kombo + ${speedBonus} Hız)`
          : `✅ DOĞRU ÜRETİM! +${earned} Puan (+${speedBonus} Hız)`;
        if (fbText) fbText.textContent = q.explanation;
        if (btnNext) btnNext.textContent = currentIndex + 1 >= deck.length ? "🏁 Podyuma Geç →" : "Sonraki Makine →";
      }

      // Bulut veritabanını anlık güncelle
      await syncProgressToCloud(currentIndex + 1, "playing");

      // 2.2 saniye sonra otomatik devam (öğrenci isterse hemen butona basabilir)
      autoNextTimeout = setTimeout(() => advanceToNext(), 2200);
    } else {
      clickedBtn.classList.add("is-wrong");

      if (shieldArmed) {
        // SİGORTA KALKANI DEVREYE GİRDİ!
        shieldArmed = false;
        window.FF.MachineAnim.setShield(false);
        window.FF.MachineAnim.playWrong(true);

        // Doğru kutuyu göster ki öğrenci öğrensin
        allBtns.forEach(b => {
          if (q.shuffledOptions[Number(b.dataset.optIndex)] === q.correctAnswer) {
            b.classList.add("is-correct-hint");
          }
        });

        if (fbBox) {
          fbBox.className = "feedback-banner fb-shield";
          if (fbTitle) fbTitle.textContent = "🛡️ SİGORTA KALKANI DEVREDE! Enerji pilin korundu!";
          if (fbText) fbText.textContent = q.explanation;
          if (btnNext) btnNext.textContent = currentIndex + 1 >= deck.length ? "🏁 Podyuma Geç →" : "Sonraki Makine →";
        }
        await syncProgressToCloud(currentIndex + 1, "playing");
      } else {
        // Kısa devre! 1 enerji pili gider
        wrongCount += 1;
        streak = 0;
        batteries = Math.max(0, batteries - 1);
        window.FF.MachineAnim.setTurbo(0);
        window.FF.MachineAnim.playWrong(false);

        allBtns.forEach(b => {
          if (q.shuffledOptions[Number(b.dataset.optIndex)] === q.correctAnswer) {
            b.classList.add("is-correct-hint");
          }
        });

        if (batteries <= 0) {
          if (fbBox) {
            fbBox.className = "feedback-banner fb-bad";
            if (fbTitle) fbTitle.textContent = "🔥 MAKİNE AŞIRI ISINDI! 3 pil tükendi, skorun kaydedildi.";
            if (fbText) fbText.textContent = q.explanation;
            if (btnNext) btnNext.textContent = "🏆 Liderlik Tablosunu Gör →";
          }
          await syncProgressToCloud(currentIndex + 1, "overheated");
        } else {
          if (fbBox) {
            fbBox.className = "feedback-banner fb-bad";
            if (fbTitle) fbTitle.textContent = `⚡ KISA DEVRE! Kalan Enerji Pili: ${batteries}/3`;
            if (fbText) fbText.textContent = q.explanation;
            if (btnNext) btnNext.textContent = currentIndex + 1 >= deck.length ? "🏁 Podyuma Geç →" : "Anladım, Devam Et →";
          }
          await syncProgressToCloud(currentIndex + 1, "playing");
        }
      }
    }

    updateHud();
  }

  async function syncProgressToCloud(completedRound, status) {
    if (!player) return;
    const elapsedMs = Date.now() - gameStartedAt;
    await window.FF.CloudDB.updatePlayer(roomCode, player.id, {
      score,
      round: completedRound,
      correctCount,
      wrongCount,
      stringCorrect,
      batteries,
      streak,
      maxStreak,
      status,
      elapsedMs
    });
  }

  function advanceToNext() {
    clearTimers();
    if (batteries <= 0) {
      finishGame("overheated");
      return;
    }
    currentIndex += 1;
    if (currentIndex >= deck.length) {
      finishGame("finished");
    } else {
      renderQuestion();
    }
  }

  // ==================== OYUN SONU, ROZETLER & CANLI PODYUM ====================
  async function finishGame(finalStatus) {
    clearTimers();
    const elapsedMs = Date.now() - gameStartedAt;
    const earnedBadges = [];

    if (finalStatus === "finished") {
      // Baş Mühendis: hiç hata yapmadan 12 makineyi çalıştıranlar
      if (wrongCount === 0 && correctCount === deck.length) {
        earnedBadges.push("bas_muhendis");
      }
      // Azimli Çırak: son piliyle (1 pil kalmışken) yarışı tamamlayanlar
      if (batteries === 1) {
        earnedBadges.push("azimli_cirak");
      }
    }
    // Kelime Ustası: dizi/metin fonksiyonlarının tamamını hatasız çözenler (en az 3 metin sorusu tamamlanmışsa)
    if (finalStatus === "finished" && stringTotal > 0 && stringCorrect === stringTotal) {
      earnedBadges.push("kelime_ustasi");
    }

    await window.FF.CloudDB.updatePlayer(roomCode, player.id, {
      score,
      round: finalStatus === "finished" ? deck.length : currentIndex + 1,
      correctCount,
      wrongCount,
      stringCorrect,
      batteries,
      streak,
      maxStreak,
      status: finalStatus,
      elapsedMs,
      badges: earnedBadges,
      finishedAt: Date.now()
    });

    const sumCard = document.getElementById("podium-personal-card");
    if (sumCard) sumCard.classList.remove("hidden");

    switchView("view-podium");
    if (finalStatus === "finished") {
      window.FF.Sound.playVictory();
      launchConfetti();
    } else {
      window.FF.Sound.playClick();
    }
    renderPodiumAndLeaderboard(finalStatus, elapsedMs, earnedBadges);
  }

  function renderPodiumAndLeaderboard(overrideStatus, overrideElapsed, overrideBadges) {
    const me = player ? roomPlayers.find(p => p.id === player.id) : null;
    const status = overrideStatus || (me ? me.status : "finished");
    const myScore = me ? me.score : score;
    const myElapsed = overrideElapsed || (me ? me.elapsedMs : 0);
    const myBadges = me ? (me.badges || []) : (overrideBadges || []);
    const myRank = me ? me.rank : 1;

    // Başlık & Özet Kartı
    const titleEl = document.getElementById("podium-hero-title");
    const subEl = document.getElementById("podium-hero-sub");
    const myAvatarEl = document.getElementById("podium-my-avatar");
    const myStatsEl = document.getElementById("podium-my-stats");
    const myBadgesEl = document.getElementById("podium-my-badges");

    if (titleEl) {
      if (!player) {
        titleEl.textContent = `🏆 ${roomCode} Canlı Liderlik Tablosu`;
      } else {
        titleEl.textContent = status === "finished"
          ? `🎉 TEBRİKLER! ${deck.length || CFG.roundsPerGame} MAKİNEYİ TAMAMLADIN!`
          : "🔥 MAKİNE AŞIRI ISINDI! HARİKA MÜCADELE!";
      }
    }
    if (subEl) {
      if (!player) {
        subEl.textContent = "Sınıfın güncel sıralaması ve rozetleri anlık olarak burada görünür.";
      } else {
        subEl.textContent = `${roomCode} Şubesi Canlı Sıralaman: #${myRank} • Skorun kalıcı olarak bulut veritabanına kaydedildi!`;
      }
    }
    if (myAvatarEl && player) {
      myAvatarEl.innerHTML = window.FF.renderAvatarSVG(player.avatar, {
        size: 88,
        mood: status === "finished" ? "happy" : "shocked"
      });
    }
    if (myStatsEl) {
      myStatsEl.innerHTML = `
        <div class="sum-stat"><span>Puan</span><strong>${myScore}</strong></div>
        <div class="sum-stat"><span>Doğru</span><strong>${me ? me.correctCount : correctCount}/${deck.length || CFG.roundsPerGame}</strong></div>
        <div class="sum-stat"><span>Süre</span><strong>${window.FF.TeacherPanel.formatDuration(myElapsed)}</strong></div>
        <div class="sum-stat"><span>Sıra</span><strong>#${myRank}</strong></div>
      `;
    }
    if (myBadgesEl) {
      if (myBadges.length === 0) {
        myBadgesEl.innerHTML = `<span class="badge-empty-note">💡 İpucu: Hatasız bitirerek "Baş Mühendis" veya metin sorularını tam çözerek "Kelime Ustası" rozetini kazanabilirsin!</span>`;
      } else {
        myBadgesEl.innerHTML = myBadges.map(bid => {
          const def = window.FF.BADGE_DEFS[bid];
          if (!def) return "";
          return `
            <div class="earned-badge-card">
              <span class="eb-icon">${def.icon}</span>
              <div>
                <strong>${escapeHtml(def.name)}</strong>
                <small>${escapeHtml(def.desc)}</small>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    // Canlı Podyum (İlk 3)
    const stageEl = document.getElementById("student-podium-stage");
    if (stageEl) {
      const top3 = roomPlayers.slice(0, 3);
      const order = [top3[1], top3[0], top3[2]];
      const medals = ["🥈 2.", "🥇 1.", "🥉 3."];
      const classes = ["pod-second", "pod-first", "pod-third"];
      stageEl.innerHTML = order.map((p, idx) => {
        if (!p) return `<div class="podium-slot empty"></div>`;
        const isMe = player && p.id === player.id;
        return `
          <div class="podium-slot ${classes[idx]} ${isMe ? "is-me" : ""}">
            <div class="podium-avatar">${window.FF.renderAvatarSVG(p.avatar, { size: idx === 1 ? 76 : 60, mood: "happy" })}</div>
            <div class="podium-name">${escapeHtml(p.name)} ${isMe ? "(Sen)" : ""}</div>
            <div class="podium-branch">${escapeHtml(p.branch || roomCode)}</div>
            <div class="podium-pedestal">
              <div class="podium-medal">${medals[idx]}</div>
              <div class="podium-score">${p.score || 0} P</div>
            </div>
          </div>
        `;
      }).join("");
    }

    // Detaylı Sınıf Liderlik Tablosu
    const tbody = document.getElementById("student-leaderboard-body");
    if (tbody) {
      if (roomPlayers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-row">Yarışçılar yükleniyor...</td></tr>`;
      } else {
        tbody.innerHTML = roomPlayers.map(p => {
          const isMe = player && p.id === player.id;
          const badgesHtml = (p.badges || []).map(bid => {
            const def = window.FF.BADGE_DEFS[bid];
            return def ? `<span class="badge-chip" title="${escapeHtml(def.desc)}">${def.icon} ${escapeHtml(def.name)}</span>` : "";
          }).join("") || `<span class="muted-dash">—</span>`;

          return `
            <tr class="${isMe ? "row-me" : ""}">
              <td class="rank-cell">#${p.rank}</td>
              <td>${window.FF.renderAvatarSVG(p.avatar, { size: 36, mood: p.status === "finished" ? "happy" : "idle" })}</td>
              <td class="name-cell">${escapeHtml(p.name)} ${isMe ? `<span class="me-tag">SEN</span>` : ""}</td>
              <td><span class="branch-pill">${escapeHtml(p.branch || roomCode)}</span></td>
              <td class="score-cell">${p.score || 0}</td>
              <td>${window.FF.TeacherPanel.formatDuration(p.elapsedMs)}</td>
              <td class="badges-cell">${badgesHtml}</td>
            </tr>
          `;
        }).join("");
      }
    }
  }

  function launchConfetti() {
    const holder = document.getElementById("confetti-layer");
    if (!holder) return;
    holder.innerHTML = "";
    const colors = ["#fbbf24", "#34d399", "#38bdf8", "#f43f5e", "#a78bfa", "#fb923c"];
    for (let i = 0; i < 55; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.9).toFixed(2) + "s";
      piece.style.animationDuration = (2.2 + Math.random() * 1.6).toFixed(2) + "s";
      holder.appendChild(piece);
    }
    setTimeout(() => { holder.innerHTML = ""; }, 4500);
  }

  function openLeaderboardPreviewFromLobby() {
    roomCode = getChosenRoomCode();
    player = null;
    subscribeToCurrentRoom();
    switchView("view-podium");
    const sumCard = document.getElementById("podium-personal-card");
    if (sumCard) sumCard.classList.add("hidden");
    renderPodiumAndLeaderboard();
  }

  function returnToLobby() {
    clearTimers();
    const sumCard = document.getElementById("podium-personal-card");
    if (sumCard) sumCard.classList.remove("hidden");
    switchView("view-lobby");
    renderSchoolLeaderboard();
  }

  // ==================== ANA SAYFA OKUL & ŞUBE İLK 10 LİDERLİK TABLOSU ====================
  function subscribeSchoolLeaderboard() {
    if (schoolUnsub) {
      schoolUnsub();
      schoolUnsub = null;
    }
    schoolUnsub = window.FF.CloudDB.subscribeAllRooms((players) => {
      allSchoolPlayers = players || [];
      renderSchoolLeaderboard();
    });
  }

  function renderSchoolLeaderboard() {
    const tabsEl = document.getElementById("school-lb-tabs");
    const tbody = document.getElementById("school-lb-body");
    const subEl = document.getElementById("school-lb-subtitle");
    if (!tabsEl || !tbody) return;

    // Şube ve özel odalardaki öğrenci sayılarını hesapla
    const counts = {};
    allSchoolPlayers.forEach(p => {
      const code = p.roomCode || p.branch || "9-A";
      counts[code] = (counts[code] || 0) + 1;
    });

    const extraRooms = Object.keys(counts)
      .filter(code => !CFG.branches.includes(code))
      .sort();

    const tabs = [
      { id: "ALL", label: "🏫 Okul Geneli", count: allSchoolPlayers.length, isAll: true },
      ...CFG.branches.map(b => ({ id: b, label: b, count: counts[b] || 0 })),
      ...extraRooms.map(r => ({ id: r, label: `🔑 ${r}`, count: counts[r] || 0 }))
    ];

    // Aktif sekme artık listede yoksa Okul Geneli'ne dön
    if (!tabs.some(t => t.id === activeSchoolTab)) {
      activeSchoolTab = "ALL";
    }

    tabsEl.innerHTML = tabs.map(t => `
      <button
        type="button"
        role="tab"
        aria-selected="${activeSchoolTab === t.id ? "true" : "false"}"
        class="school-tab-btn ${t.isAll ? "tab-all" : ""} ${activeSchoolTab === t.id ? "active" : ""}"
        data-school-tab="${escapeHtml(t.id)}"
      >
        <span>${escapeHtml(t.label)}</span>
        <span class="tab-count-badge">${t.count}</span>
      </button>
    `).join("");

    tabsEl.querySelectorAll(".school-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeSchoolTab = btn.dataset.schoolTab;
        window.FF.Sound.playClick();
        renderSchoolLeaderboard();
      });
    });

    // Seçili sekmeye göre filtrele ve İlk 10'u sırala
    const filtered = activeSchoolTab === "ALL"
      ? allSchoolPlayers
      : allSchoolPlayers.filter(p => (p.roomCode || p.branch) === activeSchoolTab);

    const rankedTop10 = window.FF.CloudDB.decoratePlayers(filtered).slice(0, 10);

    if (subEl) {
      subEl.textContent = activeSchoolTab === "ALL"
        ? "Tüm sınıflardan en yüksek puanlı ilk 10 öğrenci canlı olarak listelenir."
        : `${activeSchoolTab} sınıfının en yüksek puanlı ilk 10 öğrencisi listeleniyor.`;
    }

    if (rankedTop10.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-row">
            ${activeSchoolTab === "ALL"
              ? "🚀 Henüz yarışan öğrenci yok. Yukarıdan adını yazıp ilk sırayı sen kap!"
              : `🚀 ${escapeHtml(activeSchoolTab)} sınıfında henüz kayıtlı öğrenci yok. İlk sırayı sen kap!`}
          </td>
        </tr>
      `;
      return;
    }

    const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
    tbody.innerHTML = rankedTop10.map(p => {
      const rankClass = p.rank <= 3 ? `top-rank-${p.rank}` : "";
      const rankLabel = medals[p.rank]
        ? `<span class="medal-rank">${medals[p.rank]} ${p.rank}</span>`
        : `#${p.rank}`;

      const pTotal = p.totalRounds || CFG.roundsPerGame || 20;
      const statusBadge = p.status === "finished"
        ? `<span class="status-pill st-done">✅ ${pTotal}/${pTotal}</span>`
        : p.status === "overheated"
          ? `<span class="status-pill st-heat">🔥 ${p.round || 0}/${pTotal}</span>`
          : `<span class="status-pill st-run">⚙️ ${p.round || 0}/${pTotal}</span>`;

      const badgesHtml = (p.badges || []).map(bid => {
        const def = window.FF.BADGE_DEFS[bid];
        return def ? `<span class="badge-chip" title="${escapeHtml(def.name)}: ${escapeHtml(def.desc)}">${def.icon} ${escapeHtml(def.name)}</span>` : "";
      }).join("") || `<span class="muted-dash">—</span>`;

      return `
        <tr class="${rankClass}">
          <td class="rank-cell">${rankLabel}</td>
          <td>${window.FF.renderAvatarSVG(p.avatar, { size: 36, mood: p.status === "finished" ? "happy" : "idle" })}</td>
          <td class="name-cell">${escapeHtml(p.name)}</td>
          <td><span class="branch-pill">${escapeHtml(p.branch || p.roomCode)}</span></td>
          <td class="score-cell">${p.score || 0}</td>
          <td>${window.FF.TeacherPanel.formatDuration(p.elapsedMs)}</td>
          <td>${statusBadge}</td>
          <td class="badges-cell">${badgesHtml}</td>
        </tr>
      `;
    }).join("");
  }

  // ==================== BAŞLATMA ====================
  async function init() {
    await window.FF.CloudDB.init();
    updateGlobalCloudPill();
    subscribeSchoolLeaderboard();

    // URL'de ?room=9-B geldiyse otomatik seç
    const params = new URLSearchParams(window.location.search);
    const paramRoom = params.get("room");
    if (paramRoom) {
      const clean = window.FF.CloudDB.sanitizeRoomKey(paramRoom);
      if (CFG.branches.includes(clean)) {
        selectedBranch = clean;
        useCustomRoom = false;
      } else {
        useCustomRoom = true;
        const customInp = document.getElementById("input-custom-room");
        const customWrap = document.getElementById("custom-room-wrap");
        if (customInp) customInp.value = clean;
        if (customWrap) customWrap.classList.remove("hidden");
      }
    }

    renderAvatarStudio();
    renderBranchSelector();
    window.FF.TeacherPanel.bindEvents();

    // Olay dinleyicileri
    const lobbyForm = document.getElementById("lobby-form");
    if (lobbyForm) lobbyForm.addEventListener("submit", startGameFromLobby);

    const btnRandomAvatar = document.getElementById("btn-random-avatar");
    if (btnRandomAvatar) {
      btnRandomAvatar.addEventListener("click", () => {
        avatar = window.FF.getDefaultAvatar();
        window.FF.Sound.playClick();
        renderAvatarStudio();
      });
    }

    const btnLobbyLeaderboard = document.getElementById("btn-lobby-leaderboard");
    if (btnLobbyLeaderboard) {
      btnLobbyLeaderboard.addEventListener("click", () => {
        window.FF.Sound.playClick();
        openLeaderboardPreviewFromLobby();
      });
    }

    const btnXray = document.getElementById("btn-joker-xray");
    if (btnXray) btnXray.addEventListener("click", useXrayJoker);

    const btnShield = document.getElementById("btn-joker-shield");
    if (btnShield) btnShield.addEventListener("click", useShieldJoker);

    const btnNext = document.getElementById("btn-next-machine");
    if (btnNext) btnNext.addEventListener("click", advanceToNext);

    const btnPlayAgain = document.getElementById("btn-play-again");
    if (btnPlayAgain) {
      btnPlayAgain.addEventListener("click", () => {
        window.FF.Sound.playClick();
        const sumCard = document.getElementById("podium-personal-card");
        if (sumCard) sumCard.classList.remove("hidden");
        if (player) {
          beginNewRun();
        } else {
          returnToLobby();
        }
      });
    }

    const btnBackLobby = document.getElementById("btn-podium-lobby");
    if (btnBackLobby) {
      btnBackLobby.addEventListener("click", () => {
        window.FF.Sound.playClick();
        returnToLobby();
      });
    }

    const btnTeacher = document.getElementById("btn-open-teacher");
    if (btnTeacher) {
      btnTeacher.addEventListener("click", () => {
        window.FF.Sound.playClick();
        window.FF.TeacherPanel.openPinModal();
      });
    }

    const btnMute = document.getElementById("btn-toggle-sound");
    if (btnMute) {
      btnMute.addEventListener("click", () => {
        const isMuted = window.FF.Sound.toggleMute();
        btnMute.textContent = isMuted ? "🔇 Ses Kapalı" : "🔊 Ses Açık";
        btnMute.classList.toggle("muted", isMuted);
        if (!isMuted) window.FF.Sound.playClick();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    returnToLobby,
    updateGlobalCloudPill,
    refreshSchoolLeaderboard: subscribeSchoolLeaderboard
  };
})();
