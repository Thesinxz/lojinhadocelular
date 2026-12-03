import { DEFAULT_VALUATION_CONFIG } from "./valuation/config";
import { describe, expect, it } from "vitest";
import { buildPriceList, buildStaffPriceTable } from "./valuation/priceList";
import { evaluateDevice } from "./valuation/engine";

const perfect = {
  visualCondition: "Pouquíssimas marcas de uso",
  batteryPercent: 95,
  faceId: "Sim",
  screenOriginal: "Sim",
  batteryOriginal: "Sim",
  camerasOk: "Sim",
  audioOk: "Sim",
  chargingPortOk: "Sim",
  openedBefore: "Não",
  icloudFree: "Sim",
};

describe("lista fixa de preços (modelo × armazenamento)", () => {
  const list = buildPriceList({});

  it("traz os modelos avaliados com todas as capacidades do catálogo, do mais novo ao mais antigo", () => {
    const names = list.map((m) => m.name);
    expect(names[0]).toBe("iPhone 18 Pro Max");
    expect(names).toContain("iPhone 13");
    expect(names).not.toContain("iPhone 3G");
    const pro = list.find((m) => m.name === "iPhone 18 Pro")!;
    expect(pro.rows.map((r) => r.capacity)).toEqual(["256GB", "512GB", "1TB", "2TB"]);
    expect(new Set(list.map((m) => m.key)).size).toBe(list.length);
  });

  it("modelos sem preço padrão aparecem sem sugestão", () => {
    const pro = list.find((m) => m.name === "iPhone 18 Pro Max")!;
    expect(pro.rows.every((r) => r.suggested === 0 && r.suggestedSource === "sem-preco")).toBe(true);
  });

  it("o preço de uma linha vira o valor do motor para aquele GB e só para ele", () => {
    const row = list.find((m) => m.name === "iPhone 13")!.rows.find((r) => r.capacity === "256GB")!;
    const cfg = { ...DEFAULT_VALUATION_CONFIG, customBasePrices: { [row.key]: 2000 } };
    const at256 = evaluateDevice({ ...perfect, model: "iPhone 13", storage: "256GB" }, cfg);
    const at128 = evaluateDevice({ ...perfect, model: "iPhone 13", storage: "128GB" }, cfg);
    const defaults = evaluateDevice({ ...perfect, model: "iPhone 13", storage: "128GB" }, DEFAULT_VALUATION_CONFIG);
    expect(at256.basePrice).toBe(2000);
    expect(at128.maxEstimatedValue).toBe(defaults.maxEstimatedValue);
  });

  it("definir o preço do 18 Pro Max em um GB cota só esse GB", () => {
    const row = list.find((m) => m.name === "iPhone 18 Pro Max")!.rows.find((r) => r.capacity === "512GB")!;
    const cfg = { ...DEFAULT_VALUATION_CONFIG, customBasePrices: { [row.key]: 7000 } };
    expect(evaluateDevice({ ...perfect, model: "iPhone 18 Pro Max", storage: "512GB" }, cfg).priceable).toBe(true);
    expect(evaluateDevice({ ...perfect, model: "iPhone 18 Pro Max", storage: "256GB" }, cfg).priceable).toBe(false);
  });
});

describe("preço por cor na lista fixa", () => {
  const list = buildPriceList({});
  const row = list.find((m) => m.name === "iPhone 15 Pro")!.rows.find((r) => r.capacity === "256GB")!;
  const color = row.colors[0];

  it("cada linha traz as cores do catálogo", () => {
    expect(row.colors.length).toBeGreaterThan(1);
    expect(new Set(row.colors.map((c) => c.key)).size).toBe(row.colors.length);
  });

  it("a cor com preço próprio vale só para ela; as outras seguem o preço do GB", () => {
    const cfg = { ...DEFAULT_VALUATION_CONFIG, customBasePrices: { [row.key]: 3000, [color.key]: 3400 } };
    const input = { ...perfect, model: "iPhone 15 Pro", storage: "256GB" };
    expect(evaluateDevice({ ...input, color: color.name }, cfg).basePrice).toBe(3400);
    expect(evaluateDevice({ ...input, color: row.colors[1].name }, cfg).basePrice).toBe(3000);
    expect(evaluateDevice(input, cfg).basePrice).toBe(3000);
  });

  it("a sugestão da cor é o valor do GB quando ele tem preço próprio", () => {
    const withGb = buildPriceList({ [row.key]: 3000 }).find((m) => m.name === "iPhone 15 Pro")!.rows.find((r) => r.capacity === "256GB")!;
    expect(withGb.colors[0].suggested).toBe(3000);
  });
});

describe("ajuste por capacidade", () => {
  it("o preço cresce a cada capacidade, inclusive 2TB", () => {
    const rows = buildPriceList({}).find((m) => m.name === "iPhone 17 Pro Max")!.rows;
    const byCap = Object.fromEntries(rows.map((r) => [r.capacity, r.suggested]));
    expect(byCap["512GB"]).toBeGreaterThan(byCap["256GB"]);
    expect(byCap["1TB"]).toBeGreaterThan(byCap["512GB"]);
    expect(byCap["2TB"]).toBeGreaterThan(byCap["1TB"]);
  });
});

describe("geração anterior", () => {
  it("encontra o modelo equivalente da geração anterior", async () => {
    const { previousGenerationName } = await import("../src/lib/iphoneKeys");
    expect(previousGenerationName("iPhone 18 Pro Max")).toBe("iPhone 17 Pro Max");
    expect(previousGenerationName("iPhone 18 Pro")).toBe("iPhone 17 Pro");
    expect(previousGenerationName("iPhone Air")).toBeNull();
    expect(previousGenerationName("iPhone 6")).toBeNull();
  });
});

describe("tabela somente leitura para equipe (buildStaffPriceTable)", () => {
  it("expõe os 18 valores SEMINOVOS e mantém capacidades maiores crescentes sem valores antigos menores", () => {
    const table = buildStaffPriceTable(DEFAULT_VALUATION_CONFIG);
    const priceOf = (name: string, cap: string) =>
      table.find((m) => m.name === name)?.rows.find((r) => r.capacity === cap)?.price;

    expect(priceOf("iPhone 14", "128GB")).toBe(1609.14);
    expect(priceOf("iPhone 14 Plus", "128GB")).toBe(1821.68);
    expect(priceOf("iPhone 14 Pro", "128GB")).toBe(2216.37);
    expect(priceOf("iPhone 14 Pro", "256GB")).toBe(2307.47);
    expect(priceOf("iPhone 14 Pro Max", "128GB")).toBe(2428.91);
    expect(priceOf("iPhone 14 Pro Max", "256GB")).toBe(2611.11);
    expect(priceOf("iPhone 15", "128GB")).toBe(2277.12);
    expect(priceOf("iPhone 15 Plus", "128GB")).toBe(2428.91);
    expect(priceOf("iPhone 15 Pro", "128GB")).toBe(2702.15);
    expect(priceOf("iPhone 15 Pro", "256GB")).toBe(2884.35);
    expect(priceOf("iPhone 15 Pro Max", "256GB")).toBe(3248.68);
    expect(priceOf("iPhone 15 Pro Max", "512GB")).toBe(3370.13);
    expect(priceOf("iPhone 16", "128GB")).toBe(3036.14);
    expect(priceOf("iPhone 16 Plus", "128GB")).toBe(3127.24);
    expect(priceOf("iPhone 16 Pro", "128GB")).toBe(3279.03);
    expect(priceOf("iPhone 16 Pro", "256GB")).toBe(3461.23);
    expect(priceOf("iPhone 16 Pro Max", "256GB")).toBe(4038.05);
    expect(priceOf("iPhone 16 Pro Max", "512GB")).toBe(4159.5);

    for (const modelName of [
      "iPhone 14",
      "iPhone 14 Plus",
      "iPhone 14 Pro",
      "iPhone 14 Pro Max",
      "iPhone 15",
      "iPhone 15 Plus",
      "iPhone 15 Pro",
      "iPhone 15 Pro Max",
      "iPhone 16",
      "iPhone 16 Plus",
      "iPhone 16 Pro",
      "iPhone 16 Pro Max",
    ]) {
      const rows = table.find((m) => m.name === modelName)!.rows;
      for (let i = 1; i < rows.length; i++) {
        expect(rows[i].price).toBeGreaterThan(rows[i - 1].price);
      }
    }
  });

  it("aplica customBasePrices por capacidade e cor e expõe custos de reparo por modelo", () => {
    const cfg = {
      ...DEFAULT_VALUATION_CONFIG,
      customBasePrices: {
        "iphone 15 pro_256gb": 3100,
        "iphone 15 pro_256gb_natural titanium": 3300,
      },
      adjustments: {
        ...DEFAULT_VALUATION_CONFIG.adjustments!,
        modelRepairs: { "iphone 15 pro": { cracked: 750 } },
      },
    };
    const model = buildStaffPriceTable(cfg).find((m) => m.name === "iPhone 15 Pro")!;
    const row = model.rows.find((r) => r.capacity === "256GB")!;
    expect(row.price).toBe(3100);
    expect(row.source).toBe("personalizado");
    expect(row.colors.find((c) => c.name === "Natural Titanium")).toMatchObject({
      price: 3300,
      hasCustomPrice: true,
    });
    expect(row.colors.find((c) => c.name === "Black Titanium")).toMatchObject({
      price: 3100,
      hasCustomPrice: false,
    });
    expect(model.repairs).toEqual({ cracked: 750 });
  });
});
