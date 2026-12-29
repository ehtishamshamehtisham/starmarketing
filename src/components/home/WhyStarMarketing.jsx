import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";

const WHY_CARDS = [
  {
    id: "trusted-brands",
    title: "Trusted Electrical Brands",
    points: [
      "Genuine products from recognised electrical brands.",
      "Quality-focused product selection."
    ],
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    id: "wide-collection",
    featured: true,
    title: "Wide Product Collection",
    points: [
      "Fans, LED lighting, modular switches, electrical wires, appliances and accessories.",
      "Multiple product categories under one roof."
    ],
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    )
  },
  {
    id: "expert-assistance",
    title: "Expert Product Assistance",
    points: [
      "Help customers find suitable electrical products.",
      "Guidance for homeowners, electricians, contractors and businesses."
    ],
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    )
  },
  {
    id: "customer-support",
    title: "Customer-Focused Support",
    points: [
      "Easy product enquiries through WhatsApp.",
      "Assistance with product selection and availability."
    ],
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    )
  }
];

export default function WhyStarMarketing() {
  return (
    <section className="ds-section section--light section--white why-choose-section" aria-label="Why Choose Star Marketing">
      <div className="ds-container">
        <div className="why-choose-header">
          <RevealText>
            <div className="why-choose-label">WHY STAR MARKETING</div>
            <SectionHeading variant="section" style={{ marginBottom: "14px" }}>
              WHY CHOOSE STAR MARKETING?
            </SectionHeading>
            <p className="type-body why-choose-subtitle">
              Your Trusted Destination for Quality Electrical Products in Hyderabad.
            </p>
          </RevealText>
        </div>

        <div className="why-choose-grid">
          {WHY_CARDS.map((card) => (
            <article
              key={card.id}
              className={`why-choose-card ${card.featured ? "is-featured" : ""}`}
            >
              <div className="why-choose-icon-wrap">{card.icon}</div>
              <h3 className="why-choose-card__title">{card.title}</h3>
              <ul className="why-choose-card__list">
                {card.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
