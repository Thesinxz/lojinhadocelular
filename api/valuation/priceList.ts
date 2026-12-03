/**
 * Lista fixa de preços: cada modelo do catálogo que a loja avalia, com todas as capacidades.
 * Cada linha (modelo + GB) pode ter um preço próprio em `customBasePrices`.
 */
import { IPHONE_CATALOG } from "../../src/lib/iphoneCatalog";
import {
  BASE_IPHONE_VALUES,
  POPULAR_CONFIG_IPHONES,
  getReferenceVariationKey,
  resolveDevicePrice,
  resolveIphoneModel,
} from "./engine";
import { TARGET_STORE_VALUES } from "./tables";

import type { ValuationConfig } from "@contracts/types";
import type {
  PriceListColor,
  PriceListModel,
  PriceListRow,
  StaffPriceModel,
} from "@contracts/valuation";

export type { PriceListColor, PriceListModel, PriceListRow, StaffPriceModel };

function evaluatedModelKeys(): Set<string> {
  const keys = new Set<string>();
  for (const m of POPULAR_CONFIG_IPHONES) keys.add(m.id);
  for (const k of Object.keys(BASE_IPHONE_VALUES)) keys.add(k);
  return keys;
}

/** Modelos avaliados × capacidades do catálogo, do mais novo ao mais antigo. */
export function buildPriceList(customBasePrices: Record<string, number> = {}): PriceListModel[] {
  const evaluated = evaluatedModelKeys();
  const seen = new Set<string>();
  const list: PriceListModel[] = [];
  for (const spec of IPHONE_CATALOG) {
    const key = resolveIphoneModel(spec.name)?.key;
    if (!key || !evaluated.has(key) || seen.has(key)) continue;
    seen.add(key);
    list.push({
      key,
      name: spec.name,
      year: spec.year,
      rows: spec.capacities.map((capacity) => {
        const rowKey = getReferenceVariationKey(spec.name, capacity);
        // Sugestão = o que o motor usaria sem o preço próprio desta linha.
        const { [rowKey]: _own, ...others } = customBasePrices;
        void _own;
        const resolved = resolveDevicePrice(spec.name, capacity, undefined, others);
        return {
          key: rowKey,
          capacity,
          suggested: resolved.base + resolved.storageBonus,
          suggestedSource: resolved.source,
          colors: spec.colors.map((color) => {
            const colorKey = getReferenceVariationKey(spec.name, capacity, color.name);
            const { [colorKey]: _ownColor, ...rest } = customBasePrices;
            void _ownColor;
            const r = resolveDevicePrice(spec.name, capacity, color.name, rest);
            return { name: color.name, hex: color.hex, key: colorKey, suggested: r.base + r.storageBonus };
          }),
        };
      }),
    });
  }
  return list;
}

/** Tabela de preços efetivos (somente leitura) para consulta da equipe de atendimento. */
export function buildStaffPriceTable(config: ValuationConfig): StaffPriceModel[] {
  const evaluated = evaluatedModelKeys();
  const seen = new Set<string>();
  const custom = config.customBasePrices ?? {};
  const modelRepairs = config.adjustments?.modelRepairs ?? {};
  const list: StaffPriceModel[] = [];

  for (const spec of IPHONE_CATALOG) {
    const key = resolveIphoneModel(spec.name)?.key;
    if (!key || !evaluated.has(key) || seen.has(key)) continue;
    seen.add(key);
    list.push({
      key,
      name: spec.name,
      year: spec.year,
      rows: spec.capacities.map((capacity) => {
        const resolved = resolveDevicePrice(spec.name, capacity, undefined, custom);
        const price = Number((resolved.base + resolved.storageBonus).toFixed(2));
        return {
          capacity,
          price,
          source: resolved.source,
          colors: spec.colors.map((color) => {
            const r = resolveDevicePrice(spec.name, capacity, color.name, custom);
            const colorPrice = Number((r.base + r.storageBonus).toFixed(2));
            return {
              name: color.name,
              hex: color.hex,
              price: colorPrice,
              hasCustomPrice: Math.abs(colorPrice - price) >= 0.01,
            };
          }),
        };
      }),
      repairs: { ...(modelRepairs[key] ?? {}) },
    });
  }
  return list;
}

/** Modelos elegíveis como aparelho de destino na troca, do mais novo ao mais antigo. */
export function listTargetModelNames(): string[] {
  const targetKeys = new Set<string>();
  for (const rawKey of Object.keys(TARGET_STORE_VALUES)) {
    const k = resolveIphoneModel(rawKey)?.key;
    if (k) targetKeys.add(k);
  }
  const seen = new Set<string>();
  const names: string[] = [];
  for (const spec of IPHONE_CATALOG) {
    const key = resolveIphoneModel(spec.name)?.key;
    if (!key || !targetKeys.has(key) || seen.has(key)) continue;
    seen.add(key);
    names.push(spec.name);
  }
  for (const rawKey of Object.keys(TARGET_STORE_VALUES)) {
    const key = resolveIphoneModel(rawKey)?.key;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const formatted = rawKey
      .split(/\s+/)
      .map((part) => {
        if (part === "iphone") return "iPhone";
        if (part === "xr" || part === "xs" || part === "se") return part.toUpperCase();
        if (/^\d+e$/.test(part)) return part;
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(" ");
    names.push(formatted);
  }
  return names;
}
