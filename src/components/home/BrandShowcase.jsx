import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RevealText from "../animations/RevealText";
import { useSiteContent } from "../../context/SiteContentContext";

export default function BrandShowcase() {
  const { content } = useSiteContent();
  const profile = content.homeProfile;

  return (
    <section className="ds-section section--light" aria-label="About Star Marketing">
      <div className="ds-container about-home-centered">
        <RevealText>
          <Eyebrow>{profile.eyebrow}</Eyebrow>
        </RevealText>

        <div className="about-profile-spotlight">
          <div className="about-profile-spotlight__avatar">
            <img
              src={profile.portraitImage}
              alt={`${profile.ownerName} — ${profile.ownerRole}`}
              width="160"
              height="160"
              loading="lazy"
            />
          </div>
          <div className="about-profile-spotlight__name">{profile.ownerName}</div>
          <div className="about-profile-spotlight__role">{profile.ownerRole}</div>
        </div>

        <RevealText delay={0.12}>
          <SectionHeading variant="section" style={{ marginBottom: "20px" }}>
            {profile.heading}
          </SectionHeading>
          <p className="type-body type-body--primary about-home-centered__copy">
            {profile.paragraph1}
          </p>
          <p className="type-body about-home-centered__copy about-home-centered__copy--sub">
            {profile.paragraph2}
          </p>
          <Button to="/about" variant="text" arrow="↗">
            More about us
          </Button>
        </RevealText>
      </div>
    </section>
  );
}
