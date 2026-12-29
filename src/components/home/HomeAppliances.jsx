import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RevealText from "../animations/RevealText";
import RevealImage from "../animations/RevealImage";

export default function HomeAppliances() {
  return (
    <section className="ds-section section--light">
      <div className="ds-container chapter-split">
        <RevealImage
          src="/images/home-appliances/home-appliance-light.webp"
          alt="Curated household climate and air care appliance"
          ratio="4x5"
        />

        <div>
          <RevealText>
            <SectionHeading variant="section" style={{ marginBottom: "22px" }}>
              EVERYDAY COMFORT. REFINED.
            </SectionHeading>
          </RevealText>
          <RevealText delay={0.16}>
            <p className="type-body type-body--primary" style={{ marginBottom: "18px" }}>
              Essential home appliances chosen for quiet engineering, tactile restraint, and seamless integration into living spaces.
            </p>
            <p className="type-body" style={{ marginBottom: "36px" }}>
              Each appliance is presented individually with direct enquiry options so our team can share confirmed availability and model details.
            </p>
          </RevealText>
          <Button to="/collections/home-appliances" arrow="↗">
            Explore Home Appliances
          </Button>
        </div>
      </div>
    </section>
  );
}

