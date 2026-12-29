import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import { useSiteContent } from "../context/SiteContentContext";

export default function RefundPolicy() {
  const { content } = useSiteContent();
  const contact = content.contactInfo || {};
  const businessName = contact.businessName || "Star Marketing";

  return (
    <PageTransition>
      <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
        <div className="ds-container" style={{ maxWidth: "820px" }}>
          <Eyebrow>Legal Notice</Eyebrow>
          <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "14px" }}>
            Refund &amp; Cancellation Policy
          </SectionHeading>
          <p className="type-body" style={{ fontSize: "13px", marginBottom: "28px" }}>
            Effective Date: December 2026 · {businessName}, Hyderabad
          </p>
          <div className="ds-hairline" style={{ marginBottom: "32px" }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                1. Enquiry &amp; Order Cancellation
              </h2>
              <p className="type-body type-body--primary">
                Because {businessName} operates as a showroom and direct-enquiry showcase without
                online checkout, submitting a product enquiry on this website does not place a
                binding order or charge your account. Confirmed showroom or WhatsApp orders may be
                cancelled prior to dispatch or billing by contacting our showroom directly.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                2. Returns &amp; Exchanges
              </h2>
              <p className="type-body type-body--primary">
                Unopened, unused products in their original manufacturer-sealed packaging with the
                original invoice may be considered for exchange or store credit within 7 days of
                purchase at our Troop Bazaar, Hyderabad showroom, subject to physical inspection.
                Cut-to-length electrical cables, installed fixtures, and special-order items are
                non-returnable unless found defective upon delivery.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                3. Defective Products &amp; Warranty Support
              </h2>
              <p className="type-body type-body--primary">
                If a product arrives damaged or exhibits a manufacturing defect, please notify us
                within 48 hours of receipt with your invoice details. After initial inspection,
                eligible warranty repairs or replacements are handled in accordance with the
                respective brand&apos;s official warranty terms.
              </p>
            </div>

            <div>
              <h2 className="type-subheading" style={{ marginBottom: "10px", fontWeight: 500 }}>
                4. Refunds &amp; Transparent Billing
              </h2>
              <p className="type-body type-body--primary">
                Approved refunds for pre-paid showroom or wholesale orders are processed back to
                the original payment method within 5–7 business days with no hidden deductions. For
                assistance, please{" "}
                <Link to="/contact" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  contact our showroom
                </Link>{" "}
                with your invoice number.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
