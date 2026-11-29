import { useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  Wrench,
  RefreshCcw,
  ChevronDown,
  MessageCircle,
  ArrowRight,
  ExternalLink,
  HelpCircle,
} from "lucide-react";
import {
  STORE_LOCATIONS,
  getRegionalCityBySlug,
  buildAbsoluteUrl,
  buildRegionalPageJsonLd,
  type SeoProductSample,
} from "@contracts/seo";
import { trpc, type ProductWithVariants } from "@/providers/trpc";
import { useShopSettings, waLink, minPrice, sortProducts } from "@/lib/shop";
import { matchesUnitAvailability } from "@/lib/vitrineFilters";
import { createProductShareSlug } from "@/lib/productUrls";
import SEO from "@/components/SEO";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import SeoBreadcrumbs from "@/components/seo/SeoBreadcrumbs";
import RegionalLinksSection from "@/components/seo/RegionalLinksSection";
import NotFound from "./NotFound";

export default function RegionalLanding() {
  const { slug } = useParams<{ slug: string }>();
  const city = getRegionalCityBySlug(slug ?? "");
  const s = useShopSettings();

  const productsQuery = trpc.shop.products.useQuery(undefined, {
    staleTime: 1000 * 30,
    enabled: Boolean(city),
  });

  const displayProducts = useMemo(() => {
    if (!city) return [];
    const list = ((productsQuery.data ?? []) as ProductWithVariants[]).filter((p) =>
      p.variants.some((v) => v.available && (v.quantity ?? 1) > 0),
    );
    const sorted = sortProducts(list, "relevancia");

    if (city.isPhysicalStore) {
      const targetUnit =
        city.slug === "guia-lopes-da-laguna-ms" ? "guia_lopes" : "jardim";
      const unitMatches = sorted.filter((p) =>
        matchesUnitAvailability(p, targetUnit),
      );
      if (unitMatches.length > 0) {
        return unitMatches.slice(0, 8);
      }
    }
    return sorted.slice(0, 8);
  }, [productsQuery.data, city]);

  const productSamples = useMemo<readonly SeoProductSample[]>(
    () =>
      displayProducts.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        imageUrl: p.imageUrl,
        priceCash: minPrice(p),
        url: `/produto/${createProductShareSlug(p.name, p.id)}`,
      })),
    [displayProducts],
  );

  if (!city) {
    return <NotFound />;
  }

  const matchingStore =
    city.slug === "guia-lopes-da-laguna-ms" || city.slug === "nioaque-ms"
      ? STORE_LOCATIONS[1]
      : STORE_LOCATIONS[0];

  const whatsapp =
    matchingStore.key === "guia_lopes"
      ? s.whatsappGll || city.whatsappNumber
      : s.whatsappJardim || city.whatsappNumber;

  const storeAddress =
    matchingStore.key === "guia_lopes"
      ? s.addressGll || `${matchingStore.streetAddress} — ${matchingStore.addressLocality}/${matchingStore.addressRegion}`
      : s.addressJardim || `${matchingStore.streetAddress} — ${matchingStore.addressLocality}/${matchingStore.addressRegion}`;

  const storeMapsUrl =
    matchingStore.key === "guia_lopes"
      ? s.mapsGll || matchingStore.mapsUrl
      : s.mapsJardim || matchingStore.mapsUrl;

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <SEO
        title={city.seoTitle}
        description={city.seoDescription}
        url={buildAbsoluteUrl(city.path)}
        jsonLd={buildRegionalPageJsonLd(city, productSamples)}
      />

      {/* HERO LOCAL */}
      <section className="border-b border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-8">
          <SeoBreadcrumbs
            items={[
              { label: "Início", path: "/" },
              { label: `${city.cityName} - ${city.state}` },
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef5ff] px-3.5 py-1 text-xs font-bold text-[#0066cc]">
                <MapPin className="h-3.5 w-3.5" />
                {city.isPhysicalStore
                  ? `Unidade Física em ${city.cityName} - ${city.state}`
                  : `Atendimento Regional • ${city.cityName} - ${city.state}`}
              </span>

              <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#1d1d1f] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                {city.h1}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
                {city.heroSubtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={waLink(whatsapp, city.whatsappPrefill)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#20ba59]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Falar no WhatsApp ({city.cityName})</span>
                </a>

                <Link
                  to="/#vitrine"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f5f5f7] px-5 py-3.5 text-sm font-semibold text-[#1d1d1f] transition hover:bg-neutral-200/70"
                >
                  <span>Explorar vitrine completa</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* CARD DE INFORMAÇÕES PRÁTICAS */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-neutral-200/90 bg-[#fbfbfd] p-6 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0066cc]">
                  {city.isPhysicalStore ? "Endereço e Retirada" : "Logística e Prazo"}
                </span>
                <h2 className="mt-1 font-display text-lg font-extrabold text-[#1d1d1f]">
                  {city.isPhysicalStore
                    ? `${matchingStore.name}`
                    : `Entrega para ${city.cityName} - ${city.state}`}
                </h2>

                <div className="mt-4 space-y-3 text-xs sm:text-sm text-neutral-700">
                  {city.isPhysicalStore ? (
                    <>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                        <div>
                          <p className="font-semibold text-[#1d1d1f]">{storeAddress}</p>
                          <p className="text-xs text-neutral-500">CEP {matchingStore.postalCode}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                        <p>{matchingStore.hoursSummary}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2.5">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                        <div>
                          <p className="font-semibold text-[#1d1d1f]">{city.deliveryEta}</p>
                          <p className="text-xs text-neutral-500">{city.deliveryMode}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                        <div>
                          <p className="font-semibold text-[#1d1d1f]">
                            Distância: {city.distanceFromJardim} • Rota {city.highwayRoute}
                          </p>
                          <p className="text-xs text-neutral-500">
                            Base de apoio: {storeAddress}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {city.isPhysicalStore && (
                  <a
                    href={storeMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#1d1d1f] transition hover:bg-neutral-50"
                  >
                    <span>Abrir no Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* DIFERENCIAIS LOCAIS */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {city.localHighlights.map((highlight) => (
              <div
                key={highlight}
                className="flex items-start gap-3 rounded-3xl border border-neutral-200/80 bg-[#fbfbfd] p-4"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                <p className="text-xs leading-relaxed text-neutral-700">{highlight}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VITRINE INTEGRADA */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
              Estoque Atualizado
            </span>
            <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
              Aparelhos em Destaque para {city.cityName}
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              {city.deliveryMode} — Pix com desconto ou em até {s.installmentsMax}x no cartão.
            </p>
          </div>
          <Link
            to="/#vitrine"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4 sm:self-auto"
          >
            <span>Ver todos os modelos</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : displayProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {displayProducts.map((p, idx) => (
              <ProductCard
                key={p.id}
                product={p}
                installmentsMax={s.installmentsMax}
                fees={s.fees}
                priority={idx < 4}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-neutral-200/80 bg-white p-8 text-center">
            <p className="font-display text-base font-bold text-[#1d1d1f]">
              Consulte nosso estoque atualizado pelo WhatsApp
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Novos aparelhos chegam toda semana com entrega rápida para {city.cityName} - {city.state}.
            </p>
            <a
              href={waLink(whatsapp, city.whatsappPrefill)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#20ba59]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Consultar estoque agora</span>
            </a>
          </div>
        )}

        {/* SERVIÇOS & TROCA FÁCIL */}
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eef5ff] text-[#0066cc]">
                <Wrench className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#1d1d1f]">
                Assistência Técnica Especializada
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-neutral-600">
                {city.servicesSummary}
              </p>
            </div>
            <Link
              to="/assistencia-tecnica"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4"
            >
              <span>Conhecer serviços e prazos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-100 text-[#1d1d1f]">
                <RefreshCcw className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#1d1d1f]">
                Troca Fácil: seu iPhone usado vale entrada
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-neutral-600">
                Faça a pré-avaliação online em poucos minutos e use o valor do seu aparelho atual para sair de celular novo em {city.cityName}.
              </p>
            </div>
            <Link
              to="/avaliacao"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4"
            >
              <span>Avaliar meu aparelho agora</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ LOCAL */}
      <section className="border-t border-neutral-200/80 bg-[#f5f5f7]">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-neutral-700 shadow-2xs">
              <HelpCircle className="h-3.5 w-3.5 text-[#0066cc]" /> Dúvidas Frequentes
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
              Perguntas sobre Atendimento em {city.cityName}
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {city.faqs.map((faq) => (
              <details
                key={faq.question}
                className="group overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left font-display text-sm font-bold text-[#1d1d1f] transition hover:bg-neutral-50/70 sm:text-base [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#1d1d1f]" />
                </summary>
                <div className="border-t border-neutral-100 px-5 pb-5 pt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RegionalLinksSection currentSlug={city.slug} />
    </div>
  );
}
