import { useMemo } from "react";
import { Link } from "react-router";
import {
  ShieldCheck,
  Truck,
  Video,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Building2,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import {
  ENVIO_BRASIL_SEO,
  CATEGORY_PAGES,
  SITE_CNPJ,
  buildAbsoluteUrl,
  buildBrasilShippingJsonLd,
  type SeoProductSample,
} from "@contracts/seo";
import { trpc, type ProductWithVariants } from "@/providers/trpc";
import { useShopSettings, waLink, minPrice, sortProducts } from "@/lib/shop";
import { createProductShareSlug } from "@/lib/productUrls";
import SEO from "@/components/SEO";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import SeoBreadcrumbs from "@/components/seo/SeoBreadcrumbs";
import RegionalLinksSection from "@/components/seo/RegionalLinksSection";

const PILLAR_ICONS = [
  ShieldCheck,
  Video,
  Building2,
  ShieldCheck,
  RotateCcw,
  CreditCard,
] as const;

export default function EnvioBrasil() {
  const s = useShopSettings();
  const whatsapp = s.whatsappJardim || s.whatsappGll || "5567992086012";

  const productsQuery = trpc.shop.products.useQuery(undefined, {
    staleTime: 1000 * 30,
  });

  const featuredProducts = useMemo(() => {
    const list = ((productsQuery.data ?? []) as ProductWithVariants[]).filter((p) =>
      p.variants.some((v) => v.available && (v.quantity ?? 1) > 0),
    );
    return sortProducts(list, "relevancia").slice(0, 8);
  }, [productsQuery.data]);

  const productSamples = useMemo<readonly SeoProductSample[]>(
    () =>
      featuredProducts.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        imageUrl: p.imageUrl,
        priceCash: minPrice(p),
        url: `/produto/${createProductShareSlug(p.name, p.id)}`,
      })),
    [featuredProducts],
  );

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <SEO
        title={ENVIO_BRASIL_SEO.seoTitle}
        description={ENVIO_BRASIL_SEO.seoDescription}
        url={buildAbsoluteUrl(ENVIO_BRASIL_SEO.path)}
        jsonLd={buildBrasilShippingJsonLd(productSamples)}
      />

      {/* HERO NACIONAL */}
      <section className="border-b border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-8">
          <SeoBreadcrumbs
            items={[
              { label: "Início", path: "/" },
              { label: "Envio para Todo o Brasil" },
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef5ff] px-3.5 py-1 text-xs font-bold text-[#0066cc]">
                <Truck className="h-3.5 w-3.5" /> Compra Segura para Todo o Brasil • CNPJ {SITE_CNPJ}
              </span>

              <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#1d1d1f] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                {ENVIO_BRASIL_SEO.h1}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                {ENVIO_BRASIL_SEO.heroSubtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={waLink(
                    whatsapp,
                    "Olá! Quero comprar um aparelho com envio segurado para meu estado e receber o vídeo de conferência do IMEI.",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#20ba59]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Cotar frete e pedir vídeo no WhatsApp</span>
                </a>

                <Link
                  to="/#vitrine"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f5f5f7] px-5 py-3.5 text-sm font-semibold text-[#1d1d1f] transition hover:bg-neutral-200/70"
                >
                  <span>Ver todos os produtos</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-neutral-200/90 bg-[#f5f5f7] p-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0066cc]">
                  Transparência Comprovada
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#1d1d1f]">
                  Lojinha do Celular
                </p>
                <ul className="mt-4 space-y-2.5 text-xs text-neutral-700">
                  <li className="flex items-center justify-between border-b border-neutral-200/70 pb-2">
                    <span className="text-neutral-500">CNPJ Ativo</span>
                    <span className="font-mono font-bold text-[#1d1d1f]">{SITE_CNPJ}</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-neutral-200/70 pb-2">
                    <span className="text-neutral-500">Conferência</span>
                    <span className="font-semibold text-[#1d1d1f]">Vídeo + IMEI antes do envio</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-neutral-200/70 pb-2">
                    <span className="text-neutral-500">Direito CDC</span>
                    <span className="font-semibold text-[#1d1d1f]">7 dias após recebimento</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-neutral-500">Pagamento</span>
                    <span className="font-semibold text-[#1d1d1f]">Pix ou até {s.installmentsMax}x</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILARES DE CONFIANÇA */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
            Por que Comprar Conosco
          </span>
          <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
            6 Garantias de Segurança no Envio Nacional
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENVIO_BRASIL_SEO.trustPillars.map((pillar, index) => {
            const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
            return (
              <div
                key={pillar.title}
                className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eef5ff] text-[#0066cc]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#1d1d1f]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* PASSO A PASSO DO ENVIO */}
        <div className="mt-14 rounded-3xl border border-neutral-200/80 bg-white p-6 sm:p-8 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
            Passo a Passo
          </span>
          <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f]">
            Como Funciona Sua Compra à Distância
          </h2>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ENVIO_BRASIL_SEO.shippingSteps.map((step) => (
              <div
                key={step.step}
                className="rounded-2xl border border-neutral-100 bg-[#fbfbfd] p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1d1d1f] font-display text-xs font-bold text-white">
                  {step.step}
                </span>
                <h3 className="mt-3 font-display text-sm font-bold text-[#1d1d1f]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VITRINE DE DESTAQUES */}
      <section className="border-t border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
                Pronta Entrega para Despacho
              </span>
              <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
                Destaques Disponíveis para Todo o Brasil
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORY_PAGES.map((cat) => (
                <Link
                  key={cat.path}
                  to={cat.path}
                  className="rounded-full border border-neutral-200 bg-[#fbfbfd] px-3.5 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          {productsQuery.isLoading ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((p, idx) => (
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
            <div className="mt-6 rounded-3xl border border-neutral-200/80 bg-[#fbfbfd] p-8 text-center">
              <p className="font-display text-base font-bold text-[#1d1d1f]">
                Consulte os aparelhos disponíveis para envio imediato
              </p>
              <a
                href={waLink(
                  whatsapp,
                  "Olá! Quero consultar aparelhos disponíveis para envio segurado para minha cidade.",
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#20ba59]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chamar no WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-neutral-200/80 bg-[#f5f5f7]">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-neutral-700 shadow-2xs">
              <HelpCircle className="h-3.5 w-3.5 text-[#0066cc]" /> Dúvidas sobre Envio
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
              Perguntas Frequentes sobre Compra Online
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {ENVIO_BRASIL_SEO.faqs.map((faq) => (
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

      <RegionalLinksSection currentSlug="envio-para-todo-brasil" />
    </div>
  );
}
