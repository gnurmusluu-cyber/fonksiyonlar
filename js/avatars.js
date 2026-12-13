/**
 * FONKSİYON FABRİKASI — Sevimli Fabrika Robotu / Teknisyen Avatar Üretici (SVG)
 */
window.FF = window.FF || {};

window.FF.AVATAR_COLORS = [
  { id: "cyan", name: "Turkuaz", primary: "#06b6d4", dark: "#0e7490", light: "#cffafe", accent: "#22d3ee" },
  { id: "coral", name: "Mercan", primary: "#f43f5e", dark: "#be123c", light: "#ffe4e6", accent: "#fb7185" },
  { id: "amber", name: "Altın", primary: "#f59e0b", dark: "#b45309", light: "#fef3c7", accent: "#fbbf24" },
  { id: "violet", name: "Mor", primary: "#8b5cf6", dark: "#5b21b6", light: "#ede9fe", accent: "#a78bfa" },
  { id: "emerald", name: "Zümrüt", primary: "#10b981", dark: "#047857", light: "#d1fae5", accent: "#34d399" },
  { id: "cobalt", name: "Kobalt", primary: "#3b82f6", dark: "#1d4ed8", light: "#dbeafe", accent: "#60a5fa" }
];

window.FF.AVATAR_HELMETS = [
  { id: "hardhat", name: "Baret", icon: "⛑️" },
  { id: "antenna", name: "Anten", icon: "📡" },
  { id: "headphones", name: "Kulaklık", icon: "🎧" },
  { id: "wizard", name: "Sihirbaz", icon: "🎩" },
  { id: "crown", name: "Taç", icon: "👑" },
  { id: "visor", name: "Kask", icon: "🪖" }
];

window.FF.AVATAR_GLASSES = [
  { id: "led", name: "LED Göz", icon: "🤖" },
  { id: "goggles", name: "Kaynak", icon: "🥽" },
  { id: "star", name: "Yıldız", icon: "🤩" },
  { id: "science", name: "Bilim", icon: "🤓" },
  { id: "laser", name: "Lazer", icon: "😎" },
  { id: "happy", name: "Gülen", icon: "😊" }
];

window.FF.getDefaultAvatar = function () {
  return {
    color: window.FF.AVATAR_COLORS[Math.floor(Math.random() * window.FF.AVATAR_COLORS.length)].id,
    helmet: window.FF.AVATAR_HELMETS[Math.floor(Math.random() * window.FF.AVATAR_HELMETS.length)].id,
    glasses: window.FF.AVATAR_GLASSES[Math.floor(Math.random() * window.FF.AVATAR_GLASSES.length)].id
  };
};

window.FF.renderAvatarSVG = function (avatar, options = {}) {
  const cfg = avatar || { color: "cyan", helmet: "hardhat", glasses: "led" };
  const palette = window.FF.AVATAR_COLORS.find(c => c.id === cfg.color) || window.FF.AVATAR_COLORS[0];
  const size = options.size || 64;
  const mood = options.mood || "idle"; // idle | happy | turbo | shocked
  const className = options.className || "robot-avatar-svg";

  // Kask SVG parçaları
  let helmetSvg = "";
  switch (cfg.helmet) {
    case "hardhat":
      helmetSvg = `
        <path d="M22 36 C22 14, 78 14, 78 36 Z" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>
        <rect x="44" y="13" width="12" height="20" rx="4" fill="#fde047" stroke="#854d0e" stroke-width="2"/>
        <rect x="17" y="33" width="66" height="7" rx="3.5" fill="#eab308" stroke="#854d0e" stroke-width="2.2"/>
      `;
      break;
    case "antenna":
      helmetSvg = `
        <line x1="38" y1="32" x2="31" y2="14" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="30" cy="12" r="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
        <line x1="62" y1="32" x2="69" y2="14" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="70" cy="12" r="5" fill="#f43f5e" stroke="#9f1239" stroke-width="2"/>
      `;
      break;
    case "headphones":
      helmetSvg = `
        <path d="M18 54 C18 16, 82 16, 82 54" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
        <rect x="10" y="45" width="12" height="22" rx="6" fill="#f43f5e" stroke="#881337" stroke-width="2"/>
        <rect x="78" y="45" width="12" height="22" rx="6" fill="#f43f5e" stroke="#881337" stroke-width="2"/>
      `;
      break;
    case "wizard":
      helmetSvg = `
        <polygon points="50,4 24,35 76,35" fill="#6366f1" stroke="#312e81" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="50" cy="35" rx="34" ry="6" fill="#4f46e5" stroke="#312e81" stroke-width="2.2"/>
        <polygon points="50,15 52,21 58,21 53,24 55,30 50,26 45,30 47,24 42,21 48,21" fill="#fde047"/>
      `;
      break;
    case "crown":
      helmetSvg = `
        <path d="M26 35 L22 14 L38 24 L50 10 L62 24 L78 14 L74 35 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="50" cy="24" r="3.5" fill="#ef4444"/>
        <circle cx="35" cy="28" r="2.8" fill="#38bdf8"/>
        <circle cx="65" cy="28" r="2.8" fill="#10b981"/>
      `;
      break;
    case "visor":
    default:
      helmetSvg = `
        <path d="M20 40 C20 14, 80 14, 80 40 L76 42 L24 42 Z" fill="#475569" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M32 23 H68" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      `;
      break;
  }

  // Gözlük / Yüz SVG parçaları
  let eyesSvg = "";
  if (mood === "shocked") {
    eyesSvg = `
      <circle cx="39" cy="54" r="6" fill="#fef08a" stroke="#ef4444" stroke-width="2"/>
      <circle cx="61" cy="54" r="6" fill="#fef08a" stroke="#ef4444" stroke-width="2"/>
      <path d="M36 51 L42 57 M42 51 L36 57" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M58 51 L64 57 M64 51 L58 57" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
    `;
  } else {
    switch (cfg.glasses) {
      case "goggles":
        eyesSvg = `
          <rect x="23" y="45" width="54" height="17" rx="8" fill="#334155" stroke="#0f172a" stroke-width="2"/>
          <circle cx="38" cy="53.5" r="7.5" fill="#38bdf8" stroke="#e2e8f0" stroke-width="2.2"/>
          <circle cx="62" cy="53.5" r="7.5" fill="#38bdf8" stroke="#e2e8f0" stroke-width="2.2"/>
          <circle cx="35.5" cy="51" r="2.2" fill="#ffffff"/>
          <circle cx="59.5" cy="51" r="2.2" fill="#ffffff"/>
        `;
        break;
      case "star":
        eyesSvg = `
          <polygon points="39,46 41,51 46,51 42,54 44,59 39,56 34,59 36,54 32,51 37,51" fill="#fde047"/>
          <polygon points="61,46 63,51 68,51 64,54 66,59 61,56 56,59 58,54 54,51 59,51" fill="#fde047"/>
        `;
        break;
      case "science":
        eyesSvg = `
          <circle cx="39" cy="54" r="8" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="61" cy="54" r="8" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
          <line x1="47" y1="54" x2="53" y2="54" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="39" cy="54" r="3.2" fill="#0f172a"/>
          <circle cx="61" cy="54" r="3.2" fill="#0f172a"/>
        `;
        break;
      case "laser":
        eyesSvg = `
          <rect x="26" y="47" width="48" height="13" rx="6.5" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/>
          <rect x="30" y="50" width="40" height="4" rx="2" fill="#fecaca" opacity="0.85"/>
        `;
        break;
      case "happy":
        eyesSvg = `
          <path d="M33 55 Q39 47 45 55" fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M55 55 Q61 47 67 55" fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round"/>
        `;
        break;
      case "led":
      default:
        eyesSvg = `
          <circle cx="39" cy="54" r="5.5" fill="#22d3ee"/>
          <circle cx="61" cy="54" r="5.5" fill="#22d3ee"/>
          <circle cx="37.5" cy="52" r="2" fill="#ffffff"/>
          <circle cx="59.5" cy="52" r="2" fill="#ffffff"/>
        `;
        break;
    }
  }

  // Ağız ifadesi
  let mouthSvg = `<path d="M42 66 Q50 72 58 66" fill="none" stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round"/>`;
  if (mood === "happy" || mood === "turbo") {
    mouthSvg = `<path d="M40 64 Q50 74 60 64 Z" fill="#34d399" stroke="#059669" stroke-width="1.5"/>`;
  } else if (mood === "shocked") {
    mouthSvg = `<path d="M41 68 Q45 64 50 68 Q55 72 59 68" fill="none" stroke="#f87171" stroke-width="2.8" stroke-linecap="round"/>`;
  }

  // Turbo alevi
  const turboAura = mood === "turbo"
    ? `<circle cx="50" cy="55" r="44" fill="none" stroke="#f97316" stroke-width="3.5" stroke-dasharray="8 5" opacity="0.9"/>`
    : "";

  return `
    <svg class="${className}" width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${turboAura}
      <!-- Gövde / Omuzlar -->
      <rect x="28" y="76" width="44" height="20" rx="10" fill="${palette.dark}" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="50" cy="86" r="5" fill="${palette.accent}"/>
      <!-- Kulak / Cıvatalar -->
      <rect x="14" y="48" width="9" height="16" rx="4" fill="${palette.dark}" stroke="#0f172a" stroke-width="2"/>
      <rect x="77" y="48" width="9" height="16" rx="4" fill="${palette.dark}" stroke="#0f172a" stroke-width="2"/>
      <!-- Robot Kafası -->
      <rect x="21" y="32" width="58" height="47" rx="16" fill="${palette.primary}" stroke="#0f172a" stroke-width="2.8"/>
      <!-- Parlaklık -->
      <path d="M29 38 H50" stroke="${palette.light}" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
      <!-- Dijital Yüz Ekranı -->
      <rect x="28" y="41" width="44" height="31" rx="9" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
      <!-- Gözler & Ağız -->
      ${eyesSvg}
      ${mouthSvg}
      <!-- Kask / Aksesuar -->
      ${helmetSvg}
    </svg>
  `;
};
