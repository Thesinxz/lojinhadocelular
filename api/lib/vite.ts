import type { Context, Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import superjson from "superjson";
import {
  ASSISTENCIA_SEO,
  DEFAULT_OG_IMAGE,
  ENVIO_BRASIL_SEO,
  HOME_FAQS,
  HOME_SEO,
  SITE_NAME,
  buildBrasilShippingJsonLd,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
  buildGlobalGraphJsonLd,
  buildRegionalPageJsonLd,
  buildServicePageJsonLd,
  getCategoryPageByPath,
  getRegionalCityBySlug,
} from "../../contracts/seo";
import { formatCommercialProductName } from "../../src/lib/commercialFormatting";
import { DEMO_PRODUCTS } from "../../src/lib/catalogDemo";
import { buildProductJsonLd } from "../../src/lib/productDetail";
import {
  createProductShareSlug,
  extractProductIdFromShareSlug,
  extractProductUuidPrefixFromShareSlug,
} from "../../src/lib/productUrls";
import { getErpCatalog } from "../erp/service";
import {
  getPublicSettings,
  getWarmPublicHomeCatalogSnapshot,
  sanitizePublicProduct,
} from "../shop";
import {
  buildCleanProductDescription,
  escapeHtml,
  formatBrlPrice,
  getCanonicalOrigin,
  getRequestOrigin,
  loadActiveProductsForSeo,
  renderAssistenciaFallbackHtml,
  renderAvaliacaoFallbackHtml,
  renderCategoryFallbackHtml,
  renderEnvioBrasilFallbackHtml,
  renderHomeFallbackHtml,
  renderPrivacidadeFallbackHtml,
  renderProductFallbackHtml,
  renderRegionalFallbackHtml,
  resolveShareSafeProductImage,
  toSeoProductSamples,
} from "./seoHtml";

type App = Hono<{ Bindings: HttpBindings }>;

const cachedIndexHtml = new Map<string, string>();

export function clearHtmlCacheForTesting() {
  cachedIndexHtml.clear();
}

async function readIndexHtml(indexPath: string): Promise<string> {
  if (process.env.NODE_ENV === "development") {
    return fsPromises.readFile(indexPath, "utf-8");
  }
  const hit = cachedIndexHtml.get(indexPath);
  if (hit !== undefined) return hit;
  const content = await fsPromises.readFile(indexPath, "utf-8");
  cachedIndexHtml.set(indexPath, content);
  return content;
}

function serializeInitialDataScript(payload: unknown): string {
  const safeJson = superjson
    .stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return `<script id="__INITIAL_DATA__" type="application/json">${safeJson}</script>`;
}

function injectBeforeBodyEnd(html: string, snippet: string): string {
  if (html.includes("</body>")) {
    return html.replace("</body>", () => `    ${snippet}\n  </body>`);
  }
  if (html.includes("</head>")) {
    return html.replace("</head>", () => `    ${snippet}\n  </head>`);
  }
  return `${html}\n${snippet}`;
}

export function injectRootFallbackHtml(
  html: string,
  innerHtml?: string | null,
): string {
  if (!innerHtml) return html;
  return html.replace(
    /<div\s+id=["']root["']\s*><\/div>/i,
    () => `<div id="root">${innerHtml}</div>`,
  );
}

function findIndexHtml(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "dist/public/index.html"),
    path.resolve(import.meta.dirname, "public/index.html"),
    path.resolve(import.meta.dirname, "../dist/public/index.html"),
    path.resolve(import.meta.dirname, "../../dist/public/index.html"),
    path.resolve(process.cwd(), "public/index.html"),
    path.resolve(process.cwd(), "index.html"),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

export function replaceOrInjectMeta(
  html: string,
  tags: {
    title: string;
    desc: string;
    img: string;
    url: string;
    ogType: string;
    origin: string;
    canonicalUrl?: string;
    noindex?: boolean;
    robots?: string;
    imgWidth?: string;
    imgHeight?: string;
    jsonLd?: unknown;
    hreflangUrl?: string;
  },
): string {
  // Remove título anterior
  let content = html.replace(/<title>[\s\S]*?<\/title>/gi, "");

  // Remove meta tags anteriores de og:, twitter:, description e robots
  content = content.replace(
    /<meta\s+[^>]*(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+|description|robots)["'][^>]*\/?>/gi,
    "",
  );

  // Remove link rel="image_src", rel="canonical" e alternate hreflang anteriores
  content = content.replace(
    /<link\s+[^>]*rel=["'](?:image_src|canonical)["'][^>]*\/?>/gi,
    "",
  );
  content = content.replace(
    /<link\s+[^>]*hreflang=["'][^"']*["'][^>]*\/?>/gi,
    "",
  );

  // Remove script #ssr-jsonld anterior para nunca duplicar
  content = content.replace(
    /<script\s+[^>]*id=["']ssr-jsonld["'][^>]*>[\s\S]*?<\/script>/gi,
    "",
  );

  const safeTitle = escapeHtml(tags.title);
  const safeDesc = escapeHtml(tags.desc);
  const safeImg = escapeHtml(tags.img);
  const safeType = escapeHtml(tags.ogType);
  const safeCanonical = escapeHtml(tags.canonicalUrl || tags.url);

  // WhatsApp e redes sociais recomendam 1200x630 para banners e 600x600 para produtos individuais
  const isProduct = tags.ogType === "product";
  const imgWidth = tags.imgWidth || (isProduct ? "600" : "1200");
  const imgHeight = tags.imgHeight || (isProduct ? "600" : "630");
  const imageUrl = tags.img.toLowerCase();
  const imgType =
    imageUrl.includes(".jpg") || imageUrl.includes(".jpeg")
      ? "image/jpeg"
      : imageUrl.includes(".webp")
        ? "image/webp"
        : "image/png";

  const robotsContent = tags.robots
    ? tags.robots
    : tags.noindex
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const robotsTag = `<meta name="robots" content="${escapeHtml(robotsContent)}" />`;

  const hreflangTarget = tags.hreflangUrl || tags.canonicalUrl || tags.url;
  const hreflangTags =
    !tags.noindex && hreflangTarget
      ? `\n    <link rel="alternate" hreflang="pt-BR" href="${escapeHtml(hreflangTarget)}" />\n    <link rel="alternate" hreflang="x-default" href="${escapeHtml(hreflangTarget)}" />`
      : "";

  const jsonLdTag =
    tags.jsonLd !== undefined && tags.jsonLd !== null
      ? `\n    <script id="ssr-jsonld" type="application/ld+json">${JSON.stringify(
          tags.jsonLd,
        ).replace(/</g, "\\u003c")}</script>`
      : "";

  const metaBlock = `
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    ${robotsTag}
    <link rel="canonical" href="${safeCanonical}" />${hreflangTags}

    <!-- OpenGraph / WhatsApp / Facebook / Instagram -->
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${safeImg}" />
    <meta property="og:image:secure_url" content="${safeImg}" />
    <meta property="og:image:type" content="${imgType}" />
    <meta property="og:image:width" content="${imgWidth}" />
    <meta property="og:image:height" content="${imgHeight}" />
    <meta property="og:image:alt" content="${safeTitle}" />
    <meta property="og:url" content="${safeCanonical}" />
    <meta property="og:type" content="${safeType}" />
    <meta property="og:locale" content="pt_BR" />
    <link rel="image_src" href="${safeImg}" />

    <!-- Twitter Cards -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImg}" />${jsonLdTag}
  `;

  // Injeta logo no início do <head> para que crawlers (WhatsApp, Facebook)
  // leiam imediatamente os metadados nos primeiros KB do payload
  if (/<head[^>]*>/i.test(content)) {
    return content.replace(/(<head[^>]*>)/i, `$1\n${metaBlock}`);
  }
  if (content.includes("</head>")) {
    return content.replace("</head>", `${metaBlock}\n  </head>`);
  }
  return `${metaBlock}\n${content}`;
}

export async function renderEnrichedHtml(c: Context): Promise<Response> {
  const url = new URL(c.req.url);
  const pathname = url.pathname;
  const userAgent = c.req.header("user-agent") || "";

  // Separa scrapers de prévia social de buscadores (Googlebot recebe hidratação e JSON-LD)
  const isSocialScraper =
    /whatsapp|facebookexternalhit|twitterbot|telegrambot|linkedinbot|embedly|slackbot|discordbot/i.test(
      userAgent,
    );
  const isSearchBot = /googlebot|bingbot|applebot/i.test(userAgent);

  // Se for arquivo estático ausente com extensão (.js, .css, .png, etc.) e não for bot/HTML, retorna 404
  const hasStaticExtension =
    path.extname(pathname) !== "" && !pathname.endsWith(".html");
  if (hasStaticExtension && !isSocialScraper && !isSearchBot) {
    return c.json({ error: "Not Found" }, 404);
  }

  // Se for rota sob /api/ não encontrada, retorna 404 JSON
  if (pathname.startsWith("/api/")) {
    return c.json({ error: "Not Found" }, 404);
  }

  const indexPath = findIndexHtml();
  if (!indexPath) {
    return c.text("App build not found. Please run pnpm build first.", 500);
  }
  let content = await readIndexHtml(indexPath);

  // 1. Redirecionamentos 301 permanentes para URLs canônicas limpas (evita "Página com redirecionamento" ou duplicatas no GSC)
  if (pathname === "/index.html") {
    return c.redirect("/", 301);
  }
  if (pathname === "/catalogo" || pathname === "/catalogo/") {
    return c.redirect("/#vitrine", 301);
  }
  if (pathname === "/troca" || pathname === "/troca/") {
    return c.redirect("/avaliacao", 301);
  }
  if (
    pathname === "/termos" ||
    pathname === "/termos/" ||
    pathname === "/termos-e-privacidade" ||
    pathname === "/termos-e-privacidade/" ||
    pathname === "/lgpd" ||
    pathname === "/lgpd/" ||
    pathname === "/cookies" ||
    pathname === "/cookies/"
  ) {
    return c.redirect("/privacidade", 301);
  }

  const origin = getRequestOrigin(c);
  const canonicalDomain = getCanonicalOrigin(c);
  const hostHeader =
    c.req.header("x-forwarded-host") ||
    c.req.header("host") ||
    "lojinhadocelular.com";
  const isTradeInHost =
    hostHeader.split(":")[0]?.toLowerCase() === "trocafacil.lojinhadocelular.com";

  const tradeInImage = `${origin}/images/troca-facil-og.jpg?v=2`;
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  let imgWidth: string | undefined;
  let imgHeight: string | undefined;

  let title: string = HOME_SEO.title;
  let desc: string = HOME_SEO.description;
  let img = `${origin}${DEFAULT_OG_IMAGE}`;
  let ogType = "website";
  let canonicalUrl = `${canonicalDomain}/`;
  let noindex = false;
  let robotsContent: string | undefined;
  let httpStatus: 200 | 404 = 200;
  let jsonLd: unknown;
  let rootHtml: string | null = null;
  let hydratedProductPayload: { id: string | number; data: unknown } | null = null;
  const currentUrl =
    pathname === "/index.html" || pathname === "" ? `${origin}/` : `${origin}${pathname}`;

  const isAdminRoute = pathname.startsWith("/admin");
  const isTvRoute = pathname.startsWith("/tv");
  const isCompararRoute = normalizedPath === "/comparar";

  // ROTA HOME (/)
  if (normalizedPath === "/" || normalizedPath === "") {
    if (isTradeInHost) {
      title = "Troca Fácil — Avalie e Troque seu Celular | Lojinha do Celular";
      desc =
        "Avalie seu celular usado e use o valor como desconto no seu próximo iPhone. Faça sua pré-avaliação online com a Troca Fácil da Lojinha do Celular.";
      img = tradeInImage;
      imgWidth = "1200";
      imgHeight = "630";
      rootHtml = renderAvaliacaoFallbackHtml(canonicalDomain);
    } else {
      const activeProducts = await loadActiveProductsForSeo();
      jsonLd = [
        buildGlobalGraphJsonLd(canonicalDomain),
        buildFaqJsonLd(HOME_FAQS),
      ];
      rootHtml = renderHomeFallbackHtml(activeProducts, canonicalDomain);
    }
    canonicalUrl = `${canonicalDomain}/`;
  }
  // ROTAS REGIONAIS (/loja/:slug)
  else if (normalizedPath.startsWith("/loja/")) {
    const regionalMatch = normalizedPath.match(/^\/loja\/([^/?#]+)$/i);
    const citySlug = regionalMatch ? decodeURIComponent(regionalMatch[1]) : "";
    const city = citySlug ? getRegionalCityBySlug(citySlug) : undefined;
    if (city) {
      title = city.seoTitle;
      desc = city.seoDescription;
      canonicalUrl = `${canonicalDomain}${city.path}`;
      const activeProducts = await loadActiveProductsForSeo();
      const samples = toSeoProductSamples(activeProducts, canonicalDomain, 12);
      jsonLd = buildRegionalPageJsonLd(city, samples, canonicalDomain);
      rootHtml = renderRegionalFallbackHtml(city, activeProducts, canonicalDomain);
    } else {
      httpStatus = 404;
      noindex = true;
      title = "Cidade não encontrada (404) — Lojinha do Celular";
      desc =
        "A página regional solicitada não foi encontrada. Confira nossas lojas em Jardim e Guia Lopes da Laguna - MS.";
      canonicalUrl = `${canonicalDomain}${pathname}`;
    }
  }
  // ROTA DE ASSISTÊNCIA TÉCNICA (/assistencia-tecnica)
  else if (normalizedPath === ASSISTENCIA_SEO.path) {
    title = ASSISTENCIA_SEO.seoTitle;
    desc = ASSISTENCIA_SEO.seoDescription;
    canonicalUrl = `${canonicalDomain}${ASSISTENCIA_SEO.path}`;
    jsonLd = buildServicePageJsonLd(canonicalDomain);
    rootHtml = renderAssistenciaFallbackHtml(canonicalDomain);
  }
  // ROTA DE ENVIO PARA TODO O BRASIL (/envio-para-todo-brasil)
  else if (normalizedPath === ENVIO_BRASIL_SEO.path) {
    title = ENVIO_BRASIL_SEO.seoTitle;
    desc = ENVIO_BRASIL_SEO.seoDescription;
    canonicalUrl = `${canonicalDomain}${ENVIO_BRASIL_SEO.path}`;
    const activeProducts = await loadActiveProductsForSeo();
    const samples = toSeoProductSamples(activeProducts, canonicalDomain, 12);
    jsonLd = buildBrasilShippingJsonLd(samples, canonicalDomain);
    rootHtml = renderEnvioBrasilFallbackHtml(activeProducts, canonicalDomain);
  }
  // ROTAS DE CATEGORIAS (/iphones-lacrados, /iphones-seminovos, /celulares-android, /acessorios)
  else if (getCategoryPageByPath(normalizedPath)) {
    const categoryPage = getCategoryPageByPath(normalizedPath)!;
    title = categoryPage.seoTitle;
    desc = categoryPage.seoDescription;
    canonicalUrl = `${canonicalDomain}${categoryPage.path}`;
    const allProducts = await loadActiveProductsForSeo();
    const filteredProducts = allProducts.filter(
      (p) => p.category === categoryPage.categoryFilter,
    );
    const samples = toSeoProductSamples(filteredProducts, canonicalDomain, 12);
    jsonLd = [
      buildCollectionPageJsonLd(
        categoryPage.seoTitle,
        categoryPage.seoDescription,
        categoryPage.path,
        samples,
        canonicalDomain,
      ),
      buildFaqJsonLd(categoryPage.faqs),
    ];
    rootHtml = renderCategoryFallbackHtml(categoryPage, allProducts, canonicalDomain);
  }
  // ROTA DE AVALIAÇÃO / TROCA FÁCIL (/avaliacao)
  else if (normalizedPath === "/avaliacao" || pathname.startsWith("/avaliacao/")) {
    title = "Avaliação e Troca de Celular — Troca Fácil Lojinha do Celular";
    desc =
      "Venda ou troque seu celular e iPhone usado com segurança e melhor avaliação de mercado. Use como desconto na compra do seu novo aparelho em Jardim, Guia Lopes, Bonito - MS ou envio para todo o Brasil. WhatsApp: (67) 99208-6012.";
    img = tradeInImage;
    imgWidth = "1200";
    imgHeight = "630";
    canonicalUrl = `${canonicalDomain}/avaliacao`;
    jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          name: "Programa Troca Fácil — Avaliação de Celular Usado",
          serviceType: "Avaliação e Troca de Smartphones",
          description: desc,
          url: canonicalUrl,
          provider: {
            "@id": `${canonicalDomain}/#organization`,
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Início",
              item: `${canonicalDomain}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Troca Fácil",
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
    rootHtml = renderAvaliacaoFallbackHtml(canonicalDomain);
  }
  // ROTA DE PRIVACIDADE (/privacidade)
  else if (normalizedPath === "/privacidade" || pathname.startsWith("/privacidade/")) {
    title = "Termos de Privacidade, LGPD & Cookies — Lojinha do Celular";
    desc =
      "Transparência e segurança com seus dados. Conheça nossos termos de uso, política de privacidade e cookies em total conformidade com a LGPD (Lei nº 13.709/2018).";
    img = `${origin}${DEFAULT_OG_IMAGE}`;
    canonicalUrl = `${canonicalDomain}/privacidade`;
    jsonLd = buildBreadcrumbJsonLd(
      [
        { name: "Início", path: "/" },
        { name: "Privacidade e LGPD", path: "/privacidade" },
      ],
      canonicalDomain,
    );
    rootHtml = renderPrivacidadeFallbackHtml(canonicalDomain);
  }
  // ROTA DE COMPARAÇÃO (/comparar) — HTTP 200 com noindex, follow
  else if (isCompararRoute) {
    title = "Comparar Smartphones — Lojinha do Celular";
    desc =
      "Compare especificações técnicas, câmeras, bateria e preços de iPhones e celulares Android na Lojinha do Celular.";
    noindex = true;
    robotsContent = "noindex, follow";
    canonicalUrl = `${canonicalDomain}/comparar`;
  }
  // ROTAS INTERNAS E PAINEL (ADMIN / TV)
  else if (isAdminRoute || isTvRoute) {
    title = isAdminRoute
      ? "Painel Administrativo — Lojinha do Celular"
      : "TV Vitrine — Lojinha do Celular";
    noindex = true; // Nunca indexar painel administrativo ou modo TV no Google
    robotsContent = "noindex, nofollow";
    canonicalUrl = `${canonicalDomain}${pathname}`;
  }
  // ROTA DE PRODUTO ESPECÍFICO (/produto/:id)
  else {
    const productMatch = pathname.match(/^\/produto\/([^/?#]+)/i);
    if (productMatch) {
      const rawId = productMatch[1];
      const productIdStr = decodeURIComponent(rawId).trim();
      const shareSlugId = extractProductIdFromShareSlug(productIdStr);
      const lookupId = shareSlugId ?? productIdStr;
      const uuidPrefix = extractProductUuidPrefixFromShareSlug(productIdStr);
      const isUuidOrStringQuery =
        Boolean(uuidPrefix) ||
        lookupId.includes("-") ||
        Number.isNaN(Number(lookupId));
      const queryInputId: string | number = isUuidOrStringQuery
        ? uuidPrefix
          ? productIdStr
          : lookupId
        : Number(lookupId);
      let foundProduct: {
        id: string | number;
        externalId?: string | null;
        brand?: string | null;
        name: string;
        description?: string | null;
        imageUrl?: string | null;
        condition?: string | null;
        category?: string | null;
        warranty?: string | null;
        batteryHealth?: string | null;
        unitAvailability?: string | null;
        variants?: {
          sku?: string | null;
          priceCash?: number | null;
          color?: string | null;
          storage?: string | null;
          available?: boolean | null;
          quantity?: number | null;
          warranty?: string | null;
          batteryHealth?: string | null;
          imageUrl?: string | null;
          notes?: unknown;
        }[];
      } | null = null;

      // 1. Busca prioritária no catálogo do ERP Gestão Celular
      try {
        const erp = await getErpCatalog();
        if (erp.status === "ok" && erp.products.length > 0) {
          const match = erp.products.find((p) => {
            const idMatch =
              String(p.id).trim().toLowerCase() === lookupId.toLowerCase();
            const extMatch =
              p.externalId &&
              p.externalId.trim().toLowerCase() === lookupId.toLowerCase();
            const altMatch =
              Array.isArray(p.alternateIds) &&
              p.alternateIds.some(
                (alt) => alt.trim().toLowerCase() === lookupId.toLowerCase(),
              );
            const pWithSku = p as { sku?: unknown };
            const skuMatch =
              typeof pWithSku.sku === "string" &&
              pWithSku.sku.trim().toLowerCase() === lookupId.toLowerCase();
            const uuidPrefixMatch = Boolean(
              uuidPrefix &&
                (String(p.id).toLowerCase().startsWith(uuidPrefix.toLowerCase()) ||
                  p.externalId?.toLowerCase().startsWith(uuidPrefix.toLowerCase())),
            );
            return idMatch || extMatch || altMatch || skuMatch || uuidPrefixMatch;
          });
          if (match && match.active !== false) {
            foundProduct = match;
            hydratedProductPayload = {
              id: queryInputId,
              data: sanitizePublicProduct(match),
            };
          }
        }
      } catch (err) {
        console.error("Erro ao buscar no ERP para OpenGraph:", err);
      }

      // 2. Fallback no banco local MySQL
      if (!foundProduct) {
        try {
          const { getDb } = await import("../queries/connection");
          const db = getDb();
          const numericId = Number(lookupId);
          if (!Number.isNaN(numericId) && numericId > 0) {
            const p = await db.query.products.findFirst({
              where: (prod, { eq }) => eq(prod.id, numericId),
              with: { variants: true },
            });
            if (p && p.active !== false) {
              foundProduct = p;
              hydratedProductPayload = {
                id: queryInputId,
                data: sanitizePublicProduct({
                  ...p,
                  unitAvailability: "jardim",
                  stockJardim: 1,
                  stockGuiaLopes: 0,
                  variants: p.variants.map((v) => ({
                    ...v,
                    unitAvailability: "jardim",
                    stockJardim: v.quantity ?? 1,
                    stockGuiaLopes: 0,
                  })),
                }),
              };
            }
          }
        } catch {
          // Ignora se o DB local não estiver disponível
        }
      }

      // 3. Fallback no catálogo de demonstração
      if (!foundProduct) {
        const demo = DEMO_PRODUCTS.find(
          (p) =>
            String(p.id) === lookupId ||
            p.name.toLowerCase().includes(lookupId.toLowerCase()),
        );
        if (demo) {
          foundProduct = demo as unknown as typeof foundProduct;
        }
      }

      if (foundProduct) {
        ogType = "product";
        const firstVariant = foundProduct.variants?.[0];
        const validCashPrices = (foundProduct.variants || [])
          .filter((v) => v.available !== false && (v.priceCash ?? 0) > 0)
          .map((v) => v.priceCash as number);

        const lowestCash =
          validCashPrices.length > 0
            ? Math.min(...validCashPrices)
            : (firstVariant?.priceCash ?? 0);

        const priceText = formatBrlPrice(lowestCash);
        const formattedCash = priceText ? ` por ${priceText} no Pix` : "";

        const cleanCommercialTitle = formatCommercialProductName(
          foundProduct.name,
          firstVariant?.color,
          firstVariant?.storage,
        );

        const canonicalSlug = createProductShareSlug(
          cleanCommercialTitle,
          foundProduct.id || foundProduct.externalId || productIdStr,
        );
        const canonicalPath = `/produto/${canonicalSlug}`;
        canonicalUrl = `${canonicalDomain}${canonicalPath}`;

        title = `${cleanCommercialTitle}${formattedCash} — ${SITE_NAME}`;

        const isLacrado =
          foundProduct.condition === "lacrado" ||
          foundProduct.condition === "novo" ||
          foundProduct.category === "iphone_lacrado";
        const conditionBadge = isLacrado ? "✨ Lacrado" : "🔄 Seminovo";
        const warrantyBadge =
          foundProduct.warranty ||
          firstVariant?.warranty ||
          (isLacrado ? "1 ano de garantia" : "Garantia com procedência");
        // Não usar a descrição livre do ERP no Open Graph ou JSON-LD: alguns cadastros
        // contêm anotações internas de manutenção que acabam expostas.
        const rawBattery = foundProduct.batteryHealth || firstVariant?.batteryHealth;
        const batteryValue =
          rawBattery && !/^0(?:%|\.0)?$/.test(rawBattery.trim())
            ? rawBattery.trim()
            : null;
        const batteryBadge = batteryValue ? ` • 🔋 Bateria ${batteryValue}` : "";

        desc = `${conditionBadge} • 🛡️ ${warrantyBadge}${batteryBadge} • Pronta entrega em Jardim-MS e Guia Lopes da Laguna. Consulte pelo WhatsApp.`;

        const resolvedImage = resolveShareSafeProductImage(
          foundProduct.name,
          foundProduct.imageUrl || firstVariant?.imageUrl,
          firstVariant?.color,
        );

        if (resolvedImage.startsWith("/")) {
          img = `${origin}${resolvedImage}`;
        } else if (resolvedImage.startsWith("http")) {
          img = resolvedImage;
        }

        const isAvailable = (foundProduct.variants || []).some(
          (v) => v.available !== false && (v.quantity ?? 1) > 0,
        );
        const brandName =
          (foundProduct.brand || "").trim() ||
          (cleanCommercialTitle.toLowerCase().includes("iphone")
            ? "Apple"
            : "Smartphone");
        const cleanJsonLdDesc = buildCleanProductDescription({
          cleanTitle: cleanCommercialTitle,
          isLacrado,
          warranty: warrantyBadge,
          batteryHealth: batteryValue,
        });
        const canonicalImageUrl = resolvedImage.startsWith("/")
          ? `${canonicalDomain}${resolvedImage}`
          : img;

        const productJsonLd = buildProductJsonLd({
          productId: foundProduct.id || foundProduct.externalId || productIdStr,
          cleanTitle: cleanCommercialTitle,
          description: cleanJsonLdDesc,
          brand: brandName,
          sku:
            firstVariant?.sku ||
            String(foundProduct.id || foundProduct.externalId || productIdStr),
          priceCash: lowestCash > 0 ? lowestCash : null,
          imageUrl: canonicalImageUrl,
          productUrl: canonicalUrl,
          isLacrado,
          isAvailable,
          unitAvailability: foundProduct.unitAvailability,
        });
        const breadcrumbJsonLd = buildBreadcrumbJsonLd(
          [
            { name: "Início", path: "/" },
            { name: cleanCommercialTitle, path: canonicalPath },
          ],
          canonicalDomain,
        );
        jsonLd = productJsonLd
          ? [productJsonLd, breadcrumbJsonLd]
          : breadcrumbJsonLd;

        rootHtml = renderProductFallbackHtml(
          foundProduct,
          cleanCommercialTitle,
          priceText,
          desc,
          canonicalPath,
          canonicalDomain,
        );
      } else {
        // PRODUTO NÃO ENCONTRADO NO ESTOQUE OU DELETADO => RETORNA HTTP 404 REAL (PREVINE ERRO SOFT 404 NO GSC)
        httpStatus = 404;
        noindex = true;
        title = "Produto não encontrado — Lojinha do Celular";
        desc =
          "O produto que você tentou acessar não está mais disponível ou foi removido do nosso catálogo.";
        canonicalUrl = `${canonicalDomain}${pathname}`;
      }
    } else {
      // ROTA DESCONHECIDA => RETORNA HTTP 404 REAL (PREVINE ERRO SOFT 404 NO GSC)
      httpStatus = 404;
      noindex = true;
      title = "Página não encontrada (404) — Lojinha do Celular";
      desc =
        "A página que você tentou acessar não existe ou foi movida. Visite nossa vitrine para conferir os aparelhos disponíveis.";
      canonicalUrl = `${canonicalDomain}${pathname}`;
    }
  }

  content = replaceOrInjectMeta(content, {
    title,
    desc,
    img,
    url: currentUrl,
    canonicalUrl,
    noindex,
    robots: robotsContent,
    ogType,
    origin,
    imgWidth,
    imgHeight,
    jsonLd,
    hreflangUrl: noindex ? undefined : canonicalUrl,
  });

  if (rootHtml && httpStatus === 200 && !isAdminRoute && !isTvRoute) {
    content = injectRootFallbackHtml(content, rootHtml);
  }

  // O admin tem um PWA próprio; mantenha o manifest fora da vitrine pública.
  if (isAdminRoute) {
    const adminPwaHead = '<link rel="manifest" href="/admin/manifest.webmanifest" />';
    content = content.replace(/(<head[^>]*>)/i, `$1\n    ${adminPwaHead}`);
  }

  // Hidratação segura no HTML para eliminar RTT extra de API no 1º acesso
  const shouldHydrate =
    !isSocialScraper &&
    httpStatus === 200 &&
    !isAdminRoute &&
    !isTvRoute;

  if (shouldHydrate) {
    try {
      const settings = await getPublicSettings();
      const bootstrap: Record<string, unknown> = { settings };

      if ((normalizedPath === "/" || normalizedPath === "") && !isTradeInHost) {
        Object.assign(bootstrap, getWarmPublicHomeCatalogSnapshot());
      } else if (pathname.startsWith("/produto/") && hydratedProductPayload) {
        bootstrap.product = hydratedProductPayload;
      }

      content = injectBeforeBodyEnd(content, serializeInitialDataScript(bootstrap));
    } catch {
      // Falha na hidratação nunca pode impedir a entrega do HTML
    }
  }

  if (isAdminRoute || isTvRoute || httpStatus === 404) {
    c.header("X-Robots-Tag", "noindex, nofollow");
  } else if (isCompararRoute) {
    c.header("X-Robots-Tag", "noindex, follow");
  }

  const isSensitiveRoute = isAdminRoute || httpStatus !== 200;
  if (isSocialScraper && !isSensitiveRoute) {
    c.header("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
  } else if (isSensitiveRoute) {
    c.header("Cache-Control", "no-store, no-cache, must-revalidate");
  } else {
    // Permite Back-Forward Cache (bfcache) no mobile mantendo revalidação direta na borda/navegação
    c.header("Cache-Control", "public, no-cache, must-revalidate");
    if (!isTvRoute) {
      c.header("Cloudflare-CDN-Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    }
  }

  return c.html(content, httpStatus);
}

export function serveStaticFiles(app: App) {
  const staticRoot = fs.existsSync("./dist/public")
    ? "./dist/public"
    : path.resolve(import.meta.dirname, "public");

  // 1. Renderização dinâmica da Home (/) e /index.html com OpenGraph e SEO completos
  app.get("/", renderEnrichedHtml);
  app.get("/index.html", renderEnrichedHtml);

  // 2. Servir arquivos estáticos da pasta dist/public
  app.use("*", serveStatic({ root: staticRoot }));

  // 3. Fallback SPA para rotas dinâmicas (/produto/:id, /loja/:slug, /avaliacao, /privacidade, etc.)
  app.notFound(renderEnrichedHtml);
}
