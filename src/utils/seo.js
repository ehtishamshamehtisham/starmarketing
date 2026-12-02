import { useEffect } from "react";
import collectionsData from "../data/collections.json";
import productsData from "../data/products.json";
import brandsData from "../data/brands.json";
import reviewsData from "../data/reviews.json";
import siteConfig from "../data/siteConfig.json";
import { getBrandIdsForProduct } from "./brandCatalog";
import { getRouteSeo } from "./seoSchemas";

const enrichedProducts = productsData.products.map((p) => ({
  ...p,
  brandIds: getBrandIdsForProduct(p)
}));

export function getRouteMeta(pathname) {
  return getRouteSeo({
    pathname,
    siteConfig,
    collections: collectionsData.collections,
    products: enrichedProducts,
    brands: brandsData.brands,
    reviewsData
  });
}

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useRouteMeta(pathname) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const meta = getRouteMeta(pathname);
    document.title = meta.title;

    upsertMeta("name", "description", meta.description);
    upsertMeta("property", "og:type", meta.ogType || "website");
    upsertMeta("property", "og:site_name", "Star Marketing");
    upsertMeta("property", "og:locale", "en_IN");
    upsertMeta("property", "og:title", meta.title);
    upsertMeta("property", "og:description", meta.description);
    upsertMeta("property", "og:url", meta.canonical);
    upsertMeta("property", "og:image", meta.ogImage);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", meta.title);
    upsertMeta("name", "twitter:description", meta.description);
    upsertMeta("name", "twitter:image", meta.ogImage);

    let robotsEl = document.querySelector('meta[name="robots"]');
    if (meta.noindex) {
      upsertMeta("name", "robots", "noindex, nofollow");
    } else if (robotsEl) {
      robotsEl.remove();
    }

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", meta.canonical);

    const existingJsonLd = document.getElementById("seo-jsonld");
    if (meta.jsonLd) {
      const script = existingJsonLd || document.createElement("script");
      script.id = "seo-jsonld";
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(meta.jsonLd);
      if (!existingJsonLd) {
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [pathname]);
}
