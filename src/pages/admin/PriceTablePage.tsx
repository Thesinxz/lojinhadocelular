import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Calculator, ChevronDown, ChevronUp, Settings2, Smartphone } from "lucide-react";
import { MODEL_REPAIR_KEYS, MODEL_REPAIR_LABELS } from "@contracts/types";
import type { PriceSource } from "@contracts/valuation";
import { trpc } from "@/providers/trpc";
import { useAdminSession } from "@/lib/adminSession";
import { formatBRLPrecise } from "@/lib/iphoneKeys";
import ValuationSimulator from "@/components/admin/ValuationSimulator";

const SOURCE_LABEL: Record<PriceSource, string> = {
  personalizado: "personalizado",
  tabela: "tabela oficial",
  calculado: "calculado pelo modelo",
  "sem-preco": "sob consulta",
};

const CAPACITIES = ["all", "128GB", "256GB", "512GB", "1TB", "2TB"] as const;

export default function PriceTablePage() {
  const { can } = useAdminSession();
  const query = trpc.admin.referencePriceTable.useQuery(undefined, { staleTime: 60_000 });
  const [search, setSearch] = useState("");
  const [capacity, setCapacity] = useState<string>("all");
  const [onlyPriced, setOnlyPriced] = useState(false);
  const [openRows, setOpenRows] = useState<Record<string, boolean>>({});
  const [preset, setPreset] = useState<{ model: string; storage: string; nonce: number } | null>(null);

  const data = query.data;
  const models = useMemo(() => data?.models ?? [], [data?.models]);

  const visible = useMemo(() => {
    const q = search.toLowerCase().trim();
    return models
      .filter((m) => !q || m.name.toLowerCase().includes(q))
      .map((m) => ({
        ...m,
        shown: m.rows.filter(
          (r) =>
            (capacity === "all" || r.capacity.toLowerCase() === capacity.toLowerCase()) &&
            (!onlyPriced || r.price > 0),
        ),
      }))
      .filter((m) => m.shown.length > 0);
  }, [models, search, capacity, onlyPriced]);

  const handleSimulateRow = (model: string, storage: string) => {
    setPreset({ model, storage, nonce: Date.now() });
    document.getElementById("simulador-avaliacao")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-[#e5e5e7] bg-[#f5f5f7]" />
        <div className="h-64 animate-pulse rounded-2xl border border-[#e5e5e7] bg-[#f5f5f7]" />
        <div className="h-72 animate-pulse rounded-2xl border border-[#e5e5e7] bg-[#f5f5f7]" />
      </div>
    );
  }

  if (query.isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        Não foi possível carregar a tabela de preços agora.{" "}
        <button type="button" onClick={() => query.refetch()} className="font-semibold underline">
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#e5e5e7] bg-white p-5 shadow-2xs">
        <div>
          <h2 className="font-display text-base font-bold text-[#1d1d1f]">Tabela de preços e simulador</h2>
          <p className="mt-1 text-xs text-[#6e6e73]">
            Consulte os valores base de compra/custo dos aparelhos e simule avaliações para outros modelos.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#1d1d1f]">
            <span className="rounded-full border border-[#e5e5e7] bg-[#f5f5f7] px-2.5 py-1">
              Bônus fidelidade: +{data.loyaltyBonusPercent}%
            </span>
            <span className="rounded-full border border-[#e5e5e7] bg-[#f5f5f7] px-2.5 py-1">
              Caixa original: +{formatBRLPrecise(data.boxBonusReais)}
            </span>
            <span className="rounded-full border border-[#e5e5e7] bg-[#f5f5f7] px-2.5 py-1">
              Bateria mín.: {data.minBatteryThreshold}%
            </span>
          </div>
        </div>
        {can("settings.manage") && (
          <Link
            to="/admin/configuracoes#tradein"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#e5e5e7] bg-white px-3.5 text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Editar preços nas configurações
          </Link>
        )}
      </div>

      <section id="simulador-avaliacao" className="scroll-mt-24 rounded-2xl border border-[#e5e5e7] bg-white p-5 shadow-2xs [&>div]:mt-0">
        <ValuationSimulator models={data.models} targetModels={data.targetModels} selectedPreset={preset} />
      </section>

      <section className="rounded-2xl border border-[#e5e5e7] bg-white p-5 shadow-2xs">
        <div className="mb-3 flex flex-col gap-3 rounded-xl border border-[#e5e5e7] bg-[#fbfbfd] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <label htmlFor="staff-price-search" className="sr-only">
              Buscar modelo
            </label>
            <input
              id="staff-price-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar modelo (ex.: 14 Pro, 15 Pro Max, 16)"
              className="w-full rounded-xl border border-[#e5e5e7] bg-white px-3 py-2 text-xs outline-none focus:border-[#0071e3]"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            {CAPACITIES.map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => setCapacity(cap)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  capacity === cap
                    ? "bg-[#1d1d1f] text-white"
                    : "border border-[#e5e5e7] bg-white text-[#6e6e73] hover:bg-[#f5f5f7]"
                }`}
              >
                {cap === "all" ? "Todos" : cap}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer select-none items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-2.5 py-1 text-xs font-medium text-[#1d1d1f]">
            <input type="checkbox" checked={onlyPriced} onChange={(e) => setOnlyPriced(e.target.checked)} />
            Só com preço
          </label>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border border-[#e5e5e7] bg-[#fbfbfd] p-8 text-center">
            <Smartphone className="mx-auto h-6 w-6 text-[#86868b]" />
            <p className="mt-2 text-xs text-[#6e6e73]">Nenhum modelo encontrado com os filtros aplicados.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#f0f0f2] rounded-xl border border-[#e5e5e7] bg-white">
            {visible.map((m) => {
              const customColorCount = m.rows.reduce(
                (acc, row) => acc + row.colors.filter((c) => c.hasCustomPrice).length,
                0,
              );
              const activeRepairs = MODEL_REPAIR_KEYS.filter((k) => (m.repairs[k] ?? 0) > 0);
              return (
                <section key={m.key} className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[#1d1d1f]">{m.name}</h3>
                    <span className="text-[11px] text-[#86868b]">{m.year}</span>
                    {customColorCount > 0 && (
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                        {customColorCount} cor{customColorCount > 1 ? "es" : ""} com valor específico
                      </span>
                    )}
                    {activeRepairs.length > 0 && (
                      <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-800">
                        {activeRepairs.length} custo{activeRepairs.length > 1 ? "s" : ""} de reparo
                      </span>
                    )}
                  </div>

                  <ul className="mt-2.5 space-y-1.5">
                    {m.shown.map((row) => {
                      const rowId = `${m.key}_${row.capacity}`;
                      const open = !!openRows[rowId];
                      const rowCustomColors = row.colors.filter((c) => c.hasCustomPrice).length;
                      return (
                        <li key={rowId} className="text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-[#fbfbfd]">
                            <span className="w-16 font-semibold text-[#1d1d1f]">{row.capacity}</span>
                            <span className="min-w-0 flex-1 text-[11px] text-[#86868b]">
                              {SOURCE_LABEL[row.source]}
                            </span>
                            {row.colors.length > 0 && (
                              <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => setOpenRows((prev) => ({ ...prev, [rowId]: !open }))}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e7] bg-[#f5f5f7] px-2 py-1 text-[11px] font-semibold text-[#1d1d1f] hover:bg-[#e5e5e7] cursor-pointer"
                              >
                                Cores ({rowCustomColors > 0 ? `${rowCustomColors}/` : ""}
                                {row.colors.length})
                                {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                              </button>
                            )}
                            <span
                              className={`min-w-28 text-right text-sm font-bold ${
                                row.price > 0 ? "text-[#1d1d1f]" : "text-amber-700"
                              }`}
                            >
                              {row.price > 0 ? formatBRLPrecise(row.price) : "Sob consulta"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSimulateRow(m.name, row.capacity)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#0071e3]/30 bg-[#0071e3]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#0071e3] hover:bg-[#0071e3]/15 cursor-pointer"
                            >
                              <Calculator className="h-3 w-3" />
                              Simular
                            </button>
                          </div>
                          {open && (
                            <ul className="mt-1 space-y-1 rounded-lg border border-[#f0f0f2] bg-[#fbfbfd] p-2">
                              {row.colors.map((color) => (
                                <li key={color.name} className="flex items-center justify-between gap-2 text-xs">
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span
                                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                                      style={{ backgroundColor: color.hex }}
                                    />
                                    <span className="truncate text-[#1d1d1f]">{color.name}</span>
                                    {color.hasCustomPrice && (
                                      <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                                        específico
                                      </span>
                                    )}
                                  </span>
                                  <span className="font-semibold text-[#1d1d1f]">
                                    {color.price > 0 ? formatBRLPrecise(color.price) : "Sob consulta"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {activeRepairs.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-violet-100 bg-violet-50/50 px-3 py-2 text-[11px] text-violet-950">
                      <span className="font-semibold">Custos de reparo deste modelo:</span>
                      {activeRepairs.map((k) => (
                        <span key={k} className="rounded-md bg-white px-2 py-0.5 font-medium border border-violet-200">
                          {MODEL_REPAIR_LABELS[k]}: -{formatBRLPrecise(m.repairs[k] ?? 0)}
                        </span>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
