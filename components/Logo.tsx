export function LogoIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" rx="26" fill="#0B2A4A" />
      <path
        d="M43 94V28H67a21 21 0 0 1 0 42H43"
        fill="none"
        stroke="#fff"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M62 38l12 11-12 11"
        fill="none"
        stroke="#FF7A1A"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span
      dir="ltr"
      className={`font-sans text-2xl font-extrabold tracking-wider ${
        light ? "text-white" : "text-navy"
      }`}
    >
      PORTE<span className="text-orange">X</span>
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5" aria-label="Portex">
      <LogoIcon />
      <Wordmark />
    </span>
  );
}
