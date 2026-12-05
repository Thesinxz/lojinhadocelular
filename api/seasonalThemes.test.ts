import { describe, it, expect } from "vitest";
import {
  SEASONAL_THEMES,
  computeEasterDate,
  detectAutomaticSeasonalThemeId,
  normalizeSeasonalIntensity,
  normalizeSeasonalThemeMode,
  resolveActiveSeasonalTheme,
  sanitizeSeasonalCustomBadge,
} from "../contracts/seasonalThemes";
import { SETTING_KEYS } from "../contracts/types";
import { PUBLIC_SETTING_KEYS } from "./shop";

describe("Temas Sazonais & Datas Especiais", () => {
  it("deve possuir os 12 temas com IDs e nomes únicos", () => {
    expect(SEASONAL_THEMES).toHaveLength(12);
    const ids = new Set(SEASONAL_THEMES.map((t) => t.id));
    const names = new Set(SEASONAL_THEMES.map((t) => t.name));
    expect(ids.size).toBe(12);
    expect(names.size).toBe(12);
    expect(ids.has("natal")).toBe(true);
    expect(ids.has("padrao")).toBe(true);
    expect(ids.has("pascoa")).toBe(true);
  });

  it("deve calcular corretamente o domingo de Páscoa para 2025, 2026 e 2027", () => {
    expect(computeEasterDate(2025)).toEqual({ month: 4, day: 20 });
    expect(computeEasterDate(2026)).toEqual({ month: 4, day: 5 });
    expect(computeEasterDate(2027)).toEqual({ month: 3, day: 28 });
  });

  it("deve detectar automaticamente as datas comemorativas no fuso de MS", () => {
    // 16:00Z = 12:00 em Campo Grande (UTC-4)
    expect(detectAutomaticSeasonalThemeId(new Date("2026-12-05T16:00:00Z"))).toBe("natal");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-12-25T16:00:00Z"))).toBe("natal");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-12-31T16:00:00Z"))).toBe("ano_novo");
    expect(detectAutomaticSeasonalThemeId(new Date("2027-01-02T16:00:00Z"))).toBe("ano_novo");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-02-17T16:00:00Z"))).toBe("carnaval");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-03-15T16:00:00Z"))).toBe("consumidor");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-04-03T16:00:00Z"))).toBe("pascoa");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-05-10T16:00:00Z"))).toBe("maes");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-06-12T16:00:00Z"))).toBe("namorados");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-06-24T16:00:00Z"))).toBe("sao_joao");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-08-09T16:00:00Z"))).toBe("pais");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-10-12T16:00:00Z"))).toBe("criancas");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-11-27T16:00:00Z"))).toBe("black_friday");
    expect(detectAutomaticSeasonalThemeId(new Date("2026-07-20T16:00:00Z"))).toBe("padrao");
  });

  it("deve respeitar modo manual, modo automático, selo customizado e fallbacks seguros", () => {
    expect(normalizeSeasonalThemeMode("auto")).toBe("auto");
    expect(normalizeSeasonalThemeMode("INEXISTENTE")).toBe("natal");
    expect(normalizeSeasonalIntensity("MEDIA")).toBe("media");
    expect(normalizeSeasonalIntensity("qualquer")).toBe("suave");
    expect(sanitizeSeasonalCustomBadge("   Natal   Lojinha   ")).toBe("Natal Lojinha");

    const manualPadrao = resolveActiveSeasonalTheme(
      { mode: "padrao", intensity: "suave", customBadge: "Ignorado no padrão" },
      new Date("2026-12-05T16:00:00Z"),
    );
    expect(manualPadrao.theme.id).toBe("padrao");
    expect(manualPadrao.heroBadgeText).toBe("");
    expect(manualPadrao.cardBadgeText).toBe("");

    const autoMaes = resolveActiveSeasonalTheme(
      { mode: "auto", intensity: "media", customBadge: "Mês das Mães" },
      new Date("2026-05-05T16:00:00Z"),
    );
    expect(autoMaes.isAuto).toBe(true);
    expect(autoMaes.theme.id).toBe("maes");
    expect(autoMaes.intensity).toBe("media");
    expect(autoMaes.cardBadgeText).toBe("Mês das Mães");
    expect(autoMaes.heroBadgeText).toContain("Mês das Mães");
  });

  it("deve expor as 3 chaves de tema sazonal nas configurações públicas da loja", () => {
    expect(PUBLIC_SETTING_KEYS).toContain(SETTING_KEYS.seasonalThemeMode);
    expect(PUBLIC_SETTING_KEYS).toContain(SETTING_KEYS.seasonalThemeIntensity);
    expect(PUBLIC_SETTING_KEYS).toContain(SETTING_KEYS.seasonalThemeCustomBadge);
  });
});
