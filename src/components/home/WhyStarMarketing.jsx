import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";

const pillars = [
  {
    index: "01",
    title: "Curated Selection",
    copy: "A focused exhibition of reliable fans, tube lights, decorative fixtures, and home appliances rather than overwhelming volume."
  },
  {
    index: "02",
    title: "Multiple Categories",
    copy: "Coordinated electrical solutions across airflow, linear illumination, statement lighting, and household comfort."
  },
  {
    index: "03",
    title: "Personal Assistance",
    copy: "Direct guidance for homeowners, interior designers, and project enquiries—matching the right piece to every space."
  },
  {
    index: "04",
    title: "Verified Transparency",
    copy: "Clear product specifications and manufacturer warranty details shared accurately as confirmed by each brand."
  }
];

export default function WhyStarMarketing() {
  return (
    <section className="ds-section section--light section--white">
      <div className="ds-container">
        <RevealText>
          <SectionHeading variant="section" style={{ maxWidth: "820px" }}>
            CONSIDERED GUIDANCE FOR EVERY SPACE.
          </SectionHeading>
        </RevealText>

        <div className="editorial-pillars">
          {pillars.map((item) => (
            <div key={item.index} className="editorial-pillar">
              <span className="editorial-panel__index">{item.index}</span>
              <h3 className="editorial-pillar__title">{item.title}</h3>
              <p className="type-body">{item.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

