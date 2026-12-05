import { describe, expect, it } from "vitest";
import {
  buildInstallmentSimulationMessage,
  buildNotFoundProductWhatsAppMessage,
  buildOnDemandWhatsAppMessage,
  buildSearchFallbackWhatsAppMessage,
  extractProductNameFromSlug,
  isTrpcNotFoundError,
  mergeVitrineWithOnDemand,
  selectOnDemandCatalog,
} from "../src/lib/onDemand";

describe("onDemand helpers", () => {
  it("extractProductNameFromSlug extrai nome legível e ignora UUIDs/IDs puros", () => {
    expect(extractProductNameFromSlug("iphone-15-pro-max-1234abcd")).toBe(
      "iPhone 15 Pro Max",
    );
    expect(extractProductNameFromSlug("iphone-14-256gb-id-42")).toBe(
      "iPhone 14 256GB",
    );
    expect(extractProductNameFromSlug("iphone-16e-id-9")).toBe("iPhone 16e");
    expect(extractProductNameFromSlug("12345")).toBe("");
    expect(
      extractProductNameFromSlug("a1b2c3d4-e5f6-7890-abcd-ef1234567890"),
    ).toBe("");
    expect(extractProductNameFromSlug("")).toBe("");
  });

  it("isTrpcNotFoundError identifica erros NOT_FOUND sem confundir com falhas de rede", () => {
    expect(isTrpcNotFoundError({ data: { code: "NOT_FOUND" } })).toBe(true);
    expect(isTrpcNotFoundError({ shape: { data: { code: "NOT_FOUND" } } })).toBe(
      true,
    );
    expect(
      isTrpcNotFoundError({
        message: "Produto esgotado ou não encontrado no estoque.",
      }),
    ).toBe(true);
    expect(
      isTrpcNotFoundError({
        data: { code: "INTERNAL_SERVER_ERROR" },
        message: "Failed to fetch",
      }),
    ).toBe(false);
    expect(isTrpcNotFoundError(null)).toBe(false);
  });

  it("buildOnDemandWhatsAppMessage inclui modelo, condição, capacidade, cor e unidade", () => {
    const msg = buildOnDemandWhatsAppMessage({
      model: "iPhone 16 Pro Max",
      condition: "Lacrado",
      storage: "256GB",
      color: "Natural Titanium",
      unitLabel: "Jardim - MS",
    });

    expect(msg).toContain("*iPhone 16 Pro Max*");
    expect(msg).toContain("Lacrado · 256GB · Natural Titanium");
    expect(msg).toContain("📍 Unidade: Jardim - MS");
  });

  it("buildNotFoundProductWhatsAppMessage, buildSearchFallbackWhatsAppMessage e buildInstallmentSimulationMessage formatam corretamente", () => {
    const notFoundMsg = buildNotFoundProductWhatsAppMessage({
      productLabel: "iPhone 15 Pro",
      url: "https://lojinhadocelular.com/produto/iphone-15-pro-1234abcd",
    });
    expect(notFoundMsg).toContain("*iPhone 15 Pro*");
    expect(notFoundMsg).toContain("sob encomenda");

    const searchMsg = buildSearchFallbackWhatsAppMessage({
      search: "iPad Pro",
      categoryLabel: "iPhones",
      storage: "256GB",
      unitLabel: "Guia Lopes",
    });
    expect(searchMsg).toContain('*"iPad Pro"*');
    expect(searchMsg).toContain("256GB");
    expect(searchMsg).toContain("Guia Lopes");

    const simMsg = buildInstallmentSimulationMessage({
      cleanTitle: "iPhone 15 - Preto 128GB",
      conditionLabel: "Lacrado",
      displaySku: "B1610",
      formattedPrice: "R$ 4.590,00",
      unitLocationText: "Jardim - MS",
    });
    expect(simMsg).toContain("simular uma entrada + parcelamento");
    expect(simMsg).toContain("B1610");
  });

  it("selectOnDemandCatalog exclui modelos em estoque e busca em todo o catálogo Apple", () => {
    const inStock = [
      {
        name: "iPhone 16 Pro Max 256GB",
        category: "iphone_lacrado",
        variants: [{ available: true, quantity: 1, storage: "256GB", version: "", color: "Natural Titanium", priceCash: 749000 }],
      },
      {
        name: "iPhone 13 128GB",
        category: "iphone_seminovo",
        variants: [{ available: true, quantity: 0, storage: "128GB", version: "", color: "Estelar", priceCash: 289000 }],
      },
    ];

    const defaultList = selectOnDemandCatalog(inStock);
    expect(defaultList.some((p) => p.name === "iPhone 16 Pro Max")).toBe(false);
    expect(defaultList.some((p) => p.name === "iPhone 13")).toBe(true);
    expect(defaultList.some((p) => p.name === "iPhone 15 Pro")).toBe(true);
    expect(defaultList.map((p) => p.name)).toEqual(
      expect.arrayContaining([
        "iPhone Duo",
        "iPhone 18 Pro Max",
        "iPhone 18 Pro",
        "iPhone 17 Pro Max",
        "iPhone 17 Pro",
        "iPhone Air",
        "iPhone 17",
        "iPhone 17e",
      ]),
    );

    expect(selectOnDemandCatalog(inStock, { category: "android" })).toEqual([]);
    expect(selectOnDemandCatalog(inStock, { category: "acessorio" })).toEqual([]);

    const searched17 = selectOnDemandCatalog(inStock, { search: "17 Pro Max" });
    expect(searched17.map((p) => p.name)).toContain("iPhone 17 Pro Max");

    const filteredStorage = selectOnDemandCatalog(inStock, { storage: "64GB" });
    expect(
      filteredStorage.every((p) => p.capacities.includes("64GB")),
    ).toBe(true);
  });

  it("mergeVitrineWithOnDemand intercala lançamentos, estoque e sob encomenda na ordem decrescente de modelo", () => {
    const stock = [
      {
        id: 10,
        name: "iPhone 17 Pro Max 256GB",
        brand: "Apple",
        category: "iphone_lacrado",
        condition: "lacrado",
        featured: false,
        variants: [{ available: true, quantity: 1, storage: "256GB", version: "", color: "Silver", priceCash: 829000 }],
      },
      {
        id: 1,
        name: "iPhone 16 Pro Max 256GB",
        brand: "Apple",
        category: "iphone_lacrado",
        condition: "lacrado",
        featured: false,
        variants: [{ available: true, quantity: 1, storage: "256GB", version: "", color: "Natural", priceCash: 749000 }],
      },
      {
        id: 2,
        name: "iPhone 15 128GB",
        brand: "Apple",
        category: "iphone_lacrado",
        condition: "lacrado",
        featured: false,
        variants: [{ available: true, quantity: 1, storage: "128GB", version: "", color: "Preto", priceCash: 459000 }],
      },
      {
        id: 3,
        name: "iPhone 13 128GB",
        brand: "Apple",
        category: "iphone_seminovo",
        condition: "seminovo",
        featured: false,
        variants: [{ available: true, quantity: 1, storage: "128GB", version: "", color: "Estelar", priceCash: 289000 }],
      },
      {
        id: 4,
        name: "Redmi Note 13 256GB",
        brand: "Xiaomi",
        category: "android",
        condition: "lacrado",
        featured: false,
        variants: [{ available: true, quantity: 1, storage: "256GB", version: "", color: "Preto", priceCash: 139000 }],
      },
    ];

    const onDemand = selectOnDemandCatalog(stock, { limit: 12 });
    const merged = mergeVitrineWithOnDemand(stock, onDemand, {
      sortBy: "relevancia",
      priceKey: "todos",
    });

    const names = merged.map((entry) => entry.product.name);
    expect(names.slice(0, 9)).toEqual([
      "iPhone Duo",
      "iPhone 18 Pro Max",
      "iPhone 18 Pro",
      "iPhone 17 Pro Max 256GB",
      "iPhone 17 Pro",
      "iPhone Air",
      "iPhone 17",
      "iPhone 17e",
      "iPhone 16 Pro Max 256GB",
    ]);
    expect(names.at(-1)).toBe("Redmi Note 13 256GB");

    const byPrice = mergeVitrineWithOnDemand(stock, onDemand, {
      sortBy: "menor_preco",
      priceKey: "todos",
    });
    expect(byPrice.slice(0, 5).every((e) => e.kind === "stock")).toBe(true);
    expect(byPrice.slice(5).every((e) => e.kind === "on_demand")).toBe(true);

    const priceFiltered = mergeVitrineWithOnDemand(stock, onDemand, {
      sortBy: "relevancia",
      priceKey: "2a4",
    });
    expect(priceFiltered.every((e) => e.kind === "stock")).toBe(true);

    for (const modelName of ["iPhone Duo", "iPhone 18 Pro Max", "iPhone 18 Pro"]) {
      const spec = onDemand.find((item) => item.name === modelName);
      expect(spec?.defaultImageUrl).toMatch(/\/images\/iphones\/.+\.webp$/);
      expect(spec?.colors.every((c) => /\/images\/iphones\/.+\.webp$/.test(c.imageUrl))).toBe(true);
    }
  });
});
