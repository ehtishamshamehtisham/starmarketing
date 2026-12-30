import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FinishSelector from "../components/products/FinishSelector";
import ProductEnquiry from "../components/products/ProductEnquiry";
import AddToProjectButton from "../components/products/AddToProjectButton";
import RecentlyViewedProducts from "../components/products/RecentlyViewedProducts";
import ProductFeatureStory from "../components/products/ProductFeatureStory";
import BrandLogoItem from "../components/brands/BrandLogoItem";
import NotFound from "./NotFound";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useSiteContent } from "../context/SiteContentContext";
import { useUserEngagement } from "../context/UserEngagementContext";
import { getBrandsForProduct, getSimilarProducts } from "../utils/brandCatalog";
import collectionsData from "../data/collections.json";
import { getProductFaqs } from "../data/faqData";
import FaqAccordion from "../components/common/FaqAccordion";

export default function ProductDetail() {
  const { slug } = useParams();
  const reducedMotion = useReducedMotion();
  const { content } = useSiteContent();
  const { isLiked, toggleLike, trackProductView } = useUserEngagement();
  const productsList = content.products || [];
  const brandsList = content.brands || [];
  const ownerDisplay = content.contactInfo?.ownerName || "M.A. Quader Siddiqui";

  const product = productsList.find(
    (p) => p.slug === slug && p.status === "published"
  );

  const [selectedFinish, setSelectedFinish] = useState(product?.finishes?.[0]?.id || "");
  const [activeInfoTab, setActiveInfoTab] = useState("description");
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    setSelectedFinish(product?.finishes?.[0]?.id || "");
    setActiveInfoTab("description");
    setDescExpanded(false);
    if (product?.id) {
      trackProductView(product.id);
    }
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [slug, product?.id, trackProductView]);

  useEffect(() => {
    if (reducedMotion) return;
    gsap.fromTo(
      ".finish-image",
      { opacity: 0 },
      { opacity: 1, duration: 0.45, ease: "power2.out" }
    );
  }, [selectedFinish, reducedMotion]);

  if (!product) return <NotFound />;

  const activeFinish =
    product.finishes?.find((f) => f.id === selectedFinish) || product.finishes?.[0];
  const heroImage = activeFinish?.image || product.images.hero;
  const availableBrands = getBrandsForProduct(product, brandsList);
  const similarProducts = getSimilarProducts(product, 4, productsList);
  const matchingCollection = collectionsData.collections.find(
    (c) => c.id === product.category && c.status === "published"
  );
  const whatsappDigits = String(content.contactInfo?.whatsapp || "918055164447").replace(/\D/g, "") || "918055164447";
  const whatsappSupportUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Hello Star Marketing, I need more details / 24/7 support regarding ${product.name}.`
  )}`;
  const productFaqs = getProductFaqs(product, availableBrands, content.contactInfo ? { contact: content.contactInfo } : { contact: { phone: "+91 80551 64447", address: "Renuka Complex, Syed Jung Ln, Troop Bazaar, Koti, Hyderabad, Telangana 500001" } });

  return (
    <PageTransition>
      {/* 01 · Product Overview Hero (Dark Obsidian) */}
      <section className="ds-section section--dark product-detail-hero">
        <div className="ds-container chapter-split product-detail-hero__grid">
          <div className="ratio-4x5 product-detail-hero__media">
            <img
              src={heroImage}
              alt={`${product.name} in ${activeFinish?.name || "standard finish"} — Star Marketing Hyderabad`}
              className="cover-img finish-image"
              loading="eager"
            />
          </div>

          <div className="product-detail-hero__info">
            <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/products">Products</Link>
              <span aria-hidden="true">/</span>
              <Link to={matchingCollection ? `/collections/${matchingCollection.slug}` : "/products"}>
                {product.categoryLabel}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{product.name}</span>
            </nav>

            <SectionHeading as="h1" variant="product" style={{ marginTop: "12px", marginBottom: "14px" }}>
              {product.name}
            </SectionHeading>

            <p className="type-subheading product-detail-hero__tagline">
              {product.tagline}
            </p>

            <p className="type-body type-body--primary product-detail-hero__desc">
              {product.description}
            </p>

            {(availableBrands.length || product.modelNumber) ? (
              <div className="product-detail-highlights">
                {availableBrands.length ? (
                  <div className="product-detail-highlight">
                    <div className="product-detail-highlight__title">Available Brands</div>
                    <p className="product-detail-highlight__copy">
                      {availableBrands.map((b) => b.name).join(" · ")}
                    </p>
                  </div>
                ) : null}
                {product.modelNumber ? (
                  <div className="product-detail-highlight">
                    <div className="product-detail-highlight__title">Model Numbers</div>
                    <p className="product-detail-highlight__copy">{product.modelNumber}</p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {product.finishes?.length > 1 ? (
              <div className="product-hero-finishes">
                <div className="product-detail-highlight__title" style={{ marginBottom: "10px" }}>
                  Finish Options
                </div>
                <FinishSelector
                  finishes={product.finishes}
                  selectedId={selectedFinish}
                  onSelect={setSelectedFinish}
                />
              </div>
            ) : null}

            <div className="product-detail-hero__cta">
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center", marginBottom: "16px" }}>
                <ProductEnquiry product={product} />
                <button
                  type="button"
                  className={`product-detail-like-btn ${isLiked(product.id) ? "is-liked" : ""}`}
                  aria-pressed={isLiked(product.id)}
                  onClick={() => toggleLike(product.id)}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill={isLiked(product.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>{isLiked(product.id) ? "Liked" : "Like"}</span>
                </button>
              </div>
              <AddToProjectButton product={product} variant="detail" showRoomPicker />
            </div>
          </div>
        </div>
      </section>

      {/* 01B · Product Tabs: Description, Available Brands & Refund Policy (White Canvas) */}
      <section className="ds-section section--light section--white product-info-tabs-section" aria-label="Product Information Tabs">
        <div className="ds-container">
          <div className="product-tabs-nav" role="tablist" aria-label="Product details tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activeInfoTab === "description"}
              className={`product-tab-btn ${activeInfoTab === "description" ? "is-active" : ""}`}
              onClick={() => setActiveInfoTab("description")}
            >
              DESCRIPTION
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeInfoTab === "brands"}
              className={`product-tab-btn ${activeInfoTab === "brands" ? "is-active" : ""}`}
              onClick={() => setActiveInfoTab("brands")}
            >
              AVAILABLE BRANDS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeInfoTab === "refund"}
              className={`product-tab-btn ${activeInfoTab === "refund" ? "is-active" : ""}`}
              onClick={() => setActiveInfoTab("refund")}
            >
              REFUND POLICY
            </button>
          </div>

          <div className="product-tab-panel" role="tabpanel">
            {activeInfoTab === "description" ? (
              <div className="product-tab-content product-tab-content--full">
                <div className="product-tab-eyebrow">
                  {product.name.toUpperCase()}
                  {product.modelNumber ? ` · ${product.modelNumber}` : ""}
                </div>

                <h3 className="product-tab-section-title">Overview &amp; Everyday Performance</h3>
                <p className="product-tab-lead">
                  {product.detailedDescription || product.description}
                </p>

                {product.features?.length ? (
                  <div className="product-tab-block">
                    <h3 className="product-tab-section-title">Key Highlights</h3>
                    <ul className="product-tab-bullets">
                      {product.features.map((feat) => (
                        <li key={feat.title}>
                          <strong>{feat.title}:</strong> {feat.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {descExpanded ? (
                  <div className="product-tab-extra">
                    {Object.entries(product.specifications || {}).some(([, val]) => Boolean(val)) ? (
                      <div className="product-tab-block" style={{ marginTop: 0 }}>
                        <h3 className="product-tab-section-title">Technical Snapshot</h3>
                        <ul className="product-tab-bullets">
                          {Object.entries(product.specifications || {})
                            .filter(([, val]) => Boolean(val))
                            .map(([key, val]) => (
                              <li key={key}>
                                <strong>{key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}:</strong>{" "}
                                {val}
                              </li>
                            ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="product-tab-block">
                      <h3 className="product-tab-section-title">Warranty &amp; Showroom Support</h3>
                      <p className="product-tab-body">
                        {product.warranty?.verified && product.warranty?.duration
                          ? `${product.warranty.duration} — ${product.warranty.terms || "Official manufacturer warranty terms apply."}`
                          : "Official manufacturer warranty applies according to the chosen brand and model upon purchase."}{" "}
                        {availableBrands.length
                          ? `Available across ${availableBrands.map((b) => b.name).join(", ")} at Star Marketing, Troop Bazaar, Koti, Hyderabad.`
                          : "Available at Star Marketing, Troop Bazaar, Koti, Hyderabad."}
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="product-tab-readmore-wrap">
                  <button
                    type="button"
                    className="product-tab-pill-btn"
                    onClick={() => setDescExpanded((prev) => !prev)}
                  >
                    {descExpanded ? "SHOW LESS" : "READ MORE"}
                  </button>
                </div>
              </div>
            ) : null}

            {activeInfoTab === "brands" ? (
              <div className="product-tab-content product-tab-content--full">
                {availableBrands.length ? (
                  <div className="product-brands-grid" style={{ marginBottom: "28px" }}>
                    {availableBrands.map((brand) => (
                      <div key={brand.id} className="product-brand-tile">
                        <BrandLogoItem brand={brand} />
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="product-tab-support-box">
                  <div>
                    <div className="product-tab-support-title">24/7 Customer Support on WhatsApp</div>
                    <p className="product-tab-support-copy">
                      Want live brand stock, exact model numbers, wattage comparison, or bulk pricing details? Message our 24/7 customer support team directly on WhatsApp.
                    </p>
                  </div>
                  <a
                    href={whatsappSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="product-tab-wa-btn"
                  >
                    WhatsApp 24/7 Support ↗
                  </a>
                </div>
              </div>
            ) : null}

            {activeInfoTab === "refund" ? (
              <div className="product-tab-content product-tab-content--full">
                <div className="product-tab-eyebrow">
                  STAR MARKETING · QUALITY ASSURANCE &amp; REFUND POLICY
                </div>
                <h3 className="product-tab-section-title">Genuine Quality Without Compromise</h3>
                <p className="product-tab-lead">
                  Star Marketing provides 100% genuine, brand-sealed, and thoroughly inspected electrical products sourced directly from authorized company channels — ensuring reliable performance without failure.
                </p>
                <div className="product-tab-block">
                  <h3 className="product-tab-section-title">No Refunds Policy</h3>
                  <p className="product-tab-body">
                    Please verify your wattage, sizing, pole rating, and model selection before purchase — once sold and delivered, no refunds or returns are taken. Official manufacturer warranty applies according to the selected brand&apos;s service terms.
                  </p>
                </div>
                <div className="product-tab-support-box">
                  <div>
                    <div className="product-tab-support-title">Need More Details Before Ordering?</div>
                    <p className="product-tab-support-copy">
                      Contact our 24/7 customer support team on WhatsApp for pre-purchase guidance, compatibility checks, or brand service details.
                    </p>
                  </div>
                  <a
                    href={whatsappSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="product-tab-wa-btn"
                  >
                    Contact on WhatsApp ↗
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 03B · Full-Screen Scroll-Driven Feature Experience */}
      <ProductFeatureStory
        graphics={product.featureGraphics}
        productName={product.name}
      />

      {/* 04 · You May Also Like Showcase (Charcoal) */}
      {similarProducts.length ? (
        <section className="ds-section section--charcoal" aria-label="You may also like">
          <div className="ds-container">
            <div className="product-brands-header">
              <div>
                <SectionHeading variant="section">
                  YOU MAY ALSO LIKE.
                </SectionHeading>
              </div>
              <Link to="/products" className="ds-btn ds-btn--text">
                <span className="ds-btn__label">View All Products</span>
                <span className="ds-btn__arrow" aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="similar-products-grid">
              {similarProducts.map((sim) => (
                <Link key={sim.id} to={`/products/${sim.slug}`} className="similar-product-card">
                  <div className="similar-product-card__media ratio-4x5">
                    <img
                      src={sim.images.hero}
                      alt={sim.name}
                      className="cover-img"
                      loading="lazy"
                    />
                  </div>
                  <div className="similar-product-card__body">
                    <div className="similar-product-card__cat">{sim.categoryLabel}</div>
                    <h3 className="similar-product-card__title">{sim.name}</h3>
                    <p className="similar-product-card__desc">{sim.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 04B · Product Questions (White 2-Column FAQ Grid above Need Help Choosing) */}
      <section
        className="ds-section section--light section--white product-faq-section"
        aria-label={`${product.name} Questions and Answers`}
      >
        <div className="ds-container">
          <div className="product-faq-header">
            <SectionHeading variant="section" style={{ marginBottom: "14px" }}>
              COMMON QUESTIONS ABOUT {product.name.toUpperCase()}.
            </SectionHeading>
            <p className="type-body product-faq-subtitle">
              Direct answers on {product.name.toLowerCase()} brands, specifications, warranty support, and availability at Star Marketing.
            </p>
          </div>
          <FaqAccordion
            items={productFaqs}
            idPrefix={`prod-${product.slug}`}
            defaultOpenIndex={null}
            variant="cards"
          />
        </div>
      </section>

      {/* 04C · Recently Viewed Products */}
      <RecentlyViewedProducts excludeId={product.id} />

      {/* 05 · Product Enquiry CTA */}
      <section className="ds-section section--dark">
        <div className="ds-container" style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <SectionHeading variant="section" style={{ marginBottom: "20px" }}>
            NEED HELP CHOOSING?
          </SectionHeading>
          <p className="type-body" style={{ margin: "0 auto 32px", textAlign: "center" }}>
            Speak directly with {ownerDisplay} and our team at Star Marketing for sizing, wattages, and live brand availability.
          </p>
          <ProductEnquiry product={product} />
        </div>
      </section>
    </PageTransition>
  );
}
