import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Search,
  ArrowUpDown,
  MessageCircle,
  MapPin,
  Wrench,
  Smartphone,
  ArrowRight,
  WifiOff,
  AlertCircle,
  PackageOpen,
  ShieldCheck,
  Zap,
  Award,
  ChevronDown,
  HelpCircle,
  Clock,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
} from "lucide-react";
import {
  HOME_SEO,
  HOME_FAQS,
  CATEGORY_PAGES,
  buildGlobalGraphJsonLd,
  buildFaqJsonLd,
} from "@contracts/seo";
import HeroBlk from "@/components/HeroBlk";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import OnDemandCard from "@/components/OnDemandCard";
import OrderRequestBanner from "@/components/OrderRequestBanner";
import SEO from "@/components/SEO";
import RegionalLinksSection from "@/components/seo/RegionalLinksSection";
import { trpc, type ProductWithVariants } from "@/providers/trpc";
import SocialProofStrip from "@/components/SocialProofStrip";
import { useShopSettings, sortProducts, type SortOption, waLink } from "@/lib/shop";
import { DEMO_PRODUCTS } from "@/lib/catalogDemo";
import { setPreferredStoreUnit } from "@/lib/storeUnit";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  buildSearchFallbackWhatsAppMessage,
  mergeVitrineWithOnDemand,
  selectOnDemandCatalog,
} from "@/lib/onDemand";
import { openWhatsAppModal } from "@/lib/whatsappModal";
import {
  VITRINE_BATCH_SIZE,
  PRICE_RANGES,
  HOME_CATEGORY_PILLS,
  AVAILABILITY_FILTER_PILLS,
  UNIT_FILTER_PILLS,
  type AvailabilityFilter,
  type HomeCategory,
  type UnitFilter,
  type PriceRangeKey,
  type VitrineFilterState,
  parseVitrineSearchParams,
  buildVitrineSearchParams,
  filterAndSortVitrineProducts,
  extractStorageOptions,
  countSecondaryFilters,
  hasAnyActiveVitrineFilter,
  sliceVitrineBatch,
  getVisibleCategoryPills,
  getCategoryPillLabel,
} from "@/lib/vitrineFilters";

export default function Home() {
  const s = useShopSettings();
  const whatsapp = s.whatsappJardim || s.whatsappGll || "5567992086012";
  const isTrocaFacilDomain =
    typeof window !== "undefined" &&
    window.location.hostname.includes("trocafacil");

  const [searchParams, setSearchParams] = useSearchParams();
  const urlFilters = useMemo(
    () => parseVitrineSearchParams(searchParams),
    [searchParams],
  );
  const [searchInput, setSearchInput] = useState(() => urlFilters.search);
  const [filtersExpanded, setFiltersExpanded] = useState(
    () => countSecondaryFilters(urlFilters) > 0,
  );
  const [visibleCount, setVisibleCount] = useState(VITRINE_BATCH_SIZE);
  const [mobileView, setMobileView] = useState<"grid" | "list">("grid");
  const isMobile = useIsMobile();
  const isMobileList = isMobile && mobileView === "list";

  const filterState: VitrineFilterState = useMemo(
    () => ({
      ...urlFilters,
      search: searchInput,
    }),
    [urlFilters, searchInput],
  );

  const updateFilters = (patch: Partial<VitrineFilterState>) => {
    const nextSearch = patch.search !== undefined ? patch.search : searchInput;
    if (patch.search !== undefined) {
      setSearchInput(patch.search);
    }
    const nextState: VitrineFilterState = {
      ...urlFilters,
      ...patch,
      search: nextSearch,
    };
    setSearchParams(buildVitrineSearchParams(nextState), { replace: true });
    setVisibleCount(VITRINE_BATCH_SIZE);
  };

  const handleCategorySelect = (category: HomeCategory | undefined) => {
    updateFilters({ category });
  };

  const handleAvailabilitySelect = (availability: AvailabilityFilter) => {
    updateFilters({ availability });
  };

  const handleUnitSelect = (unit: UnitFilter) => {
    if (unit === "jardim") setPreferredStoreUnit("jardim");
    else if (unit === "guia_lopes") setPreferredStoreUnit("gll");
    updateFilters({ unit });
  };

  const handlePriceSelect = (priceKey: PriceRangeKey) => {
    updateFilters({ priceKey });
  };

  const handleStorageSelect = (st: string) => {
    updateFilters({ storage: urlFilters.storage === st ? "" : st });
  };

  const handleSortSelect = (sortBy: SortOption) => {
    updateFilters({ sortBy });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setVisibleCount(VITRINE_BATCH_SIZE);
  };

  const seoJsonLd = useMemo(
    () => [buildGlobalGraphJsonLd(), buildFaqJsonLd(HOME_FAQS)],
    [],
  );

  const productsQuery = trpc.shop.products.useQuery(undefined, {
    staleTime: 1000 * 30,
  });

  const catalogStatusQuery = trpc.shop.catalogStatus.useQuery(undefined, {
    staleTime: 1000 * 30,
  });

  const isErpEnabled = !!catalogStatusQuery.data?.erpEnabled;
  const catalogStatus = catalogStatusQuery.data?.status;

  // Requisito 8: Quando ERP_CATALOG_ENABLED=true, não misturar DEMO_PRODUCTS na vitrine pública
  const allProducts = useMemo(() => {
    const dbList = (productsQuery.data ?? []) as ProductWithVariants[];
    if (isErpEnabled) {
      return dbList;
    }

    // The status query starts as `undefined`; do not mistake that for ERP disabled
    // and briefly show demo products while the real catalog is loading.
    if (!catalogStatusQuery.isSuccess || catalogStatusQuery.data?.erpEnabled) {
      return dbList;
    }

    const dbIds = new Set(dbList.map((p) => p.id));
    const dbNames = new Set(dbList.map((p) => p.name.trim().toLowerCase()));

    const demoList = (DEMO_PRODUCTS as unknown as ProductWithVariants[]).filter(
      (p) => !dbIds.has(p.id) && !dbNames.has(p.name.trim().toLowerCase()),
    );

    return [...dbList, ...demoList];
  }, [productsQuery.data, isErpEnabled, catalogStatusQuery.isSuccess, catalogStatusQuery.data]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortVitrineProducts(allProducts, filterState, (items, sortOption) =>
        sortProducts(items, sortOption as SortOption),
      ),
    [allProducts, filterState],
  );

  const storageOptions = useMemo(() => extractStorageOptions(allProducts), [allProducts]);
  const visibleCategoryPills = useMemo(() => {
    if (catalogStatusQuery.isLoading || productsQuery.isLoading) {
      return HOME_CATEGORY_PILLS;
    }
    return getVisibleCategoryPills(allProducts, urlFilters.category);
  }, [allProducts, urlFilters.category, catalogStatusQuery.isLoading, productsQuery.isLoading]);

  const onDemandProducts = useMemo(
    () =>
      selectOnDemandCatalog(allProducts, {
        search: filterState.search,
        category: filterState.category,
        storage: filterState.storage,
        limit: filterState.search.trim() ? 8 : 18,
      }),
    [allProducts, filterState.search, filterState.category, filterState.storage],
  );

  const integratedOnDemand = useMemo(() => {
    if (
      isErpEnabled &&
      (catalogStatus === "offline" || catalogStatus === "config_error")
    ) {
      return [];
    }
    if (
      isErpEnabled &&
      catalogStatus === "empty" &&
      urlFilters.availability !== "sob_encomenda"
    ) {
      return [];
    }
    if (
      urlFilters.priceKey !== "todos" &&
      urlFilters.availability !== "sob_encomenda"
    ) {
      return [];
    }
    return onDemandProducts;
  }, [
    isErpEnabled,
    catalogStatus,
    urlFilters.priceKey,
    urlFilters.availability,
    onDemandProducts,
  ]);

  const pinTopLaunches =
    !filterState.search.trim() &&
    urlFilters.unit === "todas" &&
    urlFilters.category !== "iphone_seminovo";

  const unifiedItems = useMemo(
    () =>
      mergeVitrineWithOnDemand(filteredProducts, integratedOnDemand, {
        sortBy: urlFilters.sortBy,
        priceKey: urlFilters.priceKey,
        availability: urlFilters.availability,
        pinTopLaunches,
      }),
    [
      filteredProducts,
      integratedOnDemand,
      urlFilters.sortBy,
      urlFilters.priceKey,
      urlFilters.availability,
      pinTopLaunches,
    ],
  );

  const visibleItems = useMemo(
    () => sliceVitrineBatch(unifiedItems, visibleCount),
    [unifiedItems, visibleCount],
  );
  const remainingCount = Math.max(0, unifiedItems.length - visibleItems.length);

  const secondaryFilterCount = countSecondaryFilters(filterState);
  const mobileExtraFilterCount =
    secondaryFilterCount +
    (urlFilters.unit !== "todas" ? 1 : 0) +
    (urlFilters.category ? 1 : 0) +
    (urlFilters.sortBy !== "relevancia" ? 1 : 0);
  const hasActiveFilters = hasAnyActiveVitrineFilter(filterState);

  const unitLabel =
    urlFilters.unit === "jardim"
      ? "Jardim - MS"
      : urlFilters.unit === "guia_lopes"
        ? "Guia Lopes"
        : "";
  const searchFallbackMessage = buildSearchFallbackWhatsAppMessage({
    search: searchInput,
    categoryLabel: getCategoryPillLabel(urlFilters.category),
    storage: urlFilters.storage,
    unitLabel,
  });
  const directUnitPhone =
    urlFilters.unit === "jardim"
      ? s.whatsappJardim || s.whatsappGll || "5567992086012"
      : urlFilters.unit === "guia_lopes"
        ? s.whatsappGll || s.whatsappJardim || "5567998206533"
        : null;

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams(new URLSearchParams(), { replace: true });
    setVisibleCount(VITRINE_BATCH_SIZE);
  };

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <SEO
        title={HOME_SEO.title}
        description={HOME_SEO.description}
        jsonLd={seoJsonLd}
      />

      {/* 1. HERO COM VÍDEO E PROVA SOCIAL */}
      <HeroBlk />

      {/* 1.1 QUEM JÁ COMPROU (some sozinha quando desligada ou sem dados) */}
      <SocialProofStrip />

      {/* 2. SEÇÃO VITRINE INTEGRADA (CLEAN / LIGHT) */}
      <section id="vitrine" className="mx-auto max-w-6xl scroll-mt-20 px-3 sm:px-4 py-5 sm:py-10">
        <div className="flex flex-col gap-2.5 sm:gap-4">
          {/* Cabeçalho da Seção */}
          <div className="flex items-baseline justify-between gap-2 sm:items-end">
            <div>
              <h2 className="font-display text-xl sm:text-3xl font-black tracking-tight text-neutral-900">
                Vitrine de Produtos
              </h2>
              <p className="hidden sm:block text-sm text-neutral-500">
                Aparelhos selecionados à pronta entrega e sob encomenda com garantia e procedência verificada.
              </p>
            </div>
            <span className="shrink-0 text-[11px] sm:text-xs text-neutral-400 font-medium">
              {catalogStatusQuery.isLoading || productsQuery.isLoading
                ? "Carregando…"
                : urlFilters.availability === "pronta_entrega"
                  ? `${filteredProducts.length} ${filteredProducts.length === 1 ? "à pronta entrega" : "à pronta entrega"}`
                  : urlFilters.availability === "sob_encomenda"
                    ? `${integratedOnDemand.length} sob encomenda`
                    : filteredProducts.length > 0 && integratedOnDemand.length > 0
                      ? `${filteredProducts.length} em estoque · ${integratedOnDemand.length} encomenda`
                      : filteredProducts.length > 0
                        ? `${filteredProducts.length} ${filteredProducts.length === 1 ? "disponível" : "disponíveis"}`
                        : integratedOnDemand.length > 0
                          ? `${integratedOnDemand.length} sob encomenda`
                          : "0 disponíveis"}
            </span>
          </div>

          {/* Linha 1: Busca + (Mobile: Filtros & Grade/Lista | Desktop: Ordenação) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Campo de Busca com botão limpar rápido */}
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3.5 sm:left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 transition-colors" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Buscar modelo, cor ou GB"
                aria-label="Buscar produtos na vitrine"
                className="w-full rounded-full border border-transparent bg-[#f5f5f7] py-2.5 sm:py-3.5 pl-9 sm:pl-11 pr-9 text-xs sm:text-sm text-[#1d1d1f] placeholder:text-neutral-400 outline-none transition-all duration-200 focus:border-[#0071e3] focus:bg-white focus:ring-4 focus:ring-[#0071e3]/15"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-200/80 text-neutral-600 transition hover:bg-neutral-300 hover:text-neutral-900 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mobile: botão compacto Filtros + alternador Grade / Lista */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                type="button"
                aria-expanded={filtersExpanded}
                onClick={() => setFiltersExpanded((prev) => !prev)}
                className={`inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${
                  filtersExpanded || mobileExtraFilterCount > 0
                    ? "border-[#0071e3] bg-[#eef5ff] text-[#0066cc]"
                    : "border-neutral-200 bg-white text-neutral-700"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filtros</span>
                {mobileExtraFilterCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0071e3] px-1 text-[10px] font-bold text-white">
                    {mobileExtraFilterCount}
                  </span>
                )}
              </button>

              <div
                role="group"
                aria-label="Modo de visualização"
                className="flex h-10 items-center rounded-full border border-neutral-200 bg-white p-0.5"
              >
                <button
                  type="button"
                  aria-label="Visualização em grade"
                  aria-pressed={mobileView === "grid"}
                  onClick={() => setMobileView("grid")}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer ${
                    mobileView === "grid"
                      ? "bg-[#1d1d1f] text-white"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Visualização em lista"
                  aria-pressed={mobileView === "list"}
                  onClick={() => setMobileView("list")}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer ${
                    mobileView === "list"
                      ? "bg-[#1d1d1f] text-white"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Desktop: Seletor de Ordenação */}
            <div className="relative hidden md:flex items-center shrink-0">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-neutral-500" />
              <select
                value={urlFilters.sortBy}
                onChange={(e) => handleSortSelect(e.target.value as SortOption)}
                aria-label="Ordenar produtos"
                className="w-auto rounded-full border border-transparent bg-[#f5f5f7] py-3.5 pl-9 pr-8 text-xs font-semibold text-neutral-800 outline-none cursor-pointer transition-all duration-200 hover:bg-neutral-200/70 focus:border-[#0071e3] focus:bg-white focus:ring-4 focus:ring-[#0071e3]/15"
              >
                <option value="relevancia">Lançamentos / Relevância</option>
                <option value="menor_preco">Menor Preço</option>
                <option value="maior_preco">Maior Preço</option>
                <option value="modelo_recente">Modelo Recente</option>
              </select>
            </div>
          </div>

          {/* Linha 2: Barra destacada de Disponibilidade (1 toque: Todos / Pronta entrega / Sob encomenda) */}
          <div
            role="group"
            aria-label="Filtrar por disponibilidade"
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {AVAILABILITY_FILTER_PILLS.map((pill) => {
              const isActive = urlFilters.availability === pill.value;
              const count =
                pill.value === "todos"
                  ? filteredProducts.length + integratedOnDemand.length
                  : pill.value === "pronta_entrega"
                    ? filteredProducts.length
                    : integratedOnDemand.length;
              const activeClass =
                pill.value === "pronta_entrega"
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : pill.value === "sob_encomenda"
                    ? "bg-amber-400 text-neutral-950 border-amber-400 shadow-xs"
                    : "bg-[#1d1d1f] text-white border-[#1d1d1f] shadow-xs";

              return (
                <button
                  key={pill.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleAvailabilitySelect(pill.value)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 sm:gap-1.5 rounded-full border px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? activeClass
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50"
                  }`}
                >
                  {pill.value === "pronta_entrega" && (
                    <span
                      className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                        isActive ? "bg-white" : "bg-emerald-500"
                      }`}
                    />
                  )}
                  {pill.value === "sob_encomenda" && (
                    <span
                      className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                        isActive ? "bg-neutral-950" : "bg-amber-400"
                      }`}
                    />
                  )}
                  <span className="sm:hidden">
                    {pill.value === "sob_encomenda" ? "Encomenda" : pill.label}
                  </span>
                  <span className="hidden sm:inline">{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      isActive
                        ? pill.value === "sob_encomenda"
                          ? "bg-black/15 text-neutral-950"
                          : "bg-white/20 text-white"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop: Pílulas de Categoria */}
          <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-1 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {visibleCategoryPills.map((pill) => {
              const isActive = urlFilters.category === pill.value;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleCategorySelect(pill.value)}
                  className={`shrink-0 cursor-pointer rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#1d1d1f] text-white shadow-sm"
                      : "bg-white border border-neutral-200/80 text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Desktop: Linha de Unidade + Botão Colapsável de Filtros (Preço e GB) */}
          <div className="hidden md:flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {UNIT_FILTER_PILLS.map((pill) => {
                const isActive = urlFilters.unit === pill.value;
                return (
                  <button
                    key={pill.value}
                    type="button"
                    onClick={() => handleUnitSelect(pill.value)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-[#0071e3] text-white shadow-xs"
                        : "bg-[#f5f5f7] text-neutral-600 hover:bg-neutral-200/70"
                    }`}
                  >
                    {pill.value !== "todas" && <MapPin className="h-3 w-3" />}
                    <span>{pill.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={filtersExpanded}
                onClick={() => setFiltersExpanded((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  filtersExpanded || secondaryFilterCount > 0
                    ? "border-[#0071e3] bg-[#eef5ff] text-[#0066cc]"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filtros</span>
                {secondaryFilterCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0071e3] px-1 text-[10px] font-bold text-white">
                    {secondaryFilterCount}
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="cursor-pointer px-2 text-xs font-semibold text-[#0066cc] underline underline-offset-4"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Gaveta colapsável de Filtros */}
          {filtersExpanded && (
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-3.5 sm:p-4 shadow-2xs space-y-3 animate-in fade-in duration-150">
              {/* Mobile only: Ordenação, Categorias e Unidade dentro da gaveta */}
              <div className="space-y-3 md:hidden">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Ordenar por
                  </p>
                  <select
                    value={urlFilters.sortBy}
                    onChange={(e) => handleSortSelect(e.target.value as SortOption)}
                    aria-label="Ordenar produtos no filtro"
                    className="w-full rounded-full border border-neutral-200 bg-[#f5f5f7] px-3.5 py-2 text-xs font-semibold text-neutral-800 outline-none"
                  >
                    <option value="relevancia">Lançamentos / Relevância</option>
                    <option value="menor_preco">Menor Preço</option>
                    <option value="maior_preco">Maior Preço</option>
                    <option value="modelo_recente">Modelo Recente</option>
                  </select>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Categoria
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {visibleCategoryPills.map((pill) => {
                      const isActive = urlFilters.category === pill.value;
                      return (
                        <button
                          key={pill.label}
                          type="button"
                          onClick={() => handleCategorySelect(pill.value)}
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            isActive
                              ? "bg-[#1d1d1f] text-white"
                              : "bg-[#f5f5f7] text-neutral-600"
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Loja
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {UNIT_FILTER_PILLS.map((pill) => {
                      const isActive = urlFilters.unit === pill.value;
                      return (
                        <button
                          key={pill.value}
                          type="button"
                          onClick={() => handleUnitSelect(pill.value)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            isActive
                              ? "bg-[#0071e3] text-white"
                              : "bg-[#f5f5f7] text-neutral-600"
                          }`}
                        >
                          {pill.value !== "todas" && <MapPin className="h-3 w-3" />}
                          <span>{pill.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Faixa de preço no Pix
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_RANGES.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => handlePriceSelect(r.key)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        urlFilters.priceKey === r.key
                          ? "bg-[#1d1d1f] text-white"
                          : "bg-[#f5f5f7] text-neutral-600 hover:bg-neutral-200/70"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {storageOptions.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Armazenamento
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {storageOptions.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStorageSelect(st)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          urlFilters.storage === st
                            ? "bg-[#0071e3] text-white"
                            : "bg-[#f5f5f7] text-neutral-600 hover:bg-neutral-200/70"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveFilters && (
                <div className="flex justify-end pt-1 md:hidden">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer text-xs font-semibold text-[#0066cc] underline underline-offset-4"
                  >
                    Limpar filtros
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Grid de Produtos, Skeleton ou Estado Vazio */}
          {catalogStatusQuery.isLoading || productsQuery.isLoading ? (
            <div
              aria-label="Carregando produtos da vitrine"
              className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
            >
              {Array.from({ length: 6 }, (_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : unifiedItems.length === 0 ? (
            isErpEnabled && catalogStatus === "offline" ? (
              <div className="mt-8 rounded-3xl border border-amber-200/80 bg-amber-50/70 p-8 text-center sm:p-12 shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <WifiOff className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-neutral-900 sm:text-xl">
                  Sincronização em atualização
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm text-neutral-600">
                  A comunicação em tempo real com nosso estoque físico está passando por manutenção preventiva.
                  Por segurança e para evitar informações desatualizadas, consulte nossos atendentes diretamente no WhatsApp.
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <a
                    href={waLink(
                      whatsapp,
                      "Olá! Gostaria de consultar a lista de iPhones e celulares disponíveis na Lojinha do Celular hoje.",
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#20ba59] shadow-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Consultar estoque no WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : isErpEnabled && catalogStatus === "config_error" ? (
              <div className="mt-8 rounded-3xl border border-blue-200/80 bg-blue-50/70 p-8 text-center sm:p-12 shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-neutral-900 sm:text-xl">
                  Configuração do ERP pendente
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm text-neutral-600">
                  O catálogo está configurado para ler dados do ERP Gestão Celular, mas o identificador da loja (ERP_STORE_SLUG) ainda não foi preenchido no servidor.
                </p>
              </div>
            ) : isErpEnabled && (catalogStatus === "empty" || (allProducts.length === 0 && !hasActiveFilters)) ? (
              <div className="mt-8 rounded-3xl border border-neutral-200/80 bg-white p-8 text-center sm:p-12 shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600">
                  <PackageOpen className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-neutral-900 sm:text-xl">
                  Estoque em renovação
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm text-neutral-500">
                  Todos os aparelhos deste lote já foram vendidos ou reservados. Novos modelos chegam semanalmente em nossas lojas de Jardim e Guia Lopes!
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <a
                    href={waLink(
                      whatsapp,
                      "Olá! Gostaria de consultar os próximos iPhones que vão chegar na Lojinha do Celular.",
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#20ba59] shadow-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Encomendar no WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-8 rounded-3xl border border-neutral-200/80 bg-white p-8 text-center sm:p-12 shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-neutral-900 sm:text-xl">
                  Não achou? A gente consegue pra você
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-neutral-500">
                  Nem todo modelo aparece à pronta entrega no site. Chama no WhatsApp que verificamos na hora ou fazemos sob encomenda!
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        clearFilters();
                      }}
                      className="cursor-pointer rounded-full border border-neutral-200 bg-neutral-100 px-5 py-2.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-200"
                    >
                      Limpar filtros
                    </button>
                  )}
                  {urlFilters.availability === "pronta_entrega" &&
                    onDemandProducts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleAvailabilitySelect("sob_encomenda")}
                        className="cursor-pointer rounded-full border border-amber-300 bg-amber-100 px-5 py-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-200"
                      >
                        Ver modelos sob encomenda
                      </button>
                    )}
                  {directUnitPhone ? (
                    <a
                      href={waLink(directUnitPhone, searchFallbackMessage)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#20ba59] shadow-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Pedir no WhatsApp</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openWhatsAppModal(searchFallbackMessage)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#20ba59] shadow-sm cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Pedir no WhatsApp</span>
                    </button>
                  )}
                </div>
              </div>
            )
          ) : (
            <>
              <div
                className={
                  isMobileList
                    ? "mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3 lg:grid-cols-4 md:gap-5"
                    : "mt-3 sm:mt-4 grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
                }
              >
                {visibleItems.map((item, i) =>
                  item.kind === "stock" ? (
                    <ProductCard
                      key={`stock-${item.product.id}`}
                      product={item.product}
                      installmentsMax={s.installmentsMax}
                      fees={s.fees}
                      priority={i < 4}
                      layout={isMobileList ? "list" : "grid"}
                    />
                  ) : (
                    <OnDemandCard
                      key={item.product.id}
                      product={item.product}
                      selectedUnit={urlFilters.unit}
                      defaultCondition={
                        urlFilters.category === "iphone_seminovo"
                          ? "Seminovo"
                          : "Lacrado"
                      }
                      priority={i < 4}
                      layout={isMobileList ? "list" : "grid"}
                    />
                  ),
                )}
              </div>
              {remainingCount > 0 && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + VITRINE_BATCH_SIZE)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-xs sm:text-sm font-semibold text-neutral-900 shadow-xs transition hover:bg-neutral-50 active:scale-[0.98]"
                  >
                    <span>Ver mais produtos</span>
                    <span className="rounded-full bg-[#f5f5f7] px-2 py-0.5 text-[11px] font-bold text-neutral-600">
                      +{Math.min(remainingCount, VITRINE_BATCH_SIZE)} ({remainingCount} restantes)
                    </span>
                  </button>
                </div>
              )}
            </>
          )}

          {!(isErpEnabled && catalogStatus === "config_error") && (
            <div className="mt-8">
              <OrderRequestBanner
                initialQuery={searchInput}
                selectedUnit={urlFilters.unit}
                categoryLabel={getCategoryPillLabel(urlFilters.category)}
              />
            </div>
          )}
        </div>
      </section>

      {/* 3. BANNER DE TROCA / TRADE-IN (CLEAN) */}
      <section className="border-t border-neutral-100 bg-[#f5f5f7]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-neutral-900 shadow-sm border border-neutral-200/60">
              <Smartphone className="h-6 w-6 text-neutral-800" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold text-neutral-900 sm:text-xl">
                Seu aparelho usado vale desconto no novo.
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                Faça uma pré-avaliação online em poucos minutos e use o valor na troca por outro celular com garantia.
              </p>
            </div>
          </div>
          {isTrocaFacilDomain ? (
            <a
              href="https://trocafacil.lojinhadocelular.com"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1d1d1f] px-6 py-3 font-display text-sm font-semibold text-white transition hover:bg-neutral-800 shadow-sm"
            >
              Avaliar meu aparelho <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <Link
              to="/avaliacao"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1d1d1f] px-6 py-3 font-display text-sm font-semibold text-white transition hover:bg-neutral-800 shadow-sm"
            >
              Avaliar meu aparelho <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* 4. SERVIÇOS DE ASSISTÊNCIA TÉCNICA (CLEAN) */}
      <section id="servicos" className="border-t border-neutral-100 bg-white">
        <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
                Assistência Especializada
              </span>
              <h2 className="mt-1 font-display text-2xl font-black text-neutral-900 md:text-3xl">
                Serviços de Manutenção
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Reparos em iPhone, Xiaomi, Realme, Tecno e outras marcas com peças de qualidade e agilidade.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
              <Link
                to="/assistencia-tecnica"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0066cc]/25 bg-[#eef5ff] px-5 py-2.5 text-xs font-semibold text-[#0066cc] transition hover:bg-[#e0eeff]"
              >
                <span>Ver assistência técnica</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={waLink(
                  whatsapp,
                  "Olá! Gostaria de fazer um orçamento de assistência técnica na Lojinha do Celular.",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-5 py-2.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100"
              >
                <Wrench className="h-4 w-4 text-neutral-600" />
                <span>Pedir orçamento</span>
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              "Troca de tela",
              "Troca de bateria",
              "Conector de carga",
              "Vidro traseiro",
              "Câmeras e lentes",
              "Placa e reparo avançado",
              "Películas e capinhas",
              "Diagnóstico gratuito",
            ].map((service) => (
              <div
                key={service}
                className="rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4 text-center text-xs sm:text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
              >
                {service}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. NOSSAS UNIDADES (CLEAN) */}
      <section id="unidades" className="border-t border-neutral-100 bg-[#fbfbfd]">
        <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <div className="text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0066cc]">
              Lojas Físicas
            </span>
            <h2 className="mt-1 font-display text-2xl font-black text-neutral-900 md:text-3xl">
              Nossas Unidades
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Visite nossas lojas em Jardim e Guia Lopes da Laguna para testar os aparelhos em mãos.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              {
                city: "Jardim - MS",
                address: s.addressJardim || "Av. Duque de Caxias, 486 - Jardim/MS",
                maps:
                  s.mapsJardim ||
                  "https://www.google.com/maps/search/?api=1&query=Av.+Duque+de+Caxias+486+Jardim+MS",
                waLink: waLink(
                  s.whatsappJardim || "5567992086012",
                  "Olá! Gostaria de falar com a Unidade Jardim.",
                ),
                hours: "Segunda a Sexta: 07h00 às 18h30 • Sábado: 07h00 às 13h",
              },
              {
                city: "Guia Lopes da Laguna - MS",
                address: s.addressGll || "Rua Macias Barbosa, 2185 - Guia Lopes da Laguna/MS",
                maps:
                  s.mapsGll ||
                  "https://www.google.com/maps/search/?api=1&query=Rua+Macias+Barbosa+2185+Guia+Lopes+da+Laguna+MS",
                waLink: waLink(
                  s.whatsappGll || "5567998206533",
                  "Olá! Gostaria de falar com a Unidade Guia Lopes.",
                ),
                hours: "Segunda a Sexta: 07h30 às 18h • Sábado: 07h30 às 12h",
              },
            ].map((u) => (
              <div
                key={u.city}
                className="flex flex-col justify-between rounded-3xl border border-neutral-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-neutral-900">
                    {u.city}
                  </h3>
                  <p className="mt-2 flex items-start gap-2 text-sm text-neutral-500">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                    <span>{u.address}</span>
                  </p>
                  <p className="mt-1.5 flex items-center gap-2 text-xs text-neutral-500">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    <span>{u.hours}</span>
                  </p>
                </div>

                <div className="mt-6 flex gap-3">
                  {u.maps ? (
                    <a
                      href={u.maps}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-center text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100"
                    >
                      Como chegar (Google Maps) →
                    </a>
                  ) : null}
                  <a
                    href={u.waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-full bg-[#25D366] px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#20ba59] shadow-sm"
                  >
                    Falar com a loja
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GUIA LOCAL DE AUTORIDADE & SEO (GOOGLE #1) */}
      <section className="border-t border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="text-center md:text-left max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-[#0066cc]">
              <Award className="h-3.5 w-3.5" /> Referência Regional no Mato Grosso do Sul
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black text-neutral-900 sm:text-3xl tracking-tight">
              Sua Loja de Celular, Conserto &amp; Assistência Técnica de Confiança
            </h2>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Atendimento presencial em <b>Jardim-MS</b> e <b>Guia Lopes da Laguna-MS</b>, atendendo também clientes de Bonito, Nioaque, Porto Murtinho e toda a região sudoeste do estado.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Loja de iPhone */}
            <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/50 p-6 flex flex-col justify-between hover:border-neutral-300 transition shadow-sm">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-white mb-4">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  Loja de iPhone (Novos &amp; Seminovos)
                </h3>
                <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                  iPhones lacrados na caixa e seminovos premium dos EUA com até <b>1 ano de garantia</b>, procedência e bateria verificada. Linha completa do iPhone 11 aos lançamentos atuais com pronta entrega.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200/60 text-[11px] font-semibold text-neutral-500">
                Garantia • Procedência • Troca Fácil
              </div>
            </div>

            {/* Card 2: Celulares Android */}
            <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/50 p-6 flex flex-col justify-between hover:border-neutral-300 transition shadow-sm">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-white mb-4">
                  <Zap className="h-5 w-5 text-amber-400" />
                </div>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  Android, Xiaomi, Samsung &amp; Realme
                </h3>
                <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                  Aparelhos novos com o melhor custo-benefício do mercado: <b>Xiaomi</b>, <b>Redmi Note</b>, linha gamer <b>POCO</b>, <b>Samsung Galaxy</b>, <b>Realme</b> e tablets <b>iPad</b> para trabalho e estudo.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200/60 text-[11px] font-semibold text-neutral-500">
                Xiaomi • Samsung • Realme • iPad
              </div>
            </div>

            {/* Card 3: Assistência Técnica & Conserto */}
            <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/50 p-6 flex flex-col justify-between hover:border-neutral-300 transition shadow-sm">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0066cc] text-white mb-4">
                  <Wrench className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  Loja de Conserto &amp; Assistência Técnica
                </h3>
                <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                  Bancada técnica completa com peças de primeira linha: <b>troca de tela na hora</b>, <b>troca de bateria</b> com selo de saúde, reparo em placa-mãe, conector de carga e restauração de Face ID.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200/60 text-[11px] font-semibold text-neutral-500">
                Reparo na Hora • Peças com Garantia
              </div>
            </div>

            {/* Card 4: Acessórios Originais & CNPJ */}
            <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/50 p-6 flex flex-col justify-between hover:border-neutral-300 transition shadow-sm">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  Acessórios de Celular &amp; Segurança
                </h3>
                <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                  Carregadores originais homologados Anatel, cabos USB-C e Lightning reforçados, películas 3D, capinhas anti-impacto e caixas JBL. Empresa formalizada: <b>CNPJ: 61.874.839/0001-43</b>.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200/60 text-[11px] font-semibold text-neutral-500">
                WhatsApp: (67) 99208-6012
              </div>
            </div>
          </div>

          {/* Links diretos para páginas de categoria e envio nacional */}
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-6">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-neutral-400">
              Explorar categorias:
            </span>
            {CATEGORY_PAGES.map((cat) => (
              <Link
                key={cat.path}
                to={cat.path}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-[#fbfbfd] px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] transition hover:border-[#0066cc] hover:text-[#0066cc]"
              >
                <span>{cat.label}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            ))}
            <Link
              to="/envio-para-todo-brasil"
              className="inline-flex items-center gap-1 rounded-full border border-[#0066cc]/25 bg-[#eef5ff] px-3.5 py-1.5 text-xs font-semibold text-[#0066cc] transition hover:bg-[#e0eeff]"
            >
              <span>Envio para todo o Brasil</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <RegionalLinksSection />

      {/* 7. PERGUNTAS FREQUENTES (FAQ) & RICH SNIPPETS GOOGLE */}
      <section className="border-t border-neutral-200/80 bg-[#fbfbfd]">
        <div className="mx-auto max-w-4xl px-4 py-16">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-200/60 px-3.5 py-1 text-xs font-bold text-neutral-700">
              <HelpCircle className="h-3.5 w-3.5 text-neutral-600" /> Tira-Dúvidas
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-black text-neutral-900 sm:text-3xl tracking-tight">
              Perguntas Frequentes
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Tudo o que você precisa saber sobre compra, garantia, conserto e troca na Lojinha do Celular.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {HOME_FAQS.map((item) => (
              <details
                key={item.question}
                className="group overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs transition-all duration-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-left transition hover:bg-neutral-50/60 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-sm sm:text-base font-bold text-neutral-900 pr-4">
                    {item.question}
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-200 group-open:rotate-180 group-open:text-neutral-900" />
                </summary>
                <div className="border-t border-neutral-100 px-5 pb-5 pt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-neutral-500">
              Ainda tem alguma dúvida? Fale direto com a nossa equipe no WhatsApp:{" "}
              <a
                href={waLink(whatsapp, "Olá! Tenho uma dúvida sobre os aparelhos e serviços da Lojinha do Celular.")}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#0066cc] hover:underline inline-flex items-center gap-1"
              >
                (67) 99208-6012
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
