import type { CategoryValue } from "./types";

export const SITE_URL = "https://lojinhadocelular.com";
export const SITE_NAME = "Lojinha do Celular";
export const SITE_CNPJ = "61.874.839/0001-43";
export const DEFAULT_OG_IMAGE = "/images/og-preview.jpg?v=3";
export const SITE_INSTAGRAM_URL = "https://www.instagram.com/_lojinhadocelular";
export const SITE_LOGO_PATH = "/images/favicon.png";
export const SITE_BANNER_PATH = "/images/og-banner.png";

export type SeoFaqItem = {
  readonly question: string;
  readonly answer: string;
};

export type OpeningHoursSpec = {
  readonly dayOfWeek: readonly string[] | string;
  readonly opens: string;
  readonly closes: string;
};

export type StoreLocation = {
  readonly key: "jardim" | "guia_lopes";
  readonly "@id": string;
  readonly name: string;
  readonly shortName: string;
  readonly role: "Matriz" | "Filial";
  readonly streetAddress: string;
  readonly addressLocality: string;
  readonly addressRegion: "MS";
  readonly postalCode: string;
  readonly addressCountry: "BR";
  readonly latitude: number;
  readonly longitude: number;
  readonly telephone: string;
  readonly whatsapp: string;
  readonly hoursSummary: string;
  readonly openingHoursSpecification: readonly OpeningHoursSpec[];
  readonly mapsUrl: string;
};

export type RegionalCitySlug =
  | "jardim-ms"
  | "guia-lopes-da-laguna-ms"
  | "bonito-ms"
  | "nioaque-ms"
  | "bela-vista-ms"
  | "porto-murtinho-ms";

export type RegionalCitySeo = {
  readonly slug: RegionalCitySlug;
  readonly path: `/loja/${RegionalCitySlug}`;
  readonly cityName: string;
  readonly state: "MS";
  readonly isPhysicalStore: boolean;
  readonly distanceFromJardim: string;
  readonly highwayRoute: string;
  readonly deliveryMode: string;
  readonly deliveryEta: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly h1: string;
  readonly heroSubtitle: string;
  readonly localHighlights: readonly string[];
  readonly servicesSummary: string;
  readonly faqs: readonly SeoFaqItem[];
  readonly whatsappNumber: string;
  readonly whatsappPrefill: string;
  readonly nearbySlugs: readonly RegionalCitySlug[];
  readonly geo: {
    readonly latitude: number;
    readonly longitude: number;
  };
};

export type CategoryPageSeo = {
  readonly slug: string;
  readonly path: string;
  readonly categoryFilter: CategoryValue;
  readonly label: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly h1: string;
  readonly heroSubtitle: string;
  readonly highlights: readonly string[];
  readonly faqs: readonly SeoFaqItem[];
};

export type AssistenciaServiceItem = {
  readonly title: string;
  readonly estimatedTime: string;
  readonly warranty: string;
  readonly description: string;
};

export type TrustPillarItem = {
  readonly title: string;
  readonly description: string;
};

export type ShippingStepItem = {
  readonly step: number;
  readonly title: string;
  readonly description: string;
};

export type StaticIndexableRoute = {
  readonly path: string;
  readonly priority: string;
  readonly changefreq: "daily" | "weekly" | "monthly";
};

export type SeoProductSample = {
  readonly id: string | number;
  readonly name: string;
  readonly brand?: string | null;
  readonly category?: string | null;
  readonly imageUrl?: string | null;
  readonly priceCash?: number | null;
  readonly url?: string | null;
};

export const HOME_SEO = {
  title: "Lojinha do Celular — iPhones, Celulares & Assistência em MS",
  description:
    "Loja de celular, iPhones lacrados e seminovos com até 1 ano de garantia, Xiaomi, Samsung, Realme e conserto na hora. Lojas em Jardim e Guia Lopes da Laguna - MS, atendimento em Bonito, Nioaque, Bela Vista, Porto Murtinho e envio segurado para todo o Brasil. CNPJ 61.874.839/0001-43.",
} as const;

export const STORE_LOCATIONS: readonly [StoreLocation, StoreLocation] = [
  {
    key: "jardim",
    "@id": "https://lojinhadocelular.com/#store-jardim",
    name: "Lojinha do Celular — Unidade Jardim (Matriz)",
    shortName: "Jardim (Matriz)",
    role: "Matriz",
    streetAddress: "Av. Duque de Caxias, 486",
    addressLocality: "Jardim",
    addressRegion: "MS",
    postalCode: "79240-000",
    addressCountry: "BR",
    latitude: -21.4808,
    longitude: -56.1381,
    telephone: "+55-67-99208-6012",
    whatsapp: "5567992086012",
    hoursSummary: "Seg-Sex 07:00-18:30 | Sáb 07:00-13:00",
    openingHoursSpecification: [
      {
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:00",
        closes: "18:30",
      },
      {
        dayOfWeek: "Saturday",
        opens: "07:00",
        closes: "13:00",
      },
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Av.+Duque+de+Caxias+486+Jardim+MS",
  },
  {
    key: "guia_lopes",
    "@id": "https://lojinhadocelular.com/#store-guia-lopes",
    name: "Lojinha do Celular — Unidade Guia Lopes da Laguna (Filial)",
    shortName: "Guia Lopes (Filial)",
    role: "Filial",
    streetAddress: "Rua Macias Barbosa, 2185",
    addressLocality: "Guia Lopes da Laguna",
    addressRegion: "MS",
    postalCode: "79230-000",
    addressCountry: "BR",
    latitude: -21.4589,
    longitude: -56.1158,
    telephone: "+55-67-99820-6533",
    whatsapp: "5567998206533",
    hoursSummary: "Seg-Sex 07:30-18:00 | Sáb 07:30-12:00",
    openingHoursSpecification: [
      {
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:30",
        closes: "18:00",
      },
      {
        dayOfWeek: "Saturday",
        opens: "07:30",
        closes: "12:00",
      },
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Rua+Macias+Barbosa+2185+Guia+Lopes+da+Laguna+MS",
  },
] as const;

export const REGIONAL_CITIES: readonly RegionalCitySeo[] = [
  {
    slug: "jardim-ms",
    path: "/loja/jardim-ms",
    cityName: "Jardim",
    state: "MS",
    isPhysicalStore: true,
    distanceFromJardim: "0 km (Loja Matriz)",
    highwayRoute: "Av. Duque de Caxias, 486 — Centro",
    deliveryMode: "Retirada imediata no balcão ou motoboy local",
    deliveryEta: "Na hora em Jardim",
    seoTitle: "Loja de Celular e iPhone em Jardim - MS | Lojinha do Celular",
    seoDescription:
      "Matriz em Jardim - MS na Av. Duque de Caxias, 486. iPhones lacrados e seminovos, Xiaomi, Samsung e troca de tela na hora com garantia real.",
    h1: "Loja de iPhones, Celulares e Assistência em Jardim - MS",
    heroSubtitle:
      "Nossa matriz no centro de Jardim - MS reúne estoque completo de iPhones lacrados e seminovos, smartphones Android e bancada técnica com reparo na hora.",
    localHighlights: [
      "Retirada imediata na matriz da Av. Duque de Caxias, 486 com teste presencial completo.",
      "Entrega por motoboy no perímetro urbano de Jardim no mesmo dia.",
      "Laboratório próprio para troca de tela, bateria, conector e reparo em placa-mãe.",
      "Avaliação presencial do seu iPhone usado na hora pelo programa Troca Fácil.",
    ],
    servicesSummary:
      "Atendimento completo de vendas e assistência técnica especializada em Jardim, com horário estendido de segunda a sexta (07h às 18h30) e sábados até 13h.",
    faqs: [
      {
        question: "Onde fica a Lojinha do Celular em Jardim - MS?",
        answer:
          "Nossa matriz fica na Av. Duque de Caxias, 486, no centro de Jardim - MS (CEP 79240-000), aberta de segunda a sexta das 07h às 18h30 e aos sábados das 07h às 13h.",
      },
      {
        question: "Posso retirar o iPhone ou Android no mesmo dia em Jardim?",
        answer:
          "Sim. Todos os aparelhos disponíveis para a unidade Jardim ficam prontos para retirada imediata no balcão ou envio por motoboy na cidade.",
      },
      {
        question: "Vocês trocam tela e bateria de iPhone na hora em Jardim?",
        answer:
          "Sim. Trocas de tela, bateria, conector de carga e película 3D são realizadas no mesmo dia na bancada técnica da matriz, com garantia no serviço.",
      },
      {
        question: "Como funciona a troca do meu iPhone usado na loja de Jardim?",
        answer:
          "Você pode simular o valor pelo site em /avaliacao e concluir a conferência presencial em Jardim para abater o valor direto na compra de um novo aparelho.",
      },
    ],
    whatsappNumber: "5567992086012",
    whatsappPrefill:
      "Olá! Estou em Jardim - MS e gostaria de saber sobre aparelhos e disponibilidade na loja matriz.",
    nearbySlugs: ["guia-lopes-da-laguna-ms", "bonito-ms", "nioaque-ms"],
    geo: {
      latitude: -21.4808,
      longitude: -56.1381,
    },
  },
  {
    slug: "guia-lopes-da-laguna-ms",
    path: "/loja/guia-lopes-da-laguna-ms",
    cityName: "Guia Lopes da Laguna",
    state: "MS",
    isPhysicalStore: true,
    distanceFromJardim: "~6 km (Loja Filial)",
    highwayRoute: "Rua Macias Barbosa, 2185 — Centro",
    deliveryMode: "Retirada imediata na filial ou entrega local",
    deliveryEta: "Na hora em Guia Lopes",
    seoTitle: "Celular, iPhone e Conserto em Guia Lopes | Lojinha do Celular",
    seoDescription:
      "Filial em Guia Lopes da Laguna na Rua Macias Barbosa, 2185. iPhones, Xiaomi, acessórios originais e assistência técnica com garantia real.",
    h1: "Loja de Celular e Assistência em Guia Lopes da Laguna - MS",
    heroSubtitle:
      "Nossa filial na Rua Macias Barbosa, 2185 atende Guia Lopes da Laguna com iPhones novos e seminovos, celulares Android, acessórios originais e conserto rápido.",
    localHighlights: [
      "Loja física na Rua Macias Barbosa, 2185 — atendimento direto sem precisar sair da cidade.",
      "Integração diária de estoque com a matriz de Jardim caso queira reservar alguma cor ou capacidade.",
      "Conserto de celular, troca de tela, bateria, conector e aplicação de películas na hora.",
      "Parcelamento em até 21x no cartão, desconto no Pix e entrada com iPhone usado.",
    ],
    servicesSummary:
      "Filial completa em Guia Lopes da Laguna aberta de segunda a sexta (07h30 às 18h) e aos sábados (07h30 às 12h), com suporte técnico e venda de aparelhos com garantia.",
    faqs: [
      {
        question: "Qual é o endereço da loja em Guia Lopes da Laguna?",
        answer:
          "Estamos na Rua Macias Barbosa, 2185, Guia Lopes da Laguna - MS (CEP 79230-000). Atendemos de segunda a sexta das 07h30 às 18h e sábados das 07h30 às 12h.",
      },
      {
        question: "Se o aparelho estiver na matriz em Jardim, consigo retirar em Guia Lopes?",
        answer:
          "Sim! Transferimos o aparelho entre Jardim e Guia Lopes rapidamente mediante reserva pelo WhatsApp (67) 99820-6533 para você retirar na filial.",
      },
      {
        question: "A filial de Guia Lopes faz assistência técnica e troca de bateria?",
        answer:
          "Sim, recebemos aparelhos para diagnóstico gratuito, troca de tela, bateria, conector e reparos avançados integrados ao nosso laboratório.",
      },
    ],
    whatsappNumber: "5567998206533",
    whatsappPrefill:
      "Olá! Sou de Guia Lopes da Laguna - MS e quero atendimento na filial da Rua Macias Barbosa.",
    nearbySlugs: ["jardim-ms", "nioaque-ms", "bonito-ms"],
    geo: {
      latitude: -21.4589,
      longitude: -56.1158,
    },
  },
  {
    slug: "bonito-ms",
    path: "/loja/bonito-ms",
    cityName: "Bonito",
    state: "MS",
    isPhysicalStore: false,
    distanceFromJardim: "~69 km",
    highwayRoute: "BR-267 e MS-382",
    deliveryMode: "Entrega regional expressa, envio segurado ou retirada em Jardim",
    deliveryEta: "Mesmo dia ou até 1 dia útil",
    seoTitle: "iPhone e Celular para Bonito - MS | Lojinha do Celular",
    seoDescription:
      "Compre iPhone lacrado ou seminovo em Bonito - MS com entrega rápida pela BR-267/MS-382. Garantia de até 1 ano, Pix, 21x e suporte técnico.",
    h1: "iPhones, Celulares e Assistência para Bonito - MS",
    heroSubtitle:
      "A apenas ~69 km pela BR-267/MS-382, atendemos moradores, guias e visitantes de Bonito com entrega ágil, envio segurado e garantia de até 1 ano.",
    localHighlights: [
      "Logística rápida entre Jardim e Bonito via BR-267 / MS-382 com entrega no mesmo dia ou próximo dia útil.",
      "Ideal para quem busca iPhone com câmera Pro para turismo e trabalho em Bonito com nota e procedência.",
      "Envio de vídeo real do aparelho, número de série e saúde de bateria antes do despacho.",
      "Opção de reserva pelo WhatsApp para retirada expressa na matriz em Jardim.",
    ],
    servicesSummary:
      "Atendemos Bonito - MS tanto na compra de iPhones lacrados, seminovos e Androids quanto em reparos urgentes de tela, bateria e aparelho molhado.",
    faqs: [
      {
        question: "Como funciona a entrega de celulares para Bonito - MS?",
        answer:
          "Como estamos a cerca de 69 km via BR-267 e MS-382, enviamos por transporte regional no mesmo dia ou dia útil seguinte, ou por Sedex segurado, conforme sua urgência.",
      },
      {
        question: "Estou visitando Bonito e quebrei a tela ou molhei o celular. Vocês atendem?",
        answer:
          "Sim! Recebemos diversos clientes e turistas de Bonito na nossa bancada de Jardim para desoxidação, troca de tela e bateria na hora mediante agendamento pelo WhatsApp.",
      },
      {
        question: "Posso ver fotos e vídeo do aparelho antes de enviar para Bonito?",
        answer:
          "Com certeza. Nossa equipe grava vídeo mostrando o aparelho ligado, IMEI, estética e bateria antes de fechar o pedido e despachar.",
      },
      {
        question: "Qual a garantia para compras entregues em Bonito?",
        answer:
          "iPhones lacrados têm 1 ano de garantia Apple, e nossos seminovos revisados contam com até 1 ano de garantia da Lojinha do Celular (CNPJ 61.874.839/0001-43).",
      },
    ],
    whatsappNumber: "5567992086012",
    whatsappPrefill:
      "Olá! Sou de Bonito - MS e gostaria de consultar modelos disponíveis e entrega para minha cidade.",
    nearbySlugs: ["jardim-ms", "guia-lopes-da-laguna-ms", "bela-vista-ms"],
    geo: {
      latitude: -21.1261,
      longitude: -56.4836,
    },
  },
  {
    slug: "nioaque-ms",
    path: "/loja/nioaque-ms",
    cityName: "Nioaque",
    state: "MS",
    isPhysicalStore: false,
    distanceFromJardim: "~54 km",
    highwayRoute: "BR-060",
    deliveryMode: "Envio regional via BR-060 ou retirada rápida em Guia Lopes/Jardim",
    deliveryEta: "Mesmo dia ou até 1 dia útil",
    seoTitle: "iPhone e Celular para Nioaque - MS | Lojinha do Celular",
    seoDescription:
      "Atendimento rápido para Nioaque - MS via BR-060: iPhones novos e seminovos, Xiaomi, Samsung e conserto especializado em Jardim e Guia Lopes.",
    h1: "iPhones, Xiaomi e Assistência para Nioaque - MS",
    heroSubtitle:
      "Vizinha pela BR-060 a ~54 km, Nioaque conta com envio regional ágil, atendimento próximo pela filial de Guia Lopes e suporte completo em smartphones.",
    localHighlights: [
      "Proximidade de ~54 km pela BR-060 — rota direta ligando Nioaque às nossas unidades de Guia Lopes e Jardim.",
      "Envio combinado no mesmo dia ou Sedex com seguro e rastreamento completo.",
      "Linha completa Xiaomi, Redmi, POCO, Samsung, Realme e iPhones lacrados ou seminovos revisados.",
      "Avaliação prévia do seu usado pelo WhatsApp ou em /avaliacao antes de vir até a loja.",
    ],
    servicesSummary:
      "Atendimento direto para clientes de Nioaque - MS com entrega ágil pela BR-060, parcelamento em até 21x e assistência técnica especializada a menos de 45 minutos.",
    faqs: [
      {
        question: "Quanto tempo leva a entrega para Nioaque - MS?",
        answer:
          "Pela proximidade na BR-060 (cerca de 54 km de Jardim e menos de 50 km de Guia Lopes), conseguimos despachar no mesmo dia via transporte regional ou em até 1-2 dias úteis pelos Correios.",
      },
      {
        question: "Qual unidade fica mais perto de Nioaque para retirada ou conserto?",
        answer:
          "Nossa filial em Guia Lopes da Laguna (Rua Macias Barbosa, 2185) fica logo na entrada da região pela BR-060, e a matriz em Jardim está a apenas 6 km adiante.",
      },
      {
        question: "Posso parcelar no cartão ou pagar no Pix morando em Nioaque?",
        answer:
          "Sim! Você pode pagar no Pix com valor à vista ou parcelar em até 21x no cartão de crédito com simulação transparente antes da compra.",
      },
    ],
    whatsappNumber: "5567998206533",
    whatsappPrefill:
      "Olá! Sou de Nioaque - MS e quero saber sobre entrega e modelos disponíveis.",
    nearbySlugs: ["guia-lopes-da-laguna-ms", "jardim-ms", "bonito-ms"],
    geo: {
      latitude: -21.1353,
      longitude: -55.8306,
    },
  },
  {
    slug: "bela-vista-ms",
    path: "/loja/bela-vista-ms",
    cityName: "Bela Vista",
    state: "MS",
    isPhysicalStore: false,
    distanceFromJardim: "~102 km",
    highwayRoute: "BR-060",
    deliveryMode: "Envio segurado pela BR-060 ou retirada agendada em Jardim",
    deliveryEta: "1 a 2 dias úteis",
    seoTitle: "iPhone e Celular para Bela Vista - MS | Lojinha do Celular",
    seoDescription:
      "iPhones lacrados, seminovos e Android para Bela Vista - MS com envio rápido pela BR-060. Até 1 ano de garantia, Troca Fácil e até 21x no cartão.",
    h1: "Loja de iPhone e Celulares para Bela Vista - MS",
    heroSubtitle:
      "Atendemos Bela Vista - MS pela rota direta da BR-060 (~102 km) com aparelhos originais lacrados e seminovos revisados, garantia real e envio com seguro.",
    localHighlights: [
      "Ligação direta pela BR-060 entre Jardim e Bela Vista, facilitando envio rápido e retirada agendada.",
      "Procedência garantida com CNPJ 61.874.839/0001-43, conferência de IMEI e lacre original.",
      "Seminovos testados em mais de 20 pontos técnicos com até 1 ano de garantia.",
      "Envio com seguro integral e embalagem reforçada para acessórios, iPhones e Androids.",
    ],
    servicesSummary:
      "Vendas com entrega segura para Bela Vista - MS, atendimento consultivo pelo WhatsApp para escolher armazenamento e modelo, além de suporte técnico especializado.",
    faqs: [
      {
        question: "Vocês entregam celulares em Bela Vista - MS?",
        answer:
          "Sim. Enviamos regularmente para Bela Vista pela rota da BR-060 via transporte regional ou Correios com seguro total e código de rastreio.",
      },
      {
        question: "Como funciona a garantia para quem compra de Bela Vista?",
        answer:
          "Todos os aparelhos saem com garantia registrada no CNPJ 61.874.839/0001-43: 1 ano Apple para lacrados e até 1 ano da loja para seminovos revisados.",
      },
      {
        question: "Consigo dar meu iPhone usado na troca morando em Bela Vista?",
        answer:
          "Sim! Faça a pré-avaliação em /avaliacao e combine pelo WhatsApp a conferência presencial em Jardim ou o envio combinado pela BR-060.",
      },
    ],
    whatsappNumber: "5567992086012",
    whatsappPrefill:
      "Olá! Sou de Bela Vista - MS e gostaria de consultar celulares disponíveis e envio.",
    nearbySlugs: ["jardim-ms", "bonito-ms", "porto-murtinho-ms"],
    geo: {
      latitude: -22.1089,
      longitude: -56.5211,
    },
  },
  {
    slug: "porto-murtinho-ms",
    path: "/loja/porto-murtinho-ms",
    cityName: "Porto Murtinho",
    state: "MS",
    isPhysicalStore: false,
    distanceFromJardim: "~215 km",
    highwayRoute: "BR-267",
    deliveryMode: "Envio segurado pela BR-267 / Correios com vídeo do IMEI",
    deliveryEta: "1 a 3 dias úteis",
    seoTitle: "iPhone e Celular em Porto Murtinho - MS | Lojinha do Celular",
    seoDescription:
      "Envio segurado para Porto Murtinho - MS pela BR-267: iPhones, Xiaomi, Realme e acessórios com vídeo conferência, Pix e até 1 ano de garantia.",
    h1: "iPhones e Celulares com Envio Seguro para Porto Murtinho - MS",
    heroSubtitle:
      "Conectados a Porto Murtinho pela BR-267 (~215 km), despachamos aparelhos revisados e lacrados com seguro total, vídeo do IMEI antes do envio e nota de garantia.",
    localHighlights: [
      "Atendimento dedicado ao corredor da BR-267 até Porto Murtinho com envio segurado e rastreável.",
      "Conferência por vídeo em alta definição mostrando o aparelho, caixa, série e saúde de bateria.",
      "Embalagem lacrada antifraude, proteção contra impacto e prazo de 7 dias conforme o CDC.",
      "Parcelamento em até 21x no cartão e desconto à vista no Pix para todo o estoque.",
    ],
    servicesSummary:
      "Compra remota segura para Porto Murtinho - MS com transparência total antes da postagem, suporte pós-venda ativo e envio de acessórios originais no mesmo frete.",
    faqs: [
      {
        question: "O envio para Porto Murtinho - MS tem seguro?",
        answer:
          "Sim. Todo smartphone enviado pela BR-267 ou pelos Correios para Porto Murtinho segue com seguro integral de carga e rastreamento passo a passo.",
      },
      {
        question: "Em quantos dias o aparelho chega em Porto Murtinho?",
        answer:
          "O prazo médio varia de 1 a 3 dias úteis após a confirmação do pedido e gravação do vídeo de conferência do aparelho.",
      },
      {
        question: "Posso incluir capinha, película 3D e carregador no mesmo envio?",
        answer:
          "Sim! Nossa equipe já envia o aparelho protegido com película aplicada (quando solicitado) e os acessórios originais no mesmo pacote segurado.",
      },
      {
        question: "Qual a segurança de comprar à distância de Porto Murtinho?",
        answer:
          "Somos empresa ativa em Jardim e Guia Lopes - MS (CNPJ 61.874.839/0001-43), gravamos vídeo do seu aparelho com IMEI antes de postar e garantimos 7 dias pelo CDC.",
      },
    ],
    whatsappNumber: "5567992086012",
    whatsappPrefill:
      "Olá! Sou de Porto Murtinho - MS e gostaria de saber prazos e valores de envio segurado.",
    nearbySlugs: ["jardim-ms", "bonito-ms", "bela-vista-ms"],
    geo: {
      latitude: -21.6989,
      longitude: -57.8825,
    },
  },
] as const;

export const CATEGORY_PAGES: readonly CategoryPageSeo[] = [
  {
    slug: "iphones-lacrados",
    path: "/iphones-lacrados",
    categoryFilter: "iphone_lacrado",
    label: "iPhones Lacrados",
    seoTitle: "iPhones Lacrados com Garantia Apple | Lojinha do Celular",
    seoDescription:
      "iPhones lacrados de fábrica com garantia oficial Apple de 1 ano, nota e procedência. Pronta entrega em MS e envio segurado para todo o Brasil.",
    h1: "iPhones Lacrados com Garantia Oficial Apple",
    heroSubtitle:
      "Modelos novos, selados de fábrica e com 1 ano de garantia Apple. Pronta entrega em Jardim e Guia Lopes da Laguna - MS e envio segurado para todo o Brasil.",
    highlights: [
      "Aparelhos originais lacrados com garantia oficial Apple de 1 ano após ativação.",
      "Opções Anatel e versões eSIM com transparência total de especificações e cores.",
      "Parcelamento em até 21x no cartão ou condição especial no Pix à vista.",
      "Aceitamos seu iPhone usado como parte do pagamento via Troca Fácil.",
    ],
    faqs: [
      {
        question: "Os iPhones lacrados têm garantia oficial da Apple?",
        answer:
          "Sim. Todo iPhone lacrado conta com 1 ano de garantia oficial Apple a partir da primeira ativação do aparelho.",
      },
      {
        question: "Qual a diferença entre versões Anatel e eSIM exibidas no catálogo?",
        answer:
          "A versão Anatel aceita chip físico brasileiro (além de eSIM) e tem homologação nacional; versões eSIM utilizam chip digital com total compatibilidade com as operadoras do Brasil.",
      },
      {
        question: "Posso comprar iPhone lacrado de outra cidade ou estado?",
        answer:
          "Sim! Entregamos na região de Jardim, Guia Lopes, Bonito, Nioaque, Bela Vista e Porto Murtinho, além de enviar com seguro total para todo o Brasil.",
      },
    ],
  },
  {
    slug: "iphones-seminovos",
    path: "/iphones-seminovos",
    categoryFilter: "iphone_seminovo",
    label: "iPhones Seminovos",
    seoTitle: "iPhones Seminovos Revisados com Garantia | Lojinha do Celular",
    seoDescription:
      "iPhones seminovos 100% revisados com bateria testada e até 1 ano de garantia. Troca Fácil em MS e envio segurado com vídeo para todo o Brasil.",
    h1: "iPhones Seminovos Revisados com até 1 Ano de Garantia",
    heroSubtitle:
      "Seminovos selecionados e testados em bancada: Face ID, câmeras, áudio, placa e saúde de bateria verificados, com procedência garantida.",
    highlights: [
      "Checklist técnico completo antes de ir para a vitrine (tela, câmeras, Face ID e placa).",
      "Transparência na saúde de bateria e estado de conservação de cada unidade.",
      "Até 1 ano de garantia pela Lojinha do Celular (CNPJ 61.874.839/0001-43).",
      "Troque seu iPhone atual por um seminovo mais novo pagando só a diferença.",
    ],
    faqs: [
      {
        question: "Os iPhones seminovos passam por revisão técnica antes da venda?",
        answer:
          "Sim. Cada aparelho passa por inspeção completa de Face ID, câmeras, microfones, conectividade, placa e saúde de bateria antes de entrar no estoque.",
      },
      {
        question: "Qual é o prazo de garantia dos iPhones seminovos?",
        answer:
          "Nossos seminovos contam com garantia de até 1 ano conforme indicado na página de cada aparelho, garantindo compra tranquila.",
      },
      {
        question: "Posso pedir vídeo do seminovo antes de fechar a compra?",
        answer:
          "Sim. Para envios em MS ou para qualquer estado do Brasil, gravamos vídeo detalhado do aparelho escolhido com conferência de IMEI antes do despacho.",
      },
    ],
  },
  {
    slug: "celulares-android",
    path: "/celulares-android",
    categoryFilter: "android",
    label: "Celulares Android",
    seoTitle: "Celulares Xiaomi, Samsung e Realme | Lojinha do Celular",
    seoDescription:
      "Smartphones Xiaomi, Redmi, POCO, Samsung e Realme novos com garantia. Pronta entrega em Jardim e Guia Lopes - MS e envio para todo o Brasil.",
    h1: "Celulares Android: Xiaomi, Redmi, POCO, Samsung e Realme",
    heroSubtitle:
      "Os melhores custos-benefícios em smartphones Android com entrega rápida em Mato Grosso do Sul e envio segurado para todo o Brasil.",
    highlights: [
      "Linha completa Xiaomi, Redmi, POCO, Samsung, Realme, Tecno e Infinix.",
      "Aparelhos com alto desempenho, NFC, 5G e baterias de longa duração.",
      "Suporte presencial para migração de dados nas lojas de Jardim e Guia Lopes - MS.",
      "Parcelamento em até 21x no cartão ou desconto exclusivo no Pix.",
    ],
    faqs: [
      {
        question: "Os celulares Xiaomi, POCO e Realme têm garantia?",
        answer:
          "Sim. Todos os aparelhos Android vendidos pela Lojinha do Celular contam com garantia e suporte direto com nossa equipe.",
      },
      {
        question: "Vocês ajudam a transferir WhatsApp e fotos para o celular novo?",
        answer:
          "Sim! Quem retira nas unidades de Jardim ou Guia Lopes da Laguna pode contar com orientação presencial para migração inicial.",
      },
      {
        question: "Enviam celulares Android para fora de Mato Grosso do Sul?",
        answer:
          "Sim, despachamos para todo o Brasil com embalagem protegida, código de rastreio e seguro integral no transporte.",
      },
    ],
  },
  {
    slug: "acessorios",
    path: "/acessorios",
    categoryFilter: "acessorio",
    label: "Acessórios",
    seoTitle: "Acessórios para iPhone e Celular | Lojinha do Celular",
    seoDescription:
      "Carregadores turbo, cabos USB-C e Lightning originais, películas 3D, capinhas MagSafe e caixas JBL com garantia e envio para todo o Brasil.",
    h1: "Acessórios Originais, Carregadores, Capinhas e Áudio",
    heroSubtitle:
      "Proteja e aproveite o máximo do seu smartphone com carregadores originais, cabos reforçados, películas 3D, capas MagSafe e caixas JBL.",
    highlights: [
      "Fontes USB-C Power Delivery e cabos homologados que preservam a saúde da bateria.",
      "Capinhas de silicone, acrílico anti-amarelamento e compatíveis com MagSafe.",
      "Películas 3D de alta resistência aplicadas na hora nas lojas físicas.",
      "Caixas de som JBL, fones Bluetooth, power banks e suportes veiculares.",
    ],
    faqs: [
      {
        question: "Usar carregador original realmente protege a bateria do iPhone?",
        answer:
          "Sim. Fontes e cabos certificados entregam corrente estável e evitam superaquecimento, preservando a vida útil e saúde da bateria.",
      },
      {
        question: "Vocês aplicam película na hora na loja?",
        answer:
          "Sim, nas unidades de Jardim e Guia Lopes aplicamos películas na hora com alinhamento preciso e limpeza completa da tela.",
      },
      {
        question: "Posso pedir acessórios junto com meu celular para entrega?",
        answer:
          "Sim! Você pode montar o combo com capinha, película e carregador na sacola e receber tudo junto no mesmo envio.",
      },
    ],
  },
] as const;

export const ASSISTENCIA_SEO = {
  path: "/assistencia-tecnica",
  seoTitle: "Assistência Técnica e Conserto na Hora | Lojinha do Celular",
  seoDescription:
    "Conserto de iPhone, Xiaomi, Samsung e Realme em Jardim e Guia Lopes - MS. Troca de tela, bateria, placa-mãe, Face ID e conector com garantia.",
  h1: "Assistência Técnica Especializada em Celulares e iPhones",
  heroSubtitle:
    "Laboratório técnico próprio em Jardim e atendimento em Guia Lopes da Laguna - MS. Diagnóstico gratuito, peças de alta qualidade e reparos rápidos com garantia.",
  services: [
    {
      title: "Troca de Tela na Hora",
      estimatedTime: "40 a 90 minutos",
      warranty: "Garantia no serviço",
      description:
        "Substituição de display OLED, LCD e vidro frontal para iPhone, Xiaomi, Samsung e Realme preservando brilho, toque e True Tone.",
    },
    {
      title: "Troca de Bateria com Saúde 100%",
      estimatedTime: "30 a 60 minutos",
      warranty: "Garantia de bateria",
      description:
        "Baterias novas de alta durabilidade para eliminar descarregamento rápido, desligamentos inesperados e estufamento.",
    },
    {
      title: "Reparo em Placa-Mãe",
      estimatedTime: "Sob diagnóstico técnico",
      warranty: "Garantia técnica",
      description:
        "Microsoldagem avançada para falhas de carga, áudio, Wi-Fi, curto-circuito e aparelhos que não ligam.",
    },
    {
      title: "Recuperação de Face ID",
      estimatedTime: "1 a 2 dias úteis",
      warranty: "Garantia no reparo",
      description:
        "Diagnóstico e reparo especializado no módulo TrueDepth e flex auricular para restaurar o desbloqueio facial do iPhone.",
    },
    {
      title: "Troca de Vidro Traseiro",
      estimatedTime: "Mesmo dia / sob agendamento",
      warranty: "Garantia de acabamento",
      description:
        "Substituição de tampa traseira trincada com encaixe preciso e preservação da bobina de carregamento por indução e MagSafe.",
    },
    {
      title: "Conector de Carga",
      estimatedTime: "60 a 120 minutos",
      warranty: "Garantia no conector",
      description:
        "Limpeza técnica ou troca do dock Lightning e USB-C quando o cabo fica frouxo, falha ao carregar ou não transfere dados.",
    },
    {
      title: "Desoxidação / Aparelho Molhado",
      estimatedTime: "Atendimento prioritário",
      warranty: "Avaliação pós-banho químico",
      description:
        "Desmontagem imediata, secagem controlada e banho ultrassônico na placa para salvar celulares expostos à água ou umidade.",
    },
    {
      title: "Câmeras e Diagnóstico Gratuito",
      estimatedTime: "Avaliação na hora",
      warranty: "Sem compromisso",
      description:
        "Troca de lentes e módulos de câmera traseira/frontal, alto-falantes e orçamento transparente antes de qualquer reparo.",
    },
  ] as readonly AssistenciaServiceItem[],
  citiesCovered: [
    "Jardim - MS",
    "Guia Lopes da Laguna - MS",
    "Bonito - MS",
    "Nioaque - MS",
    "Bela Vista - MS",
    "Porto Murtinho - MS",
  ] as const,
  faqs: [
    {
      question: "O orçamento da assistência técnica tem custo?",
      answer:
        "Não. O diagnóstico inicial e o orçamento na Lojinha do Celular são gratuitos, e nenhum serviço é executado sem a sua aprovação.",
    },
    {
      question: "Quanto tempo demora para trocar tela ou bateria de iPhone?",
      answer:
        "Serviços comuns como troca de tela, bateria e conector de carga costumam ficar prontos na hora, entre 30 e 90 minutos conforme disponibilidade da peça.",
    },
    {
      question: "Vocês perdem os dados do celular durante o conserto?",
      answer:
        "Trocas de tela, bateria, câmera e conector não apagam seus dados. Ainda assim, recomendamos manter backup atualizado antes de qualquer manutenção.",
    },
    {
      question: "Quais marcas a assistência técnica atende?",
      answer:
        "Atendemos Apple iPhone, Xiaomi, Redmi, POCO, Samsung, Realme e Motorola, com suporte presencial em Jardim e Guia Lopes da Laguna - MS.",
    },
    {
      question: "Moro em Bonito, Nioaque, Bela Vista ou Porto Murtinho. Como envio para reparo?",
      answer:
        "Fale com nossa equipe pelo WhatsApp para confirmar a peça em estoque antes de se deslocar ou combinar o envio seguro até a loja matriz em Jardim.",
    },
  ] as readonly SeoFaqItem[],
} as const;

export const ENVIO_BRASIL_SEO = {
  path: "/envio-para-todo-brasil",
  seoTitle: "Envio Segurado para Todo o Brasil | Lojinha do Celular",
  seoDescription:
    "Compre iPhones e celulares com envio segurado para todo o Brasil. Vídeo do IMEI antes da postagem, CNPJ ativo, 7 dias CDC e até 21x no cartão.",
  h1: "Envio Segurado para Todo o Brasil com Conferência por Vídeo",
  heroSubtitle:
    "Compre de qualquer estado do Brasil com a segurança de duas lojas físicas em MS, vídeo real do IMEI antes da postagem, seguro total e garantia.",
  trustPillars: [
    {
      title: "Seguro Total no Transporte",
      description:
        "Todos os envios nacionais seguem com seguro integral contra extravio ou sinistro até a entrega em suas mãos.",
    },
    {
      title: "Vídeo Conferência e IMEI Antes do Envio",
      description:
        "Antes de lacrar a caixa, gravamos vídeo em alta resolução mostrando seu aparelho, número de série, IMEI e condições reais.",
    },
    {
      title: "Empresa Real com CNPJ Ativo",
      description:
        "Lojinha do Celular — CNPJ 61.874.839/0001-43, com matriz em Jardim e filial em Guia Lopes da Laguna - MS.",
    },
    {
      title: "Garantia de até 1 Ano",
      description:
        "iPhones lacrados com 1 ano de garantia Apple e seminovos revisados com até 1 ano de garantia direta da loja.",
    },
    {
      title: "7 Dias de Garantia CDC",
      description:
        "Compra à distância amparada pelo Código de Defesa do Consumidor, garantindo 7 dias para conferência após o recebimento.",
    },
    {
      title: "Pix com Desconto e Até 21x",
      description:
        "Pagamento flexível com preço especial no Pix ou parcelamento transparente em até 21x no cartão de crédito.",
    },
  ] as readonly TrustPillarItem[],
  shippingSteps: [
    {
      step: 1,
      title: "Escolha o aparelho na vitrine",
      description:
        "Selecione modelo, capacidade e cor no site e chame nossa equipe no WhatsApp para confirmar frete e prazo para seu CEP.",
    },
    {
      step: 2,
      title: "Receba o vídeo do seu aparelho",
      description:
        "Gravamos vídeo mostrando o aparelho exato que será enviado, conferindo caixa/lacre ou bateria, estética e IMEI.",
    },
    {
      step: 3,
      title: "Pagamento seguro e postagem rápida",
      description:
        "Pague via Pix ou cartão em até 21x. Embalamos com proteção reforçada, lacre e seguro total de carga.",
    },
    {
      step: 4,
      title: "Acompanhe o rastreio até a entrega",
      description:
        "Você recebe o código de rastreamento no mesmo dia da postagem e conta com suporte pós-venda direto no WhatsApp.",
    },
  ] as readonly ShippingStepItem[],
  faqs: [
    {
      question: "O envio para outros estados do Brasil é realmente seguro?",
      answer:
        "Sim. Todos os pedidos nacionais são postados com seguro integral no valor do aparelho, embalagem reforçada discreta e código de rastreamento.",
    },
    {
      question: "Posso conferir o aparelho antes de vocês enviarem?",
      answer:
        "Sim! Enviamos vídeo personalizado no WhatsApp exibindo o aparelho, número de série/IMEI e saúde de bateria (no caso de seminovos) antes do despacho.",
    },
    {
      question: "Quais são as formas de pagamento para compras online?",
      answer:
        "Aceitamos Pix com preço à vista reduzido e cartão de crédito parcelado em até 21x com simulação clara antes de pagar.",
    },
    {
      question: "E se eu receber e quiser exercer o direito de arrependimento?",
      answer:
        "Nas compras enviadas à distância, você tem 7 dias corridos a partir do recebimento conforme o Código de Defesa do Consumidor (CDC), desde que o aparelho seja devolvido nas mesmas condições.",
    },
    {
      question: "Qual o prazo médio de entrega fora de Mato Grosso do Sul?",
      answer:
        "O prazo varia conforme o CEP e a modalidade (Sedex ou transportadora segurada), normalmente entre 2 e 7 dias úteis após a postagem.",
    },
  ] as readonly SeoFaqItem[],
} as const;

export const HOME_FAQS: readonly SeoFaqItem[] = [
  {
    question: "Quais marcas de celulares e eletrônicos a Lojinha do Celular vende?",
    answer:
      "Trabalhamos com Apple (iPhones lacrados e seminovos, iPads), Xiaomi, Redmi, POCO, Samsung, Realme, além de acessórios originais, capinhas, películas 3D e caixas de som JBL.",
  },
  {
    question: "Qual a garantia e procedência dos aparelhos?",
    answer:
      "iPhones lacrados possuem 1 ano de garantia oficial Apple. iPhones seminovos passam por checklist técnico rigoroso e têm até 1 ano de garantia da Lojinha do Celular (CNPJ 61.874.839/0001-43).",
  },
  {
    question: "Vocês oferecem assistência técnica e conserto de celular na hora?",
    answer:
      "Sim! Fazemos troca de tela, troca de bateria, conector de carga, vidro traseiro, recuperação de Face ID, desoxidação e reparo em placa-mãe com orçamento gratuito nas unidades de Jardim e Guia Lopes - MS.",
  },
  {
    question: "Como funciona o programa Troca Fácil para dar meu iPhone usado na troca?",
    answer:
      "Você responde algumas perguntas em /avaliacao para receber uma estimativa instantânea do seu iPhone usado e pode usá-lo como entrada na compra de um modelo mais novo.",
  },
  {
    question: "Quais cidades de Mato Grosso do Sul vocês atendem com entrega rápida?",
    answer:
      "Temos lojas físicas em Jardim (matriz) e Guia Lopes da Laguna (filial) e fazemos atendimento regional ágil para Bonito, Nioaque, Bela Vista e Porto Murtinho.",
  },
  {
    question: "Vocês enviam celulares com seguro para todo o Brasil?",
    answer:
      "Sim! Despachamos para todo o Brasil com seguro total, vídeo de conferência do aparelho e IMEI antes da postagem e direito de arrependimento de 7 dias pelo CDC.",
  },
  {
    question: "Quais são as formas de pagamento aceitas?",
    answer:
      "Aceitamos Pix com desconto à vista, cartão de débito, dinheiro e parcelamento no cartão de crédito em até 21x.",
  },
] as const;

export const STATIC_INDEXABLE_ROUTES: readonly StaticIndexableRoute[] = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/assistencia-tecnica", priority: "0.9", changefreq: "weekly" },
  { path: "/envio-para-todo-brasil", priority: "0.9", changefreq: "weekly" },
  { path: "/iphones-lacrados", priority: "0.9", changefreq: "daily" },
  { path: "/iphones-seminovos", priority: "0.9", changefreq: "daily" },
  { path: "/celulares-android", priority: "0.9", changefreq: "daily" },
  { path: "/acessorios", priority: "0.8", changefreq: "weekly" },
  { path: "/avaliacao", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/jardim-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/guia-lopes-da-laguna-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/bonito-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/nioaque-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/bela-vista-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/loja/porto-murtinho-ms", priority: "0.8", changefreq: "weekly" },
  { path: "/privacidade", priority: "0.3", changefreq: "monthly" },
] as const;

export function buildAbsoluteUrl(path: string, origin = SITE_URL): string {
  const base = origin.replace(/\/+$/, "");
  if (!path) return `${base}/`;
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function getRegionalCityBySlug(slug: string): RegionalCitySeo | undefined {
  const normalized = slug.trim().toLowerCase();
  return REGIONAL_CITIES.find((city) => city.slug === normalized);
}

export function getCategoryPageByPath(pathname: string): CategoryPageSeo | undefined {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, "") || "/";
  return CATEGORY_PAGES.find((page) => page.path === normalized);
}

export function buildTypedAreaServed(): readonly Record<string, unknown>[] {
  return [
    ...REGIONAL_CITIES.map((city) => ({
      "@type": "City",
      name: `${city.cityName}, ${city.state}`,
    })),
    {
      "@type": "State",
      name: "Mato Grosso do Sul",
    },
    {
      "@type": "Country",
      name: "Brasil",
    },
  ];
}

export function buildOfferShippingDetails(): readonly Record<string, unknown>[] {
  return [
    {
      "@type": "OfferShippingDetails",
      shippingRate: {
        "@type": "MonetaryAmount",
        value: "0.00",
        currency: "BRL",
      },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: "BR",
        addressRegion: "MS",
      },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: {
          "@type": "QuantitativeValue",
          minValue: 0,
          maxValue: 1,
          unitCode: "DAY",
        },
        transitTime: {
          "@type": "QuantitativeValue",
          minValue: 0,
          maxValue: 2,
          unitCode: "DAY",
        },
      },
    },
    {
      "@type": "OfferShippingDetails",
      shippingRate: {
        "@type": "MonetaryAmount",
        value: "0.00",
        currency: "BRL",
      },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: "BR",
      },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: {
          "@type": "QuantitativeValue",
          minValue: 0,
          maxValue: 1,
          unitCode: "DAY",
        },
        transitTime: {
          "@type": "QuantitativeValue",
          minValue: 2,
          maxValue: 7,
          unitCode: "DAY",
        },
      },
    },
  ];
}

export function buildMerchantReturnPolicy(): Record<string, unknown> {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "BR",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 7,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/FreeReturn",
  };
}

function buildProductItemList(
  productsSample: readonly SeoProductSample[] | undefined,
  origin: string,
): Record<string, unknown> | undefined {
  if (!productsSample || productsSample.length === 0) return undefined;
  return {
    "@type": "ItemList",
    numberOfItems: productsSample.length,
    itemListElement: productsSample.map((product, index) => {
      const productUrl = product.url
        ? buildAbsoluteUrl(product.url, origin)
        : buildAbsoluteUrl(`/produto/${product.id}`, origin);
      const item: Record<string, unknown> = {
        "@type": "Product",
        name: product.name,
        url: productUrl,
      };
      if (product.brand) {
        item.brand = {
          "@type": "Brand",
          name: product.brand,
        };
      }
      if (product.imageUrl) {
        item.image = buildAbsoluteUrl(product.imageUrl, origin);
      }
      if (product.priceCash != null && product.priceCash > 0) {
        item.offers = {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "BRL",
          price: (product.priceCash / 100).toFixed(2),
          availability: "https://schema.org/InStock",
        };
      }
      return {
        "@type": "ListItem",
        position: index + 1,
        url: productUrl,
        item,
      };
    }),
  };
}

function buildStoreSchemaNode(
  store: StoreLocation,
  origin: string,
  areaServed: readonly Record<string, unknown>[],
): Record<string, unknown> {
  return {
    "@type": ["MobilePhoneStore", "ElectronicsStore", "LocalBusiness"],
    "@id": buildAbsoluteUrl(`/#store-${store.key === "jardim" ? "jardim" : "guia-lopes"}`, origin),
    name: store.name,
    url: buildAbsoluteUrl(
      store.key === "jardim" ? "/loja/jardim-ms" : "/loja/guia-lopes-da-laguna-ms",
      origin,
    ),
    telephone: store.telephone,
    priceRange: "$$",
    currenciesAccepted: "BRL",
    paymentAccepted: "Pix, Cartão de Crédito, Cartão de Débito, Dinheiro",
    image: buildAbsoluteUrl(SITE_BANNER_PATH, origin),
    hasMap: store.mapsUrl,
    parentOrganization: {
      "@id": buildAbsoluteUrl("/#organization", origin),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: store.streetAddress,
      addressLocality: store.addressLocality,
      addressRegion: store.addressRegion,
      postalCode: store.postalCode,
      addressCountry: store.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: store.latitude,
      longitude: store.longitude,
    },
    openingHoursSpecification: store.openingHoursSpecification.map((spec) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: spec.dayOfWeek,
      opens: spec.opens,
      closes: spec.closes,
    })),
    areaServed,
  };
}

export function buildGlobalGraphJsonLd(origin = SITE_URL): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  const areaServed = buildTypedAreaServed();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: `${base}/`,
        name: SITE_NAME,
        inLanguage: "pt-BR",
        publisher: {
          "@id": `${base}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${base}/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE_NAME,
        legalName: SITE_NAME,
        taxID: SITE_CNPJ,
        url: `${base}/`,
        logo: {
          "@type": "ImageObject",
          url: buildAbsoluteUrl(SITE_LOGO_PATH, base),
        },
        sameAs: [SITE_INSTAGRAM_URL],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: STORE_LOCATIONS[0].telephone,
            contactType: "customer service",
            areaServed: ["BR-MS", "BR"],
            availableLanguage: ["Portuguese"],
          },
          {
            "@type": "ContactPoint",
            telephone: STORE_LOCATIONS[1].telephone,
            contactType: "customer service",
            areaServed: ["BR-MS", "BR"],
            availableLanguage: ["Portuguese"],
          },
        ],
      },
      ...STORE_LOCATIONS.map((store) => buildStoreSchemaNode(store, base, areaServed)),
      {
        "@type": "Service",
        "@id": `${base}/#assistencia`,
        name: "Assistência Técnica e Conserto de Celular",
        serviceType: "Conserto de Celular e Manutenção Especializada",
        description: ASSISTENCIA_SEO.seoDescription,
        provider: {
          "@id": `${base}/#organization`,
        },
        areaServed,
        url: buildAbsoluteUrl(ASSISTENCIA_SEO.path, base),
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ readonly name: string; readonly path: string }>,
  origin = SITE_URL,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path, origin),
    })),
  };
}

export function buildFaqJsonLd(
  faqs: ReadonlyArray<SeoFaqItem>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function stripContext(node: Record<string, unknown>): Record<string, unknown> {
  const { "@context": _ctx, ...rest } = node;
  return rest;
}

export function buildRegionalPageJsonLd(
  city: RegionalCitySeo,
  productsSample?: readonly SeoProductSample[],
  origin = SITE_URL,
): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  const pageUrl = buildAbsoluteUrl(city.path, base);
  const matchingStore =
    city.slug === "guia-lopes-da-laguna-ms" ? STORE_LOCATIONS[1] : STORE_LOCATIONS[0];

  const cityAreaServed = [
    {
      "@type": "City",
      name: `${city.cityName}, ${city.state}`,
      geo: {
        "@type": "GeoCoordinates",
        latitude: city.geo.latitude,
        longitude: city.geo.longitude,
      },
    },
    {
      "@type": "State",
      name: "Mato Grosso do Sul",
    },
  ];

  const localBusinessNode = city.isPhysicalStore
    ? buildStoreSchemaNode(matchingStore, base, cityAreaServed)
    : {
        "@type": "MobilePhoneStore",
        "@id": `${pageUrl}#local-service`,
        name: `${SITE_NAME} — Atendimento ${city.cityName} - ${city.state}`,
        url: pageUrl,
        telephone: `+${city.whatsappNumber.slice(0, 2)}-${city.whatsappNumber.slice(2, 4)}-${city.whatsappNumber.slice(4, 9)}-${city.whatsappNumber.slice(9)}`,
        priceRange: "$$",
        parentOrganization: {
          "@id": `${base}/#organization`,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: matchingStore.streetAddress,
          addressLocality: matchingStore.addressLocality,
          addressRegion: matchingStore.addressRegion,
          postalCode: matchingStore.postalCode,
          addressCountry: matchingStore.addressCountry,
        },
        areaServed: cityAreaServed,
      };

  const itemList = buildProductItemList(productsSample, base);
  const webPageNode: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: city.seoTitle,
    description: city.seoDescription,
    inLanguage: "pt-BR",
    about: {
      "@id": String(localBusinessNode["@id"]),
    },
  };
  if (itemList) {
    webPageNode.mainEntity = itemList;
  }

  const graph: Record<string, unknown>[] = [
    webPageNode,
    localBusinessNode,
    stripContext(
      buildBreadcrumbJsonLd(
        [
          { name: "Início", path: "/" },
          { name: `${city.cityName} - ${city.state}`, path: city.path },
        ],
        base,
      ),
    ),
    stripContext(buildFaqJsonLd(city.faqs)),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildServicePageJsonLd(origin = SITE_URL): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  const pageUrl = buildAbsoluteUrl(ASSISTENCIA_SEO.path, base);
  const areaServed = buildTypedAreaServed();

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: ASSISTENCIA_SEO.seoTitle,
      description: ASSISTENCIA_SEO.seoDescription,
      inLanguage: "pt-BR",
      mainEntity: {
        "@id": `${base}/#assistencia`,
      },
    },
    {
      "@type": "Service",
      "@id": `${base}/#assistencia`,
      name: ASSISTENCIA_SEO.h1,
      serviceType: "Assistência Técnica e Conserto de Celulares e iPhones",
      description: ASSISTENCIA_SEO.seoDescription,
      url: pageUrl,
      provider: {
        "@id": `${base}/#organization`,
      },
      areaServed,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços de Assistência Técnica",
        itemListElement: ASSISTENCIA_SEO.services.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.description,
          },
        })),
      },
    },
    stripContext(
      buildBreadcrumbJsonLd(
        [
          { name: "Início", path: "/" },
          { name: "Assistência Técnica", path: ASSISTENCIA_SEO.path },
        ],
        base,
      ),
    ),
    stripContext(buildFaqJsonLd(ASSISTENCIA_SEO.faqs)),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildCollectionPageJsonLd(
  title: string,
  description: string,
  path: string,
  productsSample?: readonly SeoProductSample[],
  origin = SITE_URL,
): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  const pageUrl = buildAbsoluteUrl(path, base);
  const itemList = buildProductItemList(productsSample, base);

  const collectionNode: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: title,
    description,
    inLanguage: "pt-BR",
    isPartOf: {
      "@id": `${base}/#website`,
    },
  };
  if (itemList) {
    collectionNode.mainEntity = itemList;
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      collectionNode,
      stripContext(
        buildBreadcrumbJsonLd(
          [
            { name: "Início", path: "/" },
            { name: title, path },
          ],
          base,
        ),
      ),
    ],
  };
}

export function buildBrasilShippingJsonLd(
  productsSample?: readonly SeoProductSample[],
  origin = SITE_URL,
): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  const pageUrl = buildAbsoluteUrl(ENVIO_BRASIL_SEO.path, base);
  const itemList = buildProductItemList(productsSample, base);

  const collectionNode: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: ENVIO_BRASIL_SEO.seoTitle,
    description: ENVIO_BRASIL_SEO.seoDescription,
    inLanguage: "pt-BR",
    about: {
      "@type": "Service",
      name: "Envio Segurado de Smartphones para Todo o Brasil",
      provider: {
        "@id": `${base}/#organization`,
      },
      areaServed: {
        "@type": "Country",
        name: "Brasil",
      },
      offers: {
        "@type": "Offer",
        shippingDetails: buildOfferShippingDetails(),
        hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
      },
    },
  };

  if (itemList) {
    collectionNode.mainEntity = itemList;
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      collectionNode,
      stripContext(
        buildBreadcrumbJsonLd(
          [
            { name: "Início", path: "/" },
            { name: "Envio para Todo o Brasil", path: ENVIO_BRASIL_SEO.path },
          ],
          base,
        ),
      ),
      stripContext(buildFaqJsonLd(ENVIO_BRASIL_SEO.faqs)),
    ],
  };
}
