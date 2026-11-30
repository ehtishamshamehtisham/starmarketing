import { useRef } from "react";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import BrandLogoItem from "../components/brands/BrandLogoItem";
import FinalCTA from "../components/home/FinalCTA";
import brandsData from "../data/brands.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

export default function Brands() {
  const pageRef = useRef(null);

  useScrollAnimation(pageRef, (gsap) => {
    gsap.from(".brands-page-hero-anim", {
      y: 24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: "power2.out"
    });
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
        <section className="collections-intro section--dark">
          <div className="ds-container collections-intro__inner">
            <div className="brands-page-hero-anim">
              <Eyebrow>Partner Brands</Eyebrow>
            </div>
            <SectionHeading as="h1" variant="collection" className="brands-page-hero-anim" style={{ marginTop: "20px", marginBottom: "20px" }}>
              BRANDS WE BRING TO YOU.
            </SectionHeading>
            <p className="type-body type-body--primary brands-page-hero-anim">
              Discover quality products from leading electrical brands curated by Star Marketing across ceiling fans, linear lighting, switchgear, and household appliances.
            </p>
          </div>
        </section>

        <section className="ds-section section--light">
          <div className="ds-container">
            <div className="brands-directory-grid">
              {brandsData.brands.map((brand) => (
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

