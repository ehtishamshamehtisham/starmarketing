import { useRef } from "react";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RevealText from "../animations/RevealText";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function LightingExperience() {
  const sectionRef = useRef(null);

  useScrollAnimation(sectionRef, (gsap) => {
    gsap.fromTo(
      ".lighting-glow-beam",
      { opacity: 0, scaleX: 0.75 },
      {
        opacity: 1,
        scaleX: 1,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true
        }
      }
    );

    gsap.from(".lighting-split__img", {
      scale: 1.06,
      opacity: 0,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
        once: true
      }
    });
  });

  return (
    <section ref={sectionRef} className="lighting-split lighting-section">
      {/* Left Half: Dark Charcoal Storytelling */}
      <div className="lighting-split__left">
        <div className="lighting-glow-beam" aria-hidden="true" />
        <RevealText>
          <SectionHeading variant="section" style={{ marginBottom: "22px" }}>
            LIGHT. SHAPED WITH PURPOSE.
          </SectionHeading>
        </RevealText>
        <RevealText delay={0.16}>
          <p className="type-body type-body--primary" style={{ marginBottom: "18px" }}>
            From crisp linear tube lighting for daily clarity to sculptural halo luminaires for evening atmosphere, Star Marketing curates lighting that defines the room without dominating it.
          </p>
          <p className="type-body" style={{ marginBottom: "36px" }}>
            Warm and neutral illumination options are noted strictly where supported by the verified product specifications.
          </p>
        </RevealText>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "center" }}>
          <Button to="/collections/tube-lights" arrow="↗">
            Explore Tube Lights
          </Button>
          <Button to="/collections/decorative-lighting" variant="text" arrow="↗">
            Decorative Lighting
          </Button>
        </div>
      </div>

      {/* Right Half: Full-Bleed Warm Ivory Lighting Showcase */}
      <div className="lighting-split__right">
        <img
          src="/images/tube-lights/tube-light-light.jpg"
          alt="Suspended matte black and brushed champagne linear LED luminaire against warm ivory wall"
          className="lighting-split__img"
          loading="lazy"
        />
      </div>
    </section>
  );
}
