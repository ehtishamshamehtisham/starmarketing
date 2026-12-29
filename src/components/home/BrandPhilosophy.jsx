import { useEffect, useRef, useState } from "react";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import ParallaxImage from "../animations/ParallaxImage";
import { useSiteContent } from "../../context/SiteContentContext";

export default function BrandPhilosophy() {
  const { content } = useSiteContent();
  const { philosophy } = content;
  const posterSrc = philosophy.posterUrl || "/images/brand/philosophy-living-detail.webp";
  const isVideo = philosophy.mediaType === "video" && Boolean(philosophy.mediaUrl);
  const mediaRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useEffect(() => {
    if (!isVideo || shouldLoadVideo) return;
    const node = mediaRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldLoadVideo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isVideo, shouldLoadVideo]);

  return (
    <section className="ds-section section--light">
      <div className="ds-container philosophy-stage">
        <div className="philosophy-card">
          <RevealText>
            <SectionHeading variant="section" className="philosophy-card__heading">
              <em>{philosophy.headingLine1}</em>
              <br />
              {philosophy.headingLine2}
              <br />
              {philosophy.headingLine3}
            </SectionHeading>
          </RevealText>

          <div className="philosophy-card__rule" aria-hidden="true" />

          <RevealText delay={0.14}>
            <p className="type-body type-body--primary" style={{ marginBottom: "12px" }}>
              {philosophy.paragraph1}
            </p>
            <p className="type-body">
              {philosophy.paragraph2}
            </p>
          </RevealText>

          <div className="philosophy-card__tagline">
            {philosophy.tagline}
          </div>
        </div>

        {isVideo ? (
          <div ref={mediaRef} className="philosophy-media">
            <img
              src={posterSrc}
              alt={philosophy.mediaAlt || "Star Marketing showroom living interior"}
              className="cover-img"
              width="1280"
              height="720"
              loading="lazy"
            />
            {shouldLoadVideo ? (
              <video
                key={philosophy.mediaUrl}
                src={philosophy.mediaUrl}
                poster={posterSrc}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="cover-img"
                aria-label={philosophy.mediaAlt || "Star Marketing showroom feature video"}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              >
                <track kind="captions" />
              </video>
            ) : null}
          </div>
        ) : (
          <ParallaxImage
            src={philosophy.mediaUrl || posterSrc}
            alt={philosophy.mediaAlt || "Star Marketing showcase living interior"}
            ratio="philosophy"
            className="philosophy-media"
          />
        )}
      </div>
    </section>
  );
}
