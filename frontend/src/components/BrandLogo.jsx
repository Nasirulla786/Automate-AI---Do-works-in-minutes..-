import { useId } from "react";

export default function BrandLogo({ light = false }) {
  const gradientId = `brand-gradient-${useId().replace(/:/g, "")}`;

  return (
    <div className={`brand-logo${light ? " brand-logo-light" : ""}`}>
      <svg
        className="brand-mark"
        viewBox="0 0 42 42"
        role="img"
        aria-label="Automate AI logo"
      >
        <defs>
          <linearGradient id={gradientId} x1="4" y1="4" x2="38" y2="38">
            <stop stopColor="#52e0bd" />
            <stop offset="1" stopColor="#9b86ff" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="38" height="38" rx="13" fill={`url(#${gradientId})`} />
        <path
          d="M12 27.5 21 12l9 15.5h-5.3L21 19.2l-3.7 8.3H12Z"
          fill="#10152b"
        />
        <circle cx="30.5" cy="12" r="3" fill="#fff" />
      </svg>
      <span>Automate <strong>AI</strong></span>
    </div>
  );
}
