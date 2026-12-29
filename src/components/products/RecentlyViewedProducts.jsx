import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading";
import { useSiteContent } from "../../context/SiteContentContext";
import { useUserEngagement } from "../../context/UserEngagementContext";
import { getBrandsForProduct } from "../../utils/brandCatalog";

export default function RecentlyViewedProducts({ excludeId = null }) {
  const { content } = useSiteContent();
  const { recentlyViewedIds, isLiked, toggleLike } = useUserEngagement();

  const productsList = (content.products || []).filter((p) => p.status === "published");
  const brandsList = content.brands || [];

  const recentProducts = recentlyViewedIds
    .filter((id) => id && id !== excludeId)
    .map((id) => productsList.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 6);

  if (!recentProducts.length) return null;

  return (
    <section
      className="ds-section section--light section--white recently-viewed-section"
      aria-label="Recently Viewed Products"
    >
      <div className="ds-container">
        <div className="recently-viewed-header">
          <div>
            <SectionHeading variant="section" style={{ marginBottom: "8px" }}>
              RECENTLY VIEWED PRODUCTS.
            </SectionHeading>
            <p className="type-body" style={{ color: "#4b5563" }}>
              Products you explored recently — tap to revisit details.
            </p>
          </div>
          <Link to="/products" className="ds-btn ds-btn--text">
            <span className="ds-btn__label">View All Products</span>
            <span className="ds-btn__arrow" aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="recently-viewed-grid">
          {recentProducts.map((product) => {
            const liked = isLiked(product.id);
            const brandNames = getBrandsForProduct(product, brandsList)
              .slice(0, 3)
              .map((b) => b.name)
              .join(" · ");

            return (
              <article key={product.id} className="product-showcase-card recently-viewed-card">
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
                      width="18"
                      height="18"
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

                <div className="product-showcase-card__body recently-viewed-card__body">
                  <div className="product-showcase-card__cat">{product.categoryLabel}</div>
                  <h3 className="product-showcase-card__title">
                    <Link to={`/products/${product.slug}`}>{product.name}</Link>
                  </h3>
                  {brandNames || product.manufacturer ? (
                    <p className="recently-viewed-card__brands">
                      {brandNames || product.manufacturer}
                    </p>
                  ) : null}

                  <div className="recently-viewed-card__actions">
                    <Link to={`/products/${product.slug}`} className="recently-viewed-view-btn">
                      View Details ↗
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
