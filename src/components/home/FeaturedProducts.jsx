import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import { useSiteContent } from "../../context/SiteContentContext";
import { useUserEngagement } from "../../context/UserEngagementContext";
import { getBrandsForProduct } from "../../utils/brandCatalog";
import AddToProjectButton from "../products/AddToProjectButton";

const DIVERSE_CATEGORY_ORDER = [
  "ceiling-fans",
  "led-lighting",
  "decorative-lighting",
  "modular-switches",
  "home-appliances",
  "electrical-accessories",
  "switchgear",
  "fans-air"
];

const FEATURED_PREFERRED_IDS = new Set([
  "bldc-ceiling-fan",
  "ceiling-fan",
  "led-panel-light",
  "led-batten-light",
  "decorative-ceiling-light",
  "modular-switch",
  "smart-modular-switch",
  "mixer-grinder",
  "dry-iron",
  "cable-electrical-wire",
  "mcb-circuit-breaker",
  "bldc-table-fan"
]);

function selectDiverseProducts(publishedProducts) {
  const buckets = new Map();
  for (const cat of DIVERSE_CATEGORY_ORDER) {
    buckets.set(cat, []);
  }

  const sorted = [...publishedProducts].sort((a, b) => {
    const aPref = FEATURED_PREFERRED_IDS.has(a.id) ? 0 : 1;
    const bPref = FEATURED_PREFERRED_IDS.has(b.id) ? 0 : 1;
    return aPref - bPref;
  });

  for (const product of sorted) {
    const cat = product.category || "other";
    if (!buckets.has(cat)) buckets.set(cat, []);
    buckets.get(cat).push(product);
  }

  const ordered = [];
  let added = true;
  while (added && ordered.length < 16) {
    added = false;
    for (const [, list] of buckets.entries()) {
      if (list.length > 0 && ordered.length < 16) {
        ordered.push(list.shift());
        added = true;
      }
    }
  }
  return ordered;
}

export default function FeaturedProducts() {
  const { content } = useSiteContent();
  const { isLiked, toggleLike } = useUserEngagement();
  const [page, setPage] = useState(0);

  const publishedProducts = useMemo(
    () => (content.products || []).filter((p) => p && p.status === "published"),
    [content.products]
  );
  const brandsList = content.brands || [];
  const curatedPool = useMemo(() => selectDiverseProducts(publishedProducts), [publishedProducts]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(curatedPool.length / pageSize));
  const safePage = page < totalPages ? page : 0;
  const visibleProducts = curatedPool.slice(safePage * pageSize, safePage * pageSize + pageSize);

  if (!visibleProducts.length) return null;

  return (
    <section
      className="ds-section section--light section--white featured-products-section"
      aria-label="Featured Products"
    >
      <div className="ds-container">
        <div className="featured-products-header">
          <div className="featured-products-header__copy">
            <RevealText>
              <div className="featured-products-label">EXPLORE OUR COLLECTION</div>
              <SectionHeading variant="section" style={{ marginBottom: "12px" }}>
                Discover Products That Power Your Space
              </SectionHeading>
              <p className="type-body featured-products-subtitle">
                Explore quality electrical products from trusted brands, available at Star Marketing, Hyderabad.
              </p>
            </RevealText>
          </div>

          <div className="featured-products-header__actions">
            {totalPages > 1 ? (
              <div className="featured-products-pager" role="group" aria-label="Featured products pagination">
                <button
                  type="button"
                  className="featured-pager-btn"
                  aria-label="Previous featured products"
                  onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                >
                  ←
                </button>
                <span className="featured-pager-count">
                  {safePage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  className="featured-pager-btn"
                  aria-label="Next featured products"
                  onClick={() => setPage((p) => (p + 1) % totalPages)}
                >
                  →
                </button>
              </div>
            ) : null}

            <Link to="/products" className="featured-view-all-btn">
              View All Products ↗
            </Link>
          </div>
        </div>

        <div className="featured-products-grid">
          {visibleProducts.map((product) => {
            const liked = isLiked(product.id);
            const brandNames = getBrandsForProduct(product, brandsList)
              .slice(0, 3)
              .map((b) => b.name)
              .join(" · ");

            return (
              <article key={product.id} className="product-showcase-card featured-product-card">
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
                    aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleLike(product.id);
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </div>

                <div className="product-showcase-card__body featured-product-card__body">
                  <div className="product-showcase-card__cat">{product.categoryLabel}</div>
                  <h3 className="product-showcase-card__title featured-product-card__title">
                    <Link to={`/products/${product.slug}`}>{product.name}</Link>
                  </h3>
                  {brandNames || product.manufacturer ? (
                    <p className="featured-product-card__brands">
                      {brandNames || product.manufacturer}
                    </p>
                  ) : null}

                  <div className="featured-product-card__actions">
                    <Link
                      to={`/products/${product.slug}`}
                      className="featured-product-view-btn"
                      aria-label={`View details for ${product.name}`}
                    >
                      View Details ↗
                    </Link>
                  </div>
                  <AddToProjectButton product={product} variant="card" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
