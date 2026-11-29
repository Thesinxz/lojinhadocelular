import { useEffect } from "react";

type SEOProps = {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
};

function serializeJsonLd(
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>,
): string {
  if (!jsonLd) return "";
  if (Array.isArray(jsonLd)) {
    if (jsonLd.length === 0) return "";
    const graph = jsonLd.map((item) => {
      if ("@context" in item) {
        const rest = { ...item };
        delete rest["@context"];
        return rest;
      }
      return item;
    });
    return JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    });
  }
  return JSON.stringify(jsonLd);
}

export default function SEO({
  title,
  description,
  image,
  url,
  type = "website",
  noindex = false,
  jsonLd,
}: SEOProps) {
  const jsonLdString = serializeJsonLd(jsonLd);

  useEffect(() => {
    // Título
    const defaultTitle = "Lojinha do Celular — iPhones, Celulares & Assistência em MS";
    const fullTitle = title
      ? title.includes("Lojinha do Celular")
        ? title
        : `${title} — Lojinha do Celular`
      : defaultTitle;
    document.title = fullTitle;

    // Descrição
    const defaultDesc =
      "Loja de celular, iPhones lacrados e seminovos com até 1 ano de garantia, Xiaomi, Samsung, Realme e conserto na hora. Lojas em Jardim e Guia Lopes da Laguna - MS, atendimento em Bonito, Nioaque, Bela Vista, Porto Murtinho e envio segurado para todo o Brasil. CNPJ 61.874.839/0001-43.";
    const metaDesc = description || defaultDesc;

    setMeta("description", metaDesc);
    setOgMeta("og:title", fullTitle);
    setOgMeta("og:description", metaDesc);
    setOgMeta("og:type", type);

    // Meta Robots (Indexação / Noindex)
    if (noindex) {
      setMeta("robots", "noindex, nofollow");
    } else {
      setMeta(
        "robots",
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      );
    }

    // Canonical & OG URL limpas (remove hash fragments e query strings indesejadas)
    let canonicalUrl = "";
    if (url) {
      canonicalUrl = url.split("#")[0].split("?")[0];
    } else if (typeof window !== "undefined") {
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      const domain = isLocal
        ? window.location.origin
        : "https://lojinhadocelular.com";
      const cleanPath =
        window.location.pathname === "/index.html"
          ? "/"
          : window.location.pathname;
      canonicalUrl = `${domain}${cleanPath}`;
    }

    if (canonicalUrl) {
      const absoluteCanonical = toAbsoluteUrl(canonicalUrl);
      setCanonical(absoluteCanonical);
      setOgMeta("og:url", absoluteCanonical);

      if (!noindex) {
        setHreflang("pt-BR", absoluteCanonical);
        setHreflang("x-default", absoluteCanonical);
      } else {
        removeHreflang("pt-BR");
        removeHreflang("x-default");
      }
    } else if (noindex) {
      removeHreflang("pt-BR");
      removeHreflang("x-default");
    }

    if (image) {
      const absoluteImage = image.startsWith("/")
        ? `${window.location.origin}${image}`
        : image;
      setOgMeta("og:image", absoluteImage);
      setTwitterMeta("twitter:image", absoluteImage);
    }

    setTwitterMeta("twitter:title", fullTitle);
    setTwitterMeta("twitter:description", metaDesc);

    // Injeção de JSON-LD dinâmico
    let scriptEl = document.getElementById("dynamic-jsonld") as HTMLScriptElement | null;
    if (jsonLdString) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.id = "dynamic-jsonld";
        scriptEl.type = "application/ld+json";
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = jsonLdString;
    } else if (scriptEl) {
      scriptEl.remove();
    }

    return () => {
      if (jsonLdString) {
        document.getElementById("dynamic-jsonld")?.remove();
      }
    };
  }, [title, description, image, url, type, noindex, jsonLdString]);

  return null;
}

function setMeta(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setOgMeta(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setTwitterMeta(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function toAbsoluteUrl(url: string): string {
  return url.startsWith("http")
    ? url
    : `${window.location.origin}${url.startsWith("/") ? "" : "/"}${url}`;
}

function setCanonical(url: string) {
  let el = document.querySelector(`link[rel="canonical"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", toAbsoluteUrl(url));
}

function setHreflang(hreflang: string, url: string) {
  let el = document.querySelector(
    `link[rel="alternate"][hreflang="${hreflang}"]`,
  ) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "alternate");
    el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", toAbsoluteUrl(url));
}

function removeHreflang(hreflang: string) {
  document
    .querySelectorAll(`link[rel="alternate"][hreflang="${hreflang}"]`)
    .forEach((el) => el.remove());
}
