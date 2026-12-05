import { useState } from "react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import {
  useShopSettings,
  waLink,
  optimizeImageUrl,
  getImageSrcSet,
} from "@/lib/shop";
import { openWhatsAppModal } from "@/lib/whatsappModal";
import {
  buildOnDemandWhatsAppMessage,
  type OnDemandProductSpec,
} from "@/lib/onDemand";
import type { UnitFilter } from "@/lib/vitrineFilters";

export interface OnDemandCardProps {
  product: OnDemandProductSpec;
  selectedUnit?: UnitFilter;
  defaultCondition?: "Lacrado" | "Seminovo";
  priority?: boolean;
}

export default function OnDemandCard({
  product,
  selectedUnit = "todas",
  defaultCondition = "Lacrado",
  priority = false,
}: OnDemandCardProps) {
  const s = useShopSettings();
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedStorage, setSelectedStorage] = useState(
    () => product.capacities[0] ?? "128GB",
  );
  const [condition, setCondition] = useState<"Lacrado" | "Seminovo">(
    defaultCondition,
  );
  const [imgError, setImgError] = useState(false);

  const activeColor =
    product.colors[selectedColorIndex] ?? product.colors[0];
  const rawImageUrl = activeColor?.imageUrl || product.defaultImageUrl;
  const optimizedUrl = optimizeImageUrl(rawImageUrl, 440, 85);
  const srcSet = getImageSrcSet(rawImageUrl);

  const unitLabel =
    selectedUnit === "jardim"
      ? "Jardim - MS"
      : selectedUnit === "guia_lopes"
        ? "Guia Lopes da Laguna"
        : undefined;

  const message = buildOnDemandWhatsAppMessage({
    model: product.name,
    condition,
    storage: selectedStorage,
    color: activeColor?.name,
    unitLabel,
  });

  const directPhone =
    selectedUnit === "jardim"
      ? s.whatsappJardim || s.whatsappGll || "5567992086012"
      : selectedUnit === "guia_lopes"
        ? s.whatsappGll || s.whatsappJardim || "5567998206533"
        : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-100 bg-white p-3 sm:p-4 shadow-[0_2px_14px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.08)]">
      <div className="relative aspect-[4/5] sm:aspect-square w-full overflow-hidden rounded-2xl bg-[#fbfbfd] border border-neutral-100/60 p-3 pt-9 pb-3 flex items-center justify-center">
        {rawImageUrl && !imgError ? (
          <img
            src={optimizedUrl}
            srcSet={srcSet}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            alt={`${product.name} ${activeColor?.name ?? ""} sob encomenda`}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.09)] transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 py-2">
            {product.name.toLowerCase().includes("duo") ? (
              <div
                aria-hidden="true"
                className="relative flex h-24 w-28 items-stretch overflow-hidden rounded-2xl border border-black/15 shadow-[0_12px_24px_rgba(0,0,0,0.12)] transition-colors duration-300"
                style={{ backgroundColor: activeColor?.hex || "#1d1d1f" }}
              >
                <div className="relative flex-1 border-r border-black/15 p-2">
                  <div className="h-5 w-5 rounded-lg border border-white/25 bg-black/25 backdrop-blur-xs" />
                </div>
                <div className="flex-1 bg-gradient-to-br from-white/15 to-black/15" />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="relative h-28 w-14 rounded-[18px] border border-black/15 p-2 shadow-[0_12px_24px_rgba(0,0,0,0.14)] transition-colors duration-300"
                style={{ backgroundColor: activeColor?.hex || "#1d1d1f" }}
              >
                <div className="h-5 w-5 rounded-md border border-white/25 bg-black/25 backdrop-blur-xs" />
                <div className="absolute inset-x-3 bottom-3 h-4 rounded-full border border-white/15 bg-white/10" />
              </div>
            )}
            <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-neutral-600 shadow-2xs">
              {product.year && product.year >= 2026
                ? "Lançamento 2026"
                : "Sob encomenda"}
            </span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 right-2.5 z-10 flex items-start pointer-events-none">
          <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wide text-neutral-950 shadow-xs">
            Sob encomenda
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            {product.brand}
          </span>

          {product.colors.length > 0 && (
            <div
              className="flex shrink-0 items-center gap-1"
              role="group"
              aria-label={`Cores de ${product.name}`}
            >
              {product.colors.slice(0, 5).map((c, idx) => {
                const isSelected = idx === selectedColorIndex;
                return (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={isSelected}
                    title={c.name}
                    onClick={() => {
                      setImgError(false);
                      setSelectedColorIndex(idx);
                    }}
                    className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                      isSelected
                        ? "border-neutral-900 ring-2 ring-neutral-900/20 scale-110"
                        : "border-neutral-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          )}
        </div>

        <h3 className="mt-1 font-display text-sm sm:text-base font-bold leading-tight text-neutral-900 line-clamp-2">
          {product.name}
        </h3>
        {activeColor?.name && (
          <p className="mt-0.5 truncate text-[11px] font-medium text-neutral-500">
            {activeColor.name}
          </p>
        )}

        <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Condição">
          {(["Lacrado", "Seminovo"] as const).map((cond) => (
            <button
              key={cond}
              type="button"
              aria-pressed={condition === cond}
              onClick={() => setCondition(cond)}
              className={`rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold transition cursor-pointer ${
                condition === cond
                  ? "bg-[#1d1d1f] text-white"
                  : "bg-[#f5f5f7] text-neutral-600 hover:bg-neutral-200/70"
              }`}
            >
              {cond}
            </button>
          ))}
        </div>

        {product.capacities.length > 0 && (
          <div
            className="mt-1.5 flex flex-wrap gap-1"
            role="group"
            aria-label="Capacidade"
          >
            {product.capacities.slice(0, 4).map((cap) => (
              <button
                key={cap}
                type="button"
                aria-pressed={selectedStorage === cap}
                onClick={() => setSelectedStorage(cap)}
                className={`rounded-full border px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold transition cursor-pointer ${
                  selectedStorage === cap
                    ? "border-[#0071e3] bg-[#eef5ff] text-[#0066cc]"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                }`}
              >
                {cap}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3">
          <p className="text-sm sm:text-base font-extrabold text-neutral-900">
            Preço sob consulta
          </p>
          <p className="mt-0.5 text-[11px] text-neutral-500">
            Consulte valor e prazo de chegada
          </p>

          <div className="mt-3">
            {directPhone ? (
              <a
                href={waLink(directPhone, message)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#20ba59] active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-white" />
                <span className="sm:hidden">Encomendar</span>
                <span className="hidden sm:inline">Pedir no WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWhatsAppModal(message)}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#20ba59] active:scale-[0.98] cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-white" />
                <span className="sm:hidden">Encomendar</span>
                <span className="hidden sm:inline">Pedir no WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
