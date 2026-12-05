import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FinishSelector from "../components/products/FinishSelector";
import ProductSpecs from "../components/products/ProductSpecs";
import ProductEnquiry from "../components/products/ProductEnquiry";
import BrandLogoItem from "../components/brands/BrandLogoItem";
import NotFound from "./NotFound";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useSiteContent } from "../context/SiteContentContext";
import { getBrandsForProduct, getSimilarProducts } from "../utils/brandCatalog";
import collectionsData from "../data/collections.json";
import { getProductFaqs } from "../data/faqData";
import FaqAccordion from "../components/common/FaqAccordion";

export default function ProductDetail() {
  const { slug } = useParams();
  const reducedMotion = useReducedMotion();
  const { content } = useSiteContent();
  const productsList = content.products || [];
  const brandsList = content.brands || [];
  const ownerDisplay = content.contactInfo?.ownerName || "M.A. Quader Siddiqui";

  const product = productsList.find(
    (p) => p.slug === slug && p.status === "published"
  );

  const [selectedFinish, setSelectedFinish] = useState(product?.finishes?.[0]?.id || "");

  useEffect(() => {
    setSelectedFinish(product?.finishes?.[0]?.id || "");
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [slug, product]);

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
              <div className="product-detail-highlights" style={{ marginBottom: "18px" }}>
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

            {product.features?.length ? (
              <div className="product-detail-highlights">
                {product.features.map((feat) => (
                  <div key={feat.title} className="product-detail-highlight">
                    <div className="product-detail-highlight__title">{feat.title}</div>
                    <p className="product-detail-highlight__copy">{feat.detail}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="product-detail-hero__cta">
              <ProductEnquiry product={product} />
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Available Brands Strip with Logos (White Canvas) */}
      {availableBrands.length ? (
        <section className="ds-section section--light section--white" aria-label="Available Brands">
          <div className="ds-container">
            <div className="product-brands-header">
              <div>
                <Eyebrow>Available Brands</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "12px" }}>
                  BRANDS WE OFFER FOR {product.name.toUpperCase()}.
                </SectionHeading>
              </div>
              <p className="type-body" style={{ fontSize: "15px" }}>
                Visit our showroom or enquire below to compare current {product.name.toLowerCase()} models and finishes across these trusted brands.
              </p>
            </div>

            <div className="product-brands-grid">
              {availableBrands.map((brand) => (
                <div key={brand.id} className="product-brand-tile">
                  <BrandLogoItem brand={brand} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 03 · Finish Selector & Specifications (Warm Ivory) */}
      <section className="ds-section section--light">
        <div className="ds-container chapter-split" style={{ alignItems: "start" }}>
          <div>
            <Eyebrow>Product Specifications</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "14px", marginBottom: "22px" }}>
              Options &amp; Guidance.
            </SectionHeading>
            {product.finishes?.length ? (
              <div style={{ marginTop: "18px" }}>
                <div className="spec-row__key">Finish Options</div>
                <FinishSelector
                  finishes={product.finishes}
                  selectedId={selectedFinish}
                  onSelect={setSelectedFinish}
                />
              </div>
            ) : null}
          </div>

          <div>
            <ProductSpecs product={product} brandNames={availableBrands.map((b) => b.name)} />
          </div>
        </div>
      </section>

      {/* 03B · Product Buyer Questions (AEO FAQ) */}
      <section className="ds-section section--light section--white" aria-label={`${product.name} Questions and Answers`}>
        <div className="ds-container faq-grid">
          <div className="faq-intro">
            <Eyebrow>Product Answers</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "14px", marginBottom: "16px" }}>
              COMMON QUESTIONS ABOUT {product.name.toUpperCase()}.
            </SectionHeading>
            <p className="type-body type-body--primary">
              Direct answers on available brands, build options, warranty support, and showroom availability in Troop Bazaar, Koti, Hyderabad.
            </p>
          </div>
          <FaqAccordion items={productFaqs} idPrefix={`prod-${product.slug}`} />
        </div>
      </section>

      {/* 04 · Similar Products Showcase (Charcoal) */}
      {similarProducts.length ? (
        <section className="ds-section section--charcoal" aria-label="Similar Products">
          <div className="ds-container">
            <div className="product-brands-header">
              <div>
                <Eyebrow>Similar Products</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "12px" }}>
                  EXPLORE SIMILAR PRODUCTS.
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
