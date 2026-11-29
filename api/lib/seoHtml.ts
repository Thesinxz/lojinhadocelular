import type { Context } from "hono";
import {
  ASSISTENCIA_SEO,
  CATEGORY_PAGES,
  DEFAULT_OG_IMAGE,
  ENVIO_BRASIL_SEO,
  HOME_FAQS,
  HOME_SEO,
  REGIONAL_CITIES,
  SITE_CNPJ,
  SITE_NAME,
  SITE_URL,
  STORE_LOCATIONS,
  buildAbsoluteUrl,
  type CategoryPageSeo,
  type RegionalCitySeo,
  type SeoFaqItem,
  type SeoProductSample,
} from "../../contracts/seo";
import { formatCommercialProductName } from "../../src/lib/commercialFormatting";
import { resolveProductImage } from "../../src/lib/iphoneCatalog";
import { createProductShareSlug } from "../../src/lib/productUrls";
import { DEMO_PRODUCTS } from "../../src/lib/catalogDemo";
import { getErpCatalog } from "../erp/service";
import type { StoreUnitAvailability } from "../erp/types";
import { filterAndSortPublicProducts } from "../shop";
import { env } from "./env";

export interface SeoActiveProduct {
  id: string | number;
  externalId?: string | null;
  slug: string;
  name: string;
  cleanTitle: string;
  brand: string;
  category: string;
  condition: string;
  isLacrado: boolean;
  warranty: string;
  batteryHealth: string | null;
  priceCashCents: number;
  priceText: string;
  commercialDescription: string;
  imageUrl: string;
  available: boolean;
  sku: string;
  unitAvailability?: string | null;
  lastmod: string;
}

type RawVariantLike = {
  sku?: string | null;
  color?: string | null;
  storage?: string | null;
  priceCash?: number | null;
  available?: boolean | null;
  quantity?: number | null;
  warranty?: string | null;
  batteryHealth?: string | null;
  imageUrl?: string | null;
  unitAvailability?: string | null;
  stockJardim?: number;
  stockGuiaLopes?: number;
};

type RawProductLike = {
  id: string | number;
  externalId?: string | null;
  name: string;
  brand?: string | null;
  category: string;
  condition: string;
  imageUrl?: string | null;
  warranty?: string | null;
  batteryHealth?: string | null;
  featured: boolean;
  active?: boolean;
  createdAt?: Date | string | null;
  unitAvailability?: string | null;
  stockJardim?: number;
  stockGuiaLopes?: number;
  variants: RawVariantLike[];
};

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function escapeXml(str: string): string {
  return str.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return char;
    }
  });
}

function firstHeaderValue(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const first = raw.split(",")[0]?.trim();
  return first || fallback;
}

export function getRequestOrigin(c: Context): string {
  const rawProto = firstHeaderValue(c.req.header("x-forwarded-proto"), "https").toLowerCase();
  const proto = rawProto === "http" ? "http" : "https";
  const host = firstHeaderValue(
    c.req.header("x-forwarded-host") || c.req.header("host"),
    "lojinhadocelular.com",
  );
  return `${proto}://${host}`;
}

export function getCanonicalOrigin(c: Context): string {
  const rawProto = firstHeaderValue(c.req.header("x-forwarded-proto"), "https").toLowerCase();
  const proto = rawProto === "http" ? "http" : "https";
  const host = firstHeaderValue(
    c.req.header("x-forwarded-host") || c.req.header("host"),
    "lojinhadocelular.com",
  );
  const hostname = host.split(":")[0]?.toLowerCase() ?? "";

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `${proto}://${host}`;
  }
  if (hostname === "trocafacil.lojinhadocelular.com") {
    return "https://trocafacil.lojinhadocelular.com";
  }
  return SITE_URL;
}

export function formatBrlPrice(priceCashCents: number): string {
  if (!(priceCashCents > 0)) return "";
  return `R$ ${(priceCashCents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function resolveShareSafeProductImage(
  productName: string,
  rawImage: string | null | undefined,
  variantColor?: string | null,
): string {
  let resolved = rawImage?.trim() || "";
  if (
    !resolved ||
    resolved.includes("placeholder") ||
    resolved.includes("unsplash")
  ) {
    resolved = resolveProductImage(
      productName,
      resolved || undefined,
      variantColor ?? undefined,
    );
  }

  if (resolved.startsWith("/") && resolved.toLowerCase().endsWith(".webp")) {
    resolved = `${resolved
      .replace(/^\/images\/iphones\//i, "/images/")
      .replace(/\.webp$/i, ".jpg")}?v=20261024`;
  }

  return resolved || DEFAULT_OG_IMAGE;
}

export function buildCleanProductDescription(params: {
  cleanTitle: string;
  isLacrado: boolean;
  warranty: string;
  batteryHealth?: string | null;
}): string {
  const conditionText = params.isLacrado ? "Lacrado de fábrica" : "Seminovo revisado";
  const batteryPart =
    !params.isLacrado && params.batteryHealth
      ? ` Saúde de bateria ${params.batteryHealth}.`
      : "";
  return `${params.cleanTitle} — ${conditionText} com ${params.warranty}.${batteryPart} Pronta entrega em Jardim e Guia Lopes da Laguna - MS e envio segurado para todo o Brasil pela ${SITE_NAME} (CNPJ ${SITE_CNPJ}).`;
}

function mapRawProductToSeo(p: RawProductLike): SeoActiveProduct {
  const firstVariant = p.variants?.[0];
  const cleanTitle =
    formatCommercialProductName(p.name, firstVariant?.color, firstVariant?.storage) ||
    p.name.trim();
  const canonicalId = p.id || p.externalId || "";
  const slug = createProductShareSlug(cleanTitle, canonicalId);

  const availableVariants = (p.variants || []).filter(
    (v) => v.available !== false && (v.quantity ?? 1) > 0,
  );
  const available = availableVariants.length > 0;

  const availablePrices = availableVariants
    .map((v) => v.priceCash ?? 0)
    .filter((price) => price > 0);
  const allPrices = (p.variants || [])
    .map((v) => v.priceCash ?? 0)
    .filter((price) => price > 0);
  const priceCashCents =
    availablePrices.length > 0
      ? Math.min(...availablePrices)
      : allPrices.length > 0
        ? Math.min(...allPrices)
        : 0;

  const isLacrado =
    p.condition === "lacrado" ||
    p.condition === "novo" ||
    p.category === "iphone_lacrado";
  const warranty =
    p.warranty ||
    firstVariant?.warranty ||
    (isLacrado ? "1 ano de garantia Apple" : "Garantia Lojinha do Celular");

  const rawBattery = p.batteryHealth || firstVariant?.batteryHealth;
  const batteryHealth =
    rawBattery && !/^0(?:%|\.0)?$/.test(String(rawBattery).trim())
      ? String(rawBattery).trim()
      : null;

  const brand =
    (p.brand || "").trim() ||
    (cleanTitle.toLowerCase().includes("iphone") ? "Apple" : "Smartphone");

  const imageUrl = resolveShareSafeProductImage(
    p.name,
    p.imageUrl || firstVariant?.imageUrl,
    firstVariant?.color,
  );

  const createdAt = p.createdAt ? new Date(p.createdAt) : new Date();
  const lastmod = Number.isNaN(createdAt.getTime())
    ? new Date().toISOString().split("T")[0]
    : createdAt.toISOString().split("T")[0];

  return {
    id: p.id,
    externalId: p.externalId ?? null,
    slug,
    name: p.name,
    cleanTitle,
    brand,
    category: p.category || "android",
    condition: isLacrado ? "lacrado" : "seminovo",
    isLacrado,
    warranty,
    batteryHealth,
    priceCashCents,
    priceText: formatBrlPrice(priceCashCents),
    commercialDescription: buildCleanProductDescription({
      cleanTitle,
      isLacrado,
      warranty,
      batteryHealth,
    }),
    imageUrl,
    available,
    sku: firstVariant?.sku || String(canonicalId),
    unitAvailability: p.unitAvailability ?? null,
    lastmod,
  };
}

function sortAndMapProducts(list: RawProductLike[]): SeoActiveProduct[] {
  const sortable = list
    .filter((p) => p.active !== false)
    .map((p) => ({
      ...p,
      brand: p.brand ?? undefined,
      unitAvailability: (p.unitAvailability ?? undefined) as
        | StoreUnitAvailability
        | undefined,
      variants: (p.variants || []).map((v) => ({
        ...v,
        priceCash: v.priceCash ?? 0,
        available: v.available !== false,
        unitAvailability: (v.unitAvailability ?? undefined) as
          | StoreUnitAvailability
          | undefined,
      })),
    }));
  return filterAndSortPublicProducts(sortable).map((p) =>
    mapRawProductToSeo(p as RawProductLike),
  );
}

export async function loadActiveProductsForSeo(): Promise<SeoActiveProduct[]> {
  if (env.erpCatalogEnabled) {
    try {
      const erp = await getErpCatalog();
      if (erp.status === "ok" && erp.products.length > 0) {
        return sortAndMapProducts(erp.products as unknown as RawProductLike[]);
      }
    } catch {
      // Fallback para banco local
    }
  }

  try {
    const { getDb } = await import("../queries/connection");
    const db = getDb();
    const dbProducts = await db.query.products.findMany({
      where: (prod, { eq }) => eq(prod.active, true),
      with: { variants: true },
    });
    if (dbProducts.length > 0) {
      return sortAndMapProducts(dbProducts as unknown as RawProductLike[]);
    }
  } catch {
    // DB local indisponível
  }

  if (!env.erpCatalogEnabled) {
    return sortAndMapProducts(DEMO_PRODUCTS as unknown as RawProductLike[]);
  }

  return [];
}

export function toSeoProductSamples(
  products: readonly SeoActiveProduct[],
  origin: string,
  limit = 12,
): SeoProductSample[] {
  return products.slice(0, limit).map((p) => ({
    id: p.id,
    name: p.cleanTitle,
    brand: p.brand,
    category: p.category,
    imageUrl: buildAbsoluteUrl(p.imageUrl, origin),
    priceCash: p.priceCashCents > 0 ? p.priceCashCents : null,
    url: `/produto/${p.slug}`,
  }));
}

function renderFaqListHtml(faqs: readonly SeoFaqItem[]): string {
  if (faqs.length === 0) return "";
  return `<section aria-label="Perguntas Frequentes">
  <h2>Perguntas Frequentes</h2>
  ${faqs
    .map(
      (faq) => `<details open>
    <summary>${escapeHtml(faq.question)}</summary>
    <p>${escapeHtml(faq.answer)}</p>
  </details>`,
    )
    .join("\n  ")}
</section>`;
}

function renderProductCardsHtml(
  products: readonly SeoActiveProduct[],
  origin: string,
  heading = "Aparelhos Disponíveis",
  limit = 24,
): string {
  const slice = products.slice(0, limit);
  if (slice.length === 0) {
    return `<section>
  <h2>${escapeHtml(heading)}</h2>
  <p>Consulte nossos modelos atualizados em estoque pelo WhatsApp ou navegue pelas categorias.</p>
</section>`;
  }

  return `<section>
  <h2>${escapeHtml(heading)}</h2>
  <ul>
    ${slice
      .map((p) => {
        const href = buildAbsoluteUrl(`/produto/${p.slug}`, origin);
        const badge = p.isLacrado ? "Lacrado" : "Seminovo";
        const priceLabel = p.priceText ? ` — ${p.priceText} no Pix` : "";
        return `<li>
      <article>
        <h3><a href="${escapeHtml(href)}">${escapeHtml(p.cleanTitle)}</a></h3>
        <p>${escapeHtml(badge)} • ${escapeHtml(p.warranty)}${escapeHtml(priceLabel)}</p>
      </article>
    </li>`;
      })
      .join("\n    ")}
  </ul>
</section>`;
}

function renderRegionalLinksHtml(origin: string, excludeSlug?: string): string {
  const cities = excludeSlug
    ? REGIONAL_CITIES.filter((c) => c.slug !== excludeSlug)
    : REGIONAL_CITIES;
  return `<section aria-label="Atendimento Regional em Mato Grosso do Sul">
  <h2>Atendimento Regional em MS</h2>
  <ul>
    ${cities
      .map(
        (city) =>
          `<li><a href="${escapeHtml(buildAbsoluteUrl(city.path, origin))}">${escapeHtml(city.cityName)} - ${escapeHtml(city.state)} (${escapeHtml(city.deliveryEta)})</a></li>`,
      )
      .join("\n    ")}
  </ul>
</section>`;
}

function renderCategoryLinksHtml(origin: string): string {
  return `<nav aria-label="Categorias">
  <h2>Categorias</h2>
  <ul>
    ${CATEGORY_PAGES.map(
      (cat) =>
        `<li><a href="${escapeHtml(buildAbsoluteUrl(cat.path, origin))}">${escapeHtml(cat.label)}</a></li>`,
    ).join("\n    ")}
  </ul>
</nav>`;
}

function formatDisplayPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  const local =
    digits.startsWith("55") && digits.length >= 12 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  return rawPhone;
}

function renderShell(origin: string, mainContent: string): string {
  const storeJardim = STORE_LOCATIONS[0];
  const storeGuia = STORE_LOCATIONS[1];

  return `<div class="sr-only-ssr" data-ssr-fallback="true">
  <header>
    <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">${escapeHtml(SITE_NAME)}</a>
    <nav aria-label="Navegação Principal">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/iphones-lacrados", origin))}">iPhones Lacrados</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/iphones-seminovos", origin))}">iPhones Seminovos</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/celulares-android", origin))}">Celulares Android</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/acessorios", origin))}">Acessórios</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/assistencia-tecnica", origin))}">Assistência Técnica</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/envio-para-todo-brasil", origin))}">Envio para Todo o Brasil</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/avaliacao", origin))}">Troca Fácil</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/privacidade", origin))}">Privacidade</a>
    </nav>
  </header>
  <main>
    ${mainContent}
  </main>
  <footer>
    <section aria-label="Nossas Lojas">
      <h2>Lojas Físicas — ${escapeHtml(SITE_NAME)}</h2>
      <p>CNPJ: ${escapeHtml(SITE_CNPJ)}</p>
      <address>
        <strong>${escapeHtml(storeJardim.name)}</strong>: ${escapeHtml(storeJardim.streetAddress)}, ${escapeHtml(storeJardim.addressLocality)} - ${escapeHtml(storeJardim.addressRegion)}, CEP ${escapeHtml(storeJardim.postalCode)} • Tel/WhatsApp: ${escapeHtml(formatDisplayPhone(storeJardim.telephone))} • ${escapeHtml(storeJardim.hoursSummary)}
      </address>
      <address>
        <strong>${escapeHtml(storeGuia.name)}</strong>: ${escapeHtml(storeGuia.streetAddress)}, ${escapeHtml(storeGuia.addressLocality)} - ${escapeHtml(storeGuia.addressRegion)}, CEP ${escapeHtml(storeGuia.postalCode)} • Tel/WhatsApp: ${escapeHtml(formatDisplayPhone(storeGuia.telephone))} • ${escapeHtml(storeGuia.hoursSummary)}
      </address>
    </section>
    <nav aria-label="Links Institucionais e Regionais">
      <a href="${escapeHtml(buildAbsoluteUrl("/assistencia-tecnica", origin))}">Assistência Técnica</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/envio-para-todo-brasil", origin))}">Envio para Todo o Brasil</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/avaliacao", origin))}">Avaliação Troca Fácil</a>
      <a href="${escapeHtml(buildAbsoluteUrl("/privacidade", origin))}">Política de Privacidade e LGPD</a>
      ${REGIONAL_CITIES.map(
        (c) =>
          `<a href="${escapeHtml(buildAbsoluteUrl(c.path, origin))}">${escapeHtml(c.cityName)} - ${escapeHtml(c.state)}</a>`,
      ).join("\n      ")}
    </nav>
  </footer>
</div>`;
}

export function renderHomeFallbackHtml(
  products: readonly SeoActiveProduct[],
  origin: string,
): string {
  const main = `
    <section>
      <h1>${escapeHtml(HOME_SEO.title)}</h1>
      <p>${escapeHtml(HOME_SEO.description)}</p>
      <p>
        <a href="${escapeHtml(buildAbsoluteUrl("/assistencia-tecnica", origin))}">Assistência Técnica Especializada</a> •
        <a href="${escapeHtml(buildAbsoluteUrl("/envio-para-todo-brasil", origin))}">Envio Segurado para Todo o Brasil</a> •
        <a href="${escapeHtml(buildAbsoluteUrl("/avaliacao", origin))}">Avalie seu Usado no Troca Fácil</a>
      </p>
    </section>
    ${renderCategoryLinksHtml(origin)}
    ${renderProductCardsHtml(products, origin, "Vitrine de iPhones, Celulares e Acessórios", 30)}
    ${renderRegionalLinksHtml(origin)}
    ${renderFaqListHtml(HOME_FAQS)}
  `;
  return renderShell(origin, main);
}

export function renderRegionalFallbackHtml(
  city: RegionalCitySeo,
  products: readonly SeoActiveProduct[],
  origin: string,
): string {
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>${escapeHtml(city.cityName)} - ${escapeHtml(city.state)}</span>
    </nav>
    <section>
      <h1>${escapeHtml(city.h1)}</h1>
      <p>${escapeHtml(city.heroSubtitle)}</p>
      <p>${escapeHtml(city.servicesSummary)}</p>
      <ul>
        <li>Distância: ${escapeHtml(city.distanceFromJardim)}</li>
        <li>Rota / Endereço: ${escapeHtml(city.highwayRoute)}</li>
        <li>Entrega: ${escapeHtml(city.deliveryMode)} (${escapeHtml(city.deliveryEta)})</li>
      </ul>
      <h2>Diferenciais para ${escapeHtml(city.cityName)} - ${escapeHtml(city.state)}</h2>
      <ul>
        ${city.localHighlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n        ")}
      </ul>
    </section>
    ${renderCategoryLinksHtml(origin)}
    ${renderProductCardsHtml(products, origin, `Aparelhos Disponíveis para ${city.cityName} - ${city.state}`, 16)}
    ${renderRegionalLinksHtml(origin, city.slug)}
    ${renderFaqListHtml(city.faqs)}
  `;
  return renderShell(origin, main);
}

export function renderCategoryFallbackHtml(
  categoryPage: CategoryPageSeo,
  products: readonly SeoActiveProduct[],
  origin: string,
): string {
  const filtered = products.filter((p) => p.category === categoryPage.categoryFilter);
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>${escapeHtml(categoryPage.label)}</span>
    </nav>
    <section>
      <h1>${escapeHtml(categoryPage.h1)}</h1>
      <p>${escapeHtml(categoryPage.heroSubtitle)}</p>
      <ul>
        ${categoryPage.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n        ")}
      </ul>
    </section>
    ${renderCategoryLinksHtml(origin)}
    ${renderProductCardsHtml(filtered, origin, categoryPage.label, 30)}
    ${renderRegionalLinksHtml(origin)}
    ${renderFaqListHtml(categoryPage.faqs)}
  `;
  return renderShell(origin, main);
}

export function renderAssistenciaFallbackHtml(origin: string): string {
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>Assistência Técnica</span>
    </nav>
    <section>
      <h1>${escapeHtml(ASSISTENCIA_SEO.h1)}</h1>
      <p>${escapeHtml(ASSISTENCIA_SEO.heroSubtitle)}</p>
      <h2>Serviços de Bancada</h2>
      <ul>
        ${ASSISTENCIA_SEO.services
          .map(
            (service) => `<li>
          <h3>${escapeHtml(service.title)}</h3>
          <p>${escapeHtml(service.description)} (${escapeHtml(service.estimatedTime)} • ${escapeHtml(service.warranty)})</p>
        </li>`,
          )
          .join("\n        ")}
      </ul>
    </section>
    ${renderRegionalLinksHtml(origin)}
    ${renderFaqListHtml(ASSISTENCIA_SEO.faqs)}
  `;
  return renderShell(origin, main);
}

export function renderEnvioBrasilFallbackHtml(
  products: readonly SeoActiveProduct[],
  origin: string,
): string {
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>Envio para Todo o Brasil</span>
    </nav>
    <section>
      <h1>${escapeHtml(ENVIO_BRASIL_SEO.h1)}</h1>
      <p>${escapeHtml(ENVIO_BRASIL_SEO.heroSubtitle)}</p>
      <h2>Por que Comprar com Segurança na ${escapeHtml(SITE_NAME)}</h2>
      <ul>
        ${ENVIO_BRASIL_SEO.trustPillars
          .map(
            (pillar) =>
              `<li><strong>${escapeHtml(pillar.title)}</strong>: ${escapeHtml(pillar.description)}</li>`,
          )
          .join("\n        ")}
      </ul>
      <h2>Como Funciona o Envio</h2>
      <ol>
        ${ENVIO_BRASIL_SEO.shippingSteps
          .map(
            (step) =>
              `<li><strong>${escapeHtml(step.title)}</strong>: ${escapeHtml(step.description)}</li>`,
          )
          .join("\n        ")}
      </ol>
    </section>
    ${renderProductCardsHtml(products, origin, "Aparelhos Prontos para Envio Segurado", 16)}
    ${renderRegionalLinksHtml(origin)}
    ${renderFaqListHtml(ENVIO_BRASIL_SEO.faqs)}
  `;
  return renderShell(origin, main);
}

export function renderProductFallbackHtml(
  product: {
    id: string | number;
    brand?: string | null;
    condition?: string | null;
    category?: string | null;
    warranty?: string | null;
    batteryHealth?: string | null;
    variants?: { available?: boolean | null; quantity?: number | null; warranty?: string | null; batteryHealth?: string | null }[];
  },
  formattedTitle: string,
  priceText: string,
  desc: string,
  canonicalPath: string,
  origin: string,
): string {
  const isLacrado =
    product.condition === "lacrado" ||
    product.condition === "novo" ||
    product.category === "iphone_lacrado";
  const conditionLabel = isLacrado ? "Lacrado" : "Seminovo";
  const firstVariant = product.variants?.[0];
  const warranty =
    product.warranty ||
    firstVariant?.warranty ||
    (isLacrado ? "1 ano de garantia Apple" : "Garantia com procedência");
  const rawBattery = product.batteryHealth || firstVariant?.batteryHealth;
  const batteryHealth =
    rawBattery && !/^0(?:%|\.0)?$/.test(String(rawBattery).trim())
      ? String(rawBattery).trim()
      : null;

  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <a href="${escapeHtml(buildAbsoluteUrl(canonicalPath, origin))}">${escapeHtml(formattedTitle)}</a>
    </nav>
    <article>
      <h1>${escapeHtml(formattedTitle)}</h1>
      ${priceText ? `<p><strong>À vista no Pix: ${escapeHtml(priceText)}</strong> (ou em até 21x no cartão)</p>` : ""}
      <p>${escapeHtml(desc)}</p>
      <ul>
        <li>Condição: ${escapeHtml(conditionLabel)}</li>
        <li>Garantia: ${escapeHtml(warranty)}</li>
        ${batteryHealth ? `<li>Saúde de Bateria: ${escapeHtml(batteryHealth)}</li>` : ""}
      </ul>
      <section>
        <h2>Entrega e Retirada</h2>
        <p>Pronta entrega em Jardim e Guia Lopes da Laguna - MS, entrega rápida para Bonito, Nioaque, Bela Vista e Porto Murtinho, e <a href="${escapeHtml(buildAbsoluteUrl("/envio-para-todo-brasil", origin))}">envio segurado para todo o Brasil</a>.</p>
        <p><a href="${escapeHtml(buildAbsoluteUrl("/avaliacao", origin))}">Use seu iPhone usado na troca pelo Troca Fácil</a>.</p>
      </section>
    </article>
  `;
  return renderShell(origin, main);
}

export function renderAvaliacaoFallbackHtml(origin: string): string {
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>Troca Fácil</span>
    </nav>
    <section>
      <h1>Troca Fácil — Avalie seu iPhone ou Celular Usado</h1>
      <p>Simule agora o valor do seu aparelho usado e use como desconto imediato na compra do seu próximo iPhone ou smartphone Android na ${escapeHtml(SITE_NAME)}.</p>
      <p>Atendimento presencial em Jardim e Guia Lopes da Laguna - MS, atendimento regional em Bonito, Nioaque, Bela Vista e Porto Murtinho, e <a href="${escapeHtml(buildAbsoluteUrl("/envio-para-todo-brasil", origin))}">envio segurado para todo o Brasil</a>.</p>
    </section>
    ${renderCategoryLinksHtml(origin)}
    ${renderRegionalLinksHtml(origin)}
  `;
  return renderShell(origin, main);
}

export function renderPrivacidadeFallbackHtml(origin: string): string {
  const main = `
    <nav aria-label="Breadcrumb">
      <a href="${escapeHtml(buildAbsoluteUrl("/", origin))}">Início</a> / <span>Privacidade e LGPD</span>
    </nav>
    <section>
      <h1>Termos de Privacidade, LGPD e Cookies — ${escapeHtml(SITE_NAME)}</h1>
      <p>A ${escapeHtml(SITE_NAME)} (CNPJ ${escapeHtml(SITE_CNPJ)}) trata seus dados pessoais com transparência e segurança em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).</p>
      <p>Os dados informados em avaliações de troca e atendimentos são usados exclusivamente para atendimento comercial, garantia e obrigações legais.</p>
    </section>
    ${renderRegionalLinksHtml(origin)}
  `;
  return renderShell(origin, main);
}

export function buildGoogleMerchantFeedXml(
  products: readonly SeoActiveProduct[],
  origin: string,
): string {
  const feedItems = products
    .filter((p) => p.priceCashCents > 0)
    .map((p) => {
      const link = buildAbsoluteUrl(`/produto/${p.slug}`, origin);
      const imageLink = buildAbsoluteUrl(p.imageUrl, origin);
      const availability = p.available ? "in_stock" : "out_of_stock";
      const price = `${(p.priceCashCents / 100).toFixed(2)} BRL`;
      const condition = p.isLacrado ? "new" : "used";
      const googleCategory = p.category === "acessorio" ? "264" : "267";

      return `    <item>
      <g:id>${escapeXml(String(p.id || p.externalId))}</g:id>
      <g:title>${escapeXml(p.cleanTitle)}</g:title>
      <g:description>${escapeXml(p.commercialDescription)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:availability>${availability}</g:availability>
      <g:price>${price}</g:price>
      <g:brand>${escapeXml(p.brand)}</g:brand>
      <g:condition>${condition}</g:condition>
      <g:google_product_category>${googleCategory}</g:google_product_category>
      <g:shipping>
        <g:country>BR</g:country>
        <g:service>Envio Segurado</g:service>
      </g:shipping>
    </item>`;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(origin)}</link>
    <description>${escapeXml(HOME_SEO.description)}</description>
${feedItems.join("\n")}
  </channel>
</rss>`;
}
