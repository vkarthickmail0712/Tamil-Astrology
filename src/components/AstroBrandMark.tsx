export function AstroBrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      fill="none"
      role="img"
      aria-label="வேலாயுதம் ஆஸ்ட்ரோ தமிழ் இலச்சினை — Velayutham Astro Tamil Emblem"
    >
      {/* Outer Brass Navagraha Mandala Ring */}
      <circle cx="22" cy="22" r="20" fill="#FAF9F6" stroke="#9A6719" strokeWidth="1.5" />
      <circle cx="22" cy="22" r="17.2" stroke="#9A6719" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.7" />

      {/* Tamil Jathagam Chakram (Dual Intersecting Squares) */}
      <rect
        x="11.5"
        y="11.5"
        width="21"
        height="21"
        rx="2"
        stroke="#9A6719"
        strokeWidth="1.2"
        opacity="0.75"
      />
      <rect
        x="11.5"
        y="11.5"
        width="21"
        height="21"
        rx="2"
        stroke="#9E2A2B"
        strokeWidth="1.2"
        opacity="0.85"
        transform="rotate(45 22 22)"
      />

      {/* Sacred Tamil Vel Crown Tip */}
      <path
        d="M22 4.5C23.5 7.4 24.4 9.1 22 11.4C19.6 9.1 20.5 7.4 22 4.5Z"
        fill="#9E2A2B"
      />

      {/* Authentic Tamil Sacred Syllable ௐ (Tamil Om) */}
      <text
        x="22"
        y="26.5"
        textAnchor="middle"
        fill="#9E2A2B"
        fontSize="14.5"
        fontWeight="700"
        style={{ fontFamily: '"Noto Sans Tamil", sans-serif' }}
      >
        ௐ
      </text>
    </svg>
  );
}
