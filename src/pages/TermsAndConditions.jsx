import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import { useSiteContent } from "../context/SiteContentContext";

export default function TermsAndConditions() {
  const { content } = useSiteContent();
  const contact = content.contactInfo || {};
  const businessName = contact.businessName || "Star Marketing";

  return (
    <PageTransition>
      <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
        <div className="ds-container" style={{ maxWidth: "820px" }}>
          <Eyebrow>Legal Notice</Eyebrow>
          <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "14px" }}>
            Terms &amp; Conditions
          </SectionHeading>
          <p className="type-body" style={{ fontSize: "13px", marginBottom: "28px" }}>
            Effective Date: December 2026 · {businessName}, Hyderabad
          </p>
          <div className="ds-hairline" style={{ marginBottom: "32px" }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                1. Purpose of This Website
              </h2>
              <p className="type-body type-body--primary">
                This website is operated by {businessName} (Troop Bazaar, Koti, Hyderabad) as an
                informational product catalogue and showroom enquiry platform for electrical
                appliances, ceiling fans, lighting, modular switches, wiring, and switchgear. No
                online payments or automated e-commerce checkouts are processed on this website.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                2. Product Information, Availability &amp; Pricing Transparency
              </h2>
              <p className="type-body type-body--primary">
                Product descriptions, finishes, and model references are provided to help customers
                compare options before visiting our showroom or submitting an enquiry. Final
                pricing, applicable GST, stock availability, and bulk or project quotations are
                confirmed directly by our showroom team prior to purchase, with no hidden charges.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                3. Brand Trademarks &amp; Warranty
              </h2>
              <p className="type-body type-body--primary">
                All partner brand names, logos, and model designations displayed on this website
                belong to their respective manufacturers. Products supplied by {businessName} carry
                official manufacturer warranties where applicable, subject to the respective
                brand&apos;s terms and authorised service centre policies.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                4. User Accounts &amp; Acceptable Use
              </h2>
              <p className="type-body type-body--primary">
                Optional user accounts allow you to save liked products and manage your contact
                details for faster showroom enquiries. You agree to provide accurate contact
                information and not to misuse enquiry forms, automated scraping, or website
                content.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                5. Governing Law &amp; Related Policies
              </h2>
              <p className="type-body type-body--primary">
                These Terms &amp; Conditions are governed by the laws of India, with exclusive
                jurisdiction in Hyderabad, Telangana. Please also review our{" "}
                <Link to="/privacy-policy" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link to="/refund-cancellation" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  Refund &amp; Cancellation Policy
                </Link>
                . For customer grievances or data requests, please see the Grievance Officer details in our{" "}
                <Link to="/privacy-policy" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
