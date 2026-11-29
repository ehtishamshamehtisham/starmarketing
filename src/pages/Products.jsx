import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import FinalCTA from "../components/home/FinalCTA";
import productsData from "../data/products.json";
import collectionsData from "../data/collections.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useReducedMotion } from "../hooks/useReducedMotion";

export default function Products() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const reducedMotion = useReducedMotion();

  const publishedProducts = productsData.products.filter((p) => p.status === "published");
  const categories = collectionsData.collections.filter((c) => c.status === "published");

  const filteredProducts =
    activeCategory === "all"
      ? publishedProducts
      : publishedProducts.filter((p) => p.category === activeCategory);

  useScrollAnimation(pageRef, (gsapInstance) => {
    const introTl = gsapInstance.timeline({ defaults: { ease: "power2.out" } });
    introTl
      .from(".prod-hero-eyebrow", { y: 16, opacity: 0, duration: 0.7 })
      .from(".prod-hero-title", { y: 34, opacity: 0, duration: 0.9 }, "-=0.45")
      .from(".prod-hero-lead", { y: 18, opacity: 0, duration: 0.75 }, "-=0.55")
      .from(".prod-filter-btn", { y: 14, opacity: 0, duration: 0.6, stagger: 0.06 }, "-=0.45");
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
  }, [activeCategory, reducedMotion]);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Pure Dark Obsidian Header */}
        <section className="collections-intro section--dark">
          <div className="ds-container collections-intro__inner">
            <div className="prod-hero-eyebrow">
              <Eyebrow>Curated Portfolio</Eyebrow>
            </div>
            <SectionHeading as="h1" variant="collection" className="prod-hero-title" style={{ marginTop: "20px", marginBottom: "20px" }}>
              PRODUCTS.
            </SectionHeading>
            <p className="type-body type-body--primary prod-hero-lead">
              Explore every curated ceiling fan, architectural tube light, decorative luminaire, and home appliance in our showcase.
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
          </div>
        </section>

        {/* Warm Ivory Editorial Products Showcase */}
        <section className="ds-section section--light">
          <div className="ds-container">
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
          </div>
        </section>

        <FinalCTA />
      </div>
    </PageTransition>
  );
}

