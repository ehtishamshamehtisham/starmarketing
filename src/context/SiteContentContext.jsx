import { createContext, useCallback, useContext, useEffect, useState } from "react";
import siteConfig from "../data/siteConfig.json";
import brandsData from "../data/brands.json";
import productsData from "../data/products.json";
import { DEFAULT_HERO_SLIDES } from "../data/defaultHeroSlides";
import {
  DEFAULT_GALLERY_MOSAIC,
  DEFAULT_GALLERY_STUDIO,
  DEFAULT_GALLERY_WIDESCREEN,
  DEFAULT_HOME_GALLERY
} from "../data/defaultGallery";
import { BRAND_SHOWCASE_IMAGES, getBrandIdsForProduct } from "../utils/brandCatalog";
import { sanitizeContentUrls } from "../utils/urlSecurity";
import { apiRequest, isApiConfigured } from "../utils/apiClient";

const STORAGE_KEY = "starmarketing_cms_v1";
const CATALOG_VERSION = "2026-12-29-cf-pages-ready-v59";
const REMOVED_DEFAULT_PRODUCT_IDS = new Set(["led-downlight"]);

function buildDefaultContent() {
  const initialBrands = brandsData.brands.map((brand) => ({
    ...brand,
    lineupImage:
      BRAND_SHOWCASE_IMAGES[brand.id]?.lineup ||
      BRAND_SHOWCASE_IMAGES[brand.slug]?.lineup ||
      ""
  }));

  const initialProducts = productsData.products.map((product) => ({
    ...product,
    brandIds: getBrandIdsForProduct(product)
  }));

  return {
    catalogVersion: CATALOG_VERSION,
    heroSlides: DEFAULT_HERO_SLIDES,
    philosophy: {
      headingLine1: "UNICHEF",
      headingLine2: "PRECISION IN",
      headingLine3: "EVERY KITCHEN.",
      paragraph1:
        "Unichef brings reliable, everyday kitchen performance to modern homes—combining high-torque mixer grinders, juicers, and food preparation appliances built for Indian cooking.",
      paragraph2:
        "Available at Star Marketing with genuine brand warranty, curated across compact daily models and heavy-duty culinary essentials.",
      tagline: "UNICHEF · POWER · RELIABILITY",
      mediaType: "video",
      mediaUrl: "/videos/hero-culinary-desktop.mp4",
      posterUrl: "/images/brand/philosophy-living-detail.webp",
      mediaAlt: "Unichef kitchen appliances official brand video showcase"
    },
    homeGallery: DEFAULT_HOME_GALLERY,
    homeProfile: {
      eyebrow: "About Us",
      heading: "TRUSTED ELECTRICALS FOR MODERN SPACES.",
      paragraph1:
        "Based in Troop Bazaar, Koti, Hyderabad, Star Marketing brings together leading electrical and home appliance brands across ceiling fans, architectural lighting, modular switches, and everyday household essentials.",
      paragraph2:
        "We help homeowners, interior designers, and project buyers choose reliable products backed by personal showroom guidance.",
      ownerName: "M.A. Quader Siddiqui",
      ownerRole: "Founder · Star Marketing",
      portraitImage: "/images/brand/founder-portrait.webp"
    },
    brands: initialBrands,
    products: initialProducts,
    aboutPage: {
      eyebrow: "About Star Marketing",
      heading: "A Quiet Standard for Everyday Spaces.",
      description: siteConfig.business.description,
      secondaryParagraph:
        "Our selection approach avoids visual excess—focusing on ceiling fans, linear tube lighting, statement fixtures, and household electricals that serve modern interiors with lasting dependability.",
      quote:
        "Every appliance inside a home should earn its place—quiet in motion, honest in material, and effortless to live with.",
      portraitImage: "/images/brand/founder-portrait.webp",
      founderLabel: "Founder & Direction",
      founderName: "M.A. Quader Siddiqui"
    },
    galleryPage: {
      mosaic: DEFAULT_GALLERY_MOSAIC,
      studio: DEFAULT_GALLERY_STUDIO,
      widescreen: DEFAULT_GALLERY_WIDESCREEN
    },
    contactInfo: {
      businessName: siteConfig.brand.name,
      ownerName: "M.A. Quader Siddiqui",
      ownerRole: "Founder · Star Marketing",
      portraitImage: "/images/brand/founder-portrait.webp",
      eyebrow: "Enquiries",
      heading: "Begin a Conversation.",
      introCopy:
        "Share the electrical appliances or lighting categories you are considering for your residence or project.",
      phone: siteConfig.contact.phone || "",
      whatsapp: siteConfig.contact.whatsapp || "",
      email: siteConfig.contact.email || "",
      address: siteConfig.contact.address || "",
      hours: siteConfig.contact.hours || "",
      googleMapsUrl: siteConfig.contact.googleMapsUrl || "",
      googleMapsLink: siteConfig.contact.googleMapsLink || "",
      instagram: siteConfig.social.instagram || "",
      facebook: siteConfig.social.facebook || ""
    },
    enquiries: []
  };
}

function mergeWithDefaults(defaults, parsed) {
  const catalogUpToDate = parsed.catalogVersion === CATALOG_VERSION;

  const savedProducts = (Array.isArray(parsed.products) ? parsed.products : defaults.products).filter(
    (p) =>
      p &&
      !REMOVED_DEFAULT_PRODUCT_IDS.has(p.id) &&
      (!String(p?.images?.hero || "").startsWith("/images/products/") || !String(p?.images?.hero || "").endsWith(".svg"))
  );

  const mergedProducts = catalogUpToDate
    ? [
        ...savedProducts.map((p) => {
          const defaultMatch = defaults.products.find((d) => d.id === p.id);
          if (!defaultMatch) return p;
          const updatedBrandIds =
            Array.isArray(p.brandIds) && p.brandIds.length > 0 ? p.brandIds : defaultMatch.brandIds;
          return { ...p, brandIds: updatedBrandIds };
        }),
        ...defaults.products.filter((d) => !savedProducts.some((s) => s.id === d.id))
      ]
    : [
        ...defaults.products,
        ...savedProducts.filter((p) => !defaults.products.some((d) => d.id === p.id))
      ];

  const savedBrands = Array.isArray(parsed.brands) ? parsed.brands : defaults.brands;
  const savedBrandIds = new Set(savedBrands.map((b) => b.id));
  const mergedBrands = catalogUpToDate
    ? [
        ...savedBrands.map((b) => {
          const def = defaults.brands.find((d) => d.id === b.id);
          return def
            ? {
                ...b,
                logo: b.logo || def.logo,
                lineupImage: b.lineupImage || def.lineupImage
              }
            : b;
        }),
        ...defaults.brands.filter((d) => !savedBrandIds.has(d.id))
      ]
    : defaults.brands;

  const merged = {
    ...defaults,
    ...parsed,
    catalogVersion: CATALOG_VERSION,
    heroSlides:
      catalogUpToDate && Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
        ? parsed.heroSlides.map((slide) => {
            const def = defaults.heroSlides.find((d) => d.id === slide?.id);
            return def
              ? {
                  ...slide,
                  video: slide.video || def.video || "",
                  mobileVideo: slide.mobileVideo || def.mobileVideo || ""
                }
              : slide;
          })
        : defaults.heroSlides,
    brands: mergedBrands,
    products: mergedProducts,
    philosophy: (() => {
      const parsedPhilosophy =
        parsed.philosophy && typeof parsed.philosophy === "object" ? parsed.philosophy : {};
      const applyDefaultPhilosophy =
        !catalogUpToDate &&
        (!parsedPhilosophy.mediaUrl ||
          parsedPhilosophy.mediaUrl === "/images/brand/philosophy-living-detail.webp" ||
          parsedPhilosophy.mediaUrl === "/videos/philosophy-living-experience.mp4" ||
          /youtube\.com|youtu\.be/i.test(parsedPhilosophy.mediaUrl));
      return applyDefaultPhilosophy
        ? defaults.philosophy
        : {
            ...defaults.philosophy,
            ...parsedPhilosophy
          };
    })(),
    homeProfile: { ...defaults.homeProfile, ...(parsed.homeProfile || {}) },
    galleryPage: catalogUpToDate
      ? {
          ...defaults.galleryPage,
          ...(parsed.galleryPage || {})
        }
      : defaults.galleryPage,
    aboutPage: { ...defaults.aboutPage, ...(parsed.aboutPage || {}) },
    contactInfo: { ...defaults.contactInfo, ...(parsed.contactInfo || {}) },
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : []
  };
  return sanitizeContentUrls(merged, defaults);
}

function loadSavedContent() {
  const defaults = buildDefaultContent();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(defaults, parsed);
  } catch {
    return defaults;
  }
}

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(loadSavedContent);
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      setStorageWarning("");
    } catch {
      setStorageWarning(
        "Browser storage is nearly full. Remove unused uploaded media or use image/video URLs and Export JSON backup."
      );
    }
  }, [content]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        setContent(loadSavedContent());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSection = useCallback((sectionKey, valueOrUpdater) => {
    setContent((prev) => ({
      ...prev,
      [sectionKey]:
        typeof valueOrUpdater === "function"
          ? valueOrUpdater(prev[sectionKey], prev)
          : valueOrUpdater
    }));
  }, []);

  const resetAllContent = useCallback(() => {
    const fresh = buildDefaultContent();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage clear restriction
    }
    setContent(fresh);
    setStorageWarning("");
  }, []);

  const importContent = useCallback((incoming) => {
    if (!incoming || typeof incoming !== "object") return false;
    const defaults = buildDefaultContent();
    const merged = {
      ...defaults,
      ...incoming,
      philosophy: { ...defaults.philosophy, ...(incoming.philosophy || {}) },
      homeProfile: { ...defaults.homeProfile, ...(incoming.homeProfile || {}) },
      aboutPage: { ...defaults.aboutPage, ...(incoming.aboutPage || {}) },
      galleryPage: { ...defaults.galleryPage, ...(incoming.galleryPage || {}) },
      contactInfo: { ...defaults.contactInfo, ...(incoming.contactInfo || {}) },
      enquiries: Array.isArray(incoming.enquiries) ? incoming.enquiries : []
    };
    setContent(sanitizeContentUrls(merged, defaults));
    return true;
  }, []);

  const addEnquiry = useCallback((entry) => {
    const record = {
      id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: String(entry?.name || "").trim().slice(0, 120),
      phone: String(entry?.phone || "").trim().slice(0, 24),
      email: String(entry?.email || "").trim().slice(0, 120),
      category: String(entry?.category || "General").trim().slice(0, 80) || "General",
      message: String(entry?.message || "").trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
      status: "unread"
    };
    setContent((prev) => ({
      ...prev,
      enquiries: [record, ...(Array.isArray(prev.enquiries) ? prev.enquiries : [])].slice(0, 100)
    }));
    if (isApiConfigured()) {
      apiRequest("/api/enquiries", {
        method: "POST",
        body: {
          name: record.name,
          phone: record.phone,
          email: record.email,
          category: record.category,
          message: record.message,
          source: "contact"
        }
      }).catch(() => {});
    }
    return record;
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        storageWarning,
        updateSection,
        resetAllContent,
        importContent,
        addEnquiry
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error("useSiteContent must be used inside SiteContentProvider");
  }
  return ctx;
}
