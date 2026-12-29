import { useEffect, useRef, useState } from "react";
import PageTransition from "../components/animations/PageTransition";
import FinalCTA from "../components/home/FinalCTA";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useSiteContent } from "../context/SiteContentContext";

export default function Gallery() {
  const pageRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const { content } = useSiteContent();
  const { mosaic = [] } = content.galleryPage || {};

  const allItems = mosaic;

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
    if (lightboxIdx === null || !allItems.length) return undefined;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop?.();
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % allItems.length);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + allItems.length) % allItems.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start?.();
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, allItems.length]);

  const activeLightbox = lightboxIdx !== null ? allItems[lightboxIdx] : null;
  const isVideoItem = (item) =>
    item?.mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(item?.src || "");
  const openById = (id) => {
    const idx = allItems.findIndex((item) => item.id === id);
    if (idx !== -1) setLightboxIdx(idx);
  };

  return (
    <PageTransition>
      <div ref={pageRef}>
        <h1 className="sr-only">
          Star Marketing Showroom Gallery — Ceiling Fans, Architectural Lighting, Switches &amp; Home Appliances in Hyderabad
        </h1>
        {/* Full-Bleed Dark Bento Mosaic Right Below Navbar */}
        {mosaic.length ? (
          <section className="gallery-mosaic-wrap section--dark" aria-label="Curated Architectural Photo Mosaic">
            <div className={`gallery-mosaic ${hoveredId ? "has-hover" : ""}`}>
              {mosaic.map((tile) => {
                const isFocused = hoveredId === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className={`mosaic-tile ${tile.area || ""} ${isFocused ? "is-focused" : ""}`}
                    onMouseEnter={() => setHoveredId(tile.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(tile.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => openById(tile.id)}
                    aria-label={`Inspect ${tile.title}`}
                  >
                    {isVideoItem(tile) ? (
                      <video
                        src={tile.src}
                        poster={tile.poster || "/images/brand/philosophy-living-detail.webp"}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="mosaic-tile__img"
                        style={{ display: "block" }}
                        aria-label={tile.title}
                      />
                    ) : (
                      <img
                        src={tile.src}
                        alt={tile.title}
                        className="mosaic-tile__img"
                        loading="eager"
                      />
                    )}
                    {isVideoItem(tile) ? <span className="mosaic-tile__badge">Film</span> : null}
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
        ) : null}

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
              setLightboxIdx((i) => (i - 1 + allItems.length) % allItems.length);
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
              setLightboxIdx((i) => (i + 1) % allItems.length);
            }}
            aria-label="Next image"
          >
            &rarr;
          </button>

          <div className="gallery-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            {isVideoItem(activeLightbox) ? (
              <video
                src={activeLightbox.src}
                poster={activeLightbox.poster || "/images/brand/philosophy-living-detail.webp"}
                controls
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img src={activeLightbox.src} alt={activeLightbox.title} />
            )}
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
