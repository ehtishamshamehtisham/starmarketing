import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { getBrandIdsForProduct } from "../utils/brandCatalog";
import { useSiteContent } from "../context/SiteContentContext";

export default function Products() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const brandSlug = searchParams.get("brand") || "all";
  const urlQuery = (searchParams.get("q") || "").trim();

  const [activeCategory, setActiveCategory] = useState("all");
  const reducedMotion = useReducedMotion();
  const { content } = useSiteContent();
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
  const activeBrand = brandsList.find((b) => b.slug === brandSlug) || null;

  const productMatchesBrand = (product, brand) =>
    !brand ||
    product.brandId === brand.id ||
    product.manufacturer?.toLowerCase() === brand.name.toLowerCase() ||
    getBrandIdsForProduct(product).includes(brand.id);

  const filteredProducts = publishedProducts.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesQuery =
      !urlQuery ||
      `${p.name} ${p.categoryLabel} ${p.tagline} ${p.description} ${p.manufacturer}`
        .toLowerCase()
        .includes(urlQuery.toLowerCase());
    return matchesCategory && matchesQuery && productMatchesBrand(p, activeBrand);
  });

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
    setSearchParams(next, { preventScrollReset: true });
  };

  const selectCategory = (catId) => {
    setActiveCategory(catId);
    if (
      activeBrand &&
      catId !== "all" &&
      !publishedProducts.some((p) => p.category === catId && productMatchesBrand(p, activeBrand))
    ) {
      const next = new URLSearchParams(searchParams);
      next.delete("brand");
      setSearchParams(next, { preventScrollReset: true });
    }
  };

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Pure Dark Obsidian Header */}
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
              {activeBrand ? `${activeBrand.name.toUpperCase()} PRODUCTS.` : "PRODUCTS."}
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
              {categories.map((cat) => (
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

        {/* Warm Ivory Editorial Products Showcase */}
        <section className="ds-section section--light">
          <div className="ds-container">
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
                  onClick={() => {
                    setActiveCategory("all");
                    setSearchParams({}, { preventScrollReset: true });
                  }}
                >
                  Clear Filters
                </button>
              ) : null}
            </div>

            {filteredProducts.length ? (
              <div ref={gridRef} className="products-exhibition-grid">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="product-showcase-card">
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

                    <div className="product-showcase-card__body">
                      <div className="product-showcase-card__cat">{product.categoryLabel}</div>
                      <h2 className="product-showcase-card__title">
                        <Link to={`/products/${product.slug}`}>{product.name}</Link>
                      </h2>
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
                    </div>
                  </article>
                ))}
              </div>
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
                    onClick={() => {
                      setActiveCategory("all");
                      selectBrand("all");
                    }}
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

        <FinalCTA />
      </div>
    </PageTransition>
  );
}
