import { describe, expect, it } from "vitest";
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
  STATIC_INDEXABLE_ROUTES,
  STORE_LOCATIONS,
  buildAbsoluteUrl,
  buildBrasilShippingJsonLd,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
  buildGlobalGraphJsonLd,
  buildMerchantReturnPolicy,
  buildOfferShippingDetails,
  buildRegionalPageJsonLd,
  buildServicePageJsonLd,
  getCategoryPageByPath,
  getRegionalCityBySlug,
} from "@contracts/seo";

function assertSerializableWithoutNullArrayItems(value: unknown): void {
  const serialized = JSON.stringify(value);
  expect(typeof serialized).toBe("string");
  expect(serialized).not.toContain("undefined");

  const parsed: unknown = JSON.parse(serialized);
  const checkNode = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const item of node) {
        expect(item).not.toBeNull();
        expect(item).not.toBeUndefined();
        checkNode(item);
      }
    } else if (node && typeof node === "object") {
      for (const v of Object.values(node)) {
        checkNode(v);
      }
    }
  };
  checkNode(parsed);
}

describe("contracts/seo.ts", () => {
  it("expõe constantes principais e STORE_LOCATIONS oficiais", () => {
    expect(SITE_URL).toBe("https://lojinhadocelular.com");
    expect(SITE_NAME).toBe("Lojinha do Celular");
    expect(SITE_CNPJ).toBe("61.874.839/0001-43");
    expect(DEFAULT_OG_IMAGE).toBe("/images/og-preview.jpg?v=3");
    expect(HOME_SEO.title.length).toBeLessThanOrEqual(62);
    expect(HOME_SEO.description).toContain(SITE_CNPJ);

    expect(STORE_LOCATIONS).toHaveLength(2);
    expect(STORE_LOCATIONS[0]["@id"]).toBe("https://lojinhadocelular.com/#store-jardim");
    expect(STORE_LOCATIONS[0].streetAddress).toBe("Av. Duque de Caxias, 486");
    expect(STORE_LOCATIONS[0].postalCode).toBe("79240-000");
    expect(STORE_LOCATIONS[1]["@id"]).toBe("https://lojinhadocelular.com/#store-guia-lopes");
    expect(STORE_LOCATIONS[1].streetAddress).toBe("Rua Macias Barbosa, 2185");
    expect(STORE_LOCATIONS[1].postalCode).toBe("79230-000");
  });

  it("define todas as 6 cidades regionais com títulos, descrições, rotas únicas e FAQs", () => {
    expect(REGIONAL_CITIES).toHaveLength(6);

    const expectedSlugs = [
      "jardim-ms",
      "guia-lopes-da-laguna-ms",
      "bonito-ms",
      "nioaque-ms",
      "bela-vista-ms",
      "porto-murtinho-ms",
    ];
    expect(REGIONAL_CITIES.map((c) => c.slug)).toEqual(expectedSlugs);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const paths = new Set<string>();

    for (const city of REGIONAL_CITIES) {
      expect(city.path).toBe(`/loja/${city.slug}`);
      expect(city.seoTitle.length).toBeLessThanOrEqual(65);
      expect(city.seoDescription.length).toBeGreaterThanOrEqual(135);
      expect(city.seoDescription.length).toBeLessThanOrEqual(165);
      expect(city.localHighlights.length).toBeGreaterThanOrEqual(3);
      expect(city.faqs.length).toBeGreaterThanOrEqual(3);
      expect(city.nearbySlugs.length).toBeGreaterThanOrEqual(2);
      expect(getRegionalCityBySlug(city.slug)?.slug).toBe(city.slug);

      titles.add(city.seoTitle);
      descriptions.add(city.seoDescription);
      paths.add(city.path);
    }

    expect(titles.size).toBe(6);
    expect(descriptions.size).toBe(6);
    expect(paths.size).toBe(6);
    expect(getRegionalCityBySlug("inexistente")).toBeUndefined();
  });

  it("define as 4 páginas de categoria com metadados únicos e helpers", () => {
    expect(CATEGORY_PAGES).toHaveLength(4);
    expect(CATEGORY_PAGES.map((c) => c.path)).toEqual([
      "/iphones-lacrados",
      "/iphones-seminovos",
      "/celulares-android",
      "/acessorios",
    ]);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const paths = new Set<string>();

    for (const category of CATEGORY_PAGES) {
      expect(category.seoTitle.length).toBeLessThanOrEqual(62);
      expect(category.seoDescription.length).toBeGreaterThanOrEqual(135);
      expect(category.seoDescription.length).toBeLessThanOrEqual(165);
      expect(category.highlights.length).toBeGreaterThanOrEqual(3);
      expect(category.faqs).toHaveLength(3);
      expect(getCategoryPageByPath(category.path)?.categoryFilter).toBe(
        category.categoryFilter,
      );

      titles.add(category.seoTitle);
      descriptions.add(category.seoDescription);
      paths.add(category.path);
    }

    expect(titles.size).toBe(4);
    expect(descriptions.size).toBe(4);
    expect(paths.size).toBe(4);
    expect(getCategoryPageByPath("/desconhecida")).toBeUndefined();
  });

  it("define ASSISTENCIA_SEO, ENVIO_BRASIL_SEO e HOME_FAQS completos", () => {
    expect(ASSISTENCIA_SEO.path).toBe("/assistencia-tecnica");
    expect(ASSISTENCIA_SEO.seoTitle.length).toBeLessThanOrEqual(62);
    expect(ASSISTENCIA_SEO.services).toHaveLength(8);
    expect(ASSISTENCIA_SEO.citiesCovered).toHaveLength(6);
    expect(ASSISTENCIA_SEO.faqs).toHaveLength(5);

    expect(ENVIO_BRASIL_SEO.path).toBe("/envio-para-todo-brasil");
    expect(ENVIO_BRASIL_SEO.seoTitle.length).toBeLessThanOrEqual(62);
    expect(ENVIO_BRASIL_SEO.trustPillars).toHaveLength(6);
    expect(ENVIO_BRASIL_SEO.shippingSteps).toHaveLength(4);
    expect(ENVIO_BRASIL_SEO.faqs).toHaveLength(5);

    expect(HOME_FAQS).toHaveLength(7);
  });

  it("STATIC_INDEXABLE_ROUTES contém exatamente as 15 rotas canônicas esperadas sem duplicatas", () => {
    expect(STATIC_INDEXABLE_ROUTES).toHaveLength(15);
    const paths = STATIC_INDEXABLE_ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(15);

    expect(paths).toEqual([
      "/",
      "/assistencia-tecnica",
      "/envio-para-todo-brasil",
      "/iphones-lacrados",
      "/iphones-seminovos",
      "/celulares-android",
      "/acessorios",
      "/avaliacao",
      "/loja/jardim-ms",
      "/loja/guia-lopes-da-laguna-ms",
      "/loja/bonito-ms",
      "/loja/nioaque-ms",
      "/loja/bela-vista-ms",
      "/loja/porto-murtinho-ms",
      "/privacidade",
    ]);
  });

  it("buildAbsoluteUrl normaliza caminhos relativos e preserva URLs absolutas", () => {
    expect(buildAbsoluteUrl("/assistencia-tecnica")).toBe(
      "https://lojinhadocelular.com/assistencia-tecnica",
    );
    expect(buildAbsoluteUrl("bonito-ms", "https://lojinhadocelular.com/")).toBe(
      "https://lojinhadocelular.com/bonito-ms",
    );
    expect(buildAbsoluteUrl("https://cdn.example.com/foto.webp")).toBe(
      "https://cdn.example.com/foto.webp",
    );
  });

  it("todos os builders JSON-LD geram schemas válidos e serializáveis sem undefined", () => {
    const sampleProducts = [
      {
        id: 101,
        name: "iPhone 15 128GB",
        brand: "Apple",
        category: "iphone_lacrado",
        imageUrl: "/images/iphones/iphone-15-black.webp",
        priceCash: 429900,
      },
    ];

    const globalGraph = buildGlobalGraphJsonLd();
    expect(globalGraph["@context"]).toBe("https://schema.org");
    expect(Array.isArray(globalGraph["@graph"])).toBe(true);
    const graphNodes = globalGraph["@graph"] as Array<Record<string, unknown>>;
    expect(graphNodes.some((n) => n["@type"] === "WebSite")).toBe(true);
    expect(graphNodes.some((n) => n["@type"] === "Organization")).toBe(true);
    expect(
      graphNodes.filter(
        (n) => Array.isArray(n["@type"]) && (n["@type"] as string[]).includes("MobilePhoneStore"),
      ),
    ).toHaveLength(2);
    expect(graphNodes.some((n) => n["@id"] === "https://lojinhadocelular.com/#assistencia")).toBe(
      true,
    );
    assertSerializableWithoutNullArrayItems(globalGraph);

    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Início", path: "/" },
      { name: "Bonito - MS", path: "/loja/bonito-ms" },
    ]);
    expect(breadcrumb["@context"]).toBe("https://schema.org");
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");
    assertSerializableWithoutNullArrayItems(breadcrumb);

    const faqLd = buildFaqJsonLd(HOME_FAQS);
    expect(faqLd["@context"]).toBe("https://schema.org");
    expect(faqLd["@type"]).toBe("FAQPage");
    assertSerializableWithoutNullArrayItems(faqLd);

    const regionalLd = buildRegionalPageJsonLd(REGIONAL_CITIES[2], sampleProducts);
    expect(regionalLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(regionalLd["@graph"])).toBe(true);
    assertSerializableWithoutNullArrayItems(regionalLd);

    const serviceLd = buildServicePageJsonLd();
    expect(serviceLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(serviceLd["@graph"])).toBe(true);
    assertSerializableWithoutNullArrayItems(serviceLd);

    const collectionLd = buildCollectionPageJsonLd(
      CATEGORY_PAGES[0].label,
      CATEGORY_PAGES[0].seoDescription,
      CATEGORY_PAGES[0].path,
      sampleProducts,
    );
    expect(collectionLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(collectionLd["@graph"])).toBe(true);
    assertSerializableWithoutNullArrayItems(collectionLd);

    const brasilLd = buildBrasilShippingJsonLd(sampleProducts);
    expect(brasilLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(brasilLd["@graph"])).toBe(true);
    assertSerializableWithoutNullArrayItems(brasilLd);

    const shipping = buildOfferShippingDetails();
    expect(shipping).toHaveLength(2);
    expect(shipping[0]["@type"]).toBe("OfferShippingDetails");
    assertSerializableWithoutNullArrayItems(shipping);

    const returns = buildMerchantReturnPolicy();
    expect(returns["@type"]).toBe("MerchantReturnPolicy");
    assertSerializableWithoutNullArrayItems(returns);
  });
});
