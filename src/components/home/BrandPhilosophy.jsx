import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import ParallaxImage from "../animations/ParallaxImage";
import { useSiteContent } from "../../context/SiteContentContext";

function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("/")[0];
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
    }
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return "";
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&rel=0&modestbranding=1`;
  } catch {
    return "";
  }
}

export default function BrandPhilosophy() {
  const { content } = useSiteContent();
  const { philosophy } = content;
  const youtubeEmbedUrl = getYouTubeEmbedUrl(philosophy.mediaUrl);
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

        {youtubeEmbedUrl ? (
          <div className="philosophy-media ratio-philosophy">
            <iframe
              src={youtubeEmbedUrl}
              title={philosophy.mediaAlt || "Unichef official brand showcase video"}
              className="cover-img"
              style={{ border: 0, width: "100%", height: "100%", display: "block" }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : isVideo ? (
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
