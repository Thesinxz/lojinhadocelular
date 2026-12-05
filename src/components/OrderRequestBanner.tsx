import { useEffect, useState, type FormEvent } from "react";
import { PackageSearch } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useShopSettings, waLink } from "@/lib/shop";
import { openWhatsAppModal } from "@/lib/whatsappModal";
import { buildOnDemandWhatsAppMessage } from "@/lib/onDemand";
import type { UnitFilter } from "@/lib/vitrineFilters";

export interface OrderRequestBannerProps {
  initialQuery?: string;
  selectedUnit?: UnitFilter;
  categoryLabel?: string;
}

export default function OrderRequestBanner({
  initialQuery = "",
  selectedUnit = "todas",
  categoryLabel,
}: OrderRequestBannerProps) {
  const s = useShopSettings();
  const [model, setModel] = useState(initialQuery);
  const [edited, setEdited] = useState(false);
  const [storage, setStorage] = useState("");
  const [condition, setCondition] = useState("");

  useEffect(() => {
    if (!edited) {
      setModel(initialQuery);
    }
  }, [initialQuery, edited]);

  const unitLabel =
    selectedUnit === "jardim"
      ? "Jardim - MS"
      : selectedUnit === "guia_lopes"
        ? "Guia Lopes da Laguna"
        : undefined;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanModel = model.trim();
    const message = cleanModel
      ? buildOnDemandWhatsAppMessage({
          model: cleanModel,
          condition: condition || undefined,
          storage: storage || undefined,
          unitLabel,
        })
      : categoryLabel
        ? `Olá, Lojinha do Celular! 📱 Não encontrei no site o modelo de *${categoryLabel}* que procuro. Vocês conseguem sob encomenda?${unitLabel ? `\n📍 Unidade: ${unitLabel}` : ""}`
        : `Olá, Lojinha do Celular! 📱 Não achei no site o modelo que procuro. Vocês conseguem encomendar pra mim?${unitLabel ? `\n📍 Unidade: ${unitLabel}` : ""}`;

    if (selectedUnit === "jardim") {
      const phone = s.whatsappJardim || s.whatsappGll || "5567992086012";
      window.open(waLink(phone, message), "_blank", "noopener,noreferrer");
      return;
    }
    if (selectedUnit === "guia_lopes") {
      const phone = s.whatsappGll || s.whatsappJardim || "5567998206533";
      window.open(waLink(phone, message), "_blank", "noopener,noreferrer");
      return;
    }
    openWhatsAppModal(message);
  };

  return (
    <div className="rounded-3xl border border-neutral-200/90 bg-white p-5 sm:p-7 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100">
            <PackageSearch className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-neutral-950 leading-snug">
              Não achou o modelo que procura? A gente consegue pra você.
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-neutral-500">
              Trabalhamos sob encomenda com iPhones, iPads, MacBooks, Androids e acessórios originais. Diga o modelo e consultamos valor e prazo na hora.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12"
      >
        <input
          type="text"
          value={model}
          onChange={(e) => {
            setEdited(true);
            setModel(e.target.value);
          }}
          placeholder="Ex: iPhone 16 Pro Max, iPad, Redmi Note..."
          aria-label="Modelo desejado para encomenda"
          className="sm:col-span-5 min-h-[44px] rounded-full border border-neutral-200 bg-[#f5f5f7] px-4 text-xs sm:text-sm font-medium text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-[#0071e3] focus:bg-white focus:ring-4 focus:ring-[#0071e3]/15"
        />

        <select
          value={storage}
          onChange={(e) => setStorage(e.target.value)}
          aria-label="Capacidade desejada"
          className="sm:col-span-2 min-h-[44px] rounded-full border border-neutral-200 bg-[#f5f5f7] px-3.5 text-xs font-semibold text-neutral-800 outline-none transition cursor-pointer focus:border-[#0071e3] focus:bg-white"
        >
          <option value="">Capacidade</option>
          <option value="64GB">64GB</option>
          <option value="128GB">128GB</option>
          <option value="256GB">256GB</option>
          <option value="512GB">512GB</option>
          <option value="1TB">1TB</option>
        </select>

        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          aria-label="Condição desejada"
          className="sm:col-span-2 min-h-[44px] rounded-full border border-neutral-200 bg-[#f5f5f7] px-3.5 text-xs font-semibold text-neutral-800 outline-none transition cursor-pointer focus:border-[#0071e3] focus:bg-white"
        >
          <option value="">Condição</option>
          <option value="Lacrado">Lacrado</option>
          <option value="Seminovo">Seminovo</option>
        </select>

        <button
          type="submit"
          className="sm:col-span-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-[#20ba59] active:scale-[0.98] cursor-pointer"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0 fill-white" />
          <span>Pedir no WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
