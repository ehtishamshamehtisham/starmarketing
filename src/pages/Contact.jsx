import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import SocialLinks from "../components/common/SocialLinks";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useSiteContent } from "../context/SiteContentContext";
import { sanitizeGoogleMapsUrl } from "../utils/urlSecurity";

export default function Contact() {
  const pageRef = useRef(null);
  const { search } = useLocation();
  const { content, addEnquiry } = useSiteContent();
  const contact = content.contactInfo;

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    category: "Ceiling Fans",
    message: ""
  });
  const [formError, setFormError] = useState("");
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const presetCategories = [
    "Ceiling Fans",
    "Fans & Ventilation",
    "LED Lighting",
    "Decorative Lighting",
    "Modular Switches",
    "Switchgear & Protection",
    "Wiring & Accessories",
    "Home Appliances",
    "Wholesale & Project Supply",
    "General"
  ];
  const categoryOptions =
    formState.category && !presetCategories.includes(formState.category)
      ? [formState.category, ...presetCategories]
      : presetCategories;

  useEffect(() => {
    const params = new URLSearchParams(search);
    const product = params.get("product");
    const category = params.get("category");
    if (product || category) {
      setFormState((prev) => ({
        ...prev,
        category: category || prev.category,
        message: product ? `Enquiry regarding: ${product}` : prev.message
      }));
    }
  }, [search]);

  useEffect(() => {
    if (!lastSubmitted) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLastSubmitted(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lastSubmitted]);

  useScrollAnimation(pageRef, (gsap) => {
    gsap.from(".contact-reveal", {
      y: 24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: "power2.out"
    });
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = formState.name.trim();
    const cleanPhone = formState.phone.trim();
    const cleanEmail = formState.email.trim();
    const cleanMessage = formState.message.trim();

    if (cleanName.length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (cleanPhone.replace(/\D+/g, "").length < 7) {
      setFormError("Please enter a valid contact phone or WhatsApp number.");
      return;
    }
    if (cleanMessage.length < 3) {
      setFormError("Please enter your product or enquiry details.");
      return;
    }
    if (!agreedToPolicy) {
      setFormError("Please agree to our Privacy Policy & Terms before submitting your enquiry.");
      return;
    }

    setFormError("");
    const saved = addEnquiry({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      category: formState.category || "General",
      message: cleanMessage
    });
    setLastSubmitted(saved);
    setAgreedToPolicy(false);
    setFormState({
      name: "",
      phone: "",
      email: "",
      category: "Ceiling Fans",
      message: ""
    });
  };

  const cleanWa = String(contact.whatsapp || "").replace(/\D+/g, "");
  const mailtoHref =
    contact.email && lastSubmitted
      ? `mailto:${contact.email}?subject=${encodeURIComponent(
          `Star Marketing Enquiry — ${lastSubmitted.category}`
        )}&body=${encodeURIComponent(
          `Name: ${lastSubmitted.name}\nPhone: ${lastSubmitted.phone}\nEmail: ${
            lastSubmitted.email || "N/A"
          }\nCategory: ${lastSubmitted.category}\n\nMessage:\n${lastSubmitted.message}`
        )}`
      : null;
  const defaultMapEmbed =
    "https://maps.google.com/maps?q=Renuka+Complex,+Syed+Jung+Ln,+Troop+Bazaar,+Koti,+Hyderabad,+Telangana+500001&t=&z=16&ie=UTF8&iwloc=&output=embed";
  const mapEmbedUrl = sanitizeGoogleMapsUrl(contact.googleMapsUrl, defaultMapEmbed);
  const safeMapsLink = sanitizeGoogleMapsUrl(contact.googleMapsLink, mapEmbedUrl);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* DS-02 Sec 6.5: Warm Ivory background with Graphite headings & inputs */}
        <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
          <div className="ds-container chapter-split" style={{ alignItems: "start" }}>
            <div>
              <div className="contact-reveal">
                <Eyebrow>{contact.eyebrow || "Enquiries"}</Eyebrow>
              </div>
              <SectionHeading as="h1" variant="collection" className="contact-reveal" style={{ marginTop: "18px", marginBottom: "24px" }}>
                {contact.heading || "Begin a Conversation."}
              </SectionHeading>
              <p className="type-body type-body--primary contact-reveal" style={{ marginBottom: "36px" }}>
                {contact.introCopy}
              </p>

              {/* Founder / Owner Consultation Card */}
              <div className="contact-owner-card contact-reveal">
                <div className="contact-owner-card__img">
                  <img
                    src={contact.portraitImage || "/images/brand/founder-portrait.webp"}
                    alt={`${contact.ownerName} — ${contact.ownerRole}`}
                    loading="eager"
                  />
                </div>
                <div>
                  <div className="spec-row__key">{contact.ownerRole}</div>
                  <div className="contact-owner-card__title">{contact.ownerName}</div>
                  <p style={{ fontSize: "14px", color: "var(--text-muted-light)", lineHeight: 1.55 }}>
                    Direct consultation on ceiling fan sizing, architectural lighting, and home appliances.
                  </p>
                </div>
              </div>

              <div className="contact-reveal" style={{ display: "flex", flexDirection: "column", gap: "20px", borderTop: "1px solid var(--current-border)", paddingTop: "28px", marginTop: "32px" }}>
                <div>
                  <div className="spec-row__key">Phone &amp; WhatsApp</div>
                  <div className="spec-row__val" style={{ marginTop: "6px", display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center" }}>
                    {contact.phone ? (
                      <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                        {contact.phone}
                      </a>
                    ) : null}
                    {cleanWa ? (
                      <a
                        href={`https://wa.me/${cleanWa}?text=${encodeURIComponent("Hello Star Marketing, I would like to enquire about your products.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#7D6641", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" }}
                      >
                        Chat on WhatsApp ↗
                      </a>
                    ) : null}
                  </div>
                </div>
                {contact.email ? (
                  <div>
                    <div className="spec-row__key">Email</div>
                    <div className="spec-row__val" style={{ marginTop: "6px" }}>
                      <a href={`mailto:${contact.email}`} style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                        {contact.email}
                      </a>
                    </div>
                  </div>
                ) : null}
                {contact.address ? (
                  <div>
                    <div className="spec-row__key">Showroom Location</div>
                    <div className="spec-row__val" style={{ marginTop: "6px" }}>
                      <a href={safeMapsLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                        {contact.address}
                      </a>
                    </div>
                  </div>
                ) : null}
                {contact.hours ? (
                  <div>
                    <div className="spec-row__key">Showroom Hours</div>
                    <div className="spec-row__val" style={{ marginTop: "6px" }}>
                      {contact.hours}
                    </div>
                  </div>
                ) : null}
                <div>
                  <div className="spec-row__key" style={{ marginBottom: "14px" }}>Stay Connected</div>
                  <SocialLinks />
                </div>
              </div>
            </div>

            <div className="contact-card contact-reveal">
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-name">Name</label>
                  <input
                    id="c-name"
                    className="contact-input"
                    required
                    maxLength={120}
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Your full name"
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-phone">Phone Number</label>
                  <input
                    id="c-phone"
                    type="tel"
                    className="contact-input"
                    required
                    maxLength={24}
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="Your contact number"
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-email">Email (Optional)</label>
                  <input
                    id="c-email"
                    type="email"
                    className="contact-input"
                    maxLength={120}
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="name@example.com"
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-cat">Product Category</label>
                  <select
                    id="c-cat"
                    className="contact-input"
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  >
                    {categoryOptions.map((catOption) => (
                      <option key={catOption} value={catOption}>
                        {catOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-msg">Enquiry Message</label>
                  <textarea
                    id="c-msg"
                    rows="3"
                    className="contact-input"
                    required
                    maxLength={2000}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Tell us about your requirements..."
                  />
                </div>

                <label className="auth-consent-row" style={{ marginTop: "4px" }}>
                  <input
                    type="checkbox"
                    checked={agreedToPolicy}
                    onChange={(e) => setAgreedToPolicy(e.target.checked)}
                  />
                  <span>
                    I consent to Star Marketing using my contact details to respond to this enquiry per the{" "}
                    <Link to="/privacy-policy" target="_blank" className="auth-consent-link">
                      Privacy Policy
                    </Link>{" "}
                    &amp;{" "}
                    <Link to="/terms-and-conditions" target="_blank" className="auth-consent-link">
                      Terms
                    </Link>
                    .
                  </span>
                </label>

                {formError ? (
                  <p role="alert" style={{ color: "#b91c1c", fontSize: "13.5px", margin: "4px 0 0" }}>
                    {formError}
                  </p>
                ) : null}

                <div style={{ marginTop: "12px" }}>
                  <Button type="submit" arrow="↗">
                    Submit Enquiry
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {lastSubmitted ? (
          <div
            className="contact-popup-backdrop"
            role="presentation"
            onClick={() => setLastSubmitted(null)}
          >
            <div
              className="contact-popup-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-popup-heading"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="contact-popup-close"
                aria-label="Close popup"
                onClick={() => setLastSubmitted(null)}
              >
                ×
              </button>
              <div className="contact-popup-badge">✓ Enquiry Submitted</div>
              <h2 id="contact-popup-heading" className="contact-popup-title">
                Thank you, {lastSubmitted.name}.
              </h2>
              <p className="contact-popup-copy">
                Your enquiry for <strong>{lastSubmitted.category}</strong> has been received and
                sent to our showroom admin team. We will get back to you shortly at{" "}
                <strong>{lastSubmitted.phone}</strong>.
              </p>

              <div className="contact-popup-summary">
                <div>
                  <span>Category</span>
                  <strong>{lastSubmitted.category}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{lastSubmitted.phone}</strong>
                </div>
                {lastSubmitted.email ? (
                  <div>
                    <span>Email</span>
                    <strong>{lastSubmitted.email}</strong>
                  </div>
                ) : null}
                <div>
                  <span>Message</span>
                  <p>{lastSubmitted.message}</p>
                </div>
              </div>

              <div className="contact-popup-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => setLastSubmitted(null)}
                >
                  Done
                </button>
                {cleanWa ? (
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                      `Hello Star Marketing, I just submitted an enquiry for ${lastSubmitted.category} (${lastSubmitted.name}, ${lastSubmitted.phone}): ${lastSubmitted.message}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn admin-btn-secondary"
                  >
                    Also Chat on WhatsApp ↗
                  </a>
                ) : null}
                {mailtoHref ? (
                  <a href={mailtoHref} className="admin-btn admin-btn-ghost">
                    Send via Email App
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* Showroom Map Section */}
        <section className="ds-section section--charcoal">
          <div className="ds-container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "36px" }}>
              <div>
                <Eyebrow>Showroom Map</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "14px" }}>
                  Visit Star Marketing.
                </SectionHeading>
              </div>
              <p className="type-body" style={{ fontSize: "14px" }}>
                {contact.address}
              </p>
            </div>

            <div className="contact-map-frame">
              <iframe
                title="Star Marketing Showroom Map"
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
