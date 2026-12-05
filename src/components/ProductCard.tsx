import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import {
  Plus,
  Flame,
  BatteryCharging,
  Smartphone,
  Check,
  MessageCircle,
  Scale,
  MapPin,
} from "lucide-react";
import type { ProductWithVariants } from "@/providers/trpc";
import {
  formatBRL,
  installmentFromFees,
  type FeeTable,
} from "@contracts/types";
import {
  minPrice,
  availableColors,
  optimizeImageUrl,
  getImageSrcSet,
} from "@/lib/shop";
import { resolveProductImage } from "@/lib/iphoneCatalog";
import { useCart } from "@/lib/cart";
import { useCompare } from "@/lib/compare";
import { useShopSettings, waLink } from "@/lib/shop";
import { formatCommercialSku } from "@/lib/commercialFormatting";
import { createProductShareSlug } from "@/lib/productUrls";
import { prefetchProductRoute } from "@/lib/routePrefetch";
import { selectProductCardBadges } from "@/lib/vitrineFilters";
import { buildOnDemandWhatsAppMessage } from "@/lib/onDemand";
import { openWhatsAppModal } from "@/lib/whatsappModal";
import {
  getPreferredStoreUnitSnapshot,
  resolveCartUnitFromAvailability,
  setPreferredStoreUnit,
} from "@/lib/storeUnit";
import { useSeasonalTheme } from "@/hooks/useSeasonalTheme";
import {
  ChristmasWreathIcon,
  SeasonalSnowflakeIcon,
} from "./seasonal/SeasonalOrnaments";

export default function ProductCard({
  product,
  installmentsMax,
  fees,
  priority = false,
  layout = "grid",
}: {
  product: ProductWithVariants;
  installmentsMax: number;
  fees: FeeTable;
  priority?: boolean;
  layout?: "grid" | "list";
}) {
  const price = minPrice(product);
  const colors = availableColors(product);
  const interestFreeInstallments = Math.max(1, Math.min(12, installmentsMax));
  const installment12 = price != null
    ? installmentFromFees(price, interestFreeInstallments, fees[String(interestFreeInstallments)] ?? 0)
    : null;

  const rawBattery =
    product.variants.find(v => v.batteryHealth)?.batteryHealth ||
    (product as { batteryHealth?: string | null }).batteryHealth;
  const batteryHealth = rawBattery
    ? rawBattery.includes("%") || isNaN(Number(rawBattery.replace(/\D/g, "")))
      ? rawBattery
      : `${rawBattery.replace(/\D/g, "")}%`
    : null;
  const [isLoaded, setIsLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setIsLoaded(true);
    }
  }, []);

  // Resolve imagem oficial limpa (Apple transparent PNG) caso a imagem do banco seja genérica
  const rawUrl = resolveProductImage(
    product.name,
    product.imageUrl,
    colors[0]?.color
  );
  const optimizedUrl = optimizeImageUrl(rawUrl, 440, 85);
  const srcSet = getImageSrcSet(rawUrl);

  const isSeminovo =
    product.condition === "seminovo" || product.category === "iphone_seminovo";

  const { photoBadges, unitTag } = selectProductCardBadges({
    featured: product.featured,
    isSeminovo,
    unitAvailability: product.unitAvailability,
  });

  const { addItem } = useCart();
  const compare = useCompare();
  const inCompare = compare.has(product.id);
  const shop = useShopSettings();
  const unitWhatsapp =
    product.unitAvailability === "guia_lopes"
      ? shop.whatsappGll || shop.whatsappJardim || "5567998206533"
      : product.unitAvailability === "jardim"
        ? shop.whatsappJardim || shop.whatsappGll || "5567992086012"
        : null;
  const unavailableMessage = buildOnDemandWhatsAppMessage({
    model: product.name,
  });
  const seasonal = useSeasonalTheme();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (price == null) return;
    const defaultVariant =
      product.variants.find(v => v.available && (v.quantity ?? 1) > 0) ??
      product.variants[0];

    const resolvedUnit = resolveCartUnitFromAvailability(
      (defaultVariant as { unitAvailability?: string | null } | undefined)?.unitAvailability ??
        product.unitAvailability,
      getPreferredStoreUnitSnapshot()
    );
    setPreferredStoreUnit(resolvedUnit);

    const conditionLabel =
      product.condition === "lacrado" || defaultVariant?.condition === "lacrado"
        ? "Lacrado"
        : "Seminovo";

    const productCode =
      typeof product.id === "number"
        ? `B${product.id + 1600}`
        : `B${String(product.id || "1000")
            .slice(0, 8)
            .toUpperCase()}`;

    const sku = formatCommercialSku(defaultVariant?.sku || productCode);
    const cartItemId = `${product.id}-${defaultVariant?.id ?? "default"}-${defaultVariant?.storage ?? "default"}`;

    addItem({
      id: cartItemId,
      productId: product.id,
      variantId: defaultVariant?.id,
      name: product.name,
      color: defaultVariant?.color || colors[0]?.color || "",
      storage: defaultVariant?.storage || "",
      condition: conditionLabel,
      sku,
      price: price,
      imageUrl: rawUrl || product.imageUrl || "",
    });
  };

  if (layout === "list") {
    return (
      <Link
        to={`/produto/${createProductShareSlug(product.name, product.id)}`}
        onMouseEnter={prefetchProductRoute}
        onFocus={prefetchProductRoute}
        onTouchStart={prefetchProductRoute}
        className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-neutral-100 bg-white p-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition active:scale-[0.99]"
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#fbfbfd] border border-neutral-100/60 p-1.5 pt-5 flex items-center justify-center">
          {!isLoaded && rawUrl && !imgError && (
            <div className="absolute inset-0 animate-pulse bg-neutral-100" />
          )}
          {rawUrl && !imgError ? (
            <img
              ref={imgRef}
              src={optimizedUrl}
              srcSet={srcSet}
              sizes="96px"
              alt={`${product.name} ${isSeminovo ? "Seminovo com Garantia" : "Lacrado na Caixa"} - Loja de Celular Jardim MS`}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              onLoad={() => setIsLoaded(true)}
              onError={() => setImgError(true)}
              className={`h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)] ${
                isLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <Smartphone className="h-8 w-8 text-neutral-300" strokeWidth={1.5} />
          )}

          {photoBadges[0] && (
            <div className="absolute left-1.5 top-1.5 z-10 pointer-events-none">
              {photoBadges[0].kind === "promo" ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#ff3b30] px-1.5 py-0.5 text-[8px] font-black uppercase text-white">
                  <Flame className="h-2.5 w-2.5 fill-white" />
                  {photoBadges[0].label}
                </span>
              ) : isSeminovo ? (
                <span className="rounded-full border border-neutral-200 bg-white/95 px-1.5 py-0.5 text-[8px] font-semibold text-neutral-800">
                  {photoBadges[0].label}
                </span>
              ) : (
                <span className="rounded-full bg-[#1d1d1f] px-1.5 py-0.5 text-[8px] font-semibold text-white">
                  {photoBadges[0].label}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                {product.brand}
              </span>
              {unitTag && (
                <span
                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                    unitTag === "Guia Lopes"
                      ? "bg-amber-50 text-amber-700 border border-amber-200/80"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                  }`}
                >
                  <MapPin className="h-2.5 w-2.5" />
                  <span>{unitTag}</span>
                </span>
              )}
              {isSeminovo && batteryHealth && (
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-neutral-500 font-medium">
                  <BatteryCharging className="h-3 w-3 text-neutral-400" />
                  <span>{batteryHealth}</span>
                </span>
              )}
            </div>
            {colors.length > 0 && (
              <div className="flex shrink-0 items-center gap-1">
                {colors.slice(0, 3).map((c) => (
                  <span
                    key={c.color}
                    title={c.color}
                    className="h-2 w-2 rounded-full border border-neutral-300"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <h3 className="mt-0.5 font-display text-sm font-bold leading-snug text-neutral-900 line-clamp-1">
            {product.name}
          </h3>

          <div className="mt-2 flex items-end justify-between gap-2">
            <div className="min-w-0">
              {price != null ? (
                <>
                  <span className="block text-base font-black tracking-tight text-neutral-950 leading-none">
                    {formatBRL(price)}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-neutral-500">
                    Pix · ou {interestFreeInstallments}x de {formatBRL(installment12 ?? 0)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-neutral-400 font-medium">
                  Indisponível no momento
                </span>
              )}
            </div>

            {price == null ? (
              unitWhatsapp ? (
                <a
                  href={waLink(unitWhatsapp, unavailableMessage)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Encomendar</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openWhatsAppModal(unavailableMessage);
                  }}
                  className="shrink-0 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Encomendar</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                className="shrink-0 rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Sacola</span>
              </button>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/produto/${createProductShareSlug(product.name, product.id)}`}
      onMouseEnter={prefetchProductRoute}
      onFocus={prefetchProductRoute}
      onTouchStart={prefetchProductRoute}
      className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-neutral-100 bg-white p-2.5 sm:p-4 shadow-[0_2px_14px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(0,0,0,0.09)] active:scale-[0.99]"
    >
      {/* Container da foto com fundo neutro claro e enquadramento destacado */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#fbfbfd] border border-neutral-100/60 p-2 pt-7 pb-2 sm:p-3 sm:pt-9 sm:pb-3 flex items-center justify-center">
        {!isLoaded && rawUrl && !imgError && (
          <div className="absolute inset-0 animate-pulse bg-neutral-100" />
        )}
        {rawUrl && !imgError ? (
          <img
            ref={imgRef}
            src={optimizedUrl}
            srcSet={srcSet}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            alt={`${product.name} ${isSeminovo ? "Seminovo com Garantia" : "Lacrado na Caixa"} - Loja de Celular Jardim MS`}
            title={`${product.name} na Lojinha do Celular - Pronta Entrega em Jardim e Guia Lopes MS`}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onLoad={() => setIsLoaded(true)}
            onError={() => setImgError(true)}
            className={`h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.09)] transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_14px_24px_rgba(0,0,0,0.14)] ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-neutral-300 gap-1 py-4">
            <Smartphone
              className="h-10 w-10 text-neutral-300"
              strokeWidth={1.5}
            />
            <span className="text-[11px] text-neutral-400 font-medium">
              Foto indisponível
            </span>
          </div>
        )}

        {/* Máximo 2 selos no canto da foto para evitar poluição no mobile */}
        <div className="absolute left-2.5 top-2.5 right-2.5 z-10 flex flex-wrap items-start gap-1 pointer-events-none">
          {photoBadges.map(badge =>
            badge.kind === "promo" ? (
              <span
                key={badge.label}
                className="inline-flex items-center gap-1 rounded-full bg-[#ff3b30] px-2.5 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wide text-white shadow-xs animate-in fade-in"
              >
                {seasonal.theme.id === "natal" ? (
                  <SeasonalSnowflakeIcon className="h-3 w-3 text-sky-100" />
                ) : (
                  <Flame className="h-3 w-3 fill-white" />
                )}
                {seasonal.theme.id !== "padrao" && seasonal.cardBadgeText
                  ? seasonal.cardBadgeText
                  : badge.label}
              </span>
            ) : isSeminovo ? (
              <span
                key={badge.label}
                className="rounded-full border border-neutral-200 bg-white/95 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-neutral-800 shadow-xs backdrop-blur-sm"
              >
                {badge.label}
              </span>
            ) : (
              <span
                key={badge.label}
                className="rounded-full bg-[#1d1d1f] px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-white shadow-xs"
              >
                {badge.label}
              </span>
            )
          )}
        </div>
        {seasonal.theme.id === "natal" && (
          <span
            className="pointer-events-none absolute right-2.5 top-2.5 z-10 opacity-85"
            aria-hidden="true"
          >
            <ChristmasWreathIcon className="h-5 w-5" />
          </span>
        )}
      </div>

      {/* Conteúdo do Card */}
      <div className="flex flex-1 flex-col pt-2 sm:pt-3">
        {/* Marca, Unidade & Paleta de Cores */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              {product.brand}
            </span>
            {unitTag && (
              <span
                className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                  unitTag === "Guia Lopes"
                    ? "bg-amber-50 text-amber-700 border border-amber-200/80"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                }`}
              >
                <MapPin className="h-2.5 w-2.5" />
                <span>{unitTag}</span>
              </span>
            )}
          </div>
          {colors.length > 0 && (
            <div className="flex shrink-0 items-center gap-1">
              {colors.slice(0, 4).map(c => (
                <span
                  key={c.color}
                  title={c.color}
                  className="h-2.5 w-2.5 rounded-full border border-neutral-300 shadow-xs"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Nome do Produto */}
        <h3 className="mt-1 font-display text-[13px] sm:text-base font-bold leading-tight text-neutral-900 line-clamp-2 min-h-[2.1rem] sm:min-h-[2.5rem]">
          {product.name}
        </h3>

        {/* Saúde da bateria (caso seminovo) */}
        {isSeminovo && batteryHealth && (
          <div className="mt-1 flex items-center gap-1 text-[11px] sm:text-xs text-neutral-500 font-medium">
            <BatteryCharging className="h-3.5 w-3.5 text-neutral-400" />
            <span>Bateria {batteryHealth}</span>
          </div>
        )}

        {/* Bloco de Preço */}
        <div className="mt-auto pt-2 sm:pt-3">
          {price != null ? (
            <>
              <div>
                <span className="text-base sm:text-2xl font-black tracking-tight text-neutral-950">
                  {formatBRL(price)}
                </span>
              </div>
              <p className="mt-0.5 text-[10px] sm:text-[11px] text-neutral-500">
                à vista no Pix
                <span className="hidden sm:inline"> · 12% de desconto aplicado</span>
              </p>
              <p className="mt-0.5 text-[10px] sm:text-xs text-neutral-600">
                ou {interestFreeInstallments}x de{" "}
                <span className="font-semibold text-neutral-800">
                  {formatBRL(installment12 ?? 0)}
                </span>{" "}
                sem juros
                {installmentsMax > 12 && (
                  <span className="hidden sm:inline"> · acima de 12x, com juros</span>
                )}
              </p>
            </>
          ) : (
            <p className="text-xs text-neutral-400 font-medium">
              Indisponível no momento
            </p>
          )}

          {/* CTA Principal + Botão Compacto de Comparar */}
          <div className="mt-2 sm:mt-3 flex items-center gap-1.5">
            {price == null ? (
              unitWhatsapp ? (
                <a
                  href={waLink(unitWhatsapp, unavailableMessage)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="flex-1 min-h-[34px] sm:min-h-[40px] rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white py-1.5 sm:py-2 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                >
                  <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="truncate">Encomendar</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    openWhatsAppModal(unavailableMessage);
                  }}
                  className="flex-1 min-h-[34px] sm:min-h-[40px] rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white py-1.5 sm:py-2 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="truncate">Encomendar</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 min-h-[34px] sm:min-h-[40px] rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white py-1.5 sm:py-2 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.98] shadow-xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="truncate">Sacola</span>
              </button>
            )}
            <button
              type="button"
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                compare.toggle(product.id);
              }}
              disabled={!inCompare && compare.isFull}
              aria-pressed={inCompare}
              aria-label={
                inCompare
                  ? `Remover ${product.name} da comparação`
                  : compare.isFull
                    ? "Máximo de 3 aparelhos na comparação"
                    : `Comparar ${product.name}`
              }
              title={
                inCompare
                  ? "Na comparação"
                  : compare.isFull
                    ? "Máx. 3 aparelhos"
                    : "Comparar"
              }
              className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-40 ${
                inCompare
                  ? "border-[#0071e3] bg-[#eef5ff] text-[#0066cc]"
                  : "border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
              }`}
            >
              {inCompare ? (
                <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              ) : (
                <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
