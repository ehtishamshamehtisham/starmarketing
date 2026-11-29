import { useRef } from "react";
import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import FinalCTA from "../components/home/FinalCTA";
import collectionsData from "../data/collections.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

export default function Collections() {
  const pageRef = useRef(null);
  const published = collectionsData.collections.filter((c) => c.status === "published");

  useScrollAnimation(pageRef, (gsap) => {
    const introTl = gsap.timeline({ defaults: { ease: "power2.out" } });
    introTl
      .from(".col-hero-eyebrow", { y: 18, opacity: 0, duration: 0.7 })
      .from(".col-hero-title", { y: 36, opacity: 0, duration: 0.95 }, "-=0.45")
      .from(".col-hero-lead", { y: 20, opacity: 0, duration: 0.8 }, "-=0.55")
      .from(".col-jump-pill", { y: 16, opacity: 0, duration: 0.65, stagger: 0.08 }, "-=0.5");

    gsap.utils.toArray(".exhibition-row").forEach((row) => {
      const media = row.querySelector(".exhibition-media-curtain");
      const img = row.querySelector(".exhibition-img");
      const copyItems = row.querySelectorAll(".exhibition-copy-item");

      if (media && img) {
        gsap.fromTo(
          media,
          { clipPath: "inset(14% 0% 0% 0%)", opacity: 0.3 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 1.25,
            ease: "power2.out",
            scrollTrigger: { trigger: row, start: "top 80%", once: true }
          }
        );
        gsap.fromTo(
          img,
          { scale: 1.1 },
          {
            scale: 1,
            duration: 1.35,
            ease: "power2.out",
            scrollTrigger: { trigger: row, start: "top 80%", once: true }
          }
        );
      }

      if (copyItems.length) {
        gsap.from(copyItems, {
          y: 28,
          opacity: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top 78%", once: true }
        });
      }
    });
  });

  const scrollToCollection = (slug) => {
    const target = document.getElementById(`exhibition-${slug}`);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -96, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Pure Dark Obsidian Introduction */}
        <section className="collections-intro section--dark">
          <div className="ds-container collections-intro__inner">
            <div className="col-hero-eyebrow">
              <Eyebrow>Curated Exhibition</Eyebrow>
            </div>
            <SectionHeading as="h1" variant="collection" className="col-hero-title" style={{ marginTop: "20px", marginBottom: "20px" }}>
              EXPLORE THE COLLECTIONS.
            </SectionHeading>
            <p className="type-body type-body--primary col-hero-lead">
              A considered selection for modern spaces—curated across ceiling fans, linear tube lights, decorative lighting, and household electrical appliances.
            </p>

            {/* Quick-Jump Discipline Index */}
            <div className="collections-jump-bar" aria-label="Jump to collection">
              {published.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  className="col-jump-pill"
                  onClick={() => scrollToCollection(col.slug)}
                >
                  <span className="col-jump-pill__idx">{col.index}</span>
                  <span>{col.title}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Warm Ivory Staggered Exhibition Chapters */}
        <section className="ds-section section--light">
          <div className="ds-container exhibition-list">
            {published.map((col, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <article
                  key={col.id}
                  id={`exhibition-${col.slug}`}
                  className={`exhibition-row ${isReversed ? "is-reversed" : ""}`}
                >
                  <Link
                    to={`/collections/${col.slug}`}
                    className="exhibition-media-link"
                    aria-label={`Explore ${col.title}`}
                  >
                    <div className="exhibition-media-curtain ratio-3x4">
                      <img
                        src={col.heroImage}
                        alt={col.title}
                        className="cover-img exhibition-img"
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  </Link>

                  <div className="exhibition-copy">
                    <div className="exhibition-copy-item">
                      <span className="exhibition-index">{col.index}</span>
                    </div>
                    <div className="exhibition-copy-item">
                      <SectionHeading variant="product" style={{ marginTop: "10px", marginBottom: "18px" }}>
                        {col.title}
                      </SectionHeading>
                    </div>
                    <p className="type-body type-body--primary exhibition-copy-item" style={{ marginBottom: "28px" }}>
                      {col.description}
                    </p>
                    <div className="exhibition-copy-item exhibition-meta-line">
                      <span>{col.eyebrow}</span>
                    </div>
                    <div className="exhibition-copy-item" style={{ marginTop: "28px" }}>
                      <Button to={`/collections/${col.slug}`} arrow="↗">
                        Enter {col.title}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <FinalCTA />
      </div>
    </PageTransition>
  );
}
