import {
  formatBRL,
  installmentFromFees,
  totalWithFee,
  type FeeTable,
} from "@contracts/types";
import { detectIphoneModel } from "./iphoneCatalog";

export type CartPaymentMethod = "pix" | "card";

export interface CartItem {
  id: string; // chave única: `${productId}-${variantId || color}-${storage}`
  productId: number | string;
  variantId?: number | string;
  name: string;
  color: string;
  storage: string;
  condition: string; // "Seminovo" | "Lacrado"
  sku: string; // Ex: "B2700"
  price: number; // em centavos (ex: 339000 para R$ 3.390,00)
  imageUrl: string;
  quantity: number;
}

/**
 * Normaliza nomes técnicos vindos do ERP em nomes comerciais limpos e profissionais.
 * Ex: "CEL IPHONE 17 PRO MAX SILVER 256GB" + "Silver" + "256GB" -> "iPhone 17 Pro Max - Silver 256GB"
 * Evita duplicações de cor e capacidade.
 */
export function formatCommercialProductName(
  name: string,
  color?: string | null,
  storage?: string | null,
): string {
  if (!name) return "";
  let clean = name.trim();

  // 1. Remove prefixos técnicos do ERP
  clean = clean
    .replace(/^Aparelho\s+/i, "")
    .replace(/^APPLE\s+CEL\s+/i, "")
    .replace(/^APPLE\s+/i, "")
    .replace(/^CEL\s+/i, "")
    .replace(/\s*-\s*Seminovo/i, "")
    .replace(/\s*-\s*Novo/i, "")
    .replace(/\s*-\s*Lacrado/i, "")
    .replace(/\s*\([A-D]\)/gi, "")
    .trim();

  // 2. Se for iPhone, resolve o modelo canônico da Apple
  const iphoneMatch = detectIphoneModel(clean);
  let baseName = clean;

  if (iphoneMatch) {
    baseName = iphoneMatch.name; // Ex: "iPhone 16 Pro Max"
  } else {
    // Normalização específica para iPhone se começar explicitamente com IPHONE
    if (/^IPHONE\s+/i.test(clean)) {
      baseName = "iPhone " + clean.replace(/^IPHONE\s+/i, "");
    } else if (/^(?:apple\s+)?iphone\b/i.test(clean)) {
      baseName = clean.replace(/^(?:apple\s+)?iphone/i, "iPhone");
    }
  }

  // 3. Montar cor e capacidade sem duplicação
  const normColor = (color || "").trim();
  const normStorage = (storage || "").trim();

  // Limpar tokens de especificações
  const specParts: string[] = [];
  if (normColor && normColor !== "Padrão") {
    specParts.push(normColor);
  }
  if (normStorage && normStorage !== "Padrão") {
    specParts.push(normStorage);
  }

  if (specParts.length === 0) {
    return baseName;
  }

  // Verifica se baseName já contém cor ou storage
  const baseLower = baseName.toLowerCase();
  const hasColor =
    Boolean(normColor) &&
    normColor !== "Padrão" &&
    (baseLower.includes(normColor.toLowerCase()) || (normColor.toLowerCase() === "meia-noite" && baseLower.includes("midnight")) || (normColor.toLowerCase() === "midnight" && baseLower.includes("meia-noite")));
    
  // Verifica se já contém storage (ex: 256GB, 256, 128GB, 128)
  const storageDigits = normStorage.replace(/\D/g, "");
  const hasStorage =
    Boolean(normStorage) &&
    normStorage !== "Padrão" &&
    (baseLower.includes(normStorage.toLowerCase()) || (storageDigits.length >= 2 && new RegExp(`\\b${storageDigits}(?:gb|tb)?\\b`, "i").test(baseLower)));

  if (hasColor && hasStorage) {
    return baseName;
  }
  if (hasColor && !hasStorage && normStorage && normStorage !== "Padrão") {
    return `${baseName} ${normStorage}`;
  }
  if (!hasColor && hasStorage && normColor && normColor !== "Padrão") {
    return `${baseName} - ${normColor}`;
  }

  return `${baseName} - ${specParts.join(" ")}`;
}

/**
 * Transforma códigos internos do ERP (ex: ERP-50E70D25 ou UUIDs) em códigos comerciais elegantes.
 * Ex: "ERP-50E70D25" -> "B50E7"
 * Ex: "B2700" -> "B2700"
 */
export function formatCommercialSku(sku?: string | null): string {
  if (!sku) return "B1000";
  const s = sku.trim();

  // Já é no formato comercial BXXXX (ex: B2700, B1450)
  if (/^B[A-Z0-9]{3,5}$/i.test(s)) {
    return s.toUpperCase();
  }

  // Prefixo ERP- (ex: ERP-50E70D25)
  if (s.startsWith("ERP-")) {
    const raw = s.replace(/^ERP-/, "").trim();
    const shortCode = raw.slice(0, 4).toUpperCase();
    return `B${shortCode}`;
  }

  // UUID direto (ex: 50e70d25-9123-...)
  if (/^[0-9a-f]{8}-[0-9a-f]{4}/i.test(s)) {
    return `B${s.slice(0, 4).toUpperCase()}`;
  }

  // Numérico simples (ex: 2700 -> B2700)
  if (/^\d{3,5}$/.test(s)) {
    return `B${s}`;
  }

  return s.length > 8 ? `B${s.slice(0, 4).toUpperCase()}` : s;
}

/**
 * Normaliza o nome da unidade para não duplicar a palavra "Unidade".
 * Ex: "Unidade Jardim - MS" -> "Jardim - MS"
 */
export function formatUnitName(unitName?: string | null): string {
  if (!unitName) return "Jardim - MS";
  return unitName.replace(/^Unidade\s+/i, "").trim();
}

export function formatCartWhatsAppMessage(params: {
  items: readonly CartItem[];
  totalPix: number;
  fees?: FeeTable;
  installmentsMax?: number;
  unitName?: string;
  storeName?: string;
  paymentMethod?: CartPaymentMethod;
  selectedInstallments?: number;
}): string {
  const storeName = params.storeName || "Lojinha do Celular";
  const unitName = params.unitName || "Jardim - MS";
  const maxInstallments = params.installmentsMax || 12;
  const fees = params.fees || {};
  const cardInstallments = Math.max(
    1,
    Math.min(params.selectedInstallments ?? 12, maxInstallments),
  );
  const cardFee = fees[String(cardInstallments)] ?? 0;
  const installmentVal =
    params.totalPix > 0
      ? installmentFromFees(params.totalPix, cardInstallments, cardFee)
      : 0;
  const totalCard =
    params.totalPix > 0 ? totalWithFee(params.totalPix, cardFee) : 0;

  const lines: string[] = [];
  lines.push(`*Olá, ${storeName}!* 📱`);
  lines.push(`Quero fechar este pedido pelo site:\n`);

  params.items.forEach((item, index) => {
    const num = index + 1;
    const formattedTitle = formatCommercialProductName(
      item.name,
      item.color,
      item.storage,
    );
    const formattedSku = formatCommercialSku(item.sku);
    const condPart = item.condition ? ` (${item.condition})` : "";
    const skuPart = formattedSku ? ` — cód. ${formattedSku}` : "";
    const qtyPart = item.quantity > 1 ? ` [x${item.quantity}]` : "";
    const itemPix = item.price * item.quantity;

    lines.push(`${num}. *${formattedTitle}*${condPart}${skuPart}${qtyPart}`);
    if (params.paymentMethod === "card") {
      const itemInst = installmentFromFees(itemPix, cardInstallments, cardFee);
      lines.push(
        `Cartão: ${cardInstallments}x de ${formatBRL(itemInst)} (no Pix: ${formatBRL(itemPix)})`,
      );
    } else {
      lines.push(`Pix: ${formatBRL(itemPix)}`);
    }
    lines.push(``);
  });

  if (params.paymentMethod === "card") {
    lines.push(`*Forma escolhida: Cartão de crédito*`);
    lines.push(
      `*Parcelamento: ${cardInstallments}x de ${formatBRL(installmentVal)}* (total ${formatBRL(totalCard)})`,
    );
    lines.push(`(No Pix à vista sai ${formatBRL(params.totalPix)})`);
  } else if (params.paymentMethod === "pix") {
    lines.push(`*Forma escolhida: Pix à vista*`);
    lines.push(`*Total no Pix: ${formatBRL(params.totalPix)}*`);
    if (installmentVal > 0) {
      lines.push(
        `ou até ${cardInstallments}x de ${formatBRL(installmentVal)} no cartão`,
      );
    }
  } else {
    lines.push(`*Total no Pix: ${formatBRL(params.totalPix)}*`);
    if (installmentVal > 0) {
      lines.push(
        `ou até ${cardInstallments}x de ${formatBRL(installmentVal)} no cartão`,
      );
    }
  }

  lines.push(``);
  lines.push(`📍 Unidade: ${formatUnitName(unitName)}`);
  lines.push(`Pode confirmar disponibilidade e a entrega? 📦`);

  return lines.join("\n");
}
