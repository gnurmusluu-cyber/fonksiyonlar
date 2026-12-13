/**
 * FONKSİYON FABRİKASI — İnteraktif SVG Fonksiyon Makinesi & Animasyon Motoru
 * Girdi Bandı -> Huni -> Şeffaf Cam Dişli Haznesi -> Çıktı Borusu -> Öğrenci Sepeti
 */
window.FF = window.FF || {};

window.FF.MachineAnim = (function () {
  let rootEl = null;
  let currentAvatar = null;
  let basketCount = 0;

  function buildGearPath(cx, cy, outerR, innerR, teeth) {
    let d = "";
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.35;
      const a3 = a0 + step * 0.65;
      const a4 = a0 + step * 0.78;
      const pts = [
        [cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR],
        [cx + Math.cos(a1) * innerR, cy + Math.sin(a1) * innerR],
        [cx + Math.cos(a2) * outerR, cy + Math.sin(a2) * outerR],
        [cx + Math.cos(a3) * outerR, cy + Math.sin(a3) * outerR],
        [cx + Math.cos(a4) * innerR, cy + Math.sin(a4) * innerR]
      ];
      pts.forEach((p, idx) => {
        d += (i === 0 && idx === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1) + " ";
      });
    }
    return d + "Z";
  }

  function mount(containerEl, avatar) {
    rootEl = containerEl;
    currentAvatar = avatar || window.FF.getDefaultAvatar();
    basketCount = 0;

    const gearBig = buildGearPath(0, 0, 38, 29, 10);
    const gearMed = buildGearPath(0, 0, 28, 21, 8);
    const gearSmall = buildGearPath(0, 0, 21, 15, 7);

    rootEl.innerHTML = `
      <div class="machine-stage" id="machine-stage">
        <!-- Turbo Ateşi Arka Plan Aurası -->
        <div class="turbo-banner" id="machine-turbo-banner">
          <span class="turbo-flame-icon">🔥</span>
          <span id="turbo-banner-text">TURBO ÜRETİM MODU! x2 PUAN</span>
        </div>

        <!-- Sigorta Kalkanı Göstergesi -->
        <div class="shield-overlay" id="machine-shield-overlay" aria-hidden="true">
          <div class="shield-pill">🛡️ SİGORTA KALKANI AKTİF</div>
        </div>

        <!-- Ana Fabrika Sahnesi SVG -->
        <svg class="machine-svg" viewBox="0 0 820 355" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fonksiyon Makinesi">
          <defs>
            <linearGradient id="machBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/>
              <stop offset="50%" stop-color="#1e293b"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.34"/>
              <stop offset="45%" stop-color="#38bdf8" stop-opacity="0.14"/>
              <stop offset="100%" stop-color="#0284c7" stop-opacity="0.22"/>
            </linearGradient>
            <linearGradient id="pipeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="45%" stop-color="#cbd5e1"/>
              <stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="capsuleGoodGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#34d399"/>
              <stop offset="100%" stop-color="#059669"/>
            </linearGradient>
            <linearGradient id="capsuleInGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#2563eb"/>
            </linearGradient>
            <linearGradient id="beltPatternGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
            <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="glowGreen" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="6" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <pattern id="beltChevrons" width="24" height="16" patternUnits="userSpaceOnUse">
              <path d="M4 3 L12 8 L4 13" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </pattern>
          </defs>

          <!-- Arka Plan Fabrika Zemin Çizgisi -->
          <rect x="14" y="318" width="792" height="22" rx="11" fill="#1e293b" opacity="0.55"/>
          <line x1="28" y1="329" x2="792" y2="329" stroke="#f59e0b" stroke-width="3" stroke-dasharray="16 14" opacity="0.65"/>

          <!-- ================= SOL TAŞIYICI BANT (GİRDİ BANDI) ================= -->
          <g class="conveyor-group">
            <!-- Destek Ayakları -->
            <rect x="44" y="130" width="12" height="190" rx="4" fill="#334155" stroke="#0f172a" stroke-width="2"/>
            <rect x="172" y="130" width="12" height="190" rx="4" fill="#334155" stroke="#0f172a" stroke-width="2"/>
            <!-- Bant Gövdesi -->
            <rect x="18" y="106" width="198" height="28" rx="14" fill="url(#beltPatternGrad)" stroke="#0f172a" stroke-width="3"/>
            <rect class="belt-moving-strip" x="28" y="112" width="178" height="16" rx="8" fill="url(#beltChevrons)"/>
            <!-- Bant Tekerlekleri -->
            <circle cx="34" cy="120" r="9" fill="#94a3b8" stroke="#0f172a" stroke-width="2.5"/>
            <circle cx="116" cy="120" r="7" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
            <circle cx="200" cy="120" r="9" fill="#94a3b8" stroke="#0f172a" stroke-width="2.5"/>
            <!-- Etiket -->
            <rect x="40" y="142" width="132" height="24" rx="12" fill="#0ea5e9" opacity="0.9"/>
            <text x="106" y="158" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="Nunito, sans-serif">GİRDİ (PARAMETRE)</text>
          </g>

          <!-- ================= GİRDİ HUNİSİ (ÜST GİRİŞ BORUSU) ================= -->
          <g class="funnel-group">
            <!-- Dikey Boru -->
            <rect x="258" y="88" width="44" height="58" fill="url(#pipeGrad)" stroke="#0f172a" stroke-width="2.8"/>
            <!-- Huni Ağzı -->
            <polygon points="228,60 332,60 306,96 254,96" fill="#f59e0b" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
            <rect x="224" y="52" width="112" height="11" rx="5.5" fill="#fbbf24" stroke="#0f172a" stroke-width="2.5"/>
          </g>

          <!-- GİRDİ KAPSÜLÜ (Banttan gelip huniye düşer!) -->
          <g class="input-capsule" id="svg-input-capsule">
            <rect x="-54" y="-17" width="108" height="34" rx="17" fill="url(#capsuleInGrad)" stroke="#ffffff" stroke-width="2.5" filter="url(#glowCyan)"/>
            <text id="svg-input-text" x="0" y="5" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="'JetBrains Mono', monospace">16</text>
          </g>

          <!-- ================= BUHAR EGZOZ BORULARI ================= -->
          <g class="exhaust-pipes">
            <rect x="526" y="76" width="22" height="44" rx="5" fill="url(#pipeGrad)" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="521" y="70" width="32" height="10" rx="4" fill="#64748b" stroke="#0f172a" stroke-width="2.2"/>
            <!-- Buhar Bulutları -->
            <g class="steam-puffs" id="svg-steam-puffs">
              <circle class="steam-puff p1" cx="537" cy="58" r="11" fill="#ffffff" opacity="0"/>
              <circle class="steam-puff p2" cx="549" cy="46" r="14" fill="#e2e8f0" opacity="0"/>
              <circle class="steam-puff p3" cx="527" cy="42" r="10" fill="#ffffff" opacity="0"/>
            </g>
          </g>

          <!-- ================= ANA FONKSİYON MAKİNESİ GÖVDESİ ================= -->
          <g class="machine-body-group" id="svg-machine-body">
            <!-- Turbo Alevleri (Kombo >= 3 iken yanar) -->
            <g class="turbo-flames" id="svg-turbo-flames">
              <path class="flame f1" d="M250 314 Q236 278 260 264 Q256 292 276 314 Z" fill="#f97316"/>
              <path class="flame f2" d="M570 314 Q584 278 560 264 Q564 292 544 314 Z" fill="#f97316"/>
              <path class="flame f3" d="M392 325 Q410 355 428 325 Z" fill="#fbbf24"/>
            </g>

            <!-- Makine Ayakları -->
            <rect x="268" y="302" width="36" height="24" rx="6" fill="#475569" stroke="#0f172a" stroke-width="2.8"/>
            <rect x="516" y="302" width="36" height="24" rx="6" fill="#475569" stroke="#0f172a" stroke-width="2.8"/>

            <!-- Dış Gövde -->
            <rect x="242" y="108" width="336" height="202" rx="26" fill="url(#machBodyGrad)" stroke="#0f172a" stroke-width="4"/>
            <!-- Renkli Yan Şeritler -->
            <rect x="242" y="138" width="12" height="142" rx="4" fill="#38bdf8"/>
            <rect x="566" y="138" width="12" height="142" rx="4" fill="#38bdf8"/>

            <!-- Uyarı Lambası (Tepe Feneri) -->
            <g class="beacon-group" id="svg-beacon">
              <rect x="394" y="88" width="32" height="12" rx="4" fill="#475569" stroke="#0f172a" stroke-width="2"/>
              <path id="svg-beacon-dome" d="M398 88 C398 68, 422 68, 422 88 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.2"/>
            </g>

            <!-- ÜST TABELA: BÜYÜK HARFLERLE FONKSİYON ADI + SİMGE -->
            <g class="marquee-group">
              <rect x="264" y="18" width="292" height="58" rx="18" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5"/>
              <rect x="272" y="25" width="44" height="44" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
              <text id="svg-machine-icon" x="294" y="55" text-anchor="middle" fill="#fde047" font-size="23" font-weight="800">√</text>
              <text id="svg-machine-name" x="436" y="47" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="900" letter-spacing="1.5" font-family="Fredoka, Nunito, sans-serif">SQRT</text>
              <text id="svg-machine-role" x="436" y="66" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="700" font-family="Nunito, sans-serif">Karekök Makinesi</text>
            </g>

            <!-- ŞEFFAF CAM HAZNE (İÇİNDE DÖNEN DİŞLİLER) -->
            <rect x="266" y="128" width="288" height="162" rx="18" fill="#0b1222" stroke="#64748b" stroke-width="3"/>

            <!-- İç Dişliler (Birbirine Geçmeli!) -->
            <g class="gears-layer">
              <g class="gear gear-cw" transform="translate(322, 232)">
                <g class="gear-spin-target">
                  <path d="${gearBig}" fill="#06b6d4" stroke="#0f172a" stroke-width="2.5"/>
                  <circle cx="0" cy="0" r="12" fill="#0f172a" stroke="#cffafe" stroke-width="2.5"/>
                </g>
              </g>
              <g class="gear gear-ccw" transform="translate(382, 250)">
                <g class="gear-spin-target">
                  <path d="${gearMed}" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
                  <circle cx="0" cy="0" r="9" fill="#0f172a" stroke="#fef3c7" stroke-width="2.2"/>
                </g>
              </g>
              <g class="gear gear-cw-fast" transform="translate(496, 240)">
                <g class="gear-spin-target">
                  <path d="${gearMed}" fill="#ec4899" stroke="#0f172a" stroke-width="2.5"/>
                  <circle cx="0" cy="0" r="9" fill="#0f172a" stroke="#fce7f3" stroke-width="2.2"/>
                </g>
              </g>
              <g class="gear gear-ccw" transform="translate(446, 254)">
                <g class="gear-spin-target">
                  <path d="${gearSmall}" fill="#10b981" stroke="#0f172a" stroke-width="2.2"/>
                  <circle cx="0" cy="0" r="6" fill="#0f172a" stroke="#d1fae5" stroke-width="2"/>
                </g>
              </g>
            </g>

            <!-- DİJİTAL LED EKRAN (İfade Gösterimi) -->
            <g class="led-screen-group">
              <rect id="svg-led-bg" x="284" y="140" width="252" height="58" rx="12" fill="#052e16" stroke="#22c55e" stroke-width="2.8"/>
              <text id="svg-led-expr" x="410" y="176" text-anchor="middle" fill="#4ade80" font-size="21" font-weight="800" font-family="'JetBrains Mono', monospace">Sqrt(16)</text>
            </g>

            <!-- Cam Parlama Yansıması -->
            <rect x="266" y="128" width="288" height="162" rx="18" fill="url(#glassGrad)" pointer-events="none"/>
            <path d="M280 136 L325 136 L280 185 Z" fill="#ffffff" opacity="0.14" pointer-events="none"/>

            <!-- Durum LED Şeridi -->
            <g class="status-leds" id="svg-status-leds">
              <circle cx="378" cy="300" r="4.5" fill="#38bdf8"/>
              <circle cx="394" cy="300" r="4.5" fill="#38bdf8"/>
              <circle cx="410" cy="300" r="4.5" fill="#38bdf8"/>
              <circle cx="426" cy="300" r="4.5" fill="#38bdf8"/>
              <circle cx="442" cy="300" r="4.5" fill="#38bdf8"/>
            </g>

            <!-- KISA DEVRE KIVILCIMLARI (Yanlış Cevapta Çıkar) -->
            <g class="sparks-group" id="svg-sparks" opacity="0">
              <polyline points="274,170 250,152 264,142 236,120" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="546,165 574,148 560,136 588,116" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="410,124 398,104 416,96 404,76" fill="none" stroke="#f97316" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
          </g>

          <!-- ================= SAĞ ÇIKTI BORUSU & ÖĞRENCİ SEPETİ ================= -->
          <g class="output-pipe-group">
            <!-- Yatay Çıktı Borusu -->
            <path d="M578 190 H648 Q670 190 670 212 V224 H632 V218 H578 Z" fill="url(#pipeGrad)" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
            <rect x="626" y="218" width="50" height="11" rx="5" fill="#64748b" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="582" y="156" width="112" height="24" rx="12" fill="#10b981" opacity="0.92"/>
            <text x="638" y="172" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="Nunito, sans-serif">ÇIKTI BANDI</text>
          </g>

          <!-- PARLAYAN DOĞRU SONUÇ KAPSÜLÜ -->
          <g class="output-capsule-good" id="svg-output-good" opacity="0">
            <rect x="-48" y="-17" width="96" height="34" rx="17" fill="url(#capsuleGoodGrad)" stroke="#fde047" stroke-width="3" filter="url(#glowGreen)"/>
            <text id="svg-output-good-text" x="0" y="5" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="900" font-family="'JetBrains Mono', monospace">4</text>
          </g>

          <!-- DUMANLI HATALI KUTU (Yanlış Cevapta Düşer) -->
          <g class="output-capsule-bad" id="svg-output-bad" opacity="0">
            <circle cx="-18" cy="-18" r="10" fill="#94a3b8" opacity="0.75"/>
            <circle cx="16" cy="-22" r="12" fill="#64748b" opacity="0.65"/>
            <rect x="-32" y="-16" width="64" height="32" rx="6" fill="#450a0a" stroke="#ef4444" stroke-width="3"/>
            <path d="M-12 -16 L-2 0 L-10 16" fill="none" stroke="#f87171" stroke-width="2.5"/>
            <text x="8" y="5" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="900" font-family="Nunito, sans-serif">HATA</text>
          </g>

          <!-- ÖĞRENCİ SEPETİ -->
          <g class="basket-group" id="svg-basket" transform="translate(652, 268)">
            <path d="M-46 0 L-36 48 H36 L46 0 Z" fill="#f59e0b" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
            <rect x="-52" y="-8" width="104" height="12" rx="6" fill="#fbbf24" stroke="#0f172a" stroke-width="2.8"/>
            <line x1="-22" y1="6" x2="-18" y2="44" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
            <line x1="0" y1="6" x2="0" y2="44" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
            <line x1="22" y1="6" x2="18" y2="44" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
            <!-- Sepet Sayacı -->
            <rect x="-24" y="15" width="48" height="22" rx="11" fill="#0f172a"/>
            <text id="svg-basket-count" x="0" y="30" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900" font-family="Nunito, sans-serif">0/20</text>
          </g>
        </svg>

        <!-- Sepetin Yanındaki Canlı Öğrenci Robotu -->
        <div class="stage-robot-holder" id="stage-robot-holder"></div>

        <!-- Kayan Puan Popup'ı -->
        <div class="floating-score-popup" id="floating-score-popup"></div>
      </div>
    `;

    renderStageRobot("idle");
  }

  function renderStageRobot(mood) {
    const holder = document.getElementById("stage-robot-holder");
    if (!holder) return;
    holder.innerHTML = window.FF.renderAvatarSVG(currentAvatar, {
      size: 74,
      mood: mood || "idle",
      className: `stage-robot-svg mood-${mood || "idle"}`
    });
  }

  function setPlayerAvatar(avatar) {
    currentAvatar = avatar;
    renderStageRobot("idle");
  }

  function updateBasketCount(count, total = 20) {
    basketCount = count;
    const el = document.getElementById("svg-basket-count");
    if (el) el.textContent = `${count}/${total}`;
  }

  function setStatusColors(colorHex) {
    const dome = document.getElementById("svg-beacon-dome");
    if (dome) dome.setAttribute("fill", colorHex);
    const leds = document.querySelectorAll("#svg-status-leds circle");
    leds.forEach(c => c.setAttribute("fill", colorHex));
  }

  function resetAnimationClasses() {
    const stage = document.getElementById("machine-stage");
    if (!stage) return;
    stage.classList.remove("state-correct", "state-wrong", "state-shield-hit");
    const capIn = document.getElementById("svg-input-capsule");
    const capGood = document.getElementById("svg-output-good");
    const capBad = document.getElementById("svg-output-bad");
    const steam = document.getElementById("svg-steam-puffs");
    const basket = document.getElementById("svg-basket");
    [capIn, capGood, capBad, steam, basket].forEach(el => {
      if (!el) return;
      el.classList.remove("anim-drop", "anim-eject-good", "anim-eject-bad", "anim-steam", "anim-bounce");
      void el.getBoundingClientRect();
    });
  }

  function loadQuestion(q) {
    if (!rootEl) return;
    resetAnimationClasses();

    const nameEl = document.getElementById("svg-machine-name");
    const iconEl = document.getElementById("svg-machine-icon");
    const roleEl = document.getElementById("svg-machine-role");
    const inTextEl = document.getElementById("svg-input-text");
    const exprEl = document.getElementById("svg-led-expr");
    const ledBg = document.getElementById("svg-led-bg");

    if (nameEl) nameEl.textContent = q.machineName;
    if (iconEl) iconEl.textContent = q.machineIcon;
    if (roleEl) roleEl.textContent = q.machineRole;

    // Uzun girdi metni için font boyutunu uyarla
    if (inTextEl) {
      const txt = q.inputDisplay || "";
      inTextEl.textContent = txt.length > 14 ? txt.slice(0, 13) + "…" : txt;
      inTextEl.setAttribute("font-size", txt.length > 10 ? "11.5" : "14");
    }
    if (exprEl) {
      const ex = q.expressionDisplay || "";
      exprEl.textContent = ex;
      exprEl.setAttribute("font-size", ex.length > 18 ? "17" : "21");
      exprEl.setAttribute("fill", "#4ade80");
    }
    if (ledBg) {
      ledBg.setAttribute("fill", "#052e16");
      ledBg.setAttribute("stroke", "#22c55e");
    }

    setStatusColors("#38bdf8");

    // Girdi kapsülü taşıyıcı banttan gelip huniye düşsün!
    const capIn = document.getElementById("svg-input-capsule");
    if (capIn) {
      capIn.classList.add("anim-drop");
    }
    window.FF.Sound.playConveyorDrop();
  }

  function setTurbo(streak) {
    const stage = document.getElementById("machine-stage");
    const bannerText = document.getElementById("turbo-banner-text");
    if (!stage) return;

    if (streak >= 5) {
      stage.classList.add("state-turbo", "state-turbo-max");
      if (bannerText) bannerText.textContent = `SÜPER TURBO ATEŞİ! (${streak} KOMBO • x3 PUAN) ⚡`;
      renderStageRobot("turbo");
    } else if (streak >= 3) {
      stage.classList.add("state-turbo");
      stage.classList.remove("state-turbo-max");
      if (bannerText) bannerText.textContent = `TURBO ÜRETİM MODU! (${streak} KOMBO • x2 PUAN) 🔥`;
      renderStageRobot("turbo");
    } else {
      stage.classList.remove("state-turbo", "state-turbo-max");
      renderStageRobot("idle");
    }
  }

  function setShield(active) {
    const stage = document.getElementById("machine-stage");
    if (!stage) return;
    stage.classList.toggle("state-shield", !!active);
  }

  function showFloatingPopup(text, variant = "good") {
    const el = document.getElementById("floating-score-popup");
    if (!el) return;
    el.textContent = text;
    el.className = `floating-score-popup show variant-${variant}`;
    void el.offsetWidth;
    setTimeout(() => {
      el.classList.remove("show");
    }, 1150);
  }

  function playCorrect(capsuleLabel, pointsEarned, newStreak) {
    const stage = document.getElementById("machine-stage");
    const capGood = document.getElementById("svg-output-good");
    const capGoodText = document.getElementById("svg-output-good-text");
    const steam = document.getElementById("svg-steam-puffs");
    const basket = document.getElementById("svg-basket");
    const exprEl = document.getElementById("svg-led-expr");

    if (stage) stage.classList.add("state-correct");
    setStatusColors("#10b981");

    if (capGoodText) {
      const shortTxt = String(capsuleLabel || "✓");
      capGoodText.textContent = shortTxt.length > 11 ? shortTxt.slice(0, 10) + "…" : shortTxt;
      capGoodText.setAttribute("font-size", shortTxt.length > 7 ? "12" : "15");
    }
    if (exprEl) {
      const shown = String(capsuleLabel || "✓");
      exprEl.textContent = shown.length > 16 ? "✓ DOĞRU!" : `→ ${shown} ✓`;
      exprEl.setAttribute("fill", "#86efac");
    }

    if (steam) steam.classList.add("anim-steam");
    if (capGood) capGood.classList.add("anim-eject-good");

    setTimeout(() => {
      if (basket) basket.classList.add("anim-bounce");
      showFloatingPopup(`+${pointsEarned} PUAN!`, newStreak >= 3 ? "turbo" : "good");
    }, 340);

    renderStageRobot(newStreak >= 3 ? "turbo" : "happy");
    window.FF.Sound.playCorrect(newStreak);
    if (newStreak === 3 || newStreak === 5) {
      setTimeout(() => window.FF.Sound.playTurboActivate(), 240);
    }
  }

  function playWrong(shieldSaved = false) {
    const stage = document.getElementById("machine-stage");
    const capBad = document.getElementById("svg-output-bad");
    const exprEl = document.getElementById("svg-led-expr");
    const ledBg = document.getElementById("svg-led-bg");

    if (shieldSaved) {
      if (stage) stage.classList.add("state-shield-hit");
      setStatusColors("#38bdf8");
      if (exprEl) {
        exprEl.textContent = "🛡️ KALKAN KORUDU!";
        exprEl.setAttribute("fill", "#7dd3fc");
      }
      showFloatingPopup("🛡️ SİGORTA KURTARDI!", "shield");
      window.FF.Sound.playShieldBlock();
      return;
    }

    if (stage) stage.classList.add("state-wrong");
    setStatusColors("#ef4444");

    if (ledBg) {
      ledBg.setAttribute("fill", "#450a0a");
      ledBg.setAttribute("stroke", "#ef4444");
    }
    if (exprEl) {
      exprEl.textContent = "⚡ KISA DEVRE!";
      exprEl.setAttribute("fill", "#fca5a5");
    }
    if (capBad) capBad.classList.add("anim-eject-bad");

    renderStageRobot("shocked");
    showFloatingPopup("🔋 -1 ENERJİ PİLİ", "bad");
    window.FF.Sound.playWrong();
  }

  return {
    mount,
    loadQuestion,
    playCorrect,
    playWrong,
    setTurbo,
    setShield,
    updateBasketCount,
    setPlayerAvatar
  };
})();
