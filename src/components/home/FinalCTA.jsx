import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RevealText from "../animations/RevealText";
import { useSiteContent } from "../../context/SiteContentContext";

export default function FinalCTA() {
  const { content } = useSiteContent();
  const { contactInfo } = content;
  const cleanWa = String(contactInfo.whatsapp || "").replace(/\D+/g, "");
  const whatsappUrl = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        "Hello Star Marketing, I would like to enquire about your electrical appliances and lighting collections."
      )}`
    : null;

  return (
    <section className="ds-section section--dark">
      <div className="ds-container" style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <RevealText>
          <SectionHeading variant="section" style={{ marginBottom: "24px", maxWidth: "900px" }}>
            LET&apos;S FIND WHAT FITS YOUR SPACE.
          </SectionHeading>
        </RevealText>
        <RevealText delay={0.16}>
          <p className="type-body" style={{ margin: "0 auto 40px", textAlign: "center" }}>
            Reach out for model availability, finish options, or tailored recommendations across ceiling fans, lighting, and home appliances.
          </p>
        </RevealText>

        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center" }}>
          <Button to="/contact" arrow="↗">
            Enquire Now
          </Button>
          {whatsappUrl ? (
            <Button href={whatsappUrl} arrow="↗">
              Connect on WhatsApp
            </Button>
          ) : (
            <Button to="/contact" variant="text" arrow="↗">
              Contact Showroom
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
