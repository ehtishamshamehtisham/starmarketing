const SAFE_DATA_MEDIA_RE =
  /^data:(image\/(png|jpeg|jpg|webp|gif)|video\/(mp4|webm|ogg));base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeSafeUrl(value, { allowDataMedia = false } = {}) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }

  if (allowDataMedia && SAFE_DATA_MEDIA_RE.test(raw)) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }

  return "";
}

export function sanitizeRoutePath(value, fallback = "") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("/") && !raw.startsWith("//") && !/[\r\n]/.test(raw)) {
    return raw;
  }
  return fallback;
}

export function sanitizeGoogleMapsUrl(value, fallback = "") {
  const safe = sanitizeSafeUrl(value);
  if (!safe) return fallback;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    const isMapsHost =
      host === "maps.google.com" ||
      host === "maps.app.goo.gl" ||
      host === "goo.gl" ||
      ((host === "www.google.com" || host === "google.com" || host === "www.google.co.in") &&
        (parsed.pathname.startsWith("/maps") || parsed.pathname === "/"));
    return isMapsHost ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeContentUrls(content, defaults) {
  if (!content || typeof content !== "object") return defaults;

  const sanitizeMedia = (val, fallback = "") =>
    sanitizeSafeUrl(val, { allowDataMedia: true }) || fallback;

  return {
    ...content,
    heroSlides: Array.isArray(content.heroSlides)
      ? content.heroSlides.map((slide, idx) => ({
          ...slide,
          image: sanitizeMedia(slide?.image, defaults.heroSlides?.[idx]?.image || "/images/hero-slides/star-marketing-hero-fan.webp"),
          mobileImage: sanitizeMedia(slide?.mobileImage, ""),
          video: sanitizeMedia(slide?.video, defaults.heroSlides?.[idx]?.video || ""),
          mobileVideo: sanitizeMedia(slide?.mobileVideo, defaults.heroSlides?.[idx]?.mobileVideo || "")
        }))
      : defaults.heroSlides,
    philosophy: {
      ...defaults.philosophy,
      ...(content.philosophy || {}),
      mediaUrl: sanitizeMedia(content.philosophy?.mediaUrl, defaults.philosophy.mediaUrl),
      posterUrl: sanitizeMedia(content.philosophy?.posterUrl, defaults.philosophy.posterUrl)
    },
    homeGallery: Array.isArray(content.homeGallery)
      ? content.homeGallery.map((item, idx) => ({
          ...item,
          image: sanitizeMedia(item?.image, defaults.homeGallery?.[idx]?.image || "/images/gallery/ceiling-fan-9x16.webp")
        }))
      : defaults.homeGallery,
    homeProfile: {
      ...defaults.homeProfile,
      ...(content.homeProfile || {}),
      portraitImage: sanitizeMedia(content.homeProfile?.portraitImage, defaults.homeProfile.portraitImage)
    },
    brands: Array.isArray(content.brands)
      ? content.brands.map((brand) => ({
          ...brand,
          logo: sanitizeMedia(brand?.logo, ""),
          lineupImage: sanitizeMedia(brand?.lineupImage, ""),
          route: sanitizeRoutePath(brand?.route, brand?.slug ? `/brands/${brand.slug}` : "/brands")
        }))
      : defaults.brands,
    products: Array.isArray(content.products)
      ? content.products.map((prod) => ({
          ...prod,
          images: {
            ...(prod?.images || {}),
            hero: sanitizeMedia(prod?.images?.hero, "/images/products/ceiling-fan.webp"),
            gallery: Array.isArray(prod?.images?.gallery)
              ? prod.images.gallery.map((img) => sanitizeMedia(img, "")).filter(Boolean)
              : [],
            details: Array.isArray(prod?.images?.details)
              ? prod.images.details.map((img) => sanitizeMedia(img, "")).filter(Boolean)
              : []
          },
          finishes: Array.isArray(prod?.finishes)
            ? prod.finishes.map((f) => ({
                ...f,
                image: sanitizeMedia(f?.image, "")
              }))
            : []
        }))
      : defaults.products,
    aboutPage: {
      ...defaults.aboutPage,
      ...(content.aboutPage || {}),
      portraitImage: sanitizeMedia(content.aboutPage?.portraitImage, defaults.aboutPage.portraitImage)
    },
    galleryPage: {
      ...defaults.galleryPage,
      ...(content.galleryPage || {}),
      mosaic: Array.isArray(content.galleryPage?.mosaic)
        ? content.galleryPage.mosaic.map((tile) => ({
            ...tile,
            src: sanitizeMedia(tile?.src, "/images/gallery/ceiling-fan-9x16.webp"),
            poster: sanitizeMedia(tile?.poster, "")
          }))
        : defaults.galleryPage.mosaic
    },
    contactInfo: {
      ...defaults.contactInfo,
      ...(content.contactInfo || {}),
      portraitImage: sanitizeMedia(content.contactInfo?.portraitImage, defaults.contactInfo.portraitImage),
      instagram: sanitizeSafeUrl(content.contactInfo?.instagram) || defaults.contactInfo.instagram,
      facebook: sanitizeSafeUrl(content.contactInfo?.facebook) || defaults.contactInfo.facebook,
      googleMapsUrl: sanitizeGoogleMapsUrl(content.contactInfo?.googleMapsUrl, defaults.contactInfo.googleMapsUrl),
      googleMapsLink: sanitizeGoogleMapsUrl(content.contactInfo?.googleMapsLink, defaults.contactInfo.googleMapsLink)
    },
    enquiries: Array.isArray(content.enquiries)
      ? content.enquiries.slice(0, 100).map((e) => ({
          ...e,
          name: String(e?.name || "").trim().slice(0, 120),
          phone: String(e?.phone || "").trim().slice(0, 24),
          email: String(e?.email || "").trim().slice(0, 120),
          category: String(e?.category || "General").trim().slice(0, 80),
          message: String(e?.message || "").trim().slice(0, 2000)
        }))
      : []
  };
}
