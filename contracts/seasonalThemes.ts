export type SeasonalThemeId =
  | "padrao"
  | "natal"
  | "ano_novo"
  | "carnaval"
  | "consumidor"
  | "pascoa"
  | "maes"
  | "namorados"
  | "sao_joao"
  | "pais"
  | "criancas"
  | "black_friday";

export type SeasonalThemeMode = "auto" | SeasonalThemeId;

export type SeasonalParticleIntensity = "suave" | "media" | "off";

export type SeasonalParticleKind =
  | "none"
  | "snow"
  | "sparkles"
  | "gold_dust"
  | "confetti"
  | "petals"
  | "hearts"
  | "embers";

export type SeasonalOrnamentKind =
  | "none"
  | "wreath"
  | "spark"
  | "bolt"
  | "confetti"
  | "star"
  | "flower"
  | "heart"
  | "flags";

export interface SeasonalThemeDefinition {
  readonly id: SeasonalThemeId;
  readonly name: string;
  readonly shortLabel: string;
  readonly emoji: string;
  readonly periodLabel: string;
  readonly particle: SeasonalParticleKind;
  readonly ornament: SeasonalOrnamentKind;
  readonly heroLights: boolean;
  readonly heroBadgeText: string;
  readonly cardBadgeText: string;
}

export const SEASONAL_DEFAULT_MODE: SeasonalThemeMode = "natal";
export const SEASONAL_DEFAULT_INTENSITY: SeasonalParticleIntensity = "suave";

export const SEASONAL_THEMES: readonly SeasonalThemeDefinition[] = [
  {
    id: "natal",
    name: "Natal",
    shortLabel: "Natal",
    emoji: "❄️",
    periodLabel: "01/12 a 26/12",
    particle: "snow",
    ornament: "wreath",
    heroLights: true,
    heroBadgeText: "Especial de Natal • Pronta entrega em MS e envio para todo o Brasil",
    cardBadgeText: "Especial de Natal",
  },
  {
    id: "padrao",
    name: "Padrão (Sem efeito)",
    shortLabel: "Padrão",
    emoji: "📱",
    periodLabel: "Dias normais",
    particle: "none",
    ornament: "none",
    heroLights: false,
    heroBadgeText: "",
    cardBadgeText: "",
  },
  {
    id: "ano_novo",
    name: "Ano Novo / Réveillon",
    shortLabel: "Ano Novo",
    emoji: "✨",
    periodLabel: "27/12 a 05/01",
    particle: "sparkles",
    ornament: "spark",
    heroLights: true,
    heroBadgeText: "Ano Novo Lojinha • Garantia de até 1 ano e condições no Pix",
    cardBadgeText: "Ano Novo",
  },
  {
    id: "black_friday",
    name: "Black Friday",
    shortLabel: "Black Friday",
    emoji: "⚡",
    periodLabel: "Semana da Black Friday (Nov)",
    particle: "gold_dust",
    ornament: "bolt",
    heroLights: false,
    heroBadgeText: "Black Friday Lojinha • Preços especiais no Pix e até 21x",
    cardBadgeText: "Black Friday",
  },
  {
    id: "carnaval",
    name: "Carnaval",
    shortLabel: "Carnaval",
    emoji: "🎊",
    periodLabel: "Carnaval (data móvel)",
    particle: "confetti",
    ornament: "confetti",
    heroLights: false,
    heroBadgeText: "Carnaval Lojinha • Troca de bateria e iPhones à pronta entrega",
    cardBadgeText: "Carnaval",
  },
  {
    id: "consumidor",
    name: "Dia do Consumidor",
    shortLabel: "Consumidor",
    emoji: "🏷️",
    periodLabel: "10/03 a 18/03",
    particle: "sparkles",
    ornament: "star",
    heroLights: false,
    heroBadgeText: "Semana do Consumidor • Procedência e CNPJ 61.874.839/0001-43",
    cardBadgeText: "Semana Consumidor",
  },
  {
    id: "pascoa",
    name: "Páscoa",
    shortLabel: "Páscoa",
    emoji: "🐣",
    periodLabel: "Semana da Páscoa (data móvel)",
    particle: "gold_dust",
    ornament: "star",
    heroLights: false,
    heroBadgeText: "Especial de Páscoa • Presenteie com garantia e procedência",
    cardBadgeText: "Páscoa",
  },
  {
    id: "maes",
    name: "Dia das Mães",
    shortLabel: "Dia das Mães",
    emoji: "🌸",
    periodLabel: "01/05 até 2º dom. de maio",
    particle: "petals",
    ornament: "flower",
    heroLights: false,
    heroBadgeText: "Especial Dia das Mães • Transferência de dados grátis na loja",
    cardBadgeText: "Dia das Mães",
  },
  {
    id: "namorados",
    name: "Dia dos Namorados",
    shortLabel: "Namorados",
    emoji: "❤️",
    periodLabel: "01/06 a 13/06",
    particle: "hearts",
    ornament: "heart",
    heroLights: false,
    heroBadgeText: "Dia dos Namorados • Presentes selecionados com até 1 ano de garantia",
    cardBadgeText: "Namorados",
  },
  {
    id: "sao_joao",
    name: "São João / Festa Junina",
    shortLabel: "São João",
    emoji: "🏮",
    periodLabel: "15/06 a 30/06",
    particle: "embers",
    ornament: "flags",
    heroLights: true,
    heroBadgeText: "Arraiá da Lojinha • Ofertas em MS e envio segurado para o Brasil",
    cardBadgeText: "São João",
  },
  {
    id: "pais",
    name: "Dia dos Pais",
    shortLabel: "Dia dos Pais",
    emoji: "✨",
    periodLabel: "01/08 até 2º dom. de agosto",
    particle: "gold_dust",
    ornament: "star",
    heroLights: false,
    heroBadgeText: "Especial Dia dos Pais • Avaliamos seu usado na hora na troca",
    cardBadgeText: "Dia dos Pais",
  },
  {
    id: "criancas",
    name: "Dia das Crianças",
    shortLabel: "Crianças",
    emoji: "⭐",
    periodLabel: "01/10 a 13/10",
    particle: "confetti",
    ornament: "star",
    heroLights: false,
    heroBadgeText: "Dia das Crianças • iPads, Xiaomi, POCO e Realme com garantia",
    cardBadgeText: "Dia das Crianças",
  },
] as const;

const THEME_BY_ID: Readonly<Record<SeasonalThemeId, SeasonalThemeDefinition>> =
  Object.fromEntries(SEASONAL_THEMES.map((theme) => [theme.id, theme])) as Record<
    SeasonalThemeId,
    SeasonalThemeDefinition
  >;

const VALID_THEME_IDS = new Set<string>(SEASONAL_THEMES.map((t) => t.id));

/** Calcula o domingo de Páscoa (mês 1-12 e dia 1-31) pelo algoritmo gregoriano de Meeus. */
export function computeEasterDate(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/** Retorna o dia do mês da N-ésima ocorrência de um dia da semana (0=Dom..6=Sáb). */
export function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number,
): number {
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const offset = (weekday - firstDow + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

/** Extrai ano, mês (1-12) e dia (1-31) no fuso horário oficial de Mato Grosso do Sul. */
export function getMsLocalDateParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
} {
  try {
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Campo_Grande",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
    const [y, m, d] = formatted.split("-").map((part) => Number.parseInt(part, 10));
    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
      return { year: y, month: m, day: d };
    }
  } catch {
    // Fallback para UTC-4 caso Intl/timezone falhe em ambiente restrito
  }
  const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

function toUtcDayNumber(year: number, month: number, day: number): number {
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/** Detecta automaticamente a data comemorativa vigente no calendário de MS. */
export function detectAutomaticSeasonalThemeId(now: Date = new Date()): SeasonalThemeId {
  const { year, month, day } = getMsLocalDateParts(now);
  const currentDay = toUtcDayNumber(year, month, day);

  if (month === 12 && day >= 1 && day <= 26) return "natal";
  if ((month === 12 && day >= 27) || (month === 1 && day <= 5)) return "ano_novo";
  if (month === 3 && day >= 10 && day <= 18) return "consumidor";

  const easter = computeEasterDate(year);
  const easterDay = toUtcDayNumber(year, easter.month, easter.day);
  // Carnaval: de sábado (Páscoa - 50 dias) até quarta-feira de cinzas (Páscoa - 46 dias)
  if (currentDay >= easterDay - 50 && currentDay <= easterDay - 46) return "carnaval";
  // Páscoa: semana santa até domingo de Páscoa
  if (currentDay >= easterDay - 7 && currentDay <= easterDay) return "pascoa";

  // Dia das Mães: 01/05 até 2º domingo de maio
  const mothersSunday = nthWeekdayOfMonth(year, 5, 0, 2);
  if (month === 5 && day >= 1 && day <= mothersSunday) return "maes";

  if (month === 6 && day >= 1 && day <= 13) return "namorados";
  if (month === 6 && day >= 15 && day <= 30) return "sao_joao";

  // Dia dos Pais: 01/08 até 2º domingo de agosto
  const fathersSunday = nthWeekdayOfMonth(year, 8, 0, 2);
  if (month === 8 && day >= 1 && day <= fathersSunday) return "pais";

  if (month === 10 && day >= 1 && day <= 13) return "criancas";

  // Black Friday: 4ª sexta-feira de novembro (janela de 7 dias antes até o domingo seguinte)
  const blackFridayDay = nthWeekdayOfMonth(year, 11, 5, 4);
  const bfUtc = toUtcDayNumber(year, 11, blackFridayDay);
  if (currentDay >= bfUtc - 7 && currentDay <= bfUtc + 2) return "black_friday";

  return "padrao";
}

export function normalizeSeasonalThemeMode(raw: string | undefined | null): SeasonalThemeMode {
  const normalized = (raw ?? "").trim().toLowerCase();
  if (normalized === "auto") return "auto";
  if (VALID_THEME_IDS.has(normalized)) return normalized as SeasonalThemeId;
  return SEASONAL_DEFAULT_MODE;
}

export function normalizeSeasonalIntensity(
  raw: string | undefined | null,
): SeasonalParticleIntensity {
  const normalized = (raw ?? "").trim().toLowerCase();
  if (normalized === "suave" || normalized === "media" || normalized === "off") {
    return normalized;
  }
  return SEASONAL_DEFAULT_INTENSITY;
}

export function sanitizeSeasonalCustomBadge(raw: string | undefined | null): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 60);
}

export function getSeasonalThemeById(id: SeasonalThemeId): SeasonalThemeDefinition {
  return THEME_BY_ID[id] ?? THEME_BY_ID.padrao;
}

export interface ResolvedSeasonalTheme {
  readonly theme: SeasonalThemeDefinition;
  readonly mode: SeasonalThemeMode;
  readonly isAuto: boolean;
  readonly autoThemeId: SeasonalThemeId;
  readonly intensity: SeasonalParticleIntensity;
  readonly customBadge: string;
  readonly heroBadgeText: string;
  readonly cardBadgeText: string;
}

/** Resolve o tema ativo combinando configuração manual/automática, intensidade e texto opcional. */
export function resolveActiveSeasonalTheme(
  input: {
    mode?: string | null;
    intensity?: string | null;
    customBadge?: string | null;
  },
  now: Date = new Date(),
): ResolvedSeasonalTheme {
  const mode = normalizeSeasonalThemeMode(input.mode);
  const intensity = normalizeSeasonalIntensity(input.intensity);
  const customBadge = sanitizeSeasonalCustomBadge(input.customBadge);
  const autoThemeId = detectAutomaticSeasonalThemeId(now);
  const isAuto = mode === "auto";
  const resolvedId: SeasonalThemeId = isAuto ? autoThemeId : mode;
  const theme = getSeasonalThemeById(resolvedId);

  const heroBadgeText =
    theme.id === "padrao"
      ? ""
      : customBadge
        ? `${customBadge} • Pronta entrega em MS e envio para todo o Brasil`
        : theme.heroBadgeText;

  const cardBadgeText =
    theme.id === "padrao" ? "" : customBadge || theme.cardBadgeText;

  return {
    theme,
    mode,
    isAuto,
    autoThemeId,
    intensity,
    customBadge,
    heroBadgeText,
    cardBadgeText,
  };
}
