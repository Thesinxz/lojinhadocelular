import { describe, expect, it } from "vitest";
import {
  buildInstallmentSimulationMessage,
  buildNotFoundProductWhatsAppMessage,
  buildOnDemandWhatsAppMessage,
  buildSearchFallbackWhatsAppMessage,
  extractProductNameFromSlug,
  isTrpcNotFoundError,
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

    expect(selectOnDemandCatalog(inStock, { category: "android" })).toEqual([]);
    expect(selectOnDemandCatalog(inStock, { category: "acessorio" })).toEqual([]);

    const searched17 = selectOnDemandCatalog(inStock, { search: "17 Pro Max" });
    expect(searched17.map((p) => p.name)).toContain("iPhone 17 Pro Max");

    const filteredStorage = selectOnDemandCatalog(inStock, { storage: "64GB" });
    expect(
      filteredStorage.every((p) => p.capacities.includes("64GB")),
    ).toBe(true);
  });
});
