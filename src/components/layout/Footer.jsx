import { Link } from "react-router-dom";
import siteConfig from "../../data/siteConfig.json";
import SocialLinks from "../common/SocialLinks";
import { useSiteContent } from "../../context/SiteContentContext";

export default function Footer() {
  const { content } = useSiteContent();
  const { contactInfo } = content;
  const businessName = contactInfo.businessName || siteConfig.brand.name;

  return (
    <footer className="site-footer">
      <div className="ds-container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="footer-logo-link" aria-label={businessName}>
              <img
                src="/images/brand/star-marketing-logo.jpg"
                alt={businessName}
                className="footer-logo"
                width="180"
                height="180"
                loading="lazy"
              />
            </Link>
            <p className="type-body" style={{ fontSize: "14px", maxWidth: "340px", marginBottom: "22px" }}>
              Stay Connected. Discover our products, latest collections and updates.
            </p>
            <SocialLinks />
          </div>

          <div>
            <div className="footer-heading">Navigation</div>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/products">Products</Link>
              <Link to="/brands">Our Brands</Link>
              <Link to="/about">About</Link>
              <Link to="/gallery">Gallery</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy-policy">Privacy Policy</Link>
              <Link to="/admin">Admin Panel</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Enquiries</div>
            <div className="footer-links">
              {contactInfo.phone ? (
                <a href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}>{contactInfo.phone}</a>
              ) : null}
              {contactInfo.email ? (
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              ) : null}
              {contactInfo.address ? (
                <a
                  href={contactInfo.googleMapsLink || contactInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {contactInfo.address}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 {businessName}. All rights reserved.</span>
          <span>{siteConfig.brand.eyebrow}</span>
        </div>
      </div>
    </footer>
  );
}
