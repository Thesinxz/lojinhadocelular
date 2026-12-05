import { useMemo } from "react";
import { useLocation } from "react-router";
import {
  normalizeSeasonalIntensity,
  normalizeSeasonalThemeMode,
  resolveActiveSeasonalTheme,
  type ResolvedSeasonalTheme,
} from "@contracts/seasonalThemes";
import { useShopSettings } from "@/lib/shop";

export interface SeasonalThemeState extends ResolvedSeasonalTheme {
  readonly isPreview: boolean;
}

/** Resolve o tema sazonal ativo a partir das configurações da loja (com suporte a `?tema_preview=`). */
export function useSeasonalTheme(): SeasonalThemeState {
  const settings = useShopSettings();
  const location = useLocation();

  return useMemo(() => {
    const params = new URLSearchParams(location.search);
    const previewModeRaw = params.get("tema_preview");
    const previewIntensityRaw = params.get("intensidade_preview");

    const hasModePreview = previewModeRaw !== null && previewModeRaw.trim() !== "";
    const hasIntensityPreview =
      previewIntensityRaw !== null && previewIntensityRaw.trim() !== "";

    const mode = hasModePreview
      ? normalizeSeasonalThemeMode(previewModeRaw)
      : settings.seasonalThemeMode;
    const intensity = hasIntensityPreview
      ? normalizeSeasonalIntensity(previewIntensityRaw)
      : settings.seasonalThemeIntensity;

    const resolved = resolveActiveSeasonalTheme({
      mode,
      intensity,
      customBadge: settings.seasonalThemeCustomBadge,
    });

    return {
      ...resolved,
      isPreview: hasModePreview || hasIntensityPreview,
    };
  }, [
    location.search,
    settings.seasonalThemeMode,
    settings.seasonalThemeIntensity,
    settings.seasonalThemeCustomBadge,
  ]);
}
