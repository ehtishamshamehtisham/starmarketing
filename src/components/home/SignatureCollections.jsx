import { Link } from "react-router-dom";
import collectionsData from "../../data/collections.json";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import RevealText from "../animations/RevealText";
import RevealImage from "../animations/RevealImage";
import Button from "../common/Button";

export default function SignatureCollections() {
  const published = collectionsData.collections.filter((c) => c.status === "published");

  return (
    <section className="ds-section section--dark">
      <div className="ds-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap" }}>
          <div>
            <RevealText>
              <SectionHeading variant="section">
                Four Curated Disciplines.
              </SectionHeading>
            </RevealText>
          </div>
          <Button to="/collections" variant="text" arrow="↗">
            View all collections
          </Button>
        </div>

        <div className="editorial-collections-grid">
          {published.map((collection) => (
            <Link key={collection.id} to={`/collections/${collection.slug}`} className="editorial-panel">
              <RevealImage
                src={collection.heroImage}
                alt={collection.title}
                ratio="3x4"
              />
              <div className="editorial-panel__meta">
                <div>
                  <span className="editorial-panel__index">{collection.index}</span>
                  <h3 className="editorial-panel__title">{collection.title}</h3>
                </div>
                <span className="ds-btn__arrow" style={{ color: "var(--color-champagne)", fontSize: "18px" }} aria-hidden="true">
                  ↗
                </span>
              </div>
              <p className="type-body" style={{ fontSize: "15px" }}>
                {collection.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
