import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import ParallaxImage from "../animations/ParallaxImage";
import { useSiteContent } from "../../context/SiteContentContext";

export default function BrandPhilosophy() {
  const { content } = useSiteContent();
  const { philosophy } = content;
  const isVideo = philosophy.mediaType === "video" && Boolean(philosophy.mediaUrl);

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
          <div className="philosophy-media ratio-philosophy">
            <video
              key={philosophy.mediaUrl}
              src={philosophy.mediaUrl}
              poster={philosophy.posterUrl || "/images/brand/philosophy-living-detail.jpg"}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="cover-img"
              style={{ display: "block" }}
              aria-label={philosophy.mediaAlt || "Star Marketing showroom feature video"}
            />
          </div>
        ) : (
          <ParallaxImage
            src={philosophy.mediaUrl}
            alt={philosophy.mediaAlt || "Star Marketing showcase living interior"}
            ratio="philosophy"
            className="philosophy-media"
          />
        )}
      </div>
    </section>
  );
}
