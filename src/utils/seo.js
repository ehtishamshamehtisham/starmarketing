import { useEffect } from "react";
import collectionsData from "../data/collections.json";
import productsData from "../data/products.json";
import brandsData from "../data/brands.json";
import siteConfig from "../data/siteConfig.json";

export function getRouteMeta(pathname) {
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const canonical = `${siteConfig.brand.website}${clean === "/" ? "/" : clean}`;

  if (clean === "/") {
    return {
      title: "STAR MARKETING — Elevate the Everyday",
      description: siteConfig.brand.subline,
      canonical,
      noindex: false
    };
  }

  if (clean === "/collections") {
    return {
      title: "Collections | STAR MARKETING",
      description: "Explore ceiling fans, tube lights, decorative lighting, and home appliances curated by Star Marketing.",
      canonical,
      noindex: false
    };
  }

  if (clean === "/products") {
    return {
      title: "Products | STAR MARKETING",
      description: "Curated electrical appliances, ceiling fans, linear tube lights, and decorative fixtures from Star Marketing.",
      canonical,
      noindex: false
    };
  }

  if (clean === "/brands") {
    return {
      title: "Our Brands | STAR MARKETING",
      description: "Discover quality electrical products and home appliances from Anchor, Goldmedal, GM, Penta, Havells, Atomberg, Crompton, Orient, Usha, Luminous, Wipro, V-Guard, Unichef, Eleenova, Philips, and Prestige.",
      canonical,
      noindex: false
    };
  }

  if (clean.startsWith("/brands/")) {
    const slug = clean.replace("/brands/", "");
    const brand = brandsData.brands.find((b) => b.slug === slug || b.id === slug);
    if (brand) {
      return {
        title: `${brand.name} | STAR MARKETING`,
        description: brand.summary,
        canonical,
        noindex: false
      };
    }
  }

  if (clean.startsWith("/collections/")) {
    const slug = clean.replace("/collections/", "");
    const col = collectionsData.collections.find((c) => c.slug === slug && c.status === "published");
    if (col) {
      return {
        title: `${col.title} | STAR MARKETING`,
        description: col.description,
        canonical,
        noindex: Boolean(col.isPlaceholder)
      };
    }
  }

  if (clean.startsWith("/products/")) {
    const slug = clean.replace("/products/", "");
    const prod = productsData.products.find((p) => p.slug === slug && p.status === "published");
    if (prod) {
      return {
        title: prod.seo?.title || `${prod.name} | STAR MARKETING`,
        description: prod.seo?.description || prod.tagline,
        canonical,
        noindex: Boolean(prod.isPlaceholder)
      };
    }
  }

  if (clean === "/about") {
    return {
      title: "About | STAR MARKETING",
      description: "Philosophy, curation standards, and product selection at Star Marketing.",
      canonical,
      noindex: false
    };
  }

  if (clean === "/gallery") {
    return {
      title: "Gallery | STAR MARKETING",
      description: "Visual gallery of ceiling fans, linear lighting, decorative fixtures, and interiors at Star Marketing.",
      canonical,
      noindex: false
    };
  }

  if (clean === "/contact") {
    return {
      title: "Contact & Enquiries | STAR MARKETING",
      description: "Submit a product enquiry or request details from Star Marketing.",
      canonical,
      noindex: false
    };
  }

  if (clean === "/admin") {
    return {
      title: "Admin Control Panel | STAR MARKETING",
      description: "Live studio CMS to manage Star Marketing hero slides, philosophy video/image, brands, products, gallery, about photo, and contact details.",
      canonical,
      noindex: true
    };
  }

  if (clean === "/privacy-policy") {
    return {
      title: "Privacy Policy | STAR MARKETING",
      description: "Privacy notice for Star Marketing digital showcase.",
      canonical,
      noindex: false
    };
  }

  return {
    title: "Page Not Found | STAR MARKETING",
    description: "The requested page could not be found.",
    canonical,
    noindex: true
  };
}

export function useRouteMeta(pathname) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const meta = getRouteMeta(pathname);
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute("content", meta.description);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", meta.canonical);
  }, [pathname]);
}

