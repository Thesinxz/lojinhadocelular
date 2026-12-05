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
  layout?: "grid" | "list";
}

export default function OnDemandCard({
  product,
  selectedUnit = "todas",
  defaultCondition = "Lacrado",
  priority = false,
  layout = "grid",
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

  if (layout === "list") {
    return (
      <article className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-neutral-100 bg-white p-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#fbfbfd] border border-neutral-100/60 p-1.5 pt-5 flex items-center justify-center">
          {rawImageUrl && !imgError ? (
            <img
              src={optimizedUrl}
              srcSet={srcSet}
              sizes="96px"
              alt={`${product.name} ${activeColor?.name ?? ""} sob encomenda`}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-14 w-9 rounded-lg border border-black/15"
              style={{ backgroundColor: activeColor?.hex || "#1d1d1f" }}
            />
          )}

          <div className="absolute left-1.5 top-1.5 z-10 pointer-events-none">
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-neutral-950">
              Encomenda
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col min-w-0 gap-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold leading-snug text-neutral-900 truncate">
              {product.name}
            </h3>
            {product.colors.length > 0 && (
              <div
                className="flex shrink-0 items-center gap-1"
                role="group"
                aria-label={`Cores de ${product.name}`}
              >
                {product.colors.slice(0, 4).map((c, idx) => {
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
                      className={`h-3.5 w-3.5 rounded-full border transition cursor-pointer ${
                        isSelected
                          ? "border-neutral-900 ring-1 ring-neutral-900/25 scale-110"
                          : "border-neutral-300"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {(["Lacrado", "Seminovo"] as const).map((cond) => (
              <button
                key={cond}
                type="button"
                aria-pressed={condition === cond}
                onClick={() => setCondition(cond)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  condition === cond
                    ? "bg-[#1d1d1f] text-white"
                    : "bg-[#f5f5f7] text-neutral-600"
                }`}
              >
                {cond}
              </button>
            ))}
            {product.capacities.slice(0, 3).map((cap) => (
              <button
                key={cap}
                type="button"
                aria-pressed={selectedStorage === cap}
                onClick={() => setSelectedStorage(cap)}
                className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  selectedStorage === cap
                    ? "border-[#0071e3] bg-[#eef5ff] text-[#0066cc]"
                    : "border-neutral-200 bg-white text-neutral-600"
                }`}
              >
                {cap}
              </button>
            ))}
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-neutral-900">
                Preço sob consulta
              </p>
              {activeColor?.name && (
                <p className="truncate text-[10px] text-neutral-500">
                  {activeColor.name}
                </p>
              )}
            </div>

            {directPhone ? (
              <a
                href={waLink(directPhone, message)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 fill-white" />
                <span>Pedir</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWhatsAppModal(message)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 fill-white" />
                <span>Pedir</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-neutral-100 bg-white p-2.5 sm:p-4 shadow-[0_2px_14px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.08)]">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#fbfbfd] border border-neutral-100/60 p-2 pt-7 pb-2 sm:p-3 sm:pt-9 sm:pb-3 flex items-center justify-center">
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

      <div className="flex flex-1 flex-col pt-2 sm:pt-3">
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

        <h3 className="mt-1 font-display text-[13px] sm:text-base font-bold leading-tight text-neutral-900 line-clamp-2">
          {product.name}
        </h3>
        {activeColor?.name && (
          <p className="mt-0.5 truncate text-[10px] sm:text-[11px] font-medium text-neutral-500">
            {activeColor.name}
          </p>
        )}

        <div className="mt-1.5 sm:mt-2 flex flex-wrap gap-1" role="group" aria-label="Condição">
          {(["Lacrado", "Seminovo"] as const).map((cond) => (
            <button
              key={cond}
              type="button"
              aria-pressed={condition === cond}
              onClick={() => setCondition(cond)}
              className={`rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold transition cursor-pointer ${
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
            className="mt-1 sm:mt-1.5 flex flex-wrap gap-1"
            role="group"
            aria-label="Capacidade"
          >
            {product.capacities.slice(0, 4).map((cap) => (
              <button
                key={cap}
                type="button"
                aria-pressed={selectedStorage === cap}
                onClick={() => setSelectedStorage(cap)}
                className={`rounded-full border px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold transition cursor-pointer ${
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

        <div className="mt-auto pt-2 sm:pt-3">
          <p className="text-xs sm:text-base font-extrabold text-neutral-900">
            Preço sob consulta
          </p>
          <p className="mt-0.5 text-[10px] sm:text-[11px] text-neutral-500">
            Consulte valor e prazo de chegada
          </p>

          <div className="mt-2 sm:mt-3">
            {directPhone ? (
              <a
                href={waLink(directPhone, message)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[34px] sm:min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#20ba59] active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 fill-white" />
                <span className="sm:hidden">Encomendar</span>
                <span className="hidden sm:inline">Pedir no WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWhatsAppModal(message)}
                className="flex min-h-[34px] sm:min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#20ba59] active:scale-[0.98] cursor-pointer"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 fill-white" />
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
