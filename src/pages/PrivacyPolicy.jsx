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
                1. Overview &amp; DPDP Act Compliance
              </h2>
              <p className="type-body type-body--primary">
                {businessName} respects your privacy and handles personal data in accordance with
                the Digital Personal Data Protection Act, 2023 (DPDP Act). This website serves as a
                product showcase and showroom enquiry platform for ceiling fans, architectural
                lighting, modular switches, and home appliances. We collect only essential
                information needed to respond to your enquiries and do not sell customer data or
                run third-party advertising trackers.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                2. Essential Data You Share With Us
              </h2>
              <p className="type-body type-body--primary">
                Under the DPDP Act data-minimization principle, we collect only the minimum
                essential details needed for your account or showroom enquiry—such as your name,
                phone number, email address, enquiry category/message, and optional customer type
                or city/area. We never collect Aadhaar, PAN, payment card details, or other
                unnecessary personal data on this website.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                3. Browser Storage, Cookies &amp; How We Use Details
              </h2>
              <p className="type-body type-body--primary">
                Essential browser storage (localStorage) is used to keep you signed in, remember
                your cookie preference, and preserve your liked and recently viewed products. Your
                details are used strictly to respond to product enquiries, check stock or model
                availability, and arrange showroom consultations. We do not sell, rent, or
                distribute your details to unrelated third parties.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                4. Third-Party Embeds &amp; External Links
              </h2>
              <p className="type-body type-body--primary">
                We do not use Google Analytics, Meta Pixel, or advertising trackers. Our Contact
                page embeds a Google Maps showroom location frame, and we use Google Fonts for
                typography and link to external platforms including WhatsApp, Instagram, and
                Facebook. Interacting with those third-party services is governed by their
                respective privacy policies.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                5. Your Rights (Access, Correction &amp; Erasure)
              </h2>
              <p className="type-body type-body--primary">
                Under the DPDP Act, you may withdraw consent or request access, correction, or
                deletion of any enquiry or account details you have shared with us at any time by
                contacting our showroom directly:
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

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                6. Grievance Officer
              </h2>
              <p className="type-body type-body--primary">
                In accordance with the Information Technology Act, 2000, the IT (Intermediary
                Guidelines) Rules, 2021, and the Consumer Protection (E-Commerce) Rules, 2020,
                any privacy concern, data request, or customer grievance may be addressed to our
                designated Grievance Officer:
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
                  <strong>Grievance Officer:</strong> {contact.ownerName || "M.A. Quader Siddiqui"} ({businessName})
                </div>
                {contact.address ? (
                  <div>
                    <strong>Address:</strong> {contact.address}
                  </div>
                ) : null}
                {contact.phone ? (
                  <div>
                    <strong>Phone:</strong>{" "}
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
                    <strong>Email:</strong>{" "}
                    <a
                      href={`mailto:${contact.email}?subject=${encodeURIComponent("Grievance / Data Request — Star Marketing")}`}
                      style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
                    >
                      {contact.email}
                    </a>
                  </div>
                ) : null}
                <div>
                  <strong>Response Time:</strong> Acknowledgement within 48 hours; resolution within 30 days.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
