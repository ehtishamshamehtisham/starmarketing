import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FinishSelector from "../components/products/FinishSelector";
import ProductSpecs from "../components/products/ProductSpecs";
import ProductEnquiry from "../components/products/ProductEnquiry";
import NotFound from "./NotFound";
import productsData from "../data/products.json";
import { useReducedMotion } from "../hooks/useReducedMotion";

export default function ProductDetail() {
  const { slug } = useParams();
  const reducedMotion = useReducedMotion();
  const product = productsData.products.find(
    (p) => p.slug === slug && p.status === "published"
  );

  const [selectedFinish, setSelectedFinish] = useState(product?.finishes?.[0]?.id || "");

  useEffect(() => {
    setSelectedFinish(product?.finishes?.[0]?.id || "");
  }, [slug, product]);

  useEffect(() => {
    if (reducedMotion) return;
    gsap.fromTo(
      ".finish-image",
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: "power2.out" }
    );
  }, [selectedFinish, reducedMotion]);

  if (!product) return <NotFound />;

  const activeFinish =
    product.finishes?.find((f) => f.id === selectedFinish) || product.finishes?.[0];
  const heroImage = activeFinish?.image || product.images.hero;

  return (
    <PageTransition>
      {/* 01 Dark Hero */}
      <section className="ds-section section--dark" style={{ paddingTop: "152px" }}>
        <div className="ds-container chapter-split">
          <div className="ratio-4x5">
            <img
              src={heroImage}
              alt={product.name}
              className="cover-img finish-image"
              loading="eager"
            />
          </div>

          <div>
            <Link
              to={`/collections/${product.category}`}
              className="eyebrow"
              style={{ marginBottom: "20px" }}
            >
              {product.categoryLabel}
            </Link>
            <SectionHeading as="h1" variant="product" style={{ marginBottom: "18px" }}>
              {product.name}
            </SectionHeading>
            <p className="type-subheading" style={{ color: "var(--color-champagne)", marginBottom: "20px" }}>
              {product.tagline}
            </p>
            <p className="type-body type-body--primary">
              {product.description}
            </p>
          </div>
        </div>
      </section>

      {/* 02 Light Story (Warm Ivory) */}
      <section className="ds-section section--light">
        <div className="ds-container chapter-split">
          <div>
            <Eyebrow>02 · Product Story</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "16px", marginBottom: "24px" }}>
              DESIGNED WITH INTENTION.
            </SectionHeading>
            <p className="type-body type-body--primary">
              {product.description}
            </p>
          </div>

          <div>
            {product.features?.map((feat) => (
              <div key={feat.title} style={{ padding: "18px 0", borderTop: "1px solid var(--current-border)" }}>
                <div style={{ fontSize: "16px", color: "var(--current-text)" }}>{feat.title}</div>
                <p className="type-body" style={{ marginTop: "6px" }}>{feat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 Dark Gallery */}
      {product.images.gallery?.length ? (
        <section className="ds-section section--charcoal">
          <div className="ds-container">
            <Eyebrow>03 · A Closer Look</Eyebrow>
            <div className="product-detail-gallery" style={{ marginTop: "36px" }}>
              {product.images.gallery.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="ratio-1x1 editorial-hover">
                  <img
                    src={imgUrl}
                    alt={`${product.name} perspective ${index + 1}`}
                    className="cover-img"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 04 Light Details (Finish Selector & Expandable Specifications Accordion) */}
      <section className="ds-section section--light">
        <div className="ds-container chapter-split" style={{ alignItems: "start" }}>
          <div>
            <Eyebrow>04 · Product Details</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "16px", marginBottom: "24px" }}>
              Finishes &amp; Specifications.
            </SectionHeading>
            {product.finishes?.length ? (
              <div style={{ marginTop: "24px" }}>
                <div className="spec-row__key">Finish Variants</div>
                <FinishSelector
                  finishes={product.finishes}
                  selectedId={selectedFinish}
                  onSelect={setSelectedFinish}
                />
              </div>
            ) : null}
          </div>

          <div>
            <ProductSpecs product={product} />
          </div>
        </div>
      </section>

      {/* 05 Dark Enquiry CTA */}
      <section className="ds-section section--dark">
        <div className="ds-container" style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Eyebrow>05 · Product Enquiry</Eyebrow>
          <SectionHeading variant="section" style={{ marginTop: "18px", marginBottom: "24px" }}>
            INTERESTED IN THIS PRODUCT?
          </SectionHeading>
          <p className="type-body" style={{ margin: "0 auto 36px", textAlign: "center" }}>
            Contact our team for model availability, finish samples, and verified specification sheets.
          </p>
          <ProductEnquiry product={product} />
        </div>
      </section>
    </PageTransition>
  );
}
