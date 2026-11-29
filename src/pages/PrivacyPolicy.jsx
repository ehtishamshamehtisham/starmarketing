import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";

export default function PrivacyPolicy() {
  return (
    <PageTransition>
      <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
        <div className="ds-container" style={{ maxWidth: "820px" }}>
          <Eyebrow>Legal Notice</Eyebrow>
          <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "28px" }}>
            Privacy Policy
          </SectionHeading>
          <div className="ds-hairline" style={{ marginBottom: "28px" }} />
          <p className="type-body type-body--primary" style={{ marginBottom: "20px" }}>
            Star Marketing respects visitor privacy. This static showcase website is designed strictly for product discovery and customer enquiries.
          </p>
          <p className="type-body">
            Information submitted via enquiry forms (such as name, phone number, optional email, and product interest) is used solely to respond to your product request. A complete privacy disclosure matching the final form service and business details will be published prior to launch.
          </p>
        </div>
      </section>
    </PageTransition>
  );
}
