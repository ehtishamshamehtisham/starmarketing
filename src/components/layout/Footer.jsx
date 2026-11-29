import { Link } from "react-router-dom";
import collectionsData from "../../data/collections.json";
import siteConfig from "../../data/siteConfig.json";

export default function Footer() {
  const { brand, contact } = siteConfig;

  return (
    <footer className="site-footer">
      <div className="ds-container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="wordmark" style={{ display: "inline-block", marginBottom: "18px" }}>
              {brand.name}
            </Link>
            <p className="type-body" style={{ fontSize: "14px", maxWidth: "340px" }}>
              {brand.subline}
            </p>
          </div>

          <div>
            <div className="footer-heading">Collections</div>
            <div className="footer-links">
              {collectionsData.collections.map((c) => (
                <Link key={c.id} to={`/collections/${c.slug}`}>
                  {c.title}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="footer-heading">Navigation</div>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/products">All Products</Link>
              <Link to="/collections">All Collections</Link>
              <Link to="/about">About</Link>
              <Link to="/gallery">Gallery</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy-policy">Privacy Policy</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Enquiries</div>
            <div className="footer-links">
              {contact.verified && contact.phone ? (
                <a href={`tel:${contact.phone}`}>{contact.phone}</a>
              ) : (
                <span>Phone: Pending client confirmation</span>
              )}
              {contact.verified && contact.email ? (
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              ) : (
                <span>Email: Pending client confirmation</span>
              )}
              {contact.verified && contact.address ? (
                <span>{contact.address}</span>
              ) : (
                <span>Address: Pending client confirmation</span>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 {brand.name}. All rights reserved.</span>
          <span>{brand.eyebrow}</span>
        </div>
      </div>
    </footer>
  );
}

