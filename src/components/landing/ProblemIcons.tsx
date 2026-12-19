import React from 'react';

interface IconProps {
  active?: boolean;
  className?: string;
}

export const EmailLeakIcon: React.FC<IconProps> = ({ active, className = 'w-16 h-16 sm:w-20 sm:h-20' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} overflow-visible transition-transform duration-300 ${
      active ? 'scale-110' : 'group-hover:scale-105'
    }`}
    aria-hidden="true"
  >
    {/* Soft sky shadow */}
    <ellipse cx="32" cy="54" rx="18" ry="3.5" fill="#DBEAFE" opacity="0.85" />

    {/* Ghost ignored envelope drifting away */}
    <g className="anim-envelope-drift" opacity="0.45">
      <rect
        x="14"
        y="16"
        width="36"
        height="24"
        rx="4"
        fill="#EFF6FF"
        stroke="#93C5FD"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <path
        d="M15 18L32 30L49 18"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* Primary cobalt & sky envelope */}
    <g className="anim-float">
      <rect
        x="10"
        y="22"
        width="38"
        height="26"
        rx="4.5"
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth="2.2"
      />
      <path
        d="M10.5 23.5L29 36.5L47.5 23.5"
        fill="#EFF6FF"
        stroke="#2563EB"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 46.5L22.5 34.5M47 46.5L35.5 34.5"
        stroke="#60A5FA"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>

    {/* Coral-red ignored / unread alert badge */}
    <g className="anim-alert-shake">
      <circle cx="48" cy="20" r="8.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
      <path
        d="M45 17L51 23M51 17L45 23"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

export const SurveyFakeIcon: React.FC<IconProps> = ({ active, className = 'w-16 h-16 sm:w-20 sm:h-20' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} overflow-visible transition-transform duration-300 ${
      active ? 'scale-110' : 'group-hover:scale-105'
    }`}
    aria-hidden="true"
  >
    <ellipse cx="32" cy="56" rx="17" ry="3" fill="#CCFBF1" opacity="0.8" />

    {/* Survey clipboard / card */}
    <rect
      x="13"
      y="10"
      width="36"
      height="42"
      rx="5"
      fill="#FFFFFF"
      stroke="#0F766E"
      strokeWidth="2.2"
    />
    <rect x="23" y="7" width="16" height="6" rx="2.5" fill="#14B8A6" />

    {/* Row 1 - Fake random check */}
    <rect
      x="19"
      y="19"
      width="8"
      height="8"
      rx="2"
      fill="#F0FDFA"
      stroke="#0D9488"
      strokeWidth="1.8"
    />
    <path
      className="anim-check-flash"
      d="M21 23L22.8 24.8L25.8 21.2"
      fill="none"
      stroke="#0D9488"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="31" y="21.5" width="12" height="3" rx="1.5" fill="#99F6E4" />

    {/* Row 2 - Unchecked / skipped */}
    <rect
      x="19"
      y="30"
      width="8"
      height="8"
      rx="2"
      fill="#F8FAFC"
      stroke="#94A3B8"
      strokeWidth="1.8"
    />
    <rect x="31" y="32.5" width="10" height="3" rx="1.5" fill="#CBD5E1" />

    {/* Row 3 - Fake "Other" click */}
    <rect
      x="19"
      y="41"
      width="8"
      height="8"
      rx="2"
      fill="#FEF3C7"
      stroke="#D97706"
      strokeWidth="1.8"
    />
    <rect x="31" y="43.5" width="12" height="3" rx="1.5" fill="#FDE68A" />

    {/* Animated cursor clicking mindlessly */}
    <g className="anim-cursor-click">
      <path
        d="M25 43L35 47.5L30.5 49.5L28.5 54L25 43Z"
        fill="#1E293B"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const TimeDrainIcon: React.FC<IconProps> = ({ active, className = 'w-16 h-16 sm:w-20 sm:h-20' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} overflow-visible transition-transform duration-300 ${
      active ? 'scale-110' : 'group-hover:scale-105'
    }`}
    aria-hidden="true"
  >
    <ellipse cx="32" cy="56" rx="16" ry="3" fill="#E0E7FF" opacity="0.85" />

    {/* Outer clock bezel */}
    <circle cx="32" cy="32" r="21" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.4" />
    <circle cx="32" cy="32" r="17" fill="#EFF6FF" />

    {/* Wasted time coral-amber sweep */}
    <path
      d="M32 32 L32 15 A17 17 0 0 1 48 38 Z"
      fill="#FCA5A5"
      opacity="0.45"
    />

    {/* Hour markers */}
    <line x1="32" y1="16" x2="32" y2="18.5" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
    <line x1="48" y1="32" x2="45.5" y2="32" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
    <line x1="32" y1="48" x2="32" y2="45.5" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
    <line x1="16" y1="32" x2="18.5" y2="32" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />

    {/* Spinning clock hands */}
    <line
      className="anim-clock-hour"
      x1="32"
      y1="32"
      x2="32"
      y2="22"
      stroke="#0F172A"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <line
      className="anim-clock-minute"
      x1="32"
      y1="32"
      x2="43"
      y2="32"
      stroke="#DC2626"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="32" cy="32" r="2.8" fill="#1D4ED8" />

    {/* Top timer button */}
    <rect x="28" y="7" width="8" height="3.5" rx="1.5" fill="#1D4ED8" />
  </svg>
);

export const MoneyLeakIcon: React.FC<IconProps> = ({ active, className = 'w-16 h-16 sm:w-20 sm:h-20' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} overflow-visible transition-transform duration-300 ${
      active ? 'scale-110' : 'group-hover:scale-105'
    }`}
    aria-hidden="true"
  >
    {/* Emerald banknote */}
    <g className="anim-float">
      <rect
        x="11"
        y="12"
        width="34"
        height="20"
        rx="3.5"
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth="2"
      />
      <circle cx="28" cy="22" r="5" fill="#A7F3D0" stroke="#059669" strokeWidth="1.4" />
      <text
        x="28"
        y="25.2"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#065F46"
      >
        $
      </text>
    </g>

    {/* Cracked funnel / pipe leak line */}
    <path
      d="M14 34H50L40 43H24L14 34Z"
      fill="#EFF6FF"
      stroke="#2563EB"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Crack zig-zag */}
    <path
      d="M32 34L30 38L33 40L31 43"
      fill="none"
      stroke="#EF4444"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Falling gold coins */}
    <g className="anim-coin-fall">
      <circle cx="44" cy="24" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
      <text x="44" y="27" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#78350F">
        $
      </text>
    </g>

    <g className="anim-coin-fall-delayed">
      <circle cx="24" cy="30" r="5.5" fill="#FCD34D" stroke="#B45309" strokeWidth="1.6" />
      <text x="24" y="32.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="#78350F">
        $
      </text>
    </g>

    {/* Revenue drip droplets */}
    <path
      className="anim-drip"
      d="M32 45C32 45 29 49.5 29 51.5C29 53.2 30.3 54.5 32 54.5C33.7 54.5 35 53.2 35 51.5C35 49.5 32 45 32 45Z"
      fill="#EF4444"
    />
  </svg>
);

export const FrustrationIcon: React.FC<IconProps> = ({ active, className = 'w-20 h-20 sm:w-24 sm:h-24' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} overflow-visible transition-transform duration-300 ${
      active ? 'scale-110' : 'group-hover:scale-105'
    }`}
    aria-hidden="true"
  >
    {/* Endless circular guessing loop */}
    <g className="anim-spin-slow">
      <circle
        cx="32"
        cy="32"
        r="21"
        fill="none"
        stroke="#BFDBFE"
        strokeWidth="2.2"
        strokeDasharray="10 6"
        strokeLinecap="round"
      />
      <path d="M51 24L54 31L47 29" fill="#3B82F6" />
    </g>

    {/* Warm coral frustration head / center core */}
    <circle cx="32" cy="34" r="13" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />

    {/* Furrowed brow & tense expression */}
    <path
      d="M25 30L29 32M39 30L35 32"
      stroke="#9A3412"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M27 39Q32 35.5 37 39"
      fill="none"
      stroke="#9A3412"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Oscillating question marks */}
    <g className="anim-question">
      <text x="11" y="21" fontSize="14" fontWeight="800" fill="#2563EB">
        ?
      </text>
      <text x="48" y="21" fontSize="12" fontWeight="800" fill="#EA580C">
        ?
      </text>
    </g>

    {/* Frustration sparks */}
    <g className="anim-spark">
      <path
        d="M32 8L30 14H34L31.5 19"
        fill="none"
        stroke="#EF4444"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 44L56 41M53 49L57 49"
        stroke="#F97316"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);
