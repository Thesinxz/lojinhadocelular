import { ExternalLink, Sparkles } from "lucide-react";
import {
  SEASONAL_THEMES,
  getSeasonalThemeById,
  resolveActiveSeasonalTheme,
  type SeasonalParticleIntensity,
  type SeasonalThemeMode,
} from "@contracts/seasonalThemes";

interface SeasonalThemeSectionProps {
  mode: string;
  intensity: string;
  customBadge: string;
  onChangeMode: (next: SeasonalThemeMode) => void;
  onChangeIntensity: (next: SeasonalParticleIntensity) => void;
  onChangeCustomBadge: (next: string) => void;
}

const INTENSITY_OPTIONS: ReadonlyArray<{
  value: SeasonalParticleIntensity;
  label: string;
}> = [
  { value: "suave", label: "Suave" },
  { value: "media", label: "Média" },
  { value: "off", label: "Desligada" },
];

export default function SeasonalThemeSection({
  mode,
  intensity,
  customBadge,
  onChangeMode,
  onChangeIntensity,
  onChangeCustomBadge,
}: SeasonalThemeSectionProps) {
  const resolved = resolveActiveSeasonalTheme({
    mode,
    intensity,
    customBadge,
  });
  const autoTheme = getSeasonalThemeById(resolved.autoThemeId);
  const previewUrl = `/?tema_preview=${encodeURIComponent(resolved.mode)}&intensidade_preview=${encodeURIComponent(resolved.intensity)}`;

  return (
    <section className="rounded-2xl border border-[#e5e5e7] bg-white p-6 shadow-2xs">
      <div className="flex flex-col gap-3 border-b border-[#e5e5e7] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#1d1d1f]">
            <Sparkles className="h-5 w-5 text-[#0071e3]" />
            Tema Sazonal &amp; Datas Especiais
          </h3>
          <p className="mt-1 text-xs text-[#6e6e73]">
            Mantém 100% das cores originais da loja e aplica partículas suaves em tela inteira e detalhes discretos na loja pública, Modo TV e Troca Fácil. O painel /admin permanece sempre neutro.
          </p>
        </div>

        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#d2d2d7] bg-[#fbfbfd] px-3.5 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:bg-[#f5f5f7] sm:self-auto"
        >
          <span>Pré-visualizar na loja</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#6e6e73]" />
        </a>
      </div>

      {/* Modo Automático vs Manual + Intensidade */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#e5e5e7] bg-[#fbfbfd] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1d1d1f]">Modo de ativação</span>
            <button
              type="button"
              onClick={() => onChangeMode(resolved.isAuto ? resolved.theme.id : "auto")}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                resolved.isAuto
                  ? "bg-[#1d1d1f] text-white"
                  : "border border-[#d2d2d7] bg-white text-[#1d1d1f] hover:bg-[#f5f5f7]"
              }`}
            >
              {resolved.isAuto ? "Calendário Automático: Ligado" : "Ligar Calendário Automático"}
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#6e6e73]">
            {resolved.isAuto
              ? `No calendário de MS, a data vigente hoje é: ${autoTheme.emoji} ${autoTheme.name}.`
              : `Modo manual ativo: ${resolved.theme.emoji} ${resolved.theme.name} permanece até você trocar. (Hoje no calendário: ${autoTheme.emoji} ${autoTheme.name}.)`}
          </p>
        </div>

        <div className="rounded-xl border border-[#e5e5e7] bg-[#fbfbfd] p-4">
          <span className="block text-xs font-bold text-[#1d1d1f]">
            Intensidade das partículas (neve / brilhos)
          </span>
          <div className="mt-2 inline-flex rounded-lg border border-[#e5e5e7] bg-white p-1">
            {INTENSITY_OPTIONS.map((opt) => {
              const active = resolved.intensity === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeIntensity(opt.value)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-[#1d1d1f] text-white"
                      : "text-[#6e6e73] hover:text-[#1d1d1f]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[#6e6e73]">
            Pausa automaticamente em segundo plano e respeita visitantes com redução de movimento.
          </p>
        </div>
      </div>

      {/* Grade de 12 Temas */}
      <div className="mt-5">
        <span className="block text-xs font-bold text-[#1d1d1f]">
          Escolha um tema manualmente (ou use o Calendário Automático acima)
        </span>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {SEASONAL_THEMES.map((item) => {
            const isSelected = !resolved.isAuto && resolved.theme.id === item.id;
            const isAutoActive = resolved.isAuto && resolved.autoThemeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeMode(item.id)}
                className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-[#0071e3] bg-blue-50/40 ring-2 ring-[#0071e3]/20"
                    : isAutoActive
                      ? "border-[#1d1d1f] bg-[#fbfbfd]"
                      : "border-[#e5e5e7] bg-white hover:bg-[#fbfbfd]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#1d1d1f]">
                    {item.emoji} {item.name}
                  </span>
                </div>
                <span className="mt-1 block text-[11px] text-[#6e6e73]">
                  {item.periodLabel}
                </span>
                {(isSelected || isAutoActive) && (
                  <span className="mt-1.5 inline-block rounded-full bg-[#1d1d1f] px-2 py-0.5 text-[10px] font-bold text-white">
                    {isSelected ? "Selecionado" : "Ativo pelo calendário"}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Texto Opcional do Selo */}
      <div className="mt-5 rounded-xl border border-[#e5e5e7] bg-[#fbfbfd] p-4">
        <label className="block">
          <span className="block text-xs font-bold text-[#1d1d1f]">
            Texto opcional do selo da campanha (deixe vazio para usar o padrão da data)
          </span>
          <input
            type="text"
            maxLength={60}
            value={customBadge}
            onChange={(e) => onChangeCustomBadge(e.target.value)}
            placeholder={resolved.theme.cardBadgeText || "Ex.: Especial de Natal"}
            className="mt-2 w-full rounded-xl border border-[#e5e5e7] bg-white px-4 py-2.5 text-sm font-medium text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/15"
          />
        </label>
        <p className="mt-1.5 text-[11px] text-[#6e6e73]">
          Aparece no selo discreto do Hero e nos destaques da vitrine quando uma data comemorativa está ativa.
        </p>
      </div>
    </section>
  );
}
