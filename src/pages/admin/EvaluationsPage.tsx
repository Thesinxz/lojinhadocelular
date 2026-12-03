import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Calculator, MessageCircle, Settings2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { EVALUATION_STATUSES, REFUSAL_REASONS, type EvaluationStatus } from "@contracts/types";
import { trpc } from "@/providers/trpc";
import { useAdminSession, useAdminUnit } from "@/lib/adminSession";
import { applyOptimisticEvaluationClaim } from "@/lib/adminOptimistic";
import EvaluationFilters from "@/components/admin/evaluations/EvaluationFilters";
import BatchReceiptDialog from "@/components/admin/evaluations/BatchReceiptDialog";
import EvaluationListItem from "@/components/admin/evaluations/EvaluationListItem";
import type { AssignedFilter, StatusFilter } from "@/components/admin/evaluations/evaluationUi";

const PAGE_SIZE = 20;

function parseStatus(value: string | null): StatusFilter {
  return value && (EVALUATION_STATUSES as readonly string[]).includes(value) ? (value as EvaluationStatus) : "todos";
}

function parseAssigned(value: string | null): AssignedFilter {
  return value === "me" || value === "none" ? value : "any";
}

export default function EvaluationsPage() {
  const { user, can } = useAdminSession();
  const { unit } = useAdminUnit();
  const utils = trpc.useUtils();
  const [searchParams, setSearchParams] = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const assigned = parseAssigned(searchParams.get("assigned"));
  const late = searchParams.get("late") === "1";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  function updateParams(patch: Record<string, string | null>) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null || value === "") next.delete(key);
          else next.set(key, value);
        }
        if (!("page" in patch)) next.delete("page");
        return next;
      },
      { replace: true },
    );
  }

  const unitFilter = unit === "todas" ? undefined : unit;
  const listInput = {
    page,
    pageSize: PAGE_SIZE,
    status: status === "todos" ? undefined : status,
    search,
    unit: unitFilter,
    assigned,
    late,
    includePhotos: false,
  };

  const listQuery = trpc.admin.evaluationsPage.useQuery(listInput, {
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
    placeholderData: (prev) => prev,
  });
  const summaryQuery = trpc.admin.evaluationSummary.useQuery(
    { unit: unitFilter },
    { staleTime: 1000 * 30, refetchInterval: 1000 * 60 },
  );

  const [claimingId, setClaimingId] = useState<number | null>(null);
  const claimMutation = trpc.admin.evaluationClaim.useMutation({
    onMutate: async ({ id }) => {
      setClaimingId(id);
      await utils.admin.evaluationsPage.cancel(listInput);
      const prev = utils.admin.evaluationsPage.getData(listInput);
      if (user) {
        utils.admin.evaluationsPage.setData(listInput, (cur) =>
          applyOptimisticEvaluationClaim(cur, id, { id: user.id, name: user.name }),
        );
      }
      return { prev };
    },
    onSuccess: () => toast.success("Avaliação é sua agora."),
    onError: (error, _vars, ctx) => {
      if (ctx?.prev !== undefined) {
        utils.admin.evaluationsPage.setData(listInput, ctx.prev);
      }
      toast.error(error.message);
    },
    onSettled: () => {
      setClaimingId(null);
      utils.admin.evaluationsPage.invalidate();
      utils.admin.evaluationSummary.invalidate();
    },
  });

  const canAssign = can("evaluations.assign");
  const usersQuery = trpc.admin.users.list.useQuery(undefined, { enabled: canAssign, staleTime: 1000 * 60 });
  const [selected, setSelected] = useState<number[]>([]);
  const [refuseReason, setRefuseReason] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const batch = trpc.admin.evaluationBatch.useMutation({
    onSuccess: (res) => {
      if (res.failed.length) toast.error(`${res.done} atualizadas, ${res.failed.length} com erro: ${res.failed[0].message}`);
      else toast.success(`${res.done} avaliação(ões) atualizada(s).`);
      setSelected([]);
      setRefuseReason("");
      setAssignTo("");
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => {
      utils.admin.evaluationsPage.invalidate();
      utils.admin.evaluationSummary.invalidate();
    },
  });
  const toggleSelect = (id: number) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 50 ? cur : [...cur, id]));

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <p className="text-sm text-[#6e6e73]">
          {summaryQuery.data ? (
            <>
              <strong className="text-[#1d1d1f]">{summaryQuery.data.pending}</strong> pendente(s)
              {summaryQuery.data.late > 0 && (
                <>
                  {" · "}
                  <strong className="text-red-600">{summaryQuery.data.late}</strong> atrasada(s)
                </>
              )}
            </>
          ) : (
            "Carregando..."
          )}
        </p>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setSelected(items.slice(0, 50).map((i) => i.id))}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#e5e5e7] bg-white px-3 text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            Selecionar todas desta página
          </button>
        )}
        {can("evaluations.manage") && (
          <Link
            to="/admin/tabela-precos"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#e5e5e7] bg-white px-3 text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            <Calculator className="h-3.5 w-3.5" />
            Tabela e simulador
          </Link>
        )}
        {can("settings.manage") && (
          <Link
            to="/admin/configuracoes"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#e5e5e7] bg-white px-3 text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Regras e mensagens
          </Link>
        )}
      </div>

      <EvaluationFilters
        status={status}
        assigned={assigned}
        late={late}
        search={searchInput}
        counts={summaryQuery.data}
        onStatusChange={(next) => updateParams({ status: next === "todos" ? null : next })}
        onAssignedChange={(next) => updateParams({ assigned: next === "any" ? null : next })}
        onLateChange={(next) => updateParams({ late: next ? "1" : null })}
        onSearchChange={(value) => {
          setSearchInput(value);
          if (page > 1) updateParams({});
        }}
      />

      {listQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-[#e5e5e7] bg-[#f5f5f7]" />
          ))}
        </div>
      ) : listQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          Não foi possível carregar as avaliações.{" "}
          <button type="button" onClick={() => listQuery.refetch()} className="font-semibold underline">
            Tentar novamente
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#e5e5e7] bg-white p-10 text-center shadow-2xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-[#86868b]">
            <Smartphone className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-[#1d1d1f]">Nenhuma avaliação encontrada</h3>
          <p className="mt-1 text-xs text-[#86868b]">
            Ajuste os filtros ou aguarde novas avaliações do Troca Fácil (/avaliacao).
          </p>
        </div>
      ) : (
        <ul className={`space-y-3 ${listQuery.isFetching ? "opacity-70" : ""}`}>
          {items.map((item) => (
            <EvaluationListItem
              key={item.id}
              item={item}
              currentUserId={user?.id ?? 0}
              claiming={claimingId === item.id}
              onClaim={(id) => claimMutation.mutate({ id })}
              selected={selected.includes(item.id)}
              onToggleSelect={toggleSelect}
            />
          ))}
        </ul>
      )}

      {selected.length > 0 && (
        <div
          role="region"
          aria-label="Ações em lote"
          className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-[#e5e5e7] bg-white p-3 shadow-lg lg:bottom-3"
        >
          <strong className="mr-1 text-sm text-[#1d1d1f]">{selected.length} selecionada(s)</strong>
          <button
            type="button"
            onClick={() => setReceiptOpen(true)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Enviar “avaliação recebida”
          </button>
          <button
            type="button"
            disabled={batch.isPending}
            onClick={() => batch.mutate({ action: "claim", ids: selected })}
            className="min-h-11 rounded-xl bg-[#0071e3] px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            Pegar para mim
          </button>
          {canAssign && (
            <span className="flex items-center gap-1">
              <label className="sr-only" htmlFor="batch-assign">Atribuir a</label>
              <select
                id="batch-assign"
                value={assignTo}
                onChange={(e) => setAssignTo(e.target.value)}
                className="min-h-11 rounded-xl border border-[#e5e5e7] bg-[#f5f5f7] px-2 text-xs font-semibold"
              >
                <option value="">Atribuir a…</option>
                {(usersQuery.data ?? [])
                  .filter((u) => u.active)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                disabled={!assignTo || batch.isPending}
                onClick={() => batch.mutate({ action: "assign", ids: selected, userId: Number(assignTo) })}
                className="min-h-11 rounded-xl border border-[#e5e5e7] px-3 text-xs font-semibold text-[#1d1d1f] disabled:opacity-40"
              >
                Atribuir
              </button>
            </span>
          )}
          <span className="flex items-center gap-1">
            <label className="sr-only" htmlFor="batch-refuse">Motivo da recusa</label>
            <select
              id="batch-refuse"
              value={refuseReason}
              onChange={(e) => setRefuseReason(e.target.value)}
              className="min-h-11 rounded-xl border border-[#e5e5e7] bg-[#f5f5f7] px-2 text-xs font-semibold"
            >
              <option value="">Recusar por…</option>
              {REFUSAL_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!refuseReason || batch.isPending}
              onClick={() => {
                if (window.confirm(`Recusar ${selected.length} avaliação(ões)? O cliente pode receber a mensagem de encerramento.`)) {
                  batch.mutate({ action: "refuse", ids: selected, refusalReason: refuseReason });
                }
              }}
              className="min-h-11 rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-700 disabled:opacity-40"
            >
              Recusar
            </button>
          </span>
          <button type="button" onClick={() => setSelected([])} className="ml-auto min-h-11 px-2 text-xs font-semibold text-[#6e6e73]">
            Limpar
          </button>
        </div>
      )}

      <BatchReceiptDialog open={receiptOpen} onClose={() => setReceiptOpen(false)} ids={selected} onDone={() => setSelected([])} />

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between rounded-xl border border-[#e5e5e7] bg-white px-3 py-2 text-xs text-[#6e6e73]">
          <span>
            Página {page} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateParams({ page: page > 2 ? String(page - 1) : null })}
              disabled={page === 1 || listQuery.isFetching}
              className="min-h-11 rounded-lg border border-[#e5e5e7] px-3 font-semibold text-[#1d1d1f] disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => updateParams({ page: String(page + 1) })}
              disabled={!listQuery.data?.hasMore || listQuery.isFetching}
              className="min-h-11 rounded-lg border border-[#e5e5e7] px-3 font-semibold text-[#1d1d1f] disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
