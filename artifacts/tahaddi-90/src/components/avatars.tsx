import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export const AVATAR_KEYS = ["crown", "falcon", "star", "hex", "bolt", "diamond", "orbit", "shield"] as const;
export const AVATAR_NAMES: Record<string, string> = {
  crown: "التاج",
  falcon: "الصقر",
  star: "النجمة",
  hex: "السداسي",
  bolt: "البرق",
  diamond: "الماسة",
  orbit: "المدار",
  shield: "الدرع",
};

const BG: Record<string, [string, string]> = {
  crown: ["#4b1d78", "#1a0830"],
  falcon: ["#5a2a12", "#1c0a06"],
  star: ["#2b1a6e", "#0e0828"],
  hex: ["#164a52", "#06191c"],
  bolt: ["#6b1d4c", "#22071a"],
  diamond: ["#1f3a7a", "#0a1230"],
  orbit: ["#3d1466", "#12051f"],
  shield: ["#4a3a10", "#171204"],
};

function Glyph({ k }: { k: string }) {
  const g = "url(#av-gold)";
  switch (k) {
    case "crown":
      return <path d="M18 42 L14 22 L24 30 L32 16 L40 30 L50 22 L46 42 Z M18 46 H46 V50 H18 Z" fill={g} />;
    case "falcon":
      return <path d="M12 30 C22 20 30 18 40 20 L52 16 L46 26 C48 34 42 44 30 48 L26 40 L18 42 L22 34 Z" fill={g} />;
    case "star":
      return <path d="M32 12 L37.5 26 L52 26.5 L40.5 35.5 L44.5 50 L32 41.5 L19.5 50 L23.5 35.5 L12 26.5 L26.5 26 Z" fill={g} />;
    case "hex":
      return (
        <g fill="none" stroke={g} strokeWidth="3.5">
          <path d="M32 12 L49 22 V42 L32 52 L15 42 V22 Z" />
          <path d="M32 22 L40.5 27 V37 L32 42 L23.5 37 V27 Z" fill={g} />
        </g>
      );
    case "bolt":
      return <path d="M36 10 L18 36 H30 L26 54 L46 26 H34 Z" fill={g} />;
    case "diamond":
      return (
        <g fill={g}>
          <path d="M20 24 L26 16 H38 L44 24 L32 50 Z" />
          <path d="M20 24 H44" stroke="#1a0830" strokeWidth="1.5" />
        </g>
      );
    case "orbit":
      return (
        <g fill="none" stroke={g} strokeWidth="3">
          <ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-30 32 32)" />
          <ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(30 32 32)" />
          <circle cx="32" cy="32" r="5" fill={g} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M32 10 L50 17 V31 C50 42 42 50 32 54 C22 50 14 42 14 31 V17 Z" fill={g} />
          <path d="M32 20 V44 M22 30 H42" stroke="#171204" strokeWidth="3" />
        </g>
      );
  }
}

export function PlayerAvatar({ avatar, size = 44, className, ring }: { avatar?: string | null; size?: number; className?: string; ring?: boolean }) {
  const { t } = useLanguage();
  const k = avatar && BG[avatar] ? avatar : "crown";
  const [a, b] = BG[k];
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn("shrink-0 rounded-2xl", ring && "ring-2 ring-primary/70 ring-offset-2 ring-offset-background", className)}
      data-testid={`img-avatar-${k}`}
      aria-label={t(AVATAR_NAMES[k])}
    >
      <defs>
        <linearGradient id="av-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a3" />
          <stop offset=".55" stopColor="#f2b632" />
          <stop offset="1" stopColor="#a8701a" />
        </linearGradient>
        <radialGradient id={`av-bg-${k}`} cx=".5" cy=".3" r=".9">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#av-bg-${k})`} />
      <rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="#f2b632" strokeOpacity=".35" />
      <Glyph k={k} />
    </svg>
  );
}

export function AvatarPicker({ value, onChange }: { value: string; onChange: (k: string) => void }) {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-4 gap-2.5">
      {AVATAR_KEYS.map((k) => (
        <button
          type="button"
          key={k}
          onClick={() => onChange(k)}
          data-testid={`button-avatar-${k}`}
          className={cn(
            "flex flex-col items-center gap-1 rounded-2xl p-2 transition-transform active:scale-95",
            value === k ? "bg-primary/15 ring-1 ring-primary" : "hover:bg-white/5",
          )}
        >
          <PlayerAvatar avatar={k} size={48} />
          <span className="text-[11px] text-muted-foreground">{t(AVATAR_NAMES[k])}</span>
        </button>
      ))}
    </div>
  );
}
