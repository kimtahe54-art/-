import { starPath, heartPath } from "./PonyArt";

type P = { size?: number; className?: string };

export function CoinIcon({ size = 20, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id="coinG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2a0" />
          <stop offset="1" stopColor="#ffb52e" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#coinG)" stroke="#b9791a" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="6.6" fill="none" stroke="#e59a1c" strokeWidth="1.2" />
      <path d={heartPath(12, 12, 3.2)} fill="#ff7aa8" stroke="#b9561a" strokeWidth="0.8" />
    </svg>
  );
}

export function CrystalIcon({ size = 20, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id="crG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8f8ff" />
          <stop offset="1" stopColor="#4aa8ff" />
        </linearGradient>
      </defs>
      <path d="M12 1.5L20 9L12 22.5L4 9Z" fill="url(#crG)" stroke="#2a64b8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 9H20M12 1.5L8.6 9L12 22.5L15.4 9Z" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.75" strokeLinejoin="round" />
    </svg>
  );
}

export function RainbowCrystalIcon({ size = 20, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id="rcG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6f8d" />
          <stop offset="0.25" stopColor="#ffc24c" />
          <stop offset="0.5" stopColor="#6fe08a" />
          <stop offset="0.75" stopColor="#4cb8ff" />
          <stop offset="1" stopColor="#b77dff" />
        </linearGradient>
      </defs>
      <path d="M12 1.5L20 9L12 22.5L4 9Z" fill="url(#rcG)" stroke="#6a3fa8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 9H20M12 1.5L8.6 9L12 22.5L15.4 9Z" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.8" strokeLinejoin="round" />
      <path d="M18 2L18.8 3.8L20.6 4.6L18.8 5.4L18 7.2L17.2 5.4L15.4 4.6L17.2 3.8Z" fill="#fff" />
    </svg>
  );
}

export function StarIcon({ size = 16, color = "#ffc233", className }: P & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path d={starPath(12, 12.5, 11)} fill={color} stroke="#b9791a" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function HeartIcon({ size = 16, color = "#ff7aa8", className }: P & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path d={heartPath(12, 12, 8)} fill={color} stroke="#b83a6a" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon({ size = 20, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <rect x="5" y="10" width="14" height="11" rx="3" fill="#b8b4d0" stroke="#6a6684" strokeWidth="1.6" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#6a6684" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.6" fill="#6a6684" />
    </svg>
  );
}

export function CannonIcon({ size = 28, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className}>
      <defs>
        <linearGradient id="cnG" x1="0" y1="0" x2="1" y2="0">
          {["#ff6f8d", "#ffc24c", "#6fe08a", "#4cb8ff", "#b77dff"].map((c, i) => (
            <stop key={c} offset={i / 4} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect x="3" y="12" width="20" height="9" rx="4.5" fill="url(#cnG)" stroke="#5a3f8a" strokeWidth="1.8" transform="rotate(-18 13 16)" />
      <circle cx="9" cy="24" r="5.5" fill="#ffe3f1" stroke="#5a3f8a" strokeWidth="1.8" />
      <path d="M26 6L27 8.4L29.4 9.4L27 10.4L26 12.8L25 10.4L22.6 9.4L25 8.4Z" fill="#fff6a0" stroke="#e0a020" strokeWidth="0.8" />
    </svg>
  );
}

export function WalletIcon({ size = 24, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path d="M12 3L20 12H15V20H9V12H4Z" fill="#9af0b0" stroke="#2a8a5a" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
