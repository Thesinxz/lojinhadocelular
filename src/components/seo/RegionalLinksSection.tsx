import { Link } from "react-router";
import { MapPin, Truck, ArrowRight, Store } from "lucide-react";
import {
  REGIONAL_CITIES,
  ENVIO_BRASIL_SEO,
  type RegionalCitySlug,
} from "@contracts/seo";

type RegionalLinksSectionProps = {
  currentSlug?: RegionalCitySlug | "envio-para-todo-brasil" | string;
  className?: string;
};

export default function RegionalLinksSection({
  currentSlug,
  className = "",
}: RegionalLinksSectionProps) {
  const isBrasilActive = currentSlug === "envio-para-todo-brasil";

  return (
    <section
      aria-labelledby="regional-links-heading"
      className={`border-t border-neutral-200/80 bg-white ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
              Atendimento Regional e Nacional
            </span>
            <h2
              id="regional-links-heading"
              className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl"
            >
              Lojas em MS e Envio para Todo o Brasil
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Retirada imediata nas unidades físicas, entrega ágil na região sudoeste de MS e envio segurado para todo o país.
            </p>
          </div>
          <Link
            to="/assistencia-tecnica"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4 sm:self-auto"
          >
            <span>Ver assistência técnica</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REGIONAL_CITIES.map((city) => {
            const isActive = currentSlug === city.slug;
            return (
              <Link
                key={city.slug}
                to={city.path}
                aria-current={isActive ? "page" : undefined}
                className={`group flex flex-col justify-between rounded-3xl border p-5 transition ${
                  isActive
                    ? "border-[#0066cc] bg-[#eef5ff]/70 shadow-sm"
                    : "border-neutral-200/80 bg-[#fbfbfd] hover:border-neutral-300 hover:bg-white hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        city.isPhysicalStore
                          ? "bg-[#1d1d1f] text-white"
                          : isActive
                            ? "bg-[#0066cc] text-white"
                            : "bg-neutral-200/70 text-neutral-700"
                      }`}
                    >
                      {city.isPhysicalStore ? (
                        <Store className="h-3 w-3" />
                      ) : (
                        <MapPin className="h-3 w-3" />
                      )}
                      <span>
                        {city.isPhysicalStore ? "Loja Física" : city.distanceFromJardim}
                      </span>
                    </span>
                    {isActive && (
                      <span className="text-[11px] font-bold text-[#0066cc]">
                        Página atual
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold text-[#1d1d1f] group-hover:text-[#0066cc] transition-colors">
                    {city.cityName} - {city.state}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                    {city.deliveryEta} · {city.highwayRoute}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#0066cc]">
                  <span>Ver ofertas e entrega</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>

        <Link
          to={ENVIO_BRASIL_SEO.path}
          aria-current={isBrasilActive ? "page" : undefined}
          className={`mt-4 flex flex-col justify-between gap-4 rounded-3xl border p-5 transition sm:flex-row sm:items-center ${
            isBrasilActive
              ? "border-[#0066cc] bg-[#eef5ff]/80 shadow-sm"
              : "border-neutral-200/80 bg-[#f5f5f7] hover:border-neutral-300 hover:bg-white hover:shadow-sm"
          }`}
        >
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1d1d1f] text-white">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-[#1d1d1f]">
                  Envio Segurado para Todo o Brasil
                </h3>
                {isBrasilActive && (
                  <span className="rounded-full bg-[#0066cc] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Página atual
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-neutral-600">
                Vídeo do aparelho e IMEI antes da postagem, seguro total no transporte, 7 dias CDC e parcelamento em até 21x.
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white">
            <span>Saiba como funciona</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
