import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import ParallaxImage from "../animations/ParallaxImage";
import siteConfig from "../../data/siteConfig.json";

export default function BrandShowcase() {
  const { business } = siteConfig;

  return (
    <section className="ds-section section--light">
      <div className="ds-container chapter-split chapter-split--reverse">
        <div>
          <RevealText>
            <SectionHeading variant="section" style={{ marginBottom: "22px" }}>
              A THOUGHTFUL APPROACH TO EVERY SPACE.
            </SectionHeading>
          </RevealText>
          <RevealText delay={0.16}>
            <p className="type-body type-body--primary" style={{ marginBottom: "18px" }}>
              {business.description}
            </p>
            <p className="type-body">
              {business.verified && business.experienceYears
                ? `Serving residential and commercial interiors with ${business.experienceYears} years of verified industry experience.`
                : "Verified manufacturer brand identities, showroom credentials, and warranty documentation are displayed strictly as confirmed by the client."}
            </p>
          </RevealText>
        </div>

        <ParallaxImage
          src="/images/brand/showroom-architectural.jpg"
          alt="Star Marketing architectural lighting and appliance showcase"
          ratio="16x9"
        />
      </div>
    </section>
  );
}

