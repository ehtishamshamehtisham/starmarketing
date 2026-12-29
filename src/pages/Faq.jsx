import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FaqAccordion from "../components/common/FaqAccordion";
import { getHomeFaqs } from "../data/faqData";
import { useSiteContent } from "../context/SiteContentContext";
import siteConfig from "../data/siteConfig.json";

export default function Faq() {
  const { content } = useSiteContent();
  const mergedSiteConfig = {
    ...siteConfig,
    contact: {
      ...siteConfig.contact,
      ...(content.contactInfo || {})
    }
  };
  const faqs = getHomeFaqs(mergedSiteConfig);

  return (
    <PageTransition>
      <section
        className="ds-section section--light section--white product-faq-section"
        style={{ paddingTop: "calc(var(--header-height) + var(--space-5))" }}
      >
        <div className="ds-container">
          <div className="product-faq-header">
            <SectionHeading as="h1" variant="section" style={{ marginBottom: "14px" }}>
              FREQUENTLY ASKED QUESTIONS.
            </SectionHeading>
            <p className="type-body product-faq-subtitle">
              Quick answers on authorized brands, manufacturer warranties, bulk orders, and showroom support at Star Marketing Hyderabad.
            </p>
          </div>

          <FaqAccordion items={faqs} idPrefix="global-faq" defaultOpenIndex={null} variant="cards" />

          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <Link to="/contact" className="ds-btn ds-btn--solid">
              Contact Our Showroom ↗
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
