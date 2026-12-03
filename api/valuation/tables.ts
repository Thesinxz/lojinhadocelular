/** Tabelas de preço da loja. SOMENTE no servidor: nunca importar a partir de src/. */

import type { IphoneReferencePrice } from "@contracts/valuation";

export type { IphoneReferencePrice };

export const IPHONE_REFERENCE_PRICES: IphoneReferencePrice[] = [
  { model: "iPhone 13", capacity: "128GB", color: "Blue", priceUsd: 290.0, priceBrl: 1450.0 },
  { model: "iPhone 13", capacity: "128GB", color: "Starlight", priceUsd: 290.0, priceBrl: 1450.0 },
  { model: "iPhone 13", capacity: "256GB", color: "Blue", priceUsd: 310.0, priceBrl: 1550.0 },
  { model: "iPhone 13", capacity: "256GB", color: "Starlight", priceUsd: 310.0, priceBrl: 1550.0 },
  { model: "iPhone 13", capacity: "512GB", color: "Blue", priceUsd: 330.0, priceBrl: 1650.0 },
  { model: "iPhone 13", capacity: "512GB", color: "Starlight", priceUsd: 330.0, priceBrl: 1650.0 },
  { model: "iPhone 13 Pro Max", capacity: "128GB", color: "Graphite", priceUsd: 450.0, priceBrl: 2250.0 },
  { model: "iPhone 13 Pro Max", capacity: "128GB", color: "Silver", priceUsd: 450.0, priceBrl: 2250.0 },
  { model: "iPhone 13 Pro Max", capacity: "128GB", color: "Gold", priceUsd: 450.0, priceBrl: 2250.0 },
  { model: "iPhone 13 Pro Max", capacity: "128GB", color: "Sierra Blue", priceUsd: 450.0, priceBrl: 2250.0 },
  { model: "iPhone 13 Pro Max", capacity: "256GB", color: "Sierra Blue", priceUsd: 480.0, priceBrl: 2400.0 },
  { model: "iPhone 13 Pro Max", capacity: "256GB", color: "Gold", priceUsd: 480.0, priceBrl: 2400.0 },
  { model: "iPhone 13 Pro Max", capacity: "256GB", color: "Alpine Green", priceUsd: 480.0, priceBrl: 2400.0 },
  { model: "iPhone 13 Pro Max", capacity: "512GB", color: "Sierra Blue", priceUsd: 500.0, priceBrl: 2500.0 },
  { model: "iPhone 13 Pro Max", capacity: "512GB", color: "Gold", priceUsd: 500.0, priceBrl: 2500.0 },
  { model: "iPhone 13 Pro Max", capacity: "512GB", color: "Alpine Green", priceUsd: 500.0, priceBrl: 2500.0 },
  // Base SEMINOVOS — Declaração 85% | Miami → PY 9%
  { model: "iPhone 14", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 1609.14 },
  { model: "iPhone 14 Plus", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 1821.68 },
  { model: "iPhone 14 Pro", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 2216.37 },
  { model: "iPhone 14 Pro", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 2307.47 },
  { model: "iPhone 14 Pro Max", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 2428.91 },
  { model: "iPhone 14 Pro Max", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 2611.11 },
  { model: "iPhone 15", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 2277.12 },
  { model: "iPhone 15 Plus", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 2428.91 },
  { model: "iPhone 15 Pro", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 2702.15 },
  { model: "iPhone 15 Pro", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 2884.35 },
  { model: "iPhone 15 Pro Max", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 3248.68 },
  { model: "iPhone 15 Pro Max", capacity: "512GB", color: "", priceUsd: 0, priceBrl: 3370.13 },
  { model: "iPhone 16", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 3036.14 },
  { model: "iPhone 16 Plus", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 3127.24 },
  { model: "iPhone 16 Pro", capacity: "128GB", color: "", priceUsd: 0, priceBrl: 3279.03 },
  { model: "iPhone 16 Pro", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 3461.23 },
  { model: "iPhone 16 Pro Max", capacity: "256GB", color: "", priceUsd: 0, priceBrl: 4038.05 },
  { model: "iPhone 16 Pro Max", capacity: "512GB", color: "", priceUsd: 0, priceBrl: 4159.50 },
  { model: "iPhone 17", capacity: "256GB", color: "Sage", priceUsd: 740.0, priceBrl: 3700.0 },
  { model: "iPhone 17", capacity: "512GB", color: "Sage", priceUsd: 760.0, priceBrl: 3800.0 },
  { model: "iPhone 17 Pro", capacity: "1TB", color: "Cosmic Orange", priceUsd: 1120.0, priceBrl: 5600.0 },
  { model: "iPhone Air", capacity: "512GB", color: "Cloud White", priceUsd: 780.0, priceBrl: 3900.0 },
  { model: "iPhone XS Max", capacity: "256GB", color: "Space Gray", priceUsd: 180.0, priceBrl: 900.0 },
  { model: "iPhone XS Max", capacity: "512GB", color: "Space Gray", priceUsd: 200.0, priceBrl: 1000.0 },
];


// Preços de referência de mercado para compra/troca técnica (valores base para capacidade padrão/inicial Grau A)
export const BASE_IPHONE_VALUES: Record<string, number> = {
  // Linha 17 / Air
  "iphone 17 pro max": 5800,
  "iphone 17 pro": 5000,
  "iphone 17": 3700,
  "iphone air": 3700,

  // Linha 16
  "iphone 16 pro max": 4038.05,
  "iphone 16 pro": 3279.03,
  "iphone 16 plus": 3127.24,
  "iphone 16": 3036.14,
  "iphone 16e": 2500,

  // Linha 15
  "iphone 15 pro max": 3248.68,
  "iphone 15 pro": 2702.15,
  "iphone 15 plus": 2428.91,
  "iphone 15": 2277.12,

  // Linha 14
  "iphone 14 pro max": 2428.91,
  "iphone 14 pro": 2216.37,
  "iphone 14 plus": 1821.68,
  "iphone 14": 1609.14,

  // Linha 13
  "iphone 13 pro max": 2250,
  "iphone 13 pro": 1850,
  "iphone 13": 1450,
  "iphone 13 mini": 1250,

  // Linha 12
  "iphone 12 pro max": 1650,
  "iphone 12 pro": 1400,
  "iphone 12": 1150,
  "iphone 12 mini": 950,

  // Linha 11
  "iphone 11 pro max": 1250,
  "iphone 11 pro": 1050,
  "iphone 11": 850,

  // Linhas Anteriores
  "iphone xr": 650,
  "iphone xs max": 850,
  "iphone xs": 650,
  "iphone x": 550,
  "iphone se (3ª geracao)": 900,
  "iphone se (2ª geracao)": 600,
};

// Preços de referência de venda na loja para cálculo da volta (trade-in delta)
export const TARGET_STORE_VALUES: Record<string, number> = {
  "iphone 17 pro max": 10200,
  "iphone 17 pro": 9100,
  "iphone 17": 7200,
  "iphone air": 7800,
  "iphone 17e": 5100,
  "iphone 16 pro max": 7900,
  "iphone 16 pro": 6900,
  "iphone 16 plus": 5800,
  "iphone 16": 5200,
  "iphone 16e": 4300,
  "iphone 15 pro max": 6100,
  "iphone 15 pro": 5200,
  "iphone 15 plus": 4400,
  "iphone 15": 4000,
  "iphone 14 pro max": 4800,
  "iphone 14 pro": 4100,
  "iphone 14 plus": 3400,
  "iphone 14": 3100,
  "iphone 13 pro max": 3700,
  "iphone 13 pro": 3200,
  "iphone 13": 2600,
  "iphone 12 pro max": 2900,
  "iphone 12": 2000,
  "iphone 11": 1500,
};

/** `defaultBasePrice: 0` = sem preço padrão: o modelo fica "sob consulta" até o dono definir o valor no painel. */
export const POPULAR_CONFIG_IPHONES: Array<{ id: string; name: string; defaultBasePrice: number }> = [
  { id: "iphone 18 pro max", name: "iPhone 18 Pro Max", defaultBasePrice: 0 },
  { id: "iphone 18 pro", name: "iPhone 18 Pro", defaultBasePrice: 0 },
  { id: "iphone 17 pro max", name: "iPhone 17 Pro Max", defaultBasePrice: 5800 },
  { id: "iphone 17 pro", name: "iPhone 17 Pro", defaultBasePrice: 5000 },
  { id: "iphone 17", name: "iPhone 17", defaultBasePrice: 3700 },
  { id: "iphone air", name: "iPhone Air", defaultBasePrice: 3700 },
  { id: "iphone 16 pro max", name: "iPhone 16 Pro Max", defaultBasePrice: 4038.05 },
  { id: "iphone 16 pro", name: "iPhone 16 Pro", defaultBasePrice: 3279.03 },
  { id: "iphone 16 plus", name: "iPhone 16 Plus", defaultBasePrice: 3127.24 },
  { id: "iphone 16", name: "iPhone 16", defaultBasePrice: 3036.14 },
  { id: "iphone 16e", name: "iPhone 16e", defaultBasePrice: 2500 },
  { id: "iphone 15 pro max", name: "iPhone 15 Pro Max", defaultBasePrice: 3248.68 },
  { id: "iphone 15 pro", name: "iPhone 15 Pro", defaultBasePrice: 2702.15 },
  { id: "iphone 15 plus", name: "iPhone 15 Plus", defaultBasePrice: 2428.91 },
  { id: "iphone 15", name: "iPhone 15", defaultBasePrice: 2277.12 },
  { id: "iphone 14 pro max", name: "iPhone 14 Pro Max", defaultBasePrice: 2428.91 },
  { id: "iphone 14 pro", name: "iPhone 14 Pro", defaultBasePrice: 2216.37 },
  { id: "iphone 14 plus", name: "iPhone 14 Plus", defaultBasePrice: 1821.68 },
  { id: "iphone 14", name: "iPhone 14", defaultBasePrice: 1609.14 },
  { id: "iphone 13 pro max", name: "iPhone 13 Pro Max", defaultBasePrice: 2250 },
  { id: "iphone 13 pro", name: "iPhone 13 Pro", defaultBasePrice: 1850 },
  { id: "iphone 13", name: "iPhone 13", defaultBasePrice: 1450 },
  { id: "iphone 12 pro max", name: "iPhone 12 Pro Max", defaultBasePrice: 1650 },
  { id: "iphone 12", name: "iPhone 12", defaultBasePrice: 1150 },
  { id: "iphone 11 pro max", name: "iPhone 11 Pro Max", defaultBasePrice: 1250 },
  { id: "iphone 11", name: "iPhone 11", defaultBasePrice: 850 },
  { id: "iphone xs max", name: "iPhone XS Max", defaultBasePrice: 850 },
];

