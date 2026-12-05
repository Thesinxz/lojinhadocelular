import { useMemo } from "react";
import { Link, useLocation } from "react-router";
import {
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  HelpCircle,
  RefreshCcw,
  Truck,
  Wrench,
} from "lucide-react";
import {
  CATEGORY_PAGES,
  getCategoryPageByPath,
  buildAbsoluteUrl,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
  type SeoProductSample,
} from "@contracts/seo";
import { trpc, type ProductWithVariants } from "@/providers/trpc";
import { useShopSettings, minPrice, sortProducts } from "@/lib/shop";
import { createProductShareSlug } from "@/lib/productUrls";
import { openWhatsAppModal } from "@/lib/whatsappModal";
import SEO from "@/components/SEO";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import OrderRequestBanner from "@/components/OrderRequestBanner";
import SeoBreadcrumbs from "@/components/seo/SeoBreadcrumbs";
import RegionalLinksSection from "@/components/seo/RegionalLinksSection";
import NotFound from "./NotFound";

type CategoriaLandingProps = {
  path?: string;
};

export default function CategoriaLanding({ path }: CategoriaLandingProps) {
  const location = useLocation();
  const category = getCategoryPageByPath(path ?? location.pathname);
  const s = useShopSettings();

  const productsQuery = trpc.shop.products.useQuery(undefined, {
    staleTime: 1000 * 30,
    enabled: Boolean(category),
  });

  const filteredProducts = useMemo(() => {
    if (!category) return [];
    const list = ((productsQuery.data ?? []) as ProductWithVariants[]).filter(
      (p) =>
        p.category === category.categoryFilter &&
        p.variants.some((v) => v.available && (v.quantity ?? 1) > 0),
    );
    return sortProducts(list, "relevancia");
  }, [productsQuery.data, category]);

  const productSamples = useMemo<readonly SeoProductSample[]>(
    () =>
      filteredProducts.slice(0, 12).map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        imageUrl: p.imageUrl,
        priceCash: minPrice(p),
        url: `/produto/${createProductShareSlug(p.name, p.id)}`,
      })),
    [filteredProducts],
  );

  if (!category) {
    return <NotFound />;
  }

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <SEO
        title={category.seoTitle}
        description={category.seoDescription}
        url={buildAbsoluteUrl(category.path)}
        jsonLd={[
          buildCollectionPageJsonLd(
            category.seoTitle,
            category.seoDescription,
            category.path,
            productSamples,
          ),
          buildFaqJsonLd(category.faqs),
        ]}
      />

      {/* HERO DA CATEGORIA */}
      <section className="border-b border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:pb-14 sm:pt-8">
          <SeoBreadcrumbs
            items={[
              { label: "Início", path: "/" },
              { label: category.label },
            ]}
          />

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-[#eef5ff] px-3.5 py-1 text-xs font-bold text-[#0066cc]">
              Catálogo Lojinha do Celular
            </span>
            <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#1d1d1f] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              {category.h1}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
              {category.heroSubtitle}
            </p>
          </div>

          {/* NAVEGAÇÃO ENTRE AS 4 CATEGORIAS */}
          <nav
            aria-label="Categorias de produtos"
            className="mt-7 flex flex-wrap items-center gap-2"
          >
            {CATEGORY_PAGES.map((cat) => {
              const isActive = cat.path === category.path;
              return (
                <Link
                  key={cat.path}
                  to={cat.path}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#1d1d1f] text-white shadow-xs"
                      : "border border-neutral-200 bg-[#fbfbfd] text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </nav>

          {/* DESTAQUES DA CATEGORIA */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {category.highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-3xl border border-neutral-200/80 bg-[#fbfbfd] p-4"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
                <p className="text-xs leading-relaxed text-neutral-700">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VITRINE DA CATEGORIA */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-black tracking-tight text-[#1d1d1f]">
              {category.label} Disponíveis
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-500">
              {productsQuery.isLoading
                ? "Carregando aparelhos em estoque..."
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? "item disponível" : "itens disponíveis"
                  } à pronta entrega com envio segurado.`}
            </p>
          </div>
          <Link
            to="/#vitrine"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4 sm:self-auto"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((p, idx) => (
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
          <div className="mt-8 rounded-3xl border border-neutral-200/80 bg-white p-8 text-center sm:p-12 shadow-xs">
            <h3 className="font-display text-lg font-bold text-[#1d1d1f]">
              Estoque em atualização para {category.label}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-neutral-500">
              Recebemos novas remessas toda semana em Jardim e Guia Lopes - MS. Chame nossa equipe no WhatsApp para consultar disponibilidade imediata ou reservar o seu.
            </p>
            <button
              type="button"
              onClick={() =>
                openWhatsAppModal(
                  `Olá! Estou procurando opções de ${category.label} na Lojinha do Celular. O que vocês têm disponível hoje ou conseguem sob encomenda?`,
                )
              }
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#20ba59] cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Consultar / Encomendar no WhatsApp</span>
            </button>
          </div>
        )}

        <div className="mt-10">
          <OrderRequestBanner categoryLabel={category.label} />
        </div>

        {/* LINKS ÚTEIS INTERNOS */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <Link
            to="/envio-para-todo-brasil"
            className="group rounded-3xl border border-neutral-200/80 bg-white p-5 transition hover:border-neutral-300 hover:shadow-xs"
          >
            <Truck className="h-5 w-5 text-[#0066cc]" />
            <h3 className="mt-3 font-display text-sm font-bold text-[#1d1d1f] group-hover:text-[#0066cc]">
              Envio Segurado para Todo o Brasil
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Vídeo do IMEI antes da postagem, seguro integral e 7 dias CDC.
            </p>
          </Link>

          <Link
            to="/avaliacao"
            className="group rounded-3xl border border-neutral-200/80 bg-white p-5 transition hover:border-neutral-300 hover:shadow-xs"
          >
            <RefreshCcw className="h-5 w-5 text-[#1d1d1f]" />
            <h3 className="mt-3 font-display text-sm font-bold text-[#1d1d1f] group-hover:text-[#0066cc]">
              Troca Fácil (Trade-in)
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Use seu iPhone atual como parte do pagamento na compra do novo.
            </p>
          </Link>

          <Link
            to="/assistencia-tecnica"
            className="group rounded-3xl border border-neutral-200/80 bg-white p-5 transition hover:border-neutral-300 hover:shadow-xs"
          >
            <Wrench className="h-5 w-5 text-[#0066cc]" />
            <h3 className="mt-3 font-display text-sm font-bold text-[#1d1d1f] group-hover:text-[#0066cc]">
              Assistência Técnica Especializada
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Troca de tela, bateria e suporte técnico nas unidades físicas.
            </p>
          </Link>
        </div>
      </section>

      {/* FAQ DA CATEGORIA */}
      <section className="border-t border-neutral-200/80 bg-[#f5f5f7]">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-neutral-700 shadow-2xs">
              <HelpCircle className="h-3.5 w-3.5 text-[#0066cc]" /> Perguntas Frequentes
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
              Dúvidas sobre {category.label}
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {category.faqs.map((faq) => (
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

      <RegionalLinksSection />
    </div>
  );
}
