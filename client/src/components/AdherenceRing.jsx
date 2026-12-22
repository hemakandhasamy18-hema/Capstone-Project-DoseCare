function AdherenceRing({
  percentage = 85,
  size = 112,
  strokeWidth = 10,
  label = "Adherence",
  sublabel = "",
  variant = "light",
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const isDarkSurface = variant === "dark";
  const trackStroke = isDarkSurface ? "rgba(221, 239, 229, 0.22)" : "#E6ECE5";
  const valueColor = isDarkSurface ? "#FFFFFF" : "#355B46";
  const labelColor = isDarkSurface ? "#DDEFE5" : "#66756C";
  const gradId = `dcRingGrad-${variant}-${size}-${clamped}`;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-grid",
        placeItems: "center",
        flexShrink: 0,
      }}
      role="img"
      aria-label={`${label}: ${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(-90deg)" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDarkSurface ? "#DDEFE5" : "#6F9B82"} />
            <stop offset="100%" stopColor={isDarkSurface ? "#8BC6A5" : "#355B46"} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackStroke}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: "stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <strong
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: size >= 110 ? "1.45rem" : size >= 80 ? "1.05rem" : "0.85rem",
            fontWeight: 800,
            color: valueColor,
            lineHeight: 1.05,
          }}
        >
          {clamped}%
        </strong>
        {label && size >= 78 && (
          <span
            style={{
              fontSize: size >= 110 ? "0.68rem" : "0.6rem",
              fontWeight: 600,
              color: labelColor,
              marginTop: 2,
              letterSpacing: "0.02em",
            }}
          >
            {sublabel || label}
          </span>
        )}
      </div>
    </div>
  );
}

export default AdherenceRing;
