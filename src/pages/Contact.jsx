import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import SocialLinks from "../components/common/SocialLinks";
import siteConfig from "../data/siteConfig.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

export default function Contact() {
  const pageRef = useRef(null);
  const { search } = useLocation();
  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    category: "Ceiling Fans",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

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
    setSubmitted(true);
    if (contact.verified && contact.email) {
      const subject = encodeURIComponent(`Star Marketing Enquiry — ${formState.category}`);
      const body = encodeURIComponent(
        `Name: ${formState.name}\nPhone: ${formState.phone}\nEmail: ${formState.email || "N/A"}\nCategory: ${formState.category}\n\nMessage:\n${formState.message}`
      );
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    }
  };

  const { contact } = siteConfig;
  const mapEmbedUrl =
    contact.verified && contact.googleMapsUrl
      ? contact.googleMapsUrl
      : "https://maps.google.com/maps?q=Renuka+Complex,+Syed+Jung+Ln,+Troop+Bazaar,+Koti,+Hyderabad,+Telangana+500001&t=&z=16&ie=UTF8&iwloc=&output=embed";

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* DS-02 Sec 6.5: Warm Ivory background with Graphite headings & inputs */}
        <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
          <div className="ds-container chapter-split" style={{ alignItems: "start" }}>
            <div>
              <div className="contact-reveal">
                <Eyebrow>Enquiries</Eyebrow>
              </div>
              <SectionHeading as="h1" variant="collection" className="contact-reveal" style={{ marginTop: "18px", marginBottom: "24px" }}>
                Begin a Conversation.
              </SectionHeading>
              <p className="type-body type-body--primary contact-reveal" style={{ marginBottom: "36px" }}>
                Share the electrical appliances or lighting categories you are considering for your residence or project.
              </p>

              {/* Founder / Owner Consultation Card */}
              <div className="contact-owner-card contact-reveal">
                <div className="contact-owner-card__img">
                  <img
                    src="/images/brand/founder-portrait.jpg"
                    alt="Star Marketing founder and showroom lead"
                    loading="eager"
                  />
                </div>
                <div>
                  <div className="spec-row__key">Showroom Leadership</div>
                  <div className="contact-owner-card__title">Direct Owner Consultation</div>
                  <p style={{ fontSize: "14px", color: "var(--text-muted-light)", lineHeight: 1.55 }}>
                    Personal guidance on ceiling fan sizing, linear tube lighting, and home appliances. (Placeholder portrait pending owner photo.)
                  </p>
                </div>
              </div>

              <div className="contact-reveal" style={{ display: "flex", flexDirection: "column", gap: "20px", borderTop: "1px solid var(--current-border)", paddingTop: "28px", marginTop: "32px" }}>
                <div>
                  <div className="spec-row__key">Phone &amp; WhatsApp</div>
                  <div className="spec-row__val" style={{ marginTop: "6px", display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center" }}>
                    <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                      {contact.phone}
                    </a>
                    <a
                      href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent("Hello Star Marketing, I would like to enquire about your products.")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#7D6641", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" }}
                    >
                      Chat on WhatsApp ↗
                    </a>
                  </div>
                </div>
                <div>
                  <div className="spec-row__key">Email</div>
                  <div className="spec-row__val" style={{ marginTop: "6px" }}>
                    <a href={`mailto:${contact.email}`} style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                      {contact.email}
                    </a>
                  </div>
                </div>
                <div>
                  <div className="spec-row__key">Showroom Location</div>
                  <div className="spec-row__val" style={{ marginTop: "6px" }}>
                    <a href={contact.googleMapsLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
                      {contact.address}
                    </a>
                  </div>
                </div>
                <div>
                  <div className="spec-row__key" style={{ marginBottom: "10px" }}>Stay Connected</div>
                  <SocialLinks showLabels />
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
                    <option value="Ceiling Fans">Ceiling Fans</option>
                    <option value="Tube Lights">Tube Lights</option>
                    <option value="Decorative Lighting">Decorative Lighting</option>
                    <option value="Home Appliances">Home Appliances</option>
                  </select>
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="c-msg">Enquiry Message</label>
                  <textarea
                    id="c-msg"
                    rows="3"
                    className="contact-input"
                    required
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Tell us about your requirements..."
                  />
                </div>

                <div style={{ marginTop: "12px" }}>
                  <Button type="submit" arrow="↗">
                    Submit Enquiry
                  </Button>
                </div>

                {submitted ? (
                  <p style={{ color: "#7D6641", fontSize: "14px", marginTop: "8px" }}>
                    Thank you, {formState.name}. Your email client has been opened to send your message directly to {contact.email}, or you can message us instantly on WhatsApp.
                  </p>
                ) : null}
              </form>
            </div>
          </div>
        </section>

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
