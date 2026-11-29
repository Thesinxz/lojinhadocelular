import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import {
  CATEGORY_PAGES,
  REGIONAL_CITIES,
  STATIC_INDEXABLE_ROUTES,
} from "../contracts/seo";
import { createProductShareSlug } from "../src/lib/productUrls";
import { serveStaticFiles, replaceOrInjectMeta } from "./lib/vite";
import { setErpCacheForTesting, clearErpCache } from "./erp/service";
import type { ShopProduct } from "./erp/types";

function makeSampleErpProducts(): ShopProduct[] {
  return [
    {
      id: "50e70d25-bc76-4b76-a76b-6cc3918e830e",
      source: "erp",
      externalId: "50e70d25-bc76-4b76-a76b-6cc3918e830e",
      name: "CEL IPHONE 17 PRO MAX SILVER 256GB",
      brand: "Apple",
      category: "iphone_lacrado",
      condition: "lacrado",
      description: "NOTA INTERNA ERP: troca de caixa na bancada B2",
      featured: true,
      active: true,
      createdAt: new Date("2026-10-01T10:00:00Z"),
      warranty: "1 ano de garantia",
      imageUrl: "https://gestaocelular.com.br/images/iphone17promax.png",
      unitAvailability: "jardim",
      variants: [
        {
          id: "var-1",
          productId: "50e70d25-bc76-4b76-a76b-6cc3918e830e",
          version: "Pro Max",
          sku: "ERP-50E70D25",
          color: "Silver",
          colorHex: "#e2e4e1",
          storage: "256GB",
          condition: "lacrado",
          batteryHealth: "100%",
          warranty: "1 ano de garantia",
          priceCash: 721900,
          imageUrl: null,
          videoUrl: null,
          notes: "OBS INTERNA MANUTENCAO: cliente devolveu cabo",
          available: true,
          quantity: 2,
        },
      ],
    },
    {
      id: "b2c3d4e5-1111-2222-3333-444455556666",
      source: "erp",
      externalId: "b2c3d4e5-1111-2222-3333-444455556666",
      name: "iPhone 15 Pro",
      brand: "Apple",
      category: "iphone_seminovo",
      condition: "seminovo",
      description: "INTERNO: bateria revisada",
      featured: false,
      active: true,
      createdAt: new Date("2026-10-02T10:00:00Z"),
      warranty: "6 meses de garantia",
      imageUrl: "/images/iphones/iphone-15-pro-natural-titanium.webp",
      unitAvailability: "guia_lopes",
      variants: [
        {
          id: "var-2",
          productId: "b2c3d4e5-1111-2222-3333-444455556666",
          version: "Pro",
          sku: "ERP-B2C3D4E5",
          color: "Natural Titanium",
          colorHex: "#bebaa7",
          storage: "128GB",
          condition: "seminovo",
          batteryHealth: "92%",
          warranty: "6 meses de garantia",
          priceCash: 459000,
          imageUrl: null,
          videoUrl: null,
          notes: "INTERNO SEMINOVO: sem caixa original",
          available: true,
          quantity: 1,
        },
      ],
    },
    {
      id: "c3d4e5f6-aaaa-bbbb-cccc-ddddeeeeffff",
      source: "erp",
      externalId: "c3d4e5f6-aaaa-bbbb-cccc-ddddeeeeffff",
      name: "Carregador Turbo USB-C 20W Original",
      brand: "Apple",
      category: "acessorio",
      condition: "lacrado",
      description: "INTERNO ACESSORIO",
      featured: false,
      active: true,
      createdAt: new Date("2026-10-03T10:00:00Z"),
      warranty: "3 meses de garantia",
      imageUrl: "/images/og-preview.jpg",
      unitAvailability: "ambas",
      variants: [
        {
          id: "var-3",
          productId: "c3d4e5f6-aaaa-bbbb-cccc-ddddeeeeffff",
          version: "Padrão",
          sku: "ERP-ACC-20W",
          color: "Branco",
          colorHex: "#ffffff",
          storage: "Padrão",
          condition: "lacrado",
          batteryHealth: null,
          warranty: "3 meses de garantia",
          priceCash: 18900,
          imageUrl: null,
          videoUrl: null,
          notes: null,
          available: false,
          quantity: 0,
        },
      ],
    },
  ];
}

function extractSsrJsonLd(html: string): unknown {
  const match = html.match(
    /<script\s+id=["']ssr-jsonld["']\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i,
  );
  if (!match) return null;
  return JSON.parse(match[1].replace(/\\u003c/g, "<"));
}

function extractRootHtml(html: string): string {
  const match = html.match(/<div\s+id=["']root["']>([\s\S]*?)<\/div>\s*<script/i);
  return match ? match[1] : "";
}

describe("SEO & WhatsApp OpenGraph Dynamic Preview", () => {
  beforeEach(() => {
    clearErpCache();
  });

  afterEach(() => {
    clearErpCache();
  });

  it("deve injetar tags OpenGraph, hreflang e JSON-LD sem duplicatas em replaceOrInjectMeta", () => {
    const rawHtml = `<!doctype html>
<html>
  <head>
    <title>Título Antigo</title>
    <meta name="description" content="Desc antiga" />
    <meta property="og:title" content="OG Antigo" />
    <meta property="og:image" content="https://antigo.com/img.png" />
    <link rel="alternate" hreflang="pt-BR" href="https://antigo.com/" />
    <script id="ssr-jsonld" type="application/ld+json">{"@type":"Old"}</script>
  </head>
  <body><div id="root"></div></body>
</html>`;

    const enriched = replaceOrInjectMeta(rawHtml, {
      title: "iPhone 17 Pro Max - Silver 256GB por R$ 7.219,00 no Pix — Lojinha do Celular",
      desc: "✨ Lacrado • 🛡️ 1 ano de garantia • Pronta entrega em Jardim-MS.",
      img: "https://lojinhadocelular.com/images/iphones/iphone-17-pro-max-silver.png",
      url: "https://lojinhadocelular.com/produto/50e70d25-bc76-4b76-a76b-6cc3918e830e",
      ogType: "product",
      origin: "https://lojinhadocelular.com",
      hreflangUrl: "https://lojinhadocelular.com/produto/iphone-17-pro-max-silver-256gb-50e70d25",
      jsonLd: { "@context": "https://schema.org", "@type": "Product", name: "iPhone <Test>" },
    });

    expect(enriched).toContain("<title>iPhone 17 Pro Max - Silver 256GB por R$ 7.219,00 no Pix — Lojinha do Celular</title>");
    expect(enriched).toContain('<meta property="og:title" content="iPhone 17 Pro Max - Silver 256GB por R$ 7.219,00 no Pix — Lojinha do Celular" />');
    expect(enriched).toContain('<meta property="og:image" content="https://lojinhadocelular.com/images/iphones/iphone-17-pro-max-silver.png" />');
    expect(enriched).toContain('<meta property="og:type" content="product" />');
    expect(enriched).toContain('<link rel="canonical" href="https://lojinhadocelular.com/produto/50e70d25-bc76-4b76-a76b-6cc3918e830e" />');
    expect(enriched).toContain('<link rel="alternate" hreflang="pt-BR" href="https://lojinhadocelular.com/produto/iphone-17-pro-max-silver-256gb-50e70d25" />');
    expect(enriched).toContain('<link rel="alternate" hreflang="x-default" href="https://lojinhadocelular.com/produto/iphone-17-pro-max-silver-256gb-50e70d25" />');
    expect(enriched).toContain('id="ssr-jsonld"');
    expect(enriched).toContain("iPhone \\u003cTest>");
    expect(enriched.match(/id="ssr-jsonld"/g)?.length).toBe(1);
    expect(enriched.match(/hreflang="pt-BR"/g)?.length).toBe(1);
    expect(enriched).not.toContain("Título Antigo");
    expect(enriched).not.toContain("OG Antigo");
    expect(enriched).not.toContain("https://antigo.com/");
  });

  it("deve responder 200 com OpenGraph, JSON-LD Product e conteúdo semântico quando acessar /produto/:id", async () => {
    const [dummyProduct] = makeSampleErpProducts();
    setErpCacheForTesting([dummyProduct]);

    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const expectedSlug = createProductShareSlug(
      "iPhone 17 Pro Max - Silver 256GB",
      dummyProduct.id,
    );

    // Simula requisição feita pelo WhatsApp crawler com UUID completo
    const res = await app.request("/produto/50e70d25-bc76-4b76-a76b-6cc3918e830e", {
      headers: {
        "user-agent": "WhatsApp/2.23.23.77 i",
        accept: "*/*",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");

    const html = await res.text();
    expect(html).toContain("iPhone 17 Pro Max - Silver 256GB");
    expect(html).toContain("7.219,00 no Pix");
    expect(html).toContain("og:image");
    expect(html).toContain("gestaocelular.com.br/images/iphone17promax.png");
    expect(html).toContain("Lacrado");
    expect(html).toContain(
      `<link rel="canonical" href="https://lojinhadocelular.com/produto/${expectedSlug}" />`,
    );

    // Garante que notas internas do ERP não vazam
    expect(html).not.toContain("NOTA INTERNA ERP");
    expect(html).not.toContain("OBS INTERNA MANUTENCAO");

    // Verifica JSON-LD Product (shippingDetails + hasMerchantReturnPolicy) e BreadcrumbList
    const jsonLd = extractSsrJsonLd(html) as Array<Record<string, unknown>>;
    expect(Array.isArray(jsonLd)).toBe(true);
    const productLd = jsonLd.find((node) => node["@type"] === "Product") as Record<
      string,
      unknown
    >;
    const breadcrumbLd = jsonLd.find(
      (node) => node["@type"] === "BreadcrumbList",
    );
    expect(productLd).toBeDefined();
    expect(breadcrumbLd).toBeDefined();
    const offers = productLd.offers as Record<string, unknown>;
    expect(offers.price).toBe("7219.00");
    expect(offers.shippingDetails).toBeDefined();
    expect(offers.hasMerchantReturnPolicy).toBeDefined();

    // Verifica conteúdo semântico pré-renderizado dentro de #root
    const rootHtml = extractRootHtml(html);
    expect(rootHtml).toContain("<h1>iPhone 17 Pro Max - Silver 256GB</h1>");
    expect(rootHtml).toContain("61.874.839/0001-43");
    expect(rootHtml).toContain("/envio-para-todo-brasil");
  });

  it("deve responder 301 redirecionando /catalogo para a vitrine na Home", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/catalogo", {
      headers: {
        "user-agent": "facebookexternalhit/1.1",
        accept: "*/*",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/#vitrine");
  });

  it("deve responder 200 com OpenGraph dedicado para /privacidade e termos da LGPD", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/privacidade", {
      headers: {
        "user-agent": "WhatsApp/2.23.23.77 i",
        accept: "*/*",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("Termos de Privacidade, LGPD &amp; Cookies — Lojinha do Celular");
    expect(html).toContain("LGPD");
    expect(extractRootHtml(html)).toContain("<h1>");
  });

  it("deve responder 200 com OpenGraph e imagem do banner 1200x630 para a raiz (/) acessada pelo WhatsApp", async () => {
    setErpCacheForTesting(makeSampleErpProducts());
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/", {
      headers: {
        "user-agent": "WhatsApp/2.23.23.77 i",
        accept: "*/*",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();

    expect(html).toContain("Lojinha do Celular — iPhones, Celulares &amp; Assistência em MS");
    expect(html).toContain("61.874.839/0001-43");
    expect(html).toContain("(67) 99208-6012");
    expect(html).toContain('<meta property="og:image" content="https://lojinhadocelular.com/images/og-preview.jpg?v=3" />');
    expect(html).toContain('<meta property="og:url" content="https://lojinhadocelular.com/" />');
    expect(html).toContain('<link rel="image_src" href="https://lojinhadocelular.com/images/og-preview.jpg?v=3" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<link rel="alternate" hreflang="pt-BR" href="https://lojinhadocelular.com/" />');

    // Confirma que as meta tags estão no início do <head> antes de qualquer tag <body>
    const headIndex = html.indexOf("<head");
    const ogTitleIndex = html.indexOf("og:title");
    const bodyIndex = html.indexOf("<body");
    expect(ogTitleIndex).toBeGreaterThan(headIndex);
    expect(ogTitleIndex).toBeLessThan(bodyIndex);
  });

  it("deve entregar #root preenchido, JSON-LD e __INITIAL_DATA__ para o Googlebot", async () => {
    setErpCacheForTesting(makeSampleErpProducts());
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/", {
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
        accept: "text/html",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('id="ssr-jsonld"');
    expect(html).toContain('id="__INITIAL_DATA__"');
    const rootHtml = extractRootHtml(html);
    expect(rootHtml).toContain("<h1>Lojinha do Celular — iPhones, Celulares &amp; Assistência em MS</h1>");
    expect(rootHtml).toContain("/loja/bonito-ms");
    expect(rootHtml).toContain("/assistencia-tecnica");
    expect(rootHtml).toContain("/envio-para-todo-brasil");
    expect(rootHtml).toContain("iPhone 17 Pro Max - Silver 256GB");
  });

  it("deve servir todas as 6 rotas regionais /loja/* com 200, JSON-LD, hreflang e conteúdo em #root", async () => {
    setErpCacheForTesting(makeSampleErpProducts());
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    expect(REGIONAL_CITIES.length).toBe(6);

    for (const city of REGIONAL_CITIES) {
      const res = await app.request(city.path, {
        headers: {
          "user-agent": "Googlebot/2.1",
          accept: "text/html",
          host: "lojinhadocelular.com",
        },
      });

      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain(`<link rel="canonical" href="https://lojinhadocelular.com${city.path}" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="pt-BR" href="https://lojinhadocelular.com${city.path}" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="https://lojinhadocelular.com${city.path}" />`);

      const jsonLd = extractSsrJsonLd(html) as { "@graph"?: unknown[] };
      expect(Array.isArray(jsonLd?.["@graph"])).toBe(true);

      const rootHtml = extractRootHtml(html);
      expect(rootHtml).toContain(city.cityName);
      expect(rootHtml).toContain("61.874.839/0001-43");
    }
  });

  it("deve retornar 404 real com noindex e X-Robots-Tag para /loja/cidade-inexistente", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/loja/cidade-inexistente", {
      headers: {
        accept: "text/html",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const html = await res.text();
    expect(html).toContain('name="robots" content="noindex, nofollow"');
  });

  it("deve servir /assistencia-tecnica, /envio-para-todo-brasil e todas as categorias com 200, JSON-LD e #root", async () => {
    setErpCacheForTesting(makeSampleErpProducts());
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const routes = [
      "/assistencia-tecnica",
      "/envio-para-todo-brasil",
      ...CATEGORY_PAGES.map((c) => c.path),
    ];

    for (const route of routes) {
      const res = await app.request(route, {
        headers: {
          "user-agent": "Googlebot/2.1",
          accept: "text/html",
          host: "lojinhadocelular.com",
        },
      });

      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain(`<link rel="canonical" href="https://lojinhadocelular.com${route}" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="pt-BR" href="https://lojinhadocelular.com${route}" />`);
      expect(extractSsrJsonLd(html)).not.toBeNull();
      const rootHtml = extractRootHtml(html);
      expect(rootHtml).toContain("<h1>");
      expect(rootHtml).toContain("<footer>");
    }
  });

  it("deve servir /comparar com 200, meta noindex, follow e X-Robots-Tag", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/comparar", {
      headers: {
        accept: "text/html",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, follow");
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="noindex, follow" />');
    expect(html).not.toContain('hreflang="pt-BR"');
  });

  it("deve responder 301 redirecionando /index.html para a rota canônica /", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/index.html", {
      headers: {
        "user-agent": "WhatsApp/2.23.23.77 i",
        accept: "*/*",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/");
  });

  it("deve retornar 404 JSON para arquivos estáticos ausentes (.js, .css)", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/assets/arquivo-inexistente.js", {
      headers: {
        accept: "*/*",
      },
    });

    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body).toEqual({ error: "Not Found" });
  });

  it("deve retornar 404 com noindex para produto inexistente", async () => {
    setErpCacheForTesting(makeSampleErpProducts());
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/produto/id-inexistente-12345", {
      headers: {
        accept: "text/html",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const html = await res.text();
    expect(html).toContain("Produto não encontrado");
    expect(html).toContain('name="robots" content="noindex, nofollow"');
  });

  it("deve retornar 404 com noindex para rota desconhecida (prevenção de Soft 404)", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await app.request("/rota-completamente-inexistente-xyz", {
      headers: {
        accept: "text/html",
        host: "lojinhadocelular.com",
      },
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const html = await res.text();
    expect(html).toContain("Página não encontrada");
    expect(html).toContain('name="robots" content="noindex, nofollow"');
  });

  it("deve servir rotas profundas do painel (/admin/*) com 200, noindex e X-Robots-Tag", async () => {
    const app = new Hono();
    serveStaticFiles(app as unknown as Parameters<typeof serveStaticFiles>[0]);

    for (const path of ["/admin", "/admin/usuarios", "/admin/produtos?editing=3"]) {
      const res = await app.request(path, {
        headers: {
          accept: "text/html",
          host: "lojinhadocelular.com",
        },
      });

      expect(res.status).toBe(200);
      expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      const html = await res.text();
      expect(html).toContain('name="robots" content="noindex, nofollow"');
      expect(html).toContain('id="root"');
    }
  });

  it("deve redirecionar rotas legadas e aliases via 301", async () => {
    const { default: app } = await import("./boot");

    const resCatalogo = await app.request("https://lojinhadocelular.com/catalogo");
    expect(resCatalogo.status).toBe(301);
    expect(resCatalogo.headers.get("location")).toBe("/#vitrine");

    const resTermos = await app.request("https://lojinhadocelular.com/termos");
    expect(resTermos.status).toBe(301);
    expect(resTermos.headers.get("location")).toBe("/privacidade");

    const resTroca = await app.request("https://lojinhadocelular.com/troca");
    expect(resTroca.status).toBe(301);
    expect(resTroca.headers.get("location")).toBe("/avaliacao");
  });

  it("deve retornar robots.txt com regras seguras, feed Merchant e sitemap", async () => {
    const { default: app } = await import("./boot");
    const res = await app.request("https://lojinhadocelular.com/robots.txt");
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("User-agent: *");
    expect(text).toContain("Allow: /feed/google-merchant.xml");
    expect(text).toContain("Disallow: /admin");
    expect(text).toContain("User-agent: Googlebot-Image");
    expect(text).toContain("Sitemap: https://lojinhadocelular.com/sitemap.xml");
  });

  it("deve retornar sitemap.xml com todas as 15 rotas estáticas e slug canônico idêntico ao /produto/:id", async () => {
    const sampleProducts = makeSampleErpProducts();
    setErpCacheForTesting(sampleProducts);

    const { default: bootApp } = await import("./boot");
    const ssrApp = new Hono();
    serveStaticFiles(ssrApp as unknown as Parameters<typeof serveStaticFiles>[0]);

    const res = await bootApp.request("https://lojinhadocelular.com/sitemap.xml");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");
    const text = await res.text();

    expect(text).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(STATIC_INDEXABLE_ROUTES.length).toBe(15);
    for (const route of STATIC_INDEXABLE_ROUTES) {
      const expectedLoc =
        route.path === "/"
          ? "https://lojinhadocelular.com/"
          : `https://lojinhadocelular.com${route.path}`;
      expect(text).toContain(`<loc>${expectedLoc}</loc>`);
    }

    // Não deve conter páginas duplicadas ou redirecionadas
    expect(text).not.toContain("<loc>https://lojinhadocelular.com/catalogo</loc>");
    expect(text).not.toContain("<loc>https://lojinhadocelular.com/termos</loc>");

    // Verifica que o <loc> do produto no sitemap é idêntico ao <link rel="canonical"> da página
    const firstProduct = sampleProducts[0];
    const expectedSlug = createProductShareSlug(
      "iPhone 17 Pro Max - Silver 256GB",
      firstProduct.id,
    );
    const expectedProductUrl = `https://lojinhadocelular.com/produto/${expectedSlug}`;
    expect(text).toContain(`<loc>${expectedProductUrl}</loc>`);
    expect(text).toContain("<image:image>");
    expect(text).toContain("<image:loc>");

    const prodRes = await ssrApp.request(`/produto/${firstProduct.id}`, {
      headers: { host: "lojinhadocelular.com", accept: "text/html" },
    });
    const prodHtml = await prodRes.text();
    expect(prodHtml).toContain(`<link rel="canonical" href="${expectedProductUrl}" />`);
  });

  it("deve retornar feed XML do Google Merchant Center com g:id, g:link canônico, g:price e sem notas internas", async () => {
    const sampleProducts = makeSampleErpProducts();
    setErpCacheForTesting(sampleProducts);

    const { default: app } = await import("./boot");
    const res = await app.request(
      "https://lojinhadocelular.com/feed/google-merchant.xml",
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");
    expect(res.headers.get("cache-control")).toContain("max-age=900");

    const xml = await res.text();
    expect(xml).toContain('xmlns:g="http://base.google.com/ns/1.0"');
    expect(xml).toContain("<g:id>50e70d25-bc76-4b76-a76b-6cc3918e830e</g:id>");
    expect(xml).toContain("<g:title>iPhone 17 Pro Max - Silver 256GB</g:title>");
    expect(xml).toContain(
      `<g:link>https://lojinhadocelular.com/produto/${createProductShareSlug(
        "iPhone 17 Pro Max - Silver 256GB",
        "50e70d25-bc76-4b76-a76b-6cc3918e830e",
      )}</g:link>`,
    );
    expect(xml).toContain("<g:price>7219.00 BRL</g:price>");
    expect(xml).toContain("<g:availability>in_stock</g:availability>");
    expect(xml).toContain("<g:availability>out_of_stock</g:availability>");
    expect(xml).toContain("<g:condition>new</g:condition>");
    expect(xml).toContain("<g:condition>used</g:condition>");
    expect(xml).toContain("<g:google_product_category>267</g:google_product_category>");
    expect(xml).toContain("<g:google_product_category>264</g:google_product_category>");
    expect(xml).toContain("<g:country>BR</g:country>");
    expect(xml).toContain("<g:service>Envio Segurado</g:service>");
    // Imagem .webp local convertida para .jpg compatível com Google Merchant
    expect(xml).toContain(
      "https://lojinhadocelular.com/images/iphone-15-pro-natural-titanium.jpg?v=20261024",
    );
    // Nunca vaza notas ou descrições internas do ERP
    expect(xml).not.toContain("NOTA INTERNA ERP");
    expect(xml).not.toContain("OBS INTERNA MANUTENCAO");
    expect(xml).not.toContain("INTERNO SEMINOVO");
  });

  it("deve servir /images/og-preview.jpg com Cross-Origin-Resource-Policy aberto para WhatsApp e redes sociais", async () => {
    const { default: app } = await import("./boot");
    const res = await app.request("https://lojinhadocelular.com/images/og-preview.jpg");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    expect(res.headers.get("cross-origin-resource-policy")).toBe("cross-origin");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });
});
