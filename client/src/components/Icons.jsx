export function BrandMark({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="12"
        fill="url(#dcLogoGrad)"
        stroke="#DDEFE5"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Gentle Wellness Leaf Rising from the Capsule */}
      <path
        d="M23.5 22.8C23.5 17.5 27.2 13.4 31.8 12.6C31.5 17.8 28.1 22.2 23.5 22.8Z"
        fill="#DDEFE5"
        fillOpacity="0.92"
      />
      {/* Protective Care Curve */}
      <path
        d="M11.2 27.6C15.4 31.5 23.2 31.5 28.5 26.8"
        stroke="#DDEFE5"
        strokeOpacity="0.72"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Sculpted Two-Tone Medicine Capsule */}
      <g transform="rotate(-38 17.5 19)">
        {/* Upper Warm Cream Cap */}
        <path
          d="M12.8 19V13.8C12.8 11.2 14.9 9.1 17.5 9.1C20.1 9.1 22.2 11.2 22.2 13.8V19H12.8Z"
          fill="#F8F6EF"
        />
        {/* Subtle Gloss Highlight */}
        <path
          d="M14.9 13.4C15.2 12.1 16.1 11.3 17.3 11.1"
          stroke="#6F9B82"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Lower Sage-Mint Base */}
        <path
          d="M12.8 19H22.2V24.2C22.2 26.8 20.1 28.9 17.5 28.9C14.9 28.9 12.8 26.8 12.8 24.2V19Z"
          fill="#6F9B82"
          stroke="#F8F6EF"
          strokeWidth="1.25"
        />
      </g>
      <defs>
        <linearGradient id="dcLogoGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6F9B82" />
          <stop offset="1" stopColor="#294B3B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const iconProps = (size = 20, className = "") => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className,
  "aria-hidden": true,
});

export function IconHome({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function IconPill({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M10.5 20.5 20.5 10.5a4.95 4.95 0 0 0-7-7l-10 10a4.95 4.95 0 0 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  );
}

export function IconPlus({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconBell({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

export function IconClock({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function IconCalendar({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

export function IconChart({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 4 3 5-6" />
    </svg>
  );
}

export function IconUsers({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function IconTrophy({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

export function IconShield({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

export function IconMic({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <path d="M12 17v5M8 22h8" />
    </svg>
  );
}

export function IconUser({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function IconLogout({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function IconCheck({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function IconCheckCircle({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function IconAlert({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function IconPackage({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="m16.5 9.4-9-5.19" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export function IconHeart({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function IconSearch({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function IconEdit({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

export function IconTrash({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export function IconArrowRight({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconSparkles({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
    </svg>
  );
}

export function IconMenu({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

export function IconClose({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function IconSnooze({ size, className }) {
  return (
    <svg {...iconProps(size, className)}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      <path d="M15 4h4l-4 4h4" />
    </svg>
  );
}
