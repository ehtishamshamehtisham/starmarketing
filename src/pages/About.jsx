import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import ParallaxImage from "../components/animations/ParallaxImage";
import FinalCTA from "../components/home/FinalCTA";
import siteConfig from "../data/siteConfig.json";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

const PHILOSOPHY_PILLARS = [
  {
    id: "restraint",
    index: "01",
    title: "Material Restraint",
    copy: "Dark obsidian finishes, warm walnut tones, and brushed champagne accents chosen to belong quietly within refined residential interiors.",
    image: "/images/brand/showroom-architectural.jpg"
  },
  {
    id: "engineering",
    index: "02",
    title: "Quiet Performance",
    copy: "Every ceiling fan, linear tube light, and home appliance is selected for calm daily function without intrusive noise or visual clutter.",
    image: "/images/brand/craft-detail.jpg"
  },
  {
    id: "honesty",
    index: "03",
    title: "Honest Presentation",
    copy: "Verified specifications, real available finishes, and transparent manufacturer terms presented clearly for homeowners and architects.",
    image: "/images/brand/philosophy-interior.jpg"
  }
];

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
  const [activePillarId, setActivePillarId] = useState(PHILOSOPHY_PILLARS[0].id);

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
                <Eyebrow>About Star Marketing</Eyebrow>
              </div>
              <SectionHeading as="h1" variant="collection" className="about-hero-title" style={{ marginTop: "18px", marginBottom: "24px" }}>
                A Quiet Standard for Everyday Spaces.
              </SectionHeading>
              <p className="type-body type-body--primary about-hero-copy" style={{ marginBottom: "20px" }}>
                {siteConfig.business.description}
              </p>
              <p className="type-body about-hero-copy" style={{ marginBottom: "28px" }}>
                Our selection approach avoids visual excess—focusing on ceiling fans, linear tube lighting, statement fixtures, and household electricals that serve modern interiors with lasting dependability.
              </p>
              <blockquote
                className="about-hero-copy"
                style={{
                  borderLeft: "1.5px solid var(--color-champagne)",
                  paddingLeft: "18px",
                  marginBottom: "32px",
                  fontFamily: "var(--font-display)",
                  fontSize: "22px",
                  lineHeight: 1.4,
                  color: "var(--color-graphite)"
                }}
              >
                &ldquo;Every appliance inside a home should earn its place—quiet in motion, honest in material, and effortless to live with.&rdquo;
              </blockquote>
              <div className="about-hero-copy">
                <Button to="/collections" arrow="↗">
                  Explore Collections
                </Button>
              </div>
            </div>

            <div className="about-hero-curtain">
              <div className="exhibition-media-curtain ratio-3x4">
                <img
                  src="/images/brand/founder-portrait.jpg"
                  alt="Founder portrait inside Star Marketing architectural showroom"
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
                <span>Founder &amp; Direction</span>
                <span>Placeholder portrait · Client photo pending</span>
              </div>
            </div>
          </div>
        </section>

        {/* 02 · Obsidian Interactive Philosophy */}
        <section className="ds-section section--dark about-reveal-group">
          <div className="ds-container chapter-split chapter-split--reverse">
            <div className="about-pillar-visual ratio-4x5 about-reveal-item">
              {PHILOSOPHY_PILLARS.map((pillar) => (
                <img
                  key={pillar.id}
                  src={pillar.image}
                  alt={pillar.title}
                  className={`about-pillar-img ${pillar.id === activePillarId ? "is-active" : ""}`}
                  loading="lazy"
                />
              ))}
            </div>

            <div>
              <div className="about-reveal-item">
                <Eyebrow>Product Approach</Eyebrow>
                <SectionHeading variant="section" style={{ marginTop: "18px", marginBottom: "28px" }}>
                  Curated Over Crowded.
                </SectionHeading>
              </div>

              <div className="about-pillars-list">
                {PHILOSOPHY_PILLARS.map((pillar) => {
                  const active = pillar.id === activePillarId;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      className={`about-pillar-item about-reveal-item ${active ? "is-active" : ""}`}
                      onMouseEnter={() => setActivePillarId(pillar.id)}
                      onFocus={() => setActivePillarId(pillar.id)}
                      onClick={() => setActivePillarId(pillar.id)}
                    >
                      <div className="about-pillar-item__head">
                        <span className="editorial-panel__index">{pillar.index}</span>
                        <span className="about-pillar-item__title">{pillar.title}</span>
                      </div>
                      <p className="type-body" style={{ fontSize: "15px" }}>
                        {pillar.copy}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 03 · Warm Ivory Design Discipline Cards */}
        <section className="ds-section section--light about-reveal-group">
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

        {/* 04 · Charcoal Transparency & Verified Details */}
        <section className="ds-section section--charcoal about-reveal-group">
          <div className="ds-container chapter-split">
            <div className="about-reveal-item">
              <Eyebrow>Verified Information</Eyebrow>
              <SectionHeading variant="section" style={{ marginTop: "18px", marginBottom: "20px" }}>
                Transparency First.
              </SectionHeading>
              <div className="about-draw-line" style={{ marginBottom: "24px" }} />
              <p className="type-body type-body--primary">
                {siteConfig.contact.verified && siteConfig.contact.address
                  ? `Visit Star Marketing at ${siteConfig.contact.address} — Phone / WhatsApp: ${siteConfig.contact.phone} · Email: ${siteConfig.contact.email}.`
                  : "Confirmed company background, partner brand names, showroom address, and official contact details will appear here once finalized by Star Marketing."}
              </p>
            </div>

            <div className="about-reveal-item exhibition-media-curtain">
              <ParallaxImage
                src="/images/brand/craft-detail.jpg"
                alt="Star Marketing architectural hardware and material craft"
                ratio="16x9"
              />
            </div>
          </div>
        </section>

        <FinalCTA />
      </div>
    </PageTransition>
  );
}
