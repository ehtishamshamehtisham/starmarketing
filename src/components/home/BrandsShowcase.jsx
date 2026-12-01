import { useRef } from "react";
import { Link } from "react-router-dom";
import BrandLogoItem from "../brands/BrandLogoItem";
import SectionHeading from "../common/SectionHeading";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";
import { useSiteContent } from "../../context/SiteContentContext";

export default function BrandsShowcase() {
  const sectionRef = useRef(null);
  const { content } = useSiteContent();
  const featuredBrands = content.brands || [];

  useScrollAnimation(sectionRef, (gsap) => {
    gsap.from(".brands-header-anim", {
      y: 20,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "opacity,transform",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 94%",
        once: true
      }
    });

    gsap.from(".brand-grid-anim", {
      y: 18,
      opacity: 0,
      duration: 0.55,
      stagger: 0.035,
      ease: "power2.out",
      clearProps: "opacity,transform",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 92%",
        once: true
      }
    });

    gsap.from(".brands-cta-anim", {
      y: 14,
      opacity: 0,
      duration: 0.55,
      ease: "power2.out",
      clearProps: "opacity,transform",
      scrollTrigger: {
        trigger: ".brands-cta-anim",
        start: "top 96%",
        once: true
      }
    });
  });

  return (
    <section ref={sectionRef} className="ds-section section--light brands-showcase-section" aria-label="Brands We Bring To You">
      <div className="ds-container">
        <div className="brands-showcase__header">
          <div className="brands-header-anim">
            <SectionHeading variant="section">
              BRANDS WE BRING TO YOU.
            </SectionHeading>
          </div>
          <p className="type-body type-body--primary brands-header-anim" style={{ margin: "18px auto 0", textAlign: "center" }}>
            Discover quality products from leading electrical brands.
          </p>
        </div>

        <div className="brands-showcase-grid">
          {featuredBrands.map((brand) => (
            <BrandLogoItem key={brand.id} brand={brand} className="brand-grid-anim" clickable />
          ))}
        </div>

        <div className="brands-showcase__footer brands-cta-anim">
          <Link to="/brands" className="ds-btn ds-btn--text brands-view-all-link">
            <span className="ds-btn__label">VIEW ALL BRANDS</span>
            <span className="ds-btn__arrow" aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

