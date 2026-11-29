import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import collectionsData from "../../data/collections.json";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const STAGE_ITEMS = [
  {
    id: "ceiling-fans",
    slug: "ceiling-fans",
    title: "CEILING FANS",
    cardImage: "/images/ceiling-fans/ceiling-fan-main.jpg",
    backdropImage: "/images/hero/star-marketing-hero-fan.jpg",
    backdropPosition: "center 35%"
  },
  {
    id: "tube-lights",
    slug: "tube-lights",
    title: "TUBE LIGHTS",
    cardImage: "/images/tube-lights/tube-light-main.jpg",
    backdropImage: "/images/brand/philosophy-interior.jpg",
    backdropPosition: "center 35%"
  },
  {
    id: "decorative-lighting",
    slug: "decorative-lighting",
    title: "DECORATIVE LIGHTING",
    cardImage: "/images/decorative-lighting/decorative-lighting-main.jpg",
    backdropImage: "/images/decorative-lighting/decorative-lighting-main.jpg",
    backdropPosition: "center 68%"
  },
  {
    id: "home-appliances",
    slug: "home-appliances",
    title: "HOME APPLIANCES",
    cardImage: "/images/home-appliances/home-appliance-main.jpg",
    backdropImage: "/images/brand/showroom-architectural.jpg",
    backdropPosition: "center 35%"
  }
];

export default function CollectionsStage() {
  const published = collectionsData.collections.filter((c) => c.status === "published");
  const items = published.map((col) => {
    const stage = STAGE_ITEMS.find((s) => s.id === col.id);
    return {
      ...col,
      displayTitle: stage?.title || col.title.toUpperCase(),
      cardImage: stage?.cardImage || col.heroImage,
      backdropImage: stage?.backdropImage || col.heroImage,
      backdropPosition: stage?.backdropPosition || "center center"
    };
  });

  const [activeId, setActiveId] = useState(items[0]?.id || "ceiling-fans");
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  const isTrackPaused = isHovered || isManuallyPaused || reducedMotion;

  useEffect(() => {
    if (isTrackPaused || !items.length) return undefined;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = items.findIndex((i) => i.id === prev);
        return items[(idx + 1) % items.length].id;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isTrackPaused, items]);

  return (
    <section className="sig-stage section--dark" aria-label="Interactive Collection Showcase">
      {/* Full-width dynamic crossfading background */}
      <div className="sig-stage__backdrops" aria-hidden="true">
        {items.map((item) => (
          <img
            key={item.id}
            src={item.backdropImage}
            alt=""
            className={`sig-stage__bg-img ${item.id === activeId ? "is-active" : ""}`}
            style={{ objectPosition: item.backdropPosition }}
            loading="lazy"
          />
        ))}
        <div className="sig-stage__scrim" />
      </div>

      {/* Left-to-Right Moving Small Cards inside Full-Width Background */}
      <div
        className={`sig-stage__marquee ${isTrackPaused ? "is-paused" : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="sig-stage__track">
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="sig-stage__group" aria-hidden={dupIndex === 1}>
              {items.map((col) => {
                const isActiveCard = col.id === activeId;
                return (
                  <Link
                    key={`${col.id}-${dupIndex}`}
                    to={`/collections/${col.slug}`}
                    tabIndex={dupIndex === 1 ? -1 : undefined}
                    className={`sig-card ${isActiveCard ? "is-active" : ""}`}
                    onMouseEnter={() => setActiveId(col.id)}
                    onFocus={() => setActiveId(col.id)}
                  >
                    <img
                      src={col.cardImage}
                      alt={dupIndex === 0 ? col.title : ""}
                      className="sig-card__img"
                      loading="lazy"
                    />
                    <div className="sig-card__overlay" />
                    <div className="sig-card__caption">
                      <span className="sig-card__title">{col.displayTitle}</span>
                      <span className="sig-card__line" aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-Right Play / Pause Control */}
      <button
        type="button"
        className="sig-stage__pause"
        onClick={() => setIsManuallyPaused((p) => !p)}
        aria-label={isManuallyPaused ? "Resume collection motion" : "Pause collection motion"}
        title={isManuallyPaused ? "Resume motion" : "Pause motion"}
      >
        {isManuallyPaused ? (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" />
            <rect x="14" y="5" width="4" height="14" />
          </svg>
        )}
      </button>
    </section>
  );
}

