import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import BrandLogoItem from "../components/brands/BrandLogoItem";
import FaqAccordion from "../components/common/FaqAccordion";
import NotFound from "./NotFound";
import { useSiteContent } from "../context/SiteContentContext";
import { BRAND_SHOWCASE_IMAGES, getProductsForBrand } from "../utils/brandCatalog";
import { getBrandFaqs } from "../data/faqData";
import siteConfig from "../data/siteConfig.json";

export default function BrandDetail() {
  const { slug } = useParams();
  const { content } = useSiteContent();
  const brands = content.brands || [];
  const products = content.products || [];
  const { contactInfo } = content;

  const brand = brands.find((b) => b.slug === slug || b.id === slug);

  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [slug]);

  if (!brand) return <NotFound />;

  const brandProducts = getProductsForBrand(brand, products);
  const fallbackMedia = BRAND_SHOWCASE_IMAGES[brand.id] || BRAND_SHOWCASE_IMAGES[brand.slug] || null;
  const showcaseImage = brand.lineupImage || fallbackMedia?.lineup || fallbackMedia?.featured || "";
  const otherBrands = brands.filter((b) => b.id !== brand.id);
  const logoClasses = [
    "brand-detail-hero__logo",
    brand.blendMultiply ? "brand-showcase-item__logo--multiply" : "",
    brand.outlineContrast ? "brand-showcase-item__logo--contrast" : "",
    brand.invertForLight ? "brand-showcase-item__logo--invert" : ""
  ]
    .filter(Boolean)
    .join(" ");

  const cleanWa = String(contactInfo.whatsapp || "").replace(/\D+/g, "");
  const brandFaqs = getBrandFaqs(brand, brandProducts, { contact: { ...siteConfig.contact, ...contactInfo } });
  const waUrl = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Hello Star Marketing, I would like to enquire about ${brand.name} products and current model availability.`
      )}`
    : null;

  return (
    <PageTransition>
      {/* 01 · Brand Overview Hero (White Studio Canvas) */}
      <section className="ds-section section--light section--white brand-detail-hero">
        <div className="ds-container brand-detail-hero__grid">
          <div className="brand-detail-hero__info">
            <nav className="brand-detail-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/brands">Our Brands</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{brand.name}</span>
            </nav>

            {brand.logo && !brand.isLogoPlaceholder ? (
              <div className="brand-detail-hero__logo-wrap">
                <img src={brand.logo} alt={`${brand.name} official logo`} className={logoClasses} />
              </div>
            ) : null}

            <SectionHeading as="h1" variant="product" style={{ marginBottom: "14px" }}>
              {brand.name}
            </SectionHeading>

            <p className="type-body type-body--primary" style={{ maxWidth: "560px", marginBottom: "20px" }}>
              {brand.summary}
            </p>

            <div className="brands-directory-cats brand-detail-hero__cats">
              {(brand.categories || []).map((cat) => (
                <span key={cat}>{cat}</span>
              ))}
            </div>

            <div className="brand-detail-hero__actions">
              <Button
                to={`/contact?category=${encodeURIComponent(brand.name)}`}
                arrow="↗"
              >
                Enquire About {brand.name}
              </Button>
              {waUrl ? (
                <Button href={waUrl} variant="text" arrow="↗">
                  WhatsApp Enquiry
                </Button>
              ) : null}
            </div>
          </div>

          {showcaseImage ? (
            <div className="brand-detail-hero__showcase">
              <img
                src={showcaseImage}
                alt={`${brand.name} electrical and appliance product range`}
                loading="eager"
              />
            </div>
          ) : null}
        </div>
      </section>

      {/* 02 · Products Available Under This Brand (Warm Ivory) */}
      {brandProducts.length ? (
        <section className="ds-section section--light" aria-label={`${brand.name} Products`}>
          <div className="ds-container">
            <div className="product-brands-header">
              <div>
                <Eyebrow>{brand.name} Categories</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "12px" }}>
                  PRODUCTS AVAILABLE FROM {brand.name.toUpperCase()}.
                </SectionHeading>
              </div>
              <Link to="/products" className="ds-btn ds-btn--text">
                <span className="ds-btn__label">All Products</span>
                <span className="ds-btn__arrow" aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="products-exhibition-grid">
              {brandProducts.map((product) => (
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 02B · Brand Buyer Questions (AEO FAQ) */}
      <section className="ds-section section--light" aria-label={`${brand.name} Questions and Answers`}>
        <div className="ds-container faq-grid">
          <div className="faq-intro">
            <Eyebrow>Brand Answers</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "14px", marginBottom: "16px" }}>
              {brand.name.toUpperCase()} IN HYDERABAD FAQS.
            </SectionHeading>
            <p className="type-body type-body--primary">
              Verified answers on {brand.name} availability, authentic brand warranty, and enquiries at our Troop Bazaar, Koti showroom.
            </p>
          </div>
          <FaqAccordion items={brandFaqs} idPrefix={`brand-${brand.slug}`} />
        </div>
      </section>

      {/* 03 · Other Partner Brands */}
      <section className="ds-section section--light section--white" aria-label="Other Partner Brands">
        <div className="ds-container">
          <div className="product-brands-header">
            <div>
              <Eyebrow>Explore More</Eyebrow>
              <SectionHeading variant="section" style={{ marginTop: "12px" }}>
                OTHER PARTNER BRANDS.
              </SectionHeading>
            </div>
            <Link to="/brands" className="ds-btn ds-btn--text">
              <span className="ds-btn__label">View All Brands</span>
              <span className="ds-btn__arrow" aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="product-brands-grid">
            {otherBrands.map((other) => (
              <div key={other.id} className="product-brand-tile">
                <BrandLogoItem brand={other} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
