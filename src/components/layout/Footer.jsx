import { useState } from "react";
import { Link } from "react-router-dom";
import siteConfig from "../../data/siteConfig.json";
import { useSiteContent } from "../../context/SiteContentContext";
import { sanitizeGoogleMapsUrl, sanitizeSafeUrl } from "../../utils/urlSecurity";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/products" },
  { label: "Project Builder", to: "/project" },
  { label: "Our Brands", to: "/brands" },
  { label: "About Us", to: "/about" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact Us", to: "/contact" }
];

const PRODUCT_CATEGORIES = [
  { label: "LED Lighting", to: "/products?category=led-lighting" },
  { label: "Ceiling Fans", to: "/products?category=ceiling-fans" },
  { label: "Decorative Lighting", to: "/products?category=decorative-lighting" },
  { label: "Modular Switches", to: "/products?category=modular-switches" },
  { label: "Fans & Ventilation", to: "/products?category=fans-air" },
  { label: "Home Appliances", to: "/products?category=home-appliances" },
  { label: "Wiring & Accessories", to: "/products?category=electrical-accessories" },
  { label: "Switchgear & Protection", to: "/products?category=switchgear" }
];

const SUPPORT_LINKS = [
  { label: "Frequently Asked Questions", to: "/faq" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms-and-conditions" },
  { label: "Refund & Cancellation Policy", to: "/refund-cancellation" },
  { label: "Contact Support", to: "/contact" }
];

function FooterColumn({ id, title, links, openGroup, onToggle }) {
  const isOpen = openGroup === id;

  return (
    <div className={`footer-col ${isOpen ? "is-open" : ""}`}>
      <h2 className="footer-heading footer-heading--desktop">{title}</h2>
      <button
        type="button"
        className="footer-accordion-trigger"
        aria-expanded={isOpen}
        onClick={() => onToggle(id)}
      >
        <span>{title}</span>
        <span className="footer-accordion-icon" aria-hidden="true">
          {isOpen ? "−" : "+"}
        </span>
      </button>
      <ul className={`footer-links ${isOpen ? "is-open" : ""}`}>
        {links.map((item) => (
          <li key={item.to + item.label}>
            <Link to={item.to}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { content } = useSiteContent();
  const { contactInfo } = content;
  const businessName = contactInfo.businessName || siteConfig.brand.name || "Star Marketing";
  const [openGroup, setOpenGroup] = useState(null);

  const toggleGroup = (id) => {
    setOpenGroup((prev) => (prev === id ? null : id));
  };

  const cleanWa = String(contactInfo.whatsapp || "").replace(/\D+/g, "");
  const mapsHref = sanitizeGoogleMapsUrl(
    contactInfo.googleMapsLink || contactInfo.googleMapsUrl,
    "https://maps.google.com/?q=Renuka+Complex,+Syed+Jung+Ln,+Troop+Bazaar,+Koti,+Hyderabad,+Telangana+500001"
  );
  const instagramUrl = sanitizeSafeUrl(contactInfo.instagram);
  const facebookUrl = sanitizeSafeUrl(contactInfo.facebook);
  const whatsappUrl = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        "Hello Star Marketing, I would like to enquire about your electrical appliances and lighting."
      )}`
    : null;

  return (
    <footer className="site-footer" aria-label="Site Footer">
      <div className="ds-container footer-inner">
        <div className="footer-grid">
          {/* Column 1: Brand & Contact */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-header" aria-label={businessName}>
              <img
                src="/images/brand/star-marketing-mark.jpg"
                alt=""
                aria-hidden="true"
                className="footer-brand-mark"
                width="44"
                height="44"
                loading="lazy"
              />
              <span className="footer-brand-name">{businessName}</span>
            </Link>

            <p className="footer-brand-desc">
              Discover quality lighting, electrical products and home appliances for everyday living.
            </p>

            <ul className="footer-contact-list">
              {contactInfo.address ? (
                <li>
                  <svg className="footer-contact-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M12 21s7-6.2 7-11.5A7 7 0 1 0 5 9.5C5 14.8 12 21 12 21Z" />
                    <circle cx="12" cy="9.5" r="2.3" />
                  </svg>
                  <a href={mapsHref} target="_blank" rel="noopener noreferrer">
                    {contactInfo.address}
                  </a>
                </li>
              ) : null}

              {contactInfo.email ? (
                <li>
                  <svg className="footer-contact-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                  <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
                </li>
              ) : null}

              {contactInfo.phone ? (
                <li>
                  <svg className="footer-contact-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
                  </svg>
                  <a href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}>{contactInfo.phone}</a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Column 2: Quick Links */}
          <FooterColumn
            id="quick"
            title="Quick Links"
            links={QUICK_LINKS}
            openGroup={openGroup}
            onToggle={toggleGroup}
          />

          {/* Column 3: Product Categories */}
          <FooterColumn
            id="categories"
            title="Product Categories"
            links={PRODUCT_CATEGORIES}
            openGroup={openGroup}
            onToggle={toggleGroup}
          />

          {/* Column 4: Customer Support */}
          <FooterColumn
            id="support"
            title="Customer Support"
            links={SUPPORT_LINKS}
            openGroup={openGroup}
            onToggle={toggleGroup}
          />
        </div>

        {/* Bottom Divider & Social / Legal Row */}
        <div className="footer-bottom">
          <div className="footer-social-row">
            <span className="footer-follow-label">Follow Us</span>
            <div className="footer-social-icons">
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Star Marketing on Instagram"
                  className="footer-social-btn"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              ) : null}
              {facebookUrl ? (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Star Marketing on Facebook"
                  className="footer-social-btn"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              ) : null}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Star Marketing on WhatsApp"
                  className="footer-social-btn"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </a>
              ) : null}
            </div>
          </div>

          <div className="footer-meta-row">
            <span>&copy; 2026 Star Marketing. All Rights Reserved.</span>
            <span className="footer-statement">Designed for Better Living</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
