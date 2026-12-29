import { useEffect, useState } from "react";
import Button from "../common/Button";
import brandsData from "../../data/brands.json";
import { useReducedMotion } from "../../hooks/useReducedMotion";

/**
 * 10 curated Brand + Product marquee entries (left-to-right).
 * Cards use 1:1 square format; hovering/focusing any card swaps the
 * full-width brand lineup background image.
 */
const STAGE_SHOWCASE_ITEMS = [
  {
    id: "usha-ceiling-fan",
    brandId: "usha",
    ariaLabel: "Usha Ceiling Fan",
    cardImage: "/images/brands-stage/usha-card.webp",
    backdropImage: "/images/brands-stage/usha-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "atomberg-bldc-fan",
    brandId: "atomberg",
    ariaLabel: "Atomberg BLDC Ceiling Fan",
    cardImage: "/images/brands-stage/atomberg-card.webp",
    backdropImage: "/images/brands-stage/atomberg-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "crompton-mixer-grinder",
    brandId: "crompton",
    ariaLabel: "Crompton Mixer Grinder",
    cardImage: "/images/brands-stage/crompton-card.webp",
    backdropImage: "/images/brands-stage/crompton-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "havells-led-panel",
    brandId: "havells",
    ariaLabel: "Havells LED Panel Light",
    cardImage: "/images/brands-stage/havells-card.webp",
    backdropImage: "/images/brands-stage/havells-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "wipro-square-led",
    brandId: "wipro",
    ariaLabel: "Wipro Square LED Light",
    cardImage: "/images/brands-stage/wipro-card.webp",
    backdropImage: "/images/brands-stage/wipro-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "anchor-modular-switch",
    brandId: "anchor",
    ariaLabel: "Anchor Modular Switch",
    cardImage: "/images/brands-stage/anchor-card.webp",
    backdropImage: "/images/brands-stage/anchor-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "goldmedal-switch-socket",
    brandId: "goldmedal",
    ariaLabel: "Goldmedal Switch & Socket",
    cardImage: "/images/brands-stage/goldmedal-card.webp",
    backdropImage: "/images/brands-stage/goldmedal-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  },
  {
    id: "orient-induction-cooktop",
    brandId: "orient",
    ariaLabel: "Orient Electric Induction Cooktop",
    cardImage: "/images/brands-stage/orient-card.webp",
    backdropImage: "/images/brands-stage/orient-bg.webp",
    backdropPosition: "center top",
    embeddedLogo: true,
    lightBackdrop: true
  }
].map((entry) => {
  const brand = brandsData.brands.find((b) => b.id === entry.brandId);
  return {
    ...entry,
    brandName: brand?.name || entry.brandId,
    brandLogo: brand?.logo || "",
    brandRoute: brand?.route || `/products?brand=${entry.brandId}`,
    invertForLight: Boolean(brand?.invertForLight),
    blendMultiply: Boolean(brand?.blendMultiply),
    outlineContrast: Boolean(brand?.outlineContrast)
  };
});

export default function CollectionsStage() {
  const [activeId, setActiveId] = useState(STAGE_SHOWCASE_ITEMS[0].id);
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  const isTrackPaused = isHovered || isManuallyPaused || reducedMotion;
  const activeItem = STAGE_SHOWCASE_ITEMS.find((i) => i.id === activeId) || STAGE_SHOWCASE_ITEMS[0];

  useEffect(() => {
    if (isTrackPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = STAGE_SHOWCASE_ITEMS.findIndex((i) => i.id === prev);
        return STAGE_SHOWCASE_ITEMS[(idx + 1) % STAGE_SHOWCASE_ITEMS.length].id;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isTrackPaused]);

  return (
    <section className="sig-stage section--light" aria-label="Interactive Brand & Product Showcase">
      {/* Full-width dynamic crossfading brand showcase background */}
      <div className="sig-stage__backdrops" aria-hidden="true">
        {STAGE_SHOWCASE_ITEMS.map((item) => (
          <img
            key={item.id}
            src={item.backdropImage}
            alt=""
            className={`sig-stage__bg-img ${item.lightBackdrop ? "sig-stage__bg-img--clean" : ""} ${item.id === activeId ? "is-active" : ""}`}
            style={{ objectPosition: item.backdropPosition }}
            loading="lazy"
          />
        ))}
        <div className={`sig-stage__scrim ${activeItem.lightBackdrop ? "is-light-clean" : ""}`} />
      </div>

      {/* Left-to-Right Moving 1:1 Product + Brand Cards */}
      <div
        className={`sig-stage__marquee ${isTrackPaused ? "is-paused" : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="sig-stage__track">
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="sig-stage__group" aria-hidden={dupIndex === 1}>
              {STAGE_SHOWCASE_ITEMS.map((item) => {
                const isActiveCard = item.id === activeId;
                const logoClasses = [
                  "sig-card__brand-logo",
                  item.invertForLight ? "brand-showcase-item__logo--invert" : "",
                  item.blendMultiply ? "brand-showcase-item__logo--multiply" : "",
                  item.outlineContrast ? "brand-showcase-item__logo--contrast" : ""
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={`${item.id}-${dupIndex}`}
                    type="button"
                    tabIndex={dupIndex === 1 ? -1 : undefined}
                    aria-label={dupIndex === 0 ? `Preview ${item.ariaLabel}` : undefined}
                    aria-pressed={dupIndex === 0 ? isActiveCard : undefined}
                    className={`sig-card ${isActiveCard ? "is-active" : ""}`}
                    onClick={() => setActiveId(item.id)}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                  >
                    <div className="sig-card__media">
                      <img
                        src={item.cardImage}
                        alt={dupIndex === 0 ? item.ariaLabel : ""}
                        className="sig-card__img"
                        loading="lazy"
                      />
                    </div>
                    {!item.embeddedLogo ? (
                      <div className="sig-card__brand-bar">
                        <img
                          src={item.brandLogo}
                          alt={dupIndex === 0 ? `${item.brandName} logo` : ""}
                          className={logoClasses}
                          loading="lazy"
                        />
                        <span className="sig-card__line" aria-hidden="true" />
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* View Products CTA + Play / Pause Control */}
      <div className="sig-stage__footer">
        <Button to="/products" arrow="↗" className="sig-stage__cta">
          View Products
        </Button>

        <button
          type="button"
          className="sig-stage__pause"
          onClick={() => setIsManuallyPaused((p) => !p)}
          aria-label={isManuallyPaused ? "Resume showcase motion" : "Pause showcase motion"}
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
      </div>
    </section>
  );
}

