import { useRef } from "react";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import BrandLogoItem from "../components/brands/BrandLogoItem";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useSiteContent } from "../context/SiteContentContext";

export default function Brands() {
  const pageRef = useRef(null);
  const { content } = useSiteContent();
  const brands = content.brands || [];

  useScrollAnimation(pageRef, (gsap) => {
    gsap.from(".brands-directory-card", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.035,
      ease: "power2.out",
      clearProps: "opacity,transform",
      scrollTrigger: {
        trigger: ".brands-directory-grid",
        start: "top 92%",
        once: true
      }
    });
  });

  return (
    <PageTransition>
      <div ref={pageRef}>
        <section
          className="ds-section section--light"
          style={{ paddingTop: "calc(var(--header-height) + var(--space-5))" }}
          aria-label="Our Brands"
        >
          <div className="ds-container">
            <div style={{ maxWidth: "740px", marginBottom: "var(--space-5)" }}>
              <Eyebrow>Partner Brands · Hyderabad</Eyebrow>
              <SectionHeading as="h1" variant="section" style={{ marginTop: "14px", marginBottom: "14px" }}>
                TRUSTED ELECTRICAL &amp; APPLIANCE BRANDS IN HYDERABAD.
              </SectionHeading>
              <p className="type-body type-body--primary">
                Explore authentic ceiling fans, LED lighting, modular switches, switchgear, and kitchen appliances from 16 leading brands at our Troop Bazaar, Koti showroom.
              </p>
            </div>
            <div className="brands-directory-grid">
              {brands.map((brand) => (
                <div key={brand.id} className="brands-directory-card">
                  <BrandLogoItem brand={brand} />
                  <p className="type-body" style={{ fontSize: "14px", textAlign: "center", marginTop: "12px" }}>
                    {brand.summary}
                  </p>
                  <div className="brands-directory-cats">
                    {brand.categories.map((cat) => (
                      <span key={cat}>{cat}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FinalCTA />
      </div>
    </PageTransition>
  );
}

