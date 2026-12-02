import { Link, useParams } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import RevealText from "../components/animations/RevealText";
import RevealImage from "../components/animations/RevealImage";
import NotFound from "./NotFound";
import collectionsData from "../data/collections.json";
import productsData from "../data/products.json";
import brandsData from "../data/brands.json";
import siteConfig from "../data/siteConfig.json";
import { getBrandIdsForProduct } from "../utils/brandCatalog";
import { getCollectionFaqs } from "../data/faqData";
import FaqAccordion from "../components/common/FaqAccordion";

export default function CollectionDetail() {
  const { slug } = useParams();
  const collection = collectionsData.collections.find(
    (c) => c.slug === slug && c.status === "published"
  );

  if (!collection) return <NotFound />;

  const items = productsData.products.filter((p) => {
    if (p.status !== "published") return false;
    if (Array.isArray(collection.productCategories) && collection.productCategories.includes(p.category)) {
      return true;
    }
    if (p.category === collection.id) return true;
    return Array.isArray(collection.productIds) && collection.productIds.includes(p.id);
  });
  const featured =
    items.find((p) => p.id === collection.featuredProductId) || items[0];
  const galleryItems = items.filter((p) => p.id !== featured?.id);
  const relatedCollections = collectionsData.collections.filter(
    (c) => c.status === "published" && c.slug !== collection.slug
  );
  const collectionBrands = Array.from(
    new Set(
      items.flatMap((p) =>
        getBrandIdsForProduct(p)
          .map((id) => brandsData.brands.find((b) => b.id === id)?.name)
          .filter(Boolean)
      )
    )
  );
  const collectionFaqs = getCollectionFaqs(collection, items, collectionBrands, siteConfig);

  return (
    <PageTransition>
      {/* DS-02 Sec 6.2: 01 Obsidian Collection Hero */}
      <section className="ds-section section--dark" style={{ paddingTop: "156px", paddingBottom: "96px" }}>
        <div className="ds-container">
          <nav className="product-detail-breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: "18px" }}>
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/collections">Collections</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{collection.title}</span>
          </nav>
          <RevealText>
            <Eyebrow>{collection.eyebrow}</Eyebrow>
          </RevealText>
          <RevealText delay={0.08}>
            <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "36px" }}>
              {collection.title}
            </SectionHeading>
          </RevealText>

          <div className="ratio-16x9">
            <img
              src={collection.heroImage}
              alt={collection.title}
              className="cover-img"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* 02 Warm Ivory Collection Introduction */}
      <section className="ds-section section--light" style={{ paddingTop: "96px", paddingBottom: "96px" }}>
        <div className="ds-container chapter-split">
          <div>
            <Eyebrow>Collection Overview</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "16px" }}>
              Curated for Everyday Spaces.
            </SectionHeading>
          </div>
          <p className="type-body type-body--primary">
            {collection.description}
          </p>
        </div>
      </section>

      {/* 03 Charcoal Featured Product Showcase */}
      {featured ? (
        <section className="ds-section section--charcoal">
          <div className="ds-container chapter-split">
            <RevealImage src={featured.images.hero} alt={featured.name} ratio="4x5" />
            <div>
              <Eyebrow>Flagship Piece</Eyebrow>
              <SectionHeading variant="product" style={{ marginTop: "16px", marginBottom: "18px" }}>
                {featured.name}
              </SectionHeading>
              <p className="type-body type-body--primary" style={{ marginBottom: "16px" }}>
                {featured.tagline}
              </p>
              <p className="type-body" style={{ marginBottom: "32px" }}>
                {featured.description}
              </p>
              <Button to={`/products/${featured.slug}`} arrow="↗">
                Discover Product
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {/* 04 Warm Ivory Product Gallery */}
      {galleryItems.length ? (
        <section className="ds-section section--light">
          <div className="ds-container">
            <Eyebrow>Editorial Gallery</Eyebrow>
            <div className="editorial-product-list" style={{ marginTop: "56px" }}>
              {galleryItems.map((item, idx) => (
                <div key={item.id} className="editorial-product-row">
                  <div style={{ order: idx % 2 === 1 ? 2 : 1 }}>
                    <RevealImage src={item.images.hero} alt={item.name} ratio="3x4" />
                  </div>
                  <div style={{ order: idx % 2 === 1 ? 1 : 2 }}>
                    <SectionHeading variant="product" style={{ marginBottom: "16px" }}>
                      {item.name}
                    </SectionHeading>
                    <p className="type-body type-body--primary" style={{ marginBottom: "28px" }}>
                      {item.description}
                    </p>
                    <Button to={`/products/${item.slug}`} variant="text" arrow="↗">
                      Inspect Piece
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 04B · Collection Buyer Questions (AEO FAQ) */}
      <section className="ds-section section--light section--white" aria-label={`${collection.title} Questions and Answers`}>
        <div className="ds-container faq-grid">
          <div className="faq-intro">
            <Eyebrow>Category Answers</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "14px", marginBottom: "16px" }}>
              {collection.title.toUpperCase()} FAQS.
            </SectionHeading>
            <p className="type-body type-body--primary">
              Clear answers on available models, partner brands, bulk project supply, and Hyderabad showroom enquiries.
            </p>
          </div>
          <FaqAccordion items={collectionFaqs} idPrefix={`col-${collection.slug}`} />
        </div>
      </section>

      {/* 05 Obsidian Related Collections & Enquiry CTA */}
      <section className="ds-section section--dark">
        <div className="ds-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "48px" }}>
            <div>
              <Eyebrow>Continue Exploring</Eyebrow>
              <SectionHeading variant="section" style={{ marginTop: "16px" }}>
                Related Collections
              </SectionHeading>
            </div>
            <Button to={`/contact?category=${encodeURIComponent(collection.title)}`} arrow="↗">
              Enquire About {collection.title}
            </Button>
          </div>

          <div className="product-detail-gallery">
            {relatedCollections.map((rel) => (
              <Link key={rel.id} to={`/collections/${rel.slug}`} className="editorial-panel">
                <RevealImage src={rel.heroImage} alt={rel.title} ratio="3x4" />
                <div className="editorial-panel__meta">
                  <span className="editorial-panel__title" style={{ fontSize: "26px" }}>
                    {rel.title}
                  </span>
                  <span style={{ color: "var(--color-champagne)" }} aria-hidden="true">↗</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
