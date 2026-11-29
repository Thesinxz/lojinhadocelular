import { Link } from "react-router";
import {
  Wrench,
  Clock,
  ShieldCheck,
  MapPin,
  MessageCircle,
  ChevronDown,
  HelpCircle,
  ExternalLink,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import {
  ASSISTENCIA_SEO,
  STORE_LOCATIONS,
  buildAbsoluteUrl,
  buildServicePageJsonLd,
} from "@contracts/seo";
import { useShopSettings, waLink } from "@/lib/shop";
import SEO from "@/components/SEO";
import SeoBreadcrumbs from "@/components/seo/SeoBreadcrumbs";
import RegionalLinksSection from "@/components/seo/RegionalLinksSection";

export default function AssistenciaTecnica() {
  const s = useShopSettings();
  const whatsappMain = s.whatsappJardim || STORE_LOCATIONS[0].whatsapp;

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <SEO
        title={ASSISTENCIA_SEO.seoTitle}
        description={ASSISTENCIA_SEO.seoDescription}
        url={buildAbsoluteUrl(ASSISTENCIA_SEO.path)}
        jsonLd={buildServicePageJsonLd()}
      />

      {/* HERO */}
      <section className="border-b border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-8">
          <SeoBreadcrumbs
            items={[
              { label: "Início", path: "/" },
              { label: "Assistência Técnica" },
            ]}
          />

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef5ff] px-3.5 py-1 text-xs font-bold text-[#0066cc]">
              <Wrench className="h-3.5 w-3.5" /> Laboratório Técnico em MS
            </span>
            <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#1d1d1f] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              {ASSISTENCIA_SEO.h1}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
              {ASSISTENCIA_SEO.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={waLink(
                  whatsappMain,
                  "Olá! Gostaria de pedir um orçamento gratuito de assistência técnica.",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#20ba59]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Pedir orçamento gratuito no WhatsApp</span>
              </a>

              <Link
                to="/avaliacao"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f5f5f7] px-5 py-3.5 text-sm font-semibold text-[#1d1d1f] transition hover:bg-neutral-200/70"
              >
                <span>Ou trocar por outro aparelho</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GRID DOS 8 SERVIÇOS */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
            Serviços Especializados
          </span>
          <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
            Conserto de iPhone, Xiaomi, Samsung e Realme
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Diagnóstico gratuito antes de qualquer serviço. Peças selecionadas e garantia documentada.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ASSISTENCIA_SEO.services.map((service) => (
            <div
              key={service.title}
              className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs transition hover:border-neutral-300 hover:shadow-sm"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#1d1d1f]">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                  {service.description}
                </p>

                <div className="mt-4 space-y-1.5 border-t border-neutral-100 pt-3 text-[11px] font-medium text-neutral-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#0066cc]" />
                    <span>Prazo: {service.estimatedTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{service.warranty}</span>
                  </div>
                </div>
              </div>

              <a
                href={waLink(
                  whatsappMain,
                  `Olá! Gostaria de um orçamento para ${service.title} na Lojinha do Celular.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366]/10 px-4 py-2.5 text-xs font-bold text-[#15803d] transition hover:bg-[#25D366] hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Orçamento no WhatsApp</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* BANCADAS FÍSICAS + ATENDIMENTO REGIONAL */}
      <section className="border-t border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
                Bancadas Presenciais
              </span>
              <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#1d1d1f]">
                Onde Deixar seu Aparelho para Conserto
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {STORE_LOCATIONS.map((loc) => {
                  const phone =
                    loc.key === "guia_lopes"
                      ? s.whatsappGll || loc.whatsapp
                      : s.whatsappJardim || loc.whatsapp;
                  const address =
                    loc.key === "guia_lopes"
                      ? s.addressGll || `${loc.streetAddress} — ${loc.addressLocality}/${loc.addressRegion}`
                      : s.addressJardim || `${loc.streetAddress} — ${loc.addressLocality}/${loc.addressRegion}`;
                  const maps =
                    loc.key === "guia_lopes"
                      ? s.mapsGll || loc.mapsUrl
                      : s.mapsJardim || loc.mapsUrl;

                  return (
                    <div
                      key={loc.key}
                      className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-[#fbfbfd] p-5"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-[#1d1d1f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {loc.role}
                        </span>
                        <h3 className="mt-2.5 font-display text-base font-bold text-[#1d1d1f]">
                          {loc.addressLocality} - {loc.addressRegion}
                        </h3>
                        <p className="mt-2 flex items-start gap-2 text-xs text-neutral-600">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066cc]" />
                          <span>{address}</span>
                        </p>
                        <p className="mt-1.5 flex items-start gap-2 text-xs text-neutral-500">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400" />
                          <span>{loc.hoursSummary}</span>
                        </p>
                      </div>

                      <div className="mt-4 flex flex-col gap-2">
                        <a
                          href={waLink(
                            phone,
                            `Olá! Quero agendar um atendimento de assistência técnica na unidade ${loc.addressLocality}.`,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#20ba59]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Agendar em {loc.addressLocality}</span>
                        </a>
                        <a
                          href={maps}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
                        >
                          <span>Ver no Google Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full rounded-3xl border border-neutral-200/80 bg-[#f5f5f7] p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
                  Cobertura Regional
                </span>
                <h2 className="mt-1 font-display text-xl font-black text-[#1d1d1f]">
                  Atendimento para Toda a Região Sudoeste de MS
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-neutral-600">
                  Se você está em uma cidade vizinha, confirme a peça em estoque pelo WhatsApp antes de viajar ou combine o envio seguro até nossa bancada.
                </p>

                <ul className="mt-5 grid grid-cols-2 gap-2.5">
                  {ASSISTENCIA_SEO.citiesCovered.map((cityLabel) => (
                    <li
                      key={cityLabel}
                      className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-xs font-semibold text-[#1d1d1f]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0066cc]" />
                      <span>{cityLabel}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-neutral-200/80 pt-4">
                  <Link
                    to="/#vitrine"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066cc] hover:underline underline-offset-4"
                  >
                    <span>Ver celulares novos e seminovos na vitrine</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-neutral-200/80 bg-[#f5f5f7]">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-neutral-700 shadow-2xs">
              <HelpCircle className="h-3.5 w-3.5 text-[#0066cc]" /> Tira-Dúvidas
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#1d1d1f] sm:text-3xl">
              Perguntas Frequentes sobre Conserto
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {ASSISTENCIA_SEO.faqs.map((faq) => (
              <details
                key={faq.question}
                className="group overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left font-display text-sm font-bold text-[#1d1d1f] transition hover:bg-neutral-50/70 sm:text-base [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#1d1d1f]" />
                </summary>
                <div className="border-t border-neutral-100 px-5 pb-5 pt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RegionalLinksSection />
    </div>
  );
}
