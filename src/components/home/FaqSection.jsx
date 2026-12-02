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
    <section className="ds-section section--light" aria-label="Frequently Asked Questions">
      <div className="ds-container faq-grid">
        <div className="faq-intro">
          <RevealText>
            <Eyebrow>FAQ</Eyebrow>
            <SectionHeading variant="section" style={{ marginTop: "16px", marginBottom: "20px" }}>
              COMMON QUESTIONS.
            </SectionHeading>
          </RevealText>
          <RevealText delay={0.12}>
            <p className="type-body type-body--primary" style={{ marginBottom: "28px" }}>
              Quick answers on brands, product selection, warranties, and visiting our Hyderabad showroom.
            </p>
            <Button to="/contact" variant="text" arrow="↗">
              Ask a question
            </Button>
          </RevealText>
        </div>

        <FaqAccordion items={faqItems} idPrefix="home-faq" />
      </div>
    </section>
  );
}
