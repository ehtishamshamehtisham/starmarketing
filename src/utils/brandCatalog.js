import brandsData from "../data/brands.json";
import productsData from "../data/products.json";

export const BRAND_IDS_BY_SLUG = {
  "ceiling-fan": ["atomberg", "crompton", "havells", "orient", "usha", "luminous", "v-guard", "anchor"],
  "bldc-ceiling-fan": ["atomberg", "crompton", "havells", "orient", "usha", "luminous", "v-guard"],
  "bldc-table-fan": ["atomberg", "crompton", "havells", "orient", "usha", "luminous", "v-guard"],
  "exhaust-fan": ["crompton", "havells", "orient", "usha", "luminous", "v-guard", "anchor"],
  "pedestal-fan": ["crompton", "havells", "orient", "usha", "luminous", "v-guard"],
  "wall-fan": ["crompton", "havells", "orient", "usha", "luminous", "v-guard"],
  "led-panel-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm", "anchor"],
  "square-led-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm"],
  "led-cob-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm"],
  "led-spot-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm"],
  "led-tube-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "anchor"],
  "led-batten-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm", "anchor"],
  "decorative-ceiling-light": ["goldmedal", "gm", "philips", "wipro", "havells"],
  "decorative-pendant-light": ["goldmedal", "gm", "philips", "wipro", "havells"],
  "wall-light": ["goldmedal", "gm", "philips", "wipro", "havells"],
  "desk-lamp": ["philips", "wipro", "havells", "goldmedal", "gm"],
  "modular-switch": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro"],
  "modular-switch-socket": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro"],
  "smart-modular-switch": ["goldmedal", "gm", "anchor", "havells", "wipro"],
  "modular-switch-plate": ["goldmedal", "gm", "anchor", "penta", "havells"],
  "usb-modular-socket": ["goldmedal", "gm", "anchor", "havells", "wipro", "penta"],
  "ceiling-fan-regulator": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro"],
  "electronic-fan-regulator": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro"],
  "cable-electrical-wire": ["havells", "anchor", "goldmedal", "gm", "penta", "v-guard", "crompton"],
  "plug-top-3-pin-plug": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro", "v-guard"],
  "fan-capacitor": ["crompton", "havells", "anchor", "orient", "usha", "luminous", "v-guard"],
  "led-strip-light": ["philips", "wipro", "havells", "goldmedal", "gm", "crompton", "orient"],
  "led-flood-light": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "luminous"],
  "street-light": ["philips", "wipro", "havells", "crompton", "orient", "luminous"],
  "extension-board": ["goldmedal", "gm", "anchor", "havells", "wipro", "v-guard"],
  "spike-guard": ["goldmedal", "gm", "anchor", "havells", "wipro", "v-guard"],
  "mcb-circuit-breaker": ["havells", "anchor", "goldmedal", "gm", "penta", "luminous", "v-guard"],
  "mccb-3-pole": ["havells", "anchor", "goldmedal", "gm", "luminous", "v-guard"],
  "din-rail-isolator-4p": ["havells", "anchor", "goldmedal", "gm", "penta", "luminous", "v-guard"],
  "mcb-single-pole": ["havells", "anchor", "goldmedal", "gm", "penta", "luminous", "v-guard"],
  "mcb-four-pole": ["havells", "anchor", "goldmedal", "gm", "penta", "luminous", "v-guard"],
  "mccb-heavy-frame": ["havells", "anchor", "goldmedal", "luminous", "v-guard"],
  "rechargeable-emergency-light": ["philips", "wipro", "havells", "crompton", "orient", "luminous", "goldmedal", "gm", "anchor"],
  "led-bulb": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm", "anchor"],
  "mixer-grinder": ["crompton", "usha", "havells", "orient", "unichef", "prestige", "eleenova", "philips"],
  "induction-cooktop": ["orient", "prestige", "usha", "havells", "crompton", "eleenova"],
  "voltage-stabilizer": ["v-guard", "luminous", "havells"],
  "electric-kettle": ["prestige", "havells", "crompton", "usha", "orient", "philips", "eleenova"],
  "dry-iron": ["crompton", "usha", "havells", "orient", "philips", "prestige", "v-guard", "eleenova"],
  "electric-rice-cooker": ["prestige", "usha", "crompton", "havells", "orient", "philips", "eleenova", "unichef"],
  "stainless-electric-rice-cooker": ["prestige", "usha", "crompton", "havells", "orient", "philips", "eleenova", "unichef"],
  "room-heater": ["usha", "havells", "crompton", "orient", "v-guard"]
};

export const BRAND_IDS_BY_CATEGORY = {
  "ceiling-fans": ["atomberg", "crompton", "havells", "orient", "usha", "luminous", "v-guard", "anchor"],
  "fans-air": ["atomberg", "crompton", "havells", "orient", "usha", "luminous", "v-guard", "anchor"],
  "led-lighting": ["philips", "wipro", "havells", "crompton", "orient", "goldmedal", "gm"],
  "decorative-lighting": ["goldmedal", "gm", "philips", "wipro", "havells"],
  "modular-switches": ["anchor", "goldmedal", "gm", "penta", "havells", "wipro"],
  switchgear: ["havells", "anchor", "goldmedal", "gm", "penta", "luminous", "v-guard"],
  "electrical-accessories": ["havells", "anchor", "goldmedal", "gm", "penta", "v-guard", "crompton"],
  "home-appliances": ["crompton", "usha", "havells", "orient", "v-guard", "prestige", "unichef", "eleenova"]
};

export const BRAND_SHOWCASE_IMAGES = {
  anchor: {
    lineup: "/images/brands-stage/anchor-bg.webp",
    featured: "/images/brands-stage/anchor-card.webp"
  },
  goldmedal: {
    lineup: "/images/brands-stage/goldmedal-bg.webp",
    featured: "/images/brands-stage/goldmedal-card.webp"
  },
  havells: {
    lineup: "/images/brands-stage/havells-bg.webp",
    featured: "/images/brands-stage/havells-card.webp"
  },
  atomberg: {
    lineup: "/images/brands-stage/atomberg-bg.webp",
    featured: "/images/brands-stage/atomberg-card.webp"
  },
  crompton: {
    lineup: "/images/brands-stage/crompton-bg.webp",
    featured: "/images/brands-stage/crompton-card.webp"
  },
  orient: {
    lineup: "/images/brands-stage/orient-bg.webp",
    featured: "/images/brands-stage/orient-card.webp"
  },
  usha: {
    lineup: "/images/brands-stage/usha-bg.webp",
    featured: "/images/brands-stage/usha-card.webp"
  },
  wipro: {
    lineup: "/images/brands-stage/wipro-bg.webp",
    featured: "/images/brands-stage/wipro-card.webp"
  },
  "v-guard": {
    lineup: "/images/hero-slides/vguard-designer-fans-hero.webp"
  },
  gm: {
    lineup: "/images/hero-slides/modular-switches-hero.webp"
  },
  penta: {
    lineup: "/images/hero-slides/electrical-essentials-hero.webp"
  },
  luminous: {
    lineup: "/images/hero-slides/showroom-spotlights-hero.webp"
  },
  philips: {
    lineup: "/images/hero-slides/led-collection-hero.webp"
  },
  prestige: {
    lineup: "/images/hero-slides/kitchen-appliances-hero.webp"
  },
  eleenova: {
    lineup: "/images/hero-slides/kitchen-appliances-hero.webp"
  },
  unichef: {
    lineup: "/images/hero-slides/kitchen-appliances-hero.webp"
  }
};

export function getBrandIdsForProduct(product) {
  return (
    product.brandIds ||
    BRAND_IDS_BY_SLUG[product.slug] ||
    BRAND_IDS_BY_CATEGORY[product.category] ||
    []
  );
}

export function getBrandsForProduct(product, allBrands = brandsData.brands) {
  const ids = getBrandIdsForProduct(product);
  return ids
    .map((id) => allBrands.find((b) => b.id === id))
    .filter(Boolean);
}

export function getProductsForBrand(brand, allProducts = productsData.products) {
  if (!brand) return [];
  return allProducts.filter((p) => {
    if (p.status !== "published") return false;
    if (p.brandId === brand.id || p.manufacturer?.toLowerCase() === brand.name.toLowerCase()) {
      return true;
    }
    return getBrandIdsForProduct(p).includes(brand.id);
  });
}

export function getSimilarProducts(currentProduct, limit = 4, allProducts = productsData.products) {
  const others = allProducts.filter(
    (p) => p.status === "published" && p.id !== currentProduct.id
  );
  const sameCategory = others.filter((p) => p.category === currentProduct.category);
  const remaining = others.filter((p) => p.category !== currentProduct.category);
  return [...sameCategory, ...remaining].slice(0, limit);
}
