import {
  IPHONE_CATALOG,
  detectIphoneModel,
  resolveIphoneImageUrl,
  type IphoneModelSpec,
} from "./iphoneCatalog";
import {
  normalizeSearchText,
  type HomeCategory,
  type PriceRangeKey,
  type VitrineProductLike,
  type VitrineSortOption,
} from "./vitrineFilters";

export interface OnDemandColorOption {
  name: string;
  hex: string;
  imageUrl: string;
}

export interface OnDemandProductSpec {
  id: string;
  name: string;
  brand: "Apple";
  category: "iphone_lacrado" | "iphone_seminovo";
  year?: number;
  capacities: string[];
  colors: OnDemandColorOption[];
  defaultImageUrl: string;
}

export const ON_DEMAND_DEFAULT_MODEL_NAMES: readonly string[] = [
  "iPhone Duo",
  "iPhone 18 Pro Max",
  "iPhone 18 Pro",
  "iPhone 17 Pro Max",
  "iPhone 17 Pro",
  "iPhone Air",
  "iPhone 17",
  "iPhone 17e",
  "iPhone 16 Pro Max",
  "iPhone 16 Pro",
  "iPhone 16",
  "iPhone 16e",
  "iPhone 15 Pro Max",
  "iPhone 15 Pro",
  "iPhone 15",
  "iPhone 14",
  "iPhone 13",
];

const TOKEN_FORMATS: Record<string, string> = {
  iphone: "iPhone",
  duo: "Duo",
  ipad: "iPad",
  macbook: "MacBook",
  airpods: "AirPods",
  watch: "Watch",
  pro: "Pro",
  max: "Max",
  plus: "Plus",
  air: "Air",
  mini: "Mini",
  ultra: "Ultra",
  se: "SE",
  xr: "XR",
  xs: "XS",
  e: "e",
  gb: "GB",
  tb: "TB",
  de: "de",
  eua: "EUA",
  usb: "USB",
  usbc: "USB-C",
};

/** Extrai um nome legível a partir do slug da URL (`/produto/iphone-15-pro-1234abcd`). */
export function extractProductNameFromSlug(rawId: string): string {
  const trimmed = String(rawId || "").trim();
  if (!trimmed) return "";

  if (/^\d+$/.test(trimmed)) return "";
  if (/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(trimmed)) {
    return "";
  }
  if (/^[\da-f]{8}$/i.test(trimmed)) return "";

  const withoutSuffix = trimmed
    .replace(/-id-\d+$/i, "")
    .replace(/-[\da-f]{8}$/i, "")
    .trim();
  if (!withoutSuffix) return "";

  const tokens = withoutSuffix.split("-").filter(Boolean);
  if (tokens.length === 0) return "";

  const formatted = tokens.map((token, idx) => {
    const lower = token.toLowerCase();
    if (/^\d+(gb|tb)$/i.test(lower)) {
      return lower.toUpperCase();
    }
    if (/^\d+e$/i.test(lower)) {
      return lower.toLowerCase();
    }
    if (TOKEN_FORMATS[lower] && !(lower === "e" && idx === 0)) {
      return TOKEN_FORMATS[lower];
    }
    if (/^\d+$/.test(lower)) {
      return lower;
    }
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });

  return formatted.join(" ");
}

/** Identifica se um erro do tRPC/API representa produto esgotado ou não encontrado. */
export function isTrpcNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    data?: { code?: unknown };
    shape?: { data?: { code?: unknown } };
    message?: unknown;
  };
  if (err.data?.code === "NOT_FOUND" || err.shape?.data?.code === "NOT_FOUND") {
    return true;
  }
  if (
    typeof err.message === "string" &&
    /esgotado|não encontrado|nao encontrado/i.test(err.message)
  ) {
    return true;
  }
  return false;
}

/** Monta mensagem de encomenda no WhatsApp incluindo variante, cor, capacidade e unidade selecionadas. */
export function buildOnDemandWhatsAppMessage(params: {
  model: string;
  condition?: string;
  storage?: string;
  color?: string;
  unitLabel?: string;
  notes?: string;
}): string {
  const model = params.model.trim() || "iPhone";
  const details = [params.condition, params.storage, params.color]
    .map((part) => (part || "").trim())
    .filter(Boolean);

  const detailPart = details.length > 0 ? ` (${details.join(" · ")})` : "";
  const lines = [
    `Olá, Lojinha do Celular! 📱 Gostaria de encomendar *${model}*${detailPart}. Qual o valor e prazo de chegada?`,
  ];

  if (params.unitLabel?.trim()) {
    lines.push(`📍 Unidade: ${params.unitLabel.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`Observação: ${params.notes.trim()}`);
  }

  return lines.join("\n");
}

/** Monta mensagem de recuperação quando o cliente acessa um link de produto já vendido/esgotado. */
export function buildNotFoundProductWhatsAppMessage(params: {
  productLabel?: string;
  url?: string;
}): string {
  const label = (params.productLabel || "").trim();
  const lines = [
    label
      ? `Olá, Lojinha do Celular! 📱 Vi o link do *${label}*, mas apareceu como esgotado/vendido no site. Vocês têm outro parecido ou conseguem sob encomenda?`
      : `Olá, Lojinha do Celular! 📱 Tentei acessar um aparelho no site, mas ele já foi vendido. Vocês têm opções parecidas em estoque ou sob encomenda?`,
  ];

  if (params.url?.trim()) {
    lines.push(`🔗 ${params.url.trim()}`);
  }

  return lines.join("\n");
}

/** Monta mensagem contextual quando a busca ou filtro na vitrine retorna 0 produtos em estoque. */
export function buildSearchFallbackWhatsAppMessage(params: {
  search?: string;
  categoryLabel?: string;
  storage?: string;
  unitLabel?: string;
}): string {
  const search = (params.search || "").trim();
  const parts: string[] = [];

  if (search) {
    parts.push(`Estou procurando por *"${search}"*`);
  } else if (params.categoryLabel?.trim()) {
    parts.push(`Estou procurando opções em *${params.categoryLabel.trim()}*`);
  } else {
    parts.push(`Estou procurando um aparelho na Lojinha do Celular`);
  }

  const extras: string[] = [];
  if (params.categoryLabel?.trim() && search) {
    extras.push(`categoria ${params.categoryLabel.trim()}`);
  }
  if (params.storage?.trim()) {
    extras.push(params.storage.trim());
  }
  if (params.unitLabel?.trim()) {
    extras.push(`unidade ${params.unitLabel.trim()}`);
  }

  const extraText = extras.length > 0 ? ` (${extras.join(" · ")})` : "";
  return `Olá, Lojinha do Celular! 📱 ${parts.join("")}${extraText}. Vocês têm disponível ou conseguem sob encomenda?`;
}

/** Monta mensagem dedicada para simular entrada + parcelamento na página do produto. */
export function buildInstallmentSimulationMessage(params: {
  cleanTitle: string;
  conditionLabel: string;
  displaySku: string;
  formattedPrice: string;
  unitLocationText: string;
}): string {
  return [
    `*Olá, Lojinha do Celular!* 📱`,
    `Gostaria de simular uma entrada + parcelamento no cartão para:`,
    ``,
    `*${params.cleanTitle}* (${params.conditionLabel}) — cód. ${params.displaySku}`,
    `Valor à vista no Pix: ${params.formattedPrice}`,
    `📍 Unidade: ${params.unitLocationText}`,
    ``,
    `Como ficam as parcelas dando uma entrada?`,
  ].join("\n");
}

function toOnDemandSpec(spec: IphoneModelSpec): OnDemandProductSpec | null {
  if (!Array.isArray(spec.colors) || spec.colors.length === 0) return null;

  const colors: OnDemandColorOption[] = spec.colors.map((c) => ({
    name: c.name,
    hex: c.hex,
    imageUrl: resolveIphoneImageUrl(c.imageUrl || spec.defaultImageUrl) || "",
  }));

  const slug = spec.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return {
    id: `on-demand-${slug}`,
    name: spec.name,
    brand: "Apple",
    category: "iphone_lacrado",
    year: spec.year,
    capacities: [...spec.capacities],
    colors,
    defaultImageUrl: colors.find((c) => c.imageUrl)?.imageUrl ?? "",
  };
}

function hasAnyAvailableVariant(
  product: Pick<VitrineProductLike, "variants">,
): boolean {
  if (!Array.isArray(product.variants) || product.variants.length === 0) {
    return false;
  }
  return product.variants.some((v) => {
    const qty = (v as { quantity?: number | null }).quantity;
    return Boolean(v.available) && (qty == null || qty > 0);
  });
}

/**
 * Seleciona modelos Apple para exibição "Sob encomenda" na vitrine quando não há
 * pronta entrega correspondente (ou para complementar buscas sem estoque).
 */
export function selectOnDemandCatalog(
  inStockProducts: readonly Pick<VitrineProductLike, "name" | "category" | "variants">[],
  options?: {
    search?: string;
    category?: HomeCategory;
    storage?: string;
    limit?: number;
  },
): OnDemandProductSpec[] {
  if (options?.category === "android" || options?.category === "acessorio") {
    return [];
  }

  const inStockModelNames = new Set<string>();
  for (const product of inStockProducts) {
    if (!hasAnyAvailableVariant(product)) continue;
    const detected = detectIphoneModel(product.name);
    if (detected) {
      inStockModelNames.add(normalizeSearchText(detected.name));
    } else {
      inStockModelNames.add(normalizeSearchText(product.name));
    }
  }

  const candidates = IPHONE_CATALOG.map(toOnDemandSpec).filter(
    (item): item is OnDemandProductSpec => item !== null,
  );

  const searchTerm = normalizeSearchText(options?.search || "");
  let filtered: OnDemandProductSpec[];

  if (searchTerm) {
    filtered = candidates.filter((item) => {
      if (inStockModelNames.has(normalizeSearchText(item.name))) return false;
      const matchesName = normalizeSearchText(item.name).includes(searchTerm);
      const matchesCap = item.capacities.some((cap) =>
        normalizeSearchText(cap).includes(searchTerm),
      );
      const matchesColor = item.colors.some((color) =>
        normalizeSearchText(color.name).includes(searchTerm),
      );
      return matchesName || matchesCap || matchesColor;
    });
  } else {
    const byName = new Map(
      candidates.map((item) => [normalizeSearchText(item.name), item]),
    );
    filtered = ON_DEMAND_DEFAULT_MODEL_NAMES.map((name) =>
      byName.get(normalizeSearchText(name)),
    ).filter(
      (item): item is OnDemandProductSpec =>
        item !== undefined &&
        !inStockModelNames.has(normalizeSearchText(item.name)),
    );
  }

  if (options?.storage) {
    const targetStorage = normalizeSearchText(options.storage);
    filtered = filtered.filter((item) =>
      item.capacities.some((cap) => normalizeSearchText(cap) === targetStorage),
    );
  }

  const limit = options?.limit ?? 18;
  return limit > 0 ? filtered.slice(0, limit) : [];
}

export type VitrineGridItem<T> =
  | { kind: "stock"; product: T }
  | { kind: "on_demand"; product: OnDemandProductSpec };

function getModelOrderRank(name: string): number {
  const n = normalizeSearchText(name);

  if (n.includes("iphone duo")) {
    return 1900;
  }

  let gen = 0;
  const iphoneMatch = n.match(/iphone\s*(\d+)/i);
  if (iphoneMatch) {
    gen = parseInt(iphoneMatch[1], 10);
  } else if (n.includes("iphone air")) {
    gen = 17;
  } else if (
    n.includes("iphone x") ||
    n.includes("iphone xs") ||
    n.includes("iphone xr")
  ) {
    gen = 10;
  } else if (n.includes("iphone se")) {
    gen = 9;
  } else if (n.includes("iphone 8")) {
    gen = 8;
  } else if (n.includes("iphone 7")) {
    gen = 7;
  }

  if (gen === 0) return 0;

  let tier = 0.1;
  if (n.includes("pro max")) tier = 0.9;
  else if (n.includes("pro")) tier = 0.8;
  else if (n.includes("air")) tier = 0.4;
  else if (n.includes("plus")) tier = 0.3;
  else if (/\b\d+e\b/i.test(n)) tier = 0.08;
  else if (n.includes("mini")) tier = 0.05;

  return gen * 100 + tier * 10;
}

function isAppleProduct(item: Pick<VitrineProductLike, "brand" | "name" | "category">): boolean {
  const brand = (item.brand || "").toLowerCase();
  const name = item.name.toLowerCase();
  return (
    brand.includes("apple") ||
    name.includes("iphone") ||
    item.category.includes("iphone")
  );
}

/**
 * Intercala aparelhos em estoque e modelos sob encomenda na mesma grade
 * ordenados por geração/modelo (sem separar em duas seções).
 */
export function mergeVitrineWithOnDemand<T extends VitrineProductLike>(
  stockProducts: readonly T[],
  onDemandProducts: readonly OnDemandProductSpec[],
  options: {
    sortBy: VitrineSortOption;
    priceKey: PriceRangeKey;
  },
): VitrineGridItem<T>[] {
  if (options.priceKey !== "todos" || onDemandProducts.length === 0) {
    return stockProducts.map((product) => ({ kind: "stock", product }));
  }

  if (options.sortBy === "menor_preco" || options.sortBy === "maior_preco") {
    const sortedOnDemand = [...onDemandProducts].sort(
      (a, b) => getModelOrderRank(b.name) - getModelOrderRank(a.name),
    );
    return [
      ...stockProducts.map((product) => ({ kind: "stock" as const, product })),
      ...sortedOnDemand.map((product) => ({ kind: "on_demand" as const, product })),
    ];
  }

  const combined: Array<{ item: VitrineGridItem<T>; index: number }> = [
    ...stockProducts.map((product, index) => ({
      item: { kind: "stock" as const, product },
      index,
    })),
    ...onDemandProducts.map((product, offset) => ({
      item: { kind: "on_demand" as const, product },
      index: stockProducts.length + offset,
    })),
  ];

  combined.sort((a, b) => {
    const aApple =
      a.item.kind === "on_demand" || isAppleProduct(a.item.product);
    const bApple =
      b.item.kind === "on_demand" || isAppleProduct(b.item.product);
    if (aApple !== bApple) return aApple ? -1 : 1;

    if (!aApple && !bApple) {
      return a.index - b.index;
    }

    if (options.sortBy === "lacrados_primeiro") {
      const aConditionGroup =
        a.item.kind === "on_demand" ||
        a.item.product.condition === "lacrado" ||
        a.item.product.condition === "novo" ||
        a.item.product.category === "iphone_lacrado"
          ? 1
          : 0;
      const bConditionGroup =
        b.item.kind === "on_demand" ||
        b.item.product.condition === "lacrado" ||
        b.item.product.condition === "novo" ||
        b.item.product.category === "iphone_lacrado"
          ? 1
          : 0;
      if (aConditionGroup !== bConditionGroup) {
        return bConditionGroup - aConditionGroup;
      }
    }

    const rankA = getModelOrderRank(a.item.product.name);
    const rankB = getModelOrderRank(b.item.product.name);
    if (rankA !== rankB) return rankB - rankA;

    if (a.item.kind !== b.item.kind) {
      return a.item.kind === "stock" ? -1 : 1;
    }

    if (a.item.kind === "stock" && b.item.kind === "stock") {
      const featA = a.item.product.featured ? 1 : 0;
      const featB = b.item.product.featured ? 1 : 0;
      if (featA !== featB) return featB - featA;

      const lacA =
        a.item.product.condition === "lacrado" ||
        a.item.product.category === "iphone_lacrado"
          ? 1
          : 0;
      const lacB =
        b.item.product.condition === "lacrado" ||
        b.item.product.category === "iphone_lacrado"
          ? 1
          : 0;
      if (lacA !== lacB) return lacB - lacA;
    }

    return a.index - b.index;
  });

  return combined.map((entry) => entry.item);
}
