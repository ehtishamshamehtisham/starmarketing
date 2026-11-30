import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import FinalCTA from "../components/home/FinalCTA";
import productsData from "../data/products.json";
import collectionsData from "../data/collections.json";
import brandsData from "../data/brands.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useReducedMotion } from "../hooks/useReducedMotion";

export default function Products() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const brandSlug = searchParams.get("brand") || "all";

  const [activeCategory, setActiveCategory] = useState("all");
  const reducedMotion = useReducedMotion();

  const publishedProducts = productsData.products.filter((p) => p.status === "published");
  const categories = collectionsData.collections.filter((c) => c.status === "published");
  const activeBrand = brandsData.brands.find((b) => b.slug === brandSlug) || null;

  const filteredProducts = publishedProducts.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesBrand = !activeBrand || p.brandId === activeBrand.id || p.manufacturer?.toLowerCase() === activeBrand.name.toLowerCase();
    return matchesCategory && matchesBrand;
  });

  useScrollAnimation(pageRef, (gsapInstance) => {
    const introTl = gsapInstance.timeline({ defaults: { ease: "power2.out" } });
    introTl
      .from(".prod-hero-eyebrow", { y: 16, opacity: 0, duration: 0.7 })
      .from(".prod-hero-title", { y: 34, opacity: 0, duration: 0.9 }, "-=0.45")
      .from(".prod-hero-lead", { y: 18, opacity: 0, duration: 0.75 }, "-=0.55")
      .from(".prod-filter-btn", { y: 14, opacity: 0, duration: 0.6, stagger: 0.05 }, "-=0.45");
  });

  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".product-showcase-card");
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: "power2.out" }
    );
  }, [activeCategory, brandSlug, reducedMotion]);

  const selectBrand = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === "all") {
      next.delete("brand");
    } else {
      next.set("brand", slug);
    }
    setSearchParams(next);
  };

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Pure Dark Obsidian Header */}
        <section className="collections-intro section--dark">
          <div className="ds-container collections-intro__inner">
            <div className="prod-hero-eyebrow">
              <Eyebrow>{activeBrand ? `Brand Showcase · ${activeBrand.name}` : "Curated Portfolio"}</Eyebrow>
            </div>
            <SectionHeading as="h1" variant="collection" className="prod-hero-title" style={{ marginTop: "20px", marginBottom: "20px" }}>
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
                onClick={() => setActiveCategory("all")}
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
                  onClick={() => setActiveCategory(cat.id)}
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
              {brandsData.brands.map((brand) => (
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
                      <h2 className="product-showcase-card__title">{product.name}</h2>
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

                      <div style={{ paddingTop: "14px", borderTop: "1px solid var(--border-light)" }}>
                        <Button to={`/products/${product.slug}`} variant="text" arrow="↗">
                          Discover Product
                        </Button>
                      </div>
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
