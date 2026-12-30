import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import AddToProjectButton from "../components/products/AddToProjectButton";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { getBrandIdsForProduct } from "../utils/brandCatalog";
import { scoreFuzzyMatch } from "../utils/fuzzySearch";
import { useSiteContent } from "../context/SiteContentContext";
import { useUserEngagement } from "../context/UserEngagementContext";

const BEST_SELLER_IDS = new Set([
  "ceiling-fan",
  "bldc-ceiling-fan",
  "mixer-grinder",
  "induction-cooktop",
  "modular-switch",
  "led-batten-light",
  "led-panel-light",
  "mcb-circuit-breaker"
]);

export default function Products() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const brandSlug = searchParams.get("brand") || "all";
  const urlCategory = searchParams.get("category") || "all";
  const urlQuery = (searchParams.get("q") || "").trim();
  const onlyLiked = searchParams.get("liked") === "1";
  const onlyBest = searchParams.get("best") === "1";

  const [activeCategory, setActiveCategory] = useState(urlCategory);

  useEffect(() => {
    setActiveCategory(urlCategory);
  }, [urlCategory]);
  const reducedMotion = useReducedMotion();
  const { content } = useSiteContent();
  const { isLiked, toggleLike } = useUserEngagement();
  const productsList = content.products || [];
  const brandsList = content.brands || [];

  const publishedProducts = productsList.filter((p) => p.status === "published");
  const categories = Array.from(
    new Map(
      publishedProducts.map((p) => [p.category, { id: p.category, title: p.categoryLabel }])
    ).values()
  ).map((cat, idx) => ({
    ...cat,
    index: String(idx + 1).padStart(2, "0")
  }));
  const bestSellerProducts = publishedProducts.filter((p) => BEST_SELLER_IDS.has(p.id));
  const bestSellerCategories = Array.from(
    new Map(
      bestSellerProducts.map((p) => [p.category, { id: p.category, title: p.categoryLabel }])
    ).values()
  ).map((cat, idx) => ({
    ...cat,
    index: String(idx + 1).padStart(2, "0")
  }));
  const displayCategories = onlyBest ? bestSellerCategories : categories;
  const heroMosaicProducts = bestSellerProducts.slice(0, 3);
  const trustedBrands = brandsList.filter((b) => !b.isLogoPlaceholder).slice(0, 8);

  const activeBrand = brandsList.find((b) => b.slug === brandSlug) || null;

  const productMatchesBrand = (product, brand) =>
    !brand ||
    product.brandId === brand.id ||
    product.manufacturer?.toLowerCase() === brand.name.toLowerCase() ||
    getBrandIdsForProduct(product).includes(brand.id);

  const filteredProducts = publishedProducts
    .map((p) => {
      const matchesCategory = activeCategory === "all" || p.category === activeCategory;
      const queryScore = urlQuery
        ? scoreFuzzyMatch(urlQuery, [
            p.name,
            p.categoryLabel,
            p.tagline,
            p.description,
            p.manufacturer,
            p.modelNumber || ""
          ])
        : 1;
      const matchesLiked = !onlyLiked || isLiked(p.id);
      const matchesBest = !onlyBest || BEST_SELLER_IDS.has(p.id);
      const ok = matchesCategory && queryScore > 0 && matchesLiked && matchesBest && productMatchesBrand(p, activeBrand);
      return ok ? { product: p, queryScore } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (urlQuery ? b.queryScore - a.queryScore : 0))
    .map((entry) => entry.product);

  useScrollAnimation(pageRef, (gsapInstance) => {
    const introTl = gsapInstance.timeline({ defaults: { ease: "power2.out" } });
    if (pageRef.current?.querySelector(".prod-hero-eyebrow")) {
      introTl.from(".prod-hero-eyebrow", { y: 16, opacity: 0, duration: 0.7 });
    }
    introTl
      .from(".prod-hero-title", { y: 34, opacity: 0, duration: 0.9 }, "-=0.35")
      .from(".prod-hero-lead", { y: 18, opacity: 0, duration: 0.75 }, "-=0.55")
      .from(".prod-filter-btn", { y: 14, opacity: 0, duration: 0.6, stagger: 0.05 }, "-=0.45");
  });

  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".product-showcase-card");
    if (!cards.length) return;
    gsap.killTweensOf(cards);
    gsap.fromTo(
      cards,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: "power2.out", clearProps: "opacity,transform" }
    );
  }, [activeCategory, brandSlug, reducedMotion]);

  const selectBrand = (slug) => {
    const nextBrand = slug === "all" ? null : brandsList.find((b) => b.slug === slug) || null;
    if (
      nextBrand &&
      activeCategory !== "all" &&
      !publishedProducts.some((p) => p.category === activeCategory && productMatchesBrand(p, nextBrand))
    ) {
      setActiveCategory("all");
    }

    const next = new URLSearchParams(searchParams);
    if (slug === "all") {
      next.delete("brand");
    } else {
      next.set("brand", slug);
    }
    if (onlyBest) {
      next.set("best", "1");
    }
    setSearchParams(next, { preventScrollReset: true });
  };

  const selectCategory = (catId) => {
    setActiveCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === "all") {
      next.delete("category");
    } else {
      next.set("category", catId);
    }
    if (
      activeBrand &&
      catId !== "all" &&
      !publishedProducts.some((p) => p.category === catId && productMatchesBrand(p, activeBrand))
    ) {
      next.delete("brand");
    }
    if (onlyBest) {
      next.set("best", "1");
    }
    setSearchParams(next, { preventScrollReset: true });
  };

  const resetAllFilters = () => {
    setActiveCategory("all");
    if (onlyBest) {
      setSearchParams({ best: "1" }, { preventScrollReset: true });
    } else {
      setSearchParams({}, { preventScrollReset: true });
    }
  };

  const whatsappDigits =
    String(content.contactInfo?.whatsapp || "918055164447").replace(/\D/g, "") || "918055164447";

  return (
    <PageTransition>
      <div ref={pageRef}>
        {onlyLiked ? (
          <section className="ds-section section--light liked-only-section">
            <div className="ds-container">
              <div className="liked-only-header">
                <div>
                  <SectionHeading as="h1" variant="section" style={{ marginBottom: "8px" }}>
                    LIKED PRODUCTS ({filteredProducts.length}).
                  </SectionHeading>
                  <p className="type-body" style={{ color: "#4b5563" }}>
                    Your saved products — message our owner directly on WhatsApp for pricing, availability, or bulk orders.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="product-tab-pill-btn"
                  onClick={() => setActiveCategory("all")}
                >
                  Browse All Products
                </Link>
              </div>
            </div>
          </section>
        ) : onlyBest ? (
          <section
            className="collections-intro section--dark"
            style={{ paddingTop: "148px", paddingBottom: "48px" }}
          >
            <div className="ds-container">
              <div className="liked-only-header" style={{ alignItems: "flex-end", gap: "24px" }}>
                <div>
                  <Eyebrow>Customer Favourites</Eyebrow>
                  <SectionHeading as="h1" variant="section" style={{ marginTop: "12px", marginBottom: "10px" }}>
                    BEST SELLING PRODUCTS.
                  </SectionHeading>
                  <p className="type-body type-body--primary" style={{ maxWidth: "600px" }}>
                    Our most popular and frequently chosen ceiling fans, lighting, switches, and home appliances at Star Marketing.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="product-tab-pill-btn"
                  style={{
                    color: "#f6f4ef",
                    borderColor: "rgba(246, 244, 239, 0.28)",
                    backgroundColor: "transparent"
                  }}
                  onClick={() => setActiveCategory("all")}
                >
                  View All Products
                </Link>
              </div>
            </div>
          </section>
        ) : (
          /* Pure Dark Obsidian Header */
          <section className="collections-intro section--dark">
            <div className="ds-container collections-intro__inner">
              {activeBrand ? (
                <div className="prod-hero-eyebrow">
                  <Eyebrow>{`Brand Showcase · ${activeBrand.name}`}</Eyebrow>
                </div>
              ) : null}
              <SectionHeading
                as="h1"
                variant="collection"
                className="prod-hero-title"
                style={{ marginTop: activeBrand ? "20px" : "0px", marginBottom: "20px" }}
              >
                {activeBrand
                  ? `${activeBrand.name.toUpperCase()} PRODUCTS.`
                  : "PRODUCTS."}
              </SectionHeading>
              <p className="type-body type-body--primary prod-hero-lead">
                {activeBrand
                  ? activeBrand.summary
                  : "Explore every curated ceiling fan, architectural tube light, decorative luminaire, and home appliance in our showcase."}
              </p>

              {/* Category Filter Controls */}
              <div className="collections-jump-bar" role="tablist" aria-label="Filter products by category">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === "all"}
                  className={`col-jump-pill prod-filter-btn ${activeCategory === "all" ? "is-active" : ""}`}
                  onClick={() => selectCategory("all")}
                >
                  <span className="col-jump-pill__idx">00</span>
                  <span>All Products</span>
                </button>
                {displayCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`col-jump-pill prod-filter-btn ${activeCategory === cat.id ? "is-active" : ""}`}
                    onClick={() => selectCategory(cat.id)}
                  >
                    <span className="col-jump-pill__idx">{cat.index}</span>
                    <span>{cat.title}</span>
                  </button>
                ))}
              </div>

              {/* Brand Filter Strip */}
              <div className="products-brand-strip" aria-label="Filter by electrical brand">
                <button
                  type="button"
                  className={`brand-filter-chip ${!activeBrand ? "is-active" : ""}`}
                  onClick={() => selectBrand("all")}
                >
                  All Brands
                </button>
                {brandsList.map((brand) => (
                  <button
                    key={brand.id}
                    type="button"
                    className={`brand-filter-chip ${activeBrand?.slug === brand.slug ? "is-active" : ""}`}
                    onClick={() => selectBrand(brand.slug)}
                  >
                    {brand.name}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Warm Ivory Editorial Products Showcase */}
        <section
          className="ds-section section--light"
          style={{
            paddingTop: onlyLiked ? "24px" : undefined
          }}
        >
          <div className="ds-container">
            {!onlyLiked && !onlyBest ? (
              <div className="products-results-bar">
              <span>
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
                {activeCategory !== "all"
                  ? ` in ${categories.find((c) => c.id === activeCategory)?.title || activeCategory}`
                  : ""}
                {activeBrand ? ` · ${activeBrand.name}` : ""}
                {urlQuery ? ` · Matching "${urlQuery}"` : ""}
              </span>
              {(activeCategory !== "all" || activeBrand || urlQuery) ? (
                <button
                  type="button"
                  className="products-results-reset"
                  onClick={resetAllFilters}
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
            ) : null}

            {filteredProducts.length ? (
              onlyBest ? (
                <div ref={gridRef} className="best-editorial-grid">
                  {filteredProducts.map((product, idx) => {
                    const liked = isLiked(product.id);
                    const isFeatured = idx === 0 && filteredProducts.length > 1;
                    return (
                      <article
                        key={product.id}
                        className={`product-showcase-card best-card ${isFeatured ? "best-card--featured" : ""}`}
                      >
                        <div className="product-card-media-wrap best-card__media">
                          <Link
                            to={`/products/${product.slug}`}
                            className="exhibition-media-link"
                            aria-label={`Explore ${product.name}`}
                          >
                            <div className={`exhibition-media-curtain ${isFeatured ? "best-card__ratio-featured" : "ratio-4x5"}`}>
                              <img
                                src={product.images.hero}
                                alt={product.name}
                                className="cover-img exhibition-img"
                                loading={idx < 2 ? "eager" : "lazy"}
                              />
                            </div>
                          </Link>
                          <button
                            type="button"
                            className={`product-like-btn ${liked ? "is-liked" : ""}`}
                            aria-pressed={liked}
                            aria-label={liked ? `Unlike ${product.name}` : `Like ${product.name}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleLike(product.id);
                            }}
                          >
                            <svg viewBox="0 0 24 24" width="18" height="18" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </button>
                        </div>

                        <div className="best-card__body">
                          <div className="best-card__meta">
                            <span className="product-showcase-card__cat">{product.categoryLabel}</span>
                            {product.manufacturer ? (
                              <span className="best-card__brand">{product.manufacturer}</span>
                            ) : null}
                          </div>
                          <h2 className="best-card__title">
                            <Link to={`/products/${product.slug}`}>{product.name}</Link>
                          </h2>
                          <p className="best-card__tagline">{product.tagline}</p>

                          <div className="best-card__actions">
                            <Link to={`/products/${product.slug}`} className="best-card__explore">
                              Explore Product <span aria-hidden="true">→</span>
                            </Link>
                            <a
                              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                                `Hello Star Marketing, I would like to enquire about ${product.name}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="best-card__wa"
                              aria-label={`Enquire about ${product.name} on WhatsApp`}
                              title="Enquire on WhatsApp"
                            >
                              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.72.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
                              </svg>
                              <span>Enquire</span>
                            </a>
                          </div>
                          <AddToProjectButton product={product} variant="card" />
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div ref={gridRef} className="products-exhibition-grid">
                {filteredProducts.map((product) => {
                  const liked = isLiked(product.id);
                  return (
                    <article key={product.id} className="product-showcase-card">
                      <div className="product-card-media-wrap">
                        <Link
                          to={`/products/${product.slug}`}
                          className="exhibition-media-link"
                          aria-label={`View ${product.name}`}
                        >
                          <div className="exhibition-media-curtain ratio-4x5">
                            <img
                              src={product.images.hero}
                              alt={product.name}
                              className="cover-img exhibition-img"
                              loading="lazy"
                            />
                          </div>
                        </Link>
                        <button
                          type="button"
                          className={`product-like-btn ${liked ? "is-liked" : ""}`}
                          aria-pressed={liked}
                          aria-label={liked ? `Unlike ${product.name}` : `Like ${product.name}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleLike(product.id);
                          }}
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>

                      <div className="product-showcase-card__body">
                        <div className="liked-card-header-row">
                          <div>
                            <div className="product-showcase-card__cat">{product.categoryLabel}</div>
                            <h2 className="product-showcase-card__title">
                              <Link to={`/products/${product.slug}`}>{product.name}</Link>
                            </h2>
                          </div>
                          {onlyLiked ? (
                            <a
                              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                                `Hello Star Marketing, I liked ${product.name} and would like pricing and availability details.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="liked-wa-circle-btn"
                              aria-label={`Enquire about ${product.name} on WhatsApp`}
                              title="Enquire on WhatsApp"
                            >
                              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.72.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
                              </svg>
                            </a>
                          ) : null}
                        </div>
                        <p className="type-body" style={{ fontSize: "15px", flex: 1 }}>
                          {product.tagline}
                        </p>

                        {product.finishes?.length ? (
                          <div className="product-showcase-card__swatches" aria-label="Available finishes">
                            {product.finishes.map((f) =>
                              f.color ? (
                                <span
                                  key={f.id}
                                  className="product-showcase-card__dot"
                                  title={f.name}
                                  style={{ backgroundColor: f.color }}
                                />
                              ) : null
                            )}
                          </div>
                        ) : null}
                        <AddToProjectButton product={product} variant="card" />
                      </div>
                    </article>
                  );
                })}
              </div>
              )
            ) : (
              <div className="brand-listing-fallback">
                {activeBrand?.logo && !activeBrand.isLogoPlaceholder ? (
                  <img
                    src={activeBrand.logo}
                    alt={`${activeBrand.name} logo`}
                    className={`brand-listing-fallback__logo ${activeBrand.blendMultiply ? "brand-showcase-item__logo--multiply" : ""} ${activeBrand.outlineContrast ? "brand-showcase-item__logo--contrast" : ""} ${activeBrand.invertForLight ? "brand-showcase-item__logo--invert" : ""}`.trim()}
                  />
                ) : null}
                <Eyebrow>{activeBrand ? `${activeBrand.name} Portfolio` : "Product Catalog"}</Eyebrow>
                <SectionHeading variant="product" style={{ marginTop: "14px", marginBottom: "16px" }}>
                  {activeBrand
                    ? `${activeBrand.name} Models Available Upon Enquiry.`
                    : "Explore Our Curated Exhibition."}
                </SectionHeading>
                <p className="type-body type-body--primary" style={{ margin: "0 auto 28px", textAlign: "center" }}>
                  {activeBrand
                    ? `We supply verified ${activeBrand.name} products across ${activeBrand.categories.join(", ")}. Individual model catalog entries will appear here once finalized—reach out for current models and availability.`
                    : "No products match the selected filter."}
                </p>
                <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", justifyContent: "center" }}>
                  <Button
                    to={`/contact?category=${encodeURIComponent(activeBrand?.name || "Electrical Products")}`}
                    arrow="↗"
                  >
                    Enquire About {activeBrand?.name || "Products"}
                  </Button>
                  <Button
                    onClick={resetAllFilters}
                    variant="text"
                    arrow="↗"
                  >
                    View All Curated Pieces
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {onlyBest && trustedBrands.length ? (
          <section className="ds-section section--white best-brands-section" aria-label="Brands We Trust">
            <div className="ds-container">
              <div className="best-brands-head">
                <div>
                  <Eyebrow>Partner Portfolio</Eyebrow>
                  <SectionHeading variant="section" style={{ marginTop: "12px", marginBottom: "10px" }}>
                    BRANDS WE TRUST.
                  </SectionHeading>
                  <p className="type-body" style={{ maxWidth: "520px" }}>
                    Explore dependable names in electricals, lighting and home appliances.
                  </p>
                </div>
                <Link to="/brands" className="best-card__explore">
                  View All Partner Brands <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="best-brands-grid">
                {trustedBrands.map((brand) => (
                  <Link
                    key={brand.id}
                    to={`/brands/${brand.slug}`}
                    className="best-brand-tile"
                    aria-label={brand.name}
                  >
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className={`best-brand-tile__logo ${brand.blendMultiply ? "brand-showcase-item__logo--multiply" : ""} ${brand.outlineContrast ? "brand-showcase-item__logo--contrast" : ""} ${brand.invertForLight ? "brand-showcase-item__logo--invert" : ""}`.trim()}
                      loading="lazy"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {onlyBest ? (
          <section className="ds-section section--dark best-closing-cta" aria-label="Enquire with Star Marketing">
            <div className="ds-container best-closing-cta__inner">
              <div>
                <Eyebrow>Showroom &amp; Project Guidance</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "14px", marginBottom: "14px" }}>
                  LOOKING FOR SOMETHING SPECIFIC?
                </SectionHeading>
                <p className="type-body type-body--primary" style={{ maxWidth: "560px" }}>
                  Our team can help you find the right products for your home, project or business.
                </p>
              </div>
              <div className="best-closing-cta__actions">
                <Button to="/contact" arrow="↗">
                  ENQUIRE WITH STAR MARKETING
                </Button>
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    "Hello Star Marketing, I need guidance choosing products for my home or project."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="best-closing-cta__wa"
                >
                  Chat on WhatsApp ↗
                </a>
              </div>
            </div>
          </section>
        ) : (
          <FinalCTA />
        )}
      </div>
    </PageTransition>
  );
}
