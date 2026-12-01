import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import { useSiteContent } from "../context/SiteContentContext";

export default function PrivacyPolicy() {
  const { content } = useSiteContent();
  const contact = content.contactInfo || {};
  const businessName = contact.businessName || "Star Marketing";

  return (
    <PageTransition>
      <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
        <div className="ds-container" style={{ maxWidth: "820px" }}>
          <Eyebrow>Legal Notice</Eyebrow>
          <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "14px" }}>
            Privacy Policy
          </SectionHeading>
          <p className="type-body" style={{ fontSize: "13px", marginBottom: "28px" }}>
            Effective Date: December 2026 · {businessName}
          </p>
          <div className="ds-hairline" style={{ marginBottom: "32px" }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                1. Overview
              </h2>
              <p className="type-body type-body--primary">
                {businessName} respects your privacy. This website serves as a product showcase and
                showroom enquiry platform for ceiling fans, architectural lighting, modular switches,
                and home appliances. We do not sell customer data or run third-party advertising
                trackers.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                2. Information You Share With Us
              </h2>
              <p className="type-body type-body--primary">
                When you submit an enquiry through our Contact page or reach out via WhatsApp, phone,
                or email, we collect only the details you voluntarily provide—such as your name,
                phone number, optional email address, product category, and enquiry message.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                3. How We Use Your Details
              </h2>
              <p className="type-body type-body--primary">
                Your contact information is used strictly to respond to product enquiries, check
                stock or model availability, arrange showroom consultations, and assist with
                warranty or project specifications. We do not sell, rent, or distribute your
                details to unrelated third parties.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                4. External Services &amp; Links
              </h2>
              <p className="type-body type-body--primary">
                Our site embeds a Google Maps showroom location frame and links to external
                messaging and social platforms including WhatsApp, Instagram, and Facebook. If you
                choose to interact with those services, your interaction is governed by their
                respective privacy policies.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                5. Browser Preferences &amp; Contact Requests
              </h2>
              <p className="type-body type-body--primary">
                This site does not require public user accounts or payment details. To update or
                request removal of any enquiry details you have shared with us, please contact our
                showroom directly:
              </p>
              <div
                style={{
                  marginTop: "14px",
                  padding: "18px 20px",
                  border: "1px solid var(--border-light)",
                  backgroundColor: "rgba(255, 255, 255, 0.45)",
                  fontSize: "14px",
                  lineHeight: 1.7
                }}
              >
                <div>
                  <strong>{businessName}</strong>
                </div>
                {contact.address ? <div>{contact.address}</div> : null}
                {contact.phone ? (
                  <div>
                    Phone:{" "}
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                      style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
                    >
                      {contact.phone}
                    </a>
                  </div>
                ) : null}
                {contact.email ? (
                  <div>
                    Email:{" "}
                    <a
                      href={`mailto:${contact.email}`}
                      style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
                    >
                      {contact.email}
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
