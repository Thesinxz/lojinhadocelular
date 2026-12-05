import type { SeasonalOrnamentKind } from "@contracts/seasonalThemes";

/** Guirlanda natalina minimalista em SVG (pinheiro, laço vermelho, bolinhas e micro-luzinhas quentes). */
export function ChristmasWreathIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="34" r="21" fill="none" stroke="#166534" strokeWidth="11" />
      <circle
        cx="32"
        cy="34"
        r="21"
        fill="none"
        stroke="#14532d"
        strokeWidth="5"
        strokeDasharray="4 3"
      />
      <path d="M32 13 C24 5, 14 9, 19 17 C23 20, 29 17, 32 15 Z" fill="#dc2626" />
      <path d="M32 13 C40 5, 50 9, 45 17 C41 20, 35 17, 32 15 Z" fill="#b91c1c" />
      <path d="M29 16 L24 27 L29 24 L31 16 Z" fill="#dc2626" />
      <path d="M35 16 L40 27 L35 24 L33 16 Z" fill="#b91c1c" />
      <circle cx="32" cy="14" r="3" fill="#991b1b" />
      <circle cx="15" cy="28" r="3.2" fill="#dc2626" />
      <circle cx="16" cy="43" r="3" fill="#eab308" />
      <circle cx="49" cy="28" r="3.2" fill="#eab308" />
      <circle cx="47" cy="44" r="3" fill="#dc2626" />
      <circle cx="32" cy="54" r="2.8" fill="#d97706" />
      <circle cx="22" cy="22" r="1.4" fill="#fef08a" />
      <circle cx="43" cy="22" r="1.4" fill="#fef08a" />
      <circle cx="13" cy="36" r="1.4" fill="#fef08a" />
      <circle cx="51" cy="36" r="1.4" fill="#fef08a" />
      <circle cx="25" cy="51" r="1.4" fill="#fef08a" />
      <circle cx="40" cy="51" r="1.4" fill="#fef08a" />
    </svg>
  );
}

/** Floco de neve cristalino de 6 pontas para selos e detalhes sutis. */
export function SeasonalSnowflakeIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17" />
      <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7.5 10l-1 3M19.5 9.5L16.5 10l1 3" />
    </svg>
  );
}

/** Micro-ornamento discreto correspondente à data comemorativa ativa. */
export function SeasonalOrnamentIcon({
  kind,
  className = "w-4 h-4",
}: {
  kind: SeasonalOrnamentKind;
  className?: string;
}) {
  if (kind === "none") return null;
  if (kind === "wreath") return <ChristmasWreathIcon className={className} />;

  const glyphMap: Record<Exclude<SeasonalOrnamentKind, "none" | "wreath">, { symbol: string; colorClass: string }> = {
    spark: { symbol: "✨", colorClass: "text-amber-300" },
    bolt: { symbol: "⚡", colorClass: "text-amber-400" },
    confetti: { symbol: "🎊", colorClass: "text-violet-400" },
    star: { symbol: "★", colorClass: "text-amber-400" },
    flower: { symbol: "🌸", colorClass: "text-pink-400" },
    heart: { symbol: "♥", colorClass: "text-rose-500" },
    flags: { symbol: "🏮", colorClass: "text-orange-400" },
  };

  const spec = glyphMap[kind];
  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none ${spec.colorClass} ${className}`}
      aria-hidden="true"
    >
      {spec.symbol}
    </span>
  );
}

const WARM_LIGHT_OFFSETS = [8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 94];

/** Fio fino de micro-luzinhas quentes para o topo do Hero e do Modo TV. */
export function HeroWarmLights() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 overflow-hidden"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-3 w-full opacity-35">
        <path
          d="M0 1 Q12 7 25 2 T50 2 T75 2 T100 2"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="0.3"
        />
      </svg>
      {WARM_LIGHT_OFFSETS.map((left, idx) => (
        <span
          key={left}
          className="seasonal-warm-light absolute h-1.5 w-1.5 rounded-full"
          style={{
            left: `${left}%`,
            top: idx % 2 === 0 ? "5px" : "8px",
            background: "#fde68a",
            boxShadow: "0 0 8px 2px rgba(253, 230, 138, 0.65)",
            animationDelay: `${idx * 0.22}s`,
          }}
        />
      ))}
    </div>
  );
}
