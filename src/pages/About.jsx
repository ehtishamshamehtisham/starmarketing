import { useRef } from "react";
import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useSiteContent } from "../context/SiteContentContext";

const DISCIPLINES = [
  {
    index: "01",
    title: "Airflow",
    desc: "Sculpted ceiling fans balancing quiet circulation and understated presence.",
    to: "/collections/ceiling-fans"
  },
  {
    index: "02",
    title: "Linear Light",
    desc: "Architectural tube lighting tailored for clean ceiling lines and everyday clarity.",
    to: "/collections/tube-lights"
  },
  {
    index: "03",
    title: "Statement Fixtures",
    desc: "Decorative luminaires composed to anchor dining rooms and foyers.",
    to: "/collections/decorative-lighting"
  },
  {
    index: "04",
    title: "Daily Comfort",
    desc: "Essential household electrical appliances selected with architectural discipline.",
    to: "/collections/home-appliances"
  }
];

export default function About() {
  const pageRef = useRef(null);
  const { content } = useSiteContent();
  const about = content.aboutPage;

  useScrollAnimation(pageRef, (gsap) => {
    const heroTl = gsap.timeline({ defaults: { ease: "power2.out" } });
    heroTl
      .from(".about-hero-eyebrow", { y: 16, opacity: 0, duration: 0.7 })
      .from(".about-hero-title", { y: 34, opacity: 0, duration: 0.95 }, "-=0.45")
      .from(".about-hero-copy", { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, "-=0.55")
      .fromTo(
        ".about-hero-curtain",
        { clipPath: "inset(14% 0% 0% 0%)", opacity: 0.35 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.2 },
        "-=0.8"
      );

    gsap.utils.toArray(".about-reveal-group").forEach((group) => {
      gsap.from(group.querySelectorAll(".about-reveal-item"), {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: group, start: "top 80%", once: true }
      });
    });

    gsap.utils.toArray(".about-draw-line").forEach((line) => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: { trigger: line, start: "top 86%", once: true }
        }
      );
    });
  });

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* 01 · Warm Ivory Brand Introduction */}
        <section className="ds-section section--light" style={{ paddingTop: "160px" }}>
          <div className="ds-container chapter-split">
            <div>
              <div className="about-hero-eyebrow">
                <Eyebrow>{about.eyebrow}</Eyebrow>
              </div>
              <SectionHeading as="h1" variant="collection" className="about-hero-title" style={{ marginTop: "18px", marginBottom: "24px" }}>
                {about.heading}
              </SectionHeading>
              <p className="type-body type-body--primary about-hero-copy" style={{ marginBottom: "20px" }}>
                {about.description}
              </p>
              <p className="type-body about-hero-copy" style={{ marginBottom: "28px" }}>
                {about.secondaryParagraph}
              </p>
              <blockquote
                className="about-hero-copy"
                style={{
                  borderLeft: "1.5px solid var(--color-champagne)",
                  paddingLeft: "18px",
                  fontFamily: "var(--font-display)",
                  fontSize: "22px",
                  lineHeight: 1.4,
                  color: "var(--color-graphite)"
                }}
              >
                &ldquo;{about.quote}&rdquo;
              </blockquote>
            </div>

            <div className="about-hero-curtain">
              <div className="exhibition-media-curtain ratio-3x4">
                <img
                  src={about.portraitImage}
                  alt={`${about.founderName} — ${about.founderLabel}`}
                  className="cover-img exhibition-img"
                  style={{ objectPosition: "center top" }}
                  loading="eager"
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "12px",
                  fontSize: "11px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "var(--text-muted-light)"
                }}
              >
                <span>{about.founderLabel}</span>
                <span>{about.founderName}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 02 · Design Discipline Cards */}
        <section className="ds-section section--light section--white about-reveal-group">
          <div className="ds-container">
            <div className="about-reveal-item">
              <Eyebrow>Design Discipline</Eyebrow>
              <SectionHeading variant="section" style={{ marginTop: "18px", marginBottom: "20px", maxWidth: "820px" }}>
                Thoughtful Integration Across Lighting, Air, and Living.
              </SectionHeading>
            </div>
            <div className="about-draw-line" />

            <div className="about-disciplines-grid">
              {DISCIPLINES.map((item) => (
                <Link key={item.index} to={item.to} className="about-discipline-card about-reveal-item">
                  <span className="exhibition-index">{item.index}</span>
                  <h3 className="about-discipline-card__title">{item.title}</h3>
                  <p className="type-body" style={{ fontSize: "15px", flex: 1 }}>
                    {item.desc}
                  </p>
                  <span className="about-discipline-card__cta">
                    Explore <span aria-hidden="true">↗</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <FinalCTA />
      </div>
    </PageTransition>
  );
}
