export default function RobotInstantPreview() {
  return (
    <svg
      viewBox="0 0 260 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full max-w-[260px] max-h-[280px] mx-auto drop-shadow-[0_14px_32px_rgba(34,211,238,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="robotBodyGrad" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="skyTrimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* Floor halo, repulsor beam & hover rings */}
      <ellipse cx="130" cy="252" rx="58" ry="12" fill="#10b981" fillOpacity="0.18" />
      <polygon points="116,204 144,204 162,240 98,240" fill="#10b981" fillOpacity="0.14" />
      <ellipse cx="130" cy="242" rx="34" ry="6" stroke="#34d399" strokeWidth="2.5" strokeOpacity="0.85" />
      <ellipse cx="130" cy="228" rx="52" ry="9" stroke="#22d3ee" strokeWidth="2.5" strokeOpacity="0.85" />

      {/* Arms with elbow cuffs & rounded hands */}
      <rect x="65" y="138" width="16" height="44" rx="8" transform="rotate(10 65 138)" fill="url(#robotBodyGrad)" />
      <circle cx="72" cy="138" r="10" fill="#f59e0b" />
      <ellipse cx="64" cy="185" rx="9" ry="11" fill="#0f172a" />
      <rect x="179" y="141" width="16" height="44" rx="8" transform="rotate(-10 179 141)" fill="url(#robotBodyGrad)" />
      <circle cx="188" cy="138" r="10" fill="#f59e0b" />
      <ellipse cx="196" cy="185" rx="9" ry="11" fill="#0f172a" />

      {/* Torso & Repulsor Nozzle */}
      <rect x="88" y="128" width="84" height="72" rx="34" fill="url(#robotBodyGrad)" />
      <rect x="97" y="178" width="66" height="17" rx="8" fill="#0f172a" />
      <rect x="112" y="194" width="36" height="10" rx="4" fill="#334155" />
      <circle cx="130" cy="154" r="16" stroke="url(#skyTrimGrad)" strokeWidth="4" fill="#0f172a" />
      <circle cx="130" cy="154" r="11" stroke="#22d3ee" strokeWidth="2" fill="none" />
      <circle cx="130" cy="154" r="6" fill="#10b981" />

      {/* Neck */}
      <rect x="116" y="114" width="28" height="18" rx="6" fill="#0f172a" />
      <ellipse cx="130" cy="126" rx="28" ry="6" stroke="url(#skyTrimGrad)" strokeWidth="3.5" />

      {/* Over-head Headset Bridge, Antennas & Ear Pods */}
      <path d="M72 82 C72 30 188 30 188 82" stroke="url(#skyTrimGrad)" strokeWidth="6" strokeLinecap="round" fill="none" />
      <line x1="92" y1="44" x2="85" y2="25" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <circle cx="84" cy="21" r="6" fill="#22d3ee" />
      <line x1="168" y1="44" x2="175" y2="25" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <circle cx="176" cy="21" r="6" fill="#f59e0b" />
      <rect x="64" y="68" width="14" height="30" rx="7" fill="#0ea5e9" stroke="#34d399" strokeWidth="2" />
      <rect x="182" y="68" width="14" height="30" rx="7" fill="#0ea5e9" stroke="#34d399" strokeWidth="2" />

      {/* Head & Visor */}
      <ellipse cx="130" cy="80" rx="58" ry="44" fill="url(#robotBodyGrad)" />
      <ellipse cx="130" cy="83" rx="46" ry="31" fill="url(#visorGrad)" stroke="#22d3ee" strokeWidth="2" />

      {/* Eyes, HUD Ticks, Smile */}
      <rect x="103" y="70" width="12" height="18" rx="6" fill="#22d3ee" />
      <circle cx="111" cy="75" r="2.5" fill="#ffffff" />
      <rect x="145" y="70" width="12" height="18" rx="6" fill="#22d3ee" />
      <circle cx="153" cy="75" r="2.5" fill="#ffffff" />
      <line x1="93" y1="84" x2="97" y2="84" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <line x1="163" y1="84" x2="167" y2="84" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <path d="M120 94 Q130 102 140 94" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
