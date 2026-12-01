import { useState } from "react";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import Button from "../common/Button";
import siteConfig from "../../data/siteConfig.json";

const FAQ_ITEMS = [
  {
    id: "brands-categories",
    question: "What electrical brands and product categories do you carry?",
    answer:
      "Star Marketing brings together leading electrical and home appliance brands including Atomberg, Crompton, Havells, Wipro, Anchor, Goldmedal, GM, Penta, Orient, Usha, Luminous, V-Guard, Philips, Prestige, Unichef, and Eleenova—spanning ceiling fans, linear & decorative lighting, modular switches, switchgear, wiring, and kitchen/home appliances."
  },
  {
    id: "warranty-authenticity",
    question: "Are all products genuine with official manufacturer warranties?",
    answer:
      "Yes. Every item we supply is sourced through authorized brand channels and carries the respective manufacturer's official warranty terms and after-sales support."
  },
  {
    id: "retail-and-bulk",
    question: "Do you cater to both individual homeowners and wholesale / project orders?",
    answer:
      "Yes. Whether you are selecting fixtures for a single home or sourcing complete electrical packages for architects, interior designers, contractors, or residential developments, our team assists with both single-piece and bulk requirements."
  },
  {
    id: "pricing-availability",
    question: "How can I check current model availability, finishes, or pricing?",
    answer:
      `You can submit an enquiry through our Contact page or reach us directly on Phone / WhatsApp at ${siteConfig.contact.phone} for live stock availability, finish options, and tailored quotations.`
  },
  {
    id: "sizing-guidance",
    question: "Can your team help choose the right ceiling fan size or lighting tone?",
    answer:
      "Yes. We help match blade sweep sizes, BLDC energy-efficient motors, and warm vs. neutral LED colour temperatures to each room's proportions and ceiling height."
  },
  {
    id: "showroom-visit",
    question: "Where is the Star Marketing showroom located?",
    answer:
      `Visit us at ${siteConfig.contact.address}. You can also email ${siteConfig.contact.email} or tap the map link on our Contact page for directions.`
  }
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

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

        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.id} className="spec-accordion-item">
                <button
                  type="button"
                  className="spec-accordion-trigger faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggle(idx)}
                >
                  <span>{item.question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                <div
                  className="spec-accordion-panel"
                  style={{
                    maxHeight: isOpen ? "320px" : "0px",
                    opacity: isOpen ? 1 : 0
                  }}
                >
                  <p className="type-body faq-answer">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
