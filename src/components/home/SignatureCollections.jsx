import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import RevealImage from "../animations/RevealImage";
import Button from "../common/Button";
import { useSiteContent } from "../../context/SiteContentContext";

export default function SignatureCollections() {
  const { content } = useSiteContent();
  const galleryItems = content.homeGallery || [];

  return (
    <section className="ds-section section--dark">
      <div className="ds-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap" }}>
          <div>
            <RevealText>
              <SectionHeading variant="section">
                Gallery.
              </SectionHeading>
            </RevealText>
          </div>
          <Button to="/gallery" variant="text" arrow="↗">
            View full gallery
          </Button>
        </div>

        <div className="editorial-collections-grid">
          {galleryItems.map((item) => (
            <div key={item.id} className="editorial-panel">
              <RevealImage
                src={item.image}
                alt={item.title}
                ratio="9x16"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
