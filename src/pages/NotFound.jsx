import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";

export default function NotFound() {
  return (
    <PageTransition>
      <section className="ds-section section--dark" style={{ paddingTop: "180px", minHeight: "80vh" }}>
        <div className="ds-container">
          <Eyebrow>404</Eyebrow>
          <SectionHeading as="h1" variant="collection" style={{ marginTop: "18px", marginBottom: "20px" }}>
            Page Not Found.
          </SectionHeading>
          <p className="type-body" style={{ marginBottom: "36px" }}>
            The exhibition page you requested could not be located. Return to our homepage or explore all collections.
          </p>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            <Button to="/" arrow="↗">
              Return Home
            </Button>
            <Button to="/collections" variant="text" arrow="↗">
              Explore Collections
            </Button>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
