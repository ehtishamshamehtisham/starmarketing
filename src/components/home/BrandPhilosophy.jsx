import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import ParallaxImage from "../animations/ParallaxImage";

export default function BrandPhilosophy() {
  return (
    <section className="ds-section section--light">
      <div className="ds-container chapter-split">
        <div>
          <RevealText>
            <SectionHeading variant="section" style={{ marginBottom: "28px" }}>
              THE DETAILS DEFINE THE EXPERIENCE.
            </SectionHeading>
          </RevealText>
          <RevealText delay={0.16}>
            <p className="type-body type-body--primary" style={{ marginBottom: "20px" }}>
              Star Marketing brings together a focused selection of ceiling fans, linear tube lights, decorative fixtures, and household electrical appliances chosen for calm presence and dependable performance.
            </p>
            <p className="type-body">
              Rather than crowding rooms with visual noise, every product is selected to integrate quietly into modern architecture—balancing airflow, illumination, and materiality.
            </p>
          </RevealText>
        </div>

        <ParallaxImage
          src="/images/brand/philosophy-interior.jpg"
          alt="Dark obsidian architectural interior with recessed linear lighting"
          ratio="16x9"
        />
      </div>
    </section>
  );
}

