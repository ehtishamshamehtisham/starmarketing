import { useRef, useState } from "react";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RevealText from "../animations/RevealText";
import FinishSelector from "../products/FinishSelector";
import productsData from "../../data/products.json";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function FanExperience() {
  const sectionRef = useRef(null);
  const fan = productsData.products.find((p) => p.id === "ceiling-fan") || productsData.products[0];
  const [selectedFinish, setSelectedFinish] = useState(fan?.finishes?.[0]?.id || "");
  const activeFinishObj = fan?.finishes?.find((f) => f.id === selectedFinish) || fan?.finishes?.[0];

  useScrollAnimation(sectionRef, (gsap) => {
    gsap.from(sectionRef.current.querySelectorAll(".reveal-item"), {
      y: 40,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 78%",
        once: true
      }
    });

    if (window.innerWidth >= 768) {
      gsap.to(".fan-showcase-float", {
        yPercent: -5,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      });
    }
  });

  if (!fan) return null;

  return (
    <section ref={sectionRef} className="ds-section section--light">
      <div className="ds-container chapter-split">
        <div className="ratio-4x5 fan-showcase-float">
          <img
            src={activeFinishObj?.lightImage || activeFinishObj?.image || fan.images.hero}
            alt={fan.name}
            className="cover-img finish-image"
            loading="lazy"
          />
        </div>

        <div>
          <RevealText>
            <SectionHeading variant="section" style={{ marginBottom: "22px" }}>
              ENGINEERED FOR AIR. DESIGNED FOR SPACE.
            </SectionHeading>
          </RevealText>

          <p className="type-body type-body--primary reveal-item" style={{ marginBottom: "28px" }}>
            {fan.description}
          </p>

          <div className="reveal-item" style={{ marginBottom: "32px" }}>
            <div className="spec-row__key" style={{ marginBottom: "10px" }}>
              Preview Finishes
            </div>
            <FinishSelector
              finishes={fan.finishes}
              selectedId={selectedFinish}
              onSelect={setSelectedFinish}
            />
          </div>

          <div className="reveal-item" style={{ marginBottom: "36px" }}>
            {fan.features.map((feat) => (
              <div key={feat.title} style={{ padding: "14px 0", borderTop: "1px solid var(--current-border)" }}>
                <div style={{ fontSize: "14px", color: "var(--current-text)", letterSpacing: "0.06em" }}>
                  {feat.title}
                </div>
                <div style={{ fontSize: "14px", color: "var(--current-muted)", marginTop: "4px" }}>
                  {feat.detail}
                </div>
              </div>
            ))}
          </div>

          <div className="reveal-item">
            <Button to="/collections/ceiling-fans" arrow="↗">
              Discover Fans
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

