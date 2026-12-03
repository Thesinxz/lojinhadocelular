import { useEffect, useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { DEFECT_KEYS, DEFECT_LABELS, type DefectKey, type ValuationConfig } from "@contracts/types";
import type { ValuationGrade } from "@contracts/valuation";
import { trpc } from "@/providers/trpc";
import { formatBRL, formatBRLPrecise, getGradeBadgeConfig } from "@/lib/iphoneKeys";

const VISUAL_OPTIONS = [
  "Parece novo, sem marcas",
  "Pouquíssimas marcas de uso",
  "Marcas normais do dia a dia",
  "Riscos ou amassados visíveis",
  "Tela ou tampa com trinco",
];

const fieldCls =
  "w-full rounded-lg border border-[#e5e5e7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1d1d1f] outline-none focus:border-[#0071e3]";

interface Range {
  priceable: boolean;
  basePrice: number;
  minEstimatedValue: number;
  maxEstimatedValue: number;
  targetModelName?: string;
  minTradeDelta?: number;
  maxTradeDelta?: number;
  grade: ValuationGrade;
  highlights: string[];
  pendingChecks: string[];
}

function rangeText(r: Range): string {
  return r.priceable ? `${formatBRL(r.minEstimatedValue)} a ${formatBRL(r.maxEstimatedValue)}` : "Sob consulta";
}

export interface SimulatorModel {
  key: string;
  name: string;
  rows: Array<{
    capacity: string;
    colors: Array<{ name: string; hex?: string }>;
  }>;
}

interface ValuationSimulatorProps {
  /** Quando informada (Configurações), simula com os números em edição e compara com a salva. */
  config?: ValuationConfig;
  /** Modelos e capacidades da lista (vêm do servidor). */
  models: SimulatorModel[];
  /** Modelos elegíveis como destino na troca (opcional). */
  targetModels?: string[];
  /** Pré-seleção vinda da tabela (ao clicar em "Simular" numa linha). */
  selectedPreset?: { model: string; storage: string; nonce: number } | null;
}

/** Mostra o valor que o motor oferece. Em Configurações, usa o rascunho; na tela da equipe, usa as regras ativas da loja. */
export default function ValuationSimulator({ config, models, targetModels, selectedPreset }: ValuationSimulatorProps) {
  const isDraftMode = config !== undefined;
  const [model, setModel] = useState("iPhone 13");
  const [storage, setStorage] = useState("128GB");
  const [color, setColor] = useState("");
  const [targetModel, setTargetModel] = useState("");
  const [battery, setBattery] = useState(90);
  const [visual, setVisual] = useState(VISUAL_OPTIONS[1]);
  const [hasBox, setHasBox] = useState(false);
  const [loyal, setLoyal] = useState(false);
  const [defects, setDefects] = useState<Set<DefectKey>>(new Set());

  useEffect(() => {
    if (!selectedPreset) return;
    setModel(selectedPreset.model);
    setStorage(selectedPreset.storage);
    setColor("");
  }, [selectedPreset]);

  const toggleDefect = (key: DefectKey) =>
    setDefects((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const selectedModel = useMemo(() => models.find((m) => m.name === model), [models, model]);
  const storageOptions = useMemo(() => {
    const caps = selectedModel ? selectedModel.rows.map((r) => r.capacity) : [];
    return caps.length ? caps : ["128GB", "256GB", "512GB", "1TB"];
  }, [selectedModel]);
  const effectiveStorage = storageOptions.includes(storage) ? storage : storageOptions[0];

  const colorOptions = useMemo(() => {
    const row = selectedModel?.rows.find((r) => r.capacity === effectiveStorage);
    return row?.colors ?? [];
  }, [selectedModel, effectiveStorage]);
  const effectiveColor = colorOptions.some((c) => c.name === color) ? color : "";

  const simulate = trpc.admin.simulateValuation.useMutation();
  const { mutate: runSimulation } = simulate;
  const configKey = config !== undefined ? JSON.stringify(config) : null;
  const defectsKey = [...defects].sort().join(",");
  // Pequeno atraso para não consultar a cada tecla.
  useEffect(() => {
    const timer = setTimeout(() => {
      runSimulation({
        model,
        storage: effectiveStorage,
        ...(effectiveColor ? { color: effectiveColor } : {}),
        ...(targetModel ? { targetModel } : {}),
        batteryPercent: battery,
        visualCondition: visual,
        hasBox,
        loyal,
        defects: defectsKey ? (defectsKey.split(",") as DefectKey[]) : [],
        ...(configKey !== null ? { config: JSON.parse(configKey) as unknown } : {}),
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [runSimulation, model, effectiveStorage, effectiveColor, targetModel, battery, visual, hasBox, loyal, defectsKey, configKey]);

  const now = simulate.data?.now;
  const before = simulate.data?.before;
  const changed =
    isDraftMode &&
    !!now &&
    !!before &&
    now.priceable &&
    before.priceable &&
    (now.minEstimatedValue !== before.minEstimatedValue || now.maxEstimatedValue !== before.maxEstimatedValue);
  const delta = now && before ? now.minEstimatedValue - before.minEstimatedValue : 0;
  const grade = now ? getGradeBadgeConfig(now.grade) : null;

  return (
    <div className="mt-5 rounded-xl border border-[#0071e3]/25 bg-[#0071e3]/[0.04] p-4">
      <h4 className="flex items-center gap-2 text-sm font-bold text-[#1d1d1f]">
        <Calculator className="h-4 w-4 text-[#0071e3]" /> Simulador: quanto o motor oferece?
      </h4>
      <p className="mt-0.5 text-[11px] text-[#86868b]">
        {isDraftMode
          ? "Usa os números desta tela, mesmo antes de salvar. Marque defeitos para ver o desconto de cada um."
          : "Simule o valor de compra/troca para qualquer aparelho usando as regras ativas da loja."}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <label className="block lg:col-span-2">
          <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Modelo</span>
          <select value={model} onChange={(e) => setModel(e.target.value)} className={fieldCls}>
            {models.map((m) => (
              <option key={m.key} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Capacidade</span>
          <select value={effectiveStorage} onChange={(e) => setStorage(e.target.value)} className={fieldCls}>
            {storageOptions.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Bateria (%)</span>
          <input
            type="number"
            min={50}
            max={100}
            value={battery}
            onChange={(e) => setBattery(Math.min(100, Math.max(50, Number(e.target.value) || 100)))}
            className={fieldCls}
          />
        </label>
        <label className="block lg:col-span-2">
          <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Estado visual</span>
          <select value={visual} onChange={(e) => setVisual(e.target.value)} className={fieldCls}>
            {VISUAL_OPTIONS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {colorOptions.length > 0 && (
          <label className="block lg:col-span-3">
            <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Cor (opcional)</span>
            <select value={effectiveColor} onChange={(e) => setColor(e.target.value)} className={fieldCls}>
              <option value="">Padrão (qualquer cor)</option>
              {colorOptions.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {targetModels && targetModels.length > 0 && (
          <label className="block lg:col-span-3">
            <span className="mb-1 block text-[11px] font-semibold text-[#6e6e73]">Trocar por (opcional)</span>
            <select value={targetModel} onChange={(e) => setTargetModel(e.target.value)} className={fieldCls}>
              <option value="">Apenas venda / sem troca</option>
              {targetModels.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#1d1d1f]">
        <label className="inline-flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={hasBox} onChange={(e) => setHasBox(e.target.checked)} /> Tem caixa original
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={loyal} onChange={(e) => setLoyal(e.target.checked)} /> Cliente da Lojinha (bônus de fidelidade)
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#1d1d1f]">
        {DEFECT_KEYS.map((key) => (
          <label key={key} className="inline-flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={defects.has(key)} onChange={() => toggleDefect(key)} /> {DEFECT_LABELS[key]}
          </label>
        ))}
      </div>

      <div className="mt-3 rounded-lg border border-[#e5e5e7] bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6e6e73]">Oferta com estes números</p>
          {now?.priceable && grade && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${grade.badgeBg} ${grade.badgeText} ${grade.badgeBorder}`}
            >
              {grade.iconText} {grade.label}
            </span>
          )}
        </div>
        {!now ? (
          <p className="font-display text-xl font-bold text-[#86868b]">{simulate.isError ? "Erro ao calcular" : "Calculando..."}</p>
        ) : (
          <>
            <p className="font-display text-xl font-bold text-[#1d1d1f]">{rangeText(now)}</p>
            {now.priceable && now.basePrice > 0 && (
              <p className="mt-0.5 text-xs text-[#6e6e73]">
                Base de referência: <strong className="text-[#1d1d1f]">{formatBRLPrecise(now.basePrice)}</strong>
              </p>
            )}
            {now.targetModelName && now.minTradeDelta !== undefined && (
              <p className="mt-0.5 text-xs font-medium text-purple-900">
                Volta estimada ({now.targetModelName}): {formatBRL(now.minTradeDelta)} a{" "}
                {formatBRL(now.maxTradeDelta ?? now.minTradeDelta)}
              </p>
            )}
            {!now.priceable && (
              <p className="mt-1 text-xs text-amber-700">
                {isDraftMode
                  ? "Este modelo ainda não tem preço base: defina na tabela abaixo."
                  : "Este modelo ainda não tem preço base cadastrado (sob consulta)."}
              </p>
            )}
            {changed && before && (
              <p className={`mt-1 text-xs font-semibold ${delta < 0 ? "text-red-700" : "text-emerald-700"}`}>
                Antes de alterar (salvo): {rangeText(before)} · {delta > 0 ? "+" : ""}
                {formatBRL(delta)} no valor mínimo
              </p>
            )}
            {now.pendingChecks.length > 0 && <p className="mt-1 text-xs text-amber-700">Conferir na loja: {now.pendingChecks.join("; ")}</p>}
            {isDraftMode && now.priceable && !changed && (
              <p className="mt-1 text-[11px] text-[#86868b]">Sem diferença para o que está salvo.</p>
            )}
            {now.priceable && now.highlights.length > 0 && (
              <ul className="mt-2 space-y-0.5 text-[11px] text-[#6e6e73]">
                {now.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
