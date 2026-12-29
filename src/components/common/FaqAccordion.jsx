import { useState } from "react";

export default function FaqAccordion({
  items = [],
  defaultOpenIndex = 0,
  idPrefix = "faq",
  variant = "list"
}) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);

  if (!items.length) return null;

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  const isCards = variant === "cards";

  return (
    <div className={isCards ? "faq-list faq-list--cards" : "faq-list"}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const headingId = `${idPrefix}-q-${item.id || idx}`;
        const panelId = `${idPrefix}-a-${item.id || idx}`;

        return (
          <div
            key={item.id || idx}
            className={isCards ? "spec-accordion-item faq-card-item" : "spec-accordion-item"}
          >
            <h3 style={{ margin: 0, fontWeight: "inherit", fontSize: "inherit" }}>
              <button
                id={headingId}
                type="button"
                className="spec-accordion-trigger faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(idx)}
              >
                <span>{item.question}</span>
                <span className="faq-icon" aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headingId}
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
  );
}
