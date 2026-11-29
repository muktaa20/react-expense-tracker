// App logo: a donut chart (where your money goes) inside a rounded square.
// The green slice is the part you saved.
function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="logo-svg" aria-hidden="true">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#312E81" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="32" height="32" rx="9" fill="url(#logo-bg)" />

      {/* Donut ring (white, faded) */}
      <circle cx="16" cy="16" r="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="4" />

      {/* Main slice (white, about 70% of the ring) */}
      <circle
        cx="16"
        cy="16"
        r="8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeDasharray="35 50.3"
        transform="rotate(-90 16 16)"
      />

      {/* Savings slice (green) */}
      <circle
        cx="16"
        cy="16"
        r="8"
        fill="none"
        stroke="#34D399"
        strokeWidth="4"
        strokeDasharray="11 50.3"
        strokeDashoffset="-37"
        transform="rotate(-90 16 16)"
      />
    </svg>
  );
}

export default Logo;
