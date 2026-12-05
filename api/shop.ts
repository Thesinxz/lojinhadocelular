import { loadValuationConfig } from "./adminValuation";
import { evaluateDevice } from "./valuation/engine";
import { createRouter, publicQuery } from "./middleware";
import { getDb, ensureTables, getPool } from "./queries/connection";
import { products, evaluations } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { SETTING_KEYS } from "../contracts/types";
import { env } from "./lib/env";
import { getErpCatalog, getCachedErpCatalogIfWarm } from "./erp/service";
import type { ErpFetchResult, ShopProduct } from "./erp/types";
import {
  extractProductIdFromShareSlug,
  extractProductUuidPrefixFromShareSlug,
} from "../src/lib/productUrls";
import type { StoreUnitAvailability } from "./erp/types";
import { getShopPublicSettings } from "./services/settingsStore";
import { dispatchCustomerEventInBackground } from "./services/autoMessages";
import { runLoyaltyCheckInBackground } from "./services/loyaltyCheck";
import { declaredLojinhaPurchase } from "@contracts/loyalty";
import { isValidCpf, normalizeBrazilPhone } from "@contracts/brDocs";
import {
  allowPageView,
  classifySource,
  deviceFromUserAgent,
  isBotUserAgent,
  normalizeViewPath,
  recordPageView,
  visitorHash,
} from "./services/pageViews";
import { allowInterestClick, recordProductInterest } from "./services/productInterest";
import { getRecentBuyers } from "./services/socialProof";
import { getSingleSetting } from "./services/settingsStore";
import { clientIpFromRequest } from "./auth";
import { sanitizeVisit } from "@contracts/visit";
import { sendPushToEvaluationStaff } from "./services/pushNotifications";
import { DASHBOARD_TIMEZONE, localDateKey } from "./dashboard";
import {
  notifyEvaluationCreated,
  persistEvaluationNotificationStatus,
} from "./services/evaluationNotification";
import {
  createEvaluationPhotoUploadUrl,
  prepareEvaluationPhotosForStorage,
} from "./services/evaluationPhotoStorage";

export const PUBLIC_SETTING_KEYS = [
  SETTING_KEYS.whatsappJardim,
  SETTING_KEYS.whatsappGll,
  SETTING_KEYS.addressJardim,
  SETTING_KEYS.addressGll,
  SETTING_KEYS.mapsJardim,
  SETTING_KEYS.mapsGll,
  SETTING_KEYS.installmentsMax,
  SETTING_KEYS.installmentFees,
  SETTING_KEYS.debitPixFee,
  SETTING_KEYS.popupEnabled,
  SETTING_KEYS.heroImages,
  SETTING_KEYS.warrantyBadgeText,
  SETTING_KEYS.retentionAuto,
  SETTING_KEYS.retentionOpenMonths,
  SETTING_KEYS.retentionClosedMonths,
  SETTING_KEYS.privacyOfficerName,
  SETTING_KEYS.privacyEmail,
  SETTING_KEYS.seasonalThemeMode,
  SETTING_KEYS.seasonalThemeIntensity,
  SETTING_KEYS.seasonalThemeCustomBadge,
] as const;

const CATALOG_EDGE_CACHE = "public, max-age=30, s-maxage=120, stale-while-revalidate=300";
const SETTINGS_EDGE_CACHE = "public, max-age=120, s-maxage=300, stale-while-revalidate=600";
const SOCIAL_PROOF_EDGE_CACHE = "public, max-age=300, s-maxage=600, stale-while-revalidate=1200";

export async function getPublicSettings() {
  return getShopPublicSettings(PUBLIC_SETTING_KEYS);
}

export function formatCatalogStatusFromErp(erp: ErpFetchResult) {
  return {
    erpEnabled: true as boolean,
    status: erp.status,
    message: erp.message,
    count: erp.products.length,
  };
}

export function filterAndSortPublicProducts<
  T extends Parameters<typeof sortProductsBackend>[0][number] & { active?: boolean }
>(
  productsList: T[],
  input?: { category?: string; brand?: string },
): T[] {
  let list = productsList.filter((p) => p.active !== false);
  if (input?.category) {
    list = list.filter((p) => p.category === input.category);
  }
  if (input?.brand) {
    list = list.filter((p) => (p.brand || "").toLowerCase() === input.brand!.toLowerCase());
  }
  return sortProductsBackend(list);
}

export function findPublicProductInList<
  T extends {
    id: string | number;
    externalId?: string | null;
    alternateIds?: string[];
    active?: boolean;
    variants?: { notes?: unknown }[];
  }
>(productsList: T[], rawId: string | number): T | undefined {
  const idStr = String(rawId).trim();
  const shortUuid = extractProductIdFromShareSlug(idStr);
  const uuidPrefix = extractProductUuidPrefixFromShareSlug(idStr);
  const productId = shortUuid ?? idStr;

  const exactMatch = productsList.find(
    (p) =>
      String(p.id) === productId ||
      p.externalId === productId ||
      p.alternateIds?.includes(productId),
  );
  const prefixMatches = uuidPrefix
    ? productsList.filter(
        (p) =>
          String(p.id).toLowerCase().startsWith(uuidPrefix.toLowerCase()) ||
          String(p.externalId || "").toLowerCase().startsWith(uuidPrefix.toLowerCase()),
      )
    : [];
  const found = exactMatch || (prefixMatches.length === 1 ? prefixMatches[0] : undefined);
  if (found && found.active !== false) {
    return sanitizePublicProduct(found);
  }
  return undefined;
}

/**
 * Monta o pacote inicial para hidratação no HTML da Home usando apenas dados já
 * quentes em memória (nunca dispara requisição externa ao ERP durante o HTML).
 */
export function getWarmPublicHomeCatalogSnapshot(): {
  catalogStatus?: ReturnType<typeof formatCatalogStatusFromErp>;
  products?: ShopProduct[];
} {
  if (!env.erpCatalogEnabled) {
    return {
      catalogStatus: {
        erpEnabled: false,
        status: "disabled" as ErpFetchResult["status"] | "disabled",
        message: undefined,
        count: 0,
      } as unknown as ReturnType<typeof formatCatalogStatusFromErp>,
    };
  }
  const erp = getCachedErpCatalogIfWarm();
  if (!erp) return {};
  return {
    catalogStatus: formatCatalogStatusFromErp(erp),
    products: erp.status === "ok" ? filterAndSortPublicProducts(erp.products) : [],
  };
}

function getProductModelRank(name: string): number {
  const n = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  // Se for iPhone, extrai o número da geração (ex: "iphone 16 pro max" => 16)
  const iphoneMatch = n.match(/iphone\s*(\d+)/i);
  let gen = 0;
  if (iphoneMatch) {
    gen = parseInt(iphoneMatch[1], 10);
  } else if (n.includes("iphone x") || n.includes("iphone xs") || n.includes("iphone xr")) {
    gen = 10;
  } else if (n.includes("iphone 8")) {
    gen = 8;
  } else if (n.includes("iphone 7")) {
    gen = 7;
  } else if (n.includes("iphone se")) {
    gen = 9;
  }

  // Tier da versão (Pro Max = 0.9 > Pro = 0.8 > Plus = 0.3 > Normal = 0.1 > Mini = 0.05)
  let tier = 0.1;
  if (n.includes("pro max")) tier = 0.9;
  else if (n.includes("pro")) tier = 0.8;
  else if (n.includes("plus")) tier = 0.3;
  else if (n.includes("mini")) tier = 0.05;

  return gen * 100 + tier * 10;
}

function getProductGroupPriority(p: { brand?: string; name: string; category: string; condition: string }): number {
  const brand = (p.brand || "").toLowerCase();
  const name = p.name.toLowerCase();
  const isApple = brand.includes("apple") || name.includes("iphone") || p.category.includes("iphone");
  const isLacrado = p.condition === "lacrado" || p.condition === "novo" || p.category === "iphone_lacrado";
  const isSeminovo = p.condition === "seminovo" || p.category === "iphone_seminovo";

  if (isApple && isLacrado) {
    return 3; // 1º LUGAR: iPhones Lacrados
  }
  if (isApple || isSeminovo) {
    return 2; // 2º LUGAR: iPhones Seminovos
  }
  return 1;   // 3º LUGAR: Outras Marcas (Xiaomi, Realme, Tecno, Infinix, Androids, Acessórios)
}

export function sanitizePublicProduct<
  T extends { variants?: { notes?: unknown }[] }
>(prod: T): T {
  if (!prod || !Array.isArray(prod.variants)) return prod;
  return {
    ...prod,
    variants: prod.variants.map((v) => {
      const { notes: _notes, ...rest } = v;
      return rest;
    }),
  } as T;
}

export function sanitizePublicProducts<
  T extends { variants?: { notes?: unknown }[] }
>(list: T[]): T[] {
  return list.map((p) => sanitizePublicProduct(p));
}

function sortProductsBackend<
  T extends {
    name: string;
    brand?: string;
    condition: string;
    category: string;
    featured: boolean;
    variants: {
      priceCash: number;
      available: boolean;
      notes?: string | null;
      unitAvailability?: StoreUnitAvailability;
      stockJardim?: number;
      stockGuiaLopes?: number;
    }[];
    unitAvailability?: StoreUnitAvailability;
    stockJardim?: number;
    stockGuiaLopes?: number;
  },
>(list: T[]): T[] {
  const sorted = [...list].sort((a, b) => {
    // 1º HIERARQUIA DE GRUPOS:
    //   - Grupo 3: iPhones Lacrados
    //   - Grupo 2: iPhones Seminovos
    //   - Grupo 1: Outras Marcas (Xiaomi, Realme, Tecno, Infinix...)
    const groupA = getProductGroupPriority(a);
    const groupB = getProductGroupPriority(b);
    if (groupA !== groupB) return groupB - groupA;

    // 2º Destaques (featured)
    const featA = a.featured ? 1 : 0;
    const featB = b.featured ? 1 : 0;
    if (featA !== featB) return featB - featA;

    // 3º Modelo mais recente primeiro (iPhone 16 > 15 > 14 > 13)
    const rankA = getProductModelRank(a.name);
    const rankB = getProductModelRank(b.name);
    if (rankA !== rankB) return rankB - rankA;

    const pricesA = a.variants.filter((v) => v.available).map((v) => v.priceCash);
    const pricesB = b.variants.filter((v) => v.available).map((v) => v.priceCash);
    const priceA = pricesA.length > 0 ? Math.min(...pricesA) : 0;
    const priceB = pricesB.length > 0 ? Math.min(...pricesB) : 0;
    return priceB - priceA;
  });

  return sanitizePublicProducts(sorted);
}

// Rate Limiter em memória para envio de avaliações por IP (máx. 5 envios por 10 minutos)
const evaluationSubmissions = new Map<string, { count: number; resetTime: number }>();
const MAX_EVALUATIONS_PER_WINDOW = 5;
const EVALUATION_WINDOW_MS = 10 * 60 * 1000; // 10 minutos

export function checkEvaluationRateLimit(req: Request): boolean {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    "unknown-client";

  const now = Date.now();
  const record = evaluationSubmissions.get(ip);

  if (record && record.resetTime > now) {
    if (record.count >= MAX_EVALUATIONS_PER_WINDOW) {
      return false;
    }
    record.count += 1;
  } else {
    evaluationSubmissions.set(ip, { count: 1, resetTime: now + EVALUATION_WINDOW_MS });
  }

  if (evaluationSubmissions.size > 1000) {
    for (const [key, val] of evaluationSubmissions.entries()) {
      if (val.resetTime < now) evaluationSubmissions.delete(key);
    }
  }

  return true;
}

export function resetEvaluationRateLimitForTesting() {
  evaluationSubmissions.clear();
}

/** Entrada do formulário do Troca Fácil (exportada para testes). */
export const submitEvaluationInput = z.object({
  name: z.string().min(1).max(120),
  whatsapp: z
    .string()
    .min(1)
    .max(30)
    .refine((value) => normalizeBrazilPhone(value) !== null, "Informe um WhatsApp válido com DDD e número completo.")
    .transform((value) => normalizeBrazilPhone(value)!),
  model: z.string().min(1).max(120),
  storage: z.string().max(30).optional().default(""),
  color: z.string().max(60).optional().default(""),
  purchaseLocation: z.string().max(100).optional().default(""),
  targetModel: z.string().max(120).optional().default(""),
  targetDetails: z.string().max(160).optional().default(""),
  visitPreference: z.string().max(20).optional().default(""),
  faceId: z.string().max(30).optional().default(""),
  screenOriginal: z.string().max(30).optional().default(""),
  batteryOriginal: z.string().max(30).optional().default(""),
  camerasOk: z.string().max(30).optional().default(""),
  audioOk: z.string().max(30).optional().default(""),
  chargingPortOk: z.string().max(30).optional().default(""),
  openedBefore: z.string().max(30).optional().default(""),
  hasBox: z.string().max(30).optional().default(""),
  icloudFree: z.string().max(30).optional().default(""),
  /** CPF só para conferir o bônus de fidelidade no ERP: nunca é gravado. */
  cpf: z.string().max(20).optional(),
  visualCondition: z.string().max(100).optional().default(""),
  condition: z.string().min(1).max(60),
  battery: z.string().min(1).max(60),
  notes: z.string().max(1000).optional().default(""),
  photosCount: z.number().int().min(0).max(50).optional().default(0),
  photos: z
    .array(
      z.object({
        key: z.string().max(40),
        label: z.string().max(80),
        url: z.string().max(10_000_000),
        storage: z.enum(["inline", "s3"]).optional(),
        objectKey: z.string().max(300).optional(),
        name: z.string().max(120).optional(),
        size: z.number().optional(),
      }),
    )
    .optional()
    .default([]),
  /** Loja escolhida pelo cliente no Troca Fácil. */
  unit: z.enum(["jardim", "gll"]).optional(),
});

export const shopRouter = createRouter({
  // Status de conexão e integridade do catálogo da loja
  catalogStatus: publicQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", CATALOG_EDGE_CACHE);
    if (!env.erpCatalogEnabled) {
      return {
        erpEnabled: false,
        status: "disabled" as const,
        message: undefined as string | undefined,
        count: 0,
      };
    }
    const erp = await getErpCatalog();
    return formatCatalogStatusFromErp(erp);
  }),

  // Catálogo público: ERP oficial (quando ativado) ou banco local
  products: publicQuery
    .input(
      z
        .object({
          category: z.enum(["iphone_lacrado", "iphone_seminovo", "android", "acessorio"]).optional(),
          brand: z.string().max(60).optional(),
        })
        .optional(),
    )
    .query(async ({ input, ctx }) => {
      ctx.resHeaders.set("Cache-Control", CATALOG_EDGE_CACHE);

      // Requisito 3 & 8: Quando ERP_CATALOG_ENABLED=true, o ERP é a fonte oficial
      if (env.erpCatalogEnabled) {
        const erp = await getErpCatalog();
        if (erp.status === "ok") {
          return filterAndSortPublicProducts(erp.products, input);
        }
        // Se a API estiver fora do ar ou sem produtos, nunca exibe produtos antigos ou locais
        return [];
      }

      try {
        const db = getDb();
        await ensureTables();
        const filters = [eq(products.active, true)];
        if (input?.category) {
          filters.push(eq(products.category, input.category));
        }
        if (input?.brand) {
          filters.push(eq(products.brand, input.brand));
        }

        const list = await db.query.products.findMany({
          where: and(...filters),
          with: { variants: true },
        });

        const localizedList = list.map((p) => ({
          ...p,
          unitAvailability: "jardim" as StoreUnitAvailability,
          stockJardim: 1,
          stockGuiaLopes: 0,
          variants: p.variants.map((v) => ({
            ...v,
            unitAvailability: "jardim" as StoreUnitAvailability,
            stockJardim: v.quantity ?? 1,
            stockGuiaLopes: 0,
          })),
        }));

        return sortProductsBackend(localizedList);
      } catch (err) {
        console.error("Erro ao buscar produtos públicos:", err);
        return [];
      }
    }),

  featured: publicQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", CATALOG_EDGE_CACHE);
    if (env.erpCatalogEnabled) {
      const erp = await getErpCatalog();
      if (erp.status === "ok") {
        const activeList = erp.products.filter((p) => p.active !== false);
        const explicitlyFeatured = activeList.filter((p) => p.featured);
        const list = explicitlyFeatured.length > 0 ? explicitlyFeatured : activeList.slice(0, 12);
        return sortProductsBackend(list);
      }
      return [];
    }

    try {
      const db = getDb();
      await ensureTables();
      const list = await db.query.products.findMany({
        where: and(eq(products.active, true), eq(products.featured, true)),
        with: { variants: true },
        limit: 12,
      });
      const localizedList = list.map((p) => ({
        ...p,
        unitAvailability: "jardim" as StoreUnitAvailability,
        stockJardim: 1,
        stockGuiaLopes: 0,
        variants: p.variants.map((v) => ({
          ...v,
          unitAvailability: "jardim" as StoreUnitAvailability,
          stockJardim: v.quantity ?? 1,
          stockGuiaLopes: 0,
        })),
      }));
      return sortProductsBackend(localizedList);
    } catch (err) {
      console.error("Erro ao buscar destaques públicos:", err);
      return [];
    }
  }),

  product: publicQuery
    .input(z.object({ id: z.union([z.string(), z.number()]) }))
    .query(async ({ input, ctx }) => {
      const idStr = String(input.id).trim();
      const shortUuid = extractProductIdFromShareSlug(idStr);
      const productId = shortUuid ?? idStr;

      // Se ERP estiver ativo, busca no catálogo do ERP por externalId ou id
      if (env.erpCatalogEnabled) {
        const erp = await getErpCatalog();
        if (erp.status === "ok") {
          const found = findPublicProductInList(erp.products, input.id);
          if (found) {
            ctx.resHeaders.set("Cache-Control", CATALOG_EDGE_CACHE);
            return found;
          }
        }
        ctx.resHeaders.set("Cache-Control", "no-store");
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Produto esgotado ou não encontrado no estoque.",
        });
      }

      const numId = Number(productId);
      if (!Number.isNaN(numId) && numId > 0) {
        try {
          const db = getDb();
          await ensureTables();
          const product = await db.query.products.findFirst({
            where: and(eq(products.id, numId), eq(products.active, true)),
            with: { variants: true },
          });
          if (product) {
            ctx.resHeaders.set("Cache-Control", CATALOG_EDGE_CACHE);
            return sanitizePublicProduct({
              ...product,
              unitAvailability: "jardim" as StoreUnitAvailability,
              stockJardim: 1,
              stockGuiaLopes: 0,
              variants: product.variants.map((v) => ({
                ...v,
                unitAvailability: "jardim" as StoreUnitAvailability,
                stockJardim: v.quantity ?? 1,
                stockGuiaLopes: 0,
              })),
            });
          }
          ctx.resHeaders.set("Cache-Control", "no-store");
          return null;
        } catch (err) {
          console.error("Erro ao consultar produto por ID:", err);
          ctx.resHeaders.set("Cache-Control", "no-store");
          return null;
        }
      }
      ctx.resHeaders.set("Cache-Control", "no-store");
      return null;
    }),

  /** Opções públicas do Troca Fácil: só se o valor aparece para o cliente e o aviso legal (sem nenhuma tabela de preço). */
  tradeInOptions: publicQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", SETTINGS_EDGE_CACHE);
    const config = await loadValuationConfig();
    return { hidePrices: config.hidePricesToClient !== false, disclaimer: config.disclaimerText ?? "" };
  }),

  /**
   * Estimativa mostrada ao cliente, calculada no servidor. Só responde quando a loja escolheu mostrar valores;
   * com os valores ocultos (padrão) devolve `null` e nenhuma conta é feita.
   */
  tradeInQuote: publicQuery
    .input(
      z.object({
        model: z.string().max(120),
        storage: z.string().max(30).optional(),
        color: z.string().max(60).optional(),
        purchaseLocation: z.string().max(100).optional(),
        batteryPercent: z.number().min(0).max(100).optional(),
        batteryUnknown: z.boolean().optional(),
        targetModel: z.string().max(120).optional(),
        visualCondition: z.string().max(100).optional(),
        faceId: z.string().max(30).optional(),
        screenOriginal: z.string().max(30).optional(),
        batteryOriginal: z.string().max(30).optional(),
        camerasOk: z.string().max(30).optional(),
        audioOk: z.string().max(30).optional(),
        chargingPortOk: z.string().max(30).optional(),
        openedBefore: z.string().max(30).optional(),
        hasBox: z.string().max(30).optional(),
        icloudFree: z.string().max(30).optional(),
      }),
    )
    .query(async ({ input, ctx }) => {
      ctx.resHeaders.set("Cache-Control", "no-store");
      const config = await loadValuationConfig();
      if (config.hidePricesToClient !== false) return null;
      return evaluateDevice(input, config);
    }),

  // Configurações públicas da loja consultadas em batch único
  settings: publicQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", SETTINGS_EDGE_CACHE);
    return await getPublicSettings();
  }),

  // Gera uma URL temporária para o navegador enviar a foto diretamente ao R2/S3.
  /** Faixa "quem já comprou": vazia quando desligada, sem dados ou se o ERP falhar. */
  socialProof: publicQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", SOCIAL_PROOF_EDGE_CACHE);
    const [enabled, title] = await Promise.all([
      getSingleSetting(SETTING_KEYS.socialProofEnabled),
      getSingleSetting(SETTING_KEYS.socialProofTitle),
    ]);
    if (enabled !== "1") return { title, items: [] as Awaited<ReturnType<typeof getRecentBuyers>> };
    return { title, items: await getRecentBuyers() };
  }),

  /** Conta uma visualização de página (sem cookies; ignora robôs). Nunca falha para o visitante. */
  trackView: publicQuery
    .input(
      z.object({
        path: z.string().max(300),
        site: z.enum(["loja", "trocafacil"]),
        /** Só na primeira página da visita: de onde a pessoa veio. */
        entry: z
          .object({ referrer: z.string().max(500).default(""), utmSource: z.string().max(60).default("") })
          .optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const ip = clientIpFromRequest(ctx.req);
        const userAgent = ctx.req.headers.get("user-agent") ?? "";
        if (isBotUserAgent(userAgent) || !allowPageView(ip)) return { ok: false };
        const day = localDateKey(new Date(), DASHBOARD_TIMEZONE);
        const ownHost = (ctx.req.headers.get("host") ?? "").split(":")[0].toLowerCase().replace(/^www\./, "");
        await recordPageView({
          day,
          visitor: visitorHash(ip, userAgent, day),
          path: normalizeViewPath(input.path),
          site: input.site,
          device: deviceFromUserAgent(userAgent),
          source: input.entry ? classifySource(input.entry.referrer, input.entry.utmSource, ownHost) : "",
        });
        return { ok: true };
      } catch (err) {
        console.error("[Views] Falha ao registrar visualização:", err instanceof Error ? err.message : err);
        return { ok: false };
      }
    }),

  /** Conta um clique de interesse (pedir no WhatsApp) em um produto existente da vitrine. */
  trackInterest: publicQuery
    .input(z.object({ productId: z.union([z.string(), z.number()]) }))
    .mutation(async ({ input, ctx }) => {
      if (!allowInterestClick(clientIpFromRequest(ctx.req))) return { ok: false };
      const idStr = String(input.productId).trim().slice(0, 80);
      if (!idStr) return { ok: false };
      try {
        let found: { id: string; name: string } | null = null;
        if (env.erpCatalogEnabled) {
          const erp = await getErpCatalog();
          const p = erp.status === "ok"
            ? erp.products.find(
                (x) => String(x.id) === idStr || x.externalId === idStr || x.alternateIds?.includes(idStr),
              )
            : undefined;
          if (p && p.active !== false) found = { id: p.externalId || String(p.id), name: p.name };
        } else {
          const db = getDb();
          await ensureTables();
          const rows = await db.select().from(products).where(eq(products.id, Number(idStr))).limit(1);
          if (rows[0] && rows[0].active) found = { id: String(rows[0].id), name: rows[0].name };
        }
        if (!found) return { ok: false };
        await recordProductInterest(found.id, found.name);
        return { ok: true };
      } catch (err) {
        console.error("[Interest] Falha ao registrar interesse:", err instanceof Error ? err.message : err);
        return { ok: false };
      }
    }),

  prepareEvaluationPhotoUpload: publicQuery
    .input(
      z.object({
        contentType: z.string().max(80),
        size: z.number().int().positive().max(2 * 1024 * 1024),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        return await createEvaluationPhotoUploadUrl(input);
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "Não foi possível preparar o upload da foto.",
        });
      }
    }),

  // Envio de proposta de avaliação de aparelho
  submitEvaluation: publicQuery
    .input(submitEvaluationInput)
    .mutation(async ({ input, ctx }) => {
      if (!checkEvaluationRateLimit(ctx.req)) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message:
            "Muitas propostas enviadas em um curto período. Por favor, aguarde alguns minutos antes de tentar novamente.",
        });
      }

      // Não compramos aparelho com bloqueio de iCloud (o formulário já barra; aqui é a garantia).
      if (input.icloudFree.trim() === "Não") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não avaliamos aparelhos com bloqueio de iCloud. Remova o bloqueio e envie novamente.",
        });
      }

      const photosCount =
        input.photos && input.photos.length > 0
          ? input.photos.length
          : (input.photosCount ?? 0);
      let storedPhotos = input.photos || [];
      if (storedPhotos.length > 0) {
        try {
          storedPhotos = await prepareEvaluationPhotosForStorage(storedPhotos);
        } catch (error) {
          // A falha no bucket não pode impedir o cadastro da avaliação.
          // Mantemos a representação recebida para a equipe poder solicitar as fotos.
          console.error("Falha ao armazenar fotos da avaliação no S3:", {
            message: error instanceof Error ? error.message : String(error),
          });
        }
      }
      const photosJson = storedPhotos.length > 0 ? JSON.stringify(storedPhotos) : null;
      // Preferência de visita: só vale com dia/período em que a loja abre; senão segue sem visita marcada.
      const visitPreference = sanitizeVisit(input.visitPreference, localDateKey(new Date()));
      let evaluationId = 0;

      try {
        const db = getDb();
        await ensureTables();

        const res = await db.insert(evaluations).values({
          name: input.name.trim(),
          whatsapp: input.whatsapp.trim(),
          model: input.model.trim(),
          storage: (input.storage || "").trim(),
          color: (input.color || "").trim(),
          purchaseLocation: (input.purchaseLocation || "").trim(),
          targetModel: (input.targetModel || "").trim(),
          targetDetails: (input.targetDetails || "").trim(),
          visitPreference,
          faceId: (input.faceId || "").trim(),
          screenOriginal: (input.screenOriginal || "").trim(),
          batteryOriginal: (input.batteryOriginal || "").trim(),
          camerasOk: (input.camerasOk || "").trim(),
          audioOk: (input.audioOk || "").trim(),
          chargingPortOk: (input.chargingPortOk || "").trim(),
          openedBefore: (input.openedBefore || "").trim(),
          hasBox: (input.hasBox || "").trim(),
          icloudFree: (input.icloudFree || "").trim(),
          visualCondition: (input.visualCondition || "").trim(),
          condition: input.condition.trim(),
          battery: input.battery.trim(),
          notes: (input.notes || "").trim() || null,
          photosCount,
          photos: photosJson,
          status: "pendente",
          unit: input.unit ?? "",
        });
        evaluationId = Number(res[0]?.insertId ?? 0);
      } catch (err: any) {
        console.error("Erro ao salvar avaliação via Drizzle, tentando fallback SQL:", {
          code: err?.code,
          errno: err?.errno,
          sqlState: err?.sqlState,
        });
        try {
          const pool = getPool();
          if (pool) {
            const [res]: any = await pool.query(
              `INSERT INTO evaluations (
                name, whatsapp, model, storage, color, purchase_location, target_model, target_details, visit_preference,
                face_id, screen_original, battery_original, cameras_ok, audio_ok,
                charging_port_ok, opened_before, has_box, visual_condition, \`condition\`,
                battery, notes, photos_count, photos, status, unit
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendente', ?)`,
              [
                input.name.trim(),
                input.whatsapp.trim(),
                input.model.trim(),
                (input.storage || "").trim(),
                (input.color || "").trim(),
                (input.purchaseLocation || "").trim(),
                (input.targetModel || "").trim(),
                (input.targetDetails || "").trim(),
                visitPreference,
                (input.faceId || "").trim(),
                (input.screenOriginal || "").trim(),
                (input.batteryOriginal || "").trim(),
                (input.camerasOk || "").trim(),
                (input.audioOk || "").trim(),
                (input.chargingPortOk || "").trim(),
                (input.openedBefore || "").trim(),
                (input.hasBox || "").trim(),
                (input.visualCondition || "").trim(),
                input.condition.trim(),
                input.battery.trim(),
                (input.notes || "").trim() || null,
                photosCount,
                photosJson,
                input.unit ?? "",
              ]
            );
            evaluationId = Number(res?.insertId ?? 0);
          }
        } catch (sqlErr: any) {
          console.error("Erro no fallback SQL de inserção:", {
            code: sqlErr?.code,
            errno: sqlErr?.errno,
            sqlState: sqlErr?.sqlState,
          });
        }
      }

      if (!evaluationId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Não foi possível registrar a avaliação. Tente novamente em instantes.",
        });
      }

      const notification = await notifyEvaluationCreated({
        id: evaluationId,
        name: input.name.trim(),
        whatsapp: input.whatsapp.trim(),
        model: input.model.trim(),
        storage: (input.storage || "").trim(),
        targetModel: (input.targetModel || "").trim(),
        targetDetails: (input.targetDetails || "").trim(),
        visitPreference,
        photosCount,
        unit: input.unit,
      });

      try {
        await persistEvaluationNotificationStatus(evaluationId, notification);
      } catch (notificationStorageError: any) {
        console.error("Avaliação salva, mas não foi possível atualizar o status da notificação:", {
          code: notificationStorageError?.code,
          errno: notificationStorageError?.errno,
          sqlState: notificationStorageError?.sqlState,
        });
      }

      dispatchCustomerEventInBackground("created", evaluationId);

      // Notificação push para os atendentes (mesmo com o painel fechado); em segundo plano.
      void sendPushToEvaluationStaff(
        { unit: input.unit },
        {
          title: "Nova avaliação na Troca Fácil",
          body: `${input.name.trim().split(/\s+/)[0]} quer avaliar um ${input.model.trim()}.`,
          url: `/admin/avaliacoes/${evaluationId}`,
          tag: `evaluation-${evaluationId}`,
        },
      );

      // Bônus de fidelidade: só confere quando a pessoa disse que comprou aqui e informou um CPF válido.
      if (input.cpf && isValidCpf(input.cpf) && declaredLojinhaPurchase(input.purchaseLocation)) {
        runLoyaltyCheckInBackground(evaluationId, input.cpf);
      }

      return {
        ok: true,
        id: evaluationId,
        notificationStatus: notification.status,
      };
    }),
});
