import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useReducedMotion } from "../hooks/useReducedMotion";

const MOSAIC_TILES = [
  {
    id: "m1",
    area: "tile-left-tall",
    src: "/images/ceiling-fans/ceiling-fan-main.jpg",
    title: "Signature Ceiling Fan · Walnut & Champagne",
    category: "Ceiling Fans"
  },
  {
    id: "m2",
    area: "tile-top-wide",
    src: "/images/brand/philosophy-interior.jpg",
    title: "Architectural Living · Recessed Linear Illumination",
    category: "Living Spaces"
  },
  {
    id: "m3",
    area: "tile-mid-left",
    src: "/images/tube-lights/tube-light-main.jpg",
    title: "Architectural Linear LED Luminaire",
    category: "Tube Lights"
  },
  {
    id: "m4",
    area: "tile-mid-center",
    src: "/images/ceiling-fans/ceiling-fan-light.jpg",
    title: "Walnut & Matte Black Ceiling Fan",
    category: "Ceiling Fans"
  },
  {
    id: "m5",
    area: "tile-bottom-wide",
    src: "/images/brand/showroom-architectural.jpg",
    title: "Evening Architectural Exhibition",
    category: "Living Spaces"
  },
  {
    id: "m6",
    area: "tile-col4-top",
    src: "/images/decorative-lighting/decorative-lighting-main.jpg",
    title: "Halo Ring Decorative Chandelier",
    category: "Decorative Lighting"
  },
  {
    id: "m7",
    area: "tile-col4-bottom",
    src: "/images/home-appliances/home-appliance-main.jpg",
    title: "Home Climate & Air Care Tower",
    category: "Home Appliances"
  },
  {
    id: "m8",
    area: "tile-col5-top",
    src: "/images/tube-lights/tube-light-light.jpg",
    title: "Suspended Linear Tube · Warm Ivory",
    category: "Tube Lights"
  },
  {
    id: "m9",
    area: "tile-col5-bottom",
    src: "/images/home-appliances/home-appliance-light.jpg",
    title: "Minimalist Air Care Tower · Daylight",
    category: "Home Appliances"
  }
];

const ARCHIVE_CATEGORIES = ["All", "Ceiling Fans", "Tube Lights", "Decorative Lighting", "Home Appliances", "Living Spaces"];

export default function Gallery() {
  const pageRef = useRef(null);
  const archiveGridRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const reducedMotion = useReducedMotion();

  const filteredItems =
    activeFilter === "All"
      ? MOSAIC_TILES
      : MOSAIC_TILES.filter((item) => item.category === activeFilter);

  useScrollAnimation(pageRef, (gsapInstance) => {
    gsapInstance.from(".mosaic-tile__img", {
      scale: 1.07,
      duration: 0.95,
      stagger: 0.04,
      ease: "power2.out",
      clearProps: "transform"
    });
  });

  useEffect(() => {
    if (reducedMotion || !archiveGridRef.current) return;
    const cards = archiveGridRef.current.querySelectorAll(".gallery-tile");
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: "power2.out" }
    );
  }, [activeFilter, reducedMotion]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % MOSAIC_TILES.length);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + MOSAIC_TILES.length) % MOSAIC_TILES.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  const activeLightbox = lightboxIdx !== null ? MOSAIC_TILES[lightboxIdx] : null;

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Full-Bleed Dark Bento Mosaic Right Below Navbar */}
        <section className="gallery-mosaic-wrap section--dark" aria-label="Curated Architectural Photo Mosaic">
          <div className={`gallery-mosaic ${hoveredId ? "has-hover" : ""}`}>
            {MOSAIC_TILES.map((tile, idx) => {
              const isFocused = hoveredId === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  className={`mosaic-tile ${tile.area} ${isFocused ? "is-focused" : ""}`}
                  onMouseEnter={() => setHoveredId(tile.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(tile.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Inspect ${tile.title}`}
                >
                  <img
                    src={tile.src}
                    alt={tile.title}
                    className="mosaic-tile__img"
                    loading="eager"
                  />
                  <div className="mosaic-tile__vignette" />
                  <div className="mosaic-tile__caption">
                    <span className="mosaic-tile__cat">{tile.category}</span>
                    <span className="mosaic-tile__title">{tile.title}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Warm Ivory Editorial Study & Filterable Archive */}
        <section className="ds-section section--light">
          <div className="ds-container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "40px" }}>
              <div>
                <Eyebrow>Visual Archive</Eyebrow>
                <SectionHeading as="h1" variant="section" style={{ marginTop: "14px" }}>
                  GALLERY.
                </SectionHeading>
              </div>
              <p className="type-body type-body--primary">
                Select any frame above or filter below to explore our ceiling fans, tube lights, decorative fixtures, and interiors in full scale.
              </p>
            </div>

            <div className="gallery-filter-bar" role="tablist" aria-label="Filter gallery">
              {ARCHIVE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === cat}
                  className={`gallery-filter-btn ${activeFilter === cat ? "is-active" : ""}`}
                  onClick={() => setActiveFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div ref={archiveGridRef} className="gallery-editorial-grid">
              {filteredItems.map((item) => {
                const origIdx = MOSAIC_TILES.findIndex((m) => m.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="gallery-tile"
                    onClick={() => setLightboxIdx(origIdx)}
                    aria-label={`View ${item.title}`}
                  >
                    <div className="exhibition-media-curtain ratio-4x5">
                      <img src={item.src} alt={item.title} className="cover-img exhibition-img" loading="lazy" />
                    </div>
                    <div className="gallery-tile__meta">
                      <span className="gallery-tile__cat">{item.category}</span>
                      <span className="gallery-tile__title">{item.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <FinalCTA />
      </div>

      {activeLightbox ? (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="gallery-lightbox__close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close image preview"
          >
            &times;
          </button>

          <button
            type="button"
            className="gallery-lightbox__nav gallery-lightbox__nav--prev"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i - 1 + MOSAIC_TILES.length) % MOSAIC_TILES.length);
            }}
            aria-label="Previous image"
          >
            &larr;
          </button>

          <button
            type="button"
            className="gallery-lightbox__nav gallery-lightbox__nav--next"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i + 1) % MOSAIC_TILES.length);
            }}
            aria-label="Next image"
          >
            &rarr;
          </button>

          <div className="gallery-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <img src={activeLightbox.src} alt={activeLightbox.title} />
            <div className="gallery-lightbox__caption">
              <span>{activeLightbox.category}</span>
              <span>{activeLightbox.title}</span>
            </div>
          </div>
        </div>
      ) : null}
    </PageTransition>
  );
}
