import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import Button from "../common/Button";
import FaqAccordion from "../common/FaqAccordion";
import siteConfig from "../../data/siteConfig.json";
import { getHomeFaqs } from "../../data/faqData";

export default function FaqSection() {
  const faqItems = getHomeFaqs(siteConfig);

  return (
    <section className="ds-section section--light section--white product-faq-section" aria-label="Frequently Asked Questions">
      <div className="ds-container">
        <div className="product-faq-header">
          <RevealText>
            <SectionHeading variant="section" style={{ marginBottom: "14px" }}>
              COMMON QUESTIONS.
            </SectionHeading>
          </RevealText>
          <RevealText delay={0.12}>
            <p className="type-body product-faq-subtitle">
              Quick answers on brands, product selection, warranties, and visiting our Hyderabad showroom.
            </p>
          </RevealText>
        </div>

        <FaqAccordion items={faqItems} idPrefix="home-faq" defaultOpenIndex={null} variant="cards" />

        <div style={{ textAlign: "center", marginTop: "32px" }}>
          <Button to="/contact" variant="text" arrow="↗">
            Ask a question
          </Button>
        </div>
      </div>
    </section>
  );
}
